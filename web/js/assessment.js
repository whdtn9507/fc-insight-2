// assessment.js | profile.js와 backup.js의 자기진단 계약. 과거 산식은 수정하지 않고 버전을 추가한다.
// 입력 형식 v1은 전술 연결·보유 선수·조작 설정을 담았다. v2는 이를 빼고 주로 쓰는 포메이션을 담는다. v1 기록도 계속 읽는다.
import {formations} from './formation.js';
const shared='id schemaVersion device revision createdAt updatedAt currentTier targetTier budgetBp playText attackTags defenseTags painPoints'.split(' ');
const shapes={1:[...shared,'tacticVersionId','bindings','roster','frequency'],2:[...shared,'formation']};
export const tiers='유망주 세미프로 프로 월드클래스 마스터 챌린저 슈퍼챌린저 챔피언스 슈퍼챔피언스'.split(' ');
export const tags={
  attackTags:['짧은 패스','스루패스','중앙 침투','측면','크로스','역습','점유','드리블'],
  defenseTags:['직접 수비','공간 차단','압박','내려앉기','선수 전환'],
  painPoints:['압박 탈출','마무리','역습 수비','박스 안 수비','리드 지키기']
};
export const axes=[
  ['공격','빈 공간으로 침투하는 선수를 찾는다','수비 위치에 따라 패스와 돌파를 선택한다','슈팅 각도를 만들고 마무리한다'],
  ['수비','상대의 패스 경로를 먼저 막는다','필요한 수비수로 정확히 전환한다','태클과 거리 유지의 타이밍을 구분한다'],
  ['빌드업','공을 받기 전에 다음 패스 길을 본다','압박을 받으면 뒤로 돌려 공간을 만든다','막힌 쪽에서 반대편으로 전환한다'],
  ['상황 판단','공을 잃은 직후 압박과 복귀를 판단한다','수적 우위를 확인하고 공격 속도를 바꾼다','상대의 반복 패턴을 읽고 대응한다'],
  ['전술 이해','선택한 포메이션의 빈 공간을 설명한다','선수 역할에 맞춰 패스 경로를 만든다','전술을 바꾼 뒤 의도한 변화가 생겼는지 확인한다'],
  ['경기 운영','점수와 남은 시간에 따라 위험을 조절한다','체력과 역할을 고려해 교체한다','실점 후에도 무리한 공격을 줄인다']
];
export const levels=['아직 못함','설명 후 시도','연습 성공','실전 반복','상황에 맞게 안정적으로 적용'];
export const grades={D:'기본',C:'기초 전개',B:'공간 활용',A:'상황 판단',S:'경기 운영',SS:'안정적 최적화'};
export function grade(score){
  if(!Number.isFinite(score)||score<0||score>100)return null;
  return score>=95?'SS':score>=85?'S':score>=70?'A':score>=55?'B':score>=40?'C':'D';
}
export function evaluate(answers){
  if(!Array.isArray(answers)||answers.length!==18||!Array.from(answers).every(x=>x===null||Number.isInteger(x)&&x>=0&&x<=4))throw Error('문항을 확인하세요.');
  const sum=a=>a.reduce((s,x)=>s+x,0);
  const dimensions=axes.map((_,i)=>{
    const group=answers.slice(3*i,3*i+3);
    return group.includes(null)?null:sum(group)*25/3;
  });
  const overall=answers.includes(null)?null:sum(answers)*25/18;
  return {dimensions,overall,grade:grade(overall),confidence:'self',rubricVersion:'self-1'};
}
export const goal=(current,target)=>tiers.indexOf(target)>tiers.indexOf(current)?'승급':'유지·개선';
const uuid=x=>typeof x==='string'&&/^[a-f0-9]{8}-(?:[a-f0-9]{4}-){3}[a-f0-9]{12}$/.test(x);
const optional=(s,n)=>s===null||typeof s==='string'&&s.trim().length>0&&s.length<=n;
const exact=(obj,keys)=>obj&&Object.keys(obj).length===keys.length&&keys.every(k=>Object.hasOwn(obj,k));
export function validatePairs(profiles,assessments,versions){
  const fail=()=>{throw Error('진단 입력 또는 저장된 평가를 확인하세요.')};
  if(!Array.isArray(profiles)||!Array.isArray(assessments)||profiles.length!==assessments.length)fail();
  const byId=new Map(),revisions=new Set(),ids=new Set();
  for(const p of profiles){
    if(![1,2].includes(p?.schemaVersion)||!exact(p,shapes[p.schemaVersion]))fail();
    if(!uuid(p.id)||byId.has(p.id)||!['keyboard','gamepad'].includes(p.device)||
      !Number.isSafeInteger(p.revision)||p.revision<1||revisions.has(p.device+'/'+p.revision)||
      !Number.isFinite(Date.parse(p.createdAt))||new Date(p.createdAt).toISOString()!==p.createdAt||p.createdAt!==p.updatedAt||
      !tiers.includes(p.currentTier)||!tiers.includes(p.targetTier)||
      !(p.budgetBp===null||typeof p.budgetBp==='string'&&/^\d{1,100}$/.test(p.budgetBp))||
      !optional(p.playText,2000))fail();
    if(p.schemaVersion===2?p.formation!==null&&!Object.hasOwn(formations,p.formation):
      !optional(p.bindings,300)||!optional(p.roster,500)||
      ![null,'거의 없음','가끔','자주'].includes(p.frequency)||
      p.tacticVersionId!==null&&!versions.has(p.tacticVersionId))fail();
    for(const [k,list] of Object.entries(tags)){
      if(!Array.isArray(p[k])||new Set(p[k]).size!==p[k].length||!p[k].every(t=>list.includes(t)))fail();
    }
    if(!p.playText&&!p.attackTags.length&&!p.defenseTags.length)fail();
    revisions.add(p.device+'/'+p.revision);
    byId.set(p.id,p);
  }
  for(const a of assessments){
    const p=byId.get(a.profileId);
    const result=evaluate(a.answers);
    if(!p||!uuid(a.id)||ids.has(a.id)||a.schemaVersion!==1||a.createdAt!==p.createdAt||
      !exact(a,['id','profileId','createdAt','schemaVersion','answers',...Object.keys(result)])||
      !Object.keys(result).every(k=>JSON.stringify(a[k])===JSON.stringify(result[k])))fail();
    ids.add(a.id);
    byId.delete(a.profileId);
  }
}
