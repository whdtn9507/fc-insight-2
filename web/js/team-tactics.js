// team-tactics.js | tactics.html의 팀 전술 막대. 저장 값은 기존 글 칸(back·front·set)이며, 막대는 그 글의 해당 항목만 읽고 바꾼다.
// 주의: 항목으로 읽히지 않는 글은 지우지 않는다. 글 형식은 캡처 판독(combined.js·capture-view.js)과 같다.
// options는 게임 화면에서 확인한 이름만 넣는다. complete가 없는 목록은 일부만 확인해 직접 입력을 함께 둔다.
export const items=[
  {key:'back',label:'수비 스타일',options:['후퇴','밸런스','볼 터치 실수 시 압박','공 뺏긴 직후 압박','지속적인 압박'],complete:true},
  {key:'back',label:'수비 폭',title:'폭',alias:'폭',max:10},
  {key:'back',label:'깊이',max:10},
  {key:'front',label:'빌드업 플레이',options:['밸런스']},
  {key:'front',label:'기회 만들기',options:['밸런스','긴 패스']},
  {key:'front',label:'공격 폭',title:'폭',alias:'폭',max:10},
  {key:'front',label:'박스 안쪽 선수',max:10},
  {key:'set',label:'코너킥',max:5},
  {key:'set',label:'프리킥',max:5},
  {key:'set',label:'팀 성향',max:7,middle:4}
];
const separator=/(\s*·\s*|\r?\n)/;
const pattern=item=>new RegExp('^\\s*(?:'+[item.label,item.alias].filter(Boolean).map(s=>s.replaceAll(' ','\\s*')).join('|')+')\\s*[:：]?\\s*(\\S.*?)\\s*$');
// 팀 성향은 가운데 이름(보통)만 확인했다. 나머지 단계 이름은 추측하지 않고 위치로 적는다.
export function show(item,value){
  if(!item.max)return value;
  if(!value)return '';
  return item.middle?(value===item.middle?'보통':value+'/'+item.max+'단계'):String(value);
}
function parse(item,part){
  const raw=part.match(pattern(item))?.[1];
  if(!raw)return null;
  // 캡처 판독은 띄어쓰기가 다를 수 있어 같은 이름으로 맞춘다.
  if(!item.max)return item.options.find(o=>o.replaceAll(' ','')===raw.replace(/\s/g,''))??(raw.length<=24?raw:null);
  for(let n=1;n<=item.max;n++)if(show(item,n)===raw)return n;
  return null;
}
export function readItem(text,item){
  for(const part of text.split(separator)){
    const value=parse(item,part);
    if(value!==null)return value;
  }
  return item.max?0:'';
}
export function writeItem(text,item,value){
  const parts=text.split(separator),own=items.filter(i=>i.key===item.key);
  const next=value?item.label+' '+show(item,value):null;
  const hits=parts.flatMap((p,i)=>parse(item,p)!==null?[i]:[]);
  if(next&&hits.length){
    for(const i of hits)parts[i]=next;
    return parts.join('');
  }
  if(!next){
    for(const i of hits.reverse())parts.splice(i?i-1:0,2);
    return parts.join('');
  }
  // 게임 화면 순서를 지켜 끼워 넣고, 자유 메모는 아래 줄에 남긴다.
  const order=p=>own.findIndex(i=>parse(i,p)!==null),mine=own.indexOf(item);
  const before=parts.findLastIndex(p=>{const n=order(p);return n!==-1&&n<mine});
  if(before!==-1){parts.splice(before+1,0,' · ',next);return parts.join('')}
  const after=parts.findIndex(p=>order(p)>mine);
  if(after!==-1){parts.splice(after,0,next,' · ');return parts.join('')}
  return text.trim()?next+'\n'+text:next;
}
export function setupTeam(root,report){
  const field=key=>document.getElementById(key);
  const rows=[];
  function change(item,value){
    const node=field(item.key),text=writeItem(node.value,item,value);
    if(text.length>node.maxLength){report('팀 전술 글이 너무 깁니다. 직접 입력한 글을 줄여 주세요.');sync();return}
    if(text===node.value)return;
    node.value=text;
    node.dispatchEvent(new Event('input',{bubbles:true}));
  }
  const make=(tag,name,parent)=>{const n=document.createElement(tag);if(name)n.className=name;parent?.append(n);return n};
  const names={back:'수비',front:'공격'};
  let group;
  for(const item of items){
    if(names[item.key]&&group?.dataset.key!==item.key){
      group=make('div','teamGroup',root);group.dataset.key=item.key;
      make('h3','',group).textContent=names[item.key];
    }
    if(item.middle){group=make('div','teamGroup',root);make('h3','',group).textContent=item.label}
    const row=make('div','teamRow',group),title=item.title??item.label;
    if(!item.max){
      const label=make('label','',row),select=make('select',''),input=make('input','');
      label.append(title,select);
      select.id='team-'+items.indexOf(item);
      select.add(new Option('미입력',''));
      for(const name of item.options)select.add(new Option(name,name));
      // 목록에 없는 저장 값도 지우지 않고 그대로 보여 준다.
      const other=new Option('','other');
      if(!item.complete){
        select.add(new Option('직접 입력…','custom'));
        row.append(input);
        input.hidden=true;input.maxLength=24;input.placeholder='게임 화면의 이름';input.setAttribute('aria-label',item.label+' 직접 입력');
        input.oninput=()=>change(item,input.value.replace(/[·\r\n]/g,' ').trim());
        input.onkeydown=e=>{if(e.key==='Enter'&&!e.isComposing)e.preventDefault()};
        input.onblur=()=>sync();
      }
      select.onchange=()=>{
        if(select.value==='custom'){input.hidden=false;input.value='';input.focus();return}
        if(select.value!=='other')change(item,select.value);
      };
      rows.push(()=>{
        if(document.activeElement===input)return;
        const value=readItem(field(item.key).value,item),known=!value||item.options.includes(value);
        input.hidden=true;
        if(known)other.remove();
        else{other.textContent=value;select.add(other,1)}
        select.value=known?value:'other';
      });
      continue;
    }
    row.classList.toggle('dots',!!item.middle);
    let value=0;
    const set=n=>change(item,Math.max(0,Math.min(item.max,n)));
    const name=make('span','teamName',row);
    name.textContent=item.middle?'':title;
    const arrow=(text,help,step)=>{
      const b=make('button','teamArrow',row);
      b.type='button';b.textContent=text;b.setAttribute('aria-label',item.label+' '+help);
      b.onclick=()=>set(!value&&item.middle?item.middle:value+step);
      return b;
    };
    const less=arrow('◀',item.middle?'왼쪽으로':'줄이기',-1),out=make('output','',row),more=arrow('▶',item.middle?'오른쪽으로':'늘리기',1);
    const bar=make('div','teamBar',row);
    bar.id='team-'+items.indexOf(item);
    bar.tabIndex=0;bar.setAttribute('role','slider');bar.setAttribute('aria-label',item.label);
    bar.setAttribute('aria-valuemin',0);bar.setAttribute('aria-valuemax',item.max);
    for(let i=0;i<item.max;i++)make('span','',bar);
    const at=e=>{const r=bar.getBoundingClientRect();return Math.max(1,Math.ceil((e.clientX-r.left)/r.width*item.max))};
    // 세로 스크롤 중에는 값이 바뀌지 않도록 가로로 움직이거나 눌렀을 때만 반영한다.
    let start=null;
    bar.onpointerdown=e=>{if(e.button)return;start=e.clientX;bar.setPointerCapture(e.pointerId)};
    bar.onpointermove=e=>{if(start!==null&&Math.abs(e.clientX-start)>6)set(at(e))};
    bar.onpointerup=bar.onpointercancel=()=>{start=null};
    bar.onclick=e=>set(at(e));
    bar.onkeydown=e=>{
      const n={ArrowLeft:value-1,ArrowDown:value-1,ArrowRight:value+1,ArrowUp:value+1,Home:0,End:item.max,Delete:0,Backspace:0}[e.key];
      if(n===undefined)return;
      e.preventDefault();set(n);
    };
    rows.push(()=>{
      value=readItem(field(item.key).value,item);
      const text=show(item,value)||'미입력';
      out.textContent=value||item.middle?text:'–';
      bar.setAttribute('aria-valuenow',value);bar.setAttribute('aria-valuetext',text);
      [...bar.children].forEach((s,i)=>s.classList.toggle('on',item.middle?i+1===value:i<value));
      less.disabled=!value;more.disabled=value===item.max;
    });
  }
  function sync(){for(const update of rows)update()}
  for(const key of new Set(items.map(i=>i.key)))field(key).addEventListener('input',sync);
  sync();
  return sync;
}
