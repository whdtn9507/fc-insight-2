// skills.js | skills.html의 공식 조작 탐색과 기존 숙련도 읽기 전용 필터. knowledge.js의 기본 키와 개인 입력을 합치지 않는다.
import {controls,patches,sources,states,checkedOn} from './knowledge.js';
import {renderKeys} from './keymap.js';
import {connect} from './storage.js';
const $=id=>document.getElementById(id);
const deviceName={keyboard:'키보드',gamepad:'게임패드'};
let device='keyboard',current=null,rows=[];
const records=c=>rows.filter(r=>r.device===device&&r.controlId===c.id);
function el(tag,text){
  const node=document.createElement(tag);
  node.textContent=text;
  return node;
}
function refs(target,ids){
  target.replaceChildren();
  for(const id of ids){
    const s=sources.find(x=>x.id===id);
    const a=el('a',s.title+' ↗');
    a.href=s.url;a.target='_blank';a.rel='noopener noreferrer';
    target.append(a,el('small',s.publishedAt+' 발행 · '+s.location+' · 원문 확인 '+s.retrievedAt));
  }
}
function patch(){
  const p=patches.find(p=>p.id===$('patch').value);
  const links=el('div','');
  refs(links,p.sourceIds);
  $('change').replaceChildren(el('small',p.date+' 적용'),el('h3',p.title),el('p',p.changes),links);
  for(const b of $('patchList').children)b.setAttribute('aria-pressed',String(b.dataset.id===p.id));
}
for(const p of patches){
  $('patch').add(new Option(p.date+' · '+p.title,p.id));
  const b=el('button','');
  b.dataset.id=p.id;
  b.append(el('small',p.date),el('span',p.title));
  b.onclick=()=>{$('patch').value=p.id;patch()};
  $('patchList').append(b);
}
$('patch').onchange=patch;
$('checked').textContent='자료 확인 '+checkedOn+' · 선별한 공지의 적용일 기준';
patch();
// 개인기는 지식 목록의 분류만 사용한다. 연습 기록은 장치와 기술 ID를 그대로 유지한다.
let group='basic',level=0;
// 넥슨 게임 조작법 160번 개인기 표 (2026-12-23 확인). 키보드 도감 전용으로 이전 숙련도 판본은 유지한다.
const trickList=[...controls.filter(c=>c.category==='개인기'),
  {id:'drag-back',category:'개인기',name:'드래그 백',alias:'드로그백 드래그백',keyboard:'Z + ←',stars:2},
  {id:'neymar-rainbow',category:'개인기',name:'네이마르 레인보우',keyboard:'Shift + ← + → + →',stars:6}
].sort((a,b)=>a.stars-b.stars);
const tricksActive=()=>device==='keyboard'&&group==='tricks';
const availableControls=()=>tricksActive()?trickList.filter(c=>!level||c.stars===level):controls.filter(inGroup);
for(let n=0;n<=6;n++){
  const button=el('button',n?'★ '+n:'전체');
  button.setAttribute('aria-label',n?n+'성':'전체 등급');
  button.setAttribute('aria-pressed',String(n===0));
  button.onclick=()=>{
    level=n;
    for(const b of $('starLevels').children)b.setAttribute('aria-pressed',String(b===button));
    list();
  };
  $('starLevels').append(button);
}
const inGroup=c=>device==='gamepad'||(c.category==='개인기')===(group==='tricks');
function syncGroups(){
  const keyboard=device==='keyboard';
  $('keyGroups').hidden=!keyboard;
  $('starGuide').hidden=!tricksActive();
  for(const button of $('keyGroups').children)button.setAttribute('aria-pressed',String(button.dataset.group===group));
  const category=$('category');
  const old=category.value;
  category.replaceChildren(new Option('전체 기술',''));
  for(const name of new Set(controls.filter(inGroup).map(c=>c.category)))category.add(new Option(name,name));
  if([...category.options].some(o=>o.value===old))category.value=old;
  category.parentElement.hidden=keyboard&&group==='tricks';
  $('search').placeholder=keyboard?(group==='tricks'?'개인기 이름, 키, 특성':'기술명 또는 키'):'기술명, 조작 키, 특성';
}
$('keyGroups').onclick=e=>{
  const next=e.target.dataset.group;
  if(!next||next===group)return;
  group=next;
  for(const id of ['search','category','filter'])$(id).value='';
  syncGroups();
  list();
};
syncGroups();
for(const s of states)$('filter').add(new Option(s,s));
function show(c,focus=false){
  current=c;
  renderKeys(c,device,availableControls());
  if(!c)return;
  for(const b of $('catalog').querySelectorAll('button'))b.setAttribute('aria-pressed',String(b.dataset.id===c.id));
  if(focus&&$('keyGuide').getBoundingClientRect().top<0){
    $('keyGuide').scrollIntoView({block:'start'});
  }
}
function list(){
  const query=$('search').value.trim().toLowerCase();
  const catalog=$('catalog');
  catalog.replaceChildren();
  const visible=[];
  let lastStars=0;
  for(const c of availableControls()){
    const state=records(c)[0]?.state??states[0];
    if($('category').value&&$('category').value!==c.category||$('filter').value&&$('filter').value!==state)continue;
    if(![c.name,c.alias,c.condition,c[device],c.stars&&c.stars+'성'].filter(Boolean).join(' ').toLowerCase().includes(query))continue;
    if(tricksActive()&&c.stars!==lastStars){
      lastStars=c.stars;
      const heading=el('h3',lastStars+'성');
      heading.className='starLabel';
      const stars=el('span','★'.repeat(lastStars));
      stars.setAttribute('aria-hidden','true');
      heading.append(stars);
      catalog.append(heading);
    }
    visible.push(c);
    const b=el('button','');
    b.dataset.id=c.id;
    const keys=el('span','');
    keys.className='combo';
    for(const part of c[device].split(' + ')){
      if(keys.childElementCount)keys.append(' + ');
      keys.append(el('kbd',part));
    }
    const title=el('span',c.name);
    if(tricksActive()&&c.condition&&c.condition!=='개인기 조작표 기준')title.append(el('small',c.condition));
    b.append(title,keys);
    b.onclick=()=>show(c,true);
    catalog.append(b);
  }
  $('count').textContent=visible.length?visible.length+'개 기술 · '+deviceName[device]:'일치하는 기술이 없습니다. 검색어나 필터를 바꿔 보세요.';
  show(visible.includes(current)?current:visible[0]);
}
for(const id of ['search','category','filter'])$(id).oninput=list;
$('devices').onclick=e=>{
  if(!e.target.dataset.device)return;
  device=e.target.dataset.device;
  if(device==='keyboard'&&current&&!inGroup(current))group=current.category==='개인기'?'tricks':'basic';
  syncGroups();
  for(const b of $('devices').children)b.setAttribute('aria-pressed',String(b.dataset.device===device));
  list();
};
async function load(){
  $('retry').hidden=true;
  $('notice').textContent='연습 기록을 읽고 있습니다.';
  try{
    const db=await connect();
    try{
      const tx=db.transaction(['skillProgress']);
      const logs=tx.objectStore('skillProgress').getAll();
      await new Promise((resolve,reject)=>{tx.oncomplete=resolve;tx.onabort=reject});
      rows=logs.result.sort((a,b)=>b.updatedAt.localeCompare(a.updatedAt));
      $('notice').textContent='';
    }finally{db.close()}
  }catch{
    $('notice').textContent='기록을 불러오지 못해 공식 조작만 표시합니다. 다른 탭과 브라우저 저장 권한을 확인하세요.';
    $('retry').hidden=false;
  }
  $('filter').parentElement.hidden=!rows.length;list();
}
$('retry').onclick=load;
load();
