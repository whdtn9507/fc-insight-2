// growth.js | 분석 리포트의 조건·추천 전후 비교, 상황 기록과 백업의 공용 계약. 수정 시각을 경기 시각으로 대체하거나 결측을 0으로 채우지 않는다.
import {summarize,difference} from './stats.js';
import {metrics,percent} from './match-data.js';
import {patches,states} from './knowledge.js';
export const modes={live:'실전',test:'테스트'};
export const devices={keyboard:'키보드',gamepad:'게임패드'};
export const types=['공식경기 1vs1','대표팀 친선 경기','기타'];
export const situations={
  '중앙 침투':'중앙이 좁으면 짧은 패스로 한 번 돌린 뒤 빈 길을 다시 확인하세요.',
  '측면 크로스':'크로스 전에 받는 선수와 수비수 사이의 간격을 확인하세요.',
  '역습':'공을 되찾은 직후 앞쪽 패스 길과 뒤쪽 지원을 함께 확인하세요.',
  '압박 탈출':'등 뒤 압박을 받기 전에 돌아갈 패스 길을 먼저 정하세요.',
  '박스 수비':'공에 바로 달려들기 전에 중앙 슈팅 길을 좁혀 보세요.',
  '선수 전환':'공을 향해 움직이기 전 선택된 수비수를 확인하세요.',
  '마무리':'슈팅하기 전에 수비수가 슛 경로를 막았는지 살펴보세요.'
};
export const outcomes={unknown:'미확인',success:'반복 성공',failure:'반복 실패'};
export function kst(iso){
  return iso?new Date(Date.parse(iso)+9*3600000).toISOString().slice(0,16):'';
}
export function utc(local){
  if(!local)return null;
  const d=new Date(local+':00+09:00');
  if(!Number.isFinite(+d)||kst(d.toISOString())!==local)throw Error('실제 경기 시각을 확인하세요.');
  return d.toISOString();
}
const date=x=>typeof x==='string'&&Number.isFinite(Date.parse(x))&&new Date(x).toISOString()===x;
const key=(o,k)=>typeof k==='string'&&Object.hasOwn(o,k);
const text=(s,n)=>typeof s==='string'&&s.length<=n;
const exact=(o,names)=>o&&names.split(' ').length===Object.keys(o).length&&names.split(' ').every(k=>Object.hasOwn(o,k));
const patch=id=>patches.some(p=>p.id===id);
const uuid=id=>typeof id==='string'&&/^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/.test(id);
export function validContext(c){
  return c===undefined||!!(exact(c,'mode device patchId matchType playedAt problem opponent')&&key(modes,c.mode)&&
    (c.device===null||key(devices,c.device))&&(c.patchId===null||patch(c.patchId))&&
    (c.matchType===null||types.includes(c.matchType))&&(c.playedAt===null||date(c.playedAt))&&
    text(c.problem,500)&&text(c.opponent,120));
}
export function validExtra(data){
  const profiles=new Map(data.profiles.map(p=>[p.id,p.device]));
  const versions=new Map(data.versions.map(v=>[v.id,v]));
  const links=new Map(data.recommendations.map(r=>[r.id,r]));
  const ids=new Set();
  for(const store of ['observations','experiments']){
    if(!Array.isArray(data[store]))return false;
    for(const r of data[store]){
      if(!uuid(r?.id)||ids.has(r.id)||!date(r.createdAt)||r.schemaVersion!==1||!key(devices,r.device))return false;
      ids.add(r.id);
      if(store==='observations'){
        if(!exact(r,'id schemaVersion createdAt device profileId versionId patchId playedAt situation fact hypothesis action outcome note')||
          !(r.profileId===null||profiles.get(r.profileId)===r.device)||!(r.versionId===null||versions.has(r.versionId))||
          !(r.patchId===null||patch(r.patchId))||!(r.playedAt===null||date(r.playedAt))||
          !key(situations,r.situation)||!key(outcomes,r.outcome)||!text(r.fact,500)||!r.fact.trim()||
          !text(r.hypothesis,500)||!text(r.note,500)||!text(r.action,500)||!r.action.trim())return false;
      }else{
        const link=links.get(r.linkId);
        if(!exact(r,'id schemaVersion createdAt device linkId patchId matchType mode hypothesis metric')||
          !link||!versions.get(link.appliedVersionId)?.parentId||profiles.get(link.profileId)!==r.device||
          r.patchId!==link.patchId||!types.includes(r.matchType)||r.matchType==='기타'||!key(modes,r.mode)||
          !text(r.hypothesis,500)||!r.hypothesis.trim()||!key(targets,r.metric))return false;
      }
    }
  }
  return true;
}
export function inRange(time,from,to){
  if(!from&&!to)return true;
  const day=kst(time).slice(0,10);
  return !!day&&(!from||day>=from)&&(!to||day<=to);
}
export function filterRows(rows,f){
  return rows.filter(r=>r.context&&['device','mode','patchId','matchType'].every(k=>!f[k]||r.context[k]===f[k])&&
    (!f.versionId||r.versionId===f.versionId)&&inRange(r.context.playedAt,f.from,f.to));
}
export function samples(n){
  return !n?'미확인':n<5?'탐색적':n<10?'제한적':'10건 이상';
}
export const targets={winRate:'승률',balance:'평균 득실차',scored:'평균 득점',conceded:'평균 실점',rate:'과제 달성률',passing:'패스 성공률',conversion:'슛 성공률'};
export function report(rows){
  // 몰수는 승무패에만 반영한다. 기존 누적 분석의 과제 집계에는 영향을 주지 않는다.
  const s=summarize(rows),normal=rows.filter(r=>!r.result?.startsWith('몰수'));
  const t=summarize(normal);
  const values={};
  const add=(id,label,value,n,ratio=false)=>{values[id]={label,value,n,ratio}};
  add('winRate',targets.winRate,s.winRate,s.n,true);
  for(const k of ['scored','conceded','balance'])add(k,targets[k],s[k],s.normal);
  add('rate',targets.rate,t.rate,t.judged,true);
  for(const [k,label] of Object.entries(metrics))add(k,label,s.metrics[k].average,s.metrics[k].n,percent(k));
  return {values,s,t};
}
export function compare(rows,exp,b,metric=exp.metric){
  const eligible=filterRows(rows,exp);
  const before=[],after=[];
  for(const r of eligible){
    const a=r.versionId===b.parentId;
    if(!a&&r.versionId!==b.id)continue;
    if(exp.mode==='live'){
      if(!r.context.playedAt)continue;
      const time=Date.parse(r.context.playedAt);
      // 입력 정밀도는 분 단위이므로 저장과 같은 분은 순서 미확인이다.
      if(a?time+60000>b.created:time<b.created)continue;
    }
    (a?before:after).push(r);
  }
  const left=report(before),right=report(after);
  const x=left.values[metric],y=right.values[metric],n=Math.min(x.n,y.n);
  const delta=difference(x.value,y.value);
  const verdict=n<5||delta===null?'판단 보류':delta===0?'변화 없음':(metric==='conceded'?-delta:delta)>0?'개선 관찰':'악화 관찰';
  return {before,after,left,right,n,verdict,delta};
}
export function timeline(rows,time,field,order){
  const sorted=[...rows].sort((a,b)=>a[time].localeCompare(b[time])||a.id.localeCompare(b.id));
  const known=sorted.filter(r=>order.includes(r[field]));
  const first=known[0]?.[field],last=known.at(-1)?.[field];
  const direction=known.length<2||known[0][time]===known.at(-1)[time]?'판단 보류':
    first===last?'동일':order.indexOf(first)<order.indexOf(last)?'상승':'하락';
  return {first,last,direction,n:known.length};
}
export const masteryOrder=states.slice(1);
