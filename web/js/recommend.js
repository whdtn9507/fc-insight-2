// recommend.js | coach.js의 로컬 적합도·배치 가설과 backup.js 연결 검증. 근거 없는 게임 설정은 만들지 않는다.
import {catalog,states,catalogVersion} from './knowledge.js';
import {axes,goal} from './assessment.js';
import {arrange,formations} from './formation.js';
import {validateSnapshot} from './rules.js';

// 저장된 추천은 당시 산식·패치·자료판으로 재검증한다. 기존 항목은 수정·삭제하지 말고 새 항목만 추가한다.
// fit-1은 연습 기록 입력이 있던 시기의 산식이다. fit-2부터 숙련도를 사용하지 않는다.
// fit-3은 기준 전술이 없을 때 진단의 주 포메이션으로 배치 점수를 낸다.
const algorithms={
  'fit-1':{weights:[35,25,20,15,5],factors:['성향','숙련','과제','배치','실전 검증'],skill:true},
  'fit-2':{weights:[45,30,20,5],factors:['성향','과제','배치','실전 검증'],skill:false},
  'fit-3':{weights:[45,30,20,5],factors:['성향','과제','배치','실전 검증'],skill:false,formation:true}
};
export const algorithm='fit-3';
export const {weights,factors}=algorithms[algorithm];
// 새 패치는 근거를 검수한 뒤 배열 끝에 추가한다. 마지막 항목만 새 추천에 사용한다.
const releases=['kr-20261210'];
export const patchId=releases.at(-1);
const current={algorithmVersion:algorithm,catalogVersion,patchId};
// 공식 근거는 입력 방법과 변경점까지다. 다음 전술은 편집기에서 비교할 자체 실험안이다.
// tags·pain·axes·formation·control을 바꾸면 저장된 추천을 재검증할 수 없으므로 새 ID로 추가한다.
export const plans=[
  {id:'link',name:'중앙에서 한 번 더 연결',formation:'4-2-3-1',control:'short',
    tags:['짧은 패스','점유','압박','공간 차단'],pain:['압박 탈출','리드 지키기'],axes:[2,5],
    attack:'상대가 접근하면 수비형 미드필더에게 짧게 돌린 뒤 중앙의 빈 동료를 찾으세요.',
    defense:'공을 잃으면 두 수비형 미드필더 중 가까운 한 명으로 중앙 길을 막으세요.',
    role:'CAM의 짧은 연결과 두 수비형 미드필더의 위치 유지',risk:'중앙에 몰리면 측면 전환이 늦어질 수 있습니다.',task:'압박을 받을 때 짧은 패스로 탈출한 장면을 기록하세요.'},
  {id:'wide',name:'측면으로 빠르게 전환',formation:'4-3-3',control:'driven',
    tags:['측면','크로스','역습','드리블','선수 전환'],pain:['압박 탈출','마무리'],axes:[0,3],
    attack:'반대편 윙이 비면 패스 길을 먼저 확인하고 드리븐 땅볼 패스로 전환하세요.',
    defense:'측면에서 빼앗겼다면 중앙 미드필더로 안쪽 패스 길부터 좁히세요.',
    role:'윙의 넓은 위치와 중앙 미드필더의 전환 패스',risk:'가로 패스가 끊기면 수비 복귀가 어려울 수 있습니다.',task:'측면 전환 직후 공을 유지했는지 확인하세요.'},
  {id:'cover',name:'중앙을 지키며 역습 준비',formation:'4-4-2',control:'slow',
    tags:['내려앉기','공간 차단','직접 수비','역습'],pain:['박스 안 수비','리드 지키기'],axes:[1,5],
    attack:'공을 되찾으면 한 공격수에게 연결하고 다른 공격수가 움직일 시간을 확보하세요.',
    defense:'박스 앞에서는 슬로우 자키로 거리를 유지하며 안쪽 돌파 길을 좁히세요.',
    role:'중앙 미드필더의 복귀와 공격수 두 명의 연계',risk:'라인이 너무 낮으면 공격수와 간격이 벌어질 수 있습니다.',task:'박스 앞에서 무리하게 달려들지 않고 막은 장면을 확인하세요.'},
  {id:'narrow',name:'두 공격수 사이로 침투',formation:'4-1-2-1-2',control:'short',
    tags:['중앙 침투','스루패스','짧은 패스','드리블'],pain:['마무리'],axes:[0,4],
    attack:'중앙 공격형 미드필더에게 짧게 연결한 뒤 두 공격수 중 빈 쪽으로 전개하세요.',
    defense:'공을 잃으면 수비형 미드필더를 중앙에 남겨 역습 길을 막으세요.',
    role:'CAM의 방향 선택과 공격수의 엇갈린 움직임',risk:'측면을 넓게 쓰는 상대에게 공간을 내줄 수 있습니다.',task:'두 공격수가 겹치지 않고 패스 길을 만든 장면을 기록하세요.'},
  {id:'recover',name:'전환 직후 측면 지연',formation:'5-2-3',control:'fast',
    tags:['직접 수비','선수 전환','압박','내려앉기','측면'],pain:['역습 수비','박스 안 수비'],axes:[1,3],
    attack:'한쪽 윙백이 올라가면 반대쪽은 뒤에 남긴 채 전진하세요.',
    defense:'측면 전환 직후 패스트 자키로 상대와 나란히 이동하며 복귀 시간을 버세요.',
    role:'윙백의 복귀와 중앙 수비수의 커버',risk:'중앙 미드필더 둘이 고립될 수 있습니다.',task:'공을 잃은 직후 측면 돌파를 늦췄는지 확인하세요.'}
];
export function weighted(values,weights=algorithms[algorithm].weights){
  let sum=0,coverage=0;
  values.forEach((v,i)=>{
    if(v==null)return;
    if(!Number.isFinite(v)||v<0||v>1)throw Error('invalid factor');
    sum+=weights[i]*v;coverage+=weights[i];
  });
  return {score:coverage?sum/coverage:null,coverage};
}
function latestSkills(rows,device,catalogVersion){
  const latest=new Map();
  for(const r of rows.filter(r=>r.device===device&&r.catalogVersion===catalogVersion)
    .sort((a,b)=>b.updatedAt.localeCompare(a.updatedAt)||a.id.localeCompare(b.id))){
    if(!latest.has(r.controlId))latest.set(r.controlId,r);
  }
  return latest;
}
export function rank(profile,assessment,base,patch){
  return patch===patchId?evaluate(profile,assessment,base,current,[]):[];
}
// logs는 fit-1로 저장한 추천을 재검증할 때만 전달한다.
function evaluate(profile,assessment,base,edition,logs){
  const {patchId:patch,catalogVersion,algorithmVersion}=edition;
  const book=catalog(catalogVersion);
  if(!book||!releases.includes(patch)||!Object.hasOwn(algorithms,algorithmVersion))return [];
  const {controls,patches,sources}=book,rule=algorithms[algorithmVersion];
  const release=patches.find(p=>p.id===patch&&p.status==='document-checked');
  if(!release||!profile||!['keyboard','gamepad'].includes(profile.device)||assessment?.profileId!==profile.id)return [];
  const chosen=[...profile.attackTags,...profile.defenseTags];
  const skills=rule.skill?latestSkills(logs,profile.device,catalogVersion):new Map(),out=[];
  for(const plan of plans){
    const cmd=controls.find(c=>c.id===plan.control);
    if(!cmd?.[profile.device]||cmd.status!=='document-checked'||cmd.patchId&&cmd.patchId!==patch||!formations[plan.formation])continue;
    const sourceIds=[...new Set([...cmd.sourceIds,...release.sourceIds])];
    if(!sourceIds.every(id=>sources.some(s=>s.id===id&&s.status==='document-checked'&&s.product==='FC Online'&&s.region==='KR')))continue;
    const hit=chosen.filter(t=>plan.tags.includes(t));
    const pain=profile.painPoints.filter(t=>plan.pain.includes(t));
    const skill=skills.get(cmd.id);
    const level=states.indexOf(skill?.state);
    const needs=plan.axes.filter(i=>assessment.dimensions[i]!=null).sort((a,b)=>assessment.dimensions[a]-assessment.dimensions[b]);
    const axis=needs[0];
    const tasks=[];
    if(profile.painPoints.length)tasks.push(Number(pain.length>0));
    if(axis!=null)tasks.push(1-assessment.dimensions[axis]/100);
    const players=base?arrange(base.players,plan.formation):null;
    if(base&&!players)continue;
    const own=!base&&rule.formation&&profile.formation?formations[profile.formation]:null;
    const from=base?.players??own;
    const retained=from&&(players??arrange(own,plan.formation)).filter((p,i)=>p.position===from[i].position).length;
    const values=[chosen.length?hit.length/Math.min(chosen.length,plan.tags.length):null,
      ...(rule.skill?[level>0?(level-1)/3:null]:[]),tasks.length?tasks.reduce((a,b)=>a+b)/tasks.length:null,
      from?retained/11:null,null];
    if(!hit.length&&!pain.length&&(axis==null||assessment.dimensions[axis]===100)&&level<=0)continue;
    const reasons=[];
    if(hit.length)reasons.push('선호 · '+hit.join(', '));
    if(pain.length)reasons.push('연습 과제 · '+pain.join(', '));
    if(axis!=null)reasons.push(axes[axis][0]+' 자기평가 '+assessment.dimensions[axis].toFixed(1)+'점');
    if(level>0)reasons.push(cmd.name+' · '+skill.state);
    if(players)reasons.push('포지션 유지 '+retained+'/11명');
    else if(own)reasons.push('주 포메이션 '+profile.formation+'에서 같은 포지션 '+retained+'/11자리');
    const mode=assessment.grade===null||rule.skill&&level<2||['D','C'].includes(assessment.grade)?'연습장에서 동작부터 확인':
      ['B','A'].includes(assessment.grade)?'한 경기에서 먼저 시도':'상대 압박 방식에 따라 비교';
    const next=goal(profile.currentTier,profile.targetTier)==='승급'?plan.task:'기존 방식과 비교해 보세요. '+plan.task;
    out.push({plan,cmd,players,values,reasons,mode,next,skill,sourceIds,edition,...weighted(values,rule.weights),date:release.date});
  }
  // 모든 후보는 동일한 공식 조작 근거 / 미검증 전술 가설 등급이다.
  return out.sort((a,b)=>b.score-a.score||b.date.localeCompare(a.date)||a.plan.id.localeCompare(b.plan.id));
}
export function draft(candidate,base){
  const players=base?structuredClone(candidate.players):formations[candidate.plan.formation].map(p=>({...p,
    name:'',season:'',level:'',attack:'',defense:'',orders:''}));
  return {players,ruleId:base?.ruleId??'unknown',squadId:base?.squadId??crypto.randomUUID(),
    parentId:base?.id??null,squad:base?.squad??'',label:candidate.plan.name,
    front:base?.front??'',back:base?.back??'',set:base?.set??''};
}
export function checkDraft(s){
  if(!s.squad.trim()||!s.label.trim()||s.squad.length>60||s.label.length>60||
     s.players.length!==11||s.players.filter(p=>p.position==='GK').length!==1||
     new Set(s.players.map(p=>p.slot)).size!==11||s.players.some(p=>!p.name.trim()||p.name.length>48||
     !Number.isInteger(p.slot)||p.slot<0||p.slot>34)||[s.front,s.back,s.set].some(t=>t.length>600))throw Error('선발 11명과 전술 입력을 확인하세요.');
  validateSnapshot(s);
}
export function receipt(candidate,profile,assessment,id=crypto.randomUUID(),createdAt=new Date().toISOString()){
  return {id,schemaVersion:1,profileId:profile.id,assessmentId:assessment.id,
    ...candidate.edition,templateId:candidate.plan.id,
    skillId:candidate.skill?.id??null,sourceIds:candidate.sourceIds,score:candidate.score,coverage:candidate.coverage,
    reasons:candidate.reasons,createdAt};
}

// 백업의 적합도와 근거를 당시 참조한 입력에서 재계산한다. 연결되지 않은 전술은 기존 수동 버전이다.
export function validLinks(data,byId){
  if(!Array.isArray(data.recommendations))return false;
  const profiles=new Map(data.profiles.map(p=>[p.id,p])),results=new Map(data.assessments.map(a=>[a.id,a]));
  const logs=new Map(data.skillProgress.map(r=>[r.id,r])),used=new Set(),ids=new Set();
  for(const link of data.recommendations){
    const v=byId.get(link.appliedVersionId),p=profiles.get(link.profileId),a=results.get(link.assessmentId);
    if(!v||!p||!a||ids.has(link.id)||used.has(v.id)||link.skillId!==null&&!logs.has(link.skillId))return false;
    const base=byId.get(v.parentId);
    const edition={algorithmVersion:link.algorithmVersion,catalogVersion:link.catalogVersion,patchId:link.patchId};
    const c=evaluate(p,a,base,edition,link.skillId?[logs.get(link.skillId)]:[]).find(x=>x.plan.id===link.templateId);
    if(!c||typeof link.id!=='string'||!/^[a-f0-9]{8}-(?:[a-f0-9]{4}-){3}[a-f0-9]{12}$/.test(link.id)||
      !Number.isFinite(Date.parse(link.createdAt))||new Date(link.createdAt).toISOString()!==link.createdAt)return false;
    const expected={...receipt(c,p,a,link.id,link.createdAt),appliedVersionId:v.id};
    if(Object.keys(expected).length!==Object.keys(link).length||Object.keys(expected).some(k=>JSON.stringify(expected[k])!==JSON.stringify(link[k])))return false;
    const layout=c.players??formations[c.plan.formation];
    if(layout.some((item,i)=>item.slot!==v.players[i].slot||item.position!==v.players[i].position))return false;
    ids.add(link.id);used.add(v.id);
  }
  return true;
}
