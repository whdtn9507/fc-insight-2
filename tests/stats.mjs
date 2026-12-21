// stats.mjs | 합성 경계값으로 stats.js의 분모·결측·변화량을 검증한다.
import assert from 'node:assert/strict';
import {summarize,difference,validTrial} from '../web/js/stats.js';
const trial=state=>({state,task:'과제',note:''});
const empty=summarize([]);
assert.equal(empty.winRate,null);
assert.equal(empty.scored,null);
assert.equal(empty.rate,null);
assert.equal(difference(null,75),null);
assert.equal(difference(90,60),-30);
const s=summarize([{goals:0,against:0,trial:trial('met')},{goals:2,against:0,trial:trial('missed')},
 {goals:1,against:3,trial:trial('held')},{goals:null,against:0,trial:trial('applied')},
 {goals:1},{goals:'2',against:1},{goals:-1,against:0}]);
assert.deepEqual([s.total,s.n,s.wins,s.draws,s.losses,s.scored,s.conceded,s.balance],[7,3,1,1,1,1,1,0]);
assert.equal(s.winRate,100/3);
assert.deepEqual([s.applied,s.judged,s.rate,s.held,s.unknown],[3,2,50,1,3]);
assert.equal(summarize([{goals:0,against:0}]).winRate,0);
assert.equal(summarize([{trial:trial('applied')}]).rate,null);
assert.equal(summarize([{trial:trial('missed')}]).rate,0);
assert.equal(validTrial(trial('fake')),false);
assert.equal(validTrial(undefined),true);
console.log('PASS score pairs, missing data, WDL, trial denominators and deltas');
