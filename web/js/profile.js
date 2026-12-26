// profile.js | profile.html 장치별 진단·이력. storage.js의 두 저장소에 함께 추가하며 과거 결과는 덮어쓰지 않는다.
import {connect,versions} from './storage.js';
import {formations,identify} from './formation.js';
import {tiers,tags,axes,levels,grades,evaluate,goal,validatePairs} from './assessment.js';
const $=id=>document.getElementById(id);
const form=$('profile'),fields=['currentTier','targetTier','budgetBp','playText','formation'];
// 공통 스타일의 #formation(전술판)과 겹치지 않도록 화면 이름만 다르게 쓴다.
const input=key=>$(key==='formation'?'mainFormation':key);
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
for(const key of Object.keys(formations))$('mainFormation').add(new Option(key,key));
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
// 문항은 5칸 막대(라디오)다. 값은 0~4, 무응답은 ''이며 기존 저장 형식과 같다.
const questions=[],steps=[{name:'플레이 스타일',box:$('styleStep')}];
for(const [axis,[name,...items]] of axes.entries()){
  const box=document.createElement('section'),heading=element('h2',name),score=element('span','');
  box.className='step';box.hidden=true;heading.tabIndex=-1;
  score.className='stepScore';heading.append(score);
  box.append(heading,element('p','평소 경기에서 어느 정도 할 수 있는지 칸을 눌러 주세요. 모르면 비워 두어도 됩니다.'));
  for(const text of items){
    const i=questions.length,row=document.createElement('div'),title=element('p',text);
    const bar=document.createElement('div'),out=document.createElement('output'),clear=element('button','지우기');
    row.className='question';title.id='q'+i;bar.className='rate';
    bar.setAttribute('role','radiogroup');bar.setAttribute('aria-labelledby',title.id);
    const inputs=levels.map((level,n)=>{
      const label=document.createElement('label'),input=document.createElement('input');
      input.type='radio';input.name='q'+i;input.value=n;input.setAttribute('aria-label',level);
      label.title=level;label.append(input,element('span',''));bar.append(label);
      return input;
    });
    const draw=()=>{
      const value=inputs.findIndex(x=>x.checked);
      inputs.forEach((x,n)=>x.parentNode.classList.toggle('on',n<=value));
      out.textContent=value<0?'아직 답하지 않음':levels[value];
      out.classList.toggle('done',value>=0);clear.hidden=value<0;
    };
    clear.type='button';clear.setAttribute('aria-label',text+' 답 지우기');
    clear.onclick=()=>{
      for(const x of inputs)x.checked=false;
      inputs[0].focus();
      form.dispatchEvent(new Event('input'));
    };
    const foot=document.createElement('div');foot.className='rateText';foot.append(out,clear);
    row.append(title,bar,foot);box.append(row);
    questions.push({title,draw,get value(){return inputs.find(x=>x.checked)?.value??''},
      set value(v){inputs.forEach(x=>{x.checked=x.value===String(v)});draw()}});
  }
  $('questions').append(box);
  steps.push({name,box,axis,score});
}
let step=0;
for(const [i,s] of steps.entries()){
  const button=document.createElement('button');
  button.type='button';button.onclick=()=>go(i,true);
  button.append(element('b',String(i+1)),element('span',s.name));
  s.button=button;$('steps').append(button);
}
function go(i,focus=false){
  step=i;
  steps.forEach((s,n)=>{
    s.box.hidden=n!==i;
    if(n===i)s.button.setAttribute('aria-current','step');else s.button.removeAttribute('aria-current');
  });
  $('prevStep').disabled=i===0;$('nextStep').hidden=i===steps.length-1;
  if(!$('nextStep').hidden)$('nextStep').textContent='다음 · '+steps[i+1].name+' →';
  $('save').classList.toggle('pill',i===steps.length-1);
  if(!focus)return;
  if(form.getBoundingClientRect().top<0)form.scrollIntoView();
  steps[i].box.querySelector('h2').focus({preventScroll:true});
}
$('prevStep').onclick=()=>go(step-1,true);
$('nextStep').onclick=()=>go(step+1,true);
// 숨긴 단계의 필수 항목이 비어 있으면 그 단계를 먼저 연다.
form.addEventListener('invalid',e=>{
  const i=steps.findIndex(s=>s.box.contains(e.target));
  if(i!==-1&&steps[i].box.hidden)go(i);
},true);
// 여섯 영역 그래프. 점수를 글자로도 적으며, 답하지 않은 영역을 0점으로 그리지 않는다.
const svg=(tag,attrs,parent)=>{
  const n=document.createElementNS('http://www.w3.org/2000/svg',tag);
  for(const [k,v] of Object.entries(attrs))n.setAttribute(k,v);
  parent.append(n);return n;
};
const spot=(i,r)=>{const a=(i*60-90)*Math.PI/180;return [160+r*Math.cos(a),148+r*Math.sin(a)].map(n=>n.toFixed(1))};
function radar(values){
  const root=$('radar'),size=88;
  root.replaceChildren();
  for(const ring of [25,50,75,100])svg('polygon',{class:'ring',points:axes.map((_,i)=>spot(i,size*ring/100).join()).join(' ')},root);
  axes.forEach((_,i)=>{const [x2,y2]=spot(i,size);svg('line',{class:'ring',x1:160,y1:148,x2,y2},root)});
  if(!values.includes(null))svg('polygon',{class:'area',points:values.map((v,i)=>spot(i,size*v/100).join()).join(' ')},root);
  axes.forEach(([name],i)=>{
    const v=values[i],[x,y]=spot(i,size+34);
    const label=svg('text',{x,y:+y-3},root);label.textContent=name;
    const number=svg('text',{x,y:+y+15,class:v===null?'empty':'value'},root);number.textContent=v===null?'미평가':v.toFixed(1);
    if(v===null)return;
    const [cx,cy]=spot(i,size*v/100);
    svg('title',{},svg('circle',{cx,cy,r:5},root)).textContent=name+' '+v.toFixed(1)+'점';
  });
  root.setAttribute('aria-label','영역별 점수 · '+axes.map(([name],i)=>name+' '+(values[i]===null?'미평가':values[i].toFixed(1)+'점')).join(', '));
}
function focusAreas(values){
  const rated=values.flatMap((v,i)=>v===null?[]:[v]),box=$('focus');
  box.replaceChildren();
  if(rated.length<2)return;
  const high=Math.max(...rated),low=Math.min(...rated);
  const names=v=>axes.filter((_,i)=>values[i]===v).map(a=>a[0]).join(', ');
  const rows=high===low?[['영역별 차이','답한 영역의 점수가 모두 같습니다']]:[['가장 강한 영역',names(high)],['먼저 연습할 영역',names(low)]];
  for(const [title,text] of rows){const row=document.createElement('div');row.append(element('dt',title),element('dd',text));box.append(row)}
  if(rated.length<6)box.append(element('small','지금까지 답한 '+rated.length+'개 영역 기준'));
}
// 구단가치는 화면에만 콤마를 넣고 저장값은 숫자 문자열 그대로 둔다. 저장된 금액을 자동으로 환산하지 않는다.
// 2026-08-20 게임 화폐 단위 조정(1억 BP → 1 BP). 출처: fconline.nexon.com 공지 6171
const plain=text=>text.replace(/[,\s]/g,'');
const comma=text=>/^\d+$/.test(plain(text))?plain(text).replace(/\B(?=(\d{3})+$)/g,','):text;
const units=['','만','억','조','경','해'];
function reading(value){
  const parts=[];
  for(let n=value,i=0;n>0n;n/=10000n,i++)if(n%10000n)parts.unshift(Number(n%10000n).toLocaleString('ko-KR')+units[i]);
  return (parts.join(' ')||'0')+' BP';
}
function budgetText(){
  const text=plain($('budgetBp').value);let note='콤마는 자동으로 들어갑니다. 2026년 8월에 바뀐 새 단위로 적어 주세요.';
  if(text&&!/^\d+$/.test(text))note='숫자만 입력해 주세요. 콤마는 자동으로 들어갑니다.';
  else if(text&&text.length<=24){
    const value=BigInt(text);note=reading(value);
    // 새 단위 1조는 예전 1해라서 예전 단위로 적었을 가능성이 크다. 환산 금액만 알려 주고 값은 바꾸지 않는다.
    if(value>=1000000000000n)note+=' · 예전 단위로 적었다면 새 단위로는 '+reading((value+99999999n)/100000000n)+'입니다.';
  }else if(text)note='금액이 너무 큽니다. 다시 확인해 주세요.';
  $('budgetText').textContent=note;
}
function formatBudget(){
  const input=$('budgetBp'),next=comma(input.value);
  if(next===input.value)return;
  const digits=plain(input.value.slice(0,input.selectionStart)).length;
  let at=0;
  for(let n=0;n<digits;at++)if(next[at]!==',')n++;
  input.value=next;
  if(document.activeElement===input)input.setSelectionRange(at,at);
}
// 키보드가 글자를 조합하는 동안 값을 바꾸면 숫자가 중복될 수 있어 조합이 끝난 뒤 콤마를 넣는다. type=tel은 숫자 키패드를 띄워 조합을 줄인다.
$('budgetBp').addEventListener('input',e=>{if(!e.isComposing)formatBudget()});
$('budgetBp').addEventListener('compositionend',formatBudget);
function answers(){return questions.map(q=>q.value===''?null:Number(q.value))}
function read(){
  const profile={device};
  for(const key of fields)profile[key]=input(key).value.trim()||null;
  if(profile.budgetBp)profile.budgetBp=plain(profile.budgetBp)||null;
  for(const k of Object.keys(tags))profile[k]=[...form.querySelectorAll('input[name="'+k+'"]:checked')].map(el=>el.value);
  return {profile,answers:answers(),choice:$('history').value,dirty};
}
function preview(){
  const a=answers(),result=evaluate(a),count=a.filter(x=>x!==null).length;
  $('deviceLabel').textContent=devices[device];
  $('progress').textContent=count+' / 18 응답';
  $('grade').textContent=result.grade?'잠정 '+result.grade+' · '+grades[result.grade]:'미진단';
  $('total').textContent=result.grade?result.overall.toFixed(1)+' / 100점':'등급까지 '+(18-count)+'문항 남음';
  $('confidence').textContent=count?'스스로 답한 결과입니다. 실제 경기 기록으로 확인한 점수는 아닙니다.':'문항에 답하면 영역별 점수가 그래프에 나타납니다.';
  $('stepState').textContent=count+' / 18 문항 답함'+(result.grade?' · 잠정 '+result.grade:'');
  for(const q of questions)q.draw();
  radar(result.dimensions);focusAreas(result.dimensions);
  steps.forEach((s,i)=>{
    const done=i?a.slice(3*i-3,3*i).filter(x=>x!==null).length:0;
    const complete=i?done===3:!!($('currentTier').value&&$('targetTier').value&&
      ($('playText').value.trim()||form.querySelector('[name=attackTags]:checked,[name=defenseTags]:checked')));
    s.button.classList.toggle('complete',complete);
    s.button.setAttribute('aria-label',(i+1)+'단계 '+s.name+(i?' · 3문항 중 '+done+'개 답함':complete?' · 입력함':' · 입력 필요'));
    if(i)s.score.textContent=result.dimensions[i-1]===null?done+' / 3':result.dimensions[i-1].toFixed(1)+'점';
  });
  budgetText();
  const current=$('currentTier').value,target=$('targetTier').value;
  $('goal').textContent=current&&target?'목표 · '+goal(current,target):'';
}
function fill(entry){
  const p=entry?.profile;
  for(const k of fields)input(k).value=p?.[k]??'';
  // 예전 진단(v1)은 포메이션 대신 전술을 연결했다. 그 전술의 배치를 읽어 보여 준다.
  if(p?.tacticVersionId)$('mainFormation').value=identify(tactics.find(v=>v.id===p.tacticVersionId)?.players??[]);
  formatBudget();
  for(const input of form.querySelectorAll('[type=checkbox]'))input.checked=p?.[input.name].includes(input.value)??false;
  questions.forEach((q,i)=>q.value=entry?.answers[i]??'');
  questions[4].title.textContent=devices[device]+'로 수비 선수를 정확히 전환한다';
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
  if(!e.target.value)go(0);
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
  Object.assign(p,{id:crypto.randomUUID(),schemaVersion:2,revision:(list()[0]?.profile.revision??0)+1,createdAt,updatedAt:createdAt});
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
go(0);
load();
