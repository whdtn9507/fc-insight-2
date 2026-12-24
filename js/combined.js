const offlineOCR=()=>Promise.reject(Error('로컬 실행 전용'));
// combined.js | tactics.js의 여러 캡처를 한 검수본으로 구성한다. 승인 전에는 편집본과 저장소를 변경하지 않는다.
import {layout,historyRows,ranked,remember,forget,nameKey,priorityPanel} from './review-tools.js';
import {retryBadges,parseCode,trimMargins} from './badge-ocr.js';
import {panel,decode} from './capture.js';
import {badges,associate} from './badges.js';
import {positions,normalize,prepare} from './lineup.js';
const $=id=>document.getElementById(id);
const say=s=>$('mergeStatus').textContent=s;
const node=(tag,parent,text='')=>{
  const el=document.createElement(tag);el.textContent=text;parent.append(el);return el;
};
function field(parent,title,value,options){
  const label=node('label',parent,title);
  const el=node(options?'select':'input',label);
  if(options){
    el.add(new Option('직접 확인',''));
    options.forEach(([v,t])=>el.add(new Option(t,v)));
  }
  el.value=value??'';
  return el;
}
function crop(parent,source,x,y,w,h){
  const c=node('canvas',parent);c.width=w;c.height=h;
  c.setAttribute('aria-label','캡처 원본 대조');
  c.getContext('2d').drawImage(source,x,y,w,h,0,0,w,h);
}
export function corrections(name,names){
  const a=normalize(name);
  if(a.length<2)return [];
  return [...new Set(names)].filter(s=>{
    const b=normalize(s);
    if(!b||b===a||Math.abs(a.length-b.length)>1)return false;
    let i=0;
    while(a[i]===b[i]&&i<a.length)i++;
    return a.slice(i+Number(a.length>=b.length))===b.slice(i+Number(b.length>=a.length));
  }).slice(0,3);
}
async function readFiles(files,signal){
  if(files.length<2||files.length>4)throw Error('선발 목록과 개인전술을 포함해 2~4장을 선택하세요.');
  const set={};
  for(const file of files){
    if(!/^image\/(png|jpeg|webp)$/.test(file.type)||file.size>24*1024*1024)throw Error('24MB 이하 PNG·JPG·WebP를 사용하세요.');
    const img=await createImageBitmap(file);
    const c=document.createElement('canvas');
    const scale=Math.min(1,1600/Math.max(img.width,img.height));
    c.width=Math.round(img.width*scale);c.height=Math.round(img.height*scale);
    c.getContext('2d').drawImage(img,0,0,c.width,c.height);img.close();
    signal.throwIfAborted();
    let p=panel(c,false);
    if(!p){
      const trimmed=trimMargins(c);
      if(trimmed)p=panel(trimmed,false);
    }
    if(!p){
      if(Math.abs(c.width/c.height-760/530)>.025||set.pitch)throw Error('구분할 수 없는 이미지입니다. 패널 단위로 잘라 주세요.');
      set.pitch=c;continue;
    }
    if(set[p.type])throw Error(p.type+' 이미지가 중복됩니다.');
    set[p.type]=p;
    if(p.type==='개인전술')continue;
    const body=await new Promise(r=>p.atlas.toBlob(r));
    const res=await offlineOCR('local',{method:'POST',body,headers:{'X-FC-OCR':'1'},signal});
    if(!res.ok)throw Error('로컬 판독에 실패했습니다. 다른 판독이 끝난 후 다시 시도하세요.');
    decode(p,(await res.json()).blocks);
  }
  if(!set['선발 목록']||!set.개인전술)throw Error('선발 목록과 개인전술 화면이 모두 필요합니다.');
  const board=set.개인전술.preview;
  set.picks=associate(set['선발 목록'].preview,board,badges(board));
  try{await retryBadges(board,set.picks,signal)}
  catch{signal.throwIfAborted();set.retryFailed=true}
  return set;
}
function render(set,players,names){
  const out=$('mergeRows'),roster=set['선발 목록'],board=set.개인전술.preview;
  const picks=set.picks,history=historyRows();
  if(!picks.length||picks.length>10)throw Error('참여도 배지를 구분하지 못했습니다. 개인전술판 전체를 확인하세요.');
  const ref=node('details',out);
  node('summary',ref,'전체 배치 대조');
  for(const c of [set.pitch,board].filter(Boolean))ref.append(c);
  node('p',out,'선수명과 대상 칸을 검수하세요. 이름표가 비슷한 경우 직접 연결합니다. 빈 값은 기존 입력을 유지합니다. 선수 교체 시 이전 설정은 초기화됩니다.');
  if(picks.length<10||picks.orphans)node('p',out,'필드 선수 '+picks.length+'명 감지 · 미연결 배지 '+(picks.orphans||0)+'개. 배치도에서 누락을 확인하세요.');
  if(set.retryFailed)node('p',out,'추가 코드 판독 실패 · 원본을 직접 대조하세요.');
  const priority=priorityPanel(out);
  const arrange=node('button',out,'포지션 구성으로 전술판 배치');
  arrange.type='button';
  let proposed='';
  const rows=[];
  for(let i=0;i<11;i++){
    const [pos,name,level]=roster.cells.slice(3*i,3*i+3);
    const box=node('fieldset',out);
    node('legend',box,(i+1)+'번 · '+(pos.value||'포지션 확인'));
    crop(box,roster.preview,42,pos.y,404,26);
    const cells=node('div',box);cells.className='panelCells';
    const same=players.map((p,j)=>p.position===pos.value?j:-1).filter(j=>j>=0);
    const byName=players.map((p,j)=>p.name&&normalize(p.name)===normalize(name.value)?j:-1).filter(j=>j>=0);
    const automatic=same.length===1&&(!byName.length||(byName.length===1&&byName[0]===same[0]));
    const target=field(cells,'전술판 칸',automatic?same[0]:'',players.map((p,j)=>[j,(j+1)+' · '+p.position+' '+p.name]));
    const position=field(cells,'포지션',pos.value,positions.map(p=>[p,p]));
    const player=field(cells,'선수명',name.value);
    if(byName.length===1&&!pos.value)node('small',box,'저장된 동일 이름의 포지션 후보 · '+players[byName[0]].position);
    const grade=field(cells,'강화',level.value);
    const learned=ranked(nameKey(name.value),history);
    const choices=new Set([...learned.map(r=>r[0]),...corrections(name.value,names)]);
    priority.add(box,()=>{
      if(!target.value||!position.value||!player.value.trim())return [1,'선수명·포지션·칸 확인'];
      if(rows.some(r=>r.target!==target&&r.target.value===target.value))return [1,'대상 칸 중복'];
      if(choices.size&&player.value===name.value)return [2,'이름 교정 후보 있음'];
      return !grade.value?[2,'강화 미확인']:[3,'선발 입력 대조'];
    });
    for(const suggested of choices){
      const count=learned.find(r=>r[0]===suggested)?.[1];
      const btn=node('button',box,(count?'교정 '+count+'회 · ':'저장 이름 후보 · ')+suggested);
      btn.type='button';btn.onclick=()=>{player.value=suggested;player.dispatchEvent(new Event('input',{bubbles:true}))};
    }
    rows.push({target,position,player,grade,raw:name.value});
  }
  arrange.onclick=()=>{
    const shape=layout(rows.map(r=>r.position.value));
    if(!shape){say('포지션이 비어 있거나 지원 구성과 다릅니다. 각 칸을 직접 선택하세요.');return}
    if(!confirm(shape.name+' 배치로 대상 칸을 다시 지정할까요? 실제 변경은 일괄 반영 때 진행됩니다.'))return;
    proposed=shape.name;
    const sorted=[...shape.slots].sort((a,b)=>a-b);
    rows.forEach((r,i)=>r.target.value=sorted.indexOf(shape.slots[i]));
    say(proposed+' 배치 선택 · 기존 선수 교체와 훈련 초기화 여부를 확인하세요.');
    priority.update();
  };
  node('h3',out,'개인전술 연결');
  node('p',out,'원본과 연결 선수를 대조하세요. 가려진 숫자와 코드는 직접 입력하거나 비워 두세요. 코드는 메모로만 저장됩니다.');
  const links=picks.map(p=>{
    const box=node('fieldset',out);
    node('legend',box,p.index==null?'연결 보류':'이름표 일치 후보');
    crop(box,board,p.x-63,p.y-70,126,121);
    if(p.pending)node('p',box,'판독 보류 배지 '+p.pending+'개');
    const cells=node('div',box);cells.className='panelCells';
    const player=field(cells,'연결 선수',p.index,rows.map((r,j)=>[j,(j+1)+' · '+r.player.value]));
    if(p.index==null&&p.suggestion!=null)node('small',box,'비슷한 이름표 · '+(p.suggestion+1)+'번 (직접 확인)');
    rows.forEach((r,j)=>r.player.addEventListener('input',()=>player.options[j+1].text=(j+1)+' · '+r.player.value));
    const opts=['1','2','3'].map(v=>[v,v]);
    const attack=field(cells,'공격',p.attack,opts),defense=field(cells,'수비',p.defense,opts);
    const orders=field(cells,'개인 지시',p.codes.join(' '));
    const extra=p.unclear.map(b=>{
      crop(box,board,b.x,b.y,b.width,b.height);
      const input=field(box,'보류 배지 · 코드 직접 확인','');
      const learned=ranked(b.key,history);
      for(const code of new Set([...learned.map(r=>r[0]),b.candidate].filter(Boolean))){
        const button=node('button',box,(learned.some(r=>r[0]===code)?'교정 이력':'재판독')+' 후보 · '+code);
        button.type='button';button.onclick=()=>{input.value=code;priority.update()};
      }
      return {input,key:b.key};
    });
    priority.add(box,()=>{
      if(!player.value)return [1,'연결 선수 미지정'];
      if(links.some(l=>l.player!==player&&l.player.value===player.value))return [1,'같은 선수 중복'];
      if(p.overlap)return [1,'중첩 · 원본에서 직접 대조'];
      if(extra.some(r=>!parseCode(r.input.value)))return [1,'미확인 배지'];
      if(!attack.value||!defense.value)return [2,'참여도 일부 미확인'];
      return p.index!==Number(player.value)?[2,'직접 연결']:[3,'이름표와 참여도 대조'];
    });
    return {player,attack,defense,orders,extra};
  });
  const team=[];
  if(set.팀전술){
    const t=set.팀전술;
    const box=node('fieldset',out);node('legend',box,'팀전술 · 기존 팀전술 항목 교체');
    box.append(t.preview);
    priority.add(box,()=>team.some(r=>!r.input.value.trim())?[2,'팀전술 빈 항목']:[3,'팀전술 원본 확인']);
    const items=[...t.cells,...t.bars];
    for(const [key,ids] of [['back',[0,4,5]],['front',[1,2,6,7]],['set',[8,9,3]]]){
      for(const i of ids)team.push({key,label:items[i].label,input:field(box,items[i].label,items[i].value)});
    }
  }
  priority.update();
  function collect(){
    priority.all();
    const pairs=[];
    const edits=rows.map((r,i)=>{
      if(!r.target.value||!r.position.value||!r.player.value.trim())throw Error((i+1)+'번 선수명·포지션·대상 칸을 확인하세요.');
      return {target:Number(r.target.value),values:{position:r.position.value,name:r.player.value.trim(),level:r.grade.value.trim()}};
    });
    rows.forEach((r,i)=>{
      const {target,values}=edits[i];
      if(r.raw&&r.raw!==values.name)pairs.push({target,from:nameKey(r.raw),to:values.name});
    });
    const seen=new Set();
    for(const l of links){
      if(!l.player.value)throw Error('연결 보류된 개인전술의 선수를 선택하세요.');
      const v=edits[Number(l.player.value)].values;
      if(seen.has(v)||v.position==='GK')throw Error('개인전술 연결 중복 또는 GK 연결을 확인하세요.');
      const orders=[l.orders.value.trim()];
      for(const {input,key} of l.extra){
        if(!input.value.trim())continue;
        const code=parseCode(input.value);
        if(!code)throw Error('보류 코드는 영문 2~4자와 숫자 한 자리로 입력하세요.');
        if(orders.join(' ').split(/\s+/).includes(code))throw Error('코드가 중복됩니다.');
        orders.push(code);
        pairs.push({target:edits[Number(l.player.value)].target,from:key,to:code});
      }
      seen.add(v);Object.assign(v,{attack:l.attack.value,defense:l.defense.value,orders:orders.join(' ').trim()});
    }
    const changes={};
    for(const {key,label,input} of team){
      if(input.value.trim())changes[key]=[changes[key],label+' '+input.value.trim()].filter(Boolean).join(' · ');
      if(changes[key]?.length>$(key).maxLength)throw Error('팀전술 내용이 너무 깁니다.');
    }
    const result=prepare(players,edits);
    if(proposed){
      const shape=layout(edits.map(e=>e.values.position));
      if(shape?.name!==proposed)throw Error('포지션이 바뀌었습니다. 배치를 다시 선택하세요.');
      edits.forEach((e,i)=>result.next[e.target].slot=shape.slots[i]);
      result.warnings.unshift(proposed+' 전술판 재배치');
    }
    return {...result,changes,pairs};
  }
  return collect;
}
export function setupCombined(read,history,commit){
  let request,collect,snapshot,pending=[];
  $('forgetCorrections').onclick=()=>{
    if(!confirm('이 브라우저의 교정 이력을 지울까요? 저장한 전술은 유지됩니다.'))return;
    try{forget();pending=[];clear();say('교정 이력을 지웠습니다.')}
    catch{say('브라우저 저장 권한을 확인하세요.')}
  };
  const state=()=>JSON.stringify([read(),...['rule','back','front','set'].map(k=>$(k).value)]);
  function clear(){
    request?.abort();collect=null;$('mergeRows').replaceChildren();$('mergeApply').disabled=true;
    $('mergeRead').disabled=false;say('');
  }
  $('mergeFiles').onchange=clear;
  $('mergeRows').oninput=()=>say('수정한 값과 연결 선수를 다시 확인하세요.');
  $('mergeReset').onclick=()=>{clear();$('mergeFiles').value=''};
  $('ocr').addEventListener('clear-ocr',()=> $('mergeReset').click());
  $('mergeRead').onclick=async()=>{
    if(collect&&!confirm('검수 중인 값을 버리고 다시 읽을까요?'))return;
    clear();request=new AbortController();
    const {signal}=request;
    $('mergeRead').disabled=true;say('이 PC에서 화면을 분리하고 있습니다…');
    try{
      const set=await readFiles([...$('mergeFiles').files],signal);
      if(signal.aborted)return;
      snapshot=state();
      collect=render(set,read(),history().flatMap(v=>v.players.map(p=>p.name)));
      $('mergeApply').disabled=false;
      say('선발 11명 · 원본과 대조한 뒤 일괄 반영하세요.');
    }catch(e){if(!signal.aborted)say(e.message)}
    finally{if(!signal.aborted)$('mergeRead').disabled=false}
  };
  $('mergeApply').onclick=()=>{
    try{
      if(state()!==snapshot)throw Error('전술판이 변경되었습니다. 다시 판독하세요.');
      const {next,warnings,changes,pairs}=collect();
      const summary=next.map(p=>[p.position,p.name,(p.attack||'–')+'/'+(p.defense||'–'),p.orders].join(' '));
      if(!confirm([...summary,...warnings,...Object.values(changes),'11명을 전술판에 반영할까요? 새 버전 저장 전에는 기록되지 않습니다.'].join('\n')))return;
      commit(next);
      pending=$('keepCorrections').checked?pairs:[];
      for(const [key,value] of Object.entries(changes)){
        $(key).value=value;
        $(key).dispatchEvent(new Event('input',{bubbles:true}));
      }
      clear();$('mergeFiles').value='';say('11명 반영 완료 · 스쿼드와 버전 이름을 확인하고 새 버전으로 저장하세요.');
    }catch(e){say(e.message)}
  };
  return {
    reset(){pending=[]},
    saved(version){
      if(!$('keepCorrections').checked)return true;
      return remember(pending.filter(({from,to,target})=>{
        const p=version.players[target];
        return from.startsWith('name:')?p.name===to:p.orders.split(/\s+/).includes(to);
      }).map(({from,to})=>({from,to})));
    }
  };
}
