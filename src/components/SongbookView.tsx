import React, { useMemo, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  BookOpen,
  Check,
  ChevronDown,
  ChevronUp,
  Copy,
  ExternalLink,
  ListMusic,
  Music,
  Play,
  Plus,
  Search,
  Share2,
  Trash2,
} from 'lucide-react';
import { Capacitor } from '@capacitor/core';
import { AppLauncher } from '@capacitor/app-launcher';
import { formatSongLanguage, type Dictionary } from '../i18n';
import type { Language, SetlistItem, SongLanguage, WorshipSong } from '../types';
import { getVideoLinkMeta } from '../utils/videoLinks';

interface Props {
  lang: Language;
  t: Dictionary;
  songs: WorshipSong[];
}

type RczHymnPackageId = 'io.tatenda.rcz' | 'com.widran.rczhymns';

interface RczHymnAppOption {
  packageId: RczHymnPackageId;
  label: string;
}

const RCZ_HYMN_APPS: readonly RczHymnAppOption[] = [
  {
    packageId: 'io.tatenda.rcz',
    label: 'RCZ Hymns — Nziyo Dzekereke',
  },
  {
    packageId: 'com.widran.rczhymns',
    label: 'RCZ Hymns — Nziyo dze Kereke',
  },
];

const HYMN_APP_STORAGE_KEY = 'varwi_v1_hymn_app';

function loadPreferredHymnApp(): RczHymnPackageId {
  try {
    const raw = localStorage.getItem(HYMN_APP_STORAGE_KEY);
    if (raw === 'com.widran.rczhymns') return raw;
  } catch {
    // Ignore storage errors
  }
  return 'io.tatenda.rcz';
}

function getPlayStoreUrl(packageId: RczHymnPackageId): string {
  return `https://play.google.com/store/apps/details?id=${packageId}`;
}

function getAndroidIntentUrl(packageId: RczHymnPackageId): string {
  const fallback = encodeURIComponent(getPlayStoreUrl(packageId));
  return `intent://#Intent;package=${packageId};S.browser_fallback_url=${fallback};end`;
}

const SETLIST_STORAGE_KEY = 'varwi_v1_setlist';
const SETLIST_TITLE_KEY = 'varwi_v1_setlist_title';

const DEFAULT_SETLIST: SetlistItem[] = [
  {
    id: 'seed-set-1',
    kind: 'hymn',
    hymnNumber: 1,
    title: 'Rwiyo 1 — Opening Hymn of Adoration',
    keyOrNote: 'Opening Prayer',
  },
  {
    id: 'seed-set-2',
    kind: 'korasi',
    title: 'Mwari Makanaka (God You Are Good)',
    keyOrNote: 'G Major · 76 BPM',
  },
];

function loadSetlist(): SetlistItem[] {
  try {
    const raw = localStorage.getItem(SETLIST_STORAGE_KEY);
    if (!raw) return DEFAULT_SETLIST;
    const parsed = JSON.parse(raw) as SetlistItem[];
    return Array.isArray(parsed) ? parsed : DEFAULT_SETLIST;
  } catch {
    return DEFAULT_SETLIST;
  }
}

function loadSetlistTitle(): string {
  try {
    return (
      localStorage.getItem(SETLIST_TITLE_KEY) ||
      'Sunday Morning Worship · RCZ Varwi Vokunyengetera'
    );
  } catch {
    return 'Sunday Morning Worship · RCZ Varwi Vokunyengetera';
  }
}

export const SongbookView: React.FC<Props> = ({ lang, t, songs }) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [langFilter, setLangFilter] = useState<SongLanguage | 'all'>('all');
  const [expandedSongId, setExpandedSongId] = useState<string>(songs[0]?.id ?? '');
  const [copiedId, setCopiedId] = useState<string | null>(null);

  // Setlist Builder State
  const [setlistOpen, setSetlistOpen] = useState(true);
  const [serviceTitle, setServiceTitle] = useState<string>(loadSetlistTitle);
  const [setlist, setSetlist] = useState<SetlistItem[]>(loadSetlist);
  const [hymnNumInput, setHymnNumInput] = useState('');
  const [hymnTitleInput, setHymnTitleInput] = useState('');
  const [hymnError, setHymnError] = useState('');
  const [korasiTitleInput, setKorasiTitleInput] = useState('');
  const [korasiNoteInput, setKorasiNoteInput] = useState('');
  const [orderCopied, setOrderCopied] = useState(false);
  const [selectedHymnApp, setSelectedHymnApp] = useState<RczHymnPackageId>(loadPreferredHymnApp);
  const [hymnLaunchStatus, setHymnLaunchStatus] = useState('');

  const isNative = Capacitor.isNativePlatform();
  const isAndroid =
    typeof navigator !== 'undefined' && /Android/i.test(navigator.userAgent);

  const handleSelectHymnApp = (pkg: RczHymnPackageId) => {
    setSelectedHymnApp(pkg);
    setHymnLaunchStatus('');
    try {
      localStorage.setItem(HYMN_APP_STORAGE_KEY, pkg);
    } catch {
      // Ignore storage quota errors
    }
  };

  const handleOpenHymnBook = async (e: React.MouseEvent<HTMLAnchorElement>) => {
    if (!isNative) return;
    e.preventDefault();
    setHymnLaunchStatus('');

    const pkg = selectedHymnApp;
    const marketUrl = `market://details?id=${pkg}`;
    const playUrl = getPlayStoreUrl(pkg);

    try {
      const direct = await AppLauncher.openUrl({ url: pkg });
      if (direct.completed) return;
    } catch {
      // Try android-app URI next
    }

    try {
      const androidAppRes = await AppLauncher.openUrl({ url: `android-app://${pkg}` });
      if (androidAppRes.completed) return;
    } catch {
      // Fallback to Google Play Store market link
    }

    setHymnLaunchStatus(t.hymnBookOpeningToast);
    window.setTimeout(() => setHymnLaunchStatus(''), 3500);

    try {
      const marketRes = await AppLauncher.openUrl({ url: marketUrl });
      if (marketRes.completed) return;
    } catch {
      // Fallback to HTTPS Play Store URL
    }

    try {
      await AppLauncher.openUrl({ url: playUrl });
    } catch {
      window.location.href = playUrl;
    }
  };

  const handleOpenPlayStore = async (e: React.MouseEvent<HTMLAnchorElement>) => {
    if (!isNative) return;
    e.preventDefault();
    const pkg = selectedHymnApp;
    const marketUrl = `market://details?id=${pkg}`;
    const playUrl = getPlayStoreUrl(pkg);
    try {
      const marketRes = await AppLauncher.openUrl({ url: marketUrl });
      if (marketRes.completed) return;
    } catch {
      // Fallback to HTTPS URL
    }
    try {
      await AppLauncher.openUrl({ url: playUrl });
    } catch {
      window.location.href = playUrl;
    }
  };

  const persistSetlist = (next: SetlistItem[]) => {
    setSetlist(next);
    try {
      localStorage.setItem(SETLIST_STORAGE_KEY, JSON.stringify(next));
    } catch {
      // Ignore storage quota errors
    }
  };

  const handleServiceTitleChange = (val: string) => {
    setServiceTitle(val);
    try {
      localStorage.setItem(SETLIST_TITLE_KEY, val);
    } catch {
      // Ignore storage quota errors
    }
  };

  const handleAddHymn = (e: React.FormEvent) => {
    e.preventDefault();
    const num = Number.parseInt(hymnNumInput.trim(), 10);
    if (!Number.isInteger(num) || num < 1 || num > 270) {
      setHymnError(t.hymnNumberRangeError);
      return;
    }
    setHymnError('');
    const labelTitle = hymnTitleInput.trim()
      ? `Rwiyo ${num} — ${hymnTitleInput.trim()}`
      : `Rwiyo ${num} (Nziyo Dzekereke)`;
    const nextItem: SetlistItem = {
      id: `set-hymn-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      kind: 'hymn',
      hymnNumber: num,
      title: labelTitle,
      keyOrNote: 'RCZ Hymn Book',
    };
    persistSetlist([...setlist, nextItem]);
    setHymnNumInput('');
    setHymnTitleInput('');
  };

  const handleAddCustomKorasi = (e: React.FormEvent) => {
    e.preventDefault();
    if (!korasiTitleInput.trim()) return;
    const nextItem: SetlistItem = {
      id: `set-korasi-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      kind: 'korasi',
      title: korasiTitleInput.trim(),
      keyOrNote: korasiNoteInput.trim() || undefined,
    };
    persistSetlist([...setlist, nextItem]);
    setKorasiTitleInput('');
    setKorasiNoteInput('');
  };

  const handleToggleSongInSetlist = (song: WorshipSong) => {
    const existing = setlist.find(
      (item) => item.kind === 'korasi' && item.title === song.title,
    );
    if (existing) {
      persistSetlist(setlist.filter((item) => item.id !== existing.id));
    } else {
      const nextItem: SetlistItem = {
        id: `set-song-${song.id}-${Date.now()}`,
        kind: 'korasi',
        title: song.title,
        keyOrNote: `${song.musicalKey} · ${song.tempo}`,
      };
      persistSetlist([...setlist, nextItem]);
      setSetlistOpen(true);
    }
  };

  const handleMoveItem = (index: number, direction: -1 | 1) => {
    const target = index + direction;
    if (target < 0 || target >= setlist.length) return;
    const copy = [...setlist];
    const [moved] = copy.splice(index, 1);
    copy.splice(target, 0, moved);
    persistSetlist(copy);
  };

  const handleRemoveSetlistItem = (id: string) => {
    persistSetlist(setlist.filter((item) => item.id !== id));
  };

  const buildOrderOfWorshipText = () => {
    const titleHeader =
      serviceTitle.trim() || 'Sunday Worship Service · RCZ Varwi Vokunyengetera';
    const lines = setlist.map((item, idx) => {
      const prefix = `${idx + 1}.`;
      const kindTag = item.kind === 'hymn' ? 'RCZ Hymn' : 'Korasi';
      const note = item.keyOrNote ? ` (${item.keyOrNote})` : '';
      return `${prefix} [${kindTag}] ${item.title}${note}`;
    });
    return [
      `*Reformed Church in Zimbabwe (RCZ)*`,
      `*${titleHeader}*`,
      ``,
      `*Order of Worship / Urongwa hweNdzimbo:*`,
      ...lines,
      ``,
      `— Varwi Vokunyengetera Praise & Worship Media Hub`,
    ].join('\n');
  };

  const handleCopyOrder = async () => {
    if (setlist.length === 0) return;
    try {
      await navigator.clipboard.writeText(buildOrderOfWorshipText());
      setOrderCopied(true);
      window.setTimeout(() => setOrderCopied(false), 2500);
    } catch {
      // Ignore clipboard failures
    }
  };

  const filteredSongs = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return songs.filter((s) => {
      if (!s.isPublished) return false;
      if (langFilter !== 'all' && s.language !== langFilter) return false;
      if (!q) return true;
      return (
        s.title.toLowerCase().includes(q) ||
        s.titleShona.toLowerCase().includes(q) ||
        s.musicalKey.toLowerCase().includes(q) ||
        s.lyrics.toLowerCase().includes(q)
      );
    });
  }, [songs, searchQuery, langFilter]);

  const handleCopyLyrics = async (song: WorshipSong) => {
    const header = `*${song.title}*\n${t.keyLabel}: ${song.musicalKey} · ${song.tempo}\n`;
    const footer = `\n— RCZ · Varwi Vokunyengetera Praise & Worship`;
    try {
      await navigator.clipboard.writeText(`${header}\n${song.lyrics}${footer}`);
      setCopiedId(song.id);
      window.setTimeout(() => setCopiedId((prev) => (prev === song.id ? null : prev)), 2500);
    } catch {
      // Fallback ignored if clipboard blocked
    }
  };

  const languageTabs: Array<{ id: SongLanguage | 'all'; label: string }> = [
    { id: 'all', label: t.allLanguages },
    { id: 'shona', label: formatSongLanguage('shona', lang) },
    { id: 'bilingual', label: formatSongLanguage('bilingual', lang) },
    { id: 'english', label: formatSongLanguage('english', lang) },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl sm:text-3xl font-bold text-[#102542] dark:text-slate-100">
          {t.songbookHeading}
        </h2>
        <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
          {t.songbookSubheading}
        </p>
      </div>

      {/* RCZ Hymn Book (Nziyo Dzekereke App) Quick-Launch Card */}
      <section className="rounded-2xl border border-[#D4A72C]/65 bg-gradient-to-br from-[#102542] via-[#132E54] to-[#0D1E36] text-white p-5 sm:p-6 space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-start gap-4 min-w-0">
            <div className="w-12 h-12 rounded-xl bg-[#D4A72C] text-[#102542] flex items-center justify-center shrink-0">
              <BookOpen className="w-6 h-6" />
            </div>
            <div className="min-w-0">
              <p className="text-xs font-semibold uppercase tracking-wider text-[#E5B942]">
                {t.hymnBookCardEyebrow}
              </p>
              <h3 className="mt-0.5 text-lg sm:text-xl font-bold text-white">
                {t.hymnBookCardTitle}
              </h3>
              <p className="mt-1 text-xs sm:text-sm text-slate-200 max-w-2xl">
                {t.hymnBookCardDesc}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <a
              href={
                isNative
                  ? getPlayStoreUrl(selectedHymnApp)
                  : isAndroid
                    ? getAndroidIntentUrl(selectedHymnApp)
                    : getPlayStoreUrl(selectedHymnApp)
              }
              target={isNative || isAndroid ? undefined : '_blank'}
              rel={isNative || isAndroid ? undefined : 'noopener noreferrer'}
              onClick={(e) => void handleOpenHymnBook(e)}
              className="inline-flex items-center justify-center gap-2 min-h-[44px] px-4 py-2.5 rounded-xl bg-[#D4A72C] text-[#102542] text-xs sm:text-sm font-bold hover:bg-[#e0b43b] transition-colors whitespace-nowrap"
            >
              <BookOpen className="w-4 h-4" />
              <span>{t.openHymnBookBtn}</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </a>

            <a
              href={getPlayStoreUrl(selectedHymnApp)}
              target={isNative ? undefined : '_blank'}
              rel={isNative ? undefined : 'noopener noreferrer'}
              onClick={(e) => void handleOpenPlayStore(e)}
              className="inline-flex items-center justify-center gap-1.5 min-h-[44px] px-3.5 py-2 rounded-xl border border-white/25 bg-white/10 text-white text-xs font-semibold hover:bg-white/15 transition-colors whitespace-nowrap"
            >
              <span>{t.openPlayStoreBtn}</span>
              <ExternalLink className="w-3.5 h-3.5 opacity-80" />
            </a>
          </div>
        </div>

        {/* App Edition Quick Selector */}
        <div className="pt-3 border-t border-white/15 space-y-2">
          <p className="text-xs font-medium text-slate-300">
            {t.hymnBookEditionLabel}
          </p>
          <div
            role="radiogroup"
            aria-label={t.hymnBookEditionLabel}
            className="grid grid-cols-1 sm:grid-cols-2 gap-2"
          >
            {RCZ_HYMN_APPS.map((app) => {
              const active = selectedHymnApp === app.packageId;
              return (
                <button
                  key={app.packageId}
                  type="button"
                  role="radio"
                  aria-checked={active}
                  onClick={() => handleSelectHymnApp(app.packageId)}
                  className={`min-h-[44px] px-3.5 py-2 rounded-xl border text-left transition-colors flex items-center justify-between gap-2 ${
                    active
                      ? 'border-[#D4A72C] bg-[#D4A72C]/20 text-white'
                      : 'border-white/15 bg-white/5 text-slate-200 hover:bg-white/10'
                  }`}
                >
                  <div className="min-w-0">
                    <p className="text-xs font-bold truncate">{app.label}</p>
                    <p className="text-[11px] font-mono-tabular text-[#E5B942] truncate">
                      {app.packageId}
                    </p>
                  </div>
                  {active ? <Check className="w-4 h-4 text-[#E5B942] shrink-0" /> : null}
                </button>
              );
            })}
          </div>
          {hymnLaunchStatus ? (
            <p className="text-xs font-medium text-[#E5B942]">{hymnLaunchStatus}</p>
          ) : null}
        </div>
      </section>

      {/* Service Setlist Builder */}
      <section className="rounded-2xl border border-[#E6E1D8] dark:border-slate-800 bg-white dark:bg-[#102038] overflow-hidden">
        <div className="p-5 sm:p-6 flex items-center justify-between gap-4 border-b border-[#EFECE6] dark:border-slate-800">
          <div className="flex items-start gap-3 min-w-0">
            <div className="w-10 h-10 rounded-xl bg-[#102542] text-[#D4A72C] flex items-center justify-center shrink-0">
              <ListMusic className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <h3 className="text-lg font-bold text-[#102542] dark:text-slate-100">
                {t.setlistHeading}
              </h3>
              <p className="text-xs text-slate-600 dark:text-slate-300 mt-0.5">
                {t.setlistSubheading}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setSetlistOpen((prev) => !prev)}
            aria-expanded={setlistOpen}
            aria-label={t.setlistHeading}
            className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl border border-[#E6E1D8] dark:border-slate-700 text-[#102542] dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 shrink-0"
          >
            {setlistOpen ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
          </button>
        </div>

        {setlistOpen ? (
          <div className="p-5 sm:p-6 space-y-5">
            <div>
              <label
                htmlFor="setlist-service-title"
                className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5"
              >
                {t.setlistServiceLabel}
              </label>
              <input
                id="setlist-service-title"
                type="text"
                maxLength={120}
                value={serviceTitle}
                onChange={(e) => handleServiceTitleChange(e.target.value)}
                placeholder={t.setlistServicePlaceholder}
                className="w-full min-h-[44px] px-3.5 py-2 rounded-xl border border-[#E6E1D8] dark:border-slate-700 bg-[#FAF8F5] dark:bg-[#091322] text-sm text-[#102542] dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-[#D4A72C]"
              />
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              {/* Add Official RCZ Hymn (Rwiyo 1-270) */}
              <form
                onSubmit={handleAddHymn}
                className="rounded-xl border border-[#E6E1D8] dark:border-slate-800 bg-[#FAF8F5] dark:bg-[#091322] p-4 space-y-2.5"
              >
                <div className="flex flex-col sm:flex-row gap-2">
                  <input
                    type="number"
                    min={1}
                    max={270}
                    inputMode="numeric"
                    value={hymnNumInput}
                    onChange={(e) => {
                      setHymnNumInput(e.target.value);
                      if (hymnError) setHymnError('');
                    }}
                    placeholder={t.hymnNumberLabel}
                    className="sm:w-36 min-h-[44px] px-3 py-2 rounded-xl border border-[#E6E1D8] dark:border-slate-700 bg-white dark:bg-[#102038] text-sm font-mono-tabular text-[#102542] dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-[#D4A72C]"
                  />
                  <input
                    type="text"
                    maxLength={100}
                    value={hymnTitleInput}
                    onChange={(e) => setHymnTitleInput(e.target.value)}
                    placeholder={t.hymnTitlePlaceholder}
                    className="flex-1 min-h-[44px] px-3.5 py-2 rounded-xl border border-[#E6E1D8] dark:border-slate-700 bg-white dark:bg-[#102038] text-sm text-[#102542] dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-[#D4A72C]"
                  />
                  <button
                    type="submit"
                    className="inline-flex items-center justify-center gap-1.5 min-h-[44px] px-4 py-2 rounded-xl bg-[#102542] text-white dark:bg-[#D4A72C] dark:text-[#102542] text-xs font-bold hover:opacity-90 whitespace-nowrap shrink-0"
                  >
                    <Plus className="w-4 h-4" />
                    <span>{t.addHymnBtn}</span>
                  </button>
                </div>
                {hymnError ? (
                  <p className="text-xs font-semibold text-rose-600 dark:text-rose-400">
                    {hymnError}
                  </p>
                ) : null}
              </form>

              {/* Add Custom Korasi */}
              <form
                onSubmit={handleAddCustomKorasi}
                className="rounded-xl border border-[#E6E1D8] dark:border-slate-800 bg-[#FAF8F5] dark:bg-[#091322] p-4 flex flex-col sm:flex-row gap-2 items-stretch"
              >
                <input
                  type="text"
                  maxLength={120}
                  value={korasiTitleInput}
                  onChange={(e) => setKorasiTitleInput(e.target.value)}
                  placeholder={t.korasiTitlePlaceholder}
                  className="flex-1 min-h-[44px] px-3.5 py-2 rounded-xl border border-[#E6E1D8] dark:border-slate-700 bg-white dark:bg-[#102038] text-sm text-[#102542] dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-[#D4A72C]"
                />
                <input
                  type="text"
                  maxLength={48}
                  value={korasiNoteInput}
                  onChange={(e) => setKorasiNoteInput(e.target.value)}
                  placeholder={t.korasiNotePlaceholder}
                  className="sm:w-36 min-h-[44px] px-3 py-2 rounded-xl border border-[#E6E1D8] dark:border-slate-700 bg-white dark:bg-[#102038] text-sm text-[#102542] dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-[#D4A72C]"
                />
                <button
                  type="submit"
                  className="inline-flex items-center justify-center gap-1.5 min-h-[44px] px-4 py-2 rounded-xl border border-[#D4A72C] text-[#102542] dark:text-[#E5B942] bg-white dark:bg-[#102038] text-xs font-bold hover:bg-[#D4A72C]/10 whitespace-nowrap shrink-0"
                >
                  <Plus className="w-4 h-4" />
                  <span>{t.addKorasiBtn}</span>
                </button>
              </form>
            </div>

            {/* Active Order of Worship List */}
            {setlist.length === 0 ? (
              <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 py-3">
                {t.emptySetlistHint}
              </p>
            ) : (
              <div className="divide-y divide-[#EFECE6] dark:divide-slate-800 rounded-xl border border-[#E6E1D8] dark:border-slate-800 bg-[#FAF8F5]/60 dark:bg-[#091322]/60">
                {setlist.map((item, idx) => (
                  <div
                    key={item.id}
                    className="px-4 py-3 flex items-center justify-between gap-3"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <span className="font-mono-tabular text-xs font-bold text-[#8C6A10] dark:text-[#E5B942] w-6 shrink-0">
                        {idx + 1}.
                      </span>
                      <div className="min-w-0">
                        <p className="text-xs font-medium text-[#0F6E6E] dark:text-[#57B8B8]">
                          {item.kind === 'hymn'
                            ? `RCZ Hymn · Rwiyo #${item.hymnNumber ?? ''}`
                            : 'Praise & Worship · Korasi'}
                          {item.keyOrNote ? ` · ${item.keyOrNote}` : ''}
                        </p>
                        <p className="text-sm font-bold text-[#102542] dark:text-slate-100 truncate">
                          {item.title}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        type="button"
                        onClick={() => handleMoveItem(idx, -1)}
                        disabled={idx === 0}
                        aria-label="Move up"
                        className="min-h-[36px] min-w-[36px] flex items-center justify-center rounded-lg text-slate-600 dark:text-slate-300 hover:bg-white dark:hover:bg-slate-800 disabled:opacity-30"
                      >
                        <ArrowUp className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleMoveItem(idx, 1)}
                        disabled={idx === setlist.length - 1}
                        aria-label="Move down"
                        className="min-h-[36px] min-w-[36px] flex items-center justify-center rounded-lg text-slate-600 dark:text-slate-300 hover:bg-white dark:hover:bg-slate-800 disabled:opacity-30"
                      >
                        <ArrowDown className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleRemoveSetlistItem(item.id)}
                        aria-label={`${t.deleteBtn} ${item.title}`}
                        className="min-h-[36px] min-w-[36px] flex items-center justify-center rounded-lg text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* One-tap Copy & Share Order of Worship */}
            <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  disabled={setlist.length === 0}
                  onClick={() => void handleCopyOrder()}
                  className="inline-flex items-center gap-2 min-h-[44px] px-4 py-2 rounded-xl bg-[#D4A72C] text-[#102542] text-xs font-bold hover:bg-[#e0b43b] transition-colors disabled:opacity-50"
                >
                  {orderCopied ? (
                    <>
                      <Check className="w-4 h-4" />
                      <span>{t.orderCopiedToast}</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-4 h-4" />
                      <span>{t.copyOrderWorshipBtn}</span>
                    </>
                  )}
                </button>

                <a
                  href={
                    setlist.length > 0
                      ? `https://wa.me/?text=${encodeURIComponent(buildOrderOfWorshipText())}`
                      : undefined
                  }
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-disabled={setlist.length === 0}
                  className={`inline-flex items-center gap-2 min-h-[44px] px-4 py-2 rounded-xl bg-[#102542] text-white dark:bg-slate-800 dark:text-[#E5B942] text-xs font-semibold transition-opacity ${
                    setlist.length === 0
                      ? 'opacity-40 pointer-events-none'
                      : 'hover:opacity-90'
                  }`}
                >
                  <Share2 className="w-4 h-4" />
                  <span>{t.sendSetlistWhatsAppBtn}</span>
                </a>
              </div>

              {setlist.length > 0 ? (
                <button
                  type="button"
                  onClick={() => persistSetlist([])}
                  className="inline-flex items-center gap-1.5 min-h-[40px] px-3 py-1.5 rounded-xl border border-[#E6E1D8] dark:border-slate-700 text-xs font-semibold text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>{t.clearSetlistBtn}</span>
                </button>
              ) : null}
            </div>
          </div>
        ) : null}
      </section>

      {/* Search & Language Filter Toolbar */}
      <div className="flex flex-col md:flex-row gap-3 md:items-center justify-between">
        <div className="relative flex-1 max-w-xl">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={t.searchSongsPlaceholder}
            className="w-full min-h-[44px] pl-10 pr-4 py-2 rounded-xl border border-[#E6E1D8] dark:border-slate-800 bg-white dark:bg-[#102038] text-sm text-[#102542] dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#D4A72C]"
          />
        </div>

        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 md:pb-0">
          {languageTabs.map((tab) => {
            const active = langFilter === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setLangFilter(tab.id)}
                className={`min-h-[44px] px-3.5 py-2 rounded-xl text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                  active
                    ? 'bg-[#102542] text-white dark:bg-[#D4A72C] dark:text-[#102542]'
                    : 'bg-white dark:bg-[#102038] text-slate-700 dark:text-slate-300 border border-[#E6E1D8] dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800/70'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Songs List */}
      {filteredSongs.length === 0 ? (
        <div className="rounded-2xl border border-[#E6E1D8] dark:border-slate-800 bg-white dark:bg-[#102038] p-8 text-center text-sm text-slate-600 dark:text-slate-300">
          {t.noSongsFound}
        </div>
      ) : (
        <div className="space-y-4">
          {filteredSongs.map((song) => {
            const isOpen = expandedSongId === song.id;
            const isCopied = copiedId === song.id;
            const inSetlist = setlist.some(
              (item) => item.kind === 'korasi' && item.title === song.title,
            );

            return (
              <article
                key={song.id}
                className="rounded-2xl border border-[#E6E1D8] dark:border-slate-800 bg-white dark:bg-[#102038] overflow-hidden"
              >
                <div className="p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs font-medium text-[#8C6A10] dark:text-[#E5B942]">
                      <span>{formatSongLanguage(song.language, lang)}</span>
                      <span aria-hidden="true">·</span>
                      <span className="font-mono-tabular">
                        {t.keyLabel}: {song.musicalKey}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span className="font-mono-tabular">{song.tempo}</span>
                      {song.mediaUrl ? (
                        <>
                          <span aria-hidden="true">·</span>
                          <span className="text-[#0F6E6E] dark:text-[#57B8B8]">
                            {getVideoLinkMeta(song.mediaUrl).platformLabel}
                          </span>
                        </>
                      ) : null}
                    </div>

                    <h3 className="mt-1.5 text-lg sm:text-xl font-bold text-[#102542] dark:text-slate-100">
                      {song.title}
                    </h3>
                    {song.titleShona && song.titleShona !== song.title ? (
                      <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                        {song.titleShona}
                      </p>
                    ) : null}
                  </div>

                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => handleToggleSongInSetlist(song)}
                      className={`inline-flex items-center gap-1.5 min-h-[44px] px-3.5 py-2 rounded-xl text-xs font-semibold transition-colors whitespace-nowrap ${
                        inSetlist
                          ? 'bg-[#D4A72C]/20 text-[#8C6A10] dark:bg-[#D4A72C]/25 dark:text-[#E5B942] border border-[#D4A72C]/60'
                          : 'border border-[#D4A72C]/55 text-[#102542] dark:text-[#E5B942] hover:bg-[#D4A72C]/10'
                      }`}
                    >
                      {inSetlist ? <Check className="w-4 h-4" /> : <ListMusic className="w-4 h-4" />}
                      <span>{inSetlist ? t.addedToSetlistBtn : t.addToSetlistBtn}</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => void handleCopyLyrics(song)}
                      className="inline-flex items-center gap-1.5 min-h-[44px] px-3.5 py-2 rounded-xl border border-[#E6E1D8] dark:border-slate-700 text-xs font-semibold text-[#102542] dark:text-slate-100 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors whitespace-nowrap"
                    >
                      {isCopied ? (
                        <>
                          <Check className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                          <span>{t.lyricsCopied}</span>
                        </>
                      ) : (
                        <>
                          <Copy className="w-4 h-4" />
                          <span>{t.copyLyricsWhatsApp}</span>
                        </>
                      )}
                    </button>

                    <button
                      type="button"
                      onClick={() => setExpandedSongId(isOpen ? '' : song.id)}
                      aria-expanded={isOpen}
                      className="inline-flex items-center gap-1.5 min-h-[44px] px-4 py-2 rounded-xl bg-[#102542] text-white dark:bg-[#D4A72C] dark:text-[#102542] text-xs font-semibold hover:opacity-90 transition-opacity whitespace-nowrap"
                    >
                      <span>{isOpen ? t.hideLyrics : t.viewLyrics}</span>
                      {isOpen ? (
                        <ChevronUp className="w-4 h-4" />
                      ) : (
                        <ChevronDown className="w-4 h-4" />
                      )}
                    </button>
                  </div>
                </div>

                {isOpen && (
                  <div className="px-5 sm:px-6 pb-6 pt-4 border-t border-[#EFECE6] dark:border-slate-800/80 space-y-4">
                    {song.instrumentationNotes ? (
                      <div className="rounded-xl bg-[#FAF8F5] dark:bg-[#091322] p-4 text-xs sm:text-sm text-slate-700 dark:text-slate-300">
                        <span className="font-semibold text-[#102542] dark:text-[#E5B942] inline-flex items-center gap-1.5 mr-2">
                          <Music className="w-4 h-4" />
                          {t.musiciansNotesLabel}:
                        </span>
                        <span>{song.instrumentationNotes}</span>
                      </div>
                    ) : null}

                    <pre className="whitespace-pre-wrap font-sans text-sm sm:text-base leading-relaxed text-[#102542] dark:text-slate-100 max-w-2xl">
                      {song.lyrics}
                    </pre>

                    {song.mediaUrl
                      ? (() => {
                          const videoMeta = getVideoLinkMeta(song.mediaUrl);
                          return (
                            <div className="pt-2">
                              <div className="rounded-xl border border-[#D4A72C]/45 bg-[#FAF8F5] dark:bg-[#091322] p-3.5 sm:p-4 flex flex-col sm:flex-row sm:items-center gap-4">
                                <a
                                  href={song.mediaUrl}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  aria-label={`${t.watchVideoBtn}: ${song.title}`}
                                  className="group relative aspect-video w-full sm:w-48 rounded-lg overflow-hidden border border-[#D4A72C]/45 bg-[#0D1A2B] shrink-0 block"
                                >
                                  {videoMeta.thumbnailUrl ? (
                                    <img
                                      src={videoMeta.thumbnailUrl}
                                      alt={song.title}
                                      loading="lazy"
                                      referrerPolicy="no-referrer"
                                      className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                                    />
                                  ) : null}
                                  <div
                                    className="absolute inset-0 bg-[#091526]/45 group-hover:bg-[#091526]/30 transition-colors flex items-center justify-center"
                                    aria-hidden="true"
                                  >
                                    <span className="w-10 h-10 rounded-full bg-[#D4A72C] text-[#102542] flex items-center justify-center">
                                      <Play className="w-4 h-4 fill-current ml-0.5" />
                                    </span>
                                  </div>
                                </a>

                                <div className="flex-1 min-w-0 space-y-2">
                                  <div>
                                    <p className="text-xs font-semibold text-[#0F6E6E] dark:text-[#57B8B8]">
                                      {videoMeta.platformLabel}
                                    </p>
                                    <p className="text-sm font-bold text-[#102542] dark:text-slate-100 truncate">
                                      {song.title}
                                    </p>
                                    <p className="text-xs text-slate-500 dark:text-slate-400">
                                      {t.lowDataVideoNote}
                                    </p>
                                  </div>

                                  <a
                                    href={song.mediaUrl}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="inline-flex items-center gap-2 min-h-[44px] px-4 py-2 rounded-xl bg-[#102542] text-white dark:bg-[#D4A72C] dark:text-[#102542] text-xs font-semibold hover:opacity-90 transition-opacity"
                                  >
                                    <Play className="w-3.5 h-3.5 fill-current" />
                                    <span>{t.watchVideoBtn}</span>
                                    <ExternalLink className="w-3.5 h-3.5 opacity-80" />
                                  </a>
                                </div>
                              </div>
                            </div>
                          );
                        })()
                      : null}
                  </div>
                )}
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
};
