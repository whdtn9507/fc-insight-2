// region.js | ocr.js의 캡처 선택 영역과 명암 보정. 원본은 바꾸지 않고 선택한 픽셀만 반환한다.
const $=id=>document.getElementById(id);
const ids=['leftEdge','topEdge','rightEdge','bottomEdge'];
export function regionEditor(source,changed){
  const box=$('region');
  const preview=$('regionPreview');
  const normalize=()=>ids.map(id=>Number($(id).value)/100);
  function crop(){
    const [left,top,right,bottom]=normalize();
    const width=source.naturalWidth,height=source.naturalHeight;
    const x=Math.floor(width*left),y=Math.floor(height*top);
    return [x,y,Math.ceil(width*right)-x,Math.ceil(height*bottom)-y];
  }
  function draw(canvas,scale){
    const [x,y,w,h]=crop();
    canvas.width=Math.max(1,Math.round(w*scale));
    canvas.height=Math.max(1,Math.round(h*scale));
    const ctx=canvas.getContext('2d',{alpha:false});
    ctx.fillStyle='white';
    ctx.fillRect(0,0,canvas.width,canvas.height);
    ctx.imageSmoothingQuality='high';
    ctx.filter=$('tone').value==='dark'?'grayscale(1) invert(1) contrast(1.7)':$('tone').value==='contrast'?'grayscale(1) contrast(1.6)':'none';
    ctx.drawImage(source,x,y,w,h,0,0,canvas.width,canvas.height);
  }
  function refresh(){
    if(!source.naturalWidth)return;
    changed();
    for(const id of ids)$(id+'Value').textContent=$(id).value+'%';
    const [,,w,h]=crop();
    draw(preview,Math.min(2,850/Math.max(w,h)));
    $('regionSize').textContent=w+' × '+h+' px';
  }
  for(const [i,id] of ids.entries()){
    $(id).oninput=()=>{
      const other=Number($(ids[(i+2)%4]).value);
      $(id).value=i<2?Math.min(+$(id).value,other-1):Math.max(+$(id).value,other+1);
      refresh();
    };
  }
  $('tone').onchange=refresh;
  function full(){
    ids.forEach((id,i)=>$(id).value=i<2?0:100);
    $('tone').value='plain';
    refresh();
  }
  $('whole').onclick=full;
  return {show(){box.hidden=false;full()},hide(){box.hidden=true;preview.width=1;preview.height=1},crop,draw};
}
