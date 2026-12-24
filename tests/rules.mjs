// rules.mjs | rules.js 경계값과 미확인 차단. 가상 코드는 이 테스트에서만 사용한다.
import assert from 'node:assert/strict';
import {isLevel,maxLevel,ruleFor,checkPlayer,validateSnapshot,optionsFor} from '../web/js/rules.js';
const current=ruleFor('2025-08-28.1');
const old=ruleFor('before-2025-08-28.1');
for(let n=1;n<=maxLevel;n++)assert.ok(isLevel(String(n)));
for(const bad of ['','0','14','99','+3','1.5'])assert.ok(!isLevel(bad));
assert.equal(maxLevel,13);
const player=(level,n)=>({position:'RAM',level,training:Array.from({length:n},(_,i)=>({name:'항목'+i,applied:'1',extra:'1'}))});
for(const [level,n,expected] of [[9,5,true],[9,6,false],[10,6,false],[11,6,true],[11,7,false],['',1,false]]){
  assert.equal(!checkPlayer(player(level,n),current).error,expected);
}
assert.ok(checkPlayer(player(11,6),old).error);
assert.ok(checkPlayer(player(11,1),ruleFor('unknown')).error);
const p=player(9,2);
p.training[1].name='항목 0';
assert.ok(checkPlayer(p,current).error);
p.training.pop();
for(const [applied,extra,pass] of [['0','2',true],['1','2',false],['','1',false],['-1','0',false],['1.2','0',false],['2','0',true]]){
  Object.assign(p.training[0],{applied,extra});
  assert.equal(!checkPlayer(p,current).error,pass);
}
Object.assign(p.training[0],{applied:'',extra:''});
assert.equal(checkPlayer(p,current).totals[0],null);
assert.equal(optionsFor(current,'RAM'),null);
const fixture={...current,positions:{RAM:{complete:true,source:'test',codes:[{code:'TEST',name:'테스트'}]}}};
p.verifiedCode='TEST';
assert.equal(checkPlayer(p,fixture).error,'');
assert.ok(checkPlayer({...p,position:'RW'},fixture).error);
assert.throws(()=>validateSnapshot({players:[p],ruleId:current.id}));
assert.throws(()=>validateSnapshot({players:[],ruleId:'unknown-build'}));
console.log('PASS training limits, totals, unknown data, position isolation, snapshot guard');
