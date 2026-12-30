'use strict';
window.createReview=function({steps,units,kana,stories,state,icon,modal,dialog,record,notice,play,source,shuffled,isBusy,wordReading}){
 const {day,label,valid,defaults,parse,due,rate,shouldPrompt}=window.reviewCalendar;
 const key='hiyori.review.v1',limit=5;
 const cards=new Map(),aliases=new Map();
 const tag=(jp)=>'jp:'+jp;
 function register(id,card){
  if(!cards.has(id))cards.set(id,card);
  return id;
 }
 // A study item can also appear in a reading, a small lesson and the kana chart.
 for(const t of steps){
  const [jp,read,zh,audio]=t.model;
  const isSound=!!window.SOUNDS[audio];
  aliases.set(t.id,register(tag(jp),{jp,read,zh,audio,kind:isSound?'假名':'小课',sound:isSound}));
 }
 for(const k of kana){
  const id=register(tag(k.h),{jp:k.h,read:k.romaji==='wo'?'o':k.romaji,zh:k.tip,audio:k.romaji,kind:'假名',sound:true});
  aliases.set(k.romaji,id);
  for(const {jp,read,sounds,zh,clip} of k.words){
   const audio='word:'+clip;
   aliases.set(audio,register(tag(jp),{jp,read,sounds,zh,audio,kind:k.h==='を'?'短语':'词汇'}));
  }
  register(tag(k.k),{jp:k.k,read:k.romaji==='wo'?'o':k.romaji,zh:k.tip,audio:k.romaji,kind:'假名',sound:true});
 }
 for(const scene of window.DAILY_SCENES){
  scene.items.forEach(({jp,read,sounds,zh,audio,id,terms})=>{
   aliases.set(id,register(tag(jp),{jp,read,sounds,zh,audio,terms,kind:terms?'短句':'词汇'}));
  });
 }
 // Each role has its own recording, even if a phrase is also in the daily set.
 for(const c of window.CINEMA){
  const {jp,read,zh}=c.focusLine;
  aliases.set(c.id,register('scene:'+c.id,{jp,read,zh,audio:c.id,kind:'影视'}));
 }
 for(const group of window.STARTER_GROUPS){
  for(const {jp,read,sounds,zh,audio} of group.words){
   aliases.set(audio,register(tag(jp),{jp,read,sounds,zh,audio,kind:'词汇'}));
  }
 }
 for(const t of units){
  aliases.set(t.id,register('grammar:'+t.id,{jp:t.parts.map(p=>p[0]).join(''),read:t.parts.map(p=>p[1]).join(' '),zh:t.zh,kind:'语法',questions:t.questions}));
 }
 for(const story of stories){
  const p=story.phrase||window.PHRASES[story.id];
  const n=story.sentences.findIndex(s=>s.parts.map(a=>a[0]).join('')===p.jp);
  aliases.set(story.id,register(tag(p.jp),{jp:p.jp,read:p.kana,zh:p.zh,kind:story.clips?'文学':'短文',audio:story.clips?story.id:story.theme&&n>=0?story.theme+':'+n:null}));
  for(const w of story.words){
   register(tag(w.jp),{jp:w.jp,read:w.kana,zh:w.zh,kind:'词汇',audio:{'コーヒー':'coffee','一休み':'break'}[w.jp]});
  }
 }
 let plan,temporary=false,session=null;
 function read(){
  if(temporary)return;
  let raw=null;
  try{raw=localStorage.getItem(key)}catch{temporary=true}
  try{
   const data=JSON.parse(raw);
   plan=parse(data,id=>cards.has(id));
   // Only keep cards that can still be studied on this site.
   if(data?.entries&&Object.keys(data.entries).some(id=>!cards.has(id)))persist();
  }catch{plan=parse(null,id=>cards.has(id))}
  // Older versions saved completions, but no per-item dates. Start these once today.
  if(!raw){
   for(const id of [...state.smallDone,...state.mastered,...state.passed,...state.read,...state.cinemaDone])enroll(aliases.get(id));
   persist();
  }
 }
 function persist(){
  if(!temporary)try{localStorage.setItem(key,JSON.stringify(plan))}catch{temporary=true}
 }
 function enroll(id){
  if(!cards.has(id)||plan.entries[id])return false;
  plan.entries[id]={round:0,last:day(),retry:false};return true;
 }
 read();
 const when=e=>due(e,plan.days);
 const list=()=>Object.keys(plan.entries).sort((a,b)=>when(plan.entries[a])-when(plan.entries[b]));
 const ready=()=>list().filter(id=>when(plan.entries[id])<=day());
 const upcoming=()=>list().filter(id=>when(plan.entries[id])>day()&&plan.entries[id].round<3);
 function learn(id,letter){
  read();
  const k=letter?tag(letter):aliases.get(id);
  if(enroll(k)){persist();refresh()}
 }
 function dueText(e){
  if(e.round===3)return '已完成三轮';
  if(when(e)<=day())return '今天复习';
  return label(when(e))+'复习';
 }
 function note(id){
  const entry=plan.entries[aliases.get(id)];
  return entry?`<button class="rv-note" data-action="rv-plan" data-lesson="${id}">${icon('history',15)}${dueText(entry)} · 查看计划</button>`:'';
 }
 const action=(name,text,cls='')=>`<button data-action="rv-${name}" class="${cls}">${text}</button>`;
 function home(){
  const row=document.querySelector('#rv-home');if(!row)return;
  const ids=ready(),soon=upcoming(),n=Object.keys(plan.entries).length;
  const sub=ids.length?'今天有 '+ids.length+' 项待复习':soon.length?'下次复习 · '+label(when(plan.entries[soon[0]])):n?'三轮已完成':'学完第一节，自动安排复习';
  row.innerHTML=`<div>${icon('history',20)}<strong>复习巩固</strong><span>${sub}</span></div>
  ${action(ids.length?'start':'plan',(ids.length?'开始复习':'查看计划')+icon('next',15))}`;
 }
 function entry(){
  const n=ready().length;
  return action('plan',icon('repeat',18)+'复习计划<span>'+(n?n+' 项待复习':'查看')+icon('next',15)+'</span>','rv-entry');
 }
 function refresh(){
  home();
  document.querySelectorAll('.rv-note').forEach(btn=>{
   const entry=plan.entries[aliases.get(btn.dataset.lesson)];
   if(entry)btn.innerHTML=icon('history',15)+dueText(entry)+' · 查看计划';
  });
  document.querySelectorAll('[data-action="rv-word"]').forEach(btn=>{
   const word=btn.closest('.word-line').querySelector('b').textContent;
   const e=plan.entries[tag(word)];
   btn.setAttribute('aria-pressed',String(!!e));
   btn.title=e?word+' · '+dueText(e)+'，查看计划':'加入复习 · '+word;
   btn.setAttribute('aria-label',btn.title);
   btn.innerHTML=e?icon('check',17):'+';
  });
 }
 function word(w){
  return `<button data-action="rv-word" class="rv-word" aria-label="加入复习 · ${w.jp}">+</button>`;
 }
 function addWord(btn){
  const name=btn.closest('.word-line').querySelector('b').textContent;
  read();
  if(enroll(tag(name))){
   persist();refresh();notice('已加入复习，'+dueText(plan.entries[tag(name)]));
  }else openPlan();
 }
 function show(title,body,subclass=''){
  modal(title,body,'rv-dialog '+subclass);
  dialog.querySelector('[data-focus]')?.focus({preventScroll:true});
 }
 const banner=()=>temporary?'<p class="rv-warning">当前浏览器无法保存记录，关闭网页后复习计划会丢失。</p>':'';
 const batchLabel=n=>n>limit?'先复习 '+limit+' 项':'开始复习';
 function prompt(){
  read();refresh();
  if(document.hidden||dialog.open||isBusy()||!shouldPrompt(plan))return;
  const ids=ready(),n=ids.length;
  const preview=ids.slice(0,3).map(id=>cards.get(id).jp).filter(jp=>jp.length<=7);
  plan.shown=day();persist();
  show('今日复习',`<div class="rv-welcome">
    <div class="rv-scene"><span class="atlas" style="--x:0%;--y:100%"></span></div>
    <h3>今天复习 ${n} 项</h3>
    <p>${preview.length?'还记得 '+preview.map(jp=>'「'+jp+'」').join('、')+' 吗？':'先回想一下学过的内容，再看答案。'}</p>
    </div><div class="rv-actions">${action('later','今天先跳过','pill outline')}${action('start',batchLabel(n),'pill')}</div>
    ${action('settings','调整提醒时间','rv-link')}`,'rv-reminder');
 }
 function timetable(days){
  return `<ol class="rv-timeline">${days.map((d,i)=>`<li><span>第 ${i+1} 轮</span><strong>${d} 天后</strong></li>`).join('')}</ol>`;
 }
 function openPlan(){
  read();const now=ready(),soon=upcoming(),ids=list(),complete=ids.length-now.length-soon.length;
  const heading=now.length?'今天还剩 '+now.length+' 项':soon.length?'下次复习 · '+label(when(plan.entries[soon[0]])):ids.length?'已完成全部三轮':'从一个音开始';
  const line=id=>{
   const e=plan.entries[id],c=cards.get(id);
   return `<div class="rv-line"><div><strong lang="ja">${c.jp}</strong><small>${c.kind} · ${e.round} / 3 轮${e.retry?' · 再练一次':''}</small></div><span>${e.round===3?'已完成':when(e)<=day()?'待复习':label(when(e))}</span></div>`;
  };
  const section=(title,arr,open)=>arr.length?`<details ${open?'open':''} class="rv-group"><summary>${title} · ${arr.length}</summary>${arr.map(line).join('')}</details>`:'';
  show('复习计划',`<div class="rv-summary">
    <h3>${heading}</h3>
    <p>${ids.length?`共 ${ids.length} 项，${complete} 项已完成三轮`:'小课、进阶讲义和短文答对小测后自动加入。点读或记住假名也会加入。'}</p>
    ${now.length?action('start',batchLabel(now.length),'pill wide'):ids.length?action('practice','随手练习 · 不计轮次','pill light wide'):'<a href="#basics/first-a" data-action="rv-first" class="pill wide">从第一节开始</a>'}
   </div>${banner()}
   ${action('settings','复习与提醒设置<span>'+icon('next',15)+'</span>','rv-entry')}
   ${!ids.length?timetable(plan.days)+'<p class="rv-caption">按时复习时，从学完当天算起。也可以点短文重点词汇旁的「＋」，单独复习某个词。</p>':''}
   ${section('今天',now,true)}${section('接下来',soon,!now.length)}${section('已完成',ids.filter(id=>plan.entries[id].round===3),false)}
   ${ids.length?'<p class="rv-caption">每天每项最多记一轮。复习进度保存在此浏览器。</p>':''}`,'rv-plan');
 }
 function settings(){
  read();
  show('复习与提醒',`
   <form id="rv-form">
   <label class="rv-setting"><span>回到网站时提醒</span><input name="enabled" type="checkbox" ${plan.enabled?'checked':''}></label>
   <label class="rv-setting"><span>每天最早提醒时间</span><input name="after" type="time" value="${plan.after}" ${plan.enabled?'':'disabled'} required></label>
   <p class="rv-caption">有复习任务时，过了这个时间，第一次回到网站就会提醒。每天最多一次。选 00:00 即当天首次进入。</p>
   <h3>学完后第几天复习？</h3>
   <div class="rv-days">${plan.days.map((n,i)=>`<label>第 ${i+1} 轮<span><input name="days" type="number" inputmode="numeric" value="${n}" min="1" max="365" required>天</span></label>`).join('')}</div>
   <p class="rv-caption">从学习当天算起，天数要依次增加。修改后会更新未完成的计划。错过时，下一轮从实际复习日开始算。没记住的明天再练。</p>
   <p role="alert" id="rv-error"></p>${banner()}
   <div class="rv-actions"><button type="button" class="rv-link" data-action="rv-defaults">恢复默认</button><button type="submit" class="pill">保存设置</button></div>
   </form>`,'rv-settings');
 }
 dialog.addEventListener('change',event=>{
  const form=event.target.closest('#rv-form');
  if(form)form.elements.after.disabled=!form.elements.enabled.checked;
 });
 dialog.addEventListener('submit',event=>{
  const f=event.target;if(f.id!=='rv-form')return;
  event.preventDefault();
  const days=Array.from(f.elements.days,input=>Number(input.value));
  if(!valid(days)){
   f.querySelector('#rv-error').textContent='请按从小到大的顺序，填入三个不同的天数。';return;
  }
  read();Object.assign(plan,{days,enabled:f.elements.enabled.checked,after:f.elements.after.value||'00:00'});
  persist();refresh();openPlan();notice(temporary?'设置仅本次有效':'复习设置已保存');
 });
 function start(practice=false){
  read();
  const ids=(practice?shuffled(list()):ready()).slice(0,limit);
  if(!ids.length){openPlan();return}
  if(!practice){plan.shown=day();persist()}
  session={practice,ids,index:0,known:0,missed:0};
  card(false);
 }
 function answerReading(c){
  if(!c.terms)return c.sounds&&state.roman?wordReading(c.read,c.sounds):c.read;
  const labels=c.sounds.split(' ');
  const terms=c.terms.map(({read,zh,start,length})=>{
   const sounds=labels.slice(start,start+length).join(' ');
   return `<span class="life-term">${wordReading(read,sounds)}<span class="life-meaning">${zh}</span></span>`;
  });
  return `<span class="life-review">${terms.join('')}</span>`;
 }
 function card(reveal){
  const {practice,index,ids}=session,id=ids[index],c=cards.get(id),e=plan.entries[id];
  if(!e){openPlan();return}
  const round=e.round;
  const q=c.questions?.[round%2];
  const listen=round===2&&!!c.audio;
  const reverse=round===1&&!c.sound&&!q;
  const question=q?q.q:listen?(c.sound?'点一下发音，跟着读一遍。':c.kind==='影视'?'先听原声，想想是什么意思。':'先听录音，想想是什么意思。'):reverse?'用日语怎么说？':c.sound?'这个字怎么读？':'先读一遍，想想是什么意思。';
  const front=q||listen?'':reverse?c.zh:c.jp;
  const reading=reveal?answerReading(c):c.read;
  const answer=q?q.choices[q.answer]:reverse||listen?c.jp:reading;
  const detail=q?q.why:reverse?reading:listen?reading+(c.sounds?'<br>':' · ')+c.zh:c.zh;
  const next=round===2?'完成三轮':(plan.days[round+1]-plan.days[round])+' 天后';
  const progress=practice?'自由练习':`${c.kind} · 第 ${round+1} / 3 轮`;
  const audio=c.audio?'<div class="rv-listen">'+action('listen',icon('sound',18)+(c.kind==='影视'?'听原声':'听发音'))+action('slow',icon('wave',17)+'慢慢听')+'</div>':'';
  show(practice?'随手练习':'今日复习',`
    <div class="rv-meta"><span>${progress}</span><span>${index+1} / ${ids.length}</span></div>
    <div class="rv-meter"><span style="width:${100*(index+1)/ids.length}%"></span></div>
    <div class="rv-card">
     <p class="${q?'rv-ask':''}">${question}</p>
     ${q&&!reveal?`<ol class="rv-options">${q.choices.map(opt=>`<li>${opt}</li>`).join('')}</ol>`:''}
     ${listen&&!reveal?`<button class="rv-ear" aria-label="听示范" data-action="rv-slow">${icon('headset',33)}</button>`:''}
     ${front?`<div lang="${reverse?'zh-CN':'ja'}" class="rv-face ${front.length>5?'rv-long':''}">${front}</div>`:''}
     ${reveal?`<div class="rv-answer"><strong>${answer}</strong><p>${detail}</p></div>`:''}
     ${audio}
    </div>
    ${!reveal?'<button data-focus data-action="rv-answer" class="pill wide">看答案</button>':practice?action('advance',index+1===ids.length?'结束练习':'下一项','pill wide'):
    `<div class="rv-actions">${action('miss','还不熟<small>明天再练</small>','pill outline')}${action('known','记得<small>'+next+'</small>','pill')}</div>`}
    ${practice?'<p class="rv-caption">不会改变原来的复习时间。</p>':''}
    ${c.audio?source(c.audio):''}`, 'rv-session');
  session.revealed=reveal;
 }
 function advance(actionName){
  if(!session?.revealed)return;
  const {practice,ids,index}=session;
  const id=ids[index];
  if(!practice){
   read();const e=plan.entries[id],ok=actionName==='rv-known';
   if(e&&rate(e,plan.days,ok)){
    persist();record();refresh();
    if(ok)session.known++;else session.missed++;
   }
  }
  session.index++;
  if(session.index<ids.length){card(false);return}
  const {known,missed}=session;session=null;
  if(practice){openPlan();return}
  const left=ready().length,soon=upcoming();
  show('本组完成',`<div class="rv-finished">
   <div class="result-icon">${icon('check',32)}</div><h3>${known} 项记得${missed?'，'+missed+' 项明天再练':''}</h3>
   <p>${left?'今天还有 '+left+' 项，分几次复习也可以。':soon.length?'今天的复习已完成。下次复习在'+label(when(plan.entries[soon[0]]))+'。':'所有内容都完成了三轮复习。'}</p></div>
   <div class="rv-actions">${left?action('later','稍后再练','pill outline')+action('start','继续复习','pill'):action('plan','查看计划','pill outline')+action('later','完成','pill')}</div>`);
 }
 function act(name,btn){
  switch(name){
   case 'rv-word':addWord(btn);break;
   case 'rv-settings':settings();break;
   case 'rv-plan':openPlan();break;
   case 'rv-first':case 'rv-later':dialog.close();break;
   case 'rv-start':start();break;
   case 'rv-practice':start(true);break;
   case 'rv-answer':card(true);break;
   case 'rv-slow':case 'rv-listen':play(cards.get(session.ids[session.index]).audio,name==='rv-slow',btn);break;
   case 'rv-miss':case 'rv-known':case 'rv-advance':advance(name);break;
   case 'rv-defaults':{
    const f=dialog.querySelector('#rv-form');
    Array.from(f.elements.days).forEach((input,i)=>input.value=defaults[i]);
    f.elements.enabled.checked=true;f.elements.after.disabled=false;f.elements.after.value='00:00';
    f.querySelector('#rv-error').textContent='';break;
   }
  }
 }
 function onReturn(){if(!document.hidden)prompt()}
 window.addEventListener('pageshow',onReturn);
 window.addEventListener('focus',onReturn);
 document.addEventListener('visibilitychange',onReturn);
 window.addEventListener('storage',e=>{if(e.key===key){read();refresh()}});
 dialog.addEventListener('close',()=>{if(!dialog.open&&dialog.classList.contains('rv-dialog')){session=null;refresh()}});
 return {learn,note,entry,word,act,prompt,refresh};
};
