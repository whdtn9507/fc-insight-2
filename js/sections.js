// sections.js | ocr.js의 단어 좌표로 표 행과 원본 대조 영역을 만든다. 근거 없는 이름·코드 치환 금지.
import {positions} from './lineup.js';
import {candidates} from './candidates.js';
const role=new RegExp('^('+positions.join('|')+')(?=\\s|$)','i');
const team=/^(수비전술|공격전술|세트피스|팀성향|수비스타일|공격전개|기회만들기)/;
function kind(text){
  const compact=text.replace(/\s/g,'');
  if(team.test(compact))return '팀전술';
  if(/^(개인전술|개인지시|공격참여도|수비참여도)/.test(compact)||/(?:^|\s)(?:[123]\s*\/\s*[123]|[A-Z]{1,4}\d+)(?:\s|$)/i.test(text))return '개인전술';
  if(role.test(text)||/^(선수명|선수이름|포지션|스쿼드|시즌|강화)/.test(compact))return '스쿼드';
  return '직접 확인';
}
function clean(s){
  return s.normalize('NFKC').trim()
    .replace(/^([A-Za-z](?:\s+[A-Za-z]){1,2})(?=\s|$)/,v=>positions.includes(v.replace(/\s/g,'').toUpperCase())?v.replace(/\s/g,''):v)
    .replace(/(\d)\s*\/\s*(\d)/g,'$1/$2')
    .replace(/(^|\s)([A-Z]{2,4})\s+(\d)(?=\s|$)/g,'$1$2$3')
    .replace(/^(수비\s*전술|공격\s*전술|세트\s*피스|선수\s*명|개인\s*지시)\s+(?!:)(\S.*)$/,'$1: $2');
}
export function sections(blocks){
  const rows=[];
  for(const block of [...blocks].sort((a,b)=>a.y-b.y||a.x-b.x)){
    const center=block.y+block.h/2;
    let row=rows.find(r=>Math.abs(r.center-center)<Math.min(r.h,block.h)*0.46);
    if(!row){row={center,h:block.h,cells:[]};rows.push(row)}
    row.cells.push(block);
  }
  const out=[];
  for(const row of rows){
    let box;
    for(const b of row.cells.sort((a,b)=>a.x-b.x)){
      const text=clean(b.text);
      if(!text)continue;
      const gap=box?b.x-box.right:Infinity;
      const nextLabel=/^(?:선수명|포지션|개인지시|공격참여도|수비참여도|스쿼드|시즌|강화)\s*[:：]/.test(text);
      if(!box||gap>row.h*10||gap< -row.h||role.test(text)||team.test(text.replace(/\s/g,''))||nextLabel){
        box={x:b.x,y:b.y,right:b.x+b.w,bottom:b.y+b.h,text};
        out.push(box);
      }else{
        box.text=clean(box.text+' '+text);
        box.right=Math.max(box.right,b.x+b.w);
        box.y=Math.min(box.y,b.y);box.bottom=Math.max(box.bottom,b.y+b.h);
      }
    }
  }
  return out.map(b=>({...b,kind:kind(b.text)}));
}
export function compare(source,crop,width,height,blocks){
  const panel=document.getElementById('comparison');
  panel.replaceChildren();
  const [left,top,w,h]=crop;
  const groups=sections(blocks);
  function sample(b){
    const canvas=document.createElement('canvas');
    const x=Math.max(0,b.x-6),y=Math.max(0,b.y-5);
    const cw=Math.min(width,b.right+6)-x,ch=Math.min(height,b.bottom+5)-y;
    const scale=Math.min(2,960/cw,160/ch);
    canvas.width=Math.max(1,Math.round(cw*scale));canvas.height=Math.max(1,Math.round(ch*scale));
    canvas.className='originalRow';
    canvas.setAttribute('aria-label','원본 대조 영역 · '+b.text);
    canvas.getContext('2d').drawImage(source,left+x*w/width,top+y*h/height,cw*w/width,ch*h/height,0,0,canvas.width,canvas.height);
    return canvas;
  }
  for(const name of ['스쿼드','개인전술','팀전술','직접 확인']){
    const items=groups.filter(b=>b.kind===name);
    if(!items.length)continue;
    const details=document.createElement('details'),summary=document.createElement('summary');
    summary.textContent=name+' · '+items.length+'행';
    details.append(summary);
    for(const b of items){
      const p=document.createElement('p');
      p.append(sample(b),b.text);details.append(p);
    }
    panel.append(details);
  }
  const table=groups.filter(b=>b.kind==='스쿼드'||b.kind==='개인전술');
  const single=groups.map(b=>b.text);
  const values=candidates(single,false);
  for(const [key,value] of Object.entries(values)){
    const hits=groups.filter(b=>candidates([b.text],false)[key]===value);
    if(hits.length===1)document.getElementById('candidate-'+key).before(sample(hits[0]));
  }
  return {lines:table.map(b=>b.text),sampleFor(text){
    const hits=table.filter(b=>b.text===text);
    return hits.length===1?sample(hits[0]):null;
  }};
}
