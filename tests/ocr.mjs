// ocr.mjs | 격리 Chrome에서 테스트용 문자 이미지를 생성해 실제 Windows OCR과 검수 흐름을 확인한다.
import assert from 'node:assert/strict';
import {candidates} from '../web/js/candidates.js';
export async function ocrQA({visit,check,ev,pause}){
  assert.deepEqual(candidates(['03:58','12:34'],true),{});
  assert.deepEqual(candidates(['2-1','0-1'],true),{});
  assert.deepEqual(candidates(['선수명: A','선수명: B','강화: 9'],false),{level:'9'});
  const scan=async lines=>{
    await ev(`(async()=>{
      const panel=document.querySelector('#ocr');panel.open=true;
      const c=document.createElement('canvas');c.width=920;c.height=100+110*${lines.length};
      const ctx=c.getContext('2d');ctx.fillStyle='white';ctx.fillRect(0,0,c.width,c.height);
      ctx.fillStyle='black';ctx.font='bold 60px Malgun Gothic';
      ${JSON.stringify(lines)}.forEach((line,i)=>ctx.fillText(line,60,100+110*i));
      const data=new DataTransfer();
      data.items.add(new File([await new Promise(r=>c.toBlob(r))],'test.png',{type:'image/png'}));
      const input=document.querySelector('#capture');input.files=data.files;input.dispatchEvent(new Event('change'));
    })()`,true);
    await check('!document.querySelector("#recognize").disabled');
    await ev('document.querySelector("#recognize").click()');
    for(let i=0;i<150;i++){
      if(await ev('!document.querySelector("#recognize").disabled'))break;
      await pause(200);
    }
    const raw=await ev('document.querySelector("#raw").value');
    console.log('synthetic OCR',raw,await ev('document.querySelector("#ocrMessage").textContent'));
    assert.ok(raw);
    assert.equal(await ev('document.documentElement.scrollWidth<=innerWidth'),true);
    assert.equal(await ev('document.querySelector("#apply").disabled'),true);
    return raw.replace(/\s/g,'');
  };
  await visit('review.html',390);
  assert.equal(await ev(`(async()=>{const a=await fetch('/ocr',{method:'POST',body:'x'});const b=await fetch('/ocr',{method:'POST',headers:{'X-FC-OCR':'1','Content-Type':'image/png'},body:'x'.repeat(40)});return a.status===403&&b.status===422})()`,true),true);
  const score=await scan(['경기 결과','점수 : 3 - 1']);
  assert.ok(score.includes('3')&&score.includes('1'));
  await check('document.querySelector("#goals").value===""&&document.querySelector("#candidate-left").value==="3"&&document.querySelector("#candidate-right").value==="1"');
  await ev(`const el=id=>document.getElementById(id);el('candidate-left').value='3';el('candidate-right').value='2';el('checked').click();el('apply').click()`);
  await check('document.activeElement.id==="side"&&el("goals").value===""');
  await ev("el('side').value='right';setTimeout(()=>el('apply').click(),10)");
  await check('el("goals").value==="2"&&el("against").value==="3"');
  await ev("el('clear').click()");
  await visit('tactics.html',1440);
  const table='LS RS LAM RAM LDM RDM LB LCB RCB RB GK'.split(' ').map((pos,i)=>pos+' Player'+String.fromCharCode(65+i)+' 3/2 SC2');
  await scan(table);
  await ev("const get=id=>document.getElementById(id);get('lineup').open=true");
  await check("get('lineupText').value===get('raw').value&&!get('name').value&&document.documentElement.scrollWidth<=innerWidth");
  await check("get('comparison').querySelectorAll('canvas').length===11&&get('lineupRows').querySelectorAll('canvas').length===11");
  console.log('Before correction',await ev("get('lineupStatus').textContent"));
  await ev("get('lineupText').value="+JSON.stringify(table.join('\n'))+";get('rematch').click();get('chooseRows').click()");
  await check("get('lineupRows').querySelectorAll('input:checked').length===11&&!get('name').value");
  await ev("setTimeout(()=>get('applyRows').click(),10)");
  await check("get('count').textContent==='11 / 11명'&&get('orders').value==='SC2'");
  await ev("get('squad').value='테스트';get('label').value='표';get('save').click()");
  await check("get('feedback').textContent.includes('저장 완료')");
  const saved=await ev("get('versions').value");
  await visit('tactics.html?id='+saved,390);
  await check("document.querySelector('#name').value==='PlayerA'&&document.querySelector('#attack').value==='3'");
  await scan(table.slice(0,2));
  await ev("document.querySelector('#lineup').open=true");
  await check('document.documentElement.scrollWidth<=innerWidth');
  console.log('PASS lineup review, save, reload, mobile');
  await visit('tactics.html',1440);
  const text=await scan(['선수명 : 니코','수비전술 : 압박','강화 : 9']);
  await check("document.querySelector('#candidate-back').previousElementSibling?.tagName==='CANVAS'&&!document.querySelector('#lineupText').value.includes('압박')");
  assert.ok(text.includes('니코')&&text.includes('압박'));
  await check('document.querySelector("#name").value===""&&document.querySelector("#candidate-name").value==="니코"&&document.querySelector("#candidate-back").value==="압박"&&document.querySelector("#candidate-level").value==="9"');
  await ev(`const el=id=>document.getElementById(id);el('candidate-back').value='전방 압박';el('checked').click();setTimeout(()=>el('apply').click(),10)`);
  await check('el("name").value==="니코"&&el("back").value==="전방 압박"&&el("level").value==="9"');
  await ev("el('next').click()");
  await check('!el("candidate-name").value&&el("apply").disabled');
  await ev("el('dismiss').click()");
  await check('!el("raw").value&&el("verify").hidden&&!el("comparison").childElementCount');
  console.log('PASS local Windows OCR, review and edit, team side, player change, reset');
}
