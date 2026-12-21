// demo.js | 2.1 고정 예시와 기기 내 미리보기. storage.js에 예시 과제만 전달. 사용자 입력을 HTML로 삽입하지 않는다.
import {demoTask} from './storage.js'

const [events,film,clock,analysis,task,remove,switches,guide,list,toggle,menu,files,preview,upload] = "events film clock analysis task remove switches guide list toggle menu files preview upload".split(" ").map(id=>document.getElementById(id));

const clips=['media/sample-3.mp4','media/sample-4.mp4'],cases=[['00:49–00:56','니코의 크로스가 통했던 순간','구루세타가 오른쪽 공간으로 패스했고 니코가 올린 공을 부트라게뇨가 반대편에서 마무리했어요.','수비가 돌아오기 전이라 반대쪽 공격수에게 공간이 있었을 수 있어요.','니코가 박스 모서리에 도착하면 반대쪽 공격수를 먼저 확인하기','반대편이 막히면 뒤로 돌려요.'],['03:58–04:08','테베스가 중앙을 통과한 순간','하프라인에서 이비사가 공을 가진 상대에게 붙었고, 테베스가 패스를 받아 이에로보다 먼저 박스에 들어갔어요.','이비사 뒤의 공간을 커버할 시간이 부족했을 수 있어요. 커서 전환 방식은 확인할 수 없어요.','다음 3경기에서 수미로 중앙 패스 길을 먼저 막고 중앙 단독 돌파 허용 횟수 기록하기','이미 뒷공간이 열렸다면 센터백으로 복귀가 먼저예요.']]
function active(el,i){[...el.children].forEach((b,j)=>{b.classList.toggle('active',i===j);b.setAttribute('aria-pressed',i===j)})}
function go(i,play,scroll=true){active(events,i);film.src=clips[i];let c=cases[i];clock.textContent='원본 영상 '+c[0]+'　·　'+(i?10:7)+'초 발췌';analysis.innerHTML='<h3>'+c[1]+'</h3><p>'+c[2]+'</p><details><summary>원인과 다음 과제</summary><b>가능한 원인</b><p>'+c[3]+'</p><b>다음 경기 과제</b><p>'+c[4]+'</p><p class="muted">'+c[5]+'</p><button class="pill" data-save="'+i+'">과제 저장하기 ＋</button></details>';if(scroll&&!events.contains(document.activeElement))document.getElementById('match').scrollIntoView();if(play)film.play().catch(()=>{clock.textContent='자동 재생에 실패했습니다. 재생 버튼을 눌러 주세요.'})}
let current=''
function render(){task.textContent=current||'경기 분석에서 다음 경기 과제를 선택해 보세요.';remove.hidden=!current}
const notice=document.getElementById('notice')
async function save(i){
  const value=i<0?'':cases[i][4]
  try{
    await demoTask(value)
    current=value
    notice.textContent=value?'예시 과제를 저장했습니다.':'예시 과제를 지웠습니다.'
    render()
  }catch{notice.textContent='저장하지 못했습니다. 브라우저 저장 권한을 확인하세요.'}
  document.getElementById('records').scrollIntoView()
}
remove.onclick=()=>save(-1)
render()
demoTask().then(value=>{current=value||'';render()}).catch(()=>{notice.textContent='저장한 과제를 열 수 없습니다.'})
const team=[['수비','수비 스타일','밸런스'],['수비','폭 / 깊이','5 / 4'],['공격','빌드업 / 기회 만들기','밸런스 / 밸런스'],['공격','폭 / 박스 안쪽 선수','6 / 6'],['세트','코너킥 / 프리킥','2 / 2'],['성향','팀 성향','보통']]
export const squad=[['LS','구루세타','3/2','SR2','골 결정력 · 위치 선정 · 발리 슛 · 헤더'],['RS','부트라게뇨','3/1','AR1 · SR2','골 결정력 · 위치 선정 · 반응 속도 · 발리 슛'],['LAM','바에나','3/2','DS1 · SC1','짧은 패스 · 중거리 슛 · 민첩성 · 골 결정력'],['RAM','니코','3/2','SC2','크로스 · 골 결정력 · 드리블'],['LDM','요렌테','1/3','AS1 · DP1','가로채기 · 대인 수비 · 태클 · 몸싸움'],['RDM','페드리','3/3','DP1','짧은 패스 · 가로채기 · 몸싸움 · 중거리 슛'],['LB','갈란','1/3','AR2','대인 수비 · 태클 · 가로채기 · 몸싸움'],['LCB','이비사','1/3','후방 대기','대인 수비 · 몸싸움 · 점프 · 헤더'],['RCB','이에로','1/3','후방 대기','대인 수비 · 반응 속도 · 몸싸움 · 점프'],['RB','살가도','1/3','AR2','대인 수비 · 태클 · 가로채기 · 몸싸움'],['GK','라야','','기본','GK 반응속도 · GK 다이빙 · GK 위치 선정 · GK 핸들링 · 반응 속도 · 점프']]
function switchTab(i){active(switches,i);guide.textContent=['최근 제안한 설정입니다. 영상 속 실제 적용값은 확인되지 않았어요.','선수명 옆 숫자는 공격 / 수비 참여도입니다. 예시 코드의 포지션별 허용 여부는 미확인입니다.','시안의 훈련 예시입니다. 실제 적용값과 추천 적합성은 미확인입니다.'][i];list.innerHTML=(i?squad:team).map(([p,n,a,b,c])=>'<div class="line"><em>'+p+'</em><div>'+n+(i===2?'<small>'+(p==='GK'?'':'속력 · 가속력 · ')+c+'</small>':i===1?'　'+a:'')+'</div><strong>'+(i===2?'':i?b:a)+'</strong></div>').join('')}
function setMenu(open){
  menu.hidden=!open;
  toggle.setAttribute('aria-expanded',String(open));
  if(open)menu.querySelector('a').focus();
}
toggle.onclick=()=>setMenu(menu.hidden);
document.addEventListener('click',e=>{
  if(!menu.hidden&&e.target!==toggle)setMenu(false);
});
document.addEventListener('keydown',e=>{
  if(e.key==='Escape'&&!menu.hidden){setMenu(false);toggle.focus()}
});
document.addEventListener('focusin',e=>{
  if(!menu.hidden&&!menu.contains(e.target)&&e.target!==toggle)setMenu(false);
});
function transport(v,box){
box.className='transport';box.innerHTML='<button type="button">재생</button><input aria-label="재생 위치" type="range" value="0" min="0" step="0.01"><span></span>'
const [b,r,t]=box.children,fmt=x=>Math.floor(x/60)+':'+String(Math.floor(x%60)).padStart(2,'0')
function sync(){let d=Number.isFinite(v.duration)?v.duration:0;r.max=d;r.disabled=!d;r.value=v.currentTime;t.textContent=fmt(v.currentTime)+' / '+fmt(d);b.textContent=v.paused?'재생':'정지'}
b.onclick=()=>{if(v.paused)v.play().catch(()=>{t.textContent='재생 불가'});else v.pause()}
r.oninput=()=>{v.currentTime=+r.value}
for(let ev of ['loadedmetadata','timeupdate','play','pause','ended','emptied'])v.addEventListener(ev,sync)
sync()
}
transport(film,document.getElementById('bar'))
let media=[],urls=[]
upload.addEventListener('close',()=>media.forEach(v=>v.pause()))
upload.addEventListener('focusin',()=>film.pause())
files.onchange=()=>{
media.forEach(v=>{v.pause();v.removeAttribute('src');v.load()});media=[]
urls.forEach(u=>URL.revokeObjectURL(u));urls=[];preview.replaceChildren()
for(let f of files.files){
let n=document.createElement('strong');n.textContent=f.name;preview.append(n)
const u=URL.createObjectURL(f);urls.push(u)
if(f.type.startsWith('image')){const img=new Image();img.onerror=()=>img.replaceWith(document.createTextNode('이미지를 읽을 수 없습니다. 다른 파일을 선택하세요.'));img.src=u;img.alt='등록한 이미지 원본';preview.append(img);continue}
const v=document.createElement('video'),panel=document.createElement('div');media.push(v)
panel.innerHTML='<canvas aria-label="경기 화면 미리보기"></canvas><div></div><label class="range">상단 제외<input type="range" min="0" max="40" value="13"><output>13%</output></label><label class="range">하단 제외<input type="range" min="0" max="40" value="19"><output>19%</output></label><small>미리보기에만 적용됩니다. 선수 머리 위 표시나 중앙 메뉴는 남을 수 있습니다.</small>'
preview.append(panel);const [c,bar]=panel.children,ctx=c.getContext('2d'),[a,b]=panel.querySelectorAll('input')
function draw(){
if(!v.videoWidth||v.readyState<2)return
let w=v.videoWidth,h=v.videoHeight,y=Math.ceil(h*a.value/100),ch=h-y-Math.ceil(h*b.value/100)
let cw=Math.min(w,1280),dh=Math.round(ch*cw/w)
if(c.width!==cw||c.height!==dh){c.width=cw;c.height=dh}
ctx.drawImage(v,0,y,w,ch,0,0,cw,dh)
}
for(let x of [a,b])x.oninput=()=>{x.nextElementSibling.textContent=x.value+'%';draw()}
function animate(){draw();if(!v.paused&&!v.ended)requestAnimationFrame(animate)}
v.onplay=()=>{media.forEach(o=>{if(o!==v)o.pause()});animate()};v.onseeked=v.onloadeddata=v.onpause=draw
v.onerror=()=>{panel.textContent='이 브라우저에서 재생할 수 없어요. H.264 MP4 파일을 선택해 주세요.'}
v.playsInline=true;v.muted=true;v.preload='auto';v.src=u;transport(v,bar)
}}
go(1,false,false);switchTab(1)

const actions={
  open:()=>{setMenu(false);(toggle.offsetWidth?toggle:document.getElementById('hamburger')).focus();upload.showModal()}, close:()=>upload.close(),
  goal:()=>go(0,true),goalAgainst:()=>go(1,true),
  team:()=>switchTab(0),player:()=>switchTab(1),training:()=>switchTab(2),
  example:()=>{upload.close();go(1,false)}
}
document.querySelectorAll('[data-action]').forEach(button=>{
  button.addEventListener('click',actions[button.dataset.action])
})
analysis.addEventListener('click',event=>{
  const button=event.target.closest('[data-save]')
  if(button)save(Number(button.dataset.save))
})
