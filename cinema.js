'use strict';
window.createCinema=function({main,state,icon,star,heading,dialog,modal,record,planner,add,shuffled,playSample,stopAudio,restBeat,notice,dailyItems}){
 const list=window.CINEMA;
 const pad=n=>String(n).padStart(2,'0');
 const asset=c=>'assets/cinema/'+c.key;
 const picture=c=>asset(c)+(c.film?'.jpg':'.svg');
 const done=c=>state.cinemaDone.includes(c.id);
 const url=c=>'#cinema/'+c.key;
 const next=c=>list[(list.indexOf(c)+1)%list.length];
 const ext=(link,label)=>`<a href="${link}" target="_blank" rel="noopener noreferrer">${label} ↗</a>`;
 const transcripts=['双语字幕','只看日文','关闭字幕'];
 const beatSrc=s=>window.SOUNDS[s]||'assets/daily/beat-'+s+'.mp3';
 let active=null,filter='all',captions=0;

 // Ruby is only for the study view, never the question or the answer options.
 const readings={製薬:'せいやく',帰:'かえ',大家:'おおや',待:'ま',面白:'おもしろ',下手:'へた',明日:'あした',夜:'よる',一緒:'いっしょ',行:'い',食:'た'};
 function ruby(jp){
  return !state.furigana?jp:jp.replace(/[一-龯々]+/gu,part=>readings[part]?`<ruby>${part}<rt>${readings[part]}</rt></ruby>`:part);
 }
 function source(c){
  return c.film?`<details class="cn-source"><summary>原片与录音来源</summary>
   《<span lang="ja">${c.original}</span>》 · ${c.director} · ${c.year}<br>
   节选自 ${ext(c.link,'Wikimedia Commons')} 影片 ${c.time} 附近，片源页标为公有领域。截取画面和对白，调整亮度及音量，老片保留部分底噪，口语按常用写法标注。${ext('assets/daily/credits.html','单音来源')}</details>`:
   `<div class="cn-source">${ext(c.link,c.label)}<br>站内示范取自「生活日语」，结合剧情练习日常表达。${ext('assets/daily/credits.html#'+c.daily.slice(5),'录音来源')}</div>`;
 }
 function cards(subset){
  return `<div class="cn-grid">${subset.map(c=>`<article class="cn-card">
   <a href="${url(c)}">
    <div class="cn-image">
     <img loading="lazy" alt="" src="${picture(c)}">
     <span class="cn-time">${icon(c.film?'play':'headset',13)}${c.film?'0:'+pad(Math.round(c.length)):'情景练习'}</span>
     ${done(c)?`<span class="cn-done">${icon('check',14)}已练习</span>`:''}
    </div>
    <div class="cn-card-copy"><h3>${c.title}</h3><p>${c.movie} <span>·</span> ${c.year}${!c.film?' · '+c.type:''}</p></div>
   </a>${star(c.id,c.title)}
  </article>`).join('')}</div>`;
 }
 function shelf(){
  const total=list.filter(done).length;
  main.innerHTML=`<section class="cn-page">
    <div class="cn-header">
     <div>${heading('影视日语','film','h1')}<p>先看一小段，听懂一句，再开口跟读。</p></div>
     <div class="cn-count"><span>已练习 <b>${total}</b> / ${list.length}</span><progress max="${list.length}" value="${total}"></progress></div>
    </div>
    <div class="cn-filter" role="group" aria-label="片段类型">
     ${[['all','全部'],['film','经典原片'],['practice','现代情景']].map(([id,t])=>`<button data-action="cin-filter" data-id="${id}" aria-pressed="${filter===id}">${t}</button>`).join('')}
    </div>
    ${filter==='practice'?'':`<section class="cn-section"><h2>经典原片 <span>原声对白 · 可逐句回放</span></h2>${cards(list.filter(c=>c.film))}</section>`}
    ${filter==='film'?'':`<section class="cn-section"><h2>现代日剧与电影 <span>根据剧情选句 · 教学录音</span></h2>${cards(list.filter(c=>!c.film))}</section>`}
   </section>`;
 }
 function home(){
  return `<section class="block cn-preview"><div class="bar">${heading('影视日语','film')}<a href="#cinema" class="more">全部 ${list.length} 段</a></div>${cards([list[0],list[1],list.find(c=>!c.film)])}</section>`;
 }
 function saved(items){
  return `<section class="block"><div class="bar">${heading('影视日语','film')}</div>${cards(items)}</section>`;
 }
 function words(line){
  return line.terms.map((t,j)=>{
   const sounds=t.sounds.split(' ');
   const beats=window.dailyBeats(t.read).map((kana,i)=>`<button data-action="cin-beat" data-id="${sounds[i]}" aria-label="${kana==='っ'?'促音，停一拍':'听 '+kana+' '+sounds[i]}"><span lang="ja">${kana}</span>${state.roman?`<small>${kana==='っ'?'停':sounds[i]}</small>`:''}</button>`).join('');
   return `<div class="cn-word"><div class="cn-beats">${beats}</div>
    <button class="cn-term" data-action="cin-word" data-id="${j}" aria-label="听词语 ${t.jp}">
     <b lang="ja">${t.jp} ${icon('sound',14)}</b><span class="cn-zh">${t.zh}</span>
    </button></div>`;
  }).join('');
 }
 function lesson(c){
  const i=list.indexOf(c),prev=list[(i+list.length-1)%list.length],following=next(c);
  const daily=dailyItems[c.related];
  main.innerHTML=`<section class="cn-lesson" data-captions="${captions}">
   <div class="cn-top"><a class="back" href="#cinema">${icon('prev',18)}影视日语</a>
    <div><a href="${url(prev)}" aria-label="上一段">${icon('prev',18)}</a><span>${pad(i+1)} / ${pad(list.length)}</span><a href="${url(following)}" aria-label="下一段">${icon('next',18)}</a></div>
   </div>
   <div class="cn-layout">
    <div class="cn-mast">
     <div class="cn-kicker">${c.film?'电影原声':c.type+'情景练习'}<i></i>${c.movie} · ${c.year}</div>
     <h1>${c.title}</h1>${star(c.id,c.title)}
     <p>${c.intro}</p>
    </div>
    <div class="cn-screen">
     <div class="cn-frame">
      ${c.film?`<video playsinline preload="metadata" aria-label="《${c.movie}》原声片段" poster="${picture(c)}" src="${asset(c)}.mp4"></video>`:
       `<img src="${picture(c)}" alt=""><audio preload="metadata" src="${c.audio}"></audio><span class="cn-badge">教学录音 · 非原片</span>`}
      <button class="cn-overlay" data-action="cin-play" aria-label="播放"><span>${icon('play',26)}</span></button>
      <div class="cn-sub" aria-hidden="true"></div>
      <progress aria-label="播放进度" max="1" value="0"></progress>
     </div>
     <div class="cn-controls">
      <button class="cn-play" data-action="cin-play">${icon('play',17)}${c.film?'播放原片':'听示范'}</button>
      <button data-action="cin-slow" aria-pressed="false" title="以 0.75 倍速听">慢速 0.75×</button>
      <label><select aria-label="字幕显示">${transcripts.map((s,i)=>`<option value="${i}" ${i===captions?'selected':''}>${s}</option>`).join('')}</select>${icon('down',14)}</label>
     </div>
     ${source(c)}
    </div>
    <div class="cn-study">
     <div class="cn-blind">${icon('headset',26)}<b>先听，猜猜对方说了什么。</b><button class="pill light sm" data-action="cin-reveal">查看双语字幕</button></div>
     <div class="cn-transcript">
      <div class="cn-lines" role="group" aria-label="${c.film?'点一句回放原声':'点读示范句'}">
       ${c.lines.map((l,n)=>`<button data-action="cin-line" data-id="${n}" aria-pressed="${n===c.focus}"><span class="cn-no">${pad(n+1)}</span><span><b lang="ja">${ruby(l.jp)}</b><span class="cn-zh">${l.zh}</span></span>${icon('sound',19)}</button>`).join('')}
      </div>
      <div class="cn-small-head"><span>点假名听单音，点词听连读</span><button class="cn-follow" data-action="cin-follow">${icon('repeat',15)}慢速跟读</button></div>
      <div class="cn-words">${words(c.focusLine)}</div>
      <p class="cn-tip cn-zh">${icon('tip',17)}<span>${c.tip}</span></p>
     </div>
     <div class="cn-bottom">
      <button class="pill cn-quiz" data-action="cin-quiz">${done(c)?icon('check',18)+'再练一次':icon('headset',18)+'听一句，选意思'}</button>
      <a href="${url(following)}">下一段${icon('next',16)}</a>
     </div>
     ${done(c)?planner.note(c.id):''}
     <a href="#daily/${c.related}" class="cn-related cn-zh">${c.daily?'在「生活日语」里练习这句话':'再学一句 · '}<span lang="ja">${c.daily?'':daily.jp}</span>${c.daily?'':' '+daily.zh}${icon('next',14)}</a>
    </div>
   </div>
  </section>`;
  document.title=c.title+' · 影视日语 · 日和日语';
  return player(c);
 }

 // One media element owns both full playback and cue playback. A session id
 // invalidates old play promises and the silent interval between repetitions.
 function player(c){
  const root=main.querySelector('.cn-lesson'),$=s=>root.querySelector(s);
  const media=$('video,audio'),overlay=$('.cn-overlay'),caption=$('.cn-sub'),bar=$('progress');
  const rows=[...root.querySelectorAll('.cn-lines button')],speed=$('[data-action="cin-slow"]');
  let selected=c.focus,job=0,frame=0,timer=0,mode='',slow=false,shown=-1,resume=0;
  const label=()=>c.film?'播放原片':'听示范';
  const setLabel=(btn,key,title)=>{btn.innerHTML=icon(key,16)+title};
  function sub(idx){
   if(shown===idx)return;
   shown=idx;
   rows.forEach((btn,i)=>btn.classList.toggle('cn-hearing',i===idx));
   const l=c.lines[idx];
   caption.innerHTML=l?`<b lang="ja">${ruby(l.jp)}</b><span class="cn-zh">${l.zh}</span>`:'';
  }
  function stop(){
   job++;
   cancelAnimationFrame(frame);clearTimeout(timer);
   media.onended=media.ontimeupdate=null;
   media.pause();mode='';resume=0;
   root.removeAttribute('data-running');
   sub(-1);
   setLabel($('.cn-play'),'play',label());
   overlay.setAttribute('aria-label','播放');
   setLabel($('.cn-follow'),'repeat','慢速跟读');
  }
  function choose(i){
   if(i===selected)return;
   selected=i;
   rows.forEach((btn,n)=>btn.setAttribute('aria-pressed',n===i));
   $('.cn-words').innerHTML=words(c.lines[i]);
   $('.cn-tip span').textContent=c.lines[i].tip||c.tip;
  }
  function start(which,idx,from=0,replay=false){
   stopAudio();
   mode=which;
   const run=job,all=mode==='full',shadow=mode==='follow',line=c.lines[idx];
   const begin=all?from:line.start||0,end=all?null:line.end;
   root.dataset.running=which;
   setLabel($('.cn-play'),all?'pause':'stop',all?'暂停':'停止');
   overlay.setAttribute('aria-label',all?'暂停':'停止');
   if(shadow)setLabel($('.cn-follow'),'stop',replay?'跟读 2 / 2':'跟读 1 / 2');
   function finish(){
    if(job!==run||mode==='gap')return;
    if(!shadow||replay){stop();return}
    cancelAnimationFrame(frame);media.pause();mode='gap';root.dataset.running=mode;
    sub(idx);
    setLabel($('.cn-follow'),'stop','轮到你读');
    const spoken=(end||media.duration)-begin;
    timer=setTimeout(()=>{if(job===run)start('follow',idx,0,true)},Math.max(1800,spoken*1450+600));
   }
   function sync(){
    if(job!==run||mode==='gap')return;
    const time=media.currentTime;
    if(Number.isFinite(media.duration))bar.value=time/media.duration;
    if(end&&!media.seeking&&time>=end){finish();return}
    sub(!all||!c.film?idx:c.lines.findIndex(l=>time>=l.start&&time<l.end));
   }
   function tick(){
    sync();
    if(job===run&&mode!=='gap')frame=requestAnimationFrame(tick);
   }
   function failure(){
    if(job!==run)return;
    stop();
    notice('片段未能载入，请检查网络。可以先点词听发音。');
   }
   try{
    media.preservesPitch=true;
    media.defaultPlaybackRate=media.playbackRate=shadow||slow ? .75 : 1;
    if(!from)media.currentTime=begin;
    media.onended=finish;
    media.play().then(()=>{
     if(job!==run)return;
     record();media.ontimeupdate=sync;tick();
    }).catch(failure);
   }catch{failure()}
  }
  function setCaptions(value){
   captions=value;root.dataset.captions=value;
   $('select').value=String(value);
  }
  $('select').onchange=ev=>setCaptions(Number(ev.target.value));
  function act(action,btn){
   const n=Number(btn.dataset.id);
   switch(action){
    case 'cin-play':
     if(mode==='full'){
      const at=media.currentTime;
      stop();resume=at;setLabel($('.cn-play'),'play','继续播放');return;
     }
     if(mode){stop();return}
     start('full',0,resume);break;
    case 'cin-slow':
     slow=!slow;speed.setAttribute('aria-pressed',slow);
     if(!mode)start('full',0);
     else if(mode!=='follow'&&mode!=='gap')media.playbackRate=slow ? .75 : 1;
     break;
    case 'cin-line':
     if(mode==='line'&&n===selected){stop();return}
     choose(n);start('line',n);break;
    case 'cin-follow':
     if(mode==='follow'||mode==='gap'){stop();return}
     start('follow',selected);break;
    case 'cin-reveal':setCaptions(0);break;
    case 'cin-word':{
     const term=c.lines[selected].terms[n];
     playSample(term.audio||beatSrc(term.sounds),btn,term.audio ? .78 : 1,()=>record());
     break;
    }
    case 'cin-beat':{
     const sound=btn.dataset.id;
     if(btn.textContent.includes('っ')){restBeat(btn);notice('小「っ」不发声，停一拍再读下一个音。');break}
     playSample(beatSrc(sound),btn,window.SOUNDS[sound]?1:.82,()=>record());
     break;
    }
   }
  }
  return {act,stop,c};
 }
 function quiz(c){
  const opts=shuffled([c.focusLine.zh,...c.wrong]);
  modal('听一句，选意思',`<div class="cn-ask">
   <p>${c.film?'听电影里的这句对白。':'听这句情景示范。'}选出它的意思。</p>
   <div><button class="pill light sm" data-action="cin-listen">${icon('sound',17)}再听一次</button>
   <button class="pill light sm" data-action="cin-quiet">${icon('wave',16)}慢速听</button></div>
   ${opts.map((o,i)=>`<button data-action="cin-answer" data-id="${i}">${o}</button>`).join('')}
   <div class="cn-result" role="status"></div>
  </div>`,'cn-modal');
  const play=(slow,btn)=>playSample(c.audio,btn,slow ? .75 : 1,()=>record());
  play(false,dialog.querySelector('[data-action="cin-listen"]'));
  return (action,btn)=>{
   if(action!=='cin-answer')return play(action==='cin-quiet',btn);
   const result=dialog.querySelector('.cn-result');
   if(!result||btn.disabled)return;
   if(opts[Number(btn.dataset.id)]!==c.focusLine.zh){
    btn.disabled=true;btn.classList.add('cn-miss');
    result.textContent='再听一遍试试，这次会慢一点。';
    play(true,dialog.querySelector('[data-action="cin-quiet"]'));
    return;
   }
   stopAudio();
   dialog.querySelectorAll('[data-action="cin-answer"]').forEach(el=>el.disabled=true);
   btn.classList.add('cn-hit');
   add(state.cinemaDone,c.id);record();planner.learn(c.id);
   result.innerHTML=`<b lang="ja">${c.focusLine.jp}</b><p>${c.focusLine.zh} 这句已纳入复习计划。</p>
    <a href="${url(next(c))}" class="pill wide">下一段 · ${next(c).title}${icon('next',15)}</a>`;
  };
 }
 let answer;
 function render(key){
  const c=list.find(t=>t.key===key);
  active=answer=null;
  if(!c){shelf();return null}
  active=lesson(c);return active;
 }
 function act(action,btn){
  if(action==='cin-filter'){
   filter=btn.dataset.id;shelf();
   main.querySelector('.cn-filter [aria-pressed="true"]').focus({preventScroll:true});return;
  }
  if(!active)return;
  if(action==='cin-quiz'){answer=quiz(active.c);return}
  if(dialog.open){answer?.(action,btn);return}
  active.act(action,btn);
 }
 return {act,render,source,home,saved};
};
