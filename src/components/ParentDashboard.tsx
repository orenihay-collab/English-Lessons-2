import React, { useEffect, useState } from 'react';
import {
  ArrowRight,
  BarChart3,
  BookPlus,
  Check,
  Copy,
  Download,
  FileCode2,
  FolderArchive,
  GitBranch,
  Settings2,
  FileText,
  RefreshCw,
} from 'lucide-react';
import {
  AppDatabaseState,
  ChildId,
  LanguageSupportMode,
  VocabularyItem,
  WorldZoneId,
} from '../types';
import { computeChildAnalytics } from '../engines/memoryEngine';
import { CATEGORIES } from '../data/curriculum';

interface ParentDashboardProps {
  db: AppDatabaseState;
  initialChild: ChildId;
  onUpdateProfile: (childId: ChildId, patch: Partial<AppDatabaseState['profiles'][ChildId]>) => void;
  onAddVocabulary: (word: VocabularyItem) => void;
  onResetChildProgress: (childId: ChildId) => void;
  onExit: () => void;
}

type ParentTab = 'analytics' | 'content' | 'settings' | 'gas_export';

export const ParentDashboard: React.FC<ParentDashboardProps> = ({
  db,
  initialChild,
  onUpdateProfile,
  onAddVocabulary,
  onResetChildProgress,
  onExit,
}) => {
  const [childId, setChildId] = useState<ChildId>(initialChild);
  const [tab, setTab] = useState<ParentTab>('analytics');
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  // Add vocabulary form
  const [newEn, setNewEn] = useState('');
  const [newHe, setNewHe] = useState('');
  const [newPhonetic, setNewPhonetic] = useState('');
  const [newSentence, setNewSentence] = useState('');
  const [newSentenceHe, setNewSentenceHe] = useState('');
  const [newCategory, setNewCategory] = useState('animals');
  const [newDifficulty, setNewDifficulty] = useState<1 | 2 | 3>(1);
  const [wordSavedNotice, setWordSavedNotice] = useState(false);

  // GAS downloadable file previews
  const [gasCode, setGasCode] = useState<string>('');
  const [indexHtmlCode, setIndexHtmlCode] = useState<string>('');
  const [mediaGsCode, setMediaGsCode] = useState<string>('');
  const [activeFilePreview, setActiveFilePreview] = useState<'gs' | 'html' | 'media'>('gs');

  useEffect(() => {
    if (tab !== 'gas_export') return;
    fetch('/gas/Code.gs')
      .then((r) => (r.ok ? r.text() : ''))
      .then((t) => setGasCode(t))
      .catch(() => {});
    fetch('/gas/Index.html')
      .then((r) => (r.ok ? r.text() : ''))
      .then((t) => setIndexHtmlCode(t))
      .catch(() => {});
    fetch('/gas/Media.gs')
      .then((r) => (r.ok ? r.text() : ''))
      .then((t) => setMediaGsCode(t))
      .catch(() => {});
  }, [tab]);

  const profile = db.profiles[childId];
  const analytics = computeChildAnalytics(db, childId);
  const childDaily = db.daily_activity.filter((d) => d.user_id === childId).slice(-7);
  const childLogs = db.answer_log.filter((l) => l.user_id === childId).slice(-8).reverse();

  const triggerDownload = (filename: string, content: string, mime = 'text/plain;charset=utf-8') => {
    const blob = new Blob([content], { type: mime });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const copyText = (key: string, text: string) => {
    navigator.clipboard.writeText(text).then(() => {
      setCopiedKey(key);
      setTimeout(() => setCopiedKey(null), 2000);
    });
  };

  const exportCsvProgress = () => {
    const rows = [
      ['word_id', 'english', 'hebrew', 'mastery_state', 'recognition', 'listening', 'speaking', 'spelling', 'sentence', 'next_review'].join(','),
      ...Object.values(db.word_progress[childId] || {}).map((p) => {
        const v = db.vocabulary.find((w) => w.word_id === p.word_id);
        return [
          p.word_id,
          `"${v?.english || ''}"`,
          `"${v?.hebrew || ''}"`,
          p.mastery_state,
          p.recognition_score,
          p.listening_score,
          p.speaking_score,
          p.spelling_score,
          p.sentence_score,
          p.next_review.slice(0, 10),
        ].join(',');
      }),
    ];
    triggerDownload(`english_adventure_${childId}_progress.csv`, '\uFEFF' + rows.join('\n'), 'text/csv;charset=utf-8');
  };

  const handleCreateWord = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newEn.trim() || !newHe.trim()) return;
    const cat = CATEGORIES.find((c) => c.category_id === newCategory);
    const worldId: WorldZoneId = cat?.world_id || 'school_town';
    const cleanId = `w_custom_${newEn.trim().toLowerCase().replace(/[^a-z0-9]/g, '_')}_${Date.now().toString().slice(-4)}`;

    onAddVocabulary({
      word_id: cleanId,
      english: newEn.trim(),
      hebrew: newHe.trim(),
      phonetic: newPhonetic.trim() || `/${newEn.trim().toLowerCase()}/`,
      category_id: newCategory,
      world_id: worldId,
      difficulty: newDifficulty,
      example_sentence: newSentence.trim() || `I know the word ${newEn.trim()}.`,
      example_translation: newSentenceHe.trim() || `אני מכיר את המילה ${newHe.trim()}.`,
      related_words: [cat?.name_en.toLowerCase() || 'english'],
      part_of_speech: 'noun',
      svg_key: 'spark',
      active: true,
    });
    setNewEn('');
    setNewHe('');
    setNewPhonetic('');
    setNewSentence('');
    setNewSentenceHe('');
    setWordSavedNotice(true);
    setTimeout(() => setWordSavedNotice(false), 2500);
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-slate-900">
      {/* Clean Professional Parent Header (Non-gamified per PRD 2.0 §10.10) */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-6">
          <div className="flex items-center gap-4 min-w-0">
            <button
              type="button"
              onClick={onExit}
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-slate-600 hover:text-slate-950 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <ArrowRight className="w-4 h-4" />
              <span>חזרה לאפליקציית הילדים</span>
            </button>
            <span className="text-slate-300 hidden sm:inline">|</span>
            <span className="text-base font-bold text-slate-900 whitespace-nowrap hidden sm:inline">
              לוח בקרה להורים · English Adventure
            </span>
          </div>

          {/* Child Profile Switcher */}
          <div className="flex items-center gap-1 p-1 rounded-lg bg-slate-100 border border-slate-200 shrink-0">
            {(['alon', 'eitan'] as ChildId[]).map((cid) => (
              <button
                key={cid}
                type="button"
                onClick={() => setChildId(cid)}
                className={`px-3.5 py-1.5 rounded-md text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                  childId === cid
                    ? 'bg-white text-slate-950 shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {db.profiles[cid].name_he} ({db.profiles[cid].grade_he})
              </button>
            ))}
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6 space-y-6">
        {/* Sub-navigation Tabs */}
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 pb-3">
          <div className="flex flex-wrap items-center gap-1.5">
            {([
              ['analytics', 'סקירה ודוח התקדמות', BarChart3],
              ['content', 'ניהול אוצר מילים', BookPlus],
              ['settings', 'הגדרות פרופיל', Settings2],
              ['gas_export', 'קבצי Google Sheets (GS / HTML / MEDIA)', FileCode2],
            ] as const).map(([key, label, Icon]) => (
              <button
                key={key}
                type="button"
                onClick={() => setTab(key)}
                className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                  tab === key
                    ? 'bg-slate-900 text-white'
                    : 'text-slate-600 hover:bg-slate-200/70 hover:text-slate-900'
                }`}
              >
                <Icon className="w-4 h-4" />
                <span>{label}</span>
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={exportCsvProgress}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-700 cursor-pointer whitespace-nowrap"
          >
            <Download className="w-3.5 h-3.5" />
            <span>ייצוא CSV של {profile.name_he}</span>
          </button>
        </div>

        {/* TAB 1: ANALYTICS & WEEKLY REPORT */}
        {tab === 'analytics' && (
          <div className="space-y-6">
            {/* KPI Overview Row */}
            <div className="grid grid-cols-2 lg:grid-cols-6 gap-4">
              {[
                { label: 'מילים שנחשפו', val: analytics.totalIntroduced, sub: `מתוך ${db.vocabulary.length}` },
                { label: 'בתהליך למידה', val: analytics.learningCount + analytics.familiarCount, sub: 'היכרות ומוכרות' },
                { label: 'בשליטה מלאה', val: analytics.masteredCount, sub: 'אחרי חזרה מרווחת' },
                { label: 'ממתינות לחזרה', val: analytics.dueTodayCount, sub: 'מתוזמן להיום' },
                { label: 'שימור ודיוק', val: `${analytics.retentionRate}%`, sub: 'ממוצע תשובות' },
                { label: 'זמן שבועי', val: `${analytics.weeklyMinutes} דק׳`, sub: '7 ימים אחרונים' },
              ].map((kpi) => (
                <div key={kpi.label} className="bg-white border border-slate-200 rounded-xl p-4">
                  <p className="text-xs font-medium text-slate-500">{kpi.label}</p>
                  <p className="font-metric text-2xl font-bold text-slate-900 mt-1">{kpi.val}</p>
                  <p className="text-[11px] text-slate-400 mt-0.5">{kpi.sub}</p>
                </div>
              ))}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* Skills Development Chart */}
              <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
                <div>
                  <h2 className="text-base font-bold text-slate-900">התפתחות 5 מיומנויות השפה</h2>
                  <p className="text-xs text-slate-500">
                    רמת התייחסות CEFR נוכחית: <strong className="font-en">{profile.cefr_reference}</strong>
                  </p>
                </div>
                <div className="space-y-3.5">
                  {([
                    ['האזנה (Listening)', analytics.skills.listening, 'bg-blue-600'],
                    ['קריאה וזיהוי (Reading)', analytics.skills.reading, 'bg-teal-600'],
                    ['דיבור והגייה (Speaking)', analytics.skills.speaking, 'bg-indigo-600'],
                    ['איות וכתיבה (Writing)', analytics.skills.writing, 'bg-amber-600'],
                    ['משפטים ושימוש (Grammar)', analytics.skills.grammar, 'bg-emerald-600'],
                  ] as const).map(([label, score, barColor]) => (
                    <div key={label} className="space-y-1">
                      <div className="flex items-center justify-between text-xs font-medium">
                        <span className="text-slate-700">{label}</span>
                        <span className="font-metric font-bold text-slate-900">{score}%</span>
                      </div>
                      <div className="h-2 rounded-full bg-slate-100 overflow-hidden">
                        <div style={{ width: `${Math.max(4, score)}%` }} className={`h-full rounded-full ${barColor}`} />
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Weekly Activity Bars */}
              <div className="bg-white border border-slate-200 rounded-xl p-6 flex flex-col justify-between">
                <div>
                  <h2 className="text-base font-bold text-slate-900">עקביות למידה שבועית</h2>
                  <p className="text-xs text-slate-500">פעילויות שהושלמו לפי תאריך</p>
                </div>

                <div className="flex items-end justify-between gap-2 h-44 pt-6">
                  {childDaily.map((d) => {
                    const heightPct = Math.min(100, Math.max(12, Math.round((d.activities_completed / 10) * 100)));
                    return (
                      <div key={d.date} className="flex-1 flex flex-col items-center gap-1.5 h-full justify-end">
                        <span className="font-metric text-[11px] font-semibold text-slate-600">
                          {d.activities_completed}
                        </span>
                        <div
                          style={{ height: `${heightPct}%` }}
                          className="w-full max-w-[34px] rounded-t-lg bg-slate-900"
                          title={`${d.date}: ${d.duration_min} דק׳, ${d.accuracy}% דיוק`}
                        />
                        <span className="font-metric text-[10px] text-slate-400">{d.date.slice(5)}</span>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Data-Driven Weekly Report & Recommendations (PRD 1.0 §5.6 & §9.4) */}
              <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
                <div className="flex items-center gap-2">
                  <FileText className="w-4 h-4 text-slate-700" />
                  <h2 className="text-base font-bold text-slate-900">דוח שבועי והמלצות מבוססות נתונים</h2>
                </div>
                <ul className="space-y-3 text-sm text-slate-700 leading-relaxed">
                  {analytics.recommendationsHe.map((rec, i) => (
                    <li key={i} className="pb-2.5 border-b border-slate-100 last:border-b-0 last:pb-0">
                      {rec}
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            {/* Recent Answer Log */}
            <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
              <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between">
                <h2 className="text-base font-bold text-slate-900">יומן פעילות ותשובות אחרונות</h2>
                <span className="text-xs text-slate-500">מבודד לחלוטין עבור {profile.name_he}</span>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-sm text-right">
                  <thead className="bg-slate-50 text-xs text-slate-500 border-b border-slate-200">
                    <tr>
                      <th className="py-3 px-4 font-semibold">מילה</th>
                      <th className="py-3 px-4 font-semibold">סוג פעילות</th>
                      <th className="py-3 px-4 font-semibold">תוצאה</th>
                      <th className="py-3 px-4 font-semibold">מעבר מצב זיכרון</th>
                      <th className="py-3 px-4 font-semibold">חזרה הבאה</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {childLogs.length === 0 ? (
                      <tr>
                        <td colSpan={5} className="py-6 text-center text-slate-400">
                          עדיין אין תשובות רשומות.
                        </td>
                      </tr>
                    ) : (
                      childLogs.map((log) => {
                        const word = db.vocabulary.find((v) => v.word_id === log.word_id);
                        return (
                          <tr key={log.event_id}>
                            <td className="py-3 px-4 font-en font-bold text-slate-900">
                              {word?.english || log.word_id} <span className="font-he font-normal text-slate-500">({word?.hebrew})</span>
                            </td>
                            <td className="py-3 px-4 font-en text-xs text-slate-600">{log.activity_type}</td>
                            <td className="py-3 px-4 font-semibold">
                              {log.is_correct ? (
                                <span className="text-emerald-700">נכון</span>
                              ) : (
                                <span className="text-amber-700">דורש חיזוק</span>
                              )}
                            </td>
                            <td className="py-3 px-4 font-metric text-xs text-slate-600">
                              {log.prev_state} → {log.new_state}
                            </td>
                            <td className="py-3 px-4 font-metric text-xs text-slate-500">
                              {log.next_review.slice(0, 10)}
                            </td>
                          </tr>
                        );
                      })
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* TAB 2: VOCABULARY CONTENT MANAGER */}
        {tab === 'content' && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <form onSubmit={handleCreateWord} className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
              <h2 className="text-base font-bold text-slate-900">הוספת מילה חדשה למאגר</h2>
              <div className="space-y-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">מילה באנגלית *</label>
                  <input
                    required
                    dir="ltr"
                    value={newEn}
                    onChange={(e) => setNewEn(e.target.value)}
                    placeholder="e.g. bicycle"
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 font-en text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">תרגום לעברית *</label>
                  <input
                    required
                    value={newHe}
                    onChange={(e) => setNewHe(e.target.value)}
                    placeholder="למשל: אוֹפַנַּיִם"
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
                  />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1">קטגוריה</label>
                    <select
                      value={newCategory}
                      onChange={(e) => setNewCategory(e.target.value)}
                      className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm bg-white"
                    >
                      {CATEGORIES.map((c) => (
                        <option key={c.category_id} value={c.category_id}>
                          {c.name_he}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1">רמת קושי</label>
                    <select
                      value={newDifficulty}
                      onChange={(e) => setNewDifficulty(Number(e.target.value) as 1 | 2 | 3)}
                      className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm bg-white"
                    >
                      <option value={1}>רמה 1 (בסיסי)</option>
                      <option value={2}>רמה 2 (מתפתח)</option>
                      <option value={3}>רמה 3 (מתקדם)</option>
                    </select>
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">תעתיק פונטי (אופציונלי)</label>
                  <input
                    dir="ltr"
                    value={newPhonetic}
                    onChange={(e) => setNewPhonetic(e.target.value)}
                    placeholder="/ˈbaɪsɪkəl/"
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 font-metric text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">משפט לדוגמה באנגלית</label>
                  <input
                    dir="ltr"
                    value={newSentence}
                    onChange={(e) => setNewSentence(e.target.value)}
                    placeholder="I ride my blue bicycle."
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 font-en text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">תרגום המשפט</label>
                  <input
                    value={newSentenceHe}
                    onChange={(e) => setNewSentenceHe(e.target.value)}
                    placeholder="אני רוכב על האופניים הכחולים שלי."
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
                  />
                </div>
              </div>
              <button
                type="submit"
                className="w-full py-2.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-white font-semibold text-sm cursor-pointer"
              >
                שמור מילה למאגר
              </button>
              {wordSavedNotice && (
                <p className="text-xs text-emerald-700 font-semibold">המילה נוספה בהצלחה וזמינה מיד בשיעורים!</p>
              )}
            </form>

            <div className="lg:col-span-2 bg-white border border-slate-200 rounded-xl overflow-hidden">
              <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between">
                <h2 className="text-base font-bold text-slate-900">מאגר המילים הפעיל ({db.vocabulary.length})</h2>
                <span className="text-xs text-slate-500">מבוקר לשונית · עברית + אנגלית + פונטיקה</span>
              </div>
              <div className="max-h-[480px] overflow-y-auto divide-y divide-slate-100">
                {db.vocabulary.map((w) => (
                  <div key={w.word_id} className="px-6 py-3 flex items-center justify-between gap-4 text-sm">
                    <div>
                      <span className="font-en font-bold text-slate-900">{w.english}</span>
                      <span className="text-slate-400 mx-2">·</span>
                      <span className="font-he text-slate-700">{w.hebrew}</span>
                      <span className="text-slate-400 mx-2">·</span>
                      <span className="font-metric text-xs text-slate-500">{w.phonetic}</span>
                    </div>
                    <span className="text-xs text-slate-500 whitespace-nowrap">רמה {w.difficulty}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* TAB 3: PROFILE & PEDAGOGY SETTINGS */}
        {tab === 'settings' && (
          <div className="max-w-2xl bg-white border border-slate-200 rounded-xl p-6 space-y-6">
            <div>
              <h2 className="text-base font-bold text-slate-900">התאמה אישית עבור {profile.name_he}</h2>
              <p className="text-xs text-slate-500 mt-0.5">שינויים אלה חלים אך ורק על הפרופיל של {profile.name_he}.</p>
            </div>

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-2">רמת תמיכה בעברית (Bilingual Mode)</label>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {([
                    ['hebrew_high', 'תמיכה גבוהה בעברית (מומלץ למתחילים)'],
                    ['hebrew_medium', 'תמיכה מאוזנת בעברית ואנגלית'],
                    ['english_immersion', 'חשיפה מוגברת לאנגלית'],
                    ['english_only', 'אנגלית מלאה (English Only)'],
                  ] as [LanguageSupportMode, string][]).map(([mode, label]) => (
                    <button
                      key={mode}
                      type="button"
                      onClick={() => onUpdateProfile(childId, { language_mode: mode })}
                      className={`text-right px-4 py-3 rounded-lg border text-xs font-semibold cursor-pointer ${
                        profile.language_mode === mode
                          ? 'bg-slate-900 text-white border-slate-900'
                          : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-50'
                      }`}
                    >
                      {label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-1">
                    יעד פעילויות יומי ({profile.daily_target})
                  </label>
                  <input
                    type="range"
                    min={4}
                    max={15}
                    value={profile.daily_target}
                    onChange={(e) => onUpdateProfile(childId, { daily_target: Number(e.target.value) })}
                    className="w-full"
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-1">
                    רמת ממשק וקושי (Level {profile.current_level})
                  </label>
                  <select
                    value={profile.current_level}
                    onChange={(e) => onUpdateProfile(childId, { current_level: Number(e.target.value) })}
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm bg-white"
                  >
                    <option value={1}>Level 1 — Beginner (Pre-A1)</option>
                    <option value={2}>Level 2 — Developing (A1)</option>
                    <option value={3}>Level 3 — Confident (A2)</option>
                    <option value={4}>Level 4 — Advanced (B1)</option>
                  </select>
                </div>
              </div>
            </div>

            <div className="pt-4 border-t border-slate-200 flex items-center justify-between gap-4">
              <div>
                <p className="text-sm font-semibold text-slate-800">איפוס התקדמות לפרופיל זה בלבד</p>
                <p className="text-xs text-slate-500">לא ישפיע על הפרופיל של הילד השני.</p>
              </div>
              <button
                type="button"
                onClick={() => onResetChildProgress(childId)}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg border border-rose-300 text-rose-700 hover:bg-rose-50 text-xs font-semibold cursor-pointer whitespace-nowrap"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                <span>אפס נתוני {profile.name_he}</span>
              </button>
            </div>
          </div>
        )}

        {/* TAB 4: GOOGLE SHEETS (GS + INDEX.HTML + MEDIA) & GITHUB DEPLOYMENT CENTER */}
        {tab === 'gas_export' && (
          <div className="space-y-6">
            <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                  <h2 className="text-lg font-bold text-slate-900">
                    חבילת פריסה מלאה ל-Google Sheets Apps Script + MEDIA + GitHub
                  </h2>
                  <p className="text-sm text-slate-600 mt-1">
                    כל שלושת הקבצים שביקשת מוכנים להורדה או העתקה ישירה ל-Google Apps Script ולגיבוי במאגר{' '}
                    <span className="font-metric text-slate-900 font-semibold">orenihay-collab/English-Lessons-2</span>.
                  </p>
                </div>
                <div className="flex items-center gap-2 text-xs text-slate-600 bg-slate-100 px-3 py-2 rounded-lg">
                  <GitBranch className="w-4 h-4 text-slate-800" />
                  <span className="font-metric">github.com/orenihay-collab/English-Lessons-2</span>
                </div>
              </div>

              {/* 3 Deliverable Download Cards */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-2">
                <div className="rounded-xl border border-slate-200 p-4 flex flex-col justify-between gap-3">
                  <div>
                    <p className="font-metric text-xs font-bold text-blue-700">1. Code.gs</p>
                    <h3 className="font-bold text-slate-900 mt-1">Google Apps Script Backend</h3>
                    <p className="text-xs text-slate-600 mt-1">
                      יוצר אוטומטית את כל 15 הגיליונות ב-Google Sheets, זורע את אלון ואיתן, מנהל Spaced Repetition, LockService, CacheService ותיקיות Drive MEDIA.
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => triggerDownload('Code.gs', gasCode)}
                      className="flex-1 inline-flex items-center justify-center gap-1.5 py-2 px-3 rounded-lg bg-slate-900 text-white text-xs font-semibold cursor-pointer"
                    >
                      <Download className="w-3.5 h-3.5" />
                      <span>הורד Code.gs</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => copyText('gs', gasCode)}
                      className="inline-flex items-center gap-1 py-2 px-3 rounded-lg border border-slate-300 text-slate-700 text-xs font-semibold cursor-pointer"
                    >
                      {copiedKey === 'gs' ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                      <span>{copiedKey === 'gs' ? 'הועתק' : 'העתק'}</span>
                    </button>
                  </div>
                </div>

                <div className="rounded-xl border border-slate-200 p-4 flex flex-col justify-between gap-3">
                  <div>
                    <p className="font-metric text-xs font-bold text-teal-700">2. Index.html</p>
                    <h3 className="font-bold text-slate-900 mt-1">האפליקציה המלאה והמונפשת ל-GAS</h3>
                    <p className="text-xs text-slate-600 mt-1">
                      קובץ HTML יחיד ועצמאי האורז את כל אפליקציית React המונפשת: מסלול 90 ימים, 310+ מילים, 4 משחקי ארקייד, 12 קטעי קריאה, 6 סיפורים, 6 סימולציות ומאמן הגייה למבטא עברי.
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => triggerDownload('Index.html', indexHtmlCode, 'text/html;charset=utf-8')}
                      className="flex-1 inline-flex items-center justify-center gap-1.5 py-2 px-3 rounded-lg bg-slate-900 text-white text-xs font-semibold cursor-pointer"
                    >
                      <Download className="w-3.5 h-3.5" />
                      <span>הורד Index.html</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => copyText('html', indexHtmlCode)}
                      className="inline-flex items-center gap-1 py-2 px-3 rounded-lg border border-slate-300 text-slate-700 text-xs font-semibold cursor-pointer"
                    >
                      {copiedKey === 'html' ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                      <span>{copiedKey === 'html' ? 'הועתק' : 'העתק'}</span>
                    </button>
                  </div>
                </div>

                <div className="rounded-xl border border-slate-200 p-4 flex flex-col justify-between gap-3">
                  <div>
                    <p className="font-metric text-xs font-bold text-amber-700">3. Media.gs</p>
                    <h3 className="font-bold text-slate-900 mt-1">ניהול מדיה וחיבור Google Drive</h3>
                    <p className="text-xs text-slate-600 mt-1">
                      קובץ <span className="font-metric">Media.gs</span> תקני ל-Apps Script הכולל את <span className="font-metric">MEDIA_MANIFEST</span> ופונקציות לטעינת תמונות מתיקיית <span className="font-metric">ENGLISH_ADVENTURE_MEDIA</span>.
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => triggerDownload('Media.gs', mediaGsCode, 'text/plain;charset=utf-8')}
                      className="flex-1 inline-flex items-center justify-center gap-1.5 py-2 px-3 rounded-lg bg-slate-900 text-white text-xs font-semibold cursor-pointer"
                    >
                      <FolderArchive className="w-3.5 h-3.5" />
                      <span>הורד Media.gs</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => copyText('media', mediaGsCode)}
                      className="inline-flex items-center gap-1 py-2 px-3 rounded-lg border border-slate-300 text-slate-700 text-xs font-semibold cursor-pointer"
                    >
                      {copiedKey === 'media' ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                      <span>{copiedKey === 'media' ? 'הועתק' : 'העתק'}</span>
                    </button>
                  </div>
                </div>
              </div>

              {/* Quick 4-step Deployment Guide */}
              <div className="rounded-xl bg-slate-50 border border-slate-200 p-4 text-xs text-slate-700 space-y-1.5">
                <p className="font-bold text-slate-900">הוראות התקנה מהירה ב-Google Sheets (3 דקות):</p>
                <p>1. פתחו Google Sheet חדש → תפריט <strong>Extensions → Apps Script</strong>.</p>
                <p>2. הדביקו את <strong>Code.gs</strong>, הוסיפו קובץ Script בשם <strong>Media</strong> (<span className="font-metric">Media.gs</span>) והוסיפו קובץ HTML בשם <strong>Index</strong> (<span className="font-metric">Index.html</span>).</p>
                <p>3. הריצו פעם אחת את הפונקציה <span className="font-metric font-bold">setupDatabaseAndMedia()</span> כדי ליצור את כל 15 הגיליונות ותיקיות ה-<strong>MEDIA</strong> ב-Google Drive.</p>
                <p>4. לחצו <strong>Deploy → New deployment → Web app</strong> (גישה: Anyone / Family) ופתחו את הקישור מהמחשב או מהטאבלט!</p>
              </div>
            </div>

            {/* Live Code Inspector */}
            <div className="bg-slate-950 text-slate-100 rounded-xl overflow-hidden border border-slate-800">
              <div className="px-4 py-2.5 bg-slate-900 border-b border-slate-800 flex items-center justify-between gap-4">
                <div className="flex items-center gap-2">
                  {([
                    ['gs', 'Code.gs'],
                    ['html', 'Index.html'],
                    ['media', 'Media.gs'],
                  ] as const).map(([k, label]) => (
                    <button
                      key={k}
                      type="button"
                      onClick={() => setActiveFilePreview(k)}
                      className={`px-3 py-1 rounded-md font-metric text-xs cursor-pointer ${
                        activeFilePreview === k ? 'bg-blue-600 text-white' : 'text-slate-400 hover:text-white'
                      }`}
                    >
                      {label}
                    </button>
                  ))}
                </div>
                <span className="font-metric text-[11px] text-slate-400">
                  {activeFilePreview === 'gs'
                    ? `${Math.round(gasCode.length / 1024)} KB · ${gasCode.split('\n').length} lines`
                    : activeFilePreview === 'html'
                    ? `${Math.round(indexHtmlCode.length / 1024)} KB (Full Single-File React Bundle)`
                    : `${Math.round(mediaGsCode.length / 1024)} KB · ${mediaGsCode.split('\n').length} lines`}
                </span>
              </div>
              <pre dir="ltr" className="p-4 text-xs font-metric overflow-x-auto max-h-96 leading-relaxed text-slate-200">
                {activeFilePreview === 'gs'
                  ? gasCode || 'Loading Code.gs...'
                  : activeFilePreview === 'html'
                  ? indexHtmlCode
                    ? indexHtmlCode.slice(0, 3500) +
                      (indexHtmlCode.length > 3500
                        ? '\n\n/* ... Full bundled Index.html ready via Download / Copy buttons above (' +
                          Math.round(indexHtmlCode.length / 1024) +
                          ' KB) ... */'
                        : '')
                    : 'Loading Index.html...'
                  : mediaGsCode || 'Loading Media.gs...'}
              </pre>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
