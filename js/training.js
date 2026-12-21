// training.js | tactics.html 선수별 입력과 rules.js 결과를 연결한다. 자동 추천이나 기본 훈련값 추정 금지.
import {rules,ruleFor,optionsFor,checkPlayer} from './rules.js';
const $=id=>document.getElementById(id);
export function trainingEditor(getPlayer,changed){
  const picker=$('rule');
  for(const r of rules)picker.add(new Option(r.label,r.id));
  function update(){
    const p=getPlayer(),rule=ruleFor(picker.value);
    const result=checkPlayer(p,rule);
    const count=p.training.length;
    $('trainingState').textContent=result.error||(result.limit===null?'기준과 강화 단계를 확인하면 한도를 표시합니다.':
      count+' / '+result.limit+'종 · 항목당 최대 +'+rule.max);
    $('trainingState').classList.toggle('issue',!!result.error);
    $('addTraining').disabled=result.limit===null||count>=result.limit;
    $('official').hidden=!rule.source;
    if(rule.source)$('official').href=rule.source;
    $('trainingRows').querySelectorAll('output').forEach((out,i)=>{
      out.textContent=result.totals[i]==null?'합계 미확인':'훈련 합계 +'+result.totals[i];
    });
  }
  function render(){
    const p=getPlayer();
    p.training??=[];
    const codes=optionsFor(ruleFor(picker.value),p.position);
    $('codeState').textContent=p.position+(codes?' · 공식 표에 있는 지시만 선택할 수 있습니다.':' · 공식 코드표 미확인. 아래 내용은 수동 메모로만 저장합니다.');
    $('code').replaceChildren(new Option('검증된 지시 선택 안 함',''));
    for(const item of codes??[])$('code').add(new Option(item.code+' · '+item.name,item.code));
    $('code').value=p.verifiedCode??'';
    $('code').disabled=!codes;
    $('trainingMemo').value=p.trainingMemo??'';
    $('trainingRows').replaceChildren();
    p.training.forEach((row,index)=>{
      const box=$('trainingTemplate').content.firstElementChild.cloneNode(true);
      box.querySelector('legend').textContent='능력치 '+(index+1);
      for(const input of box.querySelectorAll('input')){
        const key=input.dataset.field;
        input.value=row[key];
        input.oninput=()=>{row[key]=input.value;changed();update()};
      }
      box.querySelector('button').onclick=()=>{
        p.training.splice(index,1);changed();render();$('addTraining').focus();
      };
      $('trainingRows').append(box);
    });
    update();
  }
  $('addTraining').onclick=()=>{
    getPlayer().training.push({name:'',applied:'',extra:''});
    changed();render();$('trainingRows').lastElementChild.querySelector('input').focus();
  };
  $('code').onchange=()=>{getPlayer().verifiedCode=$('code').value;changed();update()};
  $('trainingMemo').oninput=()=>{getPlayer().trainingMemo=$('trainingMemo').value;changed()};
  picker.onchange=()=>{changed();render()};
  return {render,update};
}
