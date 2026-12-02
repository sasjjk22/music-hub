import {
  UA, NE_HEADERS, RADIO_STATIONS, DEFAULT_JUNK_WORDS, CACHE_PREFIX, getRuntimeCfg,
} from "./config.js";
import {
  fetchTimeout, httpsCover, shuffleArr, toSimplified, normalizeName,
  makeNormKey, mapNeteaseSong, artistIdentityMatches, isJunkTitle,
  hasBadVariantMeta, isSafeExternalUrl,
} from "./utils.js";

function searchQueryRelevant(query, title, artist, album) {
  const tokens = toSimplified(String(query || "")).toLowerCase().trim().split(/\s+/).filter(Boolean);
  if (!tokens.length) return true;
  const hay = toSimplified(`${title} ${artist} ${album}`).toLowerCase();
  const hayNorm = normalizeName(hay);
  return tokens.some((tk) => hay.includes(tk) || hayNorm.includes(normalizeName(tk)));
}

export async function liveSearchSongs(query, limit = 40, page = 1, junkList = DEFAULT_JUNK_WORDS, offsetOverride = null, debugLog = null) {
  const out = [], seen = new Set();
  const parsedOffset = Number(offsetOverride);
  const offset = offsetOverride !== null && Number.isFinite(parsedOffset)
    ? Math.max(0, parsedOffset)
    : Math.max(0, (page - 1) * limit);
  const endpoints = [
    `https://music.163.com/api/cloudsearch/pc?s=${encodeURIComponent(query)}&type=1&limit=${limit}&offset=${offset}`,
    `https://music.163.com/api/search/get?s=${encodeURIComponent(query)}&type=1&limit=${limit}&offset=${offset}`,
  ];
  const responses = await Promise.allSettled(endpoints.map(async (ep, idx) => {
    const r = await fetchTimeout(ep, { headers: NE_HEADERS }, 4200);
    if (!r.ok) throw new Error(`netease_http_${r.status}`);
    const ct = (r.headers.get("content-type") || "").toLowerCase();
    if (ct && !ct.includes("json")) throw new Error("netease_non_json");
    const data = await r.json();
    if (data?.code !== undefined && Number(data.code) !== 200) throw new Error(`netease_code_${data.code}`);
    const songs = data?.result?.songs || [];
    if (debugLog) debugLog.push(`ne_search_${idx + 1}:ok(${songs.length})`);
    return songs;
  }));
  for (let i = 0; i < responses.length; i++) {
    const result = responses[i];
    if (result.status !== "fulfilled") {
      if (debugLog) debugLog.push(`ne_search_${i + 1}:err(${result.reason?.message || result.reason})`);
      continue;
    }
    for (const song of result.value) {
      if (!song?.name || isJunkTitle(song.name, query, junkList)) continue;
      const item = mapNeteaseSong(song);
      if (!item || seen.has(item.norm_key)) continue;
      seen.add(item.norm_key);
      out.push(item);
    }
  }
  return out;
}

export async function liveSearchGdSongsWithMeta(query, limit = 30, page = 1, junkList = DEFAULT_JUNK_WORDS, artistHint = "", debugLog = null) {
  const out = [], seen = new Set();
  const base = "https://music-api.gdstudio.xyz/api.php?use_xbridge3=true";
  const providers = ["netease", "joox"];
  let rawCount = 0;
  const batches = await Promise.allSettled(providers.map(async (source) => {
    const url = `${base}&types=search&source=${source}&name=${encodeURIComponent(query)}&count=${Math.min(30, limit)}&pages=${Math.max(1, page)}`;
    const r = await fetchTimeout(url, { headers: { "User-Agent": UA, Accept: "application/json", Referer: "https://music.gdstudio.xyz/" } }, 4500);
    if (!r.ok) throw new Error(`gd_search_${source}_${r.status}`);
    const ct = (r.headers.get("content-type") || "").toLowerCase();
    if (ct && !ct.includes("json")) throw new Error(`gd_search_${source}_non_json`);
    const data = await r.json();
    if (!Array.isArray(data)) throw new Error(`gd_search_${source}_bad_payload`);
    if (debugLog) debugLog.push(`gd_search_${source}:ok(${data.length})`);
    return data;
  }));
  for (let i = 0; i < batches.length; i++) {
    const batch = batches[i];
    if (batch.status !== "fulfilled") {
      if (debugLog) debugLog.push(`gd_search_${providers[i]}:err(${batch.reason?.message || batch.reason})`);
      continue;
    }
    rawCount += batch.value.length;
    for (const item of batch.value) {
      const title = String(item?.name || "").trim();
      const artist = Array.isArray(item?.artist) ? item.artist.join(" / ") : String(item?.artist || "");
      const album = String(item?.album || "");
      if (!title || hasBadVariantMeta(title, artist, album) || isJunkTitle(title, query, junkList)) continue;
      if (artistHint) {
        if (!artistIdentityMatches(artist, artistHint)) continue;
      } else {
        if (!searchQueryRelevant(query, title, artist, album)) continue;
      }
      const source = String(item.source || providers[i]);
      const id = String(item.id || "");
      if (!id) continue;
      const norm_key = makeNormKey(title, artist);
      if (seen.has(norm_key)) continue;
      seen.add(norm_key);
      out.push({
        id: 0,
        norm_key,
        title,
        artist: artist || "未知歌手",
        album,
        cover: "",
        duration: Number(item.duration || 0),
        category: "全网搜索",
        source_ids_json: source === "netease" && /^\d+$/.test(id) ? JSON.stringify({ netease: id }) : "{}",
        ext_source: source,
        ext_id: id,
      });
    }
  }
  const neIds = out.filter((x) => x.ext_source === "netease" && /^\d+$/.test(x.ext_id)).slice(0, 30).map((x) => ({ id: Number(x.ext_id) }));
  if (neIds.length) {
    try {
      const dr = await fetchTimeout("https://music.163.com/api/v3/song/detail", {
        method: "POST",
        headers: { ...NE_HEADERS, "Content-Type": "application/x-www-form-urlencoded" },
        body: "c=" + encodeURIComponent(JSON.stringify(neIds)),
      }, 2800);
      if (dr.ok) {
        const dJson = await dr.json();
        const detailMap = new Map((dJson?.songs || []).map((s) => [String(s.id), mapNeteaseSong(s)]));
        for (const item of out) {
          const m = detailMap.get(String(item.ext_id));
          if (m) {
            if (!item.cover && m.cover) item.cover = m.cover;
            if (!item.duration && m.duration) item.duration = m.duration;
            if (!item.album && m.album) item.album = m.album;
          }
        }
      }
    } catch (_) {}
  }
  return { songs: out, rawCount };
}

export async function liveSearchGdSongs(query, limit = 30, page = 1, junkList = DEFAULT_JUNK_WORDS, artistHint = "") {
  const res = await liveSearchGdSongsWithMeta(query, limit, page, junkList, artistHint);
  return res.songs;
}

export async function liveSearchArtists(query, limit = 20, page = 1) {
  const offset = Math.max(0, (page - 1) * limit);
  try {
    const r = await fetchTimeout(`https://music.163.com/api/cloudsearch/pc?s=${encodeURIComponent(query)}&type=100&limit=${limit}&offset=${offset}`, { headers: NE_HEADERS }, 4500);
    return ((await r.json())?.result?.artists || []).map((a) => ({ id: String(a.id), name: a.name, avatar: httpsCover(a.picUrl || a.img1v1Url || ""), worksNum: a.musicSize || 0, albumNum: a.albumSize || 0 }));
  } catch { return []; }
}

export async function liveSearchSheets(query, limit = 24, page = 1) {
  const offset = Math.max(0, (page - 1) * limit);
  try {
    const r = await fetchTimeout(`https://music.163.com/api/cloudsearch/pc?s=${encodeURIComponent(query)}&type=1000&limit=${limit}&offset=${offset}`, { headers: NE_HEADERS }, 4500);
    return ((await r.json())?.result?.playlists || []).map((p) => ({ id: `ne_${p.id}`, rawId: String(p.id), title: p.name, artist: p.creator?.nickname || "网易云歌单", cover: httpsCover(p.coverImgUrl || ""), playCount: p.playCount || 0, worksNum: p.trackCount || 0, description: (p.description || "").slice(0, 120) }));
  } catch { return []; }
}

export async function fetchRecommendSheets(cat = "全部", limit = 24, page = 1) {
  const offset = Math.max(0, (page - 1) * limit);
  try {
    const r = await fetchTimeout(`https://music.163.com/api/playlist/list?cat=${encodeURIComponent(cat || "全部")}&order=hot&limit=${limit}&offset=${offset}`, { headers: NE_HEADERS }, 4500);
    const list = (await r.json())?.playlists || [];
    if (list.length) return list.map((p) => ({ id: `ne_${p.id}`, rawId: String(p.id), title: p.name, artist: p.creator?.nickname || "精选歌单", cover: httpsCover(p.coverImgUrl || ""), playCount: p.playCount || 0, worksNum: p.trackCount || 0, description: (p.description || "").slice(0, 120) }));
  } catch {}
  return liveSearchSheets(cat && cat !== "全部" ? cat : "华语精选", limit, page);
}

export async function fetchNeteasePlaylistDetail(pid, limit = 1000) {
  for (const ep of [
    `https://music.163.com/api/v6/playlist/detail?id=${pid}&n=${Math.min(limit, 500)}`,
    `https://music.163.com/api/playlist/detail?id=${pid}`,
  ]) {
    try {
      const d = await (await fetchTimeout(ep, { headers: NE_HEADERS }, 7000)).json();
      const pl = d?.playlist || d?.result;
      if (!pl) continue;
      let rawTracks = Array.isArray(pl.tracks) ? pl.tracks.slice() : [];
      const allIds = Array.isArray(pl.trackIds) ? pl.trackIds.map((x) => x.id).filter(Boolean) : [];
      if (allIds.length > rawTracks.length && rawTracks.length < limit) {
        const haveIds = new Set(rawTracks.map((t) => String(t.id)));
        const missingIds = allIds.slice(0, limit).filter((tid) => !haveIds.has(String(tid)));
        if (missingIds.length) {
          const batches = [];
          for (let i = 0; i < missingIds.length; i += 200) {
            const chunk = missingIds.slice(i, i + 200);
            batches.push(
              fetchTimeout("https://music.163.com/api/v3/song/detail", {
                method: "POST",
                headers: { ...NE_HEADERS, "Content-Type": "application/x-www-form-urlencoded" },
                body: "c=" + encodeURIComponent(JSON.stringify(chunk.map((tid) => ({ id: tid })))),
              }, 7000).then((r) => r.json()).then((sd) => sd?.songs || []).catch(() => [])
            );
          }
          for (const lst of await Promise.all(batches)) for (const s of lst) if (!haveIds.has(String(s.id))) { haveIds.add(String(s.id)); rawTracks.push(s); }
        }
      }
      if (rawTracks.length) return { id: `ne_${pid}`, title: pl.name || "网易云歌单", artist: pl.creator?.nickname || "网易云音乐", cover: httpsCover(pl.coverImgUrl || ""), description: (pl.description || "").slice(0, 160), songs: rawTracks.slice(0, limit).map(mapNeteaseSong).filter(Boolean) };
    } catch {}
  }
  return null;
}

async function fetchQQPlaylistDetail(tid, limit = 1000) {
  try {
    const r = await fetchTimeout(`https://c.y.qq.com/qzone/fcg-bin/fcg_ucc_getcdinfo_byids_cp.fcg?type=1&json=1&utf8=1&onlysong=0&new_format=1&disstid=${encodeURIComponent(tid)}&format=json`, { headers: { "User-Agent": UA, Referer: "https://y.qq.com/" } }, 6500);
    const cd = (await r.json())?.cdlist?.[0];
    if (!cd?.songlist?.length) return null;
    return {
      id: `qq_${tid}`, title: cd.dissname || "QQ音乐歌单", artist: cd.nickname || "QQ音乐", cover: cd.logo || "", description: (cd.desc || "").replace(/<[^>]+>/g, "").slice(0, 160),
      songs: cd.songlist.slice(0, limit).map((s) => {
        const artists = (s.singer || []).map((a) => a.name).filter(Boolean).join(" / ") || "未知歌手", albumMid = s.album?.mid || "";
        return { id: 0, norm_key: makeNormKey(s.title || s.name, artists), title: s.title || s.name || "", artist: artists, album: s.album?.name || "", cover: albumMid ? `https://y.gtimg.cn/music/photo_new/T002R300x300M000${albumMid}.jpg` : "", duration: Number(s.interval || 0), category: "导入歌单", ext_source: "qq", ext_id: String(s.mid || s.id || "") };
      }),
    };
  } catch { return null; }
}

async function fetchQishuiPlaylistDetail(pid, limit = 1000) {
  const songs = [], seen = new Set();
  let title = "汽水音乐歌单", cover = "", description = "", cursor = "0";
  const hdrs = { "User-Agent": UA, Referer: "https://music.douyin.com/" };
  for (let page = 0; page < 15 && songs.length < limit; page++) {
    try {
      const r = await fetchTimeout(`https://api.qishui.com/luna/pc/playlist/detail?playlist_id=${encodeURIComponent(pid)}&cursor=${encodeURIComponent(cursor)}&cnt=60&aid=386088&device_platform=web&channel=pc_web`, { headers: hdrs }, 5500);
      if (!r.ok) break;
      const d = await r.json();
      if (page === 0) { title = d?.playlist?.title || d?.playlist?.name || title; cover = d?.playlist?.url_cover?.urls?.[0] || d?.playlist?.cover?.urls?.[0] || ""; description = (d?.playlist?.desc || "").slice(0, 160); }
      const resList = d?.media_resources || []; if (!resList.length) break;
      for (const item of resList) {
        const t = item?.entity?.track || item?.track || item, name = (t?.name || t?.title || "").trim(); if (!name) continue;
        const artists = (t?.artists || []).map((a) => a?.name).filter(Boolean).join(" / ") || t?.artist?.name || "未知歌手", nk = makeNormKey(name, artists);
        if (seen.has(nk)) continue; seen.add(nk);
        const rawDur = Number(t?.duration || 0);
        songs.push({ id: 0, norm_key: nk, title: name, artist: artists, album: t?.album?.name || "", cover: t?.album?.url_cover?.urls?.[0] || t?.cover?.urls?.[0] || cover, duration: rawDur > 10000 ? Math.round(rawDur / 1000) : Math.round(rawDur), category: "导入歌单", ext_source: "qishui", ext_id: String(t?.id || item?.id || nk) });
        if (songs.length >= limit) break;
      }
      if (!d?.has_more || !d?.next_cursor || String(d.next_cursor) === cursor) break;
      cursor = String(d.next_cursor);
    } catch { break; }
  }
  if (!songs.length) {
    try {
      const htmlText = await (await fetchTimeout(`https://music.douyin.com/qishui/share/playlist?playlist_id=${encodeURIComponent(pid)}`, { headers: { "User-Agent": UA } }, 6000)).text();
      const m = htmlText.match(/_ROUTER_DATA\s*=\s*(\{[\s\S]*?\});\s*<\/script>/) || htmlText.match(/_ROUTER_DATA\s*=\s*(\{[\s\S]*?\});/);
      if (m) {
        const ld = JSON.parse(m[1])?.loaderData || {}, pg = ld.playlist_page || ld[Object.keys(ld).find((k) => k.includes("playlist")) || ""] || {};
        title = pg?.playlist?.title || pg?.playlistInfo?.title || title; cover = pg?.playlist?.cover || pg?.playlistInfo?.cover || cover;
        for (const item of pg?.trackList || pg?.tracks || pg?.media_resources || []) {
          const t = item?.entity?.track || item?.track || item, name = (t?.name || t?.title || "").trim(); if (!name) continue;
          const artists = (t?.artists || []).map((a) => a?.name).filter(Boolean).join(" / ") || t?.artist || "未知歌手", nk = makeNormKey(name, artists);
          if (seen.has(nk)) continue; seen.add(nk);
          const rawDur = Number(t?.duration || 0);
          songs.push({ id: 0, norm_key: nk, title: name, artist: artists, album: t?.album?.name || t?.album || "", cover: t?.album?.url_cover?.urls?.[0] || t?.cover || cover, duration: rawDur > 10000 ? Math.round(rawDur / 1000) : Math.round(rawDur), category: "导入歌单", ext_source: "qishui", ext_id: String(t?.id || nk) });
        }
      }
    } catch {}
  }
  return songs.length ? { id: `qs_${pid}`, title, artist: "汽水音乐", cover, description, songs } : null;
}

async function fetchKuwoPlaylistDetail(pid, limit = 1000) {
  try {
    const data = await (await fetchTimeout(`http://nplserver.kuwo.cn/pl.svc?op=getlistinfo&pid=${encodeURIComponent(pid)}&pn=0&rn=${limit}&encode=utf8&keyset=pl2012&identity=kuwo&pcmp4=1`, { headers: { "User-Agent": UA, Referer: "https://www.kuwo.cn/" } }, 6500)).json();
    const list = data?.musiclist || []; if (!list.length) return null;
    return {
      id: `kw_${pid}`, title: data.title || "酷我歌单", artist: data.uname || "酷我音乐", cover: data.pic || "", description: (data.info || "").slice(0, 160),
      songs: list.slice(0, limit).map((m) => {
        const artist = String(m.artist || "未知歌手").replace(/&/g, " / ");
        return { id: 0, norm_key: makeNormKey(m.name, artist), title: m.name || "", artist, album: m.album || "", cover: data.pic || "", duration: Number(m.duration || 0), category: "导入歌单", ext_source: "kuwo", ext_id: String(m.id || "").replace(/^MUSIC_/, "") };
      }),
    };
  } catch { return null; }
}

async function fetchKugouPlaylistDetail(sid, limit = 1000) {
  try {
    const [infoRes, p1Res] = await Promise.all([
      fetchTimeout(`http://mobilecdn.kugou.com/api/v3/special/info?specialid=${encodeURIComponent(sid)}`, { headers: { "User-Agent": UA } }, 5000).then((r) => r.json()).catch(() => ({})),
      fetchTimeout(`http://mobilecdn.kugou.com/api/v3/special/song?specialid=${encodeURIComponent(sid)}&page=1&pagesize=300&format=json`, { headers: { "User-Agent": UA } }, 6500).then((r) => r.json()),
    ]);
    const info = infoRes?.data || {}; let items = p1Res?.data?.info || [];
    const total = Math.min(Number(p1Res?.data?.total || items.length), limit), pageCalls = [];
    for (let p = 2; p <= Math.ceil(total / 300) && p <= 4; p++) {
      pageCalls.push(fetchTimeout(`http://mobilecdn.kugou.com/api/v3/special/song?specialid=${encodeURIComponent(sid)}&page=${p}&pagesize=300&format=json`, { headers: { "User-Agent": UA } }, 6500).then((r) => r.json()).then((d) => d?.data?.info || []).catch(() => []));
    }
    if (pageCalls.length) for (const extra of await Promise.all(pageCalls)) items = items.concat(extra);
    if (!items.length) return null;
    const cover = (info.imgurl || "").replace("{size}", "400");
    return {
      id: `kg_${sid}`, title: info.specialname || "酷狗歌单", artist: info.nickname || "酷狗音乐", cover, description: (info.intro || "").slice(0, 160),
      songs: items.slice(0, limit).map((s) => {
        let title = s.songname || "", artist = s.singername || "";
        if (!title && s.filename) { const idx = s.filename.indexOf(" - "); if (idx > 0) { artist = s.filename.slice(0, idx).trim(); title = s.filename.slice(idx + 3).trim(); } else title = s.filename; }
        return { id: 0, norm_key: makeNormKey(title, artist), title: title || "未知歌曲", artist: artist || "未知歌手", album: s.remark || "", cover, duration: Number(s.duration || 0), category: "导入歌单", ext_source: "kugou", ext_id: String(s.hash || s.audio_id || makeNormKey(title, artist)) };
      }),
    };
  } catch { return null; }
}

export async function importExternalPlaylist(urlLike, env) {
  let raw = String(urlLike || "").trim(); if (!raw) return null;
  const urlInText = raw.match(/https?:\/\/[^\s]+/i); if (urlInText) raw = urlInText[0];
  const mhMatch = raw.match(/(?:share=|\/share\/)([a-zA-Z0-9_-]{4,24})/);
  if (mhMatch) {
    const row = await env.DB.prepare("SELECT * FROM shares WHERE id = ?").bind(mhMatch[1]).first();
    if (row) return { title: row.title, description: row.description || "Music Hub 分享歌单", cover: "", songs: JSON.parse(row.songs_json || "[]") };
  }
  if (/^https?:\/\/(163cn\.tv|c6\.y\.qq\.com|t\.cn|qishui\.douyin\.com|v\.douyin\.com)/i.test(raw)) {
    if (!isSafeExternalUrl(raw)) return null;
    try { const rr = await fetchTimeout(raw, { method: "GET", headers: { "User-Agent": UA }, redirect: "follow" }, 5000); try { await rr.body?.cancel(); } catch {} if (rr.url && isSafeExternalUrl(rr.url)) raw = rr.url; } catch {}
  }
  if (raw.includes("qishui") || raw.includes("douyin.com")) { const qsm = raw.match(/playlist_id=(\d+)/) || raw.match(/playlist\/(\d+)/); if (qsm) return await fetchQishuiPlaylistDetail(qsm[1], 1000); }
  if (raw.includes("kugou.com")) { const kgm = raw.match(/special\/single\/(\d+)/) || raw.match(/songlist\/(\d+)/) || raw.match(/specialid=(\d+)/); if (kgm) return await fetchKugouPlaylistDetail(kgm[1], 1000); }
  if (raw.includes("kuwo.cn")) { const kwm = raw.match(/playlist_detail\/(\d+)/) || raw.match(/[?&]pid=(\d+)/); if (kwm) return await fetchKuwoPlaylistDetail(kwm[1], 1000); }
  if (raw.includes("y.qq.com") || raw.includes("qq.com")) { const qm = raw.match(/playlist\/(\d+)/) || raw.match(/[?&]id=(\d+)/) || raw.match(/disstid=(\d+)/); if (qm) return await fetchQQPlaylistDetail(qm[1], 1000); }
  const nm = raw.match(/(?:playlist\/|[?&]id=)(\d{5,15})/) || raw.match(/^(\d{5,15})$/);
  if (nm) return await fetchNeteasePlaylistDetail(nm[1], 1000);
  return null;
}

async function fetchNeteaseSimiSongs(songId) {
  if (!songId || !/^\d+$/.test(String(songId))) return [];
  try { return ((await (await fetchTimeout(`https://music.163.com/api/v1/discovery/simiSong?songid=${songId}&limit=16`, { headers: NE_HEADERS }, 3500)).json())?.songs || []).filter((s) => s?.name).map(mapNeteaseSong).filter(Boolean); } catch { return []; }
}
async function fetchNeteaseSimiSheets(songId) {
  if (!songId || !/^\d+$/.test(String(songId))) return [];
  try { return ((await (await fetchTimeout(`https://music.163.com/api/discovery/simiPlaylist?songid=${songId}&limit=8`, { headers: NE_HEADERS }, 3500)).json())?.playlists || []).map((p) => ({ id: `ne_${p.id}`, rawId: String(p.id), title: p.name, artist: p.creator?.nickname || "相似推荐歌单", cover: httpsCover(p.coverImgUrl || ""), playCount: p.playCount || 0, worksNum: p.trackCount || 0, description: (p.description || "").slice(0, 120) })); } catch { return []; }
}
async function getSceneRadioPool(mode, env, ctx, junkList) {
  const cache = caches.default, cacheKey = new Request(`${CACHE_PREFIX}/radio_pool/${mode}`);
  const hit = await cache.match(cacheKey);
  if (hit) { const data = await hit.json().catch(() => null); if (data && data.length) return data; }
  let pool = []; const seen = new Set();
  const effectiveJunk = (mode === "quiet" || mode === "lofi")
    ? junkList.filter((w) => !["纯音乐", "钢琴曲", "轻音乐", "演奏版", "背景音乐"].includes(w))
    : junkList;
  const pushItem = (s) => {
    if (!s || !s.title || isJunkTitle(s.title, "", effectiveJunk)) return;
    if (s.duration && s.duration > 720) return;
    const nk = s.norm_key || makeNormKey(s.title, s.artist); if (!nk || seen.has(nk)) return;
    seen.add(nk); pool.push({ ...s, norm_key: nk, cover: httpsCover(s.cover || "") });
  };
  if (mode === "classic" || mode === "acg") {
    const catSql = mode === "classic" ? "('经典','华语')" : "('ACG')";
    ((await env.DB.prepare(`SELECT id,norm_key,title,artist,album,cover,duration,category,source_ids_json FROM songs WHERE is_blocked=0 AND category IN ${catSql} ORDER BY score DESC LIMIT 100`).all()).results || []).forEach(pushItem);
  }
  const sceneCfg = {
    quiet: { sheetKw: "深夜 安静 纯音乐 钢琴 助眠", songKw: "久石让 坂本龙一 钢琴 纯音乐 轻音乐" },
    lofi: { sheetKw: "Lo-Fi 学习 专注 纯音乐 轻爵士", songKw: "Lo-Fi Chill Beats 轻音乐 爵士" },
    rain: { sheetKw: "雨夜 民谣 慢情歌 治愈", songKw: "赵雷 陈粒 毛不易 民谣 慢情歌" },
    classic: { sheetKw: "90年代 怀旧 金曲 老歌", songKw: "张学友 王菲 周杰伦 Beyond 经典" },
    cantonese: { sheetKw: "粤语 经典 港乐 深夜", songKw: "粤语 陈奕迅 张国荣 张学友 Beyond" },
    acg: { sheetKw: "ACG 动漫 游戏 原声", songKw: "Aimer 泽野弘之 YOASOBI 塞壬唱片" },
    drive: { sheetKw: "车载 电音 摇滚 燃曲", songKw: "Alan Walker Linkin Park Coldplay 电音" },
  }[mode] || { sheetKw: "华语 精选", songKw: "华语 流行" };
  const [sheets, live] = await Promise.all([liveSearchSheets(sceneCfg.sheetKw, 4, 1), liveSearchSongs(sceneCfg.songKw, 35, 1, effectiveJunk)]);
  if (sheets.length) (await Promise.all(shuffleArr(sheets).slice(0, 2).map((sh) => fetchNeteasePlaylistDetail(sh.rawId, 45)))).forEach((d) => { if (d?.songs) d.songs.forEach(pushItem); });
  live.forEach(pushItem);
  if (pool.length) ctx.waitUntil(cache.put(cacheKey, new Response(JSON.stringify(pool), { headers: { "Content-Type": "application/json", "Cache-Control": "public, max-age=900" } })));
  return pool;
}

export async function handleRadioRequest(payload, env, ctx) {
  const cfg = await getRuntimeCfg(env), mode = String(payload.mode || "personal").trim(), exclude = new Set(Array.isArray(payload.exclude) ? payload.exclude : []), needSheets = Boolean(payload.needSheets);
  if (mode !== "personal") {
    const pool = await getSceneRadioPool(mode, env, ctx, cfg.junkWords);
    return { mode, station: RADIO_STATIONS.find((x) => x.id === mode) || RADIO_STATIONS[1], songs: shuffleArr(pool.filter((s) => !exclude.has(s.norm_key))).slice(0, 20), sheets: [] };
  }
  const seedArtists = shuffleArr(Array.isArray(payload.artists) ? payload.artists.slice(0, 10) : []).slice(0, 2), seedIds = shuffleArr(Array.isArray(payload.ids) ? payload.ids.slice(0, 12) : []).slice(0, 2), seedCats = Array.isArray(payload.cats) && payload.cats.length ? payload.cats.slice(0, 3) : ["华语", "经典"];
  const tasks = [];
  for (const sid of seedIds) tasks.push(fetchNeteaseSimiSongs(sid));
  for (const ar of seedArtists) tasks.push(liveSearchSongs(ar, 18, 1, cfg.junkWords));
  const ph = seedCats.map(() => "?").join(",");
  tasks.push(env.DB.prepare(`SELECT id,norm_key,title,artist,album,cover,duration,category,source_ids_json FROM songs WHERE is_blocked=0 AND category IN (${ph}) ORDER BY score DESC LIMIT 70`).bind(...seedCats).all().then((r) => r.results || []).catch(() => []));
  let sheetPromise = Promise.resolve([]);
  if (needSheets) {
    sheetPromise = (async () => {
      const shTasks = [];
      if (seedIds[0]) shTasks.push(fetchNeteaseSimiSheets(seedIds[0]));
      if (seedArtists[0]) shTasks.push(liveSearchSheets(seedArtists[0] + " 精选", 8, 1)); else shTasks.push(fetchRecommendSheets(seedCats[0] || "华语", 8, 1));
      const out = [], seenSh = new Set();
      for (const list of await Promise.all(shTasks)) for (const item of list || []) if (!seenSh.has(item.id)) { seenSh.add(item.id); out.push(item); }
      return out.slice(0, 10);
    })();
  }
  const [songLists, sheets] = await Promise.all([Promise.all(tasks), sheetPromise]), pool = [], seen = new Set();
  for (const list of songLists) for (const s of list || []) {
    if (!s || !s.title || isJunkTitle(s.title, "", cfg.junkWords)) continue;
    const nk = s.norm_key || makeNormKey(s.title, s.artist); if (!nk || seen.has(nk) || exclude.has(nk)) continue;
    seen.add(nk); pool.push({ ...s, norm_key: nk, cover: httpsCover(s.cover || "") });
  }
  return { mode: "personal", station: RADIO_STATIONS[0], songs: shuffleArr(pool).slice(0, 20), sheets };
}

export async function resolveNeteaseArtistId(name, debugLog = null) {
  const query = String(name || "").trim();
  if (!query) return { id: "", name: query };
  const endpoints = [
    `https://music.163.com/api/cloudsearch/pc?s=${encodeURIComponent(query)}&type=100&limit=10&offset=0`,
    `https://music.163.com/api/search/get?s=${encodeURIComponent(query)}&type=100&limit=10&offset=0`,
  ];
  const results = await Promise.allSettled(endpoints.map(async (endpoint, idx) => {
    const response = await fetchTimeout(endpoint, { headers: NE_HEADERS }, 4500);
    if (!response.ok) throw new Error(`netease_artist_search_${response.status}`);
    const contentType = (response.headers.get("content-type") || "").toLowerCase();
    if (contentType && !contentType.includes("json")) throw new Error("netease_artist_search_non_json");
    const data = await response.json();
    if (data?.code !== undefined && Number(data.code) !== 200) throw new Error(`netease_artist_code_${data.code}`);
    const list = data?.result?.artists || data?.artists || [];
    if (debugLog) debugLog.push(`ne_ar_id_${idx + 1}:ok(${list.length})`);
    return list;
  }));
  const candidates = [];
  for (let i = 0; i < results.length; i++) {
    const result = results[i];
    if (result.status === "fulfilled") candidates.push(...result.value);
    else if (debugLog) debugLog.push(`ne_ar_id_${i + 1}:err(${result.reason?.message || result.reason})`);
  }
  if (!candidates.length) return { id: "", name: query };
  const wanted = normalizeName(query);
  const exact = candidates.find((item) => normalizeName(item?.name || "") === wanted);
  const selected = exact || candidates.find((item) => normalizeName(item?.name || "").includes(wanted) || wanted.includes(normalizeName(item?.name || ""))) || candidates[0];
  return { id: /^\d+$/.test(String(selected?.id || "")) ? String(selected.id) : "", name: selected?.name || query };
}

export async function fetchNeteaseArtistSongsPage(artistId, offset = 0, limit = 50, artistName = "", debugLog = null) {
  const id = String(artistId || "");
  if (!/^\d+$/.test(id)) return { songs: [], hasMore: false, nextOffset: offset, rawCount: 0, ok: false };
  const urls = [
    `https://music.163.com/api/artist/songs?id=${id}&order=hot&limit=${limit}&offset=${offset}`,
    `https://music.163.com/api/v1/artist/songs?id=${id}&work_type=1&order=hot&limit=${limit}&offset=${offset}`,
  ];
  for (let i = 0; i < urls.length; i++) {
    try {
      const response = await fetchTimeout(urls[i], { headers: NE_HEADERS }, 5500);
      if (!response.ok) { if (debugLog) debugLog.push(`ne_ar_songs_${i + 1}:http_${response.status}`); continue; }
      const contentType = (response.headers.get("content-type") || "").toLowerCase();
      if (contentType && !contentType.includes("json")) { if (debugLog) debugLog.push(`ne_ar_songs_${i + 1}:non_json`); continue; }
      const data = await response.json();
      if (data?.code !== undefined && Number(data.code) !== 200) { if (debugLog) debugLog.push(`ne_ar_songs_${i + 1}:code_${data.code}`); continue; }
      const rawSongs = Array.isArray(data?.songs)
        ? data.songs
        : (Array.isArray(data?.hotSongs) ? data.hotSongs : (Array.isArray(data?.result?.songs) ? data.result.songs : null));
      if (!rawSongs) { if (debugLog) debugLog.push(`ne_ar_songs_${i + 1}:no_songs_array`); continue; }
      const songs = rawSongs.map(mapNeteaseSong).filter(Boolean).filter((song) =>
        !hasBadVariantMeta(song.title, song.artist, song.album) && (!artistName || artistIdentityMatches(song.artist, artistName))
      );
      const moreFlag = data?.more ?? data?.hasMore ?? data?.result?.more;
      if (debugLog) debugLog.push(`ne_ar_songs_${i + 1}:ok(raw=${rawSongs.length},kept=${songs.length},more=${String(moreFlag)})`);
      return {
        songs,
        hasMore: typeof moreFlag === "boolean" ? moreFlag : rawSongs.length >= limit,
        nextOffset: offset + rawSongs.length,
        rawCount: rawSongs.length,
        ok: rawSongs.length > 0,
      };
    } catch (e) {
      if (debugLog) debugLog.push(`ne_ar_songs_${i + 1}:err(${e?.message || e})`);
    }
  }
  return { songs: [], hasMore: false, nextOffset: offset, rawCount: 0, ok: false };
}

export async function fetchOfficialArtistData(name, artistId = "", junkList = DEFAULT_JUNK_WORDS, debugLog = null) {
  let aid = String(artistId || ""), artistName = String(name || "");
  try {
    if (!aid && artistName) {
      const resolved = await resolveNeteaseArtistId(artistName, debugLog);
      aid = resolved.id;
      artistName = resolved.name || artistName;
    }
    if (!/^\d+$/.test(aid)) return { songs: [], albums: [], artistId: "", artistName, more: false };
    const [hotResult, albumResult] = await Promise.allSettled([
      fetchTimeout(`https://music.163.com/api/artist/${aid}`, { headers: NE_HEADERS }, 5000).then(async (r) => {
        if (!r.ok) throw new Error(`netease_artist_${r.status}`);
        const d = await r.json();
        if (d?.code !== undefined && Number(d.code) !== 200) throw new Error(`netease_artist_code_${d.code}`);
        return d;
      }),
      fetchTimeout(`https://music.163.com/api/artist/albums/${aid}?limit=30&offset=0`, { headers: NE_HEADERS }, 5000).then(async (r) => {
        if (!r.ok) throw new Error(`netease_artist_albums_${r.status}`);
        const d = await r.json();
        if (d?.code !== undefined && Number(d.code) !== 200) throw new Error(`netease_artist_albums_code_${d.code}`);
        return d;
      }),
    ]);
    const hotData = hotResult.status === "fulfilled" ? hotResult.value : {};
    const albumData = albumResult.status === "fulfilled" ? albumResult.value : {};
    if (debugLog) {
      debugLog.push(hotResult.status === "fulfilled" ? `ne_hot:ok(${(hotData.hotSongs || []).length})` : `ne_hot:err(${hotResult.reason?.message})`);
      debugLog.push(albumResult.status === "fulfilled" ? `ne_albums:ok(${(albumData.hotAlbums || []).length})` : `ne_albums:err(${albumResult.reason?.message})`);
    }
    const songs = (hotData.hotSongs || []).filter((song) => song?.name && !isJunkTitle(song.name, artistName, junkList)).map(mapNeteaseSong).filter(Boolean);
    const albums = (albumData.hotAlbums || []).map((album) => ({
      id: String(album.id), title: album.name, artist: album.artist?.name || artistName,
      artistId: String(album.artist?.id || aid || ""),
      cover: httpsCover(album.picUrl || ""), size: album.size || 0,
      publishTime: album.publishTime ? new Date(album.publishTime).toISOString().slice(0, 10) : "",
    }));
    return { songs, albums, artistId: aid, artistName, more: songs.length >= 50 };
  } catch (e) {
    if (debugLog) debugLog.push(`ne_official:err(${e?.message || e})`);
    return { songs: [], albums: [], artistId: /^\d+$/.test(aid) ? aid : "", artistName, more: false };
  }
}

export async function liveSearchAlbums(query, limit = 24, page = 1) {
  const offset = Math.max(0, (page - 1) * limit);
  try {
    const r = await fetchTimeout(`https://music.163.com/api/cloudsearch/pc?s=${encodeURIComponent(query)}&type=10&limit=${limit + 12}&offset=${offset}`, { headers: NE_HEADERS }, 4500);
    const albs = (await r.json())?.result?.albums || [], clean = albs.filter((a) => (a.size || 0) >= 4), picked = clean.length ? clean : albs;
    return picked.slice(0, limit).map((a) => ({ id: String(a.id), title: a.name, artist: a.artist?.name || query, artistId: String(a.artist?.id || ""), cover: httpsCover(a.picUrl || ""), size: a.size || 0, publishTime: a.publishTime ? new Date(a.publishTime).toISOString().slice(0, 10) : "" }));
  } catch { return []; }
}
