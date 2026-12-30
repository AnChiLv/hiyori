'use strict';
// The lesson, listening quiz and review share the same two bounded players.
// A source error is visible to the learner. There is no separate audio track.
window.cinemaMedia=(()=>{
 let api;
 function youtube(){
  if(window.YT?.Player)return Promise.resolve(window.YT);
  if(api)return api;
  api=new Promise((resolve,reject)=>{
   const script=document.createElement('script');
   const fail=()=>{api=null;script.remove();reject(new Error('YouTube'))};
   const timer=setTimeout(fail,12500);
   script.src='https://www.youtube.com/iframe_api';
   script.onerror=()=>{clearTimeout(timer);fail()};
   window.onYouTubeIframeAPIReady=()=>{clearTimeout(timer);resolve(window.YT)};
   document.head.append(script);
  });
  return api;
 }
 function mount(box,c,events={}){
  const stage=box.querySelector('.cn-screen'),msg=box.querySelector('.cn-message');
  let film,video,segment=null,frame=0,deadline,slowLoad,job=0,ready=false,started=false,disposed=false,rate=1;
  function say(s){msg.textContent=s;msg.hidden=!s}
  function clear(){
   cancelAnimationFrame(frame);clearTimeout(deadline);clearTimeout(slowLoad);
  }
  function pause(){
   clear();job++;segment=null;started=false;
   if(video)video.pause();
   if(ready&&film)film.pauseVideo();
   if(!box.dataset.error)say('');
  }
  function finish(){
   if(!segment)return;
   const end=segment.end;
   pause();events.time?.(end);events.done?.();
  }
  function fail(){
   if(disposed)return;
   pause();box.dataset.error='true';
   say(c.youtube?'电影播放器暂时不可用，可重试或打开片方原页。':'原片加载失败，请检查网络后重试。');
   events.error?.();
  }
  function tick(){
   if(!segment||disposed)return;
   if(!stage.isConnected){destroy();return}
   const t=video?video.currentTime:film.getCurrentTime();
   if(t>=segment.end-.012)return finish();
   if(t>=segment.start-.12)events.time?.(Math.max(t,segment.start));
   frame=requestAnimationFrame(tick);
  }
  function playing(){
   if(!segment||disposed||started)return;
   started=true;clear();say('');events.started?.();
   tick();
  }
  function load(){
   delete box.dataset.error;
   if(!c.youtube){
    video=stage.querySelector('video');
    video.onloadedmetadata=()=>{
     if(disposed)return;
     ready=true;video.currentTime=segment?.start??c.poster??c.start;
    };
    video.onplaying=playing;
    video.onended=finish;
    video.ontimeupdate=()=>{if(started&&!video.seeking&&segment&&video.currentTime>=segment.end)finish()};
    video.onpause=()=>{if(started&&segment&&video.paused&&!video.seeking)finish()};
    video.onerror=fail;
    video.src=c.src;
    return;
   }
   const slot=document.createElement('div');
   stage.replaceChildren(slot);
   say('正在连接电影播放器…');
   deadline=setTimeout(fail,18000);
   youtube().then(YT=>{
    if(disposed||!stage.isConnected||!slot.isConnected)return;
    const callbacks={
     onReady:e=>{
      if(disposed||e.target!==film)return;
      ready=true;clearTimeout(deadline);say('');
      if(segment)launch();
     },
     onStateChange:e=>{
      if(disposed||e.target!==film)return;
      if(e.data===YT.PlayerState.PLAYING){
       if(!segment){film.pauseVideo();events.manual?.();return}
       if(film.getCurrentTime()<segment.start-.25||film.getCurrentTime()>segment.end+.3){
        film.pauseVideo();launch();return;
       }
       playing();
      }else if(e.data===YT.PlayerState.ENDED&&started)finish();
      else if(e.data===YT.PlayerState.PAUSED&&started&&segment)finish();
     },
     onPlaybackRateChange:e=>{
      if(segment&&e.data!==rate)events.rate?.(e.data);
     },
     onAutoplayBlocked:()=>{if(segment){pause();events.error?.();say('请再点一次播放按钮。')}},
     onError:e=>{if(e.target===film)fail()}
    };
    // YouTube needs the embedding origin. Only the player gets it, never
    // the learning route or the selected subtitle.
    const frame=document.createElement('iframe');
    frame.title=c.movie+' · '+c.scene;
    frame.allow='autoplay; encrypted-media; fullscreen';
    frame.referrerPolicy='strict-origin-when-cross-origin';
    const params=new URLSearchParams({playsinline:1,enablejsapi:1,origin:location.origin,
     start:Math.floor(c.start),end:Math.floor(c.end),rel:0});
    frame.src='https://www.youtube.com/embed/'+c.youtube+'?'+params;
    slot.replaceWith(frame);
    film=new YT.Player(frame,{events:callbacks});
   }).catch(fail);
  }
  function launch(){
   clear();
   const token=job;
   slowLoad=setTimeout(()=>say('正在载入原片…'),750);
   deadline=setTimeout(fail,16500);
   if(video){
    video.playbackRate=rate;
    video.preservesPitch=true;
    if(ready)video.currentTime=segment.start;
    video.play().catch(()=>{if(job===token)fail()});
   }else if(ready){
    // Always send both boundaries. seekTo alone discards YouTube's endSeconds.
    film.loadVideoById({videoId:c.youtube,startSeconds:segment.start,endSeconds:segment.end});
    film.setPlaybackRate(rate);
   }
  }
  function play(range,speed=1){
   if(disposed)return;
   pause();
   if(box.dataset.error){
    ready=false;film?.destroy?.();film=null;load();
   }
   segment=range;rate=speed;
   launch();
  }
  function destroy(){
   if(disposed)return;
   disposed=true;pause();
   if(video){
    video.onerror=video.onloadedmetadata=video.onplaying=video.onpause=video.onended=video.ontimeupdate=null;
    video.removeAttribute('src');video.load();
   }
   film?.destroy?.();film=null;
  }
  load();
  return {play,pause,destroy};
 }
 return {mount};
})();
