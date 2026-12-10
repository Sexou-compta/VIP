/* SeXou live — connection to the vip-live server (shared by teacher + students) */
const LIVE_API = "https://vip-live.abdelmalekilyes213.workers.dev";
const LIVE_WS = LIVE_API.replace(/^http/, "ws") + "/ws";
const ICE = [{ urls: "stun:stun.cloudflare.com:3478" }];
const CHUNK = 400000;

// WebSocket that reconnects by itself and splits big messages into pieces
function SXNet(url, h) {
  let ws = null, closed = false, retry = 0, lastIn = Date.now(), rT = null;
  const parts = {};
  function open() {
    clearTimeout(rT);
    ws = new WebSocket(url);
    lastIn = Date.now();
    ws.onopen = () => { retry = 0; lastIn = Date.now(); h.onOpen && h.onOpen(); };
    ws.onmessage = (e) => {
      lastIn = Date.now();
      let m; try { m = JSON.parse(e.data); } catch (_) { return; }
      if (m.t === "ck") {
        const c = parts[m.id] || (parts[m.id] = { n: m.n, got: 0, d: [] });
        if (c.d[m.i] === undefined) { c.d[m.i] = m.d; c.got++; }
        if (c.got === c.n) { delete parts[m.id]; try { m = JSON.parse(c.d.join("")); } catch (_) { return; } } else return;
      }
      h.onMsg(m);
    };
    ws.onclose = (e) => {
      h.onClose && h.onClose(e.code);
      if (closed || e.code === 4001 || e.code === 4003) return;
      rT = setTimeout(open, Math.min(8000, 700 * ++retry));
    };
    ws.onerror = () => {};
  }
  function send(m) {
    if (!ws || ws.readyState !== 1) return false;
    const s = JSON.stringify(m);
    if (s.length <= CHUNK) { ws.send(s); return true; }
    const id = Math.random().toString(36).slice(2), n = Math.ceil(s.length / CHUNK);
    for (let i = 0; i < n; i++) ws.send(JSON.stringify({ t: "ck", id, i, n, d: s.slice(i * CHUNK, (i + 1) * CHUNK) }));
    return true;
  }
  // الهاتف ساعات يفقد الاتصال بلا ما يحس: نبعثو ping، وإذا ما جا والو 15 ثانية نعاودو نتصلو
  setInterval(() => {
    if (closed || !ws) return;
    if (ws.readyState === 1) {
      try { ws.send('{"t":"ping"}'); } catch (_) {}
      if (Date.now() - lastIn > 15000) {
        const old = ws; old.onclose = null; old.onmessage = null;
        try { old.close(); } catch (_) {}
        h.onClose && h.onClose(1006);
        open();
      }
    }
  }, 5000);
  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState === "visible" && !closed && ws && ws.readyState === 1 && Date.now() - lastIn > 8000) {
      const old = ws; old.onclose = null; old.onmessage = null; try { old.close(); } catch (_) {}
      h.onClose && h.onClose(1006); open();
    }
  });
  open();
  return { send, close() { closed = true; ws && ws.close(); }, get ready() { return !!ws && ws.readyState === 1; } };
}

// Voice server calls (through vip-live, which keeps the secret token)
async function rtcApi(path, body, auth) {
  const r = await fetch(LIVE_API + "/rtc/" + path, {
    method: "POST",
    headers: Object.assign({ "Content-Type": "application/json" }, auth),
    body: body ? JSON.stringify(body) : undefined,
  });
  const j = await r.json().catch(() => ({}));
  if (!r.ok || j.errorCode) throw new Error(j.errorDescription || j.error || "rtc " + r.status);
  return j;
}
function waitConnected(pc, ms) {
  return new Promise((res, rej) => {
    if (pc.connectionState === "connected") return res();
    const t = setTimeout(() => rej(new Error("timeout")), ms || 15000);
    pc.addEventListener("connectionstatechange", () => {
      if (pc.connectionState === "connected") { clearTimeout(t); res(); }
      if (pc.connectionState === "failed") { clearTimeout(t); rej(new Error("failed")); }
    });
  });
}

// Apply a page change (same rule on the server and on the students' side)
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
function escHtml(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c])); }
function hhmm(ts) { try { return new Date(ts).toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit", hour12: false }); } catch (_) { return ""; } }
