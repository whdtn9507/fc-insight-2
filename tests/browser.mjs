// browser.mjs | 임시 Chrome 프로필로 로컬 및 Pages 화면과 터치 조작 검사. 본인 프로필 사용 금지.
import {server as local} from '../server.mjs';
import {createServer} from 'node:http';
import {mkdtemp,readFile,rm} from 'node:fs/promises';
import {spawn} from 'node:child_process';
import {resolve,join} from 'node:path';
import {tmpdir} from 'node:os';
import assert from 'node:assert/strict';
import {once} from 'node:events';
// Pages는 외부 파일을 읽지 않고 지정한 산출물만 하위 경로로 제공한다.
const pages=process.argv.includes('--pages');
const server=pages?createServer(async(req,res)=>{
  const path=req.url.split('?')[0].replace('/fc-insight-2/','');
  if(!/^(?:(?:css|js|fonts)\/)?[A-Za-z0-9-]+\.(html|js|css|svg|woff2)$/.test(path))return res.writeHead(404).end();
  try{
    const bytes=await readFile((process.env.FC_PAGES_DIR||'pages-dist')+'/'+path);
    res.setHeader('Content-Type',({woff2:'font/woff2',js:'text/javascript',css:'text/css',html:'text/html; charset=utf-8',svg:'image/svg+xml'})[path.split('.').pop()]);
    res.end(bytes);
  }catch{res.writeHead(404).end()}
}):local;
server.listen(pages?0:5210,'127.0.0.1');
await once(server,'listening');
const profile=await mkdtemp(join(tmpdir(),"fc2-test-"));
const child=spawn("C:/Program Files/Google/Chrome/Application/chrome.exe",["--headless","--disable-gpu","--disable-background-networking","--no-first-run","--remote-debugging-port=0","--user-data-dir="+profile,"about:blank"],{windowsHide:true,stdio:"ignore"});
const pause=ms=>new Promise(r=>setTimeout(r,ms));let ws;
try{
 let port;for(let i=0;i<100&&!port;i++){try{port=(await readFile(join(profile,"DevToolsActivePort"),"utf8")).split("\n")[0];}catch{await pause(60);}}
 const tabs=await (await fetch("http://127.0.0.1:"+port+"/json/list")).json();
 ws=new WebSocket(tabs.find(tab=>tab.type==="page").webSocketDebuggerUrl);
 await new Promise((r,j)=>{ws.addEventListener("open",r,{once:true});ws.addEventListener("error",j,{once:true});});
 let id=0;const pending=new Map();
 ws.addEventListener("message",e=>{const msg=JSON.parse(e.data);if(pending.has(msg.id)){const [r,j]=pending.get(msg.id);pending.delete(msg.id);msg.error?j(Error(msg.error.message)):r(msg.result);}});
 const call=(method,params={})=>new Promise((r,j)=>{pending.set(++id,[r,j]);ws.send(JSON.stringify({id,method,params}));});
 const ev=async (expression,awaitPromise=false)=>(await call("Runtime.evaluate",{expression,returnByValue:true,awaitPromise})).result.value;
 await call("Page.enable");
 await call("Emulation.setEmulatedMedia",{features:[{name:"prefers-reduced-motion",value:"reduce"}]});

 const visit=async (path,width)=>{
   await call('Emulation.setDeviceMetricsOverride',{width,height:900,deviceScaleFactor:1,mobile:false});
   await call('Page.navigate',{url:(pages?'http://127.0.0.1:'+server.address().port+'/fc-insight-2/':'http://127.0.0.1:5210/')+path});
   await pause(400);
   assert.equal(await ev('document.documentElement.scrollWidth<=innerWidth'),true,path+width);
 };
 const check=async expression=>{
   for(let i=0;i<40;i++){
     if(await ev(expression,true))return;
     await pause(75);
   }
   throw Error(expression+' '+await ev('document.body.innerText.slice(-400)'));
 };

 if(pages){
   const errors=[];
   ws.addEventListener('message',e=>{
     const m=JSON.parse(e.data);
     if(m.method==='Runtime.exceptionThrown'||m.method==='Network.responseReceived'&&m.params.response.status>=400&&!m.params.response.url.endsWith('favicon.ico'))errors.push(m.method+' '+(m.params.exceptionDetails?.exception?.description||m.params.response?.url));
   });
   await call('Runtime.enable');await call('Network.enable');
   if(process.argv.includes('--sections')){
     const {writeFile}=await import('node:fs/promises');
     for(const width of [320,390,1440]){
       await visit('index.html',width);
       await check("document.querySelector('#caseTitle').textContent.length>0");
       for(const part of ['how','try','faq']){
         await ev("document.querySelector('#"+(part==='try'?'intro':part)+"').scrollIntoView({behavior:'instant'})");
         if(part==='try')await ev("document.querySelector('[data-quiz]').click()");
         if(part==='faq')await ev("document.querySelector('#faq summary').click()");
         if(part==='try')await check("!document.getElementById('try')&&document.querySelector('#quickPanel:modal')&&document.querySelector('#quickPanel').getBoundingClientRect().bottom<=innerHeight");
         await pause(250);
         await check("document.documentElement.scrollWidth<=innerWidth&&(!document.querySelector('dialog[open]')||document.querySelector('dialog[open]').scrollWidth<=document.querySelector('dialog[open]').clientWidth)");
         const shot=await call('Page.captureScreenshot',{format:'jpeg',quality:90,clip:{x:0,y:await ev('scrollY'),width,height:900,scale:width===1440?.5:.8}});
         await writeFile(join(process.env.FC_SHOTS,part+width+'.jpg'),Buffer.from(shot.data,'base64'));
         if(part==='try'){
           await ev("document.querySelector('#dismiss').click();location.hash='try'");
           await check("document.querySelector('#quickPanel:modal')&&location.hash===''");
           for(const type of ['keyDown','keyUp'])await call('Input.dispatchKeyEvent',{type,key:'Escape',code:'Escape',windowsVirtualKeyCode:27});
           await check("!document.querySelector('#quickPanel[open]')&&document.activeElement.matches('[data-quiz]')");
         }
       }
       console.log('PASS sections',width);
     }

   }
   for(const width of [390,1440])for(const [name,selector] of Object.entries({index:'#field span',dashboard:'#analysis h3',growth:'#totals',coach:'#diagnosis',skills:'#catalog button',profile:'#questions .rate',review:'#performance details',tactics:'#versions',analysis:'#versionTotals'})){
     await visit(name+'.html',width);
     if(errors.length)throw Error(errors.join(' / '));
     await check("!!document.querySelector('"+selector+"')");
     await check("!document.querySelector('#ocr:not([hidden]),#merge:not([hidden])')");
     if(name==='dashboard')await check("document.getElementById('remove').offsetHeight===0");
     if(name==='profile')await check("[...document.querySelectorAll('#tags legend')].every(l=>l.offsetHeight>0&&getComputedStyle(l).backgroundColor==='rgba(0, 0, 0, 0)')");
     if(name==='dashboard'){await ev("document.querySelector('[data-action=goal]').click()");await check("document.querySelector('#analysis').textContent.includes('크로스')")}
     if(name==='skills'){
       // 같은 장치에서 탭을 전환해도 조작도·검색·선택 상자·첫 기술의 위치가 유지되어야 한다.
       const layout=()=>ev("['#keyGuide','#search','#category,#starLevels','#catalog button'].map(s=>{const r=Array.from(document.querySelectorAll(s)).find(n=>n.offsetWidth).getBoundingClientRect();return [r.x,r.y+scrollY,r.width].map(Math.round)})");
       const basicLayout=await layout();
       await ev("document.querySelector('[data-group=tricks]').click()");
       assert.deepEqual(await layout(),basicLayout);
       await check("document.querySelectorAll('#catalog .combo').length===4");
       await check("document.querySelectorAll('#catalog button').length===4&&document.querySelector('#starLevels').options.length===6&&document.documentElement.scrollWidth<=innerWidth");
       await ev("document.querySelector('[data-device=gamepad]').click()");
       await check("document.querySelectorAll('#pad .lit').length===2&&document.documentElement.scrollWidth<=innerWidth");
       await ev("document.querySelector('[data-device=keyboard]').click();document.querySelector('[data-group=basic]').click()");
       await check("document.querySelector('#search').offsetWidth<=288&&document.querySelector('#category').offsetWidth<=142&&getComputedStyle(document.querySelector('#category')).paddingRight===(innerWidth<=680?'32px':'38px')&&!document.querySelector('#detail,#moreSkill')&&document.querySelector('#search').offsetHeight>=44");
       await check("document.querySelector('#keyboard .lit')&&document.querySelectorAll('#catalog button').length===17");
       if(process.env.FC_SHOTS){
         await pause(480);
         const shot=await call('Page.captureScreenshot',{format:'jpeg',quality:90,clip:{x:0,y:0,width,height:900,scale:width===1440?.5:.8}});
         const {writeFile}=await import('node:fs/promises');
         await writeFile(join(process.env.FC_SHOTS,'keys'+width+'.jpg'),Buffer.from(shot.data,'base64'));
         await check("!document.querySelector('#updates,#patchList,#patch')");
       }
     }
     if(name==='index'){
       if(process.env.FC_SHOTS){
         await pause(550);
         const shot=await call('Page.captureScreenshot',{format:'jpeg',quality:90,clip:{x:0,y:0,width,height:900,scale:width===1440?.5:.8}});
         const {writeFile}=await import('node:fs/promises');
         await writeFile(join(process.env.FC_SHOTS,'hero'+width+'.jpg'),Buffer.from(shot.data,'base64'));
       }
       await check("document.querySelectorAll('#field span').length===11&&document.documentElement.scrollWidth<=innerWidth");
       await ev("document.querySelector('#presets button:nth-child(2)').click();document.querySelectorAll('.choices button')[1].click();document.querySelector('[data-quiz]').click();for(let i=0;i<3;i++)document.querySelector('#quiz button').click()");
       await check("document.querySelector('#field span').textContent==='LW'&&document.querySelector('#quiz a').getAttribute('href')==='profile.html'&&document.querySelector('#quickPanel:modal')&&document.querySelector('#caseTitle').textContent.includes('잃은')");
       await ev("document.querySelector('#quiz button').click()");
       await check("document.querySelector('#quiz h3').textContent.includes('1 / 3')");
       await ev("document.querySelector('#dismiss').click();document.querySelector('#faq summary').click()");
       await check("!document.querySelector('#quickPanel:modal')&&document.querySelector('#faq details').open&&document.querySelectorAll('.tools a').length===4&&!document.querySelector('.tools').textContent.includes('↗')");
       if(width===390)await ev("document.querySelector('#hamburger').click()");
       const scope=width===390?'#mobileMenu':'header';
       await ev("document.querySelector('"+scope+" nav button').click()");
       await check("document.querySelector('"+scope+" nav a').offsetWidth>0&&document.querySelector('"+scope+" .dashLink').getAttribute('href')==='dashboard.html'");
     }
     console.log('PASS Pages',name,width);
   }
   // 실제 터치 이벤트로 스크롤, 길게 눌러 이동, 교환, 취소를 검증한다.
   await call('Emulation.setTouchEmulationEnabled',{enabled:true});
   for(const width of [320,390,768]){
     await visit('tactics.html',width);
     await call('Emulation.setDeviceMetricsOverride',{width,height:740,deviceScaleFactor:2,mobile:true});
     const center=async()=>{
       await ev("document.getElementById('pitch').scrollIntoView({block:'center',behavior:'instant'})");
       await pause(180);
       return ev("[...document.querySelectorAll('#pitch button')].map(b=>{const r=b.getBoundingClientRect();return {x:r.x+r.width/2,y:r.y+r.height/2}})");
     };
     const touch=(type,p)=>call('Input.dispatchTouchEvent',{type,touchPoints:p?[p]:[]});
     let pts=await center(), y=await ev('scrollY');
     await touch('touchStart',pts[3]);
     for(let i=1;i<=5;i++)await touch('touchMove',{x:pts[3].x,y:pts[3].y-20*i});
     await pause(150);await touch('touchEnd');
     await check("scrollY>"+y+"&&document.querySelectorAll('#pitch button')[3].dataset.slot==='9'");
     await pause(300);
     pts=await center();y=await ev('scrollY');
     const mid={x:(pts[2].x+pts[3].x)/2,y:pts[3].y};
     async function slide(from,to,end='touchEnd'){
       await touch('touchStart',from);await pause(390);
       await check("!!document.querySelector('#pitch .moving')");
       await touch('touchMove',{x:from.x,y:from.y+65});
       await touch('touchMove',to);await touch(end);await pause(120);
       await check("Math.abs(scrollY-"+y+")<2&&!document.querySelector('#pitch .moving')");
     }
     await slide(pts[3],mid,'touchCancel');
     await check("document.querySelectorAll('#pitch button')[3].dataset.slot==='9'");
     await slide(pts[3],mid);
     await check("document.getElementById('position').value==='CAM'");
     await slide(mid,pts[2]);
     await check("document.getElementById('position').value==='LAM'&&document.querySelectorAll('#pitch button')[2].textContent.startsWith('CAM')");
     await ev('window.onbeforeunload=null');
     console.log('PASS touch scroll, cancel, move, swap',width);
   }
   await call('Emulation.setTouchEmulationEnabled',{enabled:false});
   await (await import('./details.mjs')).storedCharts({visit,ev,check});
   await visit('dashboard.html',390);
   await check("document.querySelectorAll('#formation>span').length===11&&document.querySelector('#myForm .donut')");
   await check("document.querySelector('#myForm').textContent.includes('1승 1무 3패')");
   await check("getComputedStyle(document.querySelector('.desk section')).animationName==='none'");
   await ev("document.getElementById('latestReport').click()");
   await check("!!document.querySelector('.matchReport[open]')");
   await call('Emulation.setEmulatedMedia',{features:[{name:'prefers-reduced-motion',value:'no-preference'}]});
   for(const width of [320,390,768,1024,1440,1920]){
     for(const page of ['index','dashboard','review','tactics','analysis','profile','skills','coach','growth','example']){
       await visit(page+'.html',width);
       if(width<=800){
         await check("document.querySelector('header nav').offsetWidth===0&&document.getElementById('hamburger').offsetWidth>=44");
         await ev("document.getElementById('hamburger').click()");
         await check("document.querySelector('#mobileMenu').open&&document.querySelectorAll('#mobileMenu nav a').length===10&&document.querySelector('#mobileMenu').scrollWidth<=innerWidth");
         await ev("document.querySelector('#mobileMenu>button').click()");
       }
       if(page==='tactics'){
         await check("document.getElementById('formationSelect').value==='4-2-2-2'");
         await ev("const preset=document.getElementById('formationSelect');preset.value='4-3-3';preset.dispatchEvent(new Event('change'))");
         await check("document.querySelector('#pitch button').textContent.startsWith('LS')");
         await ev("document.getElementById('applyFormation').click()");
         await check("preset.value==='4-3-3'&&document.querySelectorAll('#pitch button').length===11&&document.getElementById('applyFormation').disabled");
         await ev("window.onbeforeunload=null");
       }
       if(page==='review'){
         await check("!!document.querySelector('.matchReport')");
         await ev("document.querySelector('.matchReport').open=true;document.querySelector('.matchReport').scrollIntoView()");
       }
       if(page==='analysis')await check("document.getElementById('firstStep').hidden&&document.querySelector('.nextStep').offsetHeight>0");
       if(page==='dashboard')await check("getComputedStyle(document.querySelector('.desk section')).animationName==='enter'");
       await check("document.documentElement.scrollWidth<=innerWidth");
       if([390,1440].includes(width)&&process.env.FC_SHOTS){
         await pause(650);
         const shot=await call('Page.captureScreenshot',{format:'jpeg',quality:88,clip:{x:0,y:await ev('scrollY'),width,height:900,scale:width===1440?.5:.76}});
         const {writeFile}=await import('node:fs/promises');
         await writeFile(join(process.env.FC_SHOTS,page+width+'.jpg'),Buffer.from(shot.data,'base64'));
       }
     }
     console.log('PASS saved records, report and motion',width);
   }
   assert.deepEqual(errors,[]);
 }
 else if(process.argv.includes('--menu'))await (await import('./menu.mjs')).menu({visit,ev,check});
 else if(process.argv.includes('--example'))await (await import('./example.mjs')).example({visit,ev,check});
 else if(process.argv.includes('--growth'))await (await import('./growth.mjs')).growth({visit,ev,check});
 else if(process.argv.includes('--coach'))await (await import('./coach.mjs')).coach({visit,ev,check});
 else if(process.argv.includes('--skills'))await (await import('./skills.mjs')).skills({visit,ev,check});
 else if(process.argv.includes('--profile'))await (await import('./profile.mjs')).profile({visit,ev,check});
 else if(process.argv.includes('--contracts'))await (await import('./contracts.mjs')).contracts({visit,ev});
 else if(process.argv.includes('--batch'))await (await import('./batch.mjs')).batch({visit,ev,call,check,pause});
 else if(process.argv.includes('--details'))await (await import('./details.mjs')).details({visit,ev,call,check,pause});
 else if(process.argv.includes('--matches'))await (await import('./matches.mjs')).matches({visit,ev,call,check,pause});
 else if(process.argv.includes('--combined'))await (await import('./combined.mjs')).combined({visit,ev,call,check,pause});
 else if(process.argv.includes('--captures'))await (await import('./captures.mjs')).captures({visit,ev,call,check,pause});
 else {
 const file=async name=>{
   const {root}=await call('DOM.getDocument');
   const {nodeId}=await call('DOM.querySelector',{nodeId:root.nodeId,selector:'#file'});
   await call('DOM.setFileInputFiles',{nodeId,files:[resolve('web/media/'+name)]});
 };
 await visit('media/sample-1.jpg',390);
 assert.equal(await ev(`new Promise(resolve=>{
   const req=indexedDB.open('fc-insight-2',${process.argv.includes('--v2')?2:1});
   req.onupgradeneeded=()=>{
     req.result.createObjectStore('demoTasks').put('기존 과제','next');
     if(req.result.version===2)req.result.createObjectStore('reviews',{keyPath:'id'}).add({id:'old',revision:1,title:'기존 경기',task:'과거 기록',goals:1,against:0,scenes:[],updated:1});
   };
   req.onsuccess=()=>{req.result.close();resolve(true)};
 })`,true),true);
 await visit('dashboard.html',390);
 await check('document.querySelector("#task").textContent==="기존 과제"');
 if(process.argv.includes('--v2')){
   assert.equal(await ev(`(async()=>{const {reviews}=await import('./js/storage.js');const [row]=await reviews('list');if(row?.task!=='과거 기록'||row.versionId)return false;await reviews('delete',row);return true})()`,true),true);
   console.log('PASS v2 migration');
 }
 await visit('review.html',390);
 await check('document.querySelector("#historyStatus").textContent.includes("아직")');
 await file('sample-3.mp4');
 await check('document.querySelector("#video").duration===7');
 await ev(`document.querySelector('#title').value='<b>테스트</b>';
 document.querySelector('#goals').value='0';document.querySelector('#against').value='1';
 document.querySelector('#task').value='첫 과제';document.querySelector('#add').click();
 document.querySelector('.fact').value='관찰 메모';document.querySelector('.cause').value='가설';document.querySelector('.start').value='1';document.querySelector('.end').value='9';
 document.querySelector('#save').click()`);
 await check('document.activeElement.className==="end"');
 await ev('document.querySelector(".end").value="2";document.querySelector(".play").click()');
 await check('!document.querySelector("video").paused');
 await check('document.querySelector("video").paused && Math.abs(document.querySelector("video").currentTime-2)<0.1');
 await ev('document.querySelector("#save").click()');
 await check('document.querySelectorAll(".entry").length===1&&!document.querySelector(".entry b")');
 assert.equal(await ev(`(async()=>{const {validateBackup,transfer}=await import('./js/backup.js');return validateBackup(await transfer()).reviews[0].scenes.length})()`,true),1);
 await ev('document.querySelector("#clear").click();document.querySelector("#title").value="두번째";document.querySelector("#task").value="과제2";document.querySelector("#goals").value="0";document.querySelector("#against").value="0";document.querySelector("#save").click()');
 await check('document.querySelectorAll(".entry").length===2');
 await visit('review.html',1440);
 await check('document.querySelectorAll(".entry").length===2');
 await ev('document.querySelectorAll(".entry")[1].querySelector("button").click()');
 await check('document.querySelector(".play").disabled&&document.querySelector(".fact").value==="관찰 메모"&&document.querySelector("#task").value==="첫 과제"');
 await file('sample-4.mp4');
 await check('document.querySelector("#mediaState").textContent.includes("다른 영상")');
 await file('sample-3.mp4');
 await check('!document.querySelector(".play").disabled');
 await ev('document.querySelector("#task").value="수정";document.querySelector("#save").click()');
 await check('document.querySelector(".entry p").textContent==="수정"');
 assert.equal(await ev(`(async()=>{const {reviews}=await import('./js/storage.js');const rows=await reviews('list');try{await reviews('save',rows[0]);return false}catch(e){return e.message==='conflict'&&rows.some(x=>x.media===null&&!x.scenes.length)}})()`,true),true);
 ws.addEventListener('message',e=>{if(JSON.parse(e.data).method==='Page.javascriptDialogOpening')call('Page.handleJavaScriptDialog',{accept:true})});
 await ev('setTimeout(()=>document.querySelector(".delete").click(),10)');
 await check('document.querySelectorAll(".entry").length===1');
 await visit('review.html',390);
 await check('document.querySelectorAll(".entry").length===1&&document.querySelector(".entry p").textContent==="과제2"');
 await visit('dashboard.html',390);
 await check('document.querySelector("#film").duration===10');
 await ev('document.querySelector("[data-save]").click()');
 await check('document.querySelector("#notice").textContent.includes("저장했습니다")');
 await visit('dashboard.html',1440);
 await check('!document.querySelector("#remove").hidden');
 await visit('tactics.html',390);
 await check('document.querySelectorAll("#pitch button").length===11');
 // 이름을 넣기 전에는 포지션만 보인다.
 await check('[...document.querySelectorAll("#pitch button")].every(b=>/^[A-Z]+$/.test(b.textContent)&&b.ariaLabel.startsWith(b.textContent+" · "))');
 await check('document.querySelectorAll("#playerPanel details:not([open])").length===2&&!document.querySelector("#playerPanel").open');
 // 가장 아래 선수도 휴대폰 편집창에 가려지지 않아야 한다.
 await ev('document.querySelectorAll("#pitch button")[10].click()');
 await check('document.querySelectorAll("#pitch button")[10].getBoundingClientRect().bottom<=document.querySelector("#playerPanel").getBoundingClientRect().top');
 await ev('document.querySelector("#pitch button").click();document.querySelector("#next").click()');
 await check('document.querySelector("#playerPanel").open&&document.activeElement.id==="name"&&document.querySelector("#playerHeading").textContent.includes("2 / 11")');
 await ev('document.querySelector("#name").dispatchEvent(new KeyboardEvent("keydown",{key:"Enter",bubbles:true,cancelable:true}))');
 await check('document.querySelector("#playerHeading").textContent.includes("3 / 11")&&!document.querySelector("#feedback").textContent');
 await ev('document.querySelector("#name").dispatchEvent(new KeyboardEvent("keydown",{key:"Escape",bubbles:true,cancelable:true}))');
 await check('!document.querySelector("#playerPanel").open&&document.activeElement===document.querySelectorAll("#pitch button")[2]');
 await ev('document.querySelector("#pitch button").click()');
 // 이름을 넣으면 해당 선수 아래에만 이름이 나오고 편집창에서 바로 확인된다. 지우면 사라진다.
 await ev('{const n=document.getElementById("name");n.value="음바페";n.dispatchEvent(new Event("input"))}');
 await check('document.querySelectorAll("#pitch button span").length===1&&document.querySelector("#pitch button span").textContent==="음바페"&&document.querySelector("#nameState").textContent.startsWith("✓ 음바페 추가됨 (1/11명)")');
 await ev('{const n=document.getElementById("name");n.value="";n.dispatchEvent(new Event("input"))}');
 await check('!document.querySelector("#pitch button span")&&!document.querySelector("#nameState").classList.contains("done")');
 await ev(`window.setField=(id,value)=>{const n=document.getElementById(id);n.value=value;n.dispatchEvent(new Event('input'));n.dispatchEvent(new Event('change'))};
 setField('squad','스페인');setField('label','기본');setField('front','측면');
 document.querySelector('#save').click()`);
 await check('document.querySelector("#playerError").textContent.includes("11명")');
 await ev(`for(let i=0;i<11;i++){
 document.querySelectorAll('#pitch button')[i].click();setField('name',i===3?'니코':'선수'+i)}
 setField('position','CB')`);
 await check('document.querySelector("#playerError").textContent.includes("GK")&&document.querySelector("#position").value==="GK"');
 // 포지션을 고르면 그 자리로 이동하고, 이미 맡은 선수가 있으면 서로 바뀐다.
 await ev("document.querySelectorAll('#pitch button')[3].click();setField('position','RM')");
 await check("document.querySelectorAll('#pitch button')[3].dataset.slot==='14'&&document.querySelectorAll('#pitch button')[3].textContent.startsWith('RM')");
 await ev("setField('position','LAM')");
 await check("document.querySelectorAll('#pitch button')[3].dataset.slot==='5'&&document.querySelectorAll('#pitch button')[2].textContent.startsWith('RM')");
 await ev("setField('position','RM');setField('position','RAM')");
 await check("document.querySelectorAll('#pitch button')[3].dataset.slot==='9'&&document.querySelectorAll('#pitch button')[2].dataset.slot==='5'&&document.getElementById('formationSelect').value==='4-2-2-2'");
 await ev(`document.querySelector('#closePlayer').click();
 document.getElementById('pitch').scrollIntoView({block:'center'});`);
 const points=await ev(`[...document.querySelectorAll('#pitch button')].map(b=>{const r=b.getBoundingClientRect();return {x:r.x+r.width/2,y:r.y+r.height/2}})`);
 async function dragTo(target){
   await call('Input.dispatchMouseEvent',{type:'mousePressed',...points[3],button:'left',buttons:1,clickCount:1});
   await call('Input.dispatchMouseEvent',{type:'mouseMoved',...target,button:'left',buttons:1});
   await call('Input.dispatchMouseEvent',{type:'mouseReleased',...target,button:'left',buttons:0,clickCount:1});
 }
 await check("!document.querySelector('#slot')&&document.querySelector('#season').type==='hidden'");
 await dragTo({x:points[3].x,y:2});
 await check("document.querySelectorAll('#pitch button')[3].dataset.slot==='9'");
 await dragTo({x:(points[2].x+points[3].x)/2,y:points[3].y});
 await check("document.querySelectorAll('#pitch button')[3].dataset.slot==='7'&&document.getElementById('position').value==='CAM'&&document.getElementById('formationSelect').value===''");
 for(let i=0;i<2;i++)await call('Input.dispatchKeyEvent',{type:'keyDown',key:'ArrowRight',windowsVirtualKeyCode:39});
 await check("document.querySelectorAll('#pitch button')[3].dataset.slot==='9'");
 await dragTo(points[2]);
 await check("document.querySelectorAll('#pitch button')[3].dataset.slot==='5'&&document.getElementById('position').value==='LAM'&&document.querySelectorAll('#pitch button')[2].textContent.startsWith('RAM')");
 await check('[...document.querySelector("#level").options].map(o=>o.text).join()==="미확인,+1,+2,+3,+4,+5,+6,+7,+8,+9,+10,+11,+12,+13"');
 await ev(`setField('attack','3');setField('level','9');setField('orders','SC2');`);
 await check('document.querySelector("#code").disabled&&document.querySelector("#codeState").textContent.includes("LAM")');
 await ev(`setField('rule','2025-08-28.1');
 window.addRow=i=>{
   document.querySelector('#addTraining').click();
   const r=document.querySelector('#trainingRows').lastElementChild;
   ['항목'+i,'1','1'].forEach((v,k)=>{const input=r.querySelectorAll('input')[k];input.value=v;input.dispatchEvent(new Event('input'))});
 };
 for(let i=0;i<5;i++)addRow(i)`);
 await check('document.querySelector("#addTraining").disabled&&document.querySelector("output").textContent.includes("+2")&&document.documentElement.scrollWidth<=innerWidth');
 await ev("setField('level','11');addRow(5);setField('level','10');document.querySelector('#save').click()");
 await check('document.querySelector("#trainingPanel").open&&document.querySelector("#trainingState").textContent.includes("최대 5")&&document.querySelector("#versions").options.length===1');
 await ev("setField('level','11');setField('rule','before-2025-08-28.1')");
 await check('document.querySelector("#trainingState").textContent.includes("최대 5")');
 await ev("setField('rule','2025-08-28.1');document.querySelector('#save').click()");

 await check('document.querySelector("#feedback").textContent.includes("v1 저장")');
 await check('new Set([...document.querySelectorAll("#pitch button")].map(b=>b.offsetLeft+":"+b.offsetTop)).size===11&&document.documentElement.scrollWidth<=innerWidth');
 const first=await ev('document.querySelector("#versions").value');
 await visit('review.html',390);
 await check('document.querySelector("#tactic").options.length===2&&document.querySelector(".entry button")');
 await ev('document.querySelector(".entry button").click();document.querySelector("#tactic").selectedIndex=1;document.querySelector("#save").click()');
 await check('document.querySelector("#tactic").disabled');
 await visit('tactics.html?id='+first,1440);
 await check('document.querySelector("#squad").value==="스페인"');
 await ev('document.querySelectorAll("#pitch button")[3].click()');
 await check('document.querySelectorAll("#pitch button span").length===11&&document.querySelector("#nameState").textContent.includes("저장된 이름 (11/11명)")');
 await check('document.querySelectorAll("#pitch button")[3].dataset.slot==="5"&&document.querySelector("#orders").value==="SC2"');
 await ev('setTimeout(()=>{const p=document.querySelector("#position");p.value="RW";p.dispatchEvent(new Event("change"))},10)');
 await check('document.querySelector("#orders").value==="SC2"&&document.querySelector("#position").value==="RW"&&document.querySelectorAll("#pitch button")[3].dataset.slot==="4"');
 // 팀 전술 막대는 글 칸과 같은 값을 쓰고 예전 메모(측면)를 지우지 않는다.
 await ev('{const key=(label,key)=>document.querySelector(`[role=slider][aria-label="${label}"]`).dispatchEvent(new KeyboardEvent("keydown",{key,bubbles:true,cancelable:true}));for(let i=0;i<4;i++)key("깊이","ArrowRight");key("프리킥","End");key("공격 폭","ArrowRight");document.querySelector(\'[aria-label="팀 성향 오른쪽으로"]\').click()}');
 await check('document.querySelector("#back").value==="깊이 4"&&document.querySelector("#set").value==="프리킥 5 · 팀 성향 보통"&&document.querySelector("#front").value==="공격 폭 1\\n측면"');
 await check('[...document.getElementById("team-0").options].map(o=>o.text).join()==="미입력,후퇴,밸런스,볼 터치 실수 시 압박,공 뺏긴 직후 압박,지속적인 압박"');
 await ev('{const pick=(i,v)=>{const s=document.getElementById("team-"+i);s.value=v;s.dispatchEvent(new Event("change"))};pick(0,"지속적인 압박");pick(4,"custom");const n=document.activeElement;n.value="새 이름";n.dispatchEvent(new Event("input"));n.blur()}');
 await check('document.querySelector("#back").value==="수비 스타일 지속적인 압박 · 깊이 4"&&document.querySelector("#front").value==="기회 만들기 새 이름 · 공격 폭 1\\n측면"&&document.getElementById("team-4").selectedOptions[0].text==="새 이름"');
 await ev('document.querySelector("#front").value="중앙";document.querySelector("#save").click()');
 await check('document.querySelector("#feedback").textContent.includes("v2 저장")');
 await check('document.querySelector(\'[role=slider][aria-label="깊이"]\').getAttribute("aria-valuenow")==="4"&&document.querySelector(\'[role=slider][aria-label="공격 폭"]\').getAttribute("aria-valuenow")==="0"');
 await visit('review.html',1440);
 await check('document.querySelector("#tactic").options.length===3&&document.querySelector(".entry button")');
 await ev('document.querySelector(".entry button").click()');
 assert.equal(await ev('document.querySelector("#tactic").value'),first);
 assert.equal(await ev(`(async()=>{const {versions,reviews}=await import('./js/storage.js');const [b,a]=await versions();
 const [record]=await reviews('list');
 let blocked=false;
 try{await reviews('save',{...record,revision:record.revision+1,versionId:b.id})}catch{blocked=true}
 return a.ruleId==='2025-08-28.1'&&a.players[3].training.length===6&&blocked&&record.versionId===a.id&&a.front==='측면'&&b.front==='중앙'&&a.players[3].position==='LAM'&&a.players[2].position==='RAM'&&a.players[3].orders==='SC2'&&b.players[3].position==='RW'&&b.parentId===a.id&&a.players[2].slot===9})()`,true),true);
 if(process.argv.includes('--final'))await (await import('./final.mjs')).finalQA({visit,check,call,ev,pause});
 if(process.argv.includes('--analysis'))await (await import('./analysis.mjs')).analysisQA({visit,check,ev});
 if(process.argv.includes('--region'))await (await import('./region.mjs')).regionQA({visit,check,call,ev,pause});
 if(process.argv.includes('--ocr'))await (await import('./ocr.mjs')).ocrQA({visit,check,ev,pause});
 console.log('PASS tactics, lineup, GK, swap, instructions, v1/v2, historical link');
 console.log("PASS Chrome 390/1440, media, ranges, CRUD, conflict, demo");
}
}finally{
 ws?.close();server.close();child.kill();await pause(500);
 if(resolve(profile).startsWith(resolve(tmpdir())+"\\fc2-test-"))await rm(profile,{recursive:true,force:true,maxRetries:4,retryDelay:250}).catch(()=>{});
}
