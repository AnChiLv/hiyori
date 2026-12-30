'use strict';
window.createPrimer=function(options){
 const {main,state,icon,star,record,save,add,playSample,stopAudio,byStory,steps,smallId}=options;
 const reference=window.createReference(options);
 const groups=['读出第一个词','用日语叫名字','日常说一句','读懂一句话'];
 const index=t=>steps.indexOf(t);
 const num=t=>String(index(t)+1).padStart(2,'0');
 const href=t=>'#basics/'+t.id;
 const done=t=>state.smallDone.includes(t.id);
 const pages=t=>state.smallPages[t.id]||0;
 const block=i=>steps.slice(i*4,i*4+4);
 const $=s=>main.querySelector(s);
 const art=i=>`<span class="season" aria-hidden="true"><span class="atlas" style="--x:${i*100/3}%;--y:100%"></span></span>`;
 const current=()=>{
  const last=steps.find(t=>t.id===state.lastSmall);
  if(last&&!done(last))return last;
  const n=last?index(last)+1:0;
  return [...steps.slice(n),...steps.slice(0,n)].find(t=>!done(t))||steps[0];
 };
 function cover(i,home){
  const list=block(i),recent=current(),next=list.includes(recent)?recent:list.find(t=>!done(t))||list[0];
  const count=list.filter(done).length;
  return `<a class="unit-cover" href="${href(next)}">${art(i)}<div>
    <h${home?3:2}>${groups[i]}</h${home?3:2}>
    ${home?`<p>${count?'已学 '+count+' / 4 节':'第 '+(4*i+1)+'–'+(4*i+4)+' 节'}</p>`:
    `<div class="unit-meter" aria-label="完成 ${count} / 4 节">${list.map(t=>`<i class="${done(t)?'filled':''}"></i>`).join('')}</div>`}</div></a>`;
 }
 const homeUnits=()=>`<div class="home-units">${groups.map((_,i)=>cover(i,true)).join('')}</div>`;
 function row(t){
  const next=t===current()&&!done(t);
  return `<a class="unit-link ${next?'next-unit':''}" href="${href(t)}"><span class="course-no">${num(t)}</span><span>${t.title}</span>
  ${done(t)?`<span class="complete" aria-label="已学完">${icon('check',18)}</span>`:next?`<small>${pages(t)?'继续':'开始'}</small>`:''}</a>`;
 }
 function saved(list){
  const core=list.filter(t=>smallId(t.id)),more=list.filter(t=>!smallId(t.id));
  return (core.length?`<section class="block"><div class="bar"><h2 class="heading">零基础小课</h2></div><div class="primer-saved">${core.map(t=>`<div class="unit-marked">${row(t)}${star(t.id,t.title,'static-star')}</div>`).join('')}</div></section>`:'')+(more.length?reference.saved(more):'');
 }
 function directory(){
  return `<div class="page-top directory-title"><div><h1 class="heading">零基础小课</h1>
    <p>从「あ」开始。每节只有三页，听一听，跟着读，再试一道题。</p></div>
    <div class="directory-start"><span>已学 ${state.smallDone.length} / ${steps.length} 节</span><a class="pill" href="${href(current())}">${steps.every(done)?'从头复习':state.lastSmall?'继续学习':'开始第一节'}</a></div></div>
    <div class="chapters">${groups.map((_,i)=>`<section class="unit-panel">${cover(i,false)}<div class="unit-list">${block(i).map(row).join('')}</div></section>`).join('')}</div>
    <a class="more-notes" href="#basics/notes">${icon('book',18)} 查阅进阶讲义 · 文字、发音和语法 ${icon('next',16)}</a>`;
 }
 // Each extract points back to the full recording and credit in the reader.
 const sources={ame:'umbrella:1',futteru:'umbrella:1',tomu:'library:2',tomuwa:'library:2',hono:'library:2',yondeiru:'library:2',coffee:'cafe:1',please:'cafe:1',break:'walk:4',invite:'walk:4'};
 function source(key){
  if(key.startsWith('daily:'))return `<p class="rv-caption"><a href="assets/daily/credits.html#${key.slice(6)}" target="_blank" rel="noopener">生活日语录音来源与许可</a></p>`;
  if(key.startsWith('word:'))return `<p class="rv-caption"><a href="assets/words/credits.html#${key.slice(5)}" target="_blank" rel="noopener">录音来源与许可</a></p>`;
  if(Object.hasOwn(window.SOUNDS,key))return '';
  const [name,n]=(sources[key]||key).split(':'),story=byStory['voice-'+name],c=story.credits[n];
  const link=(url,text)=>`<a href="${url}" target="_blank" rel="noopener noreferrer">${text}</a>`;
  return `<details class="credits step-source"><summary>录音来源</summary><p>Tatoeba 原句由 ${link(c.page,c.author)} 提供，采用 ${link('https://creativecommons.org/licenses/by/2.0/fr/','CC BY 2.0 FR')}。录音来自 ${link(c.audioAttribution,c.speaker)}，采用 ${link('https://creativecommons.org/licenses/by-nc/4.0/','CC BY-NC 4.0')}，仅限非商业使用。已节选、调整静音和音量，添加译文和读音提示。可听${link(c.url,'原录音')}。</p></details>`;
 }
 function play(key,slow,btn){
  if(btn.classList.contains('playing')){stopAudio();return}
  const isKana=Object.hasOwn(window.SOUNDS,key);
  const [name,n]=key.split(':');
  if(name==='word'||name==='daily'){
   playSample(window.lifeAudioPath(key),btn,slow?0.75:1,()=>record());
   return;
  }
  const src=isKana?(slow?window.SOUNDS:window.ORIGINAL_SOUNDS)[key]:sources[key]?'assets/steps/'+key+'.mp3':window.NARRATION['voice-'+name][n];
  playSample(src,btn,slow && !isKana ? 0.75 : 1,()=>record(isKana?key:undefined));
 }
 let t=null,page=0,choice=null,notes=false;
 const success=()=>choice===t.answer;
 function audioBar(){
  const single=Object.hasOwn(window.SOUNDS,t.model[3]);
  return `<div class="micro-audio"><button class="pill light" data-action="basics-voice">${icon('sound',19)}${single?'听发音':'听原速'}</button>
    <button class="pill outline" data-action="basics-slow">${icon('wave',18)}慢慢听</button></div>`;
 }
 function sample(){
  const [jp,pron,zh]=t.model;
  return `<button class="micro-model" data-action="basics-slow" aria-label="慢速听 ${jp}"><span lang="ja" class="micro-jp" style="--length:${jp.length}">${jp}</span><span class="micro-pron">${pron}</span></button>
   <p class="micro-meaning">${zh}</p>`;
 }
 function start(){
  return `<h1>${t.title}</h1>${sample()}${audioBar()}<p class="micro-hint">${t.intro}</p>`;
 }
 function repeat(){
  return `<h1>${t.action}</h1>${t.parts?`<div class="mini-parts" data-count="${t.parts.length}">${t.parts.map(([word,roman,zh],i)=>`<button data-action="basics-piece" data-id="${i}"><span lang="ja">${word}</span><b>${roman}</b><small>${zh}</small>${icon('sound',17)}</button>`).join('')}</div>`:
   sample()}<p class="micro-hint">${t.hint}</p>
   <button class="pill light micro-echo" data-action="basics-slow">${icon('wave',19)}${t.parts?'连起来慢听':'慢速跟读'}</button>`;
 }
 function quiz(){
  const ok=success();
  return `<h1>${t.question}</h1>${audioBar()}
   <div class="micro-choices">${t.options.map((opt,i)=>`<button class="${choice===i?(ok?'correct':'again'):''}" data-action="basics-try" data-id="${i}" ${ok?'disabled':''}><span>${opt}</span>${choice===i?icon(ok?'check':'repeat',18):''}</button>`).join('')}</div>
   <div role="status" class="micro-result ${choice===null?'':ok?'correct':'again'}">${choice===null?'选一个答案。拿不准的话，可以再听一遍。':`<strong>${ok?'答对了':'再试一次'}</strong> ${ok?t.why:t.retry}`}</div>${ok?options.planner.note(t.id):''}`;
 }
 function footer(){
  const next=steps[index(t)+1];
  if(success())return `<a class="micro-back" href="#home">今天学到这里</a><a class="pill" href="${next?href(next):'#reading/voice-library'}">${next?'下一节':'去听完整短文'}${icon('next',16)}</a>`;
  return `${page?`<button class="micro-back" data-action="basics-back">${icon('prev',16)}上一页</button>`:'<span></span>'}
    ${page<2?`<button data-action="basics-forward" class="pill">${page?'试一题':'跟着读'}${icon('next',16)}</button>`:'<button class="micro-back" data-action="basics-restart">从头再听</button>'}`;
 }
 function paint(focus=false){
  const g=Math.floor(index(t)/4);
  main.innerHTML=`<article class="micro">
    <div class="micro-bar"><a href="#basics">${icon('prev',17)}入门目录</a><span>第 ${index(t)+1} 节 · ${groups[g]}</span>${star(t.id,t.title,'static-star')}</div>
    <div class="micro-paper">
     <div class="micro-scene">${art(g)}<div><span>第 ${num(t)} 节</span><b>${groups[g]}</b></div></div>
     <div class="micro-content">
      <ol class="micro-steps">${['听一听','跟着读','试一题'].map((s,i)=>`<li class="${i<=page?'on':''}" ${page===i?'aria-current="step"':''}><span>${i+1}</span> ${s}</li>`).join('')}</ol>
      <div class="micro-page">${[start,repeat,quiz][page]()}</div>
      <div class="micro-foot">${footer()}</div>
     </div>
    </div>${source(t.model[3])}
   </article>`;
  const h=$('h1');h.tabIndex=-1;
  if(focus){window.scrollTo(0,0);h.focus({preventScroll:true})}
 }
 function render(id,keep=false){
  if(id==='script'&&!location.hash.endsWith('/notes'))id=steps[0].id;
  if(id==='notes')document.title='进阶讲义 · 日和日语';
  notes=!!id&&!smallId(id);
  if(notes){t=null;reference.render(id==='notes'?null:id,keep);return}
  if(!id){t=null;main.innerHTML=directory();return}
  if(!keep||t?.id!==id){
   t=steps.find(a=>a.id===id);page=pages(t);choice=null;
   state.lastSmall=id;state.resume='basics';save();
  }
  document.title=t.title+' · 日和日语';
  paint();
 }
 function act(action,id,btn){
  if(notes)return reference.act(action,id,btn);
  if(!t)return;
  if(action==='basics-voice'||action==='basics-slow')return play(t.model[3],action==='basics-slow',btn);
  if(action==='basics-piece')return play(t.parts[+id][3],true,btn);
  stopAudio();
  if(action==='basics-try'){
   if(success())return;
   choice=+id;
   if(success()){add(state.smallDone,t.id);delete state.smallPages[t.id];options.planner.learn(t.id)}
   record();
   $('.micro-page').innerHTML=quiz();
   $('.micro-foot').innerHTML=footer();
   const target=success()?$('.micro-foot .pill'):$('[data-action="basics-try"][data-id="'+id+'"]');
   target.focus({preventScroll:true});
   if($('.micro-foot').getBoundingClientRect().bottom>innerHeight-135)target.scrollIntoView({block:'center'});
   return;
  }
  if(action==='basics-forward')page++;
  else if(action==='basics-back')page--;
  else if(action==='basics-restart')page=0;
  else return;
  choice=null;state.smallPages[t.id]=page;record();paint(true);
 }
 function refresh(){if(notes)reference.refresh();else if(!t)render(null)}
 return {homeUnits,current,render,refresh,act,saved,play,source};
};
