// vip-live — الحصة المباشرة (Cloudflare Worker + Durable Object)
// يقرا الأكواد من قاعدة VIP (DB) وما يبدّل فيها والو، ويزيد غير جدولين للحضور.
// Bindings: DB (vip-club-db), ROOM (Durable Object LiveRoom)
// Secrets: ADMIN_PASSWORD (نفس تاع VIP), RTC_TOKEN   |   Var: RTC_APP_ID
import { DurableObject } from "cloudflare:workers";

const ORIGINS = ["https://sexou-compta.github.io"];
const RTC = "https://rtc.live.cloudflare.com/v1/apps/";
const CHUNK = 400000;

function cors(req) {
  const o = req.headers.get("Origin") || "";
  return {
    "Access-Control-Allow-Origin": ORIGINS.includes(o) ? o : ORIGINS[0],
    "Access-Control-Allow-Methods": "GET,POST,PUT,OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type,X-Admin-Password,X-Code,X-Device",
    "Vary": "Origin",
  };
}
function json(req, data, status = 200) {
  return new Response(JSON.stringify(data), { status, headers: { "Content-Type": "application/json; charset=utf-8", ...cors(req) } });
}
function safeEqual(a, b) {
  if (typeof a !== "string" || typeof b !== "string" || a.length !== b.length || !a.length) return false;
  let r = 0;
  for (let i = 0; i < a.length; i++) r |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return r === 0;
}
const seen = new Map(); // code -> {st, exp}
async function student(env, code, device) {
  code = String(code || "").toUpperCase().replace(/[^A-Z0-9]/g, "");
  device = String(device || "").slice(0, 100);
  if (!code || device.length < 10) return null;
  const c = seen.get(code);
  if (c && c.exp > Date.now() && c.device === device) return c.st;
  const st = await env.DB.prepare("SELECT id,name,grp,status,device_id FROM students WHERE code = ?").bind(code).first();
  if (!st || st.status !== "active" || !st.device_id || st.device_id !== device) return null;
  const s = { id: st.id, name: st.name, grp: st.grp };
  seen.set(code, { st: s, device, exp: Date.now() + 5 * 60 * 1000 });
  return s;
}
let schemaOk = false;
async function ensure(env) {
  if (schemaOk) return;
  await env.DB.prepare("CREATE TABLE IF NOT EXISTS live_sessions (id INTEGER PRIMARY KEY AUTOINCREMENT, started_at TEXT, ended_at TEXT)").run();
  await env.DB.prepare("CREATE TABLE IF NOT EXISTS live_attendance (session_id INTEGER, student_id INTEGER, name TEXT, grp TEXT, first_join TEXT, last_seen TEXT, PRIMARY KEY (session_id, student_id))").run();
  await env.DB.prepare("CREATE TABLE IF NOT EXISTS live_news (id INTEGER PRIMARY KEY AUTOINCREMENT, txt TEXT NOT NULL, grp TEXT NOT NULL DEFAULT '', until TEXT, created_at TEXT DEFAULT (datetime('now')))").run();
  await env.DB.prepare("CREATE TABLE IF NOT EXISTS live_sched (grp TEXT PRIMARY KEY, txt TEXT NOT NULL)").run();
  schemaOk = true;
}

/* ---------- الإعلانات و التوقيت ---------- */
const today = () => new Date(Date.now() + 3600e3).toISOString().slice(0, 10); // توقيت الجزائر
async function newsForStudent(req, env) {
  const st = await student(env, req.headers.get("X-Code"), req.headers.get("X-Device"));
  if (!st) return json(req, { ok: false, error: "unauthorized" }, 401);
  await ensure(env);
  const sc = await env.DB.prepare("SELECT txt FROM live_sched WHERE grp = ?").bind(st.grp).first();
  const n = await env.DB.prepare("SELECT id, txt, grp, created_at FROM live_news WHERE (grp = '' OR grp = ?) AND (until IS NULL OR until = '' OR until >= ?) ORDER BY id DESC LIMIT 10").bind(st.grp, today()).all();
  return json(req, { ok: true, grp: st.grp, sched: sc ? sc.txt : "", news: n.results });
}
async function newsAdmin(req, env, path) {
  if (!safeEqual(req.headers.get("X-Admin-Password") || "", env.ADMIN_PASSWORD)) return json(req, { ok: false, error: "unauthorized" }, 401);
  await ensure(env);
  const b = req.method === "POST" ? await req.json().catch(() => ({})) : {};
  if (path === "/api/news/add") {
    const txt = String(b.txt || "").trim().slice(0, 600), grp = String(b.grp || "").trim().toUpperCase().slice(0, 20);
    const until = /^\d{4}-\d{2}-\d{2}$/.test(b.until || "") ? b.until : null;
    if (!txt) return json(req, { ok: false, error: "missing" }, 400);
    await env.DB.prepare("INSERT INTO live_news (txt, grp, until) VALUES (?,?,?)").bind(txt, grp, until).run();
  } else if (path === "/api/news/del") {
    await env.DB.prepare("DELETE FROM live_news WHERE id = ?").bind(Number(b.id) || 0).run();
  } else if (path === "/api/sched/set") {
    const grp = String(b.grp || "").trim().toUpperCase().slice(0, 20), txt = String(b.txt || "").trim().slice(0, 200);
    if (!grp) return json(req, { ok: false, error: "missing" }, 400);
    if (txt) await env.DB.prepare("INSERT INTO live_sched (grp, txt) VALUES (?,?) ON CONFLICT(grp) DO UPDATE SET txt = excluded.txt").bind(grp, txt).run();
    else await env.DB.prepare("DELETE FROM live_sched WHERE grp = ?").bind(grp).run();
  } else if (path !== "/api/news") return json(req, { ok: false, error: "not_found" }, 404);
  const n = await env.DB.prepare("SELECT id, txt, grp, until, created_at FROM live_news ORDER BY id DESC").all();
  const sc = await env.DB.prepare("SELECT grp, txt FROM live_sched ORDER BY grp").all();
  const g = await env.DB.prepare("SELECT DISTINCT grp FROM students ORDER BY grp").all();
  return json(req, { ok: true, news: n.results, sched: sc.results, groups: g.results.map((r) => r.grp), today: today() });
}
const room = (env) => env.ROOM.get(env.ROOM.idFromName("main"));

async function rtcProxy(req, env, path, url) {
  const pw = req.headers.get("X-Admin-Password");
  const ok = (pw && safeEqual(pw, env.ADMIN_PASSWORD)) || (await student(env, req.headers.get("X-Code"), req.headers.get("X-Device")));
  if (!ok) return json(req, { error: "unauthorized" }, 401);
  if (!env.RTC_APP_ID || !env.RTC_TOKEN) return json(req, { error: "rtc_not_configured" }, 500);
  const base = RTC + env.RTC_APP_ID + "/sessions/";
  const sid = (url.searchParams.get("sid") || "").replace(/[^A-Za-z0-9_-]/g, "");
  let target, method = "POST";
  if (path === "/rtc/new") target = base + "new";
  else if (path === "/rtc/tracks" && sid) target = base + sid + "/tracks/new";
  else if (path === "/rtc/renegotiate" && sid) { target = base + sid + "/renegotiate"; method = "PUT"; }
  else return json(req, { error: "not_found" }, 404);
  const body = path === "/rtc/new" ? undefined : await req.text();
  const r = await fetch(target, { method, headers: { Authorization: "Bearer " + env.RTC_TOKEN, "Content-Type": "application/json" }, body });
  return new Response(await r.text(), { status: r.status, headers: { "Content-Type": "application/json", ...cors(req) } });
}

async function attendanceApi(req, env, url) {
  if (!safeEqual(req.headers.get("X-Admin-Password") || "", env.ADMIN_PASSWORD)) return json(req, { ok: false, error: "unauthorized" }, 401);
  await ensure(env);
  const s = Number(url.searchParams.get("s"));
  if (!s) {
    const r = await env.DB.prepare("SELECT s.id, s.started_at, s.ended_at, (SELECT COUNT(*) FROM live_attendance a WHERE a.session_id = s.id) AS n FROM live_sessions s ORDER BY s.id DESC LIMIT 60").all();
    return json(req, { ok: true, sessions: r.results });
  }
  const here = await env.DB.prepare("SELECT student_id, name, grp, first_join, last_seen FROM live_attendance WHERE session_id = ? ORDER BY grp, name").bind(s).all();
  const away = await env.DB.prepare("SELECT id, name, grp FROM students WHERE status = 'active' AND id NOT IN (SELECT student_id FROM live_attendance WHERE session_id = ?) ORDER BY grp, name").bind(s).all();
  return json(req, { ok: true, here: here.results, away: away.results });
}

export default {
  async fetch(req, env) {
    const url = new URL(req.url), path = url.pathname;
    if (req.method === "OPTIONS") return new Response(null, { headers: cors(req) });
    try {
      if (path === "/ws") {
        if (req.headers.get("Upgrade") !== "websocket") return new Response("websocket only", { status: 426 });
        const origin = req.headers.get("Origin") || "";
        let who = null;
        await ensure(env);
        if (ORIGINS.includes(origin)) {
          if (url.searchParams.get("role") === "teacher") {
            if (safeEqual(url.searchParams.get("pw") || "", env.ADMIN_PASSWORD)) who = { role: "teacher" };
          } else {
            const st = await student(env, url.searchParams.get("code"), url.searchParams.get("device"));
            if (st) who = { role: "student", id: st.id, name: st.name, grp: st.grp };
          }
        }
        const fwd = new Request(req);
        fwd.headers.set("X-Who", who ? encodeURIComponent(JSON.stringify(who)) : "");
        return room(env).fetch(fwd);
      }
      if (path === "/status") {
        const r = await room(env).fetch("https://room/status");
        return json(req, await r.json());
      }
      if (path.startsWith("/rtc/") && req.method === "POST") return rtcProxy(req, env, path, url);
      if (path === "/api/attendance") return attendanceApi(req, env, url);
      if (path === "/news") return newsForStudent(req, env);
      if (path === "/api/news" || path.startsWith("/api/news/") || path === "/api/sched/set") return newsAdmin(req, env, path);
      if (path === "/" || path === "/attendance") return new Response(ATT_HTML, { headers: { "Content-Type": "text/html; charset=utf-8" } });
      return json(req, { ok: false, error: "not_found" }, 404);
    } catch (e) {
      return json(req, { ok: false, error: "server", detail: String((e && e.message) || e) }, 500);
    }
  },
};

export class LiveRoom extends DurableObject {
  constructor(ctx, env) {
    super(ctx, env);
    this.env = env;
    this.socks = new Map(); // ws -> who
    this.parts = new Map();
    this.live = false; this.sess = null; this.chatOpen = false;
    this.board = { cur: 0, pages: [] }; this.assets = new Map(); this.view = null; this.audio = null;
    this.qs = []; this.feed = []; this.lastQ = new Map();
    ctx.blockConcurrencyWhile(async () => {
      this.live = (await ctx.storage.get("live")) || false;
      this.sess = (await ctx.storage.get("sess")) || null;
      this.chatOpen = (await ctx.storage.get("chat")) || false;
    });
  }
  persist() { this.ctx.storage.put({ live: this.live, sess: this.sess, chat: this.chatOpen }).catch(() => {}); }
  students() { return [...this.socks.entries()].filter(([, w]) => w.role === "student"); }
  teacher() { for (const [ws, w] of this.socks) if (w.role === "teacher") return ws; return null; }
  people() { const m = new Map(); for (const [, w] of this.students()) m.set(w.id, { id: w.id, name: w.name, grp: w.grp }); return [...m.values()]; }

  async fetch(req) {
    const url = new URL(req.url);
    if (url.pathname === "/status") return Response.json({ live: this.live, count: this.people().length, teacher: !!this.teacher(), view: this.view ? { x: Math.round(this.view.x), y: Math.round(this.view.y), w: Math.round(this.view.w), h: Math.round(this.view.h), age: Math.round((Date.now() - (this.viewAt || 0)) / 1000) } : null });
    const [client, server] = Object.values(new WebSocketPair());
    server.accept();
    let who = null;
    try { who = JSON.parse(decodeURIComponent(req.headers.get("X-Who") || "")); } catch (_) {}
    if (!who) { server.close(4001, "auth"); return new Response(null, { status: 101, webSocket: client }); }
    this.join(server, who);
    server.addEventListener("message", (e) => this.onRaw(server, e.data));
    server.addEventListener("close", () => this.leave(server));
    server.addEventListener("error", () => this.leave(server));
    return new Response(null, { status: 101, webSocket: client });
  }

  send(ws, m) {
    const s = typeof m === "string" ? m : JSON.stringify(m);
    try {
      if (s.length <= CHUNK) { ws.send(s); return; }
      const id = Math.random().toString(36).slice(2), n = Math.ceil(s.length / CHUNK);
      for (let i = 0; i < n; i++) ws.send(JSON.stringify({ t: "ck", id, i, n, d: s.slice(i * CHUNK, (i + 1) * CHUNK) }));
    } catch (_) {}
  }
  toStudents(m) { const s = JSON.stringify(m); for (const [ws] of this.students()) this.send(ws, s); }
  toTeacher(m) { const t = this.teacher(); if (t) this.send(t, m); }
  toAll(m) { const s = JSON.stringify(m); for (const [ws] of this.socks) this.send(ws, s); }
  sendBoard(ws) {
    this.send(ws, { t: "full", cur: this.board.cur, pages: this.board.pages });
    for (const [id, d] of this.assets) this.send(ws, { t: "asset", id, d });
    if (this.view) this.send(ws, this.view);
  }
  db(sql, ...args) { return this.env.DB.prepare(sql).bind(...args).run().catch(() => {}); }
  mark(w) { if (this.live && this.sess) this.ctx.waitUntil(this.db("INSERT INTO live_attendance (session_id,student_id,name,grp,first_join,last_seen) VALUES (?,?,?,?,datetime('now'),datetime('now')) ON CONFLICT(session_id,student_id) DO UPDATE SET last_seen = datetime('now')", this.sess, w.id, w.name, w.grp)); }

  join(ws, who) {
    for (const [old, w] of this.socks) {
      if ((who.role === "teacher" && w.role === "teacher") || (who.role === "student" && w.role === "student" && w.id === who.id)) {
        this.socks.delete(old);
        try { old.close(4003, "replaced"); } catch (_) {}
      }
    }
    this.socks.set(ws, who);
    if (who.role === "teacher") {
      this.send(ws, { t: "hello", live: this.live, chatOpen: this.chatOpen, qs: this.qs, feed: this.feed, people: this.people(), audio: this.audio });
    } else {
      this.send(ws, { t: "hello", live: this.live, chatOpen: this.chatOpen, feed: this.feed, audio: this.audio, name: who.name });
      if (this.live) { this.sendBoard(ws); this.mark(who); }
      this.toTeacher({ t: "people", list: this.people() });
    }
  }
  leave(ws) {
    const w = this.socks.get(ws);
    if (!w) return;
    this.socks.delete(ws);
    if (w.role === "student") { this.mark(w); this.toTeacher({ t: "people", list: this.people() }); }
  }
  onRaw(ws, data) {
    let m; try { m = JSON.parse(data); } catch (_) { return; }
    if (m.t === "ck") {
      const key = m.id;
      const c = this.parts.get(key) || { n: m.n, got: 0, d: [] };
      if (c.d[m.i] === undefined) { c.d[m.i] = m.d; c.got++; }
      this.parts.set(key, c);
      if (c.got < c.n) return;
      this.parts.delete(key);
      try { m = JSON.parse(c.d.join("")); } catch (_) { return; }
    }
    if (m.t === "ping") { this.send(ws, '{"t":"pong"}'); return; }
    const w = this.socks.get(ws);
    if (!w) return;
    if (w.role === "teacher") this.fromTeacher(m); else this.fromStudent(ws, w, m);
  }
  addFeed(f) {
    f.id = "f" + Date.now().toString(36) + Math.random().toString(36).slice(2, 6); f.ts = Date.now();
    this.feed.push(f); if (this.feed.length > 200) this.feed.shift();
    this.toAll({ t: "feed", m: f });
  }
  async fromTeacher(m) {
    switch (m.t) {
      case "full":
        this.board = { cur: m.cur || 0, pages: Array.isArray(m.pages) ? m.pages : [] };
        if (this.live) this.toStudents({ t: "full", cur: this.board.cur, pages: this.board.pages });
        break;
      case "patch":
        if (applyPatch(this.board, m) && this.live) this.toStudents(m);
        break;
      case "cur":
        this.board.cur = m.i; if (this.live) this.toStudents(m); break;
      case "asset":
        this.assets.set(m.id, m.d); if (this.live) this.toStudents(m); break;
      case "draft": case "laser":
        if (this.live) this.toStudents(m); break;
      case "view":
        this.view = m; this.viewAt = Date.now(); if (this.live) this.toStudents(m); break;
      case "audio":
        this.audio = m.a || null; this.toAll({ t: "audio", a: this.audio }); break;
      case "live":
        if (m.on && !this.live) {
          this.live = true; this.qs = []; this.feed = []; this.audio = null;
          try {
            await this.env.DB.prepare("CREATE TABLE IF NOT EXISTS live_sessions (id INTEGER PRIMARY KEY AUTOINCREMENT, started_at TEXT, ended_at TEXT)").run();
            const r = await this.env.DB.prepare("INSERT INTO live_sessions (started_at) VALUES (datetime('now'))").run();
            this.sess = r.meta && r.meta.last_row_id;
          } catch (_) { this.sess = null; }
          this.persist();
          this.toAll({ t: "live", on: true });
          this.toTeacher({ t: "hello", live: true, chatOpen: this.chatOpen, qs: [], feed: [], people: this.people(), audio: null });
          for (const [ws, w] of this.students()) { this.sendBoard(ws); this.mark(w); }
        } else if (!m.on && this.live) {
          for (const [, w] of this.students()) this.mark(w);
          if (this.sess) this.ctx.waitUntil(this.db("UPDATE live_sessions SET ended_at = datetime('now') WHERE id = ?", this.sess));
          this.live = false; this.audio = null; this.sess = null;
          this.persist();
          this.toAll({ t: "live", on: false });
        }
        break;
      case "chat":
        this.chatOpen = !!m.open; this.persist(); this.toAll({ t: "chat", open: this.chatOpen }); break;
      case "show": {
        const q = this.qs.find((x) => x.id === m.id);
        if (q && !q.shown) { q.shown = true; this.toTeacher({ t: "qshown", id: q.id }); this.addFeed({ k: "q", text: q.text }); }
        break;
      }
      case "say":
        if (m.text) this.addFeed({ k: "t", text: String(m.text).slice(0, 500) }); break;
      case "del": {
        const i = this.feed.findIndex((f) => f.id === m.id);
        if (i >= 0) { this.feed.splice(i, 1); this.toAll({ t: "feeddel", id: m.id }); }
        const j = this.qs.findIndex((q) => q.id === m.id);
        if (j >= 0) { this.qs.splice(j, 1); this.toTeacher({ t: "qdel", id: m.id }); }
        break;
      }
    }
  }
  fromStudent(ws, w, m) {
    if (m.t !== "q" || !this.live) return;
    const text = String(m.text || "").trim().slice(0, 300);
    if (!text) return;
    const now = Date.now(), last = this.lastQ.get(w.id) || 0;
    if (now - last < 4000) { this.send(ws, { t: "slow" }); return; }
    this.lastQ.set(w.id, now);
    if (this.chatOpen) { this.addFeed({ k: "s", name: w.name, text }); return; }
    const q = { id: "q" + now.toString(36) + Math.random().toString(36).slice(2, 6), sid: w.id, name: w.name, grp: w.grp, text, ts: now };
    this.qs.push(q); if (this.qs.length > 300) this.qs.shift();
    this.toTeacher({ t: "q", q });
    this.send(ws, { t: "ack", text });
  }
}

function applyPatch(board, m) {
  const pg = board.pages[m.p];
  if (!pg) return false;
  if (m.bg !== undefined) pg.bg = m.bg;
  if ("spot" in m) pg.spot = m.spot;
  const map = new Map(pg.objs.map((o) => [o.id, o]));
  (m.up || []).forEach((o) => map.set(o.id, o));
  (m.del || []).forEach((id) => map.delete(id));
  pg.objs = (m.order || [...map.keys()]).map((id) => map.get(id)).filter(Boolean);
  return true;
}

const ATT_HTML = `<!DOCTYPE html>
<html lang="ar" dir="rtl"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>الحضور · الحصة المباشرة</title>
<style>
*{box-sizing:border-box}body{margin:0;font-family:system-ui,Segoe UI,Tahoma,sans-serif;background:#0b0b0f;color:#eee}
header{padding:16px;background:#14141c;border-bottom:2px solid #d4af37}h1{margin:0;font-size:20px;color:#d4af37}
main{padding:16px;max-width:800px;margin:auto}.card{background:#16161f;border:1px solid #2a2a36;border-radius:12px;padding:14px;margin-bottom:12px}
input,button{font:inherit;padding:10px 12px;border-radius:8px;border:1px solid #333;background:#0f0f15;color:#eee}
button{cursor:pointer;background:#d4af37;color:#111;border:none;font-weight:700}
.s{display:flex;justify-content:space-between;align-items:center;cursor:pointer}.s:hover{border-color:#d4af37}
.mut{color:#888;font-size:13px}.ok{color:#2ecc71}.bad{color:#e74c3c}
table{width:100%;border-collapse:collapse;font-size:14px}td,th{padding:8px;border-bottom:1px solid #2a2a36;text-align:right}
</style></head><body><header><h1>الحضور · الحصة المباشرة</h1></header><main>
<div class="card" id="lg"><input id="pw" type="password" placeholder="كلمة السر"> <button id="go">دخول</button></div>
<div id="out"></div></main>
<script>
let PW=sessionStorage.getItem("pw")||"";const out=document.getElementById("out");
const esc=s=>String(s==null?"":s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const dz=t=>{if(!t)return"";try{return new Date(t.replace(" ","T")+"Z").toLocaleString("ar-DZ",{timeZone:"Africa/Algiers",dateStyle:"medium",timeStyle:"short"})}catch(e){return t}};
const api=p=>fetch(p,{headers:{"X-Admin-Password":PW}}).then(r=>r.json());
async function list(){const r=await api("/api/attendance");if(!r.ok){alert("كلمة السر غالطة");return}
sessionStorage.setItem("pw",PW);document.getElementById("lg").style.display="none";
out.innerHTML=r.sessions.length?r.sessions.map(s=>'<div class="card s" data-s="'+s.id+'"><div><b>'+dz(s.started_at)+'</b><div class="mut">'+(s.ended_at?"كملت: "+dz(s.ended_at):"<span class=ok>راهي مباشرة دروك</span>")+'</div></div><b>'+s.n+' حاضر</b></div>').join(""):'<div class="card mut">ما كانش حصص مزال.</div>'}
async function one(id){const r=await api("/api/attendance?s="+id);
out.innerHTML='<button onclick="list()">→ رجوع</button><div class="card" style="margin-top:12px"><b class="ok">الحاضرين ('+r.here.length+')</b><table><tr><th>الاسم</th><th>الفوج</th><th>دخل</th><th>آخر ظهور</th></tr>'+r.here.map(a=>'<tr><td>'+esc(a.name)+'</td><td>'+esc(a.grp)+'</td><td class=mut>'+dz(a.first_join)+'</td><td class=mut>'+dz(a.last_seen)+'</td></tr>').join("")+'</table></div>'+
'<div class="card"><b class="bad">الغايبين ('+r.away.length+')</b><table>'+r.away.map(a=>'<tr><td>'+esc(a.name)+'</td><td>'+esc(a.grp)+'</td></tr>').join("")+'</table></div>'}
document.getElementById("go").onclick=()=>{PW=document.getElementById("pw").value;list()};
out.onclick=e=>{const c=e.target.closest("[data-s]");if(c)one(c.dataset.s)};
if(PW)list();
</script></body></html>`;
