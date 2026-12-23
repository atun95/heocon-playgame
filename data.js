    const COLS = 22, ROWS = 15, T = 48;
    const RAW = [
      "TTTTTTTTTTTTTTTTTTTTTT",
      "TGG##GGGGGPPGGGGG##GGT",
      "TGG##GGGGGPPGGGGG##GGT",
      "TGGGGGGGGGPPGGGGGGGGGT",
      "TPPPPPPPPPPPPPPPPPPPPT",
      "TGG##GGGGGPPGGGGG##GGT",
      "TGG##GGGGGPPGGGGG##GGT",
      "TGGGGGGGGGPPGGGGGGGGGT",
      "TEPPPPPPPPPPPPPPPPPPPT",
      "TGG##GGGGGPPGGGGG##GGT",
      "TGG##GGGGGPPGGGGG##GGT",
      "TGGGGGGGGGPPGGGGGGGGGT",
      "TPPPPBPPPPPPPPPPPPPPPT",
      "TGGGGGGGGGPEGGGGGGGGGT",
      "TTTTTTTTTTTTTTTTTTTTTT"
    ];
    RAW.forEach((row, i) => { if (row.length !== COLS) throw new Error("map " + i); });
    let MAP = RAW.map((row) => row.split(""));

    const STATION_RAW = [
      "TTTTTTTTTTTTTTTTTTTTTT",
      "TGGGHHHHHHHHHHHHHHGGGT",
      "TGGGHHHHHHHHHHHHHHGGGT",
      "TGGGHHHHHHHHHHHHHHGGGT",
      "TGGG##PPP##PPPP##PPPPT",
      "TGGG##PPP##PPPP##PPPPT",
      "TPPPPPPPPPPPPPPPPPPPPT",
      "TEPPPPPPPPPPPPPPPPPPPT",
      "TPPPPPPPPPPPPPPPPPPPPT",
      "TPPNPPPPPPPPPPPPPPNPPT",
      "TPPPPPPPPPPPPPPPPPPPPT",
      "TPPPPPPPPPPPPPPPPPPPPT",
      "TRRRRRRRRRRRRRRRRRRRRT",
      "TRRRRRRRRRRRRRRRRRRRRT",
      "TTTTTTTTTTTTTTTTTTTTTT"
    ];
    STATION_RAW.forEach((row, i) => { if (row.length !== COLS) throw new Error("station map " + i); });
    const STATION_MAP = STATION_RAW.map((row) => row.split(""));

    const SCHOOL_RAW = [
      "TTTTTTTTTTTTTTTTTTTTTT",
      "TGGGHHHHHHHHHHHHHHGGGT",
      "TGGGHHHHHHHHHHHHHHGGGT",
      "TGGGHHHHHHHHHHHHHHGGGT",
      "TGGG##PPPP##PPPPPPPPPT",
      "TGGG##PPPP##PPPPPPPPPT",
      "TPPPPPPPPPPPPPPPPPPPPT",
      "TEPPPPPPPPPPPPPPPPPPET",
      "TPPPPPPPPPPPPPPPPPPPPT",
      "TPPPNPPPPPPPPPPPPNPPPT",
      "TPPPPPPPPPPPPPPPPPPPPT",
      "TPPPPPPPPPPPPPPPPPPPPT",
      "TGGGGGGGGGGGGGGGGGGGGT",
      "TGGGGGGGGGEGGGGGGGGGGT",
      "TTTTTTTTTTTTTTTTTTTTTT"
    ];
    SCHOOL_RAW.forEach((row, i) => { if (row.length !== COLS) throw new Error("school map " + i); });
    const SCHOOL_MAP = SCHOOL_RAW.map((row) => row.split(""));

    const CLASS_RAW = [
      "TTTTTTTTTTTTTTTTTTTTTT",
      "TGGGHHHHHHHHHHHHHHGGGT",
      "TGGGHHHHHHHHHHHHHHGGGT",
      "TGGGHHHHHHHHHHHHHHGGGT",
      "TGGG##PPPPPPPPPPPPGGGT",
      "TGGG##PPPPPPPPPPPPGGGT",
      "TPPPPPPPPPPPPPPPPPPPPT",
      "TPPPPPPPPPPPPPPPPPPPET",
      "TPPPPPPPPPPPPPPPPPPPPT",
      "TPPPNPPPPPPPPPPPPNPPPT",
      "TPPPPPPPPPPPPPPPPPPPPT",
      "TPPPPPPPPPPPPPPPPPPPPT",
      "TGGGGGGGGGGGGGGGGGGGGT",
      "TGGGGGGGGGGGGGGGGGGGGT",
      "TTTTTTTTTTTTTTTTTTTTTT"
    ];
    CLASS_RAW.forEach((row, i) => { if (row.length !== COLS) throw new Error("class map " + i); });
    const CLASS_MAP = CLASS_RAW.map((row) => row.split(""));

    const BOOK_RAW = [
      "TTTTTTTTTTTTTTTTTTTTTT",
      "TGGGHHHHHHHHHHHHHHGGGT",
      "TGGGHHHHHHHHHHHHHHGGGT",
      "TGGGHHHHHHHHHHHHHHGGGT",
      "TGGG##PPPP##PPPP##PPPT",
      "TGGG##PPPP##PPPP##PPPT",
      "TPPPPPPPPPPPPPPPPPPPPT",
      "TPPPPPPPPPPPPPPPPPPPET",
      "TPPPPPPPPPPPPPPPPPPPPT",
      "TPPPNPPPPPPPPPPPPNPPPT",
      "TPPPPPPPPPPPPPPPPPPPPT",
      "TPPPPPPPPPPPPPPPPPPPPT",
      "TGGGGGGGGGGGGGGGGGGGGT",
      "TGGGGGGGGGGGGGGGGGGGGT",
      "TTTTTTTTTTTTTTTTTTTTTT"
    ];
    BOOK_RAW.forEach((row, i) => { if (row.length !== COLS) throw new Error("book map " + i); });
    const BOOK_MAP = BOOK_RAW.map((row) => row.split(""));

    function L(zh, py, vi) { return { zh, py, vi }; }

    const marketNpcs = [
      {
        id: "veg", name: "林阿姨", stall: "菜摊", voice: "热心，爱说哎呀",
        x: 4 * T, y: 3 * T + 36, shirt: "#fff", apron: "#3cb371", hair: "#3a2a22", bun: true,
        goods: [
          { zh: "青菜", keys: ["青菜", "qingcai", "qīngcài"], price: "五块一斤", sold: L("好，一斤青菜五块。", "Hǎo, yì jīn qīngcài wǔ kuài.", "Được, một cân rau xanh năm đồng.") },
          { zh: "白菜", keys: ["白菜", "baicai", "báicài"], price: "三块一斤", sold: L("好，白菜三块。", "Hǎo, báicài sān kuài.", "Được, cải thảo ba đồng.") },
          { zh: "西红柿", keys: ["西红柿", "番茄", "xihongshi"], price: "四块一斤", sold: L("好，西红柿四块一斤。", "Hǎo, xīhóngshì sì kuài yì jīn.", "Được, cà chua bốn đồng một cân.") }
        ],
        opener: L("哎呀，来啦！今天的菜很新鲜。", "Āiyā, lái la! Jīntiān de cài hěn xīnxiān.", "Ối, cậu tới rồi! Rau hôm nay rất tươi."),
        choices: [
          { say: L("青菜多少钱？", "Qīngcài duōshao qián?", "Rau xanh bao nhiêu tiền?"), reply: L("青菜五块一斤。", "Qīngcài wǔ kuài yì jīn.", "Rau xanh năm đồng một cân.") },
          { say: L("我买一斤白菜。", "Wǒ mǎi yì jīn báicài.", "Tôi mua một cân cải thảo."), reply: L("好，白菜三块。", "Hǎo, báicài sān kuài.", "Được, cải thảo ba đồng."), item: "白菜" },
          { say: L("新鲜吗？", "Xīnxiān ma?", "Có tươi không?"), reply: L("刚摘的，很新鲜。", "Gāng zhāi de, hěn xīnxiān.", "Vừa hái, rất tươi.") }
        ],
        greet: L("你好呀！买点菜吗？", "Nǐ hǎo ya! Mǎi diǎn cài ma?", "Chào cậu! Mua ít rau không?"),
        bye: L("好，慢走！", "Hǎo, màn zǒu!", "Được, đi thong thả!"),
        price: L("青菜五块，白菜三块，西红柿四块，都是一斤。", "Qīngcài wǔ kuài, báicài sān kuài, xīhóngshì sì kuài, dōu shì yì jīn.", "Rau xanh năm, cải thảo ba, cà chua bốn, đều tính một cân."),
        fresh: L("今天的菜很新鲜，你摸一摸。", "Jīntiān de cài hěn xīnxiān, nǐ mō yì mō.", "Rau hôm nay rất tươi, cậu sờ thử đi."),
        haggle: L("哎呀，不能再少啦。", "Āiyā, bù néng zài shǎo la.", "Ối, không bớt thêm được đâu."),
        menu: L("青菜、白菜、西红柿，你要哪一种？", "Qīngcài, báicài, xīhóngshì, nǐ yào nǎ yì zhǒng?", "Rau xanh, cải thảo, cà chua, cậu lấy loại nào?"),
        dunno: [
          L("这个我不知道呀，我就卖菜。看看青菜吧。", "Zhège wǒ bù zhīdào ya, wǒ jiù mài cài. Kànkan qīngcài ba.", "Cái này tôi không biết, tôi chỉ bán rau. Xem rau xanh đi."),
          L("哎呀，你问这个我可不会。我这儿只有菜。", "Āiyā, nǐ wèn zhège wǒ kě bú huì. Wǒ zhèr zhǐ yǒu cài.", "Ối, hỏi cái này tôi không biết. Ở đây chỉ có rau.")
        ],
        topic: ["菜", "斤", "块", "新鲜", "便宜", "贵", "买", "要"]
      },
      {
        id: "meat", name: "王老板", stall: "肉摊", voice: "爽快，声音大",
        x: 18 * T, y: 3 * T + 36, shirt: "#fff", apron: "#e85d4c", hair: "#2a1c14", hat: true,
        goods: [
          { zh: "猪肉", keys: ["猪肉", "zhurou"], price: "二十块一斤", sold: L("好，一斤猪肉二十块。", "Hǎo, yì jīn zhūròu èrshí kuài.", "Được, một cân thịt lợn hai mươi đồng.") },
          { zh: "牛肉", keys: ["牛肉", "niurou"], price: "四十块一斤", sold: L("好，牛肉四十块一斤。", "Hǎo, niúròu sìshí kuài yì jīn.", "Được, thịt bò bốn mươi đồng một cân.") },
          { zh: "鸡腿", keys: ["鸡腿", "jitui"], price: "八块一个", sold: L("好，一个鸡腿八块。", "Hǎo, yí gè jītuǐ bā kuài.", "Được, một đùi gà tám đồng.") }
        ],
        opener: L("看肉吗？猪肉、牛肉都有！", "Kàn ròu ma? Zhūròu, niúròu dōu yǒu!", "Xem thịt không? Thịt lợn, thịt bò đều có!"),
        choices: [
          { say: L("猪肉多少钱？", "Zhūròu duōshao qián?", "Thịt lợn bao nhiêu?"), reply: L("猪肉二十块一斤。", "Zhūròu èrshí kuài yì jīn.", "Thịt lợn hai mươi đồng một cân.") },
          { say: L("我买一个鸡腿。", "Wǒ mǎi yí gè jītuǐ.", "Tôi mua một đùi gà."), reply: L("好，八块，给你。", "Hǎo, bā kuài, gěi nǐ.", "Được, tám đồng, của cậu."), item: "鸡腿" },
          { say: L("有牛肉吗？", "Yǒu niúròu ma?", "Có thịt bò không?"), reply: L("有，四十块一斤。", "Yǒu, sìshí kuài yì jīn.", "Có, bốn mươi đồng một cân.") }
        ],
        greet: L("你好！来看肉？", "Nǐ hǎo! Lái kàn ròu?", "Chào! Lại xem thịt?"),
        bye: L("好嘞，下次再来！", "Hǎo lei, xià cì zài lái!", "Được, lần sau lại đến!"),
        price: L("猪肉二十，牛肉四十，都是一斤。鸡腿八块一个。", "Zhūròu èrshí, niúròu sìshí, dōu shì yì jīn. Jītuǐ bā kuài yí gè.", "Thịt lợn hai mươi, thịt bò bốn mươi một cân. Đùi gà tám đồng một cái."),
        fresh: L("今早的肉，你放心。", "Jīn zǎo de ròu, nǐ fàngxīn.", "Thịt sáng nay, cậu yên tâm."),
        haggle: L("这价不能少，肉就这个价。", "Zhè jià bù néng shǎo, ròu jiù zhège jià.", "Giá này không bớt, thịt là giá đó."),
        menu: L("猪肉、牛肉、鸡腿，你要哪个？", "Zhūròu, niúròu, jītuǐ, nǐ yào nǎge?", "Thịt lợn, thịt bò, đùi gà, cậu lấy món nào?"),
        dunno: [
          L("这个我不知道，我就卖肉。", "Zhège wǒ bù zhīdào, wǒ jiù mài ròu.", "Cái này tôi không biết, tôi chỉ bán thịt."),
          L("别的我可说不上。看看猪肉吧。", "Biéde wǒ kě shuō bushàng. Kànkan zhūròu ba.", "Chuyện khác tôi không nói được. Xem thịt lợn đi.")
        ],
        topic: ["肉", "斤", "块", "新鲜", "便宜", "贵", "买", "要", "个"]
      },
      {
        id: "tofu", name: "刘阿姨", stall: "豆腐摊", voice: "温和，爱教人做菜",
        x: 4 * T, y: 7 * T + 36, shirt: "#fff", apron: "#f4f0e6", hair: "#3a2a22", bun: true,
        goods: [
          { zh: "豆腐", keys: ["豆腐", "doufu"], price: "两块一块", sold: L("好，一块豆腐两块。", "Hǎo, yí kuài dòufu liǎng kuài.", "Được, một miếng đậu phụ hai đồng.") },
          { zh: "豆浆", keys: ["豆浆", "doujiang"], price: "三块一杯", sold: L("好，一杯豆浆三块。趁热喝。", "Hǎo, yì bēi dòujiāng sān kuài. Chèn rè hē.", "Được, một cốc sữa đậu nành ba đồng. Uống nóng.") }
        ],
        opener: L("豆腐刚出锅，豆浆也热。", "Dòufu gāng chū guō, dòujiāng yě rè.", "Đậu phụ vừa ra nồi, sữa đậu cũng nóng."),
        choices: [
          { say: L("豆腐多少钱？", "Dòufu duōshao qián?", "Đậu phụ bao nhiêu?"), reply: L("豆腐两块一块。", "Dòufu liǎng kuài yí kuài.", "Đậu phụ hai đồng một miếng.") },
          { say: L("我买一杯豆浆。", "Wǒ mǎi yì bēi dòujiāng.", "Tôi mua một cốc sữa đậu."), reply: L("好，三块。慢慢喝。", "Hǎo, sān kuài. Mànmàn hē.", "Được, ba đồng. Uống từ từ."), item: "豆浆" },
          { say: L("怎么做？", "Zěnme zuò?", "Làm thế nào?"), reply: L("豆腐可以炒青菜，也很好喝汤。", "Dòufu kěyǐ chǎo qīngcài, yě hěn hǎo hē tāng.", "Đậu phụ xào rau được, nấu canh cũng ngon.") }
        ],
        greet: L("你好！喝豆浆吗？", "Nǐ hǎo! Hē dòujiāng ma?", "Chào! Uống sữa đậu không?"),
        bye: L("好，慢走。", "Hǎo, màn zǒu.", "Được, đi thong thả."),
        price: L("豆腐两块一块，豆浆三块一杯。", "Dòufu liǎng kuài yí kuài, dòujiāng sān kuài yì bēi.", "Đậu phụ hai đồng một miếng, sữa đậu ba đồng một cốc."),
        fresh: L("都是今早做的。", "Dōu shì jīn zǎo zuò de.", "Đều làm sáng nay."),
        haggle: L("豆浆已经很便宜啦。", "Dòujiāng yǐjīng hěn piányi la.", "Sữa đậu đã rẻ rồi."),
        menu: L("豆腐还是豆浆？", "Dòufu háishi dòujiāng?", "Đậu phụ hay sữa đậu?"),
        dunno: [
          L("这个我不大清楚，我就会做豆腐。", "Zhège wǒ bú dà qīngchu, wǒ jiù huì zuò dòufu.", "Cái này tôi không rõ, tôi chỉ biết làm đậu phụ.")
        ],
        topic: ["豆腐", "豆浆", "块", "杯", "买", "热"]
      },
      {
        id: "snack", name: "张哥", stall: "小吃摊", voice: "热心，说话快，爱推荐",
        x: 18 * T, y: 7 * T + 36, shirt: "#fff", apron: "#e07a3d", hair: "#2a1c14", hat: true,
        goods: [
          { zh: "煎饼", keys: ["煎饼", "jianbing"], price: "五块一个", sold: L("好，一个煎饼五块。加蛋吗？", "Hǎo, yí gè jiānbing wǔ kuài. Jiā dàn ma?", "Được, một cái bánh tráng năm đồng. Thêm trứng không?") },
          { zh: "烤肠", keys: ["烤肠", "kaochang"], price: "四块一根", sold: L("好，一根烤肠四块。小心烫。", "Hǎo, yì gēn kǎocháng sì kuài. Xiǎoxīn tàng.", "Được, một cây xúc xích nướng bốn đồng. Cẩn thận nóng.") }
        ],
        opener: L("煎饼、烤肠，热乎的！", "Jiānbing, kǎocháng, rèhu de!", "Bánh tráng, xúc xích nướng, nóng hổi!"),
        choices: [
          { say: L("煎饼多少钱？", "Jiānbing duōshao qián?", "Bánh tráng bao nhiêu?"), reply: L("煎饼五块一个。", "Jiānbing wǔ kuài yí gè.", "Bánh tráng năm đồng một cái.") },
          { say: L("我买一根烤肠。", "Wǒ mǎi yì gēn kǎocháng.", "Tôi mua một cây xúc xích nướng."), reply: L("好，四块，拿好。", "Hǎo, sì kuài, ná hǎo.", "Được, bốn đồng, cầm lấy."), item: "烤肠" },
          { say: L("哪个好吃？", "Nǎge hǎochī?", "Cái nào ngon?"), reply: L("煎饼管饱，烤肠香。你饿吗？", "Jiānbing guǎn bǎo, kǎocháng xiāng. Nǐ è ma?", "Bánh tráng no, xúc xích thơm. Cậu đói không?") }
        ],
        greet: L("嘿，吃点什么？", "Hēi, chī diǎn shénme?", "Này, ăn gì không?"),
        bye: L("好嘞，下次还来啊！", "Hǎo lei, xià cì hái lái a!", "Được, lần sau lại đến nhé!"),
        price: L("煎饼五块，烤肠四块。", "Jiānbing wǔ kuài, kǎocháng sì kuài.", "Bánh tráng năm đồng, xúc xích bốn đồng."),
        fresh: L("都是现做的，你闻闻。", "Dōu shì xiàn zuò de, nǐ wénwen.", "Đều làm tại chỗ, cậu ngửi đi."),
        haggle: L("小吃就这个价，不亏你。", "Xiǎochī jiù zhège jià, bù kuī nǐ.", "Đồ ăn vặt giá này, không thiệt cậu đâu."),
        menu: L("煎饼还是烤肠？", "Jiānbing háishi kǎocháng?", "Bánh tráng hay xúc xích?"),
        dunno: [
          L("这个我可说不上，我这儿就煎饼和烤肠。", "Zhège wǒ kě shuō bushàng, wǒ zhèr jiù jiānbing hé kǎocháng.", "Cái này tôi không nói được, ở đây chỉ có bánh tráng và xúc xích.")
        ],
        topic: ["煎饼", "烤肠", "饿", "好吃", "块", "买"]
      },
      {
        id: "fruit", name: "陈叔叔", stall: "水果摊", voice: "慢慢的，爱笑",
        x: 4 * T, y: 11 * T + 36, shirt: "#fff", apron: "#f2b84b", hair: "#3a2a22",
        goods: [
          { zh: "苹果", keys: ["苹果", "pingguo"], price: "六块一斤", sold: L("好，一斤苹果六块。", "Hǎo, yì jīn píngguǒ liù kuài.", "Được, một cân táo sáu đồng.") },
          { zh: "香蕉", keys: ["香蕉", "xiangjiao"], price: "五块一斤", sold: L("好，香蕉五块。", "Hǎo, xiāngjiāo wǔ kuài.", "Được, chuối năm đồng."), },
          { zh: "葡萄", keys: ["葡萄", "putao"], price: "十块一斤", sold: L("好，葡萄十块一斤。", "Hǎo, pútáo shí kuài yì jīn.", "Được, nho mười đồng một cân.") }
        ],
        opener: L("嘿嘿，水果要不要？苹果很甜。", "Hēihei, shuǐguǒ yào bú yào? Píngguǒ hěn tián.", "He he, trái cây không? Táo ngọt lắm."),
        choices: [
          { say: L("苹果多少钱？", "Píngguǒ duōshao qián?", "Táo bao nhiêu?"), reply: L("苹果六块一斤。", "Píngguǒ liù kuài yì jīn.", "Táo sáu đồng một cân.") },
          { say: L("我买一斤香蕉。", "Wǒ mǎi yì jīn xiāngjiāo.", "Tôi mua một cân chuối."), reply: L("好，五块，拿好。", "Hǎo, wǔ kuài, ná hǎo.", "Được, năm đồng, cầm lấy."), item: "香蕉" },
          { say: L("哪种甜？", "Nǎ zhǒng tián?", "Loại nào ngọt?"), reply: L("苹果甜，葡萄也甜。", "Píngguǒ tián, pútáo yě tián.", "Táo ngọt, nho cũng ngọt.") }
        ],
        greet: L("你好！吃点水果吧。", "Nǐ hǎo! Chī diǎn shuǐguǒ ba.", "Chào! Ăn ít trái cây đi."),
        bye: L("好，慢走。", "Hǎo, màn zǒu.", "Được, đi thong thả."),
        price: L("苹果六块，香蕉五块，葡萄十块，一斤。", "Píngguǒ liù kuài, xiāngjiāo wǔ kuài, pútáo shí kuài, yì jīn.", "Táo sáu, chuối năm, nho mười, một cân."),
        fresh: L("都是甜的，你尝一个？", "Dōu shì tián de, nǐ cháng yí gè?", "Đều ngọt, cậu nếm một quả?"),
        haggle: L("嘿嘿，再少我就亏了。", "Hēihei, zài shǎo wǒ jiù kuī le.", "He he, bớt nữa là tôi lỗ."),
        menu: L("苹果、香蕉、葡萄，你喜欢哪个？", "Píngguǒ, xiāngjiāo, pútáo, nǐ xǐhuan nǎge?", "Táo, chuối, nho, cậu thích loại nào?"),
        dunno: [
          L("这个我不知道，我只卖水果。", "Zhège wǒ bù zhīdào, wǒ zhǐ mài shuǐguǒ.", "Cái này tôi không biết, tôi chỉ bán trái cây."),
          L("哈哈，你问倒我了。看看苹果吧。", "Hāha, nǐ wèn dǎo wǒ le. Kànkan píngguǒ ba.", "Ha ha, cậu hỏi khó tôi rồi. Xem táo đi.")
        ],
        topic: ["水果", "果", "甜", "斤", "块", "买", "要", "新鲜"]
      },
      {
        id: "fish", name: "赵叔", stall: "鱼摊", voice: "话少",
        x: 18 * T, y: 11 * T + 36, shirt: "#fff", apron: "#4aa3d8", hair: "#2a1c14",
        goods: [
          { zh: "鱼", keys: ["鱼", "yu"], price: "十五块一斤", sold: L("好，一斤鱼十五块。", "Hǎo, yì jīn yú shíwǔ kuài.", "Được, một cân cá mười lăm đồng.") },
          { zh: "虾", keys: ["虾", "xia"], price: "二十五块一斤", sold: L("好，虾二十五块。", "Hǎo, xiā èrshíwǔ kuài.", "Được, tôm hai mươi lăm đồng.") }
        ],
        opener: L("买鱼吗？今早的。", "Mǎi yú ma? Jīn zǎo de.", "Mua cá không? Cá sáng nay."),
        choices: [
          { say: L("鱼多少钱？", "Yú duōshao qián?", "Cá bao nhiêu?"), reply: L("鱼十五块一斤。", "Yú shíwǔ kuài yì jīn.", "Cá mười lăm đồng một cân.") },
          { say: L("我买一斤虾。", "Wǒ mǎi yì jīn xiā.", "Tôi mua một cân tôm."), reply: L("好，二十五块。", "Hǎo, èrshíwǔ kuài.", "Được, hai mươi lăm đồng."), item: "虾" },
          { say: L("新鲜吗？", "Xīnxiān ma?", "Có tươi không?"), reply: L("今早的，很新鲜。", "Jīn zǎo de, hěn xīnxiān.", "Sáng nay, rất tươi.") }
        ],
        greet: L("嗯，你好。", "Ǹg, nǐ hǎo.", "Ừ, chào."),
        bye: L("嗯，走好。", "Ǹg, zǒu hǎo.", "Ừ, đi nhé."),
        price: L("鱼十五，虾二十五，一斤。", "Yú shíwǔ, xiā èrshíwǔ, yì jīn.", "Cá mười lăm, tôm hai mươi lăm, một cân."),
        fresh: L("今早捞的。", "Jīn zǎo lāo de.", "Sáng nay vớt."),
        haggle: L("不能少。", "Bù néng shǎo.", "Không bớt được."),
        menu: L("鱼和虾，要哪个？", "Yú hé xiā, yào nǎge?", "Cá và tôm, lấy món nào?"),
        dunno: [
          L("不知道。我这儿只有鱼和虾。", "Bù zhīdào. Wǒ zhèr zhǐ yǒu yú hé xiā.", "Không biết. Ở đây chỉ có cá và tôm."),
          L("这个我不懂。", "Zhège wǒ bù dǒng.", "Cái này tôi không hiểu.")
        ],
        topic: ["鱼", "虾", "斤", "块", "新鲜", "买", "要"]
      },
      {
        id: "bao", name: "周奶奶", stall: "包子摊", voice: "慈祥，爱让人再买一个",
        x: 7 * T, y: 12 * T + 24, shirt: "#fff", apron: "#f2a2c0", hair: "#6b5648", bun: true,
        goods: [
          { zh: "肉包", keys: ["肉包", "roubao"], price: "三块一个", sold: L("好，肉包三块。小心烫。", "Hǎo, ròubāo sān kuài. Xiǎoxīn tàng.", "Được, bánh bao thịt ba đồng. Cẩn thận nóng.") },
          { zh: "菜包", keys: ["菜包", "caibao"], price: "两块一个", sold: L("好，菜包两块。", "Hǎo, càibāo liǎng kuài.", "Được, bánh bao rau hai đồng.") }
        ],
        opener: L("孩子，热包子，刚出锅。", "Háizi, rè bāozi, gāng chū guō.", "Cháu, bánh bao nóng, vừa ra lò."),
        choices: [
          { say: L("肉包多少钱？", "Ròubāo duōshao qián?", "Bánh bao thịt bao nhiêu?"), reply: L("肉包三块一个。", "Ròubāo sān kuài yí gè.", "Bánh bao thịt ba đồng một cái.") },
          { say: L("我买一个菜包。", "Wǒ mǎi yí gè càibāo.", "Cháu mua một cái bánh bao rau."), reply: L("好，两块。要不要再来一个？", "Hǎo, liǎng kuài. Yào bú yào zài lái yí gè?", "Được, hai đồng. Lấy thêm một cái không?"), item: "菜包" },
          { say: L("还热吗？", "Hái rè ma?", "Còn nóng không?"), reply: L("刚出锅，还热呢。", "Gāng chū guō, hái rè ne.", "Vừa ra lò, còn nóng.") }
        ],
        greet: L("来啦，孩子。吃包子吗？", "Lái la, háizi. Chī bāozi ma?", "Tới rồi, cháu. Ăn bánh bao không?"),
        bye: L("好，慢走，路上小心。", "Hǎo, màn zǒu, lùshang xiǎoxīn.", "Được, đi thong thả, cẩn thận trên đường."),
        price: L("肉包三块，菜包两块，一个。", "Ròubāo sān kuài, càibāo liǎng kuài, yí gè.", "Bánh thịt ba đồng, bánh rau hai đồng, một cái."),
        fresh: L("刚出锅，你闻闻。", "Gāng chū guō, nǐ wénwen.", "Vừa ra lò, cháu ngửi đi."),
        haggle: L("奶奶不挣钱，不能再少了。", "Nǎinai bú zhèng qián, bù néng zài shǎo le.", "Bà không lấy lãi, không bớt thêm đâu."),
        menu: L("肉包还是菜包？", "Ròubāo háishi càibāo?", "Bánh thịt hay bánh rau?"),
        dunno: [
          L("这个奶奶不知道，奶奶只会蒸包子。", "Zhège nǎinai bù zhīdào, nǎinai zhǐ huì zhēng bāozi.", "Cái này bà không biết, bà chỉ biết hấp bánh bao."),
          L("哎呀，别的奶奶可不会。来个热包子吧。", "Āiyā, biéde nǎinai kě bú huì. Lái gè rè bāozi ba.", "Ối, chuyện khác bà không biết. Lấy cái bánh nóng đi.")
        ],
        topic: ["包", "热", "烫", "个", "块", "买", "要", "出锅"]
      },
      {
        id: "mei", name: "小美", stall: "买菜的", voice: "大学生，爱笑，话多", walker: true,
        x: 3 * T, y: 4 * T + 24, dir: "right", shirt: "#f2a2c0", hair: "#3a2a22",
        route: [[3, 4], [19, 4], [19, 8], [3, 8]], wi: 0,
        goods: [],
        opener: L("你好呀，你也来买菜？", "Nǐ hǎo ya, nǐ yě lái mǎi cài?", "Chào, cậu cũng đi mua đồ à?"),
        choices: [
          { say: L("你好！", "Nǐ hǎo!", "Chào!"), reply: L("你好！今天苹果很甜，我刚问过。", "Nǐ hǎo! Jīntiān píngguǒ hěn tián, wǒ gāng wèn guo.", "Chào! Táo hôm nay ngọt lắm, tôi vừa hỏi.") },
          { say: L("你买什么？", "Nǐ mǎi shénme?", "Cậu mua gì?"), reply: L("我想买青菜和豆腐，晚上炒一炒。", "Wǒ xiǎng mǎi qīngcài hé dòufu, wǎnshang chǎo yì chǎo.", "Tôi định mua rau và đậu phụ, tối xào.") },
          { say: L("哪儿便宜？", "Nǎr piányi?", "Chỗ nào rẻ?"), reply: L("白菜三块，挺便宜的。肉就贵一点。", "Báicài sān kuài, tǐng piányi de. Ròu jiù guì yìdiǎn.", "Cải thảo ba đồng, khá rẻ. Thịt thì đắt hơn một chút.") }
        ],
        greet: L("嗨！第一次来这个市场吗？", "Hāi! Dì yī cì lái zhège shìchǎng ma?", "Chào! Lần đầu đến chợ này à?"),
        bye: L("那我先去看看水果，回头见！", "Nà wǒ xiān qù kànkan shuǐguǒ, huítóu jiàn!", "Thế tôi đi xem trái cây, gặp lại!"),
        price: L("我记得青菜五块，苹果六块，你再问问摊主。", "Wǒ jìde qīngcài wǔ kuài, píngguǒ liù kuài, nǐ zài wènwen tānzhǔ.", "Tôi nhớ rau năm đồng, táo sáu đồng, cậu hỏi lại chủ quầy."),
        fresh: L("今早的菜看着挺新鲜。", "Jīn zǎo de cài kànzhe tǐng xīnxiān.", "Rau sáng nay trông khá tươi."),
        haggle: L("哈哈，我也想便宜一点，可他们不让。", "Hāha, wǒ yě xiǎng piányi yìdiǎn, kě tāmen bú ràng.", "Ha ha, tôi cũng muốn rẻ hơn, nhưng họ không bớt."),
        menu: L("你想吃什么？我可以陪你看看。", "Nǐ xiǎng chī shénme? Wǒ kěyǐ péi nǐ kànkan.", "Cậu muốn ăn gì? Tôi đi xem cùng được."),
        dunno: [
          L("这个我也不太懂，咱们问问摊主吧。", "Zhège wǒ yě bú tài dǒng, zánmen wènwen tānzhǔ ba.", "Cái này tôi cũng không rõ, mình hỏi chủ quầy đi.")
        ],
        topic: ["买", "菜", "便宜", "吃"]
      },
      {
        id: "zhou", name: "老周", stall: "买菜的", voice: "爱比价，说话慢", walker: true,
        x: 16 * T, y: 8 * T + 24, dir: "left", shirt: "#d6c4a8", hair: "#6b5648",
        route: [[16, 8], [4, 8], [4, 12], [16, 12]], wi: 0,
        goods: [],
        opener: L("小伙子，看什么呢？", "Xiǎohuǒzi, kàn shénme ne?", "Cậu xem gì thế?"),
        choices: [
          { say: L("你好。", "Nǐ hǎo.", "Chào ông."), reply: L("你好。肉太贵了，我看看鱼。", "Nǐ hǎo. Ròu tài guì le, wǒ kànkan yú.", "Chào. Thịt đắt quá, tôi xem cá.") },
          { say: L("你买了吗？", "Nǐ mǎi le ma?", "Ông mua chưa?"), reply: L("买了两个包子，还热呢。", "Mǎi le liǎng gè bāozi, hái rè ne.", "Mua hai cái bánh bao, còn nóng.") },
          { say: L("推荐一下？", "Tuījiàn yíxià?", "Giới thiệu một chút?"), reply: L("豆腐摊的豆浆不错，三块一杯。", "Dòufu tān de dòujiāng búcuò, sān kuài yì bēi.", "Sữa đậu ở quầy đậu phụ cũng được, ba đồng một cốc.") }
        ],
        greet: L("来啦。慢慢看，别急。", "Lái la. Mànmàn kàn, bié jí.", "Đến rồi. Xem từ từ, đừng vội."),
        bye: L("好，你去吧。我再转转。", "Hǎo, nǐ qù ba. Wǒ zài zhuànzhuan.", "Được, cậu đi đi. Tôi đi vòng thêm."),
        price: L("我比过了，鸡蛋没有，煎饼五块。", "Wǒ bǐ guo le, jīdàn méiyǒu, jiānbing wǔ kuài.", "Tôi so rồi, không có trứng gà, bánh tráng năm đồng."),
        fresh: L("鱼看着还行，你自己看眼睛。", "Yú kànzhe hái xíng, nǐ zìjǐ kàn yǎnjing.", "Cá trông cũng được, cậu tự nhìn mắt cá."),
        haggle: L("能少就少，不能少就算了。", "Néng shǎo jiù shǎo, bù néng shǎo jiù suàn le.", "Bớt được thì bớt, không được thì thôi."),
        menu: L("你家里几口人？买多了吃不完。", "Nǐ jiāli jǐ kǒu rén? Mǎi duō le chī bu wán.", "Nhà cậu mấy người? Mua nhiều ăn không hết."),
        dunno: [
          L("这个我没问。你去摊上问问。", "Zhège wǒ méi wèn. Nǐ qù tān shang wènwen.", "Cái này tôi chưa hỏi. Cậu ra quầy hỏi đi.")
        ],
        topic: ["买", "贵", "便宜", "吃"]
      },
      {
        id: "dou", name: "豆豆", stall: "买菜的", voice: "小孩，礼貌，想吃包子", walker: true,
        x: 10.5 * T, y: 6 * T, dir: "down", shirt: "#7ec8ea", hair: "#2a1c14",
        route: [[10, 4], [10, 12], [14, 12], [14, 4]], wi: 0,
        goods: [],
        opener: L("哥哥姐姐，你们好。", "Gēge jiějie, nǐmen hǎo.", "Anh chị ơi, chào."),
        choices: [
          { say: L("你好，小朋友。", "Nǐ hǎo, xiǎopéngyou.", "Chào em."), reply: L("你好！我想吃肉包，可是要问奶奶。", "Nǐ hǎo! Wǒ xiǎng chī ròubāo, kěshì yào wèn nǎinai.", "Chào! Em muốn ăn bánh bao thịt, nhưng phải hỏi bà.") },
          { say: L("你跟谁来的？", "Nǐ gēn shéi lái de?", "Em đi với ai?"), reply: L("跟妈妈。妈妈在买青菜。", "Gēn māma. Māma zài mǎi qīngcài.", "Với mẹ. Mẹ đang mua rau.") },
          { say: L("包子好吃吗？", "Bāozi hǎochī ma?", "Bánh bao ngon không?"), reply: L("好吃！肉包三块，菜包两块。", "Hǎochī! Ròubāo sān kuài, càibāo liǎng kuài.", "Ngon! Bánh thịt ba đồng, bánh rau hai đồng.") }
        ],
        greet: L("你好！你也买包子吗？", "Nǐ hǎo! Nǐ yě mǎi bāozi ma?", "Chào! Anh/chị cũng mua bánh bao à?"),
        bye: L("那我去找妈妈了，再见。", "Nà wǒ qù zhǎo māma le, zàijiàn.", "Thế em đi tìm mẹ, tạm biệt."),
        price: L("我只知道包子。肉包三块。", "Wǒ zhǐ zhīdào bāozi. Ròubāo sān kuài.", "Em chỉ biết bánh bao. Bánh thịt ba đồng."),
        fresh: L("包子还热，我闻见了。", "Bāozi hái rè, wǒ wénjiàn le.", "Bánh bao còn nóng, em ngửi thấy rồi."),
        haggle: L("奶奶说不能再少啦。", "Nǎinai shuō bù néng zài shǎo la.", "Bà nói không bớt thêm được."),
        menu: L("我要肉包。你呢？", "Wǒ yào ròubāo. Nǐ ne?", "Em lấy bánh thịt. Còn anh/chị?"),
        dunno: [
          L("这个我不知道，我还小。", "Zhège wǒ bù zhīdào, wǒ hái xiǎo.", "Cái này em không biết, em còn bé.")
        ],
        topic: ["包", "妈妈", "吃", "热"]
      },
      {
        id: "fang", name: "阿芳", stall: "买菜的", voice: "爽快，爱聊怎么做菜", walker: true,
        x: 2 * T, y: 4 * T + 24, dir: "right", shirt: "#f2b84b", hair: "#3a2a22",
        route: [[2, 4], [9, 4], [9, 8], [2, 8]], wi: 0,
        goods: [],
        opener: L("哎，青菜今天不错。", "Āi, qīngcài jīntiān búcuò.", "Ê, rau hôm nay ổn đấy."),
        choices: [
          { say: L("你好。", "Nǐ hǎo.", "Chào chị."), reply: L("你好！我正想买青菜，晚上炒肉。", "Nǐ hǎo! Wǒ zhèng xiǎng mǎi qīngcài, wǎnshang chǎo ròu.", "Chào! Tôi đang định mua rau, tối xào thịt.") },
          { say: L("怎么炒？", "Zěnme chǎo?", "Xào thế nào?"), reply: L("先炒肉，再下青菜，很快就熟。", "Xiān chǎo ròu, zài xià qīngcài, hěn kuài jiù shú.", "Xào thịt trước, rồi cho rau, chín rất nhanh.") },
          { say: L("你买多少？", "Nǐ mǎi duōshao?", "Chị mua bao nhiêu?"), reply: L("一斤就够。家里两个人。", "Yì jīn jiù gòu. Jiāli liǎng gè rén.", "Một cân là đủ. Nhà hai người.") }
        ],
        greet: L("你好呀，一起看菜？", "Nǐ hǎo ya, yìqǐ kàn cài?", "Chào, cùng xem rau không?"),
        bye: L("好，我再去看看豆腐。", "Hǎo, wǒ zài qù kànkan dòufu.", "Được, tôi đi xem đậu phụ thêm."),
        price: L("青菜五块一斤，我觉得还行。", "Qīngcài wǔ kuài yì jīn, wǒ juéde hái xíng.", "Rau năm đồng một cân, tôi thấy cũng được."),
        fresh: L("叶子还水灵，今早到的。", "Yèzi hái shuǐlíng, jīn zǎo dào de.", "Lá còn tươi, sáng nay mới tới."),
        haggle: L("五块我能接受，再少他们不卖。", "Wǔ kuài wǒ néng jiēshòu, zài shǎo tāmen bú mài.", "Năm đồng tôi chịu, rẻ hơn họ không bán."),
        menu: L("你晚上做什么？我打算青菜炒肉。", "Nǐ wǎnshang zuò shénme? Wǒ dǎsuàn qīngcài chǎo ròu.", "Tối cậu nấu gì? Tôi định rau xào thịt."),
        dunno: [
          L("这个我没留心。你去问问摊主。", "Zhège wǒ méi liúxīn. Nǐ qù wènwen tānzhǔ.", "Cái này tôi không để ý. Cậu hỏi chủ quầy đi.")
        ],
        topic: ["青菜", "炒", "买", "吃"]
      },
      {
        id: "jun", name: "小军", stall: "买菜的", voice: "年轻人，嘴馋，爱吃小吃", walker: true,
        x: 11 * T, y: 8 * T + 24, dir: "up", shirt: "#7b4bb5", hair: "#2a1c14",
        route: [[11, 8], [11, 4], [19, 4], [19, 8]], wi: 0,
        goods: [],
        opener: L("煎饼好香啊。", "Jiānbing hǎo xiāng a.", "Bánh tráng thơm quá."),
        choices: [
          { say: L("你好！", "Nǐ hǎo!", "Chào!"), reply: L("你好！我先去买煎饼，再看烤肠。", "Nǐ hǎo! Wǒ xiān qù mǎi jiānbing, zài kàn kǎocháng.", "Chào! Tôi mua bánh tráng trước, rồi xem xúc xích nướng.") },
          { say: L("你吃过了吗？", "Nǐ chī guo le ma?", "Cậu ăn chưa?"), reply: L("还没。煎饼五块一个，我要一个。", "Hái méi. Jiānbing wǔ kuài yí gè, wǒ yào yí gè.", "Chưa. Bánh năm đồng một cái, tôi lấy một.") },
          { say: L("哪家好吃？", "Nǎ jiā hǎochī?", "Quầy nào ngon?"), reply: L("小吃摊的烤肠挺香，四块一根。", "Xiǎochī tān de kǎocháng tǐng xiāng, sì kuài yì gēn.", "Xúc xích ở quầy đồ ăn vặt khá thơm, bốn đồng một cây.") }
        ],
        greet: L("嘿，你也逛吃的？", "Hēi, nǐ yě guàng chī de?", "Này, cậu cũng đi ăn vặt à?"),
        bye: L("那我先去排队，一会儿见。", "Nà wǒ xiān qù páiduì, yíhuìr jiàn.", "Thế tôi đi xếp hàng, lát gặp."),
        price: L("煎饼五块，烤肠四块，我问过了。", "Jiānbing wǔ kuài, kǎocháng sì kuài, wǒ wèn guo le.", "Bánh năm đồng, xúc xích bốn đồng, tôi hỏi rồi."),
        fresh: L("刚摊出来的，还烫。", "Gāng tān chūlái de, hái tàng.", "Vừa làm xong, còn nóng."),
        haggle: L("小吃他们不怎么还价。", "Xiǎochī tāmen bù zěnme huánjià.", "Đồ ăn vặt họ ít mặc cả."),
        menu: L("你要煎饼还是烤肠？", "Nǐ yào jiānbing háishi kǎocháng?", "Cậu lấy bánh tráng hay xúc xích?"),
        dunno: [
          L("别的我还没看。先吃点热的吧。", "Biéde wǒ hái méi kàn. Xiān chī diǎn rè de ba.", "Cái khác tôi chưa xem. Ăn cái nóng đã.")
        ],
        topic: ["煎饼", "烤肠", "吃", "香"]
      },
      {
        id: "shu", name: "李叔", stall: "买菜的", voice: "稳重，爱挑鱼", walker: true,
        x: 16 * T, y: 12 * T + 24, dir: "left", shirt: "#0f766e", hair: "#4a382c",
        route: [[16, 12], [7, 12], [7, 8], [16, 8]], wi: 0,
        goods: [],
        opener: L("鱼看着还活。", "Yú kànzhe hái huó.", "Cá trông còn sống."),
        choices: [
          { say: L("您好。", "Nín hǎo.", "Chào chú."), reply: L("你好。我看看鱼，晚上做鱼吃。", "Nǐ hǎo. Wǒ kànkan yú, wǎnshang zuò yú chī.", "Chào. Tôi xem cá, tối nấu cá ăn.") },
          { say: L("鱼新鲜吗？", "Yú xīnxiān ma?", "Cá tươi không?"), reply: L("眼睛亮，鳃还红，可以买。", "Yǎnjing liàng, sāi hái hóng, kěyǐ mǎi.", "Mắt sáng, mang còn đỏ, mua được.") },
          { say: L("多少钱？", "Duōshao qián?", "Bao nhiêu?"), reply: L("鱼十五一斤。虾更贵，二十五。", "Yú shíwǔ yì jīn. Xiā gèng guì, èrshíwǔ.", "Cá mười lăm một cân. Tôm đắt hơn, hai mươi lăm.") }
        ],
        greet: L("来看鱼？慢慢挑。", "Lái kàn yú? Mànmàn tiāo.", "Đến xem cá à? Chọn từ từ."),
        bye: L("好，我再闻闻。你先去吧。", "Hǎo, wǒ zài wénwen. Nǐ xiān qù ba.", "Được, tôi ngửi thêm. Cậu đi trước đi."),
        price: L("鱼十五，虾二十五，都是一斤。", "Yú shíwǔ, xiā èrshíwǔ, dōu shì yì jīn.", "Cá mười lăm, tôm hai mươi lăm, đều một cân."),
        fresh: L("要看眼睛和鳃，别只看颜色。", "Yào kàn yǎnjing hé sāi, bié zhǐ kàn yánsè.", "Phải nhìn mắt và mang, đừng chỉ nhìn màu."),
        haggle: L("鲜鱼不好砍价，差一两块就算了。", "Xiān yú bù hǎo kǎnjià, chà yì liǎng kuài jiù suàn le.", "Cá tươi khó mặc cả, chênh một hai đồng thì thôi."),
        menu: L("烧着吃还是蒸着吃？我一般烧着吃。", "Shāo zhe chī háishi zhēng zhe chī? Wǒ yìbān shāo zhe chī.", "Kho ăn hay hấp ăn? Tôi thường kho."),
        dunno: [
          L("菜和肉我不太懂。鱼我倒是常买。", "Cài hé ròu wǒ bú tài dǒng. Yú wǒ dàoshì cháng mǎi.", "Rau với thịt tôi không rành. Cá thì tôi hay mua.")
        ],
        topic: ["鱼", "虾", "新鲜", "买"]
      }
    ];

    const stationNpcs = [
      {
        id: "tix", name: "小李", stall: "售票处", voice: "麻利，提醒旅客带证件",
        x: 5 * T, y: 6 * T + 36, dir: "down", shirt: "#fff", apron: "#3b82f6", hair: "#2a1c14",
        goods: [
          { zh: "火车票", keys: ["火车票", "车票", "huochepiao", "chetiao", "票", "piao"], price: "一张一百二", sold: L("好，一张一百二。记得带身份证。", "Hǎo, yì zhāng yìbǎi èr. Jìde dài shēnfènzhèng.", "Được, một vé một trăm hai mươi đồng. Nhớ mang căn cước.") },
          { zh: "学生票", keys: ["学生票", "xueshengpiao"], price: "一张六十", sold: L("好，学生票六十。要学生证。", "Hǎo, xuéshēng piào liùshí. Yào xuéshēngzhèng.", "Được, vé sinh viên sáu mươi đồng. Cần thẻ sinh viên.") }
        ],
        opener: L("你好！去哪儿？车票还有。", "Nǐ hǎo! Qù nǎr? Chēpiào hái yǒu.", "Chào! Đi đâu? Vẫn còn vé."),
        choices: [
          { say: L("我要一张去上海的票。", "Wǒ yào yì zhāng qù Shànghǎi de piào.", "Tôi muốn một vé đi Thượng Hải."), reply: L("好，一百二。取票机刷身份证就行。", "Hǎo, yìbǎi èr. Qǔpiào jī shuā shēnfènzhèng jiù xíng.", "Được, một trăm hai mươi. Máy lấy vé quẹt căn cước là được."), item: "火车票" },
          { say: L("儿童票多少钱？", "Értóng piào duōshao qián?", "Vé trẻ em bao nhiêu?"), reply: L("一米二以下半价，七十。", "Yì mǐ èr yǐxià bànjià, qīshí.", "Dưới 1m2 được nửa giá, bảy mươi.") },
          { say: L("下午有去广州的车吗？", "Xiàwǔ yǒu qù Guǎngzhōu de chē ma?", "Chiều có tàu đi Quảng Châu không?"), reply: L("两点和四点半都有，看大屏幕。", "Liǎng diǎn hé sì diǎn bàn dōu yǒu, kàn dà píngmù.", "Hai giờ và bốn giờ rưỡi đều có, xem màn hình lớn.") }
        ],
        greet: L("你好！买票吗？快点，车不等人。", "Nǐ hǎo! Mǎi piào ma? Kuài diǎn, chē bù děng rén.", "Chào! Mua vé không? Nhanh lên, tàu không chờ đâu."),
        bye: L("好，拿好票，别迟到。", "Hǎo, ná hǎo piào, bié chídào.", "Được, cầm vé kỹ, đừng trễ."),
        price: L("火车票一百二，学生票六十，儿童半价。", "Huǒchē piào yìbǎi èr, xuéshēng piào liùshí, értóng bànjià.", "Vé tàu một trăm hai mươi, vé sinh viên sáu mươi, trẻ em nửa giá."),
        fresh: L("票是今天的，有效。", "Piào shì jīntiān de, yǒuxiào.", "Vé là của hôm nay, còn hiệu lực."),
        haggle: L("票价是定的，不能少。", "Piàojià shì dìng de, bù néng shǎo.", "Giá vé là cố định, không bớt được."),
        menu: L("硬座、硬卧，你要哪种？", "Yìngzuò, yìngwò, nǐ yào nǎ zhǒng?", "Ngồi cứng, nằm cứng, cậu lấy loại nào?"),
        when: L("几点的车我记不全，看大屏幕或问工作人员。", "Jǐ diǎn de chē wǒ jì bu quán, kàn dà píngmù huò wèn gōngzuò rényuán.", "Tôi không nhớ hết mấy giờ có tàu, xem màn hình lớn hoặc hỏi nhân viên."),
        dunno: [
          L("这个我不知道，问站务员吧。", "Zhège wǒ bù zhīdào, wèn zhànwùyuán ba.", "Cái này tôi không biết, hỏi nhân viên ga đi."),
          L("车次表在那边电子屏，你自己看。", "Chēcì biǎo zài nàbiān diànzǐ píng, nǐ zìjǐ kàn.", "Bảng giờ tàu ở màn hình điện tử kia, cậu tự xem.")
        ],
        topic: ["票", "车", "点", "块", "买", "要", "站", "身份证"]
      },
      {
        id: "kiosk", name: "周姐", stall: "小卖部", voice: "慢悠悠，什么都卖",
        x: 16 * T, y: 6 * T + 36, dir: "down", shirt: "#fff", apron: "#f2a2c0", hair: "#6b5648", bun: true,
        goods: [
          { zh: "矿泉水", keys: ["矿泉水", "瓶装水", "水", "shuǐ"], price: "两块一瓶", sold: L("好，两块一瓶。冰的还是常温？", "Hǎo, liǎng kuài yì píng. Bīng de háishi chángwēn?", "Được, hai đồng một chai. Lạnh hay thường?") },
          { zh: "面包", keys: ["面包", "miànbāo"], price: "三块一个", sold: L("好，三块。路上吃，别饿着。", "Hǎo, sān kuài. Lùshang chī, bié èzhe.", "Được, ba đồng. Ăn trên đường, đừng đói.") },
          { zh: "饼干", keys: ["饼干", "bǐnggān"], price: "五块一包", sold: L("好，五块一包。解馋正好。", "Hǎo, wǔ kuài yì bāo. Jiěchán zhèng hǎo.", "Được, năm đồng một gói. Ăn vặt vừa hay.") }
        ],
        opener: L("旅客，喝点什么？水、面包都有。", "Lǚkè, hē diǎn shénme? Shuǐ, miànbāo dōu yǒu.", "Khách ơi, uống gì không? Có nước, bánh mì."),
        choices: [
          { say: L("矿泉水多少钱？", "Kuàngquánshuǐ duōshao qián?", "Nước khoáng bao nhiêu?"), reply: L("两块一瓶，冰的在冰柜。", "Liǎng kuài yì píng, bīng de zài bīngguì.", "Hai đồng một chai, loại lạnh ở tủ đá.") },
          { say: L("我买一个面包。", "Wǒ mǎi yí gè miànbāo.", "Tôi mua một cái bánh mì."), reply: L("好，三块。路上吃吧。", "Hǎo, sān kuài. Lùshang chī ba.", "Được, ba đồng. Ăn trên đường nhé."), item: "面包" },
          { say: L("有什么吃的？", "Yǒu shénme chī de?", "Có gì ăn không?"), reply: L("面包、饼干，还有水。饿了就吃点。", "Miànbāo, bǐnggān, hái yǒu shuǐ. È le jiù chī diǎn.", "Bánh mì, bánh quy, còn có nước. Đói thì ăn chút.") }
        ],
        greet: L("你好呀，赶车吗？买点吃的？", "Nǐ hǎo ya, gǎn chē ma? Mǎi diǎn chī de?", "Chào cậu, đuổi tàu à? Mua ít đồ ăn không?"),
        bye: L("好，慢走，车别误了。", "Hǎo, màn zǒu, chē bié wù le.", "Được, đi thong thả, đừng lỡ tàu."),
        price: L("水两块，面包三块，饼干五块。", "Shuǐ liǎng kuài, miànbāo sān kuài, bǐnggān wǔ kuài.", "Nước hai, bánh mì ba, bánh quy năm đồng."),
        fresh: L("都是新到的，你看日期。", "Dōu shì xīn dào de, nǐ kàn rìqī.", "Đều mới về, cậu xem hạn dùng."),
        haggle: L("零食就这个价啦。", "Língshí jiù zhège jià la.", "Đồ ăn vặt giá này thôi."),
        menu: L("水、面包、饼干，你要哪个？", "Shuǐ, miànbāo, bǐnggān, nǐ yào nǎge?", "Nước, bánh mì, bánh quy, lấy món nào?"),
        dunno: [
          L("这个我不清楚，我就管货架。", "Zhège wǒ bù qīngchu, wǒ jiù guǎn huòjià.", "Cái này tôi không rõ, tôi chỉ trông kệ hàng."),
          L("你去看票的地方问吧，我卖吃的。", "Nǐ qù kàn piào de dìfang wèn ba, wǒ mài chī de.", "Cậu ra chỗ xem vé hỏi đi, tôi bán đồ ăn.")
        ],
        topic: ["水", "面包", "饼干", "块", "买", "吃", "饿"]
      },
      {
        id: "noodle", name: "刘师傅", stall: "面摊", voice: "热情，手快，面讲究",
        x: 10 * T, y: 6 * T + 36, dir: "down", shirt: "#fff", apron: "#e07a3d", hair: "#2a1c14",
        goods: [
          { zh: "牛肉面", keys: ["牛肉面", "niuroumian", "面", "miàn"], price: "十五块一碗", sold: L("好，十五块。汤是老汤，放心。", "Hǎo, shíwǔ kuài. Tāng shì lǎo tāng, fàngxīn.", "Được, mười lăm đồng. Nước dùng là nước dùng lâu năm, yên tâm.") },
          { zh: "茶叶蛋", keys: ["茶叶蛋", "茶叶", "蛋", "dàn"], price: "三块一个", sold: L("好，三块。卤得透。", "Hǎo, sān kuài. Lǔ de tòu.", "Được, ba đồng. Om sẫm đậm.") },
          { zh: "豆浆", keys: ["豆浆", "dòujiāng"], price: "两块一杯", sold: L("好，两块。趁热喝。", "Hǎo, liǎng kuài. Chèn rè hē.", "Được, hai đồng. Uống nóng nhé.") }
        ],
        opener: L("饿了吧？牛肉面、茶叶蛋，热乎的！", "È le ba? Niúròu miàn, cháyè dàn, rèhu de!", "Đói rồi à? Mì bò, trứng trà, nóng hổi!"),
        choices: [
          { say: L("牛肉面多少钱？", "Niúròu miàn duōshao qián?", "Mì bò bao nhiêu?"), reply: L("十五块一碗，加蛋另算。", "Shíwǔ kuài yì wǎn, jiā dàn lìng suàn.", "Mười lăm đồng một tô, thêm trứng tính riêng.") },
          { say: L("我买一碗牛肉面。", "Wǒ mǎi yì wǎn niúròu miàn.", "Tôi mua một tô mì bò."), reply: L("好，十五块。带走还是坐下？", "Hǎo, shíwǔ kuài. Dàizǒu háishi zuò xià?", "Được, mười lăm đồng. Mang đi hay ngồi ăn?"), item: "牛肉面" },
          { say: L("面好吃吗？", "Miàn hǎochī ma?", "Mì ngon không?"), reply: L("现拉的面，老汤底，赶车吃正好。", "Xiàn lā de miàn, lǎo tāngdǐ, gǎn chē chī zhèng hǎo.", "Mì kéo tươi, nước dùng lâu năm, ăn trước khi lên tàu vừa hay.") }
        ],
        greet: L("来啦！赶时间还是坐下吃？", "Lái la! Gǎn shíjiān háishi zuò xià chī?", "Tới rồi! Vội hay ngồi ăn?"),
        bye: L("好，慢走，别误了车！", "Hǎo, màn zǒu, bié wù le chē!", "Được, đi thong thả, đừng lỡ tàu!"),
        price: L("牛肉面十五，茶叶蛋三块，豆浆两块。", "Niúròu miàn shíwǔ, cháyè dàn sān kuài, dòujiāng liǎng kuài.", "Mì bò mười lăm, trứng trà ba, sữa đậu hai đồng."),
        fresh: L("面是现拉的，汤是老汤。", "Miàn shì xiàn lā de, tāng shì lǎo tāng.", "Mì là kéo tươi, nước dùng lâu năm."),
        haggle: L("食堂价，不能再少。", "Shítáng jià, bù néng zài shǎo.", "Giá căng tin, không bớt được."),
        menu: L("牛肉面还是汤面？茶叶蛋也有。", "Niúròu miàn háishi tāngmiàn? Cháyè dàn yě yǒu.", "Mì bò hay mì nước? Có cả trứng trà."),
        dunno: [
          L("这个我不知道，我就管厨房。", "Zhège wǒ bù zhīdào, wǒ jiù guǎn chúfáng.", "Cái này tôi không biết, tôi chỉ trông bếp."),
          L("菜谱我可背不下来，尝尝就知道。", "Càipǔ wǒ kě bèi bu xiàlai, chángtang jiù zhīdào.", "Tôi không thuộc thực đơn đâu, nếm thử là biết.")
        ],
        topic: ["面", "饭", "饿", "热", "块", "吃", "蛋", "汤"]
      },
      {
        id: "porter", name: "小马", stall: "搬运行李的", voice: "力气大，热心", walker: true,
        x: 16 * T, y: 8 * T + 24, dir: "left", shirt: "#f2b84b", hair: "#2a1c14", hat: true,
        route: [[16, 7], [6, 7], [6, 10], [16, 10]], wi: 0,
        goods: [],
        opener: L("师傅，需要搬行李吗？五块一件。", "Shīfu, xūyào bān xíngli ma? Wǔ kuài yí jiàn.", "Chú ơi, cần khuân hành lý không? Năm đồng một kiện."),
        choices: [
          { say: L("你能帮我搬吗？", "Nǐ néng bāng wǒ bān ma?", "Chú giúp tôi khuân được không?"), reply: L("能！五块一件，重的也不怕。", "Néng! Wǔ kuài yí jiàn, zhòng de yě bù pà.", "Được! Năm đồng một kiện, nặng cũng không sợ.") },
          { say: L("去哪个站台？", "Qù nǎge zhàntái?", "Đi sân ga nào?"), reply: L("二站台，跟我来就行。", "Èr zhàntái, gēn wǒ lái jiù xíng.", "Sân ga số hai, đi theo tôi là được.") },
          { say: L("行李很多怎么办？", "Xíngli hěn duō zěnme bàn?", "Hành lý nhiều thì sao?"), reply: L("没事，我力气大，一次能拿三件。", "Méi shì, wǒ lìqi dà, yí cì néng ná sān jiàn.", "Không sao, tôi khỏe, một lần xách ba kiện.") }
        ],
        greet: L("师傅！行李重不重？我帮你拿。", "Shīfu! Xíngli zhòng bu zhòng? Wǒ bāng nǐ ná.", "Chú ơi! Hành lý nặng không? Tôi khuân cho."),
        bye: L("好嘞，师傅，车不等人！", "Hǎo lei, shīfu, chē bù děng rén!", "Được, chú ơi, tàu không chờ đâu!"),
        price: L("小件五块，大件十块。", "Xiǎojiàn wǔ kuài, dàjiàn shí kuài.", "Kiện nhỏ năm đồng, kiện to mười đồng."),
        fresh: L("我天天搬，手不疼。", "Wǒ tiāntiān bān, shǒu bù téng.", "Ngày nào tôi cũng khuân, tay không đau."),
        haggle: L("力气活，就这个价。", "Lìqi huó, jiù zhège jià.", "Việc nặng, giá này thôi."),
        menu: L("行李多不多？我给你算算。", "Xíngli duō bu duō? Wǒ gěi nǐ suàn suàn.", "Hành lý nhiều không? Tôi tính cho."),
        dunno: [
          L("车次我记不住，你看电子屏。", "Chēcì wǒ jì bu zhù, nǐ kàn diànzǐ píng.", "Tôi không nhớ giờ tàu, cậu xem màn hình đi."),
          L("这个我说不好，问站务员吧。", "Zhège wǒ shuō bù hǎo, wèn zhànwùyuán ba.", "Cái này tôi không rõ, hỏi nhân viên ga đi.")
        ],
        topic: ["行李", "搬", "站", "车", "块", "要"]
      },
      {
        id: "rain", name: "小雨", stall: "等车的", voice: "学生，紧张，要考试", walker: true,
        x: 4 * T, y: 8 * T + 24, dir: "right", shirt: "#7ec8ea", hair: "#2a1c14",
        route: [[4, 8], [12, 8], [12, 11], [4, 11]], wi: 0,
        goods: [],
        opener: L("哎，你也坐这趟车吗？", "Āi, nǐ yě zuò zhè tàng chē ma?", "Này, cậu cũng đi chuyến này à?"),
        choices: [
          { say: L("你去哪儿？", "Nǐ qù nǎr?", "Cậu đi đâu?"), reply: L("去省城考试，紧张死了。", "Qù shěngchéng kǎoshì, jǐnzhāng sǐ le.", "Đi tỉnh thi, căng thẳng chết đi được.") },
          { say: L("几点开车？", "Jǐ diǎn kāichē?", "Mấy giờ tàu chạy?"), reply: L("九点半，还有半小时。", "Jiǔ diǎn bàn, hái yǒu bàn xiǎoshí.", "Chín giờ rưỡi, còn nửa tiếng.") },
          { say: L("我帮你拿行李？", "Wǒ bāng nǐ ná xíngli?", "Tôi giúp cậu xách hành lý không?"), reply: L("不用啦，谢谢，我就一个包。", "Bú yòng la, xièxie, wǒ jiù yí gè bāo.", "Không cần, cảm ơn, tôi chỉ có một cặp.") }
        ],
        greet: L("你好！一起等车吗？", "Nǐ hǎo! Yìqǐ děng chē ma?", "Chào! Cùng chờ tàu không?"),
        bye: L("那我先走了，别误了车！", "Nà wǒ xiān zǒu le, bié wù le chē!", "Thế tôi đi trước, đừng lỡ tàu nhé!"),
        price: L("我不太懂票价，你问小李吧。", "Wǒ bú tài dǒng piàojià, nǐ wèn Xiǎo Lǐ ba.", "Tôi không rõ giá vé, cậu hỏi anh Lý đi."),
        fresh: L("我紧张得吃不下饭。", "Wǒ jǐnzhāng de chī bu xià fàn.", "Tôi căng thẳng không ăn nổi."),
        haggle: L("考试重要，钱不是问题。", "Kǎoshì zhòngyào, qián bú shì wèntí.", "Thi quan trọng, tiền không thành vấn đề."),
        menu: L("你也赶车？去哪儿呀？", "Nǐ yě gǎn chē? Qù nǎr ya?", "Cậu cũng đuổi tàu? Đi đâu thế?"),
        dunno: [
          L("这个我也不清楚，我们都是乘客。", "Zhège wǒ yě bù qīngchu, wǒmen dōu shì chéngkè.", "Cái này tôi cũng không rõ, chúng ta đều là hành khách."),
          L("问工作人员吧，我也是来考试的。", "Wèn gōngzuò rényuán ba, wǒ yě shì lái kǎoshì de.", "Hỏi nhân viên đi, tôi cũng đi thi thôi.")
        ],
        topic: ["车", "考试", "紧张", "票", "站", "几点"]
      },
      {
        id: "chen", name: "老陈", stall: "等车的", voice: "退休，慢慢悠悠，想儿子", walker: true,
        x: 5 * T, y: 6 * T + 24, dir: "left", shirt: "#d6c4a8", hair: "#6b5648",
        route: [[5, 6], [16, 6], [16, 11], [5, 11]], wi: 0,
        goods: [],
        opener: L("慢点走，别着急，车还没来。", "Màn diǎn zǒu, bié zháojí, chē hái méi lái.", "Đi chậm thôi, đừng vội, tàu chưa tới."),
        choices: [
          { say: L("您去哪里？", "Nín qù nǎlǐ?", "Ông đi đâu?"), reply: L("去儿子家，他在南方工作。", "Qù érzi jiā, tā zài nánfāng gōngzuò.", "Đi nhà con trai, nó làm việc ở miền Nam.") },
          { say: L("坐了多久车？", "Zuòle duōjiǔ chē?", "Đi tàu bao lâu?"), reply: L("两个小时，不远，看看风景。", "Liǎng gè xiǎoshí, bù yuǎn, kànkan fēngjǐng.", "Hai tiếng, không xa, ngắm phong cảnh.") },
          { say: L("您带的什么？", "Nín dài de shénme?", "Ông mang gì thế?"), reply: L("点心，给儿媳妇带的。", "Diǎnxin, gěi érxífù dài de.", "Bánh kẹo, mang cho con dâu.") }
        ],
        greet: L("小伙子，来啦。坐会儿吧。", "Xiǎohuǒzi, lái la. Zuò huìr ba.", "Cậu tới rồi. Ngồi chút đi."),
        bye: L("好，你去吧，我再看看表。", "Hǎo, nǐ qù ba, wǒ zài kànkan biǎo.", "Được, cậu đi đi, tôi xem đồng hồ thêm."),
        price: L("我不买东西，就看看。", "Wǒ bù mǎi dōngxi, jiù kànkan.", "Tôi không mua gì, chỉ xem thôi."),
        fresh: L("这火车站真热闹。", "Zhè huǒchēzhàn zhēn rènao.", "Ga tàu này náo nhiệt thật."),
        haggle: L("我不还价，我就看看。", "Wǒ bù huánjià, wǒ jiù kànkan.", "Tôi không mặc cả, chỉ xem thôi."),
        menu: L("你也是坐车？去哪儿？", "Nǐ yě shì zuò chē? Qù nǎr?", "Cậu cũng đi tàu? Đi đâu?"),
        dunno: [
          L("我老了，记性不好。", "Wǒ lǎo le, jìxìng bù hǎo.", "Tôi già rồi, trí nhớ kém."),
          L("你问年轻人吧，我不懂这些。", "Nǐ wèn niánqīng rén ba, wǒ bù dǒng zhèxiē.", "Cậu hỏi người trẻ đi, tôi không hiểu mấy cái này.")
        ],
        topic: ["儿子", "车", "站", "慢", "几点"]
      },
      {
        id: "wang", name: "王叔", stall: "等车的", voice: "带零食，爱攀谈", walker: true,
        x: 2 * T, y: 7 * T + 24, dir: "right", shirt: "#7d9b76", hair: "#4a382c",
        route: [[2, 7], [8, 7], [8, 10], [2, 10]], wi: 0,
        goods: [],
        opener: L("这瓜子不错，带上火车吃。", "Zhè guāzi búcuò, dàishang huǒchē chī.", "Hạt dưa này ngon, mang lên tàu ăn."),
        choices: [
          { say: L("您坐哪趟车？", "Nín zuò nǎ tàng chē?", "Ông đi chuyến nào?"), reply: L("去邻省看老朋友，下午的车。", "Qù línshěng kàn lǎo péngyou, xiàwǔ de chē.", "Đi tỉnh lân cận thăm bạn già, chuyến chiều.") },
          { say: L("瓜子多少钱？", "Guāzi duōshao qián?", "Hạt dưa bao nhiêu?"), reply: L("小卖部五块一包，不贵。", "Xiǎomàibù wǔ kuài yì bāo, bù guì.", "Quầy tạp hóa năm đồng một gói, không đắt.") },
          { say: L("坐车久吗？", "Zuò chē jiǔ ma?", "Đi tàu lâu không?"), reply: L("四个小时，吃点瓜子打发时间。", "Sì gè xiǎoshí, chī diǎn guāzi dǎfa shíjiān.", "Bốn tiếng, ăn chút hạt dưa giết thời gian.") }
        ],
        greet: L("小兄弟，买瓜子吗？", "Xiǎo xiōngdì, mǎi guāzi ma?", "Cậu em, mua hạt dưa không?"),
        bye: L("好嘞，回见！", "Hǎo lei, huíjiàn!", "Được, hẹn gặp lại!"),
        price: L("我问过了，瓜子五块。", "Wǒ wèn guo le, guāzi wǔ kuài.", "Tôi hỏi rồi, hạt dưa năm đồng."),
        fresh: L("瓜子是新炒的，很香。", "Guāzi shì xīn chǎo de, hěn xiāng.", "Hạt dưa mới rang, thơm lắm."),
        haggle: L("五块钱，还能少吗？", "Wǔ kuài qián, hái néng shǎo ma?", "Năm đồng, bớt được sao?"),
        menu: L("你吃瓜子还是吃面包？", "Nǐ chī guāzi háishi chī miànbāo?", "Cậu ăn hạt dưa hay bánh mì?"),
        dunno: [
          L("这个我不懂，我就爱吃瓜子。", "Zhège wǒ bù dǒng, wǒ jiù ài chī guāzi.", "Cái này tôi không hiểu, tôi chỉ thích ăn hạt dưa."),
          L("问小卖部的周姐吧。", "Wèn xiǎomàibù de Zhōu jiě ba.", "Hỏi chị Chu quầy tạp hóa đi.")
        ],
        topic: ["瓜子", "吃", "车", "块", "站", "面包"]
      },
      {
        id: "fang2", name: "小芳", stall: "等车的", voice: "妈妈，带孩子，忙", walker: true,
        x: 13 * T, y: 7 * T + 24, dir: "right", shirt: "#c084fc", hair: "#3a2a22",
        route: [[13, 7], [19, 7], [19, 10], [13, 10]], wi: 0,
        goods: [],
        opener: L("哎呀，孩子要上厕所！", "Āiyā, háizi yào shàng cèsuǒ!", "Ối, con muốn đi vệ sinh!"),
        choices: [
          { say: L("需要帮忙吗？", "Xūyào bāngmáng ma?", "Cần giúp không?"), reply: L("谢谢！车厢里就有，马上回来。", "Xièxie! Chēxiāng lǐ jiù yǒu, mǎshàng huílai.", "Cảm ơn! Trong toa tàu có, tôi quay lại ngay.") },
          { say: L("您坐几号车？", "Nín zuò jǐ hào chē?", "Cô đi toa mấy?"), reply: L("三号车，儿童票我买好了。", "Sān hào chē, értóng piào wǒ mǎi hǎo le.", "Toa số ba, vé trẻ em tôi mua rồi.") },
          { say: L("孩子多大？", "Háizi duō dà?", "Con bao nhiêu tuổi?"), reply: L("三岁，坐火车可兴奋了。", "Sān suì, zuò huǒchē kě xīngfèn le.", "Ba tuổi, đi tàu hào hứng lắm.") }
        ],
        greet: L("你好！借过一下，孩子要过道。", "Nǐ hǎo! Jiè guo yíxià, háizi yào guòdào.", "Chào! Cho tôi qua chút, con cần lối đi."),
        bye: L("不好意思啊，孩子闹。再见！", "Bù hǎo yìsi a, háizi nào. Zàijiàn!", "Xin lỗi nhé, con quấy. Tạm biệt!"),
        price: L("我不买东西，赶着上车。", "Wǒ bù mǎi dōngxi, gǎnzhe shàng chē.", "Tôi không mua gì, đang đuổi lên tàu."),
        fresh: L("孩子一上车就不下来了。", "Háizi yì shàng chē jiù bù xiàlai le.", "Con lên tàu là không chịu xuống nữa."),
        haggle: L("没空还价，孩子等不及了。", "Méi kòng huánjià, háizi děng bu jí le.", "Không rảnh mặc cả, con không đợi được."),
        menu: L("您慢点，不着急。", "Nín màn diǎn, bù zháojí.", "Cô từ từ, không vội."),
        dunno: [
          L("这个我不知道，我带孩子呢。", "Zhège wǒ bù zhīdào, wǒ dài háizi ne.", "Cái này tôi không biết, tôi đang trông con."),
          L("问工作人员吧，我顾不上。", "Wèn gōngzuò rényuán ba, wǒ gù bu shàng.", "Hỏi nhân viên đi, tôi không rảnh.")
        ],
        topic: ["孩子", "车", "票", "站", "等"]
      }
    ];

    const schoolNpcs = [
      {
        id: "teacher", name: "李老师", stall: "教书的", voice: "耐心，喜欢学生",
        x: 15 * T, y: 6 * T + 36, dir: "up", shirt: "#4aa3d8", hair: "#3a2a22",
        goods: [],
        opener: L("你好！你是新同学吗？", "Nǐ hǎo! Nǐ shì xīn tóngxué ma?", "Chào! Cậu là bạn mới à?"),
        choices: [
          { say: L("我叫明明，我是新学生。", "Wǒ jiào Míngming, wǒ shì xīn xuéshēng.", "Tôi tên Minh Minh, là tân sinh viên."), reply: L("明明，你好！请坐。你学中文几个月了？", "Míngming, nǐ hǎo! Qǐng zuò. Nǐ xué Zhōngwén jǐ ge yuè le?", "Minh Minh, chào em! Mời ngồi. Em học tiếng Trung được mấy tháng rồi?") },
          { say: L("请问，课本在哪里买？", "Qǐngwèn, kèběn zài nǎlǐ mǎi?", "Cho hỏi, sách giáo khoa mua ở đâu?"), reply: L("课本老师发，你只要买本子和铅笔。", "Kèběn lǎoshī fā, nǐ zhǐyào mǎi běnzi hé qiānbǐ.", "Cô giáo phát sách, em chỉ cần mua vở với bút chì.") },
          { say: L("李老师，教室在哪里？", "Lǐ lǎoshī, jiàoshì zài nǎlǐ?", "Cô Lý ơi, lớp học ở đâu?"), reply: L("三零二，在二楼，左边。", "Sān líng èr, zài èr lóu, zuǒbiān.", "Lớp 302, ở tầng hai, bên trái.") }
        ],
        greet: L("哎呀，又见面了！今天课多吗？", "Āiyā, yòu jiànmiàn le! Jīntiān kè duō ma?", "Ối, lại gặp rồi! Hôm nay nhiều tiết không?"),
        bye: L("好，去上课吧。明天见！", "Hǎo, qù shàngkè ba. Míngtiān jiàn!", "Được, đi học đi. Mai gặp!"),
        price: L("学习不要钱，课本学校发。", "Xuéxí bú yào qián, kèběn xuéxiào fā.", "Học không mất tiền, sách trường phát."),
        fresh: L("你的进步很快，真不错！", "Nǐ de jìnbù hěn kuài, zhēn búcuò!", "Em tiến bộ nhanh lắm, tốt lắm!"),
        haggle: L("学习没有价钱，天天练就行。", "Xuéxí méiyǒu jiàqián, tiāntiān liàn jiù xíng.", "Học không có giá, ngày nào cũng luyện là được."),
        menu: L("今天的课是汉字和对话，认真听。", "Jīntiān de kè shì Hànzì hé duìhuà, rènzhēn tīng.", "Tiết hôm nay là chữ Hán và hội thoại, nghe cho kỹ."),
        when: L("语文课上午第二节，三点放学。教室在二楼。", "Yǔwén kè shàngwǔ dì èr jié, sān diǎn fàngxué. Jiàoshì zài èr lóu.", "Tiết ngữ văn tiết hai buổi sáng, ba giờ tan học. Lớp ở tầng hai."),
        dunno: [
          L("这个我不太清楚，问教务处吧。", "Zhège wǒ bú tài qīngchu, wèn jiàowùchù ba.", "Cái này tôi không rõ lắm, hỏi phòng giáo vụ đi."),
          L("别的老师更清楚，我教语文。", "Biéde lǎoshī gèng qīngchu, wǒ jiāo Yǔwén.", "Cô giáo khác rõ hơn, tôi dạy ngữ văn.")
        ],
        topic: ["课", "中文", "汉字", "学生", "同学", "点", "几", "岁", "书", "本子"]
      },
      {
        id: "store", name: "王阿姨", stall: "小卖部", voice: "热心，学生价",
        x: 5 * T, y: 6 * T + 36, dir: "down", shirt: "#fff", apron: "#3b82f6", hair: "#6b5648", bun: true,
        goods: [
          { zh: "本子", keys: ["本子", "笔记本", "běnzi", "bǐjìběn", "benzi", "bijiben"], price: "三块一个", sold: L("好，三块。要厚的还是薄的？", "Hǎo, sān kuài. Yào hòu de háishi báo de?", "Được, ba đồng. Lấy loại dày hay mỏng?") },
          { zh: "铅笔", keys: ["铅笔", "qiānbǐ", "qianbi"], price: "一块一支", sold: L("好，一块。小朋友写字用这个。", "Hǎo, yì kuài. Xiǎopéngyou xiězì yòng zhège.", "Được, một đồng. Em nhỏ viết chữ dùng cái này.") },
          { zh: "包子", keys: ["包子", "bāozi", "baozi"], price: "两块一个", sold: L("好，两块。肉馅的，趁热吃。", "Hǎo, liǎng kuài. Ròuxiàn de, chèn rè chī.", "Được, hai đồng. Nhân thịt, ăn nóng nhé.") }
        ],
        opener: L("同学，买点什么？本子、铅笔、包子都有。", "Tóngxué, mǎi diǎn shénme? Běnzi, qiānbǐ, bāozi dōu yǒu.", "Bạn ơi, mua gì không? Có vở, bút chì, bánh bao."),
        choices: [
          { say: L("本子多少钱？", "Běnzi duōshao qián?", "Vở bao nhiêu tiền?"), reply: L("三块一个，要几个？", "Sān kuài yí gè, yào jǐ ge?", "Ba đồng một quyển, lấy mấy quyển?") },
          { say: L("我买一个包子。", "Wǒ mǎi yí gè bāozi.", "Tôi mua một cái bánh bao."), reply: L("好，两块。肉馅的，香。", "Hǎo, liǎng kuài. Ròuxiàn de, xiāng.", "Được, hai đồng. Nhân thịt, thơm lắm."), item: "包子" },
          { say: L("铅笔有吗？", "Qiānbǐ yǒu ma?", "Có bút chì không?"), reply: L("有，一块一支，孩子写字用这个。", "Yǒu, yì kuài yì zhī, háizi xiězì yòng zhège.", "Có, một đồng một cây, em nhỏ viết chữ dùng cái này.") }
        ],
        greet: L("同学来了！今天课多吗？", "Tóngxué lái le! Jīntiān kè duō ma?", "Bạn tới rồi! Hôm nay nhiều tiết không?"),
        bye: L("好，慢走，别迟到！", "Hǎo, màn zǒu, bié chídào!", "Được, đi thong thả, đừng trễ!"),
        price: L("本子三块，铅笔一块，包子两块。", "Běnzi sān kuài, qiānbǐ yì kuài, bāozi liǎng kuài.", "Vở ba, bút chì một, bánh bao hai đồng."),
        fresh: L("包子是早上新做的，还热。", "Bāozi shì zǎoshang xīn zuò de, hái rè.", "Bánh bao làm sáng nay, còn nóng."),
        haggle: L("学生价已经便宜啦。", "Xuéshēng jià yǐjīng piányi la.", "Giá sinh viên đã rẻ rồi."),
        menu: L("本子、铅笔、包子，你要哪个？", "Běnzi, qiānbǐ, bāozi, nǐ yào nǎge?", "Vở, bút chì, bánh bao, lấy món nào?"),
        dunno: [
          L("这个我不清楚，我就卖文具零食。", "Zhège wǒ bù qīngchu, wǒ jiù mài wénjù língshí.", "Cái này tôi không rõ, tôi chỉ bán văn phòng phẩm đồ ăn vặt."),
          L("你问食堂阿姨吧，我这儿是小卖部。", "Nǐ wèn shítáng āyí ba, wǒ zhèr shì xiǎomàibù.", "Cậu hỏi cô căng tin đi, chỗ tôi là tiệm tạp hóa.")
        ],
        topic: ["本子", "铅笔", "包子", "块", "买", "要", "学生", "课"]
      },
      {
        id: "canteen", name: "刘阿姨", stall: "食堂窗口", voice: "爽快，饭管够",
        x: 11 * T, y: 6 * T + 36, dir: "down", shirt: "#fff", apron: "#e07a3d", hair: "#3a2a22",
        goods: [
          { zh: "鸡蛋面", keys: ["鸡蛋面", "jīdànmiàn", "jidanmian", "面", "miàn", "mian"], price: "六块一碗", sold: L("好，六块。汤是今天熬的。", "Hǎo, liù kuài. Tāng shì jīntiān áo de.", "Được, sáu đồng. Nước dùng nấu hôm nay.") },
          { zh: "米饭", keys: ["米饭", "mǐfàn", "mifan", "饭", "fàn", "fan"], price: "两块一碗", sold: L("好，两块。要菜吗？", "Hǎo, liǎng kuài. Yào cài ma?", "Được, hai đồng. Có lấy món không?") },
          { zh: "鸡蛋", keys: ["鸡蛋", "jīdàn", "jidan", "蛋", "dàn", "dan"], price: "三块一个", sold: L("好，三块。白水煮的，嫩。", "Hǎo, sān kuài. Báishuǐ zhǔ de, nèn.", "Được, ba đồng. Luộc nước trắng, mềm ngon.") },
          { zh: "牛奶", keys: ["牛奶", "niúnǎi", "niunai", "奶", "nǎi", "nai"], price: "四块一盒", sold: L("好，四块。放学喝正好。", "Hǎo, sì kuài. Fàngxué hē zhènghǎo.", "Được, bốn đồng. Uống lúc tan học vừa hay.") }
        ],
        opener: L("同学，吃饭了吗？鸡蛋面、米饭都有。", "Tóngxué, chīfàn le ma? Jīdànmiàn, mǐfàn dōu yǒu.", "Bạn ơi, ăn cơm chưa? Có mì trứng, cơm."),
        choices: [
          { say: L("鸡蛋面多少钱？", "Jīdànmiàn duōshao qián?", "Mì trứng bao nhiêu?"), reply: L("六块一碗，量大。", "Liù kuài yì wǎn, liàng dà.", "Sáu đồng một tô, nhiều nhé.") },
          { say: L("我买一碗米饭。", "Wǒ mǎi yì wǎn mǐfàn.", "Tôi mua một tô cơm."), reply: L("好，两块。要菜吗？", "Hǎo, liǎng kuài. Yào cài ma?", "Được, hai đồng. Có lấy món không?"), item: "米饭" },
          { say: L("牛奶有吗？", "Niúnǎi yǒu ma?", "Có sữa không?"), reply: L("有，四块一盒，放学喝。", "Yǒu, sì kuài yì hé, fàngxué hē.", "Có, bốn đồng một hộp, uống lúc tan học.") }
        ],
        greet: L("哎，同学！饿了吧？", "Āi, tóngxué! È le ba?", "Này, bạn! Đói rồi à?"),
        bye: L("好，吃饱点，下午还有课！", "Hǎo, chībǎo diǎn, xiàwǔ hái yǒu kè!", "Được, ăn no vào, chiều còn tiết nữa!"),
        price: L("鸡蛋面六块，米饭两块，鸡蛋三块，牛奶四块。", "Jīdànmiàn liù kuài, mǐfàn liǎng kuài, jīdàn sān kuài, niúnǎi sì kuài.", "Mì trứng sáu, cơm hai, trứng ba, sữa bốn đồng."),
        fresh: L("今天的菜是新鲜的，放心吃。", "Jīntiān de cài shì xīnxiān de, fàngxīn chī.", "Món hôm nay tươi, yên tâm ăn."),
        haggle: L("食堂价，不能再少了。", "Shítáng jià, bù néng zài shǎo le.", "Giá căng tin, không bớt được."),
        menu: L("鸡蛋面、米饭、鸡蛋、牛奶，想吃哪个？", "Jīdànmiàn, mǐfàn, jīdàn, niúnǎi, xiǎng chī nǎge?", "Mì trứng, cơm, trứng, sữa, muốn ăn món nào?"),
        dunno: [
          L("这个我不知道，我就管打饭。", "Zhège wǒ bù zhīdào, wǒ jiù guǎn dǎfàn.", "Cái này tôi không biết, tôi chỉ múc cơm."),
          L("别的窗口自己去看，我这儿就这些。", "Biéde chuāngkǒu zìjǐ qù kàn, wǒ zhèr jiù zhèxiē.", "Quầy khác tự xem đi, chỗ tôi chỉ có mấy món này.")
        ],
        topic: ["面", "饭", "蛋", "奶", "块", "吃", "饿", "米", "菜"]
      },
      {
        id: "ming", name: "小明", stall: "上课的", voice: "活泼，好奇", walker: true,
        x: 7 * T, y: 8 * T + 24, dir: "right", shirt: "#7b4bb5", hair: "#2a1c14",
        route: [[5, 7], [10, 7], [10, 10], [5, 10]], wi: 0,
        goods: [],
        opener: L("你好！你也是新生吗？", "Nǐ hǎo! Nǐ yě shì xīnshēng ma?", "Chào! Cậu cũng là tân sinh à?"),
        choices: [
          { say: L("你是哪个班的？", "Nǐ shì nǎge bān de?", "Cậu lớp nào?"), reply: L("初一三班，你呢？", "Chūyī sān bān, nǐ ne?", "Lớp 3 năm nhất, còn cậu?") },
          { say: L("中文课难吗？", "Zhōngwén kè nán ma?", "Tiết tiếng Trung khó không?"), reply: L("开始难，后来就好了。多听多说。", "Kāishǐ nán, hòulái jiù hǎo le. Duō tīng duō shuō.", "Ban đầu khó, sau quen thôi. Nghe nói nhiều vào.") },
          { say: L("我们一起去小卖部吧。", "Wǒmen yìqǐ qù xiǎomàibù ba.", "Mình cùng ra tiệm tạp hóa đi."), reply: L("好！我也要买本子。", "Hǎo! Wǒ yě yào mǎi běnzi.", "Được! Mình cũng mua vở.") }
        ],
        greet: L("小明来了！课间休息吗？", "Xiǎomíng lái le! Kèjiān xiūxi ma?", "Tiểu Minh tới rồi! Giờ ra chơi à?"),
        bye: L("那我先走了，上课见！", "Nà wǒ xiān zǒu le, shàngkè jiàn!", "Thế tớ đi trước, gặp trên lớp nhé!"),
        price: L("我不太懂价格，你问小卖部阿姨。", "Wǒ bú tài dǒng jiàgé, nǐ wèn xiǎomàibù āyí.", "Tớ không rõ giá, cậu hỏi dì tạp hóa đi."),
        fresh: L("今天食堂的面真好吃！", "Jīntiān shítáng de miàn zhēn hǎochī!", "Mì căng tin hôm nay ngon thật!"),
        haggle: L("同学之间不用讲价钱。", "Tóngxué zhījiān bú yòng jiǎng jiàqián.", "Bạn bè với nhau không cần mặc cả."),
        menu: L("你中午吃什么？我想吃鸡蛋面。", "Nǐ zhōngwǔ chī shénme? Wǒ xiǎng chī jīdànmiàn.", "Trưa cậu ăn gì? Tớ muốn ăn mì trứng."),
        dunno: [
          L("这个我不清楚，问老师吧。", "Zhège wǒ bù qīngchu, wèn lǎoshī ba.", "Cái này tớ không rõ, hỏi cô giáo đi."),
          L("我们都是学生，问老师最清楚。", "Wǒmen dōu shì xuéshēng, wèn lǎoshī zuì qīngchu.", "Bọn mình đều là học sinh, hỏi thầy cô là rõ nhất.")
        ],
        topic: ["课", "班", "中文", "同学", "点", "几", "书", "本子", "吃"]
      },
      {
        id: "hong", name: "小红", stall: "上课的", voice: "文静，爱说家里事", walker: true,
        x: 15 * T, y: 9 * T + 24, dir: "left", shirt: "#f2a2c0", hair: "#3a2a22",
        route: [[12, 8], [19, 8], [19, 11], [12, 11]], wi: 0,
        goods: [],
        opener: L("你好呀！你喜欢哪个老师？", "Nǐ hǎoyā! Nǐ xǐhuan nǎge lǎoshī?", "Chào bạn! Cậu thích cô giáo nào?"),
        choices: [
          { say: L("我喜欢李老师。", "Wǒ xǐhuan Lǐ lǎoshī.", "Tớ thích cô Lý."), reply: L("我也喜欢！她人很好。", "Wǒ yě xǐhuan! Tā rén hěn hǎo.", "Tớ cũng thích! Cô ấy tốt lắm.") },
          { say: L("你的家在哪里？", "Nǐ de jiā zài nǎlǐ?", "Nhà cậu ở đâu?"), reply: L("我家在城里，坐车二十分钟。", "Wǒ jiā zài chénglǐ, zuò chē èrshí fēnzhōng.", "Nhà tớ trong thành phố, đi xe hai mươi phút.") },
          { say: L("几点放学？", "Jǐ diǎn fàngxué?", "Mấy giờ tan học?"), reply: L("三点半，别迟到！", "Sān diǎn bàn, bié chídào!", "Ba giờ rưỡi, đừng trễ!") }
        ],
        greet: L("小红来了！今天课多吗？", "Xiǎohóng lái le! Jīntiān kè duō ma?", "Tiểu Hồng tới rồi! Hôm nay nhiều tiết không?"),
        bye: L("拜拜！明天见！", "Bàibài! Míngtiān jiàn!", "Bye! Mai gặp!"),
        price: L("我不太懂，你问小卖部吧。", "Wǒ bú tài dǒng, nǐ wèn xiǎomàibù ba.", "Tớ không rõ, cậu hỏi tiệm tạp hóa đi."),
        fresh: L("我妈做的饭最好吃！", "Wǒ mā zuò de fàn zuì hǎochī!", "Cơm mẹ tớ nấu ngon nhất!"),
        haggle: L("同学间不讲这个。", "Tóngxué jiān bù jiǎng zhège.", "Bạn bè với nhau không nói chuyện này."),
        menu: L("你中午吃什么？我想喝牛奶。", "Nǐ zhōngwǔ chī shénme? Wǒ xiǎng hē niúnǎi.", "Trưa cậu ăn gì? Tớ muốn uống sữa."),
        dunno: [
          L("这个我也不知道，问老师吧。", "Zhège wǒ yě bù zhīdào, wèn lǎoshī ba.", "Cái này tớ cũng không biết, hỏi cô giáo đi."),
          L("我们都是学生，问老师就行。", "Wǒmen dōu shì xuéshēng, wèn lǎoshī jiù xíng.", "Bọn mình đều là học sinh, hỏi thầy cô là được.")
        ],
        topic: ["老师", "课", "家", "妈妈", "点", "几", "喜欢", "牛奶", "吃"]
      },
      {
        id: "dad", name: "张叔", stall: "接孩子的", voice: "和气，等放学", walker: true,
        x: 10 * T, y: 10 * T + 24, dir: "up", shirt: "#0f766e", hair: "#4a382c",
        route: [[6, 10], [14, 10], [14, 8], [6, 8]], wi: 0,
        goods: [],
        opener: L("哎，同学好！等孩子放学呢。", "Āi, tóngxué hǎo! Děng háizi fàngxué ne.", "Này, chào bạn! Đang đợi con tan học."),
        choices: [
          { say: L("您是小明的爸爸吗？", "Nín shì Xiǎomíng de bàba ma?", "Chú là bố Tiểu Minh à?"), reply: L("不是，我接我女儿。你呢？", "Bú shì, wǒ jiē wǒ nǚ'ér. Nǐ ne?", "Không phải, chú đón con gái. Còn cháu?") },
          { say: L("几点放学？", "Jǐ diǎn fàngxué?", "Mấy giờ tan học?"), reply: L("三点半，你也来接孩子？", "Sān diǎn bàn, nǐ yě lái jiē háizi?", "Ba giờ rưỡi, cháu cũng đến đón con à?") },
          { say: L("学校近吗？", "Xuéxiào jìn ma?", "Trường gần không chú?"), reply: L("不近，走路二十分钟。", "Bù jìn, zǒulù èrshí fēnzhōng.", "Không gần, đi bộ hai mươi phút.") }
        ],
        greet: L("来了！孩子快放学了。", "Lái le! Háizi kuài fàngxué le.", "Tới rồi! Con sắp tan học."),
        bye: L("好，我先走了，等会儿见。", "Hǎo, wǒ xiān zǒu le, děnghuìr jiàn.", "Được, chú đi trước, lát gặp."),
        price: L("我不买东西，来接孩子的。", "Wǒ bù mǎi dōngxi, lái jiē háizi de.", "Chú không mua gì, đến đón con thôi."),
        fresh: L("今天太阳好，适合等孩子。", "Jīntiān tàiyáng hǎo, shìhé děng háizi.", "Hôm nay nắng đẹp, hợp đợi con."),
        haggle: L("不关我事，我是来接孩子的。", "Bù guān wǒ shì, wǒ shì lái jiē háizi de.", "Không liên quan chú, chú đến đón con thôi."),
        menu: L("你也来接孩子吗？哪个班？", "Nǐ yě lái jiē háizi ma? Nǎge bān?", "Cháu cũng đến đón con à? Lớp nào?"),
        dunno: [
          L("这个我不清楚，我不是老师。", "Zhège wǒ bù qīngchu, wǒ bú shì lǎoshī.", "Cái này chú không rõ, chú không phải thầy cô."),
          L("问门卫大爷吧，他在门口。", "Wèn ménwèi dàye ba, tā zài ménkǒu.", "Hỏi bác bảo vệ đi, bác ấy ở cổng.")
        ],
        topic: ["孩子", "放学", "家", "点", "几", "接", "女儿", "儿子", "学校"]
      },
      {
        id: "guard", name: "老王", stall: "门卫", voice: "严肃，其实和气", walker: true, hat: true,
        x: 18 * T, y: 8 * T + 24, dir: "left", shirt: "#4a4f5a", hair: "#6b5648",
        route: [[17, 7], [19, 7], [19, 8], [17, 8]], wi: 0,
        goods: [],
        opener: L("同学，慢点走！学校里别跑。", "Tóngxué, màn diǎn zǒu! Xuéxiào lǐ bié pǎo.", "Bạn ơi, đi chậm thôi! Trong trường đừng chạy."),
        choices: [
          { say: L("王大爷，几点开门？", "Wáng dàye, jǐ diǎn kāimén?", "Bác Vương ơi, mấy giờ mở cổng?"), reply: L("早上七点开，晚上六点关。", "Zǎoshang qī diǎn kāi, wǎnshang liù diǎn guān.", "Sáng bảy giờ mở, tối sáu giờ đóng.") },
          { say: L("可以骑车进来吗？", "Kěyǐ qí chē jìnlái ma?", "Có được đạp xe vào không bác?"), reply: L("不能，车要停门口。", "Bù néng, chē yào tíng ménkǒu.", "Không được, xe phải để ngoài cổng.") },
          { say: L("这里是哪里？", "Zhèlǐ shì nǎlǐ?", "Đây là đâu bác?"), reply: L("这就是你们学校，慢慢看。", "Zhè jiùshì nǐmen xuéxiào, mànmàn kàn.", "Đây chính là trường của các cháu, cứ xem từ từ.") }
        ],
        greet: L("来了！同学好！", "Lái le! Tóngxué hǎo!", "Tới rồi! Chào bạn!"),
        bye: L("好，慢走，别跑！", "Hǎo, màn zǒu, bié pǎo!", "Được, đi thong thả, đừng chạy!"),
        price: L("这里不用钱，学校免费。", "Zhèlǐ bú yòng qián, xuéxiào miǎnfèi.", "Chỗ này không mất tiền, trường miễn phí."),
        fresh: L("今天树都绿了，真好看。", "Jīntiān shù dōu lǜ le, zhēn hǎokàn.", "Hôm nay cây cối xanh tươi, đẹp quá."),
        haggle: L("学校不卖东西，别找我。", "Xuéxiào bú mài dōngxi, bié zhǎo wǒ.", "Trường không bán gì, đừng tìm tôi."),
        menu: L("你是新生吗？我给你看路。", "Nǐ shì xīnshēng ma? Wǒ gěi nǐ kàn lù.", "Bạn là tân sinh à? Tôi chỉ đường cho."),
        dunno: [
          L("这个我不清楚，你问老师吧。", "Zhège wǒ bù qīngchu, nǐ wèn lǎoshī ba.", "Cái này tôi không rõ, bạn hỏi cô giáo đi."),
          L("我是看门的，不管课的事。", "Wǒ shì kànmén de, bù guǎn kè de shì.", "Tôi là bảo vệ, không lo chuyện học.")
        ],
        topic: ["学校", "门", "点", "几", "早上", "晚上", "路", "同学", "车"]
      }
    ];
    const classNpcs = [
      {
        id: "hwang", name: "王老师", stall: "教汉语的", voice: "耐心，喜欢提问",
        x: 11 * T, y: 6 * T + 36, dir: "up", shirt: "#4aa3d8", hair: "#3a2a22",
        goods: [],
        opener: L("你好！你叫什么名字？哪里人？", "Nǐ hǎo! Nǐ jiào shénme míngzi? Nǎlǐ rén?", "Chào! Bạn tên gì? Người ở đâu?"),
        choices: [
          { say: L("我叫明明，越南人。", "Wǒ jiào Míngming, Yuènán rén.", "Tôi tên Minh Minh, người Việt."), reply: L("明明，你好！你学习中文多久了？", "Míngming, nǐ hǎo! Nǐ xuéxí Zhōngwén duōjiǔ le?", "Minh Minh, chào bạn! Bạn học tiếng Trung được bao lâu rồi?") },
          { say: L("我学了三个月。", "Wǒ xuéle sān ge yuè.", "Tôi học được ba tháng."), reply: L("三个月了？不错！你家里有几口人？", "Sān ge yuè le? Búcuò! Nǐ jiālǐ yǒu jǐ kǒu rén?", "Ba tháng rồi à? Không tệ! Nhà bạn có mấy người?") },
          { say: L("我家有四口人。", "Wǒ jiā yǒu sì kǒu rén.", "Nhà tôi có bốn người."), reply: L("四口人：爸爸、妈妈、哥哥和你？", "Sì kǒu rén: bàba, māma, gēge hé nǐ?", "Bốn người: bố, mẹ, anh trai và bạn?") }
        ],
        greet: L("哎呀，你来了！今天想学点什么？", "Āiyā, nǐ lái le! Jīntiān xiǎng xué diǎn shénme?", "Ối, bạn tới rồi! Hôm nay muốn học gì?"),
        bye: L("好，去吧，明天见！", "Hǎo, qù ba, míngtiān jiàn!", "Được, đi đi, mai gặp!"),
        price: L("学习不要钱，书在书店买。", "Xuéxí bú yào qián, shū zài shūdiàn mǎi.", "Học không mất tiền, sách mua ở nhà sách."),
        fresh: L("你今天的汉语说得真好！", "Nǐ jīntiān de Hànyǔ shuō de zhēn hǎo!", "Tiếng Hán hôm nay bạn nói tốt lắm!"),
        haggle: L("学习没有价钱，天天练就行。", "Xuéxí méiyǒu jiàqián, tiāntiān liàn jiù xíng.", "Học không có giá, ngày nào cũng luyện là được."),
        menu: L("我教你打招呼和介绍自己，你想学哪个？", "Wǒ jiāo nǐ dǎ zhāohu hé jièshào zìjǐ, nǐ xiǎng xué nǎge?", "Tôi dạy bạn chào hỏi và giới thiệu bản thân, bạn muốn học cái nào?"),
        when: L("汉语课上午第二节，三点放学。", "Hànyǔ kè shàngwǔ dì èr jié, sān diǎn fàngxué.", "Tiết tiếng Hán tiết hai buổi sáng, ba giờ tan học."),
        dunno: [
          L("这个我不太清楚，你去问教务处吧。", "Zhège wǒ bú tài qīngchu, nǐ qù wèn jiàowùchù ba.", "Cái này tôi không rõ lắm, bạn hỏi phòng giáo vụ đi."),
          L("课本上有，你自己找找看。", "Kèběn shang yǒu, nǐ zìjǐ zhǎo zhǎo kàn.", "Trong sách giáo khoa có, bạn tự tìm xem.")
        ],
        topic: ["你好", "我叫", "哪里人", "几岁", "家", "学校", "汉字", "课", "点"]
      },
      {
        id: "cfang", name: "小芳", stall: "上课的", voice: "活泼，爱问问题", walker: true,
        x: 8 * T, y: 8 * T + 24, dir: "right", shirt: "#f2a2c0", hair: "#3a2a22", bun: true,
        route: [[8, 8], [15, 8], [15, 10], [8, 10]], wi: 0,
        goods: [],
        opener: L("同学！你吃早饭了吗？我妈妈做了包子。", "Tóngxué! Nǐ chī zǎofàn le ma? Wǒ māma zuòle bāozi.", "Bạn ơi! Bạn ăn sáng chưa? Mẹ mình làm bánh bao rồi."),
        choices: [
          { say: L("我吃了，谢谢。", "Wǒ chīle, xièxie.", "Tôi ăn rồi, cảm ơn."), reply: L("好！你今天有几节课？", "Hǎo! Nǐ jīntiān yǒu jǐ jié kè?", "Tốt! Hôm nay bạn có mấy tiết?") },
          { say: L("我有三节课。", "Wǒ yǒu sān jié kè.", "Tôi có ba tiết."), reply: L("三节课？多啊！你最喜欢哪一节？", "Sān jié kè? Duō a! Nǐ zuì xǐhuan nǎ yì jié?", "Ba tiết à? Nhiều quá! Bạn thích tiết nào nhất?") },
          { say: L("我喜欢汉语课。", "Wǒ xǐhuan Hànyǔ kè.", "Tôi thích tiết tiếng Hán."), reply: L("我也是！王老师讲得很好。", "Wǒ yě shì! Wáng lǎoshī jiǎng de hěn hǎo.", "Mình cũng vậy! Thầy Vương giảng hay lắm.") }
        ],
        greet: L("哎，同学！一起吃午饭吗？", "Āi, tóngxué! Yìqǐ chī wǔfàn ma?", "Này, bạn! Cùng ăn trưa không?"),
        bye: L("好，下午见！别迟到。", "Hǎo, xiàwǔ jiàn! Bié chídào.", "Được, chiều gặp! Đừng trễ."),
        price: L("我不卖东西，我是学生。", "Wǒ bú mài dōngxi, wǒ shì xuéshēng.", "Mình không bán gì, mình là học sinh."),
        fresh: L("今天的汉字我都认识啦！", "Jīntiān de Hànzì wǒ dōu rènshi la!", "Chữ Hán hôm nay mình đều biết hết rồi!"),
        haggle: L("我没有钱买东西，哈哈。", "Wǒ méiyǒu qián mǎi dōngxi, hāhā.", "Mình không có tiền mua đồ, ha ha."),
        menu: L("我在背单词，你一起背吗？", "Wǒ zài bèi dāncí, nǐ yìqǐ bèi ma?", "Mình đang học từ vựng, bạn cùng học không?"),
        when: L("放学是三点，别迟到。", "Fàngxué shì sān diǎn, bié chídào.", "Tan học ba giờ, đừng trễ."),
        dunno: [
          L("这个我也不懂，问老师吧。", "Zhège wǒ yě bù dǒng, wèn lǎoshī ba.", "Cái này mình cũng không hiểu, hỏi thầy đi."),
          L("我不太会，你教我？", "Wǒ bú tài huì, nǐ jiāo wǒ?", "Mình không rành lắm, bạn dạy mình?")
        ],
        topic: ["课", "汉字", "学生", "老师", "家", "吃", "点", "单词"]
      },
      {
        id: "cgang", name: "小刚", stall: "上课的", voice: "话少，认真", walker: true,
        x: 15 * T, y: 10 * T + 24, dir: "left", shirt: "#7b4bb5", hair: "#2a1c14",
        route: [[15, 10], [7, 10], [7, 8], [15, 8]], wi: 0,
        goods: [],
        opener: L("……你吃饭了吗？", "...Nǐ chīfàn le ma?", "...Bạn ăn cơm chưa?"),
        choices: [
          { say: L("吃了。你呢？", "Chīle. Nǐ ne?", "Ăn rồi. Còn bạn?"), reply: L("……还没吃。", "...Hái méi chī.", "...Chưa ăn.") },
          { say: L("下午有课吗？", "Xiàwǔ yǒu kè ma?", "Chiều có tiết không?"), reply: L("……有，汉语课。", "...Yǒu, Hànyǔ kè.", "...Có, tiết tiếng Hán.") },
          { say: L("你叫什么？", "Nǐ jiào shénme?", "Bạn tên gì?"), reply: L("……小刚。你呢？", "...Xiǎo Gāng. Nǐ ne?", "...Tiểu Cương. Còn bạn?") }
        ],
        greet: L("……你好。", "...Nǐ hǎo.", "...Chào bạn."),
        bye: L("……明见。", "...Míng jiàn.", "...Mai gặp."),
        price: L("我不卖东西。", "Wǒ bú mài dōngxi.", "Tôi không bán gì."),
        fresh: L("……嗯，今天的字我认识。", "...Mm, jīntiān de zì wǒ rènshi.", "...Ừm, chữ hôm nay tôi biết."),
        haggle: L("……我没有钱。", "...Wǒ méiyǒu qián.", "...Tôi không có tiền."),
        menu: L("……我在看书。", "...Wǒ zài kàn shū.", "...Tôi đang đọc sách."),
        when: L("……三点放学。", "...Sān diǎn fàngxué.", "...Ba giờ tan học."),
        dunno: [
          L("……我也不知道。", "...Wǒ yě bù zhīdào.", "...Tôi cũng không biết."),
          L("……问小芳吧。", "...Wèn Xiǎofāng ba.", "...Hỏi Tiểu Phương đi.")
        ],
        topic: ["课", "汉字", "吃", "学生", "书", "家"]
      },
      {
        id: "cbook", name: "小丽", stall: "教材角", voice: "热心，管教材",
        x: 4 * T, y: 6 * T + 36, dir: "up", shirt: "#fff", apron: "#3b82f6", hair: "#6b5648", bun: true,
        goods: [
          { zh: "汉语教程第一册", keys: ["汉语教程", "第一册", "hanyu", "jiàochéng", "jiaocheng", "教程"], price: "四十五块", sold: L("好，四十五块。学生价。", "Hǎo, sìshíwǔ kuài. Xuéshēng jià.", "Được, bốn mươi lăm đồng. Giá sinh viên.") },
          { zh: "汉语教程第二册", keys: ["第二册", "第二册"], price: "四十五块", sold: L("好，四十五块。练完第一册再买这个。", "Hǎo, sìshíwǔ kuài. Liànwán dì yī cè zài mǎi zhège.", "Được, bốn mươi lăm đồng. Luyện xong quyển 1 rồi mua quyển này.") },
          { zh: "汉语口语", keys: ["口语", "kǒuyǔ", "kouyu"], price: "三十二块", sold: L("好，三十二块。练发音用的。", "Hǎo, sānshí'èr kuài. Liàn fāyīn yòng de.", "Được, ba mươi hai đồng. Dùng để luyện phát âm.") }
        ],
        opener: L("同学，买书吗？汉语教程、口语都有。", "Tóngxué, mǎi shū ma? Hànyǔ jiàochéng, kǒuyǔ dōu yǒu.", "Bạn ơi, mua sách không? Có giáo trình, khẩu ngữ."),
        choices: [
          { say: L("汉语教程第一册多少钱？", "Hànyǔ jiàochéng dì yī cè duōshao qián?", "Giáo trình Hán ngữ quyển 1 bao nhiêu?"), reply: L("四十五块，学生价。", "Sìshíwǔ kuài, xuéshēng jià.", "Bốn mươi lăm đồng, giá sinh viên.") },
          { say: L("我买一本汉语教程第一册。", "Wǒ mǎi yì běn Hànyǔ jiàochéng dì yī cè.", "Tôi mua một quyển giáo trình Hán ngữ quyển 1."), reply: L("好，四十五块。学生价。", "Hǎo, sìshíwǔ kuài. Xuéshēng jià.", "Được, bốn mươi lăm đồng. Giá sinh viên."), item: "汉语教程第一册" },
          { say: L("有汉语词典吗？", "Yǒu Hànyǔ cídiǎn ma?", "Có từ điển tiếng Hán không?"), reply: L("有，二十八块，查词用的。", "Yǒu, èrshíbā kuài, chá cí yòng de.", "Có, hai mươi tám đồng, dùng tra từ.") }
        ],
        greet: L("同学！又来买书啦？", "Tóngxué! Yòu lái mǎi shū la?", "Bạn ơi! Lại mua sách à?"),
        bye: L("好，拿好书，慢走！", "Hǎo, ná hǎo shū, màn zǒu!", "Được, cầm kỹ sách, đi thong thả!"),
        price: L("汉语教程四十五，口语三十二，都是学生价。", "Hànyǔ jiàochéng sìshíwǔ, kǒuyǔ sānshí'èr, dōu shì xuéshēng jià.", "Giáo trình bốn mươi lăm, khẩu ngữ ba mươi hai, đều giá sinh viên."),
        fresh: L("书都是新的，没用过。", "Shū dōu shì xīn de, méi yòngguo.", "Sách đều mới, chưa ai dùng."),
        haggle: L("学生价已经便宜啦，不能再少。", "Xuéshēng jià yǐjīng piányi la, bù néng zài shǎo.", "Giá sinh viên đã rẻ rồi, không bớt thêm được."),
        menu: L("汉语教程、汉语口语、汉语词典，你要哪个？", "Hànyǔ jiàochéng, Hànyǔ kǒuyǔ, Hànyǔ cídiǎn, nǐ yào nǎge?", "Giáo trình, khẩu ngữ, từ điển, lấy quyển nào?"),
        dunno: [
          L("这个我不清楚，我就管教材。", "Zhège wǒ bù qīngchu, wǒ jiù guǎn jiàocái.", "Cái này tôi không rõ, tôi chỉ lo giáo trình."),
          L("你问王老师吧，我这儿只有书。", "Nǐ wèn Wáng lǎoshī ba, wǒ zhèr zhǐ yǒu shū.", "Bạn hỏi thầy Vương đi, chỗ tôi chỉ có sách.")
        ],
        topic: ["汉语教程", "口语", "词典", "书", "块", "买", "要", "学生", "汉字"]
      }
    ];
    const bookNpcs = [
      {
        id: "cboss", name: "陈老板", stall: "书店", voice: "和气，会推荐书",
        x: 10 * T, y: 6 * T + 36, dir: "up", shirt: "#fff", apron: "#e07a3d", hair: "#3a2a22",
        goods: [
          { zh: "汉语教程第一册", keys: ["汉语教程", "第一册", "hanyu", "jiàochéng", "jiaocheng", "教程"], price: "四十五块", sold: L("好，四十五块。入门就学这个。", "Hǎo, sìshíwǔ kuài. Rùmén jiù xué zhège.", "Được, bốn mươi lăm đồng. Nhập môn học quyển này.") },
          { zh: "汉语教程第二册", keys: ["第二册"], price: "四十五块", sold: L("好，四十五块。学完第一册再买。", "Hǎo, sìshíwǔ kuài. Xuéwán dì yī cè zài mǎi.", "Được, bốn mươi lăm đồng. Học xong quyển 1 rồi mua.") },
          { zh: "汉语口语", keys: ["口语", "kǒuyǔ", "kouyu"], price: "三十二块", sold: L("好，三十二块。练发音、练说话。", "Hǎo, sānshí'èr kuài. Liàn fāyīn, liàn shuōhuà.", "Được, ba mươi hai đồng. Luyện phát âm, luyện nói.") },
          { zh: "汉语词典", keys: ["词典", "cídiǎn", "cidian"], price: "二十八块", sold: L("好，二十八块。查词用的。", "Hǎo, èrshíbā kuài. Chá cí yòng de.", "Được, hai mươi tám đồng. Dùng tra từ.") },
          { zh: "笔记本", keys: ["笔记本", "本子", "běnzi", "bijiben"], price: "三块一个", sold: L("好，三块。记汉字用的。", "Hǎo, sān kuài. Jì Hànzì yòng de.", "Được, ba đồng. Dùng ghi chữ Hán.") }
        ],
        opener: L("同学，买书吗？汉语教程、口语、词典都有。", "Tóngxué, mǎi shū ma? Hànyǔ jiàochéng, kǒuyǔ, cídiǎn dōu yǒu.", "Bạn ơi, mua sách không? Có giáo trình, khẩu ngữ, từ điển."),
        choices: [
          { say: L("汉语教程第一册多少钱？", "Hànyǔ jiàochéng dì yī cè duōshao qián?", "Giáo trình Hán ngữ quyển 1 bao nhiêu?"), reply: L("四十五块，学生价。", "Sìshíwǔ kuài, xuéshēng jià.", "Bốn mươi lăm đồng, giá sinh viên.") },
          { say: L("我买一本汉语教程第一册。", "Wǒ mǎi yì běn Hànyǔ jiàochéng dì yī cè.", "Tôi mua một quyển giáo trình Hán ngữ quyển 1."), reply: L("好，四十五块。入门就学这个，先学打招呼和介绍。", "Hǎo, sìshíwǔ kuài. Rùmén jiù xué zhège, xiān xué dǎ zhāohu hé jièshào.", "Được, bốn mươi lăm đồng. Nhập môn học quyển này, học chào hỏi và giới thiệu trước."), item: "汉语教程第一册" },
          { say: L("哪本书适合初学者？", "Nǎ běn shū shìhé chūxuézhě?", "Quyển nào hợp người mới học?"), reply: L("汉语教程第一册，最基础，学校都用它。", "Hànyǔ jiàochéng dì yī cè, zuì jīběn, xuéxiào dōu yòng tā.", "Giáo trình Hán ngữ quyển 1, cơ bản nhất, trường nào cũng dùng.") }
        ],
        greet: L("同学来了！想买点什么书？", "Tóngxué lái le! Xiǎng mǎi diǎn shénme shū?", "Bạn tới rồi! Muốn mua sách gì?"),
        bye: L("好，拿好书，慢走！", "Hǎo, ná hǎo shū, màn zǒu!", "Được, cầm kỹ sách, đi thong thả!"),
        price: L("汉语教程四十五，口语三十二，词典二十八，本子三块。", "Hànyǔ jiàochéng sìshíwǔ, kǒuyǔ sānshí'èr, cídiǎn èrshíbā, běnzi sān kuài.", "Giáo trình bốn mươi lăm, khẩu ngữ ba mươi hai, từ điển hai mươi tám, vở ba đồng."),
        fresh: L("书都是新的，没拆封。", "Shū dōu shì xīn de, méi chāifēng.", "Sách đều mới, chưa bóc seal."),
        haggle: L("学生价已经便宜啦，不能再少。", "Xuéshēng jià yǐjīng piányi la, bù néng zài shǎo.", "Giá sinh viên đã rẻ rồi, không bớt thêm được."),
        menu: L("汉语书第一本、第二本，还有口语书、词典、本子，你要哪个？", "Hànyǔ shū dì yī běn, dì èr běn, hái yǒu kǒuyǔ shū, cídiǎn, běnzi, nǐ yào nǎge?", "Sách Hán ngữ quyển 1, quyển 2, thêm sách nói, từ điển, vở, lấy cái nào?"),
        when: L("书店早上八点开门，晚上九点关门。", "Shūdiàn zǎoshang bā diǎn kāimén, wǎnshang jiǔ diǎn guānmén.", "Nhà sách mở tám giờ sáng, đóng chín giờ tối."),
        dunno: [
          L("这个我不清楚，我就卖书。", "Zhège wǒ bù qīngchu, wǒ jiù mài shū.", "Cái này tôi không rõ, tôi chỉ bán sách."),
          L("别的书你自己看看，我这儿就这些。", "Biéde shū nǐ zìjǐ kànkan, wǒ zhèr jiù zhèxiē.", "Sách khác bạn tự xem, chỗ tôi chỉ có mấy quyển này.")
        ],
        topic: ["汉语教程", "第一册", "第二册", "口语", "词典", "本子", "书", "块", "买", "要", "学生"]
      },
      {
        id: "bxiaoyu", name: "小雨", stall: "看书的", voice: "爱看书，好奇", walker: true,
        x: 7 * T, y: 9 * T + 24, dir: "right", shirt: "#7ec8ea", hair: "#2a1c14", bun: true,
        route: [[7, 9], [15, 9], [15, 11], [7, 11]], wi: 0,
        goods: [],
        opener: L("同学！你也学中文吗？我在看这本口语书。", "Tóngxué! Nǐ yě xué Zhōngwén ma? Wǒ zài kàn zhè běn kǒuyǔ shū.", "Bạn ơi! Bạn cũng học tiếng Trung à? Mình đang đọc sách khẩu ngữ này."),
        choices: [
          { say: L("我也在学中文。", "Wǒ yě zài xué Zhōngwén.", "Tôi cũng đang học tiếng Trung."), reply: L("太好了！你学到哪儿了？", "Tài hǎo le! Nǐ xué dào nǎr le?", "Tốt quá! Bạn học tới đâu rồi?") },
          { say: L("我学了两个月。", "Wǒ xuéle liǎng ge yuè.", "Tôi học được hai tháng."), reply: L("两个月了？不错！我家里人也想学。", "Liǎng ge yuè le? Búcuò! Wǒ jiāli rén yě xiǎng xué.", "Hai tháng rồi à? Không tệ! Người nhà mình cũng muốn học.") },
          { say: L("这本书难吗？", "Zhè běn shū nán ma?", "Quyển sách này khó không?"), reply: L("不难，里面的对话很好玩。", "Bù nán, lǐmiàn de duìhuà hěn hǎowán.", "Không khó, hội thoại trong đó hay lắm.") }
        ],
        greet: L("同学！又来书店啦？", "Tóngxué! Yòu lái shūdiàn la?", "Bạn ơi! Lại tới nhà sách à?"),
        bye: L("好，慢慢看，不着急。", "Hǎo, mànmàn kàn, bù zháojí.", "Được, cứ từ từ xem, không vội."),
        price: L("我不卖书，我是来看书的。", "Wǒ bú mài shū, wǒ shì lái kàn shū de.", "Mình không bán sách, mình đến xem sách."),
        fresh: L("书上的汉字我都认识啦！", "Shū shang de Hànzì wǒ dōu rènshi la!", "Chữ Hán trong sách mình đều biết hết rồi!"),
        haggle: L("我没有钱，我只看书。", "Wǒ méiyǒu qián, wǒ zhǐ kàn shū.", "Mình không có tiền, mình chỉ xem sách."),
        menu: L("我在看口语书，你要一起看吗？", "Wǒ zài kàn kǒuyǔ shū, nǐ yào yìqǐ kàn ma?", "Mình đang xem sách khẩu ngữ, bạn cùng xem không?"),
        when: L("书店九点关门，还早。", "Shūdiàn jiǔ diǎn guānmén, hái zǎo.", "Nhà sách đóng chín giờ, còn sớm."),
        dunno: [
          L("这个我不知道，问老板吧。", "Zhège wǒ bù zhīdào, wèn lǎobǎn ba.", "Cái này mình không biết, hỏi ông chủ đi."),
          L("我只是来看书的，不太清楚。", "Wǒ zhǐ shì lái kàn shū de, bú tài qīngchu.", "Mình chỉ đến xem sách, không rõ lắm.")
        ],
        topic: ["中文", "汉语", "书", "口语", "汉字", "学", "家", "看"]
      },
      {
        id: "bxue", name: "小杰", stall: "买书的", voice: "急性子，赶时间", walker: true,
        x: 16 * T, y: 8 * T + 24, dir: "left", shirt: "#e07a3d", hair: "#2a1c14",
        route: [[16, 8], [6, 8], [6, 10], [16, 10]], wi: 0,
        goods: [],
        opener: L("你好！汉语教程第一册还有吗？我要赶时间。", "Nǐ hǎo! Hànyǔ jiàochéng dì yī cè hái yǒu ma? Wǒ yào gǎn shíjiān.", "Chào! Giáo trình Hán ngữ quyển 1 còn không? Tôi đang vội."),
        choices: [
          { say: L("有，四十五块。", "Yǒu, sìshíwǔ kuài.", "Có, bốn mươi lăm đồng."), reply: L("好，我要一本。", "Hǎo, wǒ yào yì běn.", "Được, tôi lấy một quyển.") },
          { say: L("第二册也有吗？", "Dì èr cè yě yǒu ma?", "Quyển 2 cũng có không?"), reply: L("有，四十五块。先买第一册吧。", "Yǒu, sìshíwǔ kuài. Xiān mǎi dì yī cè ba.", "Có, bốn mươi lăm đồng. Mua quyển 1 trước đi.") },
          { say: L("我赶时间，快一点。", "Wǒ gǎn shíjiān, kuài yìdiǎn.", "Tôi vội, nhanh lên."), reply: L("好好好，马上。", "Hǎo hǎo hǎo, mǎshàng.", "Được được, ngay đây.") }
        ],
        greet: L("你好！有汉语教程吗？", "Nǐ hǎo! Yǒu Hànyǔ jiàochéng ma?", "Chào! Có giáo trình Hán ngữ không?"),
        bye: L("谢了，慢走！", "Xiè le, màn zǒu!", "Cảm ơn, đi thong thả!"),
        price: L("四十五块一本，你问老板。", "Sìshíwǔ kuài yì běn, nǐ wèn lǎobǎn.", "Bốn mươi lăm một quyển, bạn hỏi ông chủ."),
        fresh: L("书是新的吧？", "Shū shì xīn de ba?", "Sách là mới chứ?"),
        haggle: L("四十五块，不能再少了，我赶时间。", "Sìshíwǔ kuài, bù néng zài shǎo le, wǒ gǎn shíjiān.", "Bốn mươi lăm, không bớt được, tôi vội."),
        menu: L("汉语教程第一册、第二册，你要哪个？", "Hànyǔ jiàochéng dì yī cè, dì èr cè, nǐ yào nǎge?", "Giáo trình quyển 1, quyển 2, lấy quyển nào?"),
        when: L("……我赶时间，不知道几点。", "...Wǒ gǎn shíjiān, bù zhīdào jǐ diǎn.", "...Tôi vội, không biết mấy giờ."),
        dunno: [
          L("我赶时间，不清楚。", "Wǒ gǎn shíjiān, bù qīngchu.", "Tôi vội, không rõ."),
          L("问老板吧，我就来看一眼。", "Wèn lǎobǎn ba, wǒ jiù lái kàn yìyǎn.", "Hỏi ông chủ đi, tôi chỉ ghé xem một chút.")
        ],
        topic: ["汉语教程", "第一册", "第二册", "书", "块", "买", "要", "赶时间"]
      }
    ];
    stationNpcs.forEach((n) => { n.world = "station"; });
    marketNpcs.forEach((n) => { n.world = "market"; });
    schoolNpcs.forEach((n) => { n.world = "school"; });
    classNpcs.forEach((n) => { n.world = "class"; });
    bookNpcs.forEach((n) => { n.world = "book"; });

    const SCENES = {
      market: {
        map: MAP,
        npcs: marketNpcs,
        stallLook: {
          "3,1": { a: "#e85d4c", b: "#fff8ee", sign: "菜", dots: ["#3cb371", "#8fd16a", "#d84a4a"] },
          "17,1": { a: "#c4473a", b: "#fff8ee", sign: "肉", dots: ["#e07a7a", "#f2b2b2"] },
          "3,5": { a: "#f4f0e6", b: "#fff8ee", sign: "豆", dots: ["#f7f3ea", "#e7d7a1"] },
          "17,5": { a: "#e07a3d", b: "#fff8ee", sign: "吃", dots: ["#f2b84b", "#c4473a"] },
          "3,9": { a: "#f2b84b", b: "#fff8ee", sign: "果", dots: ["#e23d3d", "#f2d04b", "#7b4bb5"] },
          "17,9": { a: "#4aa3d8", b: "#fff8ee", sign: "鱼", dots: ["#7ec8ea", "#f0a0a0"] }
        },
        sign: { x: 8.2 * T, y: 12.15 * T, text: "市场" },
        spawn: { c: 11, r: 12 },
        chatName: "chợ",
        trees: true,
        doors: {
          "11,13": { to: "station", label: "火车站", labelVi: "ga tàu", spawn: { c: 10, r: 10 } },
          "1,8": { to: "school", label: "学校", labelVi: "trường học", spawn: { c: 18, r: 8 } }
        }
      },
      station: {
        map: STATION_MAP,
        npcs: stationNpcs,
        stallLook: {
          "4,4": { a: "#4aa3d8", b: "#fff8ee", sign: "票", dots: ["#3b82f6", "#f2b84b", "#e85d4c"] },
          "9,4": { a: "#e07a3d", b: "#fff8ee", sign: "面", dots: ["#f2b84b", "#3cb371", "#c4473a"] },
          "15,4": { a: "#f2a2c0", b: "#fff8ee", sign: "卖", dots: ["#7ec8ea", "#f2b84b", "#f2a2c0"] }
        },
        sign: { x: 13 * T, y: 4.15 * T, text: "车站" },
        spawn: { c: 10, r: 10 },
        chatName: "ga tàu",
        trees: false,
        hallSign: "火车站",
        doors: {
          "1,7": { to: "market", label: "市场", labelVi: "chợ", spawn: { c: 11, r: 12 } }
        }
      },
      school: {
        map: SCHOOL_MAP,
        npcs: schoolNpcs,
        stallLook: {
          "4,4": { a: "#7ec8ea", b: "#fff8ee", sign: "小", dots: ["#f2b84b", "#e85d4c", "#7b4bb5"] },
          "10,4": { a: "#e07a3d", b: "#fff8ee", sign: "饭", dots: ["#f2b84b", "#3cb371", "#e85d4c"] }
        },
        sign: { x: 11 * T, y: 12.15 * T, text: "学校" },
        spawn: { c: 10, r: 8 },
        chatName: "trường học",
        trees: true,
        paved: true,
        hallSign: "教学楼",
        hallDoor: "上课",
        doors: {
          "20,7": { to: "market", label: "市场", labelVi: "chợ", spawn: { c: 3, r: 8 } },
          "1,7": { to: "class", label: "自习室", labelVi: "phòng tự học", spawn: { c: 18, r: 8 } },
          "10,13": { to: "book", label: "书店", labelVi: "nhà sách", spawn: { c: 10, r: 8 } }
        }
      },
      class: {
        map: CLASS_MAP,
        npcs: classNpcs,
        stallLook: {
          "4,4": { a: "#4aa3d8", b: "#fff8ee", sign: "书", dots: ["#f2b84b", "#7b4bb5", "#e85d4c"] }
        },
        sign: { x: 11 * T, y: 12.15 * T, text: "教室" },
        spawn: { c: 10, r: 8 },
        chatName: "lớp học",
        trees: true,
        paved: true,
        hallSign: "汉语教室",
        hallDoor: "上课",
        doors: {
          "20,7": { to: "school", label: "学校", labelVi: "trường học", spawn: { c: 3, r: 8 } }
        }
      },
      book: {
        map: BOOK_MAP,
        npcs: bookNpcs,
        stallLook: {
          "4,4": { a: "#7b4bb5", b: "#fff8ee", sign: "教", dots: ["#4aa3d8", "#f2b84b", "#e85d4c"] },
          "10,4": { a: "#e07a3d", b: "#fff8ee", sign: "语", dots: ["#7ec8ea", "#f2a2c0", "#3cb371"] },
          "16,4": { a: "#3cb371", b: "#fff8ee", sign: "典", dots: ["#f2b84b", "#7b4bb5", "#e85d4c"] }
        },
        sign: { x: 11 * T, y: 12.15 * T, text: "书店" },
        spawn: { c: 10, r: 8 },
        chatName: "nhà sách",
        trees: false,
        paved: true,
        hallSign: "汉语书店",
        hallDoor: "进店",
        doors: {
          "20,7": { to: "school", label: "学校", labelVi: "trường học", spawn: { c: 10, r: 11 } }
        }
      }
    };
    function allNpcs() { return marketNpcs.concat(stationNpcs, schoolNpcs, classNpcs, bookNpcs); }
    allNpcs().forEach((n) => {
      n.history = [];
      if (n.route) n.route = n.route.map(([c, r]) => ({ x: (c + 0.5) * T, y: (r + 0.5) * T }));
    });

    const PERSONA = {
      veg: { age: L("我四十多了。", "Wǒ sìshí duō le.", "Tôi ngoài bốn mươi."), like: L("我喜欢新鲜的菜。", "Wǒ xǐhuan xīnxiān de cài.", "Tôi thích rau tươi."), from: "山东", family: L("我儿子在外地工作。", "Wǒ érzi zài wàidì gōngzuò.", "Con trai tôi làm việc xa nhà.") },
      meat: { age: L("我三十五。", "Wǒ sānshíwǔ.", "Tôi ba mươi lăm."), like: L("我喜欢肉新鲜。", "Wǒ xǐhuan ròu xīnxiān.", "Tôi thích thịt tươi."), from: "河南", family: L("我老婆也来帮忙。", "Wǒ lǎopo yě lái bāngmáng.", "Vợ tôi cũng phụ bán.") },
      tofu: { age: L("我五十多了。", "Wǒ wǔshí duō le.", "Tôi ngoài năm mươi."), like: L("我喜欢教人做菜。", "Wǒ xǐhuan jiāo rén zuò cài.", "Tôi thích dạy người nấu ăn."), from: "河北", family: L("女儿嫁人了。", "Nǚ'ér jià rén le.", "Con gái tôi lấy chồng rồi.") },
      snack: { age: L("我三十出头。", "Wǒ sānshí chūtóu.", "Tôi đầu ba mươi."), like: L("我喜欢跟人聊天。", "Wǒ xǐhuan gēn rén liáotiān.", "Tôi thích tán gẫu."), from: "山西", family: L("我还单身。", "Wǒ hái dānshēn.", "Tôi còn độc thân.") },
      fruit: { age: L("我六十多了。", "Wǒ liùshí duō le.", "Tôi ngoài sáu mươi."), like: L("我喜欢看水果甜不甜。", "Wǒ xǐhuan kàn shuǐguǒ tián bu tián.", "Tôi thích xem trái cây ngọt không."), from: "陕西", family: L("孙子经常来。", "Sūnzi jīngcháng lái.", "Cháu trai tôi hay đến.") },
      fish: { age: L("我五十五。", "Wǒ wǔshíwǔ.", "Tôi năm mươi lăm."), like: L("我喜欢挑鱼。", "Wǒ xǐhuan tiāo yú.", "Tôi thích chọn cá."), from: "辽宁", family: L("老婆帮我看摊。", "Lǎopo bāng wǒ kàn tān.", "Vợ tôi trông quầy giúp.") },
      bao: { age: L("我七十多了。", "Wǒ qīshí duō le.", "Tôi ngoài bảy mươi."), like: L("我喜欢包包子。", "Wǒ xǐhuan bāo bāozi.", "Tôi thích gói bánh bao."), from: "山东", family: L("儿孙都在国外。", "Érsūn dōu zài guówài.", "Con cháu đều ở nước ngoài."), busy: L("我在包包子呢。", "Wǒ zài bāo bāozi ne.", "Bà đang gói bánh bao.") },
      mei: { age: L("我二十岁。", "Wǒ èrshí suì.", "Tôi hai mươi tuổi."), like: L("我喜欢逛市场。", "Wǒ xǐhuan guàng shìchǎng.", "Tôi thích đi chợ."), from: "广东", family: L("家里还有个弟弟。", "Jiā lǐ hái yǒu ge dìdi.", "Nhà còn có em trai.") },
      zhou: { age: L("我四十五。", "Wǒ sìshíwǔ.", "Tôi bốn mươi lăm."), like: L("我喜欢比价。", "Wǒ xǐhuan bǐjià.", "Tôi thích so giá."), from: "河南", family: L("两个孩子都上学。", "Liǎng ge háizi dōu shàngxué.", "Hai con đều đi học.") },
      dou: { age: L("我八岁。", "Wǒ bā suì.", "Tôi tám tuổi."), like: L("我喜欢吃包子。", "Wǒ xǐhuan chī bāozi.", "Tôi thích ăn bánh bao."), from: "北京", family: L("我有爸爸妈妈。", "Wǒ yǒu bàba māma.", "Tôi có bố mẹ."), busy: L("我在看包子呢。", "Wǒ zài kàn bāozi ne.", "Cháu đang nhìn bánh bao.") },
      fang: { age: L("我三十八。", "Wǒ sānshíbā.", "Tôi ba mươi tám."), like: L("我喜欢做菜。", "Wǒ xǐhuan zuò cài.", "Tôi thích nấu ăn."), from: "四川", family: L("家里两口人。", "Jiā lǐ liǎng kǒu rén.", "Nhà hai người.") },
      jun: { age: L("我十六。", "Wǒ shíliù.", "Tôi mười sáu."), like: L("我喜欢吃小吃。", "Wǒ xǐhuan chī xiǎochī.", "Tôi thích ăn vặt."), from: "河北", family: L("我跟我妈住。", "Wǒ gēn wǒ mā zhù.", "Tôi ở với mẹ.") },
      shu: { age: L("我五十。", "Wǒ wǔshí.", "Tôi năm mươi."), like: L("我喜欢挑鱼。", "Wǒ xǐhuan tiāo yú.", "Tôi thích chọn cá."), from: "山东", family: L("儿子在上海。", "Érzi zài Shànghǎi.", "Con trai ở Thượng Hải.") },
      tix: { age: L("我二十五。", "Wǒ èrshíwǔ.", "Tôi hai mươi lăm."), like: L("我喜欢干利落的活。", "Wǒ xǐhuan gānlìluò de huó.", "Tôi thích việc nhanh gọn."), busy: L("我在卖票呢。", "Wǒ zài mài piào ne.", "Tôi đang bán vé.") },
      kiosk: { age: L("我四十多。", "Wǒ sìshí duō.", "Tôi ngoài bốn mươi."), like: L("我喜欢聊天。", "Wǒ xǐhuan liáotiān.", "Tôi thích tán gẫu."), busy: L("我在看店呢。", "Wǒ zài kàn diàn ne.", "Tôi đang trông tiệm.") },
      noodle: { age: L("我四十八。", "Wǒ sìshíbā.", "Tôi bốn mươi tám."), like: L("我喜欢拉面。", "Wǒ xǐhuan lā miàn.", "Tôi thích kéo mì."), from: "河南", busy: L("我在煮面呢。", "Wǒ zài zhǔ miàn ne.", "Tôi đang nấu mì.") },
      porter: { age: L("我三十。", "Wǒ sānshí.", "Tôi ba mươi."), like: L("我喜欢力气活。", "Wǒ xǐhuan lìqi huó.", "Tôi thích việc nặng."), busy: L("我在搬行李呢。", "Wǒ zài bān xíngli ne.", "Tôi đang khuân hành lý.") },
      rain: { age: L("我十七。", "Wǒ shíqī.", "Tôi mười bảy."), like: L("我喜欢考试。", "Wǒ xǐhuan kǎoshì.", "Tôi thích thi cử."), family: L("我跟姐姐住。", "Wǒ gēn jiějie zhù.", "Tôi ở với chị."), busy: L("我在等车呢。", "Wǒ zài děng chē ne.", "Tôi đang chờ tàu.") },
      chen: { age: L("我六十五。", "Wǒ liùshíwǔ.", "Tôi sáu mươi lăm."), family: L("儿子在广州，我想他。", "Érzi zài Guǎngzhōu, wǒ xiǎng tā.", "Con trai ở Quảng Châu, tôi nhớ nó."), like: L("我喜欢慢慢走。", "Wǒ xǐhuan mànmàn zǒu.", "Tôi thích đi chậm."), busy: L("我在等火车呢。", "Wǒ zài děng huǒchē ne.", "Tôi đang chờ tàu.") },
      wang: { age: L("我五十八。", "Wǒ wǔshíbā.", "Tôi năm mươi tám."), like: L("我喜欢吃零食。", "Wǒ xǐhuan chī língshí.", "Tôi thích ăn vặt."), busy: L("我在等车呢。", "Wǒ zài děng chē ne.", "Tôi đang đợi tàu.") },
      teacher: { age: L("我三十二。", "Wǒ sānshí'èr.", "Tôi ba mươi hai."), like: L("我喜欢学生。", "Wǒ xǐhuan xuéshēng.", "Tôi thích học sinh."), from: "湖南", family: L("我结婚了，老公也是老师。", "Wǒ jiéhūn le, lǎogōng yě shì lǎoshī.", "Tôi kết hôn rồi, chồng cũng là giáo viên."), busy: L("我在上课呢。", "Wǒ zài shàngkè ne.", "Tôi đang lên lớp.") },
      store: { age: L("我四十二。", "Wǒ sìshí'èr.", "Tôi bốn mươi hai."), like: L("我喜欢卖文具。", "Wǒ xǐhuan mài wénjù.", "Tôi thích bán văn phòng phẩm."), busy: L("我在看店呢。", "Wǒ zài kàn diàn ne.", "Tôi đang trông tiệm.") },
      canteen: { age: L("我四十五。", "Wǒ sìshíwǔ.", "Tôi bốn mươi lăm."), like: L("我喜欢做饭。", "Wǒ xǐhuan zuò fàn.", "Tôi thích nấu cơm."), busy: L("我在打饭呢。", "Wǒ zài dǎ fàn ne.", "Tôi đang múc cơm.") },
      ming: { age: L("我十五。", "Wǒ shíwǔ.", "Tôi mười lăm."), like: L("我喜欢打篮球。", "Wǒ xǐhuan dǎ lánqiú.", "Tôi thích chơi bóng rổ."), family: L("我有个妹妹。", "Wǒ yǒu ge mèimei.", "Tôi có em gái."), busy: L("我在课间呢。", "Wǒ zài kèjiān ne.", "Tôi đang giờ ra chơi.") },
      hong: { age: L("我十五。", "Wǒ shíwǔ.", "Tôi mười lăm."), like: L("我喜欢画画。", "Wǒ xǐhuan huàhuà.", "Tôi thích vẽ tranh."), family: L("我跟妈妈住。", "Wǒ gēn māma zhù.", "Tôi ở với mẹ."), busy: L("我在等朋友呢。", "Wǒ zài děng péngyou ne.", "Tôi đang đợi bạn.") },
      dad: { age: L("我四十。", "Wǒ sìshí.", "Tôi bốn mươi."), like: L("我喜欢等孩子放学。", "Wǒ xǐhuan děng háizi fàngxué.", "Tôi thích đợi con tan học."), family: L("我有个女儿在这上学。", "Wǒ yǒu ge nǚ'ér zài zhè shàngxué.", "Tôi có con gái học ở đây."), busy: L("我在等女儿放学呢。", "Wǒ zài děng nǚ'ér fàngxué ne.", "Tôi đang đợi con gái tan học.") },
      guard: { age: L("我五十五。", "Wǒ wǔshíwǔ.", "Tôi năm mươi lăm."), like: L("我喜欢看门。", "Wǒ xǐhuan kàn mén.", "Tôi thích trông cổng."), from: "北京", busy: L("我在巡逻呢。", "Wǒ zài xúnluó ne.", "Tôi đang tuần tra.") }
    };
    allNpcs().forEach((n) => {
      const p = PERSONA[n.id];
      if (!p) return;
      ["age", "family", "like", "busy"].forEach((k) => { if (p[k]) n[k] = p[k]; });
      if (p.from) n.from = p.from;
    });

    // Vi tri cua tung NPC giao nhiem vu: [zh, vi] — de user biet DEN DAU TIM AI
    const NPC_SPOTS = {
      veg:     ["菜市场·林阿姨的菜摊", "quầy rau của dì Lâm ở chợ"],
      meat:    ["菜市场·王老板的肉摊", "quầy thịt của anh Vương ở chợ"],
      tofu:    ["菜市场·刘阿姨的豆腐摊", "quầy đậu phụ của dì Lưu ở chợ"],
      snack:   ["菜市场·张哥的小吃摊", "quầy ăn vặt của anh Trương ở chợ"],
      fruit:   ["菜市场·陈叔叔的水果摊", "quầy trái cây của chú Trần ở chợ"],
      fish:    ["菜市场·赵叔的鱼摊", "quầy cá của chú Triệu ở chợ"],
      bao:     ["菜市场·周奶奶的包子摊", "quầy bánh bao của bà Chu ở chợ"],
      mei:     ["菜市场里", "trong chợ"],
      zhou:    ["菜市场里", "trong chợ"],
      dou:     ["菜市场里", "trong chợ"],
      fang:    ["菜市场里", "trong chợ"],
      jun:     ["菜市场里", "trong chợ"],
      shu:     ["菜市场里", "trong chợ"],
      tix:     ["火车站·售票处", "quầy vé ga tàu"],
      kiosk:   ["火车站·小卖部", "tạp hóa ga tàu"],
      noodle:  ["火车站·面摊", "quầy mì ga tàu"],
      porter:  ["火车站等车的地方", "chỗ đợi tàu ở ga"],
      rain:    ["火车站等车的地方", "chỗ đợi tàu ở ga"],
      chen:    ["火车站等车的地方", "chỗ đợi tàu ở ga"],
      wang:    ["火车站等车的地方", "chỗ đợi tàu ở ga"],
      fang2:   ["火车站等车的地方", "chỗ đợi tàu ở ga"],
      teacher: ["学校·教学楼前", "trước tòa nhà trường"],
      store:   ["学校·小卖部", "tạp hóa trường"],
      canteen: ["学校·食堂窗口", "căng tin trường"],
      ming:    ["学校里", "trong trường"],
      hong:    ["学校里", "trong trường"],
      dad:     ["学校门口", "cổng trường"],
      guard:   ["学校大门", "cổng lớn trường"],
      hwang:   ["学校·汉语教室", "lớp tiếng Hán trong trường"],
      cfang:   ["汉语教室里", "trong lớp tiếng Hán"],
      cgang:   ["汉语教室里", "trong lớp tiếng Hán"],
      cbook:   ["汉语教室·教材角", "góc giáo trình trong lớp"],
      cboss:   ["学校·书店", "nhà sách trong trường"],
      bxiaoyu: ["书店里", "trong nhà sách"],
      bxue:    ["书店里", "trong nhà sách"]
    };
    // Tu vung on tap theo HSK (NPC dung de luyen)
    const HSK_WORDS = {
      1: [
        { zh: "你好", py: "nǐ hǎo", vi: "xin chào", en: "hello" },
        { zh: "谢谢", py: "xièxie", vi: "cảm ơn", en: "thanks" },
        { zh: "水", py: "shuǐ", vi: "nước", en: "water" },
        { zh: "买", py: "mǎi", vi: "mua", en: "buy" },
        { zh: "吃", py: "chī", vi: "ăn", en: "eat" },
        { zh: "多少钱", py: "duōshao qián", vi: "bao nhiêu tiền", en: "how much" },
        { zh: "我", py: "wǒ", vi: "tôi", en: "I" },
        { zh: "是", py: "shì", vi: "là", en: "to be" }
      ],
      2: [
        { zh: "因为", py: "yīnwèi", vi: "bởi vì", en: "because" },
        { zh: "但是", py: "dànshì", vi: "nhưng", en: "but" },
        { zh: "喜欢", py: "xǐhuan", vi: "thích", en: "like" },
        { zh: "想", py: "xiǎng", vi: "muốn", en: "want" },
        { zh: "会", py: "huì", vi: "biết / sẽ", en: "can / will" },
        { zh: "便宜", py: "piányi", vi: "rẻ", en: "cheap" },
        { zh: "新鲜", py: "xīnxiān", vi: "tươi", en: "fresh" },
        { zh: "车站", py: "chēzhàn", vi: "nhà ga", en: "station" }
      ],
      3: [
        { zh: "已经", py: "yǐjīng", vi: "đã", en: "already" },
        { zh: "还是", py: "háishi", vi: "hay là", en: "or" },
        { zh: "虽然", py: "suīrán", vi: "mặc dù", en: "although" },
        { zh: "觉得", py: "juéde", vi: "cảm thấy", en: "feel / think" },
        { zh: "着急", py: "zháojí", vi: "gấp / lo", en: "anxious" },
        { zh: "舒服", py: "shūfu", vi: "thoải mái", en: "comfortable" },
        { zh: "应该", py: "yīnggāi", vi: "nên", en: "should" },
        { zh: "比较", py: "bǐjiào", vi: "khá / so sánh", en: "quite / compare" }
      ],
      4: [
        { zh: "不过", py: "búguò", vi: "tuy nhiên", en: "however" },
        { zh: "另外", py: "lìngwài", vi: "ngoài ra", en: "besides" },
        { zh: "正好", py: "zhènghǎo", vi: "đúng lúc", en: "just right" },
        { zh: "顺便", py: "shùnbiàn", vi: "tiện thể", en: "by the way" },
        { zh: "后悔", py: "hòuhuǐ", vi: "hối hận", en: "regret" },
        { zh: "值得", py: "zhíde", vi: "đáng", en: "worth" },
        { zh: "麻烦", py: "máfan", vi: "phiền / rắc rối", en: "troublesome" },
        { zh: "合适", py: "héshì", vi: "phù hợp", en: "suitable" }
      ]
    };

    // Nhiem vu theo HSK — moi lan chi 1 viec; loi goi gan gui voi ban (ban / 你)
    // ev: buy(+item/scene) / chat / chat_npc / visit / srs_ok / price / hsk2 / buy_scene
    const DAILY_POOL = [
      // HSK1
      { id: "m1-hi", hsk: 1, giver: "mei", zh: "跟旁边的人说一句「你好」", vi: "Nói một câu「你好」với ai đó gần bạn", tip: "Lại gần một người ở chợ, rồi bắt chuyện", ev: "chat", n: 1, rw: "会打招呼了" },
      { id: "m1-veg", hsk: 1, giver: "veg", zh: "去菜摊买一点青菜", vi: "Ra quầy rau, mua một chút cải xanh", tip: "Ở chợ tìm quầy rau, nói muốn mua「青菜」", ev: "buy", scene: "market", item: "青菜", n: 1, rw: "买到青菜了" },
      { id: "m1-bao", hsk: 1, giver: "bao", zh: "去包子摊问问多少钱", vi: "Ghé quầy bánh bao, hỏi giá bao nhiêu", tip: "Nói「多少钱？」ở quầy bánh bao nóng", ev: "price", n: 1, rw: "会问价了" },
      { id: "m1-station", hsk: 1, giver: "tix", zh: "去火车站走一走", vi: "Đi sang ga tàu xem một vòng", tip: "Ra cửa chợ, vào ga tàu là xong", ev: "visit", scene: "station", n: 1, rw: "到火车站了" },
      { id: "m1-water", hsk: 1, giver: "kiosk", zh: "在火车站买一瓶水", vi: "Ở ga mua một chai nước", tip: "Vào tạp hóa ga, mua「矿泉水」", ev: "buy", scene: "station", item: "矿泉水", n: 1, rw: "路上有水了" },
      { id: "m1-srs", hsk: 1, giver: "dou", zh: "复习一个刚学过的词", vi: "Ôn lại một từ vừa học", tip: "Sau khi nói chuyện, bấm「复习单词」", ev: "srs_ok", n: 1, rw: "记得住了" },

      // HSK2
      { id: "m2-meat", hsk: 2, giver: "meat", zh: "去肉摊买一点猪肉", vi: "Ra quầy thịt, mua một chút thịt lợn", tip: "Ở chợ tìm quầy thịt, mua「猪肉」", ev: "buy", scene: "market", item: "猪肉", n: 1, rw: "买到猪肉了" },
      { id: "m2-buy2", hsk: 2, giver: "veg", zh: "在菜市场买两样东西", vi: "Ở chợ mua hai món bạn thích", tip: "Mua bất kỳ 2 món ở chợ là được", ev: "buy", scene: "market", n: 2, rw: "买菜手" },
      { id: "m2-price", hsk: 2, giver: "fruit", zh: "再问两次「多少钱」", vi: "Hỏi giá thêm hai lần nữa", tip: "Ghé quầy nào cũng được, hỏi「多少钱」", ev: "price", n: 2, rw: "问价更熟了" },
      { id: "m2-school", hsk: 2, giver: "teacher", zh: "去学校打个招呼", vi: "Sang trường học chào một tiếng", tip: "Đi đến trường (có thể chào cô giáo)", ev: "visit", scene: "school", n: 1, rw: "到学校了" },
      { id: "m2-noodle", hsk: 2, giver: "noodle", zh: "在火车站买一碗牛肉面", vi: "Ở ga ăn/mua một tô mì bò", tip: "Quầy mì ở ga — mua「牛肉面」", ev: "buy", scene: "station", item: "牛肉面", n: 1, rw: "吃上面了" },
      { id: "m2-chat", hsk: 2, giver: "mei", zh: "用中文聊三句", vi: "Nói tiếng Trung khoảng ba câu", tip: "Cứ nói chuyện tự nhiên, đủ 3 câu là được", ev: "chat", n: 3, rw: "越说越顺" },
      { id: "m2-srs", hsk: 2, giver: "dou", zh: "复习对两个词", vi: "Ôn đúng hai từ", tip: "Bấm「复习单词」, trả lời đúng 2 lần", ev: "srs_ok", n: 2, rw: "记忆变好了" },

      // HSK3
      { id: "m3-fruit", hsk: 3, giver: "fruit", zh: "去水果摊买几个苹果", vi: "Ra quầy trái cây mua vài quả táo", tip: "Ở chợ mua「苹果」", ev: "buy", scene: "market", item: "苹果", n: 1, rw: "买到苹果了" },
      { id: "m3-buy3", hsk: 3, giver: "snack", zh: "买三样你想要的东西", vi: "Mua ba món bạn muốn", tip: "Mua đủ 3 món ở bất kỳ đâu", ev: "buy", n: 3, rw: "采购完成" },
      { id: "m3-ticket", hsk: 3, giver: "tix", zh: "去售票处问问票价", vi: "Ra quầy vé hỏi giá vé tàu", tip: "Ở ga, hỏi「火车票多少钱」", ev: "price", n: 1, rw: "会问票了" },
      { id: "m3-npc", hsk: 3, giver: "chen", zh: "跟三个不同的人聊一聊", vi: "Nói chuyện với ba người khác nhau", tip: "Đổi người nói chuyện, đủ 3 người", ev: "chat_npc", n: 3, rw: "更敢说话了" },
      { id: "m3-class", hsk: 3, giver: "hwang", zh: "去汉语教室看看", vi: "Ghé phòng học tiếng Trung xem thử", tip: "Trong trường, vào lớp tiếng Hán", ev: "visit", scene: "class", n: 1, rw: "进教室了" },
      { id: "m3-srs", hsk: 3, giver: "hong", zh: "复习对三个词", vi: "Ôn đúng ba từ", tip: "「复习单词」— trả lời đúng 3 lần", ev: "srs_ok", n: 3, rw: "记得更牢" },
      { id: "m3-chat", hsk: 3, giver: "zhou", zh: "再用中文聊五句", vi: "Nói thêm khoảng năm câu tiếng Trung", tip: "Cứ nói tự nhiên, đủ 5 câu", ev: "chat", n: 5, rw: "聊得很开心" },

      // HSK4
      { id: "m4-fish", hsk: 4, giver: "fish", zh: "去鱼摊买一点虾", vi: "Ra quầy cá/tôm, mua một chút tôm", tip: "Ở chợ mua「虾」", ev: "buy", scene: "market", item: "虾", n: 1, rw: "买到虾了" },
      { id: "m4-buy4", hsk: 4, giver: "snack", zh: "买四样东西带上", vi: "Mua bốn món mang theo", tip: "Mua đủ 4 món bất kỳ", ev: "buy", n: 4, rw: "大采购完成" },
      { id: "m4-scenes", hsk: 4, giver: "jun", zh: "在两个地方各买一样", vi: "Hai chỗ khác nhau, mỗi chỗ mua một món", tip: "Ví dụ: chợ một món, ga một món", ev: "buy_scene", n: 2, rw: "两边都买到了" },
      { id: "m4-book", hsk: 4, giver: "cboss", zh: "去学校书店逛一逛", vi: "Ghé nhà sách trong trường xem sách", tip: "Vào nhà sách của trường", ev: "visit", scene: "book", n: 1, rw: "逛过书店了" },
      { id: "m4-hsk", hsk: 4, giver: "ming", zh: "聊天时用上三个难一点的词", vi: "Khi nói chuyện, dùng khoảng ba từ hơi khó", tip: "Cứ nói tự nhiên, dùng từ mới hơn một chút", ev: "hsk2", n: 3, rw: "用词更丰富" },
      { id: "m4-srs", hsk: 4, giver: "dad", zh: "复习对五个词", vi: "Ôn đúng năm từ", tip: "「复习单词」— đúng 5 lần", ev: "srs_ok", n: 5, rw: "记忆很棒" },
      { id: "m4-chat", hsk: 4, giver: "mei", zh: "用中文多聊几句（八句）", vi: "Nói tiếng Trung thêm nhiều câu (khoảng 8)", tip: "Thoải mái nói chuyện, đủ 8 câu", ev: "chat", n: 8, rw: "说得很流利" }
    ];
    const WEEKLY_POOL = [];
