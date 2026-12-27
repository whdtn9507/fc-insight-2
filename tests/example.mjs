// example.mjs | 전술 분석 예시의 진입 경로, 상황 선택, 표시 문구와 저장하지 않는 것을 검사한다.
import assert from 'node:assert/strict';
export async function example({visit,ev,check}){
  await visit('index.html',390);
  await check("document.querySelector('#case .go').getAttribute('href')==='example.html'&&document.querySelectorAll('.navPanel a[href=\"example.html\"]').length===2");
  for(const width of [320,390,820,1024,1440]){
    await visit('example.html',width);
    await check("document.querySelectorAll('.pitchView>span').length===11&&document.querySelector('.marks').textContent==='분석 예시적용 후 기록 전'");
    // 첫 화면에는 결론을 두고 전체 설정표는 접어 둔다.
    assert.equal(await ev("[...document.querySelectorAll('.case details')].filter(d=>d.open).length"),0);
    assert.equal(await ev(`[...document.querySelectorAll('.pick')].every(box=>{
      const buttons=[...box.querySelectorAll('button')],answers=[...box.querySelectorAll('.answer>div')];
      return buttons.length===4&&answers.length===4&&buttons.every((b,i)=>{b.click();
        return b.getAttribute('aria-pressed')==='true'&&box.querySelectorAll('[aria-pressed=true]').length===1&&answers.every((a,n)=>a.hidden===(n!==i))&&b.offsetHeight>=44})})`),true,String(width));
    await ev("document.querySelectorAll('.case details').forEach(d=>{d.open=true})");
    await check("document.documentElement.scrollWidth<=innerWidth&&[...document.querySelectorAll('.case :is(table,article,.answer,.plan)')].every(n=>n.scrollWidth<=n.clientWidth+1)");
    // 전술판의 이름표가 서로 겹치거나 경기장 밖으로 나가지 않아야 한다.
    assert.equal(await ev("parseFloat(getComputedStyle(document.querySelector('.pitchView>span')).rowGap)>=9"),true);
    assert.equal(await ev(`(()=>{const area=document.querySelector('.plan').getBoundingClientRect(),r=[...document.querySelectorAll('.pitchView>span')].map(n=>n.getBoundingClientRect());
      return r.every((a,i)=>a.left>=area.left&&a.right<=area.right&&r.slice(i+1).every(b=>a.right<=b.left||b.right<=a.left||a.bottom<=b.top||b.bottom<=a.top))})()`),true,'pitch '+width);
  }
  assert.deepEqual(await ev("[document.querySelectorAll('.team tbody tr').length,document.querySelectorAll('.team .changed').length,document.querySelectorAll('.eleven tbody tr').length,document.querySelectorAll('.case :is(input,textarea,select,video)').length]"),[8,1,11,0]);
  await check("document.querySelector('.note').textContent.includes('공식 표로 확인하지 못했고')&&document.querySelector('.last .pill').getAttribute('href')==='profile.html'");
  assert.deepEqual(await ev("indexedDB.databases().then(d=>d.map(x=>x.name))",true),[]);
  console.log('PASS example');
}
