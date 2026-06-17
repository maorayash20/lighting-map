# מדריך פריסה — קלוד קוד מבצע, אתה מדריך אותו

עיקרון: אנחנו **לא בונים מחדש**. נותנים לקלוד קוד את הפרויקט המוכן (`lighting-app`)
שכבר נבדק ועובד, והוא מבצע את הפריסה. בכל שלב מסומן מה **אתה** עושה (👤)
ומה **לומר לקלוד קוד** (🤖).

---

## לפני שמתחילים (👤)
1. הורד את `lighting-app.tar.gz` וחלץ אותו. תקבל תיקייה בשם `lighting-app`.
2. ודא שמותקן Node.js ו-Claude Code.
3. פתח טרמינל בתוך התיקייה והרץ: `claude`
4. צריך שני חשבונות (הרשמה בדפדפן — רק אתה): **GitHub** ו-**Render**.

---

## שלב 1 — בדיקה מקומית

🤖 הדבק לקלוד קוד:
```
בתיקייה הזו יש אפליקציית Node/Express (server.js) שמגישה מפת Leaflet (public/index.html)
עם שמירה מרכזית דרך API. התקן את התלויות, הרץ את השרת מקומית עם EDIT_PASSWORD זמני,
ותן לי את הכתובת לבדיקה. אל תשנה את הלוגיקה — רק הרצה.
```
👤 פתח את הכתובת (בד"כ http://localhost:3000), ודא שהמפה עולה, לחץ "🔒 כניסת עורך",
הזן את הסיסמה, ערוך עמוד/תרחיש, **רענן את הדף** — ובדוק שהשינוי נשמר. זה מאשר שהשמירה המרכזית עובדת.

---

## שלב 2 — Git + GitHub

👤 צור ב-GitHub repository **חדש וריק** (מומלץ Private). העתק את כתובת ה-repo.

🤖 הדבק לקלוד קוד (החלף את הכתובת):
```
אתחל git בתיקייה, צור commit ראשוני, חבר ל-remote https://github.com/USER/REPO.git ודחוף.
ודא שה-.gitignore מונע דחיפה של node_modules, .env, ו-data/kv.json.
```
👤 אם קלוד קוד מבקש אימות ל-GitHub — אתה מאשר בדפדפן/טרמינל. (אל תיתן לו סיסמאות בצ'אט.)

---

## שלב 3 — הכנת קובץ פריסה (Blueprint)

🤖 הדבק לקלוד קוד:
```
צור קובץ render.yaml (Render Blueprint) לשירות Web יחיד:
- build: npm install
- start: node server.js
- משתנה סביבה EDIT_PASSWORD עם sync:false (יוזן ידנית ב-Render)
- Persistent Disk בשם data, mount path /app/data, גודל 1GB
- משתנה סביבה DATA_FILE=/app/data/kv.json
לאחר מכן בצע commit ו-push.
```
זה מבטיח שהנתונים (data/kv.json) **לא יימחקו** בכל deploy — הנקודה הכי קריטית.

---

## שלב 4 — פריסה ב-Render (👤, בדפדפן)
1. היכנס ל-Render → **New → Blueprint** → חבר את ה-repo. Render יקרא את `render.yaml`.
2. בהגדרות השירות הזן **EDIT_PASSWORD** = סיסמה חזקה (זו הסיסמה ל"מצב עורך").
3. לחץ Deploy. בסיום תקבל כתובת `https://...onrender.com`.
4. פתח אותה ובדוק שהכל עובד, ושכניסת העורך עם הסיסמה עובדת.

אם משהו נכשל — העתק את הלוג מ-Render ל-🤖 קלוד קוד והוא יתקן.

---

## שלב 5 — חיבור דומיין (👤)
1. Render → השירות → **Settings → Custom Domains → Add**. הזן את הדומיין שלך.
2. אצל רשם הדומיין: הוסף את רשומת ה-DNS (CNAME) שה-Render מציג.
3. המתן לאימות; ה-HTTPS מונפק אוטומטית.

אם תיתקע על ה-DNS — תאר ל-🤖 קלוד קוד אצל איזה רשם הדומיין והוא ידריך על הרשומה המדויקת.

---

## שלב 6 — העברת הנתונים שכבר הגדרת (👤 + 🤖)
כדי לא לאבד את הסימונים/תרחישים/קישורי לורה שכבר הכנסת בדפדפן:

👤 פתח את הקובץ הישן (`map_standalone.html`) בדפדפן, פתח קונסול (F12) והרץ:
```js
copy(JSON.stringify(Object.fromEntries(
  ['lm_assets','lm_scenarios','lm_loralinks','lm_panels','lm_assignments','lm_reports']
  .map(k=>[k,localStorage.getItem(k)]).filter(x=>x[1])
)))
```
🤖 הדבק את התוכן לקלוד קוד:
```
זה ה-JSON של הנתונים הקיימים: <הדבק כאן>.
שמור אותו כקובץ data/kv.json בפרויקט (לפני deploy) או העלה אותו לשרת הפרוס
דרך ה-API (PUT /api/kv/:key לכל מפתח, עם כותרת Authorization: Bearer <EDIT_PASSWORD>).
```

---

## מה רק אתה יכול לעשות (לא קלוד ולא אני)
- הרשמה ל-GitHub / Render ואימות חשבונות.
- הזנת סיסמאות (EDIT_PASSWORD) — ישירות ב-Render, לא בצ'אט.
- רכישת/בעלות על דומיין והגדרת רשומות DNS אצל הרשם.

קלוד קוד עושה: התקנה, הרצה, git, render.yaml, תיקון שגיאות. אתה: חשבונות, סיסמאות, דומיין.

---

## מונחים | Terms
- Blueprint (render.yaml) — קובץ הגדרת פריסה
- Persistent Disk — דיסק מתמיד (שורד deploys)
- Environment variable — משתנה סביבה
- CNAME / DNS — רשומת הפניית דומיין
- Commit / Push — שמירה ודחיפה ל-git
- Repository (repo) — מאגר קוד
