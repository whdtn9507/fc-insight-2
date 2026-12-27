// records.js | 분석 리포트와 경기 기록이 함께 쓰는 선택 목록과 추가 기록 저장. 기존 기록은 수정하지 않고 새 행만 넣는다.
import {connect} from './storage.js';
import {validExtra,kst} from './growth.js';
import {patches} from './knowledge.js';
export const when=t=>kst(t).replace('T',' ')||'시각 미확인';
export const patchName=id=>patches.find(p=>p.id===id)?.date??'패치 미확인';
export const patchList=patches.map(p=>[p.id,p.date+' · '+p.title]);
// 기록이 없는 저장소는 백업 형식에서 빠지므로 빈 목록으로 채운다.
export const complete=data=>({profiles:[],assessments:[],skillProgress:[],recommendations:[],observations:[],experiments:[],...data});
export function el(tag,text='',cls=''){
  const n=document.createElement(tag);
  n.textContent=text;
  if(cls)n.className=cls;
  return n;
}
// 목록을 다시 채워도 고른 값이 남아 있으면 유지한다.
export function fill(select,pairs,empty){
  const old=select.value;
  select.replaceChildren();
  if(empty)select.add(new Option(empty,''));
  for(const [value,label] of pairs)select.add(new Option(label,value));
  if([...select.options].some(o=>o.value===old))select.value=old;
}
let pending=false;
export async function addRecord(db,store,fields){
  if(pending)return null;
  pending=true;
  try{
    const row={...fields,id:crypto.randomUUID(),schemaVersion:1,createdAt:new Date().toISOString()};
    if(!validExtra({...db,[store]:[row]}))throw Error('invalid '+store);
    const connection=await connect();
    try{
      await new Promise((resolve,reject)=>{
        const tx=connection.transaction(store,'readwrite');
        tx.objectStore(store).add(row);
        tx.oncomplete=resolve;tx.onabort=reject;
      });
    }finally{connection.close()}
    db[store].unshift(row);
    return row;
  }finally{pending=false}
}
