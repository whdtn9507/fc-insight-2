// landing.js | 홈 배치 시연과 3문항 체험. formation.js만 참조하고 실제 진단에 쓰지 않는다.
import {formations} from './formation.js';
const el=(tag,text)=>{const n=document.createElement(tag);n.textContent=text;return n};
const field=document.querySelector('#field');
const markers=Array.from({length:11},()=>field.appendChild(el('span','')));
function choose(selector,render){
  const buttons=document.querySelectorAll(selector);
  buttons.forEach((b,i)=>b.onclick=()=>{
    buttons.forEach(x=>x.setAttribute('aria-pressed',String(x===b)));
    render(i,b.textContent);
  });
  buttons[0].click();
}
choose('#presets button',(_,name)=>formations[name].forEach(({position,slot},i)=>{
  const n=markers[i];
  n.textContent=position;
  n.style.left=(10+20*(slot%5))+'%';
  n.style.top=(9+13.5*Math.floor(slot/5))+'%';
}));
const examples=[
 ['패스가 끊긴 위치부터 확인하세요.','중앙에서 공을 잃은 장면을 골라 보세요. 다음 경기에는 전진 패스 전에 옆의 지원 선수를 확인하고, 실제로 시도했는지 기록해 보세요.'],
 ['공을 잃은 직후를 돌아보세요.','실점 전에 중앙 수비수가 언제 나왔는지 살펴보세요. 다음에는 먼저 중앙 패스 길을 지켜 보고, 같은 상황에서 결과를 비교하세요.'],
 ['한 번에 한 가지만 바꿔 보세요.','기존 선발을 유지한 채 포메이션을 바꿔 새 버전으로 저장하세요. 같은 장치와 경기 유형에서 두 버전의 기회를 비교하세요.']
];
// 실제 전적과 무관한 예시 이동 경로를 고민별로 표시한다.
function diagram(i){
  const g=document.querySelector('#diagram');
  g.replaceChildren();
  const add=(name,attrs)=>{
    const n=document.createElementNS('http://www.w3.org/2000/svg',name);
    for(const [k,v] of Object.entries(attrs))n.setAttribute(k,v);
    g.append(n);
  };
  const [team,rivals,paths]=[
    [[[89,98],[167,42],[174,151],[259,80]],[[159,91],[212,119],[288,56]],['M100 90L156 49','M179 46L245 75']],
    [[[80,96],[145,45],[158,145],[218,62]],[[257,91],[201,128],[291,161]],['M211 69Q182 92 142 95','M245 91L170 109']],
    [[[66,97],[126,40],[126,154],[201,97],[280,60],[280,134]],[[248,101],[311,40],[313,153]],['M138 44L192 71','M138 150L192 123']]
  ][i];
  for(const d of paths)add('path',{d,fill:'none',stroke:'#ffda94','stroke-width':2.5,'stroke-dasharray':'6 4','marker-end':'url(#tip)'});
  for(const [cx,cy] of team)add('circle',{cx,cy,r:9,fill:'#88efbc'});
  for(const [x,y] of rivals)add('path',{d:'M'+(x-6)+' '+(y-6)+'l12 12m0 -12l-12 12',stroke:'#e4eee9','stroke-width':3});
}
choose('.choices button',i=>{
  diagram(i);
  document.querySelector('#caseTitle').textContent=examples[i][0];
  document.querySelector('#example').textContent=examples[i][1];
});
const questions=[['어떤 장치를 쓰나요?','키보드','게임패드'],['가장 편한 공격 방식은?','짧은 패스','측면 돌파','빠른 역습'],['가장 어려운 순간은?','압박을 받을 때','공을 빼앗겼을 때','슈팅 직전']];
const answers=[],quiz=document.querySelector('#quiz');
function step(focus){
  const i=answers.length,q=questions[i];
  document.querySelector('#quickPanel progress').value=Math.min(3,i+1);
  const h=el('h3',q?(i+1)+' / 3　'+q[0]:'내가 선택한 플레이');
  quiz.replaceChildren(h);
  const button=(label,fn)=>{const b=el('button',label);b.onclick=fn;quiz.append(b)};
  if(q)for(const a of q.slice(1))button(a,()=>{answers.push(a);step(true)});
  else{
    quiz.append(el('p',answers[0]+' · '+answers[1]+' 선호 · '+answers[2]+' 어려움'),el('p',[examples[0][0],examples[1][0],'슈팅 전 수비수와의 간격을 확인하세요.'][questions[2].indexOf(answers[2])-1]));
    const link=el('a','정식 플레이 진단 시작하기 →');link.href='profile.html';quiz.append(link);
  }
  if(i)button(q?'이전 질문':'다시 하기',()=>{answers.length=q?i-1:0;step(true)});
  if(focus){h.tabIndex=-1;h.focus({preventScroll:true})}
}
// 진단은 홈과 메뉴에서 같은 대화상자를 사용하고 종료 시 답변을 폐기한다.
const panel=document.querySelector('#quickPanel');
const launcher=document.querySelector('[data-quiz]');
function openQuiz(){
  if(panel.open)return;
  answers.length=0;
  panel.showModal();
  step(true);
}
launcher.onclick=openQuiz;
document.querySelector('#dismiss').onclick=()=>panel.close();
panel.onclose=()=>{
  if(panel.open)return;
  answers.length=0;
  quiz.replaceChildren();
  launcher.focus({preventScroll:true});
};
function fromMenu(){
  if(location.hash!=='#try')return;
  history.replaceState(history.state,'',location.pathname+location.search);
  openQuiz();
}
window.addEventListener('hashchange',fromMenu);
fromMenu();
if(['#match','#tactics','#analysis'].includes(location.hash))location.replace('dashboard.html'+location.hash);
