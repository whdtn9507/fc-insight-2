// details.mjs | 외부 경로로 제공된 5장 양쪽 열을 수기 전사값과 비교한다. 원본·상대명 저장 금지.
import assert from 'node:assert/strict';
const expected=[[8,6,25,84,50,2,10,0,2,0,0,0],[11,9,36,88,50,0,4,1,0,0,0,0],[12,10,50,92,51,3,6,1,0,0,0,0],[3,2,66,89,49,0,3,0,0,0,0,0],[9,8,33,89,53,2,7,0,1,0,0,0],[7,7,57,90,47,0,9,0,2,0,0,0],[2,2,100,79,47,0,12,1,0,0,0,0],[6,5,33,84,53,2,2,0,3,0,0,0],[10,8,20,90,54,4,4,0,0,0,0,0],[3,3,100,84,46,0,5,1,2,0,0,0]];
export async function details({visit,ev,call,check,pause}){
  const files=JSON.parse(process.env.FC_DETAILS);
  await visit('review.html',390);
  await ev("const panel=document.querySelector('#performance');panel.querySelector('details').open=true;window.confirm=()=>true");
  const {root}=await call('DOM.getDocument');
  const {nodeId}=await call('DOM.querySelector',{nodeId:root.nodeId,selector:'#performance input[type=file]'});
  for(const [i,file] of files.entries()){
    await call('DOM.setFileInputFiles',{nodeId,files:[file]});
    const actual=await ev(`(async()=>{
      const {readTable,order}=await import('./js/detail-table.js');
      const bitmap=await createImageBitmap(panel.querySelector('input').files[0]);
      const c=document.createElement('canvas');c.width=bitmap.width;c.height=bitmap.height;
      c.getContext('2d').drawImage(bitmap,0,0,c.width,c.height);
      return readTable(c)?.map(s=>order.map(k=>s[k][0].value));
    })()`,true);
    assert.deepEqual(actual,expected.slice(i*2,i*2+2));
    if(i===0){
      const missing=await ev(`(async()=>{
        const {readTable}=await import('./js/detail-table.js');
        const {reconcile,inspectRows}=await import('./js/detail-ocr.js');
        const image=await createImageBitmap(panel.querySelector('input').files[0]);
        const c=document.createElement('canvas');c.width=image.width;c.height=image.height;
        const ctx=c.getContext('2d');ctx.drawImage(image,0,0);image.close();
        ctx.fillStyle='#e5e4e1';ctx.fillRect(33,164,50,26);
        const data=reconcile(readTable(c)[0]);
        const sample=text=>inspectRows([{text,x:0,y:0,h:24}],'left');
        return [data.values.shots??null,data.values.fouls,data.values.onTarget,
          reconcile(sample('7 슈팅 9'),sample('1 슈팅 9')).values.shots??null,
          reconcile(sample('1 2 슈팅 9')).values.shots??null];
      })()`,true);
      assert.deepEqual(missing,[null,0,6,null,null]);
      console.log('PASS blank vs zero, conflict and ambiguous digits');
    }
    for(const [j,side] of ['left','right'].entries()){
      await ev(`panel.querySelector('select').value='${side}';panel.querySelector('select').dispatchEvent(new Event('change'));
      for(const x of panel.querySelectorAll('input[type=text]'))x.value='';
      panel.querySelector('button').click()`);
      await check("!panel.querySelector('button').disabled");
      const result=await ev(`(async()=>{
        const {order}=await import('./js/detail-table.js');
        const {metrics}=await import('./js/match-data.js');
        const fields=panel.querySelectorAll('input[type=text]');
        return order.map(k=>fields[Object.keys(metrics).indexOf(k)].value);
      })()`,true);
      assert.deepEqual(result,expected[i*2+j].map(String));
      assert.equal(await ev('document.documentElement.scrollWidth<=innerWidth'),true);
    }
    console.log('PASS original',i+1,'HOME and AWAY, 24 values');
  }
  await storedCharts({visit,ev,check});
}
// 별도 Chrome의 IndexedDB에만 검증용 버전을 만든다.
export async function storedCharts({visit,ev,check}){
  const prepared=await ev(`(async()=>{
    const {versions,reviews}=await import('./js/storage.js');
    const {order}=await import('./js/detail-table.js');
    const {transfer,validateBackup}=await import('./js/backup.js');
    const players='LS RS LAM RAM LDM RDM LB LCB RCB RB GK'.split(' ').map((position,slot)=>({name:'QA'+slot,position,slot,level:'',attack:'',defense:'',season:'',orders:''}));
    const base={players,squadId:crypto.randomUUID(),parentId:null,squad:'QA',label:'test',back:'',front:'',set:''};
    const a=await versions(base),b=await versions({...base,parentId:a.id,front:'짧은 패스'});
    const samples=${JSON.stringify(expected)};
    const scores=[[2,4],[6,2],[3,4],[2,2],[2,3]];
    for(const [i,[goals,against]] of scores.entries()){
      const performance=Object.fromEntries(order.map((k,n)=>[k,samples[i*2][n]]));
      await reviews('save',{id:crypto.randomUUID(),title:'QA'+i,goals,against,performance,task:'QA',memo:'',media:null,scenes:[],revision:1,updated:Date.now()+i*100,versionId:i<2?a.id:b.id});
    }
    return validateBackup(await transfer()).reviews.length;
  })()`,true);
  assert.equal(prepared,5);
  for(const width of [320,390,768,1440]){
    await visit('analysis.html',width);
    await check("document.querySelector('#effects').textContent.includes('짧은 패스')");
    await ev("for(const id of ['chartMetric','effectMetric']){const m=document.getElementById(id);m.value='conversion';m.dispatchEvent(new Event('change'))}");
    await check("document.querySelectorAll('#matchPlot .plotRow').length===5&&document.querySelector('#effects').textContent.includes('37.5%')");
    await check("document.documentElement.scrollWidth<=innerWidth");
    await check("document.querySelectorAll('#versionTotals tbody tr').length===2");
    assert.equal(await ev('document.documentElement.scrollWidth<=innerWidth'),true);
    await ev(`const el=id=>document.getElementById(id);
      function choose(id,text){const s=el(id);s.value=[...s.options].find(o=>o.text.startsWith(text)).value;s.dispatchEvent(new Event('change'))}
      choose('matchA','QA0');choose('matchB','QA1');choose('versionMetric','슛 성공률');`);
    await check("el('matchDifference').textContent.includes('+25%p')&&el('versionTotals').textContent.includes('37.5% (2)')");
    await check("el('matchA').value!==el('matchB').value");
    await ev("el('scope').value='none';el('scope').dispatchEvent(new Event('change'))");
    await check("el('matchSelectors').hidden&&!el('matchDifference').querySelector('table')");
  }
  console.log('PASS version averages, comparison, backup and 4 widths');
}
