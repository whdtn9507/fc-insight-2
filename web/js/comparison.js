// comparison.js | analysis.js의 경기 쌍과 버전별 누적 요약. 미입력·몰수와 수치 0을 구분한다.
import {metrics,percent,outcome} from './match-data.js';
import {summarize,difference,isScore} from './stats.js';
const $=id=>document.getElementById(id);
const fmt=(n,u='')=>Number.isFinite(n)?Number(n.toFixed(2))+u:'—';
function field(row,title,value,scope){
  const el=document.createElement(scope?'th':'td');
  if(scope)el.scope=scope;
  el.textContent=value;el.dataset.title=title;row.append(el);
}
function table(parent,caption,titles){
  const t=document.createElement('table');
  t.createCaption().textContent=caption;
  const head=t.createTHead().insertRow();
  titles.forEach(v=>field(head,v,v,'col'));
  const body=t.createTBody();parent.replaceChildren(t);
  return values=>{
    const row=body.insertRow();
    values.forEach((v,i)=>field(row,titles[i],v,i===0?'row':null));
  };
}
function label(r,versions){
  const v=versions.get(r.versionId);
  const score=isScore(r.goals)&&isScore(r.against)?r.goals+':'+r.against+' '+(r.result||outcome(r.goals,r.against)):'점수 미입력';
  return r.title+' · '+score+' · '+(v?v.squad+' v'+v.number:'미연결')+' · 수정 '+new Date(r.updated).toLocaleString('ko-KR',{timeZone:'Asia/Seoul'});
}
export function matchComparison(rows,versions){
  const first=$('matchA'),second=$('matchB'),area=$('matchDifference');
  $('matchSelectors').hidden=rows.length<2;
  if(rows.length<2){area.textContent='해당 범위에 두 경기가 있어야 비교할 수 있습니다.';return}
  const names=new Map(versions.map(v=>[v.id,v]));
  function fill(el,list){
    const old=el.value;
    el.replaceChildren(...list.map(r=>new Option(label(r,names),r.id)));
    if(list.some(r=>r.id===old))el.value=old;
  }
  function render(){
    const [a,b]=[first,second].map(el=>rows.find(r=>r.id===el.value));
    const line=table(area,'차이 = B − A · 몰수 경기는 점수만 비교합니다.',['지표','A','B','차이']);
    function compare(title,x,y,pct=false){
      const d=difference(x,y);
      line([title,fmt(x,pct?'%':''),fmt(y,pct?'%':''),(d>0?'+':'')+fmt(d,pct?'%p':'')]);
    }
    compare('득점',a.goals,b.goals);compare('실점',a.against,b.against);
    const value=(r,k)=>r.result?.startsWith('몰수')?null:r.performance?.[k];
    for(const [k,title] of Object.entries(metrics))compare(title,value(a,k),value(b,k),percent(k));
  }
  function update(){fill(second,rows.filter(r=>r.id!==first.value));render()}
  first.onchange=update;second.onchange=render;fill(first,rows);update();
}
export function versionSummary(versions,groups){
  const control=$('versionMetric'),area=$('versionTotals');
  if(!control.options.length)for(const [key,title] of Object.entries(metrics))control.add(new Option(title,key));
  const totals=versions.map(v=>[v.squad+' · v'+v.number+' '+v.label,summarize(groups.get(v.id)||[])]);
  if(groups.has('none'))totals.push(['전술 미연결',summarize(groups.get('none'))]);
  function render(){
    const k=control.value;
    const line=table(area,'모든 버전 · 괄호 안은 유효 경기 수',['전술','승·무·패','승률','평균 득실차','평균 '+metrics[k]]);
    for(const [name,s] of totals){
      const m=s.metrics[k];
      line([name,s.n?s.wins+'·'+s.draws+'·'+s.losses:'—',fmt(s.winRate,'%')+' ('+s.n+')',
        fmt(s.balance)+' ('+s.normal+')',fmt(m.average,percent(k)?'%':'')+' ('+m.n+')']);
    }
  }
  control.onchange=render;render();
}
