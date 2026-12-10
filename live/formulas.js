/* SeXou board — formula library ("القوانين").
   Content taken from the summaries in the Bac app (Sexou-compta/Bac), units 02 to 06.
   A line that starts with "·" is a small note; every other line is a formula. */
const SX_FORMULAS = [
 { u: 'الوحدة 02', n: 'الاهتلاكات', f: [
  ['الاهتلاك الخطي', ['t = 100 / N', 'a = MA × t   أو   a = MA / N', '· MA: المبلغ الأصلي  |  N: مدة الاستعمال']],
  ['القسط المكمل (سنة غير كاملة)', ['a = MA × t × (M / 12)', '· M: عدد الأشهر']],
  ['الاهتلاك المتراكم و VNC', ['ΣA = MA × t × (n / 12)', 'VNC = MA − ΣA', '· n: الأشهر المنقضية منذ الاقتناء']],
  ['القسط من ميزان المراجعة', ['An = ΣA / n', '· n: المدة المنقضية حتى 12/31 من السنة السابقة', '· بالأشهر: An = (ΣA / n) × 12']],
  ['المجاهيل الأربعة', ['MA = ΣA / [t × (n / 12)]', 't = ΣA / [MA × (n / 12)]', 'n = (ΣA × 12) / (MA × t)', 'N = 100 / t']],
  ['الاهتلاك المتزايد', ['S = N × (N + 1) / 2', 't = رتبة السنة / S', 'a = MA × t']],
  ['الاهتلاك المتناقص', ["t' = t × المعامل الجبائي", "a = VNC (بداية الدورة) × t'", '· المعامل: 3 أو 4 سنوات ← 1.5  |  5 أو 6 ← 2  |  أكثر من 6 ← 2.5', '· السنتين الأخيرتين: A = VNC ÷ 2']],
  ['خسارة القيمة', ['PV = VNC − PVN', '· شرط الاختبار: PVN < VNC', 'A = VNC (بعد الخسارة) / المدة المتبقية']],
  ['التنازل عن التثبيتات', ['R = (مبلغ التنازل + ΣA + PV) − MA', '· R موجبة ← فائض قيمة ح/752 دائن', '· R سالبة ← ناقص قيمة ح/652 مدين']],
 ]},
 { u: 'الوحدة 02', n: 'سندات المساهمة', f: [
  ['خسارة القيمة (أول معاينة)', ['خ ق = (تكلفة الحيازة للسند − سعر السوق للسند) × العدد', '· تُحسب فقط إذا كان سعر السوق أقل من تكلفة الحيازة']],
  ['إعادة تسوية خسارة القيمة', ['الحالية > السابقة ← زيادة: 686 / 296', 'الحالية < السابقة ← إنقاص: 296 / 786', 'سعر السوق ≥ تكلفة الحيازة ← إلغاء: 296 / 786']],
  ['التنازل عن سندات المساهمة', ['النتيجة = (مبلغ التنازل + خ ق المتراكمة للسندات المتنازل عنها) − تكلفة حيازتها', '· موجبة ← ربح ح/767  |  سالبة ← خسارة ح/667']],
  ['الإظهار في الميزانية', ['الصافي = تكلفة حيازة السندات المتبقية − رصيد 296']],
 ]},
 { u: 'الوحدة 03', n: 'المخزونات', f: [
  ['فارق الجرد', ['فارق الجرد = الجرد المادي − الجرد المحاسبي', '· سالب ← نقص  |  موجب ← زيادة']],
  ['طبيعة الفارق', ['مبرر ← 60X  (المنتجات: 724)', 'غير مبرر سالب ← 657', 'غير مبرر موجب ← 757']],
  ['المشتريات المخزنة ح/38', ['رصيد دائن ← 38X / 408 (الفاتورة ناقصة)', 'رصيد مدين ← 37X / 38X (المخزون ناقص)']],
  ['خسارة قيمة المخزونات', ['خ ق الحالية = الجرد المادي − سعر السوق', 'التعديل = خ ق الحالية − خ ق السابقة (رصيد 39X)', '· زيادة: 685 / 39X  |  إنقاص أو إلغاء: 39X / 785']],
  ['الجرد المتناوب', ['رصيد 603 أو 724 = مخ1 − مخ2', '· رصيد مدين ← نقص في المخزون  |  رصيد دائن ← زيادة']],
  ['المخزونات في الميزانية', ['الإجمالي = الجرد المادي', 'الصافي = الإجمالي − خ ق الحالية']],
 ]},
 { u: 'الوحدة 04', n: 'الزبائن', f: [
  ['الرصيد و خسارة القيمة', ['الرصيد TTC = الدين − التحصيلات', 'الرصيد HT = الرصيد TTC ÷ 1.19', 'خ ق = الرصيد HT × النسبة', '· نسبة "من الدين" ← على الدين الأصلي HT  |  "من الرصيد" ← على الرصيد HT']],
  ['تعديل خسارة القيمة', ['الفرق = خ ق الحالية − خ ق السابقة', '· موجب ← زيادة 685 / 491  |  سالب ← تخفيض 491 / 785']],
  ['إفلاس زبون مشكوك فيه', ['الرسم الملغى = الرصيد HT × 0.19', 'الرصيد HT > خ ق السابقة ← 654 = HT − خ ق', 'الرصيد HT < خ ق السابقة ← 785 = خ ق − HT']],
  ['إفلاس زبون عادي', ['654 = الرصيد HT', '4457 = الرصيد HT × 0.19', '411 = الرصيد TTC']],
  ['الزبائن في الميزانية', ['الصافي = رصيد 416 − رصيد 491']],
 ]},
 { u: 'الوحدة 04', n: 'التقارب البنكي', f: [
  ['القاعدة', ['ما يسجّله البنك دائن تسجّله المؤسسة مدين، والعكس', '· المؤسسة: مدين = +  |  دائن = −', '· البنك: مدين = −  |  دائن = +']],
  ['قيود التسوية (ح/512)', ['تحويل أو شيك من زبون ← 512 / 411', 'فوائد لصالح المؤسسة ← 512 / 768', 'خدمات مصرفية ← 627 / 512', 'فوائد لصالح البنك ← 661 / 512', 'تحويل لصالح مورد ← 401 / 512']],
 ]},
 { u: 'الوحدة 04', n: 'القيم المنقولة للتوظيف', f: [
  ['نتيجة التنازل', ['النتيجة = سعر البيع − القيمة المحاسبية', '· القيمة المحاسبية = سعر الشراء (اقتُنيت هذا العام) أو سعر السوق في 12/31 السابقة', '· موجبة ← 767  |  سالبة ← 667']],
  ['التقييم في 12/31', ['فارق التقييم = (سعر السوق − القيمة المحاسبية) × العدد المتبقي', '· موجب ← 503 أو 506 / 765  |  سالب ← 665 / 503 أو 506']],
  ['الإظهار في الميزانية', ['القيمة = عدد السندات المتبقية × سعر السوق في 12/31', '· بلا خسائر قيمة']],
 ]},
 { u: 'الوحدة 05', n: 'مؤونات الخصوم غير الجارية', f: [
  ['مبلغ التعديل', ['التعديل = المؤونة المقدّرة الحالية − المؤونة الموجودة (السابقة)', '· موجب ← زيادة  |  سالب ← إنقاص  |  زوال السبب ← إلغاء كامل']],
  ['القيود', ['تكوين أو زيادة ← 683 / 151 أو 158', 'إنقاص أو إلغاء ← 151 أو 158 / 783']],
  ['الرصيد بعد الجرد', ['الرصيد = الرصيد قبل الجرد + التكوين والزيادات − الإنقاص والإلغاء والاستعمال']],
 ]},
 { u: 'الوحدة 06', n: 'الأعباء والمنتوجات', f: [
  ['الجزء الخاص بالسنة المقبلة', ['المبلغ = المبلغ الكلي × (أشهر السنة المقبلة ÷ المدة الكلية)']],
  ['الحالات في 12/31', ['أعباء معاينة مسبقا ← 486 / 6X', 'منتوجات معاينة مسبقا ← 7X / 487', 'أعباء واجبة الدفع ← 6X / 408', 'منتوجات لم تُعدّ فواتيرها ← 418 / 70X', 'تخفيضات ستُكتسب ← 409 / 609']],
 ]},
 { u: 'الوحدة 08', n: 'حساب النتائج حسب الطبيعة', f: [
  ['المستويات من 1 إلى 5', ['إنتاج السنة المالية (1) = 70 ± 72 + 73 + 74', 'استهلاك السنة المالية (2) = 60 + 61 + 62', 'القيمة المضافة للاستغلال (3) = 1 − 2', 'إجمالي فائض الاستغلال (4) = 3 − 63 − 64', 'النتيجة العملياتية (5) = 4 + 75 − 65 − 68 + 78', '· ح/72: رصيد دائن (+) • رصيد مدين (−)']],
  ['المستويات من 6 إلى 10', ['النتيجة المالية (6) = 76 − 66', 'النتيجة العادية قبل الضرائب (7) = 5 + 6', 'النتيجة الصافية للأنشطة العادية (8) = 7 − الضرائب', 'النتيجة غير العادية (9) = 77 − 67', 'صافي نتيجة السنة المالية (10) = 8 + 9']],
  ['الضرائب (ح/695)', ['الضرائب = النتيجة العادية قبل الضرائب × المعدل', '· 19% المؤسسة الإنتاجية • 26% المؤسسة التجارية']],
  ['CAF انطلاقا من إجمالي فائض الاستغلال', ['CAF = إجمالي فائض الاستغلال', '+ 75 (ما عدا 752)', '+ 76 (ما عدا 765 و 767)', '− 65 (ما عدا 652)', '− 66 (ما عدا 665 و 667)', '− الضرائب على النتائج العادية']],
  ['CAF انطلاقا من صافي النتيجة', ['CAF = صافي نتيجة السنة المالية', '+ 68 المخصصات', '+ 652 + 665 + 667', '− 78 الاسترجاعات', '− 752 − 765 − 767']],
  ['التمويل الذاتي', ['التمويل الذاتي = CAF − الأرباح الموزعة']],
  ['نسبة التغير', ['نسبة التغير = (قيمة N − قيمة N-1) / قيمة N-1']],
  ['معدل الإدماج', ['معدل الإدماج = القيمة المضافة / رقم الأعمال HT']],
  ['تجزئة القيمة المضافة', ['المستخدمون = 63 / القيمة المضافة', 'الدولة = 64 / القيمة المضافة', 'المؤسسة = إجمالي فائض الاستغلال / القيمة المضافة', '· المجموع = 100%']],
  ['تجزئة إجمالي فائض الاستغلال', ['المقرضون = 66 / إجمالي فائض الاستغلال', 'التثبيتات = 68 / إجمالي فائض الاستغلال', 'النتيجة العادية = النتيجة العادية قبل الضرائب / إجمالي فائض الاستغلال', '· المجموع ≠ 100%']],
  ['المردودية', ['المالية = النتيجة العادية قبل الضرائب / رؤوس الأموال الخاصة', 'الاقتصادية = إجمالي فائض الاستغلال / (10 + 16)']],
 ]},
 { u: 'الوحدة 09', n: 'حساب النتائج حسب الوظيفة', f: [
  ['توزيع الأعباء على الوظائف', ['تُوزّع: من 602 إلى 608 • 61 • 62 • 63 • 64 • 68', 'لا تُوزّع: 600 و 601 → كلفة المبيعات', 'لا تُوزّع: 65 و 66 → في سطرهم', 'بالأجزاء: قيمة الجزء = المبلغ / مجموع الأجزاء']],
  ['كلفة المبيعات', ['تجارية = 600 + أعباء وظيفة الشراء', 'إنتاجية = 601 + أعباء الشراء + أعباء الإنتاج ± 72 − 73 − 74', '· ح/72: الدائن يُطرح • المدين يُضاف']],
  ['الجدول حسب الوظيفة', ['هامش الربح الإجمالي = رقم الأعمال − كلفة المبيعات', 'النتيجة العملياتية = الهامش + 75 − التجارية − الإدارية − 65 + 78', 'النتيجة المالية = 76 − 66', 'النتيجة العادية قبل الضرائب = العملياتية + المالية', 'النتيجة الصافية للأنشطة العادية = العادية − الضرائب', 'صافي نتيجة السنة المالية = العادية الصافية + (77 − 67)', '· للتحقق: النتيجة العملياتية وصافي النتيجة نفسها في الجدولين']],
 ]},
];

/* ---------- draw a formula card into an image ---------- */
function sxCard(lesson, title, lines) {
 const S = 2, W = 620 * S, pad = 26 * S, c = document.createElement('canvas'), x = c.getContext('2d');
 const fF = `700 ${21 * S}px Cairo, Tahoma, sans-serif`, fN = `600 ${15 * S}px Cairo, Tahoma, sans-serif`;
 const wrap = (t, font, max) => { x.font = font; const w = t.split(' '), out = []; let l = '';
  for (const p of w) { const s = l ? l + ' ' + p : p; if (x.measureText(s).width > max && l) { out.push(l); l = p } else l = s }
  if (l) out.push(l); return out };
 const rows = [];
 for (const ln of lines) { const note = ln.startsWith('·'); const t = note ? ln.slice(1).trim() : ln.replace(/←/g, '→');
  for (const r of wrap(t, note ? fN : fF, W - pad * 2 - (note ? 0 : 24 * S))) rows.push({ t: r, note }) }
 const head = 58 * S, lhF = 40 * S, lhN = 28 * S;
 const H = head + pad * 0.8 + rows.reduce((s, r) => s + (r.note ? lhN : lhF), 0) + pad * 0.7;
 c.width = W; c.height = Math.round(H);
 const rr = (X, Y, w, h, r) => { x.beginPath(); x.moveTo(X + r, Y); x.arcTo(X + w, Y, X + w, Y + h, r); x.arcTo(X + w, Y + h, X, Y + h, r); x.arcTo(X, Y + h, X, Y, r); x.arcTo(X, Y, X + w, Y, r); x.closePath() };
 rr(S, S, W - 2 * S, H - 2 * S, 16 * S); x.fillStyle = '#ffffff'; x.fill(); x.lineWidth = 2.5 * S; x.strokeStyle = '#e6007e'; x.stroke();
 x.save(); rr(S, S, W - 2 * S, head, 16 * S); x.clip(); x.fillStyle = '#e6007e'; x.fillRect(0, 0, W, head); x.restore();
 x.direction = 'rtl'; x.textBaseline = 'middle'; x.textAlign = 'right'; x.fillStyle = '#fff';
 x.font = `700 ${22 * S}px Cairo, Tahoma, sans-serif`; x.fillText(title, W - pad, head / 2 + S);
 x.textAlign = 'left'; x.font = `600 ${13 * S}px Cairo, Tahoma, sans-serif`; x.fillStyle = 'rgba(255,255,255,.85)'; x.direction = 'rtl'; x.fillText(lesson, pad, head / 2 + S);
 let y = head + pad * 0.8;
 for (const r of rows) { const lh = r.note ? lhN : lhF;
  if (!r.note) { x.fillStyle = 'rgba(230,0,126,.08)'; rr(pad, y + 3 * S, W - pad * 2, lh - 6 * S, 8 * S); x.fill() }
  x.font = r.note ? fN : fF; x.fillStyle = r.note ? '#5b5f66' : '#16181b';
  if (r.note) { x.direction = 'rtl'; x.textAlign = 'center'; x.fillText(r.t, W / 2, y + lh / 2 + S) }
  else { /* formula: lay the pieces out from left to right; Arabic words keep their own order inside a piece */
   const segs = r.t.match(/[\u0600-\u06FF]+(?:[\s\u0600-\u06FF]*[\u0600-\u06FF])?|[^\u0600-\u06FF]+/g) || [];
   const ws = segs.map(g => x.measureText(g).width), tw = ws.reduce((a, b) => a + b, 0); let px = W / 2 - tw / 2;
   segs.forEach((g, k) => { const ar = /[\u0600-\u06FF]/.test(g); x.direction = ar ? 'rtl' : 'ltr'; x.textAlign = ar ? 'right' : 'left';
    x.fillText(g, ar ? px + ws[k] : px, y + lh / 2 + S); px += ws[k] }) }
  y += lh }
 return { src: c.toDataURL('image/png'), w: W / S, h: H / S };
}

/* a single formula, drawn as one compact strip */
function sxLine(t) {
 const S = 2, c = document.createElement('canvas'), x = c.getContext('2d'), font = `700 ${22 * S}px Cairo, Tahoma, sans-serif`;
 t = t.replace(/←/g, '→'); x.font = font;
 const segs = t.match(/[؀-ۿ]+(?:[\s؀-ۿ]*[؀-ۿ])?|[^؀-ۿ]+/g) || [];
 const ws = segs.map(g => x.measureText(g).width), tw = ws.reduce((a, b) => a + b, 0), padX = 18 * S, h = 48 * S;
 c.width = Math.ceil(tw + padX * 2); c.height = h;
 x.fillStyle = '#fde8f3'; x.beginPath(); const r = 10 * S, w = c.width;
 x.moveTo(r, 0); x.arcTo(w, 0, w, h, r); x.arcTo(w, h, 0, h, r); x.arcTo(0, h, 0, 0, r); x.arcTo(0, 0, w, 0, r); x.closePath(); x.fill();
 x.fillStyle = '#e6007e'; x.fillRect(w - 5 * S, 8 * S, 5 * S, h - 16 * S);
 x.font = font; x.fillStyle = '#16181b'; x.textBaseline = 'middle'; let px = padX;
 segs.forEach((g, k) => { const ar = /[؀-ۿ]/.test(g); x.direction = ar ? 'rtl' : 'ltr'; x.textAlign = ar ? 'right' : 'left';
  x.fillText(g, ar ? px + ws[k] : px, h / 2 + S); px += ws[k] });
 return { src: c.toDataURL('image/png'), w: c.width / S, h: h / S };
}
function sxPlace(im, k) {
 const E = window.SXE, V = E.V, W = E.W, H = E.H, S = SX_SHEET, v = V(), w = im.w * k, h = im.h * k;
 const cx = Math.max(S.x + w / 2 + 20, Math.min(v.x + W / v.z / 2, S.x + S.w - w / 2 - 20));
 const cy = Math.max(S.y + h / 2 + 20, Math.min(v.y + H / v.z / 2, S.y + S.h - h / 2 - 20));
 const o = { t: 'img', id: E.nid(), src: im.src, x: cx - w / 2, y: cy - h / 2, w, h, c: '#000', fx: 1 };
 const objs = E.doc.pages[E.doc.cur].objs; let n = 0;
 while (n < 20 && objs.some(q => q.fx && Math.abs(q.y - o.y) < h * 0.8 && q.x < o.x + w && o.x < q.x + q.w)) { o.y += h + 8; n++ }
 E.add(o);
}
function sxInsertLine(li, fi, j) { sxPlace(sxLine(SX_FORMULAS[li].f[fi][1][j]), 1.25) }
function sxInsertFormula(li, fi) {
 const L = SX_FORMULAS[li], F = L.f[fi]; sxPlace(sxCard(L.n, F[0], F[1]), 1.25); return;
 const E = window.SXE, V = E.V, W = E.W, H = E.H, nid = E.nid, im = null;
 const S = SX_SHEET, v = V(), k = 1.25, w = im.w * k, h = im.h * k;
 const cx = Math.max(S.x + w / 2 + 20, Math.min(v.x + W / v.z / 2, S.x + S.w - w / 2 - 20));
 const cy = Math.max(S.y + h / 2 + 20, Math.min(v.y + H / v.z / 2, S.y + S.h - h / 2 - 20));
 const o = { t: 'img', id: nid(), src: im.src, x: cx - w / 2, y: cy - h / 2, w, h, c: '#000', fx: 1 };
 const objs = E.doc.pages[E.doc.cur].objs; let n = 0;
 while (n < 12 && objs.some(q => q.fx && Math.abs(q.x - o.x) < 8 && Math.abs(q.y - o.y) < 8)) { o.x -= 28; o.y += 28; n++ }
 E.add(o);
}

function sxFormulaLessons() {
 const { modal, svg, ICON, $ } = window.SXE; let g = '';
 modal('القوانين', SX_FORMULAS.map((L, i) => { const h = L.u !== g ? `<div class="grp">${L.u}</div>` : ''; g = L.u;
  return h + `<button class="mi" data-l="${i}">${svg(ICON.fx)}<span>${L.n}</span><small>${L.f.length} قوانين</small></button>` }).join(''), '');
 $('#boxB').onclick = e => { const b = e.target.closest('[data-l]'); if (b) sxFormulaList(+b.dataset.l) };
}
function sxFormulaList(li) {
 const { modal, svg, $ } = window.SXE;
 const L = SX_FORMULAS[li], esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
 modal(L.n, `<button class="mi" data-back="1" style="color:var(--mu)">${svg('M9 6l6 6-6 6')}<span>رجوع للدروس</span></button>` +
  L.f.map((F, i) => `<div class="fxg"><b>${esc(F[0])}</b><button class="fxall" data-f="${i}">البطاقة كاملة</button></div>` +
   F[1].map((t, j) => t.startsWith('·') ? '' : `<button class="mi fxl" data-f="${i}" data-j="${j}"><span dir="ltr">${(t.replace(/←/g, '→').match(/[\u0600-\u06FF]+(?:[\s\u0600-\u06FF]*[\u0600-\u06FF])?|[^\u0600-\u06FF]+/g) || []).map(g => `<bdi>${esc(g)}</bdi>`).join('')}</span></button>`).join('')).join(''), '');
 $('#boxB').onclick = e => { if (e.target.closest('[data-back]')) return sxFormulaLessons();
  const b = e.target.closest('[data-f]'); if (!b) return;
  if (b.dataset.j != null) sxInsertLine(li, +b.dataset.f, +b.dataset.j); else sxInsertFormula(li, +b.dataset.f) };
}

(function () {
 const { ICON, svg } = window.SXE;
 ICON.fx = 'M18 5H6l6 7-6 7h12';
 const st = document.createElement('style');
 st.textContent = '.fxg{display:flex;align-items:center;justify-content:space-between;gap:8px;padding:14px 10px 4px;color:var(--mag2);font-size:14px}.fxall{font-size:12.5px;color:var(--mu);border:1px solid #3a3a42;border-radius:14px;padding:3px 10px}.fxl{font-size:15px;padding:9px 12px;justify-content:flex-end}.fxl span{text-align:left;width:100%;white-space:pre-wrap}.fxi span{display:flex;flex-direction:column;gap:3px;min-width:0}.fxi small{margin:0!important;font-size:12.5px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}';
 document.head.appendChild(st);
 const t = document.getElementById('rTbl'); if (!t) return;
 const b = document.createElement('button'); b.className = 'tb'; b.id = 'rFx'; b.title = 'القوانين'; b.setAttribute('aria-label', 'القوانين');
 b.innerHTML = svg(ICON.fx); t.before(b); b.onclick = sxFormulaLessons;
 if (document.fonts && document.fonts.load) document.fonts.load('700 20px Cairo');
})();
