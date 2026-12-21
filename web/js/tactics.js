// tactics.js | tactics.html의 배치·개인 지시·팀 전술을 storage.js에 새 버전으로만 추가한다.
import {setupCombined} from './combined.js';
import {setupLineup} from './lineup-view.js';
import {positions} from './lineup.js';
import {versions,versionName} from './storage.js';
import {trainingEditor} from './training.js';
import {checkPlayer,ruleFor} from './rules.js';
const $=id=>document.getElementById(id);
const slots=[1,3,5,9,16,18,25,26,28,29,32];
const defaults='LS RS LAM RAM LDM RDM LB LCB RCB RB GK'.split(' ');
const fields=['name','season','level','attack','defense','orders'];
const team=['squad','label','back','front','set'];
let players,selected,base,dirty=false,rows=[];
const report=text=>$('feedback').textContent=text;
for(const role of positions){
  $('position').add(new Option(role,role));
}
for(let i=0;i<35;i++)$('slot').add(new Option('ABCDEFG'[Math.floor(i/5)]+(i%5+1),i));
for(const key of ['attack','defense']){
  for(const n of ['','1','2','3'])$(key).add(new Option(n||'미확인',n));
}
const training=trainingEditor(()=>players[selected],()=>{dirty=true});
function paint(){
  $('pitch').replaceChildren();
  players.forEach((p,i)=>{
    const button=document.createElement('button');
    button.type='button';
    button.style.gridRow=Math.floor(p.slot/5)+1;
    button.style.gridColumn=p.slot%5+1;
    button.setAttribute('aria-pressed',String(i===selected));
    button.textContent=p.position;
    const name=document.createElement('span');
    name.textContent=p.name||'선수 '+(i+1);
    button.append(name);
    button.onclick=()=>select(i,true);
    $('pitch').append(button);
  });
  $('count').textContent=players.filter(p=>p.name.trim()).length+' / 11명';
}
function select(i,focus=false){
  $('playerError').textContent='';
  selected=i;
  const p=players[i];
  for(const key of [...fields,'slot','position'])$(key).value=p[key];
  $('playerHeading').textContent='개인전술 · '+(i+1)+' / 11';
  paint();
  training.render();
  if(focus)$('name').focus();
}
let tracker;
function load(v){
  tracker?.reset();
  base=v;
  $('rule').value=ruleFor(v?.ruleId).id;
  players=v?structuredClone(v.players):defaults.map((position,i)=>({
    name:'',position,slot:slots[i],season:'',level:'',attack:'',defense:'',orders:''
  }));
  for(const key of team)$(key).value=v?.[key]??'';
  $('versions').value=v?.id??'';
  $('basis').textContent=v?'편집 기준 · '+versionName(v)+' / 저장하면 별도 버전이 생성됩니다.':'4-2-2-2 기본 배치입니다. 선발 11명과 GK 1명을 확인하세요.';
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
$('slot').onchange=()=>{
  const p=players[selected],slot=Number($('slot').value);
  const other=players.find(x=>x.slot===slot);
  if(other)other.slot=p.slot;
  p.slot=slot;
  dirty=true;
  paint();
};
$('position').onchange=()=>{
  const p=players[selected];
  if((p.orders.trim()||p.verifiedCode)&&!confirm('포지션이 바뀌면 기존 지시의 호환성을 알 수 없습니다. 지시를 지우고 변경할까요?')){
    $('position').value=p.position;
    return;
  }
  p.orders=$('orders').value='';
  p.position=$('position').value;
  p.verifiedCode='';
  training.render();
  dirty=true;
  paint();
};
for(const key of team)$(key).oninput=()=>{dirty=true};
window.onbeforeunload=e=>{if(dirty){e.preventDefault();e.returnValue=true}};
function options(){
  $('versions').length=1;
  for(const v of rows)$('versions').add(new Option(versionName(v),v.id));
}
$('editor').onsubmit=async e=>{
  e.preventDefault();
  for(const key of ['squad','label']){
    if(!$(key).value.trim()){$(key).focus();report('이름을 입력하세요.');return}
  }
  const missing=players.findIndex(p=>!p.name.trim());
  if(missing!==-1){select(missing,true);$('playerError').textContent='선발 11명의 이름을 입력하세요.';return}
  const invalid=players.findIndex(p=>p.level!==''&&(!Number.isInteger(+p.level)||+p.level<1||+p.level>99));
  if(invalid!==-1){select(invalid);$('level').focus();$('playerError').textContent='강화 단계를 확인하세요.';return}
  if(players.filter(p=>p.position==='GK').length!==1){
    report('GK는 정확히 한 명이어야 합니다.');return;
  }
  const rule=ruleFor($('rule').value);
  const bad=players.findIndex(p=>checkPlayer(p,rule).error);
  if(bad!==-1){select(bad);$('trainingState').focus();return}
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
  players=next;dirty=true;select(selected);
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
