// sections.mjs | 좌표 기반 분리와 보류 규칙. 실제 이미지 정확도 측정과 구분한다.
import assert from 'node:assert/strict';
import {sections} from '../web/js/sections.js';
import {matchLines} from '../web/js/lineup.js';
const box=(text,x,y,w=50)=>({text,x,y,w,h:20});
const parts=sections([box('SC 2',190,1),box('R A M',0,0),box('니 코',75,2),box('수비 전술',300,0,95),box('압박',400,0),box('GK 골키퍼',0,45),box('???',0,90)]);
assert.deepEqual(parts.map(r=>r.kind),['개인전술','팀전술','스쿼드','직접 확인']);
assert.equal(parts[1].text,'수비 전술: 압박');
const players=[{name:'니코',position:'RAM'}];
const [r]=matchLines([parts[0].text],players);
assert.equal(r.target,0);
assert.equal(r.values.name,'니코');
assert.equal(r.values.orders,'SC2');
assert.equal(matchLines(['RAM 니코 5C2'],players)[0].target,null);
assert.equal(sections([box('LS A',0,0),box('RS B',90,1)]).length,2);
assert.equal(sections([box('RAM',0,0),box('니코',500,0)]).length,2);
console.log('PASS sections, name spacing, codes, distant cells and unknown values');
