'use strict';
window.lifeAudioPath=key=>{
 const [bank,id]=key.split(':');
 return 'assets/'+(bank==='word'?'words':'daily')+'/'+id+'.mp3';
};

window.createDaily=function({main,state,icon,star,heading,record,planner,playSample,restBeat,stopAudio,dailyItems,dialog,modal,shuffled,add}){
 const scenes=window.DAILY_SCENES;
 const count=n=>String(n).padStart(2,'0');
 const ruby=form=>form.replace(/([一-龯々]+)\[([^\]]+)\]/gu,'<ruby>$1<rt>$2</rt></ruby>');
 function label(t){
  if(!t.terms)return ruby(t.form);
  return t.terms.map(part=>`<span class="life-piece" data-start="${part.start}">${ruby(part.form)}</span>`).join('')+t.jp.slice(-1);
 }
 const drill=window.createDailyDrill({dialog,modal,shuffled,state,icon,record,planner,add,playSample,ruby});
 let scene,item,index,list;
 const group=(scene,words)=>scene.items.filter(t=>Boolean(t.terms)!==words);
 function connections(){
  const {compare,related,example}=item;
  const options=compare?`<div class="life-pair"><span>${compare.title}</span><div>${compare.options.map(({id,label})=>
   `<button data-action="life-link" data-id="${id}" aria-pressed="${item.id===id}">${label}</button>`).join('')}</div></div>`:'';
  if(example){
   const sentence=ruby(example.form.replace('~',`<mark>${item.form}</mark>`));
   return `<div class="life-context">
    <div class="life-usage"><span>放进句子</span><div><p lang="ja">${sentence}</p><small>${example.zh}</small></div></div>
    ${related.length?`<div class="life-examples">${related.map(id=>
     `<button data-action="life-link" data-id="${id}" aria-label="打开并听短句，${dailyItems[id].zh}">${icon('sound',15)}${dailyItems[id].zh}</button>`).join('')}</div>`:''}
   </div>`;
  }
  if(!related.length&&!compare)return '';
  return `<div class="life-context">${options}
   ${related.length?`<div class="life-pair life-words"><span>句中词</span><div>${related.map(id=>
    `<button data-action="life-link" data-id="${id}"><b lang="ja">${dailyItems[id].jp}</b> ${dailyItems[id].zh}${icon('next',13)}</button>`).join('')}</div></div>`:''}
  </div>`;
 }
 function home(){
  return `<section class="block"><div class="bar">${heading('生活日语','chat')}<a href="#daily" class="more">全部场景</a></div>
   <div class="life-links">${scenes.map(s=>`<a href="#daily/${s.items[0].id}"><span>${s.title}${icon('next',16)}</span><small lang="ja">${s.items[0].jp}</small></a>`).join('')}</div></section>`;
 }
 function saved(ids){
  return `<section class="block"><div class="bar"><h2 class="heading">生活日语</h2></div>
   <div class="life-links saved-life">${ids.map(id=>{const t=dailyItems[id];return `<div><a href="#daily/${id}"><span>${t.zh}</span><small lang="ja">${t.jp}</small></a>${star(id,t.zh)}</div>`}).join('')}</div></section>`;
 }
 function beats(){
  const labels=item.sounds.split(' ');
  const keys=item.beats.map((kana,i)=>{
   const pause=kana==='っ';
   const roman=pause?'停':labels[i];
   const held=/^[aeiou]$/.test(roman)&&labels[i-1]?.endsWith(roman);
   const desc=pause?'小促音，停一拍':held?'延长前面的 '+roman+' 音一拍':'听 '+kana+' 的读音 '+roman;
   return `<button type="button" class="life-beat ${kana.length>1?'is-blend':''} ${pause?'is-rest':''}" data-action="life-beat" data-id="${i}" title="${desc}" aria-label="${desc}">
    <span lang="ja">${kana}</span>${state.roman||pause?`<small>${roman}</small>`:''}</button>`;
  });
  if(!item.terms)return `<span class="life-group">${keys.join('')}</span>`;
  const terms=item.terms.map(({read,zh,start,length,roman},i)=>{
   const buttons=keys.slice(start,start+length).join('');
   return `<span class="life-term" data-start="${start}" role="group" aria-label="${read}，${zh}">
    <span class="life-group">${buttons}</span>
    <button class="life-meaning" data-action="life-term" data-id="${i}" aria-label="逐音听${read}，${zh}">${zh}</button>
    <button class="life-say" data-action="life-say" data-id="${i}" title="听「${read}」的完整发音" aria-label="听${read}，${zh}的完整发音">
     ${icon('sound',15)}${state.roman?`<span lang="ja-Latn">${roman}</span>`:''}
    </button>
   </span>`;
  });
  // On small screens wrap at a natural break, keeping each gloss with its sounds.
  const edges=[0,...(item.breaks||[]),terms.length];
  const chunks=edges.slice(1).map((end,i)=>terms.slice(edges[i],end));
  return chunks.map(group=>`<span class="life-clause">${group.join('')}</span>`).join('');
 }
 function render(id){
  item=Object.hasOwn(dailyItems,id)?dailyItems[id]:scenes[0].items[0];
  scene=scenes.find(s=>s.items.includes(item));
  const words=!item.terms;
  list=group(scene,words);
  index=list.indexOf(item);
  const unit=words?'个':'句';
  const first=Math.floor(index/5)*5;
  const done=state.dailyDone.includes(item.id);
  main.innerHTML=`<div class="page-top life-top">${heading('生活日语','chat','h1')}
   <button class="text-btn" data-action="toggle" data-id="roman" aria-pressed="${state.roman}">${state.roman?'隐藏':'显示'}罗马字</button></div>
   <div class="life-topics" role="group" aria-label="选择日常场景">
   ${scenes.map(s=>`<button data-action="life-scene" data-id="${group(s,words)[0].id}" aria-pressed="${s===scene}">${s.title}</button>`).join('')}</div>
   <div class="life-grid">
    <div class="segments life-kinds" role="group" aria-label="学习内容">
     ${['常用短句','常用词'].map((caption,i)=>`<button data-action="life-kind" data-id="${group(scene,!!i)[0].id}" aria-pressed="${words===!!i}">${caption}</button>`).join('')}
    </div>
    <section class="panel life-practice" aria-label="点读练习">
     <div class="split life-kicker"><span>${scene.title}　·　${count(index+1)} / ${list.length}</span><div><button class="life-go" data-action="life-drill">${icon(done?'check':'study',17)}${done?'再练一次':'练一练'}</button>${star(item.id,item.zh,'static-star')}</div></div>
     <div class="life-model" aria-live="polite"><h2 lang="ja" class="jp ${item.jp.length>9?'life-long':''}">${label(item)}</h2><p>${item.zh}</p></div>
     <div class="life-split"><div class="life-beats ${item.terms?'life-annotated':''}" role="group" aria-label="${item.terms?'逐词对照与点读':'逐个点读'}">${beats()}</div>
     <p class="life-caption">${item.terms?'点假名听单音，点中文拆开听，点喇叭听整个词':'点任一假名，听它在这里的读音'}</p></div>
     <div class="life-controls ${item.terms?.length>1?'life-with-words':''}">
      <button class="pill" data-action="life-full">${icon('play',15)}<span>连起来听</span></button>
      ${item.terms?.length>1?`<button class="pill light" data-action="life-follow" title="每个词听完跟读一遍，最后听整句">${icon('repeat',16)}<span>逐词跟读</span></button>`:''}
      <button class="pill light" data-action="life-chain" title="逐个音示范，再听完整读音">${icon('wave',18)}<span>逐音连读</span></button>
      <button class="pill light" data-action="life-slow">${icon('headset',17)}<span>慢速听</span></button>
     </div>
     ${connections()}
     <div class="life-note">${icon('tip',18)}<span>${item.note}</span></div>
     <div class="split life-turn">
      <button data-action="life-move" data-id="${list[(index+list.length-1)%list.length].id}">${icon('prev',15)}上一${unit}</button>
      <span>本组已练 ${list.slice(first,first+5).filter(t=>state.dailyDone.includes(t.id)).length} / 5</span>
      <button data-action="life-move" data-id="${list[(index+1)%list.length].id}">下一${unit}${icon('next',15)}</button>
     </div>
    </section>
    <div class="life-list panel" role="group" aria-label="${scene.title}${words?'常用词':'常用短句'}">
     ${list.slice(first,first+5).map((t,i)=>`<button class="life-select" data-action="life-item" data-id="${t.id}" aria-pressed="${t===item}"><span>${state.dailyDone.includes(t.id)?'<span aria-label="已练习">'+icon('check',15)+'</span>':count(first+i+1)}</span>
      <span>${t.zh}<small lang="ja">${t.jp}</small></span>${icon('sound',17)}</button>`).join('')}
     <div class="life-pages" role="group" aria-label="切换分组">
      ${list.filter((_,i)=>i%5===0).map((t,i)=>`<button data-action="life-page" data-id="${t.id}" aria-pressed="${first===i*5}">第${'一二三四'[i]}组 <small>${i*5+1}–${Math.min(i*5+5,list.length)}</small></button>`).join('')}
     </div>
    </div>
   </div>
   <div class="life-credit">听完整${words?'词':'句'}或完成练习后加入复习　·　<a href="assets/daily/credits.html" target="_blank" rel="noopener">查看录音来源与许可</a></div>`;
 }
 function listen(btn,slow,player){
  const current=item;
  playSample(window.lifeAudioPath(current.audio),btn,slow?0.75:1,()=>{
   record();planner.learn(current.id);
  },null,player);
 }
 function speakTerm(i,follow=false,player=new Audio()){
  const term=item.terms[i];
  const button=main.querySelector(`[data-action="life-say"][data-id="${i}"]`);
  const piece=main.querySelector(`.life-piece[data-start="${term.start}"]`);
  const cue=main.querySelector('[data-action="life-follow"]');
  // A single particle uses its contextual pronunciation, e.g. を → o and は → wa.
  const src=term.length>1?window.lifeAudioPath(term.audio):beatSource(term.roman);
  const next=()=>{
   piece.classList.remove('playing');
   if(!follow)return;
   if(i+1<item.terms.length)speakTerm(i+1,true,player);
   else listen(main.querySelector('[data-action="life-full"]'),false,player);
  };
  const gap=follow?Math.min(1600,600+term.length*165):100;
  const rate=term.length===1&&window.SOUNDS[term.roman]?1:0.8;
  playSample(src,button,rate,()=>record(),next,player,gap);
  piece.classList.add('playing');
  if(follow)cue.classList.add('playing');
 }
 function beatSource(sound){
  return window.SOUNDS[sound]||'assets/daily/beat-'+sound+'.mp3';
 }
 function split(start,end,chain=false){
  const units=main.querySelectorAll('.life-beat');
  const sounds=item.sounds.split(' ');
  const player=new Audio();
  const chainButton=main.querySelector('[data-action="life-chain"]');
  function step(i){
   const term=units[i].closest('.life-term');
   const piece=term&&main.querySelector(`.life-piece[data-start="${term.dataset.start}"]`);
   const done=()=>{
    piece?.classList.remove('playing');
    if(i+1<end)step(i+1);
    else if(chain)listen(main.querySelector('[data-action="life-full"]'),false,player);
   };
   const sound=sounds[i];
   if(item.beats[i]==='っ')restBeat(units[i],done);
   else{
    const base=window.SOUNDS[sound];
    playSample(beatSource(sound),units[i],base?1:0.82,()=>record(),done,player);
   }
   piece?.classList.add('playing');
   if(chain)chainButton.classList.add('playing');
  }
  step(start);
 }
 function act(action,id,btn){
  if(btn.classList.contains('playing')&&action!=='life-beat'){stopAudio();return}
  if(action==='life-drill'){drill.start(item,list);return}
  if(action.startsWith('life-quiz-')){drill.act(action,id,btn);return}
  switch(action){
   case 'life-full':case 'life-slow':listen(btn,action==='life-slow');return;
   case 'life-beat':split(Number(id),Number(id)+1);return;
   case 'life-say':speakTerm(Number(id));return;
   case 'life-follow':speakTerm(0,true);return;
   case 'life-term':{
    const {start,length}=item.terms[Number(id)];
    split(start,start+length);return;
   }
   case 'life-chain':split(0,item.beats.length,true);return;
  }
  if(!Object.hasOwn(dailyItems,id))return;
  if((action==='life-kind'||action==='life-scene'||action==='life-page')&&btn.getAttribute('aria-pressed')==='true')return;
  const forward=action==='life-move'&&btn.matches(':last-child');
  stopAudio();
  history.replaceState(null,'','#daily/'+id);
  render(id);
  const focus=action==='life-move'?'.life-turn button:'+(forward?'last':'first')+'-child':`[data-action="${action}"][data-id="${id}"]`;
  const practice=main.querySelector('.life-practice');
  if(action==='life-link'){
   practice.tabIndex=-1;practice.focus({preventScroll:true});
  }else main.querySelector(focus)?.focus({preventScroll:true});
  if(['life-item','life-move','life-link'].includes(action)){
   if((action==='life-item'&&matchMedia('(max-width: 760px)').matches)||practice.getBoundingClientRect().top<-72)practice.scrollIntoView({block:'start'});
   listen(main.querySelector('[data-action="life-full"]'),false);
  }
 }
 return {render,home,saved,act};
};
