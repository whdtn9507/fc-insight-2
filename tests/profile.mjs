// profile.mjs | browser.mjs의 격리 프로필에서만 진단과 백업을 확인한다. 개인 DB 사용 금지.
import assert from 'node:assert/strict';
export async function profile({visit,ev,check}){
  if(!process.argv.includes('--profile'))throw Error('isolated test only');
  for(const w of [320,390,768,820,1024,1440]){
    await visit('profile.html',w);
    await check("!document.getElementById('save').disabled&&document.querySelectorAll('#questions select').length===18");
    await check("document.documentElement.scrollWidth<=innerWidth&&[...document.querySelectorAll('main select')].every(s=>s.getBoundingClientRect().right<=innerWidth)");
  }
  await ev(`window.setP=(id,v)=>{const el=document.getElementById(id);el.value=v;el.dispatchEvent(new Event('input',{bubbles:true}))};
    setP('currentTier','프로');setP('targetTier','세미프로');setP('budgetBp','90071992547409931234');
    document.getElementById('save').click()`);
  await check("!document.getElementById('playText').validity.valid");
  await ev(`document.querySelector('#tags input').click();
    window.rate=v=>{for(const q of document.querySelectorAll('#questions select')){q.value=v;q.dispatchEvent(new Event('input',{bubbles:true}))}};
    rate('0');document.querySelector('[data-device=gamepad]').click()`);
  await check("!document.getElementById('budgetBp').value&&document.getElementById('grade').textContent==='미진단'");
  await ev("setP('currentTier','프로');setP('targetTier','마스터');setP('playText','<img onerror=alert(1)>');setP('budgetBp','0');document.getElementById('save').click()");
  await check("document.getElementById('saved').textContent.includes('미진단')");
  await ev("document.querySelector('[data-device=keyboard]').click()");
  await check("document.getElementById('grade').textContent.includes('잠정 D')&&document.getElementById('goal').textContent.includes('유지')");
  await ev(`const originalAdd=IDBObjectStore.prototype.add;
    IDBObjectStore.prototype.add=function(...args){
      if(this.name==='assessments')throw Error('simulated failure');
      return originalAdd.apply(this,args)
    };
    document.getElementById('save').click()`);
  await check("document.getElementById('saved').textContent.includes('저장 실패')&&document.getElementById('budgetBp').value==='90071992547409931234'");
  await ev("IDBObjectStore.prototype.add=originalAdd;document.getElementById('save').click()");
  await check("document.getElementById('saved').textContent.includes('#1')");
  await ev("rate('4');document.getElementById('save').click()");
  await check("document.getElementById('saved').textContent.includes('잠정 SS')");
  await visit('profile.html',390);
  await check("document.getElementById('history').length===3&&document.getElementById('grade').textContent.includes('잠정 SS')");
  await ev("const past=document.getElementById('history');past.selectedIndex=2;past.dispatchEvent(new Event('change'))");
  await check("document.getElementById('grade').textContent.includes('잠정 D')&&document.getElementById('budgetBp').value==='90071992547409931234'");
  await ev("document.querySelector('[data-device=gamepad]').click()");
  await check("document.getElementById('history').length===2&&document.getElementById('budgetBp').value==='0'&&!document.querySelector('main img')");
  assert.equal(await ev(`(async()=>{
    const {transfer,validateBackup}=await import('./js/backup.js');
    const data=validateBackup(JSON.parse(JSON.stringify(await transfer())));
    if(data.format!=='fc-insight-2/3'||data.profiles.length!==3||await transfer(data)!==0)return 'backup';
    const bad=structuredClone(data);bad.assessments[0].grade='forged';
    try{await transfer(bad);return 'grade'}catch{}
    const copy=structuredClone(data);copy.profiles[0].tacticVersionId=crypto.randomUUID();
    try{await transfer(copy);return 'missing version'}catch{}
    const {connect}=await import('./js/storage.js');
    const db=await connect();
    if(data.versions.length||data.reviews.length||data.sources.length||!data.profiles.every(p=>p.currentTier==='프로'))throw Error('unexpected fixture');
    await new Promise((resolve,reject)=>{
      const tx=db.transaction(['profiles','assessments'],'readwrite');
      for(const k of ['profiles','assessments'])tx.objectStore(k).clear();
      tx.oncomplete=resolve;tx.onabort=reject;
    });
    db.close();
    if(await transfer(data)!==6||JSON.stringify(data)!==JSON.stringify(await transfer()))return 'restore';
    return 'pass';
  })().catch(e=>e.message)`,true),'pass');
  console.log('PASS diagnosis, device drafts, 0 vs null, revisions, BP, grades, backup and restore');
}
