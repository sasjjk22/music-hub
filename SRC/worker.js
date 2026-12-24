import { PLAYER_HTML } from "./player_html.js";
import { ADMIN_HTML } from "./admin_html.js";

const UA = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36";
const NE_HEADERS = { "User-Agent": UA, Referer: "https://music.163.com/", Cookie: "os=pc; appver=2.9.7" };

const PRESET_ARTISTS = [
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

const RADIO_STATIONS = [
  { id: "personal", title: "私人漫游 FM", desc: "根据你的红心喜欢与歌单实时推荐相似歌曲", icon: "✨", grad: "linear-gradient(135deg,#0ea5e9,#6366f1)" },
  { id: "quiet", title: "深夜安静 · 纯音乐", desc: "钢琴、轻音乐、助眠氛围声景，伴你安静入眠", icon: "🌙", grad: "linear-gradient(135deg,#1e293b,#475569)" },
  { id: "lofi", title: "专注学习 · Lo-Fi", desc: "低保真节拍与轻爵士，看书、写代码最佳背景音", icon: "☕", grad: "linear-gradient(135deg,#0f766e,#10b981)" },
  { id: "rain", title: "雨夜治愈 · 慢情歌", desc: "民谣与温柔叙事人声，适合一个人的傍晚", icon: "🌧️", grad: "linear-gradient(135deg,#4f46e5,#7c3aed)" },
  { id: "classic", title: "时光随身听 · 怀旧", desc: "80/90年代华语与粤语时代金曲无限漫游", icon: "📻", grad: "linear-gradient(135deg,#b45309,#f59e0b)" },
  { id: "cantonese", title: "港乐深夜档 · 粤语", desc: "陈奕迅、张学友、张国荣、Beyond 粤语经典", icon: "🌃", grad: "linear-gradient(135deg,#be185d,#f43f5e)" },
  { id: "acg", title: "二次元 · 游戏原声", desc: "ACG 主题曲与塞壬唱片官方无损库随心听", icon: "🎧", grad: "linear-gradient(135deg,#2563eb,#06b6d4)" },
  { id: "drive", title: "公路驾驶 · 燃曲电音", desc: "摇滚、节奏电音，提神醒脑不停歇", icon: "🚗", grad: "linear-gradient(135deg,#dc2626,#f97316)" },
];

const DEFAULT_JUNK_WORDS = ["dj版", "dj舞曲", "伴奏", "喊麦", "铃声", "广场舞", "卡拉ok", "消音版", "片段", "高潮版", "0.8x", "1.2x"];
const SHEET_TAGS = [
  { id: "华语", title: "华语" }, { id: "流行", title: "流行" }, { id: "怀旧", title: "怀旧" },
  { id: "粤语", title: "粤语" }, { id: "欧美", title: "欧美" }, { id: "日语", title: "日语" },
  { id: "ACG", title: "ACG" }, { id: "民谣", title: "民谣" }, { id: "摇滚", title: "摇滚" },
  { id: "说唱", title: "说唱" }, { id: "轻音乐", title: "轻音乐" }, { id: "影视原声", title: "影视原声" },
];

const CACHE_PREFIX = "https://cache.internal/v19";
let runtimeCfgCache = { ts: 0, junkWords: DEFAULT_JUNK_WORDS, sources: [], subMode: "pure", playerDebug: false, resolveTimeoutMs: 12000, sourceStats: {}, neApiUrl: "" };
const loginFailMap = new Map();
const reportRateMap = new Map();
const gdMetaCache = new Map(); // 缓存 GD 主站 version 与 serverTime 差值
const gdCooldownMap = new Map(); // 429/503 冷却保护，节省配额防封禁
const gdReqWindow = []; // 全局滑窗限流保护（5分钟内控制频次）

const LYRIC_CACHE_TTL_DAYS = 30;
const LYRIC_GC_INTERVAL_SEC = 86400;
let lyricGcLastCheckMs = 0;

async function maybeCleanupExpiredLyrics(env) {
  if (LYRIC_CACHE_TTL_DAYS <= 0) return;
  const nowMs = Date.now();
  if (nowMs - lyricGcLastCheckMs < LYRIC_GC_INTERVAL_SEC * 1000) return;
  lyricGcLastCheckMs = nowMs;
  const nowSec = Math.floor(nowMs / 1000);
  try {
    const row = await env.DB.prepare("SELECT value FROM settings WHERE key = 'last_lyric_gc_at'").first();
    if (nowSec - Number(row?.value || 0) < LYRIC_GC_INTERVAL_SEC) return;
    await env.DB.prepare("INSERT INTO settings (key, value) VALUES ('last_lyric_gc_at', ?) ON CONFLICT(key) DO UPDATE SET value=excluded.value").bind(String(nowSec)).run();
    await env.DB.prepare("UPDATE songs SET lyric_lrc = '', lyric_trans = '' WHERE id IN (SELECT id FROM songs WHERE (length(lyric_lrc) > 0 OR length(lyric_trans) > 0) AND updated_at < ? LIMIT 500)").bind(nowSec - LYRIC_CACHE_TTL_DAYS * 86400).run();
  } catch {}
}

function checkReportRateLimit(ip) {
  const now = Date.now(), key = String(ip || "unknown"), rec = reportRateMap.get(key) || { times: [], lastAt: 0 };
  if (now - rec.lastAt < 8000) return "操作太快，请 8 秒后再试";
  rec.times = rec.times.filter((t) => now - t < 600000);
  if (rec.times.length >= 8) return "10 分钟内报错次数已达上限，请稍后再试";
  rec.times.push(now); rec.lastAt = now; reportRateMap.set(key, rec);
  return "";
}
async function getReportThreshold(env) {
  try { const n = Number((await env.DB.prepare("SELECT value FROM settings WHERE key = 'report_threshold'").first())?.value ?? 2); return Number.isFinite(n) ? Math.max(0, Math.min(10, Math.floor(n))) : 2; } catch { return 2; }
}
function lrcContentFingerprint(raw) {
  return String(raw || "").replace(/\[\d{1,3}:\d{2}(?:[.:]\d{1,3})?\]/g, "").replace(/\s+/g, "").toLowerCase().slice(0, 160);
}

async function applyReportEffect(env, ctx, normKey, reportType, opts = {}) {
  const { title = "", artist = "", album = "", cover = "", duration = 0, extSource = "", extId = "", badLrcSource = "", reason = "", persist = true } = opts;
  const nowSec = Math.floor(Date.now() / 1000);
  let song = await env.DB.prepare("SELECT * FROM songs WHERE norm_key = ?").bind(normKey).first();
  if (!song && persist && title) {
    const initIds = extSource && extId ? JSON.stringify({ [extSource]: extId }) : "{}";
    await env.DB.prepare("INSERT INTO songs (norm_key,title,artist,album,cover,duration,category,tags,score,source_ids_json,updated_at) VALUES (?,?,?,?,?,?,?,?,?,?,?) ON CONFLICT(norm_key) DO NOTHING").bind(normKey, title, artist || "未知歌手", album || "", cover || "", Number(duration || 0), "点播收藏", "", 300, initIds, nowSec).run();
    song = await env.DB.prepare("SELECT * FROM songs WHERE norm_key = ?").bind(normKey).first();
  }
  if (reportType === "song") {
    if (!song || !persist) return { song };
    await env.DB.prepare("UPDATE songs SET is_blocked = 1, updated_at = ? WHERE id = ?").bind(nowSec, song.id).run();
    if (ctx) {
      for (const q of ["high", "standard", "low", "super"]) ctx.waitUntil(caches.default.delete(new Request(`${CACHE_PREFIX}/play/${song.id}/${q}/auto/none`)).catch(() => {}));
      await purgeHomeCache(ctx);
    }
    return { song };
  }
  let ids = {}; try { ids = JSON.parse(song?.source_ids_json || "{}"); } catch {}
  if (!ids.netease && extSource === "netease" && /^\d+$/.test(extId)) ids.netease = extId;
  if (!ids.msr && extSource === "msr" && extId) ids.msr = extId;
  const cleanBadSrc = String(badLrcSource || "").replace(/^d1_cache:?/, "").trim();
  const prevSrc = (cleanBadSrc && cleanBadSrc !== "d1_cache") ? cleanBadSrc : String(ids.lrc_source || "");
  const badSources = [...new Set([...(Array.isArray(ids.bad_lrc_sources) ? ids.bad_lrc_sources : []), ...(prevSrc ? [prevSrc] : [])])].slice(-8);
  const badFps = [...(Array.isArray(ids.bad_lrc_fps) ? ids.bad_lrc_fps : [])];
  if (song?.lyric_lrc && (!prevSrc || !reason.includes("时间轴"))) { const fp = lrcContentFingerprint(song.lyric_lrc); if (fp && !badFps.includes(fp)) badFps.push(fp); }
  const slicedFps = badFps.slice(-6);
  const neApi = (await getRuntimeCfg(env)).neApiUrl;
  const alt = await fetchLiveLyric(extSource || (ids.netease ? "netease" : ids.msr ? "msr" : ""), extId || ids.netease || ids.msr || "", song?.title || title, song?.artist || artist, Number(song?.duration || duration || 0), ids, badSources, slicedFps, neApi);
  if (persist && song) {
    ids.bad_lrc_sources = badSources; ids.bad_lrc_fps = slicedFps;
    if (alt.lrc && alt.lrc.length > 10) {
      ids.lrc_source = alt.source || ""; delete ids.lrc_blocked;
      await env.DB.prepare("UPDATE songs SET lyric_lrc = ?, lyric_trans = ?, source_ids_json = ?, updated_at = ? WHERE id = ?").bind(alt.lrc, alt.trans || "", JSON.stringify(ids), nowSec, song.id).run();
    } else {
      delete ids.lrc_source; ids.lrc_blocked = 1;
      await env.DB.prepare("UPDATE songs SET lyric_lrc = '', lyric_trans = '', source_ids_json = ?, updated_at = ? WHERE id = ?").bind(JSON.stringify(ids), nowSec, song.id).run();
    }
  }
  return { song, switched: Boolean(alt.lrc && alt.lrc.length > 10), lyric_lrc: alt.lrc || "", lyric_trans: alt.trans || "", lyric_source: alt.lrc ? (alt.source || "") : (persist ? "reported_blocked" : "") };
}

async function revertReportEffect(env, normKey, reportType) {
  const nowSec = Math.floor(Date.now() / 1000), song = await env.DB.prepare("SELECT * FROM songs WHERE norm_key = ?").bind(normKey).first();
  if (!song) return;
  if (reportType === "song") await env.DB.prepare("UPDATE songs SET is_blocked = 0, updated_at = ? WHERE id = ?").bind(nowSec, song.id).run();
  else if (reportType === "lyric") {
    let ids = {}; try { ids = JSON.parse(song.source_ids_json || "{}"); } catch {}
    delete ids.lrc_blocked; delete ids.bad_lrc_sources; delete ids.bad_lrc_fps;
    await env.DB.prepare("UPDATE songs SET source_ids_json = ?, updated_at = ? WHERE id = ?").bind(JSON.stringify(ids), nowSec, song.id).run();
  }
}

async function filterBlockedSongs(env, songs) {
  if (!Array.isArray(songs) || !songs.length) return songs || [];
  const keys = [...new Set(songs.map((s) => s?.norm_key).filter(Boolean))];
  if (!keys.length) return songs;
  const blocked = new Set();
  for (let i = 0; i < keys.length; i += 60) {
    const chunk = keys.slice(i, i + 60), ph = chunk.map(() => "?").join(",");
    const { results } = await env.DB.prepare(`SELECT norm_key FROM songs WHERE is_blocked = 1 AND norm_key IN (${ph})`).bind(...chunk).all().catch(() => ({ results: [] }));
    for (const r of results || []) blocked.add(r.norm_key);
  }
  return blocked.size ? songs.filter((s) => !blocked.has(s?.norm_key)) : songs;
}

function parseSourceStats(raw) { try { const obj = JSON.parse(raw || "{}"); return (obj && typeof obj === "object" && !Array.isArray(obj)) ? obj : {}; } catch { return {}; } }

async function getRuntimeCfg(env) {
  const now = Date.now();
  if (now - runtimeCfgCache.ts < 30000 && runtimeCfgCache.sources.length) return runtimeCfgCache;
  try {
    const [setRes, srcRes] = await Promise.all([
      env.DB.prepare("SELECT key, value FROM settings WHERE key IN ('junk_words','sub_mode','player_debug','resolve_timeout_ms','source_stats')").all(),
      env.DB.prepare("SELECT * FROM sources ORDER BY priority ASC").all(),
    ]);
    const kv = Object.fromEntries((setRes.results || []).map((r) => [r.key, r.value]));
    const jw = Object.prototype.hasOwnProperty.call(kv, "junk_words") ? String(kv.junk_words || "").split(",").map((s) => s.trim().toLowerCase()).filter(Boolean) : DEFAULT_JUNK_WORDS;
    const sources = srcRes.results || [];
    const neSrc = sources.find((s) => (s.id === "netease_api" || s.type === "netease_api") && Number(s.enabled) === 1);
    const neApiUrl = String(neSrc?.endpoint || env.NETEASE_API_URL || "").replace(/\/$/, "");
    runtimeCfgCache = {
      ts: now, junkWords: jw, sources, subMode: kv.sub_mode || "pure",
      playerDebug: kv.player_debug === "1",
      resolveTimeoutMs: Math.max(3000, Math.min(25000, Number(kv.resolve_timeout_ms || 12000) || 12000)),
      sourceStats: parseSourceStats(kv.source_stats),
      neApiUrl,
    };
  } catch {
    runtimeCfgCache = { ts: now, junkWords: DEFAULT_JUNK_WORDS, sources: [], subMode: "pure", playerDebug: false, resolveTimeoutMs: 12000, sourceStats: {}, neApiUrl: String(env.NETEASE_API_URL || "").replace(/\/$/, "") };
  }
  return runtimeCfgCache;
}
function invalidateCfgCache() { runtimeCfgCache.ts = 0; }

function recordSourceOutcomes(env, ctx, outcomes) {
  if (!Array.isArray(outcomes) || !outcomes.length) return;
  const stats = { ...(runtimeCfgCache.sourceStats || {}) }; let changed = false;
  const nowSec = Math.floor(Date.now() / 1000);
  for (const item of outcomes) {
    if (!item || !item.source || item.status === "disabled" || item.status === "skipped") continue;
    const id = String(item.source), prev = stats[id] || { ok: 0, fail: 0, ema: 50, avgMs: 0, lastTs: 0 };
    const isOk = item.status === "hit", ms = Math.max(0, Number(item.ms || 0));
    stats[id] = {
      ok: Number(prev.ok || 0) + (isOk ? 1 : 0),
      fail: Number(prev.fail || 0) + (isOk ? 0 : 1),
      ema: Math.round((Number(prev.ema ?? 50) * 0.75 + (isOk ? 100 : 0) * 0.25) * 10) / 10,
      avgMs: prev.avgMs ? Math.round(prev.avgMs * 0.7 + ms * 0.3) : ms,
      lastTs: nowSec,
    };
    changed = true;
  }
  if (!changed) return;
  runtimeCfgCache.sourceStats = stats;
  ctx.waitUntil(env.DB.prepare("INSERT INTO settings (key, value) VALUES ('source_stats', ?) ON CONFLICT(key) DO UPDATE SET value=excluded.value").bind(JSON.stringify(stats)).run().catch(() => {}));
}

function fetchTimeout(url, opts = {}, ms = 4000) { return fetch(url, { ...opts, signal: AbortSignal.timeout(ms) }); }
function raceWithDeadline(promise, ms) { return Promise.race([promise, new Promise((_, reject) => setTimeout(() => reject(new Error("deadline")), ms))]); }
function httpsCover(u) { return (typeof u === "string" && u.startsWith("http://") && u.includes("music.126.net")) ? ("https://" + u.slice(7)) : String(u || ""); }
function shuffleArr(arr) { const a = arr.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
function json(data, status = 200, extraHeaders = {}) {
  return new Response(JSON.stringify(data), { status, headers: { "Content-Type": "application/json; charset=utf-8", "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Headers": "Content-Type, Authorization, X-Access-Token, X-Admin-Token", ...extraHeaders } });
}
function html(body, status = 200, extraHeaders = {}) { return new Response(body, { status, headers: { "Content-Type": "text/html; charset=utf-8", ...extraHeaders } }); }
async function withEdgeCache(ctx, keyPath, ttlSec, fn) {
  const cache = caches.default, cacheKey = new Request(CACHE_PREFIX + keyPath);
  const hit = await cache.match(cacheKey);
  if (hit) return hit;
  const resp = await fn(ttlSec);
  if (resp.status === 200 && !resp.headers.has("X-Skip-Cache")) ctx.waitUntil(cache.put(cacheKey, resp.clone()));
  return resp;
}
async function purgeHomeCache(ctx) { ctx.waitUntil(caches.default.delete(new Request(CACHE_PREFIX + "/home_charts"))); }

function safeEqual(a, b) {
  const sa = String(a || ""), sb = String(b || "");
  if (sa.length !== sb.length) return false;
  let diff = 0; for (let i = 0; i < sa.length; i++) diff |= sa.charCodeAt(i) ^ sb.charCodeAt(i);
  return diff === 0;
}
function getTokenFromReq(request, pathToken = "") {
  if (pathToken) return pathToken.trim();
  const url = new URL(request.url);
  return (url.searchParams.get("token") || request.headers.get("X-Access-Token") || (request.headers.get("Authorization") || "").replace(/^Bearer\s+/i, "")).trim();
}
function checkToken(request, env, pathToken = "") {
  const expected = String(env.ACCESS_TOKEN || "").trim();
  return !expected || safeEqual(getTokenFromReq(request, pathToken), expected);
}
async function digestHex(algo, text) {
  const digest = await crypto.subtle.digest(algo, new TextEncoder().encode(text));
  return [...new Uint8Array(digest)].map((b) => b.toString(16).padStart(2, "0")).join("");
}
async function hmacSha256Hex(secret, message) {
  const key = await crypto.subtle.importKey("raw", new TextEncoder().encode(String(secret)), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  const sig = await crypto.subtle.sign("HMAC", key, new TextEncoder().encode(String(message)));
  return [...new Uint8Array(sig)].map((b) => b.toString(16).padStart(2, "0")).join("");
}
async function createAdminSessionToken(env) {
  const exp = Math.floor(Date.now() / 1000) + 86400;
  return `${exp}.${await hmacSha256Hex("mh_admin_v2:" + String(env.ADMIN_PASSWORD || "").trim(), String(exp))}`;
}
async function verifyAdminSessionToken(token, env) {
  const pw = String(env.ADMIN_PASSWORD || "").trim(); if (!pw || !token) return false;
  const parts = String(token).split("."); if (parts.length !== 2 || !/^\d+$/.test(parts[0])) return false;
  if (Number(parts[0]) < Math.floor(Date.now() / 1000)) return false;
  return safeEqual(parts[1], await hmacSha256Hex("mh_admin_v2:" + pw, parts[0]));
}
async function checkAdmin(request, env) {
  if (!env.ADMIN_PASSWORD) return false;
  const url = new URL(request.url);
  return verifyAdminSessionToken(request.headers.get("X-Admin-Token") || url.searchParams.get("atoken") || "", env);
}
async function createStreamToken(targetUrl, env, ttlSec = 1800) {
  const secret = String(env.ADMIN_PASSWORD || env.ACCESS_TOKEN || "mh_stream_key").trim(), exp = Math.floor(Date.now() / 1000) + ttlSec;
  return `${exp}.${await hmacSha256Hex("mh_stream_v1:" + secret, `${targetUrl}|${exp}`)}`;
}
async function verifyStreamToken(targetUrl, stoken, env) {
  if (!stoken) return false;
  const parts = String(stoken).split("."); if (parts.length !== 2 || !/^\d+$/.test(parts[0])) return false;
  if (Number(parts[0]) < Math.floor(Date.now() / 1000)) return false;
  const secret = String(env.ADMIN_PASSWORD || env.ACCESS_TOKEN || "mh_stream_key").trim();
  return safeEqual(parts[1], await hmacSha256Hex("mh_stream_v1:" + secret, `${targetUrl}|${parts[0]}`));
}
async function isDebugAllowed(request, env, cfg) { return cfg?.playerDebug ? true : checkAdmin(request, env); }

const TRAD_SIMP_LIST = [
  "啞哑","謙谦","傑杰","倫伦","陳陈","張张","劉刘","楊杨","趙赵","黃黄","吳吴","鄭郑","孫孙","馬马","羅罗",
  "葉叶","蘇苏","蔣蒋","韓韩","馮冯","鄧邓","蕭萧","謝谢","許许","盧卢","韋韦","莊庄","嚴严","鍾钟","麥麦",
  "歐欧","陽阳","溫温","藍蓝","齊齐","學学","榮荣","麗丽","龍龙","遙遥","輝辉","闊阔","問问","戀恋","蘭兰",
  "煉炼","單单","愛爱","說说","聽听","後后","來来","這这","為为","們们","無无","樂乐","夢梦","風风","飛飞",
  "開开","關关","門门","長长","時时","見见","還还","過过","對对","錯错","點点","線线","書书","寫写","語语",
  "話话","詞词","調调","聲声","響响","誰谁","麼么","裡里","裏里","邊边","頭头","臉脸","淚泪","傷伤","獨独",
  "員员","國国","華华","東东","萬万","億亿","雙双","與与","給给","讓让","願愿","會会","該该","經经","總总",
  "結结","終终","離离","別别","記记","憶忆","懷怀","變变","動动","靜静","歡欢","難难","實实","虛虚","輕轻",
  "遠远","舊旧","歲岁","晝昼","顏颜","紅红","綠绿","銀银","鐵铁","銅铜","鋼钢","網网","雲云","電电","氣气",
  "飄飘","車车","髮发","發发","沒没","個个","簡简","妳你","島岛","號号","淺浅","擱搁","斷断","戰战","殤殇",
  "楓枫","煙烟","塵尘","棧栈","課课","偉伟","誇夸","轉转","損损","輪轮","傳传","餓饿","擁拥","窩窝","猶犹",
  "園园","遊游","藉借","軌轨","跡迹","蹟迹","捲卷","從从","魚鱼","臺台","謎谜","櫻樱","嵐岚","靈灵","懼惧",
  "憂忧","鬱郁","癒愈","癡痴","驕骄","懶懒","瘋疯","癲癫","鑽钻","濤涛","橋桥","鄉乡","廟庙","蓮莲","鷹鹰",
  "鶴鹤","獅狮","蝦虾","鯨鲸","鯊鲨","蟬蝉","螢萤","彈弹","劍剑","槍枪","鬥斗","勝胜","敗败","侶侣","媽妈",
  "兒儿","醜丑","壞坏","惡恶","閒闲","週周","蒼苍","賢贤","譚谭","詠咏","豔艳","艶艳","澤泽","濱滨","飆飙",
  "諾诺","燦灿","爛烂","棄弃","奮奋","潰溃","掙挣","慮虑","偽伪","飾饰","淪沦","墜坠","綻绽","鴉鸦","鵲鹊",
  "鷗鸥","鴿鸽","鵝鹅","殼壳","瑪玛","鑰钥","屜屉","蠟蜡","燭烛","燼烬","寧宁","悅悦","灑洒","帥帅","樸朴",
  "諧谐","篩筛","讚赞","頒颁","獎奖","輯辑","謠谣","滾滚","戲戏","亞亚","啟启","凱凯","竇窦","鈞钧","樺桦",
  "瀧泷","暢畅","穎颖","靚靓","嫻娴","煒炜","駒驹","恆恒","懸悬","綺绮","貞贞","瑩莹","婭娅","衛卫","側侧",
  "區区","嶽岳","頑顽","寬宽","創创","劇剧","冊册","爍烁","霧雾","靄霭","喚唤","嘆叹","嘯啸","頻频","繼继",
  "續续","絕绝","緣缘","絲丝","維维","織织","繪绘","編编","縮缩","縱纵","繞绕","繡绣","繩绳","統统","絡络",
  "紀纪","紛纷","納纳","純纯","紙纸","級级","細细","組组","約约","錫锡","錄录","鏡镜","鎮镇","鍵键","錦锦",
  "銷销","錢钱","釣钓","鈴铃","鋒锋","鑄铸","鎖锁","鏈链","態态","慣惯","滿满","燈灯","熱热","牆墙","現现",
  "畫画","異异","盡尽","盤盘","禮礼","種种","稱称","筆笔","節节","負负","責责","貴贵","買买","費费","資资",
  "賣卖","賞赏","質质","賴赖","賺赚","贈赠","贏赢","軒轩","載载","輩辈","輸输","辭辞","違违","適适","遺遗",
  "郵邮","閃闪","閉闭","間间","陰阴","階阶","際际","隨随","隱隐","隻只","雜杂","頂顶","順顺","須须","領领",
  "題题","類类","顧顾","顯显","飯饭","飲饮","餘余","館馆","駐驻","駕驾","驗验","驚惊","體体","鬆松","鮮鲜",
  "鳥鸟","鳳凤","鳴鸣","鴻鸿","黨党","爺爷","衝冲","準准","範范","歷历","曆历","劃划","捨舍","撫抚","搖摇",
  "揮挥","標标","樹树","機机","歸归","殘残","漢汉","燒烧","獵猎","貓猫","獻献","環环","產产","畢毕","當当",
  "療疗","眾众","礦矿","確确","碼码","禱祷","積积","穩稳","窮穷","競竞","築筑","興兴","舉举","藥药","處处",
  "虧亏","蟲虫","複复","襲袭","訂订","討讨","訓训","託托","訪访","訴诉","診诊","詢询","誠诚","誤误","誘诱",
  "談谈","請请","諸诸","讀读","譯译","議议","護护","譽誉","貝贝","貨货","貫贯","貼贴","賀贺","賓宾","賜赐",
  "賠赔","賦赋","賭赌","贖赎","趕赶","趨趋","躍跃","軀躯","軍军","軟软","較较","轟轰","達达","遞递","醫医",
  "釋释","隊队","韻韵","驅驱","齒齿","龜龟","觀观","覺觉","親亲","計计","設设","試试","詩诗","認认","論论",
  "講讲","證证","識识","職职","聯联","腦脑","腳脚","裝装","補补","腸肠","膠胶","肅肃","聰聪","聖圣","罷罢",
  "麵面","寶宝","湯汤","曉晓","騰腾","僅仅","儀仪","優优","儲储","償偿","傾倾","儔俦","內内","兩两","凍冻",
  "務务","勞劳","勢势","勵励","勸劝","匯汇","協协","廠厂","廳厅","厲厉","厭厌","參参","疊叠","叢丛","嘔呕",
  "嘗尝","囉啰","囑嘱","團团","圍围","圓圆","場场","塊块","堅坚","執执","報报","壓压","壘垒","壯壮","壽寿",
  "夠够","奪夺","奧奥","妝妆","婦妇","娛娱","嬰婴","審审","寵宠","導导","尋寻","專专","將将","層层","屬属",
  "岡冈","峽峡","崗岗","幣币","幫帮","帶带","庫库","應应","廢废","彌弥","彎弯","彙汇","慘惨","憲宪","慶庆",
  "憐怜","掃扫","揚扬","換换","撥拨","撲扑","擋挡","擔担","據据","擠挤","擬拟","擴扩","擺摆","擾扰","攝摄",
  "攤摊","敵敌","數数","暈晕","暫暂","業业","構构","樞枢","樣样","橫横","檔档","檢检","櫃柜","欄栏","權权",
  "殞陨","殺杀","毀毁","氫氢","潔洁","潛潜","潤润","濁浊","濟济","濫滥","濺溅","濾滤","瀟潇","灣湾","災灾",
  "牽牵","獄狱","獸兽","璽玺","瓊琼","磚砖","礎础","礙碍","禍祸","禪禅","窺窥","籌筹","簽签","籃蓝","糧粮",
  "糾纠","綜综","綴缀","緒绪","締缔","緩缓","緬缅","練练","纏缠","纖纤","罰罚","義义","習习","翹翘","聳耸",
  "膚肤","腫肿","膽胆","臘腊","臨临","艦舰","艙舱","艱艰","蓋盖","蠻蛮","規规","覓觅","視视","覽览","觸触",
  "訟讼","註注","謀谋","謂谓","譜谱","豐丰","貢贡","貪贪","貯贮","貿贸","購购","賽赛","輔辅","銘铭","鍋锅",
  "鍛锻","鑄铸","鑑鉴","閏闰","閱阅","闡阐","陣阵","險险","雖虽","雞鸡","項项","預预","頗颇","額额","飽饱",
  "餅饼","養养","魯鲁"
];
const TRAD_SIMP_MAP = new Map(TRAD_SIMP_LIST.map((p) => [p[0], p[1]]));
function toSimplified(s) { let out = ""; for (const ch of String(s || "")) out += TRAD_SIMP_MAP.get(ch) || ch; return out; }
function normalizeName(s) {
  const raw = toSimplified(String(s || "")).toLowerCase().trim();
  const stripped = raw.replace(/[\(（\[【].*?[\)）\]】]/g, "").replace(/\s+/g, " ").trim();
  return stripped || raw.replace(/[\(\)\[\]（）【】]/g, "").replace(/\s+/g, " ").trim();
}
function normalizeTitleForKey(s) {
  const raw = toSimplified(String(s || "")).toLowerCase().trim();
  let variant = "";
  const m = raw.match(/[\(（\[【]([^\)）\]】]+)[\)）\]】]/g);
  if (m) for (const seg of m) if (/(live|现场|演唱会|remix|dj|伴奏|纯音乐|钢琴|吉他|弹唱|翻唱|cover|加速|降调|清唱|night version)/i.test(seg)) variant += " " + seg.replace(/[\(\)\[\]（）【】]/g, "").trim();
  return (normalizeName(raw) + (variant ? " " + variant.trim() : "")).replace(/\s+/g, " ").trim();
}
function splitFirstArtist(artist) { return String(artist || "").split(/[/,、]|\s+&\s+/)[0].trim(); }
function makeNormKey(title, artist) { return `${normalizeTitleForKey(title)}|${normalizeName(splitFirstArtist(artist))}`; }

function mapNeteaseSong(song) {
  if (!song || typeof song !== "object") return null;
  const title = String(song.name || song.title || "").trim(); if (!title) return null;
  const rawArtists = song.ar || song.artists || song.artist || [];
  const artist = Array.isArray(rawArtists) ? rawArtists.map((a) => typeof a === "string" ? a : a?.name || "").filter(Boolean).join(" / ") : String(rawArtists || "");
  const albumObj = song.al || song.album || {};
  const rawDuration = Number(song.dt ?? song.duration ?? song.duration_ms ?? 0);
  const songId = String(song.id || song.songId || "");
  return {
    id: 0, norm_key: makeNormKey(title, artist || "未知歌手"), title, artist: artist || "未知歌手",
    album: String(albumObj?.name || song.albumName || ""),
    cover: httpsCover(albumObj?.picUrl || albumObj?.blurPicUrl || song.picUrl || song.cover || ""),
    duration: rawDuration > 10000 ? Math.round(rawDuration / 1000) : Math.round(rawDuration),
    category: "全网搜索", source_ids_json: songId ? JSON.stringify({ netease: songId }) : "{}",
    ext_source: songId ? "netease" : "", ext_id: songId,
  };
}

function decodeHtml(s) { return String(s || "").replace(/&amp;/g, "&").replace(/&nbsp;/g, " ").replace(/&#39;|&apos;/g, "'").replace(/&quot;/g, '"'); }
function decodeBase64Utf8(b64) { const bin = atob(String(b64 || "").replace(/\s+/g, "")), bytes = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i); return new TextDecoder("utf-8").decode(bytes); }
function isSyncedLrc(raw) { return /^\s*\[\d{1,3}:\d{2}(?:[.:]\d{1,3})?\]/m.test(String(raw || "")); }
function cleanLrcText(raw) {
  if (!raw) return "";
  return String(raw).replace(/^\uFEFF/, "").replace(/\[(\d{1,3}:\d{2}):(\d{1,3})\]/g, "[$1.$2]").split(/\r?\n/).filter((l) => !["作词 :", "作曲 :", "编曲 :", "制作人 :", "作词:", "作曲:", "作词：", "作曲：", "QQ音乐", "网易云"].some((k) => l.includes(k))).join("\n").trim();
}
function isBasicAudioUrl(u) { return Boolean(u && typeof u === "string" && u.startsWith("http") && !u.includes("panspace.kuwo.cn") && !u.includes("/404")); }
function debugMetaText(value, max = 48) { return String(value || "").replace(/[\r\n|]+/g, " ").replace(/[^\u4e00-\u9fffA-Za-z0-9 _().-]/g, "").trim().slice(0, max) || "?"; }
function debugAudioSummary(rawUrl) {
  try { const u = new URL(String(rawUrl || "")), ext = (u.pathname.toLowerCase().match(/\.(mp3|flac|m4a|aac|ogg|wav)(?:$|\?)/) || [])[1] || "unknown"; return { host: u.hostname, scheme: u.protocol.replace(":", ""), extension: ext, signedQueryRedacted: u.search.length > 0 }; }
  catch { return { present: false }; }
}
function pushDebugTrace(trace, line) { if (Array.isArray(trace) && trace.length < 80) trace.push(String(line).slice(0, 180)); }
function summarizeAggregateError(error, max = 3) {
  const items = Array.isArray(error?.errors) ? error.errors : [error], out = [];
  for (const item of items) { const raw = String(item?.message || item || "unknown").replace(/[^a-zA-Z0-9_:-]/g, "_").slice(0, 42); if (raw && !out.includes(raw)) out.push(raw); if (out.length >= max) break; }
  return out.join(",") || "unknown";
}

function hasUnwantedVariantToken(metaText, queryText = "") {
  const m = toSimplified(decodeHtml(metaText)).toLowerCase(), q = toSimplified(decodeHtml(queryText)).toLowerCase();
  if (!m) return false;
  const checks = [
    [/(?:^|[^a-z0-9])dj(?:[^a-z0-9]|$)|dj舞曲|dj热播|dj抖音|dj车载|dj慢摇|dj电音/, "dj"],
    [/remix/i, "remix"], [/串烧/, "串烧"], [/慢摇/, "慢摇"], [/rework/i, "rework"], [/bootleg/i, "bootleg"], [/mashup/i, "mashup"],
    [/夜店版/, "夜店"], [/车载版/, "车载"], [/抖音版/, "抖音"], [/热播版/, "热播"], [/加快版|加速版/, "加速"], [/降调版|降速版/, "降调"], [/升调版/, "升调"],
    [/女声版/, "女声"], [/男声版/, "男声"], [/烟嗓版/, "烟嗓"], [/戏腔版/, "戏腔"], [/唢呐版/, "唢呐"], [/二胡版/, "二胡"], [/古筝版/, "古筝"], [/八音盒/, "八音盒"], [/铃声版/, "铃声"],
    [/(?:^|[^a-z0-9])mix(?:[^a-z0-9]|$)/i, "mix"], [/咚鼓|电音版|舞曲|蹦迪|劲爆|重低音|3d环绕|环绕版|卡点|慢嗨|鬼步舞|社会摇/, "电音"],
    [/nightcore|sped\s*up|slowed|reverb/i, "nightcore"], [/(?:^|[^a-z0-9])[01]\.\d{1,2}x(?![a-z0-9])/i, "0.8x"],
  ];
  return checks.some(([re, kw]) => re.test(m) && !q.includes(kw) && !re.test(q));
}

function isJunkTitle(title, query = "", junkList = DEFAULT_JUNK_WORDS, artist = "", album = "") {
  const meta = toSimplified(decodeHtml([title, Array.isArray(artist) ? artist.join(" ") : artist, album].join(" "))).toLowerCase();
  const q = toSimplified(decodeHtml(query || "")).toLowerCase();
  if (junkList && junkList.length && junkList.some((w) => meta.includes(w) && !q.includes(w))) return true;
  return hasUnwantedVariantToken(meta, q);
}

// 仅拦截人声伴奏与翻唱，不误杀纯音乐/钢琴电台和古典榜
function hasBadVariantMeta(title, artist = "", album = "", query = "") {
  const meta = toSimplified(decodeHtml([title, Array.isArray(artist) ? artist.join(" ") : artist, album].join(" "))).toLowerCase();
  const q = toSimplified(decodeHtml(query || "")).toLowerCase();
  if (hasUnwantedVariantToken(meta, q)) return true;
  const rules = [
    [/伴奏版|卡拉.?ok/i, ["伴奏", "卡拉ok", "karaoke"]],
    [/翻唱|(?:^|[^a-z0-9])cover(?:[^a-z0-9]|$)|吉他弹唱|弹唱版|翻奏/i, ["翻唱", "cover", "弹唱", "翻奏"]],
  ];
  return rules.some(([re, kws]) => re.test(meta) && !kws.some((k) => q.includes(k)));
}

const HARD_ARTISTS = ["周杰伦", "jay chou", "林俊杰", "陈奕迅", "taylor swift", "五月天", "邓紫棋", "薛之谦", "陶喆", "王力宏"];
const VERY_HARD_TRACKS = ["七里香", "一路向北", "晴天", "稻香", "夜曲", "以父之名", "青花瓷", "可惜没如果", "江南", "修炼爱情", "十年", "富士山下", "k歌之王"];
const NORMAL_ARTISTS = ["张学友", "王菲", "beyond", "孙燕姿", "梁静茹", "张国荣", "李宗盛", "刘德华", "莫文蔚", "蔡依林", "田馥甄", "许嵩"];

function isStrictSong(song) {
  const artist = decodeHtml(song?.artist || "").toLowerCase(), title = decodeHtml(song?.title || "").toLowerCase();
  return VERY_HARD_TRACKS.some((t) => title.includes(t)) || HARD_ARTISTS.some((a) => artist.includes(a));
}
function artistIdentityMatches(candidateArtist, expectedArtist) {
  const c = normalizeName(decodeHtml(Array.isArray(candidateArtist) ? candidateArtist.join(" ") : candidateArtist));
  const e = normalizeName(decodeHtml(splitFirstArtist(expectedArtist)));
  if (!e) return true;
  if (!c) return false;
  if (c.includes(e) || e.includes(c)) return true;
  const groups = [
    ["周杰伦", "jay chou", "周董"], ["林俊杰", "jj lin", "jj"], ["陈奕迅", "eason chan"], ["邓紫棋", "g.e.m.", "gem"],
    ["薛之谦", "joker xue"], ["陶喆", "david tao"], ["王力宏", "wang leehom", "leehom wang"], ["张国荣", "leslie cheung"],
    ["张学友", "jacky cheung"], ["王菲", "faye wong"],
  ];
  return groups.some((g) => g.some((a) => e.includes(normalizeName(a))) && g.some((a) => c.includes(normalizeName(a))));
}

function getSongDifficulty(song, ids, forceTier = 0) {
  if (forceTier >= 1 && forceTier <= 5) return forceTier;
  const artist = decodeHtml(song.artist || "").toLowerCase(), title = decodeHtml(song.title || "").toLowerCase();
  if (VERY_HARD_TRACKS.some((t) => title.includes(t))) return 5;
  if (HARD_ARTISTS.some((a) => artist.includes(a))) return 4;
  if (title.includes("live") || title.includes("现场") || title.includes("ost") || title.includes("原声") || title.includes("remix")) return 4;
  if (NORMAL_ARTISTS.some((a) => artist.includes(a))) return 3;
  if (ids.r2 || ids.msr || ids.gd_src || ids.bili) return 1;
  return 2;
}

const TIER_CFG = {
  1: { reqMs: 2600, totalMs: 4200, intlBudgetMs: 3500 },
  2: { reqMs: 3200, totalMs: 5500, intlBudgetMs: 4500 },
  3: { reqMs: 4200, totalMs: 7200, intlBudgetMs: 6000 },
  4: { reqMs: 5600, totalMs: 9500, intlBudgetMs: 8000 },
  5: { reqMs: 6800, totalMs: 11800, intlBudgetMs: 10000 },
};

function scoreCandidate(cTitle, cArtist, oTitle, oArtist, cDur, oDur, junkWords = DEFAULT_JUNK_WORDS, strictArtist = false, cAlbum = "") {
  const raw = toSimplified(decodeHtml(cTitle)).toLowerCase(), ro = toSimplified(decodeHtml(oTitle)).toLowerCase();
  if (!raw || hasBadVariantMeta(cTitle, cArtist, cAlbum, oTitle) || isJunkTitle(cTitle, oTitle, junkWords, cArtist, cAlbum)) return -999;
  const d = Number(cDur || 0), od = Number(oDur || 0);
  if (od >= 90 && d > 0 && (d <= 65 || d < od * 0.72)) return -999;
  if (strictArtist && oArtist && !artistIdentityMatches(cArtist, oArtist)) return -999;
  let sc = 0;
  const t = normalizeName(raw), ot = normalizeName(ro);
  sc += (t === ot) ? 55 : ((t.includes(ot) || ot.includes(t)) ? 20 : -45);
  const oaList = decodeHtml(oArtist).split(/[/,、]|\s+&\s+/).map(normalizeName).filter((x) => x && x !== "未知歌手");
  const ca = normalizeName(decodeHtml(Array.isArray(cArtist) ? cArtist.join(" ") : cArtist));
  if (oaList.length && ca) sc += oaList.some((a) => ca.includes(a) || a.includes(ca)) ? 65 : -120;
  const softPenalty = ["live", "现场", "演唱会", "翻唱", "cover", "吉他版", "钢琴版", "纯享", "加速", "降调", "纯音乐", "钢琴曲", "轻音乐"];
  for (const w of softPenalty) if (raw.includes(w) && !ro.includes(w)) sc -= 45;
  if (od > 30 && d > 0) { const diff = Math.abs(d - od); sc += (diff <= 5) ? 45 : (diff <= 15 ? 20 : (diff > 35 ? -40 : 0)); }
  return sc;
}

// 恢复防 30s 试听：未知时长拦截 <900KB（拦住 480~720KB 30秒），长曲按码率估算拦截
async function verifyNot30sTrial(url, durationSec, extraHeaders = {}, minBitrateKbps = 44, strict = false, trace = null) {
  if (!isBasicAudioUrl(url)) return null;
  try {
    const res = await fetchTimeout(url, { method: "GET", headers: { Range: "bytes=0-0", "User-Agent": UA, ...extraHeaders }, redirect: "follow" }, 3500);
    if (res.body) res.body.cancel().catch(() => {});
    if (res.url && (res.url.includes("/404") || res.url.includes("panspace.kuwo.cn"))) { pushDebugTrace(trace, "probe:404"); return null; }
    if (res.status >= 400) { pushDebugTrace(trace, `probe:http_${res.status}`); return null; }
    if (res.status === 200 || res.status === 206) {
      const ct = (res.headers.get("content-type") || "").toLowerCase();
      if (ct.includes("text/html") || ct.includes("application/json")) { pushDebugTrace(trace, `probe:bad_ct`); return null; }
      const cr = res.headers.get("content-range") || "", m = cr.match(/\/(\d+)$/);
      const totalLen = m ? Number(m[1]) : (res.status === 200 ? Number(res.headers.get("content-length") || 0) : 0);
      if (totalLen > 0) {
        const minBytes = durationSec >= 90
          ? Math.max(1050 * 1024, Math.round(durationSec * (minBitrateKbps / 8) * 1024))
          : (durationSec === 0 ? 900 * 1024 : 0);
        if (minBytes > 0 && totalLen < minBytes) { pushDebugTrace(trace, `probe:small_${Math.round(totalLen / 1024)}KB`); return null; }
      }
      return res.url || url;
    }
    return strict ? null : url;
  } catch (e) {
    pushDebugTrace(trace, `probe:err_${String(e?.message || e).slice(0, 22)}`);
    return strict ? null : url;
  }
}

// -------- Vercel NeteaseCloudMusicApi / 官方网易云双通道元数据 --------
async function fetchNeJson(neApiUrl, vercelPath, officialUrl, opts = {}, timeoutMs = 4500) {
  if (neApiUrl) {
    try {
      const r = await fetchTimeout(`${neApiUrl}${vercelPath}`, { headers: { "User-Agent": UA } }, timeoutMs);
      if (r.ok) { const d = await r.json(); if (d && (d.code === undefined || Number(d.code) === 200)) return d; }
    } catch {}
  }
  const r2 = await fetchTimeout(officialUrl, { ...opts, headers: { ...NE_HEADERS, ...(opts.headers || {}) } }, timeoutMs);
  if (!r2.ok) throw new Error(`ne_http_${r2.status}`);
  return r2.json();
}

async function validateNeteaseSongId(song, songId, neApiUrl = "") {
  const id = String(songId || "");
  if (!/^\d+$/.test(id)) return false;
  try {
    const payload = await fetchNeJson(
      neApiUrl, `/song/detail?ids=${id}`,
      "https://music.163.com/api/v3/song/detail",
      { method: "POST", headers: { "Content-Type": "application/x-www-form-urlencoded" }, body: "c=" + encodeURIComponent(JSON.stringify([{ id: Number(id) }])) },
      3200
    );
    const meta = mapNeteaseSong(payload?.songs?.[0]);
    if (!meta) return true;
    const titleOK = normalizeName(meta.title) === normalizeName(song?.title || "");
    const artistOK = artistIdentityMatches(meta.artist, song?.artist || "");
    const versionOK = !/(\blive\b|现场|演唱会|remix|instrumental|伴奏|翻唱|cover)/i.test(`${meta.title} ${meta.album}`);
    const durationOK = !(Number(song?.duration) > 0 && Number(meta.duration) > 0) || Math.abs(Number(song.duration) - Number(meta.duration)) <= 20;
    return Boolean(titleOK && artistOK && versionOK && durationOK);
  } catch { return true; }
}

async function liveSearchSongs(query, limit = 40, page = 1, junkList = DEFAULT_JUNK_WORDS, offsetOverride = null, debugLog = null, neApiUrl = "") {
  const out = [], seen = new Set();
  const parsedOffset = Number(offsetOverride);
  const offset = offsetOverride !== null && Number.isFinite(parsedOffset) ? Math.max(0, parsedOffset) : Math.max(0, (page - 1) * limit);

  try {
    const d = await fetchNeJson(
      neApiUrl, `/cloudsearch?keywords=${encodeURIComponent(query)}&type=1&limit=${limit}&offset=${offset}`,
      `https://music.163.com/api/cloudsearch/pc?s=${encodeURIComponent(query)}&type=1&limit=${limit}&offset=${offset}`,
      {}, 4000
    );
    const songs = d?.result?.songs || [];
    if (debugLog) debugLog.push(`${neApiUrl ? "vercel_ne" : "ne"}_search:ok(${songs.length})`);
    for (const song of songs) {
      const item = mapNeteaseSong(song);
      if (!item || hasBadVariantMeta(item.title, item.artist, item.album, query) || isJunkTitle(item.title, query, junkList, item.artist, item.album)) continue;
      if (seen.has(item.norm_key)) continue;
      seen.add(item.norm_key); out.push(item);
    }
    if (out.length) return out;
  } catch (e) { if (debugLog) debugLog.push(`ne_search:err(${e?.message})`); }

  try {
    const d2 = await (await fetchTimeout(`https://music.163.com/api/search/get?s=${encodeURIComponent(query)}&type=1&limit=${limit}&offset=${offset}`, { headers: NE_HEADERS }, 3800)).json();
    for (const song of d2?.result?.songs || []) {
      const item = mapNeteaseSong(song);
      if (!item || hasBadVariantMeta(item.title, item.artist, item.album, query) || isJunkTitle(item.title, query, junkList, item.artist, item.album)) continue;
      if (!seen.has(item.norm_key)) { seen.add(item.norm_key); out.push(item); }
    }
  } catch {}
  return out;
}

function searchQueryRelevant(query, title, artist, album) {
  const tokens = toSimplified(String(query || "")).toLowerCase().trim().split(/\s+/).filter(Boolean);
  if (!tokens.length) return true;
  const hay = toSimplified(`${title} ${artist} ${album}`).toLowerCase(), hayNorm = normalizeName(hay);
  return tokens.some((tk) => hay.includes(tk) || hayNorm.includes(normalizeName(tk)));
}

// -------- GD 音乐台双版引擎：支持主站签名(.org 国内 / .xyz 国际) + 开发者 API + 5分钟防爆限流 --------
function gdJsEncode(val) {
  return encodeURIComponent(String(val)).replace(/[!'()*]/g, (c) => "%" + c.charCodeAt(0).toString(16).toUpperCase());
}
function isGdCooling(host) { return (gdCooldownMap.get(host) || 0) > Date.now(); }
function markGdRateLimited(host, sec = 18) { gdCooldownMap.set(host, Date.now() + sec * 1000); }
function recordGdCall() {
  const now = Date.now();
  while (gdReqWindow.length && now - gdReqWindow[0] > 300000) gdReqWindow.shift();
  gdReqWindow.push(now);
}
function isGdQuotaTight() {
  const now = Date.now();
  while (gdReqWindow.length && now - gdReqWindow[0] > 300000) gdReqWindow.shift();
  const last10s = gdReqWindow.filter((t) => now - t < 10000).length;
  return gdReqWindow.length >= 45 || last10s >= 6;
}

async function getGdSiteMeta(host) {
  const cached = gdMetaCache.get(host);
  if (cached && Date.now() - cached.fetchedAt < 1800000) return cached;
  let version = "2026.09.25", timeOffsetMs = 0;
  const hdrs = { "User-Agent": UA, Referer: `https://${host}/` };
  const [tRes, hRes] = await Promise.allSettled([
    fetchTimeout(`https://${host}/time`, { headers: hdrs }, 2200),
    fetchTimeout(`https://${host}/`, { headers: hdrs }, 2600),
  ]);
  if (tRes.status === "fulfilled" && tRes.value.ok) {
    const srvSec = Number((await tRes.value.text()).trim());
    if (Number.isFinite(srvSec) && srvSec > 1700000000) timeOffsetMs = srvSec * 1000 - Date.now();
  }
  if (hRes.status === "fulfilled" && hRes.value.ok) {
    const htmlTxt = await hRes.value.text();
    const vm = htmlTxt.match(/(?:version|VERSION)\s*[:=]\s*["'](202\d\.\d{1,2}\.\d{1,2})["']/) || htmlTxt.match(/\?v=(202\d\.\d{1,2}\.\d{1,2})/);
    if (vm) version = vm[1];
  }
  const meta = { version, timeOffsetMs, fetchedAt: Date.now() };
  gdMetaCache.set(host, meta);
  return meta;
}

async function signGdSite(host, payload) {
  const meta = await getGdSiteMeta(host);
  const srvSec = Math.floor((Date.now() + meta.timeOffsetMs) / 1000);
  const timePrefix = String(srvSec).slice(0, 9);
  const verText = meta.version.split(".").map((p) => (p.length === 1 ? "0" + p : p)).join("");
  const hex = await digestHex("MD5", `${timePrefix}|${host}|${verText}|${gdJsEncode(payload)}`);
  return hex.slice(-8).toUpperCase();
}

async function gdCallJson(modeCfg, paramsObj, signPayload, timeoutMs = 4500, trace = null) {
  const hostKey = modeCfg.host || "music-api.gdstudio.xyz";
  if (isGdCooling(hostKey)) { pushDebugTrace(trace, `${modeCfg.tag}:cooldown`); throw new Error("gd_cooldown"); }
  if (isGdQuotaTight()) { pushDebugTrace(trace, `${modeCfg.tag}:local_throttle`); throw new Error("gd_quota_guard"); }
  recordGdCall();

  let reqUrl = "", hdrs = { "User-Agent": UA, Accept: "application/json" };
  if (modeCfg.kind === "site") {
    const s = await signGdSite(modeCfg.host, signPayload);
    const qs = new URLSearchParams({ ...paramsObj, s }).toString();
    reqUrl = `https://${modeCfg.host}/api.php?${qs}`;
    hdrs = { ...hdrs, Referer: `https://${modeCfg.host}/`, Origin: `https://${modeCfg.host}`, "X-Requested-With": "XMLHttpRequest" };
  } else {
    const sep = modeCfg.base.includes("?") ? "&" : "?";
    const qs = new URLSearchParams(paramsObj).toString();
    reqUrl = `${modeCfg.base}${sep}${qs}`;
    hdrs = { ...hdrs, Referer: "https://music.gdstudio.xyz/", Origin: "https://music.gdstudio.xyz" };
  }
  pushDebugTrace(trace, `${modeCfg.tag}:route=${reqUrl.split("&s=")[0]}`);
  const r = await fetchTimeout(reqUrl, { headers: hdrs }, timeoutMs);
  if (r.status === 429 || r.status === 503) { markGdRateLimited(hostKey, r.status === 429 ? 25 : 12); throw new Error(`http_${r.status}`); }
  if (!r.ok) throw new Error(`http_${r.status}`);
  const ct = (r.headers.get("content-type") || "").toLowerCase();
  if (ct && !ct.includes("json")) throw new Error("non_json");
  return r.json();
}

function resolveGdEndpoints(cfg) {
  const srcMap = new Map((cfg?.sources || []).map((s) => [s.id, s]));
  const parseEp = (id, defUrl, defKind, defHost) => {
    const row = srcMap.get(id);
    if (row && Number(row.enabled) === 0) return null;
    const raw = String(row?.endpoint || defUrl).trim();
    try {
      const u = new URL(raw);
      const isMainSite = u.hostname === "music.gdstudio.org" || u.hostname === "music.gdstudio.xyz";
      return { kind: isMainSite ? "site" : "dev", host: u.hostname, base: raw.includes("use_xbridge3") || isMainSite ? raw : `${raw}${raw.includes("?") ? "&" : "?"}use_xbridge3=true`, tag: id };
    } catch {
      return { kind: defKind, host: defHost, base: defUrl, tag: id };
    }
  };
  return {
    cn: parseEp("gd_cn", "https://music.gdstudio.org/api.php", "site", "music.gdstudio.org"),
    intl: parseEp("gd_intl", "https://music.gdstudio.xyz/api.php", "site", "music.gdstudio.xyz"),
    dev: parseEp("gdstudio", "https://music-api.gdstudio.xyz/api.php?use_xbridge3=true", "dev", "music-api.gdstudio.xyz"),
  };
}

async function liveSearchGdSongsWithMeta(query, limit = 25, page = 1, junkList = DEFAULT_JUNK_WORDS, artistHint = "", debugLog = null, endpoints = null, useIntl = false) {
  const eps = endpoints || resolveGdEndpoints({ sources: [] });
  const modeCfg = useIntl ? (eps.intl || eps.dev) : (eps.cn || eps.dev);
  if (!modeCfg) return { songs: [], rawCount: 0 };

  const providers = useIntl ? ["joox", "netease"] : ["netease"];
  const out = [], seen = new Set(); let rawCount = 0;

  for (const source of providers) {
    try {
      const data = await gdCallJson(modeCfg, { types: "search", source, name: query, count: String(Math.min(25, limit)), pages: String(Math.max(1, page)) }, query, 3800, debugLog);
      if (!Array.isArray(data)) continue;
      rawCount += data.length;
      if (debugLog) debugLog.push(`${modeCfg.tag}_${source}:ok(${data.length})`);
      for (const item of data) {
        const title = String(item?.name || "").trim(), artist = Array.isArray(item?.artist) ? item.artist.join(" / ") : String(item?.artist || ""), album = String(item?.album || "");
        if (!title || hasBadVariantMeta(title, artist, album, query) || isJunkTitle(title, query, junkList, artist, album)) continue;
        if (artistHint ? !artistIdentityMatches(artist, artistHint) : !searchQueryRelevant(query, title, artist, album)) continue;
        const src = String(item.source || source), id = String(item.url_id || item.id || "");
        if (!id) continue;
        const norm_key = makeNormKey(title, artist); if (seen.has(norm_key)) continue; seen.add(norm_key);
        out.push({ id: 0, norm_key, title, artist: artist || "未知歌手", album, cover: "", duration: Number(item.duration || item.extra_data?.duration || 0), category: "全网搜索", source_ids_json: src === "netease" && /^\d+$/.test(id) ? JSON.stringify({ netease: id }) : JSON.stringify({ gd_src: src, gd_id: id }), ext_source: src, ext_id: id });
      }
      if (out.length >= 10) break;
    } catch (e) { if (debugLog) debugLog.push(`${modeCfg.tag}_${source}:err(${e?.message})`); }
  }
  return { songs: out, rawCount };
}

async function liveSearchGdSongs(query, limit = 25, page = 1, junkList = DEFAULT_JUNK_WORDS, artistHint = "") {
  return (await liveSearchGdSongsWithMeta(query, limit, page, junkList, artistHint, null, null, false)).songs;
}

async function gdFetchUrlById(modeCfg, source, trackId, song, br = "320", trace = null) {
  const d = await gdCallJson(modeCfg, { types: "url", source, id: String(trackId), br: String(br) }, String(trackId), 4200, trace);
  if (!isBasicAudioUrl(d?.url)) throw new Error("empty_url");
  if (d?.size && song.duration >= 90 && Number(d.size) < Math.max(1050, song.duration * 6)) throw new Error(`small_30s(${d.size}KB)`);
  const real = await verifyNot30sTrial(d.url, song.duration, source === "bilibili" ? { Referer: "https://www.bilibili.com/" } : {}, 44, source === "netease", trace);
  if (!real) throw new Error("probe_30s_rejected");
  return { url: real, source: `${modeCfg.tag}:${source}`, needProxy: source === "bilibili" || real.startsWith("http://"), gdSrc: source, gdId: String(trackId) };
}

async function gdSearchAndResolve(modeCfg, platforms, song, br = "320", junkWords = DEFAULT_JUNK_WORDS, trace = null, reqMs = 4500) {
  const cleanArtist = splitFirstArtist(song.artist || "");
  const kw = `${normalizeName(song.title)} ${cleanArtist}`.trim();
  const strict = isStrictSong(song);
  const minScore = strict ? 65 : 20;

  for (const plat of platforms) {
    try {
      const arr = await gdCallJson(modeCfg, { types: "search", source: plat, name: kw, count: "5", pages: "1" }, kw, reqMs, trace);
      if (!Array.isArray(arr) || !arr.length) { pushDebugTrace(trace, `${modeCfg.tag}:${plat}:empty`); continue; }
      let best = null, bsc = -100;
      for (const item of arr) {
        const rawDur = Number(item.duration || item.extra_data?.duration || 0);
        const dur = rawDur > 10000 ? Math.round(rawDur / 1000) : rawDur;
        const sc = scoreCandidate(item.name, item.artist, song.title, song.artist, dur, song.duration, junkWords, strict, item.album || "");
        if (sc > bsc) { bsc = sc; best = item; }
      }
      pushDebugTrace(trace, `${modeCfg.tag}:${plat}:best=${debugMetaText(best?.name)}/sc${bsc}`);
      if (!best || bsc < minScore) continue;
      const hitId = String(best.url_id || best.id || "");
      if (!hitId) continue;
      return await gdFetchUrlById(modeCfg, plat, hitId, song, br, trace);
    } catch (e) {
      pushDebugTrace(trace, `${modeCfg.tag}:${plat}:${String(e?.message || e).slice(0, 32)}`);
      if (String(e?.message || "").includes("cooldown") || String(e?.message || "").includes("429")) break;
    }
  }
  throw new Error(`${modeCfg.tag}_miss`);
}

// -------- 主解析引擎：塞壬/R2 -> Vercel网易云免费直连 -> GD国内(0~1.5s) -> GD国际满血(1.5s接力) --------
async function resolvePlayUrl(song, quality, env, prefer = "", skip = "", forceTier = 0, debugMode = false) {
  const ids = JSON.parse(song.source_ids_json || "{}");
  if (!ids.netease && String(song.ext_source || "").toLowerCase() === "netease" && /^\d+$/.test(String(song.ext_id || ""))) ids.netease = String(song.ext_id);
  const trace = [], debugSources = [], outcomes = [];
  const cfg = await getRuntimeCfg(env), srcMap = new Map(cfg.sources.map((s) => [s.id, s]));
  const isEnabled = (id) => { const s = srcMap.get(id); return !s || Number(s.enabled) === 1; };
  const strictIdentity = isStrictSong(song);
  const br = quality === "super" ? "999" : (quality === "low" ? "128" : (quality === "standard" ? "192" : "320"));

  // 0. 站内 R2 与 塞壬唱片官方直连（0 GD 配额消耗）
  if (ids.r2 && env.R2 && env.R2_PUBLIC_URL) {
    const r2Url = `${env.R2_PUBLIC_URL.replace(/\/$/, "")}/${ids.r2}`;
    return { url: r2Url, source: "r2", tier: 1, trace, outcomes, ...(debugMode ? { debugSources: [{ source: "r2", status: "hit", ms: 0 }] } : {}) };
  }
  if (ids.msr && isEnabled("msr")) {
    const msrBase = (srcMap.get("msr")?.endpoint || "https://monster-siren.hypergryph.com/api").replace(/\/$/, "");
    const t0 = Date.now();
    try {
      const u = (await (await fetchTimeout(`${msrBase}/song/${ids.msr}`, {}, 4000)).json())?.data?.sourceUrl;
      if (u) {
        outcomes.push({ source: "msr", status: "hit", ms: Date.now() - t0 });
        return { url: u, source: "msr", tier: 1, trace, outcomes, ...(debugMode ? { debugSources: [{ source: "msr", status: "hit", ms: Date.now() - t0 }] } : {}) };
      }
    } catch (e) { trace.push("msr:err"); outcomes.push({ source: "msr", status: "failed", ms: Date.now() - t0 }); }
  }

  const tier = getSongDifficulty(song, ids, forceTier), tCfg = TIER_CFG[tier] || TIER_CFG[3];
  const eps = resolveGdEndpoints(cfg), skipSet = new Set(String(skip || "").split(",").map((x) => x.trim()).filter(Boolean));
  trace.push(`T${tier}`);

  // 0.5 若已记住有效 GD 海外/直通 trackId，直接 1 次 types=url 请求直出（省去 search 请求！）
  if (ids.gd_src && ids.gd_id && !skipSet.has(ids.gd_src)) {
    const ep = ids.gd_src === "netease" ? (eps.cn || eps.dev) : (eps.intl || eps.dev);
    if (ep) {
      const t0 = Date.now();
      try {
        const hit = await gdFetchUrlById(ep, ids.gd_src, ids.gd_id, song, br, trace);
        outcomes.push({ source: ep.tag, status: "hit", ms: Date.now() - t0 });
        return { ...hit, tier: 1, trace, outcomes, ...(debugMode ? { debugSources } : {}) };
      } catch (e) { trace.push(`cached_gd_err:${e.message}`); }
    }
  }

  // 1. 第 1 阶段（0 ~ 1.5s · 国内版优先）：Vercel Netease + GD 国内版 (music.gdstudio.org)
  if (prefer !== "intl" && !skipSet.has("gd_cn")) {
    const cnTasks = [];
    if (cfg.neApiUrl && ids.netease && !strictIdentity) {
      cnTasks.push((async () => {
        const r = await fetchTimeout(`${cfg.neApiUrl}/song/url/v1?id=${ids.netease}&level=${quality === "super" ? "lossless" : "exhigh"}`, {}, 1400);
        const d = (await r.json())?.data?.[0];
        if (!d?.url || d.freeTrialInfo) throw new Error("vercel_ne_trial");
        const real = await verifyNot30sTrial(d.url, song.duration, {}, 64, true, trace);
        if (!real) throw new Error("vercel_ne_30s");
        return { url: real, source: "vercel:netease" };
      })());
    }
    if (eps.cn) {
      cnTasks.push((async () => {
        if (ids.netease && !strictIdentity) {
          const valid = await validateNeteaseSongId(song, ids.netease, cfg.neApiUrl);
          if (valid) {
            try { return await gdFetchUrlById(eps.cn, "netease", ids.netease, song, br, trace); } catch {}
          }
        }
        return await gdSearchAndResolve(eps.cn, ["netease", "kuwo"], song, br, cfg.junkWords, trace, 1450);
      })());
    }
    if (cnTasks.length) {
      const t0 = Date.now();
      try {
        const cnHit = await raceWithDeadline(Promise.any(cnTasks), 1500);
        outcomes.push({ source: "gd_cn", status: "hit", ms: Date.now() - t0 });
        if (debugMode) debugSources.push({ source: "gd_cn", status: "hit", ms: Date.now() - t0, detail: cnHit.source, trace: [...trace] });
        return { ...cnHit, tier, trace, outcomes, ...(debugMode ? { debugSources } : {}) };
      } catch (e) {
        trace.push(e?.message === "deadline" ? "cn:1500ms_timeout->intl" : "cn:miss->intl");
        outcomes.push({ source: "gd_cn", status: "failed", ms: Date.now() - t0 });
        if (debugMode) debugSources.push({ source: "gd_cn", status: "failed", ms: Date.now() - t0, error: e?.message || "cn_miss" });
      }
    }
  }

  // 2. 第 2 阶段（1.5s 未返回 -> GD 国际满血版 music.gdstudio.xyz + 开发者 API 接力）
  const intlEp = eps.intl || eps.dev;
  if (intlEp && !skipSet.has("gd_intl")) {
    const t0 = Date.now();
    const intlPlatforms = strictIdentity ? ["joox", "kuwo", "embeat", "tidal", "qobuz", "bilibili"] : ["joox", "kuwo", "netease", "bilibili", "embeat"];
    try {
      const intlHit = await raceWithDeadline(
        gdSearchAndResolve(intlEp, intlPlatforms, song, br, cfg.junkWords, trace, tCfg.reqMs),
        tCfg.intlBudgetMs
      );
      outcomes.push({ source: intlEp.tag, status: "hit", ms: Date.now() - t0 });
      if (debugMode) debugSources.push({ source: intlEp.tag, status: "hit", ms: Date.now() - t0, detail: intlHit.source, trace: [...trace] });
      return { ...intlHit, tier, trace, outcomes, ...(debugMode ? { debugSources } : {}) };
    } catch (e) {
      trace.push(`${intlEp.tag}:${e?.message || "fail"}`);
      outcomes.push({ source: intlEp.tag, status: "failed", ms: Date.now() - t0 });
      if (debugMode) debugSources.push({ source: intlEp.tag, status: "failed", ms: Date.now() - t0, error: e?.message });
    }
  }

  // 3. 若主站签名版失败且开发者 API 可用，再由开发者 API 兜底一次 (joox / bilibili / netease)
  if (eps.dev && eps.dev !== intlEp && !skipSet.has("gdstudio")) {
    const t0 = Date.now();
    try {
      const devHit = await raceWithDeadline(
        gdSearchAndResolve(eps.dev, ["joox", "bilibili", "netease"], song, br, cfg.junkWords, trace, tCfg.reqMs),
        Math.min(5000, tCfg.intlBudgetMs)
      );
      outcomes.push({ source: "gdstudio", status: "hit", ms: Date.now() - t0 });
      if (debugMode) debugSources.push({ source: "gdstudio", status: "hit", ms: Date.now() - t0, detail: devHit.source });
      return { ...devHit, tier, trace, outcomes, ...(debugMode ? { debugSources } : {}) };
    } catch (e) {
      trace.push(`gd_dev:${e?.message || "fail"}`);
      outcomes.push({ source: "gdstudio", status: "failed", ms: Date.now() - t0 });
    }
  }

  return { error: "GD 国内/国际版及塞壬均未命中完整源", tier, trace, outcomes, ...(debugMode ? { debugSources } : {}) };
}

async function resolveAllPlayUrls(song, quality, env, debugMode = false, skip = "") {
  const res = await resolvePlayUrl(song, quality, env, "", skip, 0, debugMode);
  return { sources: res.url ? [res] : [], tier: res.tier || 3, outcomes: res.outcomes || [], debugSources: res.debugSources || [] };
}

// -------- 歌手详情 / 专辑 / 歌单 / 电台（优先 Vercel NeteaseCloudMusicApi） --------
async function resolveNeteaseArtistId(name, debugLog = null, neApiUrl = "") {
  const query = String(name || "").trim(); if (!query) return { id: "", name: query };
  try {
    const data = await fetchNeJson(neApiUrl, `/cloudsearch?keywords=${encodeURIComponent(query)}&type=100&limit=8&offset=0`, `https://music.163.com/api/cloudsearch/pc?s=${encodeURIComponent(query)}&type=100&limit=8&offset=0`, {}, 4200);
    const list = data?.result?.artists || [];
    if (!list.length) return { id: "", name: query };
    const wanted = normalizeName(query);
    const sel = list.find((a) => normalizeName(a?.name) === wanted) || list[0];
    return { id: /^\d+$/.test(String(sel?.id || "")) ? String(sel.id) : "", name: sel?.name || query };
  } catch (e) { if (debugLog) debugLog.push(`ne_ar_id:err(${e?.message})`); return { id: "", name: query }; }
}

async function fetchNeteaseArtistSongsPage(artistId, offset = 0, limit = 50, artistName = "", debugLog = null, neApiUrl = "") {
  if (!/^\d+$/.test(String(artistId || ""))) return { songs: [], hasMore: false, nextOffset: offset, rawCount: 0, ok: false };
  try {
    const data = await fetchNeJson(neApiUrl, `/artist/songs?id=${artistId}&order=hot&limit=${limit}&offset=${offset}`, `https://music.163.com/api/v1/artist/songs?id=${artistId}&work_type=1&order=hot&limit=${limit}&offset=${offset}`, {}, 5000);
    const rawSongs = data?.songs || data?.hotSongs || [];
    const songs = rawSongs.map(mapNeteaseSong).filter(Boolean).filter((s) => !hasBadVariantMeta(s.title, s.artist, s.album) && (!artistName || artistIdentityMatches(s.artist, artistName)));
    return { songs, hasMore: typeof data?.more === "boolean" ? data.more : rawSongs.length >= limit, nextOffset: offset + rawSongs.length, rawCount: rawSongs.length, ok: rawSongs.length > 0 };
  } catch (e) { if (debugLog) debugLog.push(`ne_ar_songs:err(${e?.message})`); return { songs: [], hasMore: false, nextOffset: offset, rawCount: 0, ok: false }; }
}

async function fetchOfficialArtistData(name, artistId = "", junkList = DEFAULT_JUNK_WORDS, debugLog = null, neApiUrl = "") {
  let aid = String(artistId || ""), artistName = String(name || "");
  try {
    if (!aid && artistName) { const r = await resolveNeteaseArtistId(artistName, debugLog, neApiUrl); aid = r.id; artistName = r.name || artistName; }
    if (!/^\d+$/.test(aid)) return { songs: [], albums: [], artistId: "", artistName, more: false };
    const [hotR, albR] = await Promise.allSettled([
      fetchNeJson(neApiUrl, `/artists?id=${aid}`, `https://music.163.com/api/artist/${aid}`, {}, 4800),
      fetchNeJson(neApiUrl, `/artist/album?id=${aid}&limit=30&offset=0`, `https://music.163.com/api/artist/albums/${aid}?limit=30&offset=0`, {}, 4800),
    ]);
    const hotData = hotR.status === "fulfilled" ? hotR.value : {}, albData = albR.status === "fulfilled" ? albR.value : {};
    const songs = (hotData.hotSongs || []).filter((s) => s?.name && !isJunkTitle(s.name, artistName, junkList)).map(mapNeteaseSong).filter(Boolean);
    const albums = (albData.hotAlbums || []).map((a) => ({ id: String(a.id), title: a.name, artist: a.artist?.name || artistName, artistId: String(a.artist?.id || aid), cover: httpsCover(a.picUrl || ""), size: a.size || 0, publishTime: a.publishTime ? new Date(a.publishTime).toISOString().slice(0, 10) : "" }));
    return { songs, albums, artistId: aid, artistName, more: songs.length >= 50 };
  } catch { return { songs: [], albums: [], artistId: /^\d+$/.test(aid) ? aid : "", artistName, more: false }; }
}

async function liveSearchArtists(query, limit = 20, page = 1, neApiUrl = "") {
  try {
    const d = await fetchNeJson(neApiUrl, `/cloudsearch?keywords=${encodeURIComponent(query)}&type=100&limit=${limit}&offset=${Math.max(0, (page - 1) * limit)}`, `https://music.163.com/api/cloudsearch/pc?s=${encodeURIComponent(query)}&type=100&limit=${limit}&offset=${Math.max(0, (page - 1) * limit)}`, {}, 4200);
    return (d?.result?.artists || []).map((a) => ({ id: String(a.id), name: a.name, avatar: httpsCover(a.picUrl || a.img1v1Url || ""), worksNum: a.musicSize || 0, albumNum: a.albumSize || 0 }));
  } catch { return []; }
}

async function liveSearchAlbums(query, limit = 24, page = 1, neApiUrl = "") {
  try {
    const offset = Math.max(0, (page - 1) * limit);
    const d = await fetchNeJson(neApiUrl, `/cloudsearch?keywords=${encodeURIComponent(query)}&type=10&limit=${limit + 10}&offset=${offset}`, `https://music.163.com/api/cloudsearch/pc?s=${encodeURIComponent(query)}&type=10&limit=${limit + 10}&offset=${offset}`, {}, 4200);
    const albs = d?.result?.albums || [], clean = albs.filter((a) => (a.size || 0) >= 4), picked = clean.length ? clean : albs;
    return picked.slice(0, limit).map((a) => ({ id: String(a.id), title: a.name, artist: a.artist?.name || query, artistId: String(a.artist?.id || ""), cover: httpsCover(a.picUrl || ""), size: a.size || 0, publishTime: a.publishTime ? new Date(a.publishTime).toISOString().slice(0, 10) : "" }));
  } catch { return []; }
}

async function liveSearchSheets(query, limit = 24, page = 1, neApiUrl = "") {
  try {
    const offset = Math.max(0, (page - 1) * limit);
    const d = await fetchNeJson(neApiUrl, `/cloudsearch?keywords=${encodeURIComponent(query)}&type=1000&limit=${limit}&offset=${offset}`, `https://music.163.com/api/cloudsearch/pc?s=${encodeURIComponent(query)}&type=1000&limit=${limit}&offset=${offset}`, {}, 4500);
    return (d?.result?.playlists || []).map((p) => ({ id: `ne_${p.id}`, rawId: String(p.id), title: p.name, artist: p.creator?.nickname || "网易云歌单", cover: httpsCover(p.coverImgUrl || ""), playCount: p.playCount || 0, worksNum: p.trackCount || 0, description: (p.description || "").slice(0, 120) }));
  } catch { return []; }
}

async function fetchRecommendSheets(cat = "全部", limit = 24, page = 1, neApiUrl = "") {
  try {
    const offset = Math.max(0, (page - 1) * limit);
    const d = await fetchNeJson(neApiUrl, `/top/playlist?cat=${encodeURIComponent(cat || "全部")}&order=hot&limit=${limit}&offset=${offset}`, `https://music.163.com/api/playlist/list?cat=${encodeURIComponent(cat || "全部")}&order=hot&limit=${limit}&offset=${offset}`, {}, 4500);
    if (d?.playlists?.length) return d.playlists.map((p) => ({ id: `ne_${p.id}`, rawId: String(p.id), title: p.name, artist: p.creator?.nickname || "精选歌单", cover: httpsCover(p.coverImgUrl || ""), playCount: p.playCount || 0, worksNum: p.trackCount || 0, description: (p.description || "").slice(0, 120) }));
  } catch {}
  return liveSearchSheets(cat && cat !== "全部" ? cat : "华语精选", limit, page, neApiUrl);
}

async function fetchNeteasePlaylistDetail(pid, limit = 1000, neApiUrl = "") {
  try {
    const d = await fetchNeJson(neApiUrl, `/playlist/detail?id=${pid}`, `https://music.163.com/api/v6/playlist/detail?id=${pid}&n=${Math.min(limit, 500)}`, {}, 6500);
    const pl = d?.playlist || d?.result;
    if (!pl) return null;
    let rawTracks = Array.isArray(pl.tracks) ? pl.tracks.slice() : [];
    const allIds = Array.isArray(pl.trackIds) ? pl.trackIds.map((x) => x.id).filter(Boolean) : [];
    if (allIds.length > rawTracks.length && rawTracks.length < limit) {
      const haveIds = new Set(rawTracks.map((t) => String(t.id)));
      const missingIds = allIds.slice(0, limit).filter((tid) => !haveIds.has(String(tid)));
      for (let i = 0; i < missingIds.length; i += 200) {
        const chunk = missingIds.slice(i, i + 200);
        const sd = await fetchNeJson(neApiUrl, `/song/detail?ids=${chunk.join(",")}`, "https://music.163.com/api/v3/song/detail", { method: "POST", headers: { "Content-Type": "application/x-www-form-urlencoded" }, body: "c=" + encodeURIComponent(JSON.stringify(chunk.map((tid) => ({ id: tid })))) }, 6000).catch(() => null);
        for (const s of sd?.songs || []) if (!haveIds.has(String(s.id))) { haveIds.add(String(s.id)); rawTracks.push(s); }
      }
    }
    if (rawTracks.length) return { id: `ne_${pid}`, title: pl.name || "网易云歌单", artist: pl.creator?.nickname || "网易云音乐", cover: httpsCover(pl.coverImgUrl || ""), description: (pl.description || "").slice(0, 160), songs: rawTracks.slice(0, limit).map(mapNeteaseSong).filter(Boolean) };
  } catch {}
  return null;
}

async function fetchQQPlaylistDetail(tid, limit = 1000) {
  try {
    const cd = (await (await fetchTimeout(`https://c.y.qq.com/qzone/fcg-bin/fcg_ucc_getcdinfo_byids_cp.fcg?type=1&json=1&utf8=1&onlysong=0&new_format=1&disstid=${encodeURIComponent(tid)}&format=json`, { headers: { "User-Agent": UA, Referer: "https://y.qq.com/" } }, 6500)).json())?.cdlist?.[0];
    if (!cd?.songlist?.length) return null;
    return {
      id: `qq_${tid}`, title: cd.dissname || "QQ音乐歌单", artist: cd.nickname || "QQ音乐", cover: cd.logo || "", description: (cd.desc || "").replace(/<[^>]+>/g, "").slice(0, 160),
      songs: cd.songlist.slice(0, limit).map((s) => {
        const artists = (s.singer || []).map((a) => a.name).filter(Boolean).join(" / ") || "未知歌手", albumMid = s.album?.mid || "";
        return { id: 0, norm_key: makeNormKey(s.title || s.name, artists), title: s.title || s.name || "", artist: artists, album: s.album?.name || "", cover: albumMid ? `https://y.gtimg.cn/music/photo_new/T002R300x300M000${albumMid}.jpg` : "", duration: Number(s.interval || 0), category: "导入歌单", ext_source: "qq", ext_id: String(s.mid || s.id || "") };
      }),
    };
  } catch { return null; }
}

async function fetchQishuiPlaylistDetail(pid, limit = 1000) {
  const songs = [], seen = new Set(); let title = "汽水音乐歌单", cover = "", description = "", cursor = "0";
  for (let page = 0; page < 15 && songs.length < limit; page++) {
    try {
      const r = await fetchTimeout(`https://api.qishui.com/luna/pc/playlist/detail?playlist_id=${encodeURIComponent(pid)}&cursor=${encodeURIComponent(cursor)}&cnt=60&aid=386088&device_platform=web&channel=pc_web`, { headers: { "User-Agent": UA, Referer: "https://music.douyin.com/" } }, 5500);
      if (!r.ok) break;
      const d = await r.json();
      if (page === 0) { title = d?.playlist?.title || d?.playlist?.name || title; cover = d?.playlist?.url_cover?.urls?.[0] || d?.playlist?.cover?.urls?.[0] || ""; description = (d?.playlist?.desc || "").slice(0, 160); }
      const resList = d?.media_resources || []; if (!resList.length) break;
      for (const item of resList) {
        const t = item?.entity?.track || item?.track || item, name = (t?.name || t?.title || "").trim(); if (!name) continue;
        const artists = (t?.artists || []).map((a) => a?.name).filter(Boolean).join(" / ") || t?.artist?.name || "未知歌手", nk = makeNormKey(name, artists);
        if (seen.has(nk)) continue; seen.add(nk);
        const rawDur = Number(t?.duration || 0);
        songs.push({ id: 0, norm_key: nk, title: name, artist: artists, album: t?.album?.name || "", cover: t?.album?.url_cover?.urls?.[0] || t?.cover?.urls?.[0] || cover, duration: rawDur > 10000 ? Math.round(rawDur / 1000) : Math.round(rawDur), category: "导入歌单", ext_source: "qishui", ext_id: String(t?.id || item?.id || nk) });
        if (songs.length >= limit) break;
      }
      if (!d?.has_more || !d?.next_cursor || String(d.next_cursor) === cursor) break;
      cursor = String(d.next_cursor);
    } catch { break; }
  }
  return songs.length ? { id: `qs_${pid}`, title, artist: "汽水音乐", cover, description, songs } : null;
}

async function importExternalPlaylist(urlLike, env) {
  let raw = String(urlLike || "").trim(); if (!raw) return null;
  const neApi = (await getRuntimeCfg(env)).neApiUrl;
  const urlInText = raw.match(/https?:\/\/[^\s]+/i); if (urlInText) raw = urlInText[0];
  const mhMatch = raw.match(/(?:share=|\/share\/)([a-zA-Z0-9_-]{4,24})/);
  if (mhMatch) {
    const row = await env.DB.prepare("SELECT * FROM shares WHERE id = ?").bind(mhMatch[1]).first();
    if (row) return { title: row.title, description: row.description || "Music Hub 分享歌单", cover: "", songs: JSON.parse(row.songs_json || "[]") };
  }
  if (/^https?:\/\/(163cn\.tv|c6\.y\.qq\.com|t\.cn|qishui\.douyin\.com|v\.douyin\.com)/i.test(raw) && isSafeExternalUrl(raw)) {
    try { const rr = await fetchTimeout(raw, { method: "GET", headers: { "User-Agent": UA }, redirect: "follow" }, 5000); try { await rr.body?.cancel(); } catch {} if (rr.url && isSafeExternalUrl(rr.url)) raw = rr.url; } catch {}
  }
  if (raw.includes("qishui") || raw.includes("douyin.com")) { const qsm = raw.match(/playlist_id=(\d+)/) || raw.match(/playlist\/(\d+)/); if (qsm) return await fetchQishuiPlaylistDetail(qsm[1], 1000); }
  if (raw.includes("y.qq.com") || raw.includes("qq.com")) { const qm = raw.match(/playlist\/(\d+)/) || raw.match(/[?&]id=(\d+)/) || raw.match(/disstid=(\d+)/); if (qm) return await fetchQQPlaylistDetail(qm[1], 1000); }
  const nm = raw.match(/(?:playlist\/|[?&]id=)(\d{5,15})/) || raw.match(/^(\d{5,15})$/);
  if (nm) return await fetchNeteasePlaylistDetail(nm[1], 1000, neApi);
  return null;
}

async function fetchNeteaseSimiSongs(songId, neApiUrl = "") {
  if (!songId || !/^\d+$/.test(String(songId))) return [];
  try { return ((await fetchNeJson(neApiUrl, `/simi/song?id=${songId}`, `https://music.163.com/api/v1/discovery/simiSong?songid=${songId}&limit=16`, {}, 3500))?.songs || []).filter((s) => s?.name).map(mapNeteaseSong).filter(Boolean); } catch { return []; }
}
async function fetchNeteaseSimiSheets(songId, neApiUrl = "") {
  if (!songId || !/^\d+$/.test(String(songId))) return [];
  try { return ((await fetchNeJson(neApiUrl, `/simi/playlist?id=${songId}`, `https://music.163.com/api/discovery/simiPlaylist?songid=${songId}&limit=8`, {}, 3500))?.playlists || []).map((p) => ({ id: `ne_${p.id}`, rawId: String(p.id), title: p.name, artist: p.creator?.nickname || "相似推荐歌单", cover: httpsCover(p.coverImgUrl || ""), playCount: p.playCount || 0, worksNum: p.trackCount || 0, description: (p.description || "").slice(0, 120) })); } catch { return []; }
}

async function getSceneRadioPool(mode, env, ctx, junkList, neApiUrl) {
  const cache = caches.default, cacheKey = new Request(`${CACHE_PREFIX}/radio_pool/${mode}`);
  const hit = await cache.match(cacheKey);
  if (hit) { const data = await hit.json().catch(() => null); if (data && data.length) return data; }
  let pool = []; const seen = new Set();
  const pushItem = (s) => {
    if (!s || !s.title || isJunkTitle(s.title, "", junkList)) return;
    if (s.duration && s.duration > 720) return;
    const nk = s.norm_key || makeNormKey(s.title, s.artist); if (!nk || seen.has(nk)) return;
    seen.add(nk); pool.push({ ...s, norm_key: nk, cover: httpsCover(s.cover || "") });
  };
  if (mode === "classic" || mode === "acg") {
    const catSql = mode === "classic" ? "('经典','华语')" : "('ACG')";
    ((await env.DB.prepare(`SELECT id,norm_key,title,artist,album,cover,duration,category,source_ids_json FROM songs WHERE is_blocked=0 AND category IN ${catSql} ORDER BY score DESC LIMIT 100`).all()).results || []).forEach(pushItem);
  }
  const sceneCfg = {
    quiet: { sheetKw: "深夜 安静 纯音乐 钢琴 助眠", songKw: "久石让 坂本龙一 钢琴 纯音乐 轻音乐" },
    lofi: { sheetKw: "Lo-Fi 学习 专注 纯音乐 轻爵士", songKw: "Lo-Fi Chill Beats 轻音乐 爵士" },
    rain: { sheetKw: "雨夜 民谣 慢情歌 治愈", songKw: "赵雷 陈粒 毛不易 民谣 慢情歌" },
    classic: { sheetKw: "90年代 怀旧 金曲 老歌", songKw: "张学友 王菲 周杰伦 Beyond 经典" },
    cantonese: { sheetKw: "粤语 经典 港乐 深夜", songKw: "粤语 陈奕迅 张国荣 张学友 Beyond" },
    acg: { sheetKw: "ACG 动漫 游戏 原声", songKw: "Aimer 泽野弘之 YOASOBI 塞壬唱片" },
    drive: { sheetKw: "车载 电音 摇滚 燃曲", songKw: "Alan Walker Linkin Park Coldplay 电音" },
  }[mode] || { sheetKw: "华语 精选", songKw: "华语 流行" };
  const [sheets, live] = await Promise.all([liveSearchSheets(sceneCfg.sheetKw, 4, 1, neApiUrl), liveSearchSongs(sceneCfg.songKw, 35, 1, junkList, null, null, neApiUrl)]);
  if (sheets.length) (await Promise.all(shuffleArr(sheets).slice(0, 2).map((sh) => fetchNeteasePlaylistDetail(sh.rawId, 45, neApiUrl)))).forEach((d) => { if (d?.songs) d.songs.forEach(pushItem); });
  live.forEach(pushItem);
  if (pool.length) ctx.waitUntil(cache.put(cacheKey, new Response(JSON.stringify(pool), { headers: { "Content-Type": "application/json", "Cache-Control": "public, max-age=900" } })));
  return pool;
}

async function handleRadioRequest(payload, env, ctx) {
  const cfg = await getRuntimeCfg(env), mode = String(payload.mode || "personal").trim(), exclude = new Set(Array.isArray(payload.exclude) ? payload.exclude : []), needSheets = Boolean(payload.needSheets);
  if (mode !== "personal") {
    const pool = await getSceneRadioPool(mode, env, ctx, cfg.junkWords, cfg.neApiUrl);
    return { mode, station: RADIO_STATIONS.find((x) => x.id === mode) || RADIO_STATIONS[1], songs: shuffleArr(pool.filter((s) => !exclude.has(s.norm_key))).slice(0, 20), sheets: [] };
  }
  const seedArtists = shuffleArr(Array.isArray(payload.artists) ? payload.artists.slice(0, 10) : []).slice(0, 2), seedIds = shuffleArr(Array.isArray(payload.ids) ? payload.ids.slice(0, 12) : []).slice(0, 2), seedCats = Array.isArray(payload.cats) && payload.cats.length ? payload.cats.slice(0, 3) : ["华语", "经典"];
  const tasks = [];
  for (const sid of seedIds) tasks.push(fetchNeteaseSimiSongs(sid, cfg.neApiUrl));
  for (const ar of seedArtists) tasks.push(liveSearchSongs(ar, 18, 1, cfg.junkWords, null, null, cfg.neApiUrl));
  const ph = seedCats.map(() => "?").join(",");
  tasks.push(env.DB.prepare(`SELECT id,norm_key,title,artist,album,cover,duration,category,source_ids_json FROM songs WHERE is_blocked=0 AND category IN (${ph}) ORDER BY score DESC LIMIT 70`).bind(...seedCats).all().then((r) => r.results || []).catch(() => []));
  let sheetPromise = Promise.resolve([]);
  if (needSheets) {
    sheetPromise = (async () => {
      const shTasks = [];
      if (seedIds[0]) shTasks.push(fetchNeteaseSimiSheets(seedIds[0], cfg.neApiUrl));
      if (seedArtists[0]) shTasks.push(liveSearchSheets(seedArtists[0] + " 精选", 8, 1, cfg.neApiUrl)); else shTasks.push(fetchRecommendSheets(seedCats[0] || "华语", 8, 1, cfg.neApiUrl));
      const out = [], seenSh = new Set();
      for (const list of await Promise.all(shTasks)) for (const item of list || []) if (!seenSh.has(item.id)) { seenSh.add(item.id); out.push(item); }
      return out.slice(0, 10);
    })();
  }
  const [songLists, sheets] = await Promise.all([Promise.all(tasks), sheetPromise]), pool = [], seen = new Set();
  for (const list of songLists) for (const s of list || []) {
    if (!s || !s.title || isJunkTitle(s.title, "", cfg.junkWords)) continue;
    const nk = s.norm_key || makeNormKey(s.title, s.artist); if (!nk || seen.has(nk) || exclude.has(nk)) continue;
    seen.add(nk); pool.push({ ...s, norm_key: nk, cover: httpsCover(s.cover || "") });
  }
  return { mode: "personal", station: RADIO_STATIONS[0], songs: shuffleArr(pool).slice(0, 20), sheets };
}

// -------- 歌词引擎（塞壬 + 网易云/Vercel + GD + LRCLIB，去除酷狗杂源） --------
async function fetchLiveLyric(extSource, extId, title, artist, durationSec = 0, ids = {}, excludeSources = [], excludeFps = [], neApiUrl = "") {
  const cleanTitle = String(title || "").trim(), cleanArtist = splitFirstArtist(artist || ""), kw = `${normalizeName(cleanTitle)} ${cleanArtist}`.trim();
  const neId = ids.netease || (extSource === "netease" ? extId : ""), msrId = ids.msr || (extSource === "msr" ? extId : "");
  const badSet = new Set((excludeSources || []).map((x) => String(x || "").toLowerCase()).filter(Boolean));
  const badFpSet = new Set((excludeFps || []).filter(Boolean));
  const candidates = [];
  const pushLrc = (source, lrc, trans = "") => {
    if (badSet.has(String(source || "").toLowerCase())) return;
    const cLrc = cleanLrcText(lrc), cTrans = cleanLrcText(trans);
    if (!cLrc || cLrc.length <= 10) return;
    const fp = lrcContentFingerprint(cLrc);
    if (fp && badFpSet.has(fp)) return;
    candidates.push({ source, lrc: cLrc, trans: cTrans, rank: isSyncedLrc(cLrc) ? (cTrans ? 4 : 3) : (cTrans ? 2 : 1) });
  };
  const tasks = [];
  if (msrId && !badSet.has("msr")) tasks.push((async () => { const u = (await (await fetchTimeout(`https://monster-siren.hypergryph.com/api/song/${msrId}`, {}, 3000)).json())?.data?.lyricUrl; if (u) pushLrc("msr", await (await fetchTimeout(u, {}, 3000)).text()); })().catch(() => {}));
  if (!badSet.has("netease")) tasks.push((async () => {
    let tid = /^\d+$/.test(String(neId || "")) ? String(neId) : "";
    if (!tid && cleanTitle) {
      const found = await liveSearchSongs(kw || cleanTitle, 5, 1, DEFAULT_JUNK_WORDS, null, null, neApiUrl).catch(() => []);
      let best = null, bsc = -100;
      for (const s of found) { const sc = scoreCandidate(s.title, s.artist, cleanTitle, artist, s.duration, durationSec, DEFAULT_JUNK_WORDS, false, s.album); if (sc > bsc) { bsc = sc; best = s; } }
      if (best && bsc >= 20 && best.ext_id) tid = String(best.ext_id);
    }
    if (!tid) return;
    const d = await fetchNeJson(neApiUrl, `/lyric?id=${tid}`, `https://music.163.com/api/song/lyric?id=${tid}&lv=-1&kv=-1&tv=-1`, {}, 3200);
    if (d?.lrc?.lyric) pushLrc("netease", d.lrc.lyric, d.tlyric?.lyric || "");
  })().catch(() => {}));
  if (["netease", "joox"].includes(extSource) && extId && !badSet.has(`gd:${extSource}`)) {
    tasks.push((async () => { const d = await (await fetchTimeout(`https://music-api.gdstudio.xyz/api.php?use_xbridge3=true&types=lyric&source=${encodeURIComponent(extSource)}&id=${encodeURIComponent(extId)}`, { headers: { "User-Agent": UA, Referer: "https://music.gdstudio.xyz/" } }, 3200)).json(); if (d?.lyric) pushLrc(`gd:${extSource}`, d.lyric, d.tlyric || ""); })().catch(() => {}));
  }
  if (cleanTitle && !badSet.has("lrclib")) {
    tasks.push((async () => {
      const r = await fetchTimeout(`https://lrclib.net/api/get?track_name=${encodeURIComponent(normalizeName(cleanTitle))}&artist_name=${encodeURIComponent(cleanArtist)}`, {}, 2800);
      if (r.ok) { const d = await r.json(); const txt = d?.syncedLyrics || d?.plainLyrics || ""; if (txt) { pushLrc("lrclib", txt); return; } }
      const sr = await fetchTimeout(`https://lrclib.net/api/search?q=${encodeURIComponent(kw || cleanTitle)}`, {}, 2800);
      if (sr.ok) { const arr = await sr.json(); if (Array.isArray(arr) && arr[0]) pushLrc("lrclib", arr[0].syncedLyrics || arr[0].plainLyrics || ""); }
    })().catch(() => {}));
  }
  await raceWithDeadline(Promise.allSettled(tasks), 3500).catch(() => {});
  if (!candidates.length) return { lrc: "", trans: "", source: "" };
  candidates.sort((a, b) => b.rank - a.rank);
  return candidates[0];
}

async function searchLyricsCandidates(query, page = 1, sourceFilter = "all", neApiUrl = "") {
  const q = String(query || "").trim(); if (!q) return { items: [], hasMore: false };
  const p = Math.max(1, Number(page || 1)), want = (s) => sourceFilter === "all" || sourceFilter === s;
  const buckets = { netease: [], lrclib: [] }, tasks = [];
  if (want("netease")) {
    tasks.push((async () => {
      const d = await fetchNeJson(neApiUrl, `/cloudsearch?keywords=${encodeURIComponent(q)}&type=1&limit=10&offset=${(p - 1) * 10}`, `https://music.163.com/api/cloudsearch/pc?s=${encodeURIComponent(q)}&type=1&limit=10&offset=${(p - 1) * 10}`, {}, 3500);
      for (const s of d?.result?.songs || []) {
        const m = mapNeteaseSong(s); if (!m || !m.ext_id) continue;
        buckets.netease.push({ lrc_source: "netease", lrc_id: m.ext_id, title: m.title, artist: m.artist, album: (m.album ? m.album + " · " : "") + "词源: 网易云", artwork: m.cover || "" });
      }
    })().catch(() => {}));
  }
  if (want("lrclib") && p === 1) {
    tasks.push((async () => {
      const arr = await (await fetchTimeout(`https://lrclib.net/api/search?q=${encodeURIComponent(q)}`, {}, 3500)).json();
      if (Array.isArray(arr)) for (const it of arr.slice(0, 8)) if (it?.id && (it.syncedLyrics || it.plainLyrics)) buckets.lrclib.push({ lrc_source: "lrclib", lrc_id: String(it.id), title: String(it.trackName || it.name || q), artist: String(it.artistName || "未知歌手"), album: (it.albumName ? it.albumName + " · " : "") + "词源: LRCLIB", artwork: "" });
    })().catch(() => {}));
  }
  await raceWithDeadline(Promise.allSettled(tasks), 3800).catch(() => {});
  const items = [];
  for (let i = 0; i < 10; i++) { if (buckets.netease[i]) items.push(buckets.netease[i]); if (buckets.lrclib[i]) items.push(buckets.lrclib[i]); }
  return { items, hasMore: buckets.netease.length >= 10 };
}

async function fetchSpecificLyric(source, id, neApiUrl = "") {
  const src = String(source || "").toLowerCase(), lid = String(id || "").trim();
  if (!src || !lid) return { rawLrc: "", translation: "" };
  try {
    if (src === "netease") {
      const d = await fetchNeJson(neApiUrl, `/lyric?id=${encodeURIComponent(lid)}`, `https://music.163.com/api/song/lyric?id=${encodeURIComponent(lid)}&lv=-1&kv=-1&tv=-1`, {}, 3500);
      return { rawLrc: cleanLrcText(d?.lrc?.lyric || ""), translation: cleanLrcText(d?.tlyric?.lyric || ""), source: "netease" };
    }
    if (src === "lrclib") {
      const d = await (await fetchTimeout(`https://lrclib.net/api/get/${encodeURIComponent(lid)}`, {}, 3500)).json();
      return { rawLrc: cleanLrcText(d?.syncedLyrics || d?.plainLyrics || ""), translation: "", source: "lrclib" };
    }
    if (src === "msr") {
      const u = (await (await fetchTimeout(`https://monster-siren.hypergryph.com/api/song/${encodeURIComponent(lid)}`, {}, 3500)).json())?.data?.lyricUrl;
      if (u) return { rawLrc: cleanLrcText(await (await fetchTimeout(u, {}, 3500)).text()), translation: "", source: "msr" };
    }
  } catch {}
  return { rawLrc: "", translation: "" };
}

function isSafeExternalUrl(raw) {
  try {
    const u = new URL(raw);
    if ((u.protocol !== "https:" && u.protocol !== "http:") || u.username || u.password) return false;
    if (u.port && !["80", "443", "8080", "8443"].includes(u.port)) return false;
    const h = u.hostname.toLowerCase().replace(/^\[|\]$/g, "");
    if (!h || /^\d+$/.test(h) || /^0x/i.test(h) || /^0\d+\./.test(h) || h.includes(":")) return false;
    if (h === "localhost" || h.endsWith(".localhost") || h.endsWith(".local") || h.endsWith(".internal") || h.startsWith("127.") || h.startsWith("10.") || h.startsWith("192.168.") || h.startsWith("169.254.") || h.startsWith("0.") || /^172\.(1[6-9]|2\d|3[01])\./.test(h) || /^100\.(6[4-9]|[7-9]\d|1[01]\d|12[0-7])\./.test(h)) return false;
    return true;
  } catch { return false; }
}
function isAllowedStreamMime(ct, status) {
  const c = String(ct || "").toLowerCase().split(";")[0].trim();
  return !c ? status === 206 : (c.startsWith("audio/") || ["video/mp4", "application/ogg", "application/octet-stream", "binary/octet-stream"].includes(c));
}
function extFromContentType(ct) {
  const c = String(ct || "").toLowerCase();
  return c.includes("flac") ? ".flac" : ((c.includes("mp4") || c.includes("aac") || c.includes("m4a")) ? ".m4a" : (c.includes("wav") ? ".wav" : ((c.includes("ogg") || c.includes("opus")) ? ".ogg" : ".mp3")));
}

export default {
  async fetch(request, env, ctx) {
    try {
      if (request.method === "OPTIONS") return json({ ok: true });
      const url = new URL(request.url);
      let path = url.pathname, pathToken = "";
      const shareRoute = path.match(/^\/s\/([^/]+)\/(musicfree\.json|music-hub\.js|netease\.js|qq\.js|migu\.js|bili\.js|kuwo\.js|lx-source\.js|msr\.js)$/);
      if (shareRoute) { pathToken = decodeURIComponent(shareRoute[1]); path = "/" + shareRoute[2]; }

      if (path === "/" || path === "/player") return html(PLAYER_HTML, 200, { "Cache-Control": "public, max-age=0, must-revalidate" });
      if (path === "/admin") return html(ADMIN_HTML, 200, { "Cache-Control": "public, max-age=0, must-revalidate" });
      if (path === "/health") return json({ name: "Music Hub API", status: "ok", time: Date.now() });

      if (path === "/api/admin/login" && request.method === "POST") {
        if (!env.ADMIN_PASSWORD) return json({ error: "未检测到 ADMIN_PASSWORD Secret" }, 401);
        const ip = request.headers.get("CF-Connecting-IP") || "unknown", now = Date.now(), rec = loginFailMap.get(ip) || { count: 0, resetAt: now + 60000 };
        if (now > rec.resetAt) { rec.count = 0; rec.resetAt = now + 60000; }
        if (rec.count >= 6) return json({ error: "密码错误次数过多，请 1 分钟后再试" }, 429);
        const body = await request.json().catch(() => ({}));
        if (!safeEqual(String(body.password || "").trim(), String(env.ADMIN_PASSWORD).trim())) { rec.count++; loginFailMap.set(ip, rec); return json({ error: "后台密码不正确" }, 401); }
        loginFailMap.delete(ip);
        return json({ ok: true, token: await createAdminSessionToken(env) });
      }

      if (path.startsWith("/api/admin/")) {
        if (!(await checkAdmin(request, env))) return json({ error: env.ADMIN_PASSWORD ? "会话过期，请重新登录" : "未配置 ADMIN_PASSWORD Secret" }, 401);

        if (path === "/api/admin/benchmark" && request.method === "POST") {
          const body = await request.json().catch(() => ({}));
          if (body.action === "pick") return json({ songs: (await env.DB.prepare("SELECT id,title,artist,category FROM songs WHERE is_blocked=0 ORDER BY RANDOM() LIMIT ?").bind(Math.max(3, Math.min(12, Number(body.count || 8)))).all()).results || [] });
          const song = await env.DB.prepare("SELECT * FROM songs WHERE id = ?").bind(Number(body.songId || 0)).first();
          if (!song) return json({ error: "song not found" }, 404);
          const res = await resolvePlayUrl(song, "high", env, "", "", 0, true);
          recordSourceOutcomes(env, ctx, res.outcomes);
          return json({ ok: Boolean(res.url), song: { id: song.id, title: song.title, artist: song.artist }, hitSources: res.url ? [{ source: res.source, ms: 0 }] : [], debugSources: res.debugSources || [], sourceStats: runtimeCfgCache.sourceStats || {} }, 200, { "Cache-Control": "no-store" });
        }
        if (path === "/api/admin/source/stats/reset" && request.method === "POST") {
          await env.DB.prepare("INSERT INTO settings (key, value) VALUES ('source_stats', '{}') ON CONFLICT(key) DO UPDATE SET value='{}'").run();
          runtimeCfgCache.sourceStats = {}; return json({ ok: true });
        }
        if (path === "/api/admin/source/auto-rank" && request.method === "POST") {
          const cfg = await getRuntimeCfg(env), stats = cfg.sourceStats || {};
          const ranked = [...(cfg.sources || [])].sort((a, b) => (Number((stats[b.id] || {}).ema ?? 50) - Number((stats[a.id] || {}).ema ?? 50)));
          if (ranked.length) { await env.DB.batch(ranked.map((s, idx) => env.DB.prepare("UPDATE sources SET priority = ? WHERE id = ?").bind((idx + 1) * 10, s.id))); invalidateCfgCache(); }
          return json({ ok: true });
        }
        if (path === "/api/admin/stats" && request.method === "GET") {
          const [sCount, bCount, cCount, lCount, cats, srcs, charts, settingsRes, pendingRpt] = await Promise.all([
            env.DB.prepare("SELECT COUNT(*) AS c FROM songs WHERE is_blocked=0").first(),
            env.DB.prepare("SELECT COUNT(*) AS c FROM songs WHERE is_blocked=1").first(),
            env.DB.prepare("SELECT COUNT(*) AS c FROM charts").first(),
            env.DB.prepare("SELECT COUNT(*) AS c FROM songs WHERE is_blocked=0 AND length(lyric_lrc) > 10").first(),
            env.DB.prepare("SELECT category, COUNT(*) AS c FROM songs WHERE is_blocked=0 GROUP BY category ORDER BY c DESC").all(),
            env.DB.prepare("SELECT * FROM sources ORDER BY priority ASC").all(),
            env.DB.prepare("SELECT id,title,category,sort_order FROM charts ORDER BY sort_order ASC").all(),
            env.DB.prepare("SELECT key, value FROM settings WHERE key IN ('junk_words','sub_mode','player_debug','resolve_timeout_ms','source_stats','sync_enabled','sync_lrc_limit','sync_chart_max','last_sync_at','last_sync_summary','report_threshold')").all(),
            env.DB.prepare("SELECT COUNT(*) AS c FROM reports WHERE status = 'pending'").first().catch(() => ({ c: 0 })),
          ]);
          const kv = Object.fromEntries((settingsRes.results || []).map((r) => [r.key, r.value]));
          return json({
            stats: { songs: sCount?.c || 0, blocked: bCount?.c || 0, charts: cCount?.c || 0, lyrics: lCount?.c || 0, pendingReports: pendingRpt?.c || 0 },
            categories: cats.results || [], sources: srcs.results || [], sourceStats: parseSourceStats(kv.source_stats), charts: charts.results || [],
            junkWords: Object.prototype.hasOwnProperty.call(kv, "junk_words") ? kv.junk_words : DEFAULT_JUNK_WORDS.join(","),
            subMode: kv.sub_mode || "pure", playerDebug: kv.player_debug === "1",
            resolveTimeoutMs: Math.max(3000, Math.min(25000, Number(kv.resolve_timeout_ms || 12000) || 12000)),
            reportThreshold: Math.max(0, Math.min(10, Number(kv.report_threshold ?? 2))),
            syncConfig: { enabled: kv.sync_enabled !== "0", lrcLimit: Number(kv.sync_lrc_limit ?? 450), chartMax: Number(kv.sync_chart_max ?? 120), lastSyncAt: Number(kv.last_sync_at || 0), lastSyncSummary: kv.last_sync_summary || "暂无同步记录" },
            accessToken: String(env.ACCESS_TOKEN || "").trim(),
          });
        }
        if (path === "/api/admin/songs" && request.method === "GET") {
          const q = (url.searchParams.get("q") || "").trim(), cat = (url.searchParams.get("cat") || "").trim(), filter = url.searchParams.get("filter") || "all", sort = url.searchParams.get("sort") || "score", page = Math.max(1, Number(url.searchParams.get("page") || 1)), limit = 25, offset = (page - 1) * limit;
          const conds = [], params = [];
          if (q) { conds.push("(title LIKE ? OR artist LIKE ? OR album LIKE ?)"); params.push(`%${q}%`, `%${q}%`, `%${q}%`); }
          if (cat) { conds.push("category = ?"); params.push(cat); }
          if (filter === "active") conds.push("is_blocked = 0"); else if (filter === "blocked") conds.push("is_blocked = 1"); else if (filter === "no_lrc") conds.push("is_blocked = 0 AND length(lyric_lrc) <= 10"); else if (filter === "has_lrc") conds.push("is_blocked = 0 AND length(lyric_lrc) > 10");
          const where = conds.length ? "WHERE " + conds.join(" AND ") : "", orderBy = sort === "newest" ? "ORDER BY id DESC" : "ORDER BY score DESC, id DESC";
          const totalRow = await env.DB.prepare(`SELECT COUNT(*) AS c FROM songs ${where}`).bind(...params).first();
          const { results } = await env.DB.prepare(`SELECT id,title,artist,album,cover,duration,category,score,is_blocked,source_ids_json,length(lyric_lrc) AS lrc_len FROM songs ${where} ${orderBy} LIMIT ? OFFSET ?`).bind(...params, limit, offset).all();
          return json({ total: totalRow?.c || 0, page, limit, songs: results || [] });
        }
        if (path === "/api/admin/song" && request.method === "GET") { const song = await env.DB.prepare("SELECT * FROM songs WHERE id = ?").bind(Number(url.searchParams.get("id") || 0)).first(); return song ? json({ song }) : json({ error: "not found" }, 404); }
        if (path === "/api/admin/song/update" && request.method === "POST") {
          const b = await request.json(), id = Number(b.id), now = Math.floor(Date.now() / 1000);
          if (b.onlyLyric) await env.DB.prepare("UPDATE songs SET lyric_lrc=?, lyric_trans=?, updated_at=? WHERE id=?").bind(String(b.lyric_lrc || ""), String(b.lyric_trans || ""), now, id).run();
          else {
            let parsedIds; try { parsedIds = JSON.parse(String(b.source_ids_json || "{}")); if (!parsedIds || typeof parsedIds !== "object" || Array.isArray(parsedIds)) throw new Error(); } catch { return json({ error: "源 ID JSON 格式不合法" }, 400); }
            await env.DB.prepare("UPDATE songs SET title=?, artist=?, album=?, cover=?, category=?, score=?, source_ids_json=?, updated_at=? WHERE id=?").bind(String(b.title || "").trim(), String(b.artist || "").trim(), String(b.album || "").trim(), String(b.cover || "").trim(), String(b.category || "华语").trim(), Number(b.score || 300), JSON.stringify(parsedIds), now, id).run();
          }
          return json({ ok: true });
        }
        if (path === "/api/admin/song/delete" && request.method === "POST") { await env.DB.prepare("DELETE FROM songs WHERE id = ?").bind(Number((await request.json()).id)).run(); return json({ ok: true }); }
        if (path === "/api/admin/song/block" && request.method === "POST") { const b = await request.json(); await env.DB.prepare("UPDATE songs SET is_blocked = ? WHERE id = ?").bind(b.blocked ? 1 : 0, Number(b.id)).run(); return json({ ok: true }); }
        if (path === "/api/admin/song/reset-bili" && request.method === "POST") {
          const id = Number((await request.json()).id), song = await env.DB.prepare("SELECT source_ids_json FROM songs WHERE id = ?").bind(id).first();
          if (song) { const ids = JSON.parse(song.source_ids_json || "{}"); delete ids.bili; delete ids.gd_src; delete ids.gd_id; await env.DB.prepare("UPDATE songs SET source_ids_json = ? WHERE id = ?").bind(JSON.stringify(ids), id).run(); }
          return json({ ok: true });
        }
        if (path === "/api/admin/play" && request.method === "GET") {
          const song = await env.DB.prepare("SELECT * FROM songs WHERE id = ?").bind(Number(url.searchParams.get("id") || 0)).first();
          if (!song) return json({ error: "not found" }, 404);
          const resolved = await resolvePlayUrl(song, "high", env, url.searchParams.get("prefer") || "", "", 0, true);
          recordSourceOutcomes(env, ctx, resolved.outcomes);
          if (resolved.error) return json(resolved, 502);
          const needProxy = Boolean(resolved.needProxy || resolved.url.startsWith("http://")), stoken = await createStreamToken(resolved.url, env, 1800);
          return json({ ...resolved, needProxy, proxyUrl: `${url.origin}/api/stream?u=${encodeURIComponent(resolved.url)}&src=${encodeURIComponent(resolved.source || "")}&stoken=${encodeURIComponent(stoken)}` });
        }
        if (path === "/api/admin/lyric/fetch" && request.method === "POST") {
          const song = await env.DB.prepare("SELECT * FROM songs WHERE id = ?").bind(Number((await request.json()).id)).first();
          if (!song) return json({ error: "not found" }, 404);
          const ids = JSON.parse(song.source_ids_json || "{}"), neApi = (await getRuntimeCfg(env)).neApiUrl;
          return json(await fetchLiveLyric(ids.netease ? "netease" : ids.msr ? "msr" : "", ids.netease || ids.msr || "", song.title, song.artist, song.duration || 0, ids, [], [], neApi));
        }
        if (path === "/api/admin/lyrics/backfill" && request.method === "POST") {
          const afterId = Number((await request.json().catch(() => ({}))).afterId || 0), neApi = (await getRuntimeCfg(env)).neApiUrl;
          const { results: batch } = await env.DB.prepare("SELECT id,title,artist,duration,source_ids_json FROM songs WHERE is_blocked=0 AND length(lyric_lrc) <= 10 AND id > ? ORDER BY id ASC LIMIT 10").bind(afterId).all();
          if (!batch || !batch.length) return json({ done: true, processed: 0, updated: 0, lastId: afterId, logs: [] });
          let updated = 0, lastId = afterId; const logs = [], now = Math.floor(Date.now() / 1000);
          for (const s of batch) {
            lastId = s.id; const ids = JSON.parse(s.source_ids_json || "{}");
            if (Number(ids.lrc_blocked || 0) === 1) { logs.push(`- #${s.id} ${s.title} (已报停抓)`); continue; }
            const live = await fetchLiveLyric(ids.netease ? "netease" : ids.msr ? "msr" : "", ids.netease || ids.msr || "", s.title, s.artist, s.duration || 0, ids, Array.isArray(ids.bad_lrc_sources) ? ids.bad_lrc_sources : [], Array.isArray(ids.bad_lrc_fps) ? ids.bad_lrc_fps : [], neApi);
            if (live.lrc && live.lrc.length > 10) { ids.lrc_source = live.source || ""; await env.DB.prepare("UPDATE songs SET lyric_lrc=?, lyric_trans=?, source_ids_json=?, updated_at=? WHERE id=?").bind(live.lrc, live.trans, JSON.stringify(ids), now, s.id).run(); updated++; logs.push(`✓ #${s.id} ${s.title} (${live.source})`); }
            else logs.push(`- #${s.id} ${s.title} (未匹配)`);
          }
          return json({ done: batch.length < 10, processed: batch.length, updated, lastId, logs });
        }
        if (path === "/api/admin/import-playlist" && request.method === "POST") {
          const body = await request.json(), m = String(body.url || "").match(/(?:id=|playlist\/)(\d+)/) || String(body.url || "").trim().match(/^(\d{5,15})$/);
          if (!m) return json({ error: "无法识别网易云歌单 ID" }, 400);
          const pid = m[1], songCat = String(body.songCategory || "经典").trim(), chartCat = String(body.chartCategory || "经典金曲").trim(), neApi = (await getRuntimeCfg(env)).neApiUrl;
          const detail = await fetchNeteasePlaylistDetail(pid, 300, neApi);
          if (!detail?.songs?.length) return json({ error: "歌单抓取为空" }, 400);
          const now = Math.floor(Date.now() / 1000), tracks = detail.songs, normKeys = [], stmts = [];
          for (let i = 0; i < tracks.length; i++) {
            const t = tracks[i], score = Math.max(100, 900 - i * 4); normKeys.push(t.norm_key);
            stmts.push(env.DB.prepare(`INSERT INTO songs (norm_key,title,artist,album,cover,duration,category,tags,score,source_ids_json,updated_at) VALUES (?,?,?,?,?,?,?,?,?,?,?) ON CONFLICT(norm_key) DO UPDATE SET score=MAX(songs.score,excluded.score),source_ids_json=CASE WHEN songs.source_ids_json IN ('','{}') THEN excluded.source_ids_json ELSE songs.source_ids_json END,updated_at=excluded.updated_at`).bind(t.norm_key, t.title, t.artist, t.album, t.cover, t.duration, songCat, "", score, JSON.stringify({ netease: String(t.ext_id) }), now));
          }
          for (let i = 0; i < stmts.length; i += 40) await env.DB.batch(stmts.slice(i, i + 40));
          const songIds = [];
          for (let i = 0; i < normKeys.length; i += 60) {
            const chunk = normKeys.slice(i, i + 60), ph = chunk.map(() => "?").join(",");
            const { results } = await env.DB.prepare(`SELECT id,norm_key FROM songs WHERE norm_key IN (${ph})`).bind(...chunk).all();
            const map = new Map((results || []).map((r) => [r.norm_key, r.id]));
            for (const nk of chunk) if (map.has(nk)) songIds.push(map.get(nk));
          }
          const chartTitle = String(body.chartTitle || detail.title || "导入歌单").trim();
          await env.DB.prepare(`INSERT INTO charts (id,title,category,cover,description,song_ids_json,sort_order,updated_at) VALUES (?,?,?,?,?,?,?,?) ON CONFLICT(id) DO UPDATE SET title=excluded.title,category=excluded.category,cover=excluded.cover,song_ids_json=excluded.song_ids_json,updated_at=excluded.updated_at`).bind(`ne_${pid}`, chartTitle, chartCat, detail.cover, detail.description.slice(0, 120), JSON.stringify(songIds), 45, now).run();
          await purgeHomeCache(ctx);
          ctx.waitUntil(caches.default.delete(new Request(`${CACHE_PREFIX}/chart/${encodeURIComponent("ne_" + pid)}`)));
          return json({ ok: true, title: chartTitle, importedCount: songIds.length });
        }
        if (path === "/api/admin/chart/update" && request.method === "POST") { const b = await request.json(); await env.DB.prepare("UPDATE charts SET title=?, category=?, sort_order=? WHERE id=?").bind(String(b.title || "").trim(), String(b.category || "").trim(), Number(b.sort_order || 50), String(b.id)).run(); await purgeHomeCache(ctx); return json({ ok: true }); }
        if (path === "/api/admin/chart/delete" && request.method === "POST") { await env.DB.prepare("DELETE FROM charts WHERE id = ?").bind(String((await request.json()).id)).run(); await purgeHomeCache(ctx); return json({ ok: true }); }
        if (path === "/api/admin/settings" && request.method === "POST") {
          const b = await request.json().catch(() => ({})), pairs = [];
          if (b.junkWords !== undefined) pairs.push(["junk_words", String(b.junkWords || "")]);
          if (b.subMode !== undefined) pairs.push(["sub_mode", ["pure", "fusion", "turbo"].includes(b.subMode) ? b.subMode : "pure"]);
          if (b.playerDebug !== undefined) pairs.push(["player_debug", b.playerDebug ? "1" : "0"]);
          if (b.resolveTimeoutMs !== undefined) pairs.push(["resolve_timeout_ms", String(Math.max(3000, Math.min(25000, Number(b.resolveTimeoutMs) || 12000)))]);
          if (b.syncEnabled !== undefined) pairs.push(["sync_enabled", b.syncEnabled ? "1" : "0"]);
          if (b.syncLrcLimit !== undefined) pairs.push(["sync_lrc_limit", String(Math.max(0, Number(b.syncLrcLimit) || 0))]);
          if (b.syncChartMax !== undefined) pairs.push(["sync_chart_max", String(Math.max(10, Number(b.syncChartMax) || 120))]);
          if (b.reportThreshold !== undefined) pairs.push(["report_threshold", String(Math.max(0, Math.min(10, Math.floor(Number(b.reportThreshold) || 0))))]);
          if (pairs.length) { await env.DB.batch(pairs.map(([k, v]) => env.DB.prepare("INSERT INTO settings (key, value) VALUES (?, ?) ON CONFLICT(key) DO UPDATE SET value=excluded.value").bind(k, v))); invalidateCfgCache(); if (b.playerDebug !== undefined) await purgeHomeCache(ctx); }
          return json({ ok: true });
        }
        if (path === "/api/admin/source" && request.method === "POST") {
          const b = await request.json();
          await env.DB.prepare(`INSERT INTO sources (id, name, type, endpoint, priority, enabled, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?) ON CONFLICT(id) DO UPDATE SET name=excluded.name,type=excluded.type,endpoint=excluded.endpoint,priority=excluded.priority,enabled=excluded.enabled,updated_at=excluded.updated_at`).bind(String(b.id).trim(), String(b.name).trim(), b.type || "agg", String(b.endpoint || "").trim(), Number(b.priority || 50), b.enabled ? 1 : 0, Math.floor(Date.now() / 1000)).run();
          invalidateCfgCache(); return json({ ok: true });
        }
        if (path === "/api/admin/source/delete" && request.method === "POST") { await env.DB.prepare("DELETE FROM sources WHERE id = ?").bind(String((await request.json()).id)).run(); invalidateCfgCache(); return json({ ok: true }); }
        if (path === "/api/admin/source/test" && request.method === "POST") {
          const src = await env.DB.prepare("SELECT * FROM sources WHERE id = ?").bind((await request.json()).id).first();
          if (!src) return json({ error: "not found" }, 404);
          const t0 = Date.now(), cfg = await getRuntimeCfg(env), eps = resolveGdEndpoints(cfg);
          try {
            if (src.id === "gd_cn" || src.id === "gd_intl" || src.type === "agg") {
              const mc = src.id === "gd_cn" ? eps.cn : (src.id === "gd_intl" ? eps.intl : eps.dev);
              const hit = await gdSearchAndResolve(mc, src.id === "gd_cn" ? ["netease"] : ["joox", "netease"], { title: "吻别", artist: "张学友", duration: 306 }, "320", DEFAULT_JUNK_WORDS, [], 4500);
              return json({ ok: true, status: hit.source, ms: Date.now() - t0 });
            }
            const r = await fetchTimeout(src.type === "native" ? `${src.endpoint}/albums` : src.endpoint, { headers: { "User-Agent": UA } }, 4500);
            return json({ ok: r.ok, status: r.status, ms: Date.now() - t0 });
          } catch (e) { return json({ ok: false, error: e.message, ms: Date.now() - t0 }); }
        }
        if (path === "/api/admin/reports" && request.method === "GET") {
          const status = (url.searchParams.get("status") || "all").trim(), type = (url.searchParams.get("type") || "all").trim(), conds = [], params = [];
          if (status !== "all") { conds.push("status = ?"); params.push(status); } if (type !== "all") { conds.push("report_type = ?"); params.push(type); }
          const where = conds.length ? "WHERE " + conds.join(" AND ") : "";
          return json({ reports: (await env.DB.prepare(`SELECT * FROM reports ${where} ORDER BY updated_at DESC LIMIT 120`).bind(...params).all().catch(() => ({ results: [] }))).results || [] });
        }
        if (path === "/api/admin/report/action" && request.method === "POST") {
          const b = await request.json().catch(() => ({})), normKey = String(b.normKey || "").trim(), reportType = String(b.reportType || "").trim(), action = String(b.action || "").trim();
          if (!normKey || !["song", "lyric"].includes(reportType)) return json({ error: "参数无效" }, 400);
          const row = await env.DB.prepare("SELECT * FROM reports WHERE norm_key = ? AND report_type = ?").bind(normKey, reportType).first(), nowSec = Math.floor(Date.now() / 1000);
          if (action === "approve") { const res = await applyReportEffect(env, ctx, normKey, reportType, { title: row?.title || "", artist: row?.artist || "", reason: row?.reason || "", persist: true }); await env.DB.prepare("UPDATE reports SET status = 'active', updated_at = ? WHERE norm_key = ? AND report_type = ?").bind(nowSec, normKey, reportType).run(); return json({ ok: true, switched: Boolean(res?.switched), lyric_source: res?.lyric_source || "" }); }
          if (action === "restore" || action === "protect") { await revertReportEffect(env, normKey, reportType); await env.DB.prepare("DELETE FROM report_votes WHERE norm_key = ? AND report_type LIKE ?").bind(normKey, reportType === "lyric" ? "lyric%" : "song").run(); await env.DB.prepare("UPDATE reports SET status = ?, vote_count = 0, updated_at = ? WHERE norm_key = ? AND report_type = ?").bind(action === "protect" ? "protected" : "ignored", nowSec, normKey, reportType).run(); return json({ ok: true }); }
          if (action === "delete") { await env.DB.prepare("DELETE FROM report_votes WHERE norm_key = ? AND report_type LIKE ?").bind(normKey, reportType === "lyric" ? "lyric%" : "song").run(); await env.DB.prepare("DELETE FROM reports WHERE norm_key = ? AND report_type = ?").bind(normKey, reportType).run(); return json({ ok: true }); }
          return json({ error: "未知操作" }, 400);
        }
        return json({ error: "Unknown admin route" }, 404);
      }

      if (path === "/api/stream") {
        let target = url.searchParams.get("u") || "", src = url.searchParams.get("src") || "", stoken = url.searchParams.get("stoken") || "";
        const authorized = checkToken(request, env, pathToken) || (await checkAdmin(request, env)) || (await verifyStreamToken(target, stoken, env));
        if (!authorized) return json({ error: "Unauthorized" }, 401);
        const isDl = url.searchParams.get("dl") === "1";
        let fn = (url.searchParams.get("fn") || "music").replace(/[/\\?%*:|"<>]/g, "_").slice(0, 120);
        if (!isSafeExternalUrl(target)) return json({ error: "invalid stream url" }, 400);
        const fwdHeaders = new Headers({ "User-Agent": UA });
        if (src.includes("bili") || target.includes("bilivideo")) fwdHeaders.set("Referer", "https://www.bilibili.com/");
        const range = request.headers.get("Range"); if (range && !isDl) fwdHeaders.set("Range", range);
        let upstream = await fetch(target, { headers: fwdHeaders, redirect: "manual" });
        for (let hop = 0; hop < 3 && upstream.status >= 300 && upstream.status < 400; hop++) {
          const loc = upstream.headers.get("Location"); if (!loc) break;
          const nextUrl = new URL(loc, target).toString();
          if (!isSafeExternalUrl(nextUrl)) return json({ error: "unsafe redirect" }, 403);
          target = nextUrl; upstream = await fetch(target, { headers: fwdHeaders, redirect: "manual" });
        }
        const ct = (upstream.headers.get("content-type") || "").toLowerCase();
        if (!isAllowedStreamMime(ct, upstream.status)) return json({ error: "blocked non-audio response" }, 403);
        const outHeaders = new Headers();
        for (const h of ["content-type", "content-length", "content-range", "accept-ranges"]) { const v = upstream.headers.get(h); if (v) outHeaders.set(h, v); }
        outHeaders.set("Access-Control-Allow-Origin", "*"); outHeaders.set("Access-Control-Expose-Headers", "Content-Type, Content-Length, Content-Disposition"); outHeaders.set("X-Content-Type-Options", "nosniff");
        if (!outHeaders.has("accept-ranges")) outHeaders.set("Accept-Ranges", "bytes");
        if (isDl) { if (!/\.(mp3|flac|m4a|wav|ogg|aac)$/i.test(fn)) fn += extFromContentType(ct); outHeaders.set("Content-Disposition", "attachment; filename*=UTF-8''" + encodeURIComponent(fn)); }
        return new Response(upstream.body, { status: upstream.status, headers: outHeaders });
      }
      if (!checkToken(request, env, pathToken)) return json({ error: "Unauthorized" }, 401);

      if (path === "/api/diag") {
        const cfg = await getRuntimeCfg(env), eps = resolveGdEndpoints(cfg);
        const song = { title: "吻别", artist: "张学友", duration: 306 };
        const tests = [
          ["gd_cn_org", eps.cn ? gdSearchAndResolve(eps.cn, ["netease"], song, "320", DEFAULT_JUNK_WORDS, [], 4000) : Promise.reject(new Error("disabled"))],
          ["gd_intl_xyz", eps.intl ? gdSearchAndResolve(eps.intl, ["joox", "kuwo", "netease"], song, "320", DEFAULT_JUNK_WORDS, [], 4500) : Promise.reject(new Error("disabled"))],
          ["gd_dev_api", eps.dev ? gdSearchAndResolve(eps.dev, ["joox", "netease"], song, "320", DEFAULT_JUNK_WORDS, [], 4500) : Promise.reject(new Error("disabled"))],
          ["msr_official", fetchTimeout("https://monster-siren.hypergryph.com/api/albums", {}, 4000).then((r) => ({ source: "msr:" + r.status }))],
        ];
        const report = await Promise.all(tests.map(async ([name, p]) => {
          const t0 = Date.now();
          try { const r = await p; return { name, ok: true, ms: Date.now() - t0, source: r.source }; }
          catch (e) { return { name, ok: false, ms: Date.now() - t0, error: e.message }; }
        }));
        return json({ report, vercelNeteaseConfigured: Boolean(cfg.neApiUrl) });
      }

      if (path === "/api/sources-status") {
        const cfg = await getRuntimeCfg(env), srcMap = new Map((cfg.sources || []).map((s) => [s.id, Number(s.enabled) === 1]));
        const enabled = {}; for (const id of ["msr", "gd_cn", "gd_intl", "gdstudio", "netease_api"]) enabled[id] = srcMap.has(id) ? srcMap.get(id) : true;
        return json({ enabled }, 200, { "Cache-Control": "no-store" });
      }

      if (path === "/api/home") {
        const [dbgRow, isAdm] = await Promise.all([env.DB.prepare("SELECT value FROM settings WHERE key = 'player_debug'").first().catch(() => null), checkAdmin(request, env)]);
        const chartsResp = await withEdgeCache(ctx, "/home_charts", 600, async () => json({ charts: ((await env.DB.prepare("SELECT id, title, category, cover, description FROM charts ORDER BY sort_order ASC").all()).results || []).map((c) => ({ ...c, cover: httpsCover(c.cover) })) }));
        const chartsData = await chartsResp.json();
        return json({ charts: chartsData.charts || [], artists: PRESET_ARTISTS, sheetTags: SHEET_TAGS, radioStations: RADIO_STATIONS, playerDebug: Boolean((dbgRow?.value === "1") || isAdm) }, 200, { "Cache-Control": "private, no-store" });
      }

      if (path === "/api/radio") {
        const payload = request.method === "POST" ? await request.json().catch(() => ({})) : { mode: url.searchParams.get("mode") || "quiet", artists: (url.searchParams.get("artists") || "").split(",").filter(Boolean), ids: (url.searchParams.get("ids") || "").split(",").filter(Boolean), cats: (url.searchParams.get("cats") || "").split(",").filter(Boolean), exclude: (url.searchParams.get("exclude") || "").split(",").filter(Boolean), needSheets: url.searchParams.get("needSheets") === "1" };
        return json(await handleRadioRequest(payload, env, ctx));
      }

      if (path === "/api/chart") {
        const id = url.searchParams.get("id"); if (!id) return json({ error: "missing id" }, 400);
        return withEdgeCache(ctx, `/chart/${encodeURIComponent(id)}`, 600, async (ttl) => {
          const chart = await env.DB.prepare("SELECT * FROM charts WHERE id = ?").bind(id).first(); if (!chart) return json({ error: "chart not found" }, 404);
          const ids = JSON.parse(chart.song_ids_json || "[]").slice(0, 160); if (!ids.length) return json({ chart, songs: [] });
          const map = new Map();
          for (let i = 0; i < ids.length; i += 80) {
            const chunk = ids.slice(i, i + 80), ph = chunk.map(() => "?").join(",");
            for (const s of (await env.DB.prepare(`SELECT id,norm_key,title,artist,album,cover,duration,category,source_ids_json FROM songs WHERE is_blocked=0 AND id IN (${ph})`).bind(...chunk).all()).results || []) map.set(s.id, { ...s, cover: httpsCover(s.cover) });
          }
          return json({ chart: { id: chart.id, title: chart.title, cover: httpsCover(chart.cover), description: chart.description }, songs: ids.map((sid) => map.get(sid)).filter(Boolean) }, 200, { "Cache-Control": `public, max-age=${ttl}` });
        });
      }

      if (path === "/api/artists") {
        const q = (url.searchParams.get("q") || "").trim(), page = Math.max(1, Number(url.searchParams.get("page") || 1));
        if (!q) return json({ artists: PRESET_ARTISTS.map((a, idx) => ({ id: "preset_" + idx, name: a.name, tag: a.tag, cat: a.cat })), hasMore: false });
        const neApi = (await getRuntimeCfg(env)).neApiUrl;
        return withEdgeCache(ctx, `/artists/${encodeURIComponent(q)}/${page}`, 900, async (ttl) => {
          const artists = await liveSearchArtists(q, 20, page, neApi);
          return json({ artists, hasMore: artists.length >= 20 }, 200, artists.length ? { "Cache-Control": `public, max-age=${ttl}` } : { "X-Skip-Cache": "1" });
        });
      }

      if (path === "/api/artist") {
        const name = (url.searchParams.get("name") || "").trim(), requestedId = (url.searchParams.get("id") || "").trim(), page = Math.max(1, Number(url.searchParams.get("page") || 1));
        const offsetValue = url.searchParams.get("offset"), requestedOffset = offsetValue === null ? (page - 1) * 50 : Math.max(0, Number(offsetValue) || 0);
        const wantDebug = url.searchParams.get("debug") === "1";
        if (!name && !requestedId) return json({ songs: [], albums: [], hasMore: false });
        const cfg = await getRuntimeCfg(env), debugAllowed = wantDebug && (await isDebugAllowed(request, env, cfg)), eps = resolveGdEndpoints(cfg);

        const computeArtist = async (ttl) => {
          const debugLog = debugAllowed ? [] : null;
          if (page === 1) {
            let localRows = name ? ((await env.DB.prepare("SELECT id,norm_key,title,artist,album,cover,duration,category,source_ids_json FROM songs WHERE is_blocked = 0 AND artist LIKE ? ORDER BY score DESC LIMIT 50").bind(`%${name}%`).all()).results || []).map((r) => ({ ...r, cover: httpsCover(r.cover) })) : [];
            const seen = new Set(localRows.map((r) => r.norm_key));
            const official = await fetchOfficialArtistData(name, /^\d+$/.test(requestedId) ? requestedId : "", cfg.junkWords, debugLog, cfg.neApiUrl);
            const mergedSongs = [...localRows];
            for (const s of official.songs) if (!seen.has(s.norm_key)) { seen.add(s.norm_key); mergedSongs.push(s); }
            let albums = official.albums;
            if (name && albums.length < 5) {
              const liveAlbs = await liveSearchAlbums(name, 20, 1, cfg.neApiUrl).catch(() => []), albSeen = new Set(albums.map((a) => String(a.id)));
              for (const a of liveAlbs) if (!albSeen.has(String(a.id))) { albSeen.add(String(a.id)); albums.push(a); }
            }
            const pagingArtistId = String(official.artistId || (/^\d+$/.test(requestedId) ? requestedId : ""));
            const initialPage = pagingArtistId ? await fetchNeteaseArtistSongsPage(pagingArtistId, 0, 50, name, debugLog, cfg.neApiUrl).catch(() => null) : null;
            if (initialPage?.ok) for (const s of initialPage.songs || []) if (!seen.has(s.norm_key)) { seen.add(s.norm_key); mergedSongs.push(s); }
            let liveSongs = [], gdSongs = [];
            if ((!initialPage?.ok || mergedSongs.length < 20) && name) {
              liveSongs = await liveSearchSongs(name, 40, 1, cfg.junkWords, 0, debugLog, cfg.neApiUrl).catch(() => []);
              for (const s of liveSongs) if (artistIdentityMatches(s.artist, name) && !seen.has(s.norm_key)) { seen.add(s.norm_key); mergedSongs.push(s); }
              if (mergedSongs.length < 10) {
                gdSongs = (await liveSearchGdSongsWithMeta(name, 20, 1, cfg.junkWords, name, debugLog, eps, true).catch(() => ({ songs: [] }))).songs;
                for (const s of gdSongs) if (!seen.has(s.norm_key)) { seen.add(s.norm_key); mergedSongs.push(s); }
              }
            }
            const visibleSongs = await filterBlockedSongs(env, mergedSongs);
            const okCache = albums.length > 0 && visibleSongs.length >= 15;
            return json({ artist: name || official.artistName, artistId: pagingArtistId, page, nextOffset: initialPage?.ok ? Number(initialPage.nextOffset || 0) : liveSongs.length, hasMore: Boolean((initialPage?.ok && initialPage.hasMore) || liveSongs.length >= 35), songs: visibleSongs, albums, ...(debugLog ? { _debug: debugLog } : {}) }, 200, (okCache && !debugLog) ? { "Cache-Control": `public, max-age=${ttl}` } : { "X-Skip-Cache": "1", "Cache-Control": "no-store" });
          }
          let artistId = /^\d+$/.test(requestedId) ? requestedId : (name ? (await resolveNeteaseArtistId(name, debugLog, cfg.neApiUrl)).id : "");
          let pageData = artistId ? await fetchNeteaseArtistSongsPage(artistId, requestedOffset, 50, name, debugLog, cfg.neApiUrl) : { songs: [], hasMore: false, nextOffset: requestedOffset, ok: false };
          if (!pageData.ok || !pageData.songs.length) {
            const live = await liveSearchSongs(name, 40, page, cfg.junkWords, requestedOffset, debugLog, cfg.neApiUrl).catch(() => []);
            const batch = live.filter((s) => artistIdentityMatches(s.artist, name));
            pageData = { songs: batch, hasMore: live.length >= 35, nextOffset: requestedOffset + live.length };
          }
          const songs = await filterBlockedSongs(env, pageData.songs || []);
          return json({ artist: name, artistId, page, nextOffset: pageData.nextOffset, hasMore: Boolean(pageData.hasMore && songs.length), songs, albums: [], ...(debugLog ? { _debug: debugLog } : {}) }, 200, (songs.length && !debugLog) ? { "Cache-Control": `public, max-age=${ttl}` } : { "X-Skip-Cache": "1", "Cache-Control": "no-store" });
        };
        return debugAllowed ? computeArtist(0) : withEdgeCache(ctx, `/artist/${encodeURIComponent(requestedId || name)}/${page}/${requestedOffset}`, 600, computeArtist);
      }

      if (path === "/api/sheets") {
        const q = (url.searchParams.get("q") || "").trim(), cat = (url.searchParams.get("cat") || "").trim(), page = Math.max(1, Number(url.searchParams.get("page") || 1)), neApi = (await getRuntimeCfg(env)).neApiUrl;
        return withEdgeCache(ctx, `/sheets/${encodeURIComponent(q)}/${encodeURIComponent(cat)}/${page}`, 600, async (ttl) => {
          const sheets = q ? await liveSearchSheets(q, 24, page, neApi) : await fetchRecommendSheets(cat || "全部", 24, page, neApi);
          return json({ sheets, hasMore: sheets.length >= 20 }, 200, sheets.length ? { "Cache-Control": `public, max-age=${ttl}` } : { "X-Skip-Cache": "1" });
        });
      }
      if (path === "/api/sheet") {
        const rawId = (url.searchParams.get("id") || "").trim(); if (!rawId) return json({ error: "missing id" }, 400);
        const nid = rawId.replace(/^ne_/, ""), neApi = (await getRuntimeCfg(env)).neApiUrl;
        return withEdgeCache(ctx, `/sheet/${encodeURIComponent(nid)}`, 900, async (ttl) => {
          const detail = await fetchNeteasePlaylistDetail(nid, 300, neApi); if (!detail) return json({ error: "sheet not found" }, 404);
          return json({ sheet: { id: detail.id, title: detail.title, artist: detail.artist, cover: detail.cover, description: detail.description }, songs: detail.songs }, 200, { "Cache-Control": `public, max-age=${ttl}` });
        });
      }
      if (path === "/api/import-sheet") {
        let inputUrl = url.searchParams.get("url") || ""; if (request.method === "POST") inputUrl = (await request.json().catch(() => ({}))).url || inputUrl;
        const imported = await importExternalPlaylist(inputUrl, env);
        return (!imported || !imported.songs?.length) ? json({ error: "未能识别该歌单，支持网易云、QQ音乐、汽水音乐或 Music Hub 分享链接" }, 400) : json(imported);
      }
      if (path === "/api/share" && request.method === "POST") {
        const body = await request.json().catch(() => ({})), title = String(body.title || "我的歌单").trim().slice(0, 60), songs = Array.isArray(body.songs) ? body.songs.slice(0, 1000) : [];
        if (!songs.length) return json({ error: "空歌单无法分享" }, 400);
        const slim = songs.map((s) => ({ id: Number(s.id || 0), norm_key: String(s.norm_key || makeNormKey(s.title, s.artist)).slice(0, 120), title: String(s.title || "").slice(0, 120), artist: String(s.artist || "").slice(0, 120), album: String(s.album || "").slice(0, 120), cover: httpsCover(String(s.cover || "").slice(0, 400)), duration: Math.max(0, Math.min(7200, Number(s.duration || 0))), ext_source: String(s.ext_source || "").slice(0, 20), ext_id: String(s.ext_id || "").slice(0, 64) }));
        const sid = crypto.randomUUID().replace(/-/g, "").slice(0, 12);
        await env.DB.prepare("INSERT INTO shares (id, title, description, songs_json, created_at) VALUES (?, ?, ?, ?, ?)").bind(sid, title, String(body.description || "Music Hub 用户分享歌单").slice(0, 120), JSON.stringify(slim), Math.floor(Date.now() / 1000)).run();
        const tok = String(env.ACCESS_TOKEN || "").trim();
        return json({ ok: true, id: sid, shareUrl: `${url.origin}/player?share=${sid}${tok ? `&token=${encodeURIComponent(tok)}` : ""}` });
      }
      if (path === "/api/share" && request.method === "GET") {
        const sid = (url.searchParams.get("id") || "").trim(); if (!sid) return json({ error: "missing id" }, 400);
        const row = await env.DB.prepare("SELECT * FROM shares WHERE id = ?").bind(sid).first();
        return row ? json({ id: row.id, title: row.title, description: row.description, songs: JSON.parse(row.songs_json || "[]") }) : json({ error: "分享歌单不存在" }, 404);
      }
      if (path === "/api/albums") {
        const q = (url.searchParams.get("q") || "华语经典").trim(), page = Math.max(1, Number(url.searchParams.get("page") || 1)), neApi = (await getRuntimeCfg(env)).neApiUrl;
        return withEdgeCache(ctx, `/albums/${encodeURIComponent(q)}/${page}`, 900, async (ttl) => {
          const albums = await liveSearchAlbums(q, 24, page, neApi);
          return json({ albums, hasMore: albums.length >= 20 }, 200, albums.length ? { "Cache-Control": `public, max-age=${ttl}` } : { "X-Skip-Cache": "1" });
        });
      }
      if (path === "/api/album") {
        const id = (url.searchParams.get("id") || "").trim(); if (!id) return json({ error: "missing id" }, 400);
        const neApi = (await getRuntimeCfg(env)).neApiUrl;
        return withEdgeCache(ctx, `/album/${encodeURIComponent(id)}`, 1800, async (ttl) => {
          const d = await fetchNeJson(neApi, `/album?id=${id}`, `https://music.163.com/api/v1/album/${id}`, {}, 5000).catch(() => ({}));
          const alb = d?.album || {}, songs = (d?.songs || []).map((s) => {
            const artists = (s.ar || s.artists || []).map((a) => a.name).filter(Boolean).join(" / ") || alb.artist?.name || "未知歌手";
            return { id: 0, norm_key: makeNormKey(s.name, artists), title: s.name, artist: artists, album: alb.name || "", cover: httpsCover(alb.picUrl || s.al?.picUrl || ""), duration: Math.round((s.dt || s.duration || 0) / 1000), category: "专辑", ext_source: "netease", ext_id: String(s.id) };
          });
          return json({ album: { id, title: alb.name || "", cover: httpsCover(alb.picUrl || ""), artist: alb.artist?.name || "", description: (alb.description || "").slice(0, 120) }, songs }, 200, songs.length ? { "Cache-Control": `public, max-age=${ttl}` } : { "X-Skip-Cache": "1" });
        });
      }

      // 搜歌：0~1.5s 国内(D1 + Vercel/网易 + GD国内) 优先，1.5s内无有效结果再走 GD 国际版
      if (path === "/api/search") {
        const q = (url.searchParams.get("q") || "").trim(), page = Math.max(1, Number(url.searchParams.get("page") || 1)), wantDebug = url.searchParams.get("debug") === "1";
        if (!q) return json({ songs: [] });
        const cfg = await getRuntimeCfg(env), debugAllowed = wantDebug && (await isDebugAllowed(request, env, cfg)), eps = resolveGdEndpoints(cfg);

        const runSearch = async (ttl) => {
          const debugLog = debugAllowed ? [] : null;
          let localRows = [];
          if (page === 1) {
            const tokens = q.split(/\s+/).map((t) => t.replace(/"/g, "").trim()).filter(Boolean);
            if (tokens.length && tokens.every((t) => t.length >= 3)) localRows = ((await env.DB.prepare(`SELECT s.id,s.norm_key,s.title,s.artist,s.album,s.cover,s.duration,s.category,s.source_ids_json FROM songs_fts f JOIN songs s ON s.id = f.rowid WHERE songs_fts MATCH ? AND s.is_blocked = 0 ORDER BY s.score DESC LIMIT 30`).bind(tokens.map((t) => `"${t}"`).join(" ")).all()).results || []).map((r) => ({ ...r, cover: httpsCover(r.cover) }));
            if (!localRows.length && tokens.length) {
              const likeConds = tokens.map(() => "(title LIKE ? OR artist LIKE ? OR album LIKE ?)").join(" AND ");
              localRows = ((await env.DB.prepare(`SELECT id,norm_key,title,artist,album,cover,duration,category,source_ids_json FROM songs WHERE is_blocked = 0 AND ${likeConds} ORDER BY score DESC LIMIT 25`).bind(...tokens.flatMap((t) => [`%${t}%`, `%${t}%`, `%${t}%`])).all()).results || []).map((r) => ({ ...r, cover: httpsCover(r.cover) }));
            }
          }
          const merged = localRows.filter((r) => !hasBadVariantMeta(r.title, r.artist, r.album, q) && !isJunkTitle(r.title, q, cfg.junkWords, r.artist, r.album));
          const seen = new Set(merged.map((r) => r.norm_key));

          // Phase 1 (0 ~ 1.5s): 优先走国内网易云 / Vercel 网易云（0 GD额度消耗）
          const neSongs = await raceWithDeadline(liveSearchSongs(q, 35, page, cfg.junkWords, null, debugLog, cfg.neApiUrl), 1500).catch(() => []);
          for (const item of neSongs) if (!seen.has(item.norm_key)) { seen.add(item.norm_key); merged.push(item); }

          // 若 1.5s 内国内搜出不足 5 首，才开启 GD 海外国际版补全（严格省配额）
          let gdRaw = 0;
          if (merged.length < 5) {
            if (debugLog) debugLog.push("search:cn<5->gd_intl");
            const gdMeta = await liveSearchGdSongsWithMeta(q, 25, page, cfg.junkWords, "", debugLog, eps, true).catch(() => ({ songs: [], rawCount: 0 }));
            gdRaw = gdMeta.rawCount;
            for (const item of gdMeta.songs) if (!seen.has(item.norm_key)) { seen.add(item.norm_key); merged.push(item); }
          }
          const visibleMerged = await filterBlockedSongs(env, merged);
          const headers = (visibleMerged.length && !debugLog) ? { "Cache-Control": `public, max-age=${ttl}` } : { "X-Skip-Cache": "1", "Cache-Control": "no-store" };
          return json({ page, hasMore: neSongs.length >= 25 || gdRaw >= 20, songs: visibleMerged, ...(debugLog ? { _debug: debugLog } : {}) }, 200, headers);
        };
        return debugAllowed ? runSearch(0) : withEdgeCache(ctx, `/search/${encodeURIComponent(q)}/${page}`, 300, runSearch);
      }

      if (path === "/api/lyrics/search") {
        const q = (url.searchParams.get("q") || "").trim(), page = Math.max(1, Number(url.searchParams.get("page") || 1)), src = (url.searchParams.get("source") || "all").trim().toLowerCase(), neApi = (await getRuntimeCfg(env)).neApiUrl;
        if (!q) return json({ items: [], hasMore: false });
        return withEdgeCache(ctx, `/lrc_search/${encodeURIComponent(src)}/${encodeURIComponent(q)}/${page}`, 300, async (ttl) => {
          const res = await searchLyricsCandidates(q, page, src, neApi);
          return json(res, 200, res.items.length ? { "Cache-Control": `public, max-age=${ttl}` } : { "X-Skip-Cache": "1" });
        });
      }
      if (path === "/api/lyrics/get") {
        const src = (url.searchParams.get("source") || "").trim(), lid = (url.searchParams.get("id") || "").trim(), neApi = (await getRuntimeCfg(env)).neApiUrl;
        const res = await fetchSpecificLyric(src, lid, neApi); if (res.rawLrc) return json(res);
        const title = (url.searchParams.get("title") || "").trim(), artist = (url.searchParams.get("artist") || "").trim();
        if (title) { const live = await fetchLiveLyric(src, lid, title, artist, 0, {}, [], [], neApi); return json({ rawLrc: live.lrc || "", translation: live.trans || "", source: live.source || "" }); }
        return json({ rawLrc: "", translation: "" });
      }

      if (path === "/api/song") {
        const rawId = url.searchParams.get("id") || "", extSrc = (url.searchParams.get("ext_source") || "").trim().toLowerCase(), extId = (url.searchParams.get("ext_id") || "").trim();
        let id = /^\d+$/.test(rawId) ? Number(rawId) : 0;
        const title = (url.searchParams.get("title") || "").trim(), artist = (url.searchParams.get("artist") || "").trim(), neApi = (await getRuntimeCfg(env)).neApiUrl;
        let song = id > 0 ? await env.DB.prepare("SELECT * FROM songs WHERE id = ?").bind(id).first() : null;
        if (!song && title) {
          const nk = makeNormKey(title, artist);
          song = await env.DB.prepare("SELECT * FROM songs WHERE norm_key = ?").bind(nk).first();
          if (!song) {
            const initIds = extSrc && extId ? JSON.stringify({ [extSrc]: extId }) : "{}";
            await env.DB.prepare("INSERT INTO songs (norm_key,title,artist,album,cover,duration,category,tags,score,source_ids_json,updated_at) VALUES (?,?,?,?,?,?,?,?,?,?,?) ON CONFLICT(norm_key) DO NOTHING").bind(nk, title, artist || "未知歌手", url.searchParams.get("album") || "", url.searchParams.get("cover") || "", Number(url.searchParams.get("duration") || 0), "点播收藏", "", 300, initIds, Math.floor(Date.now() / 1000)).run();
            song = await env.DB.prepare("SELECT * FROM songs WHERE norm_key = ?").bind(nk).first();
          }
          if (song) id = song.id;
        }
        if (song) {
          if (Number(song.is_blocked) === 1) return json({ song: { id: song.id, norm_key: song.norm_key, title: song.title, artist: song.artist, is_blocked: 1, lyric_lrc: "", lyric_trans: "", lyric_source: "song_blocked" } });
          const nowSec = Math.floor(Date.now() / 1000); ctx.waitUntil(maybeCleanupExpiredLyrics(env));
          const ids = JSON.parse(song.source_ids_json || "{}");
          if (Number(ids.lrc_blocked || 0) === 1) return json({ song: { ...song, lyric_lrc: "", lyric_trans: "", cover: httpsCover(song.cover), lyric_source: "reported_blocked" } });
          if (song.lyric_lrc && song.lyric_lrc.trim().length > 10) return json({ song: { ...song, cover: httpsCover(song.cover), lyric_source: "d1_cache", lyric_origin: ids.lrc_source || "" } });
          const live = await fetchLiveLyric(extSrc || (ids.netease ? "netease" : ids.msr ? "msr" : ""), extId || ids.netease || ids.msr || "", song.title || title, song.artist || artist, song.duration || Number(url.searchParams.get("duration") || 0), ids, Array.isArray(ids.bad_lrc_sources) ? ids.bad_lrc_sources : [], Array.isArray(ids.bad_lrc_fps) ? ids.bad_lrc_fps : [], neApi);
          if (live.lrc && live.lrc.length > 10) {
            song.lyric_lrc = live.lrc; song.lyric_trans = live.trans; ids.lrc_source = live.source || ""; delete ids.lrc_blocked;
            ctx.waitUntil(env.DB.prepare("UPDATE songs SET lyric_lrc = ?, lyric_trans = ?, source_ids_json = ?, updated_at = ? WHERE id = ?").bind(live.lrc, live.trans || "", JSON.stringify(ids), nowSec, song.id).run());
          }
          return json({ song: { ...song, cover: httpsCover(song.cover), lyric_source: live.source || "" } });
        }
        const live = await fetchLiveLyric(extSrc, extId, title, artist, Number(url.searchParams.get("duration") || 0), {}, [], [], neApi);
        return json({ song: { id: 0, lyric_lrc: live.lrc, lyric_trans: live.trans, lyric_source: live.source || "" } });
      }

      if (path === "/api/report" && request.method === "POST") {
        const ip = request.headers.get("CF-Connecting-IP") || "unknown", rateErr = checkReportRateLimit(ip);
        if (rateErr) return json({ error: rateErr }, 429);
        const body = await request.json().catch(() => ({})), reportType = String(body.reportType || "").trim();
        if (!["song", "lyric"].includes(reportType)) return json({ error: "不支持的报错类型" }, 400);
        const songId = /^\d+$/.test(String(body.songId || "")) ? Number(body.songId) : 0;
        let title = String(body.title || "").trim().slice(0, 120), artist = String(body.artist || "").trim().slice(0, 120);
        const extSource = String(body.ext_source || "").trim().toLowerCase().slice(0, 20), extId = String(body.ext_id || "").trim().slice(0, 64), badLrcSource = String(body.badLrcSource || "").trim().slice(0, 40);
        let songRow = songId > 0 ? await env.DB.prepare("SELECT * FROM songs WHERE id = ?").bind(songId).first() : null;
        if (songRow) { title = songRow.title; artist = songRow.artist; } if (!title) return json({ error: "缺少歌曲信息" }, 400);
        const normKey = songRow?.norm_key || String(body.norm_key || "").trim() || makeNormKey(title, artist);
        const existing = await env.DB.prepare("SELECT * FROM reports WHERE norm_key = ? AND report_type = ?").bind(normKey, reportType).first();
        if (existing?.status === "protected") return json({ ok: true, protected: true, effective: false, message: "该条目已受管理员保护" });
        const secret = String(env.ADMIN_PASSWORD || env.ACCESS_TOKEN || "mh_rpt_salt").trim(), reporterHash = (await hmacSha256Hex("mh_rpt_v1:" + secret, `${ip}|${(request.headers.get("User-Agent") || "").slice(0, 48)}`)).slice(0, 16);
        const voteKey = reportType === "lyric" ? ("lyric:" + (badLrcSource || "d1")) : "song";
        if (await env.DB.prepare("SELECT 1 FROM report_votes WHERE norm_key = ? AND report_type = ? AND reporter_hash = ?").bind(normKey, voteKey, reporterHash).first()) return json({ ok: true, duplicate: true, effective: false, count: existing?.vote_count || 1, message: "你已提交过报错，无需重复点击" });
        const nowSec = Math.floor(Date.now() / 1000);
        await env.DB.prepare("INSERT INTO report_votes (norm_key, report_type, reporter_hash, created_at) VALUES (?, ?, ?, ?) ON CONFLICT DO NOTHING").bind(normKey, voteKey, reporterHash, nowSec).run();
        const newCount = Number(existing?.vote_count || 0) + 1, threshold = await getReportThreshold(env), shouldActivate = (await checkAdmin(request, env)) || (threshold > 0 && newCount >= threshold), newStatus = shouldActivate ? "active" : "pending";
        const effectRes = await applyReportEffect(env, ctx, normKey, reportType, { title, artist, album: String(body.album || "").slice(0, 120), cover: String(body.cover || "").slice(0, 400), duration: Number(body.duration || 0), extSource, extId, badLrcSource, reason: String(body.reason || "").slice(0, 60), persist: shouldActivate });
        await env.DB.prepare(`INSERT INTO reports (norm_key, report_type, song_id, title, artist, reason, note, vote_count, status, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?) ON CONFLICT(norm_key, report_type) DO UPDATE SET song_id = CASE WHEN excluded.song_id > 0 THEN excluded.song_id ELSE reports.song_id END, reason = CASE WHEN excluded.reason != '' THEN excluded.reason ELSE reports.reason END, note = CASE WHEN excluded.note != '' THEN excluded.note ELSE reports.note END, vote_count = excluded.vote_count, status = excluded.status, updated_at = excluded.updated_at`).bind(normKey, reportType, effectRes?.song?.id || songRow?.id || songId || 0, title, artist, String(body.reason || "").slice(0, 60), String(body.note || "").slice(0, 180), newCount, newStatus, nowSec).run();
        if (reportType === "lyric") return json({ ok: true, effective: shouldActivate, switched: Boolean(effectRes.switched), lyric_lrc: effectRes.lyric_lrc || "", lyric_trans: effectRes.lyric_trans || "", lyric_source: effectRes.lyric_source || "", count: newCount, threshold, status: newStatus, message: effectRes.switched ? `已切换为「${effectRes.lyric_source}」版歌词` : "暂未找到其他版本歌词" });
        return json({ ok: true, effective: shouldActivate, count: newCount, threshold, status: newStatus, message: shouldActivate ? "报错已生效，后续不再抓取该歌曲" : `已记录报错 (${newCount}/${threshold || "审核"})` });
      }

      if (path === "/api/play") {
        const rawId = url.searchParams.get("id") || ""; let id = /^\d+$/.test(rawId) ? Number(rawId) : 0;
        const quality = url.searchParams.get("q") || "high", prefer = url.searchParams.get("prefer") || "", skip = url.searchParams.get("skip") || "", force = url.searchParams.get("force") === "1";
        const wantDebug = url.searchParams.get("debug") === "1", incomingSource = (url.searchParams.get("ext_source") || "").trim().toLowerCase(), incomingExtId = (url.searchParams.get("ext_id") || "").trim();
        let song = id > 0 ? await env.DB.prepare("SELECT * FROM songs WHERE id = ?").bind(id).first() : null;
        if (!song && id === 0) {
          const title = (url.searchParams.get("title") || "").trim(), artist = (url.searchParams.get("artist") || "").trim();
          if (!title) return json({ error: "invalid song" }, 400);
          const nk = makeNormKey(title, artist);
          song = await env.DB.prepare("SELECT * FROM songs WHERE norm_key = ?").bind(nk).first();
          if (!song) {
            await env.DB.prepare("INSERT INTO songs (norm_key,title,artist,album,cover,duration,category,tags,score,source_ids_json,updated_at) VALUES (?,?,?,?,?,?,?,?,?,?,?) ON CONFLICT(norm_key) DO NOTHING").bind(nk, title, artist || "未知歌手", url.searchParams.get("album") || "", url.searchParams.get("cover") || "", Number(url.searchParams.get("duration") || 0), "点播收藏", "", 300, JSON.stringify(incomingSource && incomingExtId ? { [incomingSource]: incomingExtId } : {}), Math.floor(Date.now() / 1000)).run();
            song = await env.DB.prepare("SELECT * FROM songs WHERE norm_key = ?").bind(nk).first();
          }
          if (song) id = song.id;
        }
        if (!song) return json({ error: "not found" }, 404);
        if (Number(song.is_blocked) === 1) return json({ error: "该歌曲已被屏蔽或报错停抓" }, 403);

        const cfg = await getRuntimeCfg(env), debugAllowed = wantDebug && (await isDebugAllowed(request, env, cfg));
        const cache = caches.default, cacheKey = new Request(`${CACHE_PREFIX}/play/${id}/${quality}/${prefer || "auto"}/${skip || "none"}`);
        let resolved = null;
        if (!force && !debugAllowed) { const cached = await cache.match(cacheKey); if (cached) resolved = await cached.json().catch(() => null); }
        if (!resolved) {
          resolved = await resolvePlayUrl(song, quality, env, prefer, skip, 0, debugAllowed);
          recordSourceOutcomes(env, ctx, resolved.outcomes);
          if (resolved.error) return json(debugAllowed ? resolved : { error: resolved.error, tier: resolved.tier, trace: resolved.trace }, 502);
          // 将成功命中的 GD 源 ID 存回 D1，下次点播只花 1 次 types=url 请求！
          if (resolved.gdSrc && resolved.gdId) {
            const ids = JSON.parse(song.source_ids_json || "{}");
            if (ids.gd_src !== resolved.gdSrc || ids.gd_id !== resolved.gdId) {
              ids.gd_src = resolved.gdSrc; ids.gd_id = resolved.gdId;
              ctx.waitUntil(env.DB.prepare("UPDATE songs SET source_ids_json = ? WHERE id = ?").bind(JSON.stringify(ids), id).run());
            }
          }
          const cacheCopy = { ...resolved }; delete cacheCopy.debugSources; delete cacheCopy.outcomes;
          ctx.waitUntil(cache.put(cacheKey, new Response(JSON.stringify(cacheCopy), { headers: { "Content-Type": "application/json", "Cache-Control": "public, max-age=900" } })));
        }

        const needProxy = Boolean(resolved.needProxy || resolved.url.startsWith("http://"));
        const token = getTokenFromReq(request, pathToken), stoken = await createStreamToken(resolved.url, env, 1800);
        const proxyUrl = `${url.origin}/api/stream?u=${encodeURIComponent(resolved.url)}&src=${encodeURIComponent(resolved.source || "")}&stoken=${encodeURIComponent(stoken)}${token ? "&token=" + encodeURIComponent(token) : ""}`;
        return json({ ...resolved, needProxy, songId: id, proxyUrl }, 200, { "Cache-Control": "private, no-store" });
      }

      const origin = `${url.protocol}//${url.host}`, cleanAccessToken = String(env.ACCESS_TOKEN || "").trim(), tkSeg = encodeURIComponent(cleanAccessToken || "public");

      // -------- 精简纯净版 MusicFree 插件：只保留 GD(1.5s国内->海外) + 塞壬 + 云端 --------
      if (path === "/api/mf-plugin.js" || path === "/music-hub.js") {
        const cfg = await getRuntimeCfg(env), mergedJunk = [...new Set([...DEFAULT_JUNK_WORDS, ...(cfg.junkWords || [])])];
        const pluginCode = `"use strict";
const axios = require("axios");
const BASE = ${JSON.stringify(origin)};
const TOKEN = ${JSON.stringify(cleanAccessToken)};
const SRC_URL = ${JSON.stringify(origin + "/s/" + tkSeg + "/music-hub.js")};
const H = TOKEN ? { "X-Access-Token": TOKEN } : {};
const UA = "Mozilla/5.0 (Linux; Android 13) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Mobile Safari/537.36";
const JUNK = ${JSON.stringify(mergedJunk)};
const SOFT = ["live", "现场", "演唱会", "翻唱", "cover", "吉他版", "钢琴版", "纯享", "加速", "降调"];

function normStr(s) { return String(s || "").toLowerCase().split("(")[0].split("（")[0].split("[")[0].split("【")[0].replace(new RegExp("\\\\s+", "g"), " ").trim(); }
function hasBadVariant(cName, cArtist, cAlbum, oTitle) {
  var meta = (String(cName || "") + " " + String(Array.isArray(cArtist) ? cArtist.join(" ") : (cArtist || "")) + " " + String(cAlbum || "")).toLowerCase(), ro = String(oTitle || "").toLowerCase();
  for (var i = 0; i < JUNK.length; i++) if (meta.indexOf(JUNK[i]) >= 0 && ro.indexOf(JUNK[i]) < 0) return true;
  if (new RegExp("伴奏版|卡拉.?ok|翻唱|吉他弹唱", "i").test(meta) && ro.indexOf("翻唱") < 0 && ro.indexOf("伴奏") < 0) return true;
  return false;
}
function scoreMatch(cName, cArtist, oTitle, oArtist, cDur, oDur, cAlbum, strict) {
  var raw = String(cName || "").toLowerCase(), ro = String(oTitle || "").toLowerCase();
  if (!raw || hasBadVariant(cName, cArtist, cAlbum, oTitle)) return -999;
  var d = Number(cDur || 0), od = Number(oDur || 0);
  if (od >= 90 && d > 0 && (d <= 65 || d < od * 0.72)) return -999;
  var oaList = String(oArtist || "").split(new RegExp("[,、&/]|\\\\s+&\\\\s+")).map(normStr).filter(function(x) { return x && x !== "未知歌手"; });
  var ca = normStr(Array.isArray(cArtist) ? cArtist.join(" ") : cArtist);
  var artistHit = oaList.length && ca ? oaList.some(function(a) { return ca.indexOf(a) >= 0 || a.indexOf(ca) >= 0; }) : false;
  if (strict && oaList.length && !artistHit) return -999;
  var sc = (normStr(cName) === normStr(oTitle)) ? 55 : ((normStr(cName).indexOf(normStr(oTitle)) >= 0 || normStr(oTitle).indexOf(normStr(cName)) >= 0) ? 20 : -45);
  if (oaList.length && ca) sc += artistHit ? 65 : -120;
  for (var j = 0; j < SOFT.length; j++) if (raw.indexOf(SOFT[j]) >= 0 && ro.indexOf(SOFT[j]) < 0) sc -= 45;
  if (od > 30 && d > 0) { var diff = Math.abs(d - od); sc += (diff <= 5) ? 45 : (diff <= 15 ? 20 : (diff > 35 ? -40 : 0)); }
  return sc;
}
function mapSong(s) {
  var uid = (s.id && Number(s.id) > 0) ? String(s.id) : (s.ext_source && s.ext_id ? (s.ext_source + "_" + s.ext_id) : (s.norm_key || (s.title + "_" + s.artist)));
  return { id: uid, title: s.title, artist: s.artist, album: s.album, artwork: s.cover, duration: s.duration, category: s.category || "", ext_source: s.ext_source || "", ext_id: s.ext_id || "" };
}
function mapSheet(p) { return { id: String(p.id), title: p.title, artist: p.artist || "MusicHub", artwork: p.cover, playCount: p.playCount || 0, worksNum: p.worksNum || 0, description: p.description || "" }; }

module.exports = {
  platform: "MusicHub·自建云端",
  author: "MusicHub",
  version: "4.0.1",
  srcUrl: SRC_URL,
  cacheControl: "no-cache",
  supportedSearchType: ["music", "album", "artist", "sheet", "lyric"],
  async search(query, page, type) {
    if (type === "lyric") { const { data } = await axios.get(BASE + "/api/lyrics/search", { params: { q: query, page: page }, headers: H, timeout: 10000 }); return { isEnd: !data.hasMore, data: (data.items || []).map(function(it) { return { id: "lrc_" + it.lrc_source + "_" + it.lrc_id, title: it.title, artist: it.artist, album: it.album, artwork: it.artwork || undefined, lrc_source: it.lrc_source, lrc_id: it.lrc_id }; }) }; }
    if (type === "album") { const { data } = await axios.get(BASE + "/api/albums", { params: { q: query, page: page }, headers: H, timeout: 10000 }); return { isEnd: !data.hasMore, data: (data.albums || []).map(function(a) { return { id: String(a.id), title: a.title, artist: a.artist, artwork: a.cover, date: a.publishTime }; }) }; }
    if (type === "artist") { const { data } = await axios.get(BASE + "/api/artists", { params: { q: query, page: page }, headers: H, timeout: 10000 }); return { isEnd: !data.hasMore, data: (data.artists || []).map(function(a) { return { id: String(a.id), name: a.name, avatar: a.avatar, worksNum: a.worksNum || 0, description: a.tag || "" }; }) }; }
    if (type === "sheet") { const { data } = await axios.get(BASE + "/api/sheets", { params: { q: query, page: page }, headers: H, timeout: 10000 }); return { isEnd: !data.hasMore, data: (data.sheets || []).map(mapSheet) }; }
    if (type !== "music") return { isEnd: true, data: [] };
    const { data } = await axios.get(BASE + "/api/search", { params: { q: query, page: page }, headers: H, timeout: 10000 });
    return { isEnd: !data.hasMore, data: (data.songs || []).filter(function(s) { return !hasBadVariant(s.title, s.artist, s.album, query); }).map(mapSong) };
  },
  async getArtistWorks(artistItem, page, type) {
    const { data } = await axios.get(BASE + "/api/artist", { params: { name: artistItem.name, id: artistItem.id || "", page: page }, headers: H, timeout: 10000 });
    if (type === "album") return { isEnd: true, data: (data.albums || []).map(function(a) { return { id: String(a.id), title: a.title, artist: a.artist || artistItem.name, artwork: a.cover, date: a.publishTime }; }) };
    return { isEnd: !data.hasMore, data: (data.songs || []).map(mapSong) };
  },
  async getAlbumInfo(albumItem, page) { if (page && page > 1) return { isEnd: true, albumItem: albumItem, musicList: [] }; const { data } = await axios.get(BASE + "/api/album", { params: { id: albumItem.id }, headers: H, timeout: 10000 }); return { isEnd: true, albumItem: albumItem, musicList: (data.songs || []).map(mapSong) }; },
  async getRecommendSheetTags() { const { data } = await axios.get(BASE + "/api/home", { headers: H, timeout: 8000 }); var tags = data.sheetTags || [{ id: "华语", title: "华语" }, { id: "怀旧", title: "怀旧" }]; return { pinned: tags.slice(0, 6), data: [{ title: "全网精选歌单", data: tags }] }; },
  async getRecommendSheetsByTag(tag, page) { var cat = (tag && (tag.id || tag.title)) ? (tag.id || tag.title) : "华语"; const { data } = await axios.get(BASE + "/api/sheets", { params: { cat: cat, page: page }, headers: H, timeout: 10000 }); return { isEnd: !data.hasMore, data: (data.sheets || []).map(mapSheet) }; },
  async getMusicSheetInfo(sheetItem, page) {
    var sid = String(sheetItem.id || "");
    const ep = (sid.indexOf("ne_") === 0 || new RegExp("^\\\\d+$").test(sid)) ? "/api/sheet" : "/api/chart";
    const { data } = await axios.get(BASE + ep, { params: { id: sid }, headers: H, timeout: 10000 });
    var list = (data.songs || []).map(mapSong), p = page || 1, ps = 50;
    return { isEnd: p * ps >= list.length, sheetItem: sheetItem, musicList: list.slice((p - 1) * ps, p * ps) };
  },
  async importMusicSheet(urlLike) { const { data } = await axios.get(BASE + "/api/import-sheet", { params: { url: urlLike }, headers: H, timeout: 25000 }); return (data.songs || []).map(mapSong); },
  async importMusicItem(urlLike) { var m = String(urlLike || "").match(new RegExp("(?:song\\\\?id=|song/)(\\\\d+)")); if (!m) return null; const { data } = await axios.get(BASE + "/api/search", { params: { q: m[1], page: 1 }, headers: H, timeout: 8000 }); return (data.songs && data.songs[0]) ? mapSong(data.songs[0]) : null; },

  async getMediaSource(item, quality) {
    var br = quality === "super" ? "999" : quality === "low" ? "128" : quality === "standard" ? "192" : "320";
    var dur = Number(item.duration || 0), isHard = new RegExp("周杰伦|林俊杰|陈奕迅|邓紫棋|jay chou|eason", "i").test(item.artist || "");
    // 非高难歌曲且已有网易云ID：手机本地仅发 1 次 GD 国内开发者直取，失败/30s直接转云端国际满血版（极省额度）
    if (!isHard && String(item.artist || "").indexOf("塞壬") < 0 && item.ext_source === "netease" && item.ext_id) {
      try {
        const { data } = await axios.get("https://music-api.gdstudio.xyz/api.php", { params: { use_xbridge3: "true", types: "url", source: "netease", id: item.ext_id, br: br }, headers: { "User-Agent": UA }, timeout: 1500 });
        if (data && data.url && data.url.indexOf("/404") < 0 && !(dur >= 90 && data.size && Number(data.size) < Math.max(1050, dur * 6))) {
          return { url: data.url };
        }
      } catch (e) {}
    }
    const { data } = await axios.get(BASE + "/api/play", {
      params: { id: item.id || 0, q: quality || "high", ext_source: item.ext_source, ext_id: item.ext_id, title: item.title, artist: item.artist, album: item.album, cover: item.artwork, duration: dur },
      headers: H, timeout: 15000
    });
    if (!data || data.error || !data.url) throw new Error((data && data.error) || "解析失败");
    return data.needProxy && data.proxyUrl ? { url: data.proxyUrl } : { url: data.url };
  },

  async getLyric(item) {
    if (item && item.lrc_source && item.lrc_id) { const { data } = await axios.get(BASE + "/api/lyrics/get", { params: { source: item.lrc_source, id: item.lrc_id, title: item.title || "", artist: item.artist || "" }, headers: H, timeout: 8000 }); return { rawLrc: (data && data.rawLrc) || "", translation: (data && data.translation) || undefined }; }
    const { data } = await axios.get(BASE + "/api/song", { params: { id: item.id || 0, ext_source: item.ext_source, ext_id: item.ext_id, title: item.title, artist: item.artist, duration: item.duration || 0 }, headers: H, timeout: 8000 });
    return { rawLrc: (data.song && data.song.lyric_lrc) || "", translation: (data.song && data.song.lyric_trans) || undefined };
  },
  async getTopLists() {
    const { data } = await axios.get(BASE + "/api/home", { headers: H, timeout: 8000 });
    var g = {}; for (var i = 0; i < (data.charts || []).length; i++) { var c = data.charts[i]; if (!g[c.category]) g[c.category] = []; g[c.category].push({ id: c.id, title: c.title, coverImg: c.cover, description: c.description }); }
    var out = Object.keys(g).map(function(title) { return { title: title, data: g[title] }; });
    if (data.artists && data.artists.length) out.push({ title: "热门歌手代表作", data: data.artists.map(function(a) { return { id: "artist_" + a.name, title: a.name, description: a.tag }; }) });
    return out;
  },
  async getTopListDetail(tl) {
    if (String(tl.id).indexOf("artist_") === 0) { const { data } = await axios.get(BASE + "/api/artist", { params: { name: String(tl.id).slice(7), page: 1 }, headers: H, timeout: 10000 }); return { isEnd: !data.hasMore, topListItem: tl, musicList: (data.songs || []).map(mapSong) }; }
    const { data } = await axios.get(BASE + "/api/chart", { params: { id: tl.id }, headers: H, timeout: 10000 });
    return { isEnd: true, topListItem: tl, musicList: (data.songs || []).map(mapSong) };
  }
};`;
        return new Response(pluginCode, { headers: { "Content-Type": "application/javascript; charset=utf-8" } });
      }

const legacyCompatMap = {
        "/netease.js": "MusicHub·网易聚合",
        "/qq.js": "MusicHub·QQ解析",
        "/kuwo.js": "MusicHub·酷我直连",
        "/bili.js": "MusicHub·B站直连",
        "/migu.js": "MusicHub·咪咕直连",
      };
      if (legacyCompatMap[path]) {
        const compatCode = `"use strict";
const axios = require("axios");
const BASE = ${JSON.stringify(origin)};
const TOKEN = ${JSON.stringify(cleanAccessToken)};
const SRC_URL = ${JSON.stringify(origin + "/s/" + tkSeg + path)};
const H = TOKEN ? { "X-Access-Token": TOKEN } : {};
module.exports = {
  platform: ${JSON.stringify(legacyCompatMap[path])},
  author: "MusicHub",
  version: "2.0.0",
  srcUrl: SRC_URL,
  cacheControl: "no-cache",
  supportedSearchType: ["music"],
  async search(q, p, t) {
    if (t !== "music") return { isEnd: true, data: [] };
    const { data } = await axios.get(BASE + "/api/search", { params: { q: q, page: p }, headers: H, timeout: 10000 });
    return { isEnd: !data.hasMore, data: (data.songs || []).map(function(s) { return { id: String(s.id || 0), title: s.title, artist: s.artist, album: s.album, artwork: s.cover, duration: s.duration, ext_source: s.ext_source || "", ext_id: s.ext_id || "" }; }) };
  },
  async getMediaSource(item, q) {
    const { data } = await axios.get(BASE + "/api/play", { params: { id: item.id || 0, q: q || "high", ext_source: item.ext_source, ext_id: item.ext_id, title: item.title, artist: item.artist, album: item.album, cover: item.artwork, duration: item.duration || 0 }, headers: H, timeout: 15000 });
    if (!data || data.error || !data.url) throw new Error((data && data.error) || "解析失败");
    return data.needProxy && data.proxyUrl ? { url: data.proxyUrl } : { url: data.url };
  },
  async getLyric(item) {
    const { data } = await axios.get(BASE + "/api/song", { params: { id: item.id || 0, ext_source: item.ext_source, ext_id: item.ext_id, title: item.title, artist: item.artist, duration: item.duration || 0 }, headers: H, timeout: 8000 });
    return { rawLrc: (data.song && data.song.lyric_lrc) || "", translation: (data.song && data.song.lyric_trans) || undefined };
  }
};`;
        return new Response(compatCode, { headers: { "Content-Type": "application/javascript; charset=utf-8" } });
      }
      
      if (path === "/msr.js") {
        const msrCode = `"use strict";const axios=require("axios");const SRC_URL=${JSON.stringify(origin+"/s/"+tkSeg+"/msr.js")};const API="https://monster-siren.hypergryph.com/api";let cache=null,cacheTs=0;async function getAll(){if(cache&&cache.length&&Date.now()-cacheTs<1800000)return cache;const{data}=await axios.get(API+"/songs",{timeout:8000});if(data?.data?.list?.length){cache=data.data.list;cacheTs=Date.now();}return cache||[];}module.exports={platform:"MusicHub·塞壬直连",author:"MusicHub",version:"1.1.0",srcUrl:SRC_URL,cacheControl:"no-cache",supportedSearchType:["music","album"],async search(q,p,t){var ql=String(q||"").toLowerCase();if(t==="album"){const{data}=await axios.get(API+"/albums",{timeout:8000});var albs=(data?.data||[]).filter(a=>!ql||a.name.toLowerCase().includes(ql)).slice((p-1)*20,p*20);return{isEnd:albs.length<20,data:albs.map(a=>({id:a.cid,title:a.name,artist:(a.artistes||[]).join(" / ")||"塞壬唱片-MSR",artwork:a.coverUrl}))};}var all=await getAll(),m=all.filter(s=>!ql||s.name.toLowerCase().includes(ql)||(s.artists||[]).join(",").toLowerCase().includes(ql));return{isEnd:p*20>=m.length,data:m.slice((p-1)*20,p*20).map(s=>({id:s.cid,title:s.name,artist:(s.artists||[]).join(" / ")||"塞壬唱片-MSR"}))};},async getAlbumInfo(alb){const{data}=await axios.get(API+"/album/"+alb.id+"/detail",{timeout:8000});var d=data?.data||{},fb=(d.artistes||[]).join(" / ")||"塞壬唱片-MSR";return{isEnd:true,albumItem:Object.assign({},alb,{artwork:d.coverUrl}),musicList:(d.songs||[]).map(s=>({id:s.cid,title:s.name,artist:(s.artistes&&s.artistes.length)?s.artistes.join(" / "):fb,album:d.name,artwork:d.coverUrl}))};},async getMediaSource(item){const{data}=await axios.get(API+"/song/"+item.id,{timeout:8000});if(!data?.data?.sourceUrl)throw new Error("无官方直链");return{url:data.data.sourceUrl};},async getLyric(item){try{const{data}=await axios.get(API+"/song/"+item.id,{timeout:6000});if(data?.data?.lyricUrl)return{rawLrc:String((await axios.get(data.data.lyricUrl,{timeout:6000})).data||"")};}catch(_){}return{rawLrc:""};},async getTopLists(){const{data}=await axios.get(API+"/albums",{timeout:8000});return[{title:"塞壬唱片官方专辑库",data:(data?.data||[]).slice(0,30).map(a=>({id:a.cid,title:a.name,coverImg:a.coverUrl,description:(a.artistes||[]).join(" / ")}))}];},async getTopListDetail(tl){const r=await this.getAlbumInfo(tl);return{isEnd:true,topListItem:Object.assign({},tl,{coverImg:r.albumItem.artwork}),musicList:r.musicList};}};`;
        return new Response(msrCode, { headers: { "Content-Type": "application/javascript; charset=utf-8" } });
      }

      if (path === "/api/lx-source.js" || path === "/lx-source.js") {
        const lxCode = `/*!\n * @name MusicHub·GD纯净源\n * @version 4.0.0\n */\nconst { EVENT_NAMES, request, on, send } = globalThis.lx;\nconst BASE = ${JSON.stringify(origin)};\nconst TOKEN = ${JSON.stringify(cleanAccessToken)};\nfunction toSec(iv){if(!iv)return 0;if(typeof iv==="number")return Math.round(iv>10000?iv/1000:iv);var p=String(iv).split(":").map(Number);return p.length===2?p[0]*60+p[1]:(p.length===3?p[0]*3600+p[1]*60+p[2]:0);}\non(EVENT_NAMES.request,({source,action,info})=>{if(action!=="musicUrl")return Promise.reject(new Error("unsupported"));var mi=info.musicInfo||{},q=(info.type==="flac"||info.type==="flac24bit")?"super":(info.type==="128k"?"low":"high"),extSrc=source==="wy"?"netease":"";var qs="?id=0&q="+encodeURIComponent(q)+"&ext_source="+encodeURIComponent(extSrc)+"&ext_id="+encodeURIComponent(String(mi.songmid||mi.id||""))+"&title="+encodeURIComponent(mi.name||"")+"&artist="+encodeURIComponent(mi.singer||"")+"&album="+encodeURIComponent(mi.albumName||"")+"&duration="+toSec(mi.interval)+(TOKEN?"&token="+encodeURIComponent(TOKEN):"");return new Promise((res,rej)=>{request(BASE+"/api/play"+qs,{method:"GET",timeout:16000},(err,resp)=>{if(err)return rej(err);var d=resp&&resp.body;if(typeof d==="string"){try{d=JSON.parse(d);}catch{}}if(!d||d.error||!d.url)return rej(new Error((d&&d.error)||"解析失败"));res(d.needProxy&&d.proxyUrl?d.proxyUrl:d.url);});});});\nsend(EVENT_NAMES.inited,{openDevTools:false,sources:{wy:{name:"网易云",type:"music",actions:["musicUrl"],qualitys:["128k","320k","flac"]},tx:{name:"QQ音乐",type:"music",actions:["musicUrl"],qualitys:["128k","320k"]},kw:{name:"酷我",type:"music",actions:["musicUrl"],qualitys:["128k","320k"]}}});`;
        return new Response(lxCode, { headers: { "Content-Type": "application/javascript; charset=utf-8" } });
      }

      if (path === "/musicfree.json") {
        return json({
          plugins: [
            { name: "MusicHub·自建云端", url: `${origin}/s/${tkSeg}/music-hub.js`, version: "4.0.1" },
            { name: "MusicHub·塞壬直连", url: `${origin}/s/${tkSeg}/msr.js`, version: "1.1.0" },
          ],
        });
      }
      return json({ error: "Not Found" }, 404);
    } catch (err) {
      return json({ error: err?.message || String(err) }, 500);
    }
  },
};
