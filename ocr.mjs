// ocr.mjs | server.mjs의 로컬 전용 판독 요청. 고정 실행 파일과 표준 입출력만 사용하고 원본·결과 로그 금지.
import {execFile} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import {join} from 'node:path';
let running=false;
export async function recognize(req,res){
  const reply=(status,body)=>res.writeHead(status,{'Content-Type':'application/json; charset=utf-8'}).end(JSON.stringify(body));
  if(req.headers.origin!=='http://127.0.0.1:5210'||req.headers['x-fc-ocr']!=='1')return reply(403,{});
  if(req.headers['content-type']!=='image/png')return reply(415,{});
  const size=Number(req.headers['content-length']);
  if(!Number.isInteger(size)||size<33||size>16*1024*1024)return reply(413,{});
  if(running)return reply(429,{});
  running=true;
  try{
    const parts=[];
    for await(const part of req)parts.push(part);
    const png=Buffer.concat(parts);
    if(png.length!==size||png.subarray(0,8).toString('hex')!=='89504e470d0a1a0a'||png.toString('ascii',12,16)!=='IHDR'||
       [16,20].some(i=>!png.readUInt32BE(i)||png.readUInt32BE(i)>3000))return reply(422,{});
    const script=fileURLToPath(new URL('./recognize.ps1',import.meta.url));
    const exe=join(process.env.SystemRoot,'System32/WindowsPowerShell/v1.0/powershell.exe');
    const {lines,blocks}=await new Promise((resolve,reject)=>{
      const child=execFile(exe,['-NoProfile','-NonInteractive','-File',script],{windowsHide:true,timeout:25000,maxBuffer:524288},(error,out)=>{
        if(error)return reject(error);
        try{resolve(JSON.parse(out))}catch{reject(Error())}
      });
      child.stdin.on('error',()=>{});
      child.stdin.end(png);
    });
    if(!Array.isArray(lines)||!lines.every(line=>typeof line==='string'))throw Error();
    if(!Array.isArray(blocks)||!blocks.every(b=>typeof b.text==="string"&&[b.x,b.y,b.w,b.h].every(Number.isFinite)&&b.w>0&&b.h>0))throw Error();
    reply(200,{lines,blocks});
  }catch(error){if(!res.destroyed)reply(error.code===3?503:500,{})}
  finally{running=false}
}
