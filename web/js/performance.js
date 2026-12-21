// performance.js | 홈·누적 분석의 득실 그래프와 승무패 구성. stats.js 표본만 사용하고 비어 있는 결과를 그리지 않는다.
import {summarize,isScore} from './stats.js';
function item(parent,tag,text,cls){
  const el=document.createElement(tag);el.textContent=text;
  if(cls)el.className=cls;
  parent.append(el);return el;
}
function svg(parent,tag,attrs){
  const el=document.createElementNS('http://www.w3.org/2000/svg',tag);
  for(const [k,v] of Object.entries(attrs))el.setAttribute(k,v);
  parent.append(el);return el;
}
export function performanceChart(host,rows){
  host.replaceChildren();
  const s=summarize(rows);
  if(!s.n){
    item(host,'p',rows.length?'득점과 실점을 모두 입력하면 차트가 표시됩니다.':'첫 경기의 결과를 저장하면 승무패와 득실 변화를 볼 수 있습니다.','muted');
    item(host,'a','경기 복기 작성 →').href='review.html';
    return;
  }
  const layout=item(host,'div','','performanceChart');
  const form=item(layout,'div','','formGraph');
  const sample=rows.filter(r=>isScore(r.goals)&&isScore(r.against)&&!r.result?.startsWith('몰수')).slice(0,5).reverse();
  item(form,'small','최근 수정한 일반 경기 '+sample.length+'건 · 오른쪽이 최신');
  if(sample.length){
    const ceiling=Math.max(1,...sample.flatMap(r=>[r.goals,r.against]));
    const chart=svg(form,'svg',{viewBox:'0 0 360 133',role:'img','aria-label':'득점 대 실점 '+sample.map(r=>r.goals+' 대 '+r.against).join(', ')});
    for(const y of [12,58,104])svg(chart,'path',{d:'M12 '+y+'H348',stroke:'var(--line)','stroke-dasharray':'4 3'});
    const x=i=>sample.length===1?180:33+294*i/(sample.length-1);
    for(const key of ['against','goals']){
      const y=r=>104-r[key]/ceiling*92;
      const color=key==='goals'?'var(--blue)':'var(--loss)';
      svg(chart,'polyline',{points:sample.map((r,i)=>x(i)+','+y(r)).join(' '),fill:'none',stroke:color,'stroke-width':2.6,pathLength:1});
      sample.forEach((r,i)=>{
        svg(chart,'circle',{cx:x(i),cy:y(r),r:key==='goals'?3.6:5.6,fill:color});
        if(key==='goals')svg(chart,'text',{x:x(i),y:126,'text-anchor':'middle'}).textContent=r.goals+' : '+r.against;
      });
    }
    const legend=item(form,'div','','chartKeys');
    item(legend,'span','● 득점');item(legend,'span','● 실점');item(legend,'small','0–'+ceiling+'골');
  }
  const group=item(layout,'div','','winGroup');
  const donut=item(group,'div','','donut');
  donut.style.setProperty('--win',100*s.wins/s.n+'%');
  donut.style.setProperty('--notlost',100*(s.wins+s.draws)/s.n+'%');
  item(donut,'b',Number(s.winRate.toFixed(1))+'%');
  item(group,'small','승률 · 유효 '+s.n+'경기');
  item(group,'strong',s.wins+'승 '+s.draws+'무 '+s.losses+'패');
  item(group,'small','무 '+(Math.round(1000*s.draws/s.n)/10)+'% · 패 '+(Math.round(1000*s.losses/s.n)/10)+'%');
}
