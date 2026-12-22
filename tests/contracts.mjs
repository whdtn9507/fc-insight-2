// contracts.mjs | browser.mjs 임시 프로필 전용. storage.js 이전 및 backup.js 충돌 검증. 기존 DB에서는 중지한다.
import assert from 'node:assert/strict';

async function run(old){
  const request=req=>new Promise((resolve,reject)=>{
    req.onsuccess=()=>resolve(req.result);
    req.onerror=()=>reject(req.error);
  });
  if((await indexedDB.databases()).length)throw Error('empty test profile required');
  const review={id:crypto.randomUUID(),revision:1,updated:1,title:'QA',goals:0,against:0,memo:'',task:'QA',media:null,scenes:[]};
  const version={id:crypto.randomUUID(),squadId:crypto.randomUUID(),number:1};
  if(old){
    const open=indexedDB.open('fc-insight-2',old);
    open.onupgradeneeded=()=>{
      const db=open.result;
      db.createObjectStore('demoTasks').put('QA','next');
      if(old>=3){
        const versions=db.createObjectStore('versions',{keyPath:'id'});
        versions.createIndex('sequence',['squadId','number'],{unique:true});
        versions.add(version);
        review.versionId=version.id;
      }
      if(old===7){
        const store=db.createObjectStore('recommendations',{keyPath:'id'});
        store.createIndex('appliedVersionId','appliedVersionId',{unique:true});
        store.add({id:'rec',appliedVersionId:'v'});
      }
      if(old>=6){
        const s=db.createObjectStore('skillProgress',{keyPath:'id'});
        s.createIndex('bySkill',['device','controlId','updatedAt']);
        s.add({id:'log',device:'keyboard',controlId:'short',updatedAt:'t'});
      }
      if(old>=5){
        const profiles=db.createObjectStore('profiles',{keyPath:'id'});
        profiles.createIndex('deviceRevision',['device','revision'],{unique:true});
        profiles.add({id:'p',device:'keyboard',revision:1});
        const a=db.createObjectStore('assessments',{keyPath:'id'});
        a.createIndex('profileId','profileId',{unique:true});
        a.add({id:'a',profileId:'p'});
      }
      if(old>=4){
        const sources=db.createObjectStore('sources',{keyPath:'id'});
        sources.createIndex('byPatch','patchId');
        sources.add({id:'fixture',patchId:'test'});
      }
      if(old>=2)db.createObjectStore('reviews',{keyPath:'id'}).add(review);
    };
    (await request(open)).close();
  }
  const {connect}=await import('/js/storage.js');
  const {transfer,validateBackup}=await import('/js/backup.js');
  const db=await connect();
  const store=name=>db.transaction(name).objectStore(name);
  if(db.version!==8||!store('observations').indexNames.contains('deviceTime')||!store('experiments').indexNames.contains('deviceTime')||!store('recommendations').index('appliedVersionId').unique||!store('skillProgress').indexNames.contains('bySkill')||!store('versions').index('sequence').unique||store('sources').index('byPatch').keyPath!=='patchId')return 'schema';
  if(old&&await request(store('demoTasks').get('next'))!=='QA')return 'task';
  if(old>=2&&JSON.stringify(await request(store('reviews').get(review.id)))!==JSON.stringify(review))return 'review';
  if(old===7&&await request(store('recommendations').getKey('rec'))!=='rec')return 'recommendation';
  if(old>=6&&await request(store('skillProgress').getKey('log'))!=='log')return 'skill';
  if(old>=5&&(await request(store('profiles').index('deviceRevision').getKey(['keyboard',1]))!=='p'||await request(store('assessments').index('profileId').getKey('p'))!=='a'))return 'profile';
  if(old>=4&&await request(store('sources').index('byPatch').getKey('test'))!=='fixture')return 'source';
  if(old>=3&&await request(store('versions').index('sequence').getKey([version.squadId,1]))!==version.id)return 'sequence';
  db.close();
  if(old)return 'pass';
  const legacy=await transfer();
  if(legacy.format!=='fc-insight-2/1'||await transfer(legacy)!==0)return 'legacy';
  const now=new Date().toISOString();
  const source={id:'test',schemaVersion:1,patchId:null,type:'observation',status:'pending',product:'FC Online',region:'KR',
    device:null,url:null,title:'QA',summary:'QA',excerptLocation:'QA',publishedAt:null,effectiveAt:null,expiresAt:null,
    retrievedAt:now,createdAt:now,updatedAt:now};
  const data={...legacy,format:'fc-insight-2/2',sources:[source]};
  for(const change of [{status:'verified'},{url:'javascript:alert(1)'},{title:'<script>'},{type:'official-rule',url:'https://fconline.nexon.com.invalid/'},{retrievedAt:'2026-02-30T00:00:00.000Z'},{extra:true}]){
    try{validateBackup({...data,sources:[{...source,...change}]});return 'invalid source'}catch{}
  }
  for(const bad of [{...data,sources:[source,source]},{...data,format:legacy.format}]){
    try{validateBackup(bad);return 'invalid format'}catch{}
  }
  if(await transfer(data)!==1||await transfer(JSON.parse(JSON.stringify(await transfer())))!==0)return 'round trip';
  try{await transfer({...data,reviews:[review],sources:[{...source,title:'changed'}]});return 'collision accepted'}
  catch(error){if(!error.message.includes('충돌'))throw error}
  const result=await transfer();
  if(result.reviews.length||result.sources[0].title!=='QA'||result.format!==data.format)return 'rollback';
  if(await transfer({...legacy,reviews:[review]})!==1||(await transfer()).sources.length!==1)return 'legacy merge';
  return 'pass';
}

export async function contracts({visit,ev}){
  const old=Number(process.argv.at(-1));
  assert.ok([0,1,2,3,4,5,6,7].includes(old));
  await visit('media/sample-1.jpg',390);
  assert.equal(await ev('('+run.toString()+')('+old+').catch(e=>e.message)',true),'pass');
  console.log('PASS',old||'empty','→ v8',old?'preservation':'sources, legacy merge, rollback');
}
