# Arabic Gaming Platform - منصة الألعاب العربية

<div align="center">
<img width="1200" height="475" alt="GHBanner" src="https://github.com/user-attachments/assets/0aa67016-6eaf-458a-adb2-6e31a0763ed6" />
</div>

منصة ألعاب عربية تفاعلية متكاملة تجمع بين الترفيه والتحدي الذهني والاجتماعي.

## 🎯 الألعاب المدعومة

### ألعاب الورق العربية
- الطرنيب (Tarneeb)
- البلوت (Baloot/Hokm)

### ألعاب الغموض والاجتماعية
- مافيا (Mafia/Werewolf)
- كود نيمز عربي (Codenames Arabic)

### ألعاب الكلمات والذكاء اللغوي
- حروف مع عزيز
- كلمات متقاطعة
- خمن الكلمة

### ألعاب الذكاء والتدريب المعرفي
- ألغاز منطقية
- سودوكو
- تمارين ذاكرة

## 🚀 البدء السريع

```bash
# تثبيت التبعيات
npm install

# تشغيل التطوير
npm run dev

# بناء المشروع
npm run build
```

## 📁 هيكل المشروع

```
/arabic-gaming-platform
├── apps/
│   ├── web/          # واجهة React + Vite
│   └── api/          # Backend Express + Socket.io
├── packages/
│   ├── shared/       # أنواع وثوابت مشتركة
│   ├── ui/           # مكونات الواجهة
│   ├── game-engine/  # محرك الألعاب الأساسي
│   └── games/        # منطق الألعاب الفردية
│       ├── tarneeb/
│       ├── baloot/
│       ├── mafia/
│       └── codenames/
└── ...
```

## 🛠️ التقنيات المستخدمة

- **Frontend**: React 19 + Vite + TypeScript + Tailwind CSS
- **Backend**: Express + Socket.io
- **Database**: PostgreSQL + Prisma ORM
- **Real-time**: Socket.io
- **State Management**: Zustand

## 📝 الترخيص

MIT
