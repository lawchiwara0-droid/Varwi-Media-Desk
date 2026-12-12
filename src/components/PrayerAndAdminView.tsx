import React, { useEffect, useState } from 'react';
import type { User } from 'firebase/auth';
import {
  Check,
  HeartHandshake,
  Image as ImageIcon,
  KeyRound,
  Lock,
  LogOut,
  Pencil,
  Plus,
  RotateCcw,
  Send,
  ShieldCheck,
  Star,
  Target,
  Trash2,
  Unlock,
  Upload,
} from 'lucide-react';
import type { Dictionary } from '../i18n';
import {
  CONGREGATION_PRESETS,
  DEFAULT_REGIONAL_HUBS,
  inferRegionalHub,
  type EventCategory,
  type GalleryPhoto,
  type Language,
  type MinistryEvent,
  type MinistrySettings,
  type PrayerEntry,
  type PrayerEntryType,
  type SongLanguage,
  type WorshipSong,
} from '../types';
import { compressImageFile } from '../utils/imageUpload';
import { isHeavyRawVideoUrl } from '../utils/videoLinks';
import { normalizeAssetUrl } from '../utils/assetUrl';

interface Props {
  lang: Language;
  t: Dictionary;
  user: User | null;
  onSignIn: () => Promise<void>;
  onSignOut: () => Promise<void>;
  prayers: PrayerEntry[];
  onAddPrayer: (entry: Pick<PrayerEntry, 'type' | 'authorName' | 'location' | 'message'>) => Promise<void>;
  onAmenPrayer: (id: string) => Promise<void>;
  onTogglePrayerVisibility: (id: string, nextStatus: 'public' | 'hidden') => Promise<void>;
  events: MinistryEvent[];
  hubs: string[];
  onAddEvent: (ev: Omit<MinistryEvent, 'id' | 'authorId'>) => Promise<void>;
  onUpdateEvent: (id: string, ev: Omit<MinistryEvent, 'id' | 'authorId'>) => Promise<void>;
  onDeleteEvent: (id: string) => Promise<void>;
  songs: WorshipSong[];
  onAddSong: (song: Omit<WorshipSong, 'id' | 'authorId'>) => Promise<void>;
  onDeleteSong: (id: string) => Promise<void>;
  gallery: GalleryPhoto[];
  onAddGalleryPhoto: (photo: Omit<GalleryPhoto, 'id'>) => void;
  onReplaceGalleryPhoto: (id: string, nextImageUrl: string) => void;
  onSetHeroGalleryPhoto: (id: string) => void;
  onDeleteGalleryPhoto: (id: string) => void;
  onResetGallery: () => void;
  logoUrl: string;
  onUpdateLogo: (nextLogoUrl: string) => void;
  onResetLogo: () => void;
  settings: MinistrySettings;
  onSaveSettings: (next: MinistrySettings) => Promise<void>;
  isAdminUnlocked: boolean;
  onUnlockAdmin: (pin: string) => boolean;
  onLockAdmin: () => void;
  onUpdateAdminPin: (nextPin: string) => Promise<void>;
}

export const PrayerAndAdminView: React.FC<Props> = ({
  t,
  user,
  onSignIn,
  onSignOut,
  prayers,
  onAddPrayer,
  onAmenPrayer,
  onTogglePrayerVisibility,
  events,
  hubs,
  onAddEvent,
  onUpdateEvent,
  onDeleteEvent,
  songs,
  onAddSong,
  onDeleteSong,
  gallery,
  onAddGalleryPhoto,
  onReplaceGalleryPhoto,
  onSetHeroGalleryPhoto,
  onDeleteGalleryPhoto,
  onResetGallery,
  logoUrl,
  onUpdateLogo,
  onResetLogo,
  settings,
  onSaveSettings,
  isAdminUnlocked,
  onUnlockAdmin,
  onLockAdmin,
  onUpdateAdminPin,
}) => {
  const [subTab, setSubTab] = useState<'wall' | 'admin'>('wall');

  // Prayer submission state
  const [entryType, setEntryType] = useState<PrayerEntryType>('prayer');
  const [authorName, setAuthorName] = useState('');
  const [location, setLocation] = useState('');
  const [message, setMessage] = useState('');
  const [submittingPrayer, setSubmittingPrayer] = useState(false);
  const [prayedIds, setPrayedIds] = useState<Record<string, boolean>>(() => {
    try {
      const raw = localStorage.getItem('varwi_v1_prayed_ids');
      return raw ? (JSON.parse(raw) as Record<string, boolean>) : {};
    } catch {
      return {};
    }
  });

  // Admin unlock form state
  const [pinInput, setPinInput] = useState('');
  const [pinError, setPinError] = useState('');
  const [feedbackMsg, setFeedbackMsg] = useState('');

  // Admin: Add / Edit Event state
  const [editingEventId, setEditingEventId] = useState<string | null>(null);
  const [evtTitle, setEvtTitle] = useState('');
  const [evtTitleShona, setEvtTitleShona] = useState('');
  const [evtCategory, setEvtCategory] = useState<EventCategory>('rehearsal');
  const [evtHub, setEvtHub] = useState<string>(hubs[0] || 'Masvingo Hub');
  const [evtCongregation, setEvtCongregation] = useState('Masvingo');
  const [evtDate, setEvtDate] = useState('2026-12-25');
  const [evtTime, setEvtTime] = useState('14:00 - 17:00 CAT');
  const [evtVenue, setEvtVenue] = useState('RCZ Masvingo Sanctuary');
  const [evtDesc, setEvtDesc] = useState('');
  const [evtDescShona, setEvtDescShona] = useState('');

  // Admin: Add Song state
  const [songTitle, setSongTitle] = useState('');
  const [songTitleShona, setSongTitleShona] = useState('');
  const [songLang, setSongLang] = useState<SongLanguage>('bilingual');
  const [songKey, setSongKey] = useState('G Major');
  const [songTempo, setSongTempo] = useState('76 BPM · Worship');
  const [songNotes, setSongNotes] = useState('');
  const [songLyrics, setSongLyrics] = useState('');
  const [songMediaUrl, setSongMediaUrl] = useState('');
  const [songMediaWarning, setSongMediaWarning] = useState('');

  // Admin: Gallery Upload state
  const [galTitle, setGalTitle] = useState('');
  const [galCongregation, setGalCongregation] = useState('Harare Central');
  const [galCaption, setGalCaption] = useState('');

  // Admin: Social Links, Hubs & PIN state
  const [whatsappUrl, setWhatsappUrl] = useState(settings.whatsappChannelUrl);
  const [youtubeUrl, setYoutubeUrl] = useState(settings.youtubeUrl);
  const [facebookUrl, setFacebookUrl] = useState(settings.facebookUrl);
  const [tiktokUrl, setTiktokUrl] = useState(settings.tiktokUrl);
  const [newHubName, setNewHubName] = useState('');
  const [benchmarkInput, setBenchmarkInput] = useState<string>(
    String(settings.membershipBenchmark ?? 79),
  );
  const [newPin, setNewPin] = useState('');

  useEffect(() => {
    setWhatsappUrl(settings.whatsappChannelUrl);
    setYoutubeUrl(settings.youtubeUrl);
    setFacebookUrl(settings.facebookUrl);
    setTiktokUrl(settings.tiktokUrl);
    setBenchmarkInput(String(settings.membershipBenchmark ?? 79));
  }, [settings, isAdminUnlocked]);

  const flashFeedback = (msg: string) => {
    setFeedbackMsg(msg);
    window.setTimeout(() => setFeedbackMsg(''), 3000);
  };

  const resetEventForm = () => {
    setEditingEventId(null);
    setEvtTitle('');
    setEvtTitleShona('');
    setEvtCategory('rehearsal');
    setEvtHub(hubs[0] || 'Masvingo Hub');
    setEvtCongregation('Masvingo');
    setEvtDate('2026-12-25');
    setEvtTime('14:00 - 17:00 CAT');
    setEvtVenue('RCZ Masvingo Sanctuary');
    setEvtDesc('');
    setEvtDescShona('');
  };

  const startEditingEvent = (ev: MinistryEvent) => {
    setEditingEventId(ev.id);
    setEvtTitle(ev.title);
    setEvtTitleShona(ev.titleShona);
    setEvtCategory(ev.category);
    setEvtHub(ev.hub || inferRegionalHub(ev.congregation));
    setEvtCongregation(ev.congregation || 'Harare Central');
    setEvtDate(ev.dateIso);
    setEvtTime(ev.timeLabel);
    setEvtVenue(ev.venue);
    setEvtDesc(ev.description);
    setEvtDescShona(ev.descriptionShona);
  };

  const handlePrayerSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (message.trim().length < 5) return;
    setSubmittingPrayer(true);
    try {
      await onAddPrayer({
        type: entryType,
        authorName: authorName.trim() || 'Anonymous',
        location: location.trim() || 'Zimbabwe',
        message: message.trim(),
      });
      setMessage('');
      flashFeedback(t.savedToast);
    } finally {
      setSubmittingPrayer(false);
    }
  };

  const handleAmen = async (id: string) => {
    if (prayedIds[id]) return;
    const next = { ...prayedIds, [id]: true };
    setPrayedIds(next);
    try {
      localStorage.setItem('varwi_v1_prayed_ids', JSON.stringify(next));
    } catch {
      // Ignore quota errors
    }
    await onAmenPrayer(id);
  };

  const handleUnlock = (e: React.FormEvent) => {
    e.preventDefault();
    if (onUnlockAdmin(pinInput)) {
      setPinError('');
      setPinInput('');
      setWhatsappUrl(settings.whatsappChannelUrl);
      setYoutubeUrl(settings.youtubeUrl);
      setFacebookUrl(settings.facebookUrl);
      setTiktokUrl(settings.tiktokUrl);
      setBenchmarkInput(String(settings.membershipBenchmark ?? 79));
    } else {
      setPinError(t.invalidPinError);
    }
  };

  const handleSaveEvent = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!evtTitle.trim() || !evtDesc.trim()) return;
    const payload: Omit<MinistryEvent, 'id' | 'authorId'> = {
      title: evtTitle.trim(),
      titleShona: evtTitleShona.trim() || evtTitle.trim(),
      category: evtCategory,
      hub: evtHub || inferRegionalHub(evtCongregation),
      congregation: evtCongregation.trim() || 'Harare Central',
      dateIso: evtDate,
      timeLabel: evtTime.trim() || '18:00 CAT',
      venue: evtVenue.trim() || 'Sanctuary & Online',
      description: evtDesc.trim(),
      descriptionShona: evtDescShona.trim() || evtDesc.trim(),
      isPublished: true,
    };

    if (editingEventId) {
      await onUpdateEvent(editingEventId, payload);
    } else {
      await onAddEvent(payload);
    }
    resetEventForm();
    flashFeedback(t.savedToast);
  };

  const handleCreateSong = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!songTitle.trim() || songLyrics.trim().length < 10) return;
    if (songMediaUrl.trim() && isHeavyRawVideoUrl(songMediaUrl)) {
      setSongMediaWarning(t.adminVideoRawWarning);
      return;
    }
    setSongMediaWarning('');
    await onAddSong({
      title: songTitle.trim(),
      titleShona: songTitleShona.trim() || songTitle.trim(),
      language: songLang,
      musicalKey: songKey.trim() || 'G Major',
      tempo: songTempo.trim() || '74 BPM',
      instrumentationNotes: songNotes.trim(),
      lyrics: songLyrics.trim(),
      mediaUrl: songMediaUrl.trim(),
      isPublished: true,
    });
    setSongTitle('');
    setSongTitleShona('');
    setSongNotes('');
    setSongLyrics('');
    setSongMediaUrl('');
    flashFeedback(t.savedToast);
  };

  const handleUploadNewGalleryPhoto = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const compressed = await compressImageFile(file, 1200, 0.82);
      const titleText = galTitle.trim() || file.name.replace(/\.[^.]+$/, '') || 'Team Photo';
      onAddGalleryPhoto({
        title: titleText,
        titleShona: titleText,
        caption: galCaption.trim() || 'Praise & Worship Media Team',
        congregation: galCongregation.trim() || 'Harare Central',
        imageUrl: compressed,
        isHero: false,
      });
      setGalTitle('');
      setGalCaption('');
      flashFeedback(t.savedToast);
    } finally {
      e.target.value = '';
    }
  };

  const handleReplacePhoto = async (
    id: string,
    e: React.ChangeEvent<HTMLInputElement>,
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const compressed = await compressImageFile(file, 1200, 0.82);
      onReplaceGalleryPhoto(id, compressed);
      flashFeedback(t.savedToast);
    } finally {
      e.target.value = '';
    }
  };

  const handleLogoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const compressed = await compressImageFile(file, 512, 0.9);
      onUpdateLogo(compressed);
      flashFeedback(t.savedToast);
    } finally {
      e.target.value = '';
    }
  };

  const handleSaveLinks = async (e: React.FormEvent) => {
    e.preventDefault();
    await onSaveSettings({
      ...settings,
      whatsappChannelUrl: whatsappUrl.trim(),
      youtubeUrl: youtubeUrl.trim(),
      facebookUrl: facebookUrl.trim(),
      tiktokUrl: tiktokUrl.trim(),
      customHubs: settings.customHubs || [],
      membershipBenchmark: settings.membershipBenchmark ?? 79,
    });
    flashFeedback(t.savedToast);
  };

  const handleSaveBenchmark = async (e: React.FormEvent) => {
    e.preventDefault();
    const parsed = Number.parseInt(benchmarkInput, 10);
    const clamped =
      Number.isFinite(parsed) && parsed >= 1 ? Math.min(10000, parsed) : 79;
    setBenchmarkInput(String(clamped));
    await onSaveSettings({
      ...settings,
      membershipBenchmark: clamped,
    });
    flashFeedback(t.savedToast);
  };

  const handleAddHub = async (hubToAddRaw: string) => {
    const clean = hubToAddRaw.trim();
    if (clean.length < 2) return;
    const existingLower = new Set(hubs.map((h) => h.toLowerCase()));
    if (existingLower.has(clean.toLowerCase())) {
      setNewHubName('');
      return;
    }
    const nextCustom = [...(settings.customHubs || []), clean].slice(0, 20);
    await onSaveSettings({
      ...settings,
      customHubs: nextCustom,
    });
    setNewHubName('');
    flashFeedback(t.savedToast);
  };

  const handleRemoveCustomHub = async (hubName: string) => {
    const nextCustom = (settings.customHubs || []).filter(
      (h) => h.toLowerCase() !== hubName.toLowerCase(),
    );
    await onSaveSettings({
      ...settings,
      customHubs: nextCustom,
    });
    flashFeedback(t.savedToast);
  };

  const handlePinUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = newPin.replace(/[^0-9]/g, '');
    if (cleaned.length < 4 || cleaned.length > 12) return;
    await onUpdateAdminPin(cleaned);
    setNewPin('');
    flashFeedback(t.savedToast);
  };

  const publicPrayers = prayers.filter((p) => p.status === 'public');

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h2 className="text-2xl sm:text-3xl font-bold text-[#102542] dark:text-slate-100">
            {t.prayerHeading}
          </h2>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
            {t.prayerSubheading}
          </p>
        </div>

        <div className="inline-flex p-1 rounded-xl bg-white dark:bg-[#102038] border border-[#E6E1D8] dark:border-slate-800 self-start">
          <button
            type="button"
            onClick={() => setSubTab('wall')}
            className={`min-h-[44px] px-4 py-2 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap ${
              subTab === 'wall'
                ? 'bg-[#102542] text-white dark:bg-[#D4A72C] dark:text-[#102542]'
                : 'text-slate-700 dark:text-slate-300'
            }`}
          >
            {t.tabPrayerWall}
          </button>
          <button
            type="button"
            onClick={() => setSubTab('admin')}
            className={`min-h-[44px] px-4 py-2 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap ${
              subTab === 'admin'
                ? 'bg-[#102542] text-white dark:bg-[#D4A72C] dark:text-[#102542]'
                : 'text-slate-700 dark:text-slate-300'
            }`}
          >
            {t.tabMediaAdmin}
          </button>
        </div>
      </div>

      {feedbackMsg ? (
        <div className="rounded-xl border border-emerald-200 dark:border-emerald-800 bg-emerald-50 dark:bg-emerald-950/50 px-4 py-3 text-xs font-semibold text-emerald-800 dark:text-emerald-200 flex items-center gap-2">
          <Check className="w-4 h-4 shrink-0" />
          <span>{feedbackMsg}</span>
        </div>
      ) : null}

      {/* Cloud Account Bar */}
      <div className="rounded-2xl border border-[#E6E1D8] dark:border-slate-800 bg-white dark:bg-[#102038] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="text-xs text-slate-600 dark:text-slate-300">
          {user ? (
            <span>
              <strong className="text-[#102542] dark:text-slate-100">{t.signedInAs}</strong>{' '}
              {user.displayName || user.email}
            </span>
          ) : (
            <span>{t.cloudSyncHint}</span>
          )}
        </div>
        {user ? (
          <button
            type="button"
            onClick={() => void onSignOut()}
            className="inline-flex items-center justify-center gap-1.5 min-h-[44px] px-3.5 py-2 rounded-xl border border-[#E6E1D8] dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 whitespace-nowrap shrink-0"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>{t.signOut}</span>
          </button>
        ) : (
          <button
            type="button"
            onClick={() => void onSignIn()}
            className="inline-flex items-center justify-center gap-2 min-h-[44px] px-4 py-2 rounded-xl bg-[#102542] text-white dark:bg-[#D4A72C] dark:text-[#102542] text-xs font-semibold hover:opacity-90 whitespace-nowrap shrink-0"
          >
            <ShieldCheck className="w-4 h-4" />
            <span>{t.connectGoogleSync}</span>
          </button>
        )}
      </div>

      {subTab === 'wall' ? (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <form
            onSubmit={(e) => void handlePrayerSubmit(e)}
            className="lg:col-span-5 rounded-2xl border border-[#E6E1D8] dark:border-slate-800 bg-white dark:bg-[#102038] p-5 sm:p-6 space-y-4"
          >
            <h3 className="text-lg font-bold text-[#102542] dark:text-slate-100">
              {t.submitPrayerTitle}
            </h3>

            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setEntryType('prayer')}
                className={`min-h-[44px] px-3 py-2 rounded-xl text-xs font-semibold transition-colors ${
                  entryType === 'prayer'
                    ? 'bg-[#102542] text-white dark:bg-[#D4A72C] dark:text-[#102542]'
                    : 'border border-[#E6E1D8] dark:border-slate-700 text-slate-700 dark:text-slate-300'
                }`}
              >
                {t.typePrayer}
              </button>
              <button
                type="button"
                onClick={() => setEntryType('testimony')}
                className={`min-h-[44px] px-3 py-2 rounded-xl text-xs font-semibold transition-colors ${
                  entryType === 'testimony'
                    ? 'bg-[#102542] text-white dark:bg-[#D4A72C] dark:text-[#102542]'
                    : 'border border-[#E6E1D8] dark:border-slate-700 text-slate-700 dark:text-slate-300'
                }`}
              >
                {t.typeTestimony}
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  {t.nameLabel}
                </label>
                <input
                  type="text"
                  maxLength={80}
                  value={authorName}
                  onChange={(e) => setAuthorName(e.target.value)}
                  placeholder={t.namePlaceholder}
                  className="w-full min-h-[44px] px-3.5 py-2 rounded-xl border border-[#E6E1D8] dark:border-slate-700 bg-[#FAF8F5] dark:bg-[#091322] text-sm text-[#102542] dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-[#D4A72C]"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  {t.locationLabel}
                </label>
                <input
                  type="text"
                  maxLength={80}
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  placeholder={t.locationPlaceholder}
                  className="w-full min-h-[44px] px-3.5 py-2 rounded-xl border border-[#E6E1D8] dark:border-slate-700 bg-[#FAF8F5] dark:bg-[#091322] text-sm text-[#102542] dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-[#D4A72C]"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                {t.messageLabel}
              </label>
              <textarea
                required
                minLength={5}
                maxLength={1200}
                rows={4}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder={t.messagePlaceholder}
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#E6E1D8] dark:border-slate-700 bg-[#FAF8F5] dark:bg-[#091322] text-sm text-[#102542] dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-[#D4A72C]"
              />
            </div>

            <button
              type="submit"
              disabled={submittingPrayer || message.trim().length < 5}
              className="w-full inline-flex items-center justify-center gap-2 min-h-[48px] px-5 py-3 rounded-xl bg-[#D4A72C] text-[#102542] text-sm font-bold hover:bg-[#e0b43b] transition-colors disabled:opacity-60"
            >
              <Send className="w-4 h-4" />
              <span>{t.submitEntryBtn}</span>
            </button>
          </form>

          <div className="lg:col-span-7 space-y-4">
            {publicPrayers.map((entry) => {
              const alreadyPrayed = Boolean(prayedIds[entry.id]);
              return (
                <article
                  key={entry.id}
                  className="rounded-2xl border border-[#E6E1D8] dark:border-slate-800 bg-white dark:bg-[#102038] p-5 sm:p-6 space-y-3"
                >
                  <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs font-medium text-[#8C6A10] dark:text-[#E5B942]">
                    <span>
                      {entry.type === 'testimony' ? t.typeTestimony : t.typePrayer}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span className="text-[#102542] dark:text-slate-200 font-semibold">
                      {entry.authorName}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span className="text-slate-500 dark:text-slate-400">
                      {entry.location}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span className="text-slate-500 dark:text-slate-400">
                      {entry.createdAtLabel}
                    </span>
                  </div>

                  <p className="text-sm sm:text-base text-[#102542] dark:text-slate-100 leading-relaxed">
                    {entry.message}
                  </p>

                  <div className="pt-2">
                    <button
                      type="button"
                      onClick={() => void handleAmen(entry.id)}
                      disabled={alreadyPrayed}
                      className={`inline-flex items-center gap-2 min-h-[44px] px-4 py-2 rounded-xl text-xs font-semibold transition-colors ${
                        alreadyPrayed
                          ? 'bg-[#102542]/10 text-[#102542] dark:bg-[#D4A72C]/20 dark:text-[#E5B942]'
                          : 'border border-[#E6E1D8] dark:border-slate-700 text-[#102542] dark:text-slate-100 hover:bg-slate-50 dark:hover:bg-slate-800'
                      }`}
                    >
                      <HeartHandshake className="w-4 h-4" />
                      <span>{alreadyPrayed ? t.prayedBtn : t.prayAmenBtn}</span>
                      <span className="font-mono-tabular">({entry.amenCount})</span>
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      ) : !isAdminUnlocked ? (
        <form
          onSubmit={handleUnlock}
          className="max-w-md rounded-2xl border border-[#E6E1D8] dark:border-slate-800 bg-white dark:bg-[#102038] p-6 space-y-4"
        >
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#102542] text-[#D4A72C] flex items-center justify-center shrink-0">
              <Lock className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-lg font-bold text-[#102542] dark:text-slate-100">
                {t.adminDeskTitle}
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {t.adminDeskSubtitle}
              </p>
            </div>
          </div>

          <div>
            <label
              htmlFor="admin-pin-input"
              className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5"
            >
              {t.enterPinLabel}
            </label>
            <input
              id="admin-pin-input"
              type="password"
              inputMode="numeric"
              maxLength={12}
              value={pinInput}
              onChange={(e) => setPinInput(e.target.value)}
              placeholder="••••"
              className="w-full min-h-[44px] px-3.5 py-2 rounded-xl border border-[#E6E1D8] dark:border-slate-700 bg-[#FAF8F5] dark:bg-[#091322] text-sm font-mono-tabular text-[#102542] dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-[#D4A72C]"
            />
          </div>

          {pinError ? (
            <p className="text-xs font-semibold text-rose-600 dark:text-rose-400">
              {pinError}
            </p>
          ) : null}

          <button
            type="submit"
            className="w-full inline-flex items-center justify-center gap-2 min-h-[44px] px-4 py-2.5 rounded-xl bg-[#102542] text-white dark:bg-[#D4A72C] dark:text-[#102542] text-sm font-semibold"
          >
            <Unlock className="w-4 h-4" />
            <span>{t.unlockDeskBtn}</span>
          </button>
        </form>
      ) : (
        <div className="space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#E6E1D8] dark:border-slate-800 bg-white dark:bg-[#102038] p-4 sm:p-5">
            <div>
              <h3 className="text-lg font-bold text-[#102542] dark:text-slate-100">
                {t.adminDeskTitle}
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {user ? t.cloudSyncActive : t.cloudSyncHint}
              </p>
            </div>
            <button
              type="button"
              onClick={onLockAdmin}
              className="inline-flex items-center gap-1.5 min-h-[44px] px-3.5 py-2 rounded-xl border border-[#E6E1D8] dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200"
            >
              <Lock className="w-3.5 h-3.5" />
              <span>{t.lockDeskBtn}</span>
            </button>
          </div>

          {/* Official RCZ Crest Logo Manager */}
          <div className="rounded-2xl border border-[#D4A72C]/45 bg-white dark:bg-[#102038] p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-center gap-4 min-w-0">
              <img
                src={normalizeAssetUrl(logoUrl)}
                alt="Official RCZ Crest"
                className="w-14 h-14 rounded-full object-cover border-2 border-[#D4A72C] bg-[#102542] shrink-0"
              />
              <div className="min-w-0">
                <h4 className="text-base font-bold text-[#102542] dark:text-slate-100">
                  {t.adminLogoTitle}
                </h4>
                <p className="text-xs text-slate-600 dark:text-slate-300 mt-0.5">
                  {t.adminLogoDesc}
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2 shrink-0">
              <label className="inline-flex items-center justify-center gap-2 min-h-[44px] px-4 py-2 rounded-xl bg-[#D4A72C] text-[#102542] text-xs font-bold cursor-pointer hover:bg-[#e0b43b] whitespace-nowrap">
                <Upload className="w-4 h-4 shrink-0" />
                <span>{t.adminUploadLogoBtn}</span>
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) => void handleLogoUpload(e)}
                  className="hidden"
                />
              </label>
              <button
                type="button"
                onClick={() => {
                  onResetLogo();
                  flashFeedback(t.savedToast);
                }}
                className="inline-flex items-center gap-1.5 min-h-[44px] px-3.5 py-2 rounded-xl border border-[#E6E1D8] dark:border-slate-700 text-xs font-semibold text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 whitespace-nowrap"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>{t.adminResetLogoBtn}</span>
              </button>
            </div>
          </div>

          {/* Media Gallery Manager */}
          <div className="rounded-2xl border border-[#D4A72C]/45 bg-white dark:bg-[#102038] p-5 sm:p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h4 className="text-base font-bold text-[#102542] dark:text-slate-100 flex items-center gap-2">
                <ImageIcon className="w-4 h-4 text-[#D4A72C]" />
                <span>{t.adminGalleryTitle}</span>
              </h4>
              <button
                type="button"
                onClick={() => {
                  onResetGallery();
                  flashFeedback(t.savedToast);
                }}
                className="inline-flex items-center gap-1.5 min-h-[38px] px-3 py-1.5 rounded-xl border border-[#E6E1D8] dark:border-slate-700 text-xs font-semibold text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>{t.adminResetGallery}</span>
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-4 gap-2.5">
              <input
                type="text"
                maxLength={80}
                value={galTitle}
                onChange={(e) => setGalTitle(e.target.value)}
                placeholder="Photo title (e.g. Choir Uniform)"
                className="min-h-[44px] px-3.5 py-2 rounded-xl border border-[#E6E1D8] dark:border-slate-700 bg-[#FAF8F5] dark:bg-[#091322] text-sm text-[#102542] dark:text-slate-100"
              />
              <input
                type="text"
                maxLength={80}
                value={galCongregation}
                onChange={(e) => setGalCongregation(e.target.value)}
                placeholder="Congregation / Post"
                className="min-h-[44px] px-3.5 py-2 rounded-xl border border-[#E6E1D8] dark:border-slate-700 bg-[#FAF8F5] dark:bg-[#091322] text-sm text-[#102542] dark:text-slate-100"
              />
              <input
                type="text"
                maxLength={140}
                value={galCaption}
                onChange={(e) => setGalCaption(e.target.value)}
                placeholder="Short caption"
                className="min-h-[44px] px-3.5 py-2 rounded-xl border border-[#E6E1D8] dark:border-slate-700 bg-[#FAF8F5] dark:bg-[#091322] text-sm text-[#102542] dark:text-slate-100"
              />
              <label className="inline-flex items-center justify-center gap-2 min-h-[44px] px-4 py-2 rounded-xl bg-[#D4A72C] text-[#102542] text-xs font-bold cursor-pointer hover:bg-[#e0b43b]">
                <Upload className="w-4 h-4 shrink-0" />
                <span className="truncate">{t.adminUploadGalleryPhoto}</span>
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) => void handleUploadNewGalleryPhoto(e)}
                  className="hidden"
                />
              </label>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 pt-2">
              {gallery.map((photo) => (
                <div
                  key={photo.id}
                  className="rounded-xl border border-[#E6E1D8] dark:border-slate-800 bg-[#FAF8F5] dark:bg-[#091322] overflow-hidden flex flex-col justify-between"
                >
                  <div className="relative h-32 bg-[#0D1A2B]">
                    <img
                      src={normalizeAssetUrl(photo.imageUrl)}
                      alt={photo.title}
                      className="h-full w-full object-cover"
                    />
                  </div>
                  <div className="p-3 space-y-2">
                    <p className="text-xs font-bold text-[#102542] dark:text-slate-100 truncate">
                      {photo.title}
                    </p>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                      {photo.congregation}
                    </p>
                    <div className="flex flex-wrap items-center gap-1.5 pt-1">
                      <button
                        type="button"
                        onClick={() => {
                          onSetHeroGalleryPhoto(photo.id);
                          flashFeedback(t.savedToast);
                        }}
                        className={`inline-flex items-center gap-1 min-h-[34px] px-2.5 rounded-lg text-[11px] font-semibold ${
                          photo.isHero
                            ? 'bg-[#102542] text-[#E5B942] dark:bg-[#D4A72C] dark:text-[#102542]'
                            : 'border border-[#E6E1D8] dark:border-slate-700 text-[#102542] dark:text-slate-200'
                        }`}
                      >
                        <Star className="w-3 h-3" />
                        <span>{photo.isHero ? t.adminActiveHero : t.adminSetHeroBtn}</span>
                      </button>

                      <label className="inline-flex items-center gap-1 min-h-[34px] px-2.5 rounded-lg border border-[#E6E1D8] dark:border-slate-700 text-[11px] font-semibold text-[#102542] dark:text-slate-200 cursor-pointer hover:bg-white dark:hover:bg-slate-800">
                        <Upload className="w-3 h-3" />
                        <span>{t.adminReplacePhotoBtn}</span>
                        <input
                          type="file"
                          accept="image/*"
                          onChange={(e) => void handleReplacePhoto(photo.id, e)}
                          className="hidden"
                        />
                      </label>

                      {gallery.length > 1 ? (
                        <button
                          type="button"
                          onClick={() => onDeleteGalleryPhoto(photo.id)}
                          aria-label={`${t.deleteBtn} ${photo.title}`}
                          className="min-h-[34px] min-w-[34px] flex items-center justify-center rounded-lg text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40 ml-auto"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      ) : null}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Add or Edit Schedule Event */}
            <form
              onSubmit={(e) => void handleSaveEvent(e)}
              className="rounded-2xl border border-[#E6E1D8] dark:border-slate-800 bg-white dark:bg-[#102038] p-5 sm:p-6 space-y-3.5"
            >
              <div className="flex items-center justify-between gap-2">
                <h4 className="text-base font-bold text-[#102542] dark:text-slate-100 flex items-center gap-2">
                  <Plus className="w-4 h-4 text-[#D4A72C]" />
                  <span>{editingEventId ? t.adminEditEvent : t.adminAddEvent}</span>
                </h4>
                {editingEventId ? (
                  <button
                    type="button"
                    onClick={resetEventForm}
                    className="text-xs font-semibold text-slate-500 hover:text-[#102542] dark:hover:text-white"
                  >
                    {t.adminCancelEdit}
                  </button>
                ) : null}
              </div>

              <input
                type="text"
                required
                maxLength={140}
                value={evtTitle}
                onChange={(e) => setEvtTitle(e.target.value)}
                placeholder="Event title (English)"
                className="w-full min-h-[44px] px-3.5 py-2 rounded-xl border border-[#E6E1D8] dark:border-slate-700 bg-[#FAF8F5] dark:bg-[#091322] text-sm text-[#102542] dark:text-slate-100"
              />
              <input
                type="text"
                maxLength={140}
                value={evtTitleShona}
                onChange={(e) => setEvtTitleShona(e.target.value)}
                placeholder="Musoro wechirongwa (ChiShona)"
                className="w-full min-h-[44px] px-3.5 py-2 rounded-xl border border-[#E6E1D8] dark:border-slate-700 bg-[#FAF8F5] dark:bg-[#091322] text-sm text-[#102542] dark:text-slate-100"
              />
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <select
                  value={evtHub}
                  onChange={(e) => setEvtHub(e.target.value)}
                  aria-label={t.regionalHubLabel}
                  className="min-h-[44px] px-3 py-2 rounded-xl border border-[#E6E1D8] dark:border-slate-700 bg-[#FAF8F5] dark:bg-[#091322] text-sm text-[#102542] dark:text-slate-100"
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
                  list="admin-evt-congregation-list"
                  maxLength={120}
                  value={evtCongregation}
                  onChange={(e) => setEvtCongregation(e.target.value)}
                  placeholder={t.congregationLabel}
                  className="w-full min-h-[44px] px-3.5 py-2 rounded-xl border border-[#E6E1D8] dark:border-slate-700 bg-[#FAF8F5] dark:bg-[#091322] text-sm text-[#102542] dark:text-slate-100"
                />
              </div>
              <datalist id="admin-evt-congregation-list">
                {CONGREGATION_PRESETS.map((c) => (
                  <option key={c} value={c} />
                ))}
              </datalist>

              <div className="grid grid-cols-2 gap-2.5">
                <select
                  value={evtCategory}
                  onChange={(e) => setEvtCategory(e.target.value as EventCategory)}
                  className="min-h-[44px] px-3 py-2 rounded-xl border border-[#E6E1D8] dark:border-slate-700 bg-[#FAF8F5] dark:bg-[#091322] text-sm text-[#102542] dark:text-slate-100"
                >
                  <option value="rehearsal">Hub Rehearsal</option>
                  <option value="annual_seminar">Annual Seminar</option>
                  <option value="main_conference">Main International Conference</option>
                  <option value="all_night">All Night Prayer</option>
                  <option value="prayer_rally">Prayer Rally</option>
                  <option value="sunday_ministration">Sunday Ministration</option>
                  <option value="crusade">Crusade</option>
                </select>
                <input
                  type="date"
                  required
                  value={evtDate}
                  onChange={(e) => setEvtDate(e.target.value)}
                  className="min-h-[44px] px-3 py-2 rounded-xl border border-[#E6E1D8] dark:border-slate-700 bg-[#FAF8F5] dark:bg-[#091322] text-sm font-mono-tabular text-[#102542] dark:text-slate-100"
                />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <input
                  type="text"
                  maxLength={64}
                  value={evtTime}
                  onChange={(e) => setEvtTime(e.target.value)}
                  placeholder="21:00 - 05:00 CAT"
                  className="min-h-[44px] px-3.5 py-2 rounded-xl border border-[#E6E1D8] dark:border-slate-700 bg-[#FAF8F5] dark:bg-[#091322] text-sm text-[#102542] dark:text-slate-100"
                />
                <input
                  type="text"
                  maxLength={160}
                  value={evtVenue}
                  onChange={(e) => setEvtVenue(e.target.value)}
                  placeholder="Venue or Online link"
                  className="min-h-[44px] px-3.5 py-2 rounded-xl border border-[#E6E1D8] dark:border-slate-700 bg-[#FAF8F5] dark:bg-[#091322] text-sm text-[#102542] dark:text-slate-100"
                />
              </div>
              <textarea
                rows={2}
                required
                maxLength={800}
                value={evtDesc}
                onChange={(e) => setEvtDesc(e.target.value)}
                placeholder="Event description (English)"
                className="w-full px-3.5 py-2 rounded-xl border border-[#E6E1D8] dark:border-slate-700 bg-[#FAF8F5] dark:bg-[#091322] text-sm text-[#102542] dark:text-slate-100"
              />
              <textarea
                rows={2}
                maxLength={800}
                value={evtDescShona}
                onChange={(e) => setEvtDescShona(e.target.value)}
                placeholder="Tsananguro yeChirongwa (ChiShona)"
                className="w-full px-3.5 py-2 rounded-xl border border-[#E6E1D8] dark:border-slate-700 bg-[#FAF8F5] dark:bg-[#091322] text-sm text-[#102542] dark:text-slate-100"
              />
              <button
                type="submit"
                className="w-full min-h-[44px] px-4 py-2.5 rounded-xl bg-[#D4A72C] text-[#102542] text-sm font-bold"
              >
                {editingEventId ? t.adminUpdateEvent : t.adminAddEvent}
              </button>

              <div className="pt-3 border-t border-[#EFECE6] dark:border-slate-800 space-y-2 max-h-56 overflow-y-auto">
                {events.map((ev) => (
                  <div
                    key={ev.id}
                    className="flex items-center justify-between gap-2 text-xs py-1.5"
                  >
                    <div className="min-w-0 truncate">
                      <span className="font-semibold text-[#102542] dark:text-slate-100">
                        {ev.title}
                      </span>{' '}
                      <span className="text-[#0F6E6E] dark:text-[#57B8B8]">
                        · {ev.hub || inferRegionalHub(ev.congregation)}
                      </span>{' '}
                      <span className="text-slate-500">· {ev.congregation} ·</span>{' '}
                      <span className="text-slate-500 font-mono-tabular">{ev.dateIso}</span>
                    </div>
                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        type="button"
                        onClick={() => startEditingEvent(ev)}
                        aria-label={`${t.editBtn} ${ev.title}`}
                        className="min-h-[36px] px-2.5 rounded-lg text-[#102542] dark:text-[#E5B942] hover:bg-slate-100 dark:hover:bg-slate-800"
                      >
                        <Pencil className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => void onDeleteEvent(ev.id)}
                        aria-label={`${t.deleteBtn} ${ev.title}`}
                        className="min-h-[36px] px-2.5 rounded-lg text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </form>

            {/* Add Worship Song */}
            <form
              onSubmit={(e) => void handleCreateSong(e)}
              className="rounded-2xl border border-[#E6E1D8] dark:border-slate-800 bg-white dark:bg-[#102038] p-5 sm:p-6 space-y-3.5"
            >
              <h4 className="text-base font-bold text-[#102542] dark:text-slate-100 flex items-center gap-2">
                <Plus className="w-4 h-4 text-[#D4A72C]" />
                <span>{t.adminAddSong}</span>
              </h4>
              <input
                type="text"
                required
                maxLength={140}
                value={songTitle}
                onChange={(e) => setSongTitle(e.target.value)}
                placeholder="Song title"
                className="w-full min-h-[44px] px-3.5 py-2 rounded-xl border border-[#E6E1D8] dark:border-slate-700 bg-[#FAF8F5] dark:bg-[#091322] text-sm text-[#102542] dark:text-slate-100"
              />
              <input
                type="text"
                maxLength={140}
                value={songTitleShona}
                onChange={(e) => setSongTitleShona(e.target.value)}
                placeholder="ChiShona subtitle (optional)"
                className="w-full min-h-[44px] px-3.5 py-2 rounded-xl border border-[#E6E1D8] dark:border-slate-700 bg-[#FAF8F5] dark:bg-[#091322] text-sm text-[#102542] dark:text-slate-100"
              />
              <div className="grid grid-cols-3 gap-2">
                <select
                  value={songLang}
                  onChange={(e) => setSongLang(e.target.value as SongLanguage)}
                  className="min-h-[44px] px-2.5 py-2 rounded-xl border border-[#E6E1D8] dark:border-slate-700 bg-[#FAF8F5] dark:bg-[#091322] text-xs text-[#102542] dark:text-slate-100"
                >
                  <option value="bilingual">Bilingual</option>
                  <option value="shona">ChiShona</option>
                  <option value="english">English</option>
                </select>
                <input
                  type="text"
                  maxLength={32}
                  value={songKey}
                  onChange={(e) => setSongKey(e.target.value)}
                  placeholder="Key (G Maj)"
                  className="min-h-[44px] px-3 py-2 rounded-xl border border-[#E6E1D8] dark:border-slate-700 bg-[#FAF8F5] dark:bg-[#091322] text-xs text-[#102542] dark:text-slate-100"
                />
                <input
                  type="text"
                  maxLength={48}
                  value={songTempo}
                  onChange={(e) => setSongTempo(e.target.value)}
                  placeholder="76 BPM"
                  className="min-h-[44px] px-3 py-2 rounded-xl border border-[#E6E1D8] dark:border-slate-700 bg-[#FAF8F5] dark:bg-[#091322] text-xs text-[#102542] dark:text-slate-100"
                />
              </div>
              <input
                type="text"
                maxLength={400}
                value={songNotes}
                onChange={(e) => setSongNotes(e.target.value)}
                placeholder="Vocal & instrumentalist notes"
                className="w-full min-h-[44px] px-3.5 py-2 rounded-xl border border-[#E6E1D8] dark:border-slate-700 bg-[#FAF8F5] dark:bg-[#091322] text-sm text-[#102542] dark:text-slate-100"
              />
              <div className="space-y-1">
                <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-300">
                  {t.adminVideoLinkLabel}
                </label>
                <input
                  type="url"
                  maxLength={300}
                  value={songMediaUrl}
                  onChange={(e) => {
                    const val = e.target.value;
                    setSongMediaUrl(val);
                    setSongMediaWarning(
                      val.trim() && isHeavyRawVideoUrl(val) ? t.adminVideoRawWarning : '',
                    );
                  }}
                  placeholder="https://youtube.com/watch?v=... or https://facebook.com/..."
                  className="w-full min-h-[44px] px-3.5 py-2 rounded-xl border border-[#E6E1D8] dark:border-slate-700 bg-[#FAF8F5] dark:bg-[#091322] text-sm text-[#102542] dark:text-slate-100"
                />
                {songMediaWarning ? (
                  <p className="text-[11px] font-semibold text-rose-600 dark:text-rose-400">
                    {songMediaWarning}
                  </p>
                ) : (
                  <p className="text-[11px] text-slate-500 dark:text-slate-400">
                    {t.adminVideoLinkHint}
                  </p>
                )}
              </div>
              <textarea
                rows={4}
                required
                minLength={10}
                maxLength={6000}
                value={songLyrics}
                onChange={(e) => setSongLyrics(e.target.value)}
                placeholder="Paste full verse and chorus lyrics..."
                className="w-full px-3.5 py-2 rounded-xl border border-[#E6E1D8] dark:border-slate-700 bg-[#FAF8F5] dark:bg-[#091322] text-sm text-[#102542] dark:text-slate-100"
              />
              <button
                type="submit"
                className="w-full min-h-[44px] px-4 py-2.5 rounded-xl bg-[#D4A72C] text-[#102542] text-sm font-bold"
              >
                {t.adminAddSong}
              </button>

              <div className="pt-3 border-t border-[#EFECE6] dark:border-slate-800 space-y-2 max-h-56 overflow-y-auto">
                {songs.map((s) => (
                  <div
                    key={s.id}
                    className="flex items-center justify-between gap-2 text-xs py-1.5"
                  >
                    <div className="min-w-0 truncate">
                      <span className="font-semibold text-[#102542] dark:text-slate-100">
                        {s.title}
                      </span>{' '}
                      <span className="text-slate-500 font-mono-tabular">({s.musicalKey})</span>
                    </div>
                    <button
                      type="button"
                      onClick={() => void onDeleteSong(s.id)}
                      className="min-h-[36px] px-2.5 rounded-lg text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40 shrink-0"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            </form>

            {/* Official Social Links */}
            <form
              onSubmit={(e) => void handleSaveLinks(e)}
              className="rounded-2xl border border-[#E6E1D8] dark:border-slate-800 bg-white dark:bg-[#102038] p-5 sm:p-6 space-y-3.5"
            >
              <h4 className="text-base font-bold text-[#102542] dark:text-slate-100">
                {t.adminSocialLinks}
              </h4>
              <div>
                <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1">
                  WhatsApp Channel URL
                </label>
                <input
                  type="url"
                  maxLength={300}
                  value={whatsappUrl}
                  onChange={(e) => setWhatsappUrl(e.target.value)}
                  className="w-full min-h-[44px] px-3.5 py-2 rounded-xl border border-[#E6E1D8] dark:border-slate-700 bg-[#FAF8F5] dark:bg-[#091322] text-sm text-[#102542] dark:text-slate-100"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1">
                  YouTube Channel URL
                </label>
                <input
                  type="url"
                  maxLength={300}
                  value={youtubeUrl}
                  onChange={(e) => setYoutubeUrl(e.target.value)}
                  className="w-full min-h-[44px] px-3.5 py-2 rounded-xl border border-[#E6E1D8] dark:border-slate-700 bg-[#FAF8F5] dark:bg-[#091322] text-sm text-[#102542] dark:text-slate-100"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1">
                  Facebook Page URL
                </label>
                <input
                  type="url"
                  maxLength={300}
                  value={facebookUrl}
                  onChange={(e) => setFacebookUrl(e.target.value)}
                  className="w-full min-h-[44px] px-3.5 py-2 rounded-xl border border-[#E6E1D8] dark:border-slate-700 bg-[#FAF8F5] dark:bg-[#091322] text-sm text-[#102542] dark:text-slate-100"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1">
                  TikTok Profile URL
                </label>
                <input
                  type="url"
                  maxLength={300}
                  value={tiktokUrl}
                  onChange={(e) => setTiktokUrl(e.target.value)}
                  placeholder="https://www.tiktok.com/@..."
                  className="w-full min-h-[44px] px-3.5 py-2 rounded-xl border border-[#E6E1D8] dark:border-slate-700 bg-[#FAF8F5] dark:bg-[#091322] text-sm text-[#102542] dark:text-slate-100"
                />
              </div>
              <button
                type="submit"
                className="w-full min-h-[44px] px-4 py-2.5 rounded-xl bg-[#102542] text-white dark:bg-[#D4A72C] dark:text-[#102542] text-sm font-semibold"
              >
                {t.saveChanges}
              </button>
            </form>

            {/* Admin PIN Security, Benchmark Target, Regional Hubs & Prayer Moderation */}
            <div className="space-y-6">
              {/* 79-Member Verification Benchmark Manager */}
              <form
                onSubmit={(e) => void handleSaveBenchmark(e)}
                className="rounded-2xl border border-[#D4A72C]/45 bg-white dark:bg-[#102038] p-5 sm:p-6 space-y-3.5"
              >
                <div>
                  <h4 className="text-base font-bold text-[#102542] dark:text-slate-100 flex items-center gap-2">
                    <Target className="w-4 h-4 text-[#D4A72C]" />
                    <span>{t.adminBenchmarkTitle}</span>
                  </h4>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                    {t.adminBenchmarkDesc}
                  </p>
                </div>
                <div className="flex flex-col sm:flex-row sm:items-end gap-2">
                  <div className="flex-1">
                    <label
                      htmlFor="admin-benchmark-input"
                      className="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1"
                    >
                      {t.adminBenchmarkLabel}
                    </label>
                    <input
                      id="admin-benchmark-input"
                      type="number"
                      min={1}
                      max={10000}
                      required
                      value={benchmarkInput}
                      onChange={(e) => setBenchmarkInput(e.target.value)}
                      className="w-full min-h-[44px] px-3.5 py-2 rounded-xl border border-[#E6E1D8] dark:border-slate-700 bg-[#FAF8F5] dark:bg-[#091322] text-sm font-mono-tabular text-[#102542] dark:text-slate-100"
                    />
                  </div>
                  <button
                    type="submit"
                    className="inline-flex items-center justify-center min-h-[44px] px-4 py-2 rounded-xl bg-[#D4A72C] text-[#102542] text-xs font-bold hover:bg-[#e0b43b] whitespace-nowrap"
                  >
                    {t.adminBenchmarkSaveBtn}
                  </button>
                </div>
              </form>

              {/* Regional Hubs Manager */}
              <div className="rounded-2xl border border-[#D4A72C]/45 bg-white dark:bg-[#102038] p-5 sm:p-6 space-y-3.5">
                <div>
                  <h4 className="text-base font-bold text-[#102542] dark:text-slate-100">
                    {t.adminHubsTitle}
                  </h4>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                    {t.adminHubsDesc}
                  </p>
                </div>

                <div className="flex flex-wrap gap-2">
                  {hubs.map((hubName) => {
                    const isCore = (DEFAULT_REGIONAL_HUBS as readonly string[]).includes(hubName);
                    return (
                      <div
                        key={hubName}
                        className="inline-flex items-center gap-2 min-h-[36px] px-3 py-1 rounded-xl border border-[#E6E1D8] dark:border-slate-700 bg-[#FAF8F5] dark:bg-[#091322] text-xs font-semibold text-[#102542] dark:text-slate-100"
                      >
                        <span>{hubName}</span>
                        {isCore ? (
                          <span className="text-[10px] text-[#8C6A10] dark:text-[#E5B942]">
                            · {t.adminCoreHubBadge}
                          </span>
                        ) : (
                          <button
                            type="button"
                            onClick={() => void handleRemoveCustomHub(hubName)}
                            aria-label={`${t.deleteBtn} ${hubName}`}
                            className="text-rose-600 dark:text-rose-400 hover:opacity-80"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                    );
                  })}
                </div>

                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    void handleAddHub(newHubName);
                  }}
                  className="flex flex-col sm:flex-row gap-2"
                >
                  <input
                    type="text"
                    maxLength={80}
                    value={newHubName}
                    onChange={(e) => setNewHubName(e.target.value)}
                    placeholder={t.adminAddHubPlaceholder}
                    className="flex-1 min-h-[44px] px-3.5 py-2 rounded-xl border border-[#E6E1D8] dark:border-slate-700 bg-[#FAF8F5] dark:bg-[#091322] text-sm text-[#102542] dark:text-slate-100"
                  />
                  <button
                    type="submit"
                    className="inline-flex items-center justify-center gap-1.5 min-h-[44px] px-4 py-2 rounded-xl bg-[#D4A72C] text-[#102542] text-xs font-bold hover:bg-[#e0b43b] whitespace-nowrap"
                  >
                    <Plus className="w-4 h-4" />
                    <span>{t.adminAddHubBtn}</span>
                  </button>
                </form>
              </div>

              <form
                onSubmit={(e) => void handlePinUpdate(e)}
                className="rounded-2xl border border-[#E6E1D8] dark:border-slate-800 bg-white dark:bg-[#102038] p-5 sm:p-6 space-y-3.5"
              >
                <h4 className="text-base font-bold text-[#102542] dark:text-slate-100 flex items-center gap-2">
                  <KeyRound className="w-4 h-4 text-[#D4A72C]" />
                  <span>{t.adminPinSecurity}</span>
                </h4>
                <input
                  type="password"
                  inputMode="numeric"
                  minLength={4}
                  maxLength={12}
                  value={newPin}
                  onChange={(e) => setNewPin(e.target.value)}
                  placeholder={t.newPinLabel}
                  className="w-full min-h-[44px] px-3.5 py-2 rounded-xl border border-[#E6E1D8] dark:border-slate-700 bg-[#FAF8F5] dark:bg-[#091322] text-sm font-mono-tabular text-[#102542] dark:text-slate-100"
                />
                <button
                  type="submit"
                  className="w-full min-h-[44px] px-4 py-2.5 rounded-xl border border-[#E6E1D8] dark:border-slate-700 text-sm font-semibold text-[#102542] dark:text-slate-100 hover:bg-slate-50 dark:hover:bg-slate-800"
                >
                  {t.updatePinBtn}
                </button>
              </form>

              <div className="rounded-2xl border border-[#E6E1D8] dark:border-slate-800 bg-white dark:bg-[#102038] p-5 sm:p-6 space-y-3">
                <h4 className="text-base font-bold text-[#102542] dark:text-slate-100">
                  {t.tabPrayerWall} Moderation
                </h4>
                <div className="space-y-2.5 max-h-56 overflow-y-auto">
                  {prayers.map((p) => (
                    <div
                      key={p.id}
                      className="flex items-center justify-between gap-2 text-xs py-1.5 border-b border-[#EFECE6] dark:border-slate-800 last:border-0"
                    >
                      <div className="min-w-0">
                        <p className="font-semibold text-[#102542] dark:text-slate-100 truncate">
                          {p.authorName} · {p.location}
                        </p>
                        <p className="text-slate-500 dark:text-slate-400 truncate">
                          {p.message}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() =>
                          void onTogglePrayerVisibility(
                            p.id,
                            p.status === 'public' ? 'hidden' : 'public',
                          )
                        }
                        className="min-h-[36px] px-3 rounded-lg border border-[#E6E1D8] dark:border-slate-700 font-semibold shrink-0"
                      >
                        {p.status === 'public' ? t.hideBtn : t.publishBtn}
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
