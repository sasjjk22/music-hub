import { UA, DEFAULT_JUNK_WORDS, TIER_CFG } from "../config.js";
import {
  fetchTimeout, normalizeName, splitFirstArtist, isBasicAudioUrl,
  decodeHtml, verifyNot30sTrial, isStrictSong, debugMetaText,
  pushDebugTrace, scoreCandidate,
} from "../utils.js";
import { getQualityRule } from "../quality.js";

export async function searchKuwoRids(kw, song, junkWords = DEFAULT_JUNK_WORDS, reqMs = 4500, maxRids = 2, trace = null) {
  const searchUrl = `http://search.kuwo.cn/r.s?all=${encodeURIComponent(kw)}&ft=music&itemset=web_2013&client=kt&pn=0&rn=10&rformat=json&encoding=utf8`;
  pushDebugTrace(trace, `kw:route=${searchUrl}`);
  const sr = await fetchTimeout(searchUrl, { headers: { "User-Agent": UA } }, reqMs);
  if (!sr.ok) { pushDebugTrace(trace, `kw:search_http_${sr.status}`); throw new Error(`kuwo_search_http_${sr.status}`); }
  const txt = await sr.text();
  const list = [];
  for (const blk of txt.split(/\}\s*,\s*\{/)) {
    const rid = (blk.match(/MUSIC_(\d+)/) || [])[1];
    if (!rid) continue;
    const nm = decodeHtml((blk.match(/['"]?NAME['"]?\s*:\s*['"]([^'"]*)['"]/) || [])[1] || "");
    const ar = decodeHtml((blk.match(/['"]?ARTIST['"]?\s*:\s*['"]([^'"]*)['"]/) || [])[1] || "");
    const dur = Number((blk.match(/['"]?DURATION['"]?\s*:\s*['"]?(\d+)['"]?/) || [])[1] || 0);
    const album = decodeHtml((blk.match(/['"]?ALBUM['"]?\s*:\s*['"]([^'"]*)['"]/) || [])[1] || "");
    const strict = isStrictSong(song);
    const sc = scoreCandidate(nm, ar, song.title, song.artist, dur, song.duration, junkWords, strict, album);
    list.push({ rid, sc, title: nm, artist: ar, album, duration: dur });
  }
  list.sort((a, b) => b.sc - a.sc);
  if (trace) {
    pushDebugTrace(trace, `kw:search_candidates_${list.length}`);
    for (const c of list.slice(0, 4)) pushDebugTrace(trace, `kw:candidate:${debugMetaText(c.title)}/${debugMetaText(c.artist, 30)}/${c.duration}s/score${c.sc}`);
  }
  return list.filter((x) => x.sc >= (isStrictSong(song) ? 80 : 10)).slice(0, maxRids).map((x) => x.rid);
}

export async function fetchKuwoByRid(rid, song, reqMs = 4500, tryWapi = false, trace = null, quality = "high") {
  const qRule = getQualityRule(quality);
  const eps = qRule.kuwoBrs.map((br) => ({
    br,
    ep: `https://mobi.kuwo.cn/mobi.s?f=web&user=0&source=kwplayer_ar_8.5.5.0_apk_keluze.apk&type=convert_url_with_sign&rid=${rid}&br=${br}`,
  }));
  if (tryWapi) {
    eps.push({ br: "wapi", ep: `https://wapi.kuwo.cn/api/v1/www/music/playUrl?mid=${rid}&type=music` });
  }
  return Promise.any(eps.map(async ({ br, ep }) => {
    const r = await fetchTimeout(ep, { headers: { "User-Agent": UA, Referer: "https://www.kuwo.cn/" } }, reqMs);
    if (!r.ok) { pushDebugTrace(trace, `kw:mobi_http_${r.status}`); throw new Error(`kw_http_${r.status}`); }
    const txt = await r.text();
    let u = "", ekey = "", dur = 0;
    try { const j = JSON.parse(txt); u = j?.data?.url || j?.url || ""; ekey = j?.data?.ekey || ""; dur = Number(j?.data?.duration || 0); }
    catch { const m = txt.match(/url=(http[^\s\r\n]+)/); if (m) u = m[1]; }
    if (ekey) { pushDebugTrace(trace, `kw:rid_${rid}_ekey_encrypted`); throw new Error("kw_ekey"); }
    if (!isBasicAudioUrl(u)) { pushDebugTrace(trace, `kw:rid_${rid}_empty_url`); throw new Error("kw_empty"); }
    if (dur > 0 && song.duration >= 90 && dur <= 65) { pushDebugTrace(trace, `kw:rid_${rid}_trial_${dur}s`); throw new Error("kw_trial"); }
    const real = dur > 0 ? u : await verifyNot30sTrial(u, song.duration, { Referer: "https://www.kuwo.cn/" }, qRule.minBitrateKbps, false, trace);
    if (!real) { pushDebugTrace(trace, `kw:rid_${rid}_probe_rejected`); throw new Error("kw_invalid"); }
    return { url: real, source: "kuwo", kuwoId: rid, quality: br };
  }));
}

export async function raceKuwoAll(song, ids, trace, junkWords = DEFAULT_JUNK_WORDS, tier = 3, reqMsOverride = 0, quality = "high") {
  const cfg = TIER_CFG[tier] || TIER_CFG[3];
  const reqMs = Math.max(cfg.reqMs, reqMsOverride || 0);
  const cleanArtist = splitFirstArtist(song.artist || "");
  const kw = `${normalizeName(song.title)} ${cleanArtist}`.trim();
  let rids = ids.kuwo && !isStrictSong(song)
    ? [ids.kuwo]
    : (await searchKuwoRids(kw, song, junkWords, reqMs, cfg.maxRids, trace).catch((e) => { pushDebugTrace(trace, `kw:search_failed:${debugMetaText(e.message, 42)}`); return []; }));
  if (!rids.length && cleanArtist && normalizeName(song.title)) {
    rids = await searchKuwoRids(normalizeName(song.title), song, junkWords, reqMs, cfg.maxRids, trace).catch(() => []);
  }
  if (!rids.length) { trace.push("kw:no_rid"); throw new Error("no_rid"); }
  for (const rid of rids) {
    try { return await fetchKuwoByRid(rid, song, reqMs, tier >= 3, trace, quality); } catch {}
  }
  trace.push("kw:fail");
  throw new Error("kw_fail");
}
