// capture.js | ocr.js 전용 FC 패널 판별과 셀 확대. 기준 해상도는 비율로 환산하고 불명확한 값은 비운다.
import {positions} from './lineup.js';
export function panel(source,match){
  const ratio=source.width/source.height;
  const fit=(w,h)=>Math.abs(ratio*h/w-1)<.025;
  const preview=document.createElement('canvas');
  const cells=[],bars=[];
  let ctx,type;
  function init(w,h){
    preview.width=w;preview.height=h;ctx=preview.getContext('2d');
    ctx.drawImage(source,0,0,w,h);
  }
  const pixel=(x,y)=>ctx.getImageData(x,y,1,1).data;
  const row=(n,dy,start)=>Array.from({length:n},(_,i)=>Math.round(start+i*dy));
  const add=(label,x,y,w,h)=>cells.push({label,x,y,w,h});
  if(!match&&fit(507,413)){
    init(507,413);
    const ys=row(11,37.4,18);
    if(ys.filter(y=>Math.max(...pixel(46,y).slice(0,3))>120&&pixel(414,y)[1]>90).length<8)return;
    type='선발 목록';
    for(const y of ys){
      add('포지션',50,y-13,48,26);add('선수명',135,y-12,139,24);add('강화',415,y-8,22,17);
    }
  }else if(!match&&fit(643,632)){
    init(643,632);
    const labels=['수비 폭','깊이','공격 폭','박스 안쪽 선수','코너킥','프리킥'];
    for(const [i,y] of [147,188,374,415,456,497].entries()){
      const strip=(i<4?row(10,28,288):row(5,56,302)).map(x=>{
        const [r,g,b]=pixel(x,y);
        return b>170&&b>r+90&&g>80?'1':Math.max(r,g,b)<95?'0':'?';
      }).join('');
      bars.push({y,label:labels[i],value:/^1+0*$/.test(strip)?String(strip.lastIndexOf('1')+1):''});
    }
    if(bars.filter(b=>b.value).length<4)return;
    type='팀전술';
    for(const [label,y] of [['수비 스타일',103],['빌드업 플레이',289],['기회 만들기',330]])add(label,305,y-13,140,26);
    add('팀 성향',205,567,150,24);
  }else if(!match&&fit(1006,579)){
    init(1006,579);
    // 선택 선수에 따라 오른쪽 코드 색과 순서가 달라진다. 하단 참여도 범례와 잔디를 확인한다.
    const red=pixel(671,534),blue=pixel(860,523);
    const legend=red[0]>red[1]+70&&blue[2]>blue[0]+70;
    if((!legend&&(pixel(686,115)[0]<140||pixel(700,196)[2]<150))||pixel(200,475)[1]<60)return;
    type='개인전술';
    for(const y of [127,187,247,307]){add('코드',654,y-15,76,25);add('설명',746,y-14,200,41)}
  }else if(match&&fit(388,578)){
    init(388,578);
    const ys=row(6,97.2,62);
    if(ys.filter(y=>Math.abs(pixel(318,y)[1]-pixel(301,y)[1])>12).length<5)return;
    type='경기 목록';
    for(const y of ys)add('점수',315,y-15,64,31);
    for(const y of ys)add('결과',312,y-45,70,26);
  }else return;
  const atlas=document.createElement('canvas');
  atlas.width=960;atlas.height=cells.length*90;
  const a=atlas.getContext('2d');
  a.fillStyle='white';a.fillRect(0,0,atlas.width,atlas.height);
  cells.forEach((c,i)=>{
    const tmp=document.createElement('canvas');
    tmp.width=c.w;tmp.height=c.h;
    const t=tmp.getContext('2d');
    t.drawImage(preview,c.x,c.y,c.w,c.h,0,0,c.w,c.h);
    const data=t.getImageData(0,0,c.w,c.h),d=data.data;
    const light=d[1]>128||c.label==='강화';
    for(let j=0;j<d.length;j+=4){
      const v=c.label==='강화'?(Math.max(d[j],d[j+1],d[j+2])<128?0:255):c.label==='코드'?255-Math.min(d[j],d[j+1],d[j+2]):light?d[j+1]:255-d[j+1];
      d[j]=d[j+1]=d[j+2]=(v-120)*1.65+128;
    }
    t.putImageData(data,0,0);
    const scale=Math.min(4,68/c.h);
    a.fillStyle='black';a.font='bold 29px Arial';
    // 짧은 숫자 양쪽에 판독용 경계를 추가한다. 양쪽 모두 인식될 때만 내부 숫자를 사용한다.
    if(c.label==='강화'){
      a.font='bold 54px Arial';
      a.fillText('88',14,90*i+65);a.fillText('88',166,90*i+65);
    }
    if(['점수','포지션'].includes(c.label))a.fillText('ABC',4,90*i+59);
    a.drawImage(tmp,78,i*90+45-c.h*scale/2,c.w*scale,c.h*scale);
  });
  if(match){
    const extra=document.createElement('canvas');
    extra.width=atlas.width;extra.height=540;
    const ctx=extra.getContext('2d');
    ctx.fillStyle='white';ctx.fillRect(0,0,extra.width,extra.height);ctx.fillStyle='black';
    ctx.font='bold 36px Malgun Gothic';
    for(let i=0;i<6;i++){
      const col=78+35*68/26;
      const y=i*90+45;
      let radius=0;
      const ink=a.getImageData(78,540+y-31,183,62).data;
      for(let j=0;j<ink.length;j+=4)if(ink[j]<100)radius=Math.max(radius,Math.abs(j/4%183-92));
      const half=Math.min(91,radius+4);
      cells[6+i].ink=Array.from({length:ink.length/4},(_,k)=>ink[k*4]<130?1:0);
      ctx.fillText('결과',18,y+14);
      ctx.drawImage(atlas,col-half,540+y-32,half*2,64,92,y-27,half*1.7,54);
    }
    const scores=document.createElement('canvas');scores.width=atlas.width;scores.height=540;
    scores.getContext('2d').drawImage(atlas,0,0);
    return {atlas:scores,type,cells:cells.slice(0,6),bars,preview,extra,results:cells.slice(6)};
  }
  return {atlas,type,cells,bars,preview};
}
export function decode(p,blocks){
  for(const [i,c] of p.cells.entries()){
    c.raw=blocks.filter(b=>Math.floor((b.y+b.h/2)/90)===i&&(c.label==='강화'||b.x+b.w>65))
      .sort((a,b)=>a.x-b.x).map(b=>b.text).join(' ').replace(/^ABC\s*/i,'').replace(/^[xX×]\s*[:：.]\s*/,'').trim();
    const v=c.raw.replace(/\s/g,'').replace(/^결과/,'');
    c.value=c.raw;
    if(c.label==='포지션')c.value=positions.includes(v.toUpperCase())?v.toUpperCase():'';
    if(c.label==='강화')c.value=v.match(/^88([1-9]\d?)88$/)?.[1]||'';
    if(c.label==='선수명'&&!/^[\p{L} .’'-]+$/u.test(c.raw))c.value='';
    if(['기회 만들기','빌드업 플레이','수비 스타일','팀 성향','설명'].includes(c.label)&&/[^가-힣 ]/.test(c.raw))c.value='';
    if(c.label==='코드')c.value=/^[A-Z]{2,4}\d?$/.test(v)?v:'';
    if(c.label==='결과')c.value=['승','무','패','몰수승','몰수패'].includes(v)?v:'';
    if(c.label==='점수')c.value=/^\d{1,2}[-–−]\d{1,2}$/.test(v)?v.replace(/[–−]/,'-'):'';
  }

}

// 같은 목록에서 이미 읽힌 결과 글자와 획이 거의 같은 경우에만 후보를 보완한다. 점수로 몰수 여부를 추정하지 않는다.
export function alignResults(results){
  const refs=results.filter(r=>r.value);
  for(const row of results){
    if(row.value)continue;
    const hits=new Set();
    for(const ref of refs){
      const n=row.ink.reduce((s,x,i)=>s+x+ref.ink[i],0);
      if(!n)continue;
      let best=0;
      for(let dy=-4;dy<=4;dy++)for(let dx=-3;dx<=3;dx++){
        let overlap=0;
        for(let i=0;i<row.ink.length;i++)if(row.ink[i]&&ref.ink[i+dy*183+dx])overlap++;
        best=Math.max(best,2*overlap/n);
      }
      if(best>.84)hits.add(ref.value);
    }
    if(hits.size===1){row.value=[...hits][0];row.matched=true}
  }
}
