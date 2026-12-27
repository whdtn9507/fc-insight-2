// situation.js | review.html의 상황 기록. 경기 결과와 별도로 저장하며 분석 리포트의 경기 통계에 넣지 않는다.
import {transfer} from './backup.js';
import {versionName} from './storage.js';
import {devices,situations,outcomes,utc} from './growth.js';
import {el,fill,when,patchName,patchList,complete,addRecord} from './records.js';
const $=id=>document.getElementById(id),val=id=>$(id).value.trim();
let db;
function list(){
  $('observations').replaceChildren(...[...db.observations].sort((a,b)=>b.createdAt.localeCompare(a.createdAt)).map(x=>{
    const d=el('details'),v=db.versions.find(v=>v.id===x.versionId);
    d.append(el('summary',x.situation+' · '+outcomes[x.outcome]+' · '+when(x.playedAt)),
      el('p',[devices[x.device],patchName(x.patchId),v&&versionName(v),'저장 '+when(x.createdAt)].filter(Boolean).join(' · ')),
      el('p','관찰 · '+x.fact),el('p','가설 · '+(x.hypothesis||'미입력')),el('p','행동 · '+x.action),el('p','메모 · '+(x.note||'없음')));
    return d;
  }));
  if(!db.observations.length)$('observations').append(el('p','아직 저장한 상황이 없습니다.'));
}
async function load(){
  try{
    db=complete(await transfer());
    fill($('obsDevice'),Object.entries(devices),'선택하세요');
    fill($('obsPatch'),patchList,'미확인');
    fill($('obsVersion'),db.versions.sort((a,b)=>b.created-a.created).map(v=>[v.id,versionName(v)]),'미연결');
    fill($('obsSituation'),Object.keys(situations).map(t=>[t,t]));
    fill($('obsOutcome'),Object.entries(outcomes));
    if(!val('obsAction'))$('obsSituation').onchange();
    list();
  }catch{$('obsMsg').textContent='기록을 읽지 못했습니다. 저장 권한을 확인하세요.'}
}
$('obsSituation').onchange=()=>{$('obsAction').value=situations[val('obsSituation')]};
$('observation').onsubmit=async e=>{
  e.preventDefault();
  if(!db)return;
  const device=val('obsDevice');
  const p=db.profiles.filter(p=>p.device===device).sort((a,b)=>b.revision-a.revision)[0];
  let playedAt;
  try{playedAt=utc(val('obsTime'))}catch{$('obsMsg').textContent='시각을 확인하세요.';return}
  try{
    const row=await addRecord(db,'observations',{device,playedAt,profileId:p?.id??null,patchId:val('obsPatch')||null,versionId:val('obsVersion')||null,
      situation:val('obsSituation'),fact:val('obsFact'),hypothesis:val('obsCause'),action:val('obsAction'),outcome:val('obsOutcome'),note:val('obsNote')});
    if(!row)return;
    list();
    for(const k of ['obsFact','obsCause','obsNote','obsTime'])$(k).value='';
    $('obsOutcome').value='unknown';
    $('obsMsg').textContent='저장 완료';
  }catch{$('obsMsg').textContent='저장 실패 · 입력값과 저장 권한을 확인하세요.'}
};
// 다른 탭에서 전술이나 진단을 저장한 뒤 열면 새 목록을 읽는다.
$('situation').addEventListener('toggle',()=>{if($('situation').open)load()});
load();
