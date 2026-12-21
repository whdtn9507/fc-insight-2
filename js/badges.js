// badges.js | 개인전술판의 색상 연결 영역과 문자 획을 비교한다. 보이지 않는 배지와 모호한 분류는 보류한다.
function components(canvas){
  const w=635,h=470,p=canvas.getContext('2d').getImageData(0,0,w,h).data;
  const map=new Uint8Array(w*h),out=[];
  for(let i=0;i<map.length;i++){
    const r=p[i*4],g=p[i*4+1],b=p[i*4+2];
    if(Math.abs(r-218)+Math.abs(g-30)+Math.abs(b-40)<46)map[i]=1;
    if(Math.abs(r-48)+Math.abs(g-110)+Math.abs(b-255)<46)map[i]=2;
    if(Math.abs(r-38)+Math.abs(g-133)+Math.abs(b-53)<46)map[i]=3;
  }
  for(let i=0;i<map.length;i++){
    const color=map[i];
    if(!color)continue;
    const queue=[i];map[i]=0;
    let x=w,y=h,right=0,bottom=0;
    for(let k=0;k<queue.length;k++){
      const j=queue[k],a=j%w,b=Math.floor(j/w);
      x=Math.min(x,a);y=Math.min(y,b);right=Math.max(a,right);bottom=Math.max(b,bottom);
      for(const t of [j+1,j-1,j+w,j-w,j-2,j+2,j-2*w,j+2*w,j-3*w,j+3*w])if(map[t]===color){map[t]=0;queue.push(t)}
    }
    const width=right-x+1,height=bottom-y+1;
    if(queue.length<65||width<12||width>38||height<16||height>29)continue;
    if(width>21&&height>=21){out.push({x,y,width,height,code:true,overlap:true,color});continue}
    const code=width<=17&&height>=21;

    if(!code&&(width<18||color===3||height>21))continue;
    const mask=(start,end,threshold)=>{
      const rows=[];
      for(let j=start;j<end;j++){
        let row=0;
        for(let a=0;a<width;a++){
          const offset=((y+j)*w+x+a)*4;
          if(p[offset+(color===1?1:0)]>threshold)row|=1<<a;
        }
        rows.push(row);
      }
      return rows;
    };
    out.push({color,x,y,width,height,code,mask:code?mask(1,13,152):mask(0,height,155),suffix:code?mask(14,24,85):[]});
  }
  return out;
}


// 첨부 화면에서 확인한 작은 글자의 이진 획 표본. 게임 허용 코드 표가 아니며 비슷하지 않은 글자는 비워 둔다.
const letters={"SR":[[0,0,3896,8044,4876,4892,7992,3936,6980,7036,4408,0],[0,0,1816,3900,6404,6412,3896,3872,3364,2364,4376,0]],"AR":[[0,0,3864,7960,4924,4908,7972,3876,2940,7014,4418,0],[0,0,1816,3868,6428,6452,3892,3894,2366,6498,4386,0],[0,0,3600,7992,13112,13096,7980,3948,7036,4932,12868,0]],"DS":[[0,0,3614,3902,358,870,3686,6246,6502,7998,3614,0]],"SC":[[0,0,3612,7990,4486,396,412,432,6562,7998,3612,0],[0,0,7736,8044,4876,268,312,352,13156,8060,3128,0]],"AS":[[0,0,0,7736,4920,808,3624,6252,4220,4972,7748,0]],"DP":[[0,0,0,3870,6450,6434,6434,3874,290,306,286,0]]};
const digits={"2":[[0,0,0,0,0,1536,3968,6272,6144,6144,7168,3584,1536,1792,384,8064,8064,0,0,0],[0,0,0,1536,8064,7552,6272,6144,7168,3072,3584,1792,896,896,8064,8064,0,0,0,0]],"1":[[0,0,1536,1920,1920,1792,1792,1792,1792,1792,1792,1792,1792,1536,0,0,0,0,0,0],[0,0,0,0,0,1536,1920,1920,1536,1536,1536,1536,1536,1536,1536,1536,512,0,0,0],[0,0,0,0,458759,263681,1920,1920,1536,1536,1536,1536,1536,1536,1536,1536,512,0,0,0]],"3":[[0,0,0,0,0,3840,6528,6528,6144,7168,3584,7168,6144,6272,6528,8064,1536,0,0,0],[0,0,0,0,1792,3968,7616,6144,3072,3584,3584,7168,6144,6336,3968,3968,0,0,0],[0,1792,3968,6528,6272,6144,3584,3584,7168,6144,6528,7552,3968,0,0,0,0,0,0],[0,1792,3968,3264,3136,3072,1792,1792,3072,3072,3264,3264,1920,0,0,0,0,0,0]]};
const numbers={"1":[[0,192,224,192,192,192,192,192,192,0],[0,128,192,192,128,128,128,128,128,128],[0,192,224,224,192,192,192,192,192,192]],"2":[[0,448,832,512,768,384,128,192,960,0],[0,480,288,256,384,128,16576,96,480,0],[0,448,864,768,768,384,192,192,992,0]]};
function count(n){
  let total=0;
  while(n){n&=n-1;total++}
  return total;
}
function distance(a,b){
  const size=a.reduce((s,x)=>s+count(x),0)+b.reduce((s,x)=>s+count(x),0);
  let best=0;
  for(let y=-1;y<=1;y++)for(let x=-1;x<=1;x++){
    let intersection=0;
    for(let i=0;i<a.length;i++)intersection+=count((a[i]<<1)&((b[i+y]||0)<<(1+x)));
    best=Math.max(best,intersection);
  }
  return size?1-2*best/size:1;
}
function glyph(mask,refs){
  const [first,second]=Object.entries(refs).map(([key,examples])=>({key,d:Math.min(...examples.map(b=>distance(mask,b)))})).sort((a,b)=>a.d-b.d);
  return first.d<.23&&second.d-first.d>.068?first.key:'';
}
export function badges(canvas){
  return linkBadges(components(canvas));
}
export function linkBadges(all){
  const reds=all.filter(b=>!b.code&&b.color===1);
  const players=reds.map(b=>({x:b.x+48,y:b.y+9,attack:glyph(b.mask,digits),defense:'',codes:[],pending:0,unclear:[],overlap:false}));
  for(const b of all){
    if(!b.code&&b.color===1)continue;
    const near=players.filter(p=>Math.abs(p.y-b.y-(b.code?65:10))<4&&Math.abs(p.x-b.x-(b.code?7:-33))<(b.code?17:4));
    if(near.length!==1||b.overlap){
      for(const p of near){p.overlap=true;p.pending++}
      if(!near.length)players.orphans=(players.orphans||0)+1;
      continue;
    }
    const player=near[0];
    if(!b.code){
      if(player.hasDefense){player.overlap=true;player.defense='';player.pending++}
      else player.defense=glyph(b.mask,digits);
      player.hasDefense=true;continue;
    }
    const prefix=glyph(b.mask,letters),suffix=glyph(b.suffix,numbers);
    if(prefix&&suffix&&!player.codes.includes(prefix+suffix))player.codes.push(prefix+suffix);
    else{
      player.pending++;
      player.unclear.push({...b,key:'badge:'+JSON.stringify([b.color,b.mask,b.suffix])});
    }
  }
  return players;
}

// 이름표의 시즌 아이콘과 이름 앞부분을 따로 비교한다. 같은 시즌이나 가려진 이름은 점수 차가 작으면 보류.
export function associate(roster,board,players){
  const canvas=document.createElement('canvas');
  canvas.width=64;canvas.height=16;
  const context=canvas.getContext('2d',{willReadFrequently:true});
  const refs=Array.from({length:11},(_,i)=>{
    context.drawImage(roster,109,Math.round(18+37.4*i)-10,80,20,0,0,64,16);
    const data=context.getImageData(0,0,64,16).data;
    return {data,light:data[4*19+1]>150};
  });
  const pixels=board.getContext('2d').getImageData(0,0,1006,579).data;
  for(const player of players){
    const ranks=refs.map(({data,light},i)=>{
      let best=Infinity;
      for(let x=Math.max(0,player.x-57);x<player.x-15;x++)for(let y=player.y+26;y<=player.y+32;y++){
        let diff=0;
        for(let j=1;j<15;j++)for(let k=1;k<16;k++){
          const a=4*(64*j+k),b=4*(1006*(y+j)+x+k);
          diff+=Math.abs(data[a]-pixels[b])+Math.abs(data[a+1]-pixels[b+1])+Math.abs(data[a+2]-pixels[b+2]);
        }
        if(diff/630>=best)continue;
        let text=0;
        for(let j=1;j<15;j++)for(let k=22;k<56;k++){
          const a=4*(64*j+k),b=4*(1006*(y+j)+x+k);
          const u=light?255-data[a+2]:data[a+2],v=pixels[b+2];
          text+=Math.abs(u-v);
        }
        best=Math.min(best,diff/630+text/476);
      }
      return {i,score:Math.round(best)};
    }).sort((a,b)=>a.score-b.score);
    delete player.index;
    player.suggestion=ranks[0].score<100?ranks[0].i:null;
    if(ranks[0].score<96&&ranks[1].score-ranks[0].score>7)player.index=ranks[0].i;
  }
  const used=players.map(p=>p.index);
  for(const p of players)if(used.filter(i=>i===p.index).length>1)delete p.index;
  return players;
}
