// lineup.mjs | 모의 전술표로 자동 연결, 충돌 보류, 원본 유지 검사
import assert from 'node:assert/strict';
import {matchLines,prepare} from '../web/js/lineup.js';
const p='LS RS LAM RAM LDM RDM LB LCB RCB RB GK'.split(' ').map(position=>({position,name:''}));
const lines=p.map(({position},i)=>position+' 선수'+String.fromCharCode(65+i)+' 9강 3/2 SC2');
const rows=matchLines(lines.reverse(),p);
assert.deepEqual(rows.map(r=>r.target),p.map((_,i)=>10-i));
const {next}=prepare(p,rows);
assert.equal(p[0].name,'');
assert.equal(next[0].orders,'SC2');
assert.equal(next[0].attack,'3');
assert.equal(next[0].defense,'2');
assert.equal(next[0].level,'9');
assert.equal(matchLines(['선수명: 선수A | 개인전술: AR1'],next)[0].target,0);
for(const input of [['RS 선수A'],['LS 선수A','LS 선수A'],['LS 선수B'],['ST 미상'],['LS 선수A 9/3'],['LS 선수A 3/2 5C2']]){
 assert.ok(matchLines(input,next).every(r=>r.target===null));
}
assert.throws(()=>prepare(next,[rows[0],rows[0]]));
assert.throws(()=>prepare(next,[{target:0,values:{position:'GK'}}]));
assert.throws(()=>prepare(next,[{target:0,values:{attack:'4'}}]));
next[0].training=[{name:'테스트'}];
assert.deepEqual(prepare(next,[{target:0,values:{name:'교체'}}]).next[0].training,[]);
assert.equal(next[0].training.length,1);
console.log('PASS lineup');
