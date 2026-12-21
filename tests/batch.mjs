// batch.mjs | 격리된 Chrome에서 목록 및 상세 원본을 검수한다. 실제 사용자 기록에 실행하지 않는다.
import assert from 'node:assert/strict';
export async function batch({visit,ev,call,check,pause}){
  await visit('review.html',390);
  const {root}=await call('DOM.getDocument');
  async function upload(selector,files){
    const {nodeId}=await call('DOM.querySelector',{nodeId:root.nodeId,selector});
    await call('DOM.setFileInputFiles',{nodeId,files});
  }
  await upload('#capture',[JSON.parse(process.env.FC_TEST_IMAGES)[4]]);
  await check('!recognize.disabled');
  await ev("ocr.open=detailBatch.open=true;window.confirm=()=>true;recognize.click()");
  for(let i=0;i<160&&await ev("recognize.disabled");i++)await pause(200);
  await check('batchArea.querySelectorAll("fieldset").length===6');
  await ev(`const change=(e,v)=>{e.value=v;for(const type of ['input','change'])e.dispatchEvent(new Event(type,{bubbles:true}))};
    const list=[...batchArea.querySelectorAll('fieldset')]; list.forEach(b=>change(b.querySelector('select'),'left'))`);
  const files=JSON.parse(process.env.FC_DETAILS);
  await upload('#detailFiles',[...files,files[0]]);
  await ev('detailRead.click()');
  for(let i=0;i<200&&await ev("detailSave.disabled");i++)await pause(150);
  await check('!detailSave.disabled');
  await ev(`const rows=[...detailRows.querySelectorAll('fieldset')],opts=rows.slice(0,5).map(r=>r.querySelectorAll('select'));opts.forEach(s=>change(s[0],'left'))`);
  const scores=await ev("rows.slice(0,5).map(b=>b.querySelector('input').value)");
  console.log(scores,await ev('opts.map(s=>s[1].selectedIndex)'),await ev("list.map(b=>[...b.querySelectorAll('input')].at(-1).value)"));
  assert.deepEqual(scores,['2-4','6-2','3-4','2-2','2-3']);
  await check("rows[5].textContent.includes('중복')");
  await check("opts.map(s=>s[1].selectedIndex).join()==='0,0,1,1,1'");
  await check('document.documentElement.scrollWidth<=innerWidth');
  await ev("const lastScore=[...list[5].querySelectorAll('input')].at(-1); change(lastScore,'3-4')");
  await check("opts[2][1].options.length===3&&opts[2][1].value===''");
  await ev("change(lastScore,'1-4');change(opts[2][0],'right')");
  await check("opts[2][1].value===''");
  await ev("change(opts[2][0],'left')");
  await check("opts[2][1].selectedIndex===1");
  await ev("change(opts[0][2],'패');change(opts[1][2],'승');rows.slice(0,5).forEach(b=>b.querySelector('input[type=checkbox]').click());detailSave.click()");
  await check("detailMessage.textContent.includes('5경기 저장 완료')");
  await ev("import('./js/storage.js').then(m=>{window.dbModule=m})",true);
  await check("(async()=>{const a=await dbModule.reviews('list');return a.length===5&&a.every(r=>r.performance.shots!=null&&r.detailOrigin)})()");
  await check("(async()=>{const [r]=await dbModule.reviews('list');try{await dbModule.importMatches([{...r,id:crypto.randomUUID(),origin:'b'.repeat(64)+':1'}]);return false}catch{return (await dbModule.reviews('list')).length===5}})()");
  await check("(async()=>{const b=await import('./js/backup.js');return b.validateBackup(await b.transfer()).reviews.length===5})()");
  await call('Emulation.setDeviceMetricsOverride',{width:1440,height:950,deviceScaleFactor:1,mobile:false});
  await check("detailRows.querySelectorAll('fieldset').length===6");
  await check('document.documentElement.scrollWidth<=innerWidth');
  console.log('PASS linked and standalone batch, duplicate rejection, 390/1440');
}
