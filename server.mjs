// server.mjs | 루프백 정적 서버와 ocr.mjs의 메모리 판독만 허용한다. 외부 바인딩 금지.
import {recognize} from './ocr.mjs';
import {createServer} from 'node:http';
import {readFileSync,realpathSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import {join,sep} from 'node:path';
import {execFile} from 'node:child_process';
const root=fileURLToPath(new URL('./web',import.meta.url));
const types={woff2:'font/woff2',html:'text/html; charset=utf-8',css:'text/css',js:'text/javascript',mp4:'video/mp4',jpg:'image/jpeg',svg:'image/svg+xml'};
export const server=createServer((req,res)=>{
  res.setHeader('Cache-Control','no-store');
  res.setHeader('X-Content-Type-Options','nosniff');
  res.setHeader('Content-Security-Policy',"default-src 'none'; connect-src 'self'; script-src 'self'; style-src 'self'; font-src 'self'; media-src 'self' blob:; img-src 'self' blob:; frame-ancestors 'none'; base-uri 'none'; form-action 'none'");
  if(req.headers.host!=='127.0.0.1:5210'||req.headers['sec-fetch-site']==='cross-site') return res.writeHead(403).end();
  if(req.method==='POST'&&req.url==='/ocr')return recognize(req,res);
  if(!['GET','HEAD'].includes(req.method)) return res.writeHead(405).end();
  const versionLink=/^\/tactics\.html\?id=[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/.test(req.url);
  const url=versionLink?'/tactics.html':req.url==='/'?'/index.html':req.url;
  if(!/^\/((index|example|dashboard|review|tactics|analysis|growth|coach|skills|profile)\.html|css\/(example|fonts|landing|nav|coach|skills|profile|studio|ocr|demo|review|tactics|analysis)\.css|js\/(example|keyboard-tricks|keymap|landing|growth|pairing|records|situation|moved|coach|recommend|skills|knowledge|profile|assessment|navigation|formation|performance|studio|report|insights|detail-batch|comparison|detail-table|detail-ocr|match-data|match-import|badge-ocr|review-tools|badges|combined|capture-view|capture|sections|lineup|lineup-view|ocr|region|candidates|analysis|stats|trial|backup|source-contract|storage|demo|review|media|tactics|team-tactics|rules|training)\.js|fonts\/pretendard-\d{1,2}\.woff2|icon\.svg|media\/sample-\d+\.(jpg|mp4))$/.test(url))return res.writeHead(404).end();
  try {
    const file=realpathSync(join(root,url));
    if(!file.startsWith(root+sep))return res.writeHead(403).end();
    const bytes=readFileSync(file);
    res.setHeader('Content-Type',types[url.split('.').pop()]);
    res.setHeader('Accept-Ranges','bytes');
    const range=req.headers.range;
    let start=0,end=bytes.length-1;
    if(range){
      const match=/^bytes=(\d+)-(\d*)$/.exec(range);
      if(!match||+match[1]>end||(match[2]&&+match[2]<+match[1]))return res.writeHead(416,{'Content-Range':'bytes */'+bytes.length}).end();
      start=+match[1];
      if(match[2])end=Math.min(end,+match[2]);
      res.setHeader('Content-Range','bytes '+start+'-'+end+'/'+bytes.length);
    }
    res.writeHead(range?206:200,{'Content-Length':end-start+1});
    res.end(bytes.subarray(start,end+1));
  }catch{res.writeHead(404).end();}
});
// 실행.bat 중복 실행 시 같은 프로젝트의 응답만 재사용한다. 다른 프로세스는 종료하지 않는다.
if(import.meta.main){
  const url='http://127.0.0.1:5210/';
  function openPage(){
    if(process.argv.includes('--open')&&process.platform==='win32')
      execFile('rundll32.exe',['url.dll,FileProtocolHandler',url],err=>{if(err)console.log(url);});
  }
  server.on('error',async error=>{
    if(error.code==='EADDRINUSE'){
      try{
        const response=await fetch(url+'analysis.html',{redirect:'error',signal:AbortSignal.timeout(2000)});
        if(response.ok&&Buffer.from(await response.arrayBuffer()).equals(readFileSync(join(root,'analysis.html')))){
          console.log('FC INSIGHT가 이미 실행 중입니다. '+url);
          openPage();
          return;
        }
      }catch{}
      console.error('5210 포트가 사용 중이며 현재 FC INSIGHT 버전을 확인할 수 없습니다.');
    }else console.error('서버 시작 실패 ('+error.code+') · 5210 포트와 실행 권한을 확인하세요.');
    process.exitCode=1;
  });
  server.listen(5210,'127.0.0.1',()=>{
    console.log(url+'  종료 Ctrl+C');
    openPage();
  });
}
