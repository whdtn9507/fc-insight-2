// navigation.js | 전체 화면의 메뉴와 대시보드 진입. HTML의 닫힌 메뉴에 하위 항목을 채운다.
// 상위 메뉴 이름을 바꾸면 10개 HTML의 header도 함께 고친다. tests/head.mjs가 일치 여부를 검사한다.
const header=document.querySelector('header'),nav=header.querySelector('nav');
const groups=[
 ['서비스 소개',[['서비스 소개','index.html#intro'],['이용 방법','index.html#how'],['간편 진단','index.html#try'],['주요 기능','index.html#features'],['자주 묻는 질문','index.html#faq']]],
 ['플레이 코칭',[['맞춤 전술 찾기','profile.html',['coach.html']],['내 전술','tactics.html'],['조작법','skills.html']],['example.html']],
 ['경기 분석',[['경기 기록','review.html'],['분석 리포트','analysis.html',['growth.html']]]]
];
// 메뉴 항목의 세 번째 값은 화면 위 탭으로 묶인 주소, 묶음의 세 번째 값은 메뉴에 없지만 같은 묶음인 주소다.
// 화면 끝의 다음 단계. 진단 → 추천 → 전술 → 경기 기록 → 분석 순서로 잇는다.
const nextSteps={
 'profile.html':['진단을 저장했다면 나에게 맞는 플레이를 비교해 보세요.','맞춤 추천 보기','coach.html'],
 'coach.html':['추천을 저장했다면 선수와 배치를 확인하세요.','내 전술 확인하기','tactics.html'],
 'tactics.html':['전술을 저장했다면 경기 결과를 남겨 보세요.','경기 기록하기','review.html'],
 'skills.html':['경기에서 써 봤다면 결과를 남겨 보세요.','경기 기록하기','review.html'],
 'review.html':['기록이 쌓이면 전술별 결과를 비교할 수 있어요.','분석 리포트 보기','analysis.html'],
 'analysis.html':['바꾸고 싶은 점을 찾았다면 새 플레이를 골라 보세요.','맞춤 추천 보기','coach.html'],
 'growth.html':['바꾸고 싶은 점을 찾았다면 새 플레이를 골라 보세요.','맞춤 추천 보기','coach.html']
};
const page=location.pathname.split('/').pop()||'index.html';
function element(tag,text=''){const n=document.createElement(tag);n.textContent=text;return n}
function link(text,url,pages=[]){
  const a=element('a',text);a.href=url;
  if(url===page)a.setAttribute('aria-current','page');
  else if(pages.includes(page))a.setAttribute('aria-current','true');
  return a;
}
const dash=header.querySelector('.dashLink'),trigger=header.querySelector('#hamburger');
const dialog=element('dialog'),close=element('button','닫기　×'),mobile=element('nav');
dialog.id='mobileMenu';dialog.setAttribute('aria-label','전체 메뉴');close.autofocus=true;
dialog.append(close,mobile,dash.cloneNode(true));document.body.append(dialog);
const preview=document.querySelector('#menu [data-action=open]');
if(preview){
  const button=element('button','자료 미리보기');dialog.append(button);
  button.onclick=()=>{dialog.close();preview.click()};
}
function build(root,small){
  root.replaceChildren();root.setAttribute('aria-label','주요 메뉴');
  let timer;
  for(const [name,items,others=[]] of groups){
    const group=element('div'),button=element('button',name),panel=element('div');
    group.className='navGroup';panel.className='navPanel';panel.hidden=true;
    panel.id=(small?'mobile':'desktop')+root.children.length;
    button.setAttribute('aria-controls',panel.id);button.setAttribute('aria-expanded','false');
    for(const [text,url,pages] of items)panel.append(link(text,url,pages));
    group.append(button,panel);root.append(group);
    if(others.includes(page)||items.some(([,url,pages=[]])=>url===page||pages.includes(page)))group.classList.add('current');
    let hovered=false;
    function toggle(open){
      clearTimeout(timer);
      for(const other of root.children){
        const active=open&&other===group;
        other.firstChild.setAttribute('aria-expanded',String(active));other.lastChild.hidden=!active;
      }
    }
    button.onclick=e=>{toggle(panel.hidden||(hovered&&e.detail>0));hovered=false};
    if(!small){
      group.onpointerenter=e=>{
        if(e.pointerType==='mouse'&&!root.contains(document.activeElement)){hovered=true;toggle(true)}
      };
      group.onpointerleave=()=>{hovered=false;if(!group.contains(document.activeElement))timer=setTimeout(()=>toggle(false),160)};
      group.onkeydown=e=>{
        if(e.key==='Escape'){toggle(false);button.focus();return}
        if(!['ArrowDown','ArrowUp','ArrowLeft','ArrowRight'].includes(e.key))return;
        e.preventDefault();
        const down=['ArrowDown','ArrowRight'].includes(e.key);
        const horizontal=['ArrowLeft','ArrowRight'].includes(e.key);
        const choices=horizontal?[...root.querySelectorAll('button')]:[...panel.children];
        const i=choices.indexOf(e.target);
        toggle(!horizontal);choices[i<0?(down?0:choices.length-1):(i+(down?1:-1)+choices.length)%choices.length].focus();
      };
    }else if(group.classList.contains('current'))toggle(true);
  }
  if(!small){
    const hide=()=>{clearTimeout(timer);for(const g of root.children){g.lastChild.hidden=true;g.firstChild.setAttribute('aria-expanded','false')}};
    document.addEventListener('click',e=>{if(!root.contains(e.target)||e.target.closest('a'))hide()});
    root.onfocusout=e=>{if(e.relatedTarget&&!root.contains(e.relatedTarget))hide()};
    document.addEventListener('keydown',e=>{if(e.key==='Escape')hide()});
  }
}
build(nav,false);build(mobile,true);
const next=nextSteps[page];
if(next){
  const box=element('div'),go=link(next[1]+' →',next[2]);
  box.className='nextStep';go.className='pill';
  box.append(element('p',next[0]),go);document.querySelector('main').append(box);
}
// 홈은 자체 하단 메뉴에 백업 링크가 있다. 나머지 화면은 여기서 같은 위치에 넣는다.
if(!document.body.classList.contains('landing')){
  let foot=document.querySelector('body>footer');
  if(!foot){foot=element('footer');document.querySelector('main').after(foot)}
  const save=link('백업 및 복원','review.html#backup');save.className='footBackup';
  if(foot.textContent.trim())save.classList.add('apart');foot.append(save);
}
trigger.onclick=()=>{dialog.showModal();trigger.setAttribute('aria-expanded','true')};
dialog.onclick=e=>{if(e.target===close||e.target.closest('a'))dialog.close()};
dialog.onclose=()=>trigger.setAttribute('aria-expanded','false');
matchMedia('(max-width:900px)').onchange=e=>{if(!e.matches)dialog.close()};
function backup(){
  const b=document.getElementById('backup');
  if(b&&location.hash==='#backup'){b.open=true;b.scrollIntoView()}
}
window.addEventListener('hashchange',backup);backup();
