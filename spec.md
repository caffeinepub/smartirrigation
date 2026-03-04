# SmartIrrigation

## Current State
تطبيق ويب للري الذكي مبني على React + Motoko. يتضمن لوحة تحكم، إدارة حقول، قراءات حساسات، جدولة ري، سجل عمليات، وتنبيهات. لا يوجد حالياً دعم PWA.

## Requested Changes (Diff)

### Add
- ملف `manifest.json` في `public/` مع اسم التطبيق بالعربي، ألوان مناسبة للزراعة (أخضر)، وأيقونات
- ملف `sw.js` (Service Worker) في `public/` لدعم التخزين المؤقت والعمل بدون إنترنت
- أيقونات PWA بأحجام متعددة (192x192 و 512x512)
- تسجيل Service Worker في `main.tsx`

### Modify
- `index.html`: إضافة رابط manifest، meta theme-color، apple-touch-icon، وعلامات PWA الضرورية

### Remove
- لا شيء
## Implementation Plan
1. إنشاء `manifest.json` مع اسم "الري الذكي"، short_name، ألوان خضراء، وأيقونات
2. إنشاء Service Worker بسيط للتخزين المؤقت
3. تحديث `index.html` بعلامات PWA
4. تسجيل Service Worker في نقطة الدخول الرئيسية
5. توليد أيقونات PWA
