// growth.mjs | coach.mjs의 격리된 경기에서만 검증한다.
import {coach} from './coach.mjs';
import assert from 'node:assert/strict';
export async function growth({visit,ev,check}){
  await coach({visit,ev,check});
  await visit('review.html',390);
  await check("document.getElementById('tactic').length===3");
  await ev(`document.getElementById('tactic').selectedIndex=1;
  for(const [k,v] of Object.entries({mode:'test',matchType:'공식경기 1vs1',patchId:'kr-20261210',device:'keyboard',playedAt:'2026-12-20T00:15',problem:'QA',title:'test',goals:'0',against:'0',task:'test'})){
    const n=document.getElementById(k);n.value=v;n.dispatchEvent(new Event('change',{bubbles:true}))
  }document.getElementById('save').click()`);
  await check("(async()=>(await (await import('./js/backup.js')).transfer()).reviews.length===3)()");
  // 조건을 고르지 않으면 분류하지 않은 경기도 요약에 들어가고, 고르면 빠진 건수를 알린다.
  await visit('analysis.html',390);
  await check("document.querySelector('#summary').textContent.includes('저장 3경기')&&document.querySelector('#filterNote').textContent.includes('모든 경기')");
  const choose=(id,v)=>ev("{const n=document.getElementById('"+id+"');n.value='"+v+"';n.dispatchEvent(new Event('change',{bubbles:true}))}");
  const plain=await ev("(async()=>(await (await import('./js/backup.js')).transfer()).reviews.filter(r=>!r.context).length)()",true);
  const mode=await ev("(async()=>(await (await import('./js/backup.js')).transfer()).reviews.filter(r=>r.context?.mode==='test').length)()",true);
  assert.ok(mode>=1);
  await choose('mode','test');
  await check("document.querySelector('#summary').textContent.includes('저장 "+mode+"경기')&&document.querySelector('#filterNote').textContent.includes('3경기 중 "+mode+"경기')");
  assert.equal(await ev("document.querySelector('#filterNote').textContent.includes('분류하지 않은')"),plain>0);
  await choose('mode','none');
  await check("document.querySelector('#summary').textContent.includes('저장 "+plain+"경기')&&document.querySelector('#device').disabled");
  await choose('mode','');
  await choose('from','2026-12-21');await choose('to','2026-12-20');
  await check("document.querySelector('#rangeError').textContent.includes('종료일')&&document.querySelector('#summary').textContent.includes('저장 3경기')");
  await ev("document.getElementById('resetFilters').click()");
  await check("document.querySelector('#rangeError').textContent===''&&document.querySelector('#summary').textContent.includes('저장 3경기')&&!document.querySelector('#progress').hidden&&document.querySelector('#changes table')");
  // 예전 성장 리포트 주소는 같은 내용이 있는 새 위치로 연결된다.
  await visit('growth.html#compare',390);
  await check("location.pathname.endsWith('/analysis.html')&&!document.querySelector('#paired').hidden&&document.querySelector('#direct').hidden&&document.querySelector('#linkId').length>0");
  assert.equal(await ev("document.querySelector('#pairResult').textContent.includes('분류 안 함')"),await ev(`(async()=>{const d=await (await import('./js/backup.js')).transfer(),r=d.recommendations.find(r=>r.appliedVersionId&&d.versions.find(v=>v.id===r.appliedVersionId)?.parentId&&r.id===document.querySelector('#linkId').value),b=d.versions.find(v=>v.id===r.appliedVersionId);return d.reviews.some(x=>!x.context&&[b.id,b.parentId].includes(x.versionId))})()`,true));
  await ev("document.querySelector('#compareMode').value='test';document.querySelector('#hypothesis').value='QA';document.querySelector('#experiment button').click()");
  await check("document.querySelector('#experimentMsg').textContent==='저장 완료'");
  await visit('growth.html#practice',390);
  await check("location.pathname.endsWith('/review.html')&&document.querySelector('#situation').open&&document.querySelector('#obsAction').value.length>0");
  await ev("document.querySelector('#obsDevice').value='keyboard';document.querySelector('#obsFact').value='QA';document.querySelector('#observation button').click()");
  await check("document.querySelector('#obsMsg').textContent==='저장 완료'");
  await check("document.querySelector('#observations details')");
  // 이미 열린 화면에서 주소만 바뀌어도 추천 비교가 펼쳐져야 한다.
  await visit('analysis.html',390);
  await ev("location.hash='#paired'");
  await check("!document.querySelector('#paired').hidden");
  for(const width of [320,390,1440]){
    await visit('review.html#situation',width);
    await check("document.querySelector('#observations details')&&document.documentElement.scrollWidth<=innerWidth");
    await visit('analysis.html#paired',width);
    await ev("document.querySelectorAll('main details').forEach(d=>{d.open=true})");
    await check("document.querySelector('#presets').length===2&&document.querySelector('#pairResult table')&&document.documentElement.scrollWidth<=innerWidth");
  }
  assert.equal(await ev(`(async()=>{const {transfer,validateBackup}=await import('./js/backup.js');
    const d=validateBackup(JSON.parse(JSON.stringify(await transfer())));
    return d.reviews.find(r=>r.title==='test').context.playedAt==='2026-12-19T15:15:00.000Z'&&await transfer(d)===0})()`,true),true);
  console.log('PASS growth');
}
