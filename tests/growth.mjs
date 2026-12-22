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
  await visit('growth.html',390);
  await check("document.querySelector('#linkId').length>0");
  await ev("document.querySelector('#compareMode').value='test';document.querySelector('#hypothesis').value='QA';document.querySelector('#experiment button').click()");
  await check("document.querySelector('#experimentMsg').textContent==='저장 완료'");
  await ev("document.querySelector('#obsDevice').value='keyboard';document.querySelector('#fact').value='QA';document.querySelector('#observation button').click()");
  await check("document.querySelector('#obsMsg').textContent==='저장 완료'");
  await visit('growth.html',320);
  await check("document.querySelector('#presets').length===2&&document.querySelector('#observations details')&&document.documentElement.scrollWidth<=innerWidth");
  assert.equal(await ev(`(async()=>{const {transfer,validateBackup}=await import('./js/backup.js');
    const d=validateBackup(JSON.parse(JSON.stringify(await transfer())));
    return d.reviews.find(r=>r.title==='test').context.playedAt==='2026-12-19T15:15:00.000Z'&&await transfer(d)===0})()`,true),true);
  console.log('PASS growth');
}
