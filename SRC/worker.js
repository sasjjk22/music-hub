import { PLAYER_HTML } from "./player_html.js";
import { ADMIN_HTML } from "./admin_html.js";
import {
  UA, NE_HEADERS, PRESET_ARTISTS, RADIO_STATIONS, DEFAULT_JUNK_WORDS, SHEET_TAGS,
  CACHE_PREFIX, runtimeCfgCache, loginFailMap, parseSourceStats,
  getRuntimeCfg, invalidateCfgCache, recordSourceOutcomes,
} from "./config.js";
import {
  fetchTimeout, httpsCover, json, html, withEdgeCache, purgeHomeCache,
  safeEqual, getTokenFromReq, checkToken, hmacSha256Hex, createAdminSessionToken,
  checkAdmin, createStreamToken, verifyStreamToken, isDebugAllowed,
  makeNormKey, artistIdentityMatches, curatedTrackSourceIds,
  isSafeExternalUrl, isAllowedStreamMime, extFromContentType, filterBlockedSongs,
} from "./utils.js";
import {
  liveSearchSongs, liveSearchGdSongsWithMeta, liveSearchArtists, liveSearchSheets,
  fetchRecommendSheets, fetchNeteasePlaylistDetail, importExternalPlaylist,
  handleRadioRequest, resolveNeteaseArtistId, fetchNeteaseArtistSongsPage,
  fetchOfficialArtistData, liveSearchAlbums,
} from "./search.js";
import { maybeCleanupExpiredLyrics, fetchLiveLyric } from "./lyrics.js";
import {
  checkReportRateLimit, getReportThreshold, applyReportEffect, revertReportEffect,
} from "./reports.js";
import { raceKuwoAll } from "./resolvers/kuwo.js";
import { raceGDStudio } from "./resolvers/gdstudio.js";
import { MIGU_DEFAULT_BASE, raceMigu, liveSearchMiguSongs } from "./resolvers/migu.js";
import { raceVKeys } from "./resolvers/vkeys.js";
import { fallbackBilibiliAudio } from "./resolvers/bili.js";
import { raceBakaKugou, raceMeting } from "./resolvers/meting_kg.js";
import {
  resolvePlayUrl, resolveAllPlayUrls, fetchNeteaseDebugMetadata, runSongResolveDebug,
} from "./resolvers/index.js";
import {
  buildMusicHubPlugin, buildKuwoPlugin, buildBiliPlugin,
  buildMsrPlugin, buildLxSourcePlugin, buildMusicFreeJson,
} from "./plugins_sub.js";

export default {
  async fetch(request, env, ctx) {
    try {
      if (request.method === "OPTIONS") return json({ ok: true });
      const url = new URL(request.url);
      let path = url.pathname, pathToken = "";
      const shareRoute = path.match(/^\/s\/([^/]+)\/(musicfree\.json|music-hub\.js|lx-source\.js|bili\.js|kuwo\.js|msr\.js)$/);
      if (shareRoute) { pathToken = decodeURIComponent(shareRoute[1]); path = "/" + shareRoute[2]; }

      if (path === "/" || path === "/player") return html(PLAYER_HTML, 200, { "Cache-Control": "public, max-age=0, must-revalidate" });
      if (path === "/admin") return html(ADMIN_HTML, 200, { "Cache-Control": "public, max-age=0, must-revalidate" });
      if (path === "/health") return json({ name: "Music Hub API", status: "ok", time: Date.now() });

      if (path === "/api/admin/login" && request.method === "POST") {
        if (!env.ADMIN_PASSWORD) return json({ error: "未检测到 ADMIN_PASSWORD Secret" }, 401);
        const ip = request.headers.get("CF-Connecting-IP") || "unknown";
        const now = Date.now();
        const rec = loginFailMap.get(ip) || { count: 0, resetAt: now + 60000 };
        if (now > rec.resetAt) { rec.count = 0; rec.resetAt = now + 60000; }
        if (rec.count >= 6) return json({ error: "密码错误次数过多，请 1 分钟后再试" }, 429);
        const body = await request.json().catch(() => ({}));
        if (!safeEqual(String(body.password || "").trim(), String(env.ADMIN_PASSWORD).trim())) {
          rec.count++;
          loginFailMap.set(ip, rec);
          return json({ error: "后台密码不正确" }, 401);
        }
        loginFailMap.delete(ip);
        return json({ ok: true, token: await createAdminSessionToken(env) });
      }

      if (path.startsWith("/api/admin/")) {
        if (!(await checkAdmin(request, env))) return json({ error: env.ADMIN_PASSWORD ? "会话过期，请重新登录" : "未配置 ADMIN_PASSWORD Secret" }, 401);

        if (path === "/api/admin/resolve-debug" && request.method === "POST") {
          const body = await request.json().catch(() => ({}));
          return json(await runSongResolveDebug(body, env), 200, { "Cache-Control": "no-store" });
        }
        if (path === "/api/admin/benchmark" && request.method === "POST") {
          const body = await request.json().catch(() => ({}));
          if (body.action === "pick") {
            const count = Math.max(3, Math.min(12, Number(body.count || 8)));
            const { results } = await env.DB.prepare("SELECT id,title,artist,category FROM songs WHERE is_blocked=0 ORDER BY RANDOM() LIMIT ?").bind(count).all();
            return json({ songs: results || [] });
          }
          const song = await env.DB.prepare("SELECT * FROM songs WHERE id = ?").bind(Number(body.songId || 0)).first();
          if (!song) return json({ error: "song not found" }, 404);
          const res = await resolveAllPlayUrls(song, "high", env, true);
          recordSourceOutcomes(env, ctx, res.outcomes);
          return json({
            ok: true,
            song: { id: song.id, title: song.title, artist: song.artist },
            hitSources: res.sources.map((x) => ({ source: x.source, ms: x.ms })),
            debugSources: res.debugSources,
            sourceStats: runtimeCfgCache.sourceStats || {},
          }, 200, { "Cache-Control": "no-store" });
        }
        if (path === "/api/admin/source/stats/reset" && request.method === "POST") {
          await env.DB.prepare("INSERT INTO settings (key, value) VALUES ('source_stats', '{}') ON CONFLICT(key) DO UPDATE SET value='{}'").run();
          runtimeCfgCache.sourceStats = {};
          return json({ ok: true });
        }
        if (path === "/api/admin/source/auto-rank" && request.method === "POST") {
          const cfg = await getRuntimeCfg(env);
          const stats = cfg.sourceStats || {};
          const ranked = [...(cfg.sources || [])].sort((a, b) => {
            const sa = stats[a.id] || { ema: 50, avgMs: 9999, ok: 0, fail: 0 };
            const sb = stats[b.id] || { ema: 50, avgMs: 9999, ok: 0, fail: 0 };
            const totA = Number(sa.ok || 0) + Number(sa.fail || 0);
            const totB = Number(sb.ok || 0) + Number(sb.fail || 0);
            if (totA === 0 && totB === 0) return Number(a.priority || 50) - Number(b.priority || 50);
            const ha = totA > 0 ? Number(sa.ema ?? 50) : 45;
            const hb = totB > 0 ? Number(sb.ema ?? 50) : 45;
            if (Math.abs(hb - ha) >= 2) return hb - ha;
            return Number(sa.avgMs || 9999) - Number(sb.avgMs || 9999);
          });
          if (ranked.length) {
            await env.DB.batch(ranked.map((s, idx) => env.DB.prepare("UPDATE sources SET priority = ? WHERE id = ?").bind((idx + 1) * 10, s.id)));
            invalidateCfgCache();
          }
          return json({ ok: true, order: ranked.map((s, idx) => ({ id: s.id, priority: (idx + 1) * 10 })) });
        }
        if (path === "/api/admin/stats" && request.method === "GET") {
          const [sCount, bCount, cCount, lCount, cats, srcs, charts, settingsRes, pendingRpt] = await Promise.all([
            env.DB.prepare("SELECT COUNT(*) AS c FROM songs WHERE is_blocked=0").first(),
            env.DB.prepare("SELECT COUNT(*) AS c FROM songs WHERE is_blocked=1").first(),
            env.DB.prepare("SELECT COUNT(*) AS c FROM charts").first(),
            env.DB.prepare("SELECT COUNT(*) AS c FROM songs WHERE is_blocked=0 AND length(lyric_lrc) > 10").first(),
            env.DB.prepare("SELECT category, COUNT(*) AS c FROM songs WHERE is_blocked=0 GROUP BY category ORDER BY c DESC").all(),
            env.DB.prepare("SELECT * FROM sources ORDER BY priority ASC").all(),
            env.DB.prepare("SELECT id,title,category,sort_order FROM charts ORDER BY sort_order ASC").all(),
            env.DB.prepare("SELECT key, value FROM settings WHERE key IN ('junk_words','sub_mode','player_debug','resolve_timeout_ms','source_stats','sync_enabled','sync_lrc_limit','sync_chart_max','last_sync_at','last_sync_summary','report_threshold')").all(),
            env.DB.prepare("SELECT COUNT(*) AS c FROM reports WHERE status = 'pending'").first().catch(() => ({ c: 0 })),
          ]);
          const kv = Object.fromEntries((settingsRes.results || []).map((r) => [r.key, r.value]));
          return json({
            stats: { songs: sCount?.c || 0, blocked: bCount?.c || 0, charts: cCount?.c || 0, lyrics: lCount?.c || 0, pendingReports: pendingRpt?.c || 0 },
            categories: cats.results || [],
            sources: srcs.results || [],
            sourceStats: parseSourceStats(kv.source_stats),
            charts: charts.results || [],
            junkWords: Object.prototype.hasOwnProperty.call(kv, "junk_words") ? kv.junk_words : DEFAULT_JUNK_WORDS.join(","),
            subMode: kv.sub_mode || "fusion",
            playerDebug: kv.player_debug === "1",
            resolveTimeoutMs: Math.max(3000, Math.min(25000, Number(kv.resolve_timeout_ms || 12000) || 12000)),
            reportThreshold: Math.max(0, Math.min(10, Number(kv.report_threshold ?? 2))),
            syncConfig: { enabled: kv.sync_enabled !== "0", lrcLimit: Number(kv.sync_lrc_limit ?? 450), chartMax: Number(kv.sync_chart_max ?? 120), lastSyncAt: Number(kv.last_sync_at || 0), lastSyncSummary: kv.last_sync_summary || "暂无同步记录" },
            accessToken: String(env.ACCESS_TOKEN || "").trim(),
          });
        }
        if (path === "/api/admin/songs" && request.method === "GET") {
          const q = (url.searchParams.get("q") || "").trim(), cat = (url.searchParams.get("cat") || "").trim(), filter = url.searchParams.get("filter") || "all", sort = url.searchParams.get("sort") || "score", page = Math.max(1, Number(url.searchParams.get("page") || 1)), limit = 25, offset = (page - 1) * limit;
          const conds = [], params = [];
          if (q) { conds.push("(title LIKE ? OR artist LIKE ? OR album LIKE ?)"); params.push(`%${q}%`, `%${q}%`, `%${q}%`); }
          if (cat) { conds.push("category = ?"); params.push(cat); }
          if (filter === "active") conds.push("is_blocked = 0"); else if (filter === "blocked") conds.push("is_blocked = 1"); else if (filter === "no_lrc") conds.push("is_blocked = 0 AND length(lyric_lrc) <= 10"); else if (filter === "has_lrc") conds.push("is_blocked = 0 AND length(lyric_lrc) > 10");
          const where = conds.length ? "WHERE " + conds.join(" AND ") : "", orderBy = sort === "newest" ? "ORDER BY id DESC" : "ORDER BY score DESC, id DESC";
          const totalRow = await env.DB.prepare(`SELECT COUNT(*) AS c FROM songs ${where}`).bind(...params).first();
          const { results } = await env.DB.prepare(`SELECT id,title,artist,album,cover,duration,category,score,is_blocked,source_ids_json,length(lyric_lrc) AS lrc_len FROM songs ${where} ${orderBy} LIMIT ? OFFSET ?`).bind(...params, limit, offset).all();
          return json({ total: totalRow?.c || 0, page, limit, songs: results || [] });
        }
        if (path === "/api/admin/song" && request.method === "GET") {
          const song = await env.DB.prepare("SELECT * FROM songs WHERE id = ?").bind(Number(url.searchParams.get("id") || 0)).first();
          return song ? json({ song }) : json({ error: "not found" }, 404);
        }
        if (path === "/api/admin/song/update" && request.method === "POST") {
          const b = await request.json(), id = Number(b.id), now = Math.floor(Date.now() / 1000);
          if (b.onlyLyric) {
            await env.DB.prepare("UPDATE songs SET lyric_lrc=?, lyric_trans=?, updated_at=? WHERE id=?").bind(String(b.lyric_lrc || ""), String(b.lyric_trans || ""), now, id).run();
          } else {
            let parsedIds;
            try {
              parsedIds = JSON.parse(String(b.source_ids_json || "{}"));
              if (!parsedIds || typeof parsedIds !== "object" || Array.isArray(parsedIds)) throw new Error("not_object");
            } catch {
              return json({ error: "源 ID JSON 格式不合法，请检查引号和花括号" }, 400);
            }
            await env.DB.prepare("UPDATE songs SET title=?, artist=?, album=?, cover=?, category=?, score=?, source_ids_json=?, updated_at=? WHERE id=?").bind(String(b.title || "").trim(), String(b.artist || "").trim(), String(b.album || "").trim(), String(b.cover || "").trim(), String(b.category || "华语").trim(), Number(b.score || 300), JSON.stringify(parsedIds), now, id).run();
          }
          return json({ ok: true });
        }
        if (path === "/api/admin/song/delete" && request.method === "POST") { await env.DB.prepare("DELETE FROM songs WHERE id = ?").bind(Number((await request.json()).id)).run(); return json({ ok: true }); }
        if (path === "/api/admin/song/block" && request.method === "POST") { const b = await request.json(); await env.DB.prepare("UPDATE songs SET is_blocked = ? WHERE id = ?").bind(b.blocked ? 1 : 0, Number(b.id)).run(); return json({ ok: true }); }
        if (path === "/api/admin/song/reset-bili" && request.method === "POST") {
          const id = Number((await request.json()).id), song = await env.DB.prepare("SELECT source_ids_json FROM songs WHERE id = ?").bind(id).first();
          if (song) { const ids = JSON.parse(song.source_ids_json || "{}"); delete ids.bili; await env.DB.prepare("UPDATE songs SET source_ids_json = ? WHERE id = ?").bind(JSON.stringify(ids), id).run(); }
          return json({ ok: true });
        }
        if (path === "/api/admin/play" && request.method === "GET") {
          const song = await env.DB.prepare("SELECT * FROM songs WHERE id = ?").bind(Number(url.searchParams.get("id") || 0)).first();
          if (!song) return json({ error: "not found" }, 404);
          const resolved = await resolvePlayUrl(song, "high", env, url.searchParams.get("prefer") || "", "", 0, true);
          recordSourceOutcomes(env, ctx, resolved.outcomes);
          if (resolved.error) return json(resolved, 502);
          const needProxy = Boolean(resolved.needProxy || resolved.url.startsWith("http://"));
          const stoken = await createStreamToken(resolved.url, env, 1800);
          return json({ ...resolved, needProxy, proxyUrl: `${url.origin}/api/stream?u=${encodeURIComponent(resolved.url)}&src=${encodeURIComponent(resolved.source || "")}&stoken=${encodeURIComponent(stoken)}` });
        }
        if (path === "/api/admin/lyric/fetch" && request.method === "POST") {
          const song = await env.DB.prepare("SELECT * FROM songs WHERE id = ?").bind(Number((await request.json()).id)).first();
          if (!song) return json({ error: "not found" }, 404);
          const ids = JSON.parse(song.source_ids_json || "{}");
          return json(await fetchLiveLyric(ids.netease ? "netease" : ids.msr ? "msr" : "", ids.netease || ids.msr || "", song.title, song.artist, song.duration || 0, ids));
        }
        if (path === "/api/admin/lyrics/backfill" && request.method === "POST") {
          const afterId = Number((await request.json().catch(() => ({}))).afterId || 0);
          const { results: batch } = await env.DB.prepare("SELECT id,title,artist,duration,source_ids_json FROM songs WHERE is_blocked=0 AND length(lyric_lrc) <= 10 AND id > ? ORDER BY id ASC LIMIT 10").bind(afterId).all();
          if (!batch || !batch.length) return json({ done: true, processed: 0, updated: 0, lastId: afterId, logs: [] });
          let updated = 0, lastId = afterId; const logs = [], now = Math.floor(Date.now() / 1000);
          for (const s of batch) {
            lastId = s.id; const ids = JSON.parse(s.source_ids_json || "{}");
            if (Number(ids.lrc_blocked || 0) === 1) { logs.push(`- #${s.id} ${s.title} (已报停抓)`); continue; }
            const live = await fetchLiveLyric(
              ids.netease ? "netease" : ids.msr ? "msr" : "",
              ids.netease || ids.msr || "",
              s.title, s.artist, s.duration || 0, ids,
              Array.isArray(ids.bad_lrc_sources) ? ids.bad_lrc_sources : [],
              Array.isArray(ids.bad_lrc_fps) ? ids.bad_lrc_fps : []
            );
            if (live.lrc && live.lrc.length > 10) {
              ids.lrc_source = live.source || "";
              await env.DB.prepare("UPDATE songs SET lyric_lrc=?, lyric_trans=?, source_ids_json=?, updated_at=? WHERE id=?").bind(live.lrc, live.trans, JSON.stringify(ids), now, s.id).run();
              updated++; logs.push(`✓ #${s.id} ${s.title} (${live.source})`);
            }
            else logs.push(`- #${s.id} ${s.title} (未匹配)`);
          }
          return json({ done: batch.length < 10, processed: batch.length, updated, lastId, logs });
        }
        if (path === "/api/admin/import-playlist" && request.method === "POST") {
          const body = await request.json(), m = String(body.url || "").match(/(?:id=|playlist\/)(\d+)/) || String(body.url || "").trim().match(/^(\d{5,15})$/);
          if (!m) return json({ error: "无法识别网易云歌单 ID" }, 400);
          const pid = m[1], songCat = String(body.songCategory || "经典").trim(), chartCat = String(body.chartCategory || "经典金曲").trim();
          const detail = await fetchNeteasePlaylistDetail(pid, 300);
          if (!detail?.songs?.length) return json({ error: "歌单抓取为空" }, 400);
          const now = Math.floor(Date.now() / 1000), tracks = detail.songs, normKeys = [], stmts = [];
          for (let i = 0; i < tracks.length; i++) {
            const t = tracks[i], score = Math.max(100, 900 - i * 4); normKeys.push(t.norm_key);
            stmts.push(env.DB.prepare(`INSERT INTO songs (norm_key,title,artist,album,cover,duration,category,tags,score,source_ids_json,updated_at) VALUES (?,?,?,?,?,?,?,?,?,?,?) ON CONFLICT(norm_key) DO UPDATE SET score=MAX(songs.score,excluded.score),source_ids_json=CASE WHEN songs.source_ids_json IN ('','{}') THEN excluded.source_ids_json ELSE songs.source_ids_json END,updated_at=excluded.updated_at`).bind(t.norm_key, t.title, t.artist, t.album, t.cover, t.duration, songCat, "", score, JSON.stringify({ netease: String(t.ext_id) }), now));
          }
          for (let i = 0; i < stmts.length; i += 40) await env.DB.batch(stmts.slice(i, i + 40));
          const songIds = [];
          for (let i = 0; i < normKeys.length; i += 60) {
            const chunk = normKeys.slice(i, i + 60), ph = chunk.map(() => "?").join(",");
            const { results } = await env.DB.prepare(`SELECT id,norm_key FROM songs WHERE norm_key IN (${ph})`).bind(...chunk).all();
            const map = new Map((results || []).map((r) => [r.norm_key, r.id]));
            for (const nk of chunk) if (map.has(nk)) songIds.push(map.get(nk));
          }
          const chartTitle = String(body.chartTitle || detail.title || "导入歌单").trim();
          await env.DB.prepare(`INSERT INTO charts (id,title,category,cover,description,song_ids_json,sort_order,updated_at) VALUES (?,?,?,?,?,?,?,?) ON CONFLICT(id) DO UPDATE SET title=excluded.title,category=excluded.category,cover=excluded.cover,song_ids_json=excluded.song_ids_json,updated_at=excluded.updated_at`).bind(`ne_${pid}`, chartTitle, chartCat, detail.cover, detail.description.slice(0, 120), JSON.stringify(songIds), 45, now).run();
          await purgeHomeCache(ctx);
          ctx.waitUntil(caches.default.delete(new Request(`${CACHE_PREFIX}/chart/${encodeURIComponent("ne_" + pid)}`)));
          return json({ ok: true, title: chartTitle, importedCount: songIds.length });
        }
        if (path === "/api/admin/chart/update" && request.method === "POST") { const b = await request.json(); await env.DB.prepare("UPDATE charts SET title=?, category=?, sort_order=? WHERE id=?").bind(String(b.title || "").trim(), String(b.category || "").trim(), Number(b.sort_order || 50), String(b.id)).run(); await purgeHomeCache(ctx); return json({ ok: true }); }
        if (path === "/api/admin/chart/delete" && request.method === "POST") { await env.DB.prepare("DELETE FROM charts WHERE id = ?").bind(String((await request.json()).id)).run(); await purgeHomeCache(ctx); return json({ ok: true }); }
        if (path === "/api/admin/settings" && request.method === "POST") {
          const b = await request.json().catch(() => ({})), pairs = [];
          if (b.junkWords !== undefined) pairs.push(["junk_words", String(b.junkWords || "")]);
          if (b.subMode !== undefined) pairs.push(["sub_mode", ["pure", "fusion", "turbo"].includes(b.subMode) ? b.subMode : "fusion"]);
          if (b.playerDebug !== undefined) pairs.push(["player_debug", b.playerDebug ? "1" : "0"]);
          if (b.resolveTimeoutMs !== undefined) pairs.push(["resolve_timeout_ms", String(Math.max(3000, Math.min(25000, Number(b.resolveTimeoutMs) || 12000)))]);
          if (b.syncEnabled !== undefined) pairs.push(["sync_enabled", b.syncEnabled ? "1" : "0"]);
          if (b.syncLrcLimit !== undefined) pairs.push(["sync_lrc_limit", String(Math.max(0, Number(b.syncLrcLimit) || 0))]);
          if (b.syncChartMax !== undefined) pairs.push(["sync_chart_max", String(Math.max(10, Number(b.syncChartMax) || 120))]);
          if (b.reportThreshold !== undefined) pairs.push(["report_threshold", String(Math.max(0, Math.min(10, Math.floor(Number(b.reportThreshold) || 0))))]);
          if (pairs.length) {
            await env.DB.batch(pairs.map(([k, v]) => env.DB.prepare("INSERT INTO settings (key, value) VALUES (?, ?) ON CONFLICT(key) DO UPDATE SET value=excluded.value").bind(k, v)));
            invalidateCfgCache();
            if (b.playerDebug !== undefined) await purgeHomeCache(ctx);
          }
          return json({ ok: true });
        }
        if (path === "/api/admin/source" && request.method === "POST") {
          const b = await request.json();
          await env.DB.prepare(`INSERT INTO sources (id, name, type, endpoint, priority, enabled, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?) ON CONFLICT(id) DO UPDATE SET name=excluded.name,type=excluded.type,endpoint=excluded.endpoint,priority=excluded.priority,enabled=excluded.enabled,updated_at=excluded.updated_at`).bind(String(b.id).trim(), String(b.name).trim(), b.type || "agg", String(b.endpoint || "").trim(), Number(b.priority || 50), b.enabled ? 1 : 0, Math.floor(Date.now() / 1000)).run();
          invalidateCfgCache(); return json({ ok: true });
        }
        if (path === "/api/admin/source/delete" && request.method === "POST") { await env.DB.prepare("DELETE FROM sources WHERE id = ?").bind(String((await request.json()).id)).run(); invalidateCfgCache(); return json({ ok: true }); }
        if (path === "/api/admin/source/test" && request.method === "POST") {
          const src = await env.DB.prepare("SELECT * FROM sources WHERE id = ?").bind((await request.json()).id).first();
          if (!src) return json({ error: "not found" }, 404);
          const t0 = Date.now(); let testUrl = src.endpoint; const hdrs = { "User-Agent": UA, Accept: "application/json" };
          if (src.type === "migu") {
            const testTrace = [];
            try { const hit = await raceMigu({ title: "兰亭序", artist: "周杰伦", duration: 0 }, { migu: "60054702006" }, testTrace, src.endpoint || MIGU_DEFAULT_BASE, 5500); return json({ ok: true, status: hit.source, ms: Date.now() - t0, trace: testTrace }); }
            catch (e) { return json({ ok: false, status: "migu_failed", error: e.message, ms: Date.now() - t0, trace: testTrace }); }
          }
          if (src.type === "kuwo") {
            try { const hit = await raceKuwoAll({ title: "吻别", artist: "张学友", duration: 306 }, {}, [], DEFAULT_JUNK_WORDS, 2, 5000); return json({ ok: true, status: hit.source, ms: Date.now() - t0 }); }
            catch (e) { return json({ ok: false, status: "kuwo_failed", error: e.message, ms: Date.now() - t0 }); }
          }
          if (src.type === "kugou") {
            try { const hit = await raceBakaKugou({ title: "吻别", artist: "张学友", duration: 306 }, [], src.endpoint || "https://api.baka.plus/meting/", DEFAULT_JUNK_WORDS, 5000); return json({ ok: true, status: hit.source, ms: Date.now() - t0 }); }
            catch (e) { return json({ ok: false, status: "kugou_failed", error: e.message, ms: Date.now() - t0 }); }
          }
          if (src.type === "meting") testUrl = `${(src.endpoint || "https://api.injahow.cn/meting/").replace(/\/$/, "")}/?server=netease&type=song&id=190449`;
          else if (src.type === "agg") { testUrl = `${src.endpoint}?use_xbridge3=true&types=search&source=netease&name=${encodeURIComponent("晴天")}&count=5&pages=1`; hdrs.Referer = "https://music.gdstudio.xyz/"; hdrs.Origin = "https://music.gdstudio.xyz"; }
          else if (src.type === "native") testUrl = `${src.endpoint}/albums`;
          else if (src.type === "vkeys") testUrl = `${(src.endpoint || "https://api.vkeys.cn/v2/music").replace(/\/$/, "")}/tencent?word=${encodeURIComponent("晴天")}&n=1&quality=3`;
          else if (src.type === "bili") { testUrl = `${(src.endpoint || "https://api.bilibili.com").replace(/\/$/, "")}/x/frontend/finger/spi`; hdrs.Referer = "https://www.bilibili.com/"; }
          try { const r = await fetchTimeout(testUrl, { headers: hdrs }, 5000); return json({ ok: r.ok, status: r.status, ms: Date.now() - t0 }); }
          catch (e) { return json({ ok: false, error: e.message, ms: Date.now() - t0 }); }
        }
        if (path === "/api/admin/reports" && request.method === "GET") {
          const status = (url.searchParams.get("status") || "all").trim();
          const type = (url.searchParams.get("type") || "all").trim();
          const conds = [], params = [];
          if (status !== "all") { conds.push("status = ?"); params.push(status); }
          if (type !== "all") { conds.push("report_type = ?"); params.push(type); }
          const where = conds.length ? "WHERE " + conds.join(" AND ") : "";
          const { results } = await env.DB.prepare(`SELECT * FROM reports ${where} ORDER BY updated_at DESC LIMIT 120`).bind(...params).all().catch(() => ({ results: [] }));
          return json({ reports: results || [] });
        }
        if (path === "/api/admin/report/action" && request.method === "POST") {
          const b = await request.json().catch(() => ({}));
          const normKey = String(b.normKey || "").trim();
          const reportType = String(b.reportType || "").trim();
          const action = String(b.action || "").trim();
          if (!normKey || !["song", "lyric"].includes(reportType)) return json({ error: "参数无效" }, 400);
          const row = await env.DB.prepare("SELECT * FROM reports WHERE norm_key = ? AND report_type = ?").bind(normKey, reportType).first();
          const nowSec = Math.floor(Date.now() / 1000);
          if (action === "approve") {
            const res = await applyReportEffect(env, ctx, normKey, reportType, {
              title: row?.title || "", artist: row?.artist || "", reason: row?.reason || "", persist: true,
            });
            await env.DB.prepare("UPDATE reports SET status = 'active', updated_at = ? WHERE norm_key = ? AND report_type = ?").bind(nowSec, normKey, reportType).run();
            return json({ ok: true, switched: Boolean(res?.switched), lyric_source: res?.lyric_source || "" });
          }
          if (action === "restore" || action === "protect") {
            await revertReportEffect(env, normKey, reportType);
            await env.DB.prepare("DELETE FROM report_votes WHERE norm_key = ? AND report_type LIKE ?").bind(normKey, reportType === "lyric" ? "lyric%" : "song").run();
            await env.DB.prepare("UPDATE reports SET status = ?, vote_count = 0, updated_at = ? WHERE norm_key = ? AND report_type = ?")
              .bind(action === "protect" ? "protected" : "ignored", nowSec, normKey, reportType).run();
            return json({ ok: true });
          }
          if (action === "delete") {
            await env.DB.prepare("DELETE FROM report_votes WHERE norm_key = ? AND report_type LIKE ?").bind(normKey, reportType === "lyric" ? "lyric%" : "song").run();
            await env.DB.prepare("DELETE FROM reports WHERE norm_key = ? AND report_type = ?").bind(normKey, reportType).run();
            return json({ ok: true });
          }
          return json({ error: "未知操作" }, 400);
        }
        return json({ error: "Unknown admin route" }, 404);
      }

      if (path === "/api/stream") {
        let target = url.searchParams.get("u") || "", src = url.searchParams.get("src") || "";
        const stoken = url.searchParams.get("stoken") || "";
        const authorized = checkToken(request, env, pathToken) || (await checkAdmin(request, env)) || (await verifyStreamToken(target, stoken, env));
        if (!authorized) return json({ error: "Unauthorized" }, 401);
        const isDl = url.searchParams.get("dl") === "1";
        let fn = (url.searchParams.get("fn") || "music").replace(/[/\\?%*:|"<>]/g, "_").slice(0, 120);
        if (!isSafeExternalUrl(target)) return json({ error: "invalid stream url" }, 400);
        const fwdHeaders = new Headers({ "User-Agent": UA });
        if (src.includes("kuwo") || target.includes("kuwo")) fwdHeaders.set("Referer", "https://www.kuwo.cn/");
        else if (src.includes("migu") || target.includes("migu")) { fwdHeaders.set("Referer", "https://music.migu.cn/"); fwdHeaders.set("Origin", "https://music.migu.cn"); }
        else if (src.includes("bili") || target.includes("bilivideo") || target.includes("biliapi") || target.includes("akamaized.net")) fwdHeaders.set("Referer", "https://www.bilibili.com/");
        const range = request.headers.get("Range"); if (range && !isDl) fwdHeaders.set("Range", range);

        let upstream = await fetch(target, { headers: fwdHeaders, redirect: "manual" });
        for (let hop = 0; hop < 3 && upstream.status >= 300 && upstream.status < 400; hop++) {
          const loc = upstream.headers.get("Location"); if (!loc) break;
          const nextUrl = new URL(loc, target).toString();
          if (!isSafeExternalUrl(nextUrl)) return json({ error: "unsafe redirect" }, 403);
          target = nextUrl; upstream = await fetch(target, { headers: fwdHeaders, redirect: "manual" });
        }
        const ct = (upstream.headers.get("content-type") || "").toLowerCase();
        if (!isAllowedStreamMime(ct, upstream.status)) return json({ error: "blocked non-audio response" }, 403);
        const outHeaders = new Headers();
        for (const h of ["content-type", "content-length", "content-range", "accept-ranges"]) { const v = upstream.headers.get(h); if (v) outHeaders.set(h, v); }
        outHeaders.set("Access-Control-Allow-Origin", "*");
        outHeaders.set("Access-Control-Expose-Headers", "Content-Type, Content-Length, Content-Disposition");
        outHeaders.set("X-Content-Type-Options", "nosniff");
        if (!outHeaders.has("accept-ranges")) outHeaders.set("Accept-Ranges", "bytes");
        if (isDl) {
          if (!/\.(mp3|flac|m4a|wav|ogg|aac)$/i.test(fn)) fn += extFromContentType(ct);
          outHeaders.set("Content-Disposition", "attachment; filename*=UTF-8''" + encodeURIComponent(fn));
        }
        return new Response(upstream.body, { status: upstream.status, headers: outHeaders });
      }
      if (!checkToken(request, env, pathToken)) return json({ error: "Unauthorized" }, 401);

      if (path === "/api/diag") {
        const song = { title: "吻别", artist: "张学友", duration: 306, source_ids_json: '{"netease":"5242763"}' };
        const miguDiagTrace = [];
        const tests = [
          ["kuwo_all", raceKuwoAll(song, {}, [], DEFAULT_JUNK_WORDS, 2, 5500)],
          ["gdstudio_xbridge", raceGDStudio(song, { netease: "5242763" }, [], "https://music-api.gdstudio.xyz/api.php", DEFAULT_JUNK_WORDS, 5500)],
          ["baka_kugou", raceBakaKugou(song, [], "https://api.baka.plus/meting/", DEFAULT_JUNK_WORDS, 5500)],
          ["vkeys_luoyue", raceVKeys(song, { netease: "5242763" }, [], "https://api.vkeys.cn/v2/music", DEFAULT_JUNK_WORDS, 2, Promise.resolve(true), 5500)],
          ["meting_injahow", raceMeting("https://api.injahow.cn/meting/", "injahow", "5242763", 306, [], 5500)],
          ["bili_wbi_v2", (async () => { const t = []; const r = await fallbackBilibiliAudio({ title: "稻香", artist: "周杰伦", duration: 223 }, {}, t, "https://api.bilibili.com", DEFAULT_JUNK_WORDS, 5500); if (!r) throw new Error(t.join(",") || "empty"); return r; })()],
          ["migu_official", raceMigu({ title: "兰亭序", artist: "周杰伦", duration: 253 }, { migu: "60054702006" }, miguDiagTrace, MIGU_DEFAULT_BASE, 5500)],
        ];
        const report = await Promise.all(tests.map(async ([name, p]) => {
          const t0 = Date.now();
          try {
            const r = await p;
            const row = { name, probe: name === "migu_official" ? "兰亭序 / 周杰伦 / contentId=60054702006" : "吻别 / 张学友 / NetEase ID=5242763", ok: true, ms: Date.now() - t0, source: r.source };
            if (name === "migu_official") row.trace = miguDiagTrace;
            return row;
          } catch (e) {
            const row = { name, probe: name === "migu_official" ? "兰亭序 / 周杰伦 / contentId=60054702006" : "吻别 / 张学友 / NetEase ID=5242763", ok: false, ms: Date.now() - t0, error: e.message };
            if (name === "migu_official") row.trace = miguDiagTrace;
            return row;
          }
        }));
        return json({ report });
      }

      if (path === "/api/home") {
        const [dbgRow, isAdm] = await Promise.all([
          env.DB.prepare("SELECT value FROM settings WHERE key = 'player_debug'").first().catch(() => null),
          checkAdmin(request, env),
        ]);
        const canDebug = (dbgRow?.value === "1") || isAdm;
        const chartsResp = await withEdgeCache(ctx, "/home_charts", 600, async () => {
          const { results } = await env.DB.prepare("SELECT id, title, category, cover, description FROM charts ORDER BY sort_order ASC").all();
          return json({ charts: (results || []).map((c) => ({ ...c, cover: httpsCover(c.cover) })) });
        });
        const chartsData = await chartsResp.json();
        return json({
          charts: chartsData.charts || [],
          artists: PRESET_ARTISTS,
          sheetTags: SHEET_TAGS,
          radioStations: RADIO_STATIONS,
          playerDebug: Boolean(canDebug),
        }, 200, { "Cache-Control": "private, no-store" });
      }

      if (path === "/api/radio") {
        const payload = request.method === "POST" ? await request.json().catch(() => ({})) : { mode: url.searchParams.get("mode") || "quiet", artists: (url.searchParams.get("artists") || "").split(",").filter(Boolean), ids: (url.searchParams.get("ids") || "").split(",").filter(Boolean), cats: (url.searchParams.get("cats") || "").split(",").filter(Boolean), exclude: (url.searchParams.get("exclude") || "").split(",").filter(Boolean), needSheets: url.searchParams.get("needSheets") === "1" };
        return json(await handleRadioRequest(payload, env, ctx));
      }

      if (path === "/api/chart") {
        const id = url.searchParams.get("id"); if (!id) return json({ error: "missing id" }, 400);
        return withEdgeCache(ctx, `/chart/${encodeURIComponent(id)}`, 600, async (ttl) => {
          const chart = await env.DB.prepare("SELECT * FROM charts WHERE id = ?").bind(id).first();
          if (!chart) return json({ error: "chart not found" }, 404);
          const ids = JSON.parse(chart.song_ids_json || "[]").slice(0, 160); if (!ids.length) return json({ chart, songs: [] });
          const map = new Map();
          for (let i = 0; i < ids.length; i += 80) {
            const chunk = ids.slice(i, i + 80), placeholders = chunk.map(() => "?").join(",");
            const { results } = await env.DB.prepare(`SELECT id,norm_key,title,artist,album,cover,duration,category,source_ids_json FROM songs WHERE is_blocked=0 AND id IN (${placeholders})`).bind(...chunk).all();
            for (const s of results || []) map.set(s.id, { ...s, cover: httpsCover(s.cover) });
          }
          return json({ chart: { id: chart.id, title: chart.title, cover: httpsCover(chart.cover), description: chart.description }, songs: ids.map((sid) => map.get(sid)).filter(Boolean) }, 200, { "Cache-Control": `public, max-age=${ttl}` });
        });
      }

      if (path === "/api/artists") {
        const q = (url.searchParams.get("q") || "").trim(), page = Math.max(1, Number(url.searchParams.get("page") || 1));
        if (!q) return json({ artists: PRESET_ARTISTS.map((a, idx) => ({ id: "preset_" + idx, name: a.name, tag: a.tag, cat: a.cat })), hasMore: false });
        return withEdgeCache(ctx, `/artists/${encodeURIComponent(q)}/${page}`, 900, async (ttl) => {
          const artists = await liveSearchArtists(q, 20, page);
          return json({ artists, hasMore: artists.length >= 20 }, 200, artists.length ? { "Cache-Control": `public, max-age=${ttl}` } : { "X-Skip-Cache": "1" });
        });
      }

      if (path === "/api/artist") {
        const name = (url.searchParams.get("name") || "").trim();
        const requestedId = (url.searchParams.get("id") || "").trim();
        const page = Math.max(1, Number(url.searchParams.get("page") || 1));
        const offsetValue = url.searchParams.get("offset");
        const requestedOffset = offsetValue === null ? (page - 1) * 50 : Math.max(0, Number(offsetValue) || 0);
        const wantDebug = url.searchParams.get("debug") === "1";
        if (!name && !requestedId) return json({ songs: [], albums: [], hasMore: false });

        const cfg = await getRuntimeCfg(env);
        const debugAllowed = wantDebug && (await isDebugAllowed(request, env, cfg));

        const computeArtist = async (ttl) => {
          const debugLog = debugAllowed ? [] : null;
          if (page === 1) {
            let localRows = [];
            if (name) localRows = ((await env.DB.prepare("SELECT id,norm_key,title,artist,album,cover,duration,category,source_ids_json FROM songs WHERE is_blocked = 0 AND artist LIKE ? ORDER BY score DESC LIMIT 50").bind(`%${name}%`).all()).results || []).map((row) => ({ ...row, cover: httpsCover(row.cover) }));
            if (debugLog) debugLog.push(`d1_local:${localRows.length}`);
            const seen = new Set(localRows.map((row) => row.norm_key));
            const official = await fetchOfficialArtistData(name, /^\d+$/.test(requestedId) ? requestedId : "", cfg.junkWords, debugLog);
            const mergedSongs = [...localRows];
            for (const song of official.songs) if (!seen.has(song.norm_key)) { seen.add(song.norm_key); mergedSongs.push(song); }

            let albums = official.albums;
            if (name && albums.length < 5) {
              const liveAlbums = await liveSearchAlbums(name, 20, 1).catch(() => []);
              const albumSeen = new Set(albums.map((album) => String(album.id)));
              for (const album of liveAlbums) if (!albumSeen.has(String(album.id))) { albumSeen.add(String(album.id)); albums.push(album); }
              if (debugLog) debugLog.push(`albums_fallback:${liveAlbums.length}`);
            }

            let pagingArtistId = String(official.artistId || (/^\d+$/.test(requestedId) ? requestedId : ""));
            if (!pagingArtistId && name) {
              const matchedAlbum = albums.find((album) => /^\d+$/.test(String(album.artistId || "")) && artistIdentityMatches(album.artist, name));
              if (matchedAlbum) pagingArtistId = String(matchedAlbum.artistId);
            }
            const initialArtistPage = pagingArtistId
              ? await fetchNeteaseArtistSongsPage(pagingArtistId, 0, 50, name, debugLog).catch(() => null)
              : null;
            if (initialArtistPage?.ok) {
              for (const song of initialArtistPage.songs || []) if (!seen.has(song.norm_key)) { seen.add(song.norm_key); mergedSongs.push(song); }
            }

            let liveSongs = [], gdMeta = { songs: [], rawCount: 0 }, miguSongs = [];
            if ((!initialArtistPage?.ok || mergedSongs.length < 25) && name) {
              const [ls, gd, mg] = await Promise.all([
                liveSearchSongs(name, 50, 1, cfg.junkWords, 0, debugLog).catch(() => []),
                liveSearchGdSongsWithMeta(name, 30, 1, cfg.junkWords, name, debugLog).catch(() => ({ songs: [], rawCount: 0 })),
                liveSearchMiguSongs(name, 20, 1, cfg.junkWords, name).catch(() => []),
              ]);
              liveSongs = ls; gdMeta = gd; miguSongs = mg;
              for (const song of liveSongs) if (artistIdentityMatches(song.artist, name) && !seen.has(song.norm_key)) { seen.add(song.norm_key); mergedSongs.push(song); }
              for (const song of gdMeta.songs) if (!seen.has(song.norm_key)) { seen.add(song.norm_key); mergedSongs.push(song); }
              for (const song of miguSongs) if (!seen.has(song.norm_key)) { seen.add(song.norm_key); mergedSongs.push(song); }
              if (debugLog) debugLog.push(`migu_search:${miguSongs.length}`, `gd_kept:${gdMeta.songs.length}`);
            }

            const nextOffset = initialArtistPage?.ok ? Number(initialArtistPage.nextOffset || 0) : liveSongs.length;
            const hasMore = Boolean((initialArtistPage?.ok && initialArtistPage.hasMore) || liveSongs.length >= 40 || gdMeta.rawCount >= 18 || miguSongs.length >= 12);
            const visibleSongs = await filterBlockedSongs(env, mergedSongs);
            const okCache = albums.length > 0 && visibleSongs.length >= 15;
            return json(
              { artist: name || official.artistName, artistId: pagingArtistId, page, nextOffset, hasMore, songs: visibleSongs, albums, ...(debugLog ? { _debug: debugLog } : {}) },
              200,
              (okCache && !debugLog) ? { "Cache-Control": `public, max-age=${ttl}` } : { "X-Skip-Cache": "1", "Cache-Control": "no-store" }
            );
          }

          let artistId = /^\d+$/.test(requestedId) ? requestedId : "";
          if (!artistId && name) artistId = (await resolveNeteaseArtistId(name, debugLog)).id;
          let pageData = artistId ? await fetchNeteaseArtistSongsPage(artistId, requestedOffset, 50, name, debugLog) : { songs: [], hasMore: false, nextOffset: requestedOffset, rawCount: 0, ok: false };
          if (!pageData.ok || !pageData.songs.length) {
            const [live, gdMeta, miguSongs] = await Promise.all([
              liveSearchSongs(name, 50, page, cfg.junkWords, requestedOffset, debugLog).catch(() => []),
              liveSearchGdSongsWithMeta(name, 30, page, cfg.junkWords, name, debugLog).catch(() => ({ songs: [], rawCount: 0 })),
              liveSearchMiguSongs(name, 20, page, cfg.junkWords, name).catch(() => []),
            ]);
            const batch = [], batchSeen = new Set();
            for (const song of [...live, ...gdMeta.songs, ...miguSongs]) {
              if (!song || !artistIdentityMatches(song.artist, name) || batchSeen.has(song.norm_key)) continue;
              batchSeen.add(song.norm_key);
              batch.push(song);
            }
            if (debugLog) debugLog.push(`p${page}_fallback:ne=${live.length},gd=${gdMeta.songs.length},mg=${miguSongs.length},merged=${batch.length}`);
            pageData = { songs: batch, hasMore: batch.length > 0 && (live.length >= 40 || gdMeta.rawCount >= 18 || miguSongs.length >= 12), nextOffset: requestedOffset + live.length, rawCount: live.length + gdMeta.rawCount + miguSongs.length, ok: true };
          }
          const songs = await filterBlockedSongs(env, pageData.songs || []);
          const hasMore = Boolean(pageData.hasMore && songs.length);
          return json({ artist: name, artistId, page, nextOffset: pageData.nextOffset, hasMore, songs, albums: [], ...(debugLog ? { _debug: debugLog } : {}) }, 200, (songs.length && !debugLog) ? { "Cache-Control": `public, max-age=${ttl}` } : { "X-Skip-Cache": "1", "Cache-Control": "no-store" });
        };
        if (debugAllowed) return computeArtist(0);
        return withEdgeCache(ctx, `/artist/${encodeURIComponent(requestedId || name)}/${page}/${requestedOffset}`, 600, computeArtist);
      }

      if (path === "/api/sheets") {
        const q = (url.searchParams.get("q") || "").trim(), cat = (url.searchParams.get("cat") || "").trim(), page = Math.max(1, Number(url.searchParams.get("page") || 1));
        return withEdgeCache(ctx, `/sheets/${encodeURIComponent(q)}/${encodeURIComponent(cat)}/${page}`, 600, async (ttl) => {
          const sheets = q ? await liveSearchSheets(q, 24, page) : await fetchRecommendSheets(cat || "全部", 24, page);
          return json({ sheets, hasMore: sheets.length >= 20 }, 200, sheets.length ? { "Cache-Control": `public, max-age=${ttl}` } : { "X-Skip-Cache": "1" });
        });
      }
      if (path === "/api/sheet") {
        const rawId = (url.searchParams.get("id") || "").trim(); if (!rawId) return json({ error: "missing id" }, 400);
        const nid = rawId.replace(/^ne_/, "");
        return withEdgeCache(ctx, `/sheet/${encodeURIComponent(nid)}`, 900, async (ttl) => {
          const detail = await fetchNeteasePlaylistDetail(nid, 300); if (!detail) return json({ error: "sheet not found" }, 404);
          return json({ sheet: { id: detail.id, title: detail.title, artist: detail.artist, cover: detail.cover, description: detail.description }, songs: detail.songs }, 200, { "Cache-Control": `public, max-age=${ttl}` });
        });
      }
      if (path === "/api/import-sheet") {
        let inputUrl = url.searchParams.get("url") || "";
        if (request.method === "POST") { const body = await request.json().catch(() => ({})); inputUrl = body.url || inputUrl; }
        const imported = await importExternalPlaylist(inputUrl, env);
        if (!imported || !imported.songs?.length) return json({ error: "未能识别该歌单，支持网易云、QQ音乐、汽水音乐、酷狗、酷我公开歌单或 Music Hub 分享链接" }, 400);
        return json(imported);
      }
      if (path === "/api/share" && request.method === "POST") {
        const body = await request.json().catch(() => ({})), title = String(body.title || "我的歌单").trim().slice(0, 60), songs = Array.isArray(body.songs) ? body.songs.slice(0, 1000) : [];
        if (!songs.length) return json({ error: "空歌单无法分享" }, 400);
        const slim = songs.map((s) => ({ id: Number(s.id || 0), norm_key: String(s.norm_key || makeNormKey(s.title, s.artist)).slice(0, 120), title: String(s.title || "").slice(0, 120), artist: String(s.artist || "").slice(0, 120), album: String(s.album || "").slice(0, 120), cover: httpsCover(String(s.cover || "").slice(0, 400)), duration: Math.max(0, Math.min(7200, Number(s.duration || 0))), ext_source: String(s.ext_source || "").slice(0, 20), ext_id: String(s.ext_id || "").slice(0, 64) }));
        const sid = crypto.randomUUID().replace(/-/g, "").slice(0, 12);
        await env.DB.prepare("INSERT INTO shares (id, title, description, songs_json, created_at) VALUES (?, ?, ?, ?, ?)").bind(sid, title, String(body.description || "Music Hub 用户分享歌单").slice(0, 120), JSON.stringify(slim), Math.floor(Date.now() / 1000)).run();
        const tok = String(env.ACCESS_TOKEN || "").trim();
        return json({ ok: true, id: sid, shareUrl: `${url.origin}/player?share=${sid}${tok ? `&token=${encodeURIComponent(tok)}` : ""}` });
      }
      if (path === "/api/share" && request.method === "GET") {
        const sid = (url.searchParams.get("id") || "").trim(); if (!sid) return json({ error: "missing id" }, 400);
        const row = await env.DB.prepare("SELECT * FROM shares WHERE id = ?").bind(sid).first();
        return row ? json({ id: row.id, title: row.title, description: row.description, songs: JSON.parse(row.songs_json || "[]") }) : json({ error: "分享歌单不存在" }, 404);
      }
      if (path === "/api/albums") {
        const q = (url.searchParams.get("q") || "华语经典").trim(), page = Math.max(1, Number(url.searchParams.get("page") || 1));
        return withEdgeCache(ctx, `/albums/${encodeURIComponent(q)}/${page}`, 900, async (ttl) => {
          const albums = await liveSearchAlbums(q, 24, page);
          return json({ albums, hasMore: albums.length >= 20 }, 200, albums.length ? { "Cache-Control": `public, max-age=${ttl}` } : { "X-Skip-Cache": "1" });
        });
      }
      if (path === "/api/album") {
        const id = (url.searchParams.get("id") || "").trim(); if (!id) return json({ error: "missing id" }, 400);
        return withEdgeCache(ctx, `/album/${encodeURIComponent(id)}`, 1800, async (ttl) => {
          let alb = {}, rawSongs = [];
          for (const ep of [`https://music.163.com/api/v1/album/${id}`, `https://music.163.com/api/album/${id}`]) {
            try { const d = await (await fetchTimeout(ep, { headers: NE_HEADERS }, 5000)).json(); if (d?.album) alb = d.album; if (Array.isArray(d?.songs) && d.songs.length) { rawSongs = d.songs; break; } } catch {}
          }
          const songs = rawSongs.map((s) => {
            const artists = (s.ar || s.artists || []).map((a) => a.name).filter(Boolean).join(" / ") || alb.artist?.name || "未知歌手";
            return { id: 0, norm_key: makeNormKey(s.name, artists), title: s.name, artist: artists, album: alb.name || "", cover: httpsCover(alb.picUrl || s.al?.picUrl || ""), duration: Math.round((s.dt || s.duration || 0) / 1000), category: "专辑", ext_source: "netease", ext_id: String(s.id) };
          });
          return json({ album: { id, title: alb.name || "", cover: httpsCover(alb.picUrl || ""), artist: alb.artist?.name || "", description: (alb.description || "").slice(0, 120) }, songs }, 200, songs.length ? { "Cache-Control": `public, max-age=${ttl}` } : { "X-Skip-Cache": "1" });
        });
      }
      if (path === "/api/search") {
        const q = (url.searchParams.get("q") || "").trim(), page = Math.max(1, Number(url.searchParams.get("page") || 1));
        const wantDebug = url.searchParams.get("debug") === "1";
        if (!q) return json({ songs: [] });
        const cfg = await getRuntimeCfg(env);
        const debugAllowed = wantDebug && (await isDebugAllowed(request, env, cfg));
        const runSearch = async (ttl) => {
          const debugLog = debugAllowed ? [] : null;
          let localRows = [];
          if (page === 1) {
            const tokens = q.split(/\s+/).map((t) => t.replace(/"/g, "").trim()).filter(Boolean);
            if (tokens.length && tokens.every((t) => t.length >= 3)) localRows = ((await env.DB.prepare(`SELECT s.id,s.norm_key,s.title,s.artist,s.album,s.cover,s.duration,s.category,s.source_ids_json FROM songs_fts f JOIN songs s ON s.id = f.rowid WHERE songs_fts MATCH ? AND s.is_blocked = 0 ORDER BY s.score DESC LIMIT 30`).bind(tokens.map((t) => `"${t}"`).join(" ")).all()).results || []).map((r) => ({ ...r, cover: httpsCover(r.cover) }));
            if (!localRows.length && tokens.length) {
              const likeConds = tokens.map(() => "(title LIKE ? OR artist LIKE ? OR album LIKE ?)").join(" AND ");
              localRows = ((await env.DB.prepare(`SELECT id,norm_key,title,artist,album,cover,duration,category,source_ids_json FROM songs WHERE is_blocked = 0 AND ${likeConds} ORDER BY score DESC LIMIT 25`).bind(...tokens.flatMap((t) => [`%${t}%`, `%${t}%`, `%${t}%`])).all()).results || []).map((r) => ({ ...r, cover: httpsCover(r.cover) }));
            }
            if (debugLog) debugLog.push(`d1_local:${localRows.length}`);
          }
          const merged = [...localRows], seen = new Set(merged.map((r) => r.norm_key));
          const needGdFallback = merged.length < 15, needMiguFallback = merged.length < 15;
          const [live, gdMeta, miguLive] = await Promise.all([
            liveSearchSongs(q, 40, page, cfg.junkWords, null, debugLog),
            needGdFallback ? liveSearchGdSongsWithMeta(q, 30, page, cfg.junkWords, "", debugLog) : Promise.resolve({ songs: [], rawCount: 0 }),
            needMiguFallback ? liveSearchMiguSongs(q, 15, page, cfg.junkWords).catch(() => []) : Promise.resolve([]),
          ]);
          for (const item of live) if (!seen.has(item.norm_key)) { seen.add(item.norm_key); merged.push(item); }
          for (const item of gdMeta.songs) if (!seen.has(item.norm_key)) { seen.add(item.norm_key); merged.push(item); }
          for (const item of miguLive) if (!seen.has(item.norm_key)) { seen.add(item.norm_key); merged.push(item); }
          const visibleMerged = await filterBlockedSongs(env, merged);
          if (debugLog) debugLog.push(`migu:${miguLive.length}`, `total:${visibleMerged.length}`);
          const headers = (visibleMerged.length && !debugLog) ? { "Cache-Control": `public, max-age=${ttl}` } : { "X-Skip-Cache": "1", "Cache-Control": "no-store" };
          return json({ page, hasMore: live.length >= 30 || gdMeta.rawCount >= 20 || miguLive.length >= 12 || merged.length >= 30, songs: visibleMerged, ...(debugLog ? { _debug: debugLog } : {}) }, 200, headers);
        };
        if (debugAllowed) return runSearch(0);
        return withEdgeCache(ctx, `/search/${encodeURIComponent(q)}/${page}`, 300, runSearch);
      }

      if (path === "/api/song") {
        const rawId = url.searchParams.get("id") || "", extSrc = (url.searchParams.get("ext_source") || "").trim().toLowerCase(), extId = (url.searchParams.get("ext_id") || "").trim();
        let id = /^\d+$/.test(rawId) ? Number(rawId) : 0;
        const title = (url.searchParams.get("title") || "").trim(), artist = (url.searchParams.get("artist") || "").trim();
        if (url.searchParams.get("meta") === "1" && extSrc === "netease" && /^\d+$/.test(extId)) {
          try {
            const meta = await fetchNeteaseDebugMetadata(extId, 4500);
            const live = await fetchLiveLyric("netease", extId, meta.title, meta.artist, meta.duration, { netease: extId });
            return json({ song: { id: 0, norm_key: makeNormKey(meta.title, meta.artist), ...meta, ext_source: "netease", ext_id: extId, lyric_lrc: live.lrc, lyric_trans: live.trans } });
          } catch {}
        }
        let song = id > 0 ? await env.DB.prepare("SELECT * FROM songs WHERE id = ?").bind(id).first() : null;
        if (!song && title) {
          const nk = makeNormKey(title, artist);
          song = await env.DB.prepare("SELECT * FROM songs WHERE norm_key = ?").bind(nk).first();
          if (!song) {
            const initIds = extSrc && extId ? JSON.stringify({ [extSrc]: extId }) : "{}";
            await env.DB.prepare("INSERT INTO songs (norm_key,title,artist,album,cover,duration,category,tags,score,source_ids_json,updated_at) VALUES (?,?,?,?,?,?,?,?,?,?,?) ON CONFLICT(norm_key) DO NOTHING")
              .bind(nk, title, artist || "未知歌手", url.searchParams.get("album") || "", url.searchParams.get("cover") || "", Number(url.searchParams.get("duration") || 0), "点播收藏", "", 300, initIds, Math.floor(Date.now() / 1000)).run();
            song = await env.DB.prepare("SELECT * FROM songs WHERE norm_key = ?").bind(nk).first();
          }
          if (song) id = song.id;
        }
        if (song) {
          if (Number(song.is_blocked) === 1) {
            return json({ song: { id: song.id, norm_key: song.norm_key, title: song.title, artist: song.artist, is_blocked: 1, lyric_lrc: "", lyric_trans: "", lyric_source: "song_blocked" } });
          }
          const nowSec = Math.floor(Date.now() / 1000);
          ctx.waitUntil(maybeCleanupExpiredLyrics(env));
          const ids = JSON.parse(song.source_ids_json || "{}");
          if (Number(ids.lrc_blocked || 0) === 1) {
            return json({ song: { ...song, lyric_lrc: "", lyric_trans: "", cover: httpsCover(song.cover), lyric_source: "reported_blocked" } });
          }
          if (song.lyric_lrc && song.lyric_lrc.trim().length > 10) {
            if (nowSec - Number(song.updated_at || 0) >= 86400) {
              ctx.waitUntil(env.DB.prepare("UPDATE songs SET updated_at = ? WHERE id = ?").bind(nowSec, song.id).run().catch(() => {}));
            }
            return json({ song: { ...song, cover: httpsCover(song.cover), lyric_source: "d1_cache", lyric_origin: ids.lrc_source || "" } });
          }
          if (["netease", "msr", "migu", "kuwo"].includes(extSrc) && extId && !ids[extSrc]) ids[extSrc] = extId;
          const excludeSources = Array.isArray(ids.bad_lrc_sources) ? ids.bad_lrc_sources : [];
          const excludeFps = Array.isArray(ids.bad_lrc_fps) ? ids.bad_lrc_fps : [];
          const live = await fetchLiveLyric(
            extSrc || (ids.netease ? "netease" : ids.msr ? "msr" : ""),
            extId || ids.netease || ids.msr || "",
            song.title || title,
            song.artist || artist,
            song.duration || Number(url.searchParams.get("duration") || 0),
            ids,
            excludeSources,
            excludeFps
          );
          if (live.lrc && live.lrc.length > 10) {
            song.lyric_lrc = live.lrc; song.lyric_trans = live.trans;
            ids.lrc_source = live.source || "";
            delete ids.lrc_blocked;
            ctx.waitUntil(env.DB.prepare("UPDATE songs SET lyric_lrc = ?, lyric_trans = ?, source_ids_json = ?, updated_at = ? WHERE id = ?")
              .bind(live.lrc, live.trans || "", JSON.stringify(ids), nowSec, song.id).run());
          }
          return json({ song: { ...song, cover: httpsCover(song.cover), lyric_source: live.source || "" } });
        }
        const live = await fetchLiveLyric(extSrc, extId, title, artist, Number(url.searchParams.get("duration") || 0), {});
        return json({ song: { id: 0, lyric_lrc: live.lrc, lyric_trans: live.trans, lyric_source: live.source || "" } });
      }

      if (path === "/api/report" && request.method === "POST") {
        const ip = request.headers.get("CF-Connecting-IP") || "unknown";
        const rateErr = checkReportRateLimit(ip);
        if (rateErr) return json({ error: rateErr }, 429);

        const body = await request.json().catch(() => ({}));
        const reportType = String(body.reportType || "").trim();
        if (!["song", "lyric"].includes(reportType)) return json({ error: "不支持的报错类型" }, 400);

        const songId = /^\d+$/.test(String(body.songId || "")) ? Number(body.songId) : 0;
        let title = String(body.title || "").trim().slice(0, 120);
        let artist = String(body.artist || "").trim().slice(0, 120);
        const album = String(body.album || "").trim().slice(0, 120);
        const cover = String(body.cover || "").trim().slice(0, 400);
        const duration = Math.max(0, Math.min(7200, Number(body.duration || 0)));
        const extSource = String(body.ext_source || "").trim().toLowerCase().slice(0, 20);
        const extId = String(body.ext_id || "").trim().slice(0, 64);
        const badLrcSource = String(body.badLrcSource || "").trim().slice(0, 40);
        const reason = String(body.reason || "").trim().slice(0, 60);
        const note = String(body.note || "").trim().slice(0, 180);

        let songRow = songId > 0 ? await env.DB.prepare("SELECT * FROM songs WHERE id = ?").bind(songId).first() : null;
        if (songRow) { title = songRow.title; artist = songRow.artist; }
        if (!title) return json({ error: "缺少歌曲信息" }, 400);
        const normKey = songRow?.norm_key || String(body.norm_key || "").trim() || makeNormKey(title, artist);

        const existing = await env.DB.prepare("SELECT * FROM reports WHERE norm_key = ? AND report_type = ?").bind(normKey, reportType).first();
        if (existing?.status === "protected") {
          return json({ ok: true, protected: true, effective: false, message: "该条目已受管理员保护，不会自动修改" });
        }

        const ua = request.headers.get("User-Agent") || "";
        const secret = String(env.ADMIN_PASSWORD || env.ACCESS_TOKEN || "mh_rpt_salt").trim();
        const reporterHash = (await hmacSha256Hex("mh_rpt_v1:" + secret, `${ip}|${ua.slice(0, 48)}`)).slice(0, 16);
        const voteKey = reportType === "lyric" ? ("lyric:" + (badLrcSource || "d1")) : "song";
        const dup = await env.DB.prepare("SELECT 1 FROM report_votes WHERE norm_key = ? AND report_type = ? AND reporter_hash = ?")
          .bind(normKey, voteKey, reporterHash).first();
        if (dup) {
          return json({ ok: true, duplicate: true, effective: false, count: existing?.vote_count || 1, message: "你已对当前版本提交过报错，无需重复点击" });
        }

        const nowSec = Math.floor(Date.now() / 1000);
        await env.DB.prepare("INSERT INTO report_votes (norm_key, report_type, reporter_hash, created_at) VALUES (?, ?, ?, ?) ON CONFLICT DO NOTHING")
          .bind(normKey, voteKey, reporterHash, nowSec).run();

        const newCount = Number(existing?.vote_count || 0) + 1;
        const threshold = await getReportThreshold(env);
        const isAdm = await checkAdmin(request, env);
        const shouldActivate = isAdm || (threshold > 0 && newCount >= threshold);
        const newStatus = shouldActivate ? "active" : "pending";

        const effectRes = await applyReportEffect(env, ctx, normKey, reportType, {
          title, artist, album, cover, duration, extSource, extId, badLrcSource, reason, persist: shouldActivate,
        });
        const targetSongId = effectRes?.song?.id || songRow?.id || songId || 0;

        await env.DB.prepare(
          `INSERT INTO reports (norm_key, report_type, song_id, title, artist, reason, note, vote_count, status, updated_at)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
           ON CONFLICT(norm_key, report_type) DO UPDATE SET
             song_id = CASE WHEN excluded.song_id > 0 THEN excluded.song_id ELSE reports.song_id END,
             reason = CASE WHEN excluded.reason != '' THEN excluded.reason ELSE reports.reason END,
             note = CASE WHEN excluded.note != '' THEN excluded.note ELSE reports.note END,
             vote_count = excluded.vote_count,
             status = excluded.status,
             updated_at = excluded.updated_at`
        ).bind(normKey, reportType, targetSongId, title, artist, reason, note, newCount, newStatus, nowSec).run();

        if (reportType === "lyric") {
          const msg = effectRes.switched
            ? (shouldActivate ? `已切换为「${effectRes.lyric_source}」版歌词并更新缓存` : `已为你重抓「${effectRes.lyric_source}」版歌词（全库待 ${newCount}/${threshold || "审核"} 确认）`)
            : (shouldActivate ? "暂未找到其他版本歌词，已暂停抓取该曲歌词" : "暂未找到其他版本歌词，已记录你的反馈");
          return json({
            ok: true,
            effective: shouldActivate,
            switched: Boolean(effectRes.switched),
            lyric_lrc: effectRes.lyric_lrc || "",
            lyric_trans: effectRes.lyric_trans || "",
            lyric_source: effectRes.lyric_source || "",
            count: newCount,
            threshold,
            status: newStatus,
            message: msg,
          });
        }

        return json({
          ok: true,
          effective: shouldActivate,
          count: newCount,
          threshold,
          status: newStatus,
          message: shouldActivate
            ? "报错已生效，后续不再抓取该歌曲"
            : `已记录报错 (${newCount}/${threshold || "审核"})，达到阈值或审核后将停止抓取`,
        });
      }

      if (path === "/api/play") {
        const rawId = url.searchParams.get("id") || ""; let id = /^\d+$/.test(rawId) ? Number(rawId) : 0;
        const quality = url.searchParams.get("q") || "high", prefer = url.searchParams.get("prefer") || "", skip = url.searchParams.get("skip") || "", force = url.searchParams.get("force") === "1";
        const wantDebug = url.searchParams.get("debug") === "1";
        const incomingSource = (url.searchParams.get("ext_source") || "").trim().toLowerCase(), incomingExtId = (url.searchParams.get("ext_id") || "").trim();
        let song = id > 0 ? await env.DB.prepare("SELECT * FROM songs WHERE id = ?").bind(id).first() : null;
        if (!song && id === 0) {
          const title = (url.searchParams.get("title") || "").trim(), artist = (url.searchParams.get("artist") || "").trim();
          if (!title) return json({ error: "invalid song" }, 400);
          const nk = makeNormKey(title, artist);
          song = await env.DB.prepare("SELECT * FROM songs WHERE norm_key = ?").bind(nk).first();
          if (!song) {
            await env.DB.prepare("INSERT INTO songs (norm_key,title,artist,album,cover,duration,category,tags,score,source_ids_json,updated_at) VALUES (?,?,?,?,?,?,?,?,?,?,?) ON CONFLICT(norm_key) DO NOTHING").bind(nk, title, artist || "未知歌手", url.searchParams.get("album") || "", url.searchParams.get("cover") || "", Number(url.searchParams.get("duration") || 0), "点播收藏", "", 300, JSON.stringify(incomingSource && incomingExtId ? { [incomingSource]: incomingExtId } : {}), Math.floor(Date.now() / 1000)).run();
            song = await env.DB.prepare("SELECT * FROM songs WHERE norm_key = ?").bind(nk).first();
          }
          if (song) id = song.id;
        }
        if (!song) return json({ error: "not found" }, 404);
        if (Number(song.is_blocked) === 1) return json({ error: "该歌曲已被屏蔽或报错停抓" }, 403);

        const storedIds = JSON.parse(song.source_ids_json || "{}"); let idsChanged = false;
        if (["netease", "migu"].includes(incomingSource) && /^\d+$/.test(incomingExtId) && String(storedIds[incomingSource] || "") !== incomingExtId) { storedIds[incomingSource] = incomingExtId; idsChanged = true; }
        for (const [k, v] of Object.entries(curatedTrackSourceIds(song))) { if (String(storedIds[k] || "") !== String(v)) { storedIds[k] = v; idsChanged = true; } }
        if (idsChanged) { song.source_ids_json = JSON.stringify(storedIds); ctx.waitUntil(env.DB.prepare("UPDATE songs SET source_ids_json = ? WHERE id = ?").bind(song.source_ids_json, id).run()); }

        const cfg = await getRuntimeCfg(env), debugAllowed = wantDebug && (await isDebugAllowed(request, env, cfg));

        if (url.searchParams.get("all") === "1") {
          const allRes = await resolveAllPlayUrls(song, quality, env, debugAllowed, url.searchParams.get("skip") || "");
          const token = getTokenFromReq(request, pathToken);
          const wrapped = await Promise.all(allRes.sources.map(async (item) => {
            const needProxy = Boolean(item.needProxy || item.url.startsWith("http://"));
            const stoken = await createStreamToken(item.url, env, 1800);
            const proxyUrl = `${url.origin}/api/stream?u=${encodeURIComponent(item.url)}&src=${encodeURIComponent(item.source || "")}&stoken=${encodeURIComponent(stoken)}${token ? "&token=" + encodeURIComponent(token) : ""}`;
            return { ...item, needProxy, proxyUrl };
          }));
          return json({ ok: true, songId: id, tier: allRes.tier, sources: wrapped, ...(debugAllowed ? { debugSources: allRes.debugSources } : {}) }, 200, { "Cache-Control": "private, no-store" });
        }

        const cache = caches.default, cacheKey = new Request(`${CACHE_PREFIX}/play/${id}/${quality}/${prefer || "auto"}/${skip || "none"}`);
        let resolved = null;
        if (!force && !debugAllowed) { const cached = await cache.match(cacheKey); if (cached) resolved = await cached.json().catch(() => null); }
        if (force && skip.includes("kuwo")) {
          const oldIds = JSON.parse(song.source_ids_json || "{}");
          if (oldIds.kuwo) { delete oldIds.kuwo; ctx.waitUntil(env.DB.prepare("UPDATE songs SET source_ids_json = ? WHERE id = ?").bind(JSON.stringify(oldIds), id).run()); }
        }
        if (!resolved) {
          resolved = await resolvePlayUrl(song, quality, env, prefer, skip, 0, debugAllowed);
          recordSourceOutcomes(env, ctx, resolved.outcomes);
          if (resolved.error) return json(debugAllowed ? resolved : { error: resolved.error, tier: resolved.tier, trace: resolved.trace }, 502);
          if (resolved.kuwoId || resolved.biliId || resolved.miguId) {
            const ids = JSON.parse(song.source_ids_json || "{}"); let changed = false;
            if (resolved.kuwoId && !ids.kuwo) { ids.kuwo = resolved.kuwoId; changed = true; }
            if (resolved.biliId && !ids.bili) { ids.bili = resolved.biliId; changed = true; }
            if (resolved.miguId && String(ids.migu || "") !== String(resolved.miguId)) { ids.migu = String(resolved.miguId); changed = true; }
            if (changed) ctx.waitUntil(env.DB.prepare("UPDATE songs SET source_ids_json = ? WHERE id = ?").bind(JSON.stringify(ids), id).run());
          }
          const cacheCopy = { ...resolved }; delete cacheCopy.debugSources; delete cacheCopy.outcomes;
          ctx.waitUntil(cache.put(cacheKey, new Response(JSON.stringify(cacheCopy), { headers: { "Content-Type": "application/json", "Cache-Control": "public, max-age=900" } })));
        }

        const needProxy = Boolean(resolved.needProxy || resolved.url.startsWith("http://"));
        const token = getTokenFromReq(request, pathToken), stoken = await createStreamToken(resolved.url, env, 1800);
        const proxyUrl = `${url.origin}/api/stream?u=${encodeURIComponent(resolved.url)}&src=${encodeURIComponent(resolved.source || "")}&stoken=${encodeURIComponent(stoken)}${token ? "&token=" + encodeURIComponent(token) : ""}`;
        return json({ ...resolved, needProxy, songId: id, proxyUrl, ...(debugAllowed ? { debugMeta: { normKey: song.norm_key, storedIds, incomingSource, incomingExtId } } : {}) }, 200, { "Cache-Control": "private, no-store" });
      }

      const origin = `${url.protocol}//${url.host}`;
      const cleanAccessToken = String(env.ACCESS_TOKEN || "").trim();
      const tkSeg = encodeURIComponent(cleanAccessToken || "public");

      if (path === "/api/mf-plugin.js" || path === "/music-hub.js") {
        return new Response(buildMusicHubPlugin(origin, cleanAccessToken, tkSeg), { headers: { "Content-Type": "application/javascript; charset=utf-8" } });
      }
      if (path === "/kuwo.js") {
        return new Response(buildKuwoPlugin(origin, tkSeg), { headers: { "Content-Type": "application/javascript; charset=utf-8" } });
      }
      if (path === "/bili.js") {
        return new Response(buildBiliPlugin(origin, tkSeg), { headers: { "Content-Type": "application/javascript; charset=utf-8" } });
      }
      if (path === "/msr.js") {
        return new Response(buildMsrPlugin(origin, tkSeg), { headers: { "Content-Type": "application/javascript; charset=utf-8" } });
      }
      if (path === "/api/lx-source.js" || path === "/lx-source.js") {
        return new Response(buildLxSourcePlugin(origin, cleanAccessToken), { headers: { "Content-Type": "application/javascript; charset=utf-8" } });
      }
      if (path === "/musicfree.json") {
        const cfg = await getRuntimeCfg(env);
        return json(buildMusicFreeJson(origin, tkSeg, cfg.subMode));
      }
      return json({ error: "Not Found" }, 404);
    } catch (err) {
      return json({ error: err?.message || String(err) }, 500);
    }
  },
};
