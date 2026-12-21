// trial.js | review.html에서 직접 선택한 이전 과제의 당시 문구와 판정만 보존한다. 승패로 달성을 추론하지 않는다.
import {labels} from './stats.js';
const byId=id=>document.getElementById(id);
const source=byId('prior'),state=byId('outcome'),note=byId('trialNote');
let matches=[],editing=null;
for(const [value,label] of Object.entries(labels))state.add(new Option(label,value));
function controls(){
  state.disabled=note.disabled=!source.value;
  byId('trialText').textContent=source.selectedOptions[0]?.dataset.task??'';
}
function populate(){
  source.replaceChildren(new Option('선택하지 않음',''));
  if(editing?.trial){
    const saved=new Option('기록 당시 과제 · '+editing.trial.task,'saved');
    saved.dataset.task=editing.trial.task;
    source.add(saved);
    source.value='saved';
  }
  for(const row of matches){
    if(!row.task||row.id===editing?.id)continue;
    const option=new Option(row.title+' · '+row.task,row.id);
    option.dataset.task=row.task;
    source.add(option);
  }
  controls();
}
source.onchange=()=>{
  state.value='unknown';
  note.value='';
  controls();
};
export function loadTrial(row){
  editing=row;
  populate();
  state.value=row?.trial?.state??'unknown';
  note.value=row?.trial?.note??'';
}
export function updateChoices(rows){
  matches=rows;
  const selected=source.value;
  const previous=source.selectedOptions[0]?.dataset.task;
  populate();
  const match=[...source.options].find(o=>o.value===selected);
  if(selected&&previous&&match?.dataset.task!==previous){
    const original=new Option('선택 당시 과제 · '+previous,'pending');
    original.dataset.task=previous;
    source.add(original);
    source.value='pending';
  }else if(match)source.value=selected;
  controls();
}
export function readTrial(){
  if(!source.value)return null;
  return {task:source.selectedOptions[0].dataset.task,state:state.value,note:note.value.trim()};
}
