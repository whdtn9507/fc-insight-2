// final.mjs | browser.mjs 임시 Chrome 전용 복구·오류·레이아웃 검사. 실제 사용자 데이터 접근 금지.
import assert from 'node:assert/strict';
export async function finalQA({visit,check,call,ev,pause}){
  const result=await ev(`(async()=>{
    const {transfer,validateBackup}=await import('./js/backup.js');
    const {reviews}=await import('./js/storage.js');
    const saved=validateBackup(JSON.parse(JSON.stringify(await transfer())));
    const [row]=saved.reviews;
    if(!row.versionId||saved.versions.length!==2)return 'fixture';
    const bad=structuredClone(saved);
    bad.reviews[0].versionId=crypto.randomUUID();
    try{await transfer(bad);return 'missing reference accepted'}catch{}
    const conflict=structuredClone(saved);
    conflict.reviews.unshift({...row,id:crypto.randomUUID()});
    conflict.reviews[1].task='collision';
    try{await transfer(conflict);return 'collision accepted'}catch{}
    if((await reviews('list')).length!==1)return 'partial write';
    await reviews('delete',row);
    if(await transfer(saved)!==1||await transfer(saved)!==0)return 'merge';
    if(JSON.stringify(await transfer())!==JSON.stringify(saved))return 'mismatch';
    return 'ok';
  })().catch(e=>String(e))`,true);
  assert.equal(result,'ok');
  console.log('PASS JSON round trip, missing reference, atomic rollback, idempotence');
  // 임시 프로필의 별도 출처 저장소를 비운 뒤 실제 JSON 파일 입력 경로로 복원한다.
  const json=await ev(`(async()=>JSON.stringify(await (await import('./js/backup.js')).transfer()))()`,true);
  assert.ok(JSON.parse(json).versions.length===2);
  await call('Storage.clearDataForOrigin',{origin:'http://127.0.0.1:5210',storageTypes:'indexeddb'});
  await visit('review.html',390);
  await check('document.querySelector("#historyStatus").textContent.includes("아직")');
  await ev(`document.querySelector('#backup').open=true;
    const files=new DataTransfer();files.items.add(new File([${JSON.stringify(json)}],'test.json',{type:'application/json'}));
    const field=document.querySelector('#backupFile');field.files=files.files;field.dispatchEvent(new Event('change'))`);
  await check('document.querySelector("#backupStatus").textContent.includes("3건 추가")&&document.querySelector("#tactic").options.length===3');
  await check('document.querySelector(".entry a").href.includes("tactics.html?id=")');
  console.log('PASS empty profile file restore: 2 versions + linked match');
  for(const width of [320,390,720,768,1024,1440,1920]){
    for(const page of ['','dashboard.html','review.html','tactics.html']){
      await visit(page,width);
      assert.equal(await ev(`[...document.querySelectorAll('input:not([type=hidden]),textarea,select')].every(n=>n.labels.length||n.getAttribute('aria-label'))`),true,page+' labels');
      assert.equal(await ev('matchMedia("(prefers-reduced-motion: reduce)").matches'),true);
      if(page==='review.html')await ev('document.querySelector("#backup").open=true');
      if(page==='dashboard.html')await ev('document.querySelector("#toggle").click()');
      assert.equal(await ev('document.documentElement.scrollWidth<=innerWidth'),true,page+' expanded '+width);
    }
    console.log('PASS width',width);
  }
  await visit('dashboard.html',390);
  const key=async(key,code)=>{
    for(const type of ['keyDown','keyUp'])await call('Input.dispatchKeyEvent',{type,key,code:key,windowsVirtualKeyCode:code,text:key==='Enter'&&type==='keyDown'?'\r':''});
  };
  await key('Tab',9);
  await check('document.activeElement.matches("header .brand")');
  await key('Tab',9);
  await check('document.activeElement.id==="hamburger"');
  await key('Enter',13);
  await check('document.querySelector("#mobileMenu").open&&document.querySelectorAll("#mobileMenu nav a").length===14');
  await key('Escape',27);
  await check('document.activeElement.id==="hamburger"&&!document.querySelector("#mobileMenu").open');
  await visit('dashboard.html',1440);
  await key('Tab',9);
  for(let i=0;i<3;i++){
    await key('Tab',9);
    await check('document.activeElement===document.querySelectorAll("header nav button")['+i+']');
  }
  await key('Tab',9);
  await check('document.activeElement.id==="toggle"');
  await key('Enter',13);

  await check('document.activeElement.closest("#menu")!==null');
  await key('Escape',27);
  await check('document.activeElement.id==="toggle"&&document.querySelector("#menu").hidden');
  await ev('document.querySelector("[data-action=open]").click()');
  await check('document.querySelector("dialog").open');
  await key('Escape',27);
  await check('!document.querySelector("dialog").open');
  await visit('review.html',390);
  await ev(`document.querySelector('#backup').open=true;
   const data=new DataTransfer();data.items.add(new File(['{broken'],'bad.json',{type:'application/json'}));
   const input=document.querySelector('#backupFile');input.files=data.files;input.dispatchEvent(new Event('change'))`);
  await check('document.querySelector("#backupStatus").textContent.includes("실패")&&document.querySelectorAll(".entry").length===1');
  await ev(`document.querySelector(".entry button").click();document.querySelector("#task").value="수정본";
    window.oldOpen=IDBFactory.prototype.open;IDBFactory.prototype.open=()=>{throw new DOMException("denied","SecurityError")};
    document.querySelector("#save").click()`);
  await check('document.querySelector("#message").textContent.includes("실패")&&document.querySelector("#task").value==="수정본"');
  await ev('IDBFactory.prototype.open=window.oldOpen;document.querySelector("#save").click()');
  await check('document.querySelector("#message").textContent.includes("저장했습니다")');
  await pause(100);
  console.log('PASS keyboard, malformed file, simulated IDB denial and retry');
}
