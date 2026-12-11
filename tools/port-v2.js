// Ports the v2 (English-Lessons-2 / main) curriculum into v3 as src/js/content.js
// Usage: node tools/port-v2.js <path-to-v2data.json>
// v2data.json is produced by bundling src/data/{curriculum,expandedCurriculum,ninetyDayBank}.ts (see docs).
const fs = require('fs'), path = require('path');
const D = JSON.parse(fs.readFileSync(process.argv[2], 'utf8'));
const strip = t => String(t || '').replace(/[֑-ׇ]/g, '');
const CAT = { phonics: 'phonics', animals: 'animals', nature: 'nature', food: 'food', restaurant: 'restaurant', school: 'school', family_home: 'family', space_tech: 'space', travel: 'travel', everyday: 'phrases' };
const COLORS = { red: '#ef4444', blue: '#3b82f6', green: '#22c55e', yellow: '#facc15', orange: '#f97316', purple: '#a855f7', pink: '#ec4899', brown: '#92400e', black: '#111827', white: '#f8fafc', gray: '#9ca3af', grey: '#9ca3af' };
const NUM = { one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9, ten: 10, eleven: 11, twelve: 12, twenty: 20, hundred: 100 };
function cat(v) {
  if (v.category_id === 'colors_numbers') return /^number_/.test(v.svg_key) || NUM[v.english.toLowerCase()] ? 'numbers' : 'colors';
  if (v.category_id === 'emotions_actions') return v.part_of_speech === 'verb' ? 'actions' : 'feelings';
  return CAT[v.category_id] || 'phrases';
}
function art(v) {
  const k = String(v.svg_key || '');
  if (/^color_/.test(k)) return 'color:' + (COLORS[k.slice(6)] || '#94a3b8');
  if (/^number_/.test(k)) return 'num:' + (NUM[k.slice(7)] || k.slice(7));
  return k;
}
const POS = { noun: 'n', verb: 'v', adjective: 'a', phrase: 'p', adverb: 'a', preposition: 'p', pronoun: 'n', number: 'n' };
const seen = new Set(), vocab = [];
for (const v of [...D.INITIAL_VOCABULARY]) {
  const key = v.english.toLowerCase().trim(); if (seen.has(key)) continue; seen.add(key);
  vocab.push({ en: v.english, he: strip(v.hebrew), heN: v.hebrew, ipa: v.phonetic || '', cat: cat(v), world: v.world_id, d: v.difficulty || 1, pos: POS[v.part_of_speech] || 'n', art: art(v), ex: v.example_sentence || '', exHe: strip(v.example_translation), related: v.related_words || [], plural: v.plural || '', pattern: v.phonics_pattern || '' });
}
const wid = en => 'w_' + String(en).toLowerCase().replace(/[^a-z]+/g, '_');
const v2id = {}; D.INITIAL_VOCABULARY.forEach(v => { v2id[v.word_id] = wid(v.english); });
const mapIds = ids => (ids || []).map(i => v2id[i] || i).filter(Boolean);

const stories = [];
for (const p of D.ALL_READING_PASSAGES) {
  stories.push({ id: 'v2_' + p.passage_id, world: p.world_id, level: p.level || 1, cefr: p.cefr, kind: 'reading', en: p.title_en, he: p.title_he,
    words: (p.key_words || []).map(k => wid(String(k.en).split(' ').pop())),
    keyWords: (p.key_words || []).map(k => ({ en: k.en, he: strip(k.he) })),
    lines: p.paragraphs_en.map((t, i) => ({ en: t, he: strip(p.paragraphs_he[i] || '') })),
    q: (p.questions || []).map(q => ({ en: q.question_en, he: strip(q.question_he), a: q.options.map(o => o.text_en), ok: Math.max(0, q.options.findIndex(o => o.correct)), why: strip(q.explanation_he || '') })) });
}
for (const s of D.INTERACTIVE_STORIES) {
  const lines = [];
  s.scenes.forEach(sc => {
    lines.push({ en: sc.english_text, he: strip(sc.hebrew_text), speaker: sc.speaker || '' });
    if (sc.choices && sc.choices.length) lines.push({ en: sc.choice_prompt_en || 'What should we do?', he: strip(sc.choice_prompt_he || ''), choices: sc.choices.map(c => ({ en: c.label_en, he: strip(c.label_he), reEn: c.reaction_en, reHe: strip(c.reaction_he) })) });
  });
  const tw = mapIds(s.target_words);
  stories.push({ id: 'v2_' + s.story_id, world: s.world_id, level: s.difficulty || 1, kind: 'adventure', en: s.title_en, he: s.title_he, words: tw, lines, q: [] });
}
const dialogs = D.REAL_LIFE_SIMULATIONS.filter(s => s.sim_id !== 'sim_ice_cream').map(s => ({
  id: 'v2_' + s.sim_id, world: s.world_id, en: s.title_en, he: s.title_he, place: s.location_en, placeHe: s.location_he, level: s.difficulty || 1,
  npc: (s.steps[0] || {}).npc_name || '', npcHe: (s.steps[0] || {}).npc_role_he || '', words: mapIds(s.essential_words),
  steps: s.steps.map(st => ({ npc: st.npc_line_en, npcHe: strip(st.npc_line_he), goal: strip(st.objective_he), who: st.npc_name, opts: st.options.map(o => ({ en: o.reply_en, he: strip(o.reply_he), ok: o.is_best ? 1 : 0, fb: o.feedback_en || '', fbHe: strip(o.feedback_he || '') })) }))
}));
const SK = { vocabulary: 'vocab', listening: 'listening', reading: 'reading', speaking: 'speaking', grammar: 'writing' };
const placement = D.PLACEMENT_QUESTIONS.map(q => ({ id: q.id, skill: SK[q.skill] || 'vocab', srcSkill: q.skill, d: q.difficulty, en: q.prompt_en, he: strip(q.prompt_he), audio: q.audio_en || '', a: (q.options || []).map(o => ({ en: o.text_en, he: strip(o.text_he) })), ok: Math.max(0, (q.options || []).findIndex(o => o.correct)), say: q.speaking_target || '', why: strip(q.explanation_he || '') }));
const missions = D.NINETY_DAY_MISSIONS.map(m => ({ day: m.day, world: m.world_id, en: m.title_en, he: strip(m.title_he), focus: strip(m.focus_he), words: mapIds(m.word_ids), tip: strip(m.tip_he) }));

// v2 data always lists the correct option first; rotate options deterministically so position gives nothing away.
function rot(q, n) { if (!q.a || q.a.length < 2) return q; const k = n % q.a.length; q.a = q.a.slice(k).concat(q.a.slice(0, k)); q.ok = (q.ok - k + q.a.length) % q.a.length; return q; }
let rc = 0; stories.forEach(st => st.q.forEach(q => rot(q, ++rc))); placement.forEach(q => rot(q, ++rc));
const J = x => JSON.stringify(x, null, 1);
const out = `/* English Adventure — curriculum content ported from v2 (English-Lessons-2 main branch).
 * GENERATED by tools/port-v2.js — edit the source data and re-run instead of editing by hand.
 * ${vocab.length} words (with nikud + IPA), ${stories.length} stories/reading passages, ${dialogs.length} dialogs,
 * ${placement.length} placement questions, ${missions.length} daily missions. */
(function(){
var V2_VOCAB = ${J(vocab)};
var V2_STORIES = ${J(stories)};
var V2_DIALOGS = ${J(dialogs)};
EA.PLACEMENT = ${J(placement)};
EA.MISSIONS90 = ${J(missions)};

/* ---- merge into the v3 content model ---- */
var byEn = {}; EA.VOCAB.forEach(function(w){ byEn[w.en.toLowerCase()] = w; });
var added = 0, enriched = 0;
V2_VOCAB.forEach(function(v){
  var ex = byEn[v.en.toLowerCase()];
  if (ex) {
    ex.heN = v.heN; ex.ipa = ex.ipa || v.ipa; ex.related = v.related; ex.plural = v.plural; ex.pattern = v.pattern;
    if (!ex.ex && v.ex) { ex.ex = v.ex; ex.exHe = v.exHe; }
    enriched++; return;
  }
  var a = v.art;
  if (a && !/^(color|num|letter|face):/.test(a) && !(EA.hasArt && EA.hasArt(a))) a = '';
  var w = { id: 'w_' + v.en.toLowerCase().replace(/[^a-z]+/g, '_'), en: v.en, he: v.he, heN: v.heN, ipa: v.ipa, cat: v.cat, d: v.d, pos: v.pos, art: a, ex: v.ex, exHe: v.exHe, world: v.world || EA.CAT_WORLD[v.cat], related: v.related, plural: v.plural, pattern: v.pattern, src: 'v2' };
  if (EA.WORD[w.id]) return;
  EA.VOCAB.push(w); EA.WORD[w.id] = w; byEn[w.en.toLowerCase()] = w; added++;
});
V2_STORIES.forEach(function(s){
  s.words = (s.words || []).filter(function(id){ return EA.WORD[id]; });
  if (!s.q.length) {
    var pool = s.words.slice(0, 3);
    pool.forEach(function(id){
      var w = EA.WORD[id], others = EA.VOCAB.filter(function(x){ return x.cat === w.cat && x.id !== id; }).slice(0, 2);
      if (others.length < 2) return;
      var a = [w.en, others[0].en, others[1].en], ok = 0, r = (s.id.length + id.length) % 3;
      var t = a[0]; a[0] = a[r]; a[r] = t; ok = r;
      s.q.push({ en: 'Which word was in the story?', he: 'איזו מילה הופיעה בסיפור?', a: a, ok: ok });
    });
  }
  if (!EA.STORIES.some(function(x){ return x.id === s.id; })) EA.STORIES.push(s);
});
V2_DIALOGS.forEach(function(d){
  d.words = (d.words || []).filter(function(id){ return EA.WORD[id]; });
  if (!EA.DIALOGS.some(function(x){ return x.id === d.id; })) EA.DIALOGS.push(d);
});
EA.CONTENT_STATS = { vocab: EA.VOCAB.length, added: added, enriched: enriched, stories: EA.STORIES.length, dialogs: EA.DIALOGS.length, placement: EA.PLACEMENT.length, missions: EA.MISSIONS90.length };
})();
`;
fs.writeFileSync(path.join(__dirname, '..', 'src', 'js', 'content.js'), out);
console.log('content.js:', vocab.length, 'words,', stories.length, 'stories,', dialogs.length, 'dialogs,', placement.length, 'placement,', missions.length, 'missions,', out.split('\n').length, 'lines');
