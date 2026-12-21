// match-import.js | 경기 목록 선택·통계 검수와 storage.js 일괄 저장. 캡처, 상대 이름은 저장하지 않는다.
import {setupDetails} from './detail-batch.js';
import {readDetail} from './detail-ocr.js';
import {metrics,percent,validDetail,outcome} from './match-data.js';
import {versions,versionName,importMatches,reviews} from './storage.js';
const $=id=>document.getElementById(id);
function add(parent,tag,text=''){
  const el=document.createElement(tag);el.textContent=text;parent.append(el);return el;
}
function select(parent,title,options){
  const el=add(add(parent,'label',title),'select');
  for(const [key,text] of options)el.add(new Option(text,key));
  return el;
}
function button(parent,text,fn){
  const el=add(parent,'button',text);el.type='button';el.onclick=fn;return el;
}
export function performanceEditor(parent){
  const fields={},details=add(parent,'details');
  add(details,'summary','내 경기 통계 · 직접 입력 또는 12행 표');
  const file=add(add(details,'label','상세 화면 이미지'),'input');
  file.type='file';file.accept='image/png,image/jpeg,image/webp';
  const side=select(details,'통계 화면의 내 팀',[['','직접 선택'],['left','왼쪽'],['right','오른쪽'],['single','내 팀만 표시']]);
  const preview=add(details,'canvas');preview.hidden=true;preview.setAttribute('aria-label','상세 통계 원본 대조');
  const message=add(details,'p');message.setAttribute('role','status');
  const evidence=add(details,'div');evidence.className='statEvidence';
  let generation=0,controller;
  function reset(){
    evidence.replaceChildren();generation++;controller?.abort();preview.hidden=true;preview.width=1;preview.height=1;
    message.textContent='';read.disabled=false;
  }
  file.onchange=side.onchange=reset;
  const read=button(details,'통계 판독',async()=>{
    reset();
    const image=file.files[0],token=generation;
    if(!side.value||!image||!/^image\/(png|jpeg|webp)$/.test(image.type)||image.size>24*1024*1024){
      message.textContent='24MB 이하의 이미지와 내 팀 방향을 선택하세요.';return;
    }
    read.disabled=true;message.textContent='이 PC에서 판독 중…';
    controller=new AbortController();
    try{
      const bitmap=await createImageBitmap(image);
      if(token!==generation){bitmap.close();return}
      const scale=Math.min(bitmap.width/bitmap.height>.88&&bitmap.width/bitmap.height<1.18?1:2,2400/Math.max(bitmap.width,bitmap.height));
      preview.width=Math.round(bitmap.width*scale);preview.height=Math.round(bitmap.height*scale);
      preview.getContext('2d').drawImage(bitmap,0,0,preview.width,preview.height);bitmap.close();preview.hidden=false;
      const {values,notes,evidence:rows,partial,needsSide}=await readDetail(preview,side.value,controller.signal);
      if(token!==generation||!parent.isConnected)return;
      if(needsSide){message.textContent='양 팀 표입니다. 왼쪽 또는 오른쪽을 선택하세요.';return}
      for(const [k,title] of Object.entries(metrics)){
        const row=rows[k];
        add(evidence,'p',title+' · '+(notes[k]??(k in values?values[k]+(percent(k)?'%':''):'미인식')));
        if(!row)continue;
        const y=Math.max(0,Math.floor(row.y-6)),h=Math.min(preview.height-y,Math.ceil(row.h+12));
        const crop=add(evidence,'canvas');crop.width=preview.width;crop.height=h;
        crop.setAttribute('aria-label',title+' 원본 행');
        crop.getContext('2d').drawImage(preview,0,y,preview.width,h,0,0,preview.width,h);
      }
      if(partial)add(evidence,'p','보정본 판독 실패 · 원본 후보만 표시합니다.');
      const summary=Object.entries(values).map(([k,v])=>metrics[k]+' '+v+(percent(k)?'%':'')).join(' · ');
      if(!summary){message.textContent='명확한 통계가 없습니다. 원본과 대조해 직접 입력하세요.';return}
      message.textContent=summary;
      if(!confirm(summary+'\n원본과 대조한 뒤 이 항목만 입력할까요? 미판독 항목은 기존 값이 유지됩니다.'))return;
      for(const [k,v] of Object.entries(values))fields[k].value=v;
      fields[Object.keys(values)[0]].dispatchEvent(new Event('input',{bubbles:true}));
    }catch{if(generation===token)message.textContent='판독 실패 · 이미지를 확인하고 다시 시도하세요.'}
    finally{if(generation===token)read.disabled=false}
  });
  const grid=add(details,'div');grid.className='pair';
  for(const [k,title] of Object.entries(metrics)){
    const input=add(add(grid,'label',title+(percent(k)?' (%)':'')),'input');
    input.type='text';input.inputMode=percent(k)?'decimal':'numeric';input.placeholder='미입력';
    fields[k]=input;
  }
  return {
    load(record){
      reset();file.value='';side.value='';
      for(const [k,field] of Object.entries(fields))field.value=record?.performance?.[k]??'';
      details.open=Object.values(fields).some(f=>f.value!=='');
    },
    read(){
      const performance={};
      for(const [k,f] of Object.entries(fields)){
        const text=f.value.trim();
        performance[k]=!text?null:/^\d+(?:\.\d+)?$/.test(text)?Number(text):NaN;
      }
      if(!validDetail({performance}))throw Error('통계 범위와 유효 슈팅 ≤ 슈팅을 확인하세요.');
      return performance;
    }
  };
}
const choices=['승','무','패','몰수승','몰수패'];
export function setupBatch(refresh){
  setupDetails(refresh,performanceEditor);
  $('ocr').addEventListener('score-list',async event=>{
    const p=event.detail,host=$('panelReview');
    const panel=add($('batchArea'),'section');panel.className='batch';
    const message=add(panel,'p','기록 확인 중…');message.setAttribute('role','status');
    try{
      const hash=p.hash;
      const [saved,list]=await Promise.all([reviews('list'),versions()]);
      if(!panel.isConnected)return;
      const used=new Set(saved.map(r=>r.origin));
      const scores=host.querySelectorAll('.panelCells input');
      message.textContent='위에서 점수를 수정하고 아래에서 등록할 경기와 내 팀 방향을 선택하세요. 승무패와 몰수 여부를 확인하세요.';
      const rows=p.cells.map((cell,i)=>{
        const origin=hash+':'+i;
        const box=add(panel,'fieldset');add(box,'legend',(i+1)+'번째 경기');
        const c=add(box,'canvas');c.width=144;c.height=132;c.setAttribute('aria-label',(i+1)+'번째 경기 결과 원본');
        c.getContext('2d').drawImage(p.preview,310,cell.y-32,72,66,0,0,144,132);
        const side=select(box,'등록 · 내 팀',[['','제외'],['left','왼쪽'],['right','오른쪽']]);
        const result=select(box,'경기 결과',[['','직접 확인'],...choices.map(v=>[v,v])]);
        result.value=p.results[i].value;if(p.results[i].matched)add(box,'small','같은 목록의 글자 모양으로 연결 · 원본 확인');
        const version=select(box,'전술 버전',[['','미연결'],...list.map(v=>[v.id,versionName(v)])]);
        const stats=performanceEditor(box);
        if(used.has(origin)){box.disabled=true;add(box,'p','이미 등록한 경기');}
        const score=add(add(box,'label','왼쪽-오른쪽 점수'),'input');score.value=scores[i].value;
        score.oninput=()=>scores[i].value=score.value;
        scores[i].oninput=()=>score.value=scores[i].value;
        return {origin,side,result,version,stats,score,box,i};
      });
      $('ocr').dispatchEvent(new CustomEvent('batch-ready',{detail:rows}));
      const status=add(panel,'p');status.setAttribute('role','status');
      const submit=button(panel,'선택한 경기 일괄 등록',async()=>{
        const selected=rows.filter(r=>r.side.value&&!r.box.disabled);
        if(!selected.length){status.textContent='등록할 경기의 내 팀 방향을 선택하세요.';return}
        try{
          const records=selected.map(({i,score,side,result,stats,version,origin})=>{
            const pair=score.value.trim().match(/^(\d{1,2})\s*-\s*(\d{1,2})$/);
            if(!pair)throw Error((i+1)+'번째 점수를 확인하세요.');
            const [goals,against]=side.value==='left'?[+pair[1],+pair[2]]:[+pair[2],+pair[1]];
            const row={id:crypto.randomUUID(),revision:1,origin,goals,against,result:result.value,
              title:'경기 목록 · '+(i+1)+'번째 경기',versionId:version.value||null,updated:Date.now(),
              media:null,scenes:[],memo:'',task:'',performance:stats.read()};
            if(!validDetail(row))throw Error((i+1)+'번째 내 팀 기준 '+outcome(goals,against)+'입니다. 결과와 몰수 여부를 확인하세요.');
            return row;
          });
          if(!confirm(records.map(r=>r.title+' '+r.goals+' : '+r.against+' '+r.result).join('\n')+'\n선택한 '+records.length+'경기를 저장할까요? 연결한 전술은 고정됩니다.'))return;
          submit.disabled=true;
          await importMatches(records);
          for(const r of selected){r.box.disabled=true;add(r.box,'p','등록 완료')}
          status.textContent=records.length+'경기를 저장했습니다.';
          await refresh();
        }catch(error){status.textContent=error.message||'저장하지 못했습니다.'}
        finally{submit.disabled=false}
      });
    }catch{message.textContent='경기 목록을 준비하지 못했습니다. 저장 권한을 확인하세요.'}
  });
}
