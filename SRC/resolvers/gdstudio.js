import { UA, DEFAULT_JUNK_WORDS } from "../config.js";
import {
  fetchTimeout, raceWithDeadline, normalizeName, splitFirstArtist,
  summarizeAggregateError, isBasicAudioUrl, verifyNot30sTrial, isStrictSong,
  debugMetaText, pushDebugTrace, scoreCandidate,
} from "../utils.js";

export async function raceGDStudio(song, ids, trace, gdBase = "https://music-api.gdstudio.xyz/api.php", junkWords = DEFAULT_JUNK_WORDS, reqMs = 6000, strictIdCheck = Promise.resolve(true)) {
  const cleanArtist = splitFirstArtist(song.artist || "");
  const kw = `${normalizeName(song.title)} ${cleanArtist}`.trim();
  const sep = gdBase.includes("?") ? "&" : "?";
  const base = gdBase.includes("use_xbridge3") ? gdBase : `${gdBase}${sep}use_xbridge3=true`;
  const hdrs = { "User-Agent": UA, Accept: "application/json", Referer: "https://music.gdstudio.xyz/", Origin: "https://music.gdstudio.xyz" };
  const strict = isStrictSong(song);
  const providers = strict ? ["netease", "joox"] : ["joox", "kugou", "netease"];
  const tasks = providers.map(async (plat) => {
    try {
      const sUrl = `${base}&types=search&source=${plat}&name=${encodeURIComponent(kw)}&count=6&pages=1`;
      pushDebugTrace(trace, `gd:${plat}:route=${sUrl}`);
      const sr = await fetchTimeout(sUrl, { headers: hdrs }, reqMs);
      if (!sr.ok) throw new Error(`search_http_${sr.status}`);
      const ct = (sr.headers.get("content-type") || "").toLowerCase();
      if (ct && !ct.includes("json")) throw new Error("search_non_json");
      const arr = await sr.json();
      if (!Array.isArray(arr) || !arr.length) throw new Error("search_empty");
      let best = null, bsc = -100;
      const rankedMeta = [];
      for (const item of arr) {
        const sc = scoreCandidate(item.name, item.artist, song.title, song.artist, Number(item.duration || 0), song.duration, junkWords, strict, item.album || "");
        rankedMeta.push({ item, sc });
        if (sc > bsc) { bsc = sc; best = item; }
      }
      pushDebugTrace(trace, `gd:${plat}:search_candidates_${arr.length}`);
      rankedMeta.sort((a, b) => b.sc - a.sc);
      for (const c of rankedMeta.slice(0, 3)) pushDebugTrace(trace, `gd:${plat}:candidate:${debugMetaText(c.item.name)}/${debugMetaText(c.item.artist, 30)}/${Number(c.item.duration || 0)}s/score${c.sc}`);
      if (!best || bsc < (strict ? 80 : 20)) throw new Error("candidate_mismatch");
      const ur = await fetchTimeout(`${base}&types=url&source=${plat}&id=${encodeURIComponent(best.id)}&br=320`, { headers: hdrs }, reqMs);
      if (!ur.ok) throw new Error(`url_http_${ur.status}`);
      const uct = (ur.headers.get("content-type") || "").toLowerCase();
      if (uct && !uct.includes("json")) throw new Error("url_non_json");
      const d = await ur.json();
      if (d?.size && song.duration >= 90 && Number(d.size) < Math.max(320, song.duration * 2.8)) throw new Error("suspicious_size");
      const real = await verifyNot30sTrial(d?.url, song.duration, {}, 44, false, trace);
      if (!real) throw new Error("audio_probe_rejected");
      return { url: real, source: `gd:${plat}` };
    } catch (error) {
      const reason = String(error?.message || "error").replace(/[^a-zA-Z0-9_:-]/g, "_").slice(0, 42);
      trace.push(`gd:${plat}:${reason}`);
      throw error;
    }
  });

  if (ids.netease) {
    tasks.push((async () => {
      if (strict && !(await strictIdCheck)) throw new Error("netease_id_identity_mismatch");
      const uUrl = `${base}&types=url&source=netease&id=${encodeURIComponent(ids.netease)}&br=320`;
      pushDebugTrace(trace, `gd:netease-id:route=${uUrl}`);
      const ur = await fetchTimeout(uUrl, { headers: hdrs }, reqMs);
      if (!ur.ok) throw new Error(`netease_id_http_${ur.status}`);
      const ct = (ur.headers.get("content-type") || "").toLowerCase();
      if (ct && !ct.includes("json")) throw new Error("netease_id_non_json");
      const d = await ur.json();
      if (d?.size && song.duration >= 90 && Number(d.size) < Math.max(320, song.duration * 2.8)) throw new Error("netease_id_suspicious_size");
      const real = await verifyNot30sTrial(d?.url, song.duration, {}, 44, false, trace);
      if (!real) throw new Error("netease_id_audio_rejected");
      return { url: real, source: "gd:netease-id" };
    })().catch((error) => {
      const reason = String(error?.message || "error").replace(/[^a-zA-Z0-9_:-]/g, "_").slice(0, 42);
      trace.push(`gd:netease-id:${reason}`);
      throw error;
    }));
  }
  try { return await Promise.any(tasks); }
  catch (error) { trace.push(`gd:fail[${summarizeAggregateError(error)}]`); throw new Error("gd_fail"); }
}

export async function collectGDStudioAll(song, ids, trace, gdBase = "https://music-api.gdstudio.xyz/api.php", junkWords = DEFAULT_JUNK_WORDS, reqMs = 7000, strictIdCheck = Promise.resolve(true)) {
  const cleanArtist = splitFirstArtist(song.artist || "");
  const kw = `${normalizeName(song.title)} ${cleanArtist}`.trim();
  const sep = gdBase.includes("?") ? "&" : "?";
  const base = gdBase.includes("use_xbridge3") ? gdBase : `${gdBase}${sep}use_xbridge3=true`;
  const hdrs = { "User-Agent": UA, Accept: "application/json", Referer: "https://music.gdstudio.xyz/", Origin: "https://music.gdstudio.xyz" };
  const strict = isStrictSong(song);
  const providers = ["joox", "kugou", "netease"];
  const tasks = providers.map((plat) => raceWithDeadline((async () => {
    const t0 = Date.now();
    try {
      const sUrl = `${base}&types=search&source=${plat}&name=${encodeURIComponent(kw)}&count=6&pages=1`;
      const sr = await fetchTimeout(sUrl, { headers: hdrs }, reqMs);
      if (!sr.ok) throw new Error(`search_http_${sr.status}`);
      const arr = await sr.json();
      if (!Array.isArray(arr) || !arr.length) throw new Error("search_empty");
      let best = null, bsc = -100;
      for (const item of arr) {
        const sc = scoreCandidate(item.name, item.artist, song.title, song.artist, Number(item.duration || 0), song.duration, junkWords, strict, item.album || "");
        if (sc > bsc) { bsc = sc; best = item; }
      }
      if (!best || bsc < (strict ? 80 : 20)) throw new Error(`mismatch(${bsc})`);
      const ur = await fetchTimeout(`${base}&types=url&source=${plat}&id=${encodeURIComponent(best.id)}&br=320`, { headers: hdrs }, reqMs);
      if (!ur.ok) throw new Error(`url_http_${ur.status}`);
      const d = await ur.json();
      if (!isBasicAudioUrl(d?.url)) throw new Error("empty_url");
      if (d?.size && song.duration >= 90 && Number(d.size) < Math.max(320, song.duration * 2.8)) throw new Error(`small_size(${d.size})`);
      const real = d?.size ? d.url : await verifyNot30sTrial(d.url, song.duration, {}, 44, false, trace);
      if (!real) throw new Error("trial_rejected");
      return { url: real, source: `gd:${plat}`, ms: Date.now() - t0 };
    } catch (e) {
      pushDebugTrace(trace, `gd:${plat}:${String(e?.message || e).slice(0, 40)}`);
      return null;
    }
  })(), reqMs).catch(() => { pushDebugTrace(trace, `gd:${plat}:deadline`); return null; }));

  if (ids.netease) {
    tasks.push(raceWithDeadline((async () => {
      const t0 = Date.now();
      try {
        if (strict && !(await strictIdCheck)) throw new Error("id_mismatch");
        const ur = await fetchTimeout(`${base}&types=url&source=netease&id=${encodeURIComponent(ids.netease)}&br=320`, { headers: hdrs }, reqMs);
        if (!ur.ok) throw new Error(`http_${ur.status}`);
        const d = await ur.json();
        if (!isBasicAudioUrl(d?.url)) throw new Error("empty_url");
        if (d?.size && song.duration >= 90 && Number(d.size) < Math.max(320, song.duration * 2.8)) throw new Error("small_size");
        const real = d?.size ? d.url : await verifyNot30sTrial(d.url, song.duration, {}, 44, false, trace);
        if (!real) throw new Error("trial_rejected");
        return { url: real, source: "gd:netease-id", ms: Date.now() - t0 };
      } catch (e) {
        pushDebugTrace(trace, `gd:netease-id:${String(e?.message || e).slice(0, 40)}`);
        return null;
      }
    })(), reqMs).catch(() => null));
  }
  return (await Promise.all(tasks)).filter(Boolean);
}
