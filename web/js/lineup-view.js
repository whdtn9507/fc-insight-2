// lineup-view.js | tactics.html의 선발 검수. lineup.js의 후보만 표시하며 사용자 확인 전에는 전술판을 바꾸지 않는다.
import {matchLines,prepare} from './lineup.js';
const $=id=>document.getElementById(id);
export function setupLineup(read,commit){
  const root=$('ocr'),text=$('lineupText'),list=$('lineupRows');
  const say=s=>$('lineupStatus').textContent=s;
  let sampleFor,rows=[],snapshot='';
  function clear(){
    rows=[];list.replaceChildren();
    $('chooseRows').disabled=$('applyRows').disabled=true;
  }
  function render(){
    clear();
    const lines=text.value.split(/\r?\n/).map(x=>x.trim()).filter(Boolean);
    if(!lines.length||lines.length>60)return say('선수별로 한 줄씩, 최대 60줄까지 정리하세요.');
    const players=read();
    snapshot=JSON.stringify(players);
    const matches=matchLines(lines,players);
    for(const [i,r] of matches.entries()){
      const row=document.createElement('fieldset'),label=document.createElement('label');
      row.setAttribute('aria-label',(i+1)+'행 검수');
      label.className='consent';
      const check=document.createElement('input');
      check.type='checkbox';
      label.append(check,(i+1)+'행 · '+r.reason);
      const raw=document.createElement('small');
      raw.textContent=r.raw;
      const target=document.createElement('select');
      target.setAttribute('aria-label',(i+1)+'행 전술판 대상');
      target.add(new Option('대상 직접 선택',''));
      players.forEach((p,j)=>target.add(new Option((j+1)+' · '+p.position+' '+(p.name||'빈 칸')+' '+(p.season||''),j)));
      target.value=r.target??'';
      row.append(label,raw,target);
      const image=sampleFor?.(r.raw);
      if(image)raw.before(image);
      const inputs={};
      for(const [key,title] of Object.entries({position:'포지션',name:'선수명',season:'시즌',level:'강화',attack:'공격',defense:'수비',orders:'개인 지시 메모'})){
        const field=document.createElement('label'),input=document.createElement('input');
        field.append(title,input);
        input.value=r.values[key]||'';
        inputs[key]=input;row.append(field);
      }
      const entry={check,target,inputs,auto:r.target!==null};
      row.oninput=e=>{if(e.target!==check){entry.auto=false;check.checked=false}};
      rows.push(entry);list.append(row);
    }
    const count=rows.filter(x=>x.auto).length;
    say('자동 연결 '+count+'행 · 연결 보류 '+(rows.length-count)+'행');
    $('chooseRows').disabled=!count;
    $('applyRows').disabled=false;
  }
  root.addEventListener('lineup-clear',()=>{clear();sampleFor=null;$('comparison').replaceChildren();text.value='';say('');$('lineup').open=false});
  root.addEventListener('lineup-read',e=>{sampleFor=e.detail.sampleFor;text.value=e.detail.lines.join('\n');render()});
  text.oninput=()=>{clear();say('수정한 표를 다시 매칭하세요.')};
  $('rematch').onclick=render;
  $('chooseRows').onclick=()=>{for(const row of rows)if(row.auto)row.check.checked=true};
  $('applyRows').onclick=()=>{
    try{
      if(snapshot!==JSON.stringify(read()))throw Error('전술판이 변경되었습니다. 다시 매칭하세요.');
      const edits=rows.filter(x=>x.check.checked).map(({target,inputs})=>{
        const values=Object.fromEntries(Object.entries(inputs).map(([key,input])=>[key,input.value.trim()]));
        values.position=values.position.toUpperCase();
        return {target:target.value===''?null:Number(target.value),values};
      });
      const {next,warnings}=prepare(read(),edits);
      const names=edits.map(({target})=>(target+1)+' · '+next[target].position+' '+next[target].name);
      if(!confirm([...names,...warnings,'선택한 값을 전술판에 반영할까요? 기존 입력이 바뀝니다.'].join('\n')))return;
      commit(next);clear();say(edits.length+'명 반영 완료 · 확인 후 새 버전으로 저장하세요.');
    }catch(error){say(error.message)}
  };
}
