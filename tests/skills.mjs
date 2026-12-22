// skills.mjs | browser.mjs의 임시 프로필로만 기술 탐색, 장치 분리, 백업을 확인한다.
import assert from 'node:assert/strict';
export async function skills({visit,ev,check}){
  await visit('profile.html',390);
  await check("!document.getElementById('save').disabled");
  await ev("document.getElementById('currentTier').value='프로';document.getElementById('targetTier').value='마스터';document.querySelector('#tags input').click();document.getElementById('save').click()");
  await check("document.getElementById('saved').textContent.includes('저장 완료')");
  await visit('skills.html',390);
  await check("document.querySelectorAll('#catalog button').length===26&&document.getElementById('profileInfo').textContent.includes('#1')");
  await check("document.querySelectorAll('#catalog kbd').length===26&&!document.querySelector('#catalog input')&&!document.querySelector('#catalog').textContent.includes('미확인')&&document.querySelector('#catalog kbd').textContent==='S'");
  await ev("document.querySelector('[data-device=gamepad]').click()");
  await check("document.querySelector('#catalog kbd').textContent==='A'");
  await ev("document.querySelector('[data-device=keyboard]').click()");
  await ev(`window.put=(k,v)=>{const o=document.getElementById(k);o.value=v;o.dispatchEvent(new Event('input',{bubbles:true}))};
    put('search','빅 페인트');put('attempts','3');put('successes','4');document.getElementById('save').click()`);
  await check("!document.getElementById('successes').validity.valid&&document.getElementById('keys').textContent.includes('Shift')&&document.getElementById('condition').textContent.includes('트릭스터')");
  await ev("put('successes','0');put('note','<img src=x>');put('state','알고 있음');document.querySelector('[data-device=gamepad]').click()");
  await check("document.getElementById('keys').textContent.includes('LT')&&!document.getElementById('attempts').value");
  await ev("put('state','실전 적용');document.getElementById('save').click()");
  await check("document.getElementById('stats').textContent.includes('횟수 미입력')");
  await ev("document.querySelector('[data-device=keyboard]').click();document.getElementById('save').click()");
  await check("document.getElementById('stats').textContent.includes('성공 0 / 시도 3')&&!document.querySelector('#history img')");
  await visit('skills.html',1440);
  await check("document.querySelector('#catalog [data-id=big]')");
  await ev("document.querySelector('#catalog [data-id=big]').click();document.querySelector('#related a').click()");
  await check("document.getElementById('patch').value==='kr-20260625'&&document.getElementById('state').value==='알고 있음'");
  await check("document.querySelector('#history details').textContent.includes('기록 당시 기본 조작')");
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
  console.log('PASS skills, linked profile, device isolation, drafts, validation, XSS, patch links, backup');
}
