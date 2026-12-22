// knowledge.js | 한국 FC 온라인 공식 원문을 대조한 읽기 전용 자료. skills.js와 연습 기록이 참조하므로 이전 판 ID를 재사용하지 않는다.
const edition='kr-20261222-1';
export const checkedOn='2026-12-22';
function source(id,title,publishedAt,location){
  return {id,title,publishedAt,location,product:'FC Online',region:'KR',retrievedAt:checkedOn,
    status:'document-checked',type:id===160?'official-control':'official-patch',
    device:id===6056?'keyboard':null,expiresAt:null,
    url:'https://fconline.nexon.com/news/'+(id===160?'guide':'notice')+'/view?n4ArticleSN='+id};
}
export const sources=[
  source(160,'게임 조작법','2022-09-22','기본수비 조작표 및 개인기 표'),
  source(6056,'6월 밸런스 안내','2026-06-09','2. 키보드 개인기 조작 개선'),
  source(6080,'6/25 정기점검','2026-06-23','트릭스터 전용 개인기 4종'),
  source(6110,'7월 밸런스 안내','2026-07-07','트릭스터 킥 페이크 연속 사용'),
  source(6412,'12월 밸런스 안내','2026-12-07','패스 리시버 선택 및 프레데터'),
  source(6419,'12/10 정기점검','2026-12-08','게임 플레이 개선 ①·④')
];
const patchRows=[
  {id:'kr-20261210',date:'2026-12-10',title:'패스 선택과 자키',sourceIds:[6412,6419],changes:'일반·드리븐 땅볼 패스의 방향 반영과 수신자 결정 시점이 조정됐습니다. 프레데터 특성은 빠른 자키의 방향 전환과 느린 자키 후 질주가 조정됐습니다.'},
  {id:'kr-20260709',date:'2026-07-09',title:'트릭스터 연속 사용',sourceIds:[6110],changes:'트릭스터로 킥 페이크 직후 같은 기술을 다시 쓰면 일반 킥 페이크로 동작합니다. 다른 개인기를 잇는 경우와 구분하세요.'},
  {id:'kr-20260625',date:'2026-06-25',title:'트릭스터 전용 개인기',sourceIds:[6080],changes:'전용 개인기 네 가지가 추가됐습니다. 아래 방향은 프리롬 기본 세로 카메라를 기준으로 읽으세요.'},
  {id:'kr-20260611',date:'2026-06-11',title:'키보드 방향 입력',sourceIds:[6056],changes:'자동화 설정에 대각선 개인기 보조가 추가됐습니다. 공지 기준 기본값은 꺼짐입니다. 방향키를 누른 채 Shift를 누르면 앞선 방향 입력이 초기화됩니다.'}
];
export const patches=patchRows.map(p=>({...p,device:p.id==='kr-20260611'?'keyboard':null,
  effectiveAt:p.date,expiresAt:null,status:'document-checked'}));
// 아래 연습 과제는 자체 제안이다. 공식 조작과 게임 내 성공률을 뜻하지 않는다.
const drills={
  패스:['받을 선수가 보일 때','상대가 길을 막았을 때','의도한 동료가 공을 받는다'],
  슈팅:['골문을 향해 각도가 열릴 때','수비수가 슛 경로를 막았을 때','의도한 슛 동작으로 유효 슈팅을 만든다'],
  수비:['상대가 공을 몰고 접근할 때','수비 대형을 벗어나야 할 때','선택한 수비 동작으로 진로를 막는다'],
  이동:['앞쪽에 빈 공간이 있을 때','상대에게 둘러싸였을 때','공을 놓치지 않고 움직임을 마친다'],
  개인기:['연습장에서 조건을 맞춘 뒤','방향 기준이나 선수 조건이 맞지 않을 때','의도한 동작이 나오고 공을 유지한다']
};
function control(id,category,name,keyboard,gamepad,condition,stars=null,patchId=null){
  const special=patchId==='kr-20260625';
  const sourceIds=special?[6080]:patchId==='kr-20261210'?[6419]:[160];
  return {id,category,name,keyboard,gamepad,stars,condition,sourceIds,patchId,
    status:'document-checked',effectiveAt:patches.find(p=>p.id===patchId)?.date??null,expiresAt:null,
    direction:special?'프리롬 기본 세로 시점':stars?'왼쪽에서 오른쪽으로 이동 기준':null,
    drill:drills[category],difficulty:null,prerequisites:null};
}
export const controls=[
  control('short','패스','짧은 패스','S','A','공격 중'),
  control('through','패스','스루 패스','W','Y','공격 중'),
  control('driven','패스','드리븐 땅볼 패스','Z + S','RB + A','공격 중'),
  control('lob','패스','로빙 스루 패스','Q + W','LB + Y','공격 중'),
  control('cross','패스','크로스','A','X','공격 중'),
  control('one-two','패스','침투 패스','Q + S','LB + A','공격 중'),
  control('shot','슈팅','슛','D','B','공격 중'),
  control('curve','슈팅','감아차기','Z + D','RB + B','공격 중'),
  control('chip','슈팅','칩 슛','Q + D','LB + B','공격 중'),
  control('fake','슈팅','슛 페이크','D 이후 S + 방향','B 이후 A + 방향','공격 중'),
  control('switch','수비','선수 전환','S','LB','기본수비 설정'),
  control('manual','수비','수동 전환','Shift + 방향','RS 방향 입력','기본수비 설정'),
  control('slide','수비','슬라이딩 태클','A','X','기본수비 설정'),
  control('slow','수비','슬로우 자키','C','LT','수비 중',null,'kr-20261210'),
  control('fast','수비','패스트 자키','E + C','RT + LT','수비 중',null,'kr-20261210'),
  control('run','이동','전력 질주','E + 방향','RT + 방향','이동 중'),
  control('stop','이동','공 멈추기','방향 없이 E','방향 없이 RT','공을 가진 상태'),
  control('juggle','개인기','볼 저글링','C 유지 + Z 짧게','LT 유지 + RB 짧게','정지 상태',1),
  control('heel','개인기','오른쪽 측면 힐 플릭','Q 유지 + Shift + ↑ ↓','LB 유지 + RS ↑ ↓ 튕기기','정지 또는 달리는 중',2),
  control('roulette','개인기','오른쪽 룰렛','Shift + ←↖↑↗→↘↓','RS ←↖↑↗→↘↓','개인기 조작표 기준',3),
  control('rainbow','개인기','레인보우','Shift + ← → → 짧게','RS ← → → 튕기기','개인기 조작표 기준',4),
  control('elastic','개인기','엘라스티코','Shift + ↓↙←↖↑','RS ↓↙←↖↑','개인기 조작표 기준',5),
  control('big','개인기','빅 페인트','C 유지 + Shift + →→ 또는 ←←','LT 유지 + RS →→ 또는 ←←','트릭스터 특성 전용',2,'kr-20260625'),
  control('explode','개인기','익스플로시브 스텝오버','Q 유지 + Shift + ↑↗→ 또는 ↑↖←','LB 유지 + RS ↑↗→ 또는 ↑↖←','트릭스터 특성 전용',3,'kr-20260625'),
  control('over','개인기','스텝오버 볼','Z 유지 + Shift + →→ 또는 ←←','RB 유지 + RS →→ 또는 ←←','트릭스터 특성 전용',4,'kr-20260625'),
  control('toe','개인기','토 드래그 스텝오버','Q 유지 + Shift + →→ 또는 ←←','LB 유지 + RS →→ 또는 ←←','트릭스터 특성 전용',5,'kr-20260625')
];
// 새 판은 별도 모듈로 추가한 뒤 검수된 판만 활성화한다. 기존 판의 ID와 조건은 고정한다.
export const catalogVersion=edition;
const archive=new Map([[edition,{controls,patches,sources}]]);
export const catalog=version=>archive.get(version);
export function reference(row){
  const book=archive.get(row?.catalogVersion);
  const skill=book?.controls.find(item=>item.id===row.controlId);
  if(!skill||skill.patchId!==row.patchId)return null;
  return {skill,links:skill.sourceIds.map(id=>book.sources.find(s=>s.id===id))};
}
export const states=['미확인','알고 있음','연습 성공','실전 적용','안정적 적용'];
export function validPractice(r,profiles){
  const c=reference(r)?.skill;
  const fields='id schemaVersion catalogVersion device profileId controlId patchId state attempts successes note custom updatedAt evidenceType'.split(' ');
  const count=x=>Number.isInteger(x)&&x>=0&&x<=9999;
  const optional=(s,n)=>s===null||typeof s==='string'&&s.trim().length>0&&s.length<=n;
  return !!c&&Object.keys(r).length===fields.length&&fields.every(k=>Object.hasOwn(r,k))&&
    r.schemaVersion===1&&typeof r.id==='string'&&/^[a-f0-9]{8}-(?:[a-f0-9]{4}-){3}[a-f0-9]{12}$/.test(r.id)&&
    ['keyboard','gamepad'].includes(r.device)&&(r.profileId===null||profiles.get(r.profileId)===r.device)&&
    r.patchId===c.patchId&&states.includes(r.state)&&optional(r.note,500)&&optional(r.custom,100)&&
    typeof r.updatedAt==='string'&&Number.isFinite(Date.parse(r.updatedAt))&&new Date(r.updatedAt).toISOString()===r.updatedAt&&
    r.evidenceType==='self'&&(r.attempts===null&&r.successes===null||
    count(r.attempts)&&r.attempts>0&&count(r.successes)&&r.successes<=r.attempts);
}
