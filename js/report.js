// report.js | review.js에서 저장한 경기와 장면을 읽기 전용으로 펼친다. 사용자 문구는 textContent만 사용한다.
import {metrics,percent} from './match-data.js';
export function report(row){
  const panel=document.createElement('details');
  panel.className='matchReport';
  function line(tag,text){
    const n=document.createElement(tag);n.textContent=text;panel.append(n);return n;
  }
  line('summary','경기 리포트');
  line('em','Match Notes');
  line('h3',row.title);
  line('strong',(row.result||'경기 결과')+'　'+(row.goals??'—')+' : '+(row.against??'—'));
  if(row.memo)line('p',row.memo);
  for(const scene of row.scenes){
    line('h4',scene.kind+' · '+scene.start+'–'+scene.end+'초'+(scene.clock?' / '+scene.clock:''));
    line('p',scene.fact);
    if(scene.cause)line('p','가능한 원인 · '+scene.cause);
  }
  const stats=Object.entries(metrics).filter(([k])=>Number.isFinite(row.performance?.[k]));
  if(stats.length){
    line('h4','기록한 경기 지표');
    line('p',stats.map(([k,label])=>label+' '+row.performance[k]+(percent(k)?'%':'')).join('　·　'));
  }
  if(row.task){line('h4','다음 경기 과제');line('p',row.task)}
  return panel;
}
