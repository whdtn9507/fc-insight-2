// team.mjs | 팀 전술 막대와 저장 글의 변환. 자유 메모 보존과 캡처 판독 형식 일치를 확인한다.
import assert from 'node:assert/strict';
import {items,readItem,writeItem} from '../web/js/team-tactics.js';
const by=label=>items.find(i=>i.label===label);
const write=(text,label,value)=>writeItem(text,by(label),value);
const read=(text,label)=>readItem(text,by(label));
// 캡처 판독이 만드는 글
const back='수비 스타일 밸런스 · 수비 폭 5 · 깊이 4';
assert.deepEqual(['수비 스타일','수비 폭','깊이'].map(l=>read(back,l)),['밸런스',5,4]);
assert.equal(read('기회 만들기 긴 패스','기회 만들기'),'긴 패스');
// 어떤 순서로 입력해도 게임 화면 순서와 같은 글이 된다.
for(const order of [[0,1,2],[2,1,0],[1,2,0],[2,0,1]]){
  let text='';
  for(const i of order)text=write(text,['수비 스타일','수비 폭','깊이'][i],['밸런스',5,4][i]);
  assert.equal(text,back);
}
// 수비 스타일은 확인한 다섯 이름을 모두 읽고, 띄어쓰기가 다른 판독과 목록 밖 이름도 잃지 않는다.
assert.equal(by('수비 스타일').options.length,5);
for(const item of items.filter(i=>i.options))for(const name of [...item.options,'목록 밖 이름']){
  assert.equal(readItem(writeItem('',item,name),item),name);
  assert.equal(writeItem(writeItem('',item,name),item,''),'');
}
assert.equal(read('수비 스타일 볼터치 실수시 압박 · 깊이 4','수비 스타일'),'볼 터치 실수 시 압박');
// 모든 값의 왕복과 지우기
for(const item of items.filter(i=>i.max))for(let n=1;n<=item.max;n++){
  const text=writeItem('',item,n);
  assert.equal(readItem(text,item),n);
  assert.equal(writeItem(text,item,0),'');
}
assert.equal(write('','팀 성향',4),'팀 성향 보통');
// 예전 메모는 바뀌지 않는다.
const memo='역습 위주, 폭 넓게\n라인은 천천히 올린다 · 압박 주의';
assert.ok(items.every(i=>!readItem(memo,i)));
const mixed=write(write(memo,'깊이',7),'수비 폭',3);
assert.equal(mixed,'수비 폭 3 · 깊이 7\n'+memo);
assert.equal(write(mixed,'깊이',8),'수비 폭 3 · 깊이 8\n'+memo);
assert.equal(write(write(mixed,'깊이',0),'수비 폭',0),memo);
// 범위를 벗어난 값과 모르는 성향 이름은 막대로 추측하지 않고 글로 둔다.
assert.equal(read('깊이 11','깊이'),0);assert.equal(read('깊이 0','깊이'),0);
assert.equal(read('팀 성향 공격적','팀 성향'),0);
assert.equal(read('폭: 6','공격 폭'),6);
console.log('PASS team tactics bars, order, round trip, memo preservation');
