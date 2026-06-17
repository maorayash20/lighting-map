# מערכת מיפוי תאורה / מצלמות / גל מילימטרי — שרת עם עריכה משותפת

אפליקציית מפה (Leaflet) עם שמירה מרכזית: כל העריכות (סימוני מצלמה/אנטנה/גל מילימטרי,
תרחישי תקלה, קישורי שרשרת הגל המילימטרי, שיוך מרכזיות, דיווחים) נשמרות בשרת ומשותפות
בין כל המשתמשים, מכל מכשיר.

## מבנה
- `public/index.html` — האפליקציה (ה-localStorage הוחלף בשמירה מרכזית).
- `server.js` — שרת Express: מגיש את האפליקציה + API קטן (KV) ששומר לקובץ JSON.
- `data/kv.json` — מסד הנתונים (נוצר אוטומטית). **זה הקובץ לגבות.**

## הרצה מקומית
```bash
npm install
cp .env.example .env        # ערוך והגדר EDIT_PASSWORD חזק
EDIT_PASSWORD=סיסמה npm start
# פתח http://localhost:3000
```
לעריכה: לחץ על "🔒 כניסת עורך" (פינה שמאל-תחתון) והזן את הסיסמה.
צופים (מוקד) רואים הכל ללא סיסמה; רק כתיבה דורשת סיסמה.

## פריסה ל-Render (מומלץ)
1. העלה את התיקייה ל-GitHub.
2. ב-Render: New → Web Service → חבר את ה-repo. Build: `npm install`. Start: `node server.js`.
3. Environment: הוסף `EDIT_PASSWORD` (סיסמה חזקה).
4. **Disk (חשוב!):** הוסף Persistent Disk, Mount Path = `/app/data`,
   והגדר `DATA_FILE=/app/data/kv.json` — אחרת הנתונים יימחקו בכל deploy.
5. Deploy. תקבל כתובת `*.onrender.com`.

## חיבור דומיין
- ב-Render: Settings → Custom Domain → הוסף את הדומיין שלך.
- אצל רשם הדומיין: הוסף רשומת DNS (CNAME) לפי ההוראות ש-Render מציג.
- HTTPS מונפק אוטומטית.

## אבטחה וגיבוי
- הגדר `EDIT_PASSWORD` חזק. בלי סיסמה — העריכה פתוחה (לפיתוח בלבד).
- גבה את `data/kv.json` תקופתית.
- מיקומי מצלמות = מידע רגיש; שמור גישה מוגבלת.

## העברת נתונים קיימים (מה שכבר הגדרת ב-localStorage בדפדפן)
פתח את הקובץ הישן בדפדפן, ובקונסול (F12) הרץ:
```js
copy(JSON.stringify(Object.fromEntries(['lm_assets','lm_scenarios','lm_loralinks','lm_panels','lm_assignments','lm_reports'].map(k=>[k,localStorage.getItem(k)]).filter(x=>x[1]))))
```
זה מעתיק JSON. שמור אותו כ-`data/kv.json` בשרת (לפני העלייה) כדי לשמר את העבודה.

## מודל נתונים (KV)
| מפתח | תוכן |
|---|---|
| lm_assets | סימוני מצלמה/אנטנה/גל מילימטרי לכל עמוד |
| lm_scenarios | תרחיש תקלה לכל עמוד |
| lm_loralinks | קישורי שרשרת גל מילימטרי (נוד → במעלה / HUB) |
| lm_panels / lm_assignments | מרכזיות ושיוך עמודים |
| lm_reports | דיווחי תקלות |
