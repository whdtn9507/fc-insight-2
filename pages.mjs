// pages.mjs | web의 공개 정적 파일만 새 폴더에 생성한다. 로컬 영상 및 Windows OCR 호출은 배포하지 않는다.
import {mkdirSync,readdirSync,readFileSync,writeFileSync} from 'node:fs';
const dest=process.argv[2]||'pages-dist';
const site='https://whdtn9507.github.io/fc-insight-2/';
mkdirSync(dest);
const write=(path,s)=>writeFileSync(dest+'/'+path,s,{flag:'wx'});
write('.nojekyll','');
mkdirSync(dest+'/fonts');
for(const file of readdirSync('web/fonts'))write('fonts/'+file,readFileSync('web/fonts/'+file));
write('icon.svg',readFileSync('web/icon.svg'));
write('share.png',readFileSync('web/share.png'));
// 공유 이미지는 외부 서비스가 읽으므로 전체 주소로 공개본에만 넣는다.
const share=`<meta property="og:image" content="${site}share.png"><meta property="og:image:type" content="image/png"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta property="og:image:alt" content="FC INSIGHT 로고와 4-2-3-1 예시 전술판"><meta name="twitter:card" content="summary_large_image">`;
write('pitch.svg',`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 720 405">
<rect width="720" height="405" fill="#17483d"/>
<g fill="none" stroke="#86ac94" stroke-width="2"><rect x="25" y="22" width="670" height="361"/><path d="M360 22V383M25 105H130V300H25M695 105H590V300H695"/><circle cx="360" cy="202" r="58"/></g>
<path fill="none" stroke="#f4da80" stroke-width="5" stroke-dasharray="10 7" d="M160 280L310 115 480 240 635 178"/>
<g fill="#feebad"><circle cx="160" cy="280" r="13"/><circle cx="310" cy="115" r="13"/><circle cx="480" cy="240" r="13"/><circle cx="635" cy="178" r="13"/></g></svg>`);
for(const dir of ['js','css']){
  mkdirSync(dest+'/'+dir);
  for(const file of readdirSync('web/'+dir,{withFileTypes:true})){
    if(!file.isFile()||!file.name.endsWith('.'+dir))continue;
    const name=dir+'/'+file.name;
    let s=readFileSync('web/'+name,'utf8');
    if(name==='js/demo.js')s=s.replace(/const clips=.*?,cases=/,'const cases=')
      .replace('film.src=clips[i];','').replace(/if\(play\)film\.play.*\}\)/, '')
      .replace("transport(film,document.getElementById('bar'))","film.poster='pitch.svg'")
      .replace("clock.textContent='원본 영상 '","clock.textContent='예시 분석 · 전술판 '");
    if(name==='js/detail-batch.js')s=s.replace(/async function header[\s\S]*?(?=async function inspect)/,"async function header(){return ''}\n");
    if(name==='js/detail-ocr.js')s=s.replace(/async function scan\(c\)[\s\S]*$/, 'return {values:{},notes:{},evidence:{}};\n}\n');
    if(name==='js/match-import.js')s=s.replace('내 경기 통계 · 직접 입력 또는 캡처','내 경기 통계 · 직접 입력 또는 12행 표');
    if(s.includes("fetch('/ocr'"))s="const offlineOCR=()=>Promise.reject(Error('로컬 실행 전용'));\n"+s.replaceAll("fetch('/ocr'","offlineOCR('local'");
    write(name,s);
  }
}
for(const page of ['index','dashboard','tactics','review','analysis','profile','skills','coach','growth','example']){
  let html=readFileSync('web/'+page+'.html','utf8')
    .replace(/media\/sample-\d.jpg/g,'pitch.svg').replace('실점 장면 보기　00:10','실점 분석 보기')
    .replace('<link rel="icon"',`<link rel="canonical" href="${site+(page==='index'?'':page+'.html')}"><meta property="og:url" content="${site+(page==='index'?'':page+'.html')}">${share}<link rel="icon"`)
    .replace('공개 배포 금지','미디어 제외 웹 미리보기').replace('<head>',`<head><meta http-equiv="Content-Security-Policy" content="connect-src 'none'; object-src 'none'; base-uri 'none'; form-action 'none'">`)
    .replace(/<details id="(merge|ocr)">/g,'<details id="$1" hidden inert style="display:none">')
    .replace(/목록과 연결하려면[^<]+/,'공개 미리보기에서는 12행 통계표를 기기에서 판독합니다. 점수와 결과는 직접 입력하세요.');
  if(/fetch\(|media\/sample|src="\//.test(html))throw Error(page);
  write(page+'.html',html);
}
