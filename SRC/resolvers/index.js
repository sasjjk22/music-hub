import { NE_HEADERS, getRuntimeCfg, getSourceRankScore } from "../config.js";
import {
  fetchTimeout, raceWithDeadline, normalizeName, mapNeteaseSong,
  validateNeteaseSongId, isStrictSong, artistIdentityMatches,
  debugAudioSummary, getSongDifficulty, curatedTrackSourceIds,
} from "../utils.js";
import { normalizeQuality } from "../quality.js";
import { raceKuwoAll } from "./kuwo.js";
import { raceGDStudio, collectGDStudioAll } from "./gdstudio.js";
import { MIGU_DEFAULT_BASE, fetchMiguDetail, miguRateFormatOptions, raceMigu } from "./migu.js";
import { raceVKeys, collectVKeysAll } from "./vkeys.js";
import { fallbackBilibiliAudio } from "./bili.js";
import { raceBakaKugou, raceMeting } from "./meting_kg.js";

export async function resolvePlayUrl(song, quality, env, prefer = "", skip = "", forceTier = 0, debugMode = false) {
  const qLevel = normalizeQuality(quality);
  const ids = JSON.parse(song.source_ids_json || "{}");
  if (!ids.netease && String(song.ext_source || "").toLowerCase() === "netease" && /^\d+$/.test(String(song.ext_id || ""))) {
    ids.netease = String(song.ext_id);
  }
  if (!ids.migu && String(song.ext_source || "").toLowerCase() === "migu" && /^\d+$/.test(String(song.ext_id || ""))) {
    ids.migu = String(song.ext_id);
  }
  const curatedIds = curatedTrackSourceIds(song);
  for (const [sourceId, sourceValue] of Object.entries(curatedIds)) ids[sourceId] = sourceValue;
  song = { ...song, source_ids_json: JSON.stringify(ids) };

  const trace = [];
  const debugSources = [];
  const outcomes = [];
  const cfg = await getRuntimeCfg(env), srcMap = new Map(cfg.sources.map((s) => [s.id, s]));
  const isEnabled = (id) => { const s = srcMap.get(id); return !s || Number(s.enabled) === 1; };
  const strictIdentity = isStrictSong(song);

  if (ids.r2 && env.R2 && env.R2_PUBLIC_URL) {
    const r2Url = `${env.R2_PUBLIC_URL.replace(/\/$/, "")}/${ids.r2}`;
    if (debugMode) debugSources.push({ source: "r2", status: "hit", ms: 0, route: r2Url, detail: "R2 静态直链" });
    return { url: r2Url, source: "r2", tier: 1, quality: qLevel, trace, outcomes, ...(debugMode ? { debugSources } : {}) };
  }
  if (ids.msr && isEnabled("msr")) {
    const msrBase = (srcMap.get("msr")?.endpoint || "https://monster-siren.hypergryph.com/api").replace(/\/$/, "");
    const t0 = Date.now(), msrRoute = `${msrBase}/song/${ids.msr}`;
    try {
      const u = (await (await fetchTimeout(msrRoute, {}, 4500)).json())?.data?.sourceUrl;
      if (u) {
        outcomes.push({ source: "msr", status: "hit", ms: Date.now() - t0 });
        if (debugMode) debugSources.push({ source: "msr", status: "hit", ms: Date.now() - t0, route: msrRoute, detail: "塞壬官方直连" });
        return { url: u, source: "msr", tier: 1, quality: "lossless", trace, outcomes, ...(debugMode ? { debugSources } : {}) };
      }
    } catch (e) {
      trace.push("msr:err");
      outcomes.push({ source: "msr", status: "failed", ms: Date.now() - t0 });
      if (debugMode) debugSources.push({ source: "msr", status: "error", ms: Date.now() - t0, route: msrRoute, error: e?.message || "msr_err" });
    }
  }

  const skipSet = new Set(String(skip || "").split(",").map((x) => x.trim()).filter(Boolean));
  if (skipSet.has("kuwo") && ids.kuwo) { delete ids.kuwo; song = { ...song, source_ids_json: JSON.stringify(ids) }; }

  const tier = getSongDifficulty(song, ids, forceTier);
  const totalMs = Math.max(3000, Math.min(25000, Number(cfg.resolveTimeoutMs || 12000)));
  const reqMs = Math.max(2400, Math.min(totalMs - 600, Math.round(totalMs * 0.72)));
  const strictIdCheck = strictIdentity && ids.netease ? validateNeteaseSongId(song, ids.netease) : Promise.resolve(true);
  trace.push(`T${tier}`, `Q:${qLevel}`, `L${totalMs}`);

  const trackSource = (name, runFn) => {
    const t0 = Date.now(), sTrace = [];
    return runFn(sTrace).then((res) => {
      const ms = Date.now() - t0;
      trace.push(...sTrace);
      outcomes.push({ source: name, status: "hit", ms });
      if (debugMode) debugSources.push({ source: name, status: "hit", ms, detail: res.source, trace: sTrace });
      return res;
    }).catch((err) => {
      const ms = Date.now() - t0;
      trace.push(...sTrace);
      outcomes.push({ source: name, status: "failed", ms });
      if (debugMode) debugSources.push({ source: name, status: "failed", ms, error: err?.message || String(err), trace: sTrace });
      throw err;
    });
  };

  let settled = false;
  const pool = [];
  const addPool = (id, defaultPri, runFn) => {
    if (skipSet.has(id) || !isEnabled(id)) return;
    pool.push({ id, rank: getSourceRankScore(id, srcMap, cfg.sourceStats, defaultPri), run: runFn });
  };

  if (prefer === "migu") {
    if (!isEnabled("migu")) return { error: "咪咕音源已在后台停用", tier, trace, outcomes, ...(debugMode ? { debugSources } : {}) };
    addPool("migu", 15, (st) => raceMigu(song, ids, st, srcMap.get("migu")?.endpoint || MIGU_DEFAULT_BASE, reqMs, cfg.junkWords, qLevel));
  } else if (prefer === "kuwo") {
    if (!isEnabled("kuwo")) return { error: "酷我音源已在后台停用", tier, trace, outcomes, ...(debugMode ? { debugSources } : {}) };
    addPool("kuwo", 8, (st) => raceKuwoAll(song, ids, st, cfg.junkWords, tier, reqMs, qLevel));
  } else {
    addPool("kuwo", 8, (st) => raceKuwoAll(song, ids, st, cfg.junkWords, tier, reqMs, qLevel));
    addPool("gdstudio", 10, (st) => raceGDStudio(song, ids, st, srcMap.get("gdstudio")?.endpoint || "https://music-api.gdstudio.xyz/api.php", cfg.junkWords, reqMs, strictIdCheck, qLevel));
    addPool("vkeys", 12, (st) => raceVKeys(song, ids, st, srcMap.get("vkeys")?.endpoint || "https://api.vkeys.cn/v2/music", cfg.junkWords, tier, strictIdCheck, reqMs, qLevel));
    if (ids.netease) addPool("meting", 14, (st) => raceMeting(srcMap.get("meting")?.endpoint || "https://api.injahow.cn/meting/", "meting_injahow", ids.netease, song.duration, st, reqMs));
    addPool("migu", 25, (st) => raceMigu(song, ids, st, srcMap.get("migu")?.endpoint || MIGU_DEFAULT_BASE, reqMs, cfg.junkWords, qLevel));
    addPool("kugou", 30, (st) => raceBakaKugou(song, st, srcMap.get("kugou")?.endpoint || "https://api.baka.plus/meting/", cfg.junkWords, reqMs, qLevel));
    addPool("bili", 60, async (st) => {
      const r = await fallbackBilibiliAudio(song, ids, st, srcMap.get("bili")?.endpoint || "https://api.bilibili.com", cfg.junkWords, reqMs, qLevel);
      if (!r) throw new Error(st.join(",") || "bili_empty");
      return r;
    });
  }

  pool.sort((a, b) => a.rank - b.rank);
  const raceList = pool.map((item, idx) => (async () => {
    if (idx >= 4) {
      await new Promise((r) => setTimeout(r, 950));
      if (settled) throw new Error("wave1_won");
    }
    return trackSource(item.id, item.run);
  })());

  try {
    if (!raceList.length) throw new Error("no_enabled_sources");
    const winner = await raceWithDeadline(Promise.any(raceList), totalMs);
    settled = true;
    await raceWithDeadline(Promise.allSettled(raceList), debugMode ? 350 : 120).catch(() => {});
    return { ...winner, tier, trace, outcomes, ...(debugMode ? { debugSources } : {}) };
  } catch (e) {
    settled = true;
    if (e?.message === "deadline") trace.push(`deadline_${totalMs}ms`);
    return { error: "可用完整源均未命中", tier, trace, outcomes, ...(debugMode ? { debugSources } : {}) };
  }
}

export async function resolveAllPlayUrls(song, quality, env, debugMode = false, skip = "") {
  const qLevel = normalizeQuality(quality);
  const ids = JSON.parse(song.source_ids_json || "{}");
  if (!ids.netease && String(song.ext_source || "").toLowerCase() === "netease" && /^\d+$/.test(String(song.ext_id || ""))) ids.netease = String(song.ext_id);
  if (!ids.migu && String(song.ext_source || "").toLowerCase() === "migu" && /^\d+$/.test(String(song.ext_id || ""))) ids.migu = String(song.ext_id);
  const curatedIds = curatedTrackSourceIds(song);
  for (const [k, v] of Object.entries(curatedIds)) ids[k] = v;
  song = { ...song, source_ids_json: JSON.stringify(ids) };

  const cfg = await getRuntimeCfg(env), srcMap = new Map(cfg.sources.map((s) => [s.id, s]));
  const skipSet = new Set(String(skip || "").split(",").map((x) => x.trim()).filter(Boolean));
  const isEnabled = (id) => { if (skipSet.has(id)) return false; const s = srcMap.get(id); return !s || Number(s.enabled) === 1; };
  const tier = getSongDifficulty(song, ids, 0);
  const totalMs = Math.max(3000, Math.min(25000, Number(cfg.resolveTimeoutMs || 12000)));
  const reqMs = Math.max(2400, Math.min(totalMs - 600, Math.round(totalMs * 0.78)));
  const strictIdentity = isStrictSong(song);
  const strictIdCheck = strictIdentity && ids.netease ? validateNeteaseSongId(song, ids.netease) : Promise.resolve(true);
  const hits = [], seenUrl = new Set(), debugSources = [], outcomes = [];

  const pushHit = (item) => {
    if (!item || !item.url || seenUrl.has(item.url)) return;
    seenUrl.add(item.url);
    hits.push(item);
  };
  const runSingle = async (name, enabled, fn) => {
    const t0 = Date.now(), st = [];
    if (!enabled) { if (debugMode) debugSources.push({ source: name, status: "disabled", ms: 0, error: "disabled" }); return; }
    try {
      const r = await raceWithDeadline(fn(st), totalMs);
      const ms = Date.now() - t0;
      if (r && r.url) {
        pushHit({ ...r, ms });
        outcomes.push({ source: name, status: "hit", ms });
        if (debugMode) debugSources.push({ source: name, status: "hit", ms, detail: r.source, trace: st });
      } else {
        outcomes.push({ source: name, status: "failed", ms });
        if (debugMode) debugSources.push({ source: name, status: "failed", ms, error: "empty", trace: st });
      }
    } catch (e) {
      const ms = Date.now() - t0;
      outcomes.push({ source: name, status: "failed", ms });
      if (debugMode) debugSources.push({ source: name, status: "failed", ms, error: e?.message || String(e), trace: st });
    }
  };

  const jobs = [];
  if (ids.r2 && env.R2 && env.R2_PUBLIC_URL) pushHit({ url: `${env.R2_PUBLIC_URL.replace(/\/$/, "")}/${ids.r2}`, source: "r2", ms: 0 });
  if (ids.msr && isEnabled("msr")) {
    jobs.push(runSingle("msr", true, async () => {
      const msrBase = (srcMap.get("msr")?.endpoint || "https://monster-siren.hypergryph.com/api").replace(/\/$/, "");
      const u = (await (await fetchTimeout(`${msrBase}/song/${ids.msr}`, {}, 4000)).json())?.data?.sourceUrl;
      if (!u) throw new Error("msr_empty");
      return { url: u, source: "msr" };
    }));
  }
  jobs.push(runSingle("kuwo", isEnabled("kuwo"), (st) => raceKuwoAll(song, ids, st, cfg.junkWords, Math.min(tier, 3), reqMs, qLevel)));
  jobs.push((async () => {
    const t0 = Date.now(), st = [];
    if (!isEnabled("gdstudio")) { if (debugMode) debugSources.push({ source: "gdstudio", status: "disabled", ms: 0 }); return; }
    const list = await raceWithDeadline(collectGDStudioAll(song, ids, st, srcMap.get("gdstudio")?.endpoint || "https://music-api.gdstudio.xyz/api.php", cfg.junkWords, reqMs, strictIdCheck, qLevel), totalMs).catch(() => []);
    const ms = Date.now() - t0;
    list.forEach(pushHit);
    outcomes.push({ source: "gdstudio", status: list.length ? "hit" : "failed", ms });
    if (debugMode) debugSources.push({ source: "gdstudio", status: list.length ? "hit" : "failed", ms, detail: list.map((x) => x.source).join(","), trace: st });
  })());
  jobs.push((async () => {
    const t0 = Date.now(), st = [];
    if (!isEnabled("vkeys")) { if (debugMode) debugSources.push({ source: "vkeys", status: "disabled", ms: 0 }); return; }
    const list = await raceWithDeadline(collectVKeysAll(song, ids, st, srcMap.get("vkeys")?.endpoint || "https://api.vkeys.cn/v2/music", cfg.junkWords, reqMs, strictIdCheck, qLevel), totalMs).catch(() => []);
    const ms = Date.now() - t0;
    list.forEach(pushHit);
    outcomes.push({ source: "vkeys", status: list.length ? "hit" : "failed", ms });
    if (debugMode) debugSources.push({ source: "vkeys", status: list.length ? "hit" : "failed", ms, detail: list.map((x) => x.source).join(","), trace: st });
  })());
  jobs.push(runSingle("kugou", isEnabled("kugou"), (st) => raceBakaKugou(song, st, srcMap.get("kugou")?.endpoint || "https://api.baka.plus/meting/", cfg.junkWords, reqMs, qLevel)));
  jobs.push(runSingle("migu", isEnabled("migu"), (st) => raceMigu(song, ids, st, srcMap.get("migu")?.endpoint || MIGU_DEFAULT_BASE, reqMs, cfg.junkWords, qLevel)));
  if (ids.netease) jobs.push(runSingle("meting", isEnabled("meting"), (st) => raceMeting(srcMap.get("meting")?.endpoint || "https://api.injahow.cn/meting/", "meting_injahow", ids.netease, song.duration, st, reqMs)));
  jobs.push(runSingle("bili", isEnabled("bili"), (st) => fallbackBilibiliAudio(song, ids, st, srcMap.get("bili")?.endpoint || "https://api.bilibili.com", cfg.junkWords, reqMs, qLevel)));

  await Promise.allSettled(jobs);
  return { sources: hits, tier, outcomes, debugSources };
}

function parseMusicShareReference(rawUrl) {
  const raw = String(rawUrl || "").trim();
  if (!raw) return null;
  let u;
  try { u = new URL(raw); } catch { throw new Error("share_url_invalid"); }
  const host = u.hostname.toLowerCase();
  const id = String(u.searchParams.get("id") || (u.pathname.match(/\/(?:song|music\/song)\/(\d+)/i) || [])[1] || "");
  if (!/^\d+$/.test(id)) throw new Error("share_id_not_found");
  if (["y.music.163.com", "music.163.com", "m.music.163.com"].includes(host)) return { platform: "netease", id, host };
  if (["h5.nf.migu.cn", "music.migu.cn", "m.music.migu.cn", "app.c.nf.migu.cn"].includes(host)) return { platform: "migu", id, host };
  throw new Error("share_host_not_supported");
}

export async function fetchNeteaseDebugMetadata(songId, timeoutMs = 5000) {
  const id = String(songId || "");
  if (!/^\d+$/.test(id)) throw new Error("netease_bad_song_id");
  const response = await fetchTimeout("https://music.163.com/api/v3/song/detail", {
    method: "POST",
    headers: { ...NE_HEADERS, "Content-Type": "application/x-www-form-urlencoded" },
    body: "c=" + encodeURIComponent(JSON.stringify([{ id: Number(id) }])),
  }, timeoutMs);
  if (!response.ok) throw new Error(`netease_detail_http_${response.status}`);
  const contentType = (response.headers.get("content-type") || "").toLowerCase();
  if (contentType && !contentType.includes("json")) throw new Error("netease_detail_non_json");
  const payload = await response.json();
  const mapped = mapNeteaseSong(payload?.songs?.[0] || payload?.data?.songs?.[0] || payload?.data?.song || null);
  if (!mapped) throw new Error("netease_detail_empty");
  return { id, title: mapped.title, artist: mapped.artist, album: mapped.album, duration: mapped.duration, cover: mapped.cover, metadataOk: true };
}

function summarizeDebugHit(hit) {
  return { source: String(hit?.source || "unknown"), quality: String(hit?.quality || ""), tier: Number(hit?.tier || 0), audio: debugAudioSummary(hit?.url), urlExposed: false };
}

export async function runSongResolveDebug(body, env) {
  const startedAt = Date.now();
  const shareUrl = String(body?.shareUrl || "").trim().slice(0, 1200);
  const requestedTitle = String(body?.title || "").trim().slice(0, 120);
  const requestedArtist = String(body?.artist || "").trim().slice(0, 120);
  const requestedDuration = Math.max(0, Math.min(3600, Number(body?.duration || 0)));
  const qLevel = normalizeQuality(body?.quality || "high");
  const output = { ok: false, note: "仅抓取公开元数据并测试平台正常授权返回的播放地址；不写入 D1、不缓存、不输出带签名的完整播放 URL。", share: null, metadata: null, song: null, sourceResults: [] };
  let share = null;
  if (shareUrl) {
    try { share = parseMusicShareReference(shareUrl); output.share = { ...share, urlFetchedAsHtml: false, idExtracted: true }; }
    catch (e) { output.share = { error: String(e.message || e), urlFetchedAsHtml: false }; }
  }
  const explicitNeteaseId = String(body?.neteaseId || "").trim(), explicitMiguId = String(body?.miguId || "").trim();
  const neteaseId = /^\d+$/.test(explicitNeteaseId) ? explicitNeteaseId : (share?.platform === "netease" ? share.id : "");
  const miguId = /^\d+$/.test(explicitMiguId) ? explicitMiguId : (share?.platform === "migu" ? share.id : "");

  let upstreamMeta = null;
  if (neteaseId) {
    const mt0 = Date.now();
    try { upstreamMeta = await fetchNeteaseDebugMetadata(neteaseId, 5200); output.metadata = { platform: "netease", ok: true, ms: Date.now() - mt0, ...upstreamMeta }; }
    catch (e) { output.metadata = { platform: "netease", ok: false, id: neteaseId, ms: Date.now() - mt0, error: String(e.message || e) }; }
  } else if (miguId) {
    const mt0 = Date.now(), mtTrace = [];
    try {
      const item = await fetchMiguDetail(miguId, MIGU_DEFAULT_BASE, 5200, mtTrace);
      upstreamMeta = { id: miguId, title: item.title, artist: item.artist, album: item.album, duration: item.duration, cover: item.cover, contentId: item.contentId, copyrightIdPresent: Boolean(item.copyrightId), formats: miguRateFormatOptions(item).map((f) => ({ toneFlag: f.toneFlag, resourceType: f.resourceType })) };
      output.metadata = { platform: "migu", ok: true, ms: Date.now() - mt0, ...upstreamMeta, trace: mtTrace };
    } catch (e) { output.metadata = { platform: "migu", ok: false, id: miguId, ms: Date.now() - mt0, error: String(e.message || e), trace: mtTrace }; }
  }

  const title = requestedTitle || upstreamMeta?.title || "", artist = requestedArtist || upstreamMeta?.artist || "", duration = requestedDuration || Number(upstreamMeta?.duration || 0);
  if (!title || !artist) { output.error = "请填写歌名和歌手，或提供可解析出歌曲详情的分享链接。"; output.ms = Date.now() - startedAt; return output; }
  const song = { title, artist, duration, album: String(body?.album || upstreamMeta?.album || ""), source_ids_json: "{}" };
  const ids = {}; if (neteaseId) ids.netease = neteaseId; if (miguId) ids.migu = miguId;
  song.source_ids_json = JSON.stringify(ids);
  const identity = upstreamMeta ? { titleMatch: normalizeName(upstreamMeta.title) === normalizeName(title), artistMatch: artistIdentityMatches(upstreamMeta.artist, artist), durationMatch: !(duration > 0 && upstreamMeta.duration > 0) || Math.abs(duration - upstreamMeta.duration) <= 20 } : null;
  if (identity) identity.ok = identity.titleMatch && identity.artistMatch && identity.durationMatch;
  output.song = { title, artist, album: song.album, duration, difficulty: getSongDifficulty(song, ids), ids, shareMetadataIdentity: identity };

  const cfg = await getRuntimeCfg(env), srcMap = new Map((cfg.sources || []).map((x) => [x.id, x]));
  const enabled = (id) => { const row = srcMap.get(id); return !row || Number(row.enabled) === 1; };
  const tier = getSongDifficulty(song, ids), strictIdAllowed = identity ? Boolean(identity.ok) : true, reqMs = 6500;
  const neteaseIdCheck = Promise.resolve(strictIdAllowed);
  const jobs = [
    ["kuwo", enabled("kuwo"), (trace) => raceKuwoAll(song, ids, trace, cfg.junkWords, tier, reqMs, qLevel)],
    ["gdstudio", enabled("gdstudio"), (trace) => raceGDStudio(song, ids, trace, srcMap.get("gdstudio")?.endpoint || "https://music-api.gdstudio.xyz/api.php", cfg.junkWords, reqMs, neteaseIdCheck, qLevel)],
    ["vkeys", enabled("vkeys"), (trace) => raceVKeys(song, ids, trace, srcMap.get("vkeys")?.endpoint || "https://api.vkeys.cn/v2/music", cfg.junkWords, tier, neteaseIdCheck, reqMs, qLevel)],
    ["kugou", enabled("kugou"), (trace) => raceBakaKugou(song, trace, srcMap.get("kugou")?.endpoint || "https://api.baka.plus/meting/", cfg.junkWords, reqMs, qLevel)],
    ["migu", enabled("migu"), (trace) => raceMigu(song, ids, trace, srcMap.get("migu")?.endpoint || MIGU_DEFAULT_BASE, 5500, cfg.junkWords, qLevel)],
    ["meting", Boolean(neteaseId) && enabled("meting"), (trace) => raceMeting(srcMap.get("meting")?.endpoint || "https://api.injahow.cn/meting/", "meting", neteaseId, duration, trace, 5500)],
  ];
  const sourceResults = await Promise.all(jobs.map(async ([name, isOn, run]) => {
    const trace = [], t0 = Date.now();
    if (!isOn) return { name, status: name === "meting" && !neteaseId ? "skipped_no_netease_id" : "disabled", ok: false, ms: 0, trace: [] };
    try { const hit = await raceWithDeadline(run(trace), 12000); return { name, status: "resolved", ok: true, ms: Date.now() - t0, result: summarizeDebugHit(hit), trace }; }
    catch (e) { return { name, status: "failed", ok: false, ms: Date.now() - t0, error: String(e.message || e).slice(0, 100), trace }; }
  }));
  output.sourceResults = sourceResults;
  output.ok = sourceResults.some((x) => x.ok);
  output.ms = Date.now() - startedAt;
  output.summary = { resolvedSources: sourceResults.filter((x) => x.ok).map((x) => x.name), failedSources: sourceResults.filter((x) => !x.ok && x.status === "failed").map((x) => x.name), disabledSources: sourceResults.filter((x) => x.status.startsWith("disabled")).map((x) => x.name) };
  return output;
}
