import {
  UA, NE_HEADERS, DEFAULT_JUNK_WORDS, CACHE_PREFIX,
  HARD_ARTISTS, VERY_HARD_TRACKS, NORMAL_ARTISTS,
  CURATED_TRACK_SOURCE_IDS, TRAD_SIMP_LIST,
} from "./config.js";

const TRAD_SIMP_MAP = new Map(TRAD_SIMP_LIST.map((p) => [p[0], p[1]]));

export function fetchTimeout(url, opts = {}, ms = 4000) {
  return fetch(url, { ...opts, signal: AbortSignal.timeout(ms) });
}
export function raceWithDeadline(promise, ms) {
  return Promise.race([promise, new Promise((_, reject) => setTimeout(() => reject(new Error("deadline")), ms))]);
}
export function httpsCover(u) {
  if (!u || typeof u !== "string") return "";
  if (u.startsWith("http://") && u.includes("music.126.net")) return "https://" + u.slice(7);
  return u;
}
export function shuffleArr(arr) {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}
export function json(data, status = 200, extraHeaders = {}) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Access-Control-Allow-Origin": "*",
      "Access-Control-Allow-Headers": "Content-Type, Authorization, X-Access-Token, X-Admin-Token",
      ...extraHeaders,
    },
  });
}
export function html(body, status = 200, extraHeaders = {}) {
  return new Response(body, { status, headers: { "Content-Type": "text/html; charset=utf-8", ...extraHeaders } });
}
export async function withEdgeCache(ctx, keyPath, ttlSec, fn) {
  const cache = caches.default, cacheKey = new Request(CACHE_PREFIX + keyPath);
  const hit = await cache.match(cacheKey);
  if (hit) return hit;
  const resp = await fn(ttlSec);
  if (resp.status === 200 && !resp.headers.has("X-Skip-Cache")) ctx.waitUntil(cache.put(cacheKey, resp.clone()));
  return resp;
}
export async function purgeHomeCache(ctx) {
  ctx.waitUntil(caches.default.delete(new Request(CACHE_PREFIX + "/home_charts")));
}

export function safeEqual(a, b) {
  const sa = String(a || ""), sb = String(b || "");
  if (sa.length !== sb.length) return false;
  let diff = 0;
  for (let i = 0; i < sa.length; i++) diff |= sa.charCodeAt(i) ^ sb.charCodeAt(i);
  return diff === 0;
}
export function getTokenFromReq(request, pathToken = "") {
  if (pathToken) return pathToken.trim();
  const url = new URL(request.url);
  return (url.searchParams.get("token") || request.headers.get("X-Access-Token") || (request.headers.get("Authorization") || "").replace(/^Bearer\s+/i, "")).trim();
}
export function checkToken(request, env, pathToken = "") {
  const expected = String(env.ACCESS_TOKEN || "").trim();
  return !expected || safeEqual(getTokenFromReq(request, pathToken), expected);
}
export async function digestHex(algo, text) {
  const digest = await crypto.subtle.digest(algo, new TextEncoder().encode(text));
  return [...new Uint8Array(digest)].map((b) => b.toString(16).padStart(2, "0")).join("");
}
export async function hmacSha256Hex(secret, message) {
  const key = await crypto.subtle.importKey(
    "raw",
    new TextEncoder().encode(String(secret)),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"]
  );
  const sig = await crypto.subtle.sign("HMAC", key, new TextEncoder().encode(String(message)));
  return [...new Uint8Array(sig)].map((b) => b.toString(16).padStart(2, "0")).join("");
}
export async function createAdminSessionToken(env) {
  const pw = String(env.ADMIN_PASSWORD || "").trim();
  const exp = Math.floor(Date.now() / 1000) + 86400;
  const sig = await hmacSha256Hex("mh_admin_v2:" + pw, String(exp));
  return `${exp}.${sig}`;
}
export async function verifyAdminSessionToken(token, env) {
  const pw = String(env.ADMIN_PASSWORD || "").trim();
  if (!pw || !token) return false;
  const parts = String(token).split(".");
  if (parts.length !== 2 || !/^\d+$/.test(parts[0])) return false;
  const exp = Number(parts[0]);
  if (exp < Math.floor(Date.now() / 1000)) return false;
  const expectedSig = await hmacSha256Hex("mh_admin_v2:" + pw, String(exp));
  return safeEqual(parts[1], expectedSig);
}
export async function checkAdmin(request, env) {
  if (!env.ADMIN_PASSWORD) return false;
  const url = new URL(request.url);
  const tk = request.headers.get("X-Admin-Token") || url.searchParams.get("atoken") || "";
  return verifyAdminSessionToken(tk, env);
}
export async function createStreamToken(targetUrl, env, ttlSec = 1800) {
  const secret = String(env.ADMIN_PASSWORD || env.ACCESS_TOKEN || "mh_stream_key").trim();
  const exp = Math.floor(Date.now() / 1000) + ttlSec;
  const sig = await hmacSha256Hex("mh_stream_v1:" + secret, `${targetUrl}|${exp}`);
  return `${exp}.${sig}`;
}
export async function verifyStreamToken(targetUrl, stoken, env) {
  if (!stoken) return false;
  const parts = String(stoken).split(".");
  if (parts.length !== 2 || !/^\d+$/.test(parts[0])) return false;
  const exp = Number(parts[0]);
  if (exp < Math.floor(Date.now() / 1000)) return false;
  const secret = String(env.ADMIN_PASSWORD || env.ACCESS_TOKEN || "mh_stream_key").trim();
  const expected = await hmacSha256Hex("mh_stream_v1:" + secret, `${targetUrl}|${exp}`);
  return safeEqual(parts[1], expected);
}
export async function isDebugAllowed(request, env, cfg) {
  if (cfg?.playerDebug) return true;
  return checkAdmin(request, env);
}

export function toSimplified(s) {
  let out = "";
  for (const ch of String(s || "")) out += TRAD_SIMP_MAP.get(ch) || ch;
  return out;
}
export function normalizeName(s) {
  const raw = toSimplified(String(s || "")).toLowerCase().trim();
  const stripped = raw.replace(/[\(（\[【].*?[\)）\]】]/g, "").replace(/\s+/g, " ").trim();
  return stripped || raw.replace(/[\(\)\[\]（）【】]/g, "").replace(/\s+/g, " ").trim();
}
export function normalizeTitleForKey(s) {
  const raw = toSimplified(String(s || "")).toLowerCase().trim();
  let variant = "";
  const m = raw.match(/[\(（\[【]([^\)）\]】]+)[\)）\]】]/g);
  if (m) {
    for (const seg of m) {
      if (/(live|现场|演唱会|remix|dj|伴奏|纯音乐|钢琴|吉他|弹唱|翻唱|cover|加速|降调|清唱|night version)/i.test(seg)) {
        variant += " " + seg.replace(/[\(\)\[\]（）【】]/g, "").trim();
      }
    }
  }
  const base = normalizeName(raw);
  return (base + (variant ? " " + variant.trim() : "")).replace(/\s+/g, " ").trim();
}
export function splitFirstArtist(artist) {
  return String(artist || "").split(/[/,、]|\s+&\s+/)[0].trim();
}
export function makeNormKey(title, artist) {
  return `${normalizeTitleForKey(title)}|${normalizeName(splitFirstArtist(artist))}`;
}

export function mapNeteaseSong(song) {
  if (!song || typeof song !== "object") return null;
  const title = String(song.name || song.title || "").trim();
  if (!title) return null;
  const rawArtists = song.ar || song.artists || song.artist || [];
  const artist = Array.isArray(rawArtists)
    ? rawArtists.map((a) => typeof a === "string" ? a : a?.name || "").filter(Boolean).join(" / ")
    : String(rawArtists || "");
  const albumObj = song.al || song.album || {};
  const album = String(albumObj?.name || song.albumName || "");
  const cover = httpsCover(albumObj?.picUrl || albumObj?.blurPicUrl || song.picUrl || song.cover || "");
  const rawDuration = Number(song.dt ?? song.duration ?? song.duration_ms ?? 0);
  const duration = rawDuration > 10000 ? Math.round(rawDuration / 1000) : Math.round(rawDuration);
  const songId = String(song.id || song.songId || "");
  return {
    id: 0,
    norm_key: makeNormKey(title, artist || "未知歌手"),
    title,
    artist: artist || "未知歌手",
    album,
    cover,
    duration,
    category: "全网搜索",
    source_ids_json: songId ? JSON.stringify({ netease: songId }) : "{}",
    ext_source: songId ? "netease" : "",
    ext_id: songId,
  };
}

export function artistIdentityMatches(candidateArtist, expectedArtist) {
  const c = normalizeName(decodeHtml(Array.isArray(candidateArtist) ? candidateArtist.join(" ") : candidateArtist));
  const e = normalizeName(decodeHtml(splitFirstArtist(expectedArtist)));
  if (!e) return true;
  if (!c) return false;
  if (c.includes(e) || e.includes(c)) return true;
  const groups = [
    ["周杰伦", "jay chou", "周董"],
    ["林俊杰", "jj lin", "jj"],
    ["陈奕迅", "eason chan"],
    ["邓紫棋", "g.e.m.", "gem"],
    ["薛之谦", "joker xue"],
    ["陶喆", "david tao"],
    ["王力宏", "wang leehom", "leehom wang"],
    ["张国荣", "leslie cheung"],
    ["张学友", "jacky cheung"],
    ["王菲", "faye wong"],
  ];
  return groups.some((g) => g.some((a) => e.includes(normalizeName(a))) && g.some((a) => c.includes(normalizeName(a))));
}

export async function validateNeteaseSongId(song, songId) {
  const id = String(songId || "");
  if (!/^\d+$/.test(id)) return false;
  try {
    const response = await fetchTimeout("https://music.163.com/api/v3/song/detail", {
      method: "POST",
      headers: { ...NE_HEADERS, "Content-Type": "application/x-www-form-urlencoded" },
      body: "c=" + encodeURIComponent(JSON.stringify([{ id: Number(id) }])),
    }, 3500);
    if (!response.ok) return true;
    const contentType = (response.headers.get("content-type") || "").toLowerCase();
    if (contentType && !contentType.includes("json")) return true;
    const payload = await response.json();
    if (payload?.code !== undefined && Number(payload.code) !== 200) return true;
    const raw = payload?.songs?.[0];
    const meta = mapNeteaseSong(raw);
    if (!meta) return true;
    const titleOK = normalizeName(meta.title) === normalizeName(song?.title || "");
    const artistOK = artistIdentityMatches(meta.artist, song?.artist || "");
    const versionText = `${meta.title} ${meta.album}`.toLowerCase();
    const versionOK = !/(\blive\b|现场|演唱会|remix|instrumental|纯音乐|伴奏|翻唱|cover|钢琴版|吉他版)/i.test(versionText);
    const durationOK = !(Number(song?.duration) > 0 && Number(meta.duration) > 0) || Math.abs(Number(song.duration) - Number(meta.duration)) <= 20;
    return Boolean(titleOK && artistOK && versionOK && durationOK);
  } catch {
    return true;
  }
}

export function summarizeAggregateError(error, max = 3) {
  const items = Array.isArray(error?.errors) ? error.errors : [error];
  const out = [];
  for (const item of items) {
    const raw = String(item?.message || item || "unknown").replace(/[^a-zA-Z0-9_:-]/g, "_").slice(0, 42);
    if (raw && !out.includes(raw)) out.push(raw);
    if (out.length >= max) break;
  }
  return out.join(",") || "unknown";
}

export function isJunkTitle(title, query = "", junkList = DEFAULT_JUNK_WORDS) {
  if (!junkList || !junkList.length) return false;
  const t = (title || "").toLowerCase(), q = (query || "").toLowerCase();
  return junkList.some((w) => t.includes(w) && !q.includes(w));
}

export function decodeBase64Utf8(b64) {
  const bin = atob(String(b64 || "").replace(/\s+/g, ""));
  const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
  return new TextDecoder("utf-8").decode(bytes);
}
export function isSyncedLrc(raw) {
  return /^\s*\[\d{1,3}:\d{2}(?:[.:]\d{1,3})?\]/m.test(String(raw || ""));
}
export function cleanLrcText(raw) {
  if (!raw) return "";
  return String(raw)
    .replace(/^\uFEFF/, "")
    .replace(/\[(\d{1,3}:\d{2}):(\d{1,3})\]/g, "[$1.$2]")
    .split(/\r?\n/)
    .filter((l) => !["作词 :", "作曲 :", "编曲 :", "制作人 :", "作词:", "作曲:", "作词：", "作曲：", "QQ音乐", "网易云"].some((k) => l.includes(k)))
    .join("\n")
    .trim();
}
export function isBasicAudioUrl(u) {
  return Boolean(u && typeof u === "string" && u.startsWith("http") && !u.includes("panspace.kuwo.cn") && !u.includes("/404"));
}
export function decodeHtml(s) {
  return String(s || "").replace(/&amp;/g, "&").replace(/&nbsp;/g, " ").replace(/&#39;|&apos;/g, "'").replace(/&quot;/g, '"');
}
export function parseCnInterval(str) {
  const s = String(str || "");
  if (!s) return 0;
  const m = s.match(/(?:(\d+)\s*分)?\s*(\d+)\s*秒/);
  if (m) return Number(m[1] || 0) * 60 + Number(m[2] || 0);
  const p = s.split(":").map(Number);
  return p.length === 2 ? p[0] * 60 + p[1] : 0;
}

export function debugMetaText(value, max = 48) {
  return String(value || "").replace(/[\r\n|]+/g, " ").replace(/[^\u4e00-\u9fffA-Za-z0-9 _().-]/g, "").trim().slice(0, max) || "?";
}
export function debugAudioSummary(rawUrl) {
  try {
    const u = new URL(String(rawUrl || ""));
    const path = u.pathname.toLowerCase();
    const ext = (path.match(/\.(mp3|flac|m4a|aac|ogg|wav)(?:$|\?)/) || [])[1] || "unknown";
    return { host: u.hostname, scheme: u.protocol.replace(":", ""), extension: ext, signedQueryRedacted: u.search.length > 0 };
  } catch { return { present: false }; }
}
export function pushDebugTrace(trace, line) {
  if (Array.isArray(trace) && trace.length < 80) trace.push(String(line).slice(0, 180));
}

export async function verifyNot30sTrial(url, durationSec, extraHeaders = {}, minBitrateKbps = 44, strict = false, trace = null) {
  if (!isBasicAudioUrl(url)) return null;
  try {
    const res = await fetchTimeout(url, { method: "GET", headers: { Range: "bytes=0-0", "User-Agent": UA, ...extraHeaders }, redirect: "follow" }, 4500);
    if (res.body) res.body.cancel().catch(() => {});
    if (res.url && (res.url.includes("/404") || res.url.includes("panspace.kuwo.cn"))) { pushDebugTrace(trace, "probe:404_url"); return null; }
    if (res.status >= 400) { pushDebugTrace(trace, `probe:http_${res.status}`); return null; }
    if (res.status === 200 || res.status === 206) {
      const ct = (res.headers.get("content-type") || "").toLowerCase();
      if (ct.includes("text/html") || ct.includes("application/json")) { pushDebugTrace(trace, `probe:bad_ct_${ct.slice(0, 24)}`); return null; }
      const cr = res.headers.get("content-range") || "";
      const m = cr.match(/\/(\d+)$/);
      const totalLen = m ? Number(m[1]) : (res.status === 200 ? Number(res.headers.get("content-length") || 0) : 0);
      if (totalLen > 0) {
        const minBytes = durationSec >= 90
          ? Math.max(320 * 1024, Math.round(durationSec * (minBitrateKbps / 8) * 1024))
          : (durationSec === 0 ? 320 * 1024 : 0);
        if (minBytes > 0 && totalLen < minBytes) { pushDebugTrace(trace, `probe:small_${totalLen}`); return null; }
      }
      return res.url || url;
    }
    pushDebugTrace(trace, `probe:status_${res.status}`);
    return strict ? null : url;
  } catch (e) {
    pushDebugTrace(trace, `probe:err_${String(e?.message || e).slice(0, 24)}`);
    return strict ? null : url;
  }
}

export function hasBadVariantMeta(title, artist = "", album = "") {
  const meta = decodeHtml([title, Array.isArray(artist) ? artist.join(" ") : artist, album].join(" ")).toLowerCase();
  return /(纯音乐|纯钢琴|instrumental|钢琴曲|钢琴演奏|演奏版|器乐版|背景音乐|轻音乐|伴奏版|卡拉.?ok|翻唱|cover|吉他版|弹唱|翻奏|dj版)/i.test(meta);
}

export function isStrictSong(song) {
  const artist = decodeHtml(song?.artist || "").toLowerCase();
  const title = decodeHtml(song?.title || "").toLowerCase();
  return VERY_HARD_TRACKS.some((t) => title.includes(t.toLowerCase())) || HARD_ARTISTS.some((a) => artist.includes(a));
}

export function scoreCandidate(cTitle, cArtist, oTitle, oArtist, cDur, oDur, junkWords = DEFAULT_JUNK_WORDS, strictArtist = false, cAlbum = "") {
  const raw = toSimplified(decodeHtml(cTitle)).toLowerCase(), ro = toSimplified(decodeHtml(oTitle)).toLowerCase();
  if (!raw || hasBadVariantMeta(cTitle, cArtist, cAlbum)) return -999;
  if (junkWords.some((w) => raw.includes(w) && !ro.includes(w))) return -999;
  const d = Number(cDur || 0), od = Number(oDur || 0);
  if (od >= 90 && d > 0 && (d <= 65 || d < od * 0.72)) return -999;
  if (strictArtist && oArtist && !artistIdentityMatches(cArtist, oArtist)) return -999;
  let sc = 0;
  const t = normalizeName(raw), ot = normalizeName(ro);
  sc += (t === ot) ? 55 : ((t.includes(ot) || ot.includes(t)) ? 20 : -45);
  const oaList = decodeHtml(oArtist).split(/[/,、]|\s+&\s+/).map(normalizeName).filter((x) => x && x !== "未知歌手");
  const ca = normalizeName(decodeHtml(Array.isArray(cArtist) ? cArtist.join(" ") : cArtist));
  if (oaList.length && ca) sc += oaList.some((a) => ca.includes(a) || a.includes(ca)) ? 65 : -120;
  const softPenalty = ["live", "现场", "演唱会", "翻唱", "cover", "吉他版", "钢琴版", "纯享", "加速", "降调"];
  for (const w of softPenalty) if (raw.includes(w) && !ro.includes(w)) sc -= 45;
  if (od > 30 && d > 0) {
    const diff = Math.abs(d - od);
    sc += (diff <= 5) ? 45 : (diff <= 15 ? 20 : (diff > 35 ? -40 : 0));
  }
  return sc;
}

export function getSongDifficulty(song, ids, forceTier = 0) {
  if (forceTier >= 1 && forceTier <= 5) return forceTier;
  const artist = decodeHtml(song.artist || "").toLowerCase();
  const title = decodeHtml(song.title || "").toLowerCase();
  if (VERY_HARD_TRACKS.some((t) => title.includes(t.toLowerCase()))) return 5;
  if (HARD_ARTISTS.some((a) => artist.includes(a))) return 4;
  if (title.includes("live") || title.includes("现场") || title.includes("ost") || title.includes("原声") || title.includes("remix")) return 4;
  if (NORMAL_ARTISTS.some((a) => artist.includes(a))) return 3;
  if (ids.r2 || ids.msr || ids.kuwo || ids.bili) return 1;
  return 2;
}

export function curatedTrackSourceIds(song) {
  const title = normalizeName(String(song?.title || ""));
  const artist = normalizeName(splitFirstArtist(song?.artist || ""));
  for (const [key, ids] of Object.entries(CURATED_TRACK_SOURCE_IDS)) {
    const [wantedTitle, wantedArtist] = key.split("|");
    if (title === normalizeName(wantedTitle) && artistIdentityMatches(artist, wantedArtist)) return { ...ids };
  }
  return {};
}

export function isSafeExternalUrl(raw) {
  try {
    const u = new URL(raw);
    if (u.protocol !== "https:" && u.protocol !== "http:") return false;
    if (u.username || u.password) return false;
    if (u.port && !["80", "443", "8080", "8443"].includes(u.port)) return false;
    const h = u.hostname.toLowerCase().replace(/^\[|\]$/g, "");
    if (!h || /^\d+$/.test(h) || /^0x/i.test(h) || /^0\d+\./.test(h) || h.includes(":")) return false;
    if (h === "localhost" || h.endsWith(".localhost") || h.endsWith(".local") || h.endsWith(".internal") || h.startsWith("127.") || h.startsWith("10.") || h.startsWith("192.168.") || h.startsWith("169.254.") || h.startsWith("0.") || /^172\.(1[6-9]|2\d|3[01])\./.test(h) || /^100\.(6[4-9]|[7-9]\d|1[01]\d|12[0-7])\./.test(h)) return false;
    return true;
  } catch { return false; }
}
export function isAllowedStreamMime(ct, status) {
  const c = String(ct || "").toLowerCase().split(";")[0].trim();
  if (!c) return status === 206;
  return c.startsWith("audio/") || ["video/mp4", "application/ogg", "application/octet-stream", "binary/octet-stream"].includes(c);
}
export function extFromContentType(ct) {
  const c = String(ct || "").toLowerCase();
  if (c.includes("flac")) return ".flac";
  if (c.includes("mp4") || c.includes("aac") || c.includes("m4a")) return ".m4a";
  if (c.includes("wav")) return ".wav";
  if (c.includes("ogg") || c.includes("opus")) return ".ogg";
  return ".mp3";
}

export async function filterBlockedSongs(env, songs) {
  if (!Array.isArray(songs) || !songs.length) return songs || [];
  const keys = [...new Set(songs.map((s) => s?.norm_key).filter(Boolean))];
  if (!keys.length) return songs;
  const blocked = new Set();
  for (let i = 0; i < keys.length; i += 60) {
    const chunk = keys.slice(i, i + 60);
    const ph = chunk.map(() => "?").join(",");
    const { results } = await env.DB.prepare(`SELECT norm_key FROM songs WHERE is_blocked = 1 AND norm_key IN (${ph})`).bind(...chunk).all().catch(() => ({ results: [] }));
    for (const r of results || []) blocked.add(r.norm_key);
  }
  return blocked.size ? songs.filter((s) => !blocked.has(s?.norm_key)) : songs;
}
