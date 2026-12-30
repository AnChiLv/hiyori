'use strict';
// Stable keys also identify the three earlier modern lessons in bookmarks.
window.CINEMA=(()=>{
 const catalogue=[
  {key:'friends',movie:'重启人生',original:'ブラッシュアップライフ',type:'日剧',year:2023,
   title:'约朋友吃晚饭',intro:'麻美和两个从小一起长大的朋友，吃顿饭也能聊很久。换你来约她们，先问明天有没有安排，再提个时间。',
   source:'https://www.ntv.co.jp/brushup-life/story/01.html',clip:'60GjNHWg35I',label:'Hulu 日本 · 剧集预告',
   practice:['plans-13','plans-2'],focus:1,wrong:['明天在哪里见？','今晚有空吗？']},
  {key:'bread',movie:'花束般的恋爱',original:'花束みたいな恋をした',type:'电影',year:2021,
   title:'河边分一块面包',intro:'从面包店出来，两个人在河边分着吃面包。你也想尝一口，怎么问对方呢？',
   clip:'VpMxdhZifr0',label:'电影片段 · 两个人的新生活',
   practice:['food-24','food-22'],focus:1,wrong:['这个面包多少钱？','你想吃什么面包？']},
  {key:'walk',movie:'昨日的美食',original:'きのう何食べた？ season2',type:'日剧',year:2023,
   title:'邀请朋友一起出门',intro:'第二季第六集，贤二告诉史朗，朋友约他们新年一起去参拜。试着先问对方周末有没有空，再发出邀请。',
   clip:'Oz4cd6ZrplQ',label:'东京电视台 · 第二季第六集预告',
   practice:['plans-21','plans-23'],focus:1,wrong:['你想自己去吗？','我们已经到了吗？']},
  {key:'taxi',movie:'First Love 初恋',original:'First Love 初恋',type:'日剧',year:2022,
   title:'坐上出租车，给司机指路',intro:'也英在札幌开出租车。想象你和朋友一起赶车，先商量怎么走，上车后再告诉司机往哪里转。',
   clip:'GCO_dO8EnA4',label:'Netflix 日本 · 出租车访谈',
   practice:['way-12','way-4'],focus:1,wrong:['请往左转。','请在这里停车。']},
  {key:'spring',movie:'余命十年',original:'余命10年',type:'电影',year:2022,
   title:'提醒对方别太勉强',intro:'茉莉和和人在同学会上重逢，慢慢走进彼此的生活。看出身边的人累了，可以用这两句话关心对方。',
   clip:'P2tQ6Aqgz9k',label:'华纳日本 · 四季片段',
   practice:['health-13','health-4'],focus:0,wrong:['路上小心哦。','记得带伞哦。']},
  {key:'hotel',movie:'热点',original:'ホットスポット',type:'日剧',year:2025,
   title:'在酒店前台问路',intro:'清美在山梨的一家酒店做前台。到了酒店，先问有没有电梯，再问洗手间在哪里。注意两种问法的区别。',
   source:'https://www.ntv.co.jp/hotspot/story/01.html',clip:'yNy6fmLHe14',label:'Netflix 日本 · 剧集片段',
   practice:['way-15','way-2'],focus:1,wrong:['出口在哪里？','这里有洗手间吗？']},
  {key:'letter',movie:'四月女友',original:'四月になれば彼女は',type:'电影',year:2024,
   title:'问对方在读什么',intro:'四月，藤代收到一封远方寄来的信。看到朋友在读信和在看照片，日语里的“看”分别怎么说？',
   clip:'j7cochu2fe8',label:'东宝 · 电影短预告',
   practice:['hobby-2','hobby-1'],focus:0,wrong:['你在写什么？','你在找什么？']},
  {key:'earphones',movie:'静雪',original:'silent',type:'日剧',year:2022,
   title:'从喜欢的歌聊起',intro:'紬和想因为都喜欢音乐而熟悉起来。跟刚认识的人聊音乐，可以先提一首歌，再问喜欢的歌手。',
   source:'https://www.fujitv.co.jp/silent/_basic/backnumber/index-1.html',label:'富士电视台 · 第一集剧情',
   practice:['hobby-3','hobby-8'],focus:0,wrong:['你会唱这首歌吗？','你喜欢这首歌吗？']},
  {key:'snow',movie:'错过你的那些年',original:'青春18×2 君へと続く道',type:'电影',year:2024,
   title:'列车开进雪原',intro:'列车驶入一片雪原。试着叫身边的人往窗外看，再说说这么冷的天，你想吃点什么。',
   clip:'aZiMCTAZ58E',label:'电影片段 · 旅途中的相遇',
   practice:['weather-2','weather-10'],focus:0,wrong:['外面在下雨哦。','明天会下雪哦。']}
 ];
 const bank=new Map(window.DAILY_SCENES.flatMap(s=>s.items.map(item=>[item.id,item])));
 function line(key){
  const item=bank.get('life-'+key);
  const sounds=item.sounds.split(' ');
  const terms=item.terms.map(t=>({
   jp:t.form.replace(/\[[^\]]+\]/gu,''),zh:t.zh,read:t.read,
   sounds:sounds.slice(t.start,t.start+t.length).join(' '),
   audio:t.audio?window.lifeAudioPath(t.audio):null
  }));
  return {id:item.id,form:item.form,jp:item.jp,read:item.read,zh:item.zh,tip:item.note,terms,audio:window.lifeAudioPath(item.audio)};
 }
 return catalogue.map((c,index)=>{
  const lines=c.practice.map(line),focusLine=lines[c.focus];
  return {...c,id:'cin-'+c.key,index,lines,focusLine,daily:focusLine.id,audio:focusLine.audio,
   link:c.clip?'https://www.youtube.com/watch?v='+c.clip:c.source};
 });
})();
