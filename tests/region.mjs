// region.mjs | 실제 경기장 이미지의 오탐과 합성 점수판의 영역 선택을 Windows OCR로 검사한다.
import assert from 'node:assert/strict';
import {resolve} from 'node:path';
import {candidates} from '../web/js/candidates.js';
export async function regionQA({visit,check,call,ev,pause}){
  assert.deepEqual(candidates(['최종 점수 ３ — ０'],true),{left:'3',right:'0'});
  assert.deepEqual(candidates(['90:00','12:34'],true),{});
  assert.deepEqual(candidates(['선수 이름 : 니코','강화 단계 9강','포지션 : R A M'],false),{name:'니코',level:'9',position:'RAM'});
  assert.deepEqual(candidates(['선수명: A','선수 이름: B','강화 단계: O'],false),{});
  await visit('review.html',390);
  await ev('const id=x=>document.getElementById(x);id("ocr").open=true');
  async function run(){
    await check('!id("recognize").disabled');
    await ev('id("recognize").click()');
    for(let i=0;i<150;i++){
      if(await ev('!id("recognize").disabled'))break;
      await pause(200);
    }
    await check('!id("verify").hidden&&id("apply").disabled');
    return ev('[id("candidate-left").value,id("candidate-right").value]');
  }
  for(const sample of ['sample-1.jpg','sample-2.jpg']){
    const {root}=await call('DOM.getDocument');
    const {nodeId}=await call('DOM.querySelector',{nodeId:root.nodeId,selector:'#capture'});
    await call('DOM.setFileInputFiles',{nodeId,files:[resolve('web/media/'+sample)]});
    assert.deepEqual(await run(),['','']);
  }
  console.log('PASS no score on two gameplay stills');
  await ev(`(async()=>{
    const c=document.createElement('canvas');c.width=1600;c.height=480;
    const ctx=c.getContext('2d');ctx.fillStyle='#151720';ctx.fillRect(0,0,1600,480);
    ctx.fillStyle='white';ctx.font='bold 60px Malgun Gothic';
    ctx.fillText('점수 : 4 - 2',60,120);ctx.fillText('경기 결과',870,120);
    ctx.fillText('점수 : 3 - 1',870,240);
    const dt=new DataTransfer();dt.items.add(new File([await new Promise(r=>c.toBlob(r))],'test.png',{type:'image/png'}));
    id('capture').files=dt.files;id('capture').dispatchEvent(new Event('change'));
  })()`,true);
  await check('!id("recognize").disabled');
  await ev(`id('leftEdge').value=50;id('leftEdge').dispatchEvent(new Event('input'));
    id('tone').value='dark';id('tone').dispatchEvent(new Event('change'))`);
  assert.equal(await ev('id("regionSize").textContent'),'800 × 480 px');
  assert.deepEqual(await run(),['3','1']);
  await ev('id("whole").click()');
  await check('id("verify").hidden&&id("apply").disabled&&!id("raw").value&&id("goals").value===""');
  console.log('PASS dark crop, invalidation, full reset');
}
