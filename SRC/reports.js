import { CACHE_PREFIX } from "./config.js";
import { purgeHomeCache } from "./utils.js";
import { lrcContentFingerprint, fetchLiveLyric } from "./lyrics.js";

const reportRateMap = new Map();

export function checkReportRateLimit(ip) {
  const now = Date.now();
  const key = String(ip || "unknown");
  const rec = reportRateMap.get(key) || { times: [], lastAt: 0 };
  if (now - rec.lastAt < 8000) return "操作太快，请 8 秒后再试";
  rec.times = rec.times.filter((t) => now - t < 600000);
  if (rec.times.length >= 8) return "10 分钟内报错次数已达上限，请稍后再试";
  rec.times.push(now);
  rec.lastAt = now;
  reportRateMap.set(key, rec);
  if (reportRateMap.size > 500) {
    for (const [k, v] of reportRateMap) if (now - v.lastAt > 600000) reportRateMap.delete(k);
  }
  return "";
}

export async function getReportThreshold(env) {
  try {
    const row = await env.DB.prepare("SELECT value FROM settings WHERE key = 'report_threshold'").first();
    const n = Number(row?.value ?? 2);
    return Number.isFinite(n) ? Math.max(0, Math.min(10, Math.floor(n))) : 2;
  } catch {
    return 2;
  }
}

export async function applyReportEffect(env, ctx, normKey, reportType, opts = {}) {
  const {
    title = "", artist = "", album = "", cover = "", duration = 0,
    extSource = "", extId = "", badLrcSource = "", reason = "", persist = true,
  } = opts;
  const nowSec = Math.floor(Date.now() / 1000);
  let song = await env.DB.prepare("SELECT * FROM songs WHERE norm_key = ?").bind(normKey).first();
  if (!song && persist && title) {
    const initIds = extSource && extId ? JSON.stringify({ [extSource]: extId }) : "{}";
    await env.DB.prepare(
      "INSERT INTO songs (norm_key,title,artist,album,cover,duration,category,tags,score,source_ids_json,updated_at) VALUES (?,?,?,?,?,?,?,?,?,?,?) ON CONFLICT(norm_key) DO NOTHING"
    ).bind(normKey, title, artist || "未知歌手", album || "", cover || "", Number(duration || 0), "点播收藏", "", 300, initIds, nowSec).run();
    song = await env.DB.prepare("SELECT * FROM songs WHERE norm_key = ?").bind(normKey).first();
  }

  if (reportType === "song") {
    if (!song || !persist) return { song };
    await env.DB.prepare("UPDATE songs SET is_blocked = 1, updated_at = ? WHERE id = ?").bind(nowSec, song.id).run();
    if (ctx) {
      for (const q of ["high", "standard", "low", "super"]) {
        ctx.waitUntil(caches.default.delete(new Request(`${CACHE_PREFIX}/play/${song.id}/${q}/auto/none`)).catch(() => {}));
      }
      await purgeHomeCache(ctx);
    }
    return { song };
  }

  let ids = {};
  try { ids = JSON.parse(song?.source_ids_json || "{}"); } catch {}
  if (!ids.netease && extSource === "netease" && /^\d+$/.test(extId)) ids.netease = extId;
  if (!ids.msr && extSource === "msr" && extId) ids.msr = extId;

  const cleanBadSrc = String(badLrcSource || "").replace(/^d1_cache:?/, "").trim();
  const prevSrc = (cleanBadSrc && cleanBadSrc !== "d1_cache") ? cleanBadSrc : String(ids.lrc_source || "");
  const badSources = [...new Set([...(Array.isArray(ids.bad_lrc_sources) ? ids.bad_lrc_sources : []), ...(prevSrc ? [prevSrc] : [])])].slice(-8);

  const badFps = [...(Array.isArray(ids.bad_lrc_fps) ? ids.bad_lrc_fps : [])];
  if (song?.lyric_lrc && (!prevSrc || !reason.includes("时间轴"))) {
    const fp = lrcContentFingerprint(song.lyric_lrc);
    if (fp && !badFps.includes(fp)) badFps.push(fp);
  }
  const slicedFps = badFps.slice(-6);

  const alt = await fetchLiveLyric(
    extSource || (ids.netease ? "netease" : ids.msr ? "msr" : ""),
    extId || ids.netease || ids.msr || "",
    song?.title || title,
    song?.artist || artist,
    Number(song?.duration || duration || 0),
    ids,
    badSources,
    slicedFps
  );

  if (persist && song) {
    ids.bad_lrc_sources = badSources;
    ids.bad_lrc_fps = slicedFps;
    if (alt.lrc && alt.lrc.length > 10) {
      ids.lrc_source = alt.source || "";
      delete ids.lrc_blocked;
      await env.DB.prepare("UPDATE songs SET lyric_lrc = ?, lyric_trans = ?, source_ids_json = ?, updated_at = ? WHERE id = ?")
        .bind(alt.lrc, alt.trans || "", JSON.stringify(ids), nowSec, song.id).run();
    } else {
      delete ids.lrc_source;
      ids.lrc_blocked = 1;
      await env.DB.prepare("UPDATE songs SET lyric_lrc = '', lyric_trans = '', source_ids_json = ?, updated_at = ? WHERE id = ?")
        .bind(JSON.stringify(ids), nowSec, song.id).run();
    }
  }

  return {
    song,
    switched: Boolean(alt.lrc && alt.lrc.length > 10),
    lyric_lrc: alt.lrc || "",
    lyric_trans: alt.trans || "",
    lyric_source: alt.lrc ? (alt.source || "") : (persist ? "reported_blocked" : ""),
  };
}

export async function revertReportEffect(env, normKey, reportType) {
  const nowSec = Math.floor(Date.now() / 1000);
  const song = await env.DB.prepare("SELECT * FROM songs WHERE norm_key = ?").bind(normKey).first();
  if (!song) return;
  if (reportType === "song") {
    await env.DB.prepare("UPDATE songs SET is_blocked = 0, updated_at = ? WHERE id = ?").bind(nowSec, song.id).run();
  } else if (reportType === "lyric") {
    let ids = {};
    try { ids = JSON.parse(song.source_ids_json || "{}"); } catch {}
    delete ids.lrc_blocked;
    delete ids.bad_lrc_sources;
    delete ids.bad_lrc_fps;
    await env.DB.prepare("UPDATE songs SET source_ids_json = ?, updated_at = ? WHERE id = ?")
      .bind(JSON.stringify(ids), nowSec, song.id).run();
  }
}
