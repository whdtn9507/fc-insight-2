// combined.mjs | 첨부 4장 검수부터 저장·재조회까지 임시 Chrome 프로필에서만 검사한다.
import assert from 'node:assert/strict';
import {corrections} from '../web/js/combined.js';
export async function combined({visit,ev,call,check,pause}){
  assert.deepEqual(corrections('미셀살가도',['미첼 살가도','이름','미첼 살가도']),['미첼 살가도']);
  const files=JSON.parse(process.env.FC_TEST_IMAGES).slice(0,4).reverse();
  await visit('tactics.html',390);
  const {root}=await call('DOM.getDocument');
  const {nodeId}=await call('DOM.querySelector',{nodeId:root.nodeId,selector:'#mergeFiles'});
  await ev("const el=id=>document.getElementById(id);el('merge').open=true");
  await call('DOM.setFileInputFiles',{nodeId,files});
  await (await import('./stability.mjs')).scales(ev);
  await ev("el('keepCorrections').checked=true;el('mergeRead').click()");
  for(let i=0;i<200&&await ev("el('mergeRead').disabled");i++)await pause(200);
  console.log(await ev("el('mergeStatus').textContent"));
  await check("!el('mergeApply').disabled");
  await ev("const rows=[...el('mergeRows').querySelectorAll('.panelCells')].map(x=>[...x.querySelectorAll('input,select')]);");
  const picks=await ev("rows.slice(11).map(r=>r.map(x=>x.value))");
  console.log(picks);
  await ev("const modes=el('mergeRows').querySelectorAll('button[aria-pressed]');modes[1].click()");
  await check("el('mergeRows').querySelectorAll('fieldset[hidden]').length>0&&modes[1].getAttribute('aria-pressed')==='true'");
  await ev('modes[0].click()');
  assert.equal(picks.length,10);
  assert.equal(await ev('document.documentElement.scrollWidth<=innerWidth'),true);
  await ev("el('mergeApply').click()");
  await check("el('mergeStatus').textContent.includes('확인')&&!el('name').value");
  await ev("rows[6][0].value=6;rows[6][1].value='LB';rows[3][2].value='니코 윌리암스';rows[9][2].value='미첼 살가도';rows[11][0].value=1;el('mergeApply').click()");
  await check("el('mergeStatus').textContent.includes('중복')&&!el('name').value");
  await ev("rows[11][0].value=0;window.confirm=()=>false;el('mergeApply').click()");
  await check("!el('name').value");
  await ev("window.confirm=()=>true;el('mergeApply').click()");
  console.log(await ev("el('mergeStatus').textContent"));
  await check("el('count').textContent.includes('11 / 11')&&el('orders').value==='SR2'&&el('back').value.includes('폭 5')");
  await ev("el('squad').value='QA';el('label').value='통합';el('save').click()");
  await check("el('feedback').textContent.includes('저장 완료')");
  const id=await ev("el('versions').value");
  await visit('tactics.html?id='+id,1440);
  await check("document.querySelector('#orders').value==='SR2'&&!document.querySelector('#defense').value");
  const saved=await ev(`(async()=>{const {versions}=await import('./js/storage.js');return (await versions())[0].players.map(p=>[p.position,p.attack,p.defense,p.orders])})()`,true);
  console.log(saved);
  assert.deepEqual(saved[10],['GK','','','']);
  assert.equal(saved.length,11);
  assert.deepEqual(saved.map(p=>p.slice(1)),[
    ['3','','SR2'],['3','1','AR1 SR2'],['3','','DS1 SC1'],['3','','SC2'],['1','3','AS1 DP1'],
    ['3','3',''],['1','3','AR2'],['1','3',''],['1','3',''],['1','3','AR2'],['','','']
  ]);
  const doc=await call('DOM.getDocument');
  const target=await call('DOM.querySelector',{nodeId:doc.root.nodeId,selector:'#mergeFiles'});
  await call('DOM.setFileInputFiles',{nodeId:target.nodeId,files:files.filter(f=>[files[0],files[2]].includes(f))});
  await ev("document.querySelector('#merge').open=true;document.querySelector('#mergeRead').click()");
  for(let i=0;i<200&&await ev("document.querySelector('#mergeRead').disabled");i++)await pause(200);
  await check("document.querySelector('#mergeRows').textContent.includes('미첼 살가도')&&document.documentElement.scrollWidth<=innerWidth");
  await check("[...document.querySelectorAll('#mergeRows button')].some(b=>b.textContent.includes('니코 윌리암스'))");
  await check("[...document.querySelectorAll('#mergeRows button')].some(b=>b.textContent.includes('교정 1회'))");
  await ev(`window.confirm=()=>true;
    const roleInputs=[...document.querySelectorAll('#mergeRows .panelCells')].slice(0,11);
    'LW ST RW LCM CM RCM LB LCB RCB RB GK'.split(' ').forEach((r,i)=>roleInputs[i].querySelectorAll('select')[1].value=r);
    [...document.querySelectorAll('#mergeRows button')].find(b=>b.textContent.includes('포지션 구성')).click()`);
  await check("document.querySelector('#mergeStatus').textContent.includes('4-3-3')&&new Set(roleInputs.map(row=>row.querySelector('select').value)).size===11");
  await ev("document.querySelector('#forgetCorrections').click()");
  await check("!localStorage.getItem('fc2.ocr.history.v1')");
  await ev("document.querySelector('#mergeReset').click()");
  await check("!document.querySelector('#mergeRows').childElementCount");
  console.log('PASS two captures and saved name suggestions');
  console.log('PASS 4 images, 11 starters, validation, cancellation, save & reload');
}
