// storage.js | v8 이전과 로컬 기록 관리. backup.js와 저장소 이름을 맞추고 기존 행을 재작성하지 않는다.
import {notifyAnalysis,validDetail} from './match-data.js';
import {validContext} from './growth.js';
import {validTrial} from './stats.js';
import {validateSnapshot} from './rules.js';
export async function connect() {
  const db = await new Promise((resolve,reject)=>{
    const open=indexedDB.open('fc-insight-2',8);
    open.onupgradeneeded=event=>{
      if(event.oldVersion<1) open.result.createObjectStore('demoTasks');
      if(event.oldVersion<2) open.result.createObjectStore('reviews',{keyPath:'id'});
      if(event.oldVersion<3){
        const versions=open.result.createObjectStore('versions',{keyPath:'id'});
        versions.createIndex('sequence',['squadId','number'],{unique:true});
      }
      if(event.oldVersion<4){
        const sources=open.result.createObjectStore('sources',{keyPath:'id'});
        sources.createIndex('byPatch','patchId');
      }
      if(event.oldVersion<5){
        const profiles=open.result.createObjectStore('profiles',{keyPath:'id'});
        profiles.createIndex('deviceRevision',['device','revision'],{unique:true});
        const assessments=open.result.createObjectStore('assessments',{keyPath:'id'});
        assessments.createIndex('profileId','profileId',{unique:true});
      }
      if(event.oldVersion<6){
        const progress=open.result.createObjectStore('skillProgress',{keyPath:'id'});
        progress.createIndex('bySkill',['device','controlId','updatedAt']);
      }
      if(event.oldVersion<7){
        const links=open.result.createObjectStore('recommendations',{keyPath:'id'});
        links.createIndex('appliedVersionId','appliedVersionId',{unique:true});
      }
      if(event.oldVersion<8){
        for(const name of ['observations','experiments']){
          const store=open.result.createObjectStore(name,{keyPath:'id'});
          store.createIndex('deviceTime',['device','createdAt']);
        }
      }
    };
    open.onerror=()=>reject(open.error);
    let blocked=false;
    open.onblocked=()=>{blocked=true;reject(new Error("blocked"))};
    open.onsuccess=()=>{
      const db=open.result;
      db.onversionchange=()=>db.close();
      if(blocked)db.close();else resolve(db);
    };
  });
  return db;
}
export async function demoTask(value){
  const db=await connect();
  try {
    return await new Promise((resolve,reject)=>{
      const tx=db.transaction('demoTasks',value===undefined?'readonly':'readwrite');
      const store=tx.objectStore('demoTasks');
      const req=value===undefined?store.get('next'):value===''?store.delete('next'):store.put(value,'next');
      tx.oncomplete=()=>resolve(req.result);
      tx.onabort=()=>reject(tx.error);
    });
  } finally {db.close();}
}

// 한 경기와 모든 장면·과제를 한 레코드로 커밋한다. 같은 버전의 동시 편집을 차단한다.
export async function reviews(action,row){
  if(action==='save'&&(!validContext(row.context)||!validTrial(row.trial)||!validDetail(row)))throw Error('invalid trial');
  const db=await connect();
  try{
    return await new Promise((resolve,reject)=>{
      const list=action==='list';
      const tx=db.transaction(['reviews','versions'],list?'readonly':'readwrite');
      const store=tx.objectStore('reviews');
      const req=list?store.getAll():store.get(row.id);
      let conflict=false,duplicate=false;
      req.onsuccess=()=>{
        if(list)return;
        const expected=action==='save'?row.revision-1:row.revision;
        if((req.result?.revision??0)!==expected){
          conflict=true;
          tx.abort();
          return;
        }
        if(action==='save'){
          if(row.origin){
            const existing=store.getAll();
            existing.onsuccess=()=>{
              if(existing.result.some(r=>r.origin===row.origin&&r.id!==row.id)){duplicate=true;tx.abort()}
            };
          }
          if(req.result?.versionId&&req.result.versionId!==row.versionId){tx.abort();return}
          if(!row.versionId)store.put(row);
          else{
            const check=tx.objectStore('versions').getKey(row.versionId);
            check.onsuccess=()=>{if(check.result)store.put(row);else tx.abort()};
          }
        }
        else if(action==='delete')store.delete(row.id);
        else tx.abort();
      };
      tx.oncomplete=()=>{if(!list)notifyAnalysis();resolve(list?req.result:undefined)};
      tx.onabort=()=>reject(duplicate?Error('duplicate'):conflict?Error('conflict'):tx.error);
    });
  }finally{db.close()}
}

// 전술은 추가만 허용한다. 같은 스쿼드의 다음 번호 조회와 추가는 한 트랜잭션이다.
export async function versions(snapshot,recommendation){
  if(snapshot)validateSnapshot(snapshot);
  const db=await connect();
  try{
    return await new Promise((resolve,reject)=>{
      const tx=db.transaction(recommendation?['versions','recommendations']:'versions',snapshot?'readwrite':'readonly');
      const store=tx.objectStore('versions');
      let result;
      if(!snapshot){
        const all=store.getAll();
        all.onsuccess=()=>{result=all.result.sort((a,b)=>b.created-a.created)};
      }else{
        const range=IDBKeyRange.bound([snapshot.squadId,0],[snapshot.squadId,Number.MAX_SAFE_INTEGER]);
        const last=store.index('sequence').openCursor(range,'prev');
        last.onsuccess=()=>{
          result={...snapshot,id:crypto.randomUUID(),number:(last.result?.value.number??0)+1,created:Date.now()};
          store.add(result);
          if(recommendation)tx.objectStore('recommendations').add({...recommendation,appliedVersionId:result.id});
        };
      }
      tx.oncomplete=()=>resolve(result);
      tx.onabort=()=>reject(tx.error);
    });
  }finally{db.close()}
}
export function versionName(v){
  return v.squad+' · v'+v.number+' · '+v.label+' · '+new Date(v.created).toLocaleString('ko-KR',{timeZone:'Asia/Seoul'});
}

// 목록 중복 확인, 전술 존재 검사와 전체 추가를 직렬화된 단일 트랜잭션에서 처리한다.
export async function importMatches(rows){
  if(!rows.length||rows.length>6||rows.some(r=>!validDetail(r)||!r.origin||!r.result||
    ![r.goals,r.against].every(v=>Number.isInteger(v)&&v>=0&&v<=99)))throw Error('선택한 경기의 결과와 점수를 확인하세요.');
  const db=await connect();
  try{
    await new Promise((resolve,reject)=>{
      const tx=db.transaction(['versions','reviews'],'readwrite');
      const store=tx.objectStore('reviews'),all=store.getAll(),keys=tx.objectStore('versions').getAllKeys();
      let reason='저장 실패 · 선택한 경기는 추가되지 않았습니다.';
      tx.onabort=()=>reject(Error(reason));tx.oncomplete=()=>resolve();
      keys.onsuccess=()=>{
        const seen=new Set(all.result.flatMap(r=>[r.origin,r.detailOrigin]).filter(Boolean));
        for(const row of rows){
          if(seen.has(row.origin)||seen.has(row.detailOrigin)){reason='이미 등록한 경기입니다. 중복 선택을 해제하세요.';tx.abort();return}
          if(row.versionId&&!keys.result.includes(row.versionId)){reason='전술 버전을 다시 확인하세요.';tx.abort();return}
          seen.add(row.origin);if(row.detailOrigin)seen.add(row.detailOrigin);store.add(row);
        }
      };
    });
    notifyAnalysis();
  }finally{db.close()}
}
