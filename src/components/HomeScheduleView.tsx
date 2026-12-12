import React, { useMemo, useState } from 'react';
import {
  Building2,
  Calendar,
  Check,
  ExternalLink,
  Facebook,
  FileText,
  ImagePlus,
  MapPin,
  MessageCircle,
  Pencil,
  Printer,
  Share2,
  X,
  Youtube,
} from 'lucide-react';
import { formatEventCategory, type Dictionary } from '../i18n';
import { HERO_IMAGE_URL } from '../data/seedData';
import {
  CONGREGATION_PRESETS,
  inferRegionalHub,
  type EventCategory,
  type GalleryPhoto,
  type Language,
  type MinistryEvent,
  type MinistrySettings,
} from '../types';
import { PWAInstallButton } from './PWAInstallButton';
import { normalizeAssetUrl } from '../utils/assetUrl';

interface NoticeFlyerPayload {
  title: string;
  hub: string;
  congregation: string;
  message: string;
  dateVenue: string;
}

interface Props {
  lang: Language;
  t: Dictionary;
  events: MinistryEvent[];
  hubs: string[];
  settings: MinistrySettings;
  gallery: GalleryPhoto[];
  logoUrl: string;
  isAdminUnlocked: boolean;
  onUpdateEvent: (id: string, ev: Omit<MinistryEvent, 'id' | 'authorId'>) => Promise<void>;
  onCreateFlyerFromEvent: (event: MinistryEvent) => void;
  onCreateFlyerFromNotice: (notice: NoticeFlyerPayload) => void;
  onUsePhotoInFlyer: (imageUrl: string) => void;
}

export const HomeScheduleView: React.FC<Props> = ({
  lang,
  t,
  events,
  hubs,
  settings,
  gallery,
  logoUrl,
  isAdminUnlocked,
  onUpdateEvent,
  onCreateFlyerFromEvent,
  onCreateFlyerFromNotice,
  onUsePhotoInFlyer,
}) => {
  const [selectedCategory, setSelectedCategory] = useState<EventCategory | 'all'>('all');
  const [selectedHub, setSelectedHub] = useState<string>('all');
  const [heroImgError, setHeroImgError] = useState(false);
  const [lightboxPhoto, setLightboxPhoto] = useState<GalleryPhoto | null>(null);
  const [editingFlagshipId, setEditingFlagshipId] = useState<string | null>(null);
  const [draftTitle, setDraftTitle] = useState('');
  const [draftDate, setDraftDate] = useState('');
  const [draftTime, setDraftTime] = useState('');
  const [draftHub, setDraftHub] = useState('Harare Hub');
  const [draftCongregation, setDraftCongregation] = useState('');
  const [draftVenue, setDraftVenue] = useState('');
  const [draftTheme, setDraftTheme] = useState('');

  const heroPhoto = useMemo(
    () => gallery.find((g) => g.isHero) ?? gallery[0],
    [gallery],
  );
  const galleryStrip = useMemo(() => {
    const others = gallery.filter((g) => g.id !== heroPhoto?.id);
    return others.length > 0 ? others : gallery;
  }, [gallery, heroPhoto]);
  const heroUrl = normalizeAssetUrl(heroPhoto?.imageUrl) || HERO_IMAGE_URL;

  React.useEffect(() => {
    setHeroImgError(false);
  }, [heroUrl]);

  const flagshipEvents = useMemo(() => {
    return events
      .filter(
        (e) =>
          e.isPublished &&
          (e.category === 'annual_seminar' || e.category === 'main_conference'),
      )
      .sort((a, b) => a.dateIso.localeCompare(b.dateIso));
  }, [events]);

  const startEditingFlagship = (event: MinistryEvent) => {
    setEditingFlagshipId(event.id);
    setDraftTitle(lang === 'sn' ? event.titleShona : event.title);
    setDraftDate(event.dateIso);
    setDraftTime(event.timeLabel);
    setDraftHub(event.hub || inferRegionalHub(event.congregation));
    setDraftCongregation(event.congregation);
    setDraftVenue(event.venue);
    setDraftTheme(lang === 'sn' ? event.descriptionShona : event.description);
  };

  const handleSaveFlagship = async (event: MinistryEvent, e: React.FormEvent) => {
    e.preventDefault();
    const cleanTitle = draftTitle.trim() || event.title;
    const cleanTheme = draftTheme.trim() || event.description;
    await onUpdateEvent(event.id, {
      title: lang === 'en' ? cleanTitle : event.title,
      titleShona: lang === 'sn' ? cleanTitle : event.titleShona,
      category: event.category,
      hub: draftHub || event.hub || inferRegionalHub(draftCongregation),
      congregation: draftCongregation.trim() || event.congregation,
      dateIso: draftDate || event.dateIso,
      timeLabel: draftTime.trim() || event.timeLabel,
      venue: draftVenue.trim() || event.venue,
      description: lang === 'en' ? cleanTheme : event.description,
      descriptionShona: lang === 'sn' ? cleanTheme : event.descriptionShona,
      isPublished: event.isPublished,
      imageUrl: event.imageUrl,
    });
    setEditingFlagshipId(null);
  };

  const filteredEvents = useMemo(() => {
    const visible = events.filter((e) => e.isPublished);
    const byCategory =
      selectedCategory === 'all'
        ? visible
        : visible.filter((e) => e.category === selectedCategory);
    const byHub =
      selectedHub === 'all'
        ? byCategory
        : byCategory.filter(
            (e) =>
              (e.hub || inferRegionalHub(e.congregation)).toLowerCase() ===
              selectedHub.toLowerCase(),
          );
    return [...byHub].sort((a, b) => a.dateIso.localeCompare(b.dateIso));
  }, [events, selectedCategory, selectedHub]);

  const buildWhatsAppShareUrl = (event: MinistryEvent) => {
    const title = lang === 'sn' ? event.titleShona : event.title;
    const desc = lang === 'sn' ? event.descriptionShona : event.description;
    const cat = formatEventCategory(event.category, lang);
    const eventHub = event.hub || inferRegionalHub(event.congregation);
    const lines = [
      `*REFORMED CHURCH IN ZIMBABWE (RCZ)*`,
      `*VARWI VOKUNYENGETERA INTERNATIONAL*`,
      `${cat}: *${title}*`,
      `${t.hostingHubPrefix} ${eventHub}`,
      `${t.hostedByPrefix} ${event.congregation}`,
      `Date: ${event.dateIso} (${event.timeLabel})`,
      `Venue: ${event.venue}`,
      ``,
      desc,
      ``,
      `Follow Official Channel: ${settings.whatsappChannelUrl}`,
    ];
    return `https://wa.me/?text=${encodeURIComponent(lines.join('\n'))}`;
  };

  const circularWhatsAppUrl = useMemo(() => {
    const lines = [
      `*REFORMED CHURCH IN ZIMBABWE (RCZ)*`,
      `*VARWI VOKUNYENGETERA INTERNATIONAL*`,
      `*${t.circularHeading}*`,
      ``,
      `1. *Subscriptions (Due 30 Jan 2027):* $20 Working Class / $10 Student. Camp Fee sponsorship for the 26–29 March 2027 Int. Conference is tied strictly to the verified 31 Dec 2026 register.`,
      `2. *Uniform Standards:* Ladies: official chitenge material paid & collected. Gents: black shirt, black trousers & beige blazer via Mr. Mataruse.`,
      `3. *Feb Seminar & Elections (19–22 Feb 2027):* Masvingo Church Venue (Masvingo Hub), maximizing 22 Feb public holiday. Sunday Service Ministration & Post-Service Review (21 Feb), Executive Elections & Food Budget (own transport).`,
      `4. *Code of Conduct & Standing:* Utezo & Congregation Budget up to date, National Conference Center Building Pledge participation, and punctual Hub rehearsals.`,
      ``,
      `Follow Official Channel: ${settings.whatsappChannelUrl}`,
    ];
    return `https://wa.me/?text=${encodeURIComponent(lines.join('\n'))}`;
  }, [t.circularHeading, settings.whatsappChannelUrl]);

  const handleNoticeFlyer = () => {
    onCreateFlyerFromNotice({
      title: '2027 Official Circular & Guidelines',
      hub: 'All Regional Hubs',
      congregation: 'Issued by Team Leader Mr. Kombe',
      message:
        'Subscriptions: $20 Working / $10 Student (Due 30 Jan 2027)\n31 Dec 2026 Register Cutoff for Mar 26–29 Conference Sponsorship\nUniforms: Ladies Chitenge · Gents Black & Beige Blazer (Mr. Mataruse)\nFeb 19–22 Seminar (Masvingo): Executive Elections & Code of Conduct',
      dateVenue: 'Register Cutoff: 31 Dec 2026 · Subs Due: 30 Jan 2027',
    });
  };

  const categories: Array<{ id: EventCategory | 'all'; label: string }> = [
    { id: 'all', label: t.filterAll },
    { id: 'rehearsal', label: formatEventCategory('rehearsal', lang) },
    { id: 'annual_seminar', label: formatEventCategory('annual_seminar', lang) },
    { id: 'main_conference', label: formatEventCategory('main_conference', lang) },
    { id: 'all_night', label: formatEventCategory('all_night', lang) },
    { id: 'prayer_rally', label: formatEventCategory('prayer_rally', lang) },
    { id: 'sunday_ministration', label: formatEventCategory('sunday_ministration', lang) },
    { id: 'crusade', label: formatEventCategory('crusade', lang) },
  ];

  return (
    <>
    <div className="no-print space-y-9 sm:space-y-11">
      {/* Hero Banner & Official Team Showcase */}
      <section className="relative overflow-hidden rounded-3xl bg-[#0D1A2B] text-white border border-[#D4A72C]/45">
        {!heroImgError ? (
          <img
            src={heroUrl}
            alt="Varwi Vokunyengetera Praise and Worship Team"
            onError={() => setHeroImgError(true)}
            className="absolute inset-0 h-full w-full object-cover object-center opacity-25"
          />
        ) : null}
        <div
          className="absolute inset-0 bg-gradient-to-r from-[#091526] via-[#102542]/92 to-[#0F333B]/80"
          aria-hidden="true"
        />

        <div className="relative z-10 p-6 sm:p-9 lg:p-10 grid grid-cols-1 lg:grid-cols-12 gap-7 lg:gap-8 items-stretch">
          <div className="lg:col-span-7 flex flex-col justify-center">
            <p className="text-xs font-semibold tracking-wide text-[#E5B942]">
              {t.heroEyebrow}
            </p>
            <h1 className="mt-2.5 text-3xl sm:text-4xl lg:text-[2.65rem] font-bold leading-tight text-white [text-wrap:balance]">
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

              <a
                href={settings.tiktokUrl || '#'}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 min-h-[44px] px-4 py-2.5 rounded-xl bg-white/12 text-white border border-white/20 text-sm font-medium hover:bg-white/20 transition-colors whitespace-nowrap shrink-0"
              >
                <svg
                  viewBox="0 0 24 24"
                  className="w-4 h-4 fill-current shrink-0"
                  aria-hidden="true"
                >
                  <path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-5.2 1.74 2.89 2.89 0 0 1 2.31-4.64 2.93 2.93 0 0 1 .88.13V9.4a6.84 6.84 0 0 0-1-.05A6.33 6.33 0 0 0 5 20.1a6.34 6.34 0 0 0 10.86-4.43v-7a8.16 8.16 0 0 0 4.77 1.52v-3.4a4.85 4.85 0 0 1-1-.1z" />
                </svg>
                <span>{t.followTikTok}</span>
              </a>

              <PWAInstallButton t={t} />
            </div>
          </div>

          {/* Framed Team Showcase Photo (complements black, gold, and teal uniform) */}
          <div className="lg:col-span-5 flex flex-col justify-center gap-2.5">
            <button
              type="button"
              onClick={() => heroPhoto && setLightboxPhoto(heroPhoto)}
              className="group relative w-full h-60 sm:h-72 lg:h-full min-h-[248px] overflow-hidden rounded-2xl border-2 border-[#D4A72C]/65 bg-[#091526] text-left"
            >
              {!heroImgError ? (
                <img
                  key={heroUrl}
                  src={heroUrl}
                  alt={heroPhoto ? (lang === 'sn' ? heroPhoto.titleShona : heroPhoto.title) : 'Team Showcase'}
                  onError={() => setHeroImgError(true)}
                  className="h-full w-full object-cover object-center transition-transform duration-300 group-hover:scale-[1.02]"
                />
              ) : null}
              <div
                className="absolute inset-0 bg-gradient-to-t from-[#091526]/90 via-transparent to-transparent"
                aria-hidden="true"
              />
              {heroPhoto ? (
                <div className="absolute bottom-0 inset-x-0 p-4 flex items-end justify-between gap-3">
                  <div className="min-w-0">
                    <p className="text-[11px] font-medium text-[#E5B942]">
                      {heroPhoto.congregation}
                    </p>
                    <p className="text-sm font-semibold text-white truncate">
                      {lang === 'sn' ? heroPhoto.titleShona : heroPhoto.title}
                    </p>
                  </div>
                </div>
              ) : null}
            </button>
          </div>
        </div>
      </section>

      {/* Flagship Calendar Events Showcase (Annual Seminar & Main Conference) */}
      {flagshipEvents.length > 0 ? (
        <section className="space-y-4">
          <div>
            <h2 className="text-xl sm:text-2xl font-bold text-[#102542] dark:text-slate-100">
              {t.flagshipHeading}
            </h2>
            <p className="mt-0.5 text-sm text-slate-600 dark:text-slate-300">
              {t.flagshipSubheading}
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            {flagshipEvents.map((event) => {
              const displayTitle = lang === 'sn' ? event.titleShona : event.title;
              const displayTheme = lang === 'sn' ? event.descriptionShona : event.description;
              const isEditing = editingFlagshipId === event.id;

              return (
                <article
                  key={event.id}
                  className="flex flex-col justify-between overflow-hidden rounded-2xl border-2 border-[#D4A72C]/65 bg-gradient-to-br from-[#0F213B] via-[#102542] to-[#0D2E38] text-white"
                >
                  {event.imageUrl ? (
                    <div className="relative h-44 w-full bg-[#091526] overflow-hidden">
                      <img
                        src={normalizeAssetUrl(event.imageUrl)}
                        alt={displayTitle}
                        className="h-full w-full object-cover object-center"
                      />
                      <div
                        className="absolute inset-0 bg-gradient-to-t from-[#0F213B] via-[#0F213B]/35 to-transparent"
                        aria-hidden="true"
                      />
                    </div>
                  ) : null}

                  <div className="p-5 sm:p-6 flex-1 flex flex-col justify-between gap-4">
                    {isAdminUnlocked && isEditing ? (
                      <form
                        onSubmit={(e) => void handleSaveFlagship(event, e)}
                        className="space-y-3"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-xs font-semibold text-[#E5B942]">
                            {formatEventCategory(event.category, lang)}
                          </span>
                          <button
                            type="button"
                            onClick={() => setEditingFlagshipId(null)}
                            className="text-xs text-slate-300 hover:text-white"
                          >
                            {t.adminCancelEdit}
                          </button>
                        </div>

                        <input
                          type="text"
                          required
                          maxLength={140}
                          value={draftTitle}
                          onChange={(e) => setDraftTitle(e.target.value)}
                          placeholder="Event Title"
                          className="w-full min-h-[42px] px-3 py-2 rounded-xl border border-white/20 bg-[#091526] text-sm text-white focus:outline-none focus:ring-2 focus:ring-[#D4A72C]"
                        />

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                          <input
                            type="date"
                            required
                            value={draftDate}
                            onChange={(e) => setDraftDate(e.target.value)}
                            className="min-h-[42px] px-3 py-2 rounded-xl border border-white/20 bg-[#091526] text-sm font-mono-tabular text-white focus:outline-none focus:ring-2 focus:ring-[#D4A72C]"
                          />
                          <input
                            type="text"
                            maxLength={64}
                            value={draftTime}
                            onChange={(e) => setDraftTime(e.target.value)}
                            placeholder="08:30 - 17:00 CAT"
                            className="min-h-[42px] px-3 py-2 rounded-xl border border-white/20 bg-[#091526] text-sm text-white focus:outline-none focus:ring-2 focus:ring-[#D4A72C]"
                          />
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                          <select
                            value={draftHub}
                            onChange={(e) => setDraftHub(e.target.value)}
                            aria-label={t.regionalHubLabel}
                            className="min-h-[42px] px-3 py-2 rounded-xl border border-white/20 bg-[#091526] text-sm text-white focus:outline-none focus:ring-2 focus:ring-[#D4A72C]"
                          >
                            {hubs.map((h) => (
                              <option key={h} value={h}>
                                {h}
                              </option>
                            ))}
                          </select>
                          <input
                            type="text"
                            required
                            list="flagship-congregation-list"
                            maxLength={120}
                            value={draftCongregation}
                            onChange={(e) => setDraftCongregation(e.target.value)}
                            placeholder={t.congregationPlaceholder}
                            className="min-h-[42px] px-3 py-2 rounded-xl border border-white/20 bg-[#091526] text-sm text-white focus:outline-none focus:ring-2 focus:ring-[#D4A72C]"
                          />
                          <input
                            type="text"
                            maxLength={160}
                            value={draftVenue}
                            onChange={(e) => setDraftVenue(e.target.value)}
                            placeholder="Venue"
                            className="min-h-[42px] px-3 py-2 rounded-xl border border-white/20 bg-[#091526] text-sm text-white focus:outline-none focus:ring-2 focus:ring-[#D4A72C]"
                          />
                        </div>
                        <datalist id="flagship-congregation-list">
                          {CONGREGATION_PRESETS.map((c) => (
                            <option key={c} value={c} />
                          ))}
                        </datalist>

                        <textarea
                          rows={2}
                          required
                          maxLength={800}
                          value={draftTheme}
                          onChange={(e) => setDraftTheme(e.target.value)}
                          placeholder={t.flagshipThemeLabel}
                          className="w-full px-3 py-2 rounded-xl border border-white/20 bg-[#091526] text-sm text-white focus:outline-none focus:ring-2 focus:ring-[#D4A72C]"
                        />

                        <button
                          type="submit"
                          className="w-full inline-flex items-center justify-center gap-2 min-h-[44px] px-4 py-2 rounded-xl bg-[#D4A72C] text-[#102542] text-xs font-bold hover:bg-[#e0b43b]"
                        >
                          <Check className="w-4 h-4" />
                          <span>{t.flagshipSaveBtn}</span>
                        </button>
                      </form>
                    ) : (
                      <>
                        <div>
                          <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs font-semibold text-[#E5B942]">
                            <span>{formatEventCategory(event.category, lang)}</span>
                            <span aria-hidden="true">·</span>
                            <span>{event.hub || inferRegionalHub(event.congregation)}</span>
                            <span aria-hidden="true">·</span>
                            <span className="font-mono-tabular">{event.dateIso}</span>
                            <span aria-hidden="true">·</span>
                            <span className="font-mono-tabular">{event.timeLabel}</span>
                          </div>

                          <h3 className="mt-2 text-lg sm:text-xl font-bold text-white leading-snug">
                            {displayTitle}
                          </h3>

                          <p className="mt-2.5 text-sm text-slate-200 leading-relaxed">
                            {displayTheme}
                          </p>

                          <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-slate-300">
                            <span className="inline-flex items-center gap-1.5 font-medium text-white">
                              <Building2 className="w-3.5 h-3.5 shrink-0 text-[#E5B942]" />
                              <span>
                                {t.hostedByPrefix} {event.congregation}
                              </span>
                            </span>
                            <span className="inline-flex items-center gap-1.5">
                              <MapPin className="w-3.5 h-3.5 shrink-0 text-[#E5B942]" />
                              <span>{event.venue}</span>
                            </span>
                          </div>
                        </div>

                        <div className="pt-3 border-t border-white/15 flex flex-wrap items-center gap-2">
                          <button
                            type="button"
                            onClick={() => onCreateFlyerFromEvent(event)}
                            className="flex-1 min-w-[140px] inline-flex items-center justify-center gap-1.5 min-h-[42px] px-3.5 py-2 rounded-xl bg-[#D4A72C] text-[#102542] text-xs font-bold hover:bg-[#e0b43b] transition-colors"
                          >
                            <ImagePlus className="w-4 h-4 shrink-0" />
                            <span>{t.flagshipCreateFlyerBtn}</span>
                          </button>

                          <a
                            href={buildWhatsAppShareUrl(event)}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center justify-center gap-1.5 min-h-[42px] px-3.5 py-2 rounded-xl bg-white/12 border border-white/20 text-white text-xs font-semibold hover:bg-white/20 transition-colors"
                          >
                            <Share2 className="w-3.5 h-3.5 shrink-0" />
                            <span>{t.shareWhatsApp}</span>
                          </a>

                          {isAdminUnlocked ? (
                            <button
                              type="button"
                              onClick={() => startEditingFlagship(event)}
                              className="inline-flex items-center justify-center gap-1.5 min-h-[42px] px-3 py-2 rounded-xl border border-white/20 text-slate-200 text-xs font-semibold hover:bg-white/10 transition-colors"
                            >
                              <Pencil className="w-3.5 h-3.5 shrink-0" />
                              <span>{t.flagshipEditBtn}</span>
                            </button>
                          ) : null}
                        </div>
                      </>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        </section>
      ) : null}

      {/* 2027 Official Circular & Guidelines Noticeboard (Team Leader Mr. Kombe) */}
      <section className="rounded-3xl border border-[#D4A72C]/55 bg-white dark:bg-[#102038] p-5 sm:p-7 space-y-5">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 border-b border-[#EFECE6] dark:border-slate-800 pb-4">
          <div>
            <p className="text-xs font-semibold text-[#8C6A10] dark:text-[#E5B942] flex items-center gap-1.5">
              <FileText className="w-3.5 h-3.5 shrink-0" />
              <span>{t.circularEyebrow}</span>
            </p>
            <h2 className="mt-1 text-xl sm:text-2xl font-bold text-[#102542] dark:text-slate-100 [text-wrap:balance]">
              {t.circularHeading}
            </h2>
            <p className="mt-1 text-sm text-slate-600 dark:text-slate-300 max-w-2xl">
              {t.circularSubheading}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={handleNoticeFlyer}
              className="inline-flex items-center justify-center gap-2 min-h-[44px] px-4 py-2 rounded-xl bg-[#D4A72C] text-[#102542] text-xs sm:text-sm font-bold hover:bg-[#e0b43b] transition-colors whitespace-nowrap"
            >
              <ImagePlus className="w-4 h-4 shrink-0" />
              <span>{t.circularCreateFlyerBtn}</span>
            </button>

            <a
              href={circularWhatsAppUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2 min-h-[44px] px-4 py-2 rounded-xl border border-[#E6E1D8] dark:border-slate-700 bg-[#FAF8F5] dark:bg-[#091322] text-[#102542] dark:text-slate-100 text-xs sm:text-sm font-semibold hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors whitespace-nowrap"
            >
              <Share2 className="w-4 h-4 text-[#D4A72C] shrink-0" />
              <span>{t.circularShareWhatsAppBtn}</span>
            </a>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {[
            { title: t.circularSubTitle, body: t.circularSubBody },
            { title: t.circularUniformTitle, body: t.circularUniformBody },
            { title: t.circularElectionsTitle, body: t.circularElectionsBody },
            { title: t.circularConductTitle, body: t.circularConductBody },
          ].map((item) => (
            <div
              key={item.title}
              className="rounded-2xl bg-[#FAF8F5] dark:bg-[#091322] border border-[#EFECE6] dark:border-slate-800 p-4 sm:p-5 space-y-1.5"
            >
              <h3 className="text-sm sm:text-base font-bold text-[#102542] dark:text-[#E5B942]">
                {item.title}
              </h3>
              <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
                {item.body}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Ministry Gallery & Fellowship Moments Strip */}
      <section className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
          <div>
            <h2 className="text-xl sm:text-2xl font-bold text-[#102542] dark:text-slate-100">
              {t.galleryHeading}
            </h2>
            <p className="mt-0.5 text-sm text-slate-600 dark:text-slate-300">
              {t.gallerySubheading}
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {galleryStrip.map((photo) => {
            const title = lang === 'sn' ? photo.titleShona : photo.title;
            return (
              <article
                key={photo.id}
                className="group flex flex-col overflow-hidden rounded-2xl border border-[#D4A72C]/55 dark:border-[#D4A72C]/45 bg-white dark:bg-[#102038]"
              >
                <button
                  type="button"
                  onClick={() => setLightboxPhoto(photo)}
                  className="relative h-48 w-full overflow-hidden bg-[#0E2430] text-left"
                >
                  <img
                    src={normalizeAssetUrl(photo.imageUrl)}
                    alt={title}
                    className="h-full w-full object-cover object-center transition-transform duration-300 group-hover:scale-[1.03]"
                  />
                  <div
                    className="absolute inset-0 bg-gradient-to-t from-[#0B1726]/70 via-transparent to-transparent"
                    aria-hidden="true"
                  />
                </button>

                <div className="p-4 flex-1 flex flex-col justify-between gap-3">
                  <div>
                    <p className="text-xs font-medium text-[#0F6E6E] dark:text-[#57B8B8]">
                      {photo.congregation}
                    </p>
                    <h3 className="mt-1 text-sm font-bold text-[#102542] dark:text-slate-100 leading-snug">
                      {title}
                    </h3>
                    {photo.caption ? (
                      <p className="mt-1 text-xs text-slate-600 dark:text-slate-300 line-clamp-2">
                        {photo.caption}
                      </p>
                    ) : null}
                  </div>

                  <button
                    type="button"
                    onClick={() => onUsePhotoInFlyer(normalizeAssetUrl(photo.imageUrl))}
                    className="w-full inline-flex items-center justify-center gap-1.5 min-h-[40px] px-3 py-2 rounded-xl border border-[#D4A72C]/50 text-xs font-semibold text-[#102542] dark:text-[#E5B942] hover:bg-[#D4A72C]/10 transition-colors"
                  >
                    <ImagePlus className="w-3.5 h-3.5 shrink-0" />
                    <span>{t.useInFlyerBtn}</span>
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      {/* Upcoming Schedule, Rehearsals & All Night Prayer Section */}
      <section className="space-y-5">
        <div className="space-y-3.5">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
            <div>
              <h2 className="text-2xl sm:text-3xl font-bold text-[#102542] dark:text-slate-100 [text-wrap:balance]">
                {t.upcomingHeading}
              </h2>
              <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
                {t.upcomingSubheading}
              </p>
            </div>

            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center justify-center gap-2 min-h-[42px] px-4 py-2 rounded-xl border border-[#E6E1D8] dark:border-slate-700 bg-white dark:bg-[#102038] text-xs font-semibold text-[#102542] dark:text-slate-100 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0 self-start sm:self-auto"
            >
              <Printer className="w-4 h-4 text-[#D4A72C] shrink-0" />
              <span>{t.printSavePdfBtn}</span>
            </button>
          </div>

          {/* Regional Hub Filter Chips */}
          <div
            role="tablist"
            aria-label={t.regionalHubLabel}
            className="flex flex-wrap items-center gap-2"
          >
            <button
              type="button"
              role="tab"
              aria-selected={selectedHub === 'all'}
              onClick={() => setSelectedHub('all')}
              className={`min-h-[40px] px-3.5 py-1.5 rounded-xl text-xs font-bold transition-colors whitespace-nowrap ${
                selectedHub === 'all'
                  ? 'bg-[#D4A72C] text-[#102542]'
                  : 'bg-white dark:bg-[#102038] text-[#102542] dark:text-slate-200 border border-[#D4A72C]/55 hover:bg-[#D4A72C]/10'
              }`}
            >
              {t.allHubsLabel}
            </button>
            {hubs.map((hubName) => {
              const active = selectedHub.toLowerCase() === hubName.toLowerCase();
              return (
                <button
                  key={hubName}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setSelectedHub(hubName)}
                  className={`min-h-[40px] px-3.5 py-1.5 rounded-xl text-xs font-semibold transition-colors whitespace-nowrap ${
                    active
                      ? 'bg-[#D4A72C] text-[#102542] font-bold'
                      : 'bg-white dark:bg-[#102038] text-[#102542] dark:text-slate-200 border border-[#D4A72C]/55 hover:bg-[#D4A72C]/10'
                  }`}
                >
                  {hubName}
                </button>
              );
            })}
          </div>

          {/* Event Category Filter */}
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
              const eventHub = event.hub || inferRegionalHub(event.congregation);

              return (
                <article
                  key={event.id}
                  className="flex flex-col justify-between overflow-hidden rounded-2xl border border-[#E6E1D8] dark:border-slate-800 bg-white dark:bg-[#102038]"
                >
                  {event.imageUrl ? (
                    <div className="relative h-44 w-full bg-[#102542] overflow-hidden">
                      <img
                        src={normalizeAssetUrl(event.imageUrl)}
                        alt={displayTitle}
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
                        <span className="text-[#0F6E6E] dark:text-[#57B8B8] font-semibold">
                          {eventHub}
                        </span>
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
                        <span className="inline-flex items-center gap-1.5 font-medium text-[#102542] dark:text-slate-200">
                          <Building2 className="w-3.5 h-3.5 shrink-0 text-[#8C6A10] dark:text-[#E5B942]" />
                          <span>
                            {t.hostedByPrefix} {event.congregation}
                          </span>
                        </span>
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

      {/* Lightbox Modal for Gallery Photo Inspection */}
      {lightboxPhoto ? (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4"
          onClick={() => setLightboxPhoto(null)}
        >
          <div
            className="max-w-3xl w-full rounded-2xl overflow-hidden border border-[#D4A72C]/50 bg-[#0D1A2B] text-white"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="relative bg-black">
              <img
                src={normalizeAssetUrl(lightboxPhoto.imageUrl)}
                alt={lang === 'sn' ? lightboxPhoto.titleShona : lightboxPhoto.title}
                className="w-full max-h-[68vh] object-contain"
              />
              <button
                type="button"
                onClick={() => setLightboxPhoto(null)}
                aria-label="Close"
                className="absolute top-3 right-3 min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl bg-black/65 text-white hover:bg-black/85"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <p className="text-xs font-medium text-[#E5B942]">
                  {lightboxPhoto.congregation}
                </p>
                <h3 className="mt-0.5 text-lg font-bold">
                  {lang === 'sn' ? lightboxPhoto.titleShona : lightboxPhoto.title}
                </h3>
                {lightboxPhoto.caption ? (
                  <p className="mt-1 text-xs text-slate-300">{lightboxPhoto.caption}</p>
                ) : null}
              </div>
              <button
                type="button"
                onClick={() => {
                  const url = normalizeAssetUrl(lightboxPhoto.imageUrl);
                  setLightboxPhoto(null);
                  onUsePhotoInFlyer(url);
                }}
                className="inline-flex items-center justify-center gap-2 min-h-[44px] px-4 py-2 rounded-xl bg-[#D4A72C] text-[#102542] text-xs font-bold shrink-0"
              >
                <ImagePlus className="w-4 h-4" />
                <span>{t.useInFlyerBtn}</span>
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </div>

    {/* Pure-White A4 Print / Save as PDF Schedule View */}
    <section className="print-only space-y-5 text-slate-900 bg-white">
      <div className="flex items-center justify-between gap-4 border-b-2 border-slate-900 pb-3">
        <div className="flex items-center gap-3">
          <img
            src={normalizeAssetUrl(logoUrl)}
            alt="Varwi Vokunyengetera Logo"
            className="w-12 h-12 rounded-full object-cover border border-slate-400"
          />
          <div>
            <p className="text-[10pt] font-bold uppercase tracking-wider text-slate-700">
              Reformed Church in Zimbabwe (RCZ) · Varwi Vokunyengetera International
            </p>
            <h1 className="text-lg font-bold text-slate-900">
              {t.upcomingHeading} — 2027 Roadmap & Schedule
            </h1>
          </div>
        </div>
        <div className="text-right text-[8.5pt] text-slate-600">
          <p>Hub Filter: {selectedHub === 'all' ? t.allHubsLabel : selectedHub}</p>
          <p>Printed: {new Date().toLocaleDateString('en-GB')}</p>
        </div>
      </div>

      {flagshipEvents.length > 0 ? (
        <div className="space-y-2">
          <h2 className="text-xs font-bold uppercase tracking-wider text-slate-800">
            {t.flagshipHeading}
          </h2>
          <div className="grid grid-cols-2 gap-3">
            {flagshipEvents.map((ev) => (
              <div
                key={ev.id}
                className="print-avoid-break rounded border border-slate-300 p-3 bg-white"
              >
                <p className="text-[8.5pt] font-bold text-slate-700">
                  {formatEventCategory(ev.category, lang)} · {ev.hub || inferRegionalHub(ev.congregation)}
                </p>
                <p className="text-[10.5pt] font-bold text-slate-900 mt-0.5">
                  {lang === 'sn' ? ev.titleShona : ev.title}
                </p>
                <p className="text-[8.5pt] text-slate-700 mt-1">
                  {ev.dateIso} · {ev.timeLabel} · {ev.venue}
                </p>
                <p className="text-[8.5pt] text-slate-600 mt-1">
                  {lang === 'sn' ? ev.descriptionShona : ev.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      ) : null}

      <div className="print-avoid-break rounded border border-slate-300 p-3 bg-white space-y-1">
        <p className="text-[9.5pt] font-bold text-slate-900">{t.circularHeading}</p>
        <p className="text-[8.5pt] text-slate-700">
          • {t.circularSubTitle}: {t.circularSubBody}
        </p>
        <p className="text-[8.5pt] text-slate-700">
          • {t.circularUniformTitle}: {t.circularUniformBody}
        </p>
        <p className="text-[8.5pt] text-slate-700">
          • {t.circularElectionsTitle}: {t.circularElectionsBody}
        </p>
      </div>

      <div className="space-y-2">
        <h2 className="text-xs font-bold uppercase tracking-wider text-slate-800">
          Scheduled Gatherings ({filteredEvents.length})
        </h2>
        <table className="print-table">
          <thead>
            <tr>
              <th>Date & Time</th>
              <th>Regional Hub & Congregation</th>
              <th>Gathering & Venue</th>
              <th>Details</th>
            </tr>
          </thead>
          <tbody>
            {filteredEvents.map((ev) => (
              <tr key={ev.id} className="print-avoid-break">
                <td>
                  <div className="font-semibold">{ev.dateIso}</div>
                  <div>{ev.timeLabel}</div>
                </td>
                <td>
                  <div className="font-semibold">{ev.hub || inferRegionalHub(ev.congregation)}</div>
                  <div>{ev.congregation}</div>
                </td>
                <td>
                  <div className="font-semibold">
                    {lang === 'sn' ? ev.titleShona : ev.title}
                  </div>
                  <div>{ev.venue}</div>
                </td>
                <td>{lang === 'sn' ? ev.descriptionShona : ev.description}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
    </>
  );
};
