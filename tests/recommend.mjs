// recommend.mjs | 로컬 규칙의 결측·동점·제약·원본 불변 검사. 실제 게임 데이터는 사용하지 않는다.
import assert from 'node:assert/strict';
import {rank,weighted,draft,checkDraft,patchId,receipt,validLinks} from '../web/js/recommend.js';
import {catalogVersion,controls} from '../web/js/knowledge.js';
import {formations} from '../web/js/formation.js';
const p={id:'p',device:'keyboard',attackTags:['짧은 패스'],defenseTags:[],painPoints:[],currentTier:'프로',targetTier:'마스터'};
const a={profileId:'p',dimensions:Array(6).fill(null),grade:null};
const pick=(q=p,s=a,b=null,v=patchId)=>rank(q,s,b,v);
assert.deepEqual(weighted([1,0,null,null]),{score:45/75,coverage:75});
assert.deepEqual(weighted([null,null,null,null]),{score:null,coverage:0});
assert.deepEqual(pick().map(x=>x.plan.id),['link','narrow']);
assert.equal(pick()[0].coverage,45);
assert.deepEqual(pick(),pick());
assert.deepEqual(pick({...p,device:'other'}),[]);
assert.deepEqual(pick({...p,attackTags:[]}),[]);
assert.deepEqual(pick(p,a,null,'old'),[]);
// 연습 기록이 없어도 자체 등급에 따라 시도 방법을 구분한다.
const graded=(grade,score)=>pick(p,{...a,grade,dimensions:Array(6).fill(score)})[0].mode;
assert.equal(pick()[0].mode,'연습장에서 동작부터 확인');
assert.equal(graded('D',10),'연습장에서 동작부터 확인');
assert.equal(graded('B',60),'한 경기에서 먼저 시도');
assert.equal(graded('SS',100),'상대 압박 방식에 따라 비교');
const tied=pick({...p,attackTags:['측면']});
assert.deepEqual(tied.map(c=>[c.plan.id,c.score]),[['recover',1],['wide',1]]);
assert.deepEqual(pick({...p,attackTags:['측면','크로스']}).map(c=>[c.plan.id,c.score]),[['wide',1],['recover',0.5]]);
assert.equal(pick(p,{...a,dimensions:Array(6).fill(50)}).length,5);
assert.equal(pick({...p,attackTags:[],painPoints:['역습 수비']})[0].plan.id,'recover');
const base={id:'v',squad:'QA',players:formations['4-3-3'].map((item,i)=>({...item,name:'P'+i,orders:'기존',training:[]}))};
const before=structuredClone(base),d=draft(pick(p,a,base)[0],base);
checkDraft(d);assert.equal(d.parentId,'v');assert.deepEqual(base,before);
d.players[0].verifiedCode='BAD';assert.throws(()=>checkDraft(d));
d.players[0].verifiedCode='';d.players[0].training.push({name:'QA',extra:'1',applied:'0'});assert.throws(()=>checkDraft(d));
d.players[0].training=[];d.players[0].slot=d.players[1].slot;assert.throws(()=>checkDraft(d));
// fit-1 영수증은 산식 변경 전 형식을 고정한 표본이다. 숙련 25점을 포함한 당시 점수로만 통과해야 한다.
const uid=n=>'00000000-0000-4000-8000-00000000000'+n,time='2026-12-22T00:00:00.000Z';
const person={...p,id:uid(1)},result={...a,id:uid(2),profileId:uid(1)};
const log={id:uid(5),device:p.device,controlId:'short',catalogVersion,state:'실전 적용',updatedAt:time};
const candidate=pick(person,result)[0],version={...draft(candidate,null),id:uid(3)};
const valid=link=>validLinks({profiles:[person],assessments:[result],skillProgress:[log],recommendations:[link]},new Map([[version.id,version]]));
const now={...receipt(candidate,person,result,uid(4),time),appliedVersionId:version.id};
assert.equal(now.algorithmVersion,'fit-2');assert.equal(now.skillId,null);assert.ok(valid(now));
const legacy={id:uid(4),schemaVersion:1,profileId:uid(1),assessmentId:uid(2),algorithmVersion:'fit-1',catalogVersion:'kr-20261222-1',
  patchId:'kr-20261210',templateId:'link',skillId:uid(5),sourceIds:[160,6412,6419],score:(35+25*(2/3))/60,coverage:60,
  reasons:['선호 · 짧은 패스','짧은 패스 · 실전 적용'],createdAt:time,appliedVersionId:uid(3)};
assert.ok(valid(legacy));
assert.ok(valid({...legacy,skillId:null,score:1,coverage:35,reasons:['선호 · 짧은 패스']}));
for(const change of [{score:1},{algorithmVersion:'fit-2'},{algorithmVersion:'fit-9'},{catalogVersion:'x'},{patchId:'kr-20260709'}])assert.ok(!valid({...legacy,...change}));
const cmd=controls.find(x=>x.id==='short');
cmd.status='pending';assert.deepEqual(pick(),[]);
console.log('PASS eligibility, ties, missing data, grade, style, position, legacy receipts and rule checks');
