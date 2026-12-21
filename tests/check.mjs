// check.mjs | server.mjs의 정적 경계와 예시 영상 범위를 로컬에서만 검사한다.
import {server} from '../server.mjs';
import assert from 'node:assert/strict';
import {once} from 'node:events';
server.listen(5210,'127.0.0.1');
await once(server,'listening');
try{
  for(const [path,status,options] of [
    ['/tactics.html?id=bad',404],['/tactics.html?id=00000000-0000-0000-0000-000000000000',200],['/',200],['/js/demo.js',200],['/js/storage.js',200],['/css/demo.css',200],
    ['/server.mjs',404],['/.env',404],['/../README.md',404],['/',405,{method:'POST'}],
    ['/media/sample-3.mp4',206,{headers:{Range:'bytes=1-8'}}],
    ['/media/sample-4.mp4',416,{headers:{Range:'bytes=999999999-'}}]
  ]){
    const response=await fetch('http://127.0.0.1:5210'+path,options);
    assert.equal(response.status,status,path);
    if(status===206)assert.equal((await response.arrayBuffer()).byteLength,8);
    else await response.body.cancel();
  }
  console.log('12 checks passed');
}finally{server.close()}
