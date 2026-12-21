// media.js | review.js의 기기 내 영상 연결·구간 재생. 파일 내용과 경로를 외부에 전달하지 않는다.
export function createPlayer(video, report) {
  let url, limit, generation=0;
  function stop(){
    video.pause();
    limit=null;
  }
  function release(){
    generation++;
    stop();
    video.removeAttribute('src');
    video.load();
    if(url) URL.revokeObjectURL(url);
    url=null;
  }
  video.addEventListener('pause',()=>{limit=null});
  function checkEnd(){
    if(limit==null)return;
    if(video.currentTime>=limit){
      const end=limit;
      stop();
      video.currentTime=end;
    }else requestAnimationFrame(checkEnd);
  }
  async function play(start,end){
    if(!url||video.readyState<1)return report('같은 영상을 먼저 연결하세요.');
    video.currentTime=start;
    try{
      await video.play();
      limit=end;
      checkEnd();
    }catch{report('구간 재생을 시작할 수 없습니다.')}
  }
  async function attach(file,expected){
    const token=++generation;
    const candidate=URL.createObjectURL(file);
    const probe=document.createElement('video');
    probe.preload='metadata';
    try{
      await new Promise((resolve,reject)=>{
        const timer=setTimeout(reject,15000);
        probe.onloadedmetadata=()=>{clearTimeout(timer);resolve()};
        probe.onerror=()=>{clearTimeout(timer);reject()};
        probe.src=candidate;
      });
      if(!probe.videoWidth||!Number.isFinite(probe.duration)||probe.duration<=0)throw Error();
      // 긴 영상 전체를 메모리에 올리지 않고 앞·중간·끝의 일부로 재선택을 확인한다.
      const chunks=[0,Math.floor(file.size/2),Math.max(0,file.size-65536)].map(i=>file.slice(i,i+65536));
      const bytes=await new Blob(chunks).arrayBuffer();
      const digest=await crypto.subtle.digest('SHA-256',bytes);
      const key=file.size+'-'+Array.from(new Uint8Array(digest)).join('.');
      if(token!==generation)return;
      if(expected && (key!==expected.key||Math.abs(expected.duration-probe.duration)>0.01)){
        report('기록과 다른 영상입니다. 처음 사용한 파일을 다시 선택하세요.');
        return;
      }
      release();
      url=candidate;
      video.src=url;
      return {key,duration:probe.duration};
    }catch{
      if(token===generation)report('영상을 읽을 수 없습니다. 재생 가능한 MP4 파일을 다시 선택하세요.');
    }finally{
      probe.removeAttribute('src');
      probe.load();
      if(url!==candidate)URL.revokeObjectURL(candidate);
    }
  }
  return {release,attach,play,stop,get ready(){return !!url&&video.readyState>=1}};
}
