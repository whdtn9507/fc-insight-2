import {performanceChart} from './performance.js';
// analysis.js | backup.js의 일관된 읽기와 stats.js 집계를 연결한다. 결과를 DB에 쓰지 않는다.
// 조건을 고르지 않으면 기록 모드를 분류하지 않은 경기도 모두 센다. 조건을 고르면 해당 정보가 없는 경기는 빠지며 건수를 알린다.
import {overview,effects} from './insights.js';
import {matchComparison,versionSummary} from './comparison.js';
import {metrics as titles,percent} from './match-data.js';
import {transfer} from './backup.js';
import {summarize,difference,labels} from './stats.js';
import {versionName} from './storage.js';
import {modes,devices,types,filterRows} from './growth.js';
import {fill,when,patchList,complete} from './records.js';
import {renderPairs} from './pairing.js';
const $=id=>document.getElementById(id);
const scope=$('scope'),before=$('before'),after=$('after');
const node=(tag,text)=>{const n=document.createElement(tag);n.textContent=text;return n};
const format=(x,unit='')=>Number.isFinite(x)?Number(x.toFixed(2))+unit:'—';
const wdl=s=>s.n?s.wins+'승 '+s.draws+'무 '+s.losses+'패':'—';
let rows=[],versions=[],groups=new Map(),all=[],data=null;
const conditions=['mode','device','matchType','patchId','from','to'];
function pick(){
  const f=Object.fromEntries(conditions.map(k=>[k,$(k).value]));
  // 분류하지 않은 경기에는 장치·유형·시각 정보가 없어 다른 조건과 함께 고를 수 없다.
  const plain=f.mode==='none';
  for(const k of conditions.slice(1))$(k).disabled=plain;
  const reversed=!plain&&f.from&&f.to&&f.from>f.to;
  $('rangeError').textContent=reversed?'종료일을 시작일 이후로 설정하세요. 기간은 적용하지 않았습니다.':'';
  if(plain||reversed)f.from=f.to='';
  const active=!plain&&Object.values(f).some(Boolean);
  rows=plain?all.filter(r=>!r.context):active?filterRows(all,f):all;
  const missing=all.filter(r=>!r.context).length;
  $('filterNote').textContent=(plain||active)?'전체 '+all.length+'경기 중 '+rows.length+'경기를 봅니다.'+
    (active&&missing?' 기록 모드를 분류하지 않은 '+missing+'경기는 조건을 알 수 없어 빠졌습니다.':'')+
    (f.from||f.to?' 실제 경기 시각을 적지 않은 경기도 빠집니다.':''):'저장한 모든 경기를 봅니다. 기록 모드를 분류하지 않은 경기도 포함합니다.';
  groups=new Map();
  const ids=new Set(versions.map(v=>v.id));
  for(const row of rows){
    const key=ids.has(row.versionId)?row.versionId:'none';
    if(!groups.has(key))groups.set(key,[]);
    groups.get(key).push(row);
  }
  fill(scope,[['all','전체 경기'],...versions.map(v=>[v.id,versionName(v)+' · '+(groups.get(v.id)?.length??0)+'경기']),['none','전술 미연결']]);
  versionSummary(versions,groups);
  renderSummary();
  renderComparison();
  renderPairs(complete(data),{from:f.from,to:f.to});
}
function way(){
  $('direct').hidden=$('compareWay').value!=='direct';
  $('paired').hidden=!$('direct').hidden;
}
function renderSummary(){
  const selected=scope.value==='all'?rows:groups.get(scope.value)??[];
  const s=summarize(selected);
  performanceChart($('distribution'),selected);
  overview(selected);
  matchComparison(selected,versions);
  const metrics=node('div','');
  metrics.className='metrics';
  for(const [name,value] of [['승률',format(s.winRate,'%')],['평균 득점',format(s.scored)],['평균 실점',format(s.conceded)],['평균 득실차',format(s.balance)]]){
    const item=node('div',name);
    item.append(node('strong',value));
    metrics.append(item);
  }
  $('summary').replaceChildren(node('p','저장 '+s.total+'경기 · 유효 점수 '+s.n+'경기 · '+wdl(s)),metrics);
  const detail=node('div','');detail.className='metrics';
  for(const [key,title] of Object.entries(titles)){
    const m=s.metrics[key],item=node('div','평균 '+title+' · '+m.n+'경기');
    item.append(node('strong',format(m.average,percent(key)?'%':'')));detail.append(item);
  }
  $('summary').append(node('p','몰수 결과 '+s.forfeits+'경기 · 승무패에 포함, 득실·상세 평균에서 제외 · 득실 표본 '+s.normal+'경기'),detail);
  $('outcomes').textContent='달성률 '+format(s.rate,'%')+' · 판정 '+s.judged+'건 중 달성 '+s.met+'건, 미달성 '+s.missed+'건'+
    ' / 적용 '+s.applied+'건 (결과 미확인 '+(s.applied-s.judged)+'건) · 미적용 '+s.held+'건 · 적용 여부 미확인 '+s.unknown+'건';
  $('trials').replaceChildren();
  for(const r of selected){
    if(!r.trial)continue;
    const item=node('article','');
    item.append(node('small',r.title+' · '+labels[r.trial.state]),node('strong',r.trial.task));
    if(r.trial.note)item.append(node('p',r.trial.note));
    $('trials').append(item);
  }
  const notes=selected.filter(r=>r.context&&(r.context.problem||r.context.opponent));
  $('feelings').hidden=!notes.length;
  $('issues').replaceChildren(...notes.map(r=>node('p',[r.title,modes[r.context.mode],when(r.context.playedAt),r.context.problem,r.context.opponent&&'상대 '+r.context.opponent].filter(Boolean).join(' · '))));
  if(!$('trials').childElementCount)$('trials').append(node('p','연결한 과제가 없습니다. 경기 복기에서 지난 과제를 선택해 주세요.'));
}
function renderComparison(){
  const a=versions.find(v=>v.id===before.value),b=versions.find(v=>v.id===after.value);
  const area=$('comparison');
  area.replaceChildren();
  if(!a||!b){
    effects(null,null);
    area.append(node('p','같은 스쿼드에 전술 버전을 두 개 이상 저장하면 비교할 수 있습니다.'));
    return;
  }
  const left=summarize(groups.get(a.id)??[]),right=summarize(groups.get(b.id)??[]);
  effects(a,b,left,right);
  const table=node('table','');
  table.createCaption().textContent=a.squad+' · '+a.label+' → '+b.label+(b.parentId===a.id?'':' (직접 수정 관계 아님)');
  const head=table.createTHead().insertRow();
  for(const title of ['지표','전 v'+a.number,'후 v'+b.number,'차이']){
    const th=node('th',title);th.scope='col';head.append(th);
  }
  const body=table.createTBody();
  function line(name,x,y,delta='—'){
    const tr=body.insertRow();
    const th=node('th',name);th.scope='row';tr.append(th);
    for(const value of [x,y,delta])tr.append(node('td',value));
  }
  line('전체 경기',left.total,right.total);
  line('유효 점수',left.n,right.n);
  line('승 · 무 · 패',wdl(left),wdl(right));
  for(const [key,name,percent] of [['winRate','승률',true],['scored','평균 득점'],['conceded','평균 실점'],['balance','평균 득실차'],['rate','과제 달성률',true]]){
    if(key==='rate'){
      line('과제 적용',left.applied,right.applied);
      line('과제 판정',left.judged,right.judged);
    }
    const delta=difference(left[key],right[key]);
    const unit=percent?'%':'';
    line(name,format(left[key],unit),format(right[key],unit),(delta>=0.005?'+':'')+format(delta,percent?'%p':''));
  }
  for(const [key,title] of Object.entries(titles)){
    const a=left.metrics[key],b=right.metrics[key],unit=percent(key)?'%':'';
    line('평균 '+title+' ('+a.n+' / '+b.n+'경기)',format(a.average,unit),format(b.average,unit),format(difference(a.average,b.average),unit?'%p':''));
  }
  area.append(table);
}
function pickAfter(preferred){
  const base=versions.find(v=>v.id===before.value);
  const candidates=versions.filter(v=>base&&v.squadId===base.squadId&&v.number>base.number);
  after.replaceChildren(...candidates.map(v=>new Option(versionName(v),v.id)));
  if(candidates.some(v=>v.id===preferred))after.value=preferred;
}
function reveal(){
  // 예전 성장 리포트의 추천 전후 비교 주소로 들어오면 그 비교 방법을 연다.
  if(location.hash==='#paired'){$('compareWay').value='paired';way()}
  const target=location.hash&&$(location.hash.slice(1));
  if(target?.offsetHeight)target.scrollIntoView();
}
let loading=0;
async function load(){
  const token=++loading;
  $('reload').disabled=true;
  try{
    const read=await transfer();
    if(token!==loading)return;
    data=read;
    all=data.reviews.sort((a,b)=>b.updated-a.updated);
    versions=data.versions.sort((a,b)=>b.created-a.created);
    const oldBefore=before.value,oldAfter=after.value;
    fill($('mode'),[...Object.entries(modes),['none','분류 안 함']],'전체');
    fill($('device'),Object.entries(devices),'전체');fill($('matchType'),types.map(t=>[t,t]),'전체');fill($('patchId'),patchList,'전체');
    const maximum=new Map();
    for(const v of versions)maximum.set(v.squadId,Math.max(maximum.get(v.squadId)??0,v.number));
    const choices=versions.filter(v=>v.number<maximum.get(v.squadId));
    before.replaceChildren(...choices.map(v=>new Option(versionName(v),v.id)));
    if(choices.some(v=>v.id===oldBefore))before.value=oldBefore;
    $('compareControls').hidden=!choices.length;
    pickAfter(oldAfter);pick();
    $('report').hidden=!all.length;$('firstStep').hidden=!!all.length;
    document.querySelector('.pageTabs').hidden=!all.length;
    $('status').textContent=all.length?'저장한 경기 '+all.length+'건 · 전술 미연결 '+all.filter(r=>!versions.some(v=>v.id===r.versionId)).length+'건':'저장한 경기가 없습니다. 첫 경기 복기를 작성해 주세요.';
  }catch{
    if(token!==loading)return;
    $('report').hidden=$('firstStep').hidden=$('progress').hidden=true;
    $('status').textContent='기록을 불러오지 못했습니다. 저장 권한을 확인하고 다시 읽어 주세요.';
  }finally{if(token===loading)$('reload').disabled=false}
}
scope.onchange=renderSummary;
before.onchange=()=>{pickAfter();renderComparison()};
after.onchange=renderComparison;
for(const k of conditions)$(k).onchange=pick;
$('resetFilters').onclick=()=>{for(const k of conditions)$(k).value='';pick()};
$('compareWay').onchange=way;
$('reload').onclick=load;
window.addEventListener('pageshow',e=>{if(e.persisted)load()});
load().then(reveal);
window.addEventListener('hashchange',reveal);

if('BroadcastChannel' in window){const updates=new BroadcastChannel('fc2-analysis');updates.onmessage=load}
window.addEventListener('focus',load);
