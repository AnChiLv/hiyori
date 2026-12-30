'use strict';
// Lessons share the existing reading recordings and local study record.
window.createReference=function({main,units,unitById,byStory,state,icon,star,record,save,add,playSample,stopAudio,planner}){
 const chapters=['文字与发音','句子的骨架','常用助词','词尾与时态'];
 const clips=[
  ['station',0,'先找片假名写的人名「トム」，再找汉字「家」。'],
  ['walk',1,'「チュ」里有个小「ュ」，合起来读一拍。'],
  ['station',3,'听「ホッと」中间的停顿。片假名的小「ッ」也占一拍。'],
  ['cafe',1,'听「コーヒー」的两个长音。跟着念四拍，再接「を」。'],
  ['library',2,'听到「本を」先别急，句尾的「読んでいる」才说出正在做的动作。'],
  ['walk',4,'听结尾的「か」。这里用「ませんか」礼貌地邀请对方。'],
  ['bakery',0,'「パンの匂い」用「の」把面包和香味连在一起。'],
  ['bento',0,'当面问对方吃过饭没有，可以省略“你”。'],
  ['postcard',1,'「を」前面是「住所」，也就是请对方写下的内容。'],
  ['library',1,'「に」跟在「長椅子」后，标出汤姆坐下的位置。'],
  ['walk',2,'「こんなところに」指池塘所在的地方，和「池がある」搭配。'],
  ['seaside',0,'「海まで」把海边标成散步的终点，试着听出「まで」。'],
  ['umbrella',2,'听结尾的「ました」，雨已经开始下了。'],
  ['seaside',2,'「きれい」后面接「夕陽」，中间要用「な」。'],
  ['bento',2,'听「もの」后面的「ある」。这里用的是「あります」的普通体。'],
  ['postcard',2,'把「書く」变成「書いて」，再接上「ください」。']
 ];
 const $=s=>main.querySelector(s);
 const pos=t=>units.indexOf(t);
 const number=t=>String(pos(t)+1).padStart(2,'0');
 const group=g=>units.slice(4*g,4*g+4);
 const done=t=>state.passed.includes(t.id);
 const current=()=>{
   const last=unitById[state.lastUnit];
   if(last&&!done(last))return last;
   const start=last?pos(last)+1:0;
   return [...units.slice(start),...units.slice(0,start)].find(t=>!done(t))||units[0];
 };
 const resumeIn=g=>group(g).includes(current())?current():group(g).find(t=>!done(t))||group(g)[0];
 const count=g=>group(g).filter(done).length;
 const lessonURL=t=>'#basics/'+t.id+'/notes';
 const scene=g=>`<span aria-hidden="true" class="season"><span class="atlas" style="--x:${g*100/3}%;--y:100%"></span></span>`;
 const dots=g=>`<div class="unit-meter" aria-label="已完成 ${count(g)} 课，共 4 课">${group(g).map(t=>`<i class="${done(t)?'filled':''}"></i>`).join('')}</div>`;
 let active=null,part=0,step=0,answer=null,review=false;
 function homeUnits(){
  return `<div class="home-units">${chapters.map((name,g)=>`<a class="unit-cover" href="${lessonURL(resumeIn(g))}" aria-label="${name}，学习${resumeIn(g).label}">
    ${scene(g)}<div><h3>${name}</h3><p>${count(g)?'已学 '+count(g)+' / 4 课':'第 '+(g*4+1)+'–'+(g*4+4)+' 课'}</p></div></a>`).join('')}</div>`;
 }
 function row(t,compact=false){
  const highlight=compact?t===active:current()===t&&!done(t);
  return `<a class="unit-link ${highlight?'next-unit':''}" href="${lessonURL(t)}" ${compact&&active===t?'aria-current="page"':''}>
    <span class="course-no">${number(t)}</span><span>${compact?t.label:t.title}</span>
    ${done(t)?`<span class="complete" aria-label="已学完">${icon('check',17)}</span>`:highlight&&!active?`<small>${state.lastUnit?'继续':'开始'}</small>`:''}</a>`;
 }
 function saved(list){
  return `<section class="block"><div class="bar"><h2 class="heading">进阶讲义</h2></div><div class="primer-saved">${list.map(t=>`<div class="unit-marked">${row(t)}${star(t.id,t.label,'static-star')}</div>`).join('')}</div></section>`;
 }
 // A single verb demonstrates both word order and the four polite forms.
 let past=false,negative=false;
 function trial(){
  const buttons=(kind,labels,on)=>`<div class="segments" role="group" aria-label="${kind==='time'?'时间':'肯定或否定'}">
   ${labels.map((label,i)=>`<button data-action="basics-${kind}" data-id="${i}" aria-pressed="${on===!!i}">${label}</button>`).join('')}</div>`;
  const form=Number(past)*2+Number(negative);
  const [cn,tail,cue]=[
    ['读','ます','说平时的习惯，用「読みます」。同一种形式也能说将来的安排。'],
    ['不读','ません','中文在动词前加“不”，日语把句尾的「ます」换成「ません」。'],
    ['读了','ました','中文这里用“了”表示动作已经完成。日语把「ます」换成「ました」，说过去读过。'],
    ['没读','ませんでした','中文说“没读”，日语在否定的「ません」后面接「でした」，表示过去没做。']
  ][form];
  const box=$('#trial');
  box.innerHTML=`<div class="trial-pair" aria-live="polite">
    <div><small>中文</small><span>我</span><em>${cn}</em><span>书。</span></div>
    <div lang="ja"><small lang="zh-CN">日语</small><span>私<b>は</b></span><span>本<b>を</b></span><em>読み${tail}。</em></div>
    <p lang="ja">わたしわ　ほんお　よみ${tail}。</p>
   </div>
   <div class="trial-tools"><div>${buttons('time',['平时','过去'],past)}${buttons('polarity',['肯定','否定'],negative)}</div>
   <p>${cue}</p><p>「は」提示话题，“读”的对象后面加「を」。两个助词都跟在名词后。</p></div>`;
 }
 function contents(){
  return `<div class="page-top directory-title"><div>
   <a class="back" href="#basics">${icon("prev",17)}零基础小课</a><h1 class="heading">进阶讲义</h1>
   <p>中文说“我读书”，日语常按“我、书、读”的顺序说。<button class="lab-open" data-action="basics-demo" aria-controls="trial" aria-expanded="false">试着变一句 ${icon('down',16)}</button></p></div>
   <div class="directory-start"><span>已学 ${state.passed.length} / ${units.length} 课</span><a class="pill" href="${lessonURL(current())}">${units.every(done)?'从头复习':state.lastUnit?'继续学习':'开始第一课'}</a></div>
   </div>
   <section id="trial" aria-label="中日语序与词尾对照" hidden></section>
   <div class="chapters">${chapters.map((name,g)=>`<section class="unit-panel">
    <a href="${lessonURL(resumeIn(g))}" class="unit-cover">${scene(g)}<div><h2>${name}</h2>${dots(g)}</div></a>
    <div class="unit-list">${group(g).map(t=>row(t)).join('')}</div></section>`).join('')}</div>
   <p class="directory-note">每课有一句可以拆开的日语、两句对照例句和两道练习。答对两题就能学完一课。读音栏把助词「は、へ、を」按实际发音标作「わ、え、お」。</p>
   <details class="credits study-references"><summary>课程参考资料</summary>
    <p>文字和句型参考日本国际交流基金《いろどり》的 <a href="https://www.irodori.jpf.go.jp/assets/data/Kana_all.pdf" target="_blank" rel="noopener">假名入门</a> 与 <a href="https://www.irodori.jpf.go.jp/assets/data/Grammar_all.pdf" target="_blank" rel="noopener">文法笔记</a>。节拍和助词用法参考东京外国语大学的 <a href="https://www.coelang.tufs.ac.jp/mt/ja/pmod/practical/01-10-01.php" target="_blank" rel="noopener">发音模块</a> 与 <a href="https://www.coelang.tufs.ac.jp/mt/ja/gmod/contents/explanation/053.html" target="_blank" rel="noopener">语法模块</a>。</p>
   </details>`;
 }
 function sidebar(t){
  const g=Math.floor(pos(t)/4);
  return `<div class="unit-panel"><div class="unit-cover">${scene(g)}<div><h2>${chapters[g]}</h2>${dots(g)}</div></div>
   <div class="unit-list">${group(g).map(l=>row(l,true)).join('')}</div></div>`;
 }
 function recording(t){
  const [key,n,note]=clips[pos(t)],story=byStory['voice-'+key],line=story.sentences[n],credit=story.credits[n];
  const link=(ref,str)=>`<a target="_blank" rel="noopener noreferrer" href="${ref}">${str}</a>`;
  return `<section class="excerpt">
   <div class="split"><h2>在短文里听</h2><a href="#reading/${story.id}">${story.titleZh}</a></div>
   <button data-action="basics-listen" class="excerpt-clip" aria-label="听真人例句，${line.parts.map(a=>a[0]).join('')}">
    <span>${icon('sound',19)}</span><span lang="ja">${line.parts.map(([v,f])=>f?`<ruby>${v}<rt>${f}</rt></ruby>`:v).join('')}</span>
   </button>
   <p>${line.zh}</p><p>${note}</p>
   <details class="credits"><summary>原句与录音来源</summary><p>Tatoeba 原句由 ${link(credit.page,credit.author)} 提供，采用 ${link('https://creativecommons.org/licenses/by/2.0/fr/','CC BY 2.0 FR')}。${link(credit.audioAttribution,credit.speaker)} 的${link(credit.url,'录音')}采用 ${link('https://creativecommons.org/licenses/by-nc/4.0/','CC BY-NC 4.0')}，仅限非商业使用。已调整静音和音量并转码，另加注音、译文和讲解。</p></details>
  </section>`;
 }
 function inspect(t){
  const [,,label,note]=t.parts[part];
  return `<span class="part-badge">${label}</span><span>${note}</span>`;
 }
 function page(t){
  const g=Math.floor(pos(t)/4);
  return `<div class="primer-top split"><a class="back" href="#basics/notes">${icon('prev',17)}讲义目录</a><span>第 ${pos(t)+1} / ${units.length} 课</span></div>
   <div class="primer-layout">
   <article class="unit-page">
    <div class="lesson-kicker">${chapters[g]}<i></i>${t.label}</div>
    ${star(t.id,t.label)}
    <h1>${t.title}</h1><p class="intro-text">${t.lead}</p>
    <section class="parts-card">
     <div class="split"><h2>拆开看</h2><span>点选句子里的词，查看用法</span></div>
     <div class="parts" role="group" aria-label="分词讲解">${t.parts.map(([base,read,label],i)=>`<button data-action="basics-part" data-id="${i}" aria-controls="part-desc" aria-pressed="${part===i}">
       <span lang="ja">${read}</span><strong lang="ja">${base}</strong></button>`).join('')}</div>
     <p class="main-zh">${t.zh}</p>
     <div id="part-desc" aria-live="polite">${inspect(t)}</div>
    </section>
    <div class="grammar-rules">${t.rules.map(([name,text])=>`<section><h2>${name}</h2><p>${text}</p></section>`).join('')}</div>
    <section class="paired"><h2>对照例句</h2>
     ${t.examples.map(([text,sound,zh])=>`<div class="parallel-line"><div lang="ja">${text}<p>${sound}</p></div><span>${zh}</span></div>`).join('')}
    </section>
    <section class="practice" id="practice" aria-label="随堂练习" tabindex="-1"></section>
   </article>
   <aside class="primer-side"><div class="current-list">${sidebar(t)}</div>${recording(t)}</aside></div>`;
 }
 function practice(focus=false){
  const box=$('#practice');
  if(!box)return;
  const t=active,q=t.questions[step],correct=answer===q.answer,attempted=answer!==null;
  const complete=done(t)&&(!review||step===1&&correct),next=units[pos(t)+1];
  const onward=next&&!done(next)?next:units.every(done)?null:current();
  let body=`<div class="split"><h2>随堂练习</h2><span>${complete?'已完成':(step+1)+' / 2'}</span></div>`;
  if(!complete||step===1&&correct)body+=`<p class="prompt">${q.q}</p>
    <div class="answers">${q.choices.map((opt,i)=>`<button class="option ${opt.length>7?'long-answer ':''}${answer===i?correct?'right':'wrong':''}" data-action="basics-choice" data-id="${i}" ${correct?'disabled':''}><span>${opt}</span>${answer===i?icon(correct?'check':'close',18):''}</button>`).join('')}</div>
    <div aria-live="polite" class="practice-response">${attempted?`<div class="feedback ${correct?'good':'bad'}"><b>${correct?'答对了':'再想一想'}</b>${q.why}</div>`:''}
     ${correct&&!complete?'<button class="pill sm" data-action="basics-next">下一题</button>':''}</div>`;
  if(complete){
   body+=`<div class="finish-primer"><p>${icon('check',19)}${!onward?'已学完全部 16 课':`本课已完成，共学完 ${state.passed.length} 课`}</p>
       <div><button class="text-btn" data-action="basics-reset">重新练习</button>
       <a class="pill sm" href="${onward?lessonURL(onward):'#reading'}">${onward?'学习第 '+(pos(onward)+1)+' 课':'去读短文'}</a></div></div>`;
  }
  box.innerHTML=body+(complete?planner.note(t.id):'');
  if(focus){
   box.focus({preventScroll:true});
   box.scrollIntoView({block:'nearest',behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'instant':'smooth'});
  }
 }
 function act(action,id,btn){
  if(action==='basics-demo'){
   const box=$('#trial');
   if(box.hidden){past=negative=false;trial()}
   box.hidden=!box.hidden;
   btn.setAttribute('aria-expanded',!box.hidden);
   if(!box.hidden)box.scrollIntoView({block:'nearest'});
   return;
  }
  if(action==='basics-time'||action==='basics-polarity'){
   if(action==='basics-time')past=!!+id;else negative=!!+id;
   trial();record();
   $('#trial [data-action="'+action+'"][data-id="'+id+'"]').focus({preventScroll:true});
   return;
  }
  if(!active)return;
  if(action==='basics-part'){
   part=+id;
   main.querySelectorAll('[data-action="basics-part"]').forEach(b=>b.setAttribute('aria-pressed',b===btn));
   $('#part-desc').innerHTML=inspect(active);
   record();
  }else if(action==='basics-listen'){
   if(btn.classList.contains('playing')){stopAudio();return}
   const [key,n]=clips[pos(active)];
   playSample(window.NARRATION['voice-'+key][n],btn,state.readingRate,()=>record());
  }else if(action==='basics-choice'){
   const q=active.questions[step];
   if(answer===q.answer)return;
   answer=+id;
   if(answer===q.answer){
    add(step===0?state.firstPass:state.passed,active.id);
    if(step===1)planner.learn(active.id);
    $('.current-list').innerHTML=sidebar(active);
   }
   record();practice();
   const line=$('.finish-primer')||$('.practice-response');
   if(line.getBoundingClientRect().bottom>innerHeight-85)line.scrollIntoView({block:'nearest'});
   if(answer===q.answer)$('#practice .pill')?.focus({preventScroll:true});
   else $('#practice [data-id="'+id+'"]')?.focus({preventScroll:true});
  }else if(action==='basics-next'){
   step=1;answer=null;practice(true);
  }else if(action==='basics-reset'){
   review=true;step=0;answer=null;practice(true);
  }
 }
 function render(id,keep=false){
  if(!keep||active?.id!==id){
   active=unitById[id]||null;
   step=active&&state.firstPass.includes(id)&&!done(active)?1:0;
   review=false;part=0;answer=null;
  }
  if(!active){main.innerHTML=contents();return}
  state.lastUnit=active.id;state.resume='basics';save();
  main.innerHTML=page(active);
  practice();
 }
 function refresh(){
  if(!active){render(null);return}
  const saved=state.stars.includes(active.id);
  $('.unit-page>.star')?.setAttribute('aria-pressed',saved);
 }
 return {current,homeUnits,saved,act,render,refresh};
};

