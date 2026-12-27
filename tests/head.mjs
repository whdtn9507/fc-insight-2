// head.mjs | 9개 HTML(이동 안내용 growth.html 제외)의 공통 메뉴가 navigation.js와 같은지, 검색·공유 정보, 아이콘, 공유 이미지가 있는지 검사한다.
import {existsSync,readFileSync} from 'node:fs';
import assert from 'node:assert/strict';
const pages='index dashboard review tactics analysis profile skills coach example'.split(' ');
const names=[...readFileSync('web/js/navigation.js','utf8').matchAll(/^ \['([^']+)',\[\[/gm)].map(m=>m[1]);
assert.equal(names.length,3);
const seen=new Set();
for(const page of pages){
  const html=readFileSync('web/'+page+'.html','utf8');
  const header=html.match(/<header class="global">([\s\S]*?)<\/header>/)?.[1]??'';
  assert.deepEqual([...header.matchAll(/<div class="navGroup[^>]*><button[^>]*>([^<]+)/g)].map(m=>m[1]),names,page);
  for(const part of ['class="brand" href="index.html"','class="dashLink" href="dashboard.html"','id="hamburger"'])assert.ok(header.includes(part),page+' '+part);
  const meta=k=>html.match(new RegExp('<meta (?:name|property)="'+k+'" content="([^"]+)"'))?.[1];
  assert.ok(meta('description')?.length>=20&&!seen.has(meta('description')),page);
  seen.add(meta('description'));
  assert.equal(meta('og:description'),meta('description'));
  assert.equal(meta('og:title'),html.match(/<title>([^<]+)/)[1]);
  assert.ok(html.includes('rel="icon" type="image/svg+xml" href="icon.svg"'),page);
}
const fonts=[...readFileSync('web/css/fonts.css','utf8').matchAll(/url\(\.\.\/(fonts\/[^)]+)\)/g)].map(m=>m[1]);
assert.equal(new Set(fonts).size,92);
assert.ok(fonts.every(f=>existsSync('web/'+f)));
for(const page of pages)assert.ok(readFileSync('web/'+page+'.html','utf8').includes('href="css/fonts.css"'),page);
const png=readFileSync('web/share.png');
assert.equal(png.toString('latin1',1,4),'PNG');
assert.deepEqual([png.readUInt32BE(16),png.readUInt32BE(20)],[1200,630]);
assert.ok(png.length<1e6);
console.log('PASS 9 headers, fonts, descriptions, share tags and icon');
