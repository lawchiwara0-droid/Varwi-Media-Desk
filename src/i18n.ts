import type { EventCategory, Language, MemberRole, SongLanguage } from './types';

export interface Dictionary {
  brandShort: string;
  brandFull: string;
  departmentLine: string;
  footerCredit: string;
  navHome: string;
  navSongbook: string;
  navFlyer: string;
  navMembers: string;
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
  followTikTok: string;
  upcomingHeading: string;
  upcomingSubheading: string;
  filterAll: string;
  shareWhatsApp: string;
  noEventsFound: string;
  congregationLabel: string;
  congregationPlaceholder: string;
  hostedByPrefix: string;
  flagshipHeading: string;
  flagshipSubheading: string;
  flagshipEditBtn: string;
  flagshipSaveBtn: string;
  flagshipCreateFlyerBtn: string;
  flagshipThemeLabel: string;
  galleryHeading: string;
  gallerySubheading: string;
  useInFlyerBtn: string;
  allHubsLabel: string;
  regionalHubLabel: string;
  hostingHubPrefix: string;
  flyerHubLabel: string;
  adminHubsTitle: string;
  adminHubsDesc: string;
  adminAddHubPlaceholder: string;
  adminAddHubBtn: string;
  adminCoreHubBadge: string;
  // 2027 Official Circular Noticeboard
  circularEyebrow: string;
  circularHeading: string;
  circularSubheading: string;
  circularCreateFlyerBtn: string;
  circularShareWhatsAppBtn: string;
  circularSubTitle: string;
  circularSubBody: string;
  circularUniformTitle: string;
  circularUniformBody: string;
  circularElectionsTitle: string;
  circularElectionsBody: string;
  circularConductTitle: string;
  circularConductBody: string;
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
  watchVideoBtn: string;
  lowDataVideoNote: string;
  viewLyrics: string;
  hideLyrics: string;
  noSongsFound: string;
  hymnBookCardEyebrow: string;
  hymnBookCardTitle: string;
  hymnBookCardDesc: string;
  hymnBookEditionLabel: string;
  hymnBookOpeningToast: string;
  openHymnBookBtn: string;
  openPlayStoreBtn: string;
  setlistHeading: string;
  setlistSubheading: string;
  setlistServiceLabel: string;
  setlistServicePlaceholder: string;
  hymnNumberLabel: string;
  hymnTitlePlaceholder: string;
  addHymnBtn: string;
  korasiTitlePlaceholder: string;
  korasiNotePlaceholder: string;
  addKorasiBtn: string;
  addToSetlistBtn: string;
  addedToSetlistBtn: string;
  copyOrderWorshipBtn: string;
  orderCopiedToast: string;
  sendSetlistWhatsAppBtn: string;
  clearSetlistBtn: string;
  emptySetlistHint: string;
  hymnNumberRangeError: string;
  // Flyer Maker
  flyerHeading: string;
  flyerSubheading: string;
  flyerTitleLabel: string;
  flyerTitlePlaceholder: string;
  flyerBannerTagLabel: string;
  flyerBannerTagPlaceholder: string;
  flyerMessageLabel: string;
  flyerMessagePlaceholder: string;
  flyerDateVenueLabel: string;
  flyerDateVenuePlaceholder: string;
  flyerTemplateLabel: string;
  templateRoyalNavy: string;
  templateDawnWorship: string;
  templateCleanPoster: string;
  flyerUsePhotoBg: string;
  flyerSelectPhoto: string;
  flyerUploadCustomPhoto: string;
  flyerAspectLabel: string;
  aspectStatus: string;
  aspectSquare: string;
  downloadPng: string;
  downloadingPng: string;
  renamePresetLabel: string;
  savePresetBtn: string;
  presetSavedToast: string;
  flyerShowWatermarkLabel: string;
  // Members Directory
  membersHeading: string;
  membersSubheading: string;
  searchMembersPlaceholder: string;
  allCongregations: string;
  allRoles: string;
  activeOnly: string;
  activeStatus: string;
  inactiveStatus: string;
  whatsappMemberBtn: string;
  addMemberTitle: string;
  editMemberTitle: string;
  fullNameLabel: string;
  fullNamePlaceholder: string;
  sexLabel: string;
  sexMale: string;
  sexFemale: string;
  roleLabel: string;
  phoneLabel: string;
  phonePlaceholder: string;
  addMemberBtn: string;
  addUpdateRegisterBtn: string;
  copyMyRegisterBtn: string;
  copyCardRegisterBtn: string;
  registerCopiedToast: string;
  rHuruLabel: string;
  rHuruPlaceholder: string;
  mufundisiLabel: string;
  mufundisiPlaceholder: string;
  chairpersonLabel: string;
  chairpersonPlaceholder: string;
  standingSectionLabel: string;
  verifiedDec2026Label: string;
  subscriptionTierLabel: string;
  tierWorkingLabel: string;
  tierStudentLabel: string;
  subscriptionPaidLabel: string;
  uniformReadyLabel: string;
  utezoBudgetLabel: string;
  buildingPledgeLabel: string;
  verifiedOnlyFilter: string;
  bulkAddToggle: string;
  bulkAddTitle: string;
  bulkAddHelp: string;
  bulkAddPlaceholder: string;
  bulkImportBtn: string;
  noMembersFound: string;
  // Benchmark, Executive Committee & Functional Departments
  benchmarkCardTitle: string;
  benchmarkProgressSuffix: string;
  benchmarkSubsTitle: string;
  benchmarkSubsDueNote: string;
  benchmarkUniformTitle: string;
  benchmarkUniformNote: string;
  execHeading: string;
  execSubheading: string;
  execAddBtn: string;
  execResetBtn: string;
  execRoleFieldLabel: string;
  execNameFieldLabel: string;
  execPhoneFieldLabel: string;
  execHubFieldLabel: string;
  execNoteFieldLabel: string;
  execNewRolePlaceholder: string;
  execNewNamePlaceholder: string;
  execNewNotePlaceholder: string;
  allDepartmentsLabel: string;
  departmentLabel: string;
  uniformWelfareHint: string;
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
  adminEditEvent: string;
  adminUpdateEvent: string;
  adminCancelEdit: string;
  adminAddSong: string;
  adminVideoLinkLabel: string;
  adminVideoLinkHint: string;
  adminVideoRawWarning: string;
  adminSocialLinks: string;
  adminPinSecurity: string;
  adminGalleryTitle: string;
  adminUploadGalleryPhoto: string;
  adminReplacePhotoBtn: string;
  adminSetHeroBtn: string;
  adminActiveHero: string;
  adminResetGallery: string;
  adminLogoTitle: string;
  adminLogoDesc: string;
  adminUploadLogoBtn: string;
  adminResetLogoBtn: string;
  saveChanges: string;
  savedToast: string;
  deleteBtn: string;
  editBtn: string;
  hideBtn: string;
  publishBtn: string;
  newPinLabel: string;
  updatePinBtn: string;
  cloudSyncHint: string;
  cloudSyncActive: string;
  adminBenchmarkTitle: string;
  adminBenchmarkDesc: string;
  adminBenchmarkLabel: string;
  adminBenchmarkSaveBtn: string;
  // Sync Status, Role Permissions & A4 Print
  cloudSyncedFull: string;
  cloudSyncedCompact: string;
  offlineModeLabel: string;
  savedSyncedToast: string;
  savedOfflineToast: string;
  adminUnlockShortBtn: string;
  adminModeActiveBtn: string;
  adminPinPromptTitle: string;
  publicRegisterBtn: string;
  publicRegisterFormTitle: string;
  publicPendingNotice: string;
  statusPendingVerification: string;
  statusVerified: string;
  bulkDefaultHubLabel: string;
  printSavePdfBtn: string;
}

export const TRANSLATIONS: Record<Language, Dictionary> = {
  en: {
    brandShort: 'RCZ · Varwi Media',
    brandFull: 'RCZ · Varwi Vokunyengetera International',
    departmentLine: 'Reformed Church in Zimbabwe (RCZ) · Varwi Vokunyengetera International · Praise & Worship Media & Info Department',
    footerCredit: 'Built by Lawson Chiwara',
    navHome: 'Schedule',
    navSongbook: 'Songbook',
    navFlyer: 'Flyer Maker',
    navMembers: 'Members',
    navPrayer: 'Prayer & Desk',
    langToggleLabel: 'SN',
    darkModeLabel: 'Dark mode',
    lightModeLabel: 'Light mode',
    installApp: 'Install App',
    installIOS: 'Install on iOS',
    offlineBanner: 'Offline mode · Reading saved schedule & lyrics',
    lowDataReady: 'Low-data offline cache ready',
    heroEyebrow: 'Reformed Church in Zimbabwe (RCZ) · Varwi Vokunyengetera International — Praise & Worship Media Hub',
    heroTitle: 'Uniting believers in prayer, praise, and worship worldwide',
    heroSubtitle:
      'Access upcoming Annual Seminars, Main International Conferences, All Night Prayer watches, bilingual ChiShona & English worship lyrics, and ministry media updates across Zimbabwe and the diaspora.',
    followWhatsApp: 'WhatsApp Channel',
    followYouTube: 'YouTube',
    followFacebook: 'Facebook',
    followTikTok: 'TikTok',
    upcomingHeading: 'Upcoming Gatherings & Prayer Watches',
    upcomingSubheading: 'All Night Prayer / Zvirongwa neMunamato weHusiku — share any gathering directly to WhatsApp.',
    filterAll: 'All',
    shareWhatsApp: 'Share Event to WhatsApp',
    noEventsFound: 'No scheduled gatherings match this filter yet.',
    congregationLabel: 'Congregation / Preaching Post (Ungano / Dunhu)',
    congregationPlaceholder: 'e.g. Harare, Jichidza, Zaka, Masvingo, Bulawayo, Diaspora',
    hostedByPrefix: 'Congregation / Post:',
    flagshipHeading: 'Flagship Calendar Events',
    flagshipSubheading: 'Our two primary international gatherings — edit dates, themes, or host congregations and generate WhatsApp flyers directly.',
    flagshipEditBtn: 'Edit Details',
    flagshipSaveBtn: 'Save Event',
    flagshipCreateFlyerBtn: 'Create Flyer',
    flagshipThemeLabel: 'Theme / Focus',
    galleryHeading: 'Ministry Gallery & Fellowship Moments',
    gallerySubheading: 'Reformed Church in Zimbabwe (RCZ) Praise & Worship and Media Team serving in our black, gold, and teal chitenge uniform.',
    useInFlyerBtn: 'Use as Flyer Background',
    allHubsLabel: 'All Hubs',
    regionalHubLabel: 'Regional Hub',
    hostingHubPrefix: 'Hub:',
    flyerHubLabel: 'Hosting Regional Hub',
    adminHubsTitle: 'Praise & Worship Regional Hubs',
    adminHubsDesc: 'Official regional hubs (Masvingo, Harare, Midlands) plus optional extra hubs such as Bulawayo or Diaspora.',
    adminAddHubPlaceholder: 'e.g. Bulawayo Hub or Diaspora Hub',
    adminAddHubBtn: 'Add Hub',
    adminCoreHubBadge: 'Core Hub',
    circularEyebrow: '2027 Ministry Roadmap & Continuous Register · Team Leader Mr. Kombe',
    circularHeading: '2027 Official Circular & Guidelines (Team Leader Mr. Kombe)',
    circularSubheading:
      'Key governance benchmarks, $20 / $10 subscriptions, official uniform requirements, and February Seminar elections.',
    circularCreateFlyerBtn: 'Create Flyer from Notice',
    circularShareWhatsAppBtn: 'Share Circular to WhatsApp',
    circularSubTitle: '01. Subscriptions ($20 / $10) & Sponsorship Cutoff',
    circularSubBody:
      '$20 Working Class or $10 Student benchmark — strictly due 30 January 2027. Camp Fee sponsorship for the 26–29 March International Conference requires verification on the official register by 31 December 2026.',
    circularUniformTitle: '02. Official Uniform Standards',
    circularUniformBody:
      'Ladies: official black, gold & teal chitenge material paid & collected. Gents: black shirt, black trousers & beige blazer coordinated via Mr. Mataruse.',
    circularElectionsTitle: '03. Feb 19–22 Seminar & Executive Elections',
    circularElectionsBody:
      'Hosted at Masvingo Church Venue (Masvingo Hub) maximizing the 22 Feb public holiday. Sunday Ministration & Post-Service Review on 21 Feb, Executive Elections, and Food Budget (own transport).',
    circularConductTitle: '04. Standing, Pledges & Code of Conduct',
    circularConductBody:
      'Keep Utezo & Congregation Budget up to date, honour the National Conference Center Building Pledge, attend Hub rehearsals punctually, and uphold reverent sanctuary conduct.',
    songbookHeading: 'Worship Vault & Songbook',
    songbookSubheading: 'Ndzimbo neMashoko — lyrics, musical keys, and tempo notes for vocalists and band.',
    searchSongsPlaceholder: 'Search song title, ChiShona phrase, or key...',
    allLanguages: 'All',
    keyLabel: 'Key',
    tempoLabel: 'Tempo',
    musiciansNotesLabel: 'Vocal & Band Notes',
    copyLyricsWhatsApp: 'Copy Lyrics for WhatsApp',
    lyricsCopied: 'Copied for WhatsApp',
    watchListenLink: 'Watch Video',
    watchVideoBtn: 'Watch Video',
    lowDataVideoNote: 'Low-data external stream · Opens outside app to save bundles',
    viewLyrics: 'Open Lyrics',
    hideLyrics: 'Close Lyrics',
    noSongsFound: 'No songs matched your search.',
    hymnBookCardEyebrow: 'Reformed Church in Zimbabwe · Official Hymnal',
    hymnBookCardTitle: 'Open RCZ Hymn Book (Nziyo Dzekereke App)',
    hymnBookCardDesc: 'Launch Nziyo Dzekereke (Hymns 1–270) straight from your Android phone or install via Google Play.',
    hymnBookEditionLabel: 'Select installed RCZ Hymn Book edition:',
    hymnBookOpeningToast: 'Selected app not found — opening Google Play Store...',
    openHymnBookBtn: 'Open RCZ Hymn Book',
    openPlayStoreBtn: 'Google Play Store',
    setlistHeading: 'Service Setlist Builder (Order of Worship)',
    setlistSubheading: 'Combine official RCZ Hymns (Rwiyo 1–270) with Praise & Worship Makorasi, then copy or send the full order to WhatsApp.',
    setlistServiceLabel: 'Service / Gathering Title',
    setlistServicePlaceholder: 'e.g. Sunday Morning Service · Harare Central',
    hymnNumberLabel: 'Rwiyo # (1–270)',
    hymnTitlePlaceholder: 'Optional hymn title / verse note',
    addHymnBtn: 'Add RCZ Hymn',
    korasiTitlePlaceholder: 'Add custom Korasi title...',
    korasiNotePlaceholder: 'Key / Tempo (e.g. G Maj)',
    addKorasiBtn: 'Add Korasi',
    addToSetlistBtn: '+ Setlist',
    addedToSetlistBtn: 'In Setlist',
    copyOrderWorshipBtn: 'Copy Order of Worship for WhatsApp',
    orderCopiedToast: 'Order of Worship copied',
    sendSetlistWhatsAppBtn: 'Send to WhatsApp',
    clearSetlistBtn: 'Clear List',
    emptySetlistHint: 'Add an RCZ Hymn (1–270) above or click "+ Setlist" on any song below to build your worship order.',
    hymnNumberRangeError: 'Enter an RCZ Hymn number from 1 to 270.',
    flyerHeading: '10-Second WhatsApp Flyer Maker',
    flyerSubheading: 'Create crisp branded status posters and scripture cards with editable headlines, presets, and host congregation.',
    flyerTitleLabel: 'Headline / Alert Title (Editable)',
    flyerTitlePlaceholder: 'e.g. 05:00 AM Prayer Watch',
    flyerBannerTagLabel: 'Banner Subtitle / Department Label (Editable)',
    flyerBannerTagPlaceholder: 'e.g. PRAISE & WORSHIP MEDIA DEPARTMENT',
    flyerMessageLabel: 'Scripture Verse or Ministry Message',
    flyerMessagePlaceholder: 'Enter a Bible verse, prayer focus, or worship invitation...',
    flyerDateVenueLabel: 'Date, Time & Venue',
    flyerDateVenuePlaceholder: 'e.g. Every Morning · 05:00 CAT · Online & Sanctuary',
    flyerTemplateLabel: 'Brand Template',
    templateRoyalNavy: 'Royal Navy & Gold',
    templateDawnWorship: 'Dawn Worship',
    templateCleanPoster: 'Clean White Poster',
    flyerUsePhotoBg: 'Use Team Photo Background',
    flyerSelectPhoto: 'Select Team Photo',
    flyerUploadCustomPhoto: 'Upload Custom Photo',
    flyerAspectLabel: 'Format',
    aspectStatus: 'WhatsApp Status (9:16)',
    aspectSquare: 'Square Post (1:1)',
    downloadPng: 'Download PNG Graphic',
    downloadingPng: 'Preparing PNG...',
    renamePresetLabel: 'Active Preset Name (Editable)',
    savePresetBtn: 'Save Preset Edits',
    presetSavedToast: 'Preset updated',
    flyerShowWatermarkLabel: 'Official RCZ Crest Watermark',
    membersHeading: 'Praise & Worship & Media Roster',
    membersSubheading: 'Nhengo — manage vocalists, instrumentalists, and media team contacts across congregations.',
    searchMembersPlaceholder: 'Search member name, congregation, role, or phone...',
    allCongregations: 'All Congregations',
    allRoles: 'All Roles',
    activeOnly: 'Active Only',
    activeStatus: 'Active',
    inactiveStatus: 'Inactive',
    whatsappMemberBtn: 'WhatsApp Member',
    addMemberTitle: 'Add Roster Member',
    editMemberTitle: 'Edit Member',
    fullNameLabel: 'Full Name',
    fullNamePlaceholder: 'e.g. Tendai Moyo',
    sexLabel: 'Sex (M/F)',
    sexMale: 'M (Male)',
    sexFemale: 'F (Female)',
    roleLabel: 'Department / Role',
    phoneLabel: 'Phone / WhatsApp Number',
    phonePlaceholder: 'e.g. +263 77 123 4567',
    addMemberBtn: 'Add Member',
    addUpdateRegisterBtn: '+ Add / Update Member Register',
    copyMyRegisterBtn: 'Copy My Register Details for Hub Leader (WhatsApp)',
    copyCardRegisterBtn: 'Copy Register (WA)',
    registerCopiedToast: 'Register details copied for Hub Leader (WhatsApp)',
    rHuruLabel: 'R/Huru (Presbytery / Circuit)',
    rHuruPlaceholder: 'e.g. Harare Presbytery or Masvingo South Circuit',
    mufundisiLabel: 'Mufundisi (Minister) Name & Contact',
    mufundisiPlaceholder: 'e.g. Rev. M. Chikwanda · +263 77 100 1101',
    chairpersonLabel: 'Chairperson Name & Contact',
    chairpersonPlaceholder: 'e.g. Elder T. Moyo · +263 77 200 1101',
    standingSectionLabel: '31 Dec 2026 Continuous Verification & Standing',
    verifiedDec2026Label: 'Verified by 31 Dec 2026',
    subscriptionTierLabel: '2027 Subscription Benchmark (Due 30 Jan 2027)',
    tierWorkingLabel: '$20 Working Class',
    tierStudentLabel: '$10 Student',
    subscriptionPaidLabel: '2027 Subscription Paid ($20 / $10 · Due 30 Jan)',
    uniformReadyLabel: 'Uniform Ready (Ladies Chitenge / Gents via Mr. Mataruse)',
    utezoBudgetLabel: 'Utezo & Congregation Budget Up to Date',
    buildingPledgeLabel: 'National Conference Center Building Pledge Status',
    verifiedOnlyFilter: '31 Dec Verified Only',
    bulkAddToggle: 'Bulk Paste Members',
    bulkAddTitle: 'Bulk Paste Members',
    bulkAddHelp:
      'Paste one member per line: Full Name, Sex (M/F), Phone, Hub, Congregation, Role (comma or pipe separated).',
    bulkAddPlaceholder:
      'Tatenda Moyo, M, +263771234567, Masvingo Hub, Jichidza, Vocalist\nChipo Shumba, F, +263712345678, Harare Hub, Harare, Media Coordinator',
    bulkImportBtn: 'Import Members',
    noMembersFound: 'No team members matched your filters.',
    benchmarkCardTitle: '31 Dec 2026 Continuous Verification Progress',
    benchmarkProgressSuffix: 'Target Benchmark',
    benchmarkSubsTitle: '2027 Subscription Paid ($20 / $10)',
    benchmarkSubsDueNote: 'Due 30 Jan 2027',
    benchmarkUniformTitle: 'Uniform Ready',
    benchmarkUniformNote: 'Ladies chitenge & Gents blazers via Mr. Mataruse',
    execHeading: 'Executive Committee (Komiti yeVarwi)',
    execSubheading:
      'Current ministry leadership ahead of the February 2027 Seminar Executive Elections — tap Edit on any card to update names, contacts, or transition notes.',
    execAddBtn: '+ Add Committee Role',
    execResetBtn: 'Reset Defaults',
    execRoleFieldLabel: 'Committee Role',
    execNameFieldLabel: 'Leader Full Name',
    execPhoneFieldLabel: 'Phone / WhatsApp',
    execHubFieldLabel: 'Regional Hub',
    execNoteFieldLabel: 'Portfolio / Election Note',
    execNewRolePlaceholder: 'e.g. Assistant Secretary or Logistics Lead',
    execNewNamePlaceholder: 'e.g. Mr. / Mrs. Full Name',
    execNewNotePlaceholder: 'e.g. Portfolio responsibilities or Feb 2027 election note',
    allDepartmentsLabel: 'All Departments',
    departmentLabel: 'Functional Department',
    uniformWelfareHint:
      'Tracks Ladies chitenge material collection & Gents black shirt, black trousers & beige blazers coordinated via Mr. Mataruse.',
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
    adminEditEvent: 'Edit Schedule Event',
    adminUpdateEvent: 'Save Event Changes',
    adminCancelEdit: 'Cancel',
    adminAddSong: 'Add Worship Song',
    adminVideoLinkLabel: 'YouTube / Facebook Video / WhatsApp Link',
    adminVideoLinkHint: 'Low-data rule: paste a YouTube, Facebook Video, or WhatsApp link (never heavy raw video uploads).',
    adminVideoRawWarning: 'Please use a YouTube, Facebook Video, or WhatsApp link instead of a raw video file.',
    adminSocialLinks: 'Official Channel Links',
    adminPinSecurity: 'Admin Desk PIN',
    adminGalleryTitle: 'Media Gallery Manager',
    adminUploadGalleryPhoto: 'Upload New Gallery Photo',
    adminReplacePhotoBtn: 'Replace Photo',
    adminSetHeroBtn: 'Set as Hero',
    adminActiveHero: 'Active Hero',
    adminResetGallery: 'Reset Defaults',
    adminLogoTitle: 'Official RCZ Logo Crest',
    adminLogoDesc: 'Shown in the top header, app icon, and as the watermark on every WhatsApp flyer.',
    adminUploadLogoBtn: 'Upload Official RCZ Logo',
    adminResetLogoBtn: 'Reset Crest',
    saveChanges: 'Save Changes',
    savedToast: 'Saved successfully',
    deleteBtn: 'Remove',
    editBtn: 'Edit',
    hideBtn: 'Hide',
    publishBtn: 'Publish',
    newPinLabel: 'New 4–12 Digit PIN',
    updatePinBtn: 'Update PIN',
    cloudSyncHint: 'Sign in with Google above to publish updates globally to Cloud Firestore; offline edits save locally.',
    cloudSyncActive: 'Cloud Firestore sync active for verified admin.',
    adminBenchmarkTitle: 'Membership Verification Benchmark',
    adminBenchmarkDesc:
      'Official tentative Praise & Worship membership target (default 79) shown on the Members verification progress bar.',
    adminBenchmarkLabel: 'Target Verified Members',
    adminBenchmarkSaveBtn: 'Save Target',
    cloudSyncedFull: 'Cloud Synced ✓ (Live across all phones)',
    cloudSyncedCompact: 'Cloud Synced ✓',
    offlineModeLabel: 'Offline Mode',
    savedSyncedToast: 'Saved & synced to all phones',
    savedOfflineToast: 'Saved locally (Offline Mode)',
    adminUnlockShortBtn: 'Admin Unlock',
    adminModeActiveBtn: 'Admin Mode Active · Lock',
    adminPinPromptTitle: 'Unlock Admin Mode (Default PIN 1234)',
    publicRegisterBtn: '+ Register Member (31 Dec 2026)',
    publicRegisterFormTitle: 'Submit 31 Dec 2026 Member Registration',
    publicPendingNotice:
      'Public submissions are saved as "Pending Verification" until confirmed by your Hub Leader or Admin.',
    statusPendingVerification: 'Pending Verification',
    statusVerified: '31 Dec Verified ✓',
    bulkDefaultHubLabel: 'Default Regional Hub for Imported Members',
    printSavePdfBtn: 'Print / Save PDF (A4)',
  },
  sn: {
    brandShort: 'RCZ · Varwi Media',
    brandFull: 'RCZ · Varwi Vokunyengetera International',
    departmentLine: 'Reformed Church in Zimbabwe (RCZ) · Varwi Vokunyengetera International · Praise & Worship Media & Info Department',
    footerCredit: 'Built by Lawson Chiwara',
    navHome: 'Zvirongwa',
    navSongbook: 'Ndzimbo',
    navFlyer: 'Chiziviso',
    navMembers: 'Nhengo',
    navPrayer: 'Minamato',
    langToggleLabel: 'EN',
    darkModeLabel: 'Chiedza chidiki',
    lightModeLabel: 'Chiedza chikuru',
    installApp: 'Isa paFoni',
    installIOS: 'Isa pa iPhone',
    offlineBanner: 'Hapana Dandemutande · Kushandisa zvakachengetwa',
    lowDataReady: 'Yakagadzirirwa kushanda nedata shoma',
    heroEyebrow: 'Reformed Church in Zimbabwe (RCZ) · Varwi Vokunyengetera International — Praise & Worship Media Hub',
    heroTitle: 'Kubatana muminamato nekurumbidza Mwari pasi rose',
    heroSubtitle:
      'Wana zvirongwa zveAnnual Seminar, Main International Conference, Munamato weHusiku (All Night), mashoko endzimbo dzeChiShona neChirungu, nezviziviso muZimbabwe nepasi rose.',
    followWhatsApp: 'WhatsApp Channel',
    followYouTube: 'YouTube',
    followFacebook: 'Facebook',
    followTikTok: 'TikTok',
    upcomingHeading: 'Zvirongwa Zviri Kutevera neMunamato weHusiku',
    upcomingSubheading: 'Zvirongwa neMunamato weHusiku — tumira chiziviso chimwe nechimwe muWhatsApp.',
    filterAll: 'Zvose',
    shareWhatsApp: 'Tumira paWhatsApp',
    noEventsFound: 'Hapana zvirongwa zviripo pachikamu chino pari zvino.',
    congregationLabel: 'Ungano / Dunhu',
    congregationPlaceholder: 'semuenzaniso: Harare, Jichidza, Zaka, Masvingo, Bulawayo, Diaspora',
    hostedByPrefix: 'Ungano / Dunhu:',
    flagshipHeading: 'Zvirongwa Zvikuru zveGore',
    flagshipSubheading: 'Misangano yedu mikuru miviri yegore — chinja mazuva, dingindira, kana ungano uye ugadzire chiziviso cheWhatsApp.',
    flagshipEditBtn: 'Chinja Zvinyorwa',
    flagshipSaveBtn: 'Chengetedza',
    flagshipCreateFlyerBtn: 'Gadzira Chiziviso',
    flagshipThemeLabel: 'Dingindira / Theme',
    galleryHeading: 'Mifananidzo yeChikwata neKuwirirana',
    gallerySubheading: 'Chikwata cheNdzimbo neMedia cheReformed Church in Zimbabwe (RCZ) chichishumira muuniform yeblack, gold neteal.',
    useInFlyerBtn: 'Shandisa paChiziviso',
    allHubsLabel: 'MaHub Ose',
    regionalHubLabel: 'Regional Hub',
    hostingHubPrefix: 'Hub:',
    flyerHubLabel: 'Regional Hub iri Kutambira',
    adminHubsTitle: 'MaHub ePraise & Worship (Masvingo, Harare, Midlands)',
    adminHubsDesc: 'MaHub makuru matatu pamwe nekugona kuwedzera mamwe akaita seBulawayo kana Diaspora.',
    adminAddHubPlaceholder: 'semuenzaniso: Bulawayo Hub kana Diaspora Hub',
    adminAddHubBtn: 'Wedzera Hub',
    adminCoreHubBadge: 'Hub Huru',
    circularEyebrow: 'Urongwa hweGore ra2027 · Mutungamiriri Mr. Kombe',
    circularHeading: '2027 Official Circular & Guidelines (Team Leader Mr. Kombe)',
    circularSubheading:
      'Mirairo mikuru ya2027, mari dzeSubscription ($20 / $10), uniform yechikwata, nesarudzo paSeminar yaKukadzi.',
    circularCreateFlyerBtn: 'Create Flyer from Notice',
    circularShareWhatsAppBtn: 'Tumira Circular paWhatsApp',
    circularSubTitle: '01. Subscriptions ($20 / $10) ne31 Dec Cutoff',
    circularSubBody:
      '$20 Working Class kana $10 Student — zuva rekupedzisira i30 Ndira 2027. Rubatsiro rweCamp Fee kuConference ya26–29 Kurume runoda kunyoreswa paRegister musi wa31 Zvita 2026 usati wapfuura.',
    circularUniformTitle: '02. Mirairo yeUniform',
    circularUniformBody:
      'Madzimai: chitenge cheblack, gold neteal chakabhadharwa nekutorwa. Varume: hembe nhema, bhurukwa dema neblazer yebeige kuburikidza naMr. Mataruse.',
    circularElectionsTitle: '03. Feb 19–22 Seminar neExecutive Elections',
    circularElectionsBody:
      'KuMasvingo Church Venue (Masvingo Hub) tichishandisa zororo ra22 Kukadzi. Kushumira kweSvondo neReview (21 Kukadzi), Executive Elections, neFood Budget (nhengo dzinozvitsvagira transport).',
    circularConductTitle: '04. Utezo, Building Pledge neTsika',
    circularConductBody:
      'Utezo neCongregation Budget ngazvive zvakakwana, National Conference Center Building Pledge, kubata nguva dzemaRehearsal, uye tsika dzakanaka muKereke.',
    songbookHeading: 'Dura reNdzimbo neMashoko',
    songbookSubheading: 'Ndzimbo neMashoko — mashoko akazara, makiyi emimhanzi, nemanomano evaimbi.',
    searchSongsPlaceholder: 'Tsvaga zita rerwiyo, shoko, kana kiyi...',
    allLanguages: 'Dzose',
    keyLabel: 'Kiyi',
    tempoLabel: 'Kumhanya',
    musiciansNotesLabel: 'Mazano eVaimbi neZviridzwa',
    copyLyricsWhatsApp: 'Kopa Mashoko eWhatsApp',
    lyricsCopied: 'Zvakopwa zviri nyore',
    watchListenLink: 'Tarisa Vhidhiyo',
    watchVideoBtn: 'Tarisa Vhidhiyo',
    lowDataVideoNote: 'Inochengetedza data · Inovhura paYouTube kana Facebook',
    viewLyrics: 'Vhura Mashoko',
    hideLyrics: 'Vhara Mashoko',
    noSongsFound: 'Hapana rwiyo rwawanikwa pane zvawatsvaga.',
    hymnBookCardEyebrow: 'Reformed Church in Zimbabwe · Bhuku reNziyo',
    hymnBookCardTitle: 'Vhura Bhuku reNziyo dzeRCZ (Nziyo Dzekereke App)',
    hymnBookCardDesc: 'Vhura Nziyo Dzekereke (Rwiyo 1–270) pafoni yako yeAndroid kana kutora paGoogle Play.',
    hymnBookEditionLabel: 'Sarudza bhuku reNziyo riri pafoni yako:',
    hymnBookOpeningToast: 'App haina kuwanikwa — kuvhura Google Play Store...',
    openHymnBookBtn: 'Vhura RCZ Hymn Book',
    openPlayStoreBtn: 'Google Play Store',
    setlistHeading: 'Urongwa hweNdzimbo dzeSvondo (Setlist Builder)',
    setlistSubheading: 'Sanganisa Nziyo dzeRCZ (Rwiyo 1–270) neMakorasi ekurumbidza, wobva wakopa kana kutumira paWhatsApp.',
    setlistServiceLabel: 'Zita reMusangano / Svondo',
    setlistServicePlaceholder: 'semuenzaniso: Kushumira kweSvondo · Harare Central',
    hymnNumberLabel: 'Rwiyo # (1–270)',
    hymnTitlePlaceholder: 'Zita rerwiyo kana ndima (sarudza)',
    addHymnBtn: 'Wedzera Rwiyo',
    korasiTitlePlaceholder: 'Nyora zita reKorasi...',
    korasiNotePlaceholder: 'Kiyi (semuenzaniso: G Maj)',
    addKorasiBtn: 'Wedzera Korasi',
    addToSetlistBtn: '+ Setlist',
    addedToSetlistBtn: 'MuSetlist',
    copyOrderWorshipBtn: 'Kopa Urongwa hweNdzimbo kuWhatsApp',
    orderCopiedToast: 'Urongwa hwakopwa',
    sendSetlistWhatsAppBtn: 'Tumira paWhatsApp',
    clearSetlistBtn: 'Bvisa Zvose',
    emptySetlistHint: 'Wedzera Rwiyo rweRCZ (1–270) pamusoro kana kubaya "+ Setlist" parwiyo rwuri pasi.',
    hymnNumberRangeError: 'Nyora nhamba yeRwiyo kubva pana 1 kusvika 270.',
    flyerHeading: 'Gadzira Chiziviso cheWhatsApp (10s)',
    flyerSubheading: 'Gadzira zvinyorwa zveWhatsApp Status, Channels, neFacebook zvinoenderana neUngano rwenyu.',
    flyerTitleLabel: 'Musoro weChiziviso (Chinja)',
    flyerTitlePlaceholder: 'semuenzaniso: Munamato wa05:00 Mangwanani',
    flyerBannerTagLabel: 'Chinyorwa cheDhipatimendi (Chinja)',
    flyerBannerTagPlaceholder: 'semuenzaniso: PRAISE & WORSHIP MEDIA DEPARTMENT',
    flyerMessageLabel: 'Shoko reBhaibheri kana Chiziviso',
    flyerMessagePlaceholder: 'Nyora ndima yeBhaibheri kana chiziviso chekunyengetera...',
    flyerDateVenueLabel: 'Zuva, Nguva neNzvimbo',
    flyerDateVenuePlaceholder: 'semuenzaniso: Mangwanani Oga Oga · 05:00 CAT · Online',
    flyerTemplateLabel: 'Chimiro cheChiziviso',
    templateRoyalNavy: 'Royal Navy neGold',
    templateDawnWorship: 'Kunamata kweMangwanani',
    templateCleanPoster: 'Pepa Jena Rakachena',
    flyerUsePhotoBg: 'Shandisa Mufananidzo weChikwata',
    flyerSelectPhoto: 'Sarudza Mufananidzo',
    flyerUploadCustomPhoto: 'Isa Mufananidzo Mutsva',
    flyerAspectLabel: 'Saizi',
    aspectStatus: 'WhatsApp Status (9:16)',
    aspectSquare: 'Chikwere (1:1)',
    downloadPng: 'Dhawunirodha PNG',
    downloadingPng: 'Kugadzira PNG...',
    renamePresetLabel: 'Zita rePreset (Chinja)',
    savePresetBtn: 'Chengetedza Preset',
    presetSavedToast: 'Preset yachengetedzwa',
    flyerShowWatermarkLabel: 'Chidhindo cheRCZ (Watermark)',
    membersHeading: 'Nhengo dzeNdzimbo neMedia Team',
    membersSubheading: 'Nhengo — vaimbi, varidzi vezviridzwa, nevatungamiriri vemedia mumaungano ose.',
    searchMembersPlaceholder: 'Tsvaga zita, ungano, basa, kana nhamba...',
    allCongregations: 'MaUngano Ose',
    allRoles: 'Mabasa Ose',
    activeOnly: 'Vanoshumira Chete',
    activeStatus: 'Ari Kushumira',
    inactiveStatus: 'Akamira',
    whatsappMemberBtn: 'WhatsApp Nhengo',
    addMemberTitle: 'Wedzera Nhengo',
    editMemberTitle: 'Gadzirisa Nhengo',
    fullNameLabel: 'Zita Rakazara',
    fullNamePlaceholder: 'semuenzaniso: Tendai Moyo',
    sexLabel: 'Munhurume / Munhukadzi (M/F)',
    sexMale: 'M (Murume)',
    sexFemale: 'F (Mukadzi)',
    roleLabel: 'Basa / Chikamu',
    phoneLabel: 'Nhamba yeFoni / WhatsApp',
    phonePlaceholder: 'semuenzaniso: +263 77 123 4567',
    addMemberBtn: 'Wedzera Nhengo',
    addUpdateRegisterBtn: '+ Add / Update Member Register',
    copyMyRegisterBtn: 'Copy My Register Details for Hub Leader (WhatsApp)',
    copyCardRegisterBtn: 'Kopa Register (WA)',
    registerCopiedToast: 'Zvinyorwa zveRegister zvakopwa kuWhatsApp',
    rHuruLabel: 'R/Huru (Presbytery / Circuit)',
    rHuruPlaceholder: 'semuenzaniso: Harare Presbytery kana Masvingo South',
    mufundisiLabel: 'Mufundisi (Minister) Zita neNhamba',
    mufundisiPlaceholder: 'semuenzaniso: Rev. M. Chikwanda · +263 77 100 1101',
    chairpersonLabel: 'Chairperson Zita neNhamba',
    chairpersonPlaceholder: 'semuenzaniso: Elder T. Moyo · +263 77 200 1101',
    standingSectionLabel: '31 Dec 2026 Verification & Standing',
    verifiedDec2026Label: 'Verified by 31 Dec 2026',
    subscriptionTierLabel: '2027 Subscription Benchmark (Due 30 Jan 2027)',
    tierWorkingLabel: '$20 Working Class',
    tierStudentLabel: '$10 Student',
    subscriptionPaidLabel: '2027 Subscription Paid ($20 / $10 · Due 30 Jan)',
    uniformReadyLabel: 'Uniform Ready (Madzimai Chitenge / Varume via Mr. Mataruse)',
    utezoBudgetLabel: 'Utezo & Congregation Budget Up to Date',
    buildingPledgeLabel: 'National Conference Center Building Pledge Status',
    verifiedOnlyFilter: '31 Dec Verified Chete',
    bulkAddToggle: 'Bulk Paste Members',
    bulkAddTitle: 'Nyora Nhengo Dzakawanda Pamwe',
    bulkAddHelp:
      'Nyora nhengo imwe pamutsetse: Zita, M/F, Nhamba yeWhatsApp, Hub, Ungano, Basa.',
    bulkAddPlaceholder:
      'Tatenda Moyo, M, +263771234567, Masvingo Hub, Jichidza, Vocalist\nChipo Shumba, F, +263712345678, Harare Hub, Harare, Media Coordinator',
    bulkImportBtn: 'Pinza Nhengo Dzose',
    noMembersFound: 'Hapana nhengo yawanikwa pane zvawatsvaga.',
    benchmarkCardTitle: '31 Dec 2026 Continuous Verification Progress',
    benchmarkProgressSuffix: 'Taridziro yeNhengo',
    benchmarkSubsTitle: '2027 Subscription Paid ($20 / $10)',
    benchmarkSubsDueNote: 'Zuva rekupedzisira 30 Ndira 2027',
    benchmarkUniformTitle: 'Uniform Ready',
    benchmarkUniformNote: 'Chitenge cheMadzimai neBlazers dzeVarume via Mr. Mataruse',
    execHeading: 'Komiti yeVarwi (Executive Committee)',
    execSubheading:
      'Vatungamiriri veKomiti pamberi pesarudzo dzeSeminar yaKukadzi 2027 — baya Edit kugadzirisa zita, nhamba, kana mashoko.',
    execAddBtn: '+ Wedzera Chigaro cheKomiti',
    execResetBtn: 'Dzorera Komiti',
    execRoleFieldLabel: 'Chigaro muKomiti',
    execNameFieldLabel: 'Zita reMutungamiriri',
    execPhoneFieldLabel: 'Foni / WhatsApp',
    execHubFieldLabel: 'Regional Hub',
    execNoteFieldLabel: 'Basa / Mashoko eSarudzo',
    execNewRolePlaceholder: 'semuenzaniso: Assistant Secretary kana Logistics Lead',
    execNewNamePlaceholder: 'semuenzaniso: Mr. / Mrs. Zita Rakazara',
    execNewNotePlaceholder: 'semuenzaniso: Basa muKomiti kana sarudzo dzaKukadzi 2027',
    allDepartmentsLabel: 'Zvikamu Zvose',
    departmentLabel: 'Chikamu cheBasa (Department)',
    uniformWelfareHint:
      'Kunyorera chitenge cheMadzimai nehembe/bhurukwa/beige blazers dzeVarume kuburikidza naMr. Mataruse.',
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
    adminEditEvent: 'Gadzirisa Chirongwa',
    adminUpdateEvent: 'Chengetedza Shanduko',
    adminCancelEdit: 'Kanzura',
    adminAddSong: 'Wedzera Rwiyo',
    adminVideoLinkLabel: 'Link yeYouTube / Facebook Video / WhatsApp',
    adminVideoLinkHint: 'Shandisa link yeYouTube, Facebook Video kana WhatsApp chete kuchengetedza data.',
    adminVideoRawWarning: 'Ndapota isa link yeYouTube, Facebook Video kana WhatsApp panzvimbo pevhidhiyo yakakura.',
    adminSocialLinks: 'Malink eMinistry',
    adminPinSecurity: 'Shandura PIN yeHofisi',
    adminGalleryTitle: 'Kutarira Mifananidzo yeGallery',
    adminUploadGalleryPhoto: 'Isa Mufananidzo Mutsva',
    adminReplacePhotoBtn: 'Tsiva Mufananidzo',
    adminSetHeroBtn: 'Ita Hero Banner',
    adminActiveHero: 'Hero Banner',
    adminResetGallery: 'Dzorera Mifananidzo',
    adminLogoTitle: 'Chidhindo cheRCZ (Logo Crest)',
    adminLogoDesc: 'Chinoonekwa pamusoro, paApp icon, uye seWatermark pazviziviso zveWhatsApp.',
    adminUploadLogoBtn: 'Isa Official RCZ Logo',
    adminResetLogoBtn: 'Dzorera Logo',
    saveChanges: 'Chengetedza',
    savedToast: 'Zvakachengetedzwa',
    deleteBtn: 'Bvisa',
    editBtn: 'Gadzirisa',
    hideBtn: 'Viga',
    publishBtn: 'Buritsa',
    newPinLabel: 'PIN Itsva (4–12 Nhamba)',
    updatePinBtn: 'Chengetedza PIN',
    cloudSyncHint: 'Pinda neGoogle pamusoro kuti zviende paCloud Firestore; zvimwe zvinochengetwa pafoni.',
    cloudSyncActive: 'Cloud Firestore yakabatana kune admin.',
    adminBenchmarkTitle: 'Chiyero cheNhengo (Verification Benchmark)',
    adminBenchmarkDesc:
      'Huwandu hwenhengo dzinotarisirwa paRegister (default 79) hunoonekwa paMembers tab.',
    adminBenchmarkLabel: 'Huwandu hweNhengo (Target)',
    adminBenchmarkSaveBtn: 'Chengetedza Target',
    cloudSyncedFull: 'Cloud Synced ✓ (Live across all phones)',
    cloudSyncedCompact: 'Cloud Synced ✓',
    offlineModeLabel: 'Offline Mode',
    savedSyncedToast: 'Saved & synced to all phones',
    savedOfflineToast: 'Zvakachengetedzwa pafoni (Offline Mode)',
    adminUnlockShortBtn: 'Admin Unlock',
    adminModeActiveBtn: 'Admin Mode · Kiya',
    adminPinPromptTitle: 'Vhura Admin Mode (PIN 1234)',
    publicRegisterBtn: '+ Nyoresa Nhengo (31 Dec 2026)',
    publicRegisterFormTitle: 'Nyoresa Zita Rako paRegister ya31 Dec 2026',
    publicPendingNotice:
      'Zita rako rinochengetwa riri "Pending Verification" kusvikira rasimbiswa neAdmin kana Mutungamiriri weHub.',
    statusPendingVerification: 'Pending Verification',
    statusVerified: '31 Dec Verified ✓',
    bulkDefaultHubLabel: 'Regional Hub yeNhengo Dziri Kupinzwa',
    printSavePdfBtn: 'Print / Save PDF (A4)',
  },
};

export function formatEventCategory(category: EventCategory, lang: Language): string {
  const labels: Record<EventCategory, { en: string; sn: string }> = {
    annual_seminar: { en: 'Annual Seminar', sn: 'Semina yeGore' },
    main_conference: { en: 'Main International Conference', sn: 'Musangano Mukuru weGore' },
    all_night: { en: 'All Night Prayer', sn: 'Munamato weHusiku' },
    prayer_rally: { en: 'Prayer Rally', sn: 'Musangano weMinamato' },
    rehearsal: { en: 'Hub Rehearsal', sn: 'Kudzidzira kweHub' },
    crusade: { en: 'Crusade', sn: 'Crusade yeVhangeri' },
    sunday_ministration: { en: 'Sunday Ministration', sn: 'Kushumira kweSvondo' },
  };
  return (labels[category] ?? labels.all_night)[lang];
}

export function formatSongLanguage(songLang: SongLanguage, lang: Language): string {
  const labels: Record<SongLanguage, { en: string; sn: string }> = {
    shona: { en: 'ChiShona', sn: 'ChiShona' },
    english: { en: 'English', sn: 'Chirungu' },
    bilingual: { en: 'Bilingual', sn: 'ChiShona & Chirungu' },
  };
  return labels[songLang][lang];
}

export function formatMemberRole(role: MemberRole, lang: Language): string {
  if (lang === 'en') return role;
  const snMap: Record<MemberRole, string> = {
    Vocalist: 'Muimbi (Vocalist)',
    Instrumentalist: 'Muridzi weZviridzwa',
    'Media Coordinator': 'Murongi weMedia',
    'Content Creator': 'Mugadziri weZvinyorwa',
    'Social Media Manager': 'Mutariri weSocial Media',
    'Audio-Visual Tech': 'Audio-Visual Tech',
    'Photographer/Videographer': 'Mutori weMifananidzo',
    'Information Officer': 'Mukuru weNhau',
    'Training/Youth Mentor': 'Murairidzi weVechidiki',
  };
  return snMap[role] ?? role;
}
