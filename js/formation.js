// formation.js | tactics.js의 5열·7행 편집용 배치. 선수 순서와 저장 스냅샷을 바꾸지 않는다.
const layouts={
  '4-2-2-2':'LS1 RS3 LAM5 RAM9 LDM16 RDM18 LB25 LCB26 RCB28 RB29 GK32',
  '4-2-3-1':'ST2 LAM10 CAM12 RAM14 LDM16 RDM18 LB25 LCB26 RCB28 RB29 GK32',
  '4-3-3':'LW5 ST2 RW9 LCM11 RCM13 CDM17 LB25 LCB26 RCB28 RB29 GK32',
  '4-4-2':'LS1 RS3 LM15 LCM16 RCM18 RM19 LB25 LCB26 RCB28 RB29 GK32',
  '4-1-2-1-2':'LS1 RS3 CAM7 LCM16 RCM18 CDM22 LB25 LCB26 RCB28 RB29 GK32',
  '3-5-2':'LS1 RS3 CAM7 LM15 LDM16 RDM18 RM19 LCB26 CB27 RCB28 GK32',
  '5-2-3':'LW5 ST2 RW9 LCM16 RCM18 LWB20 LCB26 CB27 RCB28 RWB24 GK32'
};
export const formations=Object.fromEntries(Object.entries(layouts).map(([label,line])=>
  [label,line.split(' ').map(token=>({position:token.replace(/\d/g,''),slot:parseInt(token.match(/\d+/)[0],10)}))]));
export function identify(players){
  return Object.keys(formations).find(key=>formations[key].every(t=>players.some(p=>p.slot===t.slot&&p.position===t.position)))||'';
}
export function arrange(players,key){
  const targets=formations[key];
  if(!targets||players.filter(p=>p.position==='GK').length!==1)return null;
  const remaining=new Set(players),assigned=new Map();
  // 먼저 동일 포지션을 확보하고 나머지는 기존 배치와 가까운 칸부터 채운다.
  const distance=(p,t)=>Math.abs(p.slot%5-t.slot%5)+Math.abs(Math.floor(p.slot/5)-Math.floor(t.slot/5));
  for(const exact of [true,false])for(const target of targets){
    if(assigned.has(target))continue;
    const player=[...remaining].filter(p=>!exact||p.position===target.position)
      .sort((a,b)=>distance(a,target)-distance(b,target))[0];
    if(player){assigned.set(target,player);remaining.delete(player)}
  }
  const map=new Map([...assigned].map(([t,p])=>[p,t]));
  return players.map(p=>({...p,...map.get(p)}));
}

// 편집기의 5×7 칸에 적용하는 기본값이다. 공식 게임 좌표가 아니며 기존 배치의 역할을 우선한다.
const zones=[
  'LW LS ST RS RW',
  'LW LF CAM RF RW',
  'LAM LCM CAM RCM RAM',
  'LM LDM CDM RDM RM',
  'LWB LDM CDM RDM RWB',
  'LB LCB CB RCB RB',
  'LB LCB GK RCB RB'
].join(' ').split(' ');
export function roleMap(players){
  const map=zones.slice();
  for(const p of players)map[p.slot]=p.position;
  return map;
}
export function planMove(players,index,slot,map){
  const source=players[index];
  if(!source||!Number.isInteger(slot)||slot<0||slot>=35||source.slot===slot)return null;
  const target=players.findIndex(p=>p.slot===slot);
  if(target>=0)return [
    {index,slot,position:players[target].position},
    {index:target,slot:source.slot,position:source.position}
  ];
  // 빈칸으로 움직여도 골키퍼가 누락되거나 둘이 되지 않도록 한다.
  if(source.position==='GK'&&slot<30)return null;
  const position=source.position==='GK'?'GK':map[slot]==='GK'?'CB':map[slot];
  return [{index,slot,position}];
}
