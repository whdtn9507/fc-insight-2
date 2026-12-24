// studio.js | dashboard.html에 저장된 최신 전술·과제와 분석을 표시한다. 예시 스쿼드는 실제 기록에 넣지 않는다.
import {transfer} from './backup.js';
import {squad} from './demo.js';
import {performanceChart} from './performance.js';
const get=id=>document.getElementById(id);
function formation(v){
  const slots=[1,3,5,9,16,18,25,26,28,29,32];
  const players=v?.players??squad.map(([position,name],i)=>({position,name,slot:slots[i]}));
  get('squadTitle').textContent=v?v.squad+' · v'+v.number:'스페인 스쿼드';
  get('squadMeta').textContent=v?'최근 저장 · '+v.label:'예시 전술 · 4–2–2–2';
  get('squadLink').href='tactics.html'+(v?'?id='+encodeURIComponent(v.id):'');
  get('formation').replaceChildren(...players.map(p=>{
    const node=document.createElement('span');
    node.dataset.position=p.position;
    node.style.setProperty('--delay',Math.floor(p.slot/5)*35+'ms');
    node.style.gridArea=(Math.floor(p.slot/5)+1)+' / '+(p.slot%5+1);
    const shirt=document.createElement('b');shirt.textContent=p.position;
    const name=document.createElement('span');name.textContent=p.name;node.title=p.name;
    node.append(shirt,name);return node;
  }));
}
let generation=0;
async function load(){
  const token=++generation;
  try{
    const {reviews,versions}=await transfer();
    if(token!==generation)return;
    formation(versions.sort((a,b)=>b.created-a.created)[0]);
    reviews.sort((a,b)=>b.updated-a.updated);
    performanceChart(get('myForm'),reviews);
    const latest=get('latestReport');
    latest.hidden=!reviews.length;
    if(reviews.length)latest.href='review.html#report-'+encodeURIComponent(reviews[0].id);
    const tasks=get('myTasks');tasks.replaceChildren();
    for(const r of reviews.filter(r=>r.task?.trim()).slice(0,3)){
      const label=document.createElement('small'),text=document.createElement('p');
      label.textContent=r.title;text.textContent=r.task;tasks.append(label,text);
    }
    if(!tasks.childElementCount)tasks.textContent='경기 복기에 다음 과제를 남기면 여기에 표시됩니다.';
  }catch{
    if(token!==generation)return;
    formation();get('myForm').textContent='기록을 읽지 못했습니다. 브라우저 저장 권한을 확인하세요.';
    get('latestReport').hidden=true;get('myTasks').textContent='과제를 읽지 못했습니다.';
  }
}
load();
window.addEventListener('focus',load);
window.addEventListener('pageshow',e=>{if(e.persisted)load()});
if('BroadcastChannel' in window)new BroadcastChannel('fc2-analysis').onmessage=load;
