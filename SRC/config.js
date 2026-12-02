export const UA = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36";
export const NE_HEADERS = { "User-Agent": UA, Referer: "https://music.163.com/", Cookie: "os=pc; appver=2.9.7" };

export const PRESET_ARTISTS = [
  { name: "周杰伦", cat: "华语男", tag: "华语流行" }, { name: "陈奕迅", cat: "华语男", tag: "华语流行" },
  { name: "林俊杰", cat: "华语男", tag: "华语流行" }, { name: "陶喆", cat: "华语男", tag: "R&B教父" },
  { name: "王力宏", cat: "华语男", tag: "华语流行" }, { name: "薛之谦", cat: "华语男", tag: "流行情歌" },
  { name: "许嵩", cat: "华语男", tag: "原创才子" }, { name: "毛不易", cat: "华语男", tag: "民谣流行" },
  { name: "李荣浩", cat: "华语男", tag: "都市流行" }, { name: "周深", cat: "华语男", tag: "天籁美声" },
  { name: "张杰", cat: "华语男", tag: "华语流行" }, { name: "林宥嘉", cat: "华语男", tag: "迷幻情歌" },
  { name: "方大同", cat: "华语男", tag: "灵魂R&B" }, { name: "汪苏泷", cat: "华语男", tag: "流行创作" },
  { name: "胡彦斌", cat: "华语男", tag: "全能唱作" }, { name: "张敬轩", cat: "华语男", tag: "粤语流行" },
  { name: "邓紫棋", cat: "华语女", tag: "华语流行" }, { name: "孙燕姿", cat: "华语女", tag: "华语天后" },
  { name: "梁静茹", cat: "华语女", tag: "情歌天后" }, { name: "田馥甄", cat: "华语女", tag: "文艺流行" },
  { name: "蔡依林", cat: "华语女", tag: "唱跳天后" }, { name: "张靓颖", cat: "华语女", tag: "海豚音" },
  { name: "张韶涵", cat: "华语女", tag: "励志流行" }, { name: "郁可唯", cat: "华语女", tag: "OST女王" },
  { name: "单依纯", cat: "华语女", tag: "新生代" }, { name: "袁娅维", cat: "华语女", tag: "Neo-Soul" },
  { name: "徐佳莹", cat: "华语女", tag: "创作女声" }, { name: "杨千嬅", cat: "华语女", tag: "粤语情歌" },
  { name: "容祖儿", cat: "华语女", tag: "港乐天后" }, { name: "张学友", cat: "经典怀旧", tag: "经典歌神" },
  { name: "王菲", cat: "经典怀旧", tag: "经典天后" }, { name: "邓丽君", cat: "经典怀旧", tag: "时代金曲" },
  { name: "张国荣", cat: "经典怀旧", tag: "粤语传奇" }, { name: "李宗盛", cat: "经典怀旧", tag: "华语宗师" },
  { name: "刘德华", cat: "经典怀旧", tag: "四大天王" }, { name: "莫文蔚", cat: "经典怀旧", tag: "经典情歌" },
  { name: "伍佰", cat: "经典怀旧", tag: "摇滚经典" }, { name: "Beyond", cat: "经典怀旧", tag: "粤语摇滚" },
  { name: "谭咏麟", cat: "经典怀旧", tag: "粤语殿堂" }, { name: "林忆莲", cat: "经典怀旧", tag: "都会情歌" },
  { name: "罗大佑", cat: "经典怀旧", tag: "音乐教父" }, { name: "周华健", cat: "经典怀旧", tag: "国民歌王" },
  { name: "任贤齐", cat: "经典怀旧", tag: "90年代" }, { name: "张信哲", cat: "经典怀旧", tag: "情歌王子" },
  { name: "五月天", cat: "乐队组合", tag: "摇滚乐团" }, { name: "告五人", cat: "乐队组合", tag: "独立乐团" },
  { name: "草东没有派对", cat: "乐队组合", tag: "独立摇滚" }, { name: "万能青年旅店", cat: "乐队组合", tag: "摇滚神专" },
  { name: "新裤子", cat: "乐队组合", tag: "复古迪斯科" }, { name: "朴树", cat: "乐队组合", tag: "民谣摇滚" },
  { name: "许巍", cat: "乐队组合", tag: "人文摇滚" }, { name: "赵雷", cat: "乐队组合", tag: "城市民谣" },
  { name: "陈粒", cat: "乐队组合", tag: "独立民谣" }, { name: "S.H.E", cat: "乐队组合", tag: "国民女团" },
  { name: "YOASOBI", cat: "日韩", tag: "日语流行" }, { name: "米津玄师", cat: "日韩", tag: "日语创作" },
  { name: "久石让", cat: "日韩", tag: "电影配乐" }, { name: "宇多田光", cat: "日韩", tag: "日本天后" },
  { name: "RADWIMPS", cat: "日韩", tag: "日系摇滚" }, { name: "藤井风", cat: "日韩", tag: "R&B流行" },
  { name: "IU", cat: "日韩", tag: "韩国女solo" }, { name: "BLACKPINK", cat: "日韩", tag: "K-Pop" },
  { name: "Aimer", cat: "ACG", tag: "动漫歌姬" }, { name: "泽野弘之", cat: "ACG", tag: "燃系OST" },
  { name: "LiSA", cat: "ACG", tag: "动画主题曲" }, { name: "塞壬唱片-MSR", cat: "ACG", tag: "明日方舟" },
  { name: "HOYO-MiX", cat: "ACG", tag: "米哈游原声" }, { name: "Vanguard Sound", cat: "ACG", tag: "游戏电音" },
  { name: "Taylor Swift", cat: "欧美", tag: "欧美流行" }, { name: "Coldplay", cat: "欧美", tag: "英伦摇滚" },
  { name: "Ed Sheeran", cat: "欧美", tag: "流行民谣" }, { name: "Adele", cat: "欧美", tag: "灵魂女声" },
  { name: "Linkin Park", cat: "欧美", tag: "新金属" }, { name: "Alan Walker", cat: "欧美", tag: "电音精选" },
  { name: "The Weeknd", cat: "欧美", tag: "Synth-Pop" }, { name: "Bruno Mars", cat: "欧美", tag: "Funk流行" },
];

export const RADIO_STATIONS = [
  { id: "personal", title: "私人漫游 FM", desc: "根据你的红心喜欢与歌单实时推荐相似歌曲", icon: "✨", grad: "linear-gradient(135deg,#0ea5e9,#6366f1)" },
  { id: "quiet", title: "深夜安静 · 纯音乐", desc: "钢琴、轻音乐、助眠氛围声景，伴你安静入眠", icon: "🌙", grad: "linear-gradient(135deg,#1e293b,#475569)" },
  { id: "lofi", title: "专注学习 · Lo-Fi", desc: "低保真节拍与轻爵士，看书、写代码最佳背景音", icon: "☕", grad: "linear-gradient(135deg,#0f766e,#10b981)" },
  { id: "rain", title: "雨夜治愈 · 慢情歌", desc: "民谣与温柔叙事人声，适合一个人的傍晚", icon: "🌧️", grad: "linear-gradient(135deg,#4f46e5,#7c3aed)" },
  { id: "classic", title: "时光随身听 · 怀旧", desc: "80/90年代华语与粤语时代金曲无限漫游", icon: "📻", grad: "linear-gradient(135deg,#b45309,#f59e0b)" },
  { id: "cantonese", title: "港乐深夜档 · 粤语", desc: "陈奕迅、张学友、张国荣、Beyond 粤语经典", icon: "🌃", grad: "linear-gradient(135deg,#be185d,#f43f5e)" },
  { id: "acg", title: "二次元 · 游戏原声", desc: "ACG 主题曲与塞壬唱片官方无损库随心听", icon: "🎧", grad: "linear-gradient(135deg,#2563eb,#06b6d4)" },
  { id: "drive", title: "公路驾驶 · 燃曲电音", desc: "摇滚、节奏电音，提神醒脑不停歇", icon: "🚗", grad: "linear-gradient(135deg,#dc2626,#f97316)" },
];

export const DEFAULT_JUNK_WORDS = ["dj版", "dj舞曲", "伴奏", "喊麦", "铃声", "广场舞", "卡拉ok", "消音版", "片段", "高潮版", "0.8x", "1.2x"];
export const SHEET_TAGS = [
  { id: "华语", title: "华语" }, { id: "流行", title: "流行" }, { id: "怀旧", title: "怀旧" },
  { id: "粤语", title: "粤语" }, { id: "欧美", title: "欧美" }, { id: "日语", title: "日语" },
  { id: "ACG", title: "ACG" }, { id: "民谣", title: "民谣" }, { id: "摇滚", title: "摇滚" },
  { id: "说唱", title: "说唱" }, { id: "轻音乐", title: "轻音乐" }, { id: "影视原声", title: "影视原声" },
];
export const BILI_MIXIN_TAB = [
  46, 47, 18, 2, 53, 8, 23, 32, 15, 50, 10, 31, 58, 3, 45, 35, 27, 43, 5, 49, 33,
  9, 42, 19, 29, 28, 14, 39, 12, 38, 41, 13, 37, 48, 7, 16, 24, 55, 40, 61, 26,
  17, 0, 1, 60, 51, 30, 4, 22, 25, 54, 21, 56, 59, 6, 63, 57, 62, 11, 36, 20, 34,
  44, 52,
];

export const HARD_ARTISTS = ["周杰伦", "jay chou", "林俊杰", "陈奕迅", "taylor swift", "五月天", "邓紫棋", "薛之谦", "陶喆", "王力宏"];
export const VERY_HARD_TRACKS = ["七里香", "一路向北", "晴天", "稻香", "夜曲", "以父之名", "青花瓷", "可惜没如果", "江南", "修炼爱情", "十年", "富士山下", "K歌之王"];
export const NORMAL_ARTISTS = ["张学友", "王菲", "beyond", "孙燕姿", "梁静茹", "张国荣", "李宗盛", "刘德华", "莫文蔚", "蔡依林", "田馥甄", "许嵩"];

export const CURATED_TRACK_SOURCE_IDS = Object.freeze({
  "一路向北|周杰伦": { migu: "60054701958" },
  "兰亭序|周杰伦": { migu: "60054702006" },
  "以父之名|周杰伦": { netease: "36205" },
  "七里香|周杰伦": { netease: "4194" },
});

export const TIER_CFG = {
  1: { reqMs: 3500, totalMs: 6000, maxRids: 2, vkN: [1] },
  2: { reqMs: 4200, totalMs: 8000, maxRids: 2, vkN: [1] },
  3: { reqMs: 5200, totalMs: 10000, maxRids: 2, vkN: [1, 2] },
  4: { reqMs: 6500, totalMs: 12000, maxRids: 2, vkN: [1, 2] },
  5: { reqMs: 7500, totalMs: 14000, maxRids: 3, vkN: [1, 2] },
};

export const TRAD_SIMP_LIST = [
  "啞哑","謙谦","傑杰","倫伦","陳陈","張张","劉刘","楊杨","趙赵","黃黄","吳吴","鄭郑","孫孙","馬马","羅罗",
  "葉叶","蘇苏","蔣蒋","韓韩","馮冯","鄧邓","蕭萧","謝谢","許许","盧卢","韋韦","莊庄","嚴严","鍾钟","麥麦",
  "歐欧","陽阳","溫温","藍蓝","齊齐","學学","榮荣","麗丽","龍龙","遙遥","輝辉","闊阔","問问","戀恋","蘭兰",
  "煉炼","單单","愛爱","說说","聽听","後后","來来","這这","為为","們们","無无","樂乐","夢梦","風风","飛飞",
  "開开","關关","門门","長长","時时","見见","還还","過过","對对","錯错","點点","線线","書书","寫写","語语",
  "話话","詞词","調调","聲声","響响","誰谁","麼么","裡里","裏里","邊边","頭头","臉脸","淚泪","傷伤","獨独",
  "員员","國国","華华","東东","萬万","億亿","雙双","與与","給给","讓让","願愿","會会","該该","經经","總总",
  "結结","終终","離离","別别","記记","憶忆","懷怀","變变","動动","靜静","歡欢","難难","實实","虛虚","輕轻",
  "遠远","舊旧","歲岁","晝昼","顏颜","紅红","綠绿","銀银","鐵铁","銅铜","鋼钢","網网","雲云","電电",
  "氣气","車车","髮发","發发","沒没","個个","簡简","妳你","島岛","號号","淺浅","擱搁","斷断","戰战","殤殇",
  "楓枫","煙烟","塵尘","棧栈","課课","偉伟","誇夸","轉转","損损","輪轮","傳传","餓饿","擁拥","窩窝","猶犹",
  "園园","遊游","藉借","軌轨","跡迹","捲卷","從从","魚鱼","臺台","態态","慣惯","滿满","燈灯","熱热","牆墙",
  "現现","畫画","異异","盡尽","盤盘","禮礼","種种","稱称","筆笔","節节","約约","紙纸","級级","細细","組组",
  "絕绝","絲丝","緊紧","績绩","續续","職职","聯联","腦脑","腳脚","裝装","補补","觀观","覺觉","親亲","計计",
  "設设","試试","詩诗","認认","論论","講讲","證证","識识","負负","責责","貴贵","買买","費费","資资","賣卖",
  "賞赏","質质","賴赖","賺赚","贈赠","贊赞","贏赢","軒轩","載载","輩辈","輸输","辭辞","違违","適适","遺遗",
  "郵邮","銷销","錢钱","錦锦","鍵键","鎮镇","鏡镜","閃闪","閉闭","間间","陰阴","階阶","際际","隨随","隱隐",
  "隻只","雜杂","頂顶","順顺","須须","領领","題题","類类","顧顾","顯显","飯饭","飲饮","飾饰","餘余","館馆",
  "駐驻","駕驾","驗验","驚惊","體体","鬆松","鮮鲜","鳥鸟","鳳凤","鳴鸣","鴻鸿","黨党","爺爷","衝冲","準准",
  "範范","歷历","曆历","劃划","捨舍","撫抚","搖摇","揮挥","標标","樹树","機机","歸归","殘残","漢汉","燒烧",
  "獵猎","貓猫","獻献","環环","產产","畢毕","當当","療疗","眾众","礦矿","確确","碼码","禱祷","積积","穩稳",
  "窮穷","競竞","築筑","純纯","納纳","紛纷","紀纪","統统","絡络","繪绘","編编","緣缘","縫缝","縮缩","縱纵",
  "織织","繞绕","繡绣","繩绳","罷罢","聖圣","聰聪","肅肃","腸肠","膠胶","興兴","舉举","蒼苍","藥药","處处",
  "虧亏","蟲虫","複复","襲袭","訂订","討讨","訓训","託托","訪访","訴诉","診诊","詠咏","詢询","誠诚","誤误",
  "誘诱","談谈","請请","諸诸","諾诺","讀读","譯译","議议","護护","譽誉","讚赞","貝贝","貨货","貫贯","貼贴",
  "賀贺","賓宾","賜赐","賠赔","賦赋","賭赌","贖赎","趕赶","趨趋","躍跃","軀躯","軍军","軟软","較较","轟轰",
  "達达","遞递","醫医","釋释","釣钓","鈴铃","錄录","隊队","霧雾","韻韵","驅驱","齒齿","龜龟","飄飘","擱搁","淺浅",
  "謎谜","蹟迹","櫻樱","嵐岚","靈灵","懼惧","憂忧","鬱郁","癒愈","癡痴","驕骄","懶懒","瘋疯","癲癫",
  "鑽钻","濤涛","橋桥","鄉乡","廟庙","蓮莲","鷹鹰","鶴鹤","獅狮","蝦虾","鯨鲸","鯊鲨","蟬蝉","螢萤","彈弹",
  "劍剑","槍枪","鬥斗","勝胜","敗败","侶侣","媽妈","兒儿","醜丑","壞坏","惡恶","閒闲","週周","蒼苍"
];

export const CACHE_PREFIX = "https://cache.internal/v17";
export const runtimeCfgCache = { ts: 0, junkWords: DEFAULT_JUNK_WORDS, sources: [], subMode: "fusion", playerDebug: false, resolveTimeoutMs: 12000, sourceStats: {} };
export const loginFailMap = new Map();

export function parseSourceStats(raw) {
  try {
    const obj = JSON.parse(raw || "{}");
    return (obj && typeof obj === "object" && !Array.isArray(obj)) ? obj : {};
  } catch { return {}; }
}

export async function getRuntimeCfg(env) {
  const now = Date.now();
  if (now - runtimeCfgCache.ts < 30000 && runtimeCfgCache.sources.length) return runtimeCfgCache;
  try {
    const [setRes, srcRes] = await Promise.all([
      env.DB.prepare("SELECT key, value FROM settings WHERE key IN ('junk_words','sub_mode','player_debug','resolve_timeout_ms','source_stats')").all(),
      env.DB.prepare("SELECT * FROM sources ORDER BY priority ASC").all(),
    ]);
    const kv = Object.fromEntries((setRes.results || []).map((r) => [r.key, r.value]));
    const hasJunkKey = Object.prototype.hasOwnProperty.call(kv, "junk_words");
    const jw = hasJunkKey
      ? String(kv.junk_words || "").split(",").map((s) => s.trim().toLowerCase()).filter(Boolean)
      : DEFAULT_JUNK_WORDS;
    const tmo = Math.max(3000, Math.min(25000, Number(kv.resolve_timeout_ms || 12000) || 12000));
    Object.assign(runtimeCfgCache, {
      ts: now,
      junkWords: jw,
      sources: srcRes.results || [],
      subMode: kv.sub_mode || "fusion",
      playerDebug: kv.player_debug === "1",
      resolveTimeoutMs: tmo,
      sourceStats: parseSourceStats(kv.source_stats),
    });
  } catch {
    Object.assign(runtimeCfgCache, { ts: now, junkWords: DEFAULT_JUNK_WORDS, sources: [], subMode: "fusion", playerDebug: false, resolveTimeoutMs: 12000, sourceStats: {} });
  }
  return runtimeCfgCache;
}

export function invalidateCfgCache() { runtimeCfgCache.ts = 0; }

export function recordSourceOutcomes(env, ctx, outcomes) {
  if (!Array.isArray(outcomes) || !outcomes.length) return;
  const stats = { ...(runtimeCfgCache.sourceStats || {}) };
  let changed = false;
  const nowSec = Math.floor(Date.now() / 1000);
  for (const item of outcomes) {
    if (!item || !item.source || item.status === "disabled" || item.status === "skipped") continue;
    const id = String(item.source);
    const prev = stats[id] || { ok: 0, fail: 0, ema: 50, avgMs: 0, lastTs: 0 };
    const isOk = item.status === "hit";
    const ms = Math.max(0, Number(item.ms || 0));
    const ok = Number(prev.ok || 0) + (isOk ? 1 : 0);
    const fail = Number(prev.fail || 0) + (isOk ? 0 : 1);
    const ema = Math.round((Number(prev.ema ?? 50) * 0.75 + (isOk ? 100 : 0) * 0.25) * 10) / 10;
    const avgMs = prev.avgMs ? Math.round(prev.avgMs * 0.7 + ms * 0.3) : ms;
    stats[id] = { ok, fail, ema, avgMs, lastTs: nowSec };
    changed = true;
  }
  if (!changed) return;
  runtimeCfgCache.sourceStats = stats;
  ctx.waitUntil(
    env.DB.prepare("INSERT INTO settings (key, value) VALUES ('source_stats', ?) ON CONFLICT(key) DO UPDATE SET value=excluded.value")
      .bind(JSON.stringify(stats)).run().catch(() => {})
  );
}

export function getSourceRankScore(id, srcMap, stats, fallbackPri = 50) {
  const basePri = Number(srcMap.get(id)?.priority ?? fallbackPri);
  const st = stats?.[id];
  if (!st || (Number(st.ok || 0) + Number(st.fail || 0)) < 2) return basePri;
  const emaBoost = (Number(st.ema ?? 50) - 50) * 0.45;
  const msPenalty = Math.min(15, Number(st.avgMs || 0) / 600);
  return basePri - emaBoost + msPenalty;
}
