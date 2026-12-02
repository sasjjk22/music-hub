import { UA, DEFAULT_JUNK_WORDS, TIER_CFG } from "../config.js";
import {
  fetchTimeout, normalizeName, splitFirstArtist, summarizeAggregateError,
  isBasicAudioUrl, parseCnInterval, verifyNot30sTrial, isStrictSong,
  debugMetaText, pushDebugTrace, scoreCandidate,
} from "../utils.js";

export async function raceVKeys(song, ids, trace, vkeysBase = "https://api.vkeys.cn/v2/music", junkWords = DEFAULT_JUNK_WORDS, tier = 3, strictIdCheck = Promise.resolve(true), reqMsOverride = 0) {
  const cfg = TIER_CFG[tier] || TIER_CFG[3];
  const reqMs = Math.max(cfg.reqMs, reqMsOverride || 0);
  const cleanArtist = splitFirstArtist(song.artist || "");
  const kw = `${normalizeName(song.title)} ${cleanArtist}`.trim();
  const primary = vkeysBase.replace(/\/$/, "");
  const endpoints = primary === "https://luoyue-api-cf.vincentzyu233.cn/v2/music"
    ? [primary]
    : [primary, "https://luoyue-api-cf.vincentzyu233.cn/v2/music"];
  const strict = isStrictSong(song);

  const qqPlan = [];
  qqPlan.push({ base: endpoints[0], tag: "vkeys:qq", n: 1, q: 3 });
  if (endpoints[1]) qqPlan.push({ base: endpoints[1], tag: "luoyue:qq", n: 1, q: 3 });
  if (tier >= 4) {
    qqPlan.push({ base: endpoints[0], tag: "vkeys:qq", n: 2, q: 2 });
    if (endpoints[1]) qqPlan.push({ base: endpoints[1], tag: "luoyue:qq", n: 2, q: 2 });
  }

  const tasks = qqPlan.map(async ({ base, tag, n, q }) => {
    const reqUrl = `${base}/tencent?word=${encodeURIComponent(kw)}&n=${n}&quality=${q}`;
    pushDebugTrace(trace, `${tag}:route=${reqUrl}`);
    const r = await fetchTimeout(reqUrl, { headers: { "User-Agent": UA } }, reqMs);
    if (!r.ok) throw new Error(`vk_http_${r.status}`);
    const d = (await r.json())?.data;
    if (!d || !isBasicAudioUrl(d.url) || d.ekey) throw new Error(d?.ekey ? "vk_ekey" : "vk_empty");
    const vkDur = parseCnInterval(d.interval);
    if (song.duration >= 90 && vkDur > 0 && (vkDur <= 65 || vkDur < song.duration * 0.72)) throw new Error("vk_30s");
    const candidateTitle = strict ? String(d.song || "") : (d.song || song.title);
    const candidateArtist = strict ? String(d.singer || "") : (d.singer || song.artist);
    const candidateScore = scoreCandidate(candidateTitle, candidateArtist, song.title, song.artist, vkDur, song.duration, junkWords, strict);
    pushDebugTrace(trace, `${tag}:candidate:${debugMetaText(candidateTitle)}/${debugMetaText(candidateArtist, 30)}/${vkDur}s/q${q}/score${candidateScore}`);
    if (candidateScore < (strict ? 80 : 15)) throw new Error("vk_mismatch");
    return { url: d.url, source: tag };
  });

  if (ids.netease) {
    tasks.push((async () => {
      if (strict && !(await strictIdCheck)) throw new Error("netease_id_identity_mismatch");
      const reqUrl = `${endpoints[0]}/netease?id=${encodeURIComponent(ids.netease)}&quality=3`;
      pushDebugTrace(trace, `vkeys:ne:route=${reqUrl}`);
      const r = await fetchTimeout(reqUrl, { headers: { "User-Agent": UA } }, reqMs);
      if (!r.ok) throw new Error(`netease_id_http_${r.status}`);
      const ct = (r.headers.get("content-type") || "").toLowerCase();
      if (ct && !ct.includes("json")) throw new Error("netease_id_non_json");
      const d = (await r.json())?.data;
      const vkDur = parseCnInterval(d?.interval);
      if (song.duration >= 90 && vkDur > 0 && (vkDur <= 65 || vkDur < song.duration * 0.72)) throw new Error("netease_id_short");
      const real = await verifyNot30sTrial(d?.url, song.duration, {}, 44, false, trace);
      if (!real) throw new Error("netease_id_audio_rejected");
      return { url: real, source: "vkeys:netease-id" };
    })());
  }
  try { return await Promise.any(tasks); }
  catch (error) { trace.push(`vkeys:fail[${summarizeAggregateError(error)}]`); throw new Error("vkeys"); }
}

export async function collectVKeysAll(song, ids, trace, vkeysBase = "https://api.vkeys.cn/v2/music", junkWords = DEFAULT_JUNK_WORDS, reqMs = 6000, strictIdCheck = Promise.resolve(true)) {
  const cleanArtist = splitFirstArtist(song.artist || "");
  const kw = `${normalizeName(song.title)} ${cleanArtist}`.trim();
  const primary = vkeysBase.replace(/\/$/, "");
  const endpoints = primary === "https://luoyue-api-cf.vincentzyu233.cn/v2/music"
    ? [[primary, "vkeys:qq"]]
    : [[primary, "vkeys:qq"], ["https://luoyue-api-cf.vincentzyu233.cn/v2/music", "luoyue:qq"]];
  const strict = isStrictSong(song);
  const tasks = endpoints.map(async ([base, tag]) => {
    const t0 = Date.now();
    try {
      const r = await fetchTimeout(`${base}/tencent?word=${encodeURIComponent(kw)}&n=1&quality=3`, { headers: { "User-Agent": UA } }, reqMs);
      if (!r.ok) throw new Error(`http_${r.status}`);
      const d = (await r.json())?.data;
      if (!d || !isBasicAudioUrl(d.url) || d.ekey) throw new Error(d?.ekey ? "ekey" : "empty");
      const vkDur = parseCnInterval(d.interval);
      if (song.duration >= 90 && vkDur > 0 && (vkDur <= 65 || vkDur < song.duration * 0.72)) throw new Error("30s");
      const sc = scoreCandidate(strict ? String(d.song || "") : (d.song || song.title), strict ? String(d.singer || "") : (d.singer || song.artist), song.title, song.artist, vkDur, song.duration, junkWords, strict);
      if (sc < (strict ? 80 : 15)) throw new Error(`mismatch(${sc})`);
      return { url: d.url, source: tag, ms: Date.now() - t0 };
    } catch (e) {
      pushDebugTrace(trace, `${tag}:${String(e?.message || e).slice(0, 40)}`);
      return null;
    }
  });
  if (ids.netease) {
    tasks.push((async () => {
      const t0 = Date.now();
      try {
        if (strict && !(await strictIdCheck)) throw new Error("id_mismatch");
        const r = await fetchTimeout(`${endpoints[0][0]}/netease?id=${encodeURIComponent(ids.netease)}&quality=3`, { headers: { "User-Agent": UA } }, reqMs);
        if (!r.ok) throw new Error(`http_${r.status}`);
        const d = (await r.json())?.data;
        if (!isBasicAudioUrl(d?.url)) throw new Error("empty");
        const vkDur = parseCnInterval(d?.interval);
        if (song.duration >= 90 && vkDur > 0 && (vkDur <= 65 || vkDur < song.duration * 0.72)) throw new Error("30s");
        const real = await verifyNot30sTrial(d.url, song.duration, {}, 44, false, trace);
        if (!real) throw new Error("trial_rejected");
        return { url: real, source: "vkeys:netease-id", ms: Date.now() - t0 };
      } catch (e) {
        pushDebugTrace(trace, `vkeys:ne:${String(e?.message || e).slice(0, 40)}`);
        return null;
      }
    })());
  }
  return (await Promise.all(tasks)).filter(Boolean);
}
