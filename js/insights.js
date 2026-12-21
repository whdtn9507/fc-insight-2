// insights.js | analysis.js에서 받은 개인 기록과 전술 스냅샷을 비교한다. stats.js의 표본 규칙을 따르고 경기 일시나 인과관계를 추정하지 않는다.
import {summarize,difference} from './stats.js';
import {metrics,percent} from './match-data.js';

const byId=id=>document.getElementById(id);
function add(parent,tag,text='',cls=''){
  const elem=document.createElement(tag);
  elem.className=cls;
  elem.textContent=text;
  parent.append(elem);
  return elem;
}
const fmt=(value,unit='')=>Number.isFinite(value)?Number(value.toFixed(2))+unit:'—';
const choices={scored:'득점',conceded:'실점',...metrics};
function options(select,items){
  if(!select.length)for(const [key,label] of Object.entries(items))select.add(new Option(label,key));
}
export function point(s,key){
  if(key==='winRate')return [s.winRate,s.n];
  if(key==='rate')return [s.rate,s.judged];
  if(key==='scored'||key==='conceded')return [s[key],s.normal];
  const metric=s.metrics[key];
  return [metric.average,metric.n];
}
function bar(host,width,cls=''){
  const track=add(host,'span','','track');
  track.setAttribute('aria-hidden','true');
  if(width!==null)add(track,'span','',cls).style.width=width+'%';
}
export function overview(rows,s){
  const area=byId('distribution'),select=byId('chartMetric');
  area.replaceChildren();
  if(s.n){
    const strip=add(area,'div','','resultStrip');
    strip.setAttribute('aria-hidden','true');
    const legend=add(area,'div','','chartLegend');
    for(const [key,label] of [['wins','승'],['draws','무'],['losses','패']]){
      const share=100*s[key]/s.n;
      add(strip,'span','',key).style.width=share+'%';
      add(legend,'span',label+' '+s[key]+' · '+fmt(share,'%'),key);
    }
  }else add(area,'p','점수 두 개가 모두 입력된 경기가 없습니다.');
  options(select,choices);
  const sample=rows.slice(0,20).map(r=>[r,summarize([r])]);
  function draw(){
    const key=select.value,unit=percent(key)?'%':'';
    const entries=sample.map(([r,v])=>[r,point(v,key)[0],v]);
    const values=entries.map(e=>e[1]).filter(Number.isFinite);
    const max=unit?100:Math.max(1,...values);
    const plot=byId('matchPlot');
    plot.replaceChildren();
    add(plot,'p','최근 수정 '+entries.length+'경기 중 유효 '+values.length+'경기 · 평균 '+fmt(point(summarize(rows.slice(0,20)),key)[0],unit)+' · 눈금 0–'+max+unit,'hint');
    for(const [r,v,t] of entries){
      const line=add(plot,'div','','plotRow');
      const result=t.n?(r.result||(t.wins?'승':t.losses?'패':'무'))+' '+r.goals+'–'+r.against:'점수 미입력';
      const label=add(line,'div',r.title);
      add(label,'small',result);
      bar(line,v===null?null:100*v/max);
      add(line,'strong',fmt(v,unit));
    }
  }
  select.onchange=draw;draw();
}

// 선수 이름과 시즌이 양쪽에서 유일해야 같은 선수의 전술로 비교한다.
export function changes(a,b){
  const lines=[];
  const show=x=>String(x??'').trim()||'미입력';
  for(const [key,label] of [['back','수비'],['front','공격'],['set','세트피스·팀 성향']]){
    if(show(a[key])!==show(b[key]))lines.push(label+' · '+show(a[key])+' → '+show(b[key]));
  }
  const identity=p=>JSON.stringify([p.name.trim(),p.season.trim()]);
  let matched=0;
  for(const p of a.players){
    const same=q=>identity(p)===identity(q);
    const found=b.players.filter(same);
    if(!p.name.trim()||found.length!==1||a.players.filter(same).length!==1)continue;
    matched++;
    const q=found[0];
    for(const [key,title] of [['position','포지션'],['attack','공격 참여'],['defense','수비 참여'],['orders','개인 지시']]){
      if(show(p[key])!==show(q[key]))lines.push(p.name+' · '+title+' '+show(p[key])+' → '+show(q[key]));
    }
  }
  return {lines,matched};
}
export function effects(a,b,left,right){
  const host=byId('effects'),select=byId('effectMetric');
  host.replaceChildren();
  byId('effectControl').hidden=!a||!b;
  if(!a||!b)return;
  options(select,{winRate:'승률',...choices,rate:'과제 달성률'});
  const chart=add(host,'div');
  const {lines,matched}=changes(a,b);
  const details=add(host,'details');
  add(details,'summary','전술 설정 차이 '+lines.length+'건 · 동일 이름·시즌 '+matched+'명 비교');
  add(details,'p','팀 지시와 동일 선수의 포지션·참여도·개인 지시를 비교합니다. 교체되거나 구분할 수 없는 선수는 제외합니다.','hint');
  if(lines.length){
    const list=add(details,'ul');
    for(const text of lines)add(list,'li',text);
  }
  function draw(){
    const key=select.value,ratio=percent(key)||['winRate','rate'].includes(key);
    const [x,n]=point(left,key),[y,m]=point(right,key);
    const d=difference(x,y),max=ratio?100:Math.max(1,x??0,y??0);
    chart.replaceChildren();
    add(chart,'strong',select.selectedOptions[0].text+' 변화  '+(d===null?'비교 보류':(d>=.005?'+':'')+fmt(d,ratio?'%p':'')),'delta');
    for(const [v,value,count,cls] of [[a,x,n,'beforeBar'],[b,y,m,'afterBar']]){
      const row=add(chart,'div','','plotRow');
      add(row,'div','v'+v.number+' · '+count+'경기');
      bar(row,value===null?null:value/max*100,cls);
      add(row,'strong',fmt(value,ratio?'%':''));
    }
    add(chart,'p',d===null?'두 버전 모두에 해당 지표의 유효 기록이 필요합니다.':
      '공통 눈금 0–'+max+(ratio?'%':'')+' · '+(n===m?'두 버전의 표본 수가 같습니다.':'표본 수가 다릅니다. 경기 수를 함께 확인하세요.'),'hint');
  }
  select.onchange=draw;draw();
}
