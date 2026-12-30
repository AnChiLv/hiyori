'use strict';
window.createCinema=function({main,state,icon,star,heading,dialog,modal,record,planner,add,shuffled,stopAudio,notice}){
 const list=window.CINEMA;
 const pad=n=>String(n).padStart(2,'0');
 const length=c=>Math.round(c.end-c.start);
 const url=c=>'#cinema/'+c.key;
 const done=c=>state.cinemaDone.includes(c.id);
 const visible=()=>list.filter(c=>filter==='全部'||c.type===filter);
 const source=c=>`<a class="cn-ref" href="${c.link}" rel="noopener noreferrer" target="_blank">${c.label} ↗</a>`;
 const ruby=l=>state.furigana?l.form.replace(/([一-龯々]+)\[([^\]]+)\]/gu,'<ruby>$1<rt>$2</rt></ruby>'):l.jp;
 const filters=['全部',...new Set(list.map(c=>c.type))];
 const labels=['双语','日文','盲听'];
 let filter='全部',captions=0,active,observer,answer,preview;
 function previews(){
  observer?.disconnect();
  const show=el=>{
   el.onloadeddata=()=>el.classList.add('cn-ready');
   el.src=el.dataset.src;
  };
  if('IntersectionObserver' in window)observer=new IntersectionObserver(entries=>{
   for(const entry of entries)if(entry.isIntersecting){observer.unobserve(entry.target);show(entry.target)}
  },{rootMargin:'90px'});
  main.querySelectorAll('.cn-photo[data-src]').forEach(el=>observer?observer.observe(el):show(el));
 }
 function cards(items){
  return `<div class="cn-grid">${items.map(c=>`<article class="cn-card">
   <a href="${url(c)}">
    <div class="cn-image">
     <span class="cn-cover-text" lang="ja">${c.original}</span>
     ${c.youtube?`<img class="cn-photo" src="https://i.ytimg.com/vi/${c.youtube}/hqdefault.jpg" loading="lazy" alt="">`:
      `<video crossorigin="anonymous" class="cn-photo${c.split?' cn-two':''}" data-src="${c.src}#t=${c.poster}" playsinline muted preload="metadata" aria-hidden="true"></video>`}
     <span class="cn-time">${icon('play',12)} ${length(c)} 秒　${c.lines.length} 句</span>
     ${done(c)?`<span class="cn-done">${icon('check',14)}已练习</span>`:''}
    </div>
    <div class="cn-card-copy"><h3>${c.title}</h3><p>${c.movie}　·　${c.scene}</p></div>
   </a>${star(c.id,c.title)}
  </article>`).join('')}</div>`;
 }
 function shelf(){
  const total=list.filter(done).length;
  main.innerHTML=`<section class="cn-page">
   <div class="cn-header">
    <div>${heading('影视日语','film','h1')}<p>先看一遍原片，再点一句字幕，听演员怎么说。</p></div>
    <div class="cn-count"><span>已练习 <b>${total}</b> / ${list.length}</span><progress max="${list.length}" value="${total}"></progress></div>
   </div>
   <div class="cn-filter" role="group" aria-label="片段类型">
    ${filters.map(f=>`<button data-action="cin-filter" data-id="${f}" aria-pressed="${filter===f}">${f}</button>`).join('')}
   </div>
   <div class="cn-section">${cards(visible())}</div>
  </section>`;
 }
 function home(){
  return `<section class="block cn-preview"><div class="bar">${heading('影视日语','film')}<a href="#cinema" class="more">全部 ${list.length} 段</a></div>${cards(list.slice(0,3))}</section>`;
 }
 function saved(items){
  return `<section class="block"><div class="bar">${heading('影视日语','film')}</div>${cards(items)}</section>`;
 }
 function player(c){
  return `<div class="cn-media">
   <div class="cn-screen ${c.youtube?'cn-yt':c.split?'cn-pair':'cn-vertical'}">
    ${c.youtube?'':`<video crossorigin="anonymous" playsinline preload="metadata" aria-label="${c.movie} · ${c.title}" disablepictureinpicture></video>`}
   </div>
   <div class="cn-message" role="status" hidden></div>
  </div>`;
 }
 function word(t,j,c){
  const sounds=t.sounds.split(' ');
  const beats=window.dailyBeats(t.read).map((b,i)=>`<span lang="ja">${b}${state.roman?`<small>${b==='っ'?'停':sounds[i]}</small>`:''}</span>`).join('');
  return `<button class="cn-word" data-action="cin-word" data-id="${j}" aria-label="${t.jp.replace(/[、。？！]/gu,'')}，${t.zh}，${c.youtube?'听所在句':'听原声'}">
    <b lang="ja">${t.jp.replace(/[、。？！]/gu,'')}${c.youtube?'':icon('sound',14)}</b>
    <span class="cn-beats">${beats}</span>
    <span class="cn-zh">${t.zh}</span>
   </button>`;
 }
 function lesson(c){
  if(!visible().includes(c))filter='全部';
  const order=visible().length>1?visible():list,index=order.indexOf(c);
  const prev=order[(index+order.length-1)%order.length],next=order[(index+1)%order.length];
  main.innerHTML=`<section class="cn-lesson" data-captions="${captions}">
   <div class="cn-top"><a class="back" href="#cinema">${icon('prev',18)}影视日语</a>
    <div><a href="${url(prev)}" aria-label="上一段">${icon('prev',18)}</a><span>${pad(index+1)} / ${pad(order.length)}</span><a href="${url(next)}" aria-label="下一段">${icon('next',18)}</a></div>
   </div>
   <div class="cn-mast">
    <div class="cn-kicker">${c.movie}<i></i>${c.year} · ${c.scene}</div>
    <h1>${c.title}</h1>${star(c.id,c.title)}<p>${c.intro}</p>
   </div>
   <div class="cn-layout">
    <div class="cn-left">
     <div class="cn-deck">
      ${player(c)}
      <div class="cn-controls">
       <div class="cn-progress"><progress aria-label="本段播放进度" max="${c.end-c.start}" value="0"></progress><span>00:00 / 00:${pad(length(c))}</span></div>
       <div class="cn-buttons">
        <button class="cn-play" data-action="cin-play">${icon('play',16)}播放整段</button>
        <button class="cn-repeat" data-action="cin-repeat">${icon('repeat',16)}重听本句</button>
        <button class="cn-follow" data-action="cin-follow">${icon('wave',18)}慢速跟读</button>
       </div>
      </div>
     </div>
     <div class="cn-credit">${source(c)}${c.split?'<button data-action="cin-frame">完整画幅</button>':''}<span class="cn-state" role="status">演员原声</span></div>
    </div>
    <div class="cn-script">
     <div class="cn-small-head"><h2>逐句听</h2>
      <div class="cn-modes" role="group" aria-label="字幕显示">${labels.map((s,i)=>`<button data-action="cin-caption" data-id="${i}" aria-pressed="${captions===i}">${s}</button>`).join('')}</div>
     </div>
     <div class="cn-lines">${c.lines.map((l,i)=>`<button data-action="cin-line" data-id="${i}" aria-current="${i===0}" class="cn-line">
       <span class="cn-num">${pad(i+1)}</span>
       <span class="cn-dialogue"><b lang="ja">${ruby(l)}</b><span>${l.zh}</span></span>
       <span class="cn-hidden-text">第 ${i+1} 句 · ${(l.end-l.start).toFixed(1)} 秒</span>${icon('sound',17)}
      </button>`).join('')}</div>
    </div>
   </div>
   <div class="cn-study">
    <div class="cn-small-head"><h2>逐词拆解 <span class="cn-index"></span></h2>
     <button class="cn-line-again" data-action="cin-repeat">${icon('sound',16)}听完整句</button>
    </div>
    <div class="cn-analysis"></div>
   </div>
   <div class="cn-bottom"><div><button class="pill" data-action="cin-quiz">${icon('headset',18)}${done(c)?'再练一次':'听力小测'}</button>${planner.note(c.id)}</div>
    <a href="${url(next)}">下一段 · ${next.title}${icon('next',17)}</a>
   </div>
  </section>`;
  const root=main.querySelector('.cn-lesson'),$=sel=>root.querySelector(sel);
  const rows=[...root.querySelectorAll('.cn-line')],progress=$('progress');
  const setLabel=(node,name,label)=>{node.innerHTML=icon(name,16)+label};
  let selected=-1,mode='',timer,run=0,heard=false;
  function select(i,scroll=false){
   if(selected===i)return;
   selected=i;
   rows.forEach((row,n)=>row.setAttribute('aria-current',n===i));
   const l=c.lines[i];
   $('.cn-index').textContent=pad(i+1)+' / '+pad(rows.length);
   $('.cn-analysis').innerHTML=`<div class="cn-selected"><b lang="ja">${ruby(l)}</b><span>${l.zh}</span></div>
    <div class="cn-terms">${l.terms.map((t,j)=>word(t,j,c)).join('')}</div>
    <div class="cn-tip">${icon('tip',17)}<p>${l.tip}</p></div>
    <p class="cn-hint">${c.youtube?'点词卡回听它所在的整句，留意演员的停顿。':'点词卡听原声。短助词和相邻词连读时会一起播放。'}</p>`;
   if(scroll){
    const box=$('.cn-lines'),row=rows[i];
    const y=row.getBoundingClientRect().top-box.getBoundingClientRect().top;
    if(y<0||y+row.offsetHeight>box.clientHeight)box.scrollTop+=y-10;
   }
  }
  select(0);
  function time(t){
   progress.value=Math.max(0,t-c.start);
   const seconds=t>=c.end-.02?length(c):Math.floor(progress.value);
   $('.cn-progress span').textContent='00:'+pad(seconds)+' / 00:'+pad(length(c));
   if(mode==='all'){
    const at=c.lines.findIndex(l=>t>=l.start&&t<l.end);
    if(at>=0)select(at,true);
   }
  }
  function reset(){
   run++;clearTimeout(timer);mode='';delete root.dataset.running;
   root.querySelectorAll('.cn-hearing').forEach(el=>el.classList.remove('cn-hearing'));
   setLabel($('.cn-play'),'play','播放整段');
   setLabel($('.cn-follow'),'wave','慢速跟读');
   $('.cn-state').textContent='演员原声';
  }
  function stop(){media.pause();reset()}
  const media=window.cinemaMedia.mount($('.cn-media'),c,{
   time,manual:()=>start('all',0),error:reset,
   rate:rate=>{if(mode==='follow'&&rate!==.75)notice('片方播放器当前使用 '+rate+' 倍速')},
   started:()=>{if(!heard){heard=true;record()}},
   done:()=>{
    if(mode!=='follow'||root.dataset.running==='again'){reset();return}
    const id=run,line=c.lines[selected];
    root.dataset.running='gap';$('.cn-state').textContent='轮到你读了';
    timer=setTimeout(()=>{
     if(id!==run||!root.isConnected)return;
     root.dataset.running='again';$('.cn-state').textContent='再听一次 · 0.75×';
     time(line.start);media.play(line,.75);
    },Math.max(1650,(line.end-line.start)*1350+450));
   }
  });
  if(!c.youtube)$('video').onclick=()=>mode?stop():start('all',0);
  function start(kind,i,j){
   stopAudio();mode=kind;select(i,true);
   const l=c.lines[i];
   let range=kind==='all'?c:l;
   if(kind==='word'){
    const t=l.terms[j];
    if(!c.youtube){
     let a=j,b=j;
     // Spoken particles often last under a quarter second. Retain the
     // adjoining beat rather than turning these into unintelligible clicks.
     if(t.end-t.start<.34){if(a>0)a--;else if(b+1<l.terms.length)b++}
     range={start:Math.max(l.start,l.terms[a].start-.045),end:Math.min(l.end,l.terms[b].end+.055)};
    }
    root.querySelectorAll('.cn-word')[j].classList.add('cn-hearing');
   }
   root.dataset.running=kind;
   time(range.start);
   setLabel($('.cn-play'),'stop','停止');
   if(kind==='follow')setLabel($('.cn-follow'),'stop','结束跟读');
   $('.cn-state').textContent=kind==='follow'?'跟读 · 0.75×':kind==='all'?'整段播放':kind==='word'&&!c.youtube?'词组原声':'单句回放';
   media.play(range,kind==='follow' ? .75 : kind==='word'&&!c.youtube ? .82 : 1);
  }
  function act(action,btn){
   const j=Number(btn.dataset.id);
   switch(action){
    case 'cin-play':return mode?stop():start('all',0);
    case 'cin-line':return start('line',j);
    case 'cin-repeat':return start('line',selected);
    case 'cin-follow':return mode==='follow'?stop():start('follow',selected);
    case 'cin-word':return start('word',selected,j);
    case 'cin-frame':btn.textContent=$('.cn-pair').classList.toggle('cn-original')?'聚焦画面':'完整画幅';return;
    case 'cin-caption':
     captions=j;root.dataset.captions=j;
     root.querySelectorAll('.cn-modes button').forEach((el,k)=>el.setAttribute('aria-pressed',k===j));
   }
  }
  return {c,next,stop,act,destroy(){reset();media.destroy()}};
 }
 function stopPreview(){
  if(!preview)return;
  preview.destroy();
  preview=null;
  dialog.querySelectorAll('.playing').forEach(b=>b.classList.remove('playing'));
 }
 function review(c){
  return `<div class="cn-mini">${player(c)}<div class="cn-credit">${source(c)}<span>${c.movie}</span></div></div>`;
 }
 function listen(c,slow,btn){
  if(btn.classList.contains('playing'))return stopAudio();
  const target=dialog.querySelector('.cn-media');
  if(!target)return;
  // Keep the iframe between replays so the learner only loads the player once.
  if(!preview){
   stopAudio();
   preview=window.cinemaMedia.mount(target,c,{done:clear,error:clear,manual:()=>listen(c,false,btn)});
  }else{preview.pause();clear()}
  function clear(){dialog.querySelectorAll('.playing').forEach(b=>b.classList.remove('playing'))}
  btn.classList.add('playing');
  preview.play(c.focusLine,slow ? .75 : 1);
 }
 function quiz(c,next){
  const options=shuffled([c.focusLine.zh,...c.wrong]);
  modal('听力小测',`<div class="cn-ask">
   ${review(c)}
   <div class="cn-again"><button data-action="cin-listen">${icon('sound',17)}听原声</button><button data-action="cin-quiet">${icon('repeat',17)}慢速听</button></div>
   <h3>片中这句话是什么意思？</h3>
   ${options.map((text,i)=>`<button class="cn-option" data-action="cin-answer" data-id="${i}">${text}</button>`).join('')}
   <div class="cn-result" role="status"></div>
  </div>`,'cn-modal');
  const replay=slow=>listen(c,slow,dialog.querySelector(slow?'[data-action="cin-quiet"]':'[data-action="cin-listen"]'));
  replay(false);
  return (action,btn)=>{
   if(action!=='cin-answer')return listen(c,action==='cin-quiet',btn);
   const result=dialog.querySelector('.cn-result');
   if(!result||btn.disabled)return;
   if(options[Number(btn.dataset.id)]!==c.focusLine.zh){
    btn.disabled=true;btn.classList.add('cn-miss');
    result.textContent='再听一遍，留意这句话的语气。';
    dialog.querySelectorAll('.playing').forEach(b=>b.classList.remove('playing'));
    replay(true);return;
   }
   preview?.pause();
   dialog.querySelectorAll('.playing').forEach(b=>b.classList.remove('playing'));
   dialog.querySelectorAll('[data-action="cin-answer"]').forEach(el=>el.disabled=true);
   btn.classList.add('cn-hit');
   add(state.cinemaDone,c.id);record();planner.learn(c.id);
   result.innerHTML=`<b lang="ja">${c.focusLine.jp}</b><p>${c.focusLine.zh} 这句已纳入复习计划。</p>
    <a href="${url(next)}" class="pill wide">下一段 · ${next.title}${icon('next',15)}</a>`;
   result.scrollIntoView({block:'nearest'});
  };
 }
 function render(key){
  const c=list.find(t=>t.key===key);
  active=answer=null;
  if(!c){
   if(key){history.replaceState(null,'','#cinema');filter='全部'}
   shelf();return null;
  }
  active=lesson(c);return active;
 }
 function act(action,btn){
  if(action==='cin-filter'){
   filter=btn.dataset.id;shelf();previews();
   main.querySelector('.cn-filter [aria-pressed="true"]').focus({preventScroll:true});return;
  }
  if(!active)return;
  if(action==='cin-quiz'){answer=quiz(active.c,active.next);return}
  if(dialog.open){answer?.(action,btn);return}
  active.act(action,btn);
 }
 document.addEventListener('visibilitychange',()=>{
  if(document.hidden&&(preview||main.querySelector('.cn-lesson[data-running]')))stopAudio();
 });
 return {act,render,home,saved,previews,review,listen,stopPreview};
};
