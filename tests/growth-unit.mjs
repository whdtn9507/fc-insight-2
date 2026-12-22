// growth-unit.mjs | growth.js 경계 검증. 사용자 저장소에 접근하지 않는다.
import assert from 'node:assert/strict';
import {utc,kst,report,compare,filterRows,samples,timeline,masteryOrder} from '../web/js/growth.js';
const exp={device:'keyboard',patchId:'kr-20261210',matchType:'공식경기 1vs1',mode:'live',metric:'winRate'};
const b={id:'B',parentId:'A',created:Date.parse('2026-12-20T15:00:30Z')};
function row(id,min,state='unknown'){
  return {versionId:id,context:{...exp,playedAt:min===null?null:new Date(b.created+min*60000-30000).toISOString()},
    goals:id==='A'?0:1,against:0,trial:{task:'QA',note:'',state}};
}
const a=row('A',-1,'met'),after=row('B',1,'missed');
const rows=[a,after,row('A',0),row('B',0),row('A',null),row('B',-1),{}, {...a,context:{...a.context,device:'gamepad'}}];
assert.equal(compare(rows,exp,b).n,1);
assert.equal(compare(rows,exp,b).after.length,1);
assert.equal(filterRows(rows,{...exp,from:'2026-12-21'}).length,3);
assert.equal(kst(utc('2026-12-21T00:00')),'2026-12-21T00:00');
assert.throws(()=>utc('2026-02-30T00:00'));
for(const n of [0,4,5,9,10]){
  const g=compare(Array(n).fill(a).concat(Array(10).fill(after)),exp,b);
  assert.equal(g.verdict,n<5?'판단 보류':'개선 관찰');
  assert.equal(g.delta,n?100:null);
  assert.equal(samples(g.n),!n?'미확인':n<5?'탐색적':n<10?'제한적':'10건 이상');
}
const t=report([{...a,performance:{passing:0}},after,row('A',1,'applied'),{...after,result:'몰수승'}]);
assert.equal(t.values.passing.n,1);
assert.equal(t.values.passing.value,0);
assert.equal(t.values.rate.value,50);
assert.equal(t.s.n,4);
assert.equal(t.s.normal,3);
assert.equal(report([]).values.rate.value,null);
assert.equal(timeline([{time:'1',state:masteryOrder[0]},{time:'2',state:masteryOrder[1]}],'time','state',masteryOrder).direction,'상승');
console.log('PASS growth unit');
