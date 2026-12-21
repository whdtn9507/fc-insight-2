// review-tools.js | combined.js용 배치와 교정 후보. 포지션을 추정하거나 후보를 자동 적용하지 않는다.
import {normalize} from './lineup.js';
const shapes=[
  ['4-2-2-2','LS RS LAM RAM LDM RDM LB LCB RCB RB GK',[1,3,5,9,16,18,25,26,28,29,32]],
  ['4-2-3-1','ST LAM CAM RAM LDM RDM LB LCB RCB RB GK',[2,10,7,14,16,18,25,26,28,29,32]],
  ['4-2-3-1','ST LM CAM RM LDM RDM LB LCB RCB RB GK',[2,10,7,14,16,18,25,26,28,29,32]],
  ['4-3-3','LW ST RW LCM CM RCM LB LCB RCB RB GK',[5,2,9,11,12,13,25,26,28,29,32]],
  ['4-3-3','LW ST RW LCM CDM RCM LB LCB RCB RB GK',[5,2,9,11,17,13,25,26,28,29,32]],
  ['3-5-2','LS RS LM CAM RM LDM RDM LCB CB RCB GK',[1,3,10,7,14,16,18,26,27,28,32]]
];
export function layout(roles){
  if(roles.length!==11||new Set(roles).size!==11)return null;
  for(const [name,text,slots] of shapes){
    const keys=text.split(' ');
    if(roles.every(role=>keys.includes(role)))return {name,slots:roles.map(role=>slots[keys.indexOf(role)])};
  }
  return null;
}
const key='fc2.ocr.history.v1';
export function historyRows(){
  try{
    const data=JSON.parse(localStorage.getItem(key)||'[]');
    return data.slice(-200).filter(r=>r&&typeof r.from==='string'&&typeof r.to==='string'&&r.to.length<=48&&r.from.length<=500);
  }catch{return []}
}
export function remember(pairs){
  if(!pairs.length)return true;
  try{localStorage.setItem(key,JSON.stringify([...historyRows(),...pairs].slice(-200)));return true}
  catch{return false}
}
export function forget(){localStorage.removeItem(key)}
export function ranked(from,history){
  const counts=new Map();
  for(const r of history)if(r.from===from){
    const n=counts.get(r.to)||0;
    counts.delete(r.to);counts.set(r.to,n+1);
  }
  return [...counts].reverse().sort((a,b)=>b[1]-a[1]).slice(0,3);
}
export function nameKey(name){return 'name:'+normalize(name)}
export function priorityPanel(out){
  const tools=document.createElement('div'),summary=document.createElement('p');
  summary.setAttribute('role','status');
  tools.append(summary);out.append(tools);
  const groups=[];
  let mode=0;
  const buttons=['전체','우선 확인','대조 필요','일치 후보'].map((text,i)=>{
    const button=document.createElement('button');
    button.type='button';button.textContent=text;
    button.onclick=()=>{mode=i;update()};tools.append(button);return button;
  });
  function update(){
    const counts=[0,0,0,0];
    for(const {box,status,reason} of groups){
      const [level,description]=reason();
      counts[level]++;
      box.hidden=mode!==0&&level!==mode&&!box.contains(document.activeElement);
      status.textContent=buttons[level].textContent+' · '+description;
      status.dataset.level=level;
    }
    buttons.forEach((b,i)=>b.setAttribute('aria-pressed',String(i===mode)));
    summary.textContent='우선 확인 '+counts[1]+' · 대조 필요 '+counts[2]+' · 일치 후보 '+counts[3];
  }
  out.oninput=update;
  return {add(box,reason){
    const status=document.createElement('p');
    status.className='priority';box.querySelector('legend').after(status);
    groups.push({box,status,reason});
  },update,all(){mode=0;update()}};
}
