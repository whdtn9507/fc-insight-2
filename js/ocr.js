const offlineOCR=()=>Promise.reject(Error('로컬 실행 전용'));
import {panel,decode,alignResults} from './capture.js';
import {showPanel} from './capture-view.js';
import {compare,sections} from './sections.js';
// ocr.js | review.html과 tactics.html 공용 로컬 OCR 검수. 읽은 문구는 직접 검수 후 입력 이벤트로만 전달한다.
import {candidates} from './candidates.js';
import {regionEditor} from './region.js';
const $=id=>document.getElementById(id);
const match=!!$('review');
const fields=match?{left:'왼쪽 점수',right:'오른쪽 점수'}:{
  squad:'스쿼드 이름',name:'선수 이름',position:'포지션',season:'시즌',level:'강화 단계',
  attack:'공격 참여도',defense:'수비 참여도',orders:'개인 지시 메모',back:'수비 전술',front:'공격 전술',set:'세트피스·팀 성향'
};
const root=$('ocr'),input=$('capture'),source=$('source'),message=$('ocrMessage');
const say=text=>{message.textContent=text};
let generation=0,preview,request,lines=[];
const region=regionEditor(source,()=>{
  generation++;
  request?.abort();
  $('recognize').disabled=false;
  $('verify').hidden=true;
  $('panelReview').replaceChildren();
  if(match)$('batchArea').replaceChildren();
  if(!match)root.dispatchEvent(new Event('lineup-clear'));
  $('raw').value='';
  $('line').replaceChildren();
  $('ocrValues').replaceChildren();
  lines=[];
  recheck();
  say('미리보기 영역을 확인하고 문자 판독을 눌러 주세요.');
});
function reset(){
  region.hide();
  generation++;
  request?.abort();
  if(preview)URL.revokeObjectURL(preview);
  preview=null;
  source.hidden=true;
  source.removeAttribute('src');
  input.value='';
  $('recognize').disabled=true;
  $('verify').hidden=true;
  $('panelReview').replaceChildren();
  if(match)$('batchArea').replaceChildren();
  if(!match)root.dispatchEvent(new Event('lineup-clear'));
  $('raw').value='';
  $('line').replaceChildren();
  $('ocrValues').replaceChildren();
  $('side').value='';
  lines=[];
  say('');
}
function recheck(){
  $('checked').checked=false;
  $('apply').disabled=true;
}
function target(){
  return match?'경기 결과':$('playerHeading').textContent+' · '+($('name').value||'이름 미입력')+' / '+$('position').value;
}
function updateTarget(){
  $('ocrTarget').textContent='입력 대상 · '+target();
  recheck();
}
if(!match)for(const key of ['name','position'])$(key).addEventListener('input',updateTarget);
if(!match)new MutationObserver(()=>{
  updateTarget();
  for(const key of ['name','season','level','attack','defense','orders','position']){
    const input=$('candidate-'+key);
    if(input)input.value='';
  }
}).observe($('playerHeading'),{childList:true});
$('field').replaceChildren(...Object.entries(fields).map(([key,label])=>new Option(label,key)));
function render(blocks,canvas){
  const values=candidates(match?lines:sections(blocks).map(b=>b.text),match);
  $('ocrValues').replaceChildren();
  for(const [key,title] of Object.entries(fields)){
    const label=document.createElement('label');
    label.textContent=title;
    const control=document.createElement(['orders','back','front','set'].includes(key)?'textarea':'input');
    control.id='candidate-'+key;
    control.placeholder='미확인 · 비우면 유지';
    control.value=values[key]??'';
    label.append(control);
    $('ocrValues').append(label);
  }
  $('line').replaceChildren(...lines.map((line,i)=>new Option(line,i)));
  $('mapping').hidden=!lines.length;
  $('verify').hidden=false;
  if(!match)root.dispatchEvent(new CustomEvent('lineup-read',{detail:compare(source,region.crop(),canvas.width,canvas.height,blocks)}));
  updateTarget();
  say(lines.length?lines.length+'줄 인식 · 원본과 대조한 뒤 필요한 칸만 채우세요.':'읽힌 문자가 없습니다. 더 선명한 캡처로 재시도하거나 직접 입력하세요.');
}
input.onchange=()=>{
  const file=input.files[0];
  reset();
  if(!file)return;
  if(!['image/png','image/jpeg','image/webp'].includes(file.type)||file.size>24*1024*1024){
    say('24MB 이하 PNG, JPG, WebP 캡처를 선택하세요.');return;
  }
  preview=URL.createObjectURL(file);
  source.onload=()=>{
    if(!preview)return;
    source.hidden=false;
    $('recognize').disabled=false;
    region.show();
  };
  source.onerror=()=>say('이미지를 읽을 수 없습니다. 다른 파일을 선택하세요.');
  source.src=preview;
};
$('recognize').onclick=async()=>{
  const token=++generation;
  const initialTarget=target();
  $('recognize').disabled=true;
  $('verify').hidden=true;
  $('panelReview').replaceChildren();
  if(match)$('batchArea').replaceChildren();
  if(!match)root.dispatchEvent(new Event('lineup-clear'));
  say('이 PC에서 문자를 읽고 있습니다…');
  request=new AbortController();
  const signal=request.signal;
  const requestForTimeout=request;
  const timer=setTimeout(()=>requestForTimeout.abort(),30000);
  try{
    const canvas=document.createElement('canvas');
    const [,,width,height]=region.crop();
    const maxScale=3000/Math.max(width,height);
    const first=Math.min(1,maxScale);
    const scales=[...new Set([first,first*0.55,Math.min(2,maxScale)])];
    lines=[];
    let blocks=[];
    region.draw(canvas,first);
    const original=document.createElement('canvas');
    original.width=canvas.width;original.height=canvas.height;
    original.getContext('2d').drawImage(source,...region.crop(),0,0,canvas.width,canvas.height);
    const p=panel(original,match);
    for(const scale of p?[first]:scales){
      if(scale!==first)region.draw(canvas,scale);
      const body=await new Promise(resolve=>(p?.atlas??canvas).toBlob(resolve,'image/png'));
      if(token!==generation)return;
      if(!body)throw Error();
      const response=await offlineOCR('local',{method:'POST',body,headers:{'X-FC-OCR':'1'},signal});
      if(!response.ok)throw Error(String(response.status));
      const data=await response.json();
      if(token!==generation)return;
      if(p){
        decode(p,data.blocks);
        if(p.extra){
          const bytes=p.preview.getContext('2d').getImageData(312,0,68,578).data;
          p.hash=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',bytes)),n=>n.toString(16).padStart(2,'0')).join('');
          for(const cell of p.results)cell.value='';
          try{
            const labels=await new Promise(r=>p.extra.toBlob(r));
            const response=await offlineOCR('local',{method:'POST',body:labels,headers:{'X-FC-OCR':'1'},signal});
            if(response.ok){decode({cells:p.results},(await response.json()).blocks);alignResults(p.results)}
          }catch{ /* 점수 판독은 유지하고 결과는 직접 검수한다. */ }
          if(token!==generation)return;
        }
        lines=p.cells.map(c=>c.label+' · '+(c.value||'직접 확인'));
        break;
      }
      blocks=data.blocks;
      lines=data.lines.map(s=>s.trim()).filter(Boolean);
      if(lines.length)break;
    }
    $('raw').value=lines.join('\n');
    render(blocks,canvas);
    if(!p&&!match&&Math.abs(width/height-760/530)<.02)say('배치도는 이름이 가려질 수 있습니다. 선발 목록 캡처로 포지션과 강화를 함께 확인하세요.');
    if(p){
      for(const key of Object.keys(fields))$('candidate-'+key).value='';
      if(!match)root.dispatchEvent(new Event('lineup-clear'));
      if(match)$('side').value='';
      showPanel(p,root);
      if(match)root.dispatchEvent(new CustomEvent('score-list',{detail:p}));
      say(p.type+' 감지 · 원본과 대조한 후 후보를 채우세요.');
    }
    if(initialTarget!==target()){
      for(const key of Object.keys(fields))$('candidate-'+key).value='';
      say('판독 중 입력 대상이 변경되었습니다. 인식 원문에서 필요한 줄을 다시 선택하세요.');
    }
  }catch(error){
    if(token===generation)say(({'429':'다른 판독이 진행 중입니다. 잠시 후 다시 시도하세요.','503':'Windows 한국어 OCR 언어 기능을 확인하세요.','413':'이미지가 너무 큽니다. 필요한 부분만 잘라 주세요.'})[error.message]??'판독 실패 · 이미지와 Windows OCR 환경을 확인하거나 직접 입력하세요.');
  }finally{
    clearTimeout(timer);
    if(token===generation)$('recognize').disabled=false;
  }
};
$('mapLine').onclick=()=>{
  const control=$('candidate-'+$('field').value);
  control.value=lines[Number($('line').value)]??'';
  control.focus();recheck();
};
root.addEventListener('keydown',e=>{if(e.key==='Enter'&&e.target.tagName==='INPUT'&&e.target.type==='text')e.preventDefault()});
root.addEventListener('input',e=>{
  e.stopPropagation();
  if(e.target===$('checked'))$('apply').disabled=!e.target.checked;
  else recheck();
});
$('apply').onclick=()=>{
  if(!$('checked').checked)return;
  const changes=[];
  for(const key of Object.keys(fields)){
    const candidate=$('candidate-'+key);
    let value=candidate.value.trim();
    if(!value)continue;
    if(match&&!$('side').value){say('내 팀이 왼쪽인지 오른쪽인지 확인하세요.');$('side').focus();return}
    const dest=match?(key===$('side').value?'goals':'against'):key;
    const node=$(dest);
    if(dest==='position')value=value.toUpperCase();
    if((node.type==='number'&&(!/^\d{1,2}$/.test(value)||+value<+node.min||+value>+node.max))||
       (node.options&&![...node.options].some(o=>o.value===value))||
       (node.maxLength>=0&&value.length>node.maxLength)){
      say(fields[key]+' 값을 확인하세요.');candidate.focus();return;
    }
    if(node.value!==value)changes.push({node,value});
  }
  if(!changes.length){say('변경할 값이 없습니다.');return}
  if(!confirm(target()+'에 '+changes.length+'개 값을 반영할까요? 입력된 항목은 교체되며 저장은 별도입니다.'))return;
  for(const {node,value} of changes.sort((a,b)=>Number(b.node.id==='position')-Number(a.node.id==='position'))){
    node.value=value;
    node.dispatchEvent(new Event('input',{bubbles:true}));
    node.dispatchEvent(new Event('change',{bubbles:true}));
    if(node.value!==value){say('변경이 취소되었습니다.');return}
  }
  if(match){
    const left=$('candidate-left');
    root.dispatchEvent(new CustomEvent('score-applied',{detail:left.dataset.origin||''}));
  }
  updateTarget();
  say('입력란에 반영했습니다. 내용을 확인한 뒤 직접 저장하세요.');
  root.dispatchEvent(new CustomEvent('reveal-field',{detail:changes[0].node}));
  changes[0].node.focus();
};
$('dismiss').onclick=reset;
root.closest('form').addEventListener('reset',reset);
root.addEventListener('clear-ocr',reset);
