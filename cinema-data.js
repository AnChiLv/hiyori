'use strict';
// All cue and word offsets are in seconds relative to the edited film clip.
window.CINEMA=(()=>{
 const films={
  osaka:['浪华悲歌','浪華悲歌',1936,'沟口健二','Osaka_Elegy_(1936)_by_Kenji_Mizoguchi'],
  chrys:['残菊物语','残菊物語',1939,'沟口健二','The_Story_of_the_Last_Chrysanthemum_(1939)_by_Kenji_Mizoguchi'],
  paper:['人情纸风船','人情紙風船',1937,'山中贞雄','Humanity_and_Paper_Balloons_(1937)_by_Sadao_Yamanaka']
 };
 const term=(at,jp,read,sounds,zh)=>({at,jp,read,sounds,zh});
 const cue=(start,end,jp,zh,...terms)=>({start,end,jp,zh,terms});
 const clips=[
  {key:'phone',film:'osaka',time:'10:35',length:3.98,title:'接起电话，回应对方',focus:1,
   intro:'接线员先报公司名，接着听电话那头的人说话。听听她应了几声。',
   tip:'电话里的「はい」常常只表示“我在听”。听到对方说话时，轻轻应一声就好。',
   wrong:['请等一下。','请再说一遍。'],related:'life-plans-5',
   lines:[
    cue(.38,1.86,'アサイ製薬でございます。','这里是 Asai 制药。',
     term(.48,'アサイ製薬','あさいせいやく','a sa i se e ya ku','Asai 制药'),
     term(1.2,'でございます','でございます','de go za i ma su','是（郑重）')),
    cue(1.88,2.40,'はい。','嗯，我在听。',term(1.92,'はい','はい','ha i','嗯，我在听')),
    cue(2.44,3.18,'はい、はい。','嗯，嗯。',term(2.49,'はい','はい','ha i','嗯'),term(2.749,'はい','はい','ha i','嗯')),
    cue(3.25,3.78,'はい。','好的。',term(3.27,'はい','はい','ha i','好的'))
   ]},
  {key:'home',film:'chrys',time:'12:01',length:3.69,title:'对方要走，问问原因',focus:2,
   intro:'刚说要回去，对方先是有点惊讶，又追问了一句。留心问句开头的长音。',
   tip:'「どうして」是“为什么”。「どう」要占两拍，读起来像把 do 拉长。朋友间也可以只问「どうして？」。',
   wrong:['几点回去？','要一起走吗？'],related:'life-house-10',
   lines:[
    cue(.06,1.17,'あたしはもう帰ります。','我这就回去了。',
     term(.13,'あたしは','あたしは','a ta shi wa','我（说到我）'),
     term(.468,'もう','もう','mo o','这就'),
     term(.57,'帰ります','かえります','ka e ri ma su','回去')),
    cue(1.22,1.88,'おや。','咦？',term(1.28,'おや','おや','o ya','咦')),
    cue(2.28,3.58,'どうしてです？','为什么呢？',
     term(2.31,'どうして','どうして','do o shi te','为什么'),term(2.919,'です','です','de su','礼貌语气'))
   ]},
  {key:'morning',film:'paper',time:'1:06:33',length:2.08,title:'早上遇到房东',focus:1,
   intro:'巷子里碰到房东，先叫人，再打招呼。第二句说得很快，可以先慢放。',
   tip:'对长辈或不太熟的人说「おはようございます」。片中后半句带着老东京口音，照着下面的假名练标准读法就行。',
   wrong:['晚上好。','谢谢您。'],related:'life-hello-5',
   lines:[
    cue(.32,1.412,'お、大家さん。','哦，房东先生。',term(.39,'お','お','o','哦'),term(.92,'大家さん','おおやさん','o o ya sa n','房东先生')),
    cue(1.414,2.078,'おはようございます。','早上好。',term(1.42,'おはよう','おはよう','o ha yo o','早上好'),term(1.671,'ございます','ございます','go za i ma su','表示礼貌'))
   ]},
  {key:'wait',film:'osaka',time:'33:01',length:4.365,title:'见面晚了，先道歉',focus:1,
   intro:'人终于到了。打过招呼后，他问对方是不是已经等了很久。',
   tip:'「やろ」在这里是关西说法，像普通话里的“吧”。片中的「すまん」很随意，跟朋友道歉可以学「待たせてごめん」。',
   wrong:['你也刚到吗？','还要再等一会儿吗？'],related:'life-plans-12',
   lines:[
    cue(.79,2.52,'おう、すまん、すまん。','哦，抱歉，抱歉。',term(.95,'おう','おう','o o','哦'),term(1.41,'すまん','すまん','su ma n','抱歉'),term(1.894,'すまん','すまん','su ma n','抱歉')),
    cue(2.66,4.357,'ずいぶん待ったやろ。','等了很久吧。',term(2.82,'ずいぶん','ずいぶん','zu i bu n','相当久'),term(3.32,'待った','まった','ma t ta','等了'),term(3.715,'やろ','やろ','ya ro','吧'))
   ]},
  {key:'boring',film:'osaka',time:'05:09',length:2.88,title:'觉得没意思时怎么说',focus:0,
   intro:'他只说了一句。先听语气，猜猜他对刚才的事有没有兴趣。',
   tip:'片中说的是关西口语「面白ない」。平时先记通用说法「面白くない」，意思是“没意思”。',
   wrong:['真有意思啊。','我还不太明白。'],related:'life-hobby-6',
   lines:[cue(.47,2.05,'面白ないわ。','真没劲啊。',term(.66,'面白','おもしろ','o mo shi ro','有趣'),term(1.166,'ない','ない','na i','不'),term(1.406,'わ','わ','wa','啊（感叹）'))]},
  {key:'acting',film:'chrys',time:'18:57',length:8.66,title:'我演得有那么差吗',focus:2,
   intro:'夜路上，演员问起自己的表现。对方应了一声，沉默几秒，他才又开口。',
   tip:'「かな」像在小声问自己。试着把「そんなに」读重一点，听听“有那么差吗”里的不确定。',
   wrong:['接下来该我上场了吗？','你也想试试看吗？'],related:'life-hobby-4',
   lines:[
    cue(.34,1.63,'だめだったかい？','演得不好吗？',term(.48,'だめ','だめ','da me','不行'),term(.914,'だった','だった','da t ta','刚才是'),term(1.125,'かい','かい','ka i','吗')),
    cue(2.37,3.21,'ええ。','嗯。',term(2.41,'ええ','ええ','e e','嗯')),
    cue(6.69,8.27,'そんなに下手かな。','我演得有那么差吗？',term(6.82,'そんなに','そんなに','so n na ni','那么'),term(7.43,'下手','へた','he ta','不擅长'),term(7.641,'かな','かな','ka na','会吗（自问）'))
   ]}
 ];
 const practice=[
  {key:'friends',movie:'重启人生',original:'ブラッシュアップライフ',type:'日剧',year:2023,title:'约老朋友吃饭',
   intro:'第 1 集，麻美和两位发小下班后聚在一起。换你在群里约饭，试着提一个时间。',
   link:'https://www.ntv.co.jp/brushup-life/story/01.html',label:'日本电视台 · 第 1 集剧情',
   daily:'life-plans-2',wrong:['明天在哪里见？','今晚有空吗？']},
  {key:'walk',movie:'昨日的美食',original:'きのう何食べた？',type:'日剧',year:2023,title:'邀请朋友一起出门',
   intro:'第 2 季第 6 集，贤二告诉史朗，有朋友约他们新年一起去参拜。试着亲口发出邀请。',
   link:'https://www.youtube.com/watch?v=Oz4cd6ZrplQ',label:'东京电视台 · 第 6 集预告',
   daily:'life-plans-23',wrong:['你要一个人去吗？','我们已经到了吗？']},
  {key:'bread',movie:'花束般的恋爱',original:'花束みたいな恋をした',type:'电影',year:2021,title:'分面包前，先问一声',
   intro:'两人去面包店，在河边分吃面包。假如你也想尝尝朋友买的那一个，先问一句。',
   link:'https://www.youtube.com/watch?v=VpMxdhZifr0',label:'片方发布 · 电影片段',
   daily:'life-food-22',wrong:['这面包多少钱？','你想吃什么面包？']}
 ];
 const tips={
  phone:['「でございます」是很郑重的“是”。接工作电话时先说公司名，平时自我介绍用「です」就够了。',null,'连着两声「はい」是在回应对方。刚学时，说一声「はい」更稳妥。','最后这声「はい」很短。可以慢放，试着用同样的语气回应。'],
  home:['「帰ります」是“回去”。这里写作「は」，作助词读 wa。片中连得很快，可以先练「もう帰ります」。','听到出乎意料的事，用「おや」表示惊讶，很像中文的“咦”。'],
  morning:['「大家さん」读「おおやさん」，指房东。开头两个「お」连着读，保持两拍。'],
  wait:['「すまん」是熟人之间比较随意的道歉。日常可以说「ごめん」，更客气一点就说「ごめんなさい」。'],
  acting:['「だめ」在这里是“不好”。「だった」说的是刚才的表演，结尾的「かい」用来发问。','「ええ」是“嗯、是的”。这里两个「え」连成一个长音，听听她回答前停了多久。']
 };
 const items=window.DAILY_SCENES.flatMap(scene=>scene.items);
 for(const c of clips){
  const [movie,original,year,director,file]=films[c.film];
  Object.assign(c,{movie,original,year,director,type:'电影',link:'https://commons.wikimedia.org/wiki/File:'+file+'.webm'});
  c.lines.forEach((line,i)=>{
   line.tip=tips[c.key]?.[i]||c.tip;
   line.terms.forEach((t,j)=>{ t.audio='assets/cinema/'+c.key+'-'+i+'-'+j+'.mp3' });
  });
 }
 for(const c of practice){
  const item=items.find(t=>t.id===c.daily);
  const terms=item.terms.map(t=>({
   jp:t.form.replace(/\[[^\]]+\]/gu,''),zh:t.zh,read:t.read,
   sounds:item.sounds.split(' ').slice(t.start,t.start+t.length).join(' '),
   audio:t.audio?window.lifeAudioPath(t.audio):null
  }));
  Object.assign(c,{focus:0,tip:item.note,related:c.daily,lines:[{jp:item.jp,zh:item.zh,terms}],audio:window.lifeAudioPath(item.audio)});
 }
 return [...clips,...practice].map(c=>{
  const line=c.lines[c.focus];
  return {...c,id:'cin-'+c.key,focusLine:line,read:line.terms.map(t=>t.read).join(''),audio:c.audio||'assets/cinema/'+c.key+'.mp3'};
 });
})();
