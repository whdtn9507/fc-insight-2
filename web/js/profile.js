// profile.js | profile.html 장치별 진단·이력. storage.js의 두 저장소에 함께 추가하며 과거 결과는 덮어쓰지 않는다.
import {connect,versions,versionName} from './storage.js';
import {tiers,tags,axes,levels,grades,evaluate,goal,validatePairs} from './assessment.js';
const $=id=>document.getElementById(id);
const form=$('profile'),fields=['currentTier','targetTier','budgetBp','playText','tacticVersionId','bindings','roster','frequency'];
const devices={keyboard:'키보드',gamepad:'게임패드'};
const drafts=new Map();
let device='keyboard',rows=[],tactics=[],dirty=false,ready=false;
function element(tag,text){
  const el=document.createElement(tag);
  el.textContent=text;
  return el;
}
function options(select,list,blank){
  select.add(new Option(blank,''));
  for(const item of list)select.add(new Option(item,item));
}
for(const id of ['currentTier','targetTier'])options($(id),tiers,'선택하세요');
for(const [key,list] of Object.entries(tags)){
  const box=document.createElement('fieldset');
  box.append(element('legend',({attackTags:'공격 성향',defenseTags:'수비 성향',painPoints:'어려운 상황 · 선택'})[key]));
  for(const text of list){
    const label=document.createElement('label'),input=document.createElement('input');
    input.type='checkbox';input.name=key;input.value=text;
    label.append(input,element('span',text));
    box.append(label);
  }
  $('tags').append(box);
}
const questions=[],bars=[];
for(const [name,...items] of axes){
  const box=document.createElement('fieldset');
  box.append(element('legend',name));
  for(const text of items){
    const label=element('label',text),select=document.createElement('select');
    select.add(new Option('미평가',''));
    levels.forEach((level,i)=>select.add(new Option(i+' · '+level,String(i))));
    label.append(select);box.append(label);questions.push(select);
  }
  $('questions').append(box);
  const row=document.createElement('div'),bar=document.createElement('progress'),out=document.createElement('output');
  row.className='metric';bar.max=100;bar.setAttribute('aria-label',name);
  row.append(element('span',name),bar,out);$('bars').append(row);
  bars.push({bar,out});
}
function answers(){return questions.map(q=>q.value===''?null:Number(q.value))}
function read(){
  const profile={device};
  for(const key of fields)profile[key]=$(key).value.trim()||null;
  for(const k of Object.keys(tags))profile[k]=[...form.querySelectorAll('input[name="'+k+'"]:checked')].map(el=>el.value);
  return {profile,answers:answers(),choice:$('history').value,dirty};
}
function preview(){
  const a=answers(),result=evaluate(a),count=a.filter(x=>x!==null).length;
  $('deviceLabel').textContent=devices[device];
  $('progress').textContent=count+' / 18 응답';
  $('grade').textContent=result.grade?'잠정 '+result.grade+' · '+grades[result.grade]:'미진단';
  $('total').textContent=result.grade?result.overall.toFixed(1)+' / 100점':'등급까지 '+(18-count)+'문항 남음';
  $('confidence').textContent='자기보고 '+count+'건 · 실전 근거 0건 · 신뢰도 미검증 · '+result.rubricVersion;
  result.dimensions.forEach((value,i)=>{
    const {bar,out}=bars[i];
    bar.hidden=value===null;
    out.style.gridColumn='3';
    if(value!==null)bar.value=value;
    out.textContent=value===null?'미평가':value.toFixed(1);
  });
  const current=$('currentTier').value,target=$('targetTier').value;
  $('goal').textContent=current&&target?'목표 · '+goal(current,target):'';
}
function fill(entry){
  const p=entry?.profile;
  for(const k of fields)$(k).value=p?.[k]??'';
  for(const input of form.querySelectorAll('[type=checkbox]'))input.checked=p?.[input.name].includes(input.value)??false;
  questions.forEach((q,i)=>q.value=entry?.answers[i]??'');
  questions[4].parentNode.firstChild.data=devices[device]+'로 수비 선수를 정확히 전환한다';
  dirty=entry?.dirty??false;
  $('saved').textContent='';
  $('playText').setCustomValidity('');
  preview();
}
const list=()=>rows.filter(r=>r.profile.device===device).sort((a,b)=>b.profile.revision-a.profile.revision);
function show(entry){
  for(const b of $('devices').children)b.setAttribute('aria-pressed',String(b.dataset.device===device));
  const history=$('history'),items=list();
  history.length=1;
  for(const {profile:p,result} of items){
    const time=new Date(p.createdAt).toLocaleString('ko-KR',{timeZone:'Asia/Seoul'});
    history.add(new Option('#'+p.revision+' · '+time+' · '+(result.grade??'미진단'),p.id));
  }
  history.value=entry?.choice??entry?.profile.id??'';
  history.dataset.last=history.value;
  fill(entry);
}
$('devices').onclick=e=>{
  const next=e.target.dataset.device;
  if(!next||next===device)return;
  drafts.set(device,read());device=next;
  show(drafts.get(device)??list()[0]);
};
$('history').onchange=e=>{
  if(dirty&&!confirm('저장하지 않은 입력을 버리고 진단을 전환할까요?')){
    e.target.value=e.target.dataset.last;return;
  }
  show(list().find(r=>r.profile.id===e.target.value));
};
form.oninput=()=>{
  dirty=true;$('saved').textContent='';$('playText').setCustomValidity('');preview();
};
window.addEventListener('beforeunload',e=>{
  if(dirty||[...drafts].some(([key,d])=>key!==device&&d.dirty)){e.preventDefault();e.returnValue=true}
});
async function records(entry){
  const db=await connect();
  try{
    return await new Promise((resolve,reject)=>{
      const tx=db.transaction(['profiles','assessments'],entry?'readwrite':'readonly');
      tx.onabort=()=>reject(tx.error);
      const profiles=tx.objectStore('profiles'),results=tx.objectStore('assessments');
      if(entry){
        try{profiles.add(entry.profile);results.add(entry.result)}catch(err){tx.abort();reject(err)}
        tx.oncomplete=()=>resolve();
      }else{
        const p=profiles.getAll(),a=results.getAll();
        tx.oncomplete=()=>resolve([p.result,a.result]);
      }
    });
  }finally{db.close()}
}
async function load(){
  $('notice').textContent='진단 기록을 불러오는 중입니다.';
  $('retry').hidden=true;
  const pending=dirty?read():null;
  ready=false;
  $('profile').inert=$('devices').inert=$('history').disabled=true;
  try{
    tactics=await versions();
    const [p,a]=await records();
    validatePairs(p,a,new Set(tactics.map(v=>v.id)));
    const results=new Map(a.map(r=>[r.profileId,r]));
    rows=p.map(profile=>({profile,result:results.get(profile.id),answers:results.get(profile.id).answers}));
    $('tacticVersionId').length=1;
    for(const v of tactics)$('tacticVersionId').add(new Option(versionName(v),v.id));
    show(pending??list()[0]);
    $('notice').textContent='';
    ready=true;
  }catch{
    $('notice').textContent='저장소를 열 수 없습니다. 다른 탭을 닫고 저장 권한을 확인하세요.';
    $('retry').hidden=false;
  }finally{
    $('profile').inert=$('devices').inert=$('history').disabled=false;
    $('save').disabled=!ready;
  }
}
form.onsubmit=async e=>{
  e.preventDefault();
  if(!ready||$('save').disabled)return;
  const {profile:p,answers:a}=read();
  if(!p.playText&&!p.attackTags.length&&!p.defenseTags.length){
    $('playText').setCustomValidity('공격·수비 성향을 선택하거나 설명을 입력하세요.');
    $('playText').reportValidity();return;
  }
  const createdAt=new Date().toISOString();
  Object.assign(p,{id:crypto.randomUUID(),schemaVersion:1,revision:(list()[0]?.profile.revision??0)+1,createdAt,updatedAt:createdAt});
  const result={id:crypto.randomUUID(),profileId:p.id,createdAt,schemaVersion:1,answers:a,...evaluate(a)};
  const entry={profile:p,result,answers:a};
  $('save').disabled=true;form.inert=$('devices').inert=$('history').disabled=true;
  try{
    validatePairs([p],[result],new Set(tactics.map(v=>v.id)));
    await records(entry);
    $('retry').hidden=true;
    rows.push(entry);drafts.delete(device);show(entry);
    $('saved').textContent=devices[device]+' 진단 #'+p.revision+' 저장 완료 · '+$('grade').textContent;
  }catch(err){
    $('saved').textContent=err?.name==='ConstraintError'?'다른 탭에서 저장했습니다. 기록을 다시 불러온 뒤 저장하세요.':'저장 실패 · 입력과 브라우저 저장 공간을 확인하세요.';
    $('retry').hidden=false;
  }finally{
    form.inert=$('devices').inert=$('history').disabled=$('save').disabled=false;
  }
};
load();
