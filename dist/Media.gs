// English Adventure v3.0.7 · build 20261211T1732
/**
 * ============================================================================
 * ENGLISH ADVENTURE 3.0 — Media registry & Google Drive asset helper (Media.gs)
 * The app ships with an original built-in vector illustration library, so it
 * works with zero uploads. Optional family artwork uploaded to Drive overrides:
 *   avatar_alon, avatar_eitan  (child avatars)
 *   world_map                  (home map background)
 *   world_animal_kingdom, world_food_city, world_<id>  (world screen scenes)
 *   navi                       (companion picture on the entry screen)
 *   Matched by file base-name, any image type, in any sub-folder.
 * ============================================================================
 */
var MEDIA_ROOT = 'ENGLISH_ADVENTURE_MEDIA';
var MEDIA_FOLDERS = ['avatars', 'worlds', 'characters', 'backgrounds', 'stories', 'vocabulary', 'audio/pronunciation', 'achievements', 'UI'];

/** Creates the Drive folder tree (called by setupDatabaseAndMedia). */
function setupMediaFolders_() {
  var root = getOrCreateMediaRootFolder_(), rows = [];
  MEDIA_FOLDERS.forEach(function (path) {
    var cur = root;
    path.split('/').forEach(function (part) { var it = cur.getFoldersByName(part); cur = it.hasNext() ? it.next() : cur.createFolder(part); });
    rows.push(['folder_' + path.replace(/\//g, '_'), 'drive_folder', cur.getUrl(), '', path, 'Family private', 'Upload files here']);
  });
  var sh = SpreadsheetApp.getActiveSpreadsheet().getSheetByName('MEDIA_LIBRARY');
  if (sh && sh.getLastRow() <= 1 && rows.length) sh.getRange(2, 1, rows.length, 7).setValues(rows);
  return { rootId: root.getId(), rootUrl: root.getUrl() };
}

/** Client: map of file base-name -> embeddable thumbnail URL. Cached 10 minutes. */
function apiGetMediaDriveUrls() {
  try {
    var cache = CacheService.getScriptCache(), hit = cache.get('MEDIA_URLS');
    if (hit) return { ok: true, mediaUrls: JSON.parse(hit) };
    var map = {};
    scanMediaFolderRecursive_(getOrCreateMediaRootFolder_(), '', map);
    var slim = {};
    Object.keys(map).forEach(function (k) { if (/^image\//.test(map[k].mimeType)) slim[k] = { thumbnailUrl: map[k].thumbnailUrl }; });
    try { cache.put('MEDIA_URLS', JSON.stringify(slim), 600); } catch (e) {}
    return { ok: true, mediaUrls: slim };
  } catch (e) { return { ok: false, error: 'MEDIA_SCAN_ERROR', message: String(e) }; }
}

/** Optional: run from the editor after uploading files to index them in MEDIA_LIBRARY. */
function syncMediaFilesToSheet() {
  var sh = SpreadsheetApp.getActiveSpreadsheet().getSheetByName('MEDIA_LIBRARY');
  if (!sh) throw new Error('Run setupDatabaseAndMedia() first.');
  var map = {}; scanMediaFolderRecursive_(getOrCreateMediaRootFolder_(), '', map);
  var have = {}; sh.getDataRange().getValues().forEach(function (r) { have[r[0]] = 1; });
  var rows = Object.keys(map).filter(function (k) { return !have[k]; }).map(function (k) { var m = map[k]; return [k, m.mimeType, m.fileUrl, m.thumbnailUrl, m.folderPath, 'Family private', MEDIA_ROOT]; });
  if (rows.length) sh.getRange(sh.getLastRow() + 1, 1, rows.length, 7).setValues(rows);
  CacheService.getScriptCache().remove('MEDIA_URLS');
  return { ok: true, added: rows.length };
}

function getOrCreateMediaRootFolder_() {
  var props = PropertiesService.getScriptProperties(), id = props.getProperty('MEDIA_ROOT_FOLDER_ID');
  if (id) { try { return DriveApp.getFolderById(id); } catch (e) {} }
  var it = DriveApp.getFoldersByName(MEDIA_ROOT), f = it.hasNext() ? it.next() : DriveApp.createFolder(MEDIA_ROOT);
  props.setProperty('MEDIA_ROOT_FOLDER_ID', f.getId());
  return f;
}

function scanMediaFolderRecursive_(folder, prefix, out) {
  var files = folder.getFiles();
  while (files.hasNext()) {
    var f = files.next(), id = f.getId();
    out[f.getName().replace(/\.[^.]+$/, '')] = { fileId: id, mimeType: f.getMimeType(), folderPath: prefix || '/', fileUrl: f.getUrl(), thumbnailUrl: 'https://drive.google.com/thumbnail?id=' + id + '&sz=w1600' };
  }
  var subs = folder.getFolders();
  while (subs.hasNext()) { var s = subs.next(); scanMediaFolderRecursive_(s, prefix ? prefix + '/' + s.getName() : s.getName(), out); }
}
