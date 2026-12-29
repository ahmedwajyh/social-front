# Social App - Frontend (React + Vite)

## التشغيل
1. شغّل الباك اند (البورت الافتراضي 7000).
2. `npm install`
3. `npm run dev` وافتح http://localhost:5173

لو الباك اند على رابط تاني: انسخ `.env.example` إلى `.env` وغيّر `VITE_API_URL`.
لو محدد `ALLOWED_ORIGINS` في الباك اند، ضيف `http://localhost:5173`.

## مهم قبل التشغيل
في `src/modules/auth/auth.controller.ts` بالباك اند، استورد `authentication` من `./auth.middleware.js`
بدل `../../middleware/authentication.middleware.js`، وإلا الـ logout ورفع الصور والملفات هيفضلوا معلقين.
