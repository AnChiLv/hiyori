'use strict';
window.createStarter=function({main,state,icon,heading,dialog,modal,restBeat,record,save,add,planner,playSample,stopAudio,shuffled,words}){
 const groups=window.STARTER_GROUPS;
 const sections=['入门五十词','数字与日常','居家与饮食','学习与出行','常用动作','自然与感受'];
 const title='基础 '+words.length+' 词';
 const get=selector=>main.querySelector(selector);
 const known=w=>state.starterKnown.includes(w.jp);
 const groupOf=w=>groups.findIndex(g=>g.words.includes(w));
 const last=()=>words.find(w=>w.jp===state.starterLast)||words[0];
 const link=w=>'#words/'+(words.indexOf(w)+1);
 const action=(name,text,cls='',attrs='')=>`<button type="button" class="${cls}" data-action="sw-${name}" ${attrs}>${text}</button>`;
 let current,quiz=null,form='read',covered=false,ink=[],demo=null;
 const item=()=>quiz?.queue[quiz.pos]||current;
 const group=()=>groups[groupOf(current)];
 const blind=()=>quiz&&!quiz.revealed;
 const hideGuide=()=>blind()||(!quiz&&covered&&(form==='read'||item().read===item().jp));
 function strip(list,home=false){
  return `<div class="sw-strip">${list.map(w=>{
   const body=`<span lang="ja" class="jp" data-size="${w.jp.length}">${!home&&covered&&w.read===w.jp?'？':w.jp}</span>${(!home&&covered)||w.jp===w.read?'<span class="sw-meaning">'+w.zh+'</span>':'<span lang="ja" class="sw-meaning">'+w.read+'</span>'}${known(w)?'<i aria-label="已记住">'+icon('check',15)+'</i>':''}`;
   return home?`<a href="${link(w)}">${body}</a>`:action('pick',body,'',`data-index="${words.indexOf(w)}" aria-pressed="${w===current}"`);
  }).join('')}</div>`;
 }
 function home(){
  const w=last();
  return `<section class="block sw-home"><div class="bar">${heading(title,'write')}
   <a class="more" href="${link(w)}">${state.starterLast?'继续练习':'听读和写字'}${icon('next',16)}</a></div>
   ${strip(groups[groupOf(w)].words,true)}</section>`;
 }
 function browse(){
  stopDemo();
  const part=Math.floor(groupOf(current)/10);
  const options=sections.map((name,i)=>`<option value="${i}" ${part===i?'selected':''}>${i*50+1}–${i*50+50} · ${name}</option>`).join('');
  modal(title+' · 词表',`<div class="sw-find">
   <input type="search" aria-label="搜索全部单词" placeholder="中文、日文、假名或编号" autocomplete="off">
   <select aria-label="选择词表范围">${options}</select></div>
   <div class="sw-results" aria-label="单词列表"></div>`,'sw-directory');
  const input=dialog.querySelector('input'),select=dialog.querySelector('select'),results=dialog.querySelector('.sw-results');
  const kana=s=>s.normalize('NFKC').replace(/[ァ-ヶ]/g,c=>String.fromCharCode(c.charCodeAt(0)-96)).toLowerCase().replace(/\s/g,'');
  function list(){
   const query=kana(input.value);
   const n=Number(select.value);
   select.disabled=!!query;
   results.innerHTML=groups.map((g,i)=>{
    if(!query&&Math.floor(i/10)!==n)return '';
    const rows=g.words.map((w,j)=>{
     const id=i*5+j;
     if(query&&String(id+1)!==query&&![w.jp,w.read,w.zh,w.sounds,g.name].some(s=>kana(s).includes(query)))return '';
     const body=`<small>${id+1}</small><b lang="ja">${w.jp}</b><span lang="ja">${w.read}</span><span>${w.zh}</span>${known(w)?icon('check',15):icon('next',15)}`;
     return action('open',body,'',`data-index="${id}"`);
    }).join('');
    return rows?`<section><h3>第 ${i+1} 组 · ${g.name}</h3>${rows}</section>`:'';
   }).join('')||'<p>没有找到这个词，试试中文或假名。</p>';
   results.scrollTop=0;
  }
  select.onchange=list;input.oninput=list;list();
 }
 function toolbar(){
  const index=groupOf(current);
  const label=(g,i)=>'第 '+(i+1)+' 组 · '+g.name;
  const opts=sections.map((section,n)=>{
   const rows=groups.slice(n*10,n*10+10).map((g,j)=>{
    const i=n*10+j;
    return `<option value="${i}" ${index===i?'selected':''}>${label(g,i)}　${g.words.filter(known).length}/5</option>`;
   }).join('');
   return `<optgroup label="${n*50+1}–${n*50+50} · ${section}">${rows}</optgroup>`;
  }).join('');
  return `<div class="sw-toolbar">
   ${quiz?`<span>${label(group(),index)}</span>`:`<label class="sw-select">${label(group(),index)}${icon('down',17)}
    <select aria-label="选择词组，共 ${groups.length} 组">${opts}</select></label>`}
   ${quiz?action('exit',icon('prev',16)+'回到词卡','sw-link'):action('start',icon('headset',17)+'本组听写','sw-link')}
   </div>`;
 }
 function front(){
  const w=item(),hide=blind()||(!quiz&&covered);
  const sounds=w.sounds.split(' ');
  const beats=window.dailyBeats(w.read).map((beat,i)=>{
   const pause=beat==='っ';
   const desc=pause?'小促音，停一拍':beat==='ー'?'延长前面的音一拍':'听'+beat+'这一拍';
   return action('beat',`<span lang="ja">${beat}</span>${state.roman||pause?`<small>${pause?'停':sounds[i]}</small>`:''}`,'sw-beat',`data-index="${i}" aria-label="${desc}"`);
  }).join('');
  const progress=quiz?'听写　'+(quiz.pos+1)+' / '+quiz.queue.length:(group().words.indexOf(w)+1)+' / 5'+(covered?'':'　·　点假名听单音');
  return `<div class="sw-front">
   <div class="sw-meta"><span>${progress}</span>
    ${quiz?'':action('cover',covered?'显示读音':'遮住读音','sw-link',`aria-pressed="${covered}"`)}</div>
   <div class="sw-face ${w.jp.length>3||sounds.length>4?'sw-wide':''}" aria-live="polite">
    ${blind()?`<div class="sw-listen">${icon('headset',34)}<strong>听录音，写出${form==='read'?'假名':'常用写法'}</strong><span>写好后，点下方按钮核对。</span></div>`:`
     <div class="sw-title"><h2 class="jp" lang="ja">${hide&&w.read===w.jp?'？':w.jp}</h2><span><small>中文</small>${w.zh}</span></div>
     ${hide?action('cover','先自己读，再点这里看读音','sw-prompt'):`<div class="sw-beats" aria-label="逐拍点读">${beats}</div>`}`}
    <div class="sw-voices">${action('listen',icon('sound',19)+'听发音','pill')}${action('slow',icon('wave',17)+'慢速听','pill light')}</div>
    <p class="sw-hint">${blind()?'可以反复听，也可以写在纸上。':hide?'试着连起来读一遍。':w.tip}</p>
   </div></div>`;
 }
 function padArea(){
  const text=item()[form];
  const cells=Array.from(text,ch=>{
   const model=hideGuide()?'':window.STARTER_STROKES[ch].map(d=>`<path d="${d}"/>`).join('');
   return `<svg class="sw-cell" viewBox="0 0 109 109" aria-hidden="true">
    <path d="M54.5 0V109M0 54.5H109" class="sw-grid"/>
    <g class="sw-guide">${model}</g><g class="sw-ink"></g></svg>`;
  }).join('');
  return `<div class="sw-writing">
   <div class="sw-meta">${quiz?`<span>${blind()?'请在格子里写': '对照范字检查'} · ${form==='read'?'假名':'常用写法'}</span>`:`
    <div class="sw-tabs" role="group" aria-label="选择练写内容">
    ${['read','jp'].map(mode=>action('form',mode==='read'?'写假名':'常用写法','',`data-form="${mode}" aria-pressed="${form===mode}"`)).join('')}</div>`}
    ${!hideGuide()?action('demo',icon('play',13)+'笔顺示范','sw-link'):''}
   </div>
   <div class="sw-paper" style="--count:${text.length}" role="group" aria-label="手写区，支持手指、触控笔和鼠标">${cells}</div>
   <div class="sw-edit"><span>${hideGuide()?'一格写一个字':quiz?'浅色为范字':'沿浅色范字描写'}</span>
    ${action('undo','撤销','sw-link')}${action('clear','清空','sw-link')}</div>
  </div>`;
 }
 function footer(){
  const pos=words.indexOf(current);
  if(quiz)return `<div class="sw-turn sw-check">${blind()?action('reveal','查看答案','pill'):action('miss','再练一次','pill outline')+action('pass',icon('check',17)+'记住了','pill')}</div>`;
  const on=known(current);
  return `<div class="sw-turn">
   ${action('prev',icon('prev',16)+(pos%5===0&&pos?'上一组':'上一个'),'sw-link',pos?'':'disabled')}
   ${action('mark',icon('check',18)+(on?'已记住':'我记住了'),on?'pill light':'pill',`aria-pressed="${on}"`)}
   ${action('next',(pos===words.length-1?'回到开头':pos%5===4?'下一组':'下一个')+icon('next',16),'sw-link')}
  </div>`;
 }
 function finish(){
  const {missed,queue}=quiz;
  const next=groups[groupOf(current)+1];
  return `<div class="panel sw-result" role="status">
   <span>本组听写完成</span><h2>记住了 ${queue.length-missed.length} / ${queue.length} 个</h2>
   ${missed.length?`<p>再写一遍</p><div class="sw-missed">${missed.map(w=>`<span lang="ja">${w.jp} · ${w.read}</span>`).join('')}</div>`:''}
   <div class="sw-voices">${action('exit','回到词卡','pill outline')}
    ${missed.length?action('retry','只练这 '+missed.length+' 个','pill'):next?action('forward','学习下一组','pill'):action('start','再听写一次','pill')}</div>
  </div>`;
 }
 function credits(){
  return `<div class="sw-credits">听完整词后自动加入复习 · <a href="assets/words/credits.html" target="_blank" rel="noopener">词音来源</a> · <a href="assets/daily/credits.html" target="_blank" rel="noopener">补充录音</a>
   <br>笔顺取自 <a href="https://kanjivg.tagaini.net/" target="_blank" rel="noopener">KanjiVG</a> © Ulrich Apel，节选笔画路径，采用 <a href="https://creativecommons.org/licenses/by-sa/3.0/" target="_blank" rel="noopener">CC BY-SA 3.0</a> 许可</div>`;
 }
 function draw(){
  stopDemo();
  const finished=quiz&&quiz.pos===quiz.queue.length;
  main.innerHTML=`<div class="sw-page"><div class="sw-head"><div class="sw-bar">${heading(title,'write','h1')}${quiz?'':action('browse',icon('book',16)+'词表','sw-link','aria-haspopup="dialog"')}</div>
   <div class="sw-progress">已记住 ${state.starterKnown.length} / ${words.length}<progress max="${words.length}" value="${state.starterKnown.length}"></progress></div></div>
   ${toolbar()}
   ${finished?finish():`<section class="panel sw-card"><div class="sw-halves">${front()}${padArea()}</div>${footer()}</section>`}
   ${quiz?'':strip(group().words)}
   ${credits()}</div>`;
  const select=get('.sw-select select');
  if(select)select.onchange=()=>go(groups[Number(select.value)].words[0]);
  if(!finished)connectPen();
 }
 function render(id,keep=false){
  if(!keep){
   current=words[Number(id)-1]||last();
   quiz=null;ink=[];covered=false;form='read';
   state.starterLast=current.jp;save();
  }
  draw();
 }
 function go(w,play=!covered){
  stopAudio();
  current=w;quiz=null;ink=[];
  state.starterLast=w.jp;save();
  history.replaceState(null,'',link(w));
  draw();
  if(get('.sw-toolbar').getBoundingClientRect().top<0)get('.sw-toolbar').scrollIntoView({block:'start'});
  if(play)listen();
 }
 function listen(slow=false){
  const w=item();
  const btn=get(slow?'[data-action="sw-slow"]':'[data-action="sw-listen"]');
  playSample(window.lifeAudioPath(w.audio),btn,slow ? .75 : 1,()=>{
   record();planner.learn(w.audio);
  });
 }
 function mark(w,remembered){
  if(remembered)add(state.starterKnown,w.jp);
  else state.starterKnown=state.starterKnown.filter(jp=>jp!==w.jp);
  record();planner.learn(w.audio);
 }
 function start(queue){
  covered=false;
  quiz={queue:shuffled(queue),missed:[],pos:0,revealed:false};
  ink=[];draw();listen();
 }
 function grade(ok){
  const w=item();
  if(!ok)quiz.missed.push(w);
  mark(w,ok);stopAudio();
  quiz.pos++;quiz.revealed=false;ink=[];draw();
  if(quiz.pos<quiz.queue.length)listen();
 }
 // Store ink in the same 109-unit coordinate space as the guides. Resizing
 // the screen or revealing the answer leaves every stroke in place.
 function connectPen(){
  const cells=[...main.querySelectorAll('.sw-cell')];
  let active=null;
  function attach(line){
   const path=document.createElementNS('http://www.w3.org/2000/svg','path');
   path.setAttribute('d',line.d);
   cells[line.i].querySelector('.sw-ink').append(path);
   return path;
  }
  ink.forEach(attach);
  function controls(){
   get('[data-action="sw-undo"]').disabled=get('[data-action="sw-clear"]').disabled=!ink.length;
  }
  controls();
  const point=(cell,e)=>{
   const box=cell.getBoundingClientRect();
   return [e.clientX-box.left,e.clientY-box.top].map(v=>(109*v/box.width).toFixed(1)).join(',');
  };
  cells.forEach((cell,i)=>{
   cell.onpointerdown=e=>{
    if(e.button!==0||active)return;
    e.preventDefault();stopDemo();cell.setPointerCapture(e.pointerId);
    const line={i,d:'M'+point(cell,e)+'l0.01,0'};
    active={pointer:e.pointerId,line,path:attach(line)};
    ink.push(line);controls();
   };
   cell.onpointermove=e=>{
    if(e.pointerId!==active?.pointer)return;
    active.line.d+='L'+point(cell,e);
    active.path.setAttribute('d',active.line.d);
   };
   cell.onlostpointercapture=cell.onpointercancel=cell.onpointerup=e=>{
    if(e.pointerId===active?.pointer)active=null;
   };
  });
 }
 function stopDemo(){
  if(!demo)return;
  clearTimeout(demo.timer);
  demo.nodes.forEach(node=>node.remove());
  demo.btn.innerHTML=icon('play',13)+'笔顺示范';
  demo=null;
 }
 function demonstrate(btn){
  if(demo){stopDemo();return}
  const nodes=[];
  // Respect reduced motion by revealing each finished stroke in sequence.
  const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
  let delay=0;
  for(const guide of main.querySelectorAll('.sw-guide')){
   const trace=guide.cloneNode(true);
   trace.setAttribute('class','sw-trace');
   guide.parentNode.append(trace);nodes.push(trace);
   for(const path of trace.children){
    const ms=Math.min(1050,220+path.getTotalLength()*5);
    path.setAttribute('pathLength','1');
    if(reduced)path.style.strokeDashoffset='0';
    const frames=reduced?[{opacity:0},{opacity:1}]:[
     {strokeDashoffset:'1',opacity:0},{strokeDashoffset:'.99',opacity:1,offset:.01},{strokeDashoffset:'0',opacity:1}
    ];
    path.animate(frames,{duration:reduced?1:ms,delay,fill:'both'});
    delay+=(reduced?390:ms)+130;
   }
   delay+=210;
  }
  btn.innerHTML=icon('stop',13)+'停止示范';
  demo={btn,nodes,timer:setTimeout(stopDemo,delay+450)};
 }
 function act(name,btn){
  const pos=words.indexOf(current);
  switch(name){
   case 'sw-browse':browse();break;
   case 'sw-open':
    dialog.addEventListener('close',()=>{
     covered=false;form='read';
     go(words[Number(btn.dataset.index)]);
    },{once:true});
    dialog.close();
    break;
   case 'sw-listen':case 'sw-slow':listen(name==='sw-slow');break;
   case 'sw-beat':{
    const i=Number(btn.dataset.index);
    if(window.dailyBeats(item().read)[i]==='っ'){restBeat(btn);record();break}
    const sound=item().sounds.split(' ')[i];
    playSample(window.SOUNDS[sound]||'assets/daily/beat-'+sound+'.mp3',btn,1,()=>record());
    break;
   }
   case 'sw-demo':demonstrate(btn);break;
   case 'sw-cover':
    covered=!covered;
    if(hideGuide())ink=[];
    draw();break;
   case 'sw-form':
    if(btn.dataset.form!==form){form=btn.dataset.form;ink=[];draw()}
    break;
   case 'sw-undo':ink.pop();draw();break;
   case 'sw-clear':ink=[];draw();break;
   case 'sw-pick':
    if(words[Number(btn.dataset.index)]===current)listen();
    else go(words[Number(btn.dataset.index)],!covered);
    break;
   case 'sw-next':go(words[(pos+1)%words.length]);break;
   case 'sw-prev':go(words[pos-1]);break;
   case 'sw-mark':mark(current,!known(current));draw();break;
   case 'sw-start':start(group().words);break;
   case 'sw-reveal':quiz.revealed=true;draw();break;
   case 'sw-miss':case 'sw-pass':grade(name==='sw-pass');break;
   case 'sw-retry':start(quiz.missed);break;
   case 'sw-forward':go(groups[groupOf(current)+1].words[0]);break;
   case 'sw-exit':go(current,false);break;
  }
 }
 return {home,render,act};
};
