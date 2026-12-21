// detail-ocr.js | match-import.js의 양 팀 통계 행 판독. 모호한 숫자와 서로 다른 판독값은 보류한다.
import {readTable} from './detail-table.js';
const labels={
  슛성공률:'conversion',슈팅성공률:'conversion',코너킥:'corners',태클:'tackles',파울:'fouls',오프사이드:'offsides',경고:'yellow',퇴장:'red',부상:'injuries',
  점유율:'possession',볼점유율:'possession',공점유율:'possession',
  슈팅:'shots',전체슈팅:'shots',총슈팅:'shots',슈팅수:'shots',슛:'shots',
  유효슈팅:'onTarget',유효슈팅수:'onTarget',유효슛:'onTarget',
  패스성공률:'passing',패스성공율:'passing',패스정확도:'passing'
};
const pair=/^(\d{1,3}(?:[.,]\d+)?%?)?([가-힣]+)(?:\(%\))?:?(\d{1,3}(?:[.,]\d+)?%?)?$/;
const shots=/^(?:(\d{1,3})\((\d{1,3})\))?(?:전체|총)?슈팅\(유효(?:슈팅)?\):?(?:(\d{1,3})\((\d{1,3})\))?$/;
function lines(blocks){
  const rows=[];
  for(const b of [...blocks].sort((a,b)=>a.y-b.y||a.x-b.x)){
    const y=b.y+b.h/2;
    const near=rows.filter(r=>Math.abs(r.y-y)<Math.min(r.h,b.h)*.55);
    if(near.length>1){near.forEach(r=>r.ambiguous=true);continue}
    if(near.length)near[0].parts.push(b);
    else rows.push({y,h:b.h,parts:[b]});
  }
  return rows.filter(r=>!r.ambiguous).map(r=>{
    const parts=r.parts.sort((a,b)=>a.x-b.x);
    const y=Math.min(...parts.map(b=>b.y));
    const bottom=Math.max(...parts.map(b=>b.y+b.h));
    const raw=parts.map(b=>b.text.trim()).join(' ').normalize('NFKC');
    // 인접한 별개 숫자를 이어 붙여 새로운 수치를 만들지 않는다.
    const text=raw.replace(/(\d)\s+(?=\d)/g,'$1|').replace(/\s/g,'');
    return {raw,text,y,h:bottom-y};
  });
}
function chosen(left,right,side){
  if(left&&right)return side==='left'?left:side==='right'?right:null;
  return side==='single'?left||right:null;
}
export function inspectRows(blocks,side){
  const hits={};
  function add(key,raw,row){
    const percent=key==='possession'||key==='passing';
    let value=null;
    if(raw&&(percent||/^\d+$/.test(raw))){
      const n=Number(raw.replace('%','').replace(',','.'));
      if(Number.isFinite(n)&&n<=(percent?100:999))value=n;
    }
    (hits[key]??=[]).push({value,row});
  }
  for(const row of lines(blocks)){
    const both=row.text.match(shots);
    if(both){
      add('shots',chosen(both[1],both[3],side),row);
      add('onTarget',chosen(both[2],both[4],side),row);
      continue;
    }
    const m=row.text.match(pair);
    if(!m||!Object.hasOwn(labels,m[2]))continue;
    const k=labels[m[2]];
    const pct=k==='possession'||k==='passing'||k==='conversion';
    let v=chosen(m[1],m[3],side);
    if(m[1]&&m[3]){
      const nums=[m[1],m[3]].map(s=>Number(s.replace('%','').replace(',','.')));
      if(pct&&nums.some(n=>n>100))v=null;
      if(k==='possession'&&Math.abs(nums[0]+nums[1]-100)>1)v=null;
      if(!pct&&(!/^\d+$/.test(m[1])||!/^\d+$/.test(m[3])))v=null;
    }
    add(k,v,row);
  }
  return hits;
}
export function reconcile(...passes){
  const values={},notes={},evidence={};
  for(const key of new Set(passes.flatMap(p=>Object.keys(p)))){
    const lists=passes.map(p=>p[key]).filter(Boolean);
    const found=lists.flat().filter(h=>h.value!==null);
    evidence[key]=found[0]?.row??lists[0][0].row;
    if(lists.some(a=>a.length!==1))notes[key]='중복 행';
    else if(!found.length)notes[key]='방향 또는 범위 확인';
    else if(new Set(found.map(h=>h.value)).size>1)notes[key]='판독값 불일치';
    else values[key]=found[0].value;
  }
  if(values.onTarget>values.shots){
    for(const k of ['shots','onTarget']){delete values[k];notes[k]='유효 슈팅이 전체보다 큼'}
  }
  return {values,notes,evidence};
}
export function parsePerformance(blocks,side){return reconcile(inspectRows(blocks,side)).values}
export async function readDetail(preview,side,signal){
  const table=readTable(preview);
  if(table){
    if(!['left','right'].includes(side))return {values:{},notes:{},evidence:{},needsSide:true};
    return reconcile(table[side==='left'?0:1]);
  }
  async function scan(c){
    const body=await new Promise(r=>c.toBlob(r,'image/png'));
    signal.throwIfAborted();
    const res=await fetch('/ocr',{method:'POST',body,headers:{'X-FC-OCR':'1'},signal});
    if(!res.ok)throw Error('통계 판독 실패');
    return inspectRows((await res.json()).blocks,side);
  }
  const first=await scan(preview);
  const alternate=document.createElement('canvas');
  alternate.width=preview.width;alternate.height=preview.height;
  const ctx=alternate.getContext('2d');
  const sample=document.createElement('canvas');sample.width=32;sample.height=32;
  const small=sample.getContext('2d');small.drawImage(preview,0,0,32,32);
  const data=small.getImageData(0,0,32,32).data;
  let total=0;
  for(let i=1;i<data.length;i+=4)total+=data[i];
  ctx.filter='grayscale(1) '+(total/1024<128?'invert(1) ':'')+'contrast(1.65)';
  ctx.drawImage(preview,0,0);
  try{return reconcile(first,await scan(alternate))}
  catch{signal.throwIfAborted();return {...reconcile(first),partial:true}}
}
