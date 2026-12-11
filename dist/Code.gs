// English Adventure v3.0.5 · build 20261211T1718
/**
 * ============================================================================
 * ENGLISH ADVENTURE 3.0 — Google Apps Script backend (Code.gs)
 * PRD 3.0 · local-first client with family-owned Google Sheets sync
 *
 * Principles:
 *  - Two fully separate child profiles (alon / eitan). No cross-child comparison.
 *  - Evidence-based progress: every answer is logged with its evidence kind
 *    (recognition / recall / use / speak) and stage transition.
 *  - Privacy: first names only, no parent code, full
 *    per-child export & deletion, every privacy action is audited.
 *  - Concurrency: LockService on all writes; batch reads/writes only.
 * ============================================================================
 */
var API_VERSION = '3.0.5';
var CHUNK = 45000; // safe below the 50,000-char cell limit
var CHILD_IDS = ['alon', 'eitan'];
var SCHEMAS = {
  CONFIG: ['key', 'value', 'updated_at'],
  PROFILES: ['user_id', 'name_he', 'grade', 'updated_at', 'xp', 'streak', 'missions', 'introduced', 'recognizes', 'recalls', 'uses', 'mastered', 'needs_review', 'listening', 'reading', 'speaking', 'writing', 'vocab', 'band'],
  STATE: ['user_id', 'updated_at', 'chunk_index', 'chunk_count', 'json_chunk'],
  EVENTS: ['event_id', 'user_id', 'timestamp', 'word_id', 'word_english', 'word_hebrew', 'world_id', 'activity_type', 'evidence_kind', 'is_correct', 'hints', 'response_time_ms', 'prev_stage', 'new_stage', 'next_review', 'answer'],
  MEDIA_LIBRARY: ['media_id', 'media_type', 'file_url', 'thumbnail_url', 'folder_path', 'license', 'note'],
  AUDIT: ['timestamp', 'action', 'user_id', 'detail']
};

function doGet() {
  return HtmlService.createHtmlOutputFromFile('Index')
    .setTitle('English Adventure 3.0 — הרפתקת האנגלית')
    .addMetaTag('viewport', 'width=device-width, initial-scale=1.0, viewport-fit=cover')
    .setXFrameOptionsMode(HtmlService.XFrameOptionsMode.ALLOWALL);
}

/** Run ONCE from the editor: creates sheets, config and the Drive MEDIA tree. */
function setupDatabaseAndMedia() {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  Object.keys(SCHEMAS).forEach(function (name) {
    var sh = ss.getSheetByName(name) || ss.insertSheet(name);
    if (sh.getLastRow() === 0) {
      var hd = SCHEMAS[name];
      sh.getRange(1, 1, 1, hd.length).setValues([hd]).setBackground('#1B1F4B').setFontColor('#FFFFFF').setFontWeight('bold');
      sh.setFrozenRows(1);
    }
  });
  var now = new Date().toISOString();
  var cfg = ss.getSheetByName('CONFIG');
  if (cfg.getLastRow() <= 1) {
    cfg.getRange(2, 1, 4, 3).setValues([
      ['app_name', 'English Adventure', now],
      ['api_version', API_VERSION, now],
      ['curriculum_days', '90', now],
      ['mastery_rule', 'recognition x2 -> independent recall -> new-context use -> delayed recall (7+ days)', now]
    ]);
  }
  var prof = ss.getSheetByName('PROFILES');
  if (prof.getLastRow() <= 1) {
    prof.getRange(2, 1, 2, 3).setValues([['alon', 'אלון', 'כיתה ד׳'], ['eitan', 'איתן', 'כיתה ב׳']]);
  }
  var media = typeof setupMediaFolders_ === 'function' ? setupMediaFolders_() : null;
  audit_('SETUP', '', 'api ' + API_VERSION);
  return { ok: true, apiVersion: API_VERSION, mediaRootUrl: media ? media.rootUrl : '' };
}

/* ======================= CLIENT API ======================= */

/** Returns both child snapshots (each child's data is stored and returned separately). */
function apiLoadAll() {
  try {
    var rows = readRows_('STATE'), out = {};
    CHILD_IDS.forEach(function (id) {
      var mine = rows.filter(function (r) { return String(r[0]) === id; });
      if (!mine.length) return;
      var latest = Math.max.apply(null, mine.map(function (r) { return Number(r[1]) || 0; }));
      var parts = mine.filter(function (r) { return Number(r[1]) === latest; }).sort(function (a, b) { return a[2] - b[2]; });
      out[id] = { updatedAt: latest, json: parts.map(function (r) { return String(r[4]); }).join('') };
    });
    return { ok: true, apiVersion: API_VERSION, children: out };
  } catch (e) { return err_('LOAD_ALL', e); }
}

/** Saves a child's full snapshot (chunked) and refreshes the readable PROFILES summary row. */
function apiSaveChildState(userId, json, updatedAt) {
  if (CHILD_IDS.indexOf(userId) < 0) return { ok: false, error: 'UNKNOWN_CHILD' };
  var lock = LockService.getScriptLock();
  try {
    lock.waitLock(15000);
    var ss = SpreadsheetApp.getActiveSpreadsheet(), sh = ss.getSheetByName('STATE');
    var data = sh.getDataRange().getValues(), keep = [data[0]];
    var current = 0;
    for (var i = 1; i < data.length; i++) {
      if (String(data[i][0]) === userId) current = Math.max(current, Number(data[i][1]) || 0);
      else keep.push(data[i]);
    }
    if (current > Number(updatedAt)) return { ok: true, skipped: 'remote_newer' };
    var chunks = [];
    for (var p = 0; p < json.length; p += CHUNK) chunks.push(json.slice(p, p + CHUNK));
    chunks.forEach(function (c, k) { keep.push([userId, Number(updatedAt), k, chunks.length, c]); });
    sh.clearContents();
    sh.getRange(1, 1, keep.length, 5).setValues(keep);
    sh.getRange(2, 5, Math.max(1, keep.length - 1), 1).setNumberFormat('@');
    writeSummary_(ss, userId, JSON.parse(json));
    return { ok: true, chunks: chunks.length };
  } catch (e) { return err_('SAVE_STATE', e); }
  finally { lock.releaseLock(); }
}

/** Appends answer events, de-duplicated by event_id (offline queue safe). */
function apiLogEvents(eventsJson) {
  var lock = LockService.getScriptLock();
  try {
    lock.waitLock(15000);
    var events = JSON.parse(eventsJson || '[]');
    if (!events.length) return { ok: true, added: 0 };
    var sh = SpreadsheetApp.getActiveSpreadsheet().getSheetByName('EVENTS');
    var seen = {};
    if (sh.getLastRow() > 1) sh.getRange(2, 1, sh.getLastRow() - 1, 1).getValues().forEach(function (r) { seen[r[0]] = 1; });
    var rows = [];
    events.forEach(function (e) {
      if (!e || !e.event_id || seen[e.event_id] || CHILD_IDS.indexOf(e.user_id) < 0) return;
      seen[e.event_id] = 1;
      rows.push([e.event_id, e.user_id, e.timestamp, e.word_id, e.word_english, e.word_hebrew, e.world_id, e.activity_type, e.evidence_kind, !!e.is_correct, e.hints || 0, e.response_time_ms || 0, e.prev_stage, e.new_stage, e.next_review, String(e.answer || '').slice(0, 60)]);
    });
    if (rows.length) sh.getRange(sh.getLastRow() + 1, 1, rows.length, rows[0].length).setValues(rows);
    return { ok: true, added: rows.length };
  } catch (e) { return err_('LOG_EVENTS', e); }
  finally { lock.releaseLock(); }
}

/** Full deletion of one child's data (state + events + summary). */
function apiDeleteChildData(userId) {
  if (CHILD_IDS.indexOf(userId) < 0) return { ok: false, error: 'UNKNOWN_CHILD' };
  var lock = LockService.getScriptLock();
  try {
    lock.waitLock(20000);
    var ss = SpreadsheetApp.getActiveSpreadsheet(), removed = 0;
    ['STATE', 'EVENTS'].forEach(function (name) {
      var sh = ss.getSheetByName(name), data = sh.getDataRange().getValues(), col = name === 'STATE' ? 0 : 1;
      var keep = data.filter(function (r, i) { return i === 0 || String(r[col]) !== userId; });
      removed += data.length - keep.length;
      sh.clearContents();
      sh.getRange(1, 1, keep.length, keep[0].length).setValues(keep);
    });
    var prof = ss.getSheetByName('PROFILES'), pd = prof.getDataRange().getValues();
    for (var i = 1; i < pd.length; i++) if (String(pd[i][0]) === userId) prof.getRange(i + 1, 4, 1, pd[0].length - 3).clearContent();
    audit_('CHILD_DATA_DELETED', userId, removed + ' rows');
    return { ok: true, removed: removed };
  } catch (e) { return err_('DELETE_CHILD', e); }
  finally { lock.releaseLock(); }
}

/* ======================= INTERNAL ======================= */
function writeSummary_(ss, id, s) {
  var st = [0, 0, 0, 0, 0, 0], review = 0, recalls = 0, uses = 0;
  Object.keys(s.words || {}).forEach(function (k) {
    var w = s.words[k]; st[w.st] = (st[w.st] || 0) + 1;
    if (w.review) review++; if (w.ev && w.ev.firstRecall) recalls++; if (w.ev && w.ev.use) uses++;
  });
  var k = s.skills || {}, avg = Math.round(((k.listening || 0) + (k.reading || 0) + (k.speaking || 0) + (k.writing || 0) + (k.vocab || 0)) / 5);
  var band = avg < 950 ? 'Pre-A1' : avg < 1150 ? 'A1' : avg < 1350 ? 'A2' : 'B1';
  var introduced = st[1] + st[2] + st[3] + st[4] + st[5];
  var row = [id, s.nameHe, s.grade, new Date(Number(s.updatedAt)).toISOString(), s.xp, s.streak, s.missions, introduced, st[2] + st[3] + st[4] + st[5], recalls, uses, st[5], review, k.listening, k.reading, k.speaking, k.writing, k.vocab, band];
  var sh = ss.getSheetByName('PROFILES'), data = sh.getDataRange().getValues();
  for (var i = 1; i < data.length; i++) if (String(data[i][0]) === id) { sh.getRange(i + 1, 1, 1, row.length).setValues([row]); return; }
  sh.appendRow(row);
}
function sha_(t) {
  return Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, t, Utilities.Charset.UTF_8)
    .map(function (b) { return ('0' + (b & 255).toString(16)).slice(-2); }).join('');
}
function readRows_(name) {
  var sh = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(name);
  if (!sh || sh.getLastRow() <= 1) return [];
  return sh.getRange(2, 1, sh.getLastRow() - 1, sh.getLastColumn()).getValues();
}
function audit_(action, userId, detail) {
  try { var sh = SpreadsheetApp.getActiveSpreadsheet().getSheetByName('AUDIT'); if (sh) sh.appendRow([new Date().toISOString(), action, userId, detail]); } catch (e) {}
}
function err_(code, e) { Logger.log(code + ': ' + (e && e.stack ? e.stack : e)); return { ok: false, error: code, message: String(e) }; }
