// skills.js | skills.html의 공식 조작 탐색과 장치별 연습 기록. knowledge.js의 기본 키와 개인 입력을 합치지 않는다.
import {reference,catalogVersion,controls,patches,sources,states,checkedOn,validPractice} from './knowledge.js';
import {connect} from './storage.js';
const $=id=>document.getElementById(id);
const deviceName={keyboard:'키보드',gamepad:'게임패드'};
let device='keyboard',current=null,rows=[],profiles=[],ready=false,busy=false;
const drafts=new Map();
const fields=['state','attempts','successes','custom','note'];
const key=()=>device+'/'+current.id;
const input=()=>Object.fromEntries(fields.map(k=>[k,$(k).value]));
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
  $('change').replaceChildren(el('p',p.changes),links);
}
for(const p of patches)$('patch').add(new Option(p.date+' · '+p.title,p.id));
$('patch').onchange=patch;
$('checked').textContent='자료 확인 '+checkedOn+' · 선별한 공지의 적용일 기준';
patch();
for(const category of new Set(controls.map(c=>c.category)))$('category').add(new Option(category,category));
for(const s of states)for(const id of ['filter','state'])$(id).add(new Option(s,s));
function history(){
  const list=records(current);
  const measured=list.filter(r=>r.attempts!==null);
  const sum=k=>measured.reduce((total,r)=>total+r[k],0);
  $('stats').textContent=!ready?'기록을 읽지 못했습니다.':!list.length?'아직 저장한 기록이 없습니다.':
    '자기보고 '+list.length+'건 · '+(measured.length?'성공 '+sum('successes')+' / 시도 '+sum('attempts')+'회':'횟수 미입력');
  $('history').replaceChildren();
  for(const row of list){
    const time=new Date(row.updatedAt).toLocaleString('ko-KR',{timeZone:'Asia/Seoul'});
    const item=el('details','');
    item.append(el('summary',row.state+' · '+time+' KST'),
      el('p',row.attempts===null?'횟수 미입력':'성공 '+row.successes+' / 시도 '+row.attempts+'회'),
      el('p','자료판 · '+row.catalogVersion),el('p','내 설정 · '+(row.custom??'미입력')),el('p',row.note??'메모 없음'));
    const prior=reference(row);
    if(prior){
      item.append(el('p','기록 당시 기본 조작 · '+prior.skill[row.device]));
      for(const s of prior.links){
        const a=el('a',s.title+' ↗');a.href=s.url;a.target='_blank';a.rel='noopener noreferrer';item.append(a);
      }
    }
    $('history').append(item);
  }
}
function show(c,focus=false){
  current=c;
  $('detail').hidden=!c;
  if(!c)return;
  for(const b of $('catalog').children)b.setAttribute('aria-pressed',String(b.dataset.id===c.id));
  $('type').textContent=deviceName[device]+' 기본 조작 · '+c.category;
  $('skill').textContent=c.name;
  $('keys').textContent=c[device];
  $('condition').textContent=(c.stars?'개인기 '+c.stars+'성 · ':'')+c.condition;
  $('direction').textContent=c.direction??'';
  refs($('source'),c.sourceIds);
  const links=({short:['kr-20261210'],driven:['kr-20261210'],fake:['kr-20260709']})[c.id]??[];
  if(c.patchId)links.push(c.patchId);
  if(device==='keyboard'&&c.stars)links.push('kr-20260611');
  $('related').replaceChildren();
  for(const id of links){
    const p=patches.find(p=>p.id===id),a=el('a',p.date+' · '+p.title+' ↓');
    a.href='#updates';a.onclick=()=>{$('patch').value=id;patch()};
    $('related').append(a);
  }
  const [when,avoid,success]=c.id==='fake'?['상대의 반응을 살필 때','공을 즉시 처리해야 할 때','슛 대신 의도한 방향으로 공을 유지한다']:c.drill;
  $('when').textContent='사용 · '+when;
  $('avoid').textContent='피하기 · '+avoid;
  $('success').textContent='5회 반복 목표 · '+success;
  const profile=profiles.find(p=>p.device===device);
  $('profileInfo').textContent=deviceName[device]+(profile?' · 진단 #'+profile.revision+(profile.bindings?' · 내 설정 '+profile.bindings:''):' · 연결된 진단 없음');
  const previous=records(c)[0],draft=drafts.get(key());
  const defaults={state:previous?.state??states[0],custom:previous?.custom??''};
  for(const k of fields)$(k).value=draft?.[k]??defaults[k]??'';
  $('saved').textContent='';
  $('successes').setCustomValidity('');
  history();
  if(focus&&matchMedia('(max-width:800px)').matches){
    $('skill').focus({preventScroll:true});$('detail').scrollIntoView({block:'start'});
  }
}
function list(){
  const query=$('search').value.trim().toLowerCase();
  const catalog=$('catalog');
  catalog.replaceChildren();
  const visible=[];
  for(const c of controls){
    const state=records(c)[0]?.state??states[0];
    if($('category').value&&$('category').value!==c.category||$('filter').value&&$('filter').value!==state)continue;
    if(![c.name,c.condition,c[device],c.stars&&c.stars+'성'].filter(Boolean).join(' ').toLowerCase().includes(query))continue;
    visible.push(c);
    const b=el('button','');
    b.dataset.id=c.id;
    b.append(el('span',c.name),el('kbd',c[device]));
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
  for(const b of $('devices').children)b.setAttribute('aria-pressed',String(b.dataset.device===device));
  list();
};
$('practice').oninput=()=>{
  $('successes').setCustomValidity('');
  $('saved').textContent='';
  drafts.set(key(),input());
};
window.addEventListener('beforeunload',e=>{
  if(drafts.size){e.preventDefault();e.returnValue=true}
});
async function load(){
  $('retry').hidden=true;
  $('notice').textContent='연습 기록을 읽고 있습니다.';
  try{
    const db=await connect();
    try{
      const tx=db.transaction(['skillProgress','profiles']);
      const logs=tx.objectStore('skillProgress').getAll(),people=tx.objectStore('profiles').getAll();
      await new Promise((resolve,reject)=>{tx.oncomplete=resolve;tx.onabort=reject});
      rows=logs.result.sort((a,b)=>b.updatedAt.localeCompare(a.updatedAt));
      profiles=people.result.sort((a,b)=>b.revision-a.revision);
      ready=true;$('notice').textContent='';
    }finally{db.close()}
  }catch{
    $('notice').textContent='기록을 불러오지 못해 공식 조작만 표시합니다. 다른 탭과 브라우저 저장 권한을 확인하세요.';
    $('retry').hidden=false;
  }
  $('save').disabled=!ready;list();
}
$('retry').onclick=load;
$('practice').onsubmit=async e=>{
  e.preventDefault();
  if(!ready||busy||!current)return;
  const data=input();
  if((data.attempts==='')!==(data.successes==='')||Number(data.successes)>Number(data.attempts)){
    $('successes').setCustomValidity('두 횟수를 함께 입력하고 성공은 시도 이하로 적어 주세요.');
    $('successes').reportValidity();return;
  }
  const row={id:crypto.randomUUID(),schemaVersion:1,catalogVersion,device,controlId:current.id,patchId:current.patchId,
    profileId:profiles.find(p=>p.device===device)?.id??null,evidenceType:'self',updatedAt:new Date().toISOString(),
    state:data.state,note:data.note.trim()||null,custom:data.custom.trim()||null,
    attempts:data.attempts===''?null:Number(data.attempts),successes:data.successes===''?null:Number(data.successes)};
  if(!validPractice(row,new Map(profiles.map(p=>[p.id,p.device])))){$('saved').textContent='입력값을 확인하세요.';return}
  busy=true;$('save').disabled=true;$('workspace').inert=true;
  try{
    const db=await connect();
    try{
      await new Promise((resolve,reject)=>{
        const tx=db.transaction('skillProgress','readwrite');
        tx.objectStore('skillProgress').add(row);
        tx.oncomplete=resolve;tx.onabort=reject;
      });
    }finally{db.close()}
    rows.unshift(row);drafts.delete(key());
    if($('filter').value!==row.state)$('filter').value='';
    list();$('saved').textContent=current.name+' · 연습 기록을 저장했습니다.';
  }catch{$('saved').textContent='저장 실패 · 입력을 유지했습니다. 저장 권한과 공간을 확인하세요.'}
  finally{busy=false;$('workspace').inert=false;$('save').disabled=false;$('save').focus({preventScroll:true})}
};
load();
