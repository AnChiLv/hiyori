(() => {
'use strict';
const $ = (selector, root=document) => root.querySelector(selector);
const rows=window.KANA_ROWS, originals=[...window.READINGS,...window.MORE_READINGS];
const spoken=window.SPOKEN,literature=window.LITERATURE,stories=[...spoken,...originals,...literature];
const longBooks=window.LONG_READS,longById=Object.fromEntries(longBooks.map(t=>[t.id,t]));
let reader=null,collection='voice';
const kana=rows.flatMap((row,r)=>row.kana.map(k=>({...k,r})));
const byId=Object.fromEntries(kana.map(k=>[k.romaji,k]));
const byStory=Object.fromEntries(stories.map(t=>[t.id,t]));
const dailyItems=Object.fromEntries(window.DAILY_SCENES.flatMap(s=>s.items.map(t=>[t.id,t])));
const cinemaItems=Object.fromEntries(window.CINEMA.map(c=>[c.id,c]));
const starterWords=window.STARTER_GROUPS.flatMap(group=>group.words);
const main=$('#main'), dialog=$('#modal');
const iconPaths={
  film:'<rect x="2" y="4" width="20" height="16" rx="2"/><path d="M6 4v16M18 4v16M2 9h4m12 0h4M2 15h4m12 0h4M10 9l5 3-5 3z"/>',
  write:'<path d="M13 5H5a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8M9 15l1-4L19 2l3 3-9 9-4 1ZM17 4l3 3"/>',
  leaf:'<path d="M4 21c2-7 7-9 11-13M6 16C1 7 12 5 21 3c-1 8-2 17-12 15M11 12l.5-4M10 13l5-.2"/>',
  chat:'<path d="M20.5 11.5a8.5 8.5 0 0 1-8.5 8.3 9.4 9.4 0 0 1-4.2-1l-5 1.6L4.3 16a8 8 0 0 1-1.2-4.5A8.5 8.5 0 0 1 12 3a8.5 8.5 0 0 1 8.5 8.5Z"/><path d="M8 10h8m-8 4h5"/>',
  study:'<path d="m2 9 10-5 10 5-10 5zM6 11v6c2.5 2.8 9.5 2.8 12 0v-6M22 9v7"/>',
  pause:'<path d="M8 5v14M16 5v14" stroke-width="4.2" stroke-linecap="round"/>',
  mic:'<rect x="8" y="2.2" width="8" height="13" rx="4"/><path d="M4.8 10.9a7.2 7.2 0 0 0 14.4 0M12 18.1v3.6M9 21.7h6"/>',
  sound:'<path d="M11.7 4.5 6.2 9H3v6h3.2l5.5 4.5z"/><path d="M15.3 8.7a5 5 0 0 1 0 6.6m3-9.5a9 9 0 0 1 0 12.4"/>',
  wave:'<path d="M2 10v4M7 6v12M12 2v20M17 5v14M22 10v4" stroke-width="2.5"/>',
  book:'<path d="M2 4.8c3.2-1.2 6.8-.8 10 1v14c-3.2-1.8-6.8-2.2-10-1zm20 0c-3.2-1.2-6.8-.8-10 1v14c3.2-1.8 6.8-2.2 10-1z"/>',
  bookmark:'<path d="M5.4 4.5a2 2 0 0 1 2-2h9.2a2 2 0 0 1 2 2v16.7L12 17l-6.6 4.2z"/>',
  star:'<path d="m12 2.2 3.2 6.4 7 1-5.1 5 1.3 7-6.4-3.3-6.4 3.3 1.2-7-5-5 7-1z"/>',
  history:'<rect x="3" y="4.5" width="18" height="17" rx="3"/><path d="M7.5 2.5v4m9-4v4M3 9.6h18m-12.5 5.6 2.4 2.3 4.6-4.5"/>',
  settings:'<path d="m9.6 3.2.6-1h3.6l.6 1 .5 1.7 2 .9 1.8-.6 1.1.1 1.8 3.2-.4 1-1.4 1.3v2.4l1.4 1.3.4 1-1.8 3.2-1.1.1-1.8-.6-2 .9-.5 1.7-.6 1h-3.6l-.6-1-.5-1.7-2-.9-1.8.6-1.1-.1-1.8-3.2.4-1 1.4-1.3v-2.4L2.8 9.5l-.4-1 1.8-3.2 1.1-.1 1.8.6 2-.9z"/><circle cx="12" cy="12" r="3.45"/>',
  play:'<path d="M6 4q0-2.1 1.9-1l13 7.8q1.9 1.2 0 2.4L7.9 21q-1.9 1.1-1.9-1z" fill="currentColor" stroke="none"/>',
  next:'<path d="m9.5 5.6 6.4 6.4-6.4 6.4"/>',
  prev:'<path d="M14.5 5.6 8.1 12l6.4 6.4"/>',
  down:'<path d="m6.4 9.5 5.6 5.6 5.6-5.6"/>',
  check:'<path d="m4.1 12.5 5.1 5.1L20 6.8" stroke-width="2.4"/>',
  close:'<path d="M5.5 5.5 18.5 18.5m0-13-13 13"/>',
  clock:'<circle cx="12" cy="12" r="9"/><path d="M12 6.6v5.6l3.8 2.1"/>',
  tip:'<path d="M9 17c0-3-4-3.5-4-8a7 7 0 0 1 14 0c0 4.5-4 5-4 8ZM10 21h4"/>',
  headset:'<path d="M3 15v-3a9 9 0 0 1 18 0v3"/><rect x="3" y="12" width="5" height="9" rx="2"/><rect x="16" y="12" width="5" height="9" rx="2"/>',
  repeat:'<path d="M20.7 10a8.7 8.7 0 0 0-15-4L3.3 8.6M3.3 3v5.6H9M3.3 14a8.7 8.7 0 0 0 15 4l2.4-2.6M15 15.4h5.7V21"/>',
  home:'<path d="m3.5 9.7 8.5-7 8.5 7v10.1a1.3 1.3 0 0 1-1.3 1.3h-4.5V14H9.3v7.1H4.8a1.3 1.3 0 0 1-1.3-1.3z"/>',
  grid:'<rect x="3" y="3" width="7" height="7" rx="1.6"/><rect x="14" y="3" width="7" height="7" rx="1.6"/><rect x="3" y="14" width="7" height="7" rx="1.6"/><rect x="14" y="14" width="7" height="7" rx="1.6"/>',
  stop:'<rect x="5" y="5" width="14" height="14" rx="1.5" fill="currentColor"/>',
  trans:'<path d="M3 5h12M9 2v3m3 0q-1 8-9 12M6 9q1 4 6 6m0 6 5-12 5 12m-8.4-4h6.8"/>'
};
const icon=(name,size=20)=>`<svg aria-hidden="true" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round">${iconPaths[name]}</svg>`;
const iconBtn=(name,label,action,cls='',more='')=>`<button type="button" class="icon-btn ${cls}" data-action="${action}" aria-label="${label}" title="${label}" ${more}>${icon(name)}</button>`;
const storeName='hiyori.study.v1';
const today=()=>{const d=new Date();return [d.getFullYear(),d.getMonth()+1,d.getDate()].join('-')};
const state={type:'h',row:0,roman:true,furigana:true,translate:false,kanaVoice:'gentle',smallDone:[],starterKnown:[],starterLast:'',dailyDone:[],cinemaDone:[],smallPages:{},lastSmall:'',passed:[],firstPass:[],lastUnit:'',resume:'',readingRate:1,longTimes:{},longFollow:true,longGuide:true,listened:[],stars:[],mastered:[],read:[],days:[],heard:[],lesson:''};
const units=window.PRIMER_LESSONS,steps=window.FIRST_STEPS;
const lessons=[...steps,...units],unitById=Object.fromEntries(lessons.map(t=>[t.id,t]));
const smallId=id=>steps.some(t=>t.id===id);
const isUnit=id=>Object.hasOwn(unitById,id);
let noStorage=false;
try{
 const saved=JSON.parse(localStorage.getItem(storeName)||'{}');
 for(const key of Object.keys(state))if(typeof state[key]===typeof saved[key] && Array.isArray(saved[key])===Array.isArray(state[key]))state[key]=saved[key];
 if(!Number.isInteger(state.row)||!rows[state.row])state.row=0;
 if(!Object.hasOwn(byId,state.lesson))state.lesson='';
 for(const field of ['mastered','heard'])state[field]=state[field].filter(id=>Object.hasOwn(byId,id));
 const validStarter=jp=>starterWords.some(w=>w.jp===jp);
 state.starterKnown=[...new Set(state.starterKnown.filter(validStarter))];
 if(!validStarter(state.starterLast))state.starterLast='';
 state.dailyDone=[...new Set(state.dailyDone.filter(id=>Object.hasOwn(dailyItems,id)))];
 state.cinemaDone=[...new Set(state.cinemaDone.filter(id=>Object.hasOwn(cinemaItems,id)))];
 state.stars=state.stars.filter(id=>Object.hasOwn(cinemaItems,id)||Object.hasOwn(byId,id)||Object.hasOwn(byStory,id)||Object.hasOwn(dailyItems,id)||isUnit(id)||Object.hasOwn(longById,id));
 state.read=state.read.filter(id=>Object.hasOwn(byStory,id));
 if(!['k','h'].includes(state.type))state.type='h';
 if(!['original','gentle'].includes(state.kanaVoice))state.kanaVoice='gentle';
 state.passed=Array.from(new Set(state.passed.filter(id=>isUnit(id)&&!smallId(id))));
 state.smallDone=Array.from(new Set(state.smallDone.filter(smallId)));
 if(!smallId(state.lastSmall))state.lastSmall='';
 if(!state.smallPages)state.smallPages={};
 for(const t of steps)if(![0,1,2].includes(state.smallPages[t.id]))delete state.smallPages[t.id];
 state.firstPass=Array.from(new Set(state.firstPass.filter(isUnit)));
 if(!isUnit(state.lastUnit))state.lastUnit='';
 if(!['kana','basics'].includes(state.resume)||(!state.resume&&state.lesson))state.resume=state.lesson?'kana':'';
 if(![.75,1].includes(state.readingRate))state.readingRate=1;
 state.listened=state.listened.filter(id=>Object.hasOwn(window.NARRATION,id)||byStory[id]?.clips||Object.hasOwn(longById,id));
 if(!state.longTimes)state.longTimes={};
 // Prune retired lessons from the saved lists without touching unrelated progress.
 if(['stars','cinemaDone'].some(k=>Array.isArray(saved[k])&&saved[k].some(id=>
  typeof id==='string'&&id.startsWith('cin-')&&!Object.hasOwn(cinemaItems,id)))){
  localStorage.setItem(storeName,JSON.stringify({...saved,stars:state.stars,cinemaDone:state.cinemaDone}));
 }
}catch{noStorage=true}
const save=()=>{try{localStorage.setItem(storeName,JSON.stringify(state))}catch{noStorage=true}};
const add=(arr,id)=>{if(!arr.includes(id))arr.push(id)};
function record(id){add(state.days,today());if(byId[id])add(state.heard,id);save()}
let noteTimer;
function notice(msg){
 const n=$('#notice');
 (dialog.open?dialog:document.body).append(n);
 n.textContent=msg;n.classList.add('appear');
 clearTimeout(noteTimer);noteTimer=setTimeout(()=>n.classList.remove('appear'),1950);
}
let currentAudio=null, soundTimer, sequence=0;
function stopAudio(){
 reader?.stop();
 cinema.stopPreview();
 sequence++;
 clearTimeout(soundTimer);
 if(currentAudio){currentAudio.pause();currentAudio=null}
 if($('#compare.playing'))$('#mic-status').textContent='播放已停止';
 document.querySelectorAll('.playing').forEach(el=>el.classList.remove('playing'));
}
function restBeat(node,finished){
 stopAudio();
 node.classList.add('playing');
 soundTimer=setTimeout(()=>{node.classList.remove('playing');finished?.()},510);
}
function playSample(src,node,rate,onstart,finished,player,gap=0){
 stopAudio();
 if(!src){notice('这段录音暂时无法播放');return}
 const audio=player||new Audio(),job=sequence;
 audio.src=src;
 currentAudio=audio;
 audio.preservesPitch=true;
 audio.defaultPlaybackRate=audio.playbackRate=rate;
 node?.classList.add('playing');
 const clean=()=>{if(sequence===job){node?.classList.remove('playing');currentAudio=null}};
 audio.onended=()=>{
  if(job!==sequence)return;
  if(!finished){soundTimer=setTimeout(clean,80);return}
  // Keep the cue highlighted through the speaking pause. stopAudio cancels the next cue.
  const next=()=>{if(job===sequence){clean();finished()}};
  if(gap)soundTimer=setTimeout(next,gap);
  else next();
 };
 audio.play().then(()=>{if(sequence===job)onstart()}).catch(()=>{if(sequence===job){stopAudio();notice('录音暂时无法播放，请检查网络和浏览器的音频权限')}});
}
function playSound(id,node,finished){
 const bank=state.kanaVoice==='original'?window.ORIGINAL_SOUNDS:window.SOUNDS;
 playSample(bank[id],node,1,()=>record(id),finished);
}
function paceTabs(key,cls=''){
 return `<div class="pace-tabs ${cls}" role="group" aria-label="假名发音速度">
 ${[['gentle','舒缓'],['original','原速']].map(([speed,name])=>`<button type="button" data-action="speed" data-key="${key}" data-id="${speed}" aria-label="${name}，试听${byId[key][state.type]}" aria-pressed="${state.kanaVoice===speed}">${name}</button>`).join('')}</div>`;
}
const planner=window.createReview({
 steps,units,kana,stories,state,icon,modal,dialog,record,notice,stopAudio,wordReading,
 play:(key,slow,btn)=>{
  if(Object.hasOwn(cinemaItems,key))return cinema.listen(cinemaItems[key],slow,btn);
  const t=byStory[key];
  if(!t?.clips)return primer.play(key,slow,btn);
  if(btn.classList.contains('playing'))return stopAudio();
  playSample(t.clips[t.focus],btn,slow ? .75 : 1,()=>record());
 },
 source:key=>Object.hasOwn(cinemaItems,key)?cinema.review(cinemaItems[key]):byStory[key]?.clips?litCredits(byStory[key]):primer.source(key),shuffled,
 isBusy:()=>!!currentAudio||!!document.querySelector('.cn-lesson[data-running]')||!!document.querySelector('.life-beat.playing')||!!document.querySelector('.audio-panel[data-mode]:not([data-mode=""])')
});
const primer=window.createPrimer({
 main,units,unitById,byStory,state,icon,star,record,save,add,playSample,stopAudio,steps,smallId,planner
});
const daily=window.createDaily({main,state,icon,star,heading,record,planner,playSample,restBeat,stopAudio,dailyItems,dialog,modal,shuffled,add});
const starter=window.createStarter({main,state,icon,heading,dialog,modal,restBeat,record,save,add,planner,playSample,stopAudio,shuffled,words:starterWords});
const cinema=window.createCinema({main,state,icon,star,heading,dialog,modal,record,planner,add,shuffled,stopAudio,notice});
const longReader=window.createLongReader({main,state,icon,star,record,add,save,notice});
function resume(){
 if(state.resume==='kana'){
   lesson((byId[state.lesson]||nextKana()).romaji);
 }else{
   if(dialog.open)dialog.close();
   const target='#basics/'+primer.current().id;
   if(location.hash===target)display();else location.hash=target;
 }
}
function startText(){
 if(state.resume==='kana')return state.mastered.length===kana.length?'复习假名':'继续学习';
 return state.smallDone.length===steps.length?'复习小课':state.lastSmall?'继续学习':'从零开始';
}
let page,article,returnTo,selected=null,filter='all',answer=null,lessonKey,quiz;
const rowName=r=>state.type==='k'?rows[r].kana[0].k+'行':rows[r].label;
const learned=k=>state.mastered.includes(k.romaji);
const nextKana=(row=state.row)=>{const start=kana.findIndex(k=>k.r===row);return [...kana.slice(start),...kana.slice(0,start)].find(k=>!learned(k))||kana[start]};
function nav(){
 const links=[['home','学习首页','home','首页'],['kana','五十音图','grid','五十音'],['words','基础单词','write','单词'],['basics','日语入门','study','入门'],['daily','生活日语','chat','生活'],['cinema','影视日语','film','影视'],['reading','短文阅读','book','阅读'],['literature','文学听读','leaf','文学'],['saved','我的收藏','bookmark','收藏']];
 $('#header').innerHTML=`<div class="shell topbar">
 <a class="brand" href="#home"><img alt="日和日语" width="154" height="48" src="assets/brand.svg"></a>
 <nav aria-label="主导航">${links.map(([p,name,i,short])=>`<a href="#${p}" ${page===p?'aria-current="page"':''}><span class="desktop">${name}</span><span class="mobile">${icon(i,21)}${short}</span></a>`).join('')}</nav>
 <div class="tools"><button class="history" data-action="history" aria-label="学习记录">${icon('history',21)}学习记录</button>
 <span class="divider"></span>${iconBtn('settings','学习设置','settings','gear')}</div></div>`;
}
function tabs(){
 return `<div class="segments" role="group" aria-label="假名类型">${[['h','平假名'],['k','片假名']].map(([k,label])=>`<button data-action="type" data-id="${k}" aria-pressed="${state.type===k}">${label}</button>`).join('')}</div>`;
}
function star(id,label,extra=''){
 const on=state.stars.includes(id);
 return iconBtn('bookmark',(on?'取消收藏':'收藏')+label,'star','star '+extra,`data-id="${id}" aria-pressed="${on}" data-name="${label}"`);
}
function heading(name,i,f='h2'){return `<${f} class="heading">${icon(i,25)}${name}</${f}>`}
function cards(list){
 return `<div class="kana-cards ${list.length===3 && page==='home'?'three':''}">${list.map(k=>`<div class="kana-card ${selected===k.romaji?'chosen':''}" data-kana="${k.romaji}">
 <button class="play-card" data-action="listen" data-id="${k.romaji}" aria-label="听发音 ${k[state.type]} ${k.romaji}">
 <span class="kana-letter jp" lang="ja">${k[state.type]}</span>
 ${state.roman?`<span class="romaji">${k.romaji}</span>`:''}
 <span class="sound-dot">${icon('sound',21)}</span></button>
 ${star(k.romaji,k[state.type])}${learned(k)?`<span class="known" title="已掌握">${icon('check',14)}</span>`:''}
 </div>`).join('')}</div><div id="hint"></div>`;
}
// One column per beat. A small ya/yu/yo belongs with the previous kana.
function wordReading(text,sounds,focus=''){
 const beats=text.match(/.[ゃゅょャュョ]?/gu);
 const kana=beats.map(part=>part===focus?`<em>${part}</em>`:`<span>${part}</span>`).join('');
 if(!state.roman)return `<span class="example-reading" lang="ja">${kana}</span>`;
 const labels=sounds.split(' ');
 const roman=labels.map((sound,i)=>{
  const held=/^[aeiou]$/.test(sound)&&labels[i-1]?.endsWith(sound);
  const tip=held?'把前面的元音延长一拍':/[っッ]/.test(beats[i])?'小促音占一拍，接着读下一个音':'';
  return `<span${beats[i]===focus?' class="target-sound"':''}${tip?` title="${tip}"`:''}>${sound}</span>`;
 }).join('');
 return `<span class="reading-guide" style="grid-template-columns:repeat(${beats.length},max-content)">
  <span class="example-reading" lang="ja">${kana}</span>
  <span class="example-romaji" lang="ja-Latn">${roman}</span>
 </span>`;
}
function examples(k,open=true){
 const title=k.h==='を'?'常用短语':'常用词';
 const katakana=state.type==='k';
 const items=k.words.map(({jp,read,sounds,zh,clip})=>{
  const kana=katakana?read.replace(/[ぁ-ゖ]/g,c=>String.fromCharCode(c.charCodeAt(0)+0x60)):read;
  return `<button class="example-word" data-action="word-audio" data-id="${clip}" aria-label="听发音，${kana}，${state.roman?sounds+'，':''}${jp}，${zh}">
   <span class="example-ja" lang="ja">${wordReading(kana,sounds,k[state.type])}<span class="example-spelling">${jp}</span></span>
   <span class="example-zh">${zh}</span><span class="example-speaker">${icon('sound',17)}</span>
  </button>`;
 }).join('');
 return `<details class="examples ${k.h==='を'?'phrases':''}" ${open?'open':''}>
  <summary class="example-head"><strong>${title}${katakana?' · 片假名注音':''}</strong><span>点读后加入复习</span>${icon('down',15)}</summary>
  <div class="example-list">${items}</div>
 </details>`;
}
function hint(){
 const box=$('#hint');
 if(!box)return;
 if(!selected){box.innerHTML='';return}
 const k=byId[selected];
 box.innerHTML=`<div class="word-hint">
 <div class="hint-tools"><div class="tip-text">${icon('tip',19)}${k.tip}</div>${paceTabs(k.romaji)}<button class="pill light sm" data-action="lesson" data-id="${k.romaji}">跟读练习</button>
 ${iconBtn('close','收起提示','collapse','muted')}</div>${examples(k)}</div>`;
}
function rowControls(){
 return `<div class="row-controls">
 <label class="row-select"><span lang="ja">${rowName(state.row)}</span>${icon('down',16)}
 <select id="rowSelect" aria-label="选择行">${rows.map((r,n)=>`<option value="${n}" ${state.row===n?'selected':''}>${rowName(n)}</option>`).join('')}</select></label><span class="divider"></span>
 ${iconBtn('prev','上一行','prevrow','round')}${iconBtn('next','下一行','nextrow','round')}</div>`;
}
function storiesGrid(list){
 return `<div class="story-grid">${list.map(t=>`<div class="story-card">
 <a href="#reading/${t.id}" aria-label="阅读 ${t.titleZh}">${cover(t)}
 <div class="story-label"><h3 lang="ja">${t.title}</h3><p>${t.titleZh}</p>
 <div class="story-meta"><span class="level">${t.theme?icon('headset',14)+'真人听读':t.level}</span>${state.read.includes(t.id)?`<span class="done">${icon('check',14)}已读</span>`:state.listened.includes(t.id)?`<span class="done">已听</span>`:`<span>${t.sentences.length} 句</span>`}</div></div></a>
 ${star(t.id,t.titleZh)}</div>`).join('')}</div>`;
}
function cover(t){
 const i=originals.findIndex(item=>item.id===(t.theme||t.id));
 return `<div class="cover" aria-hidden="true"><span class="atlas" style="--x:${i%4*100/3}%;--y:${Math.floor(i/4)*100/3}%"></span></div>`;
}
function litArt(t){
 return `<span aria-hidden="true" class="lit-art" style="--lx:${t.tile%2*100}%;--ly:${Math.floor(t.tile/2)*100/3}%"></span>`;
}
function litGrid(items){
 return `<div class="lit-grid">${items.map(t=>{
  const status=state.read.includes(t.id)?'已读':state.listened.includes(t.id)?'已听':'';
  return `<div class="lit-card">
    <a href="#literature/${t.slug}">${litArt(t)}
     <div class="lit-info"><div class="lit-by"><span>${t.author}</span> · ${t.kind}</div>
     <h3 class="jp" lang="ja">${t.title}</h3>
     <div class="lit-label"><span>${t.titleZh}</span><small>${status?icon('check',14)+status:icon('headset',14)+t.seconds+' 秒'}</small></div></div>
    </a>${star(t.id,t.titleZh)}</div>`;
 }).join('')}</div>`;
}
function litShelf(items){
 return `<section class="block lit-shelf"><div class="bar">${heading('文学听读','leaf')}</div>${litGrid(items)}</section>`;
}
function litLibrary(){
 main.innerHTML=`<div class="page-top lit-head">${heading('文学听读','leaf','h1')}
 <span>${icon('headset',17)}真人朗读 · ${longBooks.length} 篇全文 · ${literature.length} 篇选段</span></div>
 <h2 class="lit-category">长篇听读<span>全文 · 可续听</span></h2>
 ${longReader.grid()}
 <h2 class="lit-category short-heading">名篇选段<span>逐句 · 可跟读</span></h2>
 ${litGrid(literature)}`;
}
function litCredits(t){
 const link=(url,label)=>`<a href="${url}" target="_blank" rel="noopener noreferrer">${label}</a>`;
 return `<details class="credits"><summary>作品与朗读来源</summary>
 <p>${t.author}《${t.book}》选段 · ${link(t.text,'查看原文')}。依朗读停顿分行，部分字形、假名和标点按现代读法整理，附本站注音与中文意译。</p>
 <p>朗读　${t.reader} · ${link(t.recording,t.source)} · ${link(t.terms,t.license)}。已节选、分段、调整音量并转码。</p></details>`;
}
function home(){
 if(selected&&byId[selected]?.r!==state.row)selected=null;
 main.innerHTML=`<section class="hero">
 <div class="welcome"><h1 lang="ja" class="scene-word">木漏れ日</h1>
 <div class="gloss"><span lang="ja">こもれび</span><i></i><span>叶隙间的阳光</span></div>
 <div class="scene-tools"><button class="hero-button" data-action="resume">${startText()}${icon('study',19)}</button>
 <button class="scene-more" data-action="scenetext">例句</button></div></div></section>
 <section id="rv-home" aria-label="复习巩固"></section>
 <section class="block">
 <div class="bar"><div class="bar-left">${heading('假名发音','wave')}${tabs()}</div>${rowControls()}</div>
 ${cards(rows[state.row].kana.map(k=>byId[k.romaji]))}</section>
 ${starter.home()}
 <section class="block intro-block"><div class="bar">${heading('日语入门','study')}<a href="#basics" class="more">全部 ${steps.length} 节</a></div>
 ${primer.homeUnits()}</section>
 ${daily.home()}
 ${cinema.home()}
 <section class="block lit-shelf"><div class="bar">${heading('文学听读','leaf')}<a class="more" href="#literature">全部 ${literature.length+longBooks.length} 篇</a></div>${longReader.grid()}</section>
 <section class="block story-block"><div class="bar">${heading('短文阅读','book')}
 <a href="#reading" class="more">查看全部</a></div>
 ${storiesGrid(stories.slice(0,3))}</section>`;
 hint();
}
function sceneText(){
 modal('木漏れ日',`<div class="article-pic" role="img" aria-label="透过树叶洒进庭院的阳光"></div>
 <div class="scene-example"><b lang="ja">木漏れ日の中を歩きました。</b>
 <p lang="ja">こもれびのなかをあるきました。</p><p>我走在树叶间洒下的阳光里。</p>
 <p>「木」指树木，「漏れ」指从缝隙中透过，「日」在这里指阳光，读作「び」。</p></div>
 <a href="#basics/no-mo/notes" class="pill wide" >学学这句里的「の」</a>`,'mini-lesson');
}
function chart(){
 const k=byId[selected]||nextKana();
 selected=k.romaji;
 main.innerHTML=`<div class="page-top">${heading('五十音图','wave','h1')}
 <button class="pill sm" data-action="quiz">${icon('headset',18)}听音小测</button></div>
 <div class="chart-layout"><section class="panel table-panel"><div class="split">${tabs()}<button class="text-btn" data-action="toggle" data-id="roman" aria-pressed="${state.roman}">${state.roman?'隐藏':'显示'}罗马字</button></div>
 <div class="kana-table" aria-label="选择假名试听">${rows.map((row,n)=>`<div class="chart-row">${row.kana.map(b=>{
 const col=n===7?({ya:1,yu:3,yo:5})[b.romaji]:n===9?({wa:1,wo:5})[b.romaji]:0;
 return `<button class="cell ${learned(b)?'mastery':''} ${b.h==='ん'?'nasal':''}" data-action="sound" data-id="${b.romaji}" aria-pressed="${b.romaji===selected}" ${b.h==='ん'?'':col?`style="grid-column:${col};grid-row:1"`:''}>
 <span class="jp" lang="ja">${b[state.type]}</span>${state.roman?`<span>${b.romaji}</span>`:''}${b.h==='ん'?'<span>拨音，单独占一拍</span>':''}</button>`;
 }).join('')}</div>`).join('')}</div></section>
 <aside class="panel chart-detail" id="detail"></aside></div>`;
 detail(k);
}
function splitLetter(k,withMic=false){
 const other=state.type==='h'?'k':'h';
 return `<div class="split-letter">
 <span class="jp" lang="ja">${k[state.type]}</span><span class="alt jp" lang="ja">${k[other]}</span></div>
 ${state.roman?`<span class="large-roman">${k.romaji}</span>`:''}
 ${withMic?`<div class="practice-tools">
 <button class="pill light sm listen-btn" data-action="replay" data-id="${k.romaji}">${icon('sound',18)}听示范</button>
 <button class="pill sm outline" data-action="record" id="record">${icon('mic',17)}录音跟读</button>
 <button class="pill sm light" data-action="compare" id="compare" hidden>${icon('headset',17)}对比播放</button></div>
 <p id="mic-status" role="status">最多录 4 秒，切换假名或关闭即清除</p>`:
 `<button class="sound-dot listen-btn" data-action="replay" data-id="${k.romaji}" aria-label="再听一次">${icon('sound',23)}</button>`}`;
}
function description(k,open){
 return `${examples(k,open)}
 <div class="tip-text">${icon('tip',20)}<span>${k.tip}</span></div>`;
}
function detail(k){
 const box=$('#detail');
 if(!box)return;
 box.innerHTML=`<div class="split"><span class="small-name">${rowName(k.r)}</span>${paceTabs(k.romaji)}${star(k.romaji,k.h,'static-star')}</div>
 <div class="chart-inside"><div class="letter-center">${splitLetter(k)}</div><div class="info">${description(k,$('.examples',box)?.open)}</div></div>
 <div class="split chart-foot"><button class="pill light" data-action="lesson" data-id="${k.romaji}">跟读本行</button>
 <button class="pill ${learned(k)?'outline':''}" data-action="master" data-id="${k.romaji}">${icon('check',18)}${learned(k)?'已掌握':'我记住了'}</button></div>`;
}
function saved(){
 const cinemaSaved=window.CINEMA.filter(c=>state.stars.includes(c.id));
 const dailySaved=state.stars.filter(id=>Object.hasOwn(dailyItems,id));
 const ks=kana.filter(k=>state.stars.includes(k.romaji)),gs=lessons.filter(t=>state.stars.includes(t.id)),ts=stories.filter(t=>!t.clips&&state.stars.includes(t.id));
 const longs=longBooks.filter(t=>state.stars.includes(t.id));
 const ls=literature.filter(t=>state.stars.includes(t.id));
 if(selected&&!ks.some(k=>k.romaji===selected))selected=null;
 main.innerHTML=`<div class="page-top">${heading('我的收藏','bookmark','h1')}</div>
 ${!cinemaSaved.length&&!longs.length&&!ls.length&&!ks.length&&!ts.length&&!gs.length&&!dailySaved.length?`<div class="empty panel"><div class="empty-mark">${icon('bookmark',36)}</div><h2>还没有收藏</h2><p>点击假名、入门课、生活日语、影视、文学或短文右上角的书签，就能在这里复习。</p>
 <a href="#home" class="pill">去学习</a></div>`:
 `${ks.length?`<section class="block"><div class="bar"><h2 class="heading">假名</h2>${tabs()}</div>${cards(ks)}</section>`:''}
 ${gs.length?primer.saved(gs):''}
 ${dailySaved.length?daily.saved(dailySaved):''}
 ${cinemaSaved.length?cinema.saved(cinemaSaved):''}
 ${longs.length?`<section class="block"><div class="bar">${heading('长篇听读','headset')}</div>${longReader.grid(longs)}</section>`:''}
 ${ls.length?litShelf(ls):''}
 ${ts.length?`<section class="block"><div class="bar"><h2 class="heading">短文</h2></div>${storiesGrid(ts)}</section>`:''}`}`;
 hint();
}
function library(){
 const items=collection==='voice'?spoken:originals;
 const list=items.filter(t=>filter==='all'||state.read.includes(t.id)===(filter==='done'));
 main.innerHTML=`<div class="page-top library-head">${heading('短文阅读','book','h1')}
 <div class="segments" role="group" aria-label="阅读状态">${[['all','全部'],['new','未读'],['done','已读']].map(([key,name])=>`<button data-action="filter" aria-pressed="${key===filter}" data-id="${key}">${name}</button>`).join('')}</div></div>
 <div class="collections" role="group" aria-label="选择读物">${[['voice','真人听读','headset',spoken],['text','拓展阅读','book',originals]].map(([key,name,symbol,items])=>`<button data-action="collection" data-id="${key}" aria-pressed="${key===collection}">${icon(symbol,18)}${name}<span>${items.length}</span></button>`).join('')}</div>
 ${list.length?storiesGrid(list):`<div class="empty panel"><div class="empty-mark">${icon('book',36)}</div>
 <h2>${filter==='done'?'还没有读完的短文':'这一组已经读完啦'}</h2><p>${filter==='done'?'答对文末小测后，短文就会标为已读。':'可以关闭注音和译文，再读一遍。'}</p>
 <button class="pill" data-action="filter" data-id="all">全部短文</button></div>`}`;
}
const ruby=(base,sound)=>sound?`<ruby>${base}<rt>${sound}</rt></ruby>`:base;
function sentences(t){
 const voiced=!!(t.theme||t.clips);
 return t.sentences.map((s,i)=>`<div class="line" data-index="${i}">
 <button class="sentence" data-action="${voiced?'play-line':'translate-line'}" data-id="${i}" ${voiced?`aria-label="听第 ${i+1} 句，${s.parts.map(p=>p[0]).join('')}" title="播放这一句"`:`aria-expanded="${state.translate}" title="点击切换译文"`}>
 ${voiced?`<span class="line-voice">${icon('sound',18)}</span>`:''}<span class="line-copy"><span lang="ja">${s.parts.map(p=>ruby(...p)).join('')}</span>
 ${s.roman?`<span class="lit-roman" ${state.roman?'':'hidden'}>${s.roman}</span>`:''}
 <span class="zh" id="zh-${i}" ${state.translate?'':'hidden'}>${s.zh}</span></span></button>
 ${iconBtn('trans','切换第 '+(i+1)+' 句译文','translate-line','line-translate',`data-id="${i}" aria-controls="zh-${i}" aria-expanded="${state.translate}"`)}
 </div>`).join('');
}
function playerBar(t){
 return `<div class="audio-panel" role="group" aria-label="短文朗读">
 <audio preload="none" playsinline></audio>
 <div class="reader-buttons">
 <button class="pill sm" data-action="all">${icon('play',16)}全文播放</button>
 <button class="pill light sm" data-action="echo" title="用 0.75 倍速示范每句，再留出跟读时间">${icon('mic',16)}慢速跟读</button>
 <button data-action="rate" class="rate"></button>
 ${iconBtn('stop','停止播放','stop-reader','stop-reader','hidden')}
 </div>
 <div class="audio-rail" aria-hidden="true">${t.sentences.map(()=>'<i></i>').join('')}</div>
 <div class="reader-tools"><div class="reader-toggles">${toggle('furigana','注音')}${toggle('translate','译文')}${t.clips?toggle('roman','罗马字'):''}</div>
 <div class="player-progress"><span role="status" class="player-state"></span><button data-action="skip-gap" class="text-btn" hidden>下一句</button></div>
 </div></div>`;
}
function attribution(t){
 const link=(url,name)=>`<a target="_blank" rel="noopener noreferrer" href="${url}">${name}</a>`;
 return `<details class="credits"><summary>原句与录音来源</summary>
 <p>选自 ${link('https://tatoeba.org/en/downloads','Tatoeba')}，按场景编排并添加注音与中文释义。原句采用 ${link('https://creativecommons.org/licenses/by/2.0/fr/','CC BY 2.0 FR')}，录音采用 ${link('https://creativecommons.org/licenses/by-nc/4.0/','CC BY-NC 4.0')}，仅限非商业使用。已修剪静音、调整音量并转码。</p>
 <ol>${t.credits.map(c=>`<li>${link(c.page,'原句 · '+c.author)}　${link(c.url,'录音')} · ${link(c.audioAttribution,c.speaker)}</li>`).join('')}</ol></details>`;
}
function phraseCard(t){
 const p=t.phrase||window.PHRASES[t.id];
 const n=t.sentences.findIndex(s=>s.parts.map(part=>part[0]).join('')===p.jp);
 return `<section class="phrase-card"><h2>${icon('tip',20)}${t.clips?'听懂这一句':'实用句型'}</h2>
 <div lang="ja">${p.jp}${(t.clips||t.theme)&&n!==-1?iconBtn('sound','再听这个句型','play-line','phrase-voice',`data-id="${n}"`):''}</div>
 <span class="pattern-kana" lang="ja" ${state.furigana?'':'hidden'}>${p.kana}</span>
 <p>${p.zh}</p><p>${p.note}</p></section>`;
}
function readPage(){
 const t=article;
 const back=t.clips?(returnTo==='saved'?'saved':'literature'):returnTo==='basics'&&state.lastUnit?'basics/'+state.lastUnit:returnTo==='saved'?'saved':returnTo==='home'?'home':'reading';
 const twin=byStory[t.theme||'voice-'+t.id];
 const nextLit=t.clips&&literature[(t.tile+1)%literature.length];
 const voiced=!!(t.theme||t.clips);
 main.innerHTML=`<div class="article-nav"><a href="#${back}" class="back">${icon('prev',17)}${({saved:'我的收藏',home:'学习首页',reading:'全部短文',literature:'文学听读'})[back]||'返回入门课'}</a>
 ${t.clips?`<a class="pair-link" href="#literature/${nextLit.slug}">下一篇 · ${nextLit.title}${icon('next',15)}</a>`:
 `<a class="pair-link" href="#reading/${twin.id}" title="${twin.titleZh}">${icon(voiced?'book':'headset',17)}${voiced?'同主题拓展阅读':'同主题真人听读'}${icon('next',15)}</a>`}</div>
 <div class="read-layout ${t.clips?'lit-reader':''}"><article class="panel article ${voiced?'voiced':''}">
 ${t.clips?`<div class="article-title lit-title">${litArt(t)}<div><span class="lit-by">${t.author} · ${t.kind}</span>
 <h1 lang="ja" class="jp">${t.title}</h1><p>${t.book===t.title?t.titleZh:'《'+t.book+'》'} · 选段 ${t.seconds} 秒</p></div>${star(t.id,t.titleZh)}</div>`:
 `<div class="article-title">${cover(t)}<div><h1 lang="ja" class="jp">${t.title}</h1>
 <span class="title-kana" lang="ja">${t.titleKana}</span><p>${t.titleZh}<span class="level">${voiced?'真人听读':t.level}</span></p></div>${star(t.id,t.titleZh)}</div>`}
 ${voiced?playerBar(t):`<div class="reader-tools"><div class="reader-toggles">${toggle('furigana','注音')}${toggle('translate','译文')}</div><span>点句子看译文</span></div>`}
 <div class="lines ${state.furigana?'':'hide-ruby'}">${sentences(t)}</div>
 ${phraseCard(t)}
 ${t.id==='lit-dawn'?`<section class="lit-extra">
 <h2>接着听《枕草子》的四季</h2>
 <p><span lang="ja">夏は夜。</span><span>Natsu wa yoru.</span>夏夜</p>
 <p><span lang="ja">秋は夕暮れ。</span><span>Aki wa yūgure.</span>秋暮</p>
 <p><span lang="ja">冬はつとめて。</span><span>Fuyu wa tsutomete.</span>冬晨</p>
 <div><a href="https://tbqr.sanseido-publ.co.jp/07gk2/112/" target="_blank" rel="noopener noreferrer">${icon('headset',16)}三省堂 · 原文朗读 ↗</a>
 <a href="https://podcasts.apple.com/jp/podcast/朗読-枕草子-春はあけぼの-清少納言/id1795231529?i=1000743323756" target="_blank" rel="noopener noreferrer">Apple 播客 · 原文与现代日语 ↗</a></div>
 <small>打开三省堂后，播放「枕草子　春はあけぼの」下方的录音。</small>
 </section>`:''}
 ${t.clips?litCredits(t):voiced?attribution(t):''}</article>
 <aside class="read-side"><section class="panel vocabulary"><h2>重点词汇</h2><p class="rv-caption">点「＋」加入复习计划</p>
 ${t.words.map(w=>`<div class="word-line"><div lang="ja"><b>${w.jp}</b><span>${w.kana}</span></div><span>${w.zh}</span>${planner.word(w)}</div>`).join('')}</section>
 <section class="panel reading-quiz" id="read-test"></section></aside></div>`;
 if(voiced){
  reader=window.createReaderPlayer({
   root:$('.article'),clips:t.clips||window.NARRATION[t.id],rate:state.readingRate,notice,icon,
   onRate:v=>{state.readingRate=v;save()},onPlay:()=>record(),
   onFinish:()=>{add(state.listened,t.id);record()}
  });
 }
 readTest();
}

function readTest(){
 const t=article,q=t.quiz,correct=answer===q.answer;
 const group=t.clips?literature:t.theme?spoken:originals;
 const dest=t.clips?'literature':'reading';
 const next=group[group.indexOf(t)+1];
 $('#read-test').innerHTML=`<h2>读后小测</h2><p>${q.question}</p>
 <div class="answers">${q.options.map((opt,i)=>`<button class="option ${answer===i?correct?'right':'wrong':''}" data-action="answer" data-id="${i}" ${correct?'disabled':''}>${opt}${answer===i?icon(correct?'check':'close',17):''}</button>`).join('')}</div>
 <div aria-live="polite">${correct?`<div class="feedback good"><b>答对了，已完成阅读。</b>${q.explain}</div>${planner.note(t.id)}
 <a class="pill sm" href="#${next?dest+'/'+(t.clips?next.slug:next.id):dest}">${next?'读下一篇':t.clips?'返回文学听读':'返回短文列表'}</a>`:answer!==null?`<p class="feedback bad">再读一下原文，换个答案试试。</p>`:''}</div>`;
}
function display(keep=false){
 stopAudio();reader?.destroy?.();reader=null;
 const [section,id]=location.hash.slice(1).split('/');
 const old=page;
 if(!keep){
   if(dialog.open)dialog.close();
   page=['home','kana','words','basics','daily','cinema','reading','literature','saved'].includes(section)?section:'home';
   const wasReading=!!article;
   article=page==='literature'?byStory['lit-'+id]||(Object.hasOwn(longById,id)?longById[id]:null):
     page==='reading'&&Object.hasOwn(byStory,id)&&!byStory[id].clips?byStory[id]:null;
   if(article&&!wasReading)returnTo=old;
   selected=page==='kana'&&Object.hasOwn(byId,id)?id:null;answer=null;
   if(page!=='reading'){filter='all';collection='voice'}
   if(page==='reading'&&article)collection=article.theme?'voice':'text';
   nav();
 }
 document.title=(article?.titleZh||(page==='basics'&&isUnit(id)&&unitById[id].title)||({home:'学习首页',kana:'五十音图',words:'基础 '+starterWords.length+' 词',basics:'日语入门',daily:'生活日语',cinema:'影视日语',reading:'短文阅读',literature:'文学听读',saved:'我的收藏'})[page])+' · 日和日语';
 if(page==='home')home();
 if(page==='kana')chart();
 if(page==='words')starter.render(id,keep);
 if(page==='daily')daily.render(id);
 if(page==='cinema')reader=cinema.render(id);
 if(page==='basics')primer.render(isUnit(id)||id==='notes'?id:null,keep);
 if(page==='reading')article?readPage():library();
 if(page==='literature'){
   if(!article)litLibrary();
   else if(longById[article.id])reader=longReader.render(article,returnTo);
   else readPage();
 }
 if(page==='saved')saved();
 cinema.previews();
 planner.refresh();
 if(!keep){window.scrollTo(0,0);main.focus({preventScroll:true})}
}
function toggle(id,label){
 return `<button role="switch" aria-checked="${state[id]}" data-action="toggle" data-id="${id}" class="toggle"><span>${label}</span><i></i></button>`;
}
function modal(title,body,kind=''){
 stopAudio();disposeRecording();
 if(dialog.contains($('#notice')))document.body.append($('#notice'));
 dialog.className=kind;
 dialog.innerHTML=`<div class="modal-inner"><div class="split modal-top"><h2 id="dialogTitle">${title}</h2>${iconBtn('close','关闭','close','muted')}</div>${body}</div>`;
 if(!dialog.open)dialog.showModal();
 dialog.scrollTop=0;
}
function preferences(){
 modal('学习设置',`<div class="prefs"><div class="pref-line"><span>假名发音</span>${paceTabs(selected||'a')}</div>
 <p class="voice-help">点选即可试听「${byId[selected||'a'][state.type]}」。舒缓版延长单个假名的发声时间，常用词和短语按 0.82 倍速播放。</p>
 ${toggle('roman','显示罗马字')}${toggle('furigana','听读显示假名注音')}${toggle('translate','听读显示中文译文')}</div>
 <button data-action="rv-settings" class="rv-entry">${icon("repeat",18)}复习与提醒<span>时间与间隔${icon("next",15)}</span></button>
 <div class="pref-source">假名发音由 <a href="https://commons.wikimedia.org/wiki/Category:Audio_files_of_hiragana_(set_by_Hakatanoshio117117)" target="_blank" rel="noopener">Hakatanoshio117117</a> 录制，选自 Wikimedia Commons 的公有领域录音。已截取单音、调整音量，并制作保留音高的舒缓版。<br>常用词与短语由 Tofugu、WaniKani 和 Tatoeba 提供。<a href="assets/words/credits.html" target="_blank" rel="noopener">查看录音来源与许可</a>。<br><a href="assets/daily/credits.html" target="_blank" rel="noopener">生活日语录音来源与许可</a>。<br>影视日语播放片方公开的原画面与演员原声。各段附原始出处，播放取决于片源和网络。<br>文学听读选自 Wikimedia Commons 与 LibriVox，来源见各篇文末。<br>短文听读的原句与录音来自 <a href="https://tatoeba.org/en/downloads" target="_blank" rel="noopener">Tatoeba</a>，录音仅限非商业使用。逐句署名见各篇文末。</div>
 <button class="pill wide" data-action="close">完成</button>`,'prefs-box');
}
function progress(){
 const dates=Array.from({length:7},(_,i)=>{const d=new Date();d.setDate(d.getDate()-(6-i));return {date:[d.getFullYear(),d.getMonth()+1,d.getDate()].join('-'),day:'日一二三四五六'[d.getDay()]}});
 modal('学习记录',`<div class="week">${dates.map(({date,day},i)=>`<div class="${state.days.includes(date)?'studied':''}"><span>${i===6?'今天':'周'+day}</span><b>${state.days.includes(date)?icon('check',17):date.split('-')[2]}</b></div>`).join('')}</div>
 ${[['已听假名',state.heard.length,46],['已掌握假名',state.mastered.length,46],['已记住单词',state.starterKnown.length,starterWords.length],['零基础小课',state.smallDone.length,steps.length],['进阶讲义',state.passed.length,units.length],['已听全文',state.listened.length,spoken.length+literature.length+longBooks.length],['已读短文',state.read.filter(id=>!byStory[id].clips).length,stories.length-literature.length],['影视练习',state.cinemaDone.length,window.CINEMA.length],['已读文学',state.read.filter(id=>byStory[id].clips).length,literature.length]].map(([name,n,total])=>`<div class="progress-row"><div class="split"><span>${name}</span><span>${n} / ${total}</span></div><div class="track"><div style="width:${100*n/total}%"></div></div></div>`).join('')}
 ${planner.entry()}
 <p class="description">${noStorage?'浏览器没有开启本地存储，本次记录仅在当前页面保留。':'听发音、学入门课或完成小测就能点亮当天。记录保存在当前浏览器中。'}</p>
 <button class="pill wide" data-action="resume">${startText()}</button>`,'progress-box');
}
// Only the active flashcard can own a recorder or an in-memory playback URL.
let mic=null;
function stopStream(s){s?.getTracks().forEach(track=>track.stop())}
function disposeRecording(){
 const m=mic;
 if(!m)return;
 mic=null;
 clearInterval(m.timer);
 if(m.recorder?.state==='recording')m.recorder.stop();
 stopStream(m.stream);
 if(m.url)URL.revokeObjectURL(m.url);
}
async function recordVoice(){
 if(mic?.recorder?.state==='recording'){mic.recorder.stop();return}
 const btn=$('#record'),status=$('#mic-status'),demo=$('.lesson-paper .listen-btn'),compare=$('#compare');
 if(!navigator.mediaDevices?.getUserMedia||!window.MediaRecorder){
  status.textContent='当前浏览器不能录音，可用新版浏览器或在线版。';return
 }
 stopAudio();disposeRecording();
 const mine=mic={};
 const reset=()=>{
   btn.classList.remove('recording');btn.disabled=false;demo.disabled=false;
   btn.innerHTML=icon('mic',17)+'录音跟读';
 };
 const problem=err=>{
   if(mic!==mine)return;
   disposeRecording();reset();
   status.textContent=err.name==='NotAllowedError'?'未获麦克风权限，仍可听示范并跟读。':'无法录音，请确认麦克风可用。';
 };
 compare.hidden=true;btn.disabled=true;demo.disabled=true;
 status.textContent='请允许浏览器使用麦克风';
 try{
  const stream=await navigator.mediaDevices.getUserMedia({audio:true,video:false});
  if(mic!==mine||!dialog.open||document.hidden){stopStream(stream);return}
  mine.stream=stream;
  const recorder=mine.recorder=new MediaRecorder(stream);
  const chunks=[];
  recorder.ondataavailable=e=>{if(e.data.size>0)chunks.push(e.data)};
  recorder.onerror=problem;
  recorder.onstop=()=>{
   stopStream(stream);clearInterval(mine.timer);
   if(mic!==mine)return;
   reset();
   if(!chunks.length||Date.now()-mine.start<250){status.textContent='录音太短，再试一次吧。';return}
   mine.url=URL.createObjectURL(new Blob(chunks,{type:recorder.mimeType||chunks[0].type}));
   compare.hidden=false;
   btn.innerHTML=icon('mic',17)+'重录';
   status.textContent='对比播放会先放示范，再放你的录音。';
  };
  recorder.start();mine.start=Date.now();
  btn.disabled=false;btn.classList.add('recording');btn.innerHTML=icon('stop',16)+'停止录音';
  const tick=()=>{
   const left=Math.ceil((4000-Date.now()+mine.start)/1000);
   if(left<=0){if(recorder.state==='recording')recorder.stop();clearInterval(mine.timer);return}
   status.textContent='请读「'+byId[lessonKey][state.type]+'」，还可录 '+left+' 秒';
  };
  tick();mine.timer=setInterval(tick,100);
 }catch(err){problem(err)}
}
function compareVoice(){
 const m=mic;
 if(!m?.url)return;
 const btn=$('#compare'),status=$('#mic-status');
 if(btn.classList.contains('playing')){stopAudio();status.textContent='播放已停止';return}
 playSound(lessonKey,$('.lesson-paper .listen-btn'),()=>{
  const mine=new Audio(m.url);
  currentAudio=mine;
  const job=sequence;
  btn.classList.add('playing');status.textContent='正在播放你的录音';
  const finish=text=>{
   if(job!==sequence)return;
   btn.classList.remove('playing');status.textContent=text;currentAudio=null;
  };
  mine.onended=()=>finish('可以再次对比，或重录一遍。');
  mine.play().catch(()=>finish('这段录音无法播放，请重新录制。'));
 });
}
document.addEventListener('visibilitychange',()=>{
 if(!document.hidden)return;
 stopAudio();
 if(mic&&!mic.url){
  disposeRecording();
  if($('#record')){
   $('#record').classList.remove('recording');$('#record').disabled=false;
   $('#record').innerHTML=icon('mic',17)+'录音跟读';
   $('#mic-status').textContent='已停止录音，可以重新开始。';
   $('.lesson-paper .listen-btn').disabled=false;
  }
 }
});
window.addEventListener('pagehide',()=>{stopAudio();disposeRecording()});

function lesson(id){
 const k=byId[id],row=rows[k.r].kana;
 state.row=k.r;state.lesson=id;state.resume='kana';lessonKey=id;save();
 modal(`假名跟读 <span class="small-name">${rowName(k.r)}</span>`,`
 <div class="lesson-tabs">${row.map(c=>`<button data-action="lesson" data-id="${c.romaji}" class="jp ${learned(c)?'learnt':''}" lang="ja" aria-current="${id===c.romaji}">${c[state.type]}</button>`).join('')}</div>
 <div class="lesson-paper">${paceTabs(k.romaji,'lesson-speed')}<div class="letter-center">${splitLetter(k,true)}</div>${star(id,k.h)}</div>
 <div class="info">${description(k)}</div>
 <div class="lesson-bottom">${iconBtn('prev','上一个假名','prevlesson','round')}
 <button data-action="know" class="pill">${icon('check',19)}${learned(k)?row.every(learned)?'完成本行':'下一个':'我记住了'}</button>
 ${iconBtn('next','下一个假名','nextlesson','round')}</div>`,'lesson');
 playSound(id,$('.listen-btn',dialog));
}
function mastered(){
 const k=byId[lessonKey],r=k.r,row=rows[r].kana;
 add(state.mastered,k.romaji);planner.learn(k.romaji,k[state.type]);record();
 const at=row.findIndex(c=>c.romaji===k.romaji);
 const remaining=[...row.slice(at+1),...row.slice(0,at)].find(b=>!learned(b));
 if(remaining){lesson(remaining.romaji);return}
 const next=nextKana((r+1)%rows.length);
 state.lesson=next.romaji;save();
 modal('本行完成',`<div class="result"><div class="result-icon">${icon('check',35)}</div><h3>${rowName(r)} 全部学完了！</h3>
 <p>已经掌握 ${state.mastered.length} / 46 个假名</p></div>
 <div class="flex actions"><button class="pill outline" data-action="close">稍后再学</button>
 <button class="pill" data-action="quizrow" data-id="${r}">听音小测</button></div>`,'lesson');
}
function shuffled(list){
 const a=list.slice();
 for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}
 return a;
}
function startQuiz(r){
 const group=r===undefined?kana:rows[r].kana;
 const questions=shuffled(group).slice(0,5).map(k=>{
 const choices=shuffled(group.filter(b=>b.romaji!==k.romaji&&!(['o','wo'].includes(k.romaji)&&['o','wo'].includes(b.romaji)))).slice(0,2);
 return {k,choices:shuffled([...choices,k])};
 });
 quiz={r,questions,n:0,score:0,submitted:''};quizStep();
}
function quizStep(){
 const {r,questions,n,score,submitted}=quiz,cur=questions[n];
 if(!cur){
 const next=nextKana(r===undefined?state.row:(r+1)%rows.length);
 modal('听音小测',`<div class="result"><div class="result-icon">${icon('headset',35)}</div>
 <h3>答对 ${score} / ${questions.length} 题</h3><p>${score===questions.length?'这一组全部答对了！':'点击下面的假名，重听需要复习的音。'}</p>
 <div class="review-list">${questions.filter(q=>q.missed).map(q=>`<button class="pill light sm" data-action="replay" data-id="${q.k.romaji}">${icon('sound',16)}${q.k[state.type]} · ${q.k.romaji}</button>`).join('')}</div>
 </div><div class="flex actions"><button class="pill outline" data-action="retry">再测一次</button><button class="pill" data-action="lesson" data-id="${next.romaji}">${r===undefined?'跟读练习':'学习下一行'}</button></div>`,'quiz');
 return;
 }
 const id=cur.k.romaji,ok=submitted===id;
 modal('听音小测',`<div class="split quiz-prompt"><h3>你听到了哪个假名？</h3><span>${n+1} / ${questions.length}</span></div>
 <button class="listen-btn sound-dot test-sound" aria-label="重听" data-action="replay" data-id="${id}">${icon('sound',34)}</button>
 <div class="options">${cur.choices.map(k=>`<button class="jp ${submitted?(k.romaji===id?'right':k.romaji===submitted?'wrong':''):''}" data-action="guess" data-id="${k.romaji}" lang="ja" ${submitted?'disabled':''}>${k[state.type]}</button>`).join('')}</div>
 <div class="quiz-foot">${submitted?`<div class="feedback ${ok?'good':'bad'}">${ok?'答对了！':'正确答案是 '}${cur.k[state.type]}（${id==='wo'?'读 o':id}）</div>
 <button class="pill sm" data-action="nextq">${n+1===questions.length?'查看结果':'下一题'}</button>`:'点击喇叭可以再听一次'}</div>`,'quiz');
 if(!submitted)playSound(id,$('.listen-btn',dialog));
}

function changeRow(n){
 state.row=(n+rows.length)%rows.length;state.lesson='';save();selected=null;display(true)
}
function selectSound(id,btn){
 selected=id;
 planner.learn(id,byId[id][state.type]);
 if(page==='kana'){
  document.querySelectorAll('.cell').forEach(b=>b.setAttribute('aria-pressed',b===btn));
  detail(byId[id]);
  history.replaceState(null,'','#kana/'+id);
  if($('#detail').getBoundingClientRect().bottom<=0)$('#detail').scrollIntoView();
  playSound(id,$('#detail .listen-btn'));
 }else{
  document.querySelectorAll('.kana-card').forEach(el=>el.classList.toggle('chosen',el.dataset.kana===selected));
  hint();
  playSound(id,btn);
 }
}
function bookmark(btn,id){
 if(state.stars.includes(id))state.stars=state.stars.filter(v=>v!==id);
 else state.stars.push(id);
 save();
 if(page==='saved'&&!dialog.open){display(true);notice(state.stars.includes(id)?'已收藏':'已移出收藏');return}
 const label=state.stars.includes(id)?'取消收藏':'收藏';
 document.querySelectorAll('.star[data-id="'+id+'"]').forEach(el=>{
  el.setAttribute('aria-pressed',state.stars.includes(id));
  el.title=label+el.dataset.name;el.setAttribute('aria-label',el.title);
 });
 if(!dialog.open)notice(state.stars.includes(id)?'已加入收藏':'已取消收藏');
}
function stepLesson(delta){
 const row=rows[byId[lessonKey].r].kana;
 const at=row.findIndex(c=>c.romaji===lessonKey);
 lesson(row[(at+delta+row.length)%row.length].romaji);
}
document.addEventListener('click',ev=>{
 const btn=ev.target.closest('button[data-action],a[data-action="rv-first"]');
 if(!btn||btn.disabled)return;
 const {action,id}=btn.dataset;
 if(action.startsWith('cin-')){cinema.act(action,btn);return}
 if(action.startsWith('sw-')){starter.act(action,btn);return}
 if(action.startsWith('life-')){daily.act(action,id,btn);return}
 if(action.startsWith('rv-')){planner.act(action,btn);return}
 if(action.startsWith('basics-')){primer.act(action,id,btn);return}
 switch(action){
 case 'history':progress();break;
 case 'settings':preferences();break;
 case 'close':dialog.close();break;
 case 'resume':resume();break;
 case 'scenetext':sceneText();break;
 case 'lesson':lesson(id);break;
 case 'prevlesson':stepLesson(-1);break;
 case 'nextlesson':stepLesson(1);break;
 case 'record':recordVoice();break;
 case 'compare':compareVoice();break;
 case 'know':mastered();break;
 case 'master':
  state.resume='kana';
  if(state.mastered.includes(id))state.mastered=state.mastered.filter(v=>v!==id);
  else{add(state.mastered,id);planner.learn(id,byId[id][state.type]);record()}
  save();display(true);break;
 case 'prevrow':changeRow(state.row-1);break;
 case 'nextrow':changeRow(state.row+1);break;
 case 'type':state.type=id;save();display(true);break;
 case 'star':bookmark(btn,id);break;
 case 'filter':filter=id;library();break;
 case 'collection':collection=id;filter='all';library();break;
 case 'all':
 case 'echo':reader?.start(action);break;
 case 'play-line':reader?.start('line',+id);break;
 case 'rate':reader?.changeRate();break;
 case 'stop-reader':reader?.stop();break;
 case 'skip-gap':reader?.skipGap();break;
 case 'collapse':selected=null;display(true);break;
 case 'sound':
 case 'listen':selectSound(id,btn);break;
 case 'word-audio':
  if(mic?.recorder?.state==='recording'){notice('录音结束后可以试听');break}
  playSample('assets/words/'+id+'.mp3',btn,state.kanaVoice==='gentle'?0.82:1,()=>{
   record();planner.learn('word:'+id);
  });
  break;
 case 'replay':playSound(id,btn);break;
 case 'quiz':startQuiz();break;
 case 'quizrow':startQuiz(+id);break;
 case 'guess':
  if(quiz.submitted)break;
  quiz.submitted=id;
  if(id===quiz.questions[quiz.n].k.romaji)quiz.score++;
  else quiz.questions[quiz.n].missed=true;
  quizStep();break;
 case 'retry':startQuiz(quiz.r);break;
 case 'nextq':quiz.n++;quiz.submitted='';quizStep();break;
 case 'speed':
  if(mic?.recorder?.state==='recording'){notice('录音结束后可以试听');break}
  state.kanaVoice=id;save();
  document.querySelectorAll('[data-action="speed"]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.id===id));
  playSound(btn.dataset.key,btn);
  break;
 case 'toggle':
  state[id]=!state[id];save();
  btn.setAttribute('aria-checked',state[id]);
  if(!dialog.open){
    if(id==='furigana'){$('.lines').classList.toggle('hide-ruby',!state[id]);$('.pattern-kana').hidden=!state[id]}
    else if(id==='roman'&&article?.clips)document.querySelectorAll('.lit-roman').forEach(el=>el.hidden=!state.roman);
    else if(id==='translate'){
     document.querySelectorAll('.zh').forEach(el=>el.hidden=!state.translate);
     document.querySelectorAll('[data-action="translate-line"]').forEach(el=>el.setAttribute('aria-expanded',state.translate));
    }else display(true);
  }
  break;
 case 'translate-line':{
  const line=btn.closest('.line'),zh=$('.zh',line);
  zh.hidden=!zh.hidden;line.querySelectorAll('[data-action="translate-line"]').forEach(el=>el.setAttribute('aria-expanded',!zh.hidden));break
 }
 case 'answer':
  answer=+id;
  if(answer===article.quiz.answer){add(state.read,article.id);planner.learn(article.id);record()}
  readTest();break;
 }
});
document.addEventListener('change',ev=>{if(ev.target.id==='rowSelect')changeRow(+ev.target.value)});
document.addEventListener('keydown',ev=>{
 if(!dialog.open||!dialog.classList.contains('lesson')||!$('.listen-btn',dialog))return;
 if(ev.key==='ArrowLeft'||ev.key==='ArrowRight'){ev.preventDefault();stepLesson(ev.key==='ArrowLeft'?-1:1)}
});
dialog.addEventListener('close',()=>{if(!dialog.open){if(dialog.contains($('#notice')))document.body.append($('#notice'));disposeRecording();stopAudio();
 if(dialog.classList.contains('rv-dialog'))return;
 if(page==='basics')primer.refresh();else display(true)}});
dialog.addEventListener('click',ev=>{if(ev.target===dialog)dialog.close()});
window.addEventListener('hashchange',()=>{display();if(page==='home')planner.prompt()});
display();
planner.prompt();
})();
