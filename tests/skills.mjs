// skills.mjs | browser.mjs의 임시 프로필로만 기술 탐색, 장치 분리, 백업을 확인한다.
import assert from 'node:assert/strict';
export async function skills({visit,ev,check}){
  await visit('profile.html',390);
  await check("!document.getElementById('save').disabled");
  await ev("document.getElementById('currentTier').value='프로';document.getElementById('targetTier').value='마스터';document.querySelector('#tags input').click();document.getElementById('save').click()");
  await check("document.getElementById('saved').textContent.includes('저장 완료')");
  await seedPractice(ev,[['keyboard','big'],['gamepad','big']]);
  await visit('skills.html',390);
  await check("document.querySelectorAll('#catalog button').length===17&&!document.querySelector('#practice,#history,.skillTop a,.task,#when,#avoid,#success,#detail,#moreSkill')&&!document.querySelector('#updates,#patchList,#patch,#change')");
  await check("document.querySelectorAll('#catalog .combo').length===17&&!document.querySelector('#catalog input')&&!document.querySelector('#catalog').textContent.includes('미확인')&&document.querySelector('#catalog kbd').textContent==='S'");
  await check("document.querySelector('#keyboard .lit').textContent==='S'");
  await ev("document.querySelectorAll('#catalog button')[2].click()");
  await check("[...document.querySelectorAll('#keyboard .lit')].map(k=>k.textContent).sort().join('')==='SZ'");
  await ev("Array.from(document.querySelectorAll('#catalog button')).find(b=>b.firstChild.textContent==='공 멈추기').click()");
  await check("document.querySelectorAll('#keyboard .lit').length===1&&document.querySelector('#keyboard .lit').textContent==='E'");
  await ev("document.querySelector('#catalog button').click();document.querySelector('[data-device=gamepad]').click()");
  await check("document.querySelector('#keyboard').hidden");
  await check("document.querySelector('#catalog kbd').textContent==='A'");
  const padLayout=()=>ev("['#keyGuide','#search','#catalog button'].map(s=>Math.round(document.querySelector(s).getBoundingClientRect().top+scrollY))");
  await check("document.querySelectorAll('#pad [data-pad] .press').length===10&&document.querySelector('#pad [data-pad=A].lit')&&getComputedStyle(document.querySelector('#pad .lit .press')).fill!==getComputedStyle(document.querySelector('#pad [data-pad=B] .press')).fill");
  const initialPad=await padLayout();
  await ev("document.querySelector('[data-group=tricks]').click()");
  assert.deepEqual(await padLayout(),initialPad);
  await ev("document.querySelector('[data-group=basic]').click()");
  await ev("document.querySelector('[data-device=keyboard]').click()");
  await check("!document.querySelector('#catalog [data-id=big]')&&document.querySelector('#catalog button').dataset.id==='short'");
  await ev("document.querySelector('[data-group=tricks]').click()");
  await check("document.querySelector('#starLevels').options.length===6&&document.querySelectorAll('#catalog button').length===4&&document.querySelector('#category').parentElement.hidden");
  const change=n=>ev("document.querySelector('#starLevels').value="+n+";document.querySelector('#starLevels').dispatchEvent(new Event('change'))");
  for(const device of ['gamepad','keyboard']){
    await ev("document.querySelector('[data-device="+device+"]').click()");
    for(const n of [1,2,3,4,5,6]){
      await change(n);
      await check("document.querySelectorAll('#catalog button').length==="+[0,4,17,22,18,33,1][n]);
      await check("Array.from(document.querySelectorAll('#catalog button')).every(b=>{b.click();return b.getAttribute('aria-pressed')==='true'&&document.querySelector('#binding').textContent&&document.querySelector('"+(device==='keyboard'?'#keyboard':'#pad')+" .lit')&&document.documentElement.scrollWidth<=innerWidth})");
    }
  }
  await check("document.querySelector('#binding').textContent==='Shift + ← + → + →'");
  await change(2);
  await ev("const alias=document.querySelector('#search');alias.value='드로그백';alias.dispatchEvent(new Event('input'))");
  await check("document.querySelector('#binding').textContent==='Z + ←'&&document.querySelector('.starLabel').textContent.startsWith('2성')");
  await ev("const field=document.querySelector('#search');field.value='빅 페인트';field.dispatchEvent(new Event('input'));");
  await check("document.querySelectorAll('#catalog button').length===1&&document.querySelector('#binding').textContent.includes('Shift')");
  await ev("document.querySelector('[data-device=gamepad]').click()");
  await check("document.querySelector('#binding').textContent.includes('LT')&&document.querySelector('#pad [data-pad=LT].lit')&&document.querySelector('#catalog [data-id=big][aria-pressed=true]')");
  await visit('skills.html',1440);
  await check("document.querySelectorAll('#catalog button').length===17");
  await ev("document.querySelector('[data-group=tricks]').click()");
  await change(2);
  await check("document.querySelector('#catalog [data-id=big]')&&document.querySelectorAll('#catalog button').length===17&&document.documentElement.scrollWidth<=innerWidth");
  await check("!document.querySelector('#updates,#patchList,#patch,#change')&&document.querySelector('#starGuide a').href.startsWith('https://fconline.nexon.com/')");
  assert.equal(await ev(`(async()=>{
    const {transfer,validateBackup}=await import('./js/backup.js');
    const file=validateBackup(JSON.parse(JSON.stringify(await transfer())));
    if(file.format!=='fc-insight-2/4'||file.skillProgress.length!==2||await transfer(file)!==0)return 'roundtrip';
    const keyboard=file.skillProgress.find(x=>x.device==='keyboard');
    if(!keyboard.profileId||keyboard.successes!==0)return 'profile';
    for(const change of [{device:'gamepad'},{successes:5},{controlId:'bad'},{patchId:null},{catalogVersion:'future'},{state:'official'}]){
      const copy=structuredClone(file);
      Object.assign(copy.skillProgress.find(r=>r.id===keyboard.id),change);
      try{await transfer(copy);return 'accepted '+JSON.stringify(change)}catch{}
    }
    const extra=structuredClone(file);
    extra.skillProgress=[{...keyboard,id:crypto.randomUUID(),successes:2}];
    if(await transfer(extra)!==1)return 'merge';
    return 'pass';
  })().catch(e=>e.message)`,true),'pass');
  console.log('PASS skills, linked profile, device filters, categories, legacy validation, guide link, backup');
}

// 기존 연습 기록 호환성 검사용. 격리된 테스트 브라우저에만 백업 표본을 만든다.
export async function seedPractice(ev,ids){
  const result=await ev(`(async()=>{
    const {transfer}=await import('./js/backup.js');
    const {controls,catalogVersion}=await import('./js/knowledge.js');
    const data=await transfer();
    data.format='fc-insight-2/4';
    data.sources??=[];
    data.skillProgress=${JSON.stringify(ids)}.map(([device,id])=>({
      id:crypto.randomUUID(),schemaVersion:1,device,controlId:id,catalogVersion,
      patchId:controls.find(c=>c.id===id).patchId,profileId:data.profiles.find(p=>p.device===device)?.id??null,
      evidenceType:'self',updatedAt:new Date().toISOString(),state:'실전 적용',custom:null,note:null,attempts:3,successes:0
    }));
    return transfer(data);
  })()`,true);
  if(result!==ids.length)throw Error('기존 기록 준비 실패 '+result);
}
