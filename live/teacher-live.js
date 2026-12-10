/* SeXou live — teacher side: broadcast the board, voice, questions */
(() => {
const $ = (s) => document.querySelector(s);
const I = {
  live: "M12 9.5a2.5 2.5 0 110 5 2.5 2.5 0 010-5zM7.8 7.8a6 6 0 000 8.4M16.2 7.8a6 6 0 010 8.4M5 5a10 10 0 000 14M19 5a10 10 0 010 14",
  mic: "M12 3a3 3 0 013 3v6a3 3 0 01-6 0V6a3 3 0 013-3zM5 11a7 7 0 0014 0M12 18v3M9 21h6",
  micoff: "M12 3a3 3 0 013 3v5M9 9v3a3 3 0 004.5 2.6M5 11a7 7 0 0011 5.7M19 11a7 7 0 01-.6 2.8M12 18v3M9 21h6M3 3l18 18",
  chat: "M4 5h16v11H9l-5 4z",
  ppl: "M9 11a3.5 3.5 0 100-7 3.5 3.5 0 000 7zM2.5 20a6.5 6.5 0 0113 0M16 4.5a3.5 3.5 0 010 6.5M18 14a6 6 0 013.5 6",
  x: "M6 6l12 12M18 6L6 18",
  frame: "M4 9V5h4M20 9V5h-4M4 15v4h4M20 15v4h-4",
};
const ic = (d) => `<svg class="i" viewBox="0 0 24 24"><path d="${d}"/></svg>`;

document.head.insertAdjacentHTML("beforeend", `<style>
#lbar{position:absolute;top:10px;left:10px;z-index:3;display:flex;gap:6px;align-items:center;flex-wrap:wrap;max-width:calc(100% - 20px)}
#lbar button{height:42px;border-radius:12px;padding:0 12px;display:flex;align-items:center;gap:6px;font-weight:700;background:rgba(18,18,22,.94);color:#fff;border:1px solid var(--ln);box-shadow:0 6px 20px rgba(0,0,0,.25)}
#lbar button:disabled{opacity:.4}
#lbar .on{background:#d62839;border-color:#d62839}
#lbar .mic.on{background:#16a34a;border-color:#16a34a}
#lbar #lFr.on{background:var(--mag);border-color:var(--mag)}
#lbar .bd{min-width:20px;height:20px;border-radius:10px;background:var(--mag);font-size:12px;display:grid;place-items:center;padding:0 5px}
#lbar .dot{width:10px;height:10px;border-radius:50%;background:#777}
#lbar .dot.ok{background:#22c55e}#lbar .dot.bad{background:#ef4444}
#lbar .rec{width:9px;height:9px;border-radius:50%;background:#fff;animation:bl 1.2s infinite}
@keyframes bl{50%{opacity:.25}}
#showAll{top:62px!important}
#lp{position:fixed;top:54px;bottom:0;left:0;width:360px;max-width:100%;z-index:8;background:var(--pn);border-right:1px solid var(--ln);display:none;flex-direction:column;box-shadow:12px 0 40px rgba(0,0,0,.35)}
#lp.open{display:flex}
body.lpo #lbar{left:372px}
#lp .hd{display:flex;align-items:center;gap:8px;padding:10px 12px;border-bottom:1px solid var(--ln)}
#lp .hd b{flex:1;font-size:16px}
#lp .sw2{display:flex;align-items:center;gap:10px;padding:10px 12px;border-bottom:1px solid var(--ln);cursor:pointer;user-select:none}
#lp .sw2 i{width:44px;height:26px;border-radius:13px;background:#3a3a44;position:relative;flex:none;transition:background .2s}
#lp .sw2 i::after{content:"";position:absolute;top:3px;right:3px;width:20px;height:20px;border-radius:50%;background:#fff;transition:right .2s}
#lp .sw2.on i{background:#16a34a}#lp .sw2.on i::after{right:21px}
#lp .sw2 small{display:block;color:var(--mu);font-size:12px}
#lp .tabs2{display:flex;gap:4px;padding:8px 12px}
#lp .tabs2 button{flex:1;height:38px;border-radius:10px;background:#22222a;font-weight:700;font-size:14px}
#lp .tabs2 button.on{background:var(--mag);color:#fff}
#lp .list{flex:1;overflow:auto;padding:4px 12px 12px;display:flex;flex-direction:column;gap:8px}
#lp .q{background:#121216;border:1px solid var(--ln);border-radius:12px;padding:10px}
#lp .q .who{font-size:12px;color:var(--mu);display:flex;gap:6px}
#lp .q .who b{color:var(--mag2)}
#lp .q p{margin:4px 0 8px;white-space:pre-wrap;line-height:1.6;font-size:15px}
#lp .q .acts{display:flex;gap:6px}
#lp .q .acts button{height:34px;padding:0 12px;border-radius:9px;background:#26262e;font-weight:600;font-size:13px}
#lp .q .acts .pr{background:var(--mag);color:#fff}
#lp .q.done{opacity:.55}
#lp .q.t{border-color:var(--mag)}
#lp .empty{color:var(--mu);text-align:center;padding:30px 10px;font-size:14px}
#lp form{display:flex;gap:6px;padding:10px 12px;border-top:1px solid var(--ln)}
#lp textarea{flex:1;resize:none;height:44px;border-radius:12px;border:1px solid var(--ln);background:#121216;padding:10px;font-size:15px;color:inherit;font-family:inherit}
#lp form button{border-radius:12px;padding:0 14px;background:var(--mag);color:#fff;font-weight:700}
@media(max-width:700px){body.lpo #lbar{left:10px}#lp{top:auto;height:70dvh;width:100%;border-right:0;border-top:1px solid var(--ln);border-radius:18px 18px 0 0}#lbar button span{display:none}}
</style>`);

$("#stage").insertAdjacentHTML("beforeend", `<div id="lbar">
  <button id="lGo" title="البث المباشر"><span class="dot" id="lDot"></span>${ic(I.live)}<span id="lGoT">ابدأ البث</span></button>
  <button id="lMic" class="mic" disabled title="الميكرو">${ic(I.micoff)}<span>الميكرو</span></button>
  <button id="lChat" title="الأسئلة والشات">${ic(I.chat)}<span>الأسئلة</span><i class="bd" id="lQn" style="display:none">0</i></button>
  <button id="lFr" title="إطار التلاميذ: هذا واش يشوفو">${ic(I.frame)}<span>إطار التلاميذ</span></button>
  <button id="lPpl" title="الحاضرين">${ic(I.ppl)}<i class="bd" id="lPn" style="background:#333">0</i></button>
</div>`);
document.body.insertAdjacentHTML("beforeend", `<aside id="lp">
  <div class="hd"><b>الأسئلة والشات</b><button class="tb" id="lpX" aria-label="غلق">${ic(I.x)}</button></div>
  <div class="sw2" id="lOpen"><i></i><div><b>الشات مفتوح للكل</b><small id="lOpenS">مسكّر: الأسئلة توصلك أنت برك</small></div></div>
  <div class="tabs2"><button data-tab="q" class="on">أسئلة جديدة <span id="lQn2"></span></button><button data-tab="f">اللي يشوفوه التلاميذ</button></div>
  <div class="list" id="lList"></div>
  <form id="lSay"><textarea id="lTxt" dir="auto" placeholder="اكتب للتلاميذ…" maxlength="500"></textarea><button>ابعث</button></form>
</aside>`);

let PW = sessionStorage.getItem("sxl_pw") || "";
let net = null, LIVE = false, CHAT = false, QS = [], FEED = [], PPL = [], TAB = "q", seenQ = 0;
const S = { mic: null };

/* ---------- login ---------- */
function askPw(err) {
  SXE.modal("دخول الأستاذ", `<p style="margin:0 0 10px;color:var(--mu)">كلمة السر تاع صفحة الـ admin تاع VIP</p>
    <input class="fld" id="lPw" type="password" autocomplete="current-password" placeholder="كلمة السر">
    <p id="lPwE" style="color:#ff6b81;min-height:20px;margin:8px 0 0">${err || ""}</p>`,
    `<button class="btn pr" id="lPwOk">دخول</button><button class="btn" id="lPwNo">بلا بث (سبورة برك)</button>`);
  const go = () => { PW = $("#lPw").value; if (!PW) return; sessionStorage.setItem("sxl_pw", PW); SXE.close(); connect(); };
  $("#lPwOk").onclick = go;
  $("#lPw").onkeydown = (e) => { if (e.key === "Enter") go(); };
  $("#lPwNo").onclick = () => SXE.close();
  setTimeout(() => $("#lPw") && $("#lPw").focus(), 50);
}

/* ---------- connection ---------- */
function setDot(c) { $("#lDot").className = "dot " + c; }
function connect() {
  if (net) net.close();
  setDot("");
  net = SXNet(LIVE_WS + "?role=teacher&pw=" + encodeURIComponent(PW), {
    onOpen() { setDot("ok"); resetSync(); sendFull(); if (LIVE) net.send({ t: "live", on: true }); if (S.mic && S.mic.info) net.send({ t: "audio", a: S.mic.info }); },
    onClose(code) {
      setDot("bad");
      if (code === 4001) { sessionStorage.removeItem("sxl_pw"); PW = ""; net = null; askPw("كلمة السر غالطة"); }
      if (code === 4003) SXE.toast("الصفحة تفتحت في بلاصة أخرى");
    },
    onMsg,
  });
}
function onMsg(m) {
  if (m.t === "hello") { LIVE = m.live; CHAT = m.chatOpen; QS = m.qs || []; FEED = m.feed || []; PPL = m.people || []; ui(); }
  else if (m.t === "live") { LIVE = m.on; ui(); }
  else if (m.t === "q") { QS.push(m.q); ui(); if (!$("#lp").classList.contains("open")) SXE.toast("سؤال جديد من تلميذ"); }
  else if (m.t === "qdel") { QS = QS.filter((q) => q.id !== m.id); ui(); }
  else if (m.t === "qshown") { const q = QS.find((x) => x.id === m.id); if (q) q.shown = true; ui(); }
  else if (m.t === "feed") { FEED.push(m.m); if (FEED.length > 200) FEED.shift(); ui(); }
  else if (m.t === "feeddel") { FEED = FEED.filter((f) => f.id !== m.id); ui(); }
  else if (m.t === "chat") { CHAT = m.open; ui(); }
  else if (m.t === "people") { PPL = m.list; ui(); }
}

/* ---------- board sync ---------- */
const assetOf = new Map(); let sentA = new Set(), aN = 0;
let last = null, lastCur = -1, syncT = null;
function wire(o) {
  if (o.t === "img" && o.src && o.src[0] !== "@") {
    let id = assetOf.get(o.src);
    if (!id) { id = "a" + Date.now().toString(36) + aN++; assetOf.set(o.src, id); }
    return Object.assign({}, o, { src: "@" + id });
  }
  if (o.t === "pen") return Object.assign({}, o, { pts: o.pts.map((p) => [Math.round(p[0] * 10) / 10, Math.round(p[1] * 10) / 10]) });
  return o;
}
function sendAssets() { for (const [src, id] of assetOf) if (!sentA.has(id)) { net.send({ t: "asset", id, d: src }); sentA.add(id); } }
function wirePages() { return SXE.doc.pages.map((p) => ({ bg: p.bg, spot: p.spot || null, objs: p.objs.map(wire) })); }
function remember(pages) { last = pages.map((p) => ({ bg: p.bg, spot: JSON.stringify(p.spot), ids: p.objs.map((o) => o.id), js: new Map(p.objs.map((o) => [o.id, JSON.stringify(o)])) })); }
function resetSync() { last = null; sentA = new Set(); lastCur = -1; lastView = ""; lastDraft = null; }
function sendFull() {
  if (!net || !net.ready) return;
  const pages = wirePages(); sendAssets();
  net.send({ t: "full", cur: SXE.doc.cur, pages }); remember(pages); lastCur = SXE.doc.cur;
}
function syncNow() {
  syncT = null;
  if (!net || !net.ready) return;
  const pages = wirePages();
  if (!last || last.length !== pages.length) { sendAssets(); net.send({ t: "full", cur: SXE.doc.cur, pages }); remember(pages); lastCur = SXE.doc.cur; return; }
  sendAssets();
  pages.forEach((p, i) => {
    const L = last[i], up = [], ids = p.objs.map((o) => o.id), now = new Set(ids);
    for (const o of p.objs) { if (L.js.get(o.id) !== JSON.stringify(o)) up.push(o); }
    const del = L.ids.filter((id) => !now.has(id));
    const orderCh = ids.join() !== L.ids.join(), spot = JSON.stringify(p.spot);
    if (up.length || del.length || orderCh || p.bg !== L.bg || spot !== L.spot) net.send({ t: "patch", p: i, bg: p.bg, spot: p.spot, order: ids, up, del });
  });
  remember(pages);
  if (SXE.doc.cur !== lastCur) { lastCur = SXE.doc.cur; net.send({ t: "cur", i: lastCur }); }
}
// إطار التلاميذ: مستطيل ثابت في الشاشة، التلاميذ يشوفو واش تحتو برك
const RATIO = 2.2;
let FR = null; try { FR = JSON.parse(localStorage.getItem("sxl_frame") || "null"); } catch (_) {}
let frOn = !!(FR && FR.v2 && FR.on);
function frRect(W, H) {
  if (!FR || !FR.w) FR = { on: frOn, x: W * 0.15, w: W * 0.7 };
  let w = Math.max(240, Math.min(FR.w, W - 20, (H - 70) * RATIO)), h = w / RATIO;
  let x = Math.max(10, Math.min(FR.x, W - w - 10)), y = FR.y == null ? (H - h) / 2 : Math.max(60, Math.min(FR.y, H - h - 10));
  return { x, y, w, h };
}
function frSave() { try { localStorage.setItem("sxl_frame", JSON.stringify(Object.assign({}, FR, { on: frOn, v2: true }))); } catch (_) {} }
let fT = 0, lastDraft = null, laserT = 0, lastView = "", lastViewMsg = null;
const SXL = {
  changed() { if (!syncT) syncT = setTimeout(syncNow, 120); },
  frame(f) {
    if (!net || !net.ready) return;
    const now = performance.now();
    if (now - fT > 60) {
      fT = now;
      const d = f.draft ? JSON.stringify(wire(f.draft)) : null;
      if (d !== lastDraft) { lastDraft = d; net.send({ t: "draft", o: d ? JSON.parse(d) : null }); }
      const pts = f.laser.filter((l) => l.t > laserT);
      if (pts.length) { laserT = pts[pts.length - 1].t; net.send({ t: "laser", pts: pts.map((l) => [Math.round(l.x), Math.round(l.y)]) }); }
    }
    const v = f.view, R = frOn ? frRect(f.W, f.H) : { x: 0, y: 0, w: f.W, h: f.H };
    const vx = v.x + R.x / v.z, vy = v.y + R.y / v.z, vw = R.w / v.z, vh = R.h / v.z;
    const vs = [Math.round(vx), Math.round(vy), Math.round(vw), Math.round(vh), f.cur].join();
    if (vs !== lastView) {
      lastView = vs; clearTimeout(SXL.vT);
      lastViewMsg = { t: "view", x: vx, y: vy, w: vw, h: vh };
      const vm = lastViewMsg;
      SXL.vT = setTimeout(() => net && net.ready && net.send(vm), 120);
    }
  },
};
SXL.overlay = (c, v, W, H) => {
  if (!frOn) return;
  const R = frRect(W, H), rr = 12;
  c.save();
  c.fillStyle = "rgba(20,20,28,.16)"; c.beginPath(); c.rect(0, 0, W, H); c.rect(R.x, R.y, R.w, R.h); c.fill("evenodd");
  c.setLineDash([8, 6]); c.strokeStyle = "#e6007e"; c.lineWidth = 2; c.strokeRect(R.x, R.y, R.w, R.h); c.setLineDash([]);
  c.font = "700 13px Cairo, Tahoma, sans-serif"; const t = "✥ التلاميذ يشوفو هذا", tw = c.measureText(t).width + 24;
  c.fillStyle = "#e6007e"; c.beginPath(); c.roundRect ? c.roundRect(R.x + R.w / 2 - tw / 2, R.y - 28, tw, 26, rr) : c.rect(R.x + R.w / 2 - tw / 2, R.y - 28, tw, 26); c.fill();
  c.fillStyle = "#fff"; c.textAlign = "center"; c.textBaseline = "middle"; c.direction = "rtl"; c.fillText(t, R.x + R.w / 2, R.y - 15);
  c.fillStyle = "#fff"; c.strokeStyle = "#e6007e"; c.lineWidth = 2; c.fillRect(R.x + R.w - 9, R.y + R.h - 9, 18, 18); c.strokeRect(R.x + R.w - 9, R.y + R.h - 9, 18, 18);
  c.restore();
};
(() => {
  const cv = document.getElementById("cv");
  let drag = null;
  const pos = (e) => { const r = cv.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top, W: r.width, H: r.height }; };
  cv.addEventListener("pointerdown", (e) => {
    if (!frOn) return;
    const p = pos(e), R = frRect(p.W, p.H);
    const onMove = p.y > R.y - 30 && p.y < R.y && Math.abs(p.x - (R.x + R.w / 2)) < 90;
    const onSize = Math.abs(p.x - (R.x + R.w)) < 16 && Math.abs(p.y - (R.y + R.h)) < 16;
    if (!onMove && !onSize) return;
    e.stopImmediatePropagation(); e.preventDefault();
    try { cv.setPointerCapture(e.pointerId); } catch (_) {}
    drag = { id: e.pointerId, mode: onMove ? "m" : "s", sx: p.x, sy: p.y, R };
  }, true);
  cv.addEventListener("pointermove", (e) => {
    if (!drag || e.pointerId !== drag.id) return;
    e.stopImmediatePropagation();
    const p = pos(e), R = drag.R;
    if (drag.mode === "m") { FR.x = R.x + p.x - drag.sx; FR.y = R.y + p.y - drag.sy; FR.w = R.w; }
    else { FR.x = R.x; FR.y = R.y; FR.w = Math.max(240, R.w + (p.x - drag.sx)); }
    SXE.redraw();
  }, true);
  const end = (e) => { if (drag && e.pointerId === drag.id) { e.stopImmediatePropagation(); drag = null; frSave(); SXE.redraw(); } };
  cv.addEventListener("pointerup", end, true); cv.addEventListener("pointercancel", end, true);
})();
window.SXL = SXL;
// the laser needs frames even when nothing else moves
setInterval(() => { if (net && net.ready) SXE.redraw(); }, 250);
// students who join late or reconnect always get the teacher's view
setInterval(() => { if (net && net.ready && LIVE && lastViewMsg) net.send(lastViewMsg); }, 4000);

/* ---------- live on/off ---------- */
$("#lGo").onclick = () => {
  if (!PW) return askPw();
  if (!net || !net.ready) return SXE.toast("ماشي متصل بالسيرفر… استنى شوية");
  if (!LIVE) { net.send({ t: "live", on: true }); syncNow(); SXE.toast("البث بدا — التلاميذ يقدرو يدخلو"); return; }
  SXE.modal("إنهاء الحصة؟", "<p style='margin:0'>التلاميذ يخرجو من البث، والصوت يتقطع.</p>",
    `<button class="btn pr" id="lEnd" style="background:#d62839">إنهاء الحصة</button><button class="btn" id="lNo">لا</button>`);
  $("#lEnd").onclick = () => { SXE.close(); stopMic(); net.send({ t: "live", on: false }); };
  $("#lNo").onclick = SXE.close;
};

/* ---------- microphone ---------- */
const AUTH = () => ({ "X-Admin-Password": PW });
async function startMic() {
  $("#lMic").disabled = true;
  try {
    const stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true } });
    const pc = new RTCPeerConnection({ iceServers: ICE, bundlePolicy: "max-bundle" });
    S.mic = { pc, stream, info: null };
    const tr = pc.addTransceiver(stream.getAudioTracks()[0], { direction: "sendonly" });
    const { sessionId } = await rtcApi("new", null, AUTH());
    await pc.setLocalDescription(await pc.createOffer());
    const trackName = "teacher-" + Date.now().toString(36);
    const r = await rtcApi("tracks?sid=" + sessionId, { sessionDescription: { type: "offer", sdp: pc.localDescription.sdp }, tracks: [{ location: "local", mid: tr.mid, trackName }] }, AUTH());
    await pc.setRemoteDescription(new RTCSessionDescription(r.sessionDescription));
    await waitConnected(pc);
    S.mic.info = { sid: sessionId, track: trackName };
    net.send({ t: "audio", a: S.mic.info });
    pc.addEventListener("connectionstatechange", () => { if (pc.connectionState === "failed") { SXE.toast("الصوت تقطع — اضغط على الميكرو مرة أخرى"); stopMic(); } });
    SXE.toast("الميكرو شاعل — التلاميذ يسمعوك");
  } catch (e) {
    stopMic();
    SXE.toast(e && e.name === "NotAllowedError" ? "لازم تعطي الإذن للميكرو في المتصفح" : "ما قدرناش نشعلو الميكرو: " + (e && e.message || ""));
  }
  ui();
}
function stopMic() {
  if (S.mic) { try { S.mic.stream.getTracks().forEach((t) => t.stop()); S.mic.pc.close(); } catch (_) {} }
  if (S.mic && S.mic.info && net) net.send({ t: "audio", a: null });
  S.mic = null; ui();
}
$("#lMic").onclick = () => (S.mic ? stopMic() : startMic());
$("#lFr").onclick = () => { frOn = !frOn; frSave(); ui(); SXE.redraw(); SXE.toast(frOn ? "التلاميذ يشوفو غير واش داخل الإطار" : "التلاميذ يشوفو الشاشة كاملة"); };

/* ---------- questions panel ---------- */
$("#lChat").onclick = () => { $("#lp").classList.toggle("open"); document.body.classList.toggle("lpo", $("#lp").classList.contains("open")); seenQ = QS.length; ui(); };
$("#lpX").onclick = () => { $("#lp").classList.remove("open"); document.body.classList.remove("lpo"); };
$("#lOpen").onclick = () => { if (!net || !net.ready) return; net.send({ t: "chat", open: !CHAT }); };
document.querySelectorAll("#lp [data-tab]").forEach((b) => (b.onclick = () => { TAB = b.dataset.tab; ui(); }));
$("#lSay").onsubmit = (e) => {
  e.preventDefault();
  const t = $("#lTxt").value.trim();
  if (!t || !net || !net.ready) return;
  net.send({ t: "say", text: t }); $("#lTxt").value = "";
};
$("#lTxt").addEventListener("keydown", (e) => { e.stopPropagation(); if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); $("#lSay").requestSubmit(); } });
$("#lList").onclick = (e) => {
  const b = e.target.closest("[data-a]");
  if (!b || !net) return;
  const id = b.dataset.id;
  if (b.dataset.a === "show") net.send({ t: "show", id });
  if (b.dataset.a === "del") net.send({ t: "del", id });
};
$("#lPpl").onclick = () => {
  const L = PPL.slice().sort((a, b) => (a.grp + a.name).localeCompare(b.grp + b.name));
  SXE.modal(`الحاضرين دروك (${L.length})`, L.length ? L.map((p) => `<div class="mi"><span>${escHtml(p.name)}</span><small>${escHtml(p.grp)}</small></div>`).join("") : "<p style='color:var(--mu)'>ما كان حتى تلميذ متصل دروك.</p>",
    `<button class="btn" id="lPc">غلق</button>`);
  $("#lPc").onclick = SXE.close;
};

function ui() {
  const go = $("#lGo");
  go.classList.toggle("on", LIVE);
  $("#lGoT").textContent = LIVE ? "مباشر · إنهاء" : "ابدأ البث";
  const mic = $("#lMic");
  mic.disabled = !LIVE;
  mic.classList.toggle("on", !!(S.mic && S.mic.info));
  mic.innerHTML = ic(S.mic && S.mic.info ? I.mic : I.micoff) + "<span>" + (S.mic && S.mic.info ? "الميكرو شاعل" : "الميكرو") + "</span>";
  if (!LIVE && S.mic) stopMic();
  const fresh = QS.filter((q) => !q.shown).length, unseen = Math.max(0, QS.length - seenQ);
  $("#lQn").style.display = unseen && !$("#lp").classList.contains("open") ? "grid" : "none";
  $("#lQn").textContent = unseen;
  $("#lQn2").textContent = fresh ? "(" + fresh + ")" : "";
  $("#lPn").textContent = PPL.length;
  $("#lFr").classList.toggle("on", frOn);
  $("#lOpen").classList.toggle("on", CHAT);
  $("#lOpenS").textContent = CHAT ? "مفتوح: الكل يشوف الرسائل بالأسماء" : "مسكّر: الأسئلة توصلك أنت برك";
  document.querySelectorAll("#lp [data-tab]").forEach((b) => b.classList.toggle("on", b.dataset.tab === TAB));
  let h = "";
  if (TAB === "q") {
    const L = QS.slice().reverse();
    h = L.length ? L.map((q) => `<div class="q ${q.shown ? "done" : ""}"><div class="who"><b>${escHtml(q.name)}</b><span>${escHtml(q.grp)}</span><span style="margin-inline-start:auto">${hhmm(q.ts)}</span></div><p dir="auto">${escHtml(q.text)}</p>
      <div class="acts">${q.shown ? "<span style='color:var(--mu);font-size:13px'>معروض للكل ✓</span>" : `<button class="pr" data-a="show" data-id="${q.id}">عرض للكل</button>`}<button data-a="del" data-id="${q.id}">حذف</button></div></div>`).join("")
      : `<div class="empty">${CHAT ? "الشات مفتوح: الرسائل يبانو في «اللي يشوفوه التلاميذ»" : "ما كان حتى سؤال مزال"}</div>`;
  } else {
    const L = FEED.slice().reverse();
    h = L.length ? L.map((f) => `<div class="q ${f.k === "t" ? "t" : ""}"><div class="who"><b>${f.k === "t" ? "أنت" : f.k === "q" ? "سؤال من تلميذ" : escHtml(f.name)}</b><span style="margin-inline-start:auto">${hhmm(f.ts)}</span></div><p dir="auto">${escHtml(f.text)}</p>
      <div class="acts"><button data-a="del" data-id="${f.id}">حذف</button></div></div>`).join("")
      : `<div class="empty">التلاميذ ما يشوفو حتى رسالة مزال</div>`;
  }
  $("#lList").innerHTML = h;
}

ui();
if (PW) connect(); else askPw();
})();
