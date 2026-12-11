/**
 * ============================================================================
 * ENGLISH ADVENTURE — Media Registry & Google Drive Asset Helper (Media.gs)
 * Version: 1.0.0
 * Repository: https://github.com/orenihay-collab/English-Lessons-2
 *
 * IMPORTANT:
 * Paste this file into Google Apps Script as "Media.gs".
 * (Do NOT paste raw JSON into a .gs file — Google Apps Script requires valid JS.)
 * ============================================================================
 */

const MEDIA_MANIFEST = {
  project: 'English Adventure',
  version: '1.0.0',
  repository: 'https://github.com/orenihay-collab/English-Lessons-2',
  googleDriveRootFolder: 'ENGLISH_ADVENTURE_MEDIA',
  folderStructure: [
    'MEDIA/characters/',
    'MEDIA/avatars/',
    'MEDIA/backgrounds/',
    'MEDIA/worlds/',
    'MEDIA/vocabulary/animals/',
    'MEDIA/vocabulary/food/',
    'MEDIA/vocabulary/transport/',
    'MEDIA/vocabulary/school/',
    'MEDIA/vocabulary/emotions/',
    'MEDIA/vocabulary/objects/',
    'MEDIA/audio/pronunciation/',
    'MEDIA/audio/sfx/',
    'MEDIA/stories/',
    'MEDIA/animations/',
    'MEDIA/achievements/',
    'MEDIA/UI/',
  ],
  generatedAssets: [
    {
      media_id: 'world_adventure_map',
      media_type: 'image/jpeg',
      workspace_path: 'src/assets/images/world_adventure_map_1796486628807.jpg',
      drive_target_folder: 'MEDIA/worlds/',
      aspect_ratio: '16:9',
      usage: 'Interactive 3D stylized archipelago map with 6 islands',
      license: 'Original Generated Asset — Private Family Use',
    },
    {
      media_id: 'avatar_alon',
      media_type: 'image/jpeg',
      workspace_path: 'src/assets/images/avatar_alon_1796486628766.jpg',
      drive_target_folder: 'MEDIA/avatars/',
      aspect_ratio: '1:1',
      usage: 'Alon (Grade 4) independent profile portrait',
      license: 'Original Generated Asset — Private Family Use',
    },
    {
      media_id: 'avatar_eitan',
      media_type: 'image/jpeg',
      workspace_path: 'src/assets/images/avatar_eitan_1796486632324.jpg',
      drive_target_folder: 'MEDIA/avatars/',
      aspect_ratio: '1:1',
      usage: 'Eitan (Grade 2) independent profile portrait',
      license: 'Original Generated Asset — Private Family Use',
    },
    {
      media_id: 'companion_owl_navi',
      media_type: 'image/jpeg',
      workspace_path: 'src/assets/images/companion_owl_navi_1796486632849.jpg',
      drive_target_folder: 'MEDIA/characters/',
      aspect_ratio: '1:1',
      usage: 'Navi the Adventure Owl — 10-state interactive companion',
      license: 'Original Generated Asset — Private Family Use',
    },
    {
      media_id: 'scene_food_city',
      media_type: 'image/jpeg',
      workspace_path: 'src/assets/images/scene_food_city_1796486633085.jpg',
      drive_target_folder: 'MEDIA/backgrounds/',
      aspect_ratio: '16:9',
      usage: 'Food City Gelateria & Supermarket real-life simulation backdrop',
      license: 'Original Generated Asset — Private Family Use',
    },
    {
      media_id: 'scene_animal_kingdom',
      media_type: 'image/jpeg',
      workspace_path: 'src/assets/images/scene_animal_kingdom_1796486633441.jpg',
      drive_target_folder: 'MEDIA/stories/',
      aspect_ratio: '16:9',
      usage: 'Animal Kingdom interactive story & sanctuary meadow scene',
      license: 'Original Generated Asset — Private Family Use',
    },
  ],
  svgLibrary: {
    source: 'src/components/VocabIllustration.tsx',
    targetFolder: 'MEDIA/vocabulary/',
    count: 32,
    note: 'Scalable 8K-ready vector illustrations for all vocabulary categories with zero emoji substitutions.',
  },
  soundLibrary: {
    engine: 'src/engines/soundEngine.ts',
    technology: 'Web Audio API procedural sound synthesis (zero external MP3 failures)',
    soundIds: [
      'ui_hover',
      'ui_click',
      'ui_open',
      'ui_close',
      'drag_pickup',
      'drag_hover',
      'drag_drop',
      'answer_correct',
      'answer_wrong',
      'hint',
      'word_reveal',
      'lesson_complete',
      'achievement',
      'world_unlock',
      'transition',
      'notification',
    ],
  },
};

/**
 * Returns the Media Manifest + Google Drive root folder info to Index.html
 */
function apiGetMediaManifest() {
  try {
    const rootFolder = getOrCreateMediaRootFolder_();
    return {
      ok: true,
      manifest: MEDIA_MANIFEST,
      driveRootId: rootFolder.getId(),
      driveRootUrl: rootFolder.getUrl(),
    };
  } catch (err) {
    return { ok: false, error: 'MEDIA_MANIFEST_ERROR', message: String(err) };
  }
}

/**
 * Scans ENGLISH_ADVENTURE_MEDIA in Google Drive and returns embeddable image URLs
 * keyed by filename (without extension), so uploaded artwork loads in Index.html.
 */
function apiGetMediaDriveUrls() {
  try {
    const rootFolder = getOrCreateMediaRootFolder_();
    const urlMap = {};
    scanMediaFolderRecursive_(rootFolder, '', urlMap);
    return { ok: true, mediaUrls: urlMap };
  } catch (err) {
    return { ok: false, error: 'MEDIA_SCAN_ERROR', message: String(err) };
  }
}

/**
 * Optional utility: Run from Apps Script Editor after uploading images to Drive.
 * Indexes all uploaded files in ENGLISH_ADVENTURE_MEDIA into the MEDIA_LIBRARY sheet.
 */
function syncMediaFilesToSheet() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const sheet = ss.getSheetByName('MEDIA_LIBRARY');
  if (!sheet) {
    throw new Error('MEDIA_LIBRARY sheet not found. Run setupDatabaseAndMedia() first.');
  }

  const rootFolder = getOrCreateMediaRootFolder_();
  const urlMap = {};
  scanMediaFolderRecursive_(rootFolder, '', urlMap);

  const existingIds = {};
  const existingData = sheet.getDataRange().getValues();
  for (let i = 1; i < existingData.length; i++) {
    existingIds[String(existingData[i][0])] = true;
  }

  const newRows = [];
  Object.keys(urlMap).forEach(function (key) {
    const item = urlMap[key];
    if (existingIds[key]) return;
    newRows.push([
      key,
      item.mimeType,
      item.fileUrl,
      item.thumbnailUrl,
      item.folderPath,
      'Original / Family Private',
      'ENGLISH_ADVENTURE_MEDIA',
    ]);
  });

  if (newRows.length > 0) {
    sheet.getRange(sheet.getLastRow() + 1, 1, newRows.length, 7).setValues(newRows);
  }

  Logger.log('Synced ' + newRows.length + ' new media files to MEDIA_LIBRARY.');
  return { ok: true, added: newRows.length };
}

function getOrCreateMediaRootFolder_() {
  const props = PropertiesService.getScriptProperties();
  const savedRootId = props.getProperty('MEDIA_ROOT_FOLDER_ID');
  if (savedRootId) {
    try {
      return DriveApp.getFolderById(savedRootId);
    } catch (e) {}
  }
  const iter = DriveApp.getFoldersByName(MEDIA_MANIFEST.googleDriveRootFolder);
  const folder = iter.hasNext()
    ? iter.next()
    : DriveApp.createFolder(MEDIA_MANIFEST.googleDriveRootFolder);
  props.setProperty('MEDIA_ROOT_FOLDER_ID', folder.getId());
  return folder;
}

function scanMediaFolderRecursive_(folder, prefix, outMap) {
  const files = folder.getFiles();
  while (files.hasNext()) {
    const file = files.next();
    const id = file.getId();
    const name = file.getName();
    const baseKey = name.replace(/\.[^.]+$/, '');
    outMap[baseKey] = {
      fileId: id,
      name: name,
      mimeType: file.getMimeType(),
      folderPath: prefix || '/',
      fileUrl: file.getUrl(),
      thumbnailUrl: 'https://drive.google.com/thumbnail?id=' + id + '&sz=w1600',
    };
  }

  const subFolders = folder.getFolders();
  while (subFolders.hasNext()) {
    const sub = subFolders.next();
    const nextPrefix = prefix ? prefix + '/' + sub.getName() : sub.getName();
    scanMediaFolderRecursive_(sub, nextPrefix, outMap);
  }
}
