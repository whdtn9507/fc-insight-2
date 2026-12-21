const offlineOCR=()=>Promise.reject(Error('로컬 실행 전용'));
// badge-ocr.js | badges.js에서 획이 불확실한 배지를 로컬 OCR로 재판독한다. 결과는 선택 후보로만 사용한다.
export function parseCode(s){
  const value=s.normalize('NFKC').toUpperCase().replace(/\s/g,'');
  return /^[A-Z]{2,4}[1-9]$/.test(value)?value:'';
}
// 영문 두 글자와 숫자 한 자리를 개별 대조한다. 로컬 폰트와 차이가 크면 제안하지 않는다.
let samples;
function comparePrint(cell){
  const ink=(c,x,y,w,h)=>{
    const data=c.getContext('2d',{willReadFrequently:true}).getImageData(x,y,w,h).data;
    return Array.from({length:w*h},(_,i)=>data[i*4]>(y===1?152:105)?1:0);
  };
  if(!samples){
    const c=document.createElement('canvas');c.width=16;c.height=25;
    const ctx=c.getContext('2d',{willReadFrequently:true});
    samples=[[],[]];
    const abc='ABCDEFGHIJKLMNOPQRSTUVWXYZ';
    for(const a of abc)for(const b of abc){
      ctx.fillStyle='#306eff';ctx.fillRect(0,0,16,25);
      ctx.font='bold 11px Arial';ctx.fillStyle='white';ctx.fillText(a+b,1,11,14);
      samples[0].push([a+b,ink(c,0,1,16,12)]);
    }
    for(let i=1;i<=9;i++){
      ctx.fillStyle='#306eff';ctx.fillRect(0,0,16,25);
      ctx.font='bold 10px Arial';ctx.fillStyle='white';ctx.fillText(String(i),5,23);
      samples[1].push([String(i),ink(c,3,14,9,10)]);
    }
  }
  function best(ref,mask){
    let score=Infinity,second=Infinity,text='';
    for(const [value,bits] of ref){
      let errors=0;
      for(let i=0;i<bits.length;i++)if(bits[i]!==mask[i])errors++;
      if(errors<score){second=score;score=errors;text=value}
      else if(errors<second)second=errors;
    }
    return score<=mask.length*.045&&second-score>=3?text:'';
  }
  if(cell.width<13)return '';
  return parseCode(best(samples[0],ink(cell,0,1,16,12))+best(samples[1],ink(cell,3,14,9,10)));
}
export async function retryBadges(board,players,signal){
  const badges=players.flatMap(p=>p.unclear).slice(0,20);
  if(!badges.length)return;
  const sheet=document.createElement('canvas');
  sheet.width=640;sheet.height=badges.length*110;
  const ctx=sheet.getContext('2d');
  ctx.fillStyle='white';ctx.fillRect(0,0,sheet.width,sheet.height);
  const source=board.getContext('2d');
  badges.forEach((b,i)=>{
    const cell=document.createElement('canvas');
    cell.width=b.width;cell.height=24;
    const image=source.getImageData(b.x,b.y,cell.width,24),d=image.data;
    cell.getContext('2d').putImageData(image,0,0);
    b.print=b.color===1?'':comparePrint(cell);
    for(let j=0;j<d.length;j+=4){
      const channel=d[j+(b.color===1?1:0)];
      const v=255-(channel-(b.color===1?30:45))*(j<cell.width*14*4?1.5:2.3);
      d[j]=d[j+1]=d[j+2]=v;
    }
    cell.getContext('2d').putImageData(image,0,0);

    ctx.drawImage(cell,0,1,b.width,12,36,i*110+15,104,80);
    ctx.drawImage(cell,3,14,9,10,144,i*110+16,62,78);
    // 다른 자간과 축소율을 한 번 더 판독한다. 두 후보가 다르면 모두 보류한다.
    ctx.drawImage(cell,0,1,b.width,12,390,i*110+28,64,48);
    ctx.drawImage(cell,3,14,9,10,451,i*110+30,39,44);
  });
  const body=await new Promise(resolve=>sheet.toBlob(resolve));
  const response=await offlineOCR('local',{method:'POST',body,headers:{'X-FC-OCR':'1'},signal});
  if(!response.ok)throw Error('추가 배지 재판독 실패');
  const {blocks}=await response.json();
  badges.forEach((b,i)=>{
    const parts=blocks.filter(r=>Math.floor((r.y+r.h/2)/110)===i).sort((a,b)=>a.x-b.x);
    const variants=[parts.filter(r=>r.x+r.w<310),parts.filter(r=>r.x>310)];
    const possible=new Set(variants.map(group=>parseCode(group.map(r=>r.text).join(''))).filter(Boolean));
    if(b.print)possible.add(b.print);
    b.candidate=possible.size===1?[...possible][0]:'';
  });
}

// 여백만 제거한다. 내용 영역의 가로세로 비율을 강제로 맞추지 않는다.
export function trimMargins(canvas){
  const {width:w,height:h}=canvas;
  const pixels=canvas.getContext('2d').getImageData(0,0,w,h).data;
  const flat=(offset,stride,length)=>{
    if(pixels[offset+3]&&pixels[offset+1]>22&&pixels[offset+1]<235)return false;
    for(let i=1;i<length;i++){
      const j=offset+i*stride;
      for(let k=0;k<4;k++)if(Math.abs(pixels[j+k]-pixels[offset+k])>5)return false;
    }
    return true;
  };
  let l=0,t=0,r=w,b=h;
  while(t<h*.18&&flat(t*w*4,4,w))t++;
  while(b>h*.82&&flat((b-1)*w*4,4,w))b--;
  while(l<w*.18&&flat((t*w+l)*4,w*4,b-t))l++;
  while(r>w*.82&&flat((t*w+r-1)*4,w*4,b-t))r--;
  if(!l&&!t&&r===w&&b===h)return null;
  const result=document.createElement('canvas');
  result.width=r-l;result.height=b-t;
  result.getContext('2d').drawImage(canvas,l,t,r-l,b-t,0,0,r-l,b-t);
  return result;
}
