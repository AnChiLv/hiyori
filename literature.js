'use strict';
// 按朗读停顿分行。方括号中是整组汉字的读音，古文按录音标今读。
window.LITERATURE = (() => {
 const commons = name => ({
  reader:'すじにくシチュー', source:'Wikimedia Commons', license:'CC0 1.0',
  terms:'https://creativecommons.org/publicdomain/zero/1.0/',
  recording:'https://commons.wikimedia.org/wiki/File:'+name+'.ogg'
 });
 const libri = (vol,track,reader,card) => ({
  reader,source:'LibriVox · 00'+vol+' / '+track,license:'公有领域录音',
  terms:'https://librivox.org/pages/public-domain/',
  recording:'https://librivox.org/librivox-multilingual-short-works-collection-00'+vol+'/',
  text:'https://www.aozora.gr.jp/cards/'+card
 });
 const pieces = [
  {
   id:'dawn',title:'春はあけぼの',titleZh:'春之曙',author:'清少納言',book:'枕草子',kind:'古典随笔',seconds:10,
   ...commons('春はあけぼの'),text:'https://ja.wikisource.org/wiki/枕草子_(Wikisource)/第一段',
   lines:[
    ['春[はる]はあけぼの。','Haru wa akebono.','春天，最美的是破晓时分。'],
    ['やうやう[ようよう]白[しろ]くなりゆく山[やま]ぎは[ぎわ]、','Yōyō shiroku nariyuku yamagiwa,','沿着山脊，天一点一点泛白，'],
    ['少[すこ]し明[あか]りて、','sukoshi akarite,','微微透出亮光。'],
    ['紫[むらさき]だちたる雲[くも]の細[ほそ]くたなびきたる。','Murasakidachitaru kumo no hosoku tanabikitaru.','几缕染上紫意的云，细细地横曳在天边。']
   ],
   words:[['あけぼの','あけぼの','破晓'],['やうやう','ようよう','渐渐地'],['たなびく','たなびく','云烟横曳']],
   focus:0,note:'「春は」把春天提到眼前，后面只放了一个名词「あけぼの」。原句没有写“最美”，把这份偏爱留给读者去补。再听第二行，古文里的「やうやう」读作「ようよう」。',
   question:['天将亮时，作者看到了怎样的云？',['厚重的乌云','细长的紫云','金色的云海'],1,'「紫だちたる」写颜色，「細く」写形状。']
  },
  {
   id:'garden',title:'星',titleZh:'星 · 诗人的庭院',author:'国木田独歩',book:'星',kind:'小说',seconds:13,
   ...libri(8,'02','ekzemplaro','000038/files/42207_34797.html'),
   lines:[
    ['木々[きぎ]は野生[のば]えのままに育[そだ]ち、','Kigi wa nobae no mama ni sodachi,','树木就这样自自在在地长着。'],
    ['春[はる]は梅桜[うめさくら]乱[みだ]れ咲[ざ]き、','haru wa ume sakura midarezaki,','春日，梅花樱花开得纷繁，'],
    ['夏[なつ]は緑陰[りょくいん]深[ふか]く繁[しげ]りて小川[おがわ]の水[みず]も暗[くら]く、','natsu wa ryokuin fukaku shigerite ogawa no mizu mo kuraku,','入夏浓荫深深，连小溪的水也暗了下来，'],
    ['秋[あき]は紅葉[もみじ]の錦[にしき]みごとなり。','aki wa momiji no nishiki migoto nari.','到了秋天，红叶织成的锦缎真是好看。']
   ],
   words:[['木々','きぎ','树木'],['緑陰','りょくいん','绿荫'],['錦','にしき','锦缎']],
   focus:3,note:'留意声音里的「春は、夏は、秋は」。每念一次「は」，庭院就换了一个季节。最后的「紅葉の錦」把满园红叶比作一匹锦缎。',
   question:['夏天，为什么连溪水也显得暗？',['树荫浓密','夜幕降临','山里下雨了'],0,'「緑陰深く」写出了浓密的树荫。']
  },
  {
   id:'drizzle',title:'初秋の一日',titleZh:'初秋的一日',author:'夏目漱石',book:'初秋の一日',kind:'随笔',seconds:14,
   ...libri(4,'11','magicrose','000148/files/797_43523.html'),
   lines:[
    ['汽車[きしゃ]の窓[まど]から怪[あや]しい空[そら]を覗[のぞ]いていると、','Kisha no mado kara ayashii sora o nozoite iru to,','我从火车窗里望着阴沉的天，'],
    ['降[ふ]り出[だ]して来[き]た。','furidashite kita.','雨就下起来了。'],
    ['それが細[こま]かい糠雨[ぬかあめ]なので、','Sore ga komakai nukaame na node,','那雨细得像粉末，'],
    ['雨[あめ]としてよりはむしろ、','ame to shite yori wa mushiro,','落在眼里，与其说是雨，'],
    ['草木[くさき]を濡[ぬ]らす淋[さび]しい色[いろ]として自分[じぶん]の眼[め]に映[うつ]った。','kusaki o nurasu sabishii iro to shite jibun no me ni utsutta.','倒更像是一抹浸湿了草木的寂寥色。']
   ],
   words:[['汽車','きしゃ','火车'],['糠雨','ぬかあめ','蒙蒙细雨'],['草木','くさき','草木']],
   focus:1,note:'「降る」是雨雪落下，「降り出す」是开始下。上一句停在「と」，你还在顺着作者的视线看天，下一句雨就来了。',
   question:['在漱石眼里，细雨更像什么？',['一层薄纱','窗上的雾气','一抹寂寥的颜色'],2,'原文用「淋しい色」把心情写成了颜色。']
  },
  {
   id:'snow',title:'雪',titleZh:'雪 · 车窗外的群山',author:'芥川龍之介',book:'雪',kind:'小说',seconds:20,
   ...libri(4,'19','ekzemplaro','000879/files/3817_27353.html'),
   lines:[
    ['或[ある]冬曇[ふゆぐも]りの午後[ごご]、','Aru fuyugumori no gogo,','冬日里一个阴沉的午后，'],
    ['わたしは中央線[ちゅうおうせん]の汽車[きしゃ]の窓[まど]に一列[いちれつ]の山脈[さんみゃく]を眺[なが]めていた。','watashi wa Chūōsen no kisha no mado ni ichiretsu no sanmyaku o nagamete ita.','我坐在中央线的火车上，眺望窗外一列连绵的山峰。'],
    ['山脈[さんみゃく]は勿論[もちろん]まっ白[しろ]だった。','Sanmyaku wa mochiron masshiro datta.','群山自然是一片雪白。'],
    ['が、それは雪[ゆき]と言[い]うよりも山脈[さんみゃく]の皮膚[ひふ]に近[ちか]い色[いろ]をしていた。','Ga, sore wa yuki to iu yori mo sanmyaku no hifu ni chikai iro o shite ita.','可那颜色与其说像雪，倒更像是山脉自己的皮肤。'],
    ['わたしはこう言[い]う山脈[さんみゃく]を見[み]ながら、ふと或[ある]小事件[しょうじけん]を思[おも]い出[だ]した。','Watashi wa kō iu sanmyaku o minagara, futo aru shōjiken o omoidashita.','望着这样的山，我忽然想起了一件小事。']
   ],
   words:[['山脈','さんみゃく','山脉'],['眺める','ながめる','眺望'],['ふと','ふと','忽然']],
   focus:2,note:'把「白い」换成「まっ白」，白色就铺满了视野。慢听「まっしろ」中间的小「っ」，在「し」前留一拍。',
   question:['作者从哪里眺望雪山？',['山脚的旅馆','中央线的火车','雪地里的车站'],1,'「汽車の窓」就是火车的车窗。']
  },
  {
   id:'sea',title:'海',titleZh:'海 · 彼岸',author:'萩原朔太郎',book:'海',kind:'散文诗',seconds:12,
   ...libri(3,'27','ekzemplaro','000067/files/395.html#ANK1'),
   lines:[
    ['海[うみ]を越[こ]えて、人人[ひとびと]は向[むこ]うに「ある」ことを信[しん]じている。','Umi o koete, hitobito wa mukō ni “aru” koto o shinjite iru.','人们相信，越过这片海，那一头一定有什么。'],
    ['島[しま]が、陸[りく]が、新世界[しんせかい]が。','Shima ga, riku ga, shinsekai ga.','有岛屿，有陆地，有一个新世界。'],
    ['しかしながら海[うみ]は、一[ひと]つの広茫[こうぼう]とした眺[なが]めにすぎない。','Shikashi nagara umi wa, hitotsu no kōbō to shita nagame ni suginai.','可眼前的海，也只是一片望不到边的景色。']
   ],
   words:[['島','しま','岛屿'],['陸','りく','陆地'],['向こう','むこう','另一边']],
   focus:1,note:'先听上一句的「ある」，意思是“有”。再听三个停在「が」上的短语，试着在它们后面轻轻补上「ある」。',
   question:['哪一个音在第二行反复出现三次？',['が','を','に'],0,'「島が、陸が、新世界が」的三个停顿，让想象中的彼岸越来越辽阔。']
  },
  {
   id:'moon',title:'空の美',titleZh:'天空之美',author:'宮本百合子',book:'空の美',kind:'随笔',seconds:21,
   ...libri(5,'12','magicrose','000311/files/3869_13043.html'),
   lines:[
    ['三角[さんかく]の空[そら]、','Sankaku no sora,','三角形的天空，'],
    ['ゆがんだ六角[ろっかく]の空[そら]、','yuganda rokkaku no sora,','歪斜的六角形的天空，'],
    ['悲[かな]しい布[ぬの]の切端[きれはし]のような空[そら]がある。','kanashii nuno no kirehashi no yō na sora ga aru.','还有像一块忧伤的碎布那样的天空。'],
    ['屋根[やね]と屋根[やね]との狭[せま]いすき間[ま]から、','Yane to yane to no semai sukima kara,','从屋顶与屋顶间狭窄的缝隙望出去，'],
    ['マリが落[お]ちたような月[つき]の見[み]える細長[ほそなが]い夜[よる]の空[そら]、','mari ga ochita yō na tsuki no mieru hosonagai yoru no sora,','一线细长的夜空里，月亮像一颗掉进去的皮球。'],
    ['郊外[こうがい]の空[そら]にない美[び]があるのを感[かん]じる。','kōgai no sora ni nai bi ga aru no o kanjiru.','我感到一种郊外的天空所没有的美。']
   ],
   words:[['空','そら','天空'],['屋根','やね','屋顶'],['すき間','すきま','缝隙']],
   focus:0,note:'中文说“三角形的天空”，日语把「の」放在「三角」和「空」之间。下一行只换掉前面的形状，再听听「の空」的节奏。',
   question:['屋顶之间的月亮，让作者想到了什么？',['一只风筝','一盏灯笼','一颗掉下来的球'],2,'「マリ」也写作「まり」，意思是球。']
  },
  {
   id:'first-love',title:'初恋',titleZh:'初恋 · 苹果树下',author:'島崎藤村',book:'初恋',kind:'诗歌',seconds:24,
   ...libri(3,'25','magicrose','000158/files/1508_18509.html'),
   lines:[
    ['まだあげ初[そ]めし前髪[まえがみ]の','Mada agesomeshi maegami no','你才刚刚把额发挽起，'],
    ['林檎[りんご]のもとに見[み]えしとき','ringo no moto ni mieshi toki,','在苹果树下初见你的那一刻，'],
    ['前[まえ]にさしたる花櫛[はなぐし]の','mae ni sashitaru hanagushi no','看着你发间斜插的花梳，'],
    ['花[はな]ある君[きみ]と思[おも]ひ[い]けり','hana aru kimi to omoikeri.','我想，你也是花一般的人。'],
    ['やさしく白[しろ]き手[て]をのべて','Yasashiku shiroki te o nobete,','你轻轻伸出白皙的手，'],
    ['林檎[りんご]をわれにあたへ[え]しは','ringo o ware ni ataeshi wa,','递给我一只苹果。'],
    ['薄紅[うすくれない]の秋[あき]の実[み]に','usukurenai no aki no mi ni,','那枚泛着浅红的秋实，'],
    ['人[ひと]こひ[い]初[そ]めしはじめなり','hito koisomeshi hajime nari.','是我第一次爱上一个人的开端。']
   ],
   words:[['林檎','りんご','苹果'],['花櫛','はなぐし','花梳'],['薄紅','うすくれない','浅红色']],
   focus:4,note:'诗里的「白き手」换成今天的日语就是「白い手」。顺着「のべて」往下一行读，伸出的那只手里正好有一只苹果。',
   question:['诗中，少女把什么递给了“我”？',['一把花梳','一只苹果','一枝花'],1,'「林檎をわれに」里，「を」标出递出的东西，「われに」是“给我”。']
  },
  {
   id:'bell',title:'祇園精舎',titleZh:'祇园精舍的钟声',author:'佚名',book:'平家物語',kind:'军记物语',seconds:21,
   ...commons('平家物語祇園精舎'),text:'https://jti.lib.virginia.edu/japanese/texts/AnoHeik/vol1.html',
   lines:[
    ['祇園精舎[ぎおんしょうじゃ]の鐘[かね]の声[こえ]、','Gion shōja no kane no koe,','祇园精舍的钟声里，'],
    ['諸行無常[しょぎょうむじょう]の響[ひび]きあり。','shogyō mujō no hibiki ari.','回响着世事无常。'],
    ['沙羅双樹[しゃらそうじゅ]の花[はな]の色[いろ]、','Shara sōju no hana no iro,','娑罗双树的花色，'],
    ['盛者必衰[じょうしゃひっすい]の理[ことわり]をあらは[わ]す。','jōsha hissui no kotowari o arawasu.','显出盛极必衰的道理。'],
    ['おごれる人[ひと]も久[ひさ]しからず、','Ogoreru hito mo hisashikarazu,','骄盛的人也难长久，'],
    ['ただ春[はる]の夜[よ]の夢[ゆめ]のごとし。','tada haru no yo no yume no gotoshi.','恰似春夜里的一场梦。'],
    ['たけき者[もの]もつひ[い]にはほろびぬ、','Takeki mono mo tsui ni wa horobinu,','强悍之人也终会消逝，'],
    ['ひとへ[え]に風[かぜ]の前[まえ]の塵[ちり]に同[おな]じ。','hitoe ni kaze no mae no chiri ni onaji.','就如风前的一粒尘。']
   ],
   words:[['鐘','かね','钟'],['響き','ひびき','回响'],['夢','ゆめ','梦']],
   focus:5,note:'「春の夜」是春夜，「春の夜の夢」是春夜的梦。古文的「ごとし」相当于今天的「ようだ」，读到这里，才知道前面的一切都像梦。',
   question:['第六行用什么比喻短暂的繁华？',['春夜的梦','长明的灯','不息的河流'],0,'「春の夜の夢」读作 haru no yo no yume。']
  }
 ];
 return pieces.map((p,tile)=>{
  const id='lit-'+p.id;
  const sentences=p.lines.map(([line,roman,zh])=>{
   const parts=line.split(/([\p{Script=Han}々]+|やうやう|ぎは|ひ|へ|は)\[([^\]]+)\]/u);
   const tokens=[];
   for(let i=0;i<parts.length;i+=3){
    if(parts[i])tokens.push([parts[i]]);
    if(parts[i+1])tokens.push([parts[i+1],parts[i+2]]);
   }
   return {parts:tokens,roman,zh};
  });
  const focus=sentences[p.focus];
  const phrase={jp:focus.parts.map(a=>a[0]).join(''),kana:focus.parts.map(a=>a[1]||a[0]).join(''),zh:focus.zh,note:p.note};
  const [question,options,answer,explain]=p.question;
  return {...p,id,slug:p.id,tile,sentences,phrase,quiz:{question,options,answer,explain},
   words:p.words.map(([jp,kana,zh])=>({jp,kana,zh})),
   clips:p.lines.map((_,i)=>'assets/literature/'+p.id+'-'+(i+1)+'.mp3')};
 });
})();
