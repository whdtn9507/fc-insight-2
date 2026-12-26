// coach.mjs | browser.mjs의 임시 Chrome에서 추천 → 검수 → 새 전술 → 경기 연결과 롤백을 검사한다.
import assert from 'node:assert/strict';
export async function coach({visit,ev,check}){
  await visit('coach.html',390);
  await check("document.getElementById('status').textContent.includes('저장한 진단이 없습니다')");
  await visit('profile.html',390);
  await check("!document.getElementById('save').disabled");
  await ev(`document.getElementById('currentTier').value='프로';document.getElementById('targetTier').value='마스터';
    document.querySelector('#tags input').click();
    for(const q of document.querySelectorAll('.rate'))q.querySelectorAll('input')[2].click();
    document.getElementById('save').click()`);
  await check("document.getElementById('saved').textContent.includes('저장 완료')");
  await (await import('./skills.mjs')).seedPractice(ev,[['keyboard','short']]);
  await visit('coach.html',1440);
  await check("document.querySelectorAll('#choices button').length===3&&document.getElementById('apply').disabled");
  assert.deepEqual(await ev("[...document.querySelectorAll('#choices button')].map(b=>b.dataset.plan)"),['link','narrow','cover']);
  const beforeCancel=await ev("(async()=>JSON.stringify(await (await import('./js/backup.js')).transfer()))()",true);
  await ev("document.getElementById('cancel').click()");
  assert.equal(await ev("(async()=>JSON.stringify(await (await import('./js/backup.js')).transfer()))()",true),beforeCancel);
  assert.equal(await ev("(async()=>!(await (await import('./js/backup.js')).transfer()).versions.length)()",true),true);
  await ev(`document.getElementById('retry').click();
    document.getElementById('squad').value='QA';
    document.querySelectorAll('#roster input').forEach((input,i)=>{input.value='선수'+i;input.dispatchEvent(new Event('input',{bubbles:true}))});
    document.querySelector('#instructions input').click();
    document.getElementById('reviewed').click();document.getElementById('apply').click()`);
  await check("document.getElementById('status').textContent.includes('v1 저장')");
  await visit('review.html',390);
  await check("document.getElementById('tactic').length===2");
  await ev(`document.getElementById('tactic').selectedIndex=1;
    for(const [k,v] of Object.entries({title:'QA',goals:'1',against:'0',task:'QA'}))document.getElementById(k).value=v;
    document.getElementById('save').click()`);
  await check("(async()=>!!(await (await import('./js/backup.js')).transfer()).reviews[0]?.versionId)()");
  const prior=await ev("(async()=>JSON.stringify(await (await import('./js/backup.js')).transfer()))()",true);
  await visit('coach.html',390);
  await check("document.getElementById('baseline').length===2");
  await ev("const b=document.getElementById('baseline');b.selectedIndex=1;b.dispatchEvent(new Event('change'));document.querySelectorAll('#choices button')[1].click()");
  await check("document.querySelectorAll('#original span').length===11&&document.querySelectorAll('#proposal span').length===11&&document.documentElement.scrollWidth<=innerWidth");
  await ev("document.querySelector('#reviewed').click();document.querySelector('#instructions input').click()");
  await check("document.getElementById('apply').disabled");
  await ev("document.querySelector('#reviewed').click();document.querySelector('#apply').click()");
  await check("document.getElementById('status').textContent.includes('v2 저장')");
  const after=await ev("(async()=>JSON.stringify(await (await import('./js/backup.js')).transfer()))()",true);
  const old=JSON.parse(prior),saved=JSON.parse(after);
  assert.deepEqual(saved.reviews,old.reviews);
  assert.deepEqual(saved.versions.find(v=>v.id===old.versions[0].id),old.versions[0]);
  assert.equal(saved.versions.length,2);
  assert.equal(saved.recommendations.length,2);
  assert.equal(await ev(`(async()=>{
    const {transfer,validateBackup}=await import('./js/backup.js');
    const {versions}=await import('./js/storage.js');
    const data=validateBackup(JSON.parse(JSON.stringify(await transfer())));
    const [a,b]=data.versions.slice().sort((x,y)=>x.number-y.number);
    if(data.format!=='fc-insight-2/5'||data.recommendations.length!==2||b.parentId!==a.id||!b.front.startsWith(a.front)||data.reviews[0].versionId!==a.id)return 'history';
    if(await transfer(data)!==0)return 'restore';
    try{await versions(b,data.recommendations[0]);return 'duplicate'}catch{}
    if((await versions()).length!==2)return 'partial save';
    data.recommendations[0].score=99;
    try{validateBackup(data);return 'tamper'}catch{}
    return 'pass';
  })().catch(e=>e.message)`,true),'pass');
  const next=saved.versions.find(v=>v.number===2);
  assert.notDeepEqual(next.players.map(p=>p.slot),old.versions[0].players.map(p=>p.slot));
  assert.deepEqual(next.players.map(p=>p.name),old.versions[0].players.map(p=>p.name));
  assert.ok(next.front.length>old.versions[0].front.length);
  await visit('review.html',390);
  await check("document.getElementById('tactic').length===3");
  await ev("document.getElementById('tactic').value="+JSON.stringify(next.id));
  await ev(`for(const [k,v] of Object.entries({title:'QA-v2',goals:'0',against:'0',task:'QA-v2'}))document.getElementById(k).value=v;
    document.getElementById('save').click()`);
  await check("(async()=>(await (await import('./js/backup.js')).transfer()).reviews.length===2)()");
  const reviews=await ev("(async()=>(await (await import('./js/backup.js')).transfer()).reviews)()",true);
  assert.equal(reviews.find(m=>m.title==='QA-v2').versionId,next.id);
  assert.deepEqual(reviews.find(m=>m.id===old.reviews[0].id),old.reviews[0]);
  await visit('coach.html',320);
  await check("document.querySelectorAll('#history details').length===2&&document.documentElement.scrollWidth<=innerWidth");
  // 전술을 연결한 예전 진단(v1)과 주 포메이션만 있는 새 진단(v2)을 함께 읽는다.
  const made=await ev(`(async()=>{
    const {transfer}=await import('./js/backup.js');const {identify}=await import('./js/formation.js');
    const data=await transfer(),source=data.profiles[0],score=data.assessments.find(a=>a.profileId===source.id),first=data.versions.find(v=>v.number===1);
    const add=(revision,createdAt,extra)=>{
      const {formation,...rest}=source,id=crypto.randomUUID();
      data.profiles.push({...rest,id,revision,createdAt,updatedAt:createdAt,...extra});
      data.assessments.push({...score,id:crypto.randomUUID(),profileId:id,createdAt});return id;
    };
    const old=add(2,'2027-01-01T00:00:00.000Z',{schemaVersion:1,tacticVersionId:first.id,bindings:'Q',roster:'예전 선수',frequency:'가끔'});
    const fresh=add(3,'2027-01-02T00:00:00.000Z',{formation:identify(first.players)}),free=add(4,'2027-01-03T00:00:00.000Z',{formation:'3-5-2'});
    await transfer(data);
    return {old,fresh,free,first:first.id,layout:identify(first.players),roster:(await transfer()).profiles.find(p=>p.id===old).roster};
  })()`,true);
  assert.equal(made.roster,'예전 선수');
  await visit('coach.html',1440);
  await check("document.getElementById('diagnosis').length===4&&!document.getElementById('results').hidden");
  for(const [id,want] of [[made.old,made.first],[made.fresh,made.first],[made.free,'']]){
    await ev("{const d=document.getElementById('diagnosis');d.value="+JSON.stringify(id)+";d.dispatchEvent(new Event('change'))}");
    assert.equal(await ev("document.getElementById('baseline').value"),want);
  }
  await check("document.getElementById('why').textContent.includes('주 포메이션 3-5-2에서 같은 포지션')&&document.getElementById('summary').textContent.includes('주 포메이션 3-5-2')");
  await visit('profile.html',390);
  await check("document.getElementById('mainFormation').value==='3-5-2'&&!document.getElementById('roster')&&!document.getElementById('bindings')");
  await ev("{const h=document.getElementById('history');h.value="+JSON.stringify(made.old)+";h.dispatchEvent(new Event('change'))}");
  assert.equal(await ev("document.getElementById('mainFormation').value"),made.layout);
  console.log('PASS coach: cancel, review, parent, rollback, backup, v1/v2 matches and reload');
}
