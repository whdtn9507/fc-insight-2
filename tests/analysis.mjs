// analysis.mjs | browser.mjs 임시 프로필에만 두 번째 경기와 직접 판정한 과제 결과를 기록한다.
import assert from 'node:assert/strict';
export async function analysisQA({visit,check,ev}){
  await visit('analysis.html',390);
  await check('document.querySelector("#comparison table")!==null');
  await check('document.querySelector("#comparison tbody tr:nth-child(4) td:last-child").textContent==="—"');
  await check("document.querySelector('#effects').textContent.includes('비교 보류')");
  await visit('review.html',390);
  await check('document.querySelector("#prior").options.length===2&&document.querySelector("#tactic").options.length===3');
  await ev(`const f=id=>document.getElementById(id);
    f("title").value="과제 시험";f("goals").value=2;f("against").value=1;
    f("task").value="다음 과제";f("tactic").selectedIndex=1;
    f("prior").selectedIndex=1;f("prior").dispatchEvent(new Event("change"));
    f("outcome").value="missed";f("trialNote").value="<b>사용자 판정</b>";f("save").click()`);
  await check('document.querySelectorAll(".entry").length===2');
  await visit('analysis.html',1440);
  await check('document.querySelector("#summary").textContent.includes("50%")');
  await check('document.querySelector("#comparison tbody tr:nth-child(4) td:last-child").textContent==="+100%p"');
  await check('document.querySelector("#outcomes").textContent.includes("달성률 0%")&&!document.querySelector("#trials b")');
  await check("document.querySelector('#effects .delta').textContent.includes('+100%p')");
  await check("document.querySelectorAll('#matchPlot .plotRow').length===2");
  await check("document.querySelector('#distribution').textContent.includes('승 1')");
  await ev("const metric=document.getElementById('effectMetric');metric.value='rate';metric.dispatchEvent(new Event('change'))");
  await check("document.querySelector('#effects').textContent.includes('비교 보류')");
  assert.equal(await ev(`(async()=>{
    const {transfer,validateBackup}=await import('./js/backup.js');
    const copy=validateBackup(JSON.parse(JSON.stringify(await transfer())));
    const trialRow=copy.reviews.find(r=>r.trial?.state==='missed');
    if(!trialRow)return false;
    const {reviews}=await import('./js/storage.js');
    await reviews('delete',trialRow);
    if(await transfer(copy)!==1)return false;
    if(!(await reviews('list')).some(r=>r.id===trialRow.id&&r.trial?.state==='missed'))return false;
    copy.reviews.find(r=>r.trial).trial.state='invalid';
    try{validateBackup(copy);return false}catch{return true}
  })()`,true),true);
  await ev('const s=document.querySelector("#scope");s.value="none";s.dispatchEvent(new Event("change"))');
  await check('document.querySelector("#summary strong").textContent==="—"');
  for(const width of [320,390,768,1024,1920])await visit('analysis.html',width);
  await visit('review.html',390);
  await check('document.querySelectorAll(".entry").length===2');
  await ev('document.querySelector(".entry button").click()');
  await check('document.querySelector("#outcome").value==="missed"&&document.querySelector("#trialNote").value.includes("사용자 판정")');
  console.log('PASS trial form, backup validation, v1/v2 deltas, empty group and responsive analysis');
}
