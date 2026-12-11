/**
 * ============================================================================
 * ENGLISH ADVENTURE — Google Apps Script Backend (Code.gs)
 * Version: 1.0.0 | API v1
 * Repository: https://github.com/orenihay-collab/English-Lessons-2
 *
 * Architecture (PRD 1.0 §10.3–10.5):
 * - 15 Structured Google Sheets tabs (strict child profile separation: Alon & Eitan)
 * - Batch reads & writes (getValues / setValues) — never cell-by-cell
 * - LockService for concurrent progress safety
 * - CacheService for high-speed vocabulary & config reads
 * - PropertiesService for Parent PIN & Drive Root Folder ID
 * - Adaptive Spaced Repetition Engine [0, 1, 3, 7, 14, 30, 60, 90] days
 * - Automatic Google Drive MEDIA/ asset folder tree provisioning
 * ============================================================================
 */

const API_VERSION = '2.0.0';
const REVIEW_INTERVALS_DAYS = [0, 1, 3, 7, 14, 30, 60, 90];
const CACHE_TTL_SECONDS = 300;

const SHEET_SCHEMAS = {
  CONFIG: ['key', 'value', 'updated_at'],
  USERS: ['user_id', 'name', 'name_he', 'grade', 'avatar', 'active', 'created_at'],
  PROFILES: ['user_id', 'current_level', 'cefr_reference', 'language_mode', 'learning_goal', 'daily_target', 'xp', 'stars', 'streak_days', 'last_active', 'current_day', 'completed_days_json', 'placement_completed', 'placement_scores_json'],
  VOCABULARY: ['word_id', 'english', 'hebrew', 'phonetic', 'audio_url', 'image_url', 'category_id', 'world_id', 'difficulty', 'example_sentence', 'example_translation', 'grammar_metadata', 'active'],
  CATEGORIES: ['category_id', 'name_en', 'name_he', 'world_id', 'description', 'difficulty', 'parent_category'],
  LESSONS: ['lesson_id', 'title', 'description', 'skill', 'difficulty', 'content_json', 'estimated_duration', 'active'],
  ACTIVITIES: ['activity_id', 'lesson_id', 'activity_type', 'content_json', 'difficulty', 'scoring_rules'],
  WORD_PROGRESS: ['user_id', 'word_id', 'mastery_state', 'recognition_score', 'en_to_he_score', 'he_to_en_score', 'listening_score', 'speaking_score', 'spelling_score', 'sentence_score', 'usage_score', 'last_reviewed', 'next_review', 'interval_days', 'consecutive_successes', 'sessions_practiced', 'total_attempts', 'total_errors'],
  ANSWER_LOG: ['event_id', 'user_id', 'activity_id', 'word_id', 'timestamp', 'is_correct', 'response_type', 'attempts', 'hints', 'response_time_ms', 'difficulty', 'prev_state', 'new_state', 'next_review', 'word_english', 'word_hebrew', 'world_id', 'day_number', 'question_prompt'],
  LESSON_HISTORY: ['session_id', 'user_id', 'lesson_id', 'started_at', 'completed_at', 'score', 'completion_status'],
  ACHIEVEMENTS: ['achievement_id', 'name_en', 'name_he', 'description_he', 'reward_xp', 'reward_stars', 'criteria_json'],
  USER_ACHIEVEMENTS: ['user_id', 'achievement_id', 'earned_at'],
  MEDIA_LIBRARY: ['media_id', 'media_type', 'file_url', 'thumbnail_url', 'associated_content_id', 'license', 'attribution'],
  DAILY_ACTIVITY: ['user_id', 'date', 'duration_min', 'activities_completed', 'words_reviewed', 'words_learned', 'accuracy'],
  PARENT_SETTINGS: ['setting_id', 'setting_value', 'updated_at'],
};

/**
 * Web App Entry Point — Serves Index.html (Full Animated Single-File React App)
 */
function doGet(e) {
  return HtmlService.createTemplateFromFile('Index')
    .evaluate()
    .setTitle('English Adventure — הרפתקת האנגלית ל-90 יום')
    .addMetaTag('viewport', 'width=device-width, initial-scale=1.0, viewport-fit=cover')
    .setXFrameOptionsMode(HtmlService.XFrameOptionsMode.ALLOWALL);
}

/**
 * ONE-TIME SETUP FUNCTION
 * Run this once from Apps Script Editor -> setupDatabaseAndMedia()
 * Creates all 15 Google Sheets tabs, seeds Alon & Eitan + Vocabulary + Achievements,
 * and creates the organized MEDIA/ folder tree in Google Drive.
 */
function setupDatabaseAndMedia() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const now = new Date().toISOString();

  // 1. Create all 15 sheets with styled headers
  Object.keys(SHEET_SCHEMAS).forEach(function (name) {
    let sheet = ss.getSheetByName(name);
    if (!sheet) {
      sheet = ss.insertSheet(name);
    }
    const headers = SHEET_SCHEMAS[name];
    if (sheet.getLastRow() === 0) {
      sheet.getRange(1, 1, 1, headers.length).setValues([headers]);
      sheet.getRange(1, 1, 1, headers.length)
        .setBackground('#1B1F4B')
        .setFontColor('#FFFFFF')
        .setFontWeight('bold');
      sheet.setFrozenRows(1);
    }
  });

  // 2. Store Parent PIN securely in PropertiesService (never hardcoded in client)
  const props = PropertiesService.getScriptProperties();
  if (!props.getProperty('PARENT_PIN')) {
    props.setProperty('PARENT_PIN', '1234');
  }

  // 3. Seed CONFIG
  seedIfEmpty_(ss.getSheetByName('CONFIG'), [
    ['app_name', 'English Adventure', now],
    ['api_version', API_VERSION, now],
    ['github_repo', 'orenihay-collab/English-Lessons-2', now],
    ['curriculum_days', '90', now],
    ['review_ratio', '0.30', now],
    ['new_ratio', '0.40', now],
  ]);

  // 4. Seed USERS (Alon & Eitan — strictly isolated)
  seedIfEmpty_(ss.getSheetByName('USERS'), [
    ['alon', 'Alon', 'אלון', 'Grade 4', 'MEDIA/avatars/avatar_alon.jpg', true, now],
    ['eitan', 'Eitan', 'איתן', 'Grade 2', 'MEDIA/avatars/avatar_eitan.jpg', true, now],
  ]);

  // 5. Seed PROFILES
  seedIfEmpty_(ss.getSheetByName('PROFILES'), [
    ['alon', 2, 'A1', 'hebrew_medium', 'תקשורת יומיומית, קריאת סיפורים, הבנת הנקרא וכתיבת משפטים באנגלית', 8, 0, 0, 1, now, 1, '[]', false, '{}'],
    ['eitan', 1, 'Pre-A1', 'hebrew_high', 'הכרת אותיות, צלילים (פוניקה), הגייה בטוחה ואוצר מילים בסיסי בשמיעה ובדיבור', 6, 0, 0, 1, now, 1, '[]', false, '{}'],
  ]);

  // 6. Seed CATEGORIES
  seedIfEmpty_(ss.getSheetByName('CATEGORIES'), [
    ['phonics', 'Phonics & CVC', 'פוניקה וצלילים', 'alphabet_island', 'צלילי אותיות ומיזוג מילים קצרות', 1, ''],
    ['colors_numbers', 'Colors & Numbers', 'צבעים ומספרים', 'alphabet_island', 'צבעים ומספרים בסיסיים', 1, ''],
    ['animals', 'Animals', 'חיות', 'animal_kingdom', 'חיות בית, יער וספארי', 1, ''],
    ['nature', 'Nature & Weather', 'טבע ומזג אוויר', 'animal_kingdom', 'שמש, גשם, עצים וים', 1, ''],
    ['food', 'Food & Fruits', 'אוכל ופירות', 'food_city', 'פירות, ירקות ומאכלים יומיומיים', 1, ''],
    ['restaurant', 'Cafe & Shopping', 'קניות ומסעדה', 'food_city', 'ביטויים שימושיים בקנייה והזמנה', 2, ''],
    ['school', 'School & Classroom', 'בית ספר וכיתה', 'school_town', 'ציוד לימודי ופעולות בכיתה', 1, ''],
    ['family_home', 'Family & Home', 'משפחה ובית', 'school_town', 'בני משפחה וחדרים בבית', 1, ''],
    ['space_tech', 'Space & Discovery', 'חלל וטכנולוגיה', 'space_station', 'כוכבים, חללית ומדע', 2, ''],
    ['travel', 'Travel & Airport', 'טיולים ושדה תעופה', 'travel_world', 'דרכון, מטוס, מלון וכיוונים', 2, ''],
  ]);

  // 7. Seed Starter Curated VOCABULARY
  seedIfEmpty_(ss.getSheetByName('VOCABULARY'), getStarterVocabularyRows_());

  // 8. Seed ACHIEVEMENTS
  seedIfEmpty_(ss.getSheetByName('ACHIEVEMENTS'), [
    ['ach_first_word', 'First Discovery', 'תגלית ראשונה', 'למדו את המילה הראשונה שלכם באנגלית', 30, 2, '{"type":"words_introduced","value":1}'],
    ['ach_ten_words', 'Word Explorer', 'חוקר מילים', 'פגשו ותרגלו 10 מילים שונות', 75, 5, '{"type":"words_introduced","value":10}'],
    ['ach_first_mastered', 'Memory Keeper', 'שומר הזיכרון', 'הגיעו לשליטה מלאה במילה אחת אחרי חזרה מרווחת', 100, 6, '{"type":"words_mastered","value":1}'],
    ['ach_five_mastered', 'True Master', 'שליטה אמיתית', 'הגיעו לשליטה מלאה ב-5 מילים לאורך זמן', 200, 12, '{"type":"words_mastered","value":5}'],
  ]);

  // 9. Create Google Drive MEDIA/ Folder Hierarchy (PRD 1.0 §11.2)
  const mediaSummary = setupMediaFolders_();

  CacheService.getScriptCache().removeAll(['VOCAB_ALL', 'CATEGORIES_ALL']);
  Logger.log('English Adventure setup complete! Drive MEDIA root: ' + mediaSummary.rootUrl);
  return { ok: true, apiVersion: API_VERSION, mediaRootUrl: mediaSummary.rootUrl };
}

/**
 * Provisions the full Google Drive MEDIA/ directory structure (PRD 1.0 §11.2)
 * and logs folder URLs in MEDIA_LIBRARY sheet.
 */
function setupMediaFolders_() {
  const props = PropertiesService.getScriptProperties();
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const mediaSheet = ss.getSheetByName('MEDIA_LIBRARY');

  let rootFolder;
  const savedRootId = props.getProperty('MEDIA_ROOT_FOLDER_ID');
  if (savedRootId) {
    try {
      rootFolder = DriveApp.getFolderById(savedRootId);
    } catch (err) {
      rootFolder = null;
    }
  }
  if (!rootFolder) {
    const existing = DriveApp.getFoldersByName('ENGLISH_ADVENTURE_MEDIA');
    rootFolder = existing.hasNext() ? existing.next() : DriveApp.createFolder('ENGLISH_ADVENTURE_MEDIA');
    props.setProperty('MEDIA_ROOT_FOLDER_ID', rootFolder.getId());
  }

  const subPaths = [
    'characters',
    'avatars',
    'backgrounds',
    'worlds',
    'vocabulary/animals',
    'vocabulary/food',
    'vocabulary/transport',
    'vocabulary/school',
    'vocabulary/emotions',
    'vocabulary/objects',
    'audio/pronunciation',
    'audio/sfx',
    'stories',
    'animations',
    'achievements',
    'UI',
  ];

  const rows = [];
  subPaths.forEach(function (path) {
    const parts = path.split('/');
    let current = rootFolder;
    parts.forEach(function (part) {
      const iter = current.getFoldersByName(part);
      current = iter.hasNext() ? iter.next() : current.createFolder(part);
    });
    rows.push([
      'folder_' + path.replace(/\//g, '_'),
      'drive_folder',
      current.getUrl(),
      '',
      path,
      'Original / Family Private',
      'English Adventure Asset Tree',
    ]);
  });

  if (mediaSheet && mediaSheet.getLastRow() <= 1 && rows.length > 0) {
    mediaSheet.getRange(2, 1, rows.length, 7).setValues(rows);
  }

  return { rootId: rootFolder.getId(), rootUrl: rootFolder.getUrl() };
}

/* ============================================================================
 * PUBLIC CLIENT API (called via google.script.run from Index.html)
 * ============================================================================ */

function apiGetBootstrap() {
  try {
    const ss = SpreadsheetApp.getActiveSpreadsheet();
    const users = readSheetObjects_(ss.getSheetByName('USERS'));
    const profiles = readSheetObjects_(ss.getSheetByName('PROFILES'));
    const vocabulary = getCachedVocabulary_(ss);
    const categories = readSheetObjects_(ss.getSheetByName('CATEGORIES'));
    const progress = readSheetObjects_(ss.getSheetByName('WORD_PROGRESS'));
    const daily = readSheetObjects_(ss.getSheetByName('DAILY_ACTIVITY'));
    const achievements = readSheetObjects_(ss.getSheetByName('ACHIEVEMENTS'));
    const userAchievements = readSheetObjects_(ss.getSheetByName('USER_ACHIEVEMENTS'));

    return {
      ok: true,
      apiVersion: API_VERSION,
      users: users,
      profiles: profiles,
      vocabulary: vocabulary,
      categories: categories,
      wordProgress: progress,
      dailyActivity: daily,
      achievements: achievements,
      userAchievements: userAchievements,
    };
  } catch (err) {
    return errorResponse_('BOOTSTRAP_ERROR', err);
  }
}

function apiSubmitAnswer(payloadJson) {
  const lock = LockService.getScriptLock();
  try {
    lock.waitLock(12000);
    const payload = typeof payloadJson === 'string' ? JSON.parse(payloadJson) : payloadJson;
    if (!payload || !payload.user_id || !payload.word_id) {
      return { ok: false, error: 'INVALID_PAYLOAD' };
    }

    const ss = SpreadsheetApp.getActiveSpreadsheet();
    const result = processSingleAnswer_(ss, payload);
    return { ok: true, apiVersion: API_VERSION, data: result };
  } catch (err) {
    return errorResponse_('SUBMIT_ANSWER_ERROR', err);
  } finally {
    lock.releaseLock();
  }
}

/**
 * Offline Queue Batch Sync with duplicate event_id protection (PRD 1.0 §10.6)
 */
function syncBatchEvents(eventsJson) {
  const lock = LockService.getScriptLock();
  try {
    lock.waitLock(15000);
    const events = typeof eventsJson === 'string' ? JSON.parse(eventsJson) : eventsJson;
    if (!Array.isArray(events) || events.length === 0) {
      return { ok: true, synced: 0 };
    }

    const ss = SpreadsheetApp.getActiveSpreadsheet();
    const logSheet = ss.getSheetByName('ANSWER_LOG');
    const existingLogs = readSheetObjects_(logSheet);
    const seenIds = {};
    existingLogs.forEach(function (r) { seenIds[String(r.event_id)] = true; });

    let synced = 0;
    events.forEach(function (evt) {
      if (!evt || !evt.event_id || seenIds[String(evt.event_id)]) return;
      processSingleAnswer_(ss, evt);
      seenIds[String(evt.event_id)] = true;
      synced++;
    });

    return { ok: true, synced: synced, syncedAt: new Date().toISOString() };
  } catch (err) {
    return errorResponse_('SYNC_BATCH_ERROR', err);
  } finally {
    lock.releaseLock();
  }
}

function apiCompleteLesson(payloadJson) {
  const lock = LockService.getScriptLock();
  try {
    lock.waitLock(10000);
    const p = typeof payloadJson === 'string' ? JSON.parse(payloadJson) : payloadJson;
    const ss = SpreadsheetApp.getActiveSpreadsheet();
    const histSheet = ss.getSheetByName('LESSON_HISTORY');
    const dailySheet = ss.getSheetByName('DAILY_ACTIVITY');
    const now = new Date().toISOString();
    const today = now.slice(0, 10);

    histSheet.appendRow([
      'ses_' + Date.now(),
      p.user_id,
      p.lesson_id || 'daily_adaptive',
      p.started_at || now,
      now,
      p.score || 100,
      'COMPLETED',
    ]);

    // Update or append DAILY_ACTIVITY
    const dailyRows = dailySheet.getDataRange().getValues();
    let updatedRow = -1;
    for (let i = 1; i < dailyRows.length; i++) {
      if (String(dailyRows[i][0]) === String(p.user_id) && String(dailyRows[i][1]).slice(0, 10) === today) {
        updatedRow = i + 1;
        dailySheet.getRange(updatedRow, 3, 1, 5).setValues([[
          Number(dailyRows[i][2] || 0) + Number(p.duration_min || 3),
          Number(dailyRows[i][3] || 0) + Number(p.activities_completed || 1),
          Number(dailyRows[i][4] || 0) + Number(p.words_reviewed || 1),
          Number(dailyRows[i][5] || 0) + Number(p.words_learned || 1),
          Math.round((Number(dailyRows[i][6] || 100) + Number(p.score || 100)) / 2),
        ]]);
        break;
      }
    }
    if (updatedRow === -1) {
      dailySheet.appendRow([
        p.user_id,
        today,
        Number(p.duration_min || 3),
        Number(p.activities_completed || 1),
        Number(p.words_reviewed || 1),
        Number(p.words_learned || 1),
        Number(p.score || 100),
      ]);
    }

    return { ok: true };
  } catch (err) {
    return errorResponse_('COMPLETE_LESSON_ERROR', err);
  } finally {
    lock.releaseLock();
  }
}

/**
 * Parent-Protected Endpoints (PIN verified server-side via PropertiesService)
 */
function apiVerifyParentPin(pin) {
  const stored = PropertiesService.getScriptProperties().getProperty('PARENT_PIN') || '1234';
  return { ok: String(pin) === String(stored) };
}

function apiAddVocabulary(pin, wordJson) {
  if (!apiVerifyParentPin(pin).ok) return { ok: false, error: 'UNAUTHORIZED' };
  const lock = LockService.getScriptLock();
  try {
    lock.waitLock(10000);
    const w = typeof wordJson === 'string' ? JSON.parse(wordJson) : wordJson;
    const ss = SpreadsheetApp.getActiveSpreadsheet();
    const sheet = ss.getSheetByName('VOCABULARY');
    sheet.appendRow([
      w.word_id || ('w_' + Date.now()),
      w.english,
      w.hebrew,
      w.phonetic || '',
      w.audio_url || '',
      w.image_url || '',
      w.category_id || 'animals',
      w.world_id || 'animal_kingdom',
      Number(w.difficulty || 1),
      w.example_sentence || '',
      w.example_translation || '',
      JSON.stringify(w.grammar_metadata || {}),
      true,
    ]);
    CacheService.getScriptCache().remove('VOCAB_ALL');
    return { ok: true };
  } catch (err) {
    return errorResponse_('ADD_VOCAB_ERROR', err);
  } finally {
    lock.releaseLock();
  }
}

function apiUpdateProfileSettings(pin, userId, patchJson) {
  if (!apiVerifyParentPin(pin).ok) return { ok: false, error: 'UNAUTHORIZED' };
  const lock = LockService.getScriptLock();
  try {
    lock.waitLock(10000);
    const patch = typeof patchJson === 'string' ? JSON.parse(patchJson) : patchJson;
    const ss = SpreadsheetApp.getActiveSpreadsheet();
    const sheet = ss.getSheetByName('PROFILES');
    const data = sheet.getDataRange().getValues();
    for (let i = 1; i < data.length; i++) {
      if (String(data[i][0]) === String(userId)) {
        if (patch.current_level !== undefined) data[i][1] = Number(patch.current_level);
        if (patch.language_mode !== undefined) data[i][3] = String(patch.language_mode);
        if (patch.daily_target !== undefined) data[i][5] = Number(patch.daily_target);
        sheet.getRange(i + 1, 1, 1, data[i].length).setValues([data[i]]);
        return { ok: true };
      }
    }
    return { ok: false, error: 'PROFILE_NOT_FOUND' };
  } catch (err) {
    return errorResponse_('UPDATE_PROFILE_ERROR', err);
  } finally {
    lock.releaseLock();
  }
}

/* ============================================================================
 * INTERNAL SPACED REPETITION & SHEET UTILITIES
 * ============================================================================ */

function processSingleAnswer_(ss, payload) {
  const now = new Date();
  const nowIso = now.toISOString();
  const progSheet = ss.getSheetByName('WORD_PROGRESS');
  const logSheet = ss.getSheetByName('ANSWER_LOG');
  const profSheet = ss.getSheetByName('PROFILES');

  const rows = progSheet.getDataRange().getValues();
  let matchIdx = -1;
  for (let i = 1; i < rows.length; i++) {
    if (String(rows[i][0]) === String(payload.user_id) && String(rows[i][1]) === String(payload.word_id)) {
      matchIdx = i;
      break;
    }
  }

  const prevRow = matchIdx >= 0
    ? rows[matchIdx]
    : [payload.user_id, payload.word_id, 'NEW', 0, 0, 0, 0, 0, 0, 0, 0, nowIso, nowIso, 0, 0, 0, 0, 0];

  const prevState = String(prevRow[2] || 'NEW');
  const isCorrect = Boolean(payload.is_correct);
  const hints = Number(payload.hints || 0);
  const attempts = Number(payload.attempts || 1);
  const delta = isCorrect ? Math.max(8, 24 - hints * 6 - Math.max(0, attempts - 1) * 5) : -14;
  const clamp = function (v) { return Math.max(0, Math.min(100, Math.round(v))); };

  const lastDay = String(prevRow[11] || '').slice(0, 10);
  const isNewSessionDay = Number(prevRow[16] || 0) === 0 || lastDay !== nowIso.slice(0, 10);

  const rec = clamp(Number(prevRow[3] || 0) + delta * 0.8);
  const enHe = clamp(Number(prevRow[4] || 0) + delta * 0.7);
  const heEn = clamp(Number(prevRow[5] || 0) + (payload.response_type === 'speaking_practice' ? delta : delta * 0.4));
  const listen = clamp(Number(prevRow[6] || 0) + (payload.response_type === 'listen_choose' ? delta : delta * 0.4));
  const speak = clamp(Number(prevRow[7] || 0) + (payload.response_type === 'speaking_practice' ? delta : 0));
  const spell = clamp(Number(prevRow[8] || 0) + (payload.response_type === 'missing_letters' ? delta : 0));
  const sent = clamp(Number(prevRow[9] || 0) + (payload.response_type === 'sentence_builder' ? delta : 0));
  const usage = clamp(Number(prevRow[10] || 0) + (payload.response_type === 'sentence_builder' ? delta * 0.8 : delta * 0.3));

  const consec = isCorrect ? Number(prevRow[14] || 0) + 1 : 0;
  const sessions = Number(prevRow[15] || 0) + (isNewSessionDay ? 1 : 0);
  const totalAttempts = Number(prevRow[16] || 0) + 1;
  const totalErrors = Number(prevRow[17] || 0) + (isCorrect ? 0 : 1);

  let intervalDays = Number(prevRow[13] || 0);
  if (isCorrect) {
    let idx = REVIEW_INTERVALS_DAYS.findIndex(function (d) { return d >= intervalDays; });
    if (idx === -1) idx = REVIEW_INTERVALS_DAYS.length - 1;
    intervalDays = REVIEW_INTERVALS_DAYS[Math.min(REVIEW_INTERVALS_DAYS.length - 1, Math.max(1, idx + (hints === 0 ? 1 : 0)))];
  } else {
    intervalDays = 0;
  }

  const nextReviewDate = new Date(now.getTime() + intervalDays * 86400000);
  const nextReviewIso = nextReviewDate.toISOString();
  const avgCore = (rec + enHe + listen + Math.max(spell, heEn, sent)) / 4;

  let newState = 'LEARNING';
  if (!isCorrect) {
    newState = (prevState === 'MASTERED' || prevState === 'PRACTICING') ? 'NEEDS_REVIEW' : 'LEARNING';
  } else if (consec >= 4 && sessions >= 2 && avgCore >= 78 && intervalDays >= 7) {
    newState = 'MASTERED';
  } else if (consec >= 3 && avgCore >= 62) {
    newState = 'PRACTICING';
  } else if (consec >= 2 && avgCore >= 45) {
    newState = 'FAMILIAR';
  }

  const updatedRow = [
    payload.user_id, payload.word_id, newState,
    rec, enHe, heEn, listen, speak, spell, sent, usage,
    nowIso, nextReviewIso, intervalDays, consec, sessions, totalAttempts, totalErrors,
  ];

  if (matchIdx >= 0) {
    progSheet.getRange(matchIdx + 1, 1, 1, updatedRow.length).setValues([updatedRow]);
  } else {
    progSheet.appendRow(updatedRow);
  }

  logSheet.appendRow([
    payload.event_id || ('evt_' + Date.now()),
    payload.user_id,
    payload.activity_id || ('act_' + payload.word_id),
    payload.word_id,
    nowIso,
    isCorrect,
    payload.response_type || 'practice',
    attempts,
    hints,
    Number(payload.response_time_ms || 2000),
    Number(payload.difficulty || 1),
    prevState,
    newState,
    nextReviewIso,
    payload.word_english || '',
    payload.word_hebrew || '',
    payload.world_id || '',
    payload.day_number || '',
    payload.question_prompt || '',
  ]);

  // Increment XP & Stars on PROFILES
  const xpGain = isCorrect ? (hints === 0 ? 15 : 10) : 2;
  const profRows = profSheet.getDataRange().getValues();
  for (let i = 1; i < profRows.length; i++) {
    if (String(profRows[i][0]) === String(payload.user_id)) {
      profRows[i][6] = Number(profRows[i][6] || 0) + xpGain;
      profRows[i][7] = Number(profRows[i][7] || 0) + (isCorrect ? 1 : 0);
      profRows[i][9] = nowIso;
      profSheet.getRange(i + 1, 1, 1, profRows[i].length).setValues([profRows[i]]);
      break;
    }
  }

  return { prev_state: prevState, new_state: newState, next_review: nextReviewIso, xp_awarded: xpGain };
}

function apiSavePlacement(userId, placementJson) {
  const lock = LockService.getScriptLock();
  try {
    lock.waitLock(10000);
    const dataObj = typeof placementJson === 'string' ? JSON.parse(placementJson) : placementJson;
    const ss = SpreadsheetApp.getActiveSpreadsheet();
    const profSheet = ss.getSheetByName('PROFILES');
    const rows = profSheet.getDataRange().getValues();
    for (let i = 1; i < rows.length; i++) {
      if (String(rows[i][0]) === String(userId)) {
        if (dataObj.level) rows[i][1] = Number(dataObj.level);
        if (dataObj.cefr) rows[i][2] = String(dataObj.cefr);
        if (rows[i].length >= 14) {
          rows[i][12] = true;
          rows[i][13] = JSON.stringify(dataObj.scores || {});
        }
        profSheet.getRange(i + 1, 1, 1, rows[i].length).setValues([rows[i]]);
        return { ok: true };
      }
    }
    return { ok: false, error: 'PROFILE_NOT_FOUND' };
  } catch (err) {
    return errorResponse_('SAVE_PLACEMENT_ERROR', err);
  } finally {
    lock.releaseLock();
  }
}

function getCachedVocabulary_(ss) {
  const cache = CacheService.getScriptCache();
  const cached = cache.get('VOCAB_ALL');
  if (cached) {
    try { return JSON.parse(cached); } catch (e) {}
  }
  const items = readSheetObjects_(ss.getSheetByName('VOCABULARY'));
  try { cache.put('VOCAB_ALL', JSON.stringify(items), CACHE_TTL_SECONDS); } catch (e) {}
  return items;
}

function readSheetObjects_(sheet) {
  if (!sheet || sheet.getLastRow() <= 1) return [];
  const values = sheet.getDataRange().getValues();
  const headers = values[0];
  const out = [];
  for (let i = 1; i < values.length; i++) {
    const obj = {};
    for (let j = 0; j < headers.length; j++) {
      obj[headers[j]] = values[i][j];
    }
    out.push(obj);
  }
  return out;
}

function seedIfEmpty_(sheet, rows) {
  if (!sheet || sheet.getLastRow() > 1 || !rows.length) return;
  sheet.getRange(2, 1, rows.length, rows[0].length).setValues(rows);
}

function errorResponse_(code, err) {
  Logger.log(code + ': ' + (err && err.stack ? err.stack : err));
  return { ok: false, error: code, message: String(err) };
}

function getStarterVocabularyRows_() {
  return [
    ['w_cat', 'cat', 'חָתוּל', '/kæt/', '', '', 'phonics', 'alphabet_island', 1, 'The cat sits on the mat.', 'החתול יושב על השטיח.', '{"pos":"noun"}', true],
    ['w_sun', 'sun', 'שֶׁמֶשׁ', '/sʌn/', '', '', 'phonics', 'alphabet_island', 1, 'The sun is bright today.', 'השמש בהירה היום.', '{"pos":"noun"}', true],
    ['w_dog', 'dog', 'כֶּלֶב', '/dɔːɡ/', '', '', 'animals', 'animal_kingdom', 1, 'I have a friendly dog.', 'יש לי כלב ידידותי.', '{"pos":"noun"}', true],
    ['w_lion', 'lion', 'אַרְיֵה', '/ˈlaɪən/', '', '', 'animals', 'animal_kingdom', 1, 'The lion is strong.', 'האריה חזק.', '{"pos":"noun"}', true],
    ['w_elephant', 'elephant', 'פִּיל', '/ˈɛlɪfənt/', '', '', 'animals', 'animal_kingdom', 2, 'The elephant drinks water.', 'הפיל שותה מים.', '{"pos":"noun"}', true],
    ['w_bird', 'bird', 'צִפּוֹר', '/bɜːrd/', '', '', 'animals', 'animal_kingdom', 1, 'A blue bird can fly.', 'ציפור כחולה יכולה לעוף.', '{"pos":"noun"}', true],
    ['w_apple', 'apple', 'תַּפּוּחַ', '/ˈæpəl/', '', '', 'food', 'food_city', 1, 'I eat a sweet red apple.', 'אני אוכל תפוח אדום ומתוק.', '{"pos":"noun"}', true],
    ['w_banana', 'banana', 'בָּנָנָה', '/bəˈnænə/', '', '', 'food', 'food_city', 1, 'The monkey likes a yellow banana.', 'הקוף אוהב בננה צהובה.', '{"pos":"noun"}', true],
    ['w_icecream', 'ice cream', 'גְּלִידָה', '/ˈaɪs kriːm/', '', '', 'food', 'food_city', 1, 'I would like chocolate ice cream.', 'אני רוצה גלידת שוקולד.', '{"pos":"noun"}', true],
    ['w_water', 'water', 'מַיִם', '/ˈwɔːtər/', '', '', 'food', 'food_city', 1, 'Can I have some water, please?', 'אפשר לקבל קצת מים, בבקשה?', '{"pos":"noun"}', true],
    ['w_book', 'book', 'סֵפֶר', '/bʊk/', '', '', 'school', 'school_town', 1, 'I read an adventure book.', 'אני קורא ספר הרפתקאות.', '{"pos":"noun"}', true],
    ['w_friend', 'friend', 'חָבֵר', '/frɛnd/', '', '', 'school', 'school_town', 1, 'I play soccer with my friend.', 'אני משחק כדורגל עם חבר שלי.', '{"pos":"noun"}', true],
    ['w_rocket', 'rocket', 'טִיל חָלָל', '/ˈrɒkɪt/', '', '', 'space_tech', 'space_station', 1, 'The rocket flies to the moon.', 'טיל החלל טס אל הירח.', '{"pos":"noun"}', true],
    ['w_airplane', 'airplane', 'מָטוֹס', '/ˈɛərpleɪn/', '', '', 'travel', 'travel_world', 1, 'The red airplane flies above the clouds.', 'המטוס האדום טס מעל העננים.', '{"pos":"noun"}', true],
    ['w_passport', 'passport', 'דַּרְכּוֹן', '/ˈpæspɔːrt/', '', '', 'travel', 'travel_world', 2, 'Here is my passport, please.', 'הנה הדרכון שלי, בבקשה.', '{"pos":"noun"}', true],
    ['w_please', 'please', 'בְּבַקָּשָׁה', '/pliːz/', '', '', 'restaurant', 'food_city', 1, 'Small ice cream, please.', 'גלידה קטנה, בבקשה.', '{"pos":"expression"}', true],
  ];
}
