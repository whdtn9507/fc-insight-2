// keymap.js | skills.js에서 선택한 일반 조작·개인기의 키와 패드 버튼 위치 표시. 순서·유지 조건은 원문을 그대로 읽는다.
// 조작 종류를 바꾸면 해당 목록에 포함된 키만 강조한다.
const rows=[
 'Esc _:1 F1 F2 F3 F4 _:.5 F5 F6 F7 F8 _:.5 F9 F10 F11 F12',
 '` 1 2 3 4 5 6 7 8 9 0 - = Backspace:2',
 'Tab:1.5 Q W E R T Y U I O P [ ] \\:1.5',
 'Caps:1.75 A S D F G H J K L ; \' Enter:2.25',
 'Shift:2.25 Z X C V B N M , . / Shift:2.75',
 'Ctrl:1.25 Win:1.25 Alt:1.25 Space:6.25 Alt:1.25 Win:1.25 Menu:1.25 Ctrl:1.25'
];
const nav=['PrtSc ScrLk Pause','Ins Home PgUp','Del End PgDn','_ _ _','_ ↑ _','← ↓ →'];
const pad=['_ _ _ _','Num / * -','7 8 9 +','4 5 6 _','1 2 3 Enter','0:2 . _'];
const root=document.querySelector('#keyboard');
for(const [i,layout] of [rows,nav,pad].entries()){
  const part=document.createElement('div');
  part.className=['letters','arrows','numpad'][i];
  for(const line of layout){
    const row=document.createElement('div');
    for(const token of line.split(' ')){
      const [name,width]=token.split(':');
      const cap=document.createElement('span');
      cap.style.flex=width||'1';
      if(name!=='_'){
        cap.textContent=name;
        cap.dataset.key=name;
        if(name.length>2)cap.className='legend';
      }
      row.append(cap);
    }
    part.append(row);
  }
  root.append(part);
}
function keysFor(command){
  const keys=new Set(command.match(/\b(?:Shift|[A-Z])\b/g)||[]);
  if(command.includes('`'))keys.add('`');
  const any=/방향(?! 없이)/.test(command);
  for(const [key,re] of [['↑',/[↑↖↗]/],['↓',/[↓↙↘]/],['←',/[←↖↙]/],['→',/[→↗↘]/]]){
    if(any||re.test(command))keys.add(key);
  }
  return keys;
}

const caps=root.querySelectorAll('[data-key]');
export function renderKeys(control,device,controls){
  const available=new Set(controls.flatMap(c=>[...keysFor(c.keyboard)]));
  for(const cap of caps)cap.classList.toggle('available',available.has(cap.dataset.key));
  const command=control?.[device]||'';
  root.hidden=device!=='keyboard';
  const pad=document.querySelector('#pad');
  pad.hidden=device!=='gamepad';
  const buttons=new Set(command.match(/\b(?:L[STB]|R[STB]|[ABXY])\b/g)||[]);
  if(command.includes('방향')&&!command.includes('방향 없이')&&!buttons.has('RS'))buttons.add('LS');
  for(const button of pad.querySelectorAll('[data-pad]'))button.classList.toggle('lit',buttons.has(button.dataset.pad));
  document.querySelector('#activeSkill').textContent=control?.name||'기술을 선택하세요';
  document.querySelector('#binding').textContent=command;
  const keys=keysFor(command);
  for(const cap of caps)cap.classList.toggle('lit',keys.has(cap.dataset.key));
}
