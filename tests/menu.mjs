// menu.mjs | 줄인 메뉴 5개, 묶은 화면의 탭, 다음 단계 버튼, 백업 링크가 모든 폭에서 이어지는지 검사한다.
import assert from 'node:assert/strict';
const flow={profile:'coach',coach:'tactics',tactics:'review',skills:'review',review:'analysis',analysis:'coach'};
const place={profile:['플레이 코칭','맞춤 전술 찾기'],coach:['플레이 코칭','맞춤 전술 찾기'],tactics:['플레이 코칭','내 전술'],skills:['플레이 코칭','조작법'],example:['플레이 코칭',null],review:['경기 분석','경기 기록'],analysis:['경기 분석','분석 리포트'],dashboard:[null,null]};
const pairs=[['profile','coach']];
export async function menu({visit,ev,check}){
  for(const width of [320,390,1024,1440])for(const [page,[group,item]] of Object.entries(place)){
    await visit(page+'.html',width);
    const at=page+width;
    const got=await ev(`(()=>{const nav=document.querySelector('header nav');return {
      items:[...nav.children].map(g=>g.querySelectorAll('a').length),
      group:nav.querySelector('.current>button')?.textContent??null,
      item:nav.querySelector('.navPanel [aria-current]')?.textContent??null,
      next:document.querySelector('main>.nextStep a')?.getAttribute('href')??null,
      backup:[...document.querySelectorAll('footer .footBackup')].filter(a=>a.getAttribute('href')==='review.html#backup'&&a.offsetHeight>=44).length,
      tabs:[...document.querySelectorAll('.pageTabs a')].map(a=>[a.getAttribute('href'),a.getAttribute('aria-current'),a.offsetHeight>=44])}})()`);
    assert.deepEqual(got.items,[5,3,2],at);
    assert.deepEqual([got.group,got.item],[group,item],at);
    assert.equal(got.next,flow[page]?flow[page]+'.html':null,at);
    assert.equal(got.backup,1,at);
    const pair=pairs.find(p=>p.includes(page));
    const tabs=pair?pair.map(p=>[p+'.html',p===page?'page':null,true]):page==='review'?['#review','#situation','#history','#backup'].map(h=>[h,null,true]):page==='analysis'?['#overview','#change','#tasks','#games'].map(h=>[h,null,false]):[];
    assert.deepEqual(got.tabs,tabs,at);
    // 진단이 없으면 막다른 화면 대신 진단과 예시로 안내한다.
    if(page==='coach'||page==='analysis'){
      await check("!document.getElementById('firstStep').hidden&&document.querySelector('.nextStep').offsetHeight===0");
      assert.deepEqual(await ev("[...document.querySelectorAll('#firstStep a')].map(a=>a.getAttribute('href'))"),page==='coach'?['profile.html','example.html']:['review.html'],at);
      await ev("document.getElementById('firstStep').hidden=true");
      await check("document.querySelector('.nextStep').offsetHeight>0");
    }
    // 안내문이 있는 하단에서는 백업 링크가 글자에 붙지 않아야 한다.
    if(page==='dashboard')await check("document.querySelector('.footBackup').matches('.apart')");
  }
  await visit('review.html',390);
  await ev("document.querySelector('.pageTabs a[href=\"#backup\"]').click()");
  await check("document.getElementById('backup').open");
  await visit('growth.html',390);
  await check("location.pathname.endsWith('/analysis.html')&&document.querySelector('.pageTabs').hidden");
  await visit('index.html',390);
  await check("!document.querySelector('.footBackup')&&document.querySelector('footer a[href=\"review.html#backup\"]')");
  console.log('PASS menu');
}
