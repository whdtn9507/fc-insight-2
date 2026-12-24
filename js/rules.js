// rules.js | tactics.js와 storage.js 공용 검증. 이전 기준은 덮어쓰지 않고 근거별 키를 추가한다.
const source='https://fconline.nexon.com/news/notice/view?n4ArticleSN=5550';
export const rules=[
  {id:'unknown',label:'버전 미확인 · 메모만'},
  {id:'2025-08-28.1',label:'2025.08.28 개편 기준',source,threshold:11,low:5,high:6,max:2,positions:{}},
  {id:'before-2025-08-28.1',label:'2025.08.28 개편 직전 기준',source,low:5,high:5,max:2,positions:{}}
];
// 강화 단계는 +1~+13이다(사용자가 제공한 게임 내 강화 성공 확률 안내표, 2026-12-25 확인).
// 이전 버전에서 저장한 범위 밖 값은 backup.js에서 계속 읽는다.
export const maxLevel=13;
export const isLevel=value=>/^[1-9]\d?$/.test(value)&&+value<=maxLevel;
export const ruleFor=id=>rules.find(r=>r.id===id)??rules[0];

// 완전한 공식 표만 허용 목록으로 사용한다. 누락된 포지션은 금지 판정도 하지 않는다.
export function optionsFor(rule,position){
  const table=rule.positions?.[position];
  return table?.complete===true&&table.source?table.codes:null;
}
export function checkPlayer(player,rule){
  const codes=optionsFor(rule,player.position);
  const level=Number(player.level);
  const limit=rule.source&&Number.isInteger(level)&&level>0?
    (rule.threshold&&level>=rule.threshold?rule.high:rule.low):null;
  const training=player.training??[];
  const result={limit,error:'',totals:[]};
  function fail(error){return {...result,error,totals:[]}}
  if(player.verifiedCode&&!codes?.some(c=>c.code===player.verifiedCode))return fail('이 기준과 포지션에서 확인되지 않은 지시입니다.');
  if(!training.length)return result;
  if(limit===null)return fail('훈련 검증에 필요한 게임 기준과 강화 단계를 선택하세요. 미확인 내용은 메모에 남겨 주세요.');
  if(training.length>limit)return fail('이 선수는 최대 '+limit+'종까지 입력할 수 있습니다.');
  const names=new Set();
  for(const row of training){
    const name=row.name.normalize('NFKC').replace(/\s/g,'').toLowerCase();
    if(!name)return fail('능력치 이름을 입력하세요.');
    if(names.has(name))return fail('같은 능력치는 한 줄에 합쳐 입력하세요.');
    names.add(name);
    const applied=row.applied===''?null:Number(row.applied);
    const extra=row.extra===''?0:Number(row.extra);
    if([applied,extra].some(n=>n!==null&&(!Number.isInteger(n)||n<0||n>rule.max)))return fail('각 훈련 수치는 0부터 +'+rule.max+'까지의 정수로 입력하세요.');
    if(applied===null&&extra>0)return fail('추가 계획을 검증하려면 기존 훈련을 먼저 확인하세요. 미적용은 0입니다.');
    if(applied!==null&&applied+extra>rule.max)return fail('기존 훈련과 추가 계획의 합은 능력치당 +'+rule.max+'까지입니다.');
    result.totals.push(applied===null?null:applied+extra);
  }
  return result;
}
export function validateSnapshot(snapshot){
  const rule=ruleFor(snapshot.ruleId);
  if(snapshot.ruleId&&snapshot.ruleId!==rule.id)throw Error('unknown rules');
  for(const p of snapshot.players){
    const {error}=checkPlayer(p,rule);
    if(error)throw Error(error);
  }
}
