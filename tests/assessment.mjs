// assessment.mjs | assessment.js의 경계와 0·미응답 구분. 게임 공식 등급과 독립적이다.
import assert from 'node:assert/strict';
import {grade,evaluate,tiers,goal,validatePairs} from '../web/js/assessment.js';
assert.deepEqual([0,39,40,54,55,69,70,84,85,94,95,100].map(grade),['D','D','C','C','B','B','A','A','S','S','SS','SS']);
assert.equal(grade(94.999),'S');
for(let sum=0;sum<=72;sum++){
  const a=Array.from({length:18},(_,i)=>Math.min(4,Math.max(0,sum-4*i)));
  assert.equal(evaluate(a).overall,sum*25/18);
}
const mixed=Array(18).fill(0);mixed[0]=null;
assert.deepEqual(evaluate(mixed).dimensions,[null,0,0,0,0,0]);
assert.equal(evaluate(mixed).grade,null);
assert.throws(()=>evaluate(Array(18).fill(5)));
assert.equal(tiers.length,9);
for(const [i,a] of tiers.entries())for(const [j,b] of tiers.entries())assert.equal(goal(a,b),j>i?'승급':'유지·개선');
// 진단 형식: v1(전술·보유 선수·조작 설정)과 v2(주 포메이션)를 모두 읽고 서로 섞인 값은 거부한다.
const uid=n=>'00000000-0000-4000-8000-00000000000'+n,createdAt='2026-12-22T00:00:00.000Z',answers=Array(18).fill(2);
const shared={id:uid(1),device:'keyboard',revision:1,createdAt,updatedAt:createdAt,currentTier:'프로',targetTier:'마스터',budgetBp:null,playText:null,attackTags:['측면'],defenseTags:[],painPoints:[]};
const v1={...shared,schemaVersion:1,tacticVersionId:uid(3),bindings:'Q',roster:'선수',frequency:'가끔'},v2={...shared,schemaVersion:2,formation:'4-3-3'};
const pair=(p,versions=[uid(3)])=>validatePairs([p],[{id:uid(2),profileId:uid(1),createdAt,schemaVersion:1,answers,...evaluate(answers)}],new Set(versions));
pair(v1);pair(v2);pair({...v2,formation:null});
assert.throws(()=>pair(v1,[]));
for(const change of [{formation:'4-4-4'},{formation:undefined},{formation:'toString'},{roster:null},{schemaVersion:1},{schemaVersion:3}])assert.throws(()=>pair({...v2,...change}));
console.log('PASS 73 sums, grade boundaries, partial axes and 81 tier pairs');
