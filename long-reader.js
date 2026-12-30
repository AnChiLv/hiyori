'use strict';
// One continuous recording per story. Chapter markers use the edited track's timeline.
window.createLongReader=function({main,state,icon,star,save,record,add,notice}){
 const books=window.LONG_READS;
 const clock=t=>{const sec=Math.round(t);return Math.floor(sec/60)+':'+String(sec%60).padStart(2,'0')};
 const art=t=>`<img class="long-cover" alt="" src="assets/long/${t.slug}.svg">`;
 const progress=t=>{
  const v=state.longTimes[t.id];
  return Number.isFinite(v)&&v>0&&v<t.seconds?v:0;
 };
 const ruby=p=>p.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')
   .replace(/｜([^《]+)《([^》]+)》/g,'<ruby>$1<rt>$2</rt></ruby>');
 function grid(items=books){
  return `<div class="lit-grid long-grid">${items.map(t=>{
   const at=progress(t);
   return `<div class="lit-card">
    <a href="#literature/${t.id}">
     ${art(t)}
     <div class="lit-info"><div class="lit-by">${t.author} · ${t.kind}</div>
      <h3 lang="ja" class="jp">${t.title}</h3>
      <div class="lit-label"><span>${t.titleZh}</span><small>${icon('headset',15)}${clock(t.seconds)}</small></div>
      ${at?`<div class="long-status">续听 · ${clock(at)}</div>`:state.listened.includes(t.id)?'<div class="long-status">已听完</div>':''}
     </div>
    </a>${star(t.id,t.titleZh)}</div>`;
  }).join('')}</div>`;
 }
 function render(t,from){
  const next=books[(books.indexOf(t)+1)%books.length];
  const back=from==='saved'?'saved':'literature';
  const chapters=t.chapters;
  const entries=chapters.map((c,i)=>`<button data-segment="${i}"><time>${clock(c.time)}</time><span>${c.name}</span></button>`).join('');
  const link=(url,label)=>`<a href="${url}" target="_blank" rel="noopener noreferrer">${label}</a>`;
  const tool=(name,label)=>`<button type="button" class="toggle" role="switch" data-setting="${name}" aria-checked="${state[name]}">${label}<i></i></button>`;
  main.innerHTML=`<div class="article-nav"><a class="back" href="#${back}">${icon('prev',17)}${back==='saved'?'我的收藏':'文学听读'}</a>
   <a class="pair-link" href="#literature/${next.id}">下一篇 · ${next.titleZh}${icon('next',15)}</a></div>
   <div class="read-layout lit-reader long-reader">
    <article class="panel article voiced">
     <div class="article-title lit-title">${art(t)}<div><span class="lit-by">${t.author} · ${t.kind}</span>
      <h1 class="jp" lang="ja">${t.title}</h1><div class="long-kana" lang="ja">${t.kana}</div>
      <p>${t.titleZh} · 真人全文</p></div>${star(t.id,t.titleZh)}</div>
     <div class="audio-panel long-controls" data-mode="">
      <audio preload="metadata" src="${t.audio}"></audio>
      <div class="long-actions">
       <button class="pill sm" data-long="play"></button>
       <button data-long="back" aria-label="后退 10 秒">−10s</button>
       <button data-long="ahead" aria-label="前进 10 秒">+10s</button>
       <button data-long="loop" title="循环播放当前段落" aria-pressed="false">${icon('repeat',16)}段落循环</button>
       <button data-long="speed" title="切换播放速度"></button>
      </div>
      <div class="long-time"><time></time><input aria-label="朗读进度" type="range" min="0" max="${t.seconds}" step=".01" value="0"><span>${clock(t.seconds)}</span></div>
      <div class="long-options">
       <label>${icon('book',16)}<select aria-label="选择段落播放">${chapters.map((c,i)=>`<option value="${i}">${i+1}. ${c.name}</option>`).join('')}</select>${icon('down',14)}</label>
       ${tool('furigana','注音')}${tool('longGuide','导读')}${tool('longFollow','跟随')}
      </div>
     </div>
     <div class="long-text ${state.furigana?'':'hide-ruby'}">
     ${chapters.map((c,i)=>`<section class="long-part">
      <h2><button data-segment="${i}">${icon('play',14)}${c.name}<time>${clock(c.time)}</time></button></h2>
      <p class="long-guide" ${state.longGuide?'':'hidden'}>${c.guide}</p>
      <div class="long-jp" lang="ja">${c.paragraphs.map(p=>`<p>${ruby(p)}</p>`).join('')}</div>
     </section>`).join('')}
     </div>
     <details class="credits"><summary>作品与朗读来源</summary>
      <p>${t.author}《${t.title}》，全文及部分注音来自${link(t.text,'青空文库')}。个别异体字按通用字形显示。中文导读按情节分段，供听前参考。</p>
      <p>朗读者 ${link('https://librivox.org/reader/7044','ekzemplaro')} · ${link(t.recording,'LibriVox 合集第 '+t.track+' 轨')} · ${link('https://librivox.org/pages/public-domain/','美国公有领域录音')}。去除片头片尾报幕，原速转码。</p>
     </details>
    </article>
    <aside class="panel long-index"><h2>听读目录<span>${chapters.length} 段</span></h2>
     ${entries}<p>点选段落播放，进度保存在当前浏览器。</p>
    </aside>
   </div>`;
  const root=main.querySelector('.long-reader');
  const find=s=>root.querySelector(s);
  const button=name=>find('[data-long="'+name+'"]');
  const panel=find('.audio-panel'),audio=find('audio'),seek=find('input'),label=find('.long-time time'),menu=find('select');
  const parts=[...root.querySelectorAll('.long-part')],jumps=[...root.querySelectorAll('.long-index button')];
  let pending=progress(t),index=-1,loop=false,lastWrite=0,complete=false;
  const position=()=>pending??audio.currentTime;
  function setSpeed(){
   audio.defaultPlaybackRate=audio.playbackRate=state.readingRate;
   audio.preservesPitch=true;
   button('speed').textContent=state.readingRate+'×';
   button('speed').setAttribute('aria-label','当前 '+state.readingRate+' 倍速，点击切换到 '+(state.readingRate===1?'0.75':'1')+' 倍速');
  }
  function remember(){
   state.longTimes[t.id]=complete?0:Math.min(t.seconds,position());
   lastWrite=Date.now();
   save();
  }
  function controls(){
   panel.dataset.mode=audio.paused?'':'long';
   const title=!audio.paused?'暂停':complete?'再听一次':position()>0?'继续听':'播放全文';
   button('play').innerHTML=icon(audio.paused?'play':'pause',15)+title;
  }
  function showPart(){
   const y=parts[index].getBoundingClientRect().top;
   const offset=panel.getBoundingClientRect().height+8;
   if(y<offset-5||y>innerHeight*.55)window.scrollBy({top:y-offset,behavior:'instant'});
  }
  function sync(follow=false){
   const pos=Math.min(position(),t.seconds);
   label.textContent=clock(pos);
   seek.value=pos;
   seek.setAttribute('aria-valuetext',clock(pos)+' / '+clock(t.seconds));
   const active=chapters.findLastIndex(c=>pos>=c.time);
   if(index===active)return;
   index=active;
   menu.value=String(index);
   parts.forEach((p,i)=>{
    p.classList.toggle('current',i===index);
    if(i===index)jumps[i].setAttribute('aria-current','true');
    else jumps[i].removeAttribute('aria-current');
   });
   if(follow&&state.longFollow)showPart();
  }
  function setPosition(sec){
   complete=false;
   const at=Math.min(t.seconds-.01,Math.max(0,sec));
   if(audio.readyState){pending=null;audio.currentTime=at}
   else pending=at;
   sync();
   controls();
  }
  function play(){
   if(complete||audio.ended)setPosition(0);
   if(audio.error)audio.load();
   setSpeed();
   audio.play().catch(e=>{
    if(e.name!=='AbortError'&&root.isConnected)notice('暂时无法播放，请检查网络后重试');
    controls();
   });
  }
  function stop(){
   audio.pause();
   remember();
   controls();
  }
  function jump(i){
   setPosition(chapters[i].time);
   play();
   showPart();
  }
  function toggleLoop(){
   loop=!loop;
   button('loop').setAttribute('aria-pressed',loop);
  }
  audio.onloadedmetadata=()=>{
   if(pending!==null)setPosition(pending);
   setSpeed();
  };
  audio.onplay=controls;
  audio.onplaying=()=>{if(root.isConnected)record()};
  audio.onpause=()=>{if(root.isConnected){controls();remember()}};
  audio.ontimeupdate=()=>{
   if(!root.isConnected||pending!==null)return;
   if(loop&&!audio.paused&&chapters[index+1]&&audio.currentTime>=chapters[index+1].time){
    setPosition(chapters[index].time);
   }
   sync(!audio.paused);
   if(!audio.paused&&Date.now()-lastWrite>3000)remember();
  };
  audio.onended=()=>{
   if(!root.isConnected)return;
   if(loop){jump(index);return}
   complete=true;
   add(state.listened,t.id);
   remember();
   controls();
   notice('已听完《'+t.titleZh+'》');
  };
  seek.oninput=()=>setPosition(Number(seek.value));
  seek.onchange=()=>{remember();if(state.longFollow)showPart()};
  menu.onchange=()=>jump(Number(menu.value));
  root.addEventListener('click',e=>{
   const hit=e.target.closest('button');
   if(!hit)return;
   const {long,segment,setting}=hit.dataset;
   if(segment!==undefined){jump(Number(segment));return}
   if(setting){
    state[setting]=!state[setting];
    hit.setAttribute('aria-checked',state[setting]);
    if(setting==='furigana')find('.long-text').classList.toggle('hide-ruby',!state.furigana);
    if(setting==='longGuide')root.querySelectorAll('.long-guide').forEach(p=>p.hidden=!state.longGuide);
    if(setting==='longFollow'&&state.longFollow)showPart();
    save();
    return;
   }
   switch(long){
    case 'play':
     if(!audio.paused)stop();
     else{play();if(state.longFollow&&index>0)showPart()}
     break;
    case 'ahead':case 'back':
     setPosition(position()+(long==='ahead'?10:-10));remember();
     if(state.longFollow)showPart();
     break;
    case 'speed':state.readingRate=state.readingRate===1 ? .75 : 1;setSpeed();save();break;
    case 'loop':toggleLoop();break;
   }
  });
  setSpeed();
  sync();
  controls();
  return {stop};
 }
 return {grid,render};
};
