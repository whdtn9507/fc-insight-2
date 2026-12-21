// candidates.js | ocr.js 판독 후보 분리. 명시된 라벨과 단일 점수만 사용하고 시계·복수 점수·누락을 추측하지 않는다.
const names={squad:'스쿼드',name:'선수명',season:'시즌',level:'강화',position:'포지션',attack:'공격참여도',defense:'수비참여도',orders:'개인지시',back:'수비전술',front:'공격전술',set:'세트피스'};
const aliases={선수이름:'선수명',강화단계:'강화',개인전술:'개인지시',스쿼드명:'스쿼드'};
export function candidates(lines,match){
  const result={};
  const clean=lines.map(s=>s.normalize('NFKC').trim());
  if(match){
    const scores=clean.filter(line=>!/^\d+\s*:\s*\d{2}$/.test(line))
      .map(line=>line.match(/^(?:(?:최종\s*)?점\s*수\s*:?\s*)?(0|[1-9]\d?)\s*[-–—−:]\s*(0|[1-9]\d?)$/)).filter(Boolean);
    if(scores.length===1){result.left=scores[0][1];result.right=scores[0][2]}
    return result;
  }
  for(const [field,name] of Object.entries(names)){
    const hits=[];
    for(const line of clean){
      const pair=line.match(/^([^:]+):\s*(.+)$/)||line.match(/^(강화\s*단계|포지션|공격\s*참여도|수비\s*참여도)\s+(.+)$/);
      if(!pair)continue;
      const label=pair[1].replace(/\s/g,'');
      if((aliases[label]??label)===name)hits.push(pair[2].trim());
    }
    if(hits.length!==1)continue;
    let value=hits[0];
    if(field==='level'){
      const n=value.match(/^([1-9]\d?)\s*강?$/);
      if(!n)continue;
      value=n[1];
    }
    if(['attack','defense'].includes(field)&&! /^[123]$/.test(value))continue;
    if(field==='position'){
      value=value.replace(/\s/g,'').toUpperCase();
      if(!/^[A-Z]{2,3}$/.test(value))continue;
    }
    result[field]=value;
  }
  return result;
}
