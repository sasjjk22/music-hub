import { UA, DEFAULT_JUNK_WORDS } from "../config.js";
import {
  fetchTimeout, httpsCover, toSimplified, normalizeName, splitFirstArtist,
  makeNormKey, verifyNot30sTrial, hasBadVariantMeta, isStrictSong,
  artistIdentityMatches, isJunkTitle, debugMetaText, pushDebugTrace,
  scoreCandidate, getSongDifficulty, curatedTrackSourceIds,
} from "../utils.js";

export const MIGU_DEFAULT_BASE = "https://app.c.nf.migu.cn";
const MIGU_RESPONSE_KEY = "Jk8qzuePiJ1qE3mDYhLQ3T73DtDoAhLP";
const MIGU_RESPONSE_MAGIC = [0xab, 0xcd, 0x01];

function searchQueryRelevant(query, title, artist, album) {
  const tokens = toSimplified(String(query || "")).toLowerCase().trim().split(/\s+/).filter(Boolean);
  if (!tokens.length) return true;
  const hay = toSimplified(`${title} ${artist} ${album}`).toLowerCase();
  const hayNorm = normalizeName(hay);
  return tokens.some((tk) => hay.includes(tk) || hayNorm.includes(normalizeName(tk)));
}

function miguDuration(value) {
  if (typeof value === "number" || /^\d+(\.\d+)?$/.test(String(value || ""))) {
    const n = Number(value || 0);
    return n > 10000 ? Math.round(n / 1000) : Math.round(n);
  }
  const raw = String(value || "").trim(), p = raw.split(":").map(Number);
  if (p.length === 3 && p.every(Number.isFinite)) return p[0] * 3600 + p[1] * 60 + p[2];
  if (p.length === 2 && p.every(Number.isFinite)) return p[0] * 60 + p[1];
  const m = raw.match(/(?:(\d+)\s*分)?\s*(\d+)秒/);
  return m ? Number(m[1] || 0) * 60 + Number(m[2] || 0) : 0;
}
function miguPickList(raw) {
  const root = raw?.data || raw?.result || raw || {};
  for (const list of [root?.songResultData?.result, root?.songResultData?.resultList, root?.songResultData?.resultlist, root?.data?.songResultData?.result, root?.data?.songResultData?.resultList, raw?.songResultData?.result, raw?.data?.resource, root?.resource]) {
    if (Array.isArray(list)) return list.flat(Infinity).filter((x) => x && typeof x === "object");
  }
  return [];
}
function miguSingerText(item) {
  const raw = item?.singers || item?.singerList || item?.artists || item?.artistList || item?.singer || item?.artist || item?.singerName || item?.artistName || "";
  if (Array.isArray(raw)) return raw.map((x) => typeof x === "string" ? x : x?.name || x?.singerName || "").filter(Boolean).join(" / ");
  if (raw && typeof raw === "object") return raw.name || raw.singerName || "";
  return String(raw || "");
}
function normalizeMiguItem(item) {
  if (!item || typeof item !== "object") return null;
  const title = String(item.name || item.songName || item.title || item.resourceName || "").trim();
  const artist = miguSingerText(item).trim();
  const contentId = String(item.contentId || item.songId || item.id || item.resourceId || "");
  const copyrightId = String(item.copyrightId || item.cpId || item.copyrightID || "");
  if (!title || !/^\d+$/.test(contentId)) return null;
  const albumInfo = item.album || item.albumInfo || item.albumName || "";
  const album = typeof albumInfo === "object" ? (albumInfo.name || albumInfo.albumName || "") : String(albumInfo || "");
  const img = item.imgItems?.[0]?.img || item.albumPic || item.picUrl || item.cover || item.pic || "";
  return { title, artist, album, contentId, copyrightId, duration: miguDuration(item.duration || item.interval || item.songTime || item.length || item.time), cover: String(img || ""), raw: item };
}
function extractMiguDetail(raw) {
  const root = raw?.data || raw?.result || raw || {};
  for (const item of [...(Array.isArray(raw?.resource) ? raw.resource : []), ...(Array.isArray(root?.resource) ? root.resource : []), root?.resource, root?.songInfo, root?.song, root?.data?.resource?.[0], raw?.data?.resource?.[0]].filter(Boolean)) {
    const normalized = normalizeMiguItem(item);
    if (normalized) return normalized;
    const n2 = normalizeMiguItem(item?.resource?.[0] || item?.songInfo || item?.song);
    if (n2) return n2;
  }
  return normalizeMiguItem(root);
}
async function miguFetchJson(url, timeoutMs = 4500) {
  const r = await fetchTimeout(url, { headers: { "User-Agent": "Mozilla/5.0 (Linux; Android 13) AppleWebKit/537.36 Chrome/122.0.0.0 Mobile Safari/537.36", "Accept": "application/json, text/plain, */*", "Referer": "https://music.migu.cn/", "Origin": "https://music.migu.cn", "ua": "Android_migu", "version": "5.0.1" } }, timeoutMs);
  if (!r.ok) throw new Error(`migu_http_${r.status}`);
  try { return JSON.parse(await r.text()); } catch { throw new Error("migu_non_json"); }
}
export async function searchMiguCandidates(song, base = MIGU_DEFAULT_BASE, page = 1, timeoutMs = 4500, trace = []) {
  const keyword = `${splitFirstArtist(song?.artist || "")} ${normalizeName(song?.title || "")}`.trim();
  const params = new URLSearchParams({ ua: "Android_migu", version: "5.0.1", text: keyword, pageNo: String(Math.max(1, page)), pageSize: "15", isCopyright: "1", isCorrect: "1", sort: "0", searchSwitch: JSON.stringify({ song: 1, album: 0, singer: 0, tagSong: 0, mvSong: 0, songlist: 0, bestShow: 1 }) });
  const endpoints = [`${base}/MIGUM3.0/v1.0/content/search_all.do?${params}`, `${base}/MIGUM2.0/v1.0/content/search_all.do?${params}`, `https://c.musicapp.migu.cn/v1.0/content/search_all.do?${params}`];
  for (let i = 0; i < endpoints.length; i++) {
    try {
      pushDebugTrace(trace, `migu:route=${endpoints[i]}`);
      const list = miguPickList(await miguFetchJson(endpoints[i], timeoutMs)).map(normalizeMiguItem).filter(Boolean);
      if (list.length) return list;
      trace.push(`migu_search_${i + 1}:empty`);
    } catch (e) { trace.push(`migu_search_${i + 1}:${String(e.message || e).replace(/[^a-zA-Z0-9_:-]/g, "_").slice(0, 38)}`); }
  }
  return [];
}
export async function fetchMiguDetail(contentId, base = MIGU_DEFAULT_BASE, timeoutMs = 4500, trace = []) {
  if (!/^\d+$/.test(String(contentId || ""))) throw new Error("migu_bad_content_id");
  const endpoints = [`${base}/MIGUM2.0/v1.0/content/queryById.do?resourceType=2&contentId=${encodeURIComponent(contentId)}`, `${base}/MIGUM2.0/v2.0/content/querySongBySongId.do?contentId=${encodeURIComponent(contentId)}`];
  for (let i = 0; i < endpoints.length; i++) {
    try {
      const detail = extractMiguDetail(await miguFetchJson(endpoints[i], timeoutMs));
      if (detail) return detail;
      trace.push(`migu_detail_${i + 1}:empty`);
    } catch (e) { trace.push(`migu_detail_${i + 1}:${String(e.message || e).replace(/[^a-zA-Z0-9_:-]/g, "_").slice(0, 38)}`); }
  }
  throw new Error("migu_detail_empty");
}
function extractMiguPlayUrl(raw) {
  for (const x of [raw?.data, raw?.result, raw?.data?.data, raw].filter(Boolean)) {
    for (const u of [x.url, x.listenUrl, x.playUrl, x.audioUrl, x.songUrl, x.listen_url, x.play_url, x.urlInfo?.url, x.resource?.url]) {
      if (typeof u === "string" && /^https?:\/\//i.test(u)) return u;
    }
    const formats = x.rateFormats || x.formatList || x.formats || [];
    if (Array.isArray(formats)) {
      const ordered = [...formats].sort((a, b) => ({ SQ: 4, ZQ: 3, HQ: 2, PQ: 1 }[String(b.formatType || b.toneFlag || "").toUpperCase()] || 0) - ({ SQ: 4, ZQ: 3, HQ: 2, PQ: 1 }[String(a.formatType || a.toneFlag || "").toUpperCase()] || 0));
      for (const f of ordered) if (typeof f?.url === "string" && /^https?:\/\//i.test(f.url)) return f.url;
    }
  }
  return "";
}
function miguHasAdvertisedRateFormats(item) {
  return [item?.formatRaw, item?.raw, item?.raw?.data, item?.raw?.result, item?.raw?.resource?.[0]].filter(Boolean).some((root) => ["rateFormats", "newRateFormats", "audioFormats"].some((key) =>
    Array.isArray(root?.[key]) && root[key].some((f) => f && f.resourceType && ["HQ", "PQ", "LQ"].includes(String(f.formatType || f.toneFlag || "").toUpperCase()))
  ));
}
export function miguRateFormatOptions(item) {
  const formats = [];
  for (const root of [item?.formatRaw, item?.raw, item?.raw?.data, item?.raw?.result, item?.raw?.resource?.[0]].filter(Boolean)) {
    for (const key of ["rateFormats", "newRateFormats", "audioFormats"]) if (Array.isArray(root?.[key])) formats.push(...root[key]);
  }
  const rank = { HQ: 3, PQ: 2, LQ: 1 }, unique = new Map();
  for (const f of formats) {
    const toneFlag = String(f?.formatType || f?.toneFlag || "").toUpperCase(), resourceType = String(f?.resourceType || "");
    if (!rank[toneFlag] || !resourceType) continue;
    unique.set(`${toneFlag}:${resourceType}`, { toneFlag, resourceType });
  }
  const result = [...unique.values()].sort((a, b) => rank[b.toneFlag] - rank[a.toneFlag]);
  return result.length ? result : [{ toneFlag: "HQ", resourceType: "2" }, { toneFlag: "PQ", resourceType: "2" }];
}
async function miguFetchSignedJson(url, timeoutMs = 3500) {
  const r = await fetchTimeout(url, { headers: { "User-Agent": UA, "Accept": "application/json, text/plain, */*", "Content-Type": "application/json;charset=UTF-8", "Origin": "https://h5.nf.migu.cn", "Referer": "https://h5.nf.migu.cn/", "birth": "h5page", "signature": "1", "ua": "Android_migu", "version": "5.0.1" } }, timeoutMs);
  if (!r.ok) throw new Error(`migu_listen_http_${r.status}`);
  const bytes = new Uint8Array(await r.arrayBuffer());
  if (!bytes.length) throw new Error("migu_listen_empty_body");
  const isSigned = r.headers.get("signature") === "1" || (bytes.length >= 4 && MIGU_RESPONSE_MAGIC.every((v, i) => bytes[i] === v));
  let decoded = bytes;
  if (isSigned) {
    if (bytes.length < 5) throw new Error("migu_listen_bad_signature_body");
    const seed = bytes[3];
    decoded = new Uint8Array(bytes.length - 4);
    for (let i = 0; i < decoded.length; i++) decoded[i] = (bytes[i + 4] + seed - MIGU_RESPONSE_KEY.charCodeAt(i % MIGU_RESPONSE_KEY.length)) & 0xff;
  }
  try { return JSON.parse(new TextDecoder().decode(decoded)); }
  catch (_) { throw new Error(isSigned ? "migu_listen_decrypt_json_error" : "migu_listen_non_json"); }
}
async function fetchMiguPlayableUrl(item, base, timeoutMs = 3500, trace = []) {
  if (!item?.copyrightId || !item?.contentId) throw new Error("migu_missing_copyright_id");
  const formats = miguRateFormatOptions(item).slice(0, 3);
  for (const format of formats) {
    const params = new URLSearchParams({ contentId: String(item.contentId), copyrightId: String(item.copyrightId), netType: "01", scene: "", lowerQualityContentId: String(item.contentId), resourceType: format.resourceType, toneFlag: format.toneFlag });
    try {
      const found = extractMiguPlayUrl(await miguFetchSignedJson(`https://c.musicapp.migu.cn/strategy/listen-url/h5/v2.4?${params}`, timeoutMs));
      if (found) return found;
      trace.push(`migu_listen_${format.toneFlag}:url_absent`);
    } catch (e) { trace.push(`migu_listen_${format.toneFlag}:${String(e.message || e).replace(/[^a-zA-Z0-9_:-]/g, "_").slice(0, 42)}`); }
  }
  for (const format of formats.slice(0, 2)) {
    const params = new URLSearchParams({ scene: "", netType: "01", resourceType: format.resourceType, copyrightId: String(item.copyrightId), contentId: String(item.contentId), toneFlag: format.toneFlag });
    try {
      const found = extractMiguPlayUrl(await miguFetchJson(`${base}/MIGUM3.0/strategy/pc/listen/v1.0?${params}`, timeoutMs));
      if (found) return found;
      trace.push(`migu_pc_${format.toneFlag}:url_absent`);
    } catch (e) { trace.push(`migu_pc_${format.toneFlag}:${String(e.message || e).replace(/[^a-zA-Z0-9_:-]/g, "_").slice(0, 42)}`); }
  }
  throw new Error("migu_no_authorized_stream");
}

export async function raceMigu(song, ids = {}, trace = [], endpoint = MIGU_DEFAULT_BASE, reqMs = 4500, junkWords = DEFAULT_JUNK_WORDS) {
  const base = String(endpoint || MIGU_DEFAULT_BASE).replace(/\/$/, "");
  const curated = curatedTrackSourceIds(song);
  const preferredId = String(ids.migu || curated.migu || "");
  const candidates = [];
  if (preferredId && /^\d+$/.test(preferredId)) {
    try { candidates.push(await fetchMiguDetail(preferredId, base, reqMs, trace)); }
    catch (e) { trace.push(`migu_detail:${String(e.message || e).replace(/[^a-zA-Z0-9_:-]/g, "_").slice(0, 34)}`); }
  }
  if (!candidates.length || !candidates[0]?.artist || !candidates[0]?.copyrightId || !miguHasAdvertisedRateFormats(candidates[0])) {
    const found = await searchMiguCandidates(song, base, 1, reqMs, trace);
    const byId = new Map(found.map((x) => [String(x.contentId), x]));
    for (let i = 0; i < candidates.length; i++) {
      const searchItem = byId.get(String(candidates[i].contentId));
      if (searchItem) candidates[i] = { ...searchItem, ...candidates[i], formatRaw: searchItem.raw, raw: candidates[i].raw || searchItem.raw };
    }
    const known = new Set(candidates.map((x) => String(x.contentId)));
    for (const item of found) if (!known.has(String(item.contentId))) candidates.push(item);
  }
  if (!candidates.length) { trace.push("migu:no_candidates"); throw new Error("migu_no_candidates"); }
  const strict = isStrictSong(song), seen = new Set();
  const scored = candidates.map((c) => ({ item: c, score: scoreCandidate(c.title, c.artist, song.title, song.artist, c.duration, song.duration, junkWords, strict, c.album) }));
  const ranked = scored.filter((x) => x.score >= (strict ? 80 : 45)).sort((a, b) => b.score - a.score);
  trace.push(`migu_candidates:${candidates.length}`, `migu_ranked:${ranked.length}`);
  for (const c of scored.slice().sort((a, b) => b.score - a.score).slice(0, 6)) {
    pushDebugTrace(trace, `migu:candidate:${debugMetaText(c.item.title)}/${debugMetaText(c.item.artist, 30)}/${c.item.duration}s/id${c.item.contentId}/fmt${miguRateFormatOptions(c.item).map((f) => f.toneFlag).join("/") || "none"}/score${c.score}`);
  }
  for (const { item } of ranked.slice(0, 2)) {
    if (seen.has(item.contentId)) continue; seen.add(item.contentId);
    let detail = item;
    try {
      if (!detail.copyrightId || !detail.artist || !detail.title) {
        const fetched = await fetchMiguDetail(item.contentId, base, reqMs, trace);
        detail = { ...item, ...fetched, formatRaw: item.formatRaw || item.raw, raw: fetched.raw || item.raw, copyrightId: fetched.copyrightId || item.copyrightId, contentId: fetched.contentId || item.contentId };
      }
    } catch (_) {}
    if (scoreCandidate(detail.title, detail.artist, song.title, song.artist, detail.duration || item.duration, song.duration, junkWords, strict, detail.album || item.album) < (strict ? 80 : 45)) { trace.push("migu:identity_mismatch"); continue; }
    if (!detail.copyrightId) { trace.push("migu:no_copyright_id"); continue; }
    try {
      const rawUrl = extractMiguPlayUrl(detail.raw || item.raw) || await fetchMiguPlayableUrl(detail, base, reqMs, trace);
      const url = await verifyNot30sTrial(rawUrl, song.duration, { Referer: "https://music.migu.cn/" }, 44, false, trace);
      if (!url) { trace.push("migu:audio_rejected"); continue; }
      trace.push("migu:ok");
      return { url, source: "migu", miguId: detail.contentId, tier: getSongDifficulty(song, ids), quality: "HQ/PQ" };
    } catch (e) { trace.push(`migu:${String(e.message || e).replace(/[^a-zA-Z0-9_:-]/g, "_").slice(0, 32)}`); }
  }
  throw new Error("migu_no_valid_stream");
}

export async function liveSearchMiguSongs(query, limit = 15, page = 1, junkList = DEFAULT_JUNK_WORDS, artistHint = "") {
  const list = await searchMiguCandidates({ title: artistHint ? "" : query, artist: artistHint || "" }, MIGU_DEFAULT_BASE, page, 3800);
  return list.slice(0, limit).filter((item) => {
    if (hasBadVariantMeta(item.title, item.artist, item.album) || isJunkTitle(item.title, query, junkList)) return false;
    return artistHint ? artistIdentityMatches(item.artist, artistHint) : searchQueryRelevant(query, item.title, item.artist, item.album);
  }).map((item) => ({ id: 0, norm_key: makeNormKey(item.title, item.artist || "未知歌手"), title: item.title, artist: item.artist || "未知歌手", album: item.album || "", cover: httpsCover(item.cover || ""), duration: item.duration || 0, category: "咪咕音乐", source_ids_json: JSON.stringify({ migu: item.contentId }), ext_source: "migu", ext_id: item.contentId }));
}
