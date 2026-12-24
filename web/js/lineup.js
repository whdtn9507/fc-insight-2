// lineup.js | 전술표 한 줄을 후보로 분리하고 현재 선발 칸과 대조한다. 추측·유사도·행 순서 매칭 금지.
import {isLevel,maxLevel} from './rules.js';
export const positions='GK LB LWB LCB CB RCB RB RWB LDM CDM RDM LM LCM CM RCM RM LAM CAM RAM LW LF LS CF ST RS RF RW SW'.split(' ');
export const normalize=s=>s.normalize('NFKC').replace(/\s/g,'').toLowerCase();
const roles=new RegExp('^('+positions.join('|')+')(?:\\s+|$)','i');
const labels={선수명:'name',선수이름:'name',시즌:'season',포지션:'position',강화:'level',강화단계:'level',공격참여도:'attack',수비참여도:'defense',개인지시:'orders',개인전술:'orders'};
export function parseLine(raw){
  const values={},issues=[];
  const parts=raw.normalize('NFKC').trim().split(/[|\t]/).map(s=>s.trim()).filter(Boolean);
  function put(key,value){
    if(!value)return;
    if(key in values){issues.push('중복 항목');values[key]='';return}
    values[key]=value;
  }
  for(let [i,part] of parts.entries()){
    const labeled=part.match(/^([^:]+):\s*(.+)$/);
    if(labeled){
      const field=labels[labeled[1].replace(/\s/g,'')];
      if(typeof field!=='string'){issues.push('라벨 확인');continue}
      put(field,labeled[2]);continue;
    }
    const role=part.match(roles);
    if(role){
      put('position',role[1].toUpperCase());
      part=part.slice(role[0].length).trim();
    }
    if(!part)continue;
    const suffix=part.match(/\s+([A-Z]{1,4}\d+(?:[ ·,]+[A-Z]{1,4}\d+)*)$/);
    if(suffix&&!part.includes('/')){
      put('orders',suffix[1]);part=part.slice(0,suffix.index).trim();
    }
    const pair=part.match(/(?:^|\s)([123])\s*\/\s*([123])(?=\s|$)/);
    if(pair){
      put('attack',pair[1]);put('defense',pair[2]);
      const tail=part.slice(pair.index+pair[0].length).trim();
      if(tail)put('orders',tail);
      part=part.slice(0,pair.index).trim();
    }
    const level=part.match(/(?:^|\s)([1-9]\d?)\s*강$/);
    if(level){put('level',level[1]);part=part.slice(0,level.index).trim()}
    if(!part)continue;
    if(/^[A-Z]{1,4}\d+(?:[ ·,]+[A-Z]{1,4}\d+)*$/i.test(part))put('orders',part);
    else if((i===0||role||(i===1&&values.position))&&/^[\p{L}][\p{L} .’'\-]*$/u.test(part)&&part.length<=48)put('name',part);
    else issues.push('분리되지 않은 값');
  }
  if(values.position)values.position=values.position.toUpperCase();
  if(values.level)values.level=values.level.replace(/\s*강$/,'');
  if(values.orders&&!/^[A-Z]{1,4}\d+(?:[ ·,]+[A-Z]{1,4}\d+)*$/i.test(values.orders))issues.push('개인 지시 원문 확인');
  if(values.level&&!isLevel(values.level))issues.push('강화 확인');
  if([values.attack,values.defense].some(v=>v&&!/^[123]$/.test(v)))issues.push('참여도 확인');
  return {raw,values,issues};
}
export function matchLines(lines,players){
  const rows=lines.map(parseLine);
  const find=fn=>players.flatMap((p,i)=>fn(p)?[i]:[]);
  for(const r of rows){
    const {position,name,season}=r.values;
    const byName=name?find(p=>normalize(p.name)===normalize(name)):[];
    const byRole=position?find(p=>p.position===position):[];
    r.target=null;
    if(r.issues.length){r.reason=r.issues.join(', ');continue}
    if(position&&!positions.includes(position)){r.reason='포지션 확인';continue}
    if(byName.length>1){r.reason='동명이인';continue}
    if(byName.length===1){
      const p=players[byName[0]];
      if((position&&p.position!==position)||(season&&p.season&&normalize(season)!==normalize(p.season))){
        r.reason='이름과 포지션·시즌 충돌';continue;
      }
      r.values.name=p.name; // 공백만 다른 OCR 표기로 저장된 선수명을 덮어쓰지 않는다.
      r.target=byName[0];r.reason='선수명 일치';
    }else if(byRole.length===1){
      const p=players[byRole[0]];
      if(name&&p.name.trim()){r.reason='기존 선수와 이름 다름';continue}
      if(!name&&!p.name.trim()){r.reason='선수 미확인';continue}
      r.target=byRole[0];r.reason='포지션 일치';
    }else r.reason=byRole.length?'같은 포지션 여러 명':'직접 지정 필요';
  }
  const pending=rows.filter(r=>rows.some(other=>other!==r&&(
    (r.target!==null&&r.target===other.target)||
    (r.values.name&&other.values.name&&normalize(r.values.name)===normalize(other.values.name)))));
  for(const r of pending){r.target=null;r.reason='중복 이름 또는 대상'}
  return rows;
}

// 적용 전 복제본 전체를 검사한다. 다른 선수를 교체할 때 이전 선수의 훈련·지시를 물려주지 않는다.
export function prepare(players,edits){
  if(!edits.length||edits.length>11)throw Error('반영할 행을 1~11개 선택하세요.');
  const next=structuredClone(players),seen=new Set(),warnings=[];
  for(const {target,values:v} of edits){
    if(!Number.isInteger(target)||!next[target])throw Error('선택한 행의 대상 선수를 지정하세요.');
    if(seen.has(target))throw Error('같은 칸을 두 번 선택했습니다.');
    seen.add(target);
    const p=next[target];
    if(!Object.values(v).some(Boolean))throw Error('선택한 행에 입력할 값이 없습니다.');
    if(v.position&&!positions.includes(v.position))throw Error('포지션을 확인하세요.');
    if(v.level&&!isLevel(v.level))throw Error('강화 단계는 1~'+maxLevel+' 중에서 확인하세요.');
    if([v.attack,v.defense].some(x=>x&&!/^[123]$/.test(x)))throw Error('참여도는 1~3으로 입력하세요.');
    if((v.name?.length??0)>48||(v.season?.length??0)>32||(v.orders?.length??0)>600)throw Error('선수명·시즌·지시 길이를 확인하세요.');
    const replace=(v.name&&p.name&&normalize(p.name)!==normalize(v.name))||(v.season&&p.season&&normalize(p.season)!==normalize(v.season));
    if(replace){
      warnings.push((target+1)+'번 선수 교체 · 이전 훈련과 개인 설정 초기화');
      Object.assign(p,{season:'',level:'',attack:'',defense:'',orders:'',training:[],trainingMemo:'',verifiedCode:''});
    }else if(v.position&&v.position!==p.position){
      warnings.push((target+1)+'번 포지션 변경 · 이전 지시 해제');
      p.orders='';p.verifiedCode='';
    }
    for(const key of ['name','position','season','level','attack','defense','orders'])if(v[key])p[key]=v[key];
    if(!p.name.trim())throw Error('대상 선수명을 확인하세요.');
  }
  if(next.filter(p=>p.position==='GK').length!==1)throw Error('GK는 한 명이어야 합니다.');
  return {next,warnings};
}
