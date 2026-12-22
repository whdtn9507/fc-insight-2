import {report as matchReport} from './report.js';
// review.js | review.html의 경기별 입력·장면·목록 제어. media.js와 storage.js 사용, 사용자 입력은 텍스트로만 표시한다.
import {setupBatch,performanceEditor} from './match-import.js';
import {validDetail,outcome} from './match-data.js';
import {loadTrial,updateChoices,readTrial} from './trial.js';
import {patches} from './knowledge.js';
import {kst,utc,types,devices,modes} from './growth.js';
import {setupBackup} from './backup.js';
import {reviews,versions,versionName} from './storage.js';
import {createPlayer} from './media.js';

const el=id=>document.getElementById(id);
const form=el('review');
for(const type of types)el('matchType').add(new Option(type,type));
for(const [k,v] of Object.entries(devices))el('device').add(new Option(v,k));
for(const p of patches)el('patchId').add(new Option(p.date+' · '+p.title,p.id));
const contextKeys=['mode','matchType','device','patchId','opponent','problem'];
el('mode').onchange=()=>{el('conditions').hidden=!el('mode').value};
const performanceForm=performanceEditor(el('performance'));
setupBatch(refresh);
const video=el('video');
const fields=['title','goals','against','memo','task'];
const sceneFields=['kind','start','end','clock','fact','cause'];
const blocks=()=>[...el('scenes').children];
const report=text=>{el('mediaState').textContent=text};
const player=createPlayer(video,report);
let loading=0,sourceRow='';
el('ocr').addEventListener('score-applied',e=>{
  sourceRow=e.detail;
  const i=Number(sourceRow.split(':')[1]);
  const result=el('batchArea').querySelectorAll('fieldset')[i]?.querySelectorAll('select')[1];
  el('ending').value=result?.value||'';
});
let current=null,media=null,dirty=false,busy=false,connected=false;
const tactic=el('tactic');
let available=[];
function syncTactic(){
  const id=current?.versionId||tactic.value;
  tactic.replaceChildren(new Option('연결 안 함',''));
  for(const v of available)tactic.add(new Option(versionName(v),v.id));
  tactic.value=id;
  tactic.disabled=Boolean(current?.versionId);
  showLink();
}
function showLink(){
  const v=available.find(x=>x.id===tactic.value);
  const link=el('viewTactic');
  link.hidden=!v;
  if(v)link.href='tactics.html?id='+encodeURIComponent(v.id);
  el('versionNote').textContent=current?.versionId?'저장 당시 전술로 고정되었습니다.':'연결 후에는 변경되지 않습니다.';
}
async function reloadVersions(){
  try{available=await versions();syncTactic()}
  catch{el('versionNote').textContent='전술 목록을 읽지 못했습니다.'}
}
tactic.onchange=()=>{dirty=true;showLink()};
window.addEventListener('focus',reloadVersions);
reloadVersions();
const canLeave=()=>!busy&&(!dirty||confirm('저장하지 않은 변경을 버릴까요?'));
form.oninput=e=>{
  if(e.target!==el('file'))dirty=true;
  e.target.setCustomValidity?.('');
  el('message').textContent='';
};
window.addEventListener('beforeunload',e=>{
  if(dirty){e.preventDefault();e.returnValue=true}
});
function mediaUI(){
  el('add').disabled=!connected;
  el('unlink').hidden=!media;
  for(const b of blocks()){
    b.querySelectorAll('.play,.markStart,.markEnd').forEach(x=>x.disabled=!connected);
  }
  report(!media?'영상 미등록':(connected?'연결됨 · ':'재연결 필요 · ')+media.duration.toFixed(2)+'초');
}
el('file').onchange=async e=>{
  const file=e.target.files[0];
  if(!file)return;
  e.target.value='';
  report('영상을 확인하고 있습니다…');
  const load=++loading;
  el('save').disabled=true;
  const info=await player.attach(file,media);
  if(load!==loading)return;
  el('save').disabled=false;
  if(!info)return;
  if(!media)dirty=true;
  media=info;
  connected=true;
  mediaUI();
};
video.onerror=()=>{if(video.hasAttribute('src'))report('재생에 실패했습니다. 영상 형식을 확인하세요.')};
el('unlink').onclick=()=>{
  if(blocks().length&&!confirm('영상 연결과 장면 메모를 모두 제거할까요? 저장하면 반영됩니다.'))return;
  loading++;
  el("save").disabled=false;
  player.release();
  media=null;
  connected=false;
  dirty=true;
  el('scenes').replaceChildren();
  mediaUI();
};
function renumber(){
  blocks().forEach((b,i)=>b.querySelector('legend').textContent='장면 '+(i+1));
}
function readScene(block){
  const data={};
  for(const key of sceneFields){
    const input=block.querySelector('.'+key);
    data[key]=input.type==='number'?input.valueAsNumber:input.value.trim();
  }
  return data;
}
function validRange(block){
  const {start,end}=readScene(block);
  const ok=media&&start>=0&&start<end&&end<=media.duration;
  if(!ok){
    const target=block.querySelector('.end');
    target.setCustomValidity('시작보다 늦고 영상 길이 이내인 종료 시각을 입력하세요.');
    target.reportValidity();
    target.setCustomValidity('');
  }
  return ok;
}
function addScene(data={}){
  const b=el('scene').content.firstElementChild.cloneNode(true);
  const field=k=>b.querySelector('.'+k);
  for(const k of sceneFields)if(data[k]!=null)field(k).value=data[k];
  for(const [button,key] of [['markStart','start'],['markEnd','end']]){
    field(button).onclick=()=>{
      if(!player.ready)return;
      field(key).value=Math.min(media.duration,Number(video.currentTime.toFixed(3)));
      dirty=true;
    };
  }
  field('play').onclick=()=>{
    if(!validRange(b))return;
    const {start,end}=readScene(b);
    video.scrollIntoView({block:'center'});
    player.play(start,end);
  };
  field('discard').onclick=()=>{
    if(!confirm('이 장면과 분석 메모를 제거할까요?'))return;
    player.stop();
    b.remove();
    renumber();
    dirty=true;
    (connected?el('add'):el('file')).focus();
  };
  el('scenes').append(b);
  renumber();
  return b;
}
el('add').onclick=()=>{
  dirty=true;
  addScene({start:Math.floor(video.currentTime*1000)/1000}).querySelector('.kind').focus();
};
function show(record){
  loading++;
  el("save").disabled=false;
  player.release();
  current=record;sourceRow='';
  connected=false;
  media=record?.media??null;
  form.reset();
  for(const key of contextKeys)el(key).value=record?.context?.[key]??'';
  el('playedAt').value=kst(record?.context?.playedAt);
  el('conditions').hidden=!el('mode').value;
  performanceForm.load(record);
  el('ending').value=record?.result||'';
  el('task').required=!record?.origin;
  loadTrial(record);
  tactic.value=record?.versionId??"";
  syncTactic();
  for(const k of fields){
    el(k).value=record?.[k]??'';
    el(k).setCustomValidity('');
  }
  el('scenes').replaceChildren();
  record?.scenes.forEach(addScene);
  el('heading').textContent=record?'경기 결과 수정':'경기 결과';
  el('save').textContent=record?'변경 저장':'복기 저장';
  el('message').textContent='';
  mediaUI();
  dirty=false;
}
el('clear').onclick=()=>{if(canLeave()){show(null);el('title').focus()}};
function lock(value){
  busy=value;
  form.inert=value;
  el('matches').inert=value;
}
form.onsubmit=async e=>{
  e.preventDefault();
  if(busy||el("save").disabled)return;
  for(const node of form.querySelectorAll('[required]')){
    if(!node.value.trim()){
      node.setCustomValidity('공백 이외의 내용을 입력하세요.');
      node.reportValidity();
      return;
    }
  }
  if(!blocks().every(validRange))return;
  const record={id:current?.id??crypto.randomUUID(),revision:(current?.revision??0)+1,
    versionId:current?.versionId||tactic.value||null,trial:readTrial(),updated:Date.now(),media,scenes:blocks().map(readScene)};
  for(const k of fields)record[k]=el(k).type==='number'?el(k).valueAsNumber:el(k).value.trim();
  if(current?.detailOrigin)record.detailOrigin=current.detailOrigin;
  if(current?.origin)record.origin=current.origin;
  else if(!current&&sourceRow)record.origin=sourceRow;
  record.result=el('ending').value||outcome(record.goals,record.against);
  try{
    if(el('mode').value){
      record.context=Object.fromEntries(contextKeys.map(k=>[k,el(k).value.trim()||(['problem','opponent'].includes(k)?'':null)]));
      record.context.playedAt=utc(el('playedAt').value);
    }
    record.performance=performanceForm.read();
  }
  catch(error){el('message').textContent=error.message;return}
  if(!validDetail(record)){el('message').textContent='내 팀 득실과 선택한 경기 결과가 다릅니다.';return}
  lock(true);
  try{
    await reviews('save',record);
    current=record;
    loadTrial(record);
    syncTactic();
    dirty=false;
    el('heading').textContent='경기 결과 수정';
    el('save').textContent='변경 저장';
    el('message').textContent='복기를 저장했습니다. 다른 경기는 새 경기를 눌러 시작하세요.';
    await refresh();
  }catch(error){
    if(error?.message==='conflict')await refresh();
    el('message').textContent=error?.message==='duplicate'?'이미 등록한 경기입니다. 내 기록에서 열어 주세요.':error?.message==='conflict'?'다른 탭에서 변경되었습니다. 기록을 다시 열어 주세요.':'저장 실패 · 브라우저 저장 권한과 여유 공간을 확인하세요.';
  }finally{lock(false);el('save').focus({preventScroll:true})}
};
function node(tag,text){
  const item=document.createElement(tag);
  item.textContent=text;
  return item;
}
async function refresh(){
  const status=el('historyStatus');
  try{
    const rows=await reviews('list');
    rows.sort((a,b)=>b.updated-a.updated);
    updateChoices(rows);
    el('matches').replaceChildren();
    status.textContent=rows.length?rows.length+'경기 · 최근 수정순':'아직 저장한 경기가 없습니다.';
    for(const row of rows){
      const entry=node('article','');
      entry.className='entry';
      const info=node('div','');
      const date=new Date(row.updated).toLocaleString('ko-KR',{timeZone:'Asia/Seoul'});
      info.append(node('strong',row.title+'　'+(row.goals??'—')+' : '+(row.against??'—')),
        node('p',row.task),node('small',(row.result?row.result+' · ':'')+(row.context?modes[row.context.mode]+' · 경기 '+(kst(row.context.playedAt).replace('T',' ')||'시각 미확인')+' · ':'')+'수정 '+date+' KST · 장면 '+row.scenes.length+'개'));
      if(row.versionId){
        const link=node('a','저장 당시 전술 보기 ↗');
        link.href='tactics.html?id='+encodeURIComponent(row.versionId);
        link.target='_blank';
        link.rel='noopener';
        info.append(document.createElement('br'),link);
      }
      const open=node('button','열기');
      open.setAttribute('aria-label',row.title+' 열기');
      open.onclick=()=>{if(canLeave()){show(row);form.scrollIntoView();el('title').focus({preventScroll:true})}};
      const del=node('button','삭제');
      del.setAttribute('aria-label',row.title+' 삭제');
      del.className='delete';
      del.onclick=async()=>{
        if(busy||!confirm('「'+row.title+'」의 장면과 과제까지 영구 삭제할까요? 원본 영상은 유지됩니다.'))return;
        if(row.id===current?.id&&!canLeave())return;
        lock(true);
        try{
          await reviews('delete',row);
          if(current?.id===row.id)show(null);
          await refresh();
          status.textContent='삭제했습니다. '+status.textContent;
        }catch{await refresh();status.textContent='삭제 실패 · 새로고침 후 다시 확인하세요.'}
        finally{lock(false);status.focus()}
      };
      const detail=matchReport(row);
      detail.id='report-'+row.id;
      entry.append(info,open,del,detail);
      el('matches').append(entry);
    }
  }catch{status.textContent='기록을 불러오지 못했습니다. 저장 권한을 확인하고 새로고침하세요.'}
}
mediaUI();
refresh().then(()=>{
  if(!location.hash.startsWith('#report-'))return;
  const detail=document.getElementById(location.hash.slice(1));
  if(detail?.classList.contains('matchReport')){
    detail.open=true;
    detail.querySelector('summary').focus({preventScroll:true});
    detail.scrollIntoView();
  }
});

setupBackup(async()=>{await reloadVersions();await refresh()});
