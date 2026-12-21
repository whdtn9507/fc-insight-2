// matches.mjs | 격리 프로필에서 실제 점수 목록·합성 통계·중복 및 버전 연결을 검증한다.
import assert from 'node:assert/strict';
import {parsePerformance,validDetail} from '../web/js/match-data.js';
import {summarize} from '../web/js/stats.js';
const blocks=['48% 점유율 52%','0 슈팅 13','0 유효 슈팅 6','83% 패스 성공률 80%'].map((text,i)=>({x:10,y:i*50,h:22,text}));
assert.deepEqual(parsePerformance(blocks,'left'),{possession:48,shots:0,onTarget:0,passing:83});
assert.equal(parsePerformance(blocks,'right').shots,13);
assert.deepEqual(parsePerformance(blocks,'single'),{});
assert.equal(parsePerformance([...blocks,blocks[0]],'left').possession,undefined);
assert.ok(!validDetail({performance:{shots:0,onTarget:1}}));
assert.ok(!validDetail({goals:0,against:3,result:'몰수승'}));
const sample=summarize([{goals:3,against:0,result:'몰수승',performance:{shots:99}},{goals:0,against:0,performance:{shots:0}}]);
assert.equal(sample.winRate,50);assert.equal(sample.scored,0);assert.equal(sample.metrics.shots.average,0);
console.log('PASS stats validation, two sides, zero, missing, forfeit');
export async function matches({visit,call,check,ev,pause}){
  await visit('review.html',390);
  await ev(`(async()=>{
    const {versions}=await import('./js/storage.js');
    const players='LS RS LAM RAM LDM RDM LB LCB RCB RB GK'.split(' ').map((position,slot)=>({name:'test'+slot,position,slot,level:'',attack:'',defense:'',season:'',orders:''}));
    await versions({players,squadId:crypto.randomUUID(),parentId:null,squad:'QA',label:'v',back:'',front:'',set:''});
  })()`,true);
  const {root}=await call('DOM.getDocument');
  const {nodeId}=await call('DOM.querySelector',{nodeId:root.nodeId,selector:'#capture'});
  await call('DOM.setFileInputFiles',{nodeId,files:[JSON.parse(process.env.FC_TEST_IMAGES)[4]]});
  await check('!document.querySelector("#recognize").disabled');
  await ev("const el=id=>document.getElementById(id);el('ocr').open=true;el('recognize').click()");
  for(let i=0;i<160&&await ev("el('recognize').disabled");i++)await pause(200);
  await check("el('batchArea').querySelectorAll('fieldset').length===6");
  await ev("const boxes=[...el('batchArea').querySelectorAll('fieldset')],inputs=boxes.map(b=>b.querySelectorAll('select'));window.confirm=()=>true");
  const actual=await ev("inputs.map(r=>r[1].value)");
  console.log(await ev('inputs.map(r=>r[1].title)'));console.log('Actual result OCR',actual,await ev("[...el('panelReview').querySelectorAll('input')].map(x=>x.value)"));
  assert.equal(await ev('document.documentElement.scrollWidth<=innerWidth'),true);
  assert.deepEqual(actual,['패','무','패','몰수승','무','패']);
  await ev(`(async()=>{
    const c=document.createElement('canvas');c.width=1000;c.height=480;
    const g=c.getContext('2d');g.fillStyle='white';g.fillRect(0,0,1000,480);
    g.fillStyle='black';g.font='bold 50px Malgun Gothic';
    ['48% 점유율 52%','0 슈팅 13','0 유효 슈팅 6','83% 패스 성공률 80%'].forEach((s,i)=>g.fillText(s,75,80+i*110));
    const dt=new DataTransfer();
    dt.items.add(new File([await new Promise(r=>c.toBlob(r))],'stats.png',{type:'image/png'}));
    boxes[0].querySelector('details').open=true;
    boxes[0].querySelector('input').files=dt.files;
    inputs[0][3].value='left';boxes[0].querySelector('button').click();
  })()`,true);
  for(let i=0;i<150&&await ev("boxes[0].querySelector('button').disabled");i++)await pause(200);
  const stats=await ev("Array.from(boxes[0].querySelectorAll('input[type=text]'),x=>x.value)");
  console.log('Synthetic statistics',stats);
  assert.deepEqual(stats.slice(0,4),['48','0','0','83']);assert.ok(stats.slice(4).every(x=>x===''));
  assert.deepEqual(actual,['패','무','패','몰수승','무','패']);
  await ev(`inputs.forEach(r=>{r[0].value='left';r[2].selectedIndex=1});
    const register=el('batchArea').querySelector('.batch > button');
    inputs[0][0].value='right';register.click()`);
  await check("el('batchArea').textContent.includes('결과와 몰수')&&!el('matches').childElementCount");
  await ev("inputs[0][0].value='left';register.click()");
  await check("el('matches').childElementCount===6");
  const state=await ev(`(async()=>{
    const {transfer}=await import('./js/backup.js');
    const {importMatches,reviews}=await import('./js/storage.js');
    const backup=await transfer();
    const r=backup.reviews[0];
    let blocked=0;
    try{await reviews('save',{...r,id:crypto.randomUUID()})}catch(e){if(e.message==='duplicate')blocked++}
    const fresh={...r,id:crypto.randomUUID(),origin:'f'.repeat(64)+':0'};
    for(const b of [{...r,id:crypto.randomUUID()},{...fresh,id:crypto.randomUUID(),origin:'b'.repeat(64)+':1',versionId:'missing'}]){
      try{await importMatches([fresh,b])}catch{blocked++}
    }
    const count=(await transfer()).reviews.length;
    return [count,blocked,await transfer(backup),backup.reviews.every(r=>r.versionId===backup.versions[0].id)];
  })()`,true);
  assert.deepEqual(state,[6,3,0,true]);
  await visit('analysis.html',1440);
  await check("document.querySelector('#summary').textContent.includes('1승 2무 3패')");
  console.log('Analysis',await ev("document.querySelector('#summary').textContent"));
  await ev(`(async()=>{const {reviews}=await import('./js/storage.js');await reviews('delete',(await reviews('list'))[0])})()`,true);
  await check("document.querySelector('#status').textContent.includes('전체 5경기')");
  console.log('PASS batch save, mismatches, duplicate rollback, version links, restore, analysis updates');
}
