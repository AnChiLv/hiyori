'use strict';
// One media element per reader. Switching modes invalidates the old playback and gap callbacks.
window.createReaderPlayer = function({root,clips,rate,onRate,onPlay,onFinish,notice,icon}){
  const get=sel=>root.querySelector(sel);
  const lines=[...root.querySelectorAll('.line')], marks=[...root.querySelectorAll('.audio-rail i')];
  const player=get('.audio-panel'), audio=get('audio'), status=get('.player-state');
  const speed=get('[data-action="rate"]'), stopBtn=get('[data-action="stop-reader"]');
  const skip=get('[data-action="skip-gap"]');
  const controls={all:get('[data-action="all"]'),echo:get('[data-action="echo"]')};
  const names={all:'全文播放',echo:'慢速跟读'};
  let job=0, index=-1, mode='', paused=false, phase='', timer, until, remaining, counted=false;
  const pace=()=>mode==='echo' ? .75 : rate;
  const label=()=>pace()===1?'1.0×':'0.75×';
  function render(message){
    for(const [key,button] of Object.entries(controls)){
      const active=mode===key;
      const name=active?(paused?'继续':'暂停')+(key==='all'?'播放':'跟读'):names[key];
      button.innerHTML=icon(active&&!paused?'pause':key==='echo'&&!active?'mic':'play',17)+name;
      button.classList.toggle('active',active);
    }
    speed.textContent=label();
    speed.disabled=mode==='echo';
    speed.title=speed.disabled?'跟读使用 0.75 倍速':'切换全文和单句的播放速度';
    speed.setAttribute('aria-label',speed.title+'，当前 '+label());
    stopBtn.hidden=!mode;
    const gap=phase==='gap';
    skip.hidden=!gap||paused;
    skip.textContent=index===clips.length-1?'完成':'下一句';
    status.textContent=message||(!mode?'点日文听单句':(paused?'已暂停':gap?'轮到你读':mode==='echo'?'听示范':mode==='line'?'单句':'朗读')+'  '+(index+1)+' / '+clips.length);
    player.dataset.phase=paused?'paused':phase;
    player.dataset.mode=mode;
    lines.forEach((line,i)=>{
      const current=i===index;
      line.classList.toggle('reading-now',current);
      line.classList.toggle('your-turn',current&&gap);
      if(current)line.setAttribute('aria-current','step');else line.removeAttribute('aria-current');
      line.querySelector('.line-voice').innerHTML=icon(current?(gap?'mic':paused?'pause':'wave'):'sound',18);
      marks[i].classList.toggle('passed',mode!=='line'&&i<index);
      marks[i].classList.toggle('now',current);
    });
  }
  function stop(message){
    ++job;
    clearTimeout(timer);
    audio.onended=audio.onerror=null;
    audio.pause();
    if(audio.hasAttribute('src')){audio.removeAttribute('src');audio.load()}
    mode='';phase='';index=-1;paused=false;
    render(message);
  }
  function finish(){
    const all=mode!=='line',echo=mode==='echo';
    stop(all?(echo?'跟读完成':'播放完成'):'点日文听单句');
    if(all)onFinish();
  }
  function advance(){
    if(index+1<clips.length)read(index+1);
    else finish();
  }
  function startGap(){
    const current=job;
    until=performance.now()+remaining;
    timer=setTimeout(()=>{if(current===job&&!paused)advance()},remaining);
    render();
  }
  function showCurrent(){
    const bounds=lines[index].getBoundingClientRect();
    const nav=document.querySelector('#header nav');
    const bottom=nav&&getComputedStyle(nav).position==='fixed'?nav.getBoundingClientRect().top-10:window.innerHeight-16;
    const top=player.getBoundingClientRect().bottom+4;
    if(bounds.top<top||bounds.bottom>bottom){
      window.scrollBy({top:bounds.top-top-12,behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});
    }
  }
  function fail(token){
    if(job!==token)return;
    stop();
    notice('无法播放这段录音，请点句子重试。');
  }
  function listen(){
    const token=job;
    audio.preservesPitch=true;
    audio.playbackRate=pace();
    audio.play().then(()=>{
      if(token!==job||paused)return;
      if(!counted){onPlay();counted=true}
    }).catch(()=>{if(!paused&&token===job&&audio.paused)fail(token)});
  }
  function read(i){
    const token=++job;
    clearTimeout(timer);
    index=i;
    phase='listen';
    paused=false;
    audio.pause();
    audio.defaultPlaybackRate=pace();
    audio.src=clips[i];
    audio.onerror=()=>{if(audio.error)fail(token)};
    audio.onended=()=>{
      if(job!==token||paused||!audio.ended)return;
      if(mode==='line'){finish();return}
      if(mode==='echo'){
        phase='gap';
        remaining=Math.max(2200,audio.duration*1000/pace()+650);
        startGap();
      }else advance();
    };
    render();listen();showCurrent();
  }
  function start(kind,i=0){
    if(kind===mode&&mode!=='line'){
      paused=!paused;
      if(paused){
        if(phase==='gap'){clearTimeout(timer);remaining=Math.max(0,until-performance.now())}
        else audio.pause();
      }else if(phase==='gap')startGap();
      else listen();
      render();return;
    }
    mode=kind;
    read(i);
  }
  function changeRate(){
    if(mode==='echo')return;
    rate=rate===1 ? .75 : 1;
    audio.defaultPlaybackRate=rate;
    audio.playbackRate=rate;
    onRate(rate);render();
  }
  function skipGap(){if(!paused&&phase==='gap')advance()}
  render();
  return {stop,start,changeRate,skipGap};
};
