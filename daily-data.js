// The first six topics retain their original item IDs. Brackets add readings to kanji.
// A phrase pairs each written unit with its meaning or grammatical role in context.
window.DAILY_SCENES = [
  { key: 'hello', title: '见面寒暄', items: [
    { id: "life-hello-1", jp: "こんにちは。", read: "こんにちは", sounds: "ko n ni chi wa", zh: "你好。", note: "白天见面说「こんにちは」，把它当作一句固定问候来记。最后的「は」读 wa。", audio: "daily:hello-1",
      terms: [["こんにちは","你好"]] },
    { id: "life-hello-2", jp: "こんばんは。", read: "こんばんは", sounds: "ko n ba n wa", zh: "晚上好。", note: "晚上见到别人时用。最后的「は」也读 wa。", audio: "daily:hello-2",
      terms: [["こんばんは","晚上好"]] },
    { id: "life-hello-3", jp: "ありがとう。", read: "ありがとう", sounds: "a ri ga to o", zh: "谢谢。", note: "朋友之间道谢时用。把「と」的 o 多读一拍。", audio: "daily:hello-3",
      terms: [["ありがとう","谢谢"]] },
    { id: "life-hello-4", jp: "ごめんなさい。", read: "ごめんなさい", sounds: "go me n na sa i", zh: "对不起。", note: "做错事时用来道歉。「ん」单独占一拍，再接「な」。", audio: "daily:hello-4",
      terms: [["ごめんなさい","对不起"]] },
    { id: "life-hello-5", jp: "また明日。", read: "またあした", sounds: "ma ta a shi ta", zh: "明天见。", note: "确定明天还会见面时，分别前这样说。", audio: "daily:hello-5",
      terms: [["また","再"],["明日[あした]","明天"]] },
    { id: "life-hello-6", jp: "私", form: "私[わたし]", read: "わたし", sounds: "wa ta shi", zh: "我", note: "介绍自己时可以先说「わたし」。", audio: "word:wa-1" },
    { id: "life-hello-7", jp: "名前", form: "名[な]前[まえ]", read: "なまえ", sounds: "na ma e", zh: "名字", note: "「ま」和「え」分两拍读。问别人的名字时常加「お」。", audio: "word:na-2" },
    { id: "life-hello-8", jp: "友達", form: "友[とも]達[だち]", read: "ともだち", sounds: "to mo da chi", zh: "朋友", note: "说到自己的朋友时用。最后的「ち」读 chi。", audio: "word:to-2" },
    { id: "life-hello-9", jp: "先生", form: "先[せん]生[せい]", read: "せんせい", sounds: "se n se e", zh: "老师", note: "可以在老师的姓后面加「先生」来称呼对方。", audio: "word:se-2" },
    { id: "life-hello-10", jp: "元気", form: "元[げん]気[き]", read: "げんき", sounds: "ge n ki", zh: "精神好、有活力", note: "也可以用来问候熟人。「げ」的开头要发浊音 g。", audio: "daily:hello-10" },
  ] },
  { key: 'food', title: '餐厅点餐', items: [
    { id: "life-food-1", splitAt: 4, jp: "お水をください。", read: "おみずをください", sounds: "o mi zu o ku da sa i", zh: "请给我水。", note: "「お」让说法更客气。「を」读 o，放在你想要的东西后面，翻译时可以省略。", audio: "daily:food-1",
      terms: [["お","礼貌"],["水[みず]","水"],["を","标出对象"],["ください","请给我"]] },
    { id: "life-food-2", splitAt: 4, jp: "コーヒーください。", read: "コーヒーください", sounds: "ko o hi i ku da sa i", zh: "请给我一杯咖啡。", note: "跟店员点咖啡时用。「ー」把前面的音延长一拍。", audio: "daily:food-2",
      terms: [["コーヒー","咖啡"],["ください","请给我"]] },
    { id: "life-food-3", jp: "何食べたい？", read: "なにたべたい", sounds: "na ni ta be ta i", zh: "想吃什么？", note: "「食べる」是“吃”，换成「食べたい」就是“想吃”。日语把“想”放在动作后面。", audio: "daily:food-3",
      terms: [["何[なに]","什么"],["食[た]べ","吃"],["たい","想要"]] },
    { id: "life-food-4", splitAt: 4, jp: "この席空いてますか？", read: "このせきあいてますか", sounds: "ko no se ki a i te ma su ka", zh: "这个座位有人吗？", note: "直译是“这个座位空着吗？”。中文里也常问“这个座位有人吗？”，回答时要留意两种问法的区别。", audio: "daily:food-4",
      terms: [["この","这个"],["席[せき]","座位"],["空[あ]いて","空着"],["ます","礼貌语气"],["か","吗"]] },
    { id: "life-food-5", splitAt: 6, jp: "ほんの少しください。", read: "ほんのすこしください", sounds: "ho n no su ko shi ku da sa i", zh: "请给我一点点。", note: "对方帮你盛饭或添菜时，用「ほんの少し」表示只要很少一点。", audio: "daily:food-5",
      terms: [["ほんの","仅仅"],["少[すこ]し","一点"],["ください","请给我"]] },
    { id: "life-food-6", jp: "水", form: "水[みず]", read: "みず", sounds: "mi zu", zh: "水", note: "在餐厅向店员要水时，常说「お水」。", audio: "word:mi-1" },
    { id: "life-food-7", jp: "ご飯", form: "ご飯[はん]", read: "ごはん", sounds: "go ha n", zh: "米饭、一顿饭", note: "点餐时可以指白米饭，聊天时也可以指一顿饭。", audio: "daily:food-7" },
    { id: "life-food-8", jp: "魚", form: "魚[さかな]", read: "さかな", sounds: "sa ka na", zh: "鱼", note: "三个音各占一拍，留意中间的「か」。", audio: "word:sa-3" },
    { id: "life-food-9", jp: "卵", form: "卵[たまご]", read: "たまご", sounds: "ta ma go", zh: "鸡蛋", note: "最后的「ご」读 go，注意和「こ」区分。", audio: "word:ta-1" },
    { id: "life-food-10", jp: "美味しい", form: "美味[おい]しい", read: "おいしい", sounds: "o i shi i", zh: "好吃的", note: "前面的「お」「い」分别读，末尾的 i 再延长一拍。", audio: "word:o-4" },
  ] },
  { key: 'shop', title: '逛街购物', items: [
    { id: "life-shop-1", splitAt: 5, jp: "これいくらですか？", read: "これいくらですか", sounds: "ko re i ku ra de su ka", zh: "这个多少钱？", note: "「です」让语气更客气。「か」表示提问，中文说“多少钱”时不用再加“吗”。", audio: "daily:shop-1",
      terms: [["これ","这个"],["いくら","多少钱"],["です","礼貌语气"],["か","吗"]] },
    { id: "life-shop-2", splitAt: 4, jp: "この傘いくらですか？", read: "このかさいくらですか", sounds: "ko no ka sa i ku ra de su ka", zh: "这把伞多少钱？", note: "「この」后面要接商品名。把「傘」换成「帽子」，就能问这顶帽子多少钱。", audio: "daily:shop-2",
      terms: [["この","这把"],["傘[かさ]","伞"],["いくら","多少钱"],["です","礼貌语气"],["か","吗"]] },
    { id: "life-shop-3", splitAt: 3, jp: "何かお探しですか。", read: "なにかおさがしですか", sounds: "na ni ka o sa ga shi de su ka", zh: "您在找什么吗？", note: "「何か」连起来表示“某样东西”。店员用「お探し」礼貌地问你在找什么。", audio: "daily:shop-3",
      terms: [["何[なに]か","什么东西"],["お探[さが]し","找（敬语）"],["です","礼貌语气"],["か","吗"]] },
    { id: "life-shop-4", jp: "見てるだけです。", read: "みてるだけです", sounds: "mi te ru da ke de su", zh: "我只是看看。", note: "「見てる」是「見ている」的口语说法。「だけ」放在后面，表示只是看看。", audio: "daily:shop-4",
      terms: [["見[み]てる","在看"],["だけ","只是"],["です","礼貌语气"]] },
    { id: "life-shop-5", splitAt: 5, jp: "払わせてください。", read: "はらわせてください", sounds: "ha ra wa se te ku da sa i", zh: "请让我来付钱。", note: "「払う」是付钱。「払わせて」是让我付钱，末尾加「ください」表示请求。", audio: "daily:shop-5",
      terms: [["払[はら]わせて","让我付钱"],["ください","请"]] },
    { id: "life-shop-6", jp: "店", form: "店[みせ]", read: "みせ", sounds: "mi se", zh: "商店", note: "日常交谈中也常说「お店」。", audio: "word:mi-3" },
    { id: "life-shop-7", jp: "お金", form: "お金[かね]", read: "おかね", sounds: "o ka ne", zh: "钱", note: "「お」是常用前缀。这里的「金」读「かね」。", audio: "word:o-2" },
    { id: "life-shop-8", jp: "値段", form: "値[ね]段[だん]", read: "ねだん", sounds: "ne da n", zh: "价格", note: "看价签、问价时会用到。末尾的「ん」占一拍。", audio: "word:ne-4" },
    { id: "life-shop-9", jp: "傘", form: "傘[かさ]", read: "かさ", sounds: "ka sa", zh: "雨伞", note: "问这把伞的价格时，说「この傘」。", audio: "word:ka-1" },
    { id: "life-shop-10", jp: "靴", form: "靴[くつ]", read: "くつ", sounds: "ku tsu", zh: "鞋子", note: "「つ」是一个完整的音，读 tsu。", audio: "word:ku-1" },
  ] },
  { key: 'way', title: '出门问路', items: [
    { id: "life-way-1", splitAt: 4, jp: "出口はどこですか？", read: "でぐちはどこですか", sounds: "de gu chi wa do ko de su ka", zh: "出口在哪里？", note: "「は」读 wa，前面是要问的地方。把「出口」换成「駅」，就能问车站在哪儿。", audio: "daily:way-1",
      terms: [["出[で]口[ぐち]","出口"],["は","说的是"],["どこ","哪里"],["です","礼貌语气"],["か","吗"]] },
    { id: "life-way-2", splitAt: 6, jp: "お手洗いはどこですか？", read: "おてあらいはどこですか", sounds: "o te a ra i wa do ko de su ka", zh: "洗手间在哪里？", note: "这里「は」读 wa，说明你问的是洗手间。中文通常直接说“洗手间在哪里？”", audio: "daily:way-2",
      terms: [["お手[て]洗[あら]い","洗手间"],["は","说的是"],["どこ","哪里"],["です","礼貌语气"],["か","吗"]] },
    { id: "life-way-3", jp: "どこ行くの？", read: "どこいくの", sounds: "do ko i ku no", zh: "你去哪儿？", note: "末尾的「の」配上升调，像中文的“呢”。适合问熟人。", audio: "daily:way-3",
      terms: [["どこ","哪里"],["行[い]く","去"],["の","呢"]] },
    { id: "life-way-4", splitAt: 7, jp: "右に曲がってください。", read: "みぎにまがってください", sounds: "mi gi ni ma ga t te ku da sa i", zh: "请向右转。", note: "「右に」连起来就是“向右”。「っ」停一拍，再接「て」。", audio: "daily:way-4",
      terms: [["右[みぎ]","右边"],["に","向"],["曲[ま]がって","转弯"],["ください","请"]] },
    { id: "life-way-5", splitAt: 7, jp: "前に進んでください。", read: "まえにすすんでください", sounds: "ma e ni su su n de ku da sa i", zh: "请往前走。", note: "「前に」是“向前”。「ください」放在动作后面，翻成中文时把“请”放在前面。", audio: "daily:way-5",
      terms: [["前[まえ]","前方"],["に","向"],["進[すす]んで","前进"],["ください","请"]] },
    { id: "life-way-6", jp: "駅", form: "駅[えき]", read: "えき", sounds: "e ki", zh: "车站", note: "找车站可以问「駅はどこですか」。这里通常指铁路车站。", audio: "word:e-1" },
    { id: "life-way-7", jp: "出口", form: "出[で]口[ぐち]", read: "でぐち", sounds: "de gu chi", zh: "出口", note: "「口」单独读「くち」，在「出口」里读「ぐち」。", audio: "daily:way-7" },
    { id: "life-way-8", jp: "右", form: "右[みぎ]", read: "みぎ", sounds: "mi gi", zh: "右边", note: "第二拍是「ぎ」gi，找路时常听到「右に」。", audio: "word:mi-4" },
    { id: "life-way-9", jp: "左", form: "左[ひだり]", read: "ひだり", sounds: "hi da ri", zh: "左边", note: "三拍读完，最后的「り」舌尖轻弹一下。", audio: "word:hi-4" },
    { id: "life-way-10", jp: "道", form: "道[みち]", read: "みち", sounds: "mi chi", zh: "道路", note: "在街上问路时会用到。末尾的「ち」读 chi。", audio: "word:mi-5" },
  ] },
  { key: 'plans', title: '约见朋友', items: [
    { id: "life-plans-1", jp: "いま暇？", read: "いまひま", sounds: "i ma hi ma", zh: "现在有空吗？", note: "「暇」是有空。朋友间说话，句尾语调上扬就能表示在提问。", audio: "daily:plans-1",
      terms: [["いま","现在"],["暇[ひま]","有空"]] },
    { id: "life-plans-2", splitAt: 6, jp: "明日の夜とかどう？", read: "あしたのよるとかどう", sounds: "a shi ta no yo ru to ka do o", zh: "明天晚上怎么样？", note: "「明日の夜」是“明天晚上”。「とかどう」把这个时间当作一个提议，问对方觉得怎么样。", audio: "daily:plans-2",
      terms: [["明日[あした]","明天"],["の","的"],["夜[よる]","晚上"],["とか","比如"],["どう","怎么样"]] },
    { id: "life-plans-3", splitAt: 6, jp: "明日どこで会おうか？", read: "あしたどこであおうか", sounds: "a shi ta do ko de a o o ka", zh: "明天在哪儿见？", note: "「で」跟在地点后面，所以「どこで」是“在哪里”。「会おう」的 o 要拉长。", audio: "daily:plans-3",
      terms: [["明日[あした]","明天"],["どこ","哪里"],["で","在"],["会[あ]おう","一起见面"],["か","好吗"]] },
    { id: "life-plans-4", jp: "遅れてごめん。", read: "おくれてごめん", sounds: "o ku re te go me n", zh: "抱歉，我来晚了。", note: "迟到时对熟人说。「ごめん」比「ごめんなさい」更随意。", audio: "daily:plans-4",
      terms: [["遅[おく]れて","来晚了"],["ごめん","抱歉"]] },
    { id: "life-plans-5", jp: "電話して。", read: "でんわして", sounds: "de n wa shi te", zh: "给我打电话。", note: "「電話する」是打电话。这里的「して」表示请求，中文里的“给我”是根据情境补上的。", audio: "daily:plans-5",
      terms: [["電[でん]話[わ]","电话"],["して","请打"]] },
    { id: "life-plans-6", jp: "今", form: "今[いま]", read: "いま", sounds: "i ma", zh: "现在", note: "想问对方现在有没有空，可以用「いま」开头。", audio: "word:i-4" },
    { id: "life-plans-7", jp: "明日", form: "明日[あした]", read: "あした", sounds: "a shi ta", zh: "明天", note: "日常聊天里经常读「あした」。「また明日」就是明天见。", audio: "word:a-2" },
    { id: "life-plans-8", jp: "夜", form: "夜[よる]", read: "よる", sounds: "yo ru", zh: "晚上", note: "「明日の夜」就是明天晚上。", audio: "word:yo-1" },
    { id: "life-plans-9", jp: "電話", form: "電[でん]話[わ]", read: "でんわ", sounds: "de n wa", zh: "电话", note: "「で」后面是鼻音「ん」，再读「わ」。", audio: "word:n-2" },
    { id: "life-plans-10", jp: "時間", form: "時[じ]間[かん]", read: "じかん", sounds: "ji ka n", zh: "时间", note: "表示可用的时间或一段时长，最后的「ん」单独占一拍。", audio: "word:n-3" },
  ] },
  { key: 'health', title: '身体不适', items: [
    { id: "life-health-1", jp: "頭痛い。", read: "あたまいたい", sounds: "a ta ma i ta i", zh: "我头疼。", note: "和熟人说哪里疼时，可以用身体部位加「痛い」。", audio: "daily:health-1",
      terms: [["頭[あたま]","头"],["痛[いた]い","疼"]] },
    { id: "life-health-2", splitAt: 3, jp: "熱があるんです。", read: "ねつがあるんです", sounds: "ne tsu ga a ru n de su", zh: "我发烧了。", note: "「熱がある」连起来是“发烧”。「が」跟在「熱」后面，最后的「んです」用来说明自己的情况。", audio: "daily:health-2",
      terms: [["熱[ねつ]","发热"],["が","主语标记"],["ある","有"],["んです","说明情况"]] },
    { id: "life-health-3", jp: "のど渇いた。", read: "のどかわいた", sounds: "no do ka wa i ta", zh: "我口渴了。", note: "直译是“喉咙干了”，中文常说“我口渴了”。口语里常省掉「のど」后面的「が」。", audio: "daily:health-3",
      terms: [["のど","喉咙"],["渇[かわ]いた","干了"]] },
    { id: "life-health-4", splitAt: 4, jp: "ゆっくり休んでね。", read: "ゆっくりやすんでね", sounds: "yu k ku ri ya su n de ne", zh: "好好休息呀。", note: "关心朋友时用。「っ」先停一拍，再读下一个「く」。", audio: "daily:health-4",
      terms: [["ゆっくり","好好地"],["休[やす]んで","休息"],["ね","呀"]] },
    { id: "life-health-5", splitAt: 4, jp: "助けてください。", read: "たすけてください", sounds: "ta su ke te ku da sa i", zh: "请帮帮我！", note: "「助けて」已经能用来呼救，加上「ください」就是“请帮帮我”。", audio: "daily:health-5",
      terms: [["助[たす]けて","帮帮我"],["ください","请"]] },
    { id: "life-health-6", jp: "熱", form: "熱[ねつ]", read: "ねつ", sounds: "ne tsu", zh: "发烧、热度", note: "描述发烧时用「熱」。末尾的「つ」读 tsu。", audio: "word:ne-5" },
    { id: "life-health-7", jp: "風邪", form: "風邪[かぜ]", read: "かぜ", sounds: "ka ze", zh: "感冒", note: "留意第二拍是「ぜ」ze。写作「風邪」表示感冒。", audio: "daily:health-7" },
    { id: "life-health-8", jp: "薬", form: "薬[くすり]", read: "くすり", sounds: "ku su ri", zh: "药", note: "「く」「す」「り」各一拍。药店常见「薬」这个字。", audio: "daily:health-8" },
    { id: "life-health-9", jp: "体", form: "体[からだ]", read: "からだ", sounds: "ka ra da", zh: "身体", note: "最后一拍读 da，注意和「た」区分。", audio: "daily:health-9" },
    { id: "life-health-10", jp: "頭", form: "頭[あたま]", read: "あたま", sounds: "a ta ma", zh: "头", note: "说头疼时可以把「頭」和「痛い」连起来。", audio: "daily:health-10" },
  ] },
];

for(const extra of window.DAILY_MORE){
 const scene=window.DAILY_SCENES.find(s=>s.key===extra.key);
 if(scene)scene.items.push(...extra.items);
 else window.DAILY_SCENES.push(extra);
}

window.dailyBeats=read=>read.match(/.[ゃゅょャュョ]?/gu);
for(const scene of window.DAILY_SCENES){
 for(const t of scene.items){
  t.beats=window.dailyBeats(t.read);
  if(!t.terms)continue;
  t.form=t.terms.map(([form])=>form).join('')+t.jp.slice(-1);
  const labels=t.sounds.split(' ');
  let start=0;
  t.terms=t.terms.map(([form,zh])=>{
   const read=form.replace(/([一-龯々]+)\[([^\]]+)\]/gu,'$2');
   const length=window.dailyBeats(read).length;
   const roman=labels.slice(start,start+length).join('');
   const audio=length>1?window.DAILY_TERM_AUDIO[read]:null;
   const term={form,zh,read,start,length,roman,audio};
   start+=length;
   return term;
  });
  if(t.splitAt)t.breaks=[t.terms.findIndex(part=>part.start===t.splitAt)];
 }
}
