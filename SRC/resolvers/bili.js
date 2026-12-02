import { UA, DEFAULT_JUNK_WORDS, BILI_MIXIN_TAB } from "../config.js";
import {
  fetchTimeout, digestHex, normalizeName, splitFirstArtist,
  decodeHtml, isStrictSong, pushDebugTrace, scoreCandidate,
} from "../utils.js";

let biliAuthCache = { buvid3: "", buvid4: "", imgKey: "", subKey: "", ts: 0 };

async function getBiliAuth(base = "https://api.bilibili.com") {
  const now = Date.now();
  if (biliAuthCache.buvid3 && biliAuthCache.imgKey && now - biliAuthCache.ts < 1800 * 1000) return biliAuthCache;
  const spiRes = await fetchTimeout(`${base}/x/frontend/finger/spi`, { headers: { "User-Agent": UA, Referer: "https://www.bilibili.com/" } }, 2800).catch(() => null);
  const spi = (spiRes && spiRes.ok) ? ((await spiRes.json().catch(() => ({})))?.data || {}) : {};
  const b3 = spi.b_3 || crypto.randomUUID(), b4 = spi.b_4 || "";
  const cookie = `buvid3=${b3}; buvid4=${b4}`;
  const navRes = await fetchTimeout(`${base}/x/web-interface/nav`, { headers: { "User-Agent": UA, Referer: "https://www.bilibili.com/", Cookie: cookie } }, 3000).catch(() => null);
  const nav = (navRes && navRes.ok) ? ((await navRes.json().catch(() => ({})))?.data || {}) : {};
  const wbi = nav?.wbi_img || {};
  const imgKey = (wbi.img_url || "").split("/").pop().split(".")[0];
  const subKey = (wbi.sub_url || "").split("/").pop().split(".")[0];
  biliAuthCache = { buvid3: b3, buvid4: b4, imgKey, subKey, ts: now };
  return biliAuthCache;
}

async function signBiliWbi(params, imgKey, subKey) {
  const orig = imgKey + subKey;
  const mixinKey = BILI_MIXIN_TAB.map((i) => orig[i] || "").join("").slice(0, 32);
  const all = { ...params, wts: Math.floor(Date.now() / 1000) };
  const query = Object.keys(all).sort().map((k) => `${encodeURIComponent(k)}=${encodeURIComponent(String(all[k]).replace(/[!'()*]/g, ""))}`).join("&");
  return `${query}&w_rid=${await digestHex("MD5", query + mixinKey)}`;
}

export async function fallbackBilibiliAudio(song, ids, trace, biliBase = "https://api.bilibili.com", junkWords = DEFAULT_JUNK_WORDS, reqMs = 5000) {
  const strict = isStrictSong(song);
  try {
    const base = biliBase.replace(/\/$/, "");
    const auth = await getBiliAuth(base);
    const cookie = `buvid3=${auth?.buvid3 || crypto.randomUUID()}; buvid4=${auth?.buvid4 || ""}`;
    let bvid = ids.bili || "";
    if (!bvid) {
      const cleanArtist = splitFirstArtist(song.artist || "");
      const kw = `${normalizeName(song.title)} ${cleanArtist}`.trim();
      let searchUrl = `${base}/x/web-interface/search/all/v2?keyword=${encodeURIComponent(kw)}`;
      if (auth?.imgKey && auth?.subKey) {
        const qs = await signBiliWbi({ search_type: "video", keyword: kw, page: 1, page_size: 10 }, auth.imgKey, auth.subKey);
        searchUrl = `${base}/x/web-interface/wbi/search/type?${qs}`;
      }
      pushDebugTrace(trace, `bili:route=${searchUrl.split("?")[0]}?keyword=${encodeURIComponent(kw)}`);
      const sRes = await fetchTimeout(searchUrl, { headers: { "User-Agent": UA, Referer: "https://search.bilibili.com/", Cookie: cookie } }, reqMs);
      if (!sRes.ok || !(sRes.headers.get("content-type") || "").includes("json")) { trace.push(`bili:http${sRes.status}`); return null; }
      const sJson = await sRes.json();
      if (sJson.code !== 0) { trace.push(`bili_s:${sJson.code}`); return null; }
      const rawRes = sJson?.data?.result || [];
      const vGroup = Array.isArray(rawRes) ? rawRes.find((g) => g.result_type === "video") : null;
      const list = vGroup ? (vGroup.data || []) : (Array.isArray(rawRes) ? rawRes : []);
      if (!list.length) { trace.push("bili:no_res"); return null; }
      const noise = ["翻唱", "教学", "吉他", "钢琴", "伴奏", "鬼畜", "reaction", "指弹", "弹唱", "二创", "清唱"];
      let best = null, bsc = -999;
      for (const it of list.slice(0, 10)) {
        const rawT = decodeHtml(String(it.title || "").replace(/<[^>]+>/g, ""));
        const p = String(it.duration || "").split(":").map(Number);
        const d = p.length === 2 ? p[0] * 60 + p[1] : (p.length === 3 ? p[0] * 3600 + p[1] * 60 + p[2] : 0);
        if (d < 30 || d > 600) continue;
        let sc = scoreCandidate(rawT, rawT + " " + (it.author || ""), song.title, song.artist, d, song.duration, junkWords, false);
        if (noise.some((nw) => rawT.toLowerCase().includes(nw) && !song.title.toLowerCase().includes(nw))) continue;
        if (rawT.toLowerCase().includes("mv") || rawT.toLowerCase().includes("官方") || rawT.toLowerCase().includes("原版")) sc += 25;
        if (sc > bsc) { bsc = sc; best = it; }
      }
      if (!best || bsc < (strict ? 55 : 10)) { trace.push(`bili:mismatch(${bsc})`); return null; }
      bvid = best.bvid;
    }
    const vRes = await fetchTimeout(`${base}/x/web-interface/view?bvid=${bvid}`, { headers: { "User-Agent": UA, Referer: "https://www.bilibili.com/" } }, reqMs);
    if (!vRes.ok || !(vRes.headers.get("content-type") || "").toLowerCase().includes("json")) { trace.push(`bili_v:${vRes.status}`); return null; }
    const cid = (await vRes.json().catch(() => ({})))?.data?.cid;
    if (!cid) { trace.push("bili:no_cid"); return null; }
    for (const fnval of [4048, 1]) {
      const uRes = await fetchTimeout(`${base}/x/player/playurl?bvid=${bvid}&cid=${cid}&qn=64&fnval=${fnval}&otype=json`, { headers: { "User-Agent": UA, Referer: `https://www.bilibili.com/video/${bvid}`, Cookie: cookie } }, reqMs);
      if (!uRes.ok || !(uRes.headers.get("content-type") || "").toLowerCase().includes("json")) continue;
      const uData = (await uRes.json().catch(() => ({})))?.data;
      const audios = uData?.dash?.audio || [];
      if (audios.length) {
        audios.sort((a, b) => (b.bandwidth || 0) - (a.bandwidth || 0));
        const su = audios[0].baseUrl || audios[0].base_url || audios[0].backupUrl?.[0];
        if (su) return { url: su, needProxy: true, source: "bili", biliId: bvid };
      }
      if (uData?.durl?.[0]?.url) return { url: uData.durl[0].url, needProxy: true, source: "bili", biliId: bvid };
    }
    trace.push("bili:no_stream");
  } catch (e) { trace.push(`bili:${e.name}`); }
  return null;
}
