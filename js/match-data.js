// match-data.js | review.js·stats.js·backup.js 공통 경기 검증과 통계 판독. 결측은 0으로 변환하지 않는다.
export const metrics={possession:'점유율',shots:'슈팅',onTarget:'유효 슈팅',passing:'패스 성공률',conversion:'슛 성공률',corners:'코너킥',tackles:'태클',fouls:'파울',offsides:'오프사이드',yellow:'경고',red:'퇴장',injuries:'부상'};
export const percent=k=>k==='possession'||k==='passing'||k==='conversion';
export function outcome(g,a){return g>a?'승':g<a?'패':'무'}
export function validDetail(r){
  const result=outcome(r.goals,r.against);
  if(r.result!==undefined&&r.result!==result&&(result==='무'||r.result!=='몰수'+result))return false;
  if(r.origin!==undefined&&(typeof r.origin!=='string'||!/^[a-f0-9]{64}:[0-5]$/.test(r.origin)))return false;
  if(r.detailOrigin!==undefined&&(!r.origin||typeof r.detailOrigin!=='string'||!/^[a-f0-9]{64}:0$/.test(r.detailOrigin)))return false;
  if(r.performance===undefined)return true;
  const p=r.performance;
  return !!p&&typeof p==='object'&&!Array.isArray(p)&&Object.entries(p).every(([k,v])=>Object.hasOwn(metrics,k)&&
    (v===null||Number.isFinite(v)&&v>=0&&(percent(k)?v<=100:Number.isInteger(v)&&v<=999)))&&
    (p.shots==null||p.onTarget==null||p.shots>=p.onTarget);
}
export {parsePerformance} from './detail-ocr.js';
export function notifyAnalysis(){
  try{const channel=new BroadcastChannel('fc2-analysis');channel.postMessage('reload');channel.close()}catch{}
}
