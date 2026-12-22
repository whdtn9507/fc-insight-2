// navigation.js | 공통 헤더의 기존 링크를 모바일 대화상자에 재사용한다. 이동 시 폼 저장 경고를 유지한다.
const header=document.querySelector('header');
const trigger=document.createElement('button');
trigger.id='hamburger';
trigger.type='button';
trigger.setAttribute('aria-label','전체 메뉴 열기');
trigger.setAttribute('aria-expanded','false');
trigger.setAttribute('aria-controls','mobileMenu');
trigger.setAttribute('aria-haspopup','dialog');
trigger.append(document.createElement('span'));
header.append(trigger);
const menu=document.createElement('dialog');
menu.id='mobileMenu';
menu.setAttribute('aria-label','전체 메뉴');
const close=document.createElement('button');
close.type='button';close.textContent='닫기　×';close.autofocus=true;
const nav=header.querySelector('nav').cloneNode(true);
nav.setAttribute('aria-label','전체 메뉴');
const extra=document.createElement('div');
function link(text,href){
  const a=document.createElement('a');a.href=href;a.textContent=text;extra.append(a);
}
link('성장 리포트','growth.html');
link('맞춤 플레이 추천','coach.html');
link('예시 경기 분석','index.html#match');
link('예시 전술과 훈련','index.html#tactics');
link('개인 기록 백업 및 복구','review.html#backup');
const preview=document.querySelector('#menu [data-action=open]');
if(preview){
  const button=document.createElement('button');
  button.type='button';button.textContent='자료 미리보기';
  button.onclick=()=>{menu.close();preview.click()};
  extra.append(button);
}
menu.append(close,nav,extra);
document.body.append(menu);
trigger.onclick=()=>{
  document.getElementById('menu')?.setAttribute('hidden','');
  document.getElementById('toggle')?.setAttribute('aria-expanded','false');
  menu.showModal();trigger.setAttribute('aria-expanded','true');
};
menu.onclick=e=>{if(e.target===close||e.target.closest('a'))menu.close()};
menu.onclose=()=>trigger.setAttribute('aria-expanded','false');
function showBackup(){
  const backup=document.getElementById('backup');
  if(location.hash==='#backup'&&backup){backup.open=true;backup.scrollIntoView()}
}
window.addEventListener('hashchange',showBackup);
showBackup();
matchMedia('(max-width:800px)').onchange=e=>{if(!e.matches)menu.close()};
