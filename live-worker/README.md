# vip-live — الحصة المباشرة

## الملفات
- `live/teacher.html` — صفحة الأستاذ: السبورة + زر البث + الميكرو + الأسئلة (تدخل بكلمة سر VIP)
- `live/index.html` — صفحة التلميذ (من زر «الحصة المباشرة» في VIP)
- `live/render.js` — رسم السبورة (مشترك) · `live/net.js` — الاتصال بالسيرفر · `live/teacher-live.js` — البث عند الأستاذ
- `live-worker/worker.js` — السيرفر (Worker + Durable Object «LiveRoom»)

## كيفاش يخدم
- الأستاذ يتصل بـ `wss://vip-live…/ws?role=teacher&pw=…`، التلميذ بـ `?code=…&device=…` (نفس الكود والتليفون تاع VIP)
- السيرفر يقرا جدول `students` برك، ويزيد `live_sessions` و `live_attendance` للحضور
- الصوت: Cloudflare Realtime (SFU). الـ token يبقى في السيرفر، والتلاميذ يمرو عبر `/rtc/*`
- صفحة الحضور: `https://vip-live.abdelmalekilyes213.workers.dev/attendance`

## التركيب (مرة وحدة)
1. Cloudflare → Realtime → SFU → Create app ← ننسخو App ID و API token
2. Cloudflare → D1 → `vip-club-db` ← ننسخو Database ID ونحطوه في `wrangler.toml`
3. Workers → Create → Import a repository ← `Sexou-compta/vip`، root directory: `live-worker`
4. Settings → Variables: `ADMIN_PASSWORD` (نفس تاع VIP) و `RTC_TOKEN` (secret)، و `RTC_APP_ID` في `wrangler.toml`
5. نجربو: الأستاذ يفتح `live/teacher.html`، تلميذ يفتح VIP ← «الحصة المباشرة»
