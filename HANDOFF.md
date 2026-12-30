# تسليم لـ Claude اللي بعدي (30 ديسمبر 2026)

## اقرا بالترتيب
CLAUDE.md ثم STATUS.md ثم ARCHITECTURE.md ثم DECISIONS.md ثم CHANGELOG.md. وبعدها `git log --oneline` والكود في `search/`.

## صاحب المشروع
حمص، من سوهاج، وبيشتغل من الموبايل بس. عايز تنفيذ مباشر ورد قصير بالمصري. التصميم أهم حاجة، وبسيط لأقصى درجة.

## المشروع
SHG AI: شات بيرشّح أماكن سوهاج، وشخصيته «القُلّة».
- الموقع: https://restaurants-platform.msaa4820021718.workers.dev/search/
- الداتا من ريبو msaa48/demos.
- Supabase: vwscbifnzrntkmkzsnco (shg-parse و sales-chat). **sales-chat مشتركة مع ديموهات شغالة.**
- النشر: Cloudflare Worker بيقرا فرع main (كاش دقيقة). ربط Git في Cloudflare Pages فشل.

## آخر حاجة كنا فيها
- صاحب المشروع رفض النغمة المتولّدة (search/tune.js) وعايز تسجيل تراث مصري رخصته تسمح بالاستخدام التجاري. النغمة لسه منشورة، وسألناه نشيلها ولا لأ.
- مصادر اقترحناها: Freesound (CC0)، وWikimedia Commons، وPixabay Music، وInternet Archive (بعيد عن NC). وهو هيرفع الملف ورابط صفحته.
- اختار النغمة مش إذاعة القرآن.

## مستني منه
- ملف الصوت، ورقم واتساب الشركة الجديد، وأسماء حرفيين وخدمات.
- تجربة فهم السياق على الموقع الحقيقي.

## الوصول
التوكنات مش محفوظة هنا. اطلبها منه لو محتاج ترفع. موصلات Supabase وCloudflare بتتفعّل من حسابه.
