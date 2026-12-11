# English Adventure 3.0 — חבילת פריסה ל-Google Sheets

## מה יש בחבילה
```
deploy/
├─ Code.gs          ← שרת: שמירה, סנכרון, היסטוריה, מחיקה
├─ Media.gs         ← חיבור לתמונות בדרייב
├─ Index.html       ← האפליקציה כולה (כולל איורים, צלילים ומשחקים)
├─ INSTALL.md       ← הקובץ הזה
├─ CHANGELOG.md     ← היסטוריית גרסאות
└─ MEDIA/           ← תמונות להעלאה לדרייב
   ├─ avatars/      avatar_alon.jpg, avatar_eitan.jpg
   ├─ characters/   navi.jpg
   └─ worlds/       world_map.jpg, world_animal_kingdom.jpg, world_food_city.jpg
```

## שלב 1 — קוד (כ-5 דקות)
1. פותחים **גיליון Google Sheets חדש** ← **Extensions → Apps Script**.
2. ב-`Code.gs` הקיים: מוחקים הכול ומדביקים את `Code.gs` מהחבילה.
3. **+ → Script** ← שם הקובץ `Media` ← מדביקים בו את `Media.gs`.
4. **+ → HTML** ← שם הקובץ **`Index`** בדיוק ← מוחקים את מה שיש בו ומדביקים את `Index.html`.
5. שומרים עם Ctrl+S.
6. בוחרים את הפונקציה `setupDatabaseAndMedia` מהרשימה למעלה ולוחצים **Run**. בהרצה הראשונה Google יבקש הרשאות, ומאשרים אותן. הפונקציה יוצרת:
   - בגיליון: CONFIG, PROFILES, STATE, EVENTS, MEDIA_LIBRARY ו-AUDIT;
   - בדרייב: תיקייה בשם `ENGLISH_ADVENTURE_MEDIA` עם תתי-תיקיות.

## שלב 2 — תמונות (כ-2 דקות)
1. פותחים ב-Google Drive את התיקייה `ENGLISH_ADVENTURE_MEDIA`.
2. גוררים לתוכה את **תוכן** התיקייה `MEDIA` מהחבילה: את התיקיות `avatars`, `characters` ו-`worlds` עם הקבצים שבהן. אפשר גם לשים את כל הקבצים ישר בתיקייה הראשית, כי האפליקציה מזהה כל קובץ לפי השם שלו.
3. חוזרים ל-Apps Script, בוחרים את `syncMediaFilesToSheet` ולוחצים **Run**.

**מה התמונות מחליפות:**

| קובץ | איפה הוא מופיע |
|---|---|
| `avatar_alon` / `avatar_eitan` | תמונת הילד בבחירת השחקן ובכותרת |
| `navi` | הינשוף במסך הכניסה |
| `world_map` | הרקע של מפת העולמות |
| `world_animal_kingdom` / `world_food_city` | הכותרת של מסך העולם |

**שמות נוספים שאפשר להוסיף בעתיד** (כל קובץ תמונה בשם הזה יוצג):
- `world_alphabet_island`
- `world_school_town`
- `world_space_station`
- `world_travel_world`

בלי תמונות, האפליקציה מציגה איורים וקטוריים מובנים, כך שהיא עובדת גם בלי השלב הזה.

## שלב 3 — פרסום
1. **Deploy → New deployment** ← ⚙️ ← **Web app**.
   - Execute as: **Me**
   - Who has access: **Only myself**. אם הטאבלט מחובר לחשבון Google אחר, בוחרים **Anyone with Google account**.
2. לוחצים **Deploy** ומעתיקים את הכתובת. בטאבלט פותחים אותה ב-Chrome ובוחרים **"הוסף למסך הבית"**.
3. כשמעדכנים קבצים בעתיד: **Deploy → Manage deployments → ✏️ → Version: New version**. כך הכתובת נשארת אותה כתובת.

## מה לא צריך להעלות
- **צלילים:** צלילי המשחק (הצלחה, קומבו, בלונים וכו') נוצרים בתוך הקוד, ולכן אין קובצי סאונד להעלות.
- **היסטוריית התקדמות:** נוצרת לבד. כל תשובה נרשמת בגיליון EVENTS, מצב כל ילד נשמר ב-STATE, וסיכום קריא נשמר ב-PROFILES. ההיסטוריה של הגרסה הקודמת (v2) לא עוברת, כי מבנה הגיליונות השתנה.
- **קוד הורים:** אין. אזור ההורים נפתח ישירות.

## מגבלה ידועה: קול ההקראה
ההקראה עדיין משתמשת בקול המובנה של הדפדפן, ולכן ההגייה תלויה במכשיר. התיקון נמצא בתהליך:
1. אתה מאשר קולות במעבדת הקולות (`tools/voice-bench` בענף v3 ב-GitHub).
2. מפיקים קובצי שמע מקצועיים.
3. אחרי זה תצטרף לחבילה תיקיית `MEDIA/audio`.

הפירוט המלא נמצא ב-`docs/AUDIO_AUDIT.md`.
