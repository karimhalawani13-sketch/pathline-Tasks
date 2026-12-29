# Portfolio: back-end integration

## التشغيل (Node.js 18 أو أحدث)
```bash
npm install
ADMIN_KEY="choose-a-long-secret" npm start   # http://localhost:3000
npm test
```
على Windows PowerShell:
```powershell
$env:ADMIN_KEY="choose-a-long-secret"; npm start
```

## الـ API
| Method | Path | الوظيفة | محتاج x-api-key |
|---|---|---|---|
| GET | /api/projects | كل المشاريع | لا |
| GET | /api/projects/:id | مشروع واحد | لا |
| POST | /api/projects | إضافة مشروع | نعم |
| POST | /api/contact | إرسال رسالة | لا |
| GET | /api/messages | قراءة الرسايل | نعم |

## إضافة مشروع من غير ما تلمس الـ HTML
عدّل `data/projects.json` (كل مشروع له `id` مختلف)، أو:
```bash
curl -X POST http://localhost:3000/api/projects -H "Content-Type: application/json" -H "x-api-key: YOUR_KEY" \
  -d '{"title":"New app","summary":"Short text","details":"More","tags":["Node.js"],"link":"https://example.com"}'
```
وبعدين اعمل refresh للصفحة.

## ملاحظات
- الرسايل بتتخزن في `data/messages.json`.
- الحماية: validation، وrate limit (5 محاولات كل 15 دقيقة)، وhoneypot، وhelmet.
- التخزين في ملفات JSON مناسب لسيرفر واحد. على استضافة بتمسح الملفات مع كل deploy استخدم قاعدة بيانات.
- لو السيرفر ورا proxy، اضبط `trust proxy` عشان الـ rate limit يحسب لكل زائر لوحده.
