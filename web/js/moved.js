// moved.js | 예전 성장 리포트(growth.html) 주소를 합친 화면의 같은 내용으로 보낸다.
const places={'#practice':'review.html#situation','#compare':'analysis.html#paired','#progress':'analysis.html#progress'};
location.replace(places[location.hash]??'analysis.html');
