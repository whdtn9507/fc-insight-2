// captures.mjs | 외부로 전송하지 않고 지정된 로컬 캡처만 격리 Chrome에서 검사한다.
import assert from 'node:assert/strict';
export async function captures({visit,ev,call,check,pause}){
  for(const [i,file] of JSON.parse(process.env.FC_TEST_IMAGES).entries()){
    await visit(i===4?'review.html':'tactics.html',i%2?390:1440);
    const {root}=await call('DOM.getDocument');
    const {nodeId}=await call('DOM.querySelector',{nodeId:root.nodeId,selector:'#capture'});
    await call('DOM.setFileInputFiles',{nodeId,files:[file]});
    await check('!document.querySelector("#recognize").disabled');
    await ev("const el=id=>document.getElementById(id);el('ocr').open=true;el('recognize').click()");
    for(let wait=0;wait<160&&await ev("el('recognize').disabled");wait++)await pause(200);
    await check("!el('verify').hidden");
    assert.equal(await ev("document.documentElement.scrollWidth<=innerWidth"),true);
    if(!i){console.log('pitch',await ev("el('comparison').querySelectorAll('canvas').length"));continue}
    const result=await ev("Array.from(el('panelReview').querySelectorAll('input'),x=>x.value)");
    console.log(i+1,result);
    if(i===1)assert.deepEqual(result.filter((_,j)=>j%3===2),Array.from({length:11},(_,j)=>j===3?'9':'11'));
    if(i===2)assert.deepEqual(result.slice(4),['5','4','6','6','2','2']);
    if(i===3)assert.deepEqual(result.filter((_,j)=>j%2===0),['AR','DP','IN','SR2']);
    if(i===4)assert.deepEqual(result,['3-4','2-2','2-3','3-0','0-0','1-4']);
    assert.equal(result.length,[0,33,10,8,6][i]);
    await ev("el('panelReview').querySelector('button').click()");
    await check(["","el('lineupRows').children.length===11&&!el('name').value","el('candidate-back').value.includes('폭 5')","el('candidate-orders').value.includes('SR2')","el('candidate-left').value==='3'&&el('candidate-right').value==='4'&&!el('goals').value"][i]);
    await ev("el('dismiss').click()");
    await check("!el('panelReview').childElementCount");
  }
}
