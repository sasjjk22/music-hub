export function buildMusicHubPlugin(origin, cleanAccessToken, tkSeg) {
  return `"use strict";
const axios = require("axios");
const BASE = ${JSON.stringify(origin)};
const TOKEN = ${JSON.stringify(cleanAccessToken)};
const SRC_URL = ${JSON.stringify(origin + "/s/" + tkSeg + "/music-hub.js")};
const H = TOKEN ? { "X-Access-Token": TOKEN } : {};
const UA = "Mozilla/5.0 (Linux; Android 13) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Mobile Safari/537.36";
const JUNK = ["dj版", "dj舞曲", "伴奏", "喊麦", "铃声", "广场舞", "卡拉ok", "消音版", "片段", "高潮版", "0.8x", "1.2x", "翻唱", "cover", "吉他版", "钢琴版", "弹唱", "纯音乐", "instrumental", "钢琴曲", "演奏版", "轻音乐", "伴奏版"];
const SOFT = ["live", "现场", "演唱会", "翻唱", "cover", "吉他版", "钢琴版", "纯享", "加速", "降调"];

function normStr(s) {
  return String(s || "").toLowerCase().split("(")[0].split("（")[0].split("[")[0].split("【")[0].replace(new RegExp("\\\\s+", "g"), " ").trim();
}
function scoreMatch(cName, cArtist, oTitle, oArtist, cDur, oDur, cAlbum) {
  var raw = String(cName || "").toLowerCase(), ro = String(oTitle || "").toLowerCase();
  var meta = (raw + " " + String(cAlbum || "")).toLowerCase();
  if (!raw) return -999;
  for (var i = 0; i < JUNK.length; i++) if (meta.indexOf(JUNK[i]) >= 0 && ro.indexOf(JUNK[i]) < 0) return -999;
  var d = Number(cDur || 0), od = Number(oDur || 0);
  if (od >= 90 && d > 0 && (d <= 65 || d < od * 0.72)) return -999;
  var sc = 0, t = normStr(cName), ot = normStr(oTitle);
  sc += (t === ot) ? 55 : ((t.indexOf(ot) >= 0 || ot.indexOf(t) >= 0) ? 20 : -45);
  var oaList = String(oArtist || "").split(new RegExp("[,、&/]")).map(normStr).filter(function(x) { return x && x !== "未知歌手"; });
  var ca = normStr(Array.isArray(cArtist) ? cArtist.join(" ") : cArtist);
  if (oaList.length && ca) sc += oaList.some(function(a) { return ca.indexOf(a) >= 0 || a.indexOf(ca) >= 0; }) ? 65 : -120;
  for (var j = 0; j < SOFT.length; j++) if (raw.indexOf(SOFT[j]) >= 0 && ro.indexOf(SOFT[j]) < 0) sc -= 45;
  if (od > 30 && d > 0) { var diff = Math.abs(d - od); sc += (diff <= 5) ? 45 : (diff <= 15 ? 20 : (diff > 35 ? -40 : 0)); }
  return sc;
}
function mapSong(s) {
  var uid = (s.id && Number(s.id) > 0) ? String(s.id) : (s.ext_source && s.ext_id ? (s.ext_source + "_" + s.ext_id) : (s.norm_key || (s.title + "_" + s.artist)));
  return { id: uid, title: s.title, artist: s.artist, album: s.album, artwork: s.cover, duration: s.duration, category: s.category || "", ext_source: s.ext_source || "", ext_id: s.ext_id || "" };
}
function mapSheet(p) {
  return { id: String(p.id), title: p.title, artist: p.artist || "MusicHub", artwork: p.cover, playCount: p.playCount || 0, worksNum: p.worksNum || 0, description: p.description || "" };
}
function raceFirst(tasks) {
  return new Promise(function(resolve, reject) {
    var left = tasks.length, done = false; if (!left) return reject("empty");
    tasks.forEach(function(p) { p.then(function(v) { if (!done) { done = true; resolve(v); } }).catch(function() { left--; if (left === 0 && !done) reject("all_failed"); }); });
  });
}

module.exports = {
  platform: "MusicHub·自建云端",
  author: "MusicHub",
  version: "3.4.0",
  srcUrl: SRC_URL,
  cacheControl: "no-cache",
  supportedSearchType: ["music", "album", "artist", "sheet"],
  hints: {
    importMusicSheet: ["支持导入网易云、QQ音乐、汽水音乐、酷狗、酷我公开歌单（最高 1000 首）", "支持导入 Music Hub 网页分享链接"],
    importMusicItem: ["支持导入网易云单曲链接"]
  },

  async search(query, page, type) {
    if (type === "album") { const { data } = await axios.get(BASE + "/api/albums", { params: { q: query, page: page }, headers: H, timeout: 10000 }); return { isEnd: !data.hasMore, data: (data.albums || []).map(function(a) { return { id: String(a.id), title: a.title, artist: a.artist, artwork: a.cover, date: a.publishTime }; }) }; }
    if (type === "artist") { const { data } = await axios.get(BASE + "/api/artists", { params: { q: query, page: page }, headers: H, timeout: 10000 }); return { isEnd: !data.hasMore, data: (data.artists || []).map(function(a) { return { id: String(a.id), name: a.name, avatar: a.avatar, worksNum: a.worksNum || 0, description: a.tag || "" }; }) }; }
    if (type === "sheet") { const { data } = await axios.get(BASE + "/api/sheets", { params: { q: query, page: page }, headers: H, timeout: 10000 }); return { isEnd: !data.hasMore, data: (data.sheets || []).map(mapSheet) }; }
    if (type !== "music") return { isEnd: true, data: [] };
    const { data } = await axios.get(BASE + "/api/search", { params: { q: query, page: page }, headers: H, timeout: 10000 });
    return { isEnd: !data.hasMore, data: (data.songs || []).map(mapSong) };
  },
  async getArtistWorks(artistItem, page, type) {
    const { data } = await axios.get(BASE + "/api/artist", { params: { name: artistItem.name, id: artistItem.id || "", page: page }, headers: H, timeout: 10000 });
    if (type === "album") return { isEnd: true, data: (data.albums || []).map(function(a) { return { id: String(a.id), title: a.title, artist: a.artist || artistItem.name, artwork: a.cover, date: a.publishTime }; }) };
    return { isEnd: !data.hasMore, data: (data.songs || []).map(mapSong) };
  },
  async getAlbumInfo(albumItem, page) {
    if (page && page > 1) return { isEnd: true, albumItem: albumItem, musicList: [] };
    const { data } = await axios.get(BASE + "/api/album", { params: { id: albumItem.id }, headers: H, timeout: 10000 });
    return { isEnd: true, albumItem: albumItem, musicList: (data.songs || []).map(mapSong) };
  },
  async getRecommendSheetTags() {
    const { data } = await axios.get(BASE + "/api/home", { headers: H, timeout: 8000 });
    var tags = data.sheetTags || [{ id: "华语", title: "华语" }, { id: "怀旧", title: "怀旧" }, { id: "流行", title: "流行" }, { id: "ACG", title: "ACG" }];
    return { pinned: tags.slice(0, 6), data: [{ title: "全网精选歌单", data: tags }] };
  },
  async getRecommendSheetsByTag(tag, page) {
    var cat = (tag && (tag.id || tag.title)) ? (tag.id || tag.title) : "华语";
    const { data } = await axios.get(BASE + "/api/sheets", { params: { cat: cat, page: page }, headers: H, timeout: 10000 });
    return { isEnd: !data.hasMore, data: (data.sheets || []).map(mapSheet) };
  },
  async getMusicSheetInfo(sheetItem, page) {
    var sid = String(sheetItem.id || "");
    if (sid.indexOf("ne_") === 0 || new RegExp("^\\\\d+$").test(sid)) {
      const { data } = await axios.get(BASE + "/api/sheet", { params: { id: sid }, headers: H, timeout: 10000 });
      var list = (data.songs || []).map(mapSong), p = page || 1, ps = 50;
      return { isEnd: p * ps >= list.length, sheetItem: sheetItem, musicList: list.slice((p - 1) * ps, p * ps) };
    }
    const { data } = await axios.get(BASE + "/api/chart", { params: { id: sid }, headers: H, timeout: 10000 });
    var clist = (data.songs || []).map(mapSong), cp = page || 1, cps = 50;
    return { isEnd: cp * cps >= clist.length, sheetItem: sheetItem, musicList: clist.slice((cp - 1) * cps, cp * cps) };
  },
  async importMusicSheet(urlLike) {
    const { data } = await axios.get(BASE + "/api/import-sheet", { params: { url: urlLike }, headers: H, timeout: 25000 });
    return (data.songs || []).map(mapSong);
  },
  async importMusicItem(urlLike) {
    var m = String(urlLike || "").match(new RegExp("(?:song\\\\?id=|song/)(\\\\d+)")); if (!m) return null;
    const { data } = await axios.get(BASE + "/api/song", { params: { id: 0, ext_source: "netease", ext_id: m[1], meta: 1 }, headers: H, timeout: 8000 });
    return (data && data.song && data.song.title) ? mapSong(data.song) : null;
  },

  async getMediaSource(item, quality) {
    var br = quality === "super" ? "999" : quality === "low" ? "128" : quality === "standard" ? "192" : "320";
    var dur = Number(item.duration || 0), cleanArtist = String(item.artist || "").split(new RegExp("[,、&/]"))[0].trim();
    var kw = (normStr(item.title) + " " + cleanArtist).trim(), hdrs = { "User-Agent": UA };
    var isHardTrack = /[周杰伦林俊杰陈奕迅邓紫棋薛之谦陶喆王力宏]/.test(item.artist || "") || /七里香|一路向北|夜曲|以父之名|可惜没如果|富士山下/.test(item.title || "");
    var localTimeout = isHardTrack ? 7000 : 4000;

    function decHtml(s) {
      return String(s || "").replace(new RegExp("&amp;", "g"), "&").replace(new RegExp("&nbsp;", "g"), " ").replace(new RegExp("&#39;|&apos;", "g"), "'");
    }
    function parseIv(str) {
      var m = String(str || "").match(new RegExp("(?:(\\\\d+)\\\\s*分)?\\\\s*(\\\\d+)\\\\s*秒"));
      return m ? (Number(m[1] || 0) * 60 + Number(m[2] || 0)) : 0;
    }
    function verifyBytesIfUnknown(url, sizeKb, extraH, minKbps) {
      var kbps = minKbps || 48;
      if (sizeKb) {
        if (dur >= 90 && Number(sizeKb) < Math.max(320, dur * (kbps / 8))) return Promise.reject("trial_size");
        return Promise.resolve(url);
      }
      return axios.get(url, { headers: Object.assign({ Range: "bytes=0-0" }, hdrs, extraH || {}), timeout: localTimeout }).then(function(hr) {
        var cr = (hr.headers && hr.headers["content-range"]) || "", m = cr.match(new RegExp("/(\\\\d+)"));
        var cl = m ? Number(m[1]) : Number((hr.headers && hr.headers["content-length"]) || 0);
        if (cl > 0 && ((dur >= 90 && cl < Math.max(320 * 1024, dur * (kbps / 8) * 1024)) || (dur === 0 && cl < 320 * 1024))) return Promise.reject("trial_range");
        return url;
      }).catch(function(e) { return (e === "trial_range") ? Promise.reject(e) : url; });
    }

    function tryKuwoLocal() {
      return axios.get("https://search.kuwo.cn/r.s", {
        params: { all: kw, ft: "music", itemset: "web_2013", client: "kt", pn: 0, rn: 8, rformat: "json", encoding: "utf8" },
        headers: hdrs, timeout: localTimeout
      }).then(function(r) {
        var blocks = String(r.data || "").split(new RegExp("\\\\}\\\\s*,\\\\s*\\\\{")), rids = [];
        for (var i = 0; i < blocks.length; i++) {
          var rid = (blocks[i].match(new RegExp("MUSIC_(\\\\d+)")) || [])[1]; if (!rid) continue;
          var nm = decHtml((blocks[i].match(new RegExp("['\\"]?NAME['\\"]?\\\\s*:\\\\s*['\\"]([^'\\"]*)['\\"]")) || [])[1] || "");
          var ar = decHtml((blocks[i].match(new RegExp("['\\"]?ARTIST['\\"]?\\\\s*:\\\\s*['\\"]([^'\\"]*)['\\"]")) || [])[1] || "");
          var al = decHtml((blocks[i].match(new RegExp("['\\"]?ALBUM['\\"]?\\\\s*:\\\\s*['\\"]([^'\\"]*)['\\"]")) || [])[1] || "");
          var d = Number((blocks[i].match(new RegExp("['\\"]?DURATION['\\"]?\\\\s*:\\\\s*['\\"]?(\\\\d+)['\\"]?")) || [])[1] || 0);
          var sc = scoreMatch(nm, ar, item.title, item.artist, d, dur, al);
          if (sc >= 30) rids.push({ rid: rid, sc: sc });
        }
        rids.sort(function(a, b) { return b.sc - a.sc; });
        if (!rids.length) return Promise.reject("kw_no_match");
        function tryRid(idx) {
          if (idx >= Math.min(2, rids.length)) return Promise.reject("kw_all_ekey");
          var curRid = rids[idx].rid;
          return axios.get("https://mobi.kuwo.cn/mobi.s", { params: { f: "web", user: 0, source: "kwplayer_ar_8.5.5.0_apk_keluze.apk", type: "convert_url_with_sign", rid: curRid, br: br + "kmp3" }, headers: Object.assign({ Referer: "https://www.kuwo.cn/" }, hdrs), timeout: localTimeout })
            .then(function(r2) {
              var txt = String(r2.data || ""), m = txt.match(new RegExp("url=(http[^\\\\s\\\\r\\\\n]+)"));
              var u = m ? m[1] : (r2.data && r2.data.data && r2.data.data.url) || "";
              if (!u || txt.indexOf("ekey=") >= 0 || u.indexOf("panspace") >= 0) return tryRid(idx + 1);
              return verifyBytesIfUnknown(u, 0, { Referer: "https://www.kuwo.cn/" }, 80).catch(function() { return tryRid(idx + 1); });
            }).catch(function() { return tryRid(idx + 1); });
        }
        return tryRid(0).then(function(u) { return { url: u, headers: { Referer: "https://www.kuwo.cn/", "User-Agent": UA } }; });
      });
    }

    function tryVKeysLocal() {
      var qqP = axios.get("https://api.vkeys.cn/v2/music/tencent", { params: { word: kw }, headers: hdrs, timeout: localTimeout }).then(function(r) {
        var arr = r.data && r.data.data, pickN = 1;
        if (Array.isArray(arr) && arr.length) {
          var bsc = -100;
          for (var i = 0; i < Math.min(8, arr.length); i++) {
            var sc = scoreMatch(arr[i].song || arr[i].name, arr[i].singer || arr[i].artist, item.title, item.artist, parseIv(arr[i].interval), dur, arr[i].album || "");
            if (sc > bsc) { bsc = sc; pickN = i + 1; }
          }
          if (bsc < 20) return Promise.reject("vk_qq_mismatch");
        }
        return axios.get("https://api.vkeys.cn/v2/music/tencent", { params: { word: kw, n: pickN, quality: 3 }, headers: hdrs, timeout: localTimeout });
      }).then(function(r) {
        var d = r.data && r.data.data; if (!d || !d.url || d.ekey) return Promise.reject("vk_qq_empty");
        var iv = parseIv(d.interval);
        if (dur >= 90 && iv > 0 && (iv <= 65 || iv < dur * 0.72)) return Promise.reject("vk_qq_30s");
        if (scoreMatch(d.song || item.title, d.singer || item.artist, item.title, item.artist, iv, dur, d.album || "") < 20) return Promise.reject("vk_qq_cover");
        return { url: d.url };
      });
      var ts = [qqP];
      if (item.ext_source === "netease" && item.ext_id) {
        ts.push(axios.get("https://api.vkeys.cn/v2/music/netease", { params: { id: item.ext_id, quality: 3 }, headers: hdrs, timeout: localTimeout }).then(function(r) {
          var d = r.data && r.data.data; if (!d || !d.url) return Promise.reject("vk_ne_empty");
          return verifyBytesIfUnknown(d.url, 0, {}, 80).then(function(vu) { return { url: vu }; });
        }));
      }
      return raceFirst(ts);
    }

    function tryGDLocal(plat) {
      var pidP = (plat === "netease" && item.ext_source === "netease" && item.ext_id)
        ? Promise.resolve(item.ext_id)
        : axios.get("https://music-api.gdstudio.xyz/api.php", { params: { use_xbridge3: "true", types: "search", source: plat, name: kw, count: 6, pages: 1 }, headers: hdrs, timeout: localTimeout }).then(function(r) {
            if (!Array.isArray(r.data) || !r.data.length) return "";
            var best = null, bsc = -100;
            for (var i = 0; i < r.data.length; i++) { var sc = scoreMatch(r.data[i].name, r.data[i].artist, item.title, item.artist, 0, dur, r.data[i].album || ""); if (sc > bsc) { bsc = sc; best = r.data[i]; } }
            return (best && bsc >= 20 && best.id) ? String(best.id) : "";
          });
      return pidP.then(function(pid) {
        if (!pid) return Promise.reject("no_id");
        return axios.get("https://music-api.gdstudio.xyz/api.php", { params: { use_xbridge3: "true", types: "url", source: plat, id: pid, br: br }, headers: hdrs, timeout: localTimeout });
      }).then(function(r) {
        var d = r.data; if (!d || !d.url || d.url.indexOf("panspace") >= 0) return Promise.reject("gd_empty");
        return verifyBytesIfUnknown(d.url, d.size, {}, 64).then(function(u) { return { url: u }; });
      });
    }

    function tryCloudFallback(delayMs) {
      return new Promise(function(resolve, reject) {
        setTimeout(function() {
          axios.get(BASE + "/api/play", {
            params: { id: item.id || 0, q: quality || "high", ext_source: item.ext_source, ext_id: item.ext_id, title: item.title, artist: item.artist, album: item.album, cover: item.artwork, duration: item.duration },
            headers: H, timeout: 16000
          }).then(function(r) {
            var data = r.data; if (!data || data.error || !data.url) return reject("cloud_fail");
            resolve(data.needProxy && data.proxyUrl ? { url: data.proxyUrl } : { url: data.url, headers: data.headers });
          }).catch(reject);
        }, delayMs);
      });
    }

    if (String(item.artist || "").indexOf("塞壬") >= 0) return await tryCloudFallback(0);
    var cloudDelay = isHardTrack ? 3000 : 1800;
    return await raceFirst([tryKuwoLocal(), tryGDLocal("joox"), tryVKeysLocal(), tryGDLocal("netease"), tryCloudFallback(cloudDelay)]);
  },

  async getLyric(item) {
    const { data } = await axios.get(BASE + "/api/song", { params: { id: item.id || 0, ext_source: item.ext_source, ext_id: item.ext_id, title: item.title, artist: item.artist }, headers: H, timeout: 8000 });
    return { rawLrc: (data.song && data.song.lyric_lrc) || "", translation: (data.song && data.song.lyric_trans) || undefined };
  },
  async getTopLists() {
    const { data } = await axios.get(BASE + "/api/home", { headers: H, timeout: 8000 });
    var g = {}; for (var i = 0; i < (data.charts || []).length; i++) { var c = data.charts[i]; if (!g[c.category]) g[c.category] = []; g[c.category].push({ id: c.id, title: c.title, coverImg: c.cover, description: c.description }); }
    var out = Object.keys(g).map(function(title) { return { title: title, data: g[title] }; });
    if (data.artists && data.artists.length) out.push({ title: "热门歌手代表作", data: data.artists.map(function(a) { return { id: "artist_" + a.name, title: a.name, description: a.tag }; }) });
    return out;
  },
  async getTopListDetail(tl) {
    if (String(tl.id).indexOf("artist_") === 0) { const { data } = await axios.get(BASE + "/api/artist", { params: { name: String(tl.id).slice(7), page: 1 }, headers: H, timeout: 10000 }); return { isEnd: !data.hasMore, topListItem: tl, musicList: (data.songs || []).map(mapSong) }; }
    const { data } = await axios.get(BASE + "/api/chart", { params: { id: tl.id }, headers: H, timeout: 10000 });
    return { isEnd: true, topListItem: tl, musicList: (data.songs || []).map(mapSong) };
  }
};`;
}

export function buildKuwoPlugin(origin, tkSeg) {
  return `"use strict";
const axios = require("axios");
const SRC_URL = ${JSON.stringify(origin + "/s/" + tkSeg + "/kuwo.js")};
const UA = "Mozilla/5.0 (Linux; Android 13) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Mobile Safari/537.36";
const JUNK = ["dj版", "dj舞曲", "伴奏", "喊麦", "铃声", "广场舞", "卡拉ok", "消音版"];
module.exports = {
  platform: "MusicHub·酷我直连",
  author: "MusicHub",
  version: "1.1.0",
  srcUrl: SRC_URL,
  cacheControl: "no-cache",
  supportedSearchType: ["music"],
  async search(query, page, type) {
    if (type !== "music") return { isEnd: true, data: [] };
    const { data } = await axios.get("https://search.kuwo.cn/r.s", {
      params: { all: query, ft: "music", itemset: "web_2013", client: "kt", pn: page - 1, rn: 20, rformat: "json", encoding: "utf8" },
      headers: { "User-Agent": UA }, timeout: 8000
    });
    var blocks = String(data || "").split(new RegExp("\\\\}\\\\s*,\\\\s*\\\\{")), out = [];
    for (var i = 0; i < blocks.length; i++) {
      var rid = (blocks[i].match(new RegExp("MUSIC_(\\\\d+)")) || [])[1];
      var name = (blocks[i].match(new RegExp("['\\"]?NAME['\\"]?\\\\s*:\\\\s*['\\"]([^'\\"]*)['\\"]")) || [])[1] || "";
      if (!rid || !name) continue;
      var low = name.toLowerCase(), ql = String(query || "").toLowerCase();
      if (JUNK.some(function(w) { return low.indexOf(w) >= 0 && ql.indexOf(w) < 0; })) continue;
      var artist = ((blocks[i].match(new RegExp("['\\"]?ARTIST['\\"]?\\\\s*:\\\\s*['\\"]([^'\\"]*)['\\"]")) || [])[1] || "未知歌手").replace(new RegExp("&", "g"), " / ");
      var album = (blocks[i].match(new RegExp("['\\"]?ALBUM['\\"]?\\\\s*:\\\\s*['\\"]([^'\\"]*)['\\"]")) || [])[1] || "";
      var dur = Number((blocks[i].match(new RegExp("['\\"]?DURATION['\\"]?\\\\s*:\\\\s*['\\"]?(\\\\d+)['\\"]?")) || [])[1] || 0);
      out.push({ id: rid, title: name, artist: artist, album: album, duration: dur, artwork: "https://artistpicserver.kuwo.cn/pic.web?corp=kuwo&type=rid_pic&pictype=url&size=300&rid=" + rid });
    }
    return { isEnd: out.length < 15, data: out };
  },
  async getMediaSource(item, quality) {
    var brList = quality === "low" ? ["128kmp3"] : (quality === "standard" ? ["192kmp3", "128kmp3"] : ["320kmp3", "192kmp3", "128kmp3"]);
    for (var i = 0; i < brList.length; i++) {
      try {
        const { data } = await axios.get("https://mobi.kuwo.cn/mobi.s", { params: { f: "web", user: 0, source: "kwplayer_ar_8.5.5.0_apk_keluze.apk", type: "convert_url_with_sign", rid: item.id, br: brList[i] }, headers: { "User-Agent": UA, Referer: "https://www.kuwo.cn/" }, timeout: 5500 });
        var txt = String(data || ""), m = txt.match(new RegExp("url=(http[^\\\\s\\\\r\\\\n]+)"));
        var u = m ? m[1] : (data && data.data && data.data.url) || "";
        if (u && txt.indexOf("ekey=") < 0) return { url: u, headers: { Referer: "https://www.kuwo.cn/", "User-Agent": UA } };
      } catch (_) {}
    }
    try {
      const { data } = await axios.get("https://wapi.kuwo.cn/api/v1/www/music/playUrl", { params: { mid: item.id, type: "music" }, headers: { "User-Agent": UA, Referer: "https://www.kuwo.cn/" }, timeout: 5500 });
      if (data && data.data && data.data.url) return { url: data.data.url, headers: { Referer: "https://www.kuwo.cn/", "User-Agent": UA } };
    } catch (_) {}
    throw new Error("酷我VIP限制或无直链");
  },
  async getLyric(item) {
    try {
      const { data } = await axios.get("https://m.kuwo.cn/newh5/singles/songinfoandlrc", { params: { musicId: item.id }, headers: { "User-Agent": UA }, timeout: 5000 });
      var list = data && data.data && data.data.lrclist;
      if (Array.isArray(list) && list.length) {
        var lrc = list.map(function(row) {
          var t = Number(row.time || 0), m = String(Math.floor(t / 60)).padStart(2, "0"), s = (t % 60).toFixed(2).padStart(5, "0");
          return "[" + m + ":" + s + "]" + (row.lineLyric || "");
        }).join("\\n");
        return { rawLrc: lrc };
      }
    } catch (_) {}
    try {
      const { data } = await axios.get("https://lrclib.net/api/get", { params: { track_name: item.title, artist_name: String(item.artist || "").split("/")[0].trim() }, timeout: 4500 });
      if (data && (data.syncedLyrics || data.plainLyrics)) return { rawLrc: data.syncedLyrics || data.plainLyrics };
    } catch (_) {}
    return { rawLrc: "" };
  }
};`;
}

export function buildBiliPlugin(origin, tkSeg) {
  return `"use strict";
const axios = require("axios");
const CryptoJS = require("crypto-js");
const SRC_URL = ${JSON.stringify(origin + "/s/" + tkSeg + "/bili.js")};
const UA = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36";
const TAB = [46,47,18,2,53,8,23,32,15,50,10,31,58,3,45,35,27,43,5,49,33,9,42,19,29,28,14,39,12,38,41,13,37,48,7,16,24,55,40,61,26,17,0,1,60,51,30,4,22,25,54,21,56,59,6,63,57,62,11,36,20,34,44,52];
const NOISE = ["翻唱", "cover", "教学", "吉他", "钢琴", "伴奏", "鬼畜", "dj版", "reaction", "指弹", "弹唱", "二创", "纯音乐", "演奏", "女声版", "男声版", "八音盒", "古筝", "ai翻唱"];
let authCache = { b3: "", b4: "", img: "", sub: "", ts: 0 };
function cleanTitle(s) {
  return String(s || "").replace(new RegExp("<[^>]+>", "g"), "").replace(/&amp;/g, "&").replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&lt;/g, "<").replace(/&gt;/g, ">");
}
function toSec(d) {
  var p = String(d || "").split(":").map(Number);
  return p.length === 2 ? p[0] * 60 + p[1] : (p.length === 3 ? p[0] * 3600 + p[1] * 60 + p[2] : 0);
}
async function getAuth() {
  var now = Date.now();
  if (authCache.b3 && authCache.img && now - authCache.ts < 1800000) return authCache;
  const r1 = await axios.get("https://api.bilibili.com/x/frontend/finger/spi", { headers: { "User-Agent": UA, Referer: "https://www.bilibili.com/" }, timeout: 6000 });
  var s = r1.data?.data || {}, ck = "buvid3=" + (s.b_3 || "") + "; buvid4=" + (s.b_4 || "");
  const r2 = await axios.get("https://api.bilibili.com/x/web-interface/nav", { headers: { "User-Agent": UA, Referer: "https://www.bilibili.com/", Cookie: ck }, timeout: 6000 });
  var w = r2.data?.data?.wbi_img || {};
  authCache = { b3: s.b_3 || "", b4: s.b_4 || "", img: (w.img_url || "").split("/").pop().split(".")[0], sub: (w.sub_url || "").split("/").pop().split(".")[0], ts: now };
  return authCache;
}
function wbiQs(params, img, sub) {
  var orig = img + sub, key = TAB.map(function(i) { return orig[i] || ""; }).join("").slice(0, 32);
  var all = Object.assign({}, params, { wts: Math.floor(Date.now() / 1000) });
  var q = Object.keys(all).sort().map(function(k) { return encodeURIComponent(k) + "=" + encodeURIComponent(String(all[k]).replace(/[!'()*]/g, "")); }).join("&");
  return q + "&w_rid=" + CryptoJS.MD5(q + key).toString();
}
module.exports = {
  platform: "MusicHub·B站直连",
  author: "MusicHub",
  version: "1.3.0",
  srcUrl: SRC_URL,
  cacheControl: "no-cache",
  supportedSearchType: ["music"],
  async search(query, page, type) {
    if (type !== "music") return { isEnd: true, data: [] };
    const auth = await getAuth(), ql = String(query || "").toLowerCase();
    const qs = wbiQs({ search_type: "video", keyword: query, page: page, page_size: 20 }, auth.img, auth.sub);
    const { data } = await axios.get("https://api.bilibili.com/x/web-interface/wbi/search/type?" + qs, {
      headers: { "User-Agent": UA, Referer: "https://www.bilibili.com/", Cookie: "buvid3=" + auth.b3 + "; buvid4=" + auth.b4 }, timeout: 8000
    });
    var raw = data?.data?.result || [];
    var list = raw.filter(function(it) {
      var d = toSec(it.duration), t = cleanTitle(it.title).toLowerCase();
      if (d < 30 || d > 900) return false;
      return !NOISE.some(function(w) { return t.indexOf(w) >= 0 && ql.indexOf(w) < 0; });
    });
    return {
      isEnd: raw.length < 20,
      data: list.map(function(it) { return { id: it.bvid, bvid: it.bvid, title: cleanTitle(it.title), artist: it.author || "UP主", artwork: it.pic?.startsWith("//") ? "https:" + it.pic : it.pic, duration: toSec(it.duration) }; })
    };
  },
  async getMediaSource(item, quality) {
    const auth = await getAuth(), bvid = item.bvid || item.id, ck = "buvid3=" + auth.b3 + "; buvid4=" + auth.b4;
    const pr = await axios.get("https://api.bilibili.com/x/player/pagelist?bvid=" + bvid, { headers: { "User-Agent": UA, Referer: "https://www.bilibili.com/" }, timeout: 6000 });
    var cid = pr.data?.data?.[0]?.cid; if (!cid) throw new Error("获取 CID 失败");
    const { data } = await axios.get("https://api.bilibili.com/x/player/playurl?bvid=" + bvid + "&cid=" + cid + "&qn=80&fnval=4048&otype=json", {
      headers: { "User-Agent": UA, Referer: "https://www.bilibili.com/video/" + bvid, Cookie: ck }, timeout: 8000
    });
    var audios = data?.data?.dash?.audio || [];
    if (audios.length) {
      audios.sort(function(a, b) { return (b.bandwidth || 0) - (a.bandwidth || 0); });
      var idx = quality === "low" ? audios.length - 1 : (quality === "standard" ? Math.min(1, audios.length - 1) : 0);
      var p = audios[idx] || audios[0];
      return { url: p.baseUrl || p.base_url || p.backupUrl?.[0], headers: { Referer: "https://www.bilibili.com/", "User-Agent": UA }, userAgent: UA };
    }
    const mp4 = await axios.get("https://api.bilibili.com/x/player/playurl?bvid=" + bvid + "&cid=" + cid + "&qn=64&fnval=1&otype=json", {
      headers: { "User-Agent": UA, Referer: "https://www.bilibili.com/video/" + bvid, Cookie: ck }, timeout: 8000
    });
    var durl = mp4.data?.data?.durl?.[0]?.url;
    if (durl) return { url: durl, headers: { Referer: "https://www.bilibili.com/", "User-Agent": UA }, userAgent: UA };
    throw new Error("未获取到B站音频流");
  },
  async getLyric(item) {
    try {
      const { data } = await axios.get("https://lrclib.net/api/search", { params: { q: cleanTitle(item.title).split(" ")[0] }, timeout: 4500 });
      if (Array.isArray(data) && data[0]) return { rawLrc: data[0].syncedLyrics || data[0].plainLyrics || "" };
    } catch (_) {}
    return { rawLrc: "" };
  }
};`;
}

export function buildMsrPlugin(origin, tkSeg) {
  return `"use strict";
const axios = require("axios");
const SRC_URL = ${JSON.stringify(origin + "/s/" + tkSeg + "/msr.js")};
const API = "https://monster-siren.hypergryph.com/api";
let cache = null, cacheTs = 0;
async function getAll() {
  if (cache && cache.length && Date.now() - cacheTs < 1800000) return cache;
  const { data } = await axios.get(API + "/songs", { timeout: 8000 });
  if (data?.data?.list?.length) { cache = data.data.list; cacheTs = Date.now(); }
  return cache || [];
}
module.exports = {
  platform: "MusicHub·塞壬直连",
  author: "MusicHub",
  version: "1.1.0",
  srcUrl: SRC_URL,
  cacheControl: "no-cache",
  supportedSearchType: ["music", "album"],
  async search(query, page, type) {
    var q = String(query || "").toLowerCase();
    if (type === "album") {
      const { data } = await axios.get(API + "/albums", { timeout: 8000 });
      var albs = (data?.data || []).filter(function(a) { return !q || a.name.toLowerCase().includes(q); }).slice((page - 1) * 20, page * 20);
      return { isEnd: albs.length < 20, data: albs.map(function(a) { return { id: a.cid, title: a.name, artist: (a.artistes || []).join(" / ") || "塞壬唱片-MSR", artwork: a.coverUrl }; }) };
    }
    var all = await getAll(), matched = all.filter(function(s) { return !q || s.name.toLowerCase().includes(q) || (s.artists || []).join(",").toLowerCase().includes(q); });
    return { isEnd: page * 20 >= matched.length, data: matched.slice((page - 1) * 20, page * 20).map(function(s) { return { id: s.cid, title: s.name, artist: (s.artists || []).join(" / ") || "塞壬唱片-MSR" }; }) };
  },
  async getAlbumInfo(alb) {
    const { data } = await axios.get(API + "/album/" + alb.id + "/detail", { timeout: 8000 });
    var d = data?.data || {}, fb = (d.artistes || []).join(" / ") || "塞壬唱片-MSR";
    return { isEnd: true, albumItem: Object.assign({}, alb, { artwork: d.coverUrl }), musicList: (d.songs || []).map(function(s) { return { id: s.cid, title: s.name, artist: (s.artistes && s.artistes.length) ? s.artistes.join(" / ") : fb, album: d.name, artwork: d.coverUrl }; }) };
  },
  async getMediaSource(item) {
    const { data } = await axios.get(API + "/song/" + item.id, { timeout: 8000 });
    if (!data?.data?.sourceUrl) throw new Error("无官方音频直链");
    return { url: data.data.sourceUrl };
  },
  async getLyric(item) {
    try {
      const { data } = await axios.get(API + "/song/" + item.id, { timeout: 6000 });
      if (data?.data?.lyricUrl) return { rawLrc: String((await axios.get(data.data.lyricUrl, { timeout: 6000 })).data || "") };
    } catch (_) {}
    return { rawLrc: "" };
  },
  async getTopLists() {
    const { data } = await axios.get(API + "/albums", { timeout: 8000 });
    return [{ title: "塞壬唱片官方专辑库", data: (data?.data || []).slice(0, 30).map(function(a) { return { id: a.cid, title: a.name, coverImg: a.coverUrl, description: (a.artistes || []).join(" / ") }; }) }];
  },
  async getTopListDetail(tl) {
    const res = await this.getAlbumInfo(tl);
    return { isEnd: true, topListItem: Object.assign({}, tl, { coverImg: res.albumItem.artwork }), musicList: res.musicList };
  }
};`;
}

export function buildLxSourcePlugin(origin, cleanAccessToken) {
  return `/*!
 * @name MusicHub·自建云端
 * @description 基于 Music Hub Worker 的洛雪音乐自定义源（多源并发 + 歌曲宝 + 防试听 + B站WBI兜底）
 * @version 3.1.0
 * @author MusicHub
 */
const { EVENT_NAMES, request, on, send } = globalThis.lx;
const BASE = ${JSON.stringify(origin)};
const TOKEN = ${JSON.stringify(cleanAccessToken)};
function toSec(iv) {
  if (!iv) return 0;
  if (typeof iv === "number") return Math.round(iv > 10000 ? iv / 1000 : iv);
  var p = String(iv).split(":").map(Number);
  return p.length === 2 ? p[0] * 60 + p[1] : (p.length === 3 ? p[0] * 3600 + p[1] * 60 + p[2] : 0);
}
on(EVENT_NAMES.request, ({ source, action, info }) => {
  if (action !== "musicUrl") return Promise.reject(new Error("unsupported action"));
  var mi = info.musicInfo || {}, q = (info.type === "flac" || info.type === "flac24bit") ? "super" : (info.type === "128k" ? "low" : "high");
  var extSrc = source === "wy" ? "netease" : (source === "kw" ? "kuwo" : (source === "tx" ? "qq" : ""));
  var qs = "?id=0&q=" + encodeURIComponent(q) + "&ext_source=" + encodeURIComponent(extSrc) + "&ext_id=" + encodeURIComponent(String(mi.songmid || mi.id || "")) + "&title=" + encodeURIComponent(mi.name || "") + "&artist=" + encodeURIComponent(mi.singer || "") + "&album=" + encodeURIComponent(mi.albumName || "") + "&duration=" + toSec(mi.interval) + (TOKEN ? "&token=" + encodeURIComponent(TOKEN) : "");
  return new Promise((resolve, reject) => {
    request(BASE + "/api/play" + qs, { method: "GET", timeout: 16000 }, (err, resp) => {
      if (err) return reject(err);
      var data = resp && resp.body;
      if (typeof data === "string") { try { data = JSON.parse(data); } catch (e) {} }
      if (!data || data.error || !data.url) return reject(new Error((data && data.error) || "解析失败"));
      resolve(data.needProxy && data.proxyUrl ? data.proxyUrl : data.url);
    });
  });
});
send(EVENT_NAMES.inited, {
  openDevTools: false,
  sources: {
    wy: { name: "网易云", type: "music", actions: ["musicUrl"], qualitys: ["128k", "320k", "flac"] },
    tx: { name: "QQ音乐", type: "music", actions: ["musicUrl"], qualitys: ["128k", "320k"] },
    kw: { name: "酷我", type: "music", actions: ["musicUrl"], qualitys: ["128k", "320k"] }
  }
});`;
}

export function buildMusicFreeJson(origin, tkSeg, subMode) {
  const plugins = [
    { name: "MusicHub·自建云端", url: `${origin}/s/${tkSeg}/music-hub.js`, version: "3.4.0" },
    { name: "MusicHub·酷我直连", url: `${origin}/s/${tkSeg}/kuwo.js`, version: "1.1.0" },
    { name: "MusicHub·B站直连", url: `${origin}/s/${tkSeg}/bili.js`, version: "1.3.0" },
    { name: "MusicHub·塞壬直连", url: `${origin}/s/${tkSeg}/msr.js`, version: "1.1.0" },
  ];
  if (subMode === "fusion" || subMode === "turbo") {
    plugins.push(
      { name: "种子音乐(融合)", url: "https://gitee.com/kevinr/tvbox/raw/master/musicfree/plugins/zz.js", version: "0.0.1" },
      { name: "爱听(融合)", url: "https://gitee.com/kevinr/tvbox/raw/master/musicfree/plugins/at.js", version: "0.0.1" },
      { name: "5sing(融合)", url: "https://gitee.com/kevinr/tvbox/raw/master/musicfree/plugins/5sing.js", version: "0.0.1" }
    );
  }
  if (subMode === "turbo") {
    plugins.push(
      { name: "元力-网易(融合)", url: "http://music.haitangw.net/cqapi/wy.js", version: "0.2.7" },
      { name: "元力-QQ(融合)", url: "http://music.haitangw.net/cqapi/qq.js", version: "0.2.7" },
      { name: "元力-酷我(融合)", url: "http://music.haitangw.net/cqapi/kw.js", version: "0.2.7" }
    );
  }
  return { plugins };
}
