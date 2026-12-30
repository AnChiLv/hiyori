// A day means a calendar date on the learner's device, even through DST.
window.reviewCalendar=(()=>{
 const DAY=86400000, defaults=[1,3,7];
 const day=(date=new Date())=>Date.UTC(date.getFullYear(),date.getMonth(),date.getDate())/DAY;
 const label=(n,today=day())=>{
  if(n===today)return '今天';
  if(n===today+1)return '明天';
  if(n===today+2)return '后天';
  const date=new Date(n*DAY);
  return (date.getUTCFullYear()!==new Date(today*DAY).getUTCFullYear()?date.getUTCFullYear()+' 年 ':'')+
   (date.getUTCMonth()+1)+' 月 '+date.getUTCDate()+' 日';
 };
 const valid=days=>Array.isArray(days)&&days.length===3&&days.every((n,i)=>Number.isInteger(n)&&n>(days[i-1]||0)&&n<=365);
 function parse(data,exists){
  const entries={};
  for(const [id,entry] of Object.entries(data?.entries||{})){
   if(!exists(id)||!Number.isInteger(entry?.round)||entry.round<0||entry.round>3||
      !Number.isSafeInteger(entry.last)||Math.abs(entry.last)>1000000)continue;
   entries[id]={round:entry.round,last:entry.last,retry:entry.retry===true};
  }
  return {entries,days:valid(data?.days)?data.days:defaults.slice(),enabled:data?.enabled!==false,
    after:typeof data?.after==='string'&&/^([01]\d|2[0-3]):[0-5]\d$/.test(data.after)?data.after:'00:00',
    shown:Number.isInteger(data?.shown)?data.shown:null};
 }
 // The configured values are cumulative target days. Anchor each new interval
 // to the date actually reviewed, never count multiple rounds on one day.
 function due(e,days){
  if(e.round===3)return Infinity;
  return e.last+(e.retry?1:days[e.round]-(days[e.round-1]||0));
 }
 function rate(e,days,remembered,today=day()){
  if(due(e,days)>today)return false;
  if(remembered)e.round++;
  e.last=today;e.retry=!remembered;
  return true;
 }
 function shouldPrompt(plan,now=new Date()){
  const today=day(now);
  const time=String(now.getHours()).padStart(2,'0')+':'+String(now.getMinutes()).padStart(2,'0');
  return plan.enabled&&plan.shown!==today&&time>=plan.after&&Object.values(plan.entries).some(e=>due(e,plan.days)<=today);
 }
 return {day,label,valid,defaults,parse,due,rate,shouldPrompt};
})();
