// stats.js | 개인 복기만 집계한다. 점수 쌍·과제 판정의 표본을 각각 관리하고 결측을 0으로 바꾸지 않는다.
import {metrics} from './match-data.js';
export const labels={unknown:'적용 여부 미확인',held:'미적용',applied:'적용 · 결과 미확인',met:'적용 · 달성',missed:'적용 · 미달성'};
export const isScore=n=>Number.isInteger(n)&&n>=0&&n<=99;
export function validTrial(trial){
  return trial===undefined||trial===null||(
    typeof trial==='object'&&Object.keys(trial).every(k=>['task','state','note'].includes(k))&&
    typeof trial.state==='string'&&Object.hasOwn(labels,trial.state)&&
    typeof trial.task==='string'&&trial.task.trim().length>0&&trial.task.length<=500&&
    typeof trial.note==='string'&&trial.note.length<=500);
}
export function summarize(rows){
  const stats={total:rows.length,n:0,wins:0,draws:0,losses:0,met:0,missed:0,applied:0,held:0,unknown:0};
  let goals=0,against=0,normal=0;
  stats.forfeits=0;
  stats.metrics=Object.fromEntries(Object.keys(metrics).map(k=>[k,{n:0,sum:0,average:null}]));
  for(const r of rows){
    if(isScore(r.goals)&&isScore(r.against)){
      stats.n++;
      if(r.result?.startsWith('몰수'))stats.forfeits++;
      else{
        normal++;goals+=r.goals;against+=r.against;
        for(const [key,metric] of Object.entries(stats.metrics)){
          const v=r.performance?.[key];
          if(Number.isFinite(v)){metric.sum+=v;metric.n++;metric.average=metric.sum/metric.n}
        }
      }
      if(r.goals>r.against)stats.wins++;
      else if(r.goals===r.against)stats.draws++;
      else stats.losses++;
    }
    const state=validTrial(r.trial)?r.trial?.state:null;
    if(['met','missed','applied'].includes(state)){
      stats.applied++;
      if(state!=='applied')stats[state]++;
    }else if(state==='held')stats.held++;
    else stats.unknown++;
  }
  const n=stats.n;
  stats.judged=stats.met+stats.missed;
  stats.winRate=n?100*stats.wins/n:null;
  stats.normal=normal;
  stats.scored=normal?goals/normal:null;
  stats.conceded=normal?against/normal:null;
  stats.balance=normal?(goals-against)/normal:null;
  stats.rate=stats.judged?100*stats.met/stats.judged:null;
  return stats;
}
export function difference(before,after){
  return Number.isFinite(before)&&Number.isFinite(after)?after-before:null;
}
