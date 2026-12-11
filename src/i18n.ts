import type { EventCategory, Language, SongLanguage } from './types';

export interface Dictionary {
  brandShort: string;
  brandFull: string;
  departmentLine: string;
  footerCredit: string;
  navHome: string;
  navSongbook: string;
  navFlyer: string;
  navPrayer: string;
  langToggleLabel: string;
  darkModeLabel: string;
  lightModeLabel: string;
  installApp: string;
  installIOS: string;
  offlineBanner: string;
  lowDataReady: string;
  // Home
  heroEyebrow: string;
  heroTitle: string;
  heroSubtitle: string;
  followWhatsApp: string;
  followYouTube: string;
  followFacebook: string;
  upcomingHeading: string;
  upcomingSubheading: string;
  filterAll: string;
  shareWhatsApp: string;
  noEventsFound: string;
  // Songbook
  songbookHeading: string;
  songbookSubheading: string;
  searchSongsPlaceholder: string;
  allLanguages: string;
  keyLabel: string;
  tempoLabel: string;
  musiciansNotesLabel: string;
  copyLyricsWhatsApp: string;
  lyricsCopied: string;
  watchListenLink: string;
  viewLyrics: string;
  hideLyrics: string;
  noSongsFound: string;
  // Flyer Maker
  flyerHeading: string;
  flyerSubheading: string;
  flyerTitleLabel: string;
  flyerTitlePlaceholder: string;
  flyerMessageLabel: string;
  flyerMessagePlaceholder: string;
  flyerDateVenueLabel: string;
  flyerDateVenuePlaceholder: string;
  flyerTemplateLabel: string;
  templateRoyalNavy: string;
  templateDawnWorship: string;
  templateCleanPoster: string;
  flyerAspectLabel: string;
  aspectStatus: string;
  aspectSquare: string;
  downloadPng: string;
  downloadingPng: string;
  quickPresetWatch: string;
  quickPresetPungwe: string;
  quickPresetScripture: string;
  // Prayer Wall & Media Desk
  prayerHeading: string;
  prayerSubheading: string;
  tabPrayerWall: string;
  tabMediaAdmin: string;
  submitPrayerTitle: string;
  typePrayer: string;
  typeTestimony: string;
  nameLabel: string;
  namePlaceholder: string;
  locationLabel: string;
  locationPlaceholder: string;
  messageLabel: string;
  messagePlaceholder: string;
  submitEntryBtn: string;
  prayAmenBtn: string;
  prayedBtn: string;
  connectGoogleSync: string;
  signedInAs: string;
  signOut: string;
  // Media Admin Desk
  adminDeskTitle: string;
  adminDeskSubtitle: string;
  enterPinLabel: string;
  unlockDeskBtn: string;
  invalidPinError: string;
  lockDeskBtn: string;
  adminAddEvent: string;
  adminAddSong: string;
  adminSocialLinks: string;
  adminPinSecurity: string;
  saveChanges: string;
  savedToast: string;
  deleteBtn: string;
  hideBtn: string;
  publishBtn: string;
  newPinLabel: string;
  updatePinBtn: string;
  cloudSyncHint: string;
  cloudSyncActive: string;
}

export const TRANSLATIONS: Record<Language, Dictionary> = {
  en: {
    brandShort: 'Varwi Media',
    brandFull: 'Varwi Vokunyengetera International',
    departmentLine: 'Varwi Vokunyengetera International · Praise & Worship Media & Info Department',
    footerCredit: 'Built by Lawson Chiwara',
    navHome: 'Schedule',
    navSongbook: 'Songbook',
    navFlyer: 'Flyer Maker',
    navPrayer: 'Prayer & Desk',
    langToggleLabel: 'SN',
    darkModeLabel: 'Dark mode',
    lightModeLabel: 'Light mode',
    installApp: 'Install App',
    installIOS: 'Install on iOS',
    offlineBanner: 'Offline mode · Reading saved schedule & lyrics',
    lowDataReady: 'Low-data offline cache ready',
    heroEyebrow: 'Praise & Worship Media Hub',
    heroTitle: 'Uniting believers in prayer, praise, and worship worldwide',
    heroSubtitle:
      'Access upcoming Pungwe vigils, prayer rallies, bilingual ChiShona & English worship lyrics, and ministry media updates across Zimbabwe and the diaspora.',
    followWhatsApp: 'WhatsApp Channel',
    followYouTube: 'YouTube',
    followFacebook: 'Facebook',
    upcomingHeading: 'Upcoming Gatherings & Prayer Watches',
    upcomingSubheading: 'Zvirongwa nePungwe — share any gathering directly to WhatsApp groups.',
    filterAll: 'All',
    shareWhatsApp: 'Share Event to WhatsApp',
    noEventsFound: 'No scheduled gatherings match this filter yet.',
    songbookHeading: 'Worship Vault & Songbook',
    songbookSubheading: 'Ndzimbo neMashoko — lyrics, musical keys, and tempo notes for vocalists and band.',
    searchSongsPlaceholder: 'Search song title, ChiShona phrase, or key...',
    allLanguages: 'All',
    keyLabel: 'Key',
    tempoLabel: 'Tempo',
    musiciansNotesLabel: 'Vocal & Band Notes',
    copyLyricsWhatsApp: 'Copy Lyrics for WhatsApp',
    lyricsCopied: 'Copied for WhatsApp',
    watchListenLink: 'Listen / Watch Preview',
    viewLyrics: 'Open Lyrics',
    hideLyrics: 'Close Lyrics',
    noSongsFound: 'No songs matched your search.',
    flyerHeading: '10-Second WhatsApp Flyer Maker',
    flyerSubheading: 'Create crisp branded status posters and scripture cards for WhatsApp, Channels, and Facebook.',
    flyerTitleLabel: 'Headline / Alert Title',
    flyerTitlePlaceholder: 'e.g. 05:00 AM Prayer Watch',
    flyerMessageLabel: 'Scripture Verse or Ministry Message',
    flyerMessagePlaceholder: 'Enter a Bible verse, prayer focus, or worship invitation...',
    flyerDateVenueLabel: 'Date, Time & Venue',
    flyerDateVenuePlaceholder: 'e.g. Every Morning · 05:00 CAT · Online & Sanctuary',
    flyerTemplateLabel: 'Brand Template',
    templateRoyalNavy: 'Royal Navy & Gold',
    templateDawnWorship: 'Dawn Worship',
    templateCleanPoster: 'Clean White Poster',
    flyerAspectLabel: 'Format',
    aspectStatus: 'WhatsApp Status (9:16)',
    aspectSquare: 'Square Post (1:1)',
    downloadPng: 'Download PNG Graphic',
    downloadingPng: 'Preparing PNG...',
    quickPresetWatch: '05:00 AM Prayer Watch',
    quickPresetPungwe: 'Pungwe Alert',
    quickPresetScripture: 'Daily Scripture',
    prayerHeading: 'Prayer Wall & Media Desk',
    prayerSubheading: 'Minamato neKubatana — stand in agreement with saints worldwide.',
    tabPrayerWall: 'Prayer Wall',
    tabMediaAdmin: 'Media Admin Desk',
    submitPrayerTitle: 'Share a Prayer Request or Testimony',
    typePrayer: 'Prayer Request',
    typeTestimony: 'Testimony',
    nameLabel: 'Your Name',
    namePlaceholder: 'e.g. Tatenda M. or Anonymous',
    locationLabel: 'City / Country',
    locationPlaceholder: 'e.g. Harare, Zimbabwe',
    messageLabel: 'Prayer or Testimony',
    messagePlaceholder: 'Write your prayer request or share what God has done...',
    submitEntryBtn: 'Post to Prayer Wall',
    prayAmenBtn: 'Amen / Praying',
    prayedBtn: 'Prayed',
    connectGoogleSync: 'Sign in with Google for Cloud Sync',
    signedInAs: 'Signed in:',
    signOut: 'Sign out',
    adminDeskTitle: 'Media & Info Admin Desk',
    adminDeskSubtitle: 'Manage schedules, add worship songs, moderate prayer entries, and update official channels.',
    enterPinLabel: 'Enter Media Team PIN (default 1234)',
    unlockDeskBtn: 'Unlock Admin Desk',
    invalidPinError: 'Incorrect PIN. Please check with the Media & Info Lead.',
    lockDeskBtn: 'Lock Desk',
    adminAddEvent: 'Add Schedule Event',
    adminAddSong: 'Add Worship Song',
    adminSocialLinks: 'Official Channel Links',
    adminPinSecurity: 'Admin Desk PIN',
    saveChanges: 'Save Changes',
    savedToast: 'Saved successfully',
    deleteBtn: 'Remove',
    hideBtn: 'Hide',
    publishBtn: 'Publish',
    newPinLabel: 'New 4–12 Digit PIN',
    updatePinBtn: 'Update PIN',
    cloudSyncHint: 'Sign in with Google above to publish updates globally to Cloud Firestore; offline edits save locally.',
    cloudSyncActive: 'Cloud Firestore sync active for verified admin.',
  },
  sn: {
    brandShort: 'Varwi Media',
    brandFull: 'Varwi Vokunyengetera International',
    departmentLine: 'Varwi Vokunyengetera International · Praise & Worship Media & Info Department',
    footerCredit: 'Built by Lawson Chiwara',
    navHome: 'Zvirongwa',
    navSongbook: 'Ndzimbo',
    navFlyer: 'Chiziviso',
    navPrayer: 'Minamato',
    langToggleLabel: 'EN',
    darkModeLabel: 'Chiedza chidiki',
    lightModeLabel: 'Chiedza chikuru',
    installApp: 'Isa paFoni',
    installIOS: 'Isa pa iPhone',
    offlineBanner: 'Hapana Dandemutande · Kushandisa zvakachengetwa',
    lowDataReady: 'Yakagadzirirwa kushanda nedata shoma',
    heroEyebrow: 'Dhipatimendi reNdzimbo neNhau',
    heroTitle: 'Kubatana muminamato nekurumbidza Mwari pasi rose',
    heroSubtitle:
      'Wana zvirongwa zvePungwe, misangano yeminamato, mashoko endzimbo dzeChiShona neChirungu, nezviziviso muZimbabwe nepasi rose.',
    followWhatsApp: 'WhatsApp Channel',
    followYouTube: 'YouTube',
    followFacebook: 'Facebook',
    upcomingHeading: 'Zvirongwa Zviri Kutevera nePungwe',
    upcomingSubheading: 'Zvirongwa nePungwe — tumira chiziviso chimwe nechimwe muWhatsApp.',
    filterAll: 'Zvose',
    shareWhatsApp: 'Tumira paWhatsApp',
    noEventsFound: 'Hapana zvirongwa zviripo pachikamu chino pari zvino.',
    songbookHeading: 'Dura reNdzimbo neMashoko',
    songbookSubheading: 'Ndzimbo neMashoko — mashoko akazara, makiyi emimhanzi, nemanomano evaimbi.',
    searchSongsPlaceholder: 'Tsvaga zita rerwiyo, shoko, kana kiyi...',
    allLanguages: 'Dzose',
    keyLabel: 'Kiyi',
    tempoLabel: 'Kumhanya',
    musiciansNotesLabel: 'Mazano eVaimbi neZviridzwa',
    copyLyricsWhatsApp: 'Kopa Mashoko eWhatsApp',
    lyricsCopied: 'Zvakopwa zviri nyore',
    watchListenLink: 'Teerera / Tarisa',
    viewLyrics: 'Vhura Mashoko',
    hideLyrics: 'Vhara Mashoko',
    noSongsFound: 'Hapana rwiyo rwawanikwa pane zvawatsvaga.',
    flyerHeading: 'Gadzira Chiziviso cheWhatsApp (10s)',
    flyerSubheading: 'Gadzira zvinyorwa zvinoyevedza zveWhatsApp Status, Channels, neFacebook.',
    flyerTitleLabel: 'Musoro weChiziviso',
    flyerTitlePlaceholder: 'semuenzaniso: Munamato wa05:00 Mangwanani',
    flyerMessageLabel: 'Shoko reBhaibheri kana Chiziviso',
    flyerMessagePlaceholder: 'Nyora ndima yeBhaibheri kana chiziviso chekunyengetera...',
    flyerDateVenueLabel: 'Zuva, Nguva neNzvimbo',
    flyerDateVenuePlaceholder: 'semuenzaniso: Mangwanani Oga Oga · 05:00 CAT · Online',
    flyerTemplateLabel: 'Chimiro cheChiziviso',
    templateRoyalNavy: 'Royal Navy neGold',
    templateDawnWorship: 'Kunamata kweMangwanani',
    templateCleanPoster: 'Pepa Jena Rakachena',
    flyerAspectLabel: 'Saizi',
    aspectStatus: 'WhatsApp Status (9:16)',
    aspectSquare: 'Chikwere (1:1)',
    downloadPng: 'Dhawunirodha PNG',
    downloadingPng: 'Kugadzira PNG...',
    quickPresetWatch: 'Munamato wa05:00',
    quickPresetPungwe: 'Chiziviso chePungwe',
    quickPresetScripture: 'Ndima yeZuva',
    prayerHeading: 'Rusvingo rweMinamato neHofisi',
    prayerSubheading: 'Minamato neKubatana — ngatinyengeteranei muna Kristu pasi rose.',
    tabPrayerWall: 'Minamato neUchapupu',
    tabMediaAdmin: 'Hofisi yeMedia',
    submitPrayerTitle: 'Tumira Chikumbiro cheMunamato kana Uchapupu',
    typePrayer: 'Chikumbiro cheMunamato',
    typeTestimony: 'Uchapupu',
    nameLabel: 'Zita Rako',
    namePlaceholder: 'semuenzaniso: Tatenda M. kana Anonymous',
    locationLabel: 'Guta / Nyika',
    locationPlaceholder: 'semuenzaniso: Harare, Zimbabwe',
    messageLabel: 'Munamato kana Uchapupu',
    messagePlaceholder: 'Nyora chikumbiro chako kana zvaakuitira Mwari...',
    submitEntryBtn: 'Tumira paRusvingo',
    prayAmenBtn: 'Ameni / Kunyengetera',
    prayedBtn: 'Ndanyengetera',
    connectGoogleSync: 'Pinda neGoogle kuCloud Sync',
    signedInAs: 'Wapinda sa:',
    signOut: 'Buda',
    adminDeskTitle: 'Hofisi yeMedia neNhau',
    adminDeskSubtitle: 'Wedzera zvirongwa, nyora ndzimbo nyowani, gadzirisa minamato nemalink.',
    enterPinLabel: 'Isa PIN yeMedia Team (1234)',
    unlockDeskBtn: 'Vhura Hofisi',
    invalidPinError: 'PIN haina kururama. Bvunza mutungamiriri weMedia.',
    lockDeskBtn: 'Kiya Hofisi',
    adminAddEvent: 'Wedzera Chirongwa',
    adminAddSong: 'Wedzera Rwiyo',
    adminSocialLinks: 'Malink eMinistry',
    adminPinSecurity: 'Shandura PIN yeHofisi',
    saveChanges: 'Chengetedza',
    savedToast: 'Zvakachengetedzwa',
    deleteBtn: 'Bvisa',
    hideBtn: 'Viga',
    publishBtn: 'Buritsa',
    newPinLabel: 'PIN Itsva (4–12 Nhamba)',
    updatePinBtn: 'Chengetedza PIN',
    cloudSyncHint: 'Pinda neGoogle pamusoro kuti zviende paCloud Firestore; zvimwe zvinochengetwa pafoni.',
    cloudSyncActive: 'Cloud Firestore yakabatana kune admin.',
  },
};

export function formatEventCategory(category: EventCategory, lang: Language): string {
  const labels: Record<EventCategory, { en: string; sn: string }> = {
    pungwe: { en: 'All-Night Pungwe', sn: 'Pungwe yeHusiku' },
    prayer_rally: { en: 'Prayer Rally', sn: 'Musangano weMinamato' },
    crusade: { en: 'Crusade', sn: 'Crusade yeVhangeri' },
    sunday_ministration: { en: 'Sunday Ministration', sn: 'Kushumira kweSvondo' },
  };
  return labels[category][lang];
}

export function formatSongLanguage(songLang: SongLanguage, lang: Language): string {
  const labels: Record<SongLanguage, { en: string; sn: string }> = {
    shona: { en: 'ChiShona', sn: 'ChiShona' },
    english: { en: 'English', sn: 'Chirungu' },
    bilingual: { en: 'Bilingual', sn: 'ChiShona & Chirungu' },
  };
  return labels[songLang][lang];
}
