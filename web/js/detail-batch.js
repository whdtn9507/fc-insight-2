// detail-batch.js | review.html의 상세 표 일괄 판독·목록 연결. 원본은 저장하지 않고 검수 후 storage.js로 전달한다.
import {readTable} from './detail-table.js';
import {reconcile} from './detail-ocr.js';
import {outcome,validDetail} from './match-data.js';
import {reviews,versions,versionName,importMatches} from './storage.js';
const el=id=>document.getElementById(id);
function add(parent,tag,text=''){
  const node=document.createElement(tag); node.textContent=text; parent.append(node); return node;
}
function choice(parent,label,items){
  const node=add(add(parent,'label',label),'select');
  for(const [key,text] of items)node.add(new Option(text,key));
  return node;
}
function pair(text,side){
  const m=text.trim().match(/^(\d{1,2})\s*-\s*(\d{1,2})$/);
  if(!m||!side)return null;
  return side==='left'?[+m[1],+m[2]]:[+m[2],+m[1]];
}
async function header(canvas,top,step){
  // 표 바로 위의 중앙 점수만 로컬 OCR에 전달한다.
  if(top<step*3)return '';
  const crop=document.createElement('canvas'); crop.width=320;crop.height=160;
  const g=crop.getContext('2d');
  g.drawImage(canvas,canvas.width/2-step*2,top-step*3,step*4,step*2,0,0,320,160);
  const body=await new Promise(done=>crop.toBlob(done));
  const res=await fetch('/ocr',{method:'POST',headers:{'X-FC-OCR':'1'},body});
  if(!res.ok)return '';
  const text=(await res.json()).blocks.sort((a,b)=>a.x-b.x).map(b=>b.text).join('').replace(/\s/g,'').replace(/[–—−]/g,'-');
  return pair(text,'left')?text:'';
}
async function inspect(file){
  if(!/^image\/(png|jpeg|webp)$/.test(file.type)||file.size>24*1024*1024)throw Error();
  const bitmap=await createImageBitmap(file),canvas=document.createElement('canvas');
  try{
    if(bitmap.width*bitmap.height>12000000)throw Error();
    canvas.width=bitmap.width;canvas.height=bitmap.height;
    canvas.getContext('2d').drawImage(bitmap,0,0);
  }finally{bitmap.close()}
  const table=readTable(canvas);
  if(!table)throw Error();
  const top=table[0].shots[0].row.y;
  const score=await header(canvas,top,table[0].onTarget[0].row.y-top).catch(()=>'');
  const digest=await crypto.subtle.digest('SHA-256',canvas.getContext('2d').getImageData(0,0,canvas.width,canvas.height).data);
  const key=Array.from(new Uint8Array(digest),n=>n.toString(16).padStart(2,'0')).join('')+':0';
  return {canvas,key,score,sides:table.map(t=>reconcile(t).values)};
}
export function setupDetails(refresh,editor){
  const host=el('detailRows'),msg=el('detailMessage'),files=el('detailFiles'),save=el('detailSave');
  let rows=[],list=[],saved=[],busy=false;
  const data=r=>pair(r.score.value,r.side.value);
  function update(){
    for(const r of rows){
      if(r.box.disabled)continue;
      const p=data(r),old=r.link.value;
      const candidates=list.filter(l=>p&&String(p)===String(data(l))&&!l.box.disabled);
      const unique=candidates.length===1&&rows.filter(x=>!x.box.disabled&&String(data(x))===String(p)).length===1;
      r.link.replaceChildren(new Option('연결 없이 등록',''));
      for(const l of candidates)r.link.add(new Option((l.i+1)+'번째 · '+l.score.value+' '+l.result.value,l.origin));
      r.link.value=r.manual?(candidates.some(l=>l.origin===old)?old:''):unique?candidates[0].origin:'';
      const linked=list.find(l=>l.origin===r.link.value);
      if(!r.customResult)r.result.value=linked?linked.result.value:'';
      if(!r.customVersion)r.version.value=linked?.version.value||'';
      const count=Object.keys(r.sides[r.side.value==='right'?1:0]).length;
      const level=!p||!r.raw||r.score.value!==r.raw||count<10?'직접 확인':count===12&&unique&&linked&&!r.manual?'높음':'보통';
      r.note.textContent='판독 신뢰도 · '+level+' / '+(r.side.value?count+'개 판독':'내 팀 선택 필요')+' · '+
        (linked?(r.manual?'직접 연결':'점수 일치 후보'):(candidates.length?'동점 후보 확인':'목록 미연결'))+
        (p&&saved.some(s=>s.goals===p[0]&&s.against===p[1])?' · 같은 점수의 저장 기록 있음':'');
      r.ok.checked=false;
    }
  }
  el('ocr').addEventListener('batch-ready',e=>{list=e.detail;update()});
  el('batchArea').addEventListener('input',update);
  el('panelReview').addEventListener('input',update);
  new MutationObserver(()=>{if(list.some(l=>!l.box.isConnected)){list=[];update()}}).observe(el('batchArea'),{childList:true});
  function build(item,i,versions){
    const box=add(host,'fieldset');add(box,'legend','상세 '+(i+1));
    if(saved.some(s=>s.origin===item.key||s.detailOrigin===item.key)||rows.some(r=>r.key===item.key)){
      add(box,'p','중복 캡처 · 등록 제외');return;
    }
    item.canvas.setAttribute('aria-label','상세 '+(i+1)+' 원본');box.append(item.canvas);
    const note=add(box,'p');note.setAttribute('role','status');
    const score=add(add(box,'label','HOME-AWAY 점수'),'input');score.value=item.score;score.placeholder='직접 확인';
    const side=choice(box,'내 팀',[['','선택'],['left','HOME'],['right','AWAY']]);
    const link=choice(box,'결과 목록 연결',[]);
    const result=choice(box,'결과',[['','직접 확인'],...['승','무','패','몰수승','몰수패'].map(t=>[t,t])]);
    const version=choice(box,'전술 버전',[['','미연결'],...versions.map(v=>[v.id,versionName(v)])]);
    const stats=editor(box);
    const ok=add(add(box,'label','점수·연결·통계 검수 완료'),'input');ok.type='checkbox';
    const r={...item,raw:item.score,box,score,side,link,result,version,stats,ok,note,i};rows.push(r);
    side.onchange=()=>{
      if(r.previous&& !confirm('내 팀을 바꾸면 수정한 통계를 원본 값으로 교체합니다. 계속할까요?')){side.value=r.previous;return}
      r.previous=side.value;
      stats.load({performance:side.value?item.sides[side.value==='left'?0:1]:{}});
      r.manual=r.customResult=false;update();
    };
    score.oninput=()=>{r.manual=r.customResult=false;update()};
    link.onchange=()=>{r.manual=true;r.customResult=r.customVersion=false;update()};
    result.onchange=()=>r.customResult=true;version.onchange=()=>r.customVersion=true;
    box.oninput=e=>{if(e.target!==ok)ok.checked=false};
  }
  el('detailRead').onclick=async()=>{
    if(busy)return;
    const batch=Array.from(files.files);
    if(!batch.length||batch.length>6){msg.textContent='상세 화면 1~6장을 선택하세요.';return}
    if(rows.length&&!confirm('현재 상세 검수 목록을 교체할까요?'))return;
    busy=true;save.disabled=true;host.replaceChildren();rows=[];
    try{
      saved=await reviews('list');const vs=await versions();
      for(const [i,file] of batch.entries()){
        msg.textContent=(i+1)+' / '+batch.length+' 판독 중';
        try{build(await inspect(file),i,vs)}catch{add(host,'p','상세 '+(i+1)+' · 표를 확인할 수 없어 제외했습니다.')}
      }
      update();msg.textContent=rows.length+'경기 검수 가능 · 판독 항목 수와 점수 일치 여부 기준입니다.';
    }catch{msg.textContent='저장 기록을 확인할 수 없습니다.'}
    finally{busy=false;save.disabled=!rows.length}
  };
  save.onclick=async()=>{
    if(busy)return;
    const selected=rows.filter(r=>r.ok.checked&&!r.box.disabled);
    if(!selected.length){msg.textContent='검수 완료한 경기를 선택하세요.';return}
    try{
      const records=selected.map(r=>{
        const p=data(r),linked=list.find(l=>l.origin===r.link.value);
        if(!p||!r.result.value||linked&&(linked.box.disabled||String(data(linked))!==String(p)||linked.result.value!==r.result.value))
          throw Error('상세 '+(r.i+1)+'의 방향·점수·연결 결과를 확인하세요.');
        const row={id:crypto.randomUUID(),revision:1,origin:linked?.origin||r.key,detailOrigin:r.key,
          goals:p[0],against:p[1],result:r.result.value,performance:r.stats.read(),versionId:r.version.value||null,
          title:'경기 상세 · '+p.join(' - '),updated:Date.now(),media:null,scenes:[],memo:'',task:''};
        if(!validDetail(row))throw Error('상세 '+(r.i+1)+'의 내 팀 기준 결과는 '+outcome(...p)+'입니다.');
        return row;
      });
      busy=true;save.disabled=true;
      const prior=await reviews('list');
      if(selected.some(r=>!r.ok.checked||r.box.disabled))throw Error('검수 내용이 바뀌었습니다. 다시 확인하세요.');
      for(const [i,row] of records.entries()){
        const keys=Object.keys(row.performance).filter(k=>row.performance[k]!=null);
        if(keys.length>=4&&[...prior,...records.slice(0,i)].some(s=>s.goals===row.goals&&s.against===row.against&&
          keys.every(k=>s.performance?.[k]===row.performance[k]))&&
          !confirm('상세 '+(selected[i].i+1)+' · 점수와 통계 '+keys.length+'개가 같은 기록이 있습니다. 다른 경기가 맞나요?'))return;
      }
      if(!confirm(records.map((r,i)=>'상세 '+(selected[i].i+1)+' · '+r.goals+'-'+r.against+' '+r.result+' · '+selected[i].link.selectedOptions[0].text).join('\n')+'\n검수한 '+records.length+'경기만 저장할까요?'))return;
      await importMatches(records);saved.push(...records);
      for(const r of selected){
        r.box.disabled=true;r.note.textContent='저장 완료';
        const l=list.find(x=>x.origin===r.link.value);if(l)l.box.disabled=true;
      }
      update();msg.textContent=records.length+'경기 저장 완료';
      try{await refresh()}catch{msg.textContent+=' · 목록을 새로고침하세요.'}
    }catch(e){msg.textContent=e.message}
    finally{busy=false;save.disabled=false}
  };
}
