// example.js | example.html의 상황 선택. 고정 글 중 하나만 보여 주며 저장소나 추천 계산을 사용하지 않는다.
// 버튼과 답변은 HTML에 적힌 순서로 연결된다. 한쪽만 추가하면 tests/example.mjs가 실패한다.
for(const box of document.querySelectorAll('.pick')){
  const buttons=[...box.querySelectorAll('button')],answers=[...box.querySelector('.answer').children];
  const show=i=>{
    buttons.forEach((b,n)=>b.setAttribute('aria-pressed',String(n===i)));
    answers.forEach((a,n)=>{a.hidden=n!==i});
  };
  buttons.forEach((b,i)=>{b.onclick=()=>show(i)});
  show(0);
}
