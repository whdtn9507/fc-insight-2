// pairing.js | analysis.html의 맞춤 추천 전후 비교와 진단 등급 변화. 조건이 맞는 경기만 쓰는 growth.js의 compare를 그대로 사용한다.
// 주의: 직접 고른 두 버전의 비교(analysis.js)와 집계 조건이 다르므로 결과를 섞지 않는다.
import {versionName} from './storage.js';
import {controls} from './knowledge.js';
import {grades} from './assessment.js';
import {difference} from './stats.js';
import {modes,devices,types,targets,inRange,samples,compare,timeline,masteryOrder} from './growth.js';
import {el,fill,when,patchName,addRecord} from './records.js';
const $=id=>document.getElementById(id);
let db,links=[],period={from:'',to:''};
function table(titles){
  const t=el('table'),head=t.createTHead().insertRow();
  for(const title of titles){const th=el('th',title);th.scope='col';head.append(th)}
  t.createTBody();
  return t;
}
function line(t,title,...cells){
  const row=t.tBodies[0].insertRow(),th=el('th',title);
  th.scope='row';row.append(th,...cells.map(c=>c instanceof HTMLElement?c:el('td',c)));
}
function cell(m){
  const td=el('td',m.value===null?'—':m.value.toFixed(1)+(m.ratio?'%':''));
  td.append(el('small',m.n+'건 · '+samples(m.n)));
  return td;
}
function grid(a,b){
  const t=table(['지표','기존 A','추천 B','B − A']);
  for(const [id,x] of Object.entries(a.values)){
    const y=b.values[id],d=difference(x.value,y.value);
    line(t,x.label,cell(x),cell(y),d===null?'—':(d>0?'+':'')+d.toFixed(1)+(x.ratio?'%p':''));
  }
  return t;
}
function selected(){
  const r=links.find(x=>x.id===$('linkId').value);
  const b=db.versions.find(v=>v.id===r.appliedVersionId);
  const a=db.versions.find(v=>v.id===b.parentId);
  const profile=db.profiles.find(p=>p.id===r.profileId);
  return {a,b,exp:{device:profile.device,mode:$('compareMode').value,patchId:r.patchId,linkId:r.id,matchType:$('compareType').value,metric:$('metric').value}};
}
function result(){
  const host=$('pairResult');
  host.replaceChildren();
  if(!links.length)return;
  const {a,b,exp}=selected();
  const names=v=>v.players.map(p=>[p.name,p.season,p.level].join('|')).sort();
  const changed=JSON.stringify(names(a))!==JSON.stringify(names(b));
  $('pairConditions').textContent='A '+versionName(a)+' → B '+versionName(b)+' · '+devices[exp.device]+' · 패치 '+patchName(exp.patchId)+' · 저장 '+when(new Date(b.created).toISOString())+' KST';
  const g=compare(db.reviews,{...exp,...period},b);
  const eligible=db.reviews.filter(r=>[a.id,b.id].includes(r.versionId));
  const included=[...g.before,...g.after],plain=eligible.filter(r=>!r.context).length;
  const next=g.n<5?'같은 조건에서 양쪽 모두 해당 지표의 표본을 5건 이상 모으세요.':'상대와 선수 구성을 확인하고 한 가지 변화만 다시 시험하세요.';
  host.append(el('strong',targets[exp.metric]+' · '+g.verdict+' · '+samples(g.n)),
    el('p','A '+g.before.length+'경기 / B '+g.after.length+'경기 · 두 버전 중 조건 또는 시각 불일치 '+(eligible.length-included.length)+'건 제외. 실전은 실제 시각 미입력과 적용 시점이 겹치는 분도 제외합니다.'));
  if(plain)host.append(el('p','제외한 경기 중 '+plain+'건은 기록 모드가 「분류 안 함」입니다. 경기 기록의 내 기록에서 경기를 열어 실전이나 테스트를 고르면 비교에 쓸 수 있습니다.','unsorted'));
  host.append(el('p','지표별 작은 쪽 표본 기준 · 5건 미만은 탐색적, 5~9건은 제한적입니다. 10건 이상도 인과를 보장하지 않습니다. 몰수 경기는 승무패에만 넣습니다.'),
    el('p','선수명·시즌·강화 기록 '+(changed?'차이 있음 · 전술 이외 변수에 주의하세요.':'차이 없음 · 실제 상대 실력은 자동 판정하지 않습니다.')),
    el('p','다음 행동 · '+next),grid(g.left,g.right));
  const notes=el('details');
  notes.append(el('summary','상대·스쿼드와 체감 메모'));
  for(const r of included)notes.append(el('p',(r.versionId===a.id?'A':'B')+' · '+r.title+' · '+(r.context.opponent||'상대 정보 미입력')+' · '+(r.context.problem||'체감 미입력')));
  host.append(notes);
}
function grown(){
  const host=$('changes');
  host.replaceChildren();
  for(const [device,name] of Object.entries(devices)){
    const ids=new Set(db.profiles.filter(p=>p.device===device).map(p=>p.id));
    const a=db.assessments.filter(a=>ids.has(a.profileId)&&inRange(a.createdAt,period.from,period.to));
    const logs=db.skillProgress.filter(r=>r.device===device&&inRange(r.updatedAt,period.from,period.to));
    if(!a.length&&!logs.length)continue;
    const t=table([name,'처음','최근','변화','표본']);
    const add=(title,r)=>line(t,title,r.first??'—',r.n>1?r.last:'—',r.direction,r.n+'건');
    add('자체 등급',timeline(a,'createdAt','grade',Object.keys(grades)));
    for(const c of controls){
      const group=logs.filter(r=>r.controlId===c.id);
      if(group.length)add(c.name,timeline(group,'updatedAt','state',masteryOrder));
    }
    host.append(t);
  }
  $('progress').hidden=!db.assessments.length&&!db.skillProgress.length;
  if(!host.childElementCount)host.append(el('p','고른 기간에 저장한 진단이 없습니다.'));
}
const presets=()=>fill($('presets'),db.experiments.map(x=>[x.id,x.hypothesis]),'새 비교');
export function renderPairs(data,range){
  db=data;period=range;
  links=db.recommendations.filter(r=>db.versions.find(v=>v.id===r.appliedVersionId)?.parentId);
  $('emptyPair').hidden=!!links.length;$('experiment').hidden=!links.length;
  fill($('linkId'),links.map(r=>[r.id,versionName(db.versions.find(v=>v.id===r.appliedVersionId))]));
  fill($('compareMode'),Object.entries(modes));
  fill($('compareType'),types.slice(0,-1).map(t=>[t,t]));
  fill($('metric'),Object.entries(targets));
  presets();result();grown();
}
$('experiment').onsubmit=async e=>{
  e.preventDefault();
  try{
    const row=await addRecord(db,'experiments',{...selected().exp,hypothesis:$('hypothesis').value.trim()});
    if(!row)return;
    presets();$('presets').value=row.id;
    $('experimentMsg').textContent='저장 완료';
  }catch{$('experimentMsg').textContent='저장 실패 · 입력값과 저장 권한을 확인하세요.'}
};
$('presets').onchange=()=>{
  const x=db.experiments.find(x=>x.id===$('presets').value);
  $('hypothesis').value=x?.hypothesis??'';
  if(x){
    $('linkId').value=x.linkId;$('compareMode').value=x.mode;$('compareType').value=x.matchType;$('metric').value=x.metric;
  }
  result();
};
for(const id of ['linkId','compareMode','compareType','metric'])$(id).onchange=()=>{
  $('presets').value='';$('experimentMsg').textContent='';result();
};
