'use strict';
// Build every question from the card being studied. Written word examples use the
// original word recording. Only the 90 fully recorded phrases have sentence audio.
window.createDailyDrill=function({dialog,modal,shuffled,state,icon,record,planner,add,playSample,ruby}){
 let item,stage,questions,selected,solved;
 const written=form=>form.replace(/\[.*?\]/gu,'');
 const find=selector=>dialog.querySelector(selector);
 const action=name=>'data-action="life-quiz-'+name+'"';
 const blank='<span class="life-blank" aria-label="填空">？</span>';
 function choices(answer,pool){
  const unique=new Map();
  for(const other of shuffled(pool)){
   const key=written(other.form);
   if(key!==written(answer.form)&&other.zh!==answer.zh)unique.set(key,other);
  }
  return shuffled([answer,...[...unique.values()].slice(0,2)]);
 }
 function missing(t,list){
  if(t.example){
   const {form,zh}=t.example;
   return {target:t,options:choices(t,list),clue:zh,form,tip:t.zh};
  }
  if(t.terms.length===1){
   // A greeting is learned as one fixed expression. Hide one beat instead.
   const i=Math.floor(t.beats.length/2);
   const target={form:t.beats[i],zh:t.sounds.split(' ')[i]};
   const pool=list.flatMap(a=>a.beats.map((form,i)=>({form,zh:a.sounds.split(' ')[i]})))
    .filter(a=>a.form!=='っ'&&a.form!=='ー');
   return {target,options:choices(target,pool),clue:t.zh,form:t.beats.map((b,j)=>j===i?'~':b).join('')+t.jp.slice(-1),tip:target.zh};
  }
  const target=t.terms.find(p=>p.wordId)||t.terms.find(p=>p.length>1)||t.terms[0];
  const pool=list.flatMap(a=>a.terms).filter(p=>p.length>1&&!t.terms.some(u=>u.read===p.read));
  const form=t.terms.map(p=>p===target?'~':p.form).join('')+t.jp.slice(-1);
  return {target,options:choices(target,pool),clue:t.zh,form,tip:target.zh};
 }
 function start(t,list){
  item=t;
  stage=0;
  const pieces=t.terms?.length>1?t.terms:t.beats.map(form=>({form}));
  const tiles=shuffled(pieces);
  if(tiles.every((v,i)=>v.form===pieces[i].form))tiles.push(tiles.shift());
  questions=[
   {title:'听音选意思',target:t,options:choices(t,list)},
   {title:'补全这句话',...missing(t,list)},
   {title:pieces===t.terms?'把词连成句子':'按顺序拼读音',pieces,options:tiles,clue:t.zh}
  ];
  show();
  replay(false);
 }
 function replay(slow){
  const btn=find('[data-action="life-quiz-'+(slow?'slow':'play')+'"]');
  playSample(window.lifeAudioPath(item.audio),btn,slow ? 0.75 : 1,()=>record());
 }
 function show(){
  selected=[];solved=false;
  const q=questions[stage];
  const row=q.options.map((v,i)=>`<button ${action('pick')} data-id="${i}">${stage?'<span lang="ja">'+ruby(v.form)+'</span>':v.zh}</button>`).join('');
  modal('练一练　'+(stage+1)+' / 3',`
   <div class="life-quiz">
    <h3>${q.title}</h3>
    ${q.clue?`<p>${q.clue}</p>`:''}
    <div class="life-replay">
     <button ${action('play')}>${icon('sound',17)}${item.terms?'听整句':'听单词'}</button>
     <button ${action('slow')}>${icon('headset',16)}慢速听</button>
    </div>
    ${stage===1?`<div lang="ja" class="life-line">${ruby(q.form.replace('~',blank))}</div>`:''}
    ${stage===2?`<div class="life-order"><div lang="ja" class="life-line"></div><button ${action('undo')} disabled>撤回</button></div>`:''}
    <div class="life-picks ${stage===0?'life-hear':''}">${row}</div>
    <div class="life-result" role="status"></div>
    <div class="life-bottom">
     <button class="text-btn" ${action('hint')}>给我提示</button>
     <button class="pill sm" ${action('next')} disabled>${stage===2?'完成练习':'下一题'}${icon('next',15)}</button>
    </div>
   </div>`,'life-drill');
  if(stage===2)order();
  find('[data-action="life-quiz-play"]').focus({preventScroll:true});
 }
 function order(){
  const {pieces,options}=questions[stage];
  const line=selected.map(i=>ruby(options[i].form)).join('');
  const rest=pieces.slice(selected.length).map(()=>'<i></i>').join('');
  find('.life-line').innerHTML=line+rest+(pieces===item.terms?item.jp.slice(-1):'');
  find('[data-action="life-quiz-undo"]').disabled=!selected.length;
  dialog.querySelectorAll('.life-picks button').forEach((button,i)=>button.disabled=selected.includes(i));
 }
 function answer(){
  const q=questions[stage];
  return stage===2?q.pieces[selected.length]:q.target;
 }
 function pick(btn,i){
  const q=questions[stage],option=q.options[i],result=find('.life-result');
  if(option.form!==answer().form){
   result.textContent=stage===2?'听一听下一段，再选一次。':stage===1?written(option.form)+' 是「'+option.zh+'」，再想想。':'再听一遍，试试另一个意思。';
   btn.classList.add('miss');
   return;
  }
  if(stage===2){
   selected.push(i);
   order();
   result.textContent='';
   dialog.querySelectorAll('.miss').forEach(b=>b.classList.remove('miss'));
   if(selected.length<q.pieces.length)return;
  }else btn.classList.add('hit');
  solved=true;
  if(stage===1)find('.life-line').innerHTML=ruby(q.form.replace('~','<mark>'+q.target.form+'</mark>'));
  dialog.querySelectorAll('.life-picks button,[data-action="life-quiz-undo"]').forEach(b=>b.disabled=true);
  find('[data-action="life-quiz-hint"]').hidden=true;
  result.classList.add('correct');
  if(stage===2){
   add(state.dailyDone,item.id);record();planner.learn(item.id);
   result.innerHTML='三步都完成了！跟着录音再读一遍吧。'+planner.note(item.id);
   replay(false);
  }else result.innerHTML=stage===0?`答对了！<span lang="ja">${ruby(item.form)}</span>　${item.zh}`:'答对了！'+written(q.target.form)+' · '+q.tip;
  const next=find('[data-action="life-quiz-next"]');
  next.disabled=false;
  next.focus({preventScroll:true});
 }
 function act(actionName,id,btn){
  if(!dialog.open||!dialog.classList.contains('life-drill'))return;
  switch(actionName){
   case 'life-quiz-play':case 'life-quiz-slow':replay(actionName==='life-quiz-slow');break;
   case 'life-quiz-hint':
    if(!solved)find('.life-result').textContent=stage===0?'提示 · '+item.read:stage===1?'这里要填的是「'+questions[stage].tip+'」。':'下一个是「'+written(answer().form)+'」。';
    break;
   case 'life-quiz-pick':if(!solved)pick(btn,Number(id));break;
   case 'life-quiz-undo':if(!solved){selected.pop();order();find('.life-result').textContent=''}break;
   case 'life-quiz-next':
    if(!solved)return;
    if(stage===2)dialog.close();
    else{stage++;show()}
    break;
  }
 }
 return {start,act};
};
