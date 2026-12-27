// coach.js | coach.html 후보·차이 검수. recommend.js에서 계산하고 명시적 적용 시에만 storage.js에 추가한다.
import {transfer} from './backup.js';
import {versions,versionName} from './storage.js';
import {identify} from './formation.js';
import {sources} from './knowledge.js';
import {goal} from './assessment.js';
import {rank,draft,checkDraft,receipt,weights,factors,plans} from './recommend.js';
const $=id=>document.getElementById(id);
const node=(tag,text)=>{const e=document.createElement(tag);e.textContent=text;return e};
const link=(label,href)=>{const a=node('a',label);a.href=href;return a};
let data,profile,assessment,base,selected,snapshot,choices=[],busy=false;
const device=p=>p.device==='keyboard'?'키보드':'게임패드';
function history(){
  $('history').replaceChildren();
  if(!data.recommendations?.length)return;
  $('history').append(node('h2','저장한 추천 전술'));
  for(const r of [...data.recommendations].sort((a,b)=>b.createdAt.localeCompare(a.createdAt))){
    const v=data.versions.find(v=>v.id===r.appliedVersionId);
    const t=plans.find(t=>t.id===r.templateId);
    if(!v||!t)continue;
    const item=node('details','');
    item.append(node('summary',versionName(v)),node('p',t.name+' · '+r.reasons.join(' / ')),
      link('전술 열기 →','tactics.html?id='+v.id),link('경기 복기에서 버전 선택 →','review.html'));
    $('history').append(item);
  }
}
function reset(){
  $('results').hidden=true;
  $('reviewed').checked=false;$('apply').disabled=true;
  selected=null;snapshot=null;
}
function generate(){
  reset();$('retry').hidden=true;
  base=data.versions.find(v=>v.id===$('baseline').value);
  // 전체 후보는 저장 근거 재검증에 사용하고 화면에서는 상위 세 개만 비교한다.
  choices=rank(profile,assessment,base,$('patch').value).slice(0,3);
  if(!choices.length){
    $('status').textContent=$('patch').value?'추천 보류 · 성향 태그나 진단 응답을 추가해 주세요. 자유 서술만으로 성향을 추정하지 않습니다.':'추천 보류 · 선택한 패치의 조작 근거가 없습니다.';
    return;
  }
  $('status').textContent='';
  $('choices').replaceChildren();
  for(const c of choices){
    const button=node('button',c.plan.name);
    button.dataset.plan=c.plan.id;
    button.append(node('small',c.plan.formation+' · 적합도 '+(c.score*100).toFixed(1)+'점'));
    button.onclick=()=>choose(c);
    $('choices').append(button);
  }
  choose(choices[0]);
}
function diagnosis(){
  profile=data.profiles.find(p=>p.id===$('diagnosis').value);
  assessment=data.assessments.find(a=>a.profileId===profile.id);
  $('summary').textContent=device(profile)+' · '+profile.currentTier+' → '+profile.targetTier+' ('+goal(profile.currentTier,profile.targetTier)+') · '+(assessment.grade?'잠정 '+assessment.grade:'미진단')+' · '+[...profile.attackTags,...profile.defenseTags].join(', ')+(profile.formation?' · 주 포메이션 '+profile.formation:'');
  // 예전 진단은 연결한 전술, 새 진단은 주 포메이션과 배치가 같은 최신 전술을 기준으로 먼저 고른다.
  $('baseline').value=profile.tacticVersionId??data.versions.find(v=>profile.formation&&identify(v.players)===profile.formation)?.id??'';
  generate();
}
function field(id,players){
  $(id).replaceChildren();
  for(const p of players){
    const dot=node('span',p.position);
    dot.style.gridArea=(Math.floor(p.slot/5)+1)+' / '+(p.slot%5+1);
    dot.append(node('small',p.name||'미입력'));
    $(id).append(dot);
  }
}
function roster(){
  $('roster').replaceChildren();
  snapshot.players.forEach((p,i)=>{
    const old=base?.players[i];
    const row=node('div','');row.className='player';
    const pos=old?old.position+' ('+(old.slot+1)+'번) → '+p.position+' ('+(p.slot+1)+'번)':p.position;
    if(old)row.append(node('strong',p.name+' · '+pos));
    else{
      const label=node('label',pos+' 선수 이름'),input=document.createElement('input');
      input.required=true;input.maxLength=48;
      input.oninput=()=>{p.name=input.value.trim();field('proposal',snapshot.players)};
      label.append(input);row.append(label);
    }
    const info=node('div','');
    info.append(node('small','참여도 공격 '+(p.attack||'—')+' / 수비 '+(p.defense||'—')+' · 개인 지시 '+(p.orders||'없음')),
      node('small','집중훈련 · '+((p.training??[]).map(t=>t.name+' '+(t.applied||'미입력')+' + '+(t.extra||'—')).join(', ')||'없음')+' '+(p.trainingMemo??'')));
    if(old&&old.position!==p.position&&p.orders)info.append(node('strong','위치 변경 · 메모 호환성 확인'));
    row.append(info);$('roster').append(row);
  });
}
function instructions(c){
  $('instructions').replaceChildren();
  for(const [k,title,idea] of [['front','공격',c.plan.attack],['back','수비',c.plan.defense],['set','세트피스',null]]){
    const box=node('div',''),original=snapshot[k];
    box.append(node('strong',title+' · 기존 '+(original||'없음')));
    if(idea){
      const label=node('label',''),input=document.createElement('input');
      label.className='confirm';input.type='checkbox';
      const updated=[original,idea].filter(Boolean).join('\n');
      input.disabled=updated.length>600;
      label.append(input,node('span',idea+(input.disabled?' (길이 초과로 추가 불가)':'')));
      const after=node('p','저장 후 · 기존 유지');
      input.onchange=()=>{snapshot[k]=input.checked?updated:original;after.textContent='저장 후 · '+(input.checked?updated:'기존 유지')};
      box.append(label,after);
    }else box.append(node('p','저장 후 · 기존 유지'));
    $('instructions').append(box);
  }
}
function choose(c){
  reset();selected=c;snapshot=draft(c,base);
  $('results').hidden=false;
  [...$('choices').children].forEach((b,i)=>b.setAttribute('aria-pressed',String(choices[i]===c)));
  $('scope').textContent='부분 추천 · '+c.mode;
  $('title').textContent=c.plan.name;
  $('action').textContent='공격 · '+c.plan.attack;
  $('defend').textContent='수비 · '+c.plan.defense;
  $('risk').textContent='주의 · '+c.plan.risk;
  $('role').textContent='필요한 역할 · '+c.plan.role;
  $('task').textContent=c.next;
  $('why').replaceChildren(...c.reasons.map(t=>node('li',t)));
  $('weights').replaceChildren();
  c.values.forEach((v,i)=>{
    const row=node('div',''),bar=document.createElement('progress');
    bar.max=1;bar.value=v??0;bar.setAttribute('aria-label',factors[i]);
    if(v===null)bar.style.visibility='hidden';
    row.append(node('small',factors[i]+' '+weights[i]+'%'),bar,node('span',v===null?'제외':Math.round(v*100)+'%'));
    $('weights').append(row);
  });
  $('coverage').textContent='사용한 가중치 '+c.coverage+' / 100 · 효과 검증 경기 없음';
  $('command').textContent=device(profile)+' 기본 조작 · '+c.cmd.name+' '+c.cmd[profile.device];
  $('sources').replaceChildren();
  for(const id of c.sourceIds){
    const s=sources.find(x=>x.id===id),a=link(s.title+' · '+s.location+' ↗',s.url);
    a.target='_blank';a.rel='noopener noreferrer';$('sources').append(a);
  }
  $('before').textContent=base?'기존 · '+(identify(base.players)||'직접 배치'):'기존 전술 없음';
  $('original').hidden=!base;$('original').parentElement.hidden=!base;
  if(base)field('original',base.players);
  $('after').textContent='제안 · '+c.plan.formation;
  field('proposal',snapshot.players);
  $('change').textContent=base?'자리 또는 포지션 변경 '+snapshot.players.filter((p,i)=>p.position!==base.players[i].position||p.slot!==base.players[i].slot).length+'명 · 기존 지시와 훈련 유지':'빈 배치입니다. 저장하려면 스쿼드 이름과 선수 11명을 입력하세요.';
  $('squad').value=snapshot.squad;$('squad').readOnly=!!base;$('label').value=snapshot.label;
  $('error').textContent='';
  roster();instructions(c);
}
$('approval').oninput=e=>{
  if(e.target!==$('reviewed'))$('reviewed').checked=false;
  $('apply').disabled=!$('reviewed').checked;
};
$('cancel').onclick=()=>{
  reset();$('status').textContent='초안을 취소했습니다. 저장된 전술은 그대로입니다.';
  $('retry').hidden=false;$('retry').textContent='추천 다시 보기';$('retry').focus();
};
$('approval').onsubmit=async e=>{
  e.preventDefault();
  if(!selected||busy||!$('reviewed').checked)return;
  const main=document.querySelector('main');
  busy=true;main.inert=true;
  try{
    snapshot.squad=$('squad').value.trim();snapshot.label=$('label').value.trim();
    checkDraft(snapshot);
    const record=receipt(selected,profile,assessment);
    const v=await versions(snapshot,record);
    data.versions.unshift(v);
    (data.recommendations??=[]).push({...record,appliedVersionId:v.id});
    $('baseline').add(new Option(versionName(v),v.id));
    reset();history();
    $('status').textContent='새 전술 v'+v.number+' 저장 완료 · '+v.label;
    $('retry').hidden=false;$('retry').textContent='추천 다시 보기';
  }catch(err){
    $('error').textContent='저장하지 못했습니다. 선발과 전술 규칙, 저장 공간을 확인하세요. 입력은 유지됩니다.';
  }finally{
    main.inert=false;busy=false;
    if(!selected)$('retry').focus();
    else $('apply').focus({preventScroll:true});
  }
};
async function load(){
  $('retry').hidden=true;
  try{
    data=await transfer();
    history();
    $('firstStep').hidden=!!data.profiles?.length;
    if(!data.profiles?.length){$('status').textContent='저장한 진단이 없습니다. 플레이 진단에서 성향을 먼저 저장하세요.';return}
    $('diagnosis').length=$('baseline').length=0;
    for(const p of [...data.profiles].sort((a,b)=>b.createdAt.localeCompare(a.createdAt))){
      $('diagnosis').add(new Option(device(p)+' #'+p.revision+' · '+p.currentTier+' → '+p.targetTier,p.id));
    }
    $('baseline').add(new Option('새 스쿼드로 시작',''));
    for(const v of data.versions.sort((a,b)=>b.created-a.created))$('baseline').add(new Option(versionName(v),v.id));
    $('inputs').hidden=false;diagnosis();
  }catch{
    reset();$('status').textContent='진단을 불러오지 못했습니다. 저장 권한과 다른 탭을 확인하세요.';$('retry').hidden=false;
  }
}
$('diagnosis').onchange=diagnosis;
$('baseline').onchange=$('patch').onchange=generate;
$('inputs').hidden=true;
$('retry').onclick=()=>{if(data?.profiles?.length){$('retry').hidden=true;generate()}else load()};
load();
