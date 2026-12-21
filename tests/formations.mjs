// formations.mjs | formation.js의 모든 프리셋 전환을 검증한다. 기존 선발 데이터 불변 확인.
import assert from 'node:assert/strict';
import {formations,arrange,identify,roleMap,planMove} from '../web/js/formation.js';
import {positions} from '../web/js/lineup.js';
for(const [from,layout] of Object.entries(formations)){
  const original=layout.map((p,i)=>({...p,name:'QA'+i,orders:'기존 지시'}));
  const copy=structuredClone(original);
  assert.equal(identify(original),from);
  for(const target of Object.keys(formations)){
    const next=arrange(original,target);
    assert.equal(identify(next),target);
    assert.equal(new Set(next.map(p=>p.slot)).size,11);
    assert.ok(next.every(p=>positions.includes(p.position)&&p.slot>=0&&p.slot<35));
    assert.deepEqual(next.map(p=>p.name),original.map(p=>p.name));
    assert.equal(next.find(p=>p.position==='GK').name,original.find(p=>p.position==='GK').name);
    assert.deepEqual(original,copy);
  }
}
console.log('PASS',Object.keys(formations).length**2,'formation transitions');

let count=0;
for(const layout of Object.values(formations)){
  const map=roleMap(layout);
  for(const [i,p] of layout.entries())for(let slot=0;slot<35;slot++){
    count++;
    const moves=planMove(layout,i,slot,map);
    if(!moves){
      assert.ok(slot===p.slot||(p.position==='GK'&&slot<30&&!layout.some(q=>q.slot===slot)));
      continue;
    }
    const next=structuredClone(layout);
    for(const m of moves)Object.assign(next[m.index],{slot:m.slot,position:m.position});
    assert.equal(next[i].slot,slot);
    assert.equal(new Set(next.map(q=>q.slot)).size,11);
    assert.equal(next.filter(q=>q.position==='GK').length,1);
    assert.ok(next.every(q=>positions.includes(q.position)));
    assert.equal(planMove(next,i,p.slot,map)[0].position,p.position);
  }
}
console.log('PASS',count,'drop targets');
