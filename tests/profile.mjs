// profile.mjs | browser.mjs의 격리 프로필에서만 진단과 백업을 확인한다. 개인 DB 사용 금지.
import assert from 'node:assert/strict';
export async function profile({visit,ev,check}){
  if(!process.argv.includes('--profile'))throw Error('isolated test only');
  for(const w of [320,390,768,820,1024,1440]){
    await visit('profile.html',w);
    await check("!document.getElementById('save').disabled&&document.querySelectorAll('#questions .rate').length===18");
    await check("document.documentElement.scrollWidth<=innerWidth&&[...document.querySelectorAll('main select')].every(s=>s.getBoundingClientRect().right<=innerWidth)");
  }
  // 한 영역씩 보이고, 숨긴 단계의 필수 항목이 비면 그 단계로 돌아간다.
  for(const w of [320,1440]){
    await visit('profile.html',w);
    await check("!document.getElementById('save').disabled");
    for(let i=0;i<7;i++){
      await check("document.querySelectorAll('.step:not([hidden])').length===1&&document.querySelector('#steps [aria-current] b').textContent==='"+(i+1)+"'&&document.documentElement.scrollWidth<=innerWidth&&[...document.querySelectorAll('.step:not([hidden]) .rate label')].every(l=>l.offsetHeight>=44&&l.offsetWidth>=40)");
      if(i<6)await ev("document.getElementById('nextStep').click()");
    }
    await check("document.getElementById('nextStep').hidden");
  }
  await ev("document.getElementById('save').click()");
  await check("!document.getElementById('styleStep').hidden&&document.activeElement.id==='currentTier'");
  // 답 지우기는 0점이 아니라 무응답이며, 일부만 답하면 면을 그리지 않는다.
  await ev("window.q=i=>document.querySelectorAll('.rate')[i];for(const i of [0,1,2])q(i).querySelectorAll('input')[4].click();for(const i of [3,4,5])q(i).querySelectorAll('input')[0].click()");
  await check("document.querySelectorAll('#radar circle').length===2&&!document.querySelector('#radar .area')&&document.getElementById('focus').textContent.includes('가장 강한 영역공격')&&document.getElementById('focus').textContent.includes('먼저 연습할 영역수비')&&document.querySelectorAll('.rate .on').length===18");
  await ev("q(3).parentNode.querySelector('button').click()");
  await check("document.querySelectorAll('#radar circle').length===1&&document.getElementById('progress').textContent.startsWith('5 /')");
  await visit('profile.html',1440);
  await check("!document.getElementById('save').disabled");
  // 구단가치: 콤마는 화면에만 넣고, 커서 자리를 지키며, 글자가 섞인 값을 다른 금액으로 바꾸지 않는다.
  assert.deepEqual(await ev(`(()=>{
    const el=document.getElementById('budgetBp'),out=[];
    const type=(v,at=v.length)=>{el.focus();el.value=v;el.setSelectionRange(at,at);el.dispatchEvent(new Event('input',{bubbles:true}));
      out.push([el.value,el.selectionStart,el.validity.valid,document.getElementById('budgetText').textContent])};
    type('1234');type('12934,567',3);type('120000000');type('1억');type('10000000000000001');type('9'.repeat(101));type('');
    return out})()`),[
    ['1,234',5,true,'1,234 BP'],['12,934,567',4,true,'1,293만 4,567 BP'],['120,000,000',11,true,'1억 2,000만 BP'],
    ['1억',2,false,'숫자만 입력해 주세요. 콤마는 자동으로 들어갑니다.'],
    ['10,000,000,000,000,001',22,true,'1경 1 BP · 예전 단위로 적었다면 새 단위로는 1억 1 BP입니다.'],
    [`99,${Array(33).fill('999').join(',')}`,134,false,'금액이 너무 큽니다. 다시 확인해 주세요.'],
    ['',0,true,'콤마는 자동으로 들어갑니다. 2026년 8월에 바뀐 새 단위로 적어 주세요.']]);
  assert.equal(await ev("{const el=document.getElementById('budgetBp');el.value='1200';el.dispatchEvent(new InputEvent('input',{bubbles:true,isComposing:true}));const during=el.value;el.dispatchEvent(new CompositionEvent('compositionend'));during+' '+el.value}"),'1200 1,200');
  await ev(`window.setP=(id,v)=>{const el=document.getElementById(id);el.value=v;el.dispatchEvent(new Event('input',{bubbles:true}))};
    setP('currentTier','프로');setP('targetTier','세미프로');setP('budgetBp','90071992547409931234');setP('mainFormation','4-3-3');
    document.getElementById('save').click()`);
  await check("!document.getElementById('playText').validity.valid");
  await ev(`document.querySelector('#tags input').click();
    window.rate=v=>{for(const q of document.querySelectorAll('.rate'))q.querySelectorAll('input')[v].click()};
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
  await check("document.getElementById('saved').textContent.includes('저장 실패')&&document.getElementById('budgetBp').value==='90,071,992,547,409,931,234'");
  await ev("IDBObjectStore.prototype.add=originalAdd;document.getElementById('save').click()");
  await check("document.getElementById('saved').textContent.includes('#1')");
  await ev("rate('4');document.getElementById('save').click()");
  await check("document.getElementById('saved').textContent.includes('잠정 SS')");
  await visit('profile.html',390);
  await check("document.getElementById('history').length===3&&document.getElementById('grade').textContent.includes('잠정 SS')");
  await ev("const past=document.getElementById('history');past.selectedIndex=2;past.dispatchEvent(new Event('change'))");
  await check("document.getElementById('grade').textContent.includes('잠정 D')&&document.getElementById('budgetBp').value==='90,071,992,547,409,931,234'");
  await ev("document.querySelector('[data-device=gamepad]').click()");
  await check("document.getElementById('history').length===2&&document.getElementById('budgetBp').value==='0'&&!document.querySelector('main img')");
  assert.equal(await ev(`(async()=>{
    const {transfer,validateBackup}=await import('./js/backup.js');
    const data=validateBackup(JSON.parse(JSON.stringify(await transfer())));
    if(!data.profiles.some(p=>p.budgetBp==='90071992547409931234')||data.profiles.some(p=>p.budgetBp?.includes(',')))throw Error('budget');
    if(data.format!=='fc-insight-2/3'||data.profiles.length!==3||await transfer(data)!==0)return 'backup';
    const bad=structuredClone(data);bad.assessments[0].grade='forged';
    try{await transfer(bad);return 'grade'}catch{}
    const copy=structuredClone(data);copy.profiles[0].formation='4-4-4';
    try{await transfer(copy);return 'formation'}catch{}
    if(data.profiles.filter(p=>p.formation==='4-3-3').length!==2||data.profiles.some(p=>p.schemaVersion!==2||'roster' in p||'bindings' in p))return 'shape';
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
