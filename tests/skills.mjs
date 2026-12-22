// skills.mjs | browser.mjs의 임시 프로필로만 기술 탐색, 장치 분리, 백업을 확인한다.
import assert from 'node:assert/strict';
export async function skills({visit,ev,check}){
  await visit('profile.html',390);
  await check("!document.getElementById('save').disabled");
  await ev("document.getElementById('currentTier').value='프로';document.getElementById('targetTier').value='마스터';document.querySelector('#tags input').click();document.getElementById('save').click()");
  await check("document.getElementById('saved').textContent.includes('저장 완료')");
  await seedPractice(ev,[['keyboard','big'],['gamepad','big']]);
  await visit('skills.html',390);
  await check("document.querySelectorAll('#catalog button').length===17&&!document.querySelector('#practice,#history,.skillTop a,.task,#when,#avoid,#success,#detail,#moreSkill')&&document.querySelector('#change a')");
  await check("document.querySelectorAll('#catalog .combo').length===17&&!document.querySelector('#catalog input')&&!document.querySelector('#catalog').textContent.includes('미확인')&&document.querySelector('#catalog kbd').textContent==='S'");
  await check("document.querySelector('#keyboard .lit').textContent==='S'");
  await ev("document.querySelectorAll('#catalog button')[2].click()");
  await check("[...document.querySelectorAll('#keyboard .lit')].map(k=>k.textContent).sort().join('')==='SZ'");
  await ev("Array.from(document.querySelectorAll('#catalog button')).find(b=>b.firstChild.textContent==='공 멈추기').click()");
  await check("document.querySelectorAll('#keyboard .lit').length===1&&document.querySelector('#keyboard .lit').textContent==='E'");
  await ev("document.querySelector('#catalog button').click();document.querySelector('[data-device=gamepad]').click()");
  await check("document.querySelector('#keyboard').hidden");
  await check("document.querySelector('#catalog kbd').textContent==='A'");
  await ev("document.querySelector('[data-device=keyboard]').click()");
  await check("!document.querySelector('#catalog [data-id=big]')&&document.querySelector('#catalog button').dataset.id==='short'");
  await ev("document.querySelector('[data-group=tricks]').click()");
  await check("document.querySelectorAll('#catalog button').length===11&&document.querySelector('#category').parentElement.hidden&&!document.querySelector('#catalog [data-id=short]')");
  await check("document.querySelectorAll('.starLabel').length===6");
  for(let n=1;n<=6;n++){
    await ev("document.querySelector('#starLevels').children["+n+"].click()");
    await check("document.querySelectorAll('.starLabel').length===1&&document.querySelector('.starLabel').textContent.startsWith('"+n+"성')&&document.documentElement.scrollWidth<=innerWidth");
  }
  await check("document.querySelector('#binding').textContent==='Shift + ← + → + →'");
  await ev("document.querySelector('#starLevels button').click()");
  await ev("const alias=document.querySelector('#search');alias.value='드로그백';alias.dispatchEvent(new Event('input'))");
  await check("document.querySelector('#binding').textContent==='Z + ←'&&document.querySelector('.starLabel').textContent.startsWith('2성')");
  await ev("const field=document.querySelector('#search');field.value='빅 페인트';field.dispatchEvent(new Event('input'));");
  await check("document.querySelectorAll('#catalog button').length===1&&document.querySelector('#binding').textContent.includes('Shift')");
  await ev("document.querySelector('[data-device=gamepad]').click()");
  await check("document.querySelector('#binding').textContent.includes('LT')&&document.querySelector('#keyGroups').hidden");
  await ev("document.querySelector('#patch').selectedIndex=1;document.querySelector('#patch').dispatchEvent(new Event('change'))");
  await check("document.querySelector('#change h3').textContent==='트릭스터 연속 사용'");
  await visit('skills.html',1440);
  await check("document.querySelectorAll('#catalog button').length===17");
  await ev("document.querySelector('[data-group=tricks]').click()");
  await check("document.querySelector('#catalog [data-id=big]')");
  await ev("document.querySelector('#catalog [data-id=big]').click();document.querySelector('#patchList [data-id=kr-20260625]').click()");
  await check("document.getElementById('patch').value==='kr-20260625'&&document.querySelector('#change a').href.startsWith('https://')");
  await ev("document.querySelector('#patchList button').click()");
  await check("document.querySelector('#change h3').textContent==='패스 선택과 자키'");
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
  console.log('PASS skills, linked profile, device filters, categories, legacy validation, patch links, backup');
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
