// check.mjs | server.mjs의 정적 경계와 예시 영상 범위를 로컬에서만 검사한다.
import {server} from '../server.mjs';
import assert from 'node:assert/strict';
import {once} from 'node:events';
server.listen(5210,'127.0.0.1');
await once(server,'listening');
try{
  for(const [path,status,options] of [
    ['/tactics.html?id=bad',404],['/tactics.html?id=00000000-0000-0000-0000-000000000000',200],['/',200],['/dashboard.html',200],['/css/landing.css',200],['/css/nav.css',200],['/icon.svg',200],['/css/fonts.css',200],['/fonts/pretendard-91.woff2',200],['/fonts/pretendard-LICENSE.txt',404],['/js/landing.js',200],['/js/team-tactics.js',200],['/js/demo.js',200],['/example.html',200],['/js/example.js',200],['/css/example.css',200],['/growth.html',200],['/js/growth.js',200],['/js/pairing.js',200],['/js/records.js',200],['/js/situation.js',200],['/js/moved.js',200],['/coach.html',200],['/js/recommend.js',200],['/js/coach.js',200],['/css/coach.css',200],['/skills.html',200],['/js/knowledge.js',200],['/js/skills.js',200],['/js/keyboard-tricks.js',200],['/css/skills.css',200],['/profile.html',200],['/js/profile.js',200],['/js/assessment.js',200],['/css/profile.css',200],['/js/storage.js',200],['/js/source-contract.js',200],['/css/demo.css',200],
    ['/server.mjs',404],['/.env',404],['/../README.md',404],['/',405,{method:'POST'}],
    ['/media/sample-3.mp4',206,{headers:{Range:'bytes=1-8'}}],
    ['/media/sample-4.mp4',416,{headers:{Range:'bytes=999999999-'}}]
  ]){
    const response=await fetch('http://127.0.0.1:5210'+path,options);
    assert.equal(response.status,status,path);
    if(status===206)assert.equal((await response.arrayBuffer()).byteLength,8);
    else await response.body.cancel();
  }
  console.log('44 checks passed');
}finally{server.close()}
