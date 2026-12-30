'use strict';
window.createCinema=function({main,state,icon,star,heading,dialog,modal,record,planner,add,shuffled,playSample,stopAudio,restBeat,notice}){
 const list=window.CINEMA;
 const pad=n=>String(n).padStart(2,'0');
 const art=c=>`<span aria-hidden="true" class="cn-photo" style="background-position:${[.45,50,99.55][c.index%3]}% ${[.55,50,99.45][Math.floor(c.index/3)]}%"></span>`;
 const done=c=>state.cinemaDone.includes(c.id);
 const url=c=>'#cinema/'+c.key;
 const visible=()=>list.filter(c=>filter==='all'||c.type===filter);
 const next=c=>{const items=visible();return items[(items.indexOf(c)+1)%items.length]};
 const ext=(link,label)=>`<a href="${link}" target="_blank" rel="noopener noreferrer">${label} ↗</a>`;
 const transcripts=['双语字幕','只看日文','关闭字幕'];
 const beatSrc=s=>window.SOUNDS[s]||'assets/daily/beat-'+s+'.mp3';
 let active=null,filter='all',captions=0;

 function ruby(line){
  if(!state.furigana)return line.jp;
  return line.form.replace(/([一-龯々]+)\[([^\]]+)\]/gu,'<ruby>$1<rt>$2</rt></ruby>');
 }
 function source(c){
  const credits=c.lines.map((l,i)=>ext('assets/daily/credits.html#'+l.id.slice(5),'第'+(i+1)+'句')).join('　');
  return `<div class="cn-source">
    <div class="cn-refs">${ext(c.link,c.label)}${c.clip&&c.source?ext(c.source,'第一集剧情'):''}</div>
    <p>AI 场景示意图，例句配音取自「生活日语」。<br>教学录音来源　${credits}</p>
   </div>`;
 }
 function cards(subset){
  return `<div class="cn-grid">${subset.map(c=>`<article class="cn-card">
   <a href="${url(c)}">
    <div class="cn-image">
     ${art(c)}
     <span class="cn-time">${c.type} · ${c.year}</span>
     ${done(c)?`<span class="cn-done">${icon('check',14)}已练习</span>`:''}
    </div>
    <div class="cn-card-copy"><h3>${c.movie}</h3><p>${c.title}</p></div>
   </a>${star(c.id,c.movie)}
  </article>`).join('')}</div>`;
 }
 function shelf(){
  const total=list.filter(done).length;
  main.innerHTML=`<section class="cn-page">
    <div class="cn-header">
     <div>${heading('影视日语','film','h1')}<p>跟着现代日剧与电影，每次练两句生活日语。</p></div>
     <div class="cn-count"><span>已练习 <b>${total}</b> / ${list.length}</span><progress max="${list.length}" value="${total}"></progress></div>
    </div>
    <div class="cn-filter" role="group" aria-label="片段类型">
     ${[['all','全部'],['日剧','日剧'],['电影','电影']].map(([id,t])=>`<button data-action="cin-filter" data-id="${id}" aria-pressed="${filter===id}">${t}</button>`).join('')}
    </div>
    <div class="cn-section">${cards(visible())}</div>
   </section>`;
 }
 function home(){
  return `<section class="block cn-preview"><div class="bar">${heading('影视日语','film')}<a href="#cinema" class="more">全部 ${list.length} 部</a></div>${cards(list.slice(0,3))}</section>`;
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
  if(!visible().includes(c))filter='all';
  const items=visible(),i=items.indexOf(c),prev=items[(i+items.length-1)%items.length],following=next(c);
  main.innerHTML=`<section class="cn-lesson" data-captions="${captions}">
   <div class="cn-top"><a class="back" href="#cinema">${icon('prev',18)}影视日语</a>
    <div><a href="${url(prev)}" aria-label="上一段">${icon('prev',18)}</a><span>${pad(i+1)} / ${pad(items.length)}</span><a href="${url(following)}" aria-label="下一段">${icon('next',18)}</a></div>
   </div>
   <div class="cn-layout">
    <div class="cn-mast">
     <div class="cn-kicker">${c.type}情景练习<i></i>${c.movie} · ${c.year}</div>
     <h1>${c.title}</h1>${star(c.id,c.movie)}
     <p>${c.intro}</p>
    </div>
    <div class="cn-screen">
     <div class="cn-frame">
      ${art(c)}<audio preload="metadata" src="${c.lines[0].audio}"></audio>
      <span class="cn-badge">情景示范 · 教学录音</span>
      <button class="cn-overlay" data-action="cin-play" aria-label="连听两句"><span>${icon('play',26)}</span></button>
      <div class="cn-sub" aria-hidden="true"></div>
      <progress aria-label="播放进度" max="1" value="0"></progress>
     </div>
     <div class="cn-controls">
      <button class="cn-play" data-action="cin-play">${icon('play',17)}连听两句</button>
      <button data-action="cin-slow" aria-pressed="false" title="以 0.75 倍速听">慢速 0.75×</button>
      <label><select aria-label="字幕显示">${transcripts.map((s,i)=>`<option value="${i}" ${i===captions?'selected':''}>${s}</option>`).join('')}</select>${icon('down',14)}</label>
     </div>
     ${source(c)}
    </div>
    <div class="cn-study">
     <div class="cn-blind">${icon('headset',26)}<b>先听，猜猜对方说了什么。</b><button class="pill light sm" data-action="cin-reveal">查看双语字幕</button></div>
     <div class="cn-transcript">
      <div class="cn-lines" role="group" aria-label="点一句听示范">
       ${c.lines.map((l,n)=>`<button data-action="cin-line" data-id="${n}" aria-pressed="${n===c.focus}"><span class="cn-no">${pad(n+1)}</span><span><b lang="ja">${ruby(l)}</b><span class="cn-zh">${l.zh}</span></span>${icon('sound',19)}</button>`).join('')}
      </div>
      <div class="cn-small-head"><span>点假名听单音，点词听连读</span><button class="cn-follow" data-action="cin-follow">${icon('repeat',15)}慢速跟读</button></div>
      <div class="cn-words">${words(c.focusLine)}</div>
      <p class="cn-tip cn-zh">${icon('tip',17)}<span>${c.focusLine.tip}</span></p>
     </div>
     <div class="cn-bottom">
      <button class="pill cn-quiz" data-action="cin-quiz">${done(c)?icon('check',18)+'再练一次':icon('headset',18)+'听一句，选意思'}</button>
      <a href="${url(following)}">下一段${icon('next',16)}</a>
     </div>
     ${done(c)?planner.note(c.id):''}
     <a href="#daily/${c.daily}" class="cn-related cn-zh">在「生活日语」里练习这句话${icon('next',14)}</a>
    </div>
   </div>
  </section>`;
  document.title=c.movie+' · '+c.title+' · 影视日语 · 日和日语';
  return player(c);
 }

 // Reuse the same unlocked audio element for both lines and the speaking pause.
 function player(c){
  const root=main.querySelector('.cn-lesson'),$=s=>root.querySelector(s);
  const media=$('audio'),overlay=$('.cn-overlay'),caption=$('.cn-sub'),bar=$('progress');
  const rows=[...root.querySelectorAll('.cn-lines button')],speed=$('[data-action="cin-slow"]');
  let selected=c.focus,job=0,timer=0,mode='',slow=false,resume=null;
  const setLabel=(btn,key,title)=>{btn.innerHTML=icon(key,16)+title};
  function choose(i){
   if(i===selected)return;
   selected=i;
   rows.forEach((btn,n)=>btn.setAttribute('aria-pressed',n===i));
   $('.cn-words').innerHTML=words(c.lines[i]);
   $('.cn-tip span').textContent=c.lines[i].tip;
   $('.cn-related').href='#daily/'+c.lines[i].id;
  }
  function stop(){
   job++;
   clearTimeout(timer);
   media.onended=media.ontimeupdate=null;
   media.pause();mode='';resume=null;
   root.removeAttribute('data-running');
   caption.textContent='';
   rows.forEach(btn=>btn.classList.remove('cn-hearing'));
   setLabel($('.cn-play'),'play','连听两句');
   overlay.setAttribute('aria-label','连听两句');
   setLabel($('.cn-follow'),'repeat','慢速跟读');
  }
  function start(which,index,at=0){
   stopAudio();
   const run=job,all=which==='full',shadow=which==='follow';
   function play(i,from=0,again=false){
    if(job!==run)return;
    const line=c.lines[i];
    mode=which;root.dataset.running=which;
    choose(i);
    setLabel($('.cn-play'),all?'pause':'stop',all?'暂停':'停止');
    overlay.setAttribute('aria-label',all?'暂停':'停止');
    if(shadow)setLabel($('.cn-follow'),'stop',again?'跟读 2 / 2':'跟读 1 / 2');
    const count=all?c.lines.length:1;
    const update=()=>{
     const part=media.duration?media.currentTime/media.duration:0;
     bar.value=((all?i:0)+part)/count;
    };
    media.onended=()=>{
     if(job!==run)return;
     update();
     if(all&&i+1<c.lines.length){
      timer=setTimeout(()=>play(i+1),480);
     }else if(shadow&&!again){
      mode='gap';root.dataset.running=mode;
      setLabel($('.cn-follow'),'stop','轮到你读');
      timer=setTimeout(()=>play(i,0,true),Math.max(2000,media.duration*1450+600));
     }else stop();
    };
    const fail=()=>{
     if(job!==run)return;
     stop();notice('录音未能载入，请检查网络后重试。');
    };
    try{
     if(media.getAttribute('src')!==line.audio)media.src=line.audio;
     else if(!from)media.currentTime=0;
     media.preservesPitch=true;
     media.defaultPlaybackRate=media.playbackRate=(shadow||slow) ? .75 : 1;
     media.play().then(()=>{
      if(job!==run)return;
      record();media.ontimeupdate=update;update();
      rows.forEach((btn,n)=>btn.classList.toggle('cn-hearing',i===n));
      caption.innerHTML=`<b lang="ja">${ruby(line)}</b><span class="cn-zh">${line.zh}</span>`;
     }).catch(fail);
    }catch{fail()}
   }
   play(index,at);
  }
  function setCaptions(value){
   captions=value;root.dataset.captions=value;
   $('select').value=String(value);
  }
  $('select').onchange=ev=>setCaptions(Number(ev.target.value));
  $('.cn-source').addEventListener('click',e=>{if(e.target.closest('a'))stopAudio()});
  function act(action,btn){
   const n=Number(btn.dataset.id);
   switch(action){
    case 'cin-play':
     if(mode==='full'){
      const pos=media.ended?{i:selected+1,at:0}:{i:selected,at:media.currentTime};
      stop();
      if(pos.i<c.lines.length){
       resume=pos;setLabel($('.cn-play'),'play','继续播放');
       overlay.setAttribute('aria-label','继续播放');
      }
      return;
     }
     if(mode){stop();return}
     start('full',resume?.i||0,resume?.at||0);break;
    case 'cin-slow':
     slow=!slow;speed.setAttribute('aria-pressed',slow);
     if(!mode)start('full',resume?.i||0,resume?.at||0);
     else if(mode==='full'||mode==='line')media.playbackRate=slow ? .75 : 1;
     break;
    case 'cin-line':
     if(mode==='line'&&n===selected){stop();return}
     start('line',n);break;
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
   <p>听一遍情景示范，选出这句话的意思。</p>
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
  if(!c){
   if(key){history.replaceState(null,'','#cinema');filter='all'}
   shelf();return null;
  }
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
 return {act,render,home,saved};
};
