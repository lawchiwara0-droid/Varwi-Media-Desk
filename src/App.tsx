import React, { useEffect, useState } from 'react';
import type { User } from 'firebase/auth';
import {
  Calendar,
  Check,
  Cloud,
  HeartHandshake,
  ImagePlus,
  Moon,
  Music,
  Sun,
  Users,
  WifiOff,
} from 'lucide-react';
import {
  DEFAULT_SETTINGS,
  HERO_IMAGE_URL,
  SEED_EVENTS,
  SEED_EXECUTIVE_COMMITTEE,
  SEED_GALLERY,
  SEED_MEMBERS,
  SEED_PRAYERS,
  SEED_SONGS,
} from './data/seedData';
import {
  createCloudEvent,
  createCloudMember,
  createCloudPrayer,
  createCloudSong,
  deleteCloudEvent,
  deleteCloudMember,
  deleteCloudSong,
  fetchCloudAdminPin,
  incrementCloudAmen,
  saveCloudAdminPin,
  saveCloudMinistrySettings,
  signInWithGoogle,
  signOutUser,
  subscribeAuth,
  subscribeCloudMembers,
  subscribeMinistrySettings,
  subscribePublicEvents,
  subscribePublicPrayers,
  subscribePublicSongs,
  testConnection,
  updateCloudEvent,
  updateCloudMember,
  updateCloudPrayerStatus,
} from './firebase';
import { TRANSLATIONS } from './i18n';
import { useOnlineStatus } from './hooks/useOnlineStatus';
import {
  DEFAULT_REGIONAL_HUBS,
  inferDepartmentFromRole,
  inferRegionalHub,
  type ExecutiveCommitteeMember,
  type GalleryPhoto,
  type Language,
  type MemberProfile,
  type MinistryEvent,
  type MinistrySettings,
  type PrayerEntry,
  type TabId,
  type WorshipSong,
} from './types';
import { HomeScheduleView } from './components/HomeScheduleView';
import { SongbookView } from './components/SongbookView';
import { FlyerMakerView } from './components/FlyerMakerView';
import { MembersDirectoryView } from './components/MembersDirectoryView';
import { PrayerAndAdminView } from './components/PrayerAndAdminView';
import { normalizeAssetUrl, withBase } from './utils/assetUrl';

const DEFAULT_RCZ_LOGO_URL = withBase('assets/aistudio/image_cfa8f022.png');

const STORAGE_KEYS = {
  lang: 'varwi_v1_lang',
  dark: 'varwi_v1_dark',
  logo: 'varwi_v1_logo',
  events: 'varwi_v1_events',
  songs: 'varwi_v1_songs',
  prayers: 'varwi_v1_prayers',
  members: 'varwi_v1_members',
  gallery: 'varwi_v1_gallery',
  settings: 'varwi_v1_settings',
  pin: 'varwi_v1_admin_pin',
  execCommittee: 'varwi_v1_exec_committee',
};

function loadCached<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

function saveCached<T>(key: string, value: T): void {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota errors
  }
}

function migrateCachedEvents(raw: MinistryEvent[]): MinistryEvent[] {
  const seedFlagshipMap = new Map(
    SEED_EVENTS.filter(
      (se) => se.id === 'evt-annual-seminar' || se.id === 'evt-main-conference',
    ).map((se) => [se.id, se]),
  );

  const normalized = raw.map((ev) => {
    const seedFlagship = seedFlagshipMap.get(ev.id);
    if (
      seedFlagship &&
      (ev.dateIso === '2027-04-16' ||
        ev.dateIso === '2027-08-27' ||
        ev.title.includes('Annual Seminar (Varwi') ||
        ev.title.includes('Main Varwi Vokunyengetera'))
    ) {
      return seedFlagship;
    }

    const cat = (ev.category as string) === 'pungwe' ? 'all_night' : ev.category;
    const rawImg =
      ev.imageUrl &&
      (ev.imageUrl.includes('team_group_lawn_hero_1796996584648') ||
        ev.imageUrl.includes('team_rcz_lawn_hero_1796996929022'))
        ? SEED_EVENTS.find((s) => s.id === ev.id)?.imageUrl || HERO_IMAGE_URL
        : ev.imageUrl;
    const imgUrl = rawImg ? normalizeAssetUrl(rawImg) : undefined;
    const congregation = ev.congregation || 'Harare Central';
    return {
      ...ev,
      category: cat,
      hub: ev.hub || SEED_EVENTS.find((s) => s.id === ev.id)?.hub || inferRegionalHub(congregation),
      congregation,
      title: ev.title.replace(/Pungwe/gi, 'All Night Prayer'),
      titleShona: ev.titleShona.replace(/Pungwe/gi, 'Munamato weHusiku'),
      description: ev.description.replace(/Pungwe/gi, 'All Night'),
      imageUrl: imgUrl,
    };
  });
  const existingIds = new Set(normalized.map((e) => e.id));
  const missingSeeds = SEED_EVENTS.filter(
    (se) =>
      (se.category === 'annual_seminar' ||
        se.category === 'main_conference' ||
        se.category === 'rehearsal') &&
      !existingIds.has(se.id),
  );
  return [...missingSeeds, ...normalized];
}

function migrateCachedMembers(raw: MemberProfile[]): MemberProfile[] {
  return raw.map((m) => {
    const seed = SEED_MEMBERS.find((sm) => sm.id === m.id);
    return {
      ...m,
      sex: m.sex || seed?.sex,
      hub: m.hub || seed?.hub || inferRegionalHub(m.congregation),
      role: m.role,
      department: m.department || seed?.department || inferDepartmentFromRole(m.role),
      rHuru: m.rHuru ?? seed?.rHuru ?? '',
      mufundisiNameContact: m.mufundisiNameContact ?? seed?.mufundisiNameContact ?? '',
      chairpersonNameContact: m.chairpersonNameContact ?? seed?.chairpersonNameContact ?? '',
      verifiedDec2026: m.verifiedDec2026 ?? seed?.verifiedDec2026 ?? false,
      subscriptionTier: m.subscriptionTier ?? seed?.subscriptionTier ?? 'working_20',
      subscriptionPaid2027: m.subscriptionPaid2027 ?? seed?.subscriptionPaid2027 ?? false,
      uniformReady: m.uniformReady ?? seed?.uniformReady ?? false,
      utezoBudgetUpToDate: m.utezoBudgetUpToDate ?? seed?.utezoBudgetUpToDate ?? false,
      buildingPledgeStatus: m.buildingPledgeStatus ?? seed?.buildingPledgeStatus ?? 'Not Started',
    };
  });
}

export default function App() {
  const [activeTab, setActiveTab] = useState<TabId>('home');
  const [lang, setLang] = useState<Language>(() =>
    loadCached<Language>(STORAGE_KEYS.lang, 'en'),
  );
  const [darkMode, setDarkMode] = useState<boolean>(() =>
    loadCached<boolean>(STORAGE_KEYS.dark, false),
  );
  const [user, setUser] = useState<User | null>(null);

  const [events, setEvents] = useState<MinistryEvent[]>(() =>
    migrateCachedEvents(loadCached<MinistryEvent[]>(STORAGE_KEYS.events, SEED_EVENTS)),
  );
  const [songs, setSongs] = useState<WorshipSong[]>(() =>
    loadCached<WorshipSong[]>(STORAGE_KEYS.songs, SEED_SONGS),
  );
  const [prayers, setPrayers] = useState<PrayerEntry[]>(() =>
    loadCached<PrayerEntry[]>(STORAGE_KEYS.prayers, SEED_PRAYERS),
  );
  const [members, setMembers] = useState<MemberProfile[]>(() =>
    migrateCachedMembers(loadCached<MemberProfile[]>(STORAGE_KEYS.members, SEED_MEMBERS)),
  );
  const [gallery, setGallery] = useState<GalleryPhoto[]>(() => {
    const cached = loadCached<GalleryPhoto[]>(STORAGE_KEYS.gallery, SEED_GALLERY);
    const hasCustomUploads = cached.some((item) => item.imageUrl.startsWith('data:image/'));
    const hasRczHero = cached.some((item) => item.id === 'gal-rcz-group-uniform');
    if (!hasCustomUploads && !hasRczHero) {
      return SEED_GALLERY;
    }
    return cached.map((item) =>
      item.imageUrl.includes('team_group_lawn_hero_1796996584648') ||
      item.imageUrl.includes('team_rcz_lawn_hero_1796996929022')
        ? { ...item, imageUrl: HERO_IMAGE_URL }
        : {
            ...item,
            imageUrl: normalizeAssetUrl(item.imageUrl),
          },
    );
  });
  const [flyerBgPhotoUrl, setFlyerBgPhotoUrl] = useState<string | null>(null);
  const [flyerPrefillEvent, setFlyerPrefillEvent] = useState<MinistryEvent | null>(null);
  const [flyerPrefillNotice, setFlyerPrefillNotice] = useState<{
    nonce: number;
    title: string;
    hub: string;
    congregation: string;
    message: string;
    dateVenue: string;
  } | null>(null);
  const [settings, setSettings] = useState<MinistrySettings>(() => ({
    ...DEFAULT_SETTINGS,
    ...loadCached<Partial<MinistrySettings>>(STORAGE_KEYS.settings, DEFAULT_SETTINGS),
  }));
  const [adminPin, setAdminPin] = useState<string>(() =>
    loadCached<string>(STORAGE_KEYS.pin, '1234'),
  );
  const [isAdminUnlocked, setIsAdminUnlocked] = useState(false);
  const [execCommittee, setExecCommittee] = useState<ExecutiveCommitteeMember[]>(() =>
    loadCached<ExecutiveCommitteeMember[]>(
      STORAGE_KEYS.execCommittee,
      SEED_EXECUTIVE_COMMITTEE,
    ),
  );
  const [logoUrl, setLogoUrl] = useState<string>(() => {
    const cachedLogo = loadCached<string>(STORAGE_KEYS.logo, DEFAULT_RCZ_LOGO_URL);
    if (
      !cachedLogo ||
      (!cachedLogo.startsWith('data:image/') &&
        (cachedLogo.includes('pwa-512x512.png') || cachedLogo.includes('rcz_official_crest')))
    ) {
      saveCached(STORAGE_KEYS.logo, DEFAULT_RCZ_LOGO_URL);
      return DEFAULT_RCZ_LOGO_URL;
    }
    return normalizeAssetUrl(cachedLogo) || DEFAULT_RCZ_LOGO_URL;
  });

  const isOnline = useOnlineStatus();
  const [cloudSynced, setCloudSynced] = useState<boolean>(true);
  const [globalToast, setGlobalToast] = useState<string>('');
  const toastTimerRef = React.useRef<number | null>(null);
  const t = TRANSLATIONS[lang];

  const triggerSaveToast = (synced?: boolean) => {
    const isLive = isOnline && (synced ?? cloudSynced);
    const msg = isLive ? t.savedSyncedToast : t.savedOfflineToast;
    setGlobalToast(msg);
    if (toastTimerRef.current) {
      window.clearTimeout(toastTimerRef.current);
    }
    toastTimerRef.current = window.setTimeout(() => {
      setGlobalToast('');
    }, 3200);
  };

  const handleUnlockAdmin = (pinAttempt: string): boolean => {
    if (pinAttempt.trim() === adminPin) {
      setIsAdminUnlocked(true);
      return true;
    }
    return false;
  };

  const handleLockAdmin = () => {
    setIsAdminUnlocked(false);
  };

  useEffect(() => {
    const iconLink = document.querySelector<HTMLLinkElement>('link[rel="icon"]');
    const appleLink = document.querySelector<HTMLLinkElement>('link[rel="apple-touch-icon"]');
    const targetHref = logoUrl.startsWith('data:image/')
      ? logoUrl
      : DEFAULT_RCZ_LOGO_URL;
    if (iconLink) {
      iconLink.href = targetHref;
    }
    if (appleLink) {
      appleLink.href = targetHref;
    }
  }, [logoUrl]);

  useEffect(() => {
    const root = document.documentElement;
    if (darkMode) {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    saveCached(STORAGE_KEYS.dark, darkMode);
  }, [darkMode]);

  useEffect(() => {
    saveCached(STORAGE_KEYS.lang, lang);
  }, [lang]);

  useEffect(() => {
    const unsub = subscribeAuth((nextUser) => {
      setUser(nextUser);
    });
    return unsub;
  }, []);

  useEffect(() => {
    if (!isOnline) {
      setCloudSynced(false);
      return;
    }

    void testConnection().then((ok) => {
      setCloudSynced(ok);
    });

    const unsubEvents = subscribePublicEvents(
      (cloudEvents) => {
        if (cloudEvents.length > 0) {
          const merged = migrateCachedEvents(mergeById(SEED_EVENTS, cloudEvents));
          setEvents(merged);
          saveCached(STORAGE_KEYS.events, merged);
        }
      },
      (ok) => {
        if (ok) setCloudSynced(true);
      },
    );

    const unsubSongs = subscribePublicSongs(
      (cloudSongs) => {
        if (cloudSongs.length > 0) {
          const merged = mergeById(SEED_SONGS, cloudSongs);
          setSongs(merged);
          saveCached(STORAGE_KEYS.songs, merged);
        }
      },
      (ok) => {
        if (ok) setCloudSynced(true);
      },
    );

    const unsubPrayers = subscribePublicPrayers(
      (cloudPrayers) => {
        if (cloudPrayers.length > 0) {
          const merged = mergeById(cloudPrayers, SEED_PRAYERS);
          setPrayers(merged);
          saveCached(STORAGE_KEYS.prayers, merged);
        }
      },
      (ok) => {
        if (ok) setCloudSynced(true);
      },
    );

    const unsubSettings = subscribeMinistrySettings(
      (cloudSettings) => {
        if (cloudSettings) {
          const mergedSettings: MinistrySettings = {
            whatsappChannelUrl: cloudSettings.whatsappChannelUrl || DEFAULT_SETTINGS.whatsappChannelUrl,
            youtubeUrl: cloudSettings.youtubeUrl || DEFAULT_SETTINGS.youtubeUrl,
            facebookUrl: cloudSettings.facebookUrl || DEFAULT_SETTINGS.facebookUrl,
            tiktokUrl: cloudSettings.tiktokUrl || DEFAULT_SETTINGS.tiktokUrl,
            customHubs: cloudSettings.customHubs || [],
            membershipBenchmark:
              cloudSettings.membershipBenchmark ?? DEFAULT_SETTINGS.membershipBenchmark ?? 79,
          };
          setSettings(mergedSettings);
          saveCached(STORAGE_KEYS.settings, mergedSettings);
        }
      },
      (ok) => {
        if (ok) setCloudSynced(true);
      },
    );

    return () => {
      unsubEvents();
      unsubSongs();
      unsubPrayers();
      unsubSettings();
    };
  }, [isOnline]);

  useEffect(() => {
    if (!user || !isOnline) return;
    void fetchCloudAdminPin().then((cloudPin) => {
      if (cloudPin && cloudPin.length >= 4) {
        setAdminPin(cloudPin);
        saveCached(STORAGE_KEYS.pin, cloudPin);
      }
    });
    const unsubMembers = subscribeCloudMembers((cloudMembers) => {
      if (cloudMembers.length > 0) {
        const merged = migrateCachedMembers(mergeById(cloudMembers, SEED_MEMBERS));
        setMembers(merged);
        saveCached(STORAGE_KEYS.members, merged);
      }
    });
    return unsubMembers;
  }, [user, isOnline]);

  const handleAddPrayer = async (
    entry: Pick<PrayerEntry, 'type' | 'authorName' | 'location' | 'message'>,
  ) => {
    if (user && isOnline) {
      try {
        const created = await createCloudPrayer(entry);
        const next = [created, ...prayers];
        setPrayers(next);
        saveCached(STORAGE_KEYS.prayers, next);
        triggerSaveToast(true);
        return;
      } catch {
        // Fallback to local save
      }
    }
    const localEntry: PrayerEntry = {
      id: `local-pray-${Date.now()}`,
      type: entry.type,
      authorName: entry.authorName,
      location: entry.location,
      message: entry.message,
      amenCount: 1,
      status: 'public',
      authorId: user?.uid || 'local',
      createdAtLabel: 'Just now',
    };
    const next = [localEntry, ...prayers];
    setPrayers(next);
    saveCached(STORAGE_KEYS.prayers, next);
    triggerSaveToast();
  };

  const handleAmenPrayer = async (id: string) => {
    const next = prayers.map((p) =>
      p.id === id ? { ...p, amenCount: p.amenCount + 1 } : p,
    );
    setPrayers(next);
    saveCached(STORAGE_KEYS.prayers, next);

    if (user && isOnline && !id.startsWith('seed') && !id.startsWith('pray-') && !id.startsWith('local-')) {
      try {
        await incrementCloudAmen(id);
      } catch {
        // Optimistic count kept
      }
    }
  };

  const handleTogglePrayerVisibility = async (
    id: string,
    nextStatus: 'public' | 'hidden',
  ) => {
    const next = prayers.map((p) => (p.id === id ? { ...p, status: nextStatus } : p));
    setPrayers(next);
    saveCached(STORAGE_KEYS.prayers, next);

    if (user && isOnline && !id.startsWith('pray-') && !id.startsWith('local-')) {
      try {
        await updateCloudPrayerStatus(id, nextStatus);
      } catch {
        // Local update retained
      }
    }
  };

  const handleAddEvent = async (ev: Omit<MinistryEvent, 'id' | 'authorId'>) => {
    if (user && isOnline) {
      try {
        const created = await createCloudEvent(ev);
        const next = [created, ...events];
        setEvents(next);
        saveCached(STORAGE_KEYS.events, next);
        triggerSaveToast(true);
        return;
      } catch {
        // Local fallback
      }
    }
    const localEv: MinistryEvent = {
      ...ev,
      id: `local-evt-${Date.now()}`,
      authorId: user?.uid || 'local-admin',
    };
    const next = [localEv, ...events];
    setEvents(next);
    saveCached(STORAGE_KEYS.events, next);
    triggerSaveToast();
  };

  const handleUpdateEvent = async (
    id: string,
    ev: Omit<MinistryEvent, 'id' | 'authorId'>,
  ) => {
    const next = events.map((existing) =>
      existing.id === id ? { ...existing, ...ev } : existing,
    );
    setEvents(next);
    saveCached(STORAGE_KEYS.events, next);

    if (user && isOnline && !id.startsWith('evt-') && !id.startsWith('local-')) {
      try {
        await updateCloudEvent(id, ev);
      } catch {
        // Local edit retained
      }
    }
    triggerSaveToast();
  };

  const handleDeleteEvent = async (id: string) => {
    const next = events.filter((e) => e.id !== id);
    setEvents(next);
    saveCached(STORAGE_KEYS.events, next);
    if (user && isOnline && !id.startsWith('evt-') && !id.startsWith('local-')) {
      try {
        await deleteCloudEvent(id);
      } catch {
        // Local removal retained
      }
    }
    triggerSaveToast();
  };

  const handleAddSong = async (song: Omit<WorshipSong, 'id' | 'authorId'>) => {
    if (user && isOnline) {
      try {
        const created = await createCloudSong(song);
        const next = [created, ...songs];
        setSongs(next);
        saveCached(STORAGE_KEYS.songs, next);
        triggerSaveToast(true);
        return;
      } catch {
        // Local fallback
      }
    }
    const localSong: WorshipSong = {
      ...song,
      id: `local-song-${Date.now()}`,
      authorId: user?.uid || 'local-admin',
    };
    const next = [localSong, ...songs];
    setSongs(next);
    saveCached(STORAGE_KEYS.songs, next);
    triggerSaveToast();
  };

  const handleDeleteSong = async (id: string) => {
    const next = songs.filter((s) => s.id !== id);
    setSongs(next);
    saveCached(STORAGE_KEYS.songs, next);
    if (user && isOnline && !id.startsWith('song-') && !id.startsWith('local-')) {
      try {
        await deleteCloudSong(id);
      } catch {
        // Local removal retained
      }
    }
    triggerSaveToast();
  };

  const handleAddMember = async (member: Omit<MemberProfile, 'id' | 'authorId'>) => {
    if (user && isOnline) {
      try {
        const created = await createCloudMember(member);
        const next = [created, ...members];
        setMembers(next);
        saveCached(STORAGE_KEYS.members, next);
        triggerSaveToast(true);
        return;
      } catch {
        // Local fallback
      }
    }
    const localMember: MemberProfile = {
      ...member,
      id: `local-mem-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      authorId: user?.uid || 'local-admin',
    };
    const next = [localMember, ...members];
    setMembers(next);
    saveCached(STORAGE_KEYS.members, next);
    triggerSaveToast();
  };

  const handleBulkAddMembers = async (
    batch: Array<Omit<MemberProfile, 'id' | 'authorId'>>,
  ) => {
    const added: MemberProfile[] = [];
    for (const item of batch) {
      if (user && isOnline) {
        try {
          const created = await createCloudMember(item);
          added.push(created);
          continue;
        } catch {
          // Fallback to local entry
        }
      }
      added.push({
        ...item,
        id: `local-mem-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        authorId: user?.uid || 'local-admin',
      });
    }
    const next = [...added, ...members];
    setMembers(next);
    saveCached(STORAGE_KEYS.members, next);
    triggerSaveToast();
  };

  const handleUpdateMember = async (
    id: string,
    member: Omit<MemberProfile, 'id' | 'authorId'>,
  ) => {
    const next = members.map((m) => (m.id === id ? { ...m, ...member } : m));
    setMembers(next);
    saveCached(STORAGE_KEYS.members, next);

    if (user && isOnline && !id.startsWith('mem-') && !id.startsWith('local-')) {
      try {
        await updateCloudMember(id, member);
      } catch {
        // Local edit retained
      }
    }
    triggerSaveToast();
  };

  const handleDeleteMember = async (id: string) => {
    const next = members.filter((m) => m.id !== id);
    setMembers(next);
    saveCached(STORAGE_KEYS.members, next);
    if (user && isOnline && !id.startsWith('mem-') && !id.startsWith('local-')) {
      try {
        await deleteCloudMember(id);
      } catch {
        // Local delete retained
      }
    }
    triggerSaveToast();
  };

  const handleAddGalleryPhoto = (photo: Omit<GalleryPhoto, 'id'>) => {
    const next = [
      { ...photo, id: `gal-${Date.now()}` },
      ...gallery,
    ];
    setGallery(next);
    saveCached(STORAGE_KEYS.gallery, next);
    triggerSaveToast();
  };

  const handleReplaceGalleryPhoto = (id: string, nextImageUrl: string) => {
    const next = gallery.map((g) =>
      g.id === id ? { ...g, imageUrl: nextImageUrl } : g,
    );
    setGallery(next);
    saveCached(STORAGE_KEYS.gallery, next);
    triggerSaveToast();
  };

  const handleSetHeroGalleryPhoto = (id: string) => {
    const next = gallery.map((g) => ({
      ...g,
      isHero: g.id === id,
    }));
    setGallery(next);
    saveCached(STORAGE_KEYS.gallery, next);
    triggerSaveToast();
  };

  const handleDeleteGalleryPhoto = (id: string) => {
    const filtered = gallery.filter((g) => g.id !== id);
    if (filtered.length > 0 && !filtered.some((g) => g.isHero)) {
      filtered[0] = { ...filtered[0], isHero: true };
    }
    setGallery(filtered);
    saveCached(STORAGE_KEYS.gallery, filtered);
    triggerSaveToast();
  };

  const handleResetGallery = () => {
    setGallery(SEED_GALLERY);
    saveCached(STORAGE_KEYS.gallery, SEED_GALLERY);
    triggerSaveToast();
  };

  const handleUpdateLogo = (nextLogoUrl: string) => {
    setLogoUrl(nextLogoUrl);
    saveCached(STORAGE_KEYS.logo, nextLogoUrl);
    triggerSaveToast();
  };

  const handleResetLogo = () => {
    setLogoUrl(DEFAULT_RCZ_LOGO_URL);
    saveCached(STORAGE_KEYS.logo, DEFAULT_RCZ_LOGO_URL);
    triggerSaveToast();
  };

  const handleSaveSettings = async (next: MinistrySettings) => {
    setSettings(next);
    saveCached(STORAGE_KEYS.settings, next);
    if (user && isOnline) {
      try {
        await saveCloudMinistrySettings(next);
      } catch {
        // Local update retained
      }
    }
    triggerSaveToast();
  };

  const handleUpdatePin = async (nextPin: string) => {
    setAdminPin(nextPin);
    saveCached(STORAGE_KEYS.pin, nextPin);
    if (user && isOnline) {
      try {
        await saveCloudAdminPin(nextPin);
      } catch {
        // Local PIN retained
      }
    }
    triggerSaveToast();
  };

  const handleSaveExecCommittee = (next: ExecutiveCommitteeMember[]) => {
    setExecCommittee(next);
    saveCached(STORAGE_KEYS.execCommittee, next);
    triggerSaveToast();
  };

  const handleResetExecCommittee = () => {
    setExecCommittee(SEED_EXECUTIVE_COMMITTEE);
    saveCached(STORAGE_KEYS.execCommittee, SEED_EXECUTIVE_COMMITTEE);
    triggerSaveToast();
  };

  const availableHubs = Array.from(
    new Set<string>([
      ...DEFAULT_REGIONAL_HUBS,
      ...(settings.customHubs || []).filter((h) => h.trim().length > 0),
    ]),
  );

  const navItems: Array<{ id: TabId; label: string; icon: React.ReactNode }> = [
    { id: 'home', label: t.navHome, icon: <Calendar className="w-5 h-5" /> },
    { id: 'songbook', label: t.navSongbook, icon: <Music className="w-5 h-5" /> },
    { id: 'flyer', label: t.navFlyer, icon: <ImagePlus className="w-5 h-5" /> },
    { id: 'members', label: t.navMembers, icon: <Users className="w-5 h-5" /> },
    { id: 'prayer', label: t.navPrayer, icon: <HeartHandshake className="w-5 h-5" /> },
  ];

  return (
    <div className="min-h-screen flex flex-col bg-[#FAF8F5] text-[#102542] dark:bg-[#091322] dark:text-slate-100 print:bg-white print:text-slate-900">
      {/* Compact Sticky Header (<= 56px) */}
      <header className="no-print sticky top-0 z-30 h-12 sm:h-14 border-b border-[#E6E1D8] dark:border-slate-800 bg-[#FAF8F5]/95 dark:bg-[#091322]/95 backdrop-blur-md">
        <div className="max-w-6xl mx-auto h-full px-3 sm:px-6 flex items-center justify-between gap-2 sm:gap-4">
          <button
            type="button"
            onClick={() => setActiveTab('home')}
            className="flex items-center gap-2 text-left font-display text-sm sm:text-base font-bold tracking-tight text-[#102542] dark:text-slate-100 whitespace-nowrap shrink-0 min-h-[44px]"
          >
            <img
              src={normalizeAssetUrl(logoUrl)}
              alt="Varwi Vokunyengetera International Official Crest"
              className="w-8 h-8 sm:w-9 sm:h-9 rounded-full object-cover border-2 border-[#D4A72C] bg-[#102542] shrink-0"
            />
            <span>
              <span className="xl:hidden">{t.brandShort}</span>
              <span className="hidden xl:inline">{t.brandFull}</span>
            </span>
          </button>

          <nav
            aria-label="Primary navigation"
            className="hidden md:flex items-center gap-4 lg:gap-5"
          >
            {navItems.map((item) => {
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveTab(item.id)}
                  className={`py-1.5 text-xs lg:text-sm font-semibold border-b-2 transition-colors whitespace-nowrap shrink-0 ${
                    active
                      ? 'border-[#D4A72C] text-[#102542] dark:text-[#E5B942]'
                      : 'border-transparent text-slate-600 dark:text-slate-300 hover:text-[#102542] dark:hover:text-white'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>

          <div className="flex items-center gap-1 sm:gap-1.5 shrink-0">
            <div
              role="status"
              title={isOnline && cloudSynced ? t.cloudSyncedFull : t.offlineModeLabel}
              className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-semibold whitespace-nowrap shrink-0 border ${
                isOnline && cloudSynced
                  ? 'border-emerald-300 dark:border-emerald-800 bg-emerald-50 dark:bg-emerald-950/50 text-emerald-800 dark:text-emerald-300'
                  : 'border-amber-300 dark:border-amber-800 bg-amber-50 dark:bg-amber-950/50 text-amber-800 dark:text-amber-300'
              }`}
            >
              {isOnline && cloudSynced ? (
                <>
                  <Cloud className="w-3.5 h-3.5 shrink-0" />
                  <span className="sm:hidden">{t.cloudSyncedCompact}</span>
                  <span className="hidden sm:inline md:hidden lg:inline">{t.cloudSyncedFull}</span>
                  <span className="hidden md:inline lg:hidden">{t.cloudSyncedCompact}</span>
                </>
              ) : (
                <>
                  <WifiOff className="w-3.5 h-3.5 shrink-0" />
                  <span>{t.offlineModeLabel}</span>
                </>
              )}
            </div>

            <button
              type="button"
              onClick={() => setLang((prev) => (prev === 'en' ? 'sn' : 'en'))}
              aria-label="Switch language between English and ChiShona"
              className="min-h-[44px] px-2 sm:px-2.5 rounded-xl text-xs font-bold text-[#102542] dark:text-[#E5B942] hover:bg-[#102542]/5 dark:hover:bg-white/10 transition-colors whitespace-nowrap shrink-0"
            >
              {lang === 'en' ? 'EN·SN' : 'SN·EN'}
            </button>

            <button
              type="button"
              onClick={() => setDarkMode((prev) => !prev)}
              aria-label={darkMode ? t.lightModeLabel : t.darkModeLabel}
              className="min-h-[44px] min-w-[40px] flex items-center justify-center rounded-xl text-[#102542] dark:text-slate-200 hover:bg-[#102542]/5 dark:hover:bg-white/10 transition-colors shrink-0"
            >
              {darkMode ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>
          </div>
        </div>
      </header>

      <main className="flex-1 w-full max-w-6xl mx-auto px-4 sm:px-6 pt-6 sm:pt-8 pb-24 md:pb-12 print:max-w-none print:p-0">
        {!isOnline ? (
          <div className="no-print mb-5 rounded-xl border border-amber-300 dark:border-amber-800 bg-amber-50 dark:bg-amber-950/40 px-4 py-2.5 text-xs font-medium text-amber-900 dark:text-amber-200 flex items-center gap-2">
            <WifiOff className="w-4 h-4 shrink-0" />
            <span>{t.offlineBanner}</span>
          </div>
        ) : null}

        {activeTab === 'home' && (
          <HomeScheduleView
            lang={lang}
            t={t}
            events={events}
            hubs={availableHubs}
            settings={settings}
            gallery={gallery}
            logoUrl={logoUrl}
            isAdminUnlocked={isAdminUnlocked}
            onUpdateEvent={handleUpdateEvent}
            onCreateFlyerFromEvent={(ev) => {
              setFlyerPrefillNotice(null);
              setFlyerPrefillEvent(ev);
              setFlyerBgPhotoUrl(ev.imageUrl || null);
              setActiveTab('flyer');
            }}
            onCreateFlyerFromNotice={(notice) => {
              setFlyerPrefillEvent(null);
              setFlyerBgPhotoUrl(null);
              setFlyerPrefillNotice({ ...notice, nonce: Date.now() });
              setActiveTab('flyer');
            }}
            onUsePhotoInFlyer={(imageUrl) => {
              setFlyerPrefillNotice(null);
              setFlyerPrefillEvent(null);
              setFlyerBgPhotoUrl(imageUrl);
              setActiveTab('flyer');
            }}
          />
        )}
        {activeTab === 'songbook' && (
          <SongbookView lang={lang} t={t} songs={songs} />
        )}
        {activeTab === 'flyer' && (
          <FlyerMakerView
            lang={lang}
            t={t}
            gallery={gallery}
            hubs={availableHubs}
            logoUrl={logoUrl}
            initialPhotoUrl={flyerBgPhotoUrl}
            initialEvent={flyerPrefillEvent}
            initialNotice={flyerPrefillNotice}
          />
        )}
        {activeTab === 'members' && (
          <MembersDirectoryView
            lang={lang}
            t={t}
            members={members}
            hubs={availableHubs}
            logoUrl={logoUrl}
            membershipBenchmark={settings.membershipBenchmark ?? 79}
            execCommittee={execCommittee}
            isAdminUnlocked={isAdminUnlocked}
            onUnlockAdmin={handleUnlockAdmin}
            onLockAdmin={handleLockAdmin}
            onSaveExecCommittee={handleSaveExecCommittee}
            onResetExecCommittee={handleResetExecCommittee}
            onAddMember={handleAddMember}
            onBulkAddMembers={handleBulkAddMembers}
            onUpdateMember={handleUpdateMember}
            onDeleteMember={handleDeleteMember}
          />
        )}
        {activeTab === 'prayer' && (
          <PrayerAndAdminView
            lang={lang}
            t={t}
            user={user}
            onSignIn={async () => {
              await signInWithGoogle();
            }}
            onSignOut={async () => {
              await signOutUser();
            }}
            prayers={prayers}
            onAddPrayer={handleAddPrayer}
            onAmenPrayer={handleAmenPrayer}
            onTogglePrayerVisibility={handleTogglePrayerVisibility}
            events={events}
            hubs={availableHubs}
            onAddEvent={handleAddEvent}
            onUpdateEvent={handleUpdateEvent}
            onDeleteEvent={handleDeleteEvent}
            songs={songs}
            onAddSong={handleAddSong}
            onDeleteSong={handleDeleteSong}
            gallery={gallery}
            onAddGalleryPhoto={handleAddGalleryPhoto}
            onReplaceGalleryPhoto={handleReplaceGalleryPhoto}
            onSetHeroGalleryPhoto={handleSetHeroGalleryPhoto}
            onDeleteGalleryPhoto={handleDeleteGalleryPhoto}
            onResetGallery={handleResetGallery}
            logoUrl={logoUrl}
            onUpdateLogo={handleUpdateLogo}
            onResetLogo={handleResetLogo}
            settings={settings}
            onSaveSettings={handleSaveSettings}
            isAdminUnlocked={isAdminUnlocked}
            onUnlockAdmin={handleUnlockAdmin}
            onLockAdmin={handleLockAdmin}
            onUpdateAdminPin={handleUpdatePin}
          />
        )}
      </main>

      {globalToast ? (
        <div
          role="status"
          className="no-print fixed bottom-16 md:bottom-6 right-4 z-50 rounded-xl border border-emerald-300 dark:border-emerald-700 bg-emerald-600 text-white px-4 py-3 text-xs font-bold shadow-lg flex items-center gap-2"
        >
          <Check className="w-4 h-4 shrink-0" />
          <span>{globalToast}</span>
        </div>
      ) : null}

      <footer className="no-print border-t border-[#E6E1D8] dark:border-slate-800 bg-white dark:bg-[#0D1A2E] pb-20 md:pb-8 pt-6 px-4 sm:px-6">
        <div className="max-w-6xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-slate-600 dark:text-slate-400 text-center sm:text-left">
          <p>{t.departmentLine}</p>
          <p className="font-medium text-[#102542] dark:text-[#E5B942]">
            {t.footerCredit}
          </p>
        </div>
      </footer>

      {/* Mobile Fixed Thumb-Zone Bottom Navigation (<= 56px height) */}
      <nav
        aria-label="Mobile navigation"
        className="no-print md:hidden fixed bottom-0 left-0 right-0 z-40 border-t border-[#E6E1D8] dark:border-slate-800 bg-[#FAF8F5]/95 dark:bg-[#091322]/95 backdrop-blur-md pb-safe"
      >
        <div className="grid grid-cols-5 h-14 items-center">
          {navItems.map((item) => {
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveTab(item.id)}
                className={`h-full min-h-[44px] flex flex-col items-center justify-center gap-0.5 transition-colors px-1 ${
                  active
                    ? 'text-[#102542] dark:text-[#E5B942] font-bold'
                    : 'text-slate-500 dark:text-slate-400 font-medium'
                }`}
              >
                {item.icon}
                <span className="text-[10px] leading-none whitespace-nowrap truncate max-w-full">
                  {item.label}
                </span>
              </button>
            );
          })}
        </div>
      </nav>
    </div>
  );
}

function mergeById<T extends { id: string }>(primary: T[], secondary: T[]): T[] {
  const seen = new Set<string>();
  const out: T[] = [];
  for (const item of [...primary, ...secondary]) {
    if (!seen.has(item.id)) {
      seen.add(item.id);
      out.push(item);
    }
  }
  return out;
}
