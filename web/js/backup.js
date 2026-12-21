// backup.js | 개인 복기·전술만 로컬 JSON으로 이동한다. storage.js의 단일 트랜잭션에서 기존 행을 덮어쓰지 않는다.
import {validDetail,notifyAnalysis} from './match-data.js';
import {validTrial} from './stats.js';
import {connect} from './storage.js';
import {validateSnapshot} from './rules.js';

const requireValid=ok=>{if(!ok)throw Error('백업 형식이나 연결된 기록을 확인하세요.')};
const id=x=>typeof x==='string'&&/^[a-f0-9]{8}-(?:[a-f0-9]{4}-){3}[a-f0-9]{12}$/.test(x);
const positive=x=>Number.isSafeInteger(x)&&x>0;
const text=(x,n)=>typeof x==='string'&&x.length<=n;
function keys(obj,names){
  requireValid(obj&&typeof obj==='object'&&!Array.isArray(obj)&&Object.keys(obj).every(k=>names.split(' ').includes(k)));
}
function checkVersion(v){
  keys(v,'id squadId parentId number created squad label front back set players ruleId');
  requireValid(id(v.id)&&id(v.squadId)&&positive(v.number)&&positive(v.created));
  requireValid([v.squad,v.label].every(x=>text(x,60)&&x.trim())&&[v.front,v.back,v.set].every(x=>text(x,600)));
  requireValid(Array.isArray(v.players)&&v.players.length===11&&v.players.filter(p=>p.position==='GK').length===1);
  const slots=new Set();
  for(const p of v.players){
    keys(p,'slot position name season level attack defense orders training trainingMemo verifiedCode');
    requireValid(Number.isInteger(p.slot)&&p.slot>=0&&p.slot<35&&!slots.has(p.slot));
    slots.add(p.slot);
    requireValid(text(p.name,48)&&p.name.trim()&&text(p.season,32)&&text(p.orders,600));
    requireValid('GK LB LWB LCB CB RCB RB RWB LDM CDM RDM LM LCM CM RCM RM LAM CAM RAM LW LF LS CF ST RS RF RW SW'.split(' ').includes(p.position));
    requireValid([p.attack,p.defense].every(x=>['','1','2','3'].includes(x))&&typeof p.level==='string'&&(p.level===''||(Number.isInteger(+p.level)&&+p.level>=1&&+p.level<=99)));
    requireValid(text(p.trainingMemo??'',600)&&!p.verifiedCode&&Array.isArray(p.training??[]));
    for(const item of p.training??[]){
      keys(item,'name applied extra');
      requireValid(text(item.name,36)&&text(item.applied,64)&&text(item.extra,64));
    }
  }
  validateSnapshot(v);
}
function checkMatch(m,versions){
  keys(m,'id revision title goals against memo task versionId updated media scenes trial origin detailOrigin performance result');
  requireValid(validDetail(m));
  requireValid(validTrial(m.trial));
  requireValid(id(m.id)&&positive(m.revision)&&positive(m.updated)&&(m.versionId==null||versions.has(m.versionId)));
  requireValid(text(m.title,80)&&m.title.trim()&&text(m.memo,2000)&&text(m.task,500)&&(m.origin||m.task.trim()));
  requireValid([m.goals,m.against].every(x=>Number.isInteger(x)&&x>=0&&x<=99)&&Array.isArray(m.scenes));
  if(m.media!==null){
    keys(m.media,'key duration');
    requireValid(Number.isFinite(m.media.duration)&&m.media.duration>0&&text(m.media.key,160)&&/^\d+-(?:\d{1,3}\.){31}\d{1,3}$/.test(m.media.key));
  }
  for(const s of m.scenes){
    keys(s,'kind start end clock fact cause');
    requireValid(['득점','실점','기타'].includes(s.kind)&&text(s.clock,24)&&text(s.fact,1500)&&s.fact.trim()&&text(s.cause,1500));
    requireValid(m.media&&Number.isFinite(s.start)&&Number.isFinite(s.end)&&s.start>=0&&s.start<s.end&&s.end<=m.media.duration);
  }
}
export function validateBackup(data){
  keys(data,'format reviews versions');
  requireValid(data.format==='fc-insight-2/1'&&Array.isArray(data.versions)&&Array.isArray(data.reviews));
  const byId=new Map();
  const numbers=new Set();
  for(const v of data.versions){
    checkVersion(v);
    const seq=v.squadId+'/'+v.number;
    requireValid(!byId.has(v.id)&&!numbers.has(seq));
    numbers.add(seq);
    byId.set(v.id,v);
  }
  for(const v of data.versions){
    const parent=byId.get(v.parentId);
    requireValid(v.parentId===null?v.number===1:parent&&parent.squadId===v.squadId&&parent.number<v.number);
  }
  const ids=new Set(),origins=new Set();
  for(const m of data.reviews){
    checkMatch(m,byId);
    requireValid(!ids.has(m.id));
    ids.add(m.id);
    for(const key of new Set([m.origin,m.detailOrigin].filter(Boolean))){requireValid(!origins.has(key));origins.add(key)}
  }
  return data;
}

// 두 저장소를 같은 시점에 읽고, 충돌 시 이미 추가한 행도 롤백한다.
export async function transfer(incoming){
  if(incoming!==undefined)validateBackup(incoming);
  const db=await connect();
  try{
    return await new Promise((resolve,reject)=>{
      const stores=['versions','reviews'];
      const tx=db.transaction(stores,incoming?'readwrite':'readonly');
      const result={format:'fc-insight-2/1'};
      let added=0,conflict=false;
      for(const name of stores){
        const store=tx.objectStore(name);
        const request=store.getAll();
        request.onsuccess=()=>{
          result[name]=request.result;
          if(!incoming)return;
          const current=new Map(request.result.map(row=>[row.id,row]));
          for(const row of incoming[name]){
            if(row.origin&&request.result.some(old=>[row.origin,row.detailOrigin].filter(Boolean).some(k=>k===old.origin||k===old.detailOrigin)&&row.id!==old.id)){conflict=true;tx.abort();return}
            if(!current.has(row.id)){store.add(row);added++}
            else if(JSON.stringify(current.get(row.id))!==JSON.stringify(row)){
              conflict=true;tx.abort();return;
            }
          }
        };
      }
      tx.onabort=()=>reject(Error(conflict||tx.error?.name==='ConstraintError'?'기존 기록과 충돌하여 복구를 취소했습니다.':'저장 공간 또는 권한을 확인하세요.'));
      tx.oncomplete=()=>{if(added)notifyAnalysis();resolve(incoming?added:result)};
    });
  }finally{db.close()}
}
export function setupBackup(afterRestore){
  const status=document.getElementById('backupStatus');
  const file=document.getElementById('backupFile');
  const save=document.getElementById('export');
  save.onclick=async()=>{
    try{
      const data=validateBackup(await transfer());
      const link=document.createElement('a');
      link.href=URL.createObjectURL(new Blob([JSON.stringify(data)],{type:'application/json'}));
      link.download='fc-insight-'+Date.now()+'.json';
      link.click();
      setTimeout(()=>URL.revokeObjectURL(link.href),30000);
      status.textContent='경기 '+data.reviews.length+'건, 전술 '+data.versions.length+'건의 다운로드를 요청했습니다. 파일을 확인하세요.';
    }catch{status.textContent='백업 생성 실패 · 기록과 저장 권한을 확인하세요.'}
  };
  file.onchange=async()=>{
    const input=file.files[0];
    file.value='';
    if(!input)return;
    file.disabled=save.disabled=true;
    try{
      const data=validateBackup(JSON.parse(await input.text()));
      if(!confirm('경기 '+data.reviews.length+'건, 전술 '+data.versions.length+'건 중 없는 기록을 추가할까요?')){status.textContent='복구를 취소했습니다.';return}
      const count=await transfer(data);
      await afterRestore();
      status.textContent='복구 완료 · '+count+'건 추가, 기존 기록 유지';
    }catch(error){
      status.textContent=error.message?.startsWith('기존 기록')?error.message:'복구 실패 · 파일 형식, 연결 정보, 저장 공간을 확인하세요.';
    }finally{file.disabled=save.disabled=false}
  };
}
