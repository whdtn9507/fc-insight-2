// knowledge.mjs | knowledge.js 정적 근거 연결 검사. 실제 게임 동작 검증과 구분한다.
import assert from 'node:assert/strict';
import {controls,patches,sources} from '../web/js/knowledge.js';
for(const group of [controls,patches,sources])assert.equal(new Set(group.map(r=>r.id)).size,group.length);
for(const r of [...controls,...patches]){
  assert.ok(r.sourceIds.length&&r.sourceIds.every(id=>sources.some(s=>s.id===id)));
}
for(const s of sources)assert.equal(new URL(s.url).origin,'https://fconline.nexon.com');
for(const c of controls){
  assert.ok(c.keyboard&&c.gamepad&&c.condition);
  if(c.patchId)assert.ok(patches.some(p=>p.id===c.patchId));
  if(c.category==='개인기')assert.ok(c.stars>=1&&c.stars<=5&&c.direction);
}
assert.equal(controls.filter(c=>c.condition.includes('트릭스터')).length,4);
console.log('PASS',controls.length,'controls',patches.length,'patches',sources.length,'source references');

import {guideTricks,trickList} from '../web/js/keyboard-tricks.js';
assert.equal(guideTricks.length,91);
assert.equal(trickList.length,95);
assert.equal(new Set(trickList.map(t=>t.id)).size,95);
assert.deepEqual([1,2,3,4,5,6].map(n=>trickList.filter(t=>t.stars===n).length),[4,17,22,18,33,1]);
assert.ok(trickList.every(t=>t.name.trim()&&t.keyboard.trim()&&t.gamepad.trim()&&t.sourceIds.every(id=>sources.some(s=>s.id===id))));
assert.equal(trickList.find(c=>c.id==='juggle').gamepad,'LT 유지 + RB 짧게');
assert.equal(trickList.find(c=>c.id==='guide160-45').gamepad,'RS ← 튕기기 이후 → 유지 이후 → 튕기기');
console.log('95 keyboard and gamepad tricks verified');
