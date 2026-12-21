// stability.mjs | 배치·중첩·교정 순위 단위 검사와 실제 이미지 리사이즈 및 합성 코드 검사
import assert from 'node:assert/strict';
import {layout,ranked} from '../web/js/review-tools.js';
import {linkBadges} from '../web/js/badges.js';
import {parseCode} from '../web/js/badge-ocr.js';
for(const [shape,roles] of [
  ['4-2-3-1','GK RB LB LCB RCB LDM RDM CAM LAM RAM ST'],
  ['4-3-3','ST LW RW LCM CDM RCM LCB RCB LB RB GK'],
  ['3-5-2','LS RS LM CAM RM LDM RDM LCB CB RCB GK']]){
  const list=roles.split(' '),plan=layout(list);
  assert.equal(plan.name,shape);
  assert.equal(new Set(plan.slots).size,11);
  assert.equal(plan.slots[list.indexOf('GK')],32);
  assert.equal(layout([...list.slice(1),'']),null);
}
const a={color:1,x:100,y:90,mask:[]};
const joined=linkBadges([a,{...a,x:125},{color:2,code:true,x:153,y:34}]);
assert.ok(joined.every(p=>p.overlap&&!p.codes.length));
assert.ok(linkBadges([a,{overlap:true,x:140,y:34,code:true}])[0].overlap);
const history=['가','나','가','다'].map(to=>({from:'a',to}));
assert.deepEqual(ranked('a',history),[['가',2],['다',1],['나',1]]);
assert.equal(parseCode('IN 1'),'IN1');
assert.equal(parseCode('5C2'),'');
console.log('PASS formations, overlapping markers, correction order, code format');
export async function scales(ev){
  const result=await ev(`(async()=>{
    const {panel}=await import('./js/capture.js');
    const {badges}=await import('./js/badges.js');
    const {trimMargins,retryBadges}=await import('./js/badge-ocr.js');
    const files=document.querySelector('#mergeFiles').files;
    const metrics=[];
    for(const file of [files[0],files[2]]){
      const img=await createImageBitmap(file);
      for(const factor of [.75,1.25,1.5,2]){
        const c=document.createElement('canvas');
        c.width=Math.round(img.width*factor)+48;c.height=Math.round(img.height*factor)+48;
        c.getContext('2d').drawImage(img,24,24,c.width-48,c.height-48);
        const p=panel(trimMargins(c),false);
        metrics.push([factor,p?.type,p?.type==='개인전술'?badges(p.preview).length:p?.cells.length]);
      }
      img.close();
    }
    const c=document.createElement('canvas');c.width=150;c.height=25;
    const g=c.getContext('2d');
    const probe=['IN','CF','CC','PF','DF'].map((s,i)=>{
      const x=i*28;
      g.fillStyle='#306eff';g.fillRect(x,0,16,25);
      g.fillStyle='#fff';g.font='bold 11px Arial';g.fillText(s,x+1,11,14);
      g.font='bold 10px Arial';g.fillText('1',x+5,23);
      return {x,y:0,width:16,color:2};
    });
    await retryBadges(c,[{unclear:probe}],new AbortController().signal);
    return [metrics,probe.map(b=>b.candidate)];
  })()`,true);
  console.log('Resampled inputs and synthetic OCR',result);
  assert.deepEqual(result[1],['IN1','CF1','CC1','PF1','DF1']);
  assert.ok(result[0].every(([f,type,n],i)=>i<4?type==='개인전술'&&n===10:type==='선발 목록'&&n===33));
}
