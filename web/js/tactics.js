// tactics.js | tactics.html의 배치·개인 지시·팀 전술을 storage.js에 새 버전으로만 추가한다.
import {setupCombined} from './combined.js';
import {setupLineup} from './lineup-view.js';
import {positions} from './lineup.js';
import {versions,versionName} from './storage.js';
import {trainingEditor} from './training.js';
import {setupTeam} from './team-tactics.js';
import {checkPlayer,ruleFor,isLevel,maxLevel} from './rules.js';
const $=id=>document.getElementById(id);
import {formations,identify,arrange,roleMap,planMove,planPosition} from './formation.js';
const preset=$('formationSelect');
for(const key of Object.keys(formations))preset.add(new Option(key,key));
function syncFormation(){
  const actual=identify(players);
  preset.value=actual;$('applyFormation').disabled=true;
  $('formationInfo').textContent='현재 '+(actual||'직접 배치')+' · 이동 시 포지션 자동 변경';
}
preset.onchange=()=>{
  const next=arrange(players,preset.value);
  const count=next?.filter((p,i)=>p.position!==players[i].position).length;
  $('applyFormation').disabled=!next||identify(players)===preset.value;
  $('formationInfo').textContent=next?'포지션 변경 '+count+'명 · 적용 후 새 버전으로 저장하세요.':'골키퍼를 한 명으로 맞춰 주세요.';
};
$('applyFormation').onclick=()=>{
  const next=arrange(players,preset.value);
  if(!next)return;
  const changed=next.filter((p,i)=>p.position!==players[i].position&&(p.orders.trim()||p.verifiedCode));
  if(changed.length&&!confirm(changed.map(p=>p.name||p.position).join(', ')+' · 포지션이 바뀐 '+changed.length+'명의 개인 지시를 편집본에서 지울까요? 저장한 버전은 유지됩니다.')){syncFormation();return}
  for(const p of changed){p.orders='';p.verifiedCode=''}
  tracker?.reset();
  players=next;roles=roleMap(players);dirty=true;select(selected);
  $('formationInfo').textContent=preset.value+' 적용 완료 · 새 버전으로 저장하면 이전 배치도 유지됩니다.';
};
const fields=['name','season','level','attack','defense','orders'];
const team=['squad','label','back','front','set'];
let roles,players,selected,base,dirty=false,rows=[];
const report=text=>$('feedback').textContent=text;
const syncTeam=setupTeam($('teamBars'),report);
for(const role of positions){
  $('position').add(new Option(role,role));
}

for(const key of ['attack','defense']){
  for(const n of ['','1','2','3'])$(key).add(new Option(n||'미확인',n));
}
$('level').add(new Option('미확인',''));
for(let n=1;n<=maxLevel;n++)$('level').add(new Option('+'+n,n));
const training=trainingEditor(()=>players[selected],()=>{dirty=true});
function paint(){
  cancelDrag();
  syncFormation();
  $('pitch').replaceChildren();
  players.forEach((p,i)=>{
    const button=document.createElement('button');
    button.type='button';
    button.dataset.index=i;button.dataset.slot=p.slot;
    button.classList.toggle('gk',p.position==='GK');
    button.setAttribute('aria-describedby','moveHelp');
    button.style.gridRow=Math.floor(p.slot/5)+1;
    button.style.gridColumn=p.slot%5+1;
    button.setAttribute('aria-pressed',String(i===selected));
    button.textContent=p.position;
    // 입력한 이름만 원 아래에 보여 준다. 길면 줄이고 전체 이름은 도움말과 편집창에서 확인한다.
    const label=p.position+' · '+(p.name.trim()||'이름 미입력');
    if(p.name.trim()){
      const name=document.createElement('span');
      name.textContent=p.name.trim();
      button.append(name);
    }
    button.setAttribute('aria-label',label);button.title=label;
    button.setAttribute('aria-haspopup','dialog');
    button.onclick=()=>select(i,true);
    $('pitch').append(button);
  });
  const filled=players.filter(p=>p.name.trim()).length,name=players[selected].name.trim();
  $('count').textContent=filled+' / 11명';
  // 편집본에 들어간 것과 저장한 것을 구분해 알린다.
  const stored=name&&base?.players[selected].name.trim()===name;
  $('nameState').classList.toggle('done',!!name);
  $('nameState').textContent=!name?'이름을 입력하면 전술판의 선수 아래에 표시됩니다.':
    '✓ '+name+(stored?' · 저장된 이름':' 추가됨')+' ('+filled+'/11명)'+(stored?'':' · 다 넣은 뒤 새 버전 저장을 눌러 주세요.');
  if(panel.open)placePanel();
}
// 선수 편집창. 넓은 화면은 선택한 선수 옆, 좁은 화면은 CSS로 화면 아래에 놓는다.
const panel=$('playerPanel'),narrow=matchMedia('(max-width:800px)');
function placePanel(){
  panel.style.left=panel.style.top='';
  const chip=$('pitch').querySelectorAll('button')[selected],board=panel.parentElement;
  if(narrow.matches){
    // 화면 아래 편집창이 선택한 선수를 가리면 그만큼 올린다.
    const hidden=chip.getBoundingClientRect().bottom+40-panel.getBoundingClientRect().top;
    if(hidden>0)scrollBy({top:hidden,behavior:'instant'});
    return;
  }
  const x=pitch.offsetLeft+chip.offsetLeft,y=pitch.offsetTop+chip.offsetTop;
  const right=x+chip.offsetWidth+16,left=x-panel.offsetWidth-16;
  const edge=document.documentElement.clientWidth-board.getBoundingClientRect().left-12;
  panel.style.left=Math.max(0,right+panel.offsetWidth<=edge?right:left)+'px';
  panel.style.top=Math.max(0,Math.min(y-12,board.offsetHeight-panel.offsetHeight))+'px';
}
function openPanel(){
  if(!panel.open)panel.show();
  placePanel();
}
function closePanel(focus=false){
  if(!panel.open)return;
  panel.close();
  if(focus)$('pitch').querySelectorAll('button')[selected].focus({preventScroll:true});
}
$('closePlayer').onclick=()=>closePanel(true);
panel.addEventListener('keydown',e=>{
  if(e.key==='Escape'){e.preventDefault();closePanel(true)}
  // 이름을 입력하고 Enter를 누르면 저장하지 않고 다음 선수로 넘어간다.
  if(e.key==='Enter'&&e.target.tagName==='INPUT'){
    e.preventDefault();
    if(e.target.id==='name'&&!e.isComposing)$('next').click();
  }
});
panel.addEventListener('toggle',()=>{if(panel.open)placePanel()},true);
// 창 밖을 누르면 닫는다. 그때 누른 빈칸으로 선수가 옮겨가지 않게 dismissed로 구분한다.
let dismissed=false;
document.addEventListener('pointerdown',e=>{
  dismissed=panel.open&&!panel.contains(e.target)&&!e.target.closest('#pitch button');
  if(dismissed)closePanel();
},true);
addEventListener('resize',()=>{if(panel.open)placePanel()});
// 휴대폰 자판이 화면 아래 편집창을 가리지 않게 한다.
window.visualViewport?.addEventListener('resize',()=>{
  const view=window.visualViewport;
  panel.style.setProperty('--keyboard',Math.max(0,innerHeight-view.height-view.offsetTop)+'px');
  if(panel.open)placePanel();
});
function select(i,focus=false){
  $('playerError').textContent='';
  selected=i;
  const p=players[i];
  // 예전에 저장한 범위 밖 강화 값은 지우지 않고 표시한다.
  $('level').querySelector('[data-old]')?.remove();
  if(p.level!==''&&!isLevel(p.level)){
    const old=new Option('+'+p.level+' · 다시 선택',p.level);
    old.dataset.old='';
    $('level').add(old);
  }
  for(const key of [...fields,'position'])$(key).value=p[key];
  const heading='선수 편집 · '+(i+1)+' / 11';
  if($('playerHeading').textContent!==heading)$('playerHeading').textContent=heading;
  paint();
  training.render();
  if(focus){
    openPanel();
    // 이름이 있으면 휴대폰 자판을 바로 띄우지 않는다.
    (p.name.trim()?$('playerHeading'):$('name')).focus({preventScroll:true});
  }
}
let tracker;
function load(v){
  tracker?.reset();
  closePanel();
  base=v;
  $('rule').value=ruleFor(v?.ruleId).id;
  players=v?structuredClone(v.players):formations['4-2-2-2'].map(({position,slot})=>({
    name:'',position,slot,season:'',level:'',attack:'',defense:'',orders:''
  }));
  for(const key of team)$(key).value=v?.[key]??'';
  syncTeam();
  roles=roleMap(players);
  $('versions').value=v?.id??'';
  $('basis').textContent=v?'편집 기준 · '+versionName(v)+' / 저장하면 별도 버전이 생성됩니다.':'선발 11명과 GK 1명을 확인하세요.';
  dirty=false;
  $('ocr').dispatchEvent(new Event('clear-ocr'));
  report('');
  select(0);
}
function change(v){
  if(dirty&&!confirm('저장하지 않은 전술 변경을 버릴까요?')){
    $('versions').value=base?.id??'';
    return;
  }
  load(v);
}
$('fresh').onclick=()=>change(null);
$('versions').onchange=()=>change(rows.find(v=>v.id===$('versions').value));
$('next').onclick=()=>select((selected+1)%11,true);
for(const key of fields)$(key).oninput=()=>{
  players[selected][key]=$(key).value;
  dirty=true;
  if(key==='level')training.update();
  if(key==='name')paint();
};
// 드래그·빈칸 클릭·키보드 모두 미리보기와 동일한 이동 계획을 쓴다.
const pitch=$('pitch');
let drag=null,ignoreClick=false;
function movePlayer(index,slot){
  const moves=planMove(players,index,slot,roles);
  if(!moves){
    if(slot!=null&&slot!==players[index].slot)$('formationInfo').textContent='골키퍼는 마지막 줄로 이동하거나 다른 선수와 교환하세요.';
    return;
  }
  if(commitMoves(index,moves))pitch.querySelectorAll('button')[index].focus({preventScroll:true});
}
// 끌어 옮기기와 포지션 직접 선택이 같은 규칙으로 반영되게 한다.
function commitMoves(index,moves){
  const changed=moves.filter(m=>players[m.index].position!==m.position);
  if(changed.some(m=>players[m.index].verifiedCode)&&!confirm('포지션이 변경되는 선수의 기존 공식 지시 코드를 해제할까요? 메모는 유지됩니다.'))return false;
  const note=changed.some(m=>players[m.index].orders?.trim());
  const summary=moves.map(({index,position})=>{
    const p=players[index];
    return (p.name||'선수 '+(index+1))+' '+p.position+' → '+position;
  });
  for(const m of moves){
    const p=players[m.index];
    roles[p.slot]=p.position;
    if(p.position!==m.position&&p.verifiedCode)p.verifiedCode='';
    p.slot=m.slot;p.position=m.position;
  }
  dirty=true;
  select(index);
  $('formationInfo').textContent=summary.join(' / ')+(note?' · 기존 지시 메모는 유지했습니다. 호환성을 확인하세요.':'');
  return true;
}
function targetSlot(x,y){
  const rect=pitch.getBoundingClientRect(),style=getComputedStyle(pitch);
  const left=rect.left+parseFloat(style.paddingLeft),top=rect.top+parseFloat(style.paddingTop);
  const w=rect.width-2*parseFloat(style.paddingLeft),h=rect.height-2*parseFloat(style.paddingTop);
  if(x<left||y<top||x>=left+w||y>=top+h)return null;
  const dx=parseFloat(style.columnGap),dy=parseFloat(style.rowGap);
  return Math.floor((x-left+dx/2)*5/(w+dx))+5*Math.floor((y-top+dy/2)*7/(h+dy));
}
function cancelDrag(){
  if(!drag)return;
  const {button,marker,id}=drag;
  clearTimeout(drag.timer);
  drag=null;
  marker.remove();button.querySelector('b')?.remove();
  button.classList.remove('moving');
  button.style.removeProperty('transform');
  pitch.classList.remove('dragging');
  if(button.hasPointerCapture(id))button.releasePointerCapture(id);
}
pitch.addEventListener('pointerdown',e=>{
  if(!e.isPrimary){cancelDrag();return}
  if(drag||e.button!==0)return;
  ignoreClick=false;
  const button=e.target.closest('button');
  if(!button)return;
  const marker=document.createElement('span');
  marker.className='landing';marker.setAttribute('aria-hidden','true');
  button.setPointerCapture(e.pointerId);
  drag={button,marker,index:Number(button.dataset.index),id:e.pointerId,x:e.clientX,y:e.clientY,touch:e.pointerType==='touch'};
  if(drag.touch){
    const pending=drag;
    drag.timer=setTimeout(()=>{
      if(drag!==pending)return;
      pending.ready=true;
      button.classList.add('moving');
    },320);
  }
});
// 짧은 스와이프는 브라우저에 맡기고 길게 누른 손가락 한 개만 전술판에서 처리한다.
pitch.addEventListener('touchmove',e=>{
  if(!drag?.touch)return;
  if(e.touches.length!==1||!e.cancelable){cancelDrag();return}
  if(drag.ready)e.preventDefault();
},{passive:false});
pitch.addEventListener('contextmenu',e=>{
  if(drag?.touch)e.preventDefault();
});
pitch.addEventListener('pointermove',e=>{
  if(!drag||e.pointerId!==drag.id)return;
  const dx=e.clientX-drag.x,dy=e.clientY-drag.y;
  if(drag.touch&&!drag.ready){
    if(Math.hypot(dx,dy)>=6)cancelDrag();
    return;
  }
  if(!ignoreClick&&Math.hypot(dx,dy)<6)return;
  ignoreClick=true;
  const {button,marker}=drag;
  if(!marker.isConnected){
    closePanel();
    pitch.append(marker);pitch.classList.add('dragging');button.classList.add('moving');
  }
  button.style.transform='translate('+dx+'px,'+dy+'px)';
  const slot=targetSlot(e.clientX,e.clientY);
  marker.hidden=slot===null;
  if(slot===null)drag.button.querySelector('b')?.remove();
  if(slot!==null){
    marker.style.gridArea=(Math.floor(slot/5)+1)+' / '+(slot%5+1);
    const moves=planMove(players,drag.index,slot,roles);
    marker.classList.toggle('swap',moves?.length===2);
    marker.textContent=moves?.[0].position??(players[drag.index].slot===slot?'':'불가');
    drag.button.querySelector('b')?.remove();
    if(marker.textContent){
      const label=document.createElement('b');
      label.textContent=marker.textContent;
      drag.button.append(label);
    }
  }
});
pitch.addEventListener('pointerup',e=>{
  if(!drag||e.pointerId!==drag.id)return;
  const {index}=drag;
  cancelDrag();
  if(ignoreClick)movePlayer(index,targetSlot(e.clientX,e.clientY));
});
pitch.addEventListener('click',e=>{
  if(ignoreClick&&e.detail){e.stopImmediatePropagation();e.preventDefault();return}
  if(e.target===pitch&&e.detail&&!dismissed)movePlayer(selected,targetSlot(e.clientX,e.clientY));
},true);
pitch.addEventListener('keydown',e=>{
  if(e.key==='Escape'){cancelDrag();return}
  const button=e.target.closest('button');
  if(!button||drag||!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(e.key))return;
  e.preventDefault();
  const index=Number(button.dataset.index),slot=players[index].slot;
  const next=slot+({ArrowLeft:-1,ArrowRight:1,ArrowUp:-5,ArrowDown:5})[e.key];
  if(next<0||next>=35||Math.abs(next%5-slot%5)>1)return;
  movePlayer(index,next);
});
for(const type of ['pointercancel','lostpointercapture'])pitch.addEventListener(type,e=>{if(e.pointerId===drag?.id)cancelDrag()});
window.addEventListener('blur',cancelDrag);

$('position').onchange=()=>{
  const p=players[selected],moves=planPosition(players,selected,$('position').value,roles);
  $('playerError').textContent='';
  if(!moves||!commitMoves(selected,moves)){
    $('position').value=p.position;
    if(!moves)$('playerError').textContent='골키퍼를 바꾸려면 새 골키퍼가 될 선수의 포지션을 GK로 선택하세요.';
  }
};
// 캡처에서 반영한 값이 편집창 안에 있으면 확인할 수 있게 연다.
$('ocr').addEventListener('reveal-field',e=>{
  if($('teamPanel').contains(e.detail))$('teamPanel').open=$('teamText').open=true;
  if(!panel.contains(e.detail))return;
  openPanel();
  const section=e.detail.closest('details');
  if(section)section.open=true;
});
for(const key of team)$(key).oninput=()=>{dirty=true};
window.onbeforeunload=e=>{if(dirty){e.preventDefault();e.returnValue=true}};
function options(){
  $('versions').length=1;
  for(const v of rows)$('versions').add(new Option(versionName(v),v.id));
}
$('editor').addEventListener('invalid',e=>{
  if(panel.contains(e.target))openPanel();
  const section=e.target.closest('details');
  if(section)section.open=true;
},true);
$('editor').onsubmit=async e=>{
  e.preventDefault();
  for(const key of ['squad','label']){
    if(!$(key).value.trim()){$(key).focus();report('이름을 입력하세요.');return}
  }
  const missing=players.findIndex(p=>!p.name.trim());
  if(missing!==-1){select(missing,true);$('playerError').textContent='선발 11명의 이름을 입력하세요.';return}
  const invalid=players.findIndex(p=>p.level!==''&&!isLevel(p.level));
  if(invalid!==-1){select(invalid,true);$('trainingPanel').open=true;$('level').focus();$('playerError').textContent='강화 단계를 +1~+'+maxLevel+'에서 선택하세요.';return}
  if(players.filter(p=>p.position==='GK').length!==1){
    report('GK는 정확히 한 명이어야 합니다.');return;
  }
  const rule=ruleFor($('rule').value);
  const bad=players.findIndex(p=>checkPlayer(p,rule).error);
  if(bad!==-1){select(bad,true);$('trainingPanel').open=true;$('trainingState').focus();return}
  const snapshot={ruleId:rule.id,players:structuredClone(players),squadId:base?.squadId??crypto.randomUUID(),parentId:base?.id??null};
  for(const key of team)snapshot[key]=$(key).value.trim();
  document.querySelector('main').inert=true;
  try{
    const saved=await versions(snapshot);
    const recorded=tracker.saved(saved);
    rows.unshift(saved);
    options();
    load(saved);
    report((recorded?'':'교정 이력 저장 실패 · ')+'v'+saved.number+' 저장 완료 · 경기 복기에서 선택할 수 있습니다.');
  }catch{report('저장 실패 · 저장 권한과 공간을 확인하세요.')}
  finally{document.querySelector('main').inert=false;$('save').focus({preventScroll:true})}
};
load(null);
function applyReviewed(next){
  for(const p of next){
    const {error}=checkPlayer(p,ruleFor($('rule').value));
    if(error)throw Error(error);
  }
  players=next;roles=roleMap(players);dirty=true;select(selected);
}
setupLineup(()=>players,applyReviewed);
tracker=setupCombined(()=>players,()=>rows,applyReviewed);
try{
  rows=await versions();
  options();
  const id=new URLSearchParams(location.search).get('id');
  if(id&&!dirty){
    const found=rows.find(v=>v.id===id);
    if(found)load(found);
    else report('해당 버전을 찾을 수 없습니다.');
  }
}catch{report('저장한 전술을 불러오지 못했습니다.')}
