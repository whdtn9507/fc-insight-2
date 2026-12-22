// navigation.js | 전체 화면의 메뉴와 대시보드 진입. 기존 자료 메뉴·백업 링크를 보존한다.
const header=document.querySelector('header'),nav=header.querySelector('nav');
const groups=[
 ['서비스 소개',[['서비스 소개','index.html#intro'],['이용 방법','index.html#how'],['간편 진단','index.html#try'],['주요 기능','index.html#features'],['자주 묻는 질문','index.html#faq']]],
 ['플레이 코칭',[['플레이 진단','profile.html'],['맞춤 전술 추천','coach.html'],['내 전술','tactics.html'],['조작법','skills.html']]],
 ['경기 분석',[['경기 복기','review.html'],['내 기록','review.html#history'],['누적 경기 분석','analysis.html'],['성장 리포트','growth.html'],['백업 및 복원','review.html#backup']]]
];
const page=location.pathname.split('/').pop()||'index.html';
function element(tag,text=''){const n=document.createElement(tag);n.textContent=text;return n}
function link(text,url){
  const a=element('a',text);a.href=url;
  if(url===page)a.setAttribute('aria-current','page');
  return a;
}
for(const logo of document.querySelectorAll('.brand')){
  logo.replaceChildren(element('b',''),document.createTextNode('FC INSIGHT'));
  logo.href='index.html';
}
header.classList.add('global');
const dash=link('대시보드','dashboard.html');dash.className='dashLink';
const trigger=element('button');trigger.id='hamburger';trigger.append(element('span'));
trigger.setAttribute('aria-label','전체 메뉴 열기');trigger.setAttribute('aria-expanded','false');
trigger.setAttribute('aria-controls','mobileMenu');trigger.setAttribute('aria-haspopup','dialog');
header.append(dash,trigger);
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
  for(const [name,items] of groups){
    const group=element('div'),button=element('button',name),panel=element('div');
    group.className='navGroup';panel.className='navPanel';panel.hidden=true;
    panel.id=(small?'mobile':'desktop')+root.children.length;
    button.setAttribute('aria-controls',panel.id);button.setAttribute('aria-expanded','false');
    for(const [text,url] of items)panel.append(link(text,url));
    group.append(button,panel);root.append(group);
    if(items.some(([,url])=>url===page))group.classList.add('current');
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
trigger.onclick=()=>{dialog.showModal();trigger.setAttribute('aria-expanded','true')};
dialog.onclick=e=>{if(e.target===close||e.target.closest('a'))dialog.close()};
dialog.onclose=()=>trigger.setAttribute('aria-expanded','false');
matchMedia('(max-width:900px)').onchange=e=>{if(!e.matches)dialog.close()};
function backup(){
  const b=document.getElementById('backup');
  if(b&&location.hash==='#backup'){b.open=true;b.scrollIntoView()}
}
window.addEventListener('hashchange',backup);backup();
