// skills.js | skills.html의 공식 조작 탐색과 기존 숙련도 읽기 전용 필터. knowledge.js의 기본 키와 개인 입력을 합치지 않는다.
import {controls,states} from './knowledge.js';
import {trickList} from './keyboard-tricks.js';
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
// 장치를 바꿔도 같은 등급과 동작을 유지한다. 저장용 지식 판본은 변경하지 않는다.
let group='basic',level=1;
const tricksActive=()=>group==='tricks';
const inGroup=c=>c.category!=='개인기';
const availableControls=()=>tricksActive()?trickList.filter(c=>c.stars===level):controls.filter(inGroup);
for(let n=1;n<=6;n++)$('starLevels').add(new Option(n+'성 ★',n));
$('starLevels').onchange=()=>{
  level=Number($('starLevels').value);
  $('search').value='';
  list();
};
function syncGroups(){
  const keyboard=device==='keyboard';
  $('keyGuide').classList.toggle('tricks',tricksActive());
  $('starGuide').hidden=$('starLevels').parentElement.hidden=!tricksActive();
  for(const button of $('keyGroups').children)button.setAttribute('aria-pressed',String(button.dataset.group===group));
  const category=$('category');
  const old=category.value;
  category.replaceChildren(new Option('전체 기술',''));
  for(const name of new Set(controls.filter(inGroup).map(c=>c.category)))category.add(new Option(name,name));
  if([...category.options].some(o=>o.value===old))category.value=old;
  category.parentElement.hidden=tricksActive();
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
  $('situation').textContent=c?.condition||'';
  if(!c)return;
  for(const b of $('catalog').querySelectorAll('button'))b.setAttribute('aria-pressed',String(b.dataset.id===c.id));
  if(focus&&$('keyGuide').getBoundingClientRect().top<0){
    $('keyGuide').scrollIntoView({block:'start'});
  }
}
function list(){
  const normalize=s=>s.toLowerCase().replace(/\s/g,'');
  const query=normalize($('search').value);
  const catalog=$('catalog');
  catalog.replaceChildren();
  const visible=[];
  let lastStars=0,lastSection='';
  for(const c of availableControls()){
    const state=records(c)[0]?.state??states[0];
    if($('category').value&&$('category').value!==c.category||$('filter').value&&$('filter').value!==state)continue;
    if(!normalize([c.name,c.alias,c.condition,c[device],c.stars&&c.stars+'성'].filter(Boolean).join(' ')).includes(query))continue;
    if(tricksActive()&&c.stars!==lastStars){
      lastStars=c.stars;
      const heading=el('h3',lastStars+'성');
      heading.className='actionLabel starLabel';
      const stars=el('span','★'.repeat(lastStars));
      stars.setAttribute('aria-hidden','true');
      heading.append(stars);
      catalog.append(heading);
    }
    if(!tricksActive()){
      const section=['패스','슈팅'].includes(c.category)?'공격':c.category;
      if(lastSection!==section){
        const label=el('h3',section);
        label.className='actionLabel';
        label.dataset.section=section;
        catalog.append(label);
        lastSection=section;
      }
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
    b.append(title);
    b.append(keys);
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
  if(current&&$('search').value&&!current.name.includes($('search').value)&&!current.alias?.includes($('search').value))$('search').value='';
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
