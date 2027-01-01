# المعمارية
- `search/index.html`: الواجهة والمقدمة.
- `search/engine.js`: المحرك المحلي، السياق، الكروت.
- `search/tune.js`: تشغيل تسجيل الرباب `search/rabab.mp3`.
- `search/build.js`: يبني `index.json` ويشيل أرقام وروابط المحلات: `node search/build.js <مسار demos>`.
- `restaurants/`: قالب المنيو ومطعم المثال.

## النشر
Cloudflare Worker اسمه `restaurants-platform` بيعرض ملفات فرع `main` مباشرة (كاش دقيقة).

## الخلفية (Supabase: vwscbifnzrntkmkzsnco)
- `shg-parse`: بياخد السؤال والسياق ويرجّع معايير (Gemini ثم Groq). مابيشوفش بيانات الأماكن.
- `sales-chat`: مساعد المنيو، ومشترك مع الديموهات.
- المفاتيح في جدول `api_keys`، وممنوع تتحط في الريبو.

## الأنشطة التانية
الشات ← `shg-parse-test` ← لو `type=other` ← `shg-places` (من `leads` + `shg_extra`). اللوحة في msaa48/demos/leads.
- `server/shg-add.ts` (منشورة باسم `shg-add`): إضافة ومراجعة أنشطة الناس، جدول `shg_public` (RLS من غير سياسات).
- `search/menu.js`: قائمة «SHG AI».
