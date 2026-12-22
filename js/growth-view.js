// growth-view.js | growth.html 필터, 비교 조건, 독립 상황 기록. growth.js로 재집계하며 결과값을 고정 저장하지 않는다.
import {connect,versionName} from './storage.js';
import {transfer} from './backup.js';
import {patches,controls} from './knowledge.js';
import {grades} from './assessment.js';
import {labels,difference} from './stats.js';
import {modes,devices,types,situations,outcomes,targets,kst,utc,inRange,filterRows,samples,report,compare,timeline,masteryOrder,validExtra} from './growth.js';
const $=id=>document.getElementById(id);
const val=id=>$(id).value.trim();
const el=(tag,text='')=>{const n=document.createElement(tag);n.textContent=text;return n};
const when=t=>kst(t).replace('T',' ')||'시각 미확인';
const pct=x=>x===null?'미확인':x.toFixed(1)+'%';
const patchName=id=>patches.find(p=>p.id===id)?.date??'패치 미확인';
let db,links=[],pending=false;
function fill(id,pairs,blank){
  const old=val(id);
  $(id).replaceChildren();
  if(blank)$(id).add(new Option(blank,''));
  for(const [k,v] of pairs)$(id).add(new Option(v,k));
  if([...$(id).options].some(o=>o.value===old))$(id).value=old;
}
function table(head){
  const t=el('table'),tr=t.createTHead().insertRow();
  for(const label of head){const th=el('th',label);th.scope='col';tr.append(th)}
  return t;
}
function line(t,title,...cells){
  const row=t.tBodies[0].insertRow(),th=el('th',title);
  th.scope='row';row.append(th);
  for(const cell of cells)row.append(cell instanceof HTMLElement?cell:el('td',cell));
}
function cell(m){
  const td=el('td',m.value===null?'—':m.value.toFixed(1)+(m.ratio?'%':''));
  td.append(el('small',m.n+'건 · '+samples(m.n)));
  return td;
}
function grid(a,b){
  const t=table(b?['지표','기존 A','추천 B','B − A']:['지표','값 · 표본']);
  t.createTBody();
  for(const [id,x] of Object.entries(a.values)){
    if(!b){line(t,x.label,cell(x));continue}
    const y=b.values[id],d=difference(x.value,y.value);
    line(t,x.label,cell(x),cell(y),d===null?'—':(d>0?'+':'')+d.toFixed(1)+(x.ratio?'%p':''));
  }
  return t;
}
function period(){return {from:val('from'),to:val('to')}}
function summary(){
  const filter=period();
  for(const k of ['mode','matchType','device','patchId','versionId'])filter[k]=val(k);
  const rows=filterRows(db.reviews,filter);
  const result=report(rows),{s,t}=result;
  $('totals').replaceChildren();
  for(const [name,value] of [['경기',s.n+'건'],['승 · 무 · 패',[s.wins,s.draws,s.losses].join(' · ')],['승률',pct(s.winRate)],['과제 달성률',pct(t.rate)],['달성 / 판정',t.met+' / '+t.judged]]){
    const item=el('div');item.append(el('small',name),el('strong',value));$('totals').append(item);
  }
  const missing=db.reviews.filter(r=>!r.context).length;
  $('excluded').textContent='전체 '+db.reviews.length+'건 중 모드 미분류 '+missing+'건, 조건 외 '+(db.reviews.length-missing-rows.length)+'건 제외. 실제 시각 미입력은 기간 지정 시 제외합니다. 몰수 '+s.forfeits+'건은 승무패에만 반영합니다. 과제 미달성 '+t.missed+'건 · 적용 후 미판정 '+(t.applied-t.judged)+'건 · 미적용 '+t.held+'건 · 미확인 '+t.unknown+'건.';
  $('averages').replaceChildren(grid(result));
  $('issues').replaceChildren();
  for(const r of rows.sort((a,b)=>(b.context.playedAt??'').localeCompare(a.context.playedAt??''))){
    const c=r.context;
    $('issues').append(el('p',[r.title,modes[c.mode],when(c.playedAt),'수정 '+when(new Date(r.updated).toISOString()),c.problem,c.opponent,r.trial?.task,labels[r.trial?.state??'unknown']].filter(Boolean).join(' · ')));
  }
}
function trends(){
  const {from,to}=period(),host=$('changes');
  host.replaceChildren();
  for(const [device,name] of Object.entries(devices)){
    const ids=new Set(db.profiles.filter(p=>p.device===device).map(p=>p.id));
    const a=db.assessments.filter(a=>ids.has(a.profileId)&&inRange(a.createdAt,from,to));
    const logs=db.skillProgress.filter(r=>r.device===device&&inRange(r.updatedAt,from,to));
    const t=table([name,'처음','최근','변화','표본']);
    t.createTBody();
    function add(title,r){
      line(t,title,r.first??'—',r.n>1?r.last:'—',r.direction,r.n+'건');
    }
    add('자체 등급',timeline(a,'createdAt','grade',Object.keys(grades)));
    for(const c of controls){
      const group=logs.filter(r=>r.controlId===c.id);
      if(group.length)add(c.name,timeline(group,'updatedAt','state',masteryOrder));
    }
    host.append(t);
  }
}
function selected(){
  const r=links.find(x=>x.id===val('linkId'));
  const b=db.versions.find(v=>v.id===r.appliedVersionId);
  const a=db.versions.find(v=>v.id===b.parentId);
  const profile=db.profiles.find(p=>p.id===r.profileId);
  return {a,b,exp:{device:profile.device,mode:val('compareMode'),patchId:r.patchId,linkId:r.id,matchType:val('compareType'),metric:val('metric')}};
}
function comparison(){
  if(!links.length)return;
  const {a,b,exp}=selected(),host=$('comparison');
  const names=v=>v.players.map(p=>[p.name,p.season,p.level].join('|')).sort();
  const changed=JSON.stringify(names(a))!==JSON.stringify(names(b));
  $('conditions').textContent='A '+versionName(a)+' → B '+versionName(b)+' · '+devices[exp.device]+' · 패치 '+patchName(exp.patchId)+' · 저장 '+when(new Date(b.created).toISOString())+' KST';
  const g=compare(db.reviews,{...exp,...period()},b);
  const eligible=db.reviews.filter(r=>[a.id,b.id].includes(r.versionId));
  const included=[...g.before,...g.after];
  const next=g.n<5?'같은 조건에서 양쪽 모두 해당 지표의 표본을 5건 이상 모으세요.':'상대와 선수 구성을 확인하고 한 가지 변화만 다시 시험하세요.';
  host.replaceChildren(el('strong',targets[exp.metric]+' · '+g.verdict+' · '+samples(g.n)),
    el('p','A '+g.before.length+'경기 / B '+g.after.length+'경기 · 두 버전 중 조건 또는 시각 불일치 '+(eligible.length-included.length)+'건 제외. 실전은 실제 시각 미입력과 적용 시점이 겹치는 분도 제외합니다.'),
    el('p','지표별 작은 쪽 표본 기준 · 5건 미만은 탐색적, 5~9건은 제한적입니다. 10건 이상도 인과를 보장하지 않습니다.'),
    el('p','선수명·시즌·강화 기록 '+(changed?'차이 있음 · 전술 이외 변수에 주의하세요.':'차이 없음 · 실제 상대 실력은 자동 판정하지 않습니다.')),
    el('p','다음 행동 · '+next),grid(g.left,g.right));
  const notes=el('details');
  notes.append(el('summary','상대·스쿼드와 체감 메모'));
  for(const r of included)notes.append(el('p',(r.versionId===a.id?'A':'B')+' · '+r.title+' · '+(r.context.opponent||'상대 정보 미입력')+' · '+(r.context.problem||'체감 미입력')));
  host.append(notes);
}
function render(){
  const invalid=val('from')&&val('to')&&val('from')>val('to');
  $('rangeError').textContent=invalid?'종료일을 시작일 이후로 설정하세요.':'';
  $('report').hidden=!!invalid;
  if(!invalid){summary();comparison();trends()}
}
function presets(){
  fill('presets',db.experiments.map(x=>[x.id,x.hypothesis]),'새 비교');
}
function observations(){
  $('observations').replaceChildren();
  for(const x of [...db.observations].sort((a,b)=>b.createdAt.localeCompare(a.createdAt))){
    const d=el('details');
    const v=db.versions.find(v=>v.id===x.versionId);
    d.append(el('summary',x.situation+' · '+outcomes[x.outcome]+' · '+when(x.playedAt)),
      el('p',[devices[x.device],patchName(x.patchId),v&&versionName(v),'저장 '+when(x.createdAt)].filter(Boolean).join(' · ')),
      el('p','관찰 · '+x.fact),el('p','가설 · '+(x.hypothesis||'미입력')),el('p','행동 · '+x.action),el('p','메모 · '+(x.note||'없음')));
    $('observations').append(d);
  }
  if(!db.observations.length)$('observations').append(el('p','아직 저장한 상황이 없습니다.'));
}
async function save(store,fields,msg){
  if(pending)return;
  pending=true;
  try{
    const row={...fields,id:crypto.randomUUID(),schemaVersion:1,createdAt:new Date().toISOString()};
    if(!validExtra({...db,[store]:[row]}))throw Error();
    const connection=await connect();
    try{
      await new Promise((resolve,reject)=>{
        const tx=connection.transaction(store,'readwrite');
        tx.objectStore(store).add(row);
        tx.oncomplete=resolve;tx.onabort=reject;
      });
    }finally{connection.close()}
    db[store].unshift(row);
    if(store==='experiments'){presets();$('presets').value=row.id}
    else{observations();for(const k of ['fact','cause','note','obsTime'])$(k).value='';$('outcome').value='unknown'}
    $(msg).textContent='저장 완료';
  }catch{$(msg).textContent='저장 실패 · 입력값과 저장 권한을 확인하세요.'}
  finally{pending=false}
}
$('experiment').onsubmit=e=>{
  e.preventDefault();
  save('experiments',{...selected().exp,hypothesis:val('hypothesis')},'experimentMsg');
};
$('observation').onsubmit=e=>{
  e.preventDefault();
  const device=val('obsDevice');
  const p=db.profiles.filter(p=>p.device===device).sort((a,b)=>b.revision-a.revision)[0];
  let playedAt;
  try{playedAt=utc(val('obsTime'))}catch{$('obsMsg').textContent='시각을 확인하세요.';return}
  save('observations',{device,playedAt,profileId:p?.id??null,patchId:val('obsPatch')||null,versionId:val('obsVersion')||null,
    situation:val('situation'),fact:val('fact'),hypothesis:val('cause'),action:val('action'),outcome:val('outcome'),note:val('note')},'obsMsg');
};
$('presets').onchange=()=>{
  const x=db.experiments.find(x=>x.id===val('presets'));
  $('hypothesis').value=x?.hypothesis??'';
  if(x){
    $('linkId').value=x.linkId;$('compareMode').value=x.mode;$('compareType').value=x.matchType;$('metric').value=x.metric;
  }
  comparison();
};
$('situation').onchange=()=>{$('action').value=situations[val('situation')]};
for(const id of ['filters','period'])$(id).onchange=render;
for(const id of ['linkId','compareMode','compareType','metric'])$(id).onchange=()=>{
  $('presets').value='';$('experimentMsg').textContent='';comparison();
};
async function load(){
  if(pending)return;
  pending=true;
  $('message').textContent='기록을 읽고 있습니다.';
  try{
    db={profiles:[],assessments:[],skillProgress:[],recommendations:[],observations:[],experiments:[],...await transfer()};
    const versions=db.versions.map(v=>[v.id,versionName(v)]);
    const patchList=patches.map(p=>[p.id,p.date+' · '+p.title]);
    fill('mode',Object.entries(modes),'전체');
    fill('device',Object.entries(devices),'전체');
    fill('matchType',types.map(t=>[t,t]),'전체');
    fill('patchId',patchList,'전체');fill('versionId',versions,'전체');
    fill('obsDevice',Object.entries(devices),'선택하세요');fill('obsPatch',patchList,'미확인');fill('obsVersion',versions,'미연결');
    fill('situation',Object.keys(situations).map(t=>[t,t]));fill('outcome',Object.entries(outcomes));
    if(!val('action'))$('situation').onchange();
    links=db.recommendations.filter(r=>db.versions.find(v=>v.id===r.appliedVersionId)?.parentId);
    $('emptyPair').hidden=!!links.length;$('experiment').hidden=!links.length;
    $('comparison').replaceChildren();
    fill('linkId',links.map(r=>[r.id,versionName(db.versions.find(v=>v.id===r.appliedVersionId))]));
    fill('compareMode',Object.entries(modes));fill('compareType',types.slice(0,-1).map(t=>[t,t]));fill('metric',Object.entries(targets));
    presets();observations();render();
    $('body').hidden=false;$('message').textContent='';
  }catch{$('message').textContent='기록을 읽지 못했습니다. 저장 권한을 확인하고 새로고침하세요.'}
  finally{pending=false}
}
$('refresh').onclick=load;
window.addEventListener('pageshow',e=>{if(e.persisted)load()});
load();
