// assessment.mjs | assessment.js의 경계와 0·미응답 구분. 게임 공식 등급과 독립적이다.
import assert from 'node:assert/strict';
import {grade,evaluate,tiers,goal} from '../web/js/assessment.js';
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
console.log('PASS 73 sums, grade boundaries, partial axes and 81 tier pairs');
