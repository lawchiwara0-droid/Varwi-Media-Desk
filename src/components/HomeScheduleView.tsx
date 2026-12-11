import React, { useMemo, useState } from 'react';
import { Calendar, ExternalLink, MapPin, MessageCircle, Share2, Youtube, Facebook } from 'lucide-react';
import { formatEventCategory, type Dictionary } from '../i18n';
import { HERO_IMAGE_URL } from '../data/seedData';
import type { EventCategory, Language, MinistryEvent, MinistrySettings } from '../types';
import { PWAInstallButton } from './PWAInstallButton';

interface Props {
  lang: Language;
  t: Dictionary;
  events: MinistryEvent[];
  settings: MinistrySettings;
}

export const HomeScheduleView: React.FC<Props> = ({ lang, t, events, settings }) => {
  const [selectedCategory, setSelectedCategory] = useState<EventCategory | 'all'>('all');
  const [heroImgError, setHeroImgError] = useState(false);

  const filteredEvents = useMemo(() => {
    const visible = events.filter((e) => e.isPublished);
    const list =
      selectedCategory === 'all'
        ? visible
        : visible.filter((e) => e.category === selectedCategory);
    return [...list].sort((a, b) => a.dateIso.localeCompare(b.dateIso));
  }, [events, selectedCategory]);

  const buildWhatsAppShareUrl = (event: MinistryEvent) => {
    const title = lang === 'sn' ? event.titleShona : event.title;
    const desc = lang === 'sn' ? event.descriptionShona : event.description;
    const cat = formatEventCategory(event.category, lang);
    const lines = [
      `*VARWI VOKUNYENGETERA INTERNATIONAL*`,
      `${cat}: *${title}*`,
      `Date: ${event.dateIso} (${event.timeLabel})`,
      `Venue: ${event.venue}`,
      ``,
      desc,
      ``,
      `Follow Official Channel: ${settings.whatsappChannelUrl}`,
    ];
    return `https://wa.me/?text=${encodeURIComponent(lines.join('\n'))}`;
  };

  const categories: Array<{ id: EventCategory | 'all'; label: string }> = [
    { id: 'all', label: t.filterAll },
    { id: 'pungwe', label: formatEventCategory('pungwe', lang) },
    { id: 'prayer_rally', label: formatEventCategory('prayer_rally', lang) },
    { id: 'sunday_ministration', label: formatEventCategory('sunday_ministration', lang) },
    { id: 'crusade', label: formatEventCategory('crusade', lang) },
  ];

  return (
    <div className="space-y-8 sm:space-y-10">
      {/* Hero Banner */}
      <section className="relative overflow-hidden rounded-3xl bg-[#102542] text-white border border-[#1E3A5F]">
        {!heroImgError ? (
          <img
            src={HERO_IMAGE_URL}
            alt="Varwi Vokunyengetera Praise and Worship Sanctuary"
            referrerPolicy="no-referrer"
            onError={() => setHeroImgError(true)}
            className="absolute inset-0 h-full w-full object-cover object-center opacity-45"
          />
        ) : null}
        <div
          className="absolute inset-0 bg-gradient-to-t from-[#0A182D] via-[#102542]/80 to-[#102542]/50"
          aria-hidden="true"
        />

        <div className="relative z-10 p-6 sm:p-10 lg:p-12 max-w-3xl">
          <p className="text-xs font-semibold tracking-wide text-[#E5B942]">
            {t.heroEyebrow}
          </p>
          <h1 className="mt-2.5 text-3xl sm:text-4xl lg:text-5xl font-bold leading-tight text-white [text-wrap:balance]">
            {t.heroTitle}
          </h1>
          <p className="mt-3.5 text-sm sm:text-base text-slate-200 leading-relaxed max-w-2xl">
            {t.heroSubtitle}
          </p>

          {/* Official Ministry Channels */}
          <div className="mt-6 flex flex-wrap items-center gap-3">
            <a
              href={settings.whatsappChannelUrl || '#'}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 min-h-[44px] px-4 py-2.5 rounded-xl bg-[#D4A72C] text-[#102542] text-sm font-semibold hover:bg-[#e0b43b] transition-colors whitespace-nowrap shrink-0"
            >
              <MessageCircle className="w-4 h-4" />
              <span>{t.followWhatsApp}</span>
              <ExternalLink className="w-3.5 h-3.5 opacity-75" />
            </a>

            <a
              href={settings.youtubeUrl || '#'}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 min-h-[44px] px-4 py-2.5 rounded-xl bg-white/12 text-white border border-white/20 text-sm font-medium hover:bg-white/20 transition-colors whitespace-nowrap shrink-0"
            >
              <Youtube className="w-4 h-4" />
              <span>{t.followYouTube}</span>
            </a>

            <a
              href={settings.facebookUrl || '#'}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 min-h-[44px] px-4 py-2.5 rounded-xl bg-white/12 text-white border border-white/20 text-sm font-medium hover:bg-white/20 transition-colors whitespace-nowrap shrink-0"
            >
              <Facebook className="w-4 h-4" />
              <span>{t.followFacebook}</span>
            </a>

            <PWAInstallButton t={t} />
          </div>
        </div>
      </section>

      {/* Upcoming Schedule & Pungwe Section */}
      <section className="space-y-5">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
          <div>
            <h2 className="text-2xl sm:text-3xl font-bold text-[#102542] dark:text-slate-100 [text-wrap:balance]">
              {t.upcomingHeading}
            </h2>
            <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
              {t.upcomingSubheading}
            </p>
          </div>

          {/* Interactive Filter Tabs */}
          <div
            role="tablist"
            aria-label="Event category filter"
            className="flex items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0"
          >
            {categories.map((cat) => {
              const active = selectedCategory === cat.id;
              return (
                <button
                  key={cat.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setSelectedCategory(cat.id)}
                  className={`min-h-[44px] px-3.5 py-2 rounded-xl text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                    active
                      ? 'bg-[#102542] text-white dark:bg-[#D4A72C] dark:text-[#102542]'
                      : 'bg-white dark:bg-[#102038] text-slate-700 dark:text-slate-300 border border-[#E6E1D8] dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800/70'
                  }`}
                >
                  {cat.label}
                </button>
              );
            })}
          </div>
        </div>

        {filteredEvents.length === 0 ? (
          <div className="rounded-2xl border border-[#E6E1D8] dark:border-slate-800 bg-white dark:bg-[#102038] p-8 text-center text-sm text-slate-600 dark:text-slate-300">
            {t.noEventsFound}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {filteredEvents.map((event) => {
              const displayTitle = lang === 'sn' ? event.titleShona : event.title;
              const secondaryTitle = lang === 'sn' ? event.title : event.titleShona;
              const displayDesc = lang === 'sn' ? event.descriptionShona : event.description;

              return (
                <article
                  key={event.id}
                  className="flex flex-col justify-between overflow-hidden rounded-2xl border border-[#E6E1D8] dark:border-slate-800 bg-white dark:bg-[#102038]"
                >
                  {event.imageUrl ? (
                    <div className="relative h-44 w-full bg-[#102542] overflow-hidden">
                      <img
                        src={event.imageUrl}
                        alt={displayTitle}
                        referrerPolicy="no-referrer"
                        className="h-full w-full object-cover"
                      />
                      <div
                        className="absolute inset-0 bg-gradient-to-t from-[#102542]/70 via-transparent to-transparent"
                        aria-hidden="true"
                      />
                    </div>
                  ) : null}

                  <div className="p-5 sm:p-6 flex-1 flex flex-col justify-between gap-4">
                    <div>
                      <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs font-medium text-[#8C6A10] dark:text-[#E5B942]">
                        <span>{formatEventCategory(event.category, lang)}</span>
                        <span aria-hidden="true">·</span>
                        <span className="font-mono-tabular">{event.dateIso}</span>
                        <span aria-hidden="true">·</span>
                        <span className="font-mono-tabular">{event.timeLabel}</span>
                      </div>

                      <h3 className="mt-2 text-lg sm:text-xl font-bold text-[#102542] dark:text-slate-100 leading-snug">
                        {displayTitle}
                      </h3>
                      {secondaryTitle && secondaryTitle !== displayTitle ? (
                        <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                          {secondaryTitle}
                        </p>
                      ) : null}

                      <p className="mt-3 text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                        {displayDesc}
                      </p>

                      <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-slate-600 dark:text-slate-400">
                        <span className="inline-flex items-center gap-1.5">
                          <MapPin className="w-3.5 h-3.5 shrink-0 text-[#8C6A10] dark:text-[#E5B942]" />
                          <span>{event.venue}</span>
                        </span>
                        <span className="inline-flex items-center gap-1.5 font-mono-tabular">
                          <Calendar className="w-3.5 h-3.5 shrink-0 text-[#8C6A10] dark:text-[#E5B942]" />
                          <span>{event.dateIso}</span>
                        </span>
                      </div>
                    </div>

                    <div className="pt-3 border-t border-[#EFECE6] dark:border-slate-800/80">
                      <a
                        href={buildWhatsAppShareUrl(event)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="w-full inline-flex items-center justify-center gap-2 min-h-[44px] px-4 py-2.5 rounded-xl bg-[#102542] text-white dark:bg-[#D4A72C] dark:text-[#102542] text-xs sm:text-sm font-semibold hover:opacity-90 transition-opacity"
                      >
                        <Share2 className="w-4 h-4 shrink-0" />
                        <span>{t.shareWhatsApp}</span>
                      </a>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
};
