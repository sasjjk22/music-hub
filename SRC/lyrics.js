import { UA, NE_HEADERS, DEFAULT_JUNK_WORDS } from "./config.js";
import {
  fetchTimeout, raceWithDeadline, normalizeName, splitFirstArtist,
  decodeBase64Utf8, isSyncedLrc, cleanLrcText, parseCnInterval, scoreCandidate,
} from "./utils.js";
import { liveSearchSongs } from "./search.js";
import { searchKuwoRids } from "./resolvers/kuwo.js";

const LYRIC_CACHE_TTL_DAYS = 30;
const LYRIC_GC_INTERVAL_SEC = 86400;
let lyricGcLastCheckMs = 0;

export async function maybeCleanupExpiredLyrics(env) {
  if (LYRIC_CACHE_TTL_DAYS <= 0) return;
  const nowMs = Date.now();
  if (nowMs - lyricGcLastCheckMs < LYRIC_GC_INTERVAL_SEC * 1000) return;
  lyricGcLastCheckMs = nowMs;

  const nowSec = Math.floor(nowMs / 1000);
  try {
    const row = await env.DB.prepare("SELECT value FROM settings WHERE key = 'last_lyric_gc_at'").first();
    const lastGc = Number(row?.value || 0);
    if (nowSec - lastGc < LYRIC_GC_INTERVAL_SEC) return;

    await env.DB.prepare("INSERT INTO settings (key, value) VALUES ('last_lyric_gc_at', ?) ON CONFLICT(key) DO UPDATE SET value=excluded.value")
      .bind(String(nowSec)).run();

    const cutoff = nowSec - LYRIC_CACHE_TTL_DAYS * 86400;
    await env.DB.prepare(
      "UPDATE songs SET lyric_lrc = '', lyric_trans = '' " +
      "WHERE id IN (SELECT id FROM songs WHERE (length(lyric_lrc) > 0 OR length(lyric_trans) > 0) AND updated_at < ? LIMIT 500)"
    ).bind(cutoff).run();
  } catch {}
}

export function lrcContentFingerprint(raw) {
  return String(raw || "")
    .replace(/\[\d{1,3}:\d{2}(?:[.:]\d{1,3})?\]/g, "")
    .replace(/\s+/g, "")
    .toLowerCase()
    .slice(0, 160);
}

export async function fetchLiveLyric(extSource, extId, title, artist, durationSec = 0, ids = {}, excludeSources = [], excludeFps = []) {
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
      const found = await liveSearchSongs(kw || cleanTitle, 5, 1, DEFAULT_JUNK_WORDS).catch(() => []);
      let best = null, bsc = -100;
      for (const s of found) { const sc = scoreCandidate(s.title, s.artist, cleanTitle, artist, s.duration, durationSec, DEFAULT_JUNK_WORDS, false, s.album); if (sc > bsc) { bsc = sc; best = s; } }
      if (best && bsc >= 20 && best.ext_id) tid = String(best.ext_id);
    }
    if (!tid) return;
    const d = await (await fetchTimeout(`https://music.163.com/api/song/lyric?id=${tid}&lv=-1&kv=-1&tv=-1`, { headers: NE_HEADERS }, 3200)).json();
    if (d?.lrc?.lyric) pushLrc("netease", d.lrc.lyric, d.tlyric?.lyric || "");
  })().catch(() => {}));
  if (["netease", "joox", "kugou"].includes(extSource) && extId && !badSet.has(`gd:${extSource}`)) {
    tasks.push((async () => { const d = await (await fetchTimeout(`https://music-api.gdstudio.xyz/api.php?use_xbridge3=true&types=lyric&source=${encodeURIComponent(extSource)}&id=${encodeURIComponent(extId)}`, { headers: { "User-Agent": UA, Referer: "https://music.gdstudio.xyz/" } }, 3200)).json(); if (d?.lyric) pushLrc(`gd:${extSource}`, d.lyric, d.tlyric || ""); })().catch(() => {}));
  }
  if (cleanTitle) {
    if (!badSet.has("kugou")) tasks.push((async () => {
      const sr = await fetchTimeout(`http://msearchcdn.kugou.com/api/v3/search/song?keyword=${encodeURIComponent(kw || cleanTitle)}&page=1&pagesize=5`, { headers: { "User-Agent": UA } }, 3000);
      if (!sr.ok) return;
      let best = null, bsc = -100;
      for (const it of (await sr.json())?.data?.info || []) { const sc = scoreCandidate(it.songname, it.singername, cleanTitle, artist, it.duration, durationSec, DEFAULT_JUNK_WORDS, false, it.album_name || ""); if (sc > bsc) { bsc = sc; best = it; } }
      if (!best || bsc < 15) return;
      const durMs = Math.max(0, Number(best.duration || durationSec || 0) * 1000);
      const cand = (await (await fetchTimeout(`https://lyrics.kugou.com/search?ver=1&man=yes&client=pc&keyword=${encodeURIComponent(kw || cleanTitle)}&duration=${durMs}&hash=${encodeURIComponent(best.hash || "")}`, { headers: { "User-Agent": UA } }, 3000)).json())?.candidates?.[0];
      if (!cand?.id || !cand?.accesskey) return;
      const dl = await (await fetchTimeout(`https://lyrics.kugou.com/download?ver=1&client=pc&id=${encodeURIComponent(cand.id)}&accesskey=${encodeURIComponent(cand.accesskey)}&fmt=lrc&charset=utf8`, { headers: { "User-Agent": UA } }, 3000)).json();
      if (dl?.content) pushLrc("kugou", decodeBase64Utf8(dl.content));
    })().catch(() => {}));
    if (!badSet.has("kuwo")) tasks.push((async () => {
      const rids = await searchKuwoRids(kw || cleanTitle, { title: cleanTitle, artist, duration: durationSec }, DEFAULT_JUNK_WORDS, 2800, 1).catch(() => []);
      if (!rids.length) return;
      const list = (await (await fetchTimeout(`https://m.kuwo.cn/newh5/singles/songinfoandlrc?musicId=${rids[0]}`, { headers: { "User-Agent": UA } }, 2800)).json())?.data?.lrclist;
      if (Array.isArray(list) && list.length) pushLrc("kuwo", list.map((row) => `[${String(Math.floor(Number(row.time || 0) / 60)).padStart(2, "0")}:${(Number(row.time || 0) % 60).toFixed(2).padStart(5, "0")}]${row.lineLyric || ""}`).join("\n"));
    })().catch(() => {}));
    if (!badSet.has("vkeys:qq")) tasks.push((async () => {
      const sr = await fetchTimeout(`https://api.vkeys.cn/v2/music/tencent?word=${encodeURIComponent(kw || cleanTitle)}&n=1`, { headers: { "User-Agent": UA } }, 2800);
      if (!sr.ok) return;
      const d = (await sr.json())?.data, mid = d?.mid || d?.id;
      if (!mid || scoreCandidate(d.song || cleanTitle, d.singer || artist, cleanTitle, artist, parseCnInterval(d.interval), durationSec, DEFAULT_JUNK_WORDS, false) < 15) return;
      const lr = await (await fetchTimeout(`https://api.vkeys.cn/v2/music/tencent/lyric?mid=${encodeURIComponent(mid)}`, { headers: { "User-Agent": UA } }, 2800)).json();
      if (lr?.data?.lrc) pushLrc("vkeys:qq", lr.data.lrc, lr.data.trans || "");
    })().catch(() => {}));
    if (!badSet.has("lrclib")) tasks.push((async () => {
      const r = await fetchTimeout(`https://lrclib.net/api/get?track_name=${encodeURIComponent(normalizeName(cleanTitle))}&artist_name=${encodeURIComponent(cleanArtist)}`, {}, 2800);
      if (r.ok) { const d = await r.json(); const txt = d?.syncedLyrics || d?.plainLyrics || ""; if (txt) { pushLrc("lrclib", txt); return; } }
      const sr = await fetchTimeout(`https://lrclib.net/api/search?q=${encodeURIComponent(kw || cleanTitle)}`, {}, 2800);
      if (sr.ok) { const arr = await sr.json(); if (Array.isArray(arr) && arr[0]) pushLrc("lrclib", arr[0].syncedLyrics || arr[0].plainLyrics || ""); }
    })().catch(() => {}));
  }
  await raceWithDeadline(Promise.allSettled(tasks), 3800).catch(() => {});
  if (!candidates.length) return { lrc: "", trans: "", source: "" };
  candidates.sort((a, b) => b.rank - a.rank);
  return candidates[0];
}
