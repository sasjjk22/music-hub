import { UA, DEFAULT_JUNK_WORDS } from "../config.js";
import {
  fetchTimeout, normalizeName, splitFirstArtist, verifyNot30sTrial,
  isStrictSong, debugMetaText, pushDebugTrace, scoreCandidate,
} from "../utils.js";

export async function raceBakaKugou(song, trace, endpoint = "https://api.baka.plus/meting/", junkWords = DEFAULT_JUNK_WORDS, reqMs = 5000) {
  const cleanArtist = splitFirstArtist(song.artist || "");
  const kw = `${normalizeName(song.title)} ${cleanArtist}`.trim();
  const base = String(endpoint || "https://api.baka.plus/meting/").replace(/\/$/, "");
  try {
    const sUrl = `http://msearchcdn.kugou.com/api/v3/search/song?keyword=${encodeURIComponent(kw)}&page=1&pagesize=6`;
    pushDebugTrace(trace, `kg:route=${sUrl}`);
    const sr = await fetchTimeout(sUrl, { headers: { "User-Agent": UA } }, reqMs);
    if (!sr.ok) { trace.push(`kg:http${sr.status}`); throw new Error("kg_http"); }
    const list = (await sr.json())?.data?.info || [];
    const strict = isStrictSong(song);
    let best = null, bsc = -100;
    const rankedMeta = [];
    for (const it of list) {
      const sc = scoreCandidate(it.songname, it.singername, song.title, song.artist, it.duration, song.duration, junkWords, strict, it.album_name || it.album || "");
      rankedMeta.push({ item: it, sc });
      if (sc > bsc) { bsc = sc; best = it; }
    }
    pushDebugTrace(trace, `kg:search_candidates_${list.length}`);
    rankedMeta.sort((a, b) => b.sc - a.sc);
    for (const c of rankedMeta.slice(0, 3)) pushDebugTrace(trace, `kg:candidate:${debugMetaText(c.item.songname)}/${debugMetaText(c.item.singername, 30)}/${Number(c.item.duration || 0)}s/score${c.sc}`);
    const hash = best?.hash || best?.sqhash || best?.["320hash"];
    if (!hash || bsc < (strict ? 80 : 20)) { trace.push("kg:mismatch"); throw new Error("kg_mismatch"); }
    const u = `${base}/?server=kugou&type=url&id=${hash}&br=320`;
    const real = await verifyNot30sTrial(u, song.duration, {}, 44, true, trace);
    if (!real) { trace.push("kg:probe_rejected"); throw new Error("kg_audio_probe"); }
    return { url: real, source: "baka:kugou" };
  } catch (e) {
    if (!trace.some((t) => t.startsWith("kg:"))) trace.push("kg:fail");
    throw e;
  }
}

export async function raceMeting(baseUrl, tag, neteaseId, durationSec, trace, reqMs = 5000) {
  if (!neteaseId) throw new Error("no_id");
  const reqUrl = `${baseUrl.replace(/\/$/, "")}/?server=netease&type=song&id=${neteaseId}`;
  pushDebugTrace(trace, `${tag}:route=${reqUrl}`);
  const r = await fetchTimeout(reqUrl, { headers: { "User-Agent": UA } }, reqMs);
  if (!r.ok) { trace.push(`${tag}:${r.status}`); throw new Error(`http_${r.status}`); }
  const arr = await r.json();
  const u = Array.isArray(arr) ? arr[0]?.url : arr?.url;
  const real = await verifyNot30sTrial(u, durationSec, {}, 64, true, trace);
  if (!real) { trace.push(`${tag}:30s`); throw new Error("trial"); }
  return { url: real, source: tag };
}
