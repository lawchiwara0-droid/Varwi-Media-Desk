import React, { useMemo, useState } from 'react';
import { Check, ChevronDown, ChevronUp, Copy, ExternalLink, Music, Play, Search } from 'lucide-react';
import { formatSongLanguage, type Dictionary } from '../i18n';
import type { Language, SongLanguage, WorshipSong } from '../types';
import { getVideoLinkMeta } from '../utils/videoLinks';

interface Props {
  lang: Language;
  t: Dictionary;
  songs: WorshipSong[];
}

export const SongbookView: React.FC<Props> = ({ lang, t, songs }) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [langFilter, setLangFilter] = useState<SongLanguage | 'all'>('all');
  const [expandedSongId, setExpandedSongId] = useState<string>(songs[0]?.id ?? '');
  const [copiedId, setCopiedId] = useState<string | null>(null);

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
