// capture-view.js | 인식한 셀과 원본을 나란히 표시한다. 실제 입력은 기존 검수 단계를 거친다.
const $=id=>document.getElementById(id);
export function showPanel(p,root){
  const host=$('panelReview');
  host.replaceChildren();
  const title=document.createElement('h3');
  title.textContent=p.type+' · 원본 대조';
  const help=document.createElement('p');
  help.textContent={
    '선발 목록':'선수명·포지션·강화만 확인하세요. 시즌, 급여, 능력치는 가져오지 않습니다.',
    '팀전술':'막대와 문자 값을 대조하세요. 비운 항목은 전달하지 않습니다.',
    '개인전술':'오른쪽 지시 목록입니다. 선수와 참여도는 추정하지 않습니다. 전술판에서 해당 선수를 먼저 선택하세요.',
    '경기 목록':'한 경기 복기는 아래 선택 버튼을, 여러 경기 등록은 점수 목록 아래의 등록 영역을 사용하세요.'
  }[p.type];
  host.append(title,help);
  function button(parent,text,fn){
    const b=document.createElement('button');
    b.type='button';b.textContent=text;b.onclick=fn;parent.append(b);
  }
  function set(k,v){
    const el=$('candidate-'+k);
    el.value=v;el.dispatchEvent(new Event('input',{bubbles:true}));
  }
  function field(parent,c){
    const label=document.createElement('label'),canvas=document.createElement('canvas');
    canvas.width=c.w*2;canvas.height=c.h*2;canvas.className='originalRow';
    canvas.getContext('2d').drawImage(p.preview,c.x,c.y,c.w,c.h,0,0,canvas.width,canvas.height);
    const input=document.createElement('input');
    input.value=c.value;input.placeholder='직접 확인';input.autocomplete='off';
    label.append(c.label,canvas,input);parent.append(label);
    return ()=>input.value.trim();
  }
  const n={'선발 목록':3,'개인전술':2}[p.type]||1;
  const rows=[];
  for(let i=0;i<p.cells.length;i+=n){
    const row=document.createElement('div');row.className='panelCells';host.append(row);
    const fields=p.cells.slice(i,i+n).map(c=>field(row,c));
    rows.push(()=>fields.map(f=>f()));
    if(p.type==='경기 목록')button(row,(i+1)+'번째 경기 선택',()=>{
      const score=fields[0]().match(/^(\d{1,2})\s*-\s*(\d{1,2})$/);
      if(!score){help.textContent='두 점수를 숫자-숫자로 입력하세요.';return}
      $('candidate-left').dataset.origin=p.hash+':'+i;
      set('left',score[1]);set('right',score[2]);$('side').value='';
      help.textContent=(i+1)+'번째 경기 선택 · 내 팀 방향을 확인하세요.';$('side').focus();
    });
  }
  if(p.type==='경기 목록')return;
  const bars=p.bars.map(b=>field(host,{...b,x:195,y:b.y-13,w:363,h:26}));
  button(host,'검수한 값으로 후보 다시 채우기',()=>{
    const values=rows.map(read=>read());
    if(p.type==='선발 목록'){
      const lines=values.map(([pos,name,level])=>[pos&&'포지션: '+pos,name&&'선수명: '+name,level&&'강화: '+level].filter(Boolean).join(' | ')).filter(Boolean);
      root.dispatchEvent(new CustomEvent('lineup-read',{detail:{lines}}));
      $('lineup').open=true;$('lineup').querySelector('summary').focus();return;
    }
    if(p.type==='개인전술')set('orders',values.map(v=>v.filter(Boolean).join(' ')).filter(Boolean).join('\n'));
    else{
      const all=[...values.map(v=>v[0]),...bars.map(f=>f())];
      const items=[...p.cells,...p.bars];
      const join=ids=>ids.filter(i=>all[i]).map(i=>items[i].label+' '+all[i]).join(' · ');
      set('back',join([0,4,5]));set('front',join([1,2,6,7]));set('set',join([8,9,3]));
    }
    $('candidate-'+(p.type==='개인전술'?'orders':'back')).focus();
  });
}
