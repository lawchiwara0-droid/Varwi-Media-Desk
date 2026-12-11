import type {
  ExecutiveCommitteeMember,
  FlyerPreset,
  GalleryPhoto,
  MemberProfile,
  MinistryEvent,
  MinistrySettings,
  PrayerEntry,
  WorshipSong,
} from '../types';

import { withBase } from '../utils/assetUrl';

export const HERO_IMAGE_URL = withBase('images/team_rcz_lawn_hero_1796996929022.jpg');
export const SANCTUARY_CHOIR_URL = withBase('images/team_uniform_choir_hero_1796996367544.jpg');
export const TEAM_FELLOWSHIP_URL = withBase('images/team_fellowship_portrait_1796996366011.jpg');
export const TEAM_WORSHIP_ACTION_URL = withBase('images/team_media_worship_action_1796996365972.jpg');
export const ALL_NIGHT_IMAGE_URL = withBase('images/pungwe_prayer_vigil_1796992404074.jpg');
export const WORSHIP_BAND_IMAGE_URL = withBase('images/worship_band_ministration_1796992401713.jpg');

export const SEED_GALLERY: GalleryPhoto[] = [
  {
    id: 'gal-rcz-group-uniform',
    title: 'Reformed Church in Zimbabwe (RCZ) · Praise & Media Team',
    titleShona: 'Reformed Church in Zimbabwe (RCZ) · Chikwata cheNdzimbo neMedia',
    caption: 'Reformed Church in Zimbabwe (RCZ) · Varwi Vokunyengetera International team in matching black, gold, and teal chitenge uniforms.',
    congregation: 'RCZ · Harare & National Team',
    imageUrl: HERO_IMAGE_URL,
    isHero: true,
  },
  {
    id: 'gal-choir-sanctuary',
    title: 'United Choir Sanctuary Ministration',
    titleShona: 'Choir Ichishumira muTabernakeri',
    caption: 'Sanctuary praise ministration in our black, gold, and teal chitenge attire.',
    congregation: 'Harare Central',
    imageUrl: SANCTUARY_CHOIR_URL,
    isHero: false,
  },
  {
    id: 'gal-fellowship-portrait',
    title: 'Praise & Media Team Fellowship',
    titleShona: 'Kuwirirana kweChikwata cheNdzimbo neMedia',
    caption: 'Vocalists, musicians, and media volunteers serving together in joy.',
    congregation: 'Jichidza & Masvingo',
    imageUrl: TEAM_FELLOWSHIP_URL,
    isHero: false,
  },
  {
    id: 'gal-media-action',
    title: 'Live Broadcast & Worship Ministration',
    titleShona: 'Kushumira neKutepfenyura Shoko',
    caption: 'Worship leaders and camera crew capturing live prayer & praise gatherings.',
    congregation: 'Zaka & Harare',
    imageUrl: TEAM_WORSHIP_ACTION_URL,
    isHero: false,
  },
];

export const DEFAULT_SETTINGS: MinistrySettings = {
  whatsappChannelUrl: 'https://whatsapp.com/channel/0029VaVarwiVokunyengetera',
  youtubeUrl: 'https://www.youtube.com/@VarwiVokunyengeteraIntl',
  facebookUrl: 'https://www.facebook.com/VarwiVokunyengeteraInternational',
  tiktokUrl: 'https://www.tiktok.com/@varwivokunyengeteraintl',
  customHubs: [],
  membershipBenchmark: 79,
};

export const SEED_EXECUTIVE_COMMITTEE: ExecutiveCommitteeMember[] = [
  {
    id: 'exec-team-leader',
    roleTitle: 'Team Leader / Chairperson',
    roleTitleShona: 'Mutungamiriri Mukuru (Chairperson)',
    name: 'Mr. Phillip Kombe',
    phone: '+263 77 100 2001',
    hub: 'Harare Hub',
    note: '2027 Roadmap & 31 Dec 2026 Continuous Register Convenor · Up for Feb 2027 Seminar Elections',
  },
  {
    id: 'exec-vice-chair',
    roleTitle: 'Vice Chairperson',
    roleTitleShona: 'Mutevedzeri waChairperson',
    name: 'Mr. Muza',
    phone: '+263 77 100 2002',
    hub: 'Masvingo Hub',
    note: 'Leadership Transition & Feb 19–22 Seminar Oversight',
  },
  {
    id: 'exec-secretary',
    roleTitle: 'Secretary',
    roleTitleShona: 'Munyori Mukuru (Secretary)',
    name: 'Mrs. R. Sithole',
    phone: '+263 77 100 2003',
    hub: 'Midlands Hub',
    note: 'Official Member Register & Presbytery/Mufundisi Records',
  },
  {
    id: 'exec-treasurer',
    roleTitle: 'Treasurer & Uniforms Lead',
    roleTitleShona: 'Mubati weHomwe neUniforms',
    name: 'Mr. E. Mataruse',
    phone: '+263 78 100 2004',
    hub: 'Masvingo Hub',
    note: '$20/$10 Subscriptions (Due 30 Jan 2027), Utezo & Gents Beige Blazers',
  },
  {
    id: 'exec-media-coord',
    roleTitle: 'Media & Information Coordinator',
    roleTitleShona: 'Murongi weMedia neNhau',
    name: 'Lawson Chiwara',
    phone: '+263 77 000 1001',
    hub: 'Harare Hub',
    note: 'Varwi Media Desk, Broadcasts, Flyers & Official Channels',
  },
  {
    id: 'exec-hub-coords',
    roleTitle: 'Hub Coordinators',
    roleTitleShona: 'Vatungamiriri veMaHub',
    name: 'Masvingo, Harare & Midlands Leads',
    phone: '+263 77 100 2006',
    hub: 'All Regional Hubs',
    note: 'Regional Rehearsals, Register Verification & Logistics Coordination',
  },
];

export const DEFAULT_FLYER_PRESETS: FlyerPreset[] = [
  {
    id: 'annual_seminar',
    labelEn: 'Seminar 2027 (Feb 19–22)',
    labelSn: 'Semina 2027 (19–22 Kukadzi)',
    title: 'Varwi Vokunyengetera Seminar 2027',
    hub: 'Masvingo Hub',
    congregation: 'Masvingo & National Delegates',
    message:
      'Maximizing the 22 Feb Public Holiday · Sunday Service Ministration & Post-Service Review (21 Feb 2027) · Praise & Worship Executive Elections · Food Budget coordinated (members arrange own transport).',
    dateVenue: 'Fri 19 – Mon 22 Feb 2027 · Masvingo Church Venue (Masvingo Hub)',
    template: 'royal_navy',
  },
  {
    id: 'main_conference',
    labelEn: 'Int. Conference 2027 (Mar 26–29)',
    labelSn: 'Musangano Mukuru 2027 (Mar 26–29)',
    title: 'Annual Varwi Vokunyengetera International Conference 2027',
    hub: 'Harare Hub',
    congregation: 'All Congregations (Zimbabwe & Diaspora)',
    message:
      'Important Notice: Camp Fee sponsorship eligibility is strictly tied to the verified register as of 31 December 2026.\nComplete your Hub Leader register check & $20/$10 subscription (due 30 Jan 2027).',
    dateVenue: '26–29 March 2027 · National Conference Grounds & Livestream',
    template: 'royal_navy',
  },
  {
    id: 'watch',
    labelEn: '05:00 AM Prayer Watch',
    labelSn: 'Munamato wa05:00',
    title: '05:00 AM Prayer Watch',
    hub: 'Midlands Hub',
    congregation: 'Gweru & Global Altar',
    message:
      '“Pray without ceasing.” — 1 Thessalonians 5:17\nJoin our global morning altar of prayer and praise.',
    dateVenue: 'Daily · 05:00 - 06:00 CAT · Online & Sanctuary',
    template: 'dawn_worship',
  },
  {
    id: 'all_night',
    labelEn: 'All Night Alert',
    labelSn: 'Chiziviso cheMunamato weHusiku',
    title: 'All Night Prayer Alert',
    hub: 'Masvingo Hub',
    congregation: 'Jichidza & Masvingo Region',
    message:
      'A sacred All Night Prayer of prophetic worship, intercession, and Word proclamation.\nCome expectant!',
    dateVenue: 'Friday · 21:00 - 05:00 CAT · Sanctuary & Livestream',
    template: 'royal_navy',
  },
  {
    id: 'scripture',
    labelEn: 'Daily Scripture',
    labelSn: 'Ndima yeZuva',
    title: 'Daily Scripture',
    hub: 'Harare Hub',
    congregation: 'Varwi Vokunyengetera Global',
    message:
      '“The Lord is my strength and my shield; in Him my heart trusts, and I am helped.” — Psalm 28:7',
    dateVenue: 'Varwi Vokunyengetera International · Word & Worship',
    template: 'clean_poster',
  },
];

export const SEED_EVENTS: MinistryEvent[] = [
  {
    id: 'evt-annual-seminar',
    title: 'Varwi Vokunyengetera Seminar 2027',
    titleShona: 'Semina yeVarwi Vokunyengetera 2027',
    category: 'annual_seminar',
    hub: 'Masvingo Hub',
    congregation: 'Masvingo & National Delegates',
    dateIso: '2027-02-19',
    timeLabel: 'Fri 19 – Mon 22 Feb 2027',
    venue: 'Masvingo Church Venue (Masvingo Hub)',
    description:
      'Maximizing the 22 February public holiday! Features Sunday Service Ministration & Post-Service Review on 21 Feb 2027, Praise & Worship Executive Elections, and Food Budget coordination (members arrange own transport).',
    descriptionShona:
      'Kushandisa zororo ra22 Kukadzi! Kune Kushumira kweSvondo nePost-Service Review musi wa21 Kukadzi 2027, Sarudzo dzeVatungamiriri (Executive Elections), uye kuronga Food Budget (nhengo dzinozvitsvagira transport).',
    isPublished: true,
    authorId: 'seed',
    imageUrl: TEAM_FELLOWSHIP_URL,
  },
  {
    id: 'evt-main-conference',
    title: 'Annual Varwi Vokunyengetera International Conference 2027',
    titleShona: 'Musangano Mukuru weVarwi Vokunyengetera International 2027',
    category: 'main_conference',
    hub: 'Harare Hub',
    congregation: 'All Congregations (Zimbabwe & Diaspora)',
    dateIso: '2027-03-26',
    timeLabel: '26 – 29 March 2027',
    venue: 'National Conference Grounds & Livestream',
    description:
      'Annual International Conference (26–29 March 2027). Camp Fee sponsorship eligibility is strictly tied to the verified member register as of 31 December 2026.',
    descriptionShona:
      'Musangano Mukuru weGore (26–29 Kurume 2027). Rubatsiro rweCamp Fee runongopiwa chete kunhengo dzakanyoreswa nekusimbiswa muregister musi wa31 Zvita 2026 usati wapfuura.',
    isPublished: true,
    authorId: 'seed',
    imageUrl: HERO_IMAGE_URL,
  },
  {
    id: 'evt-rehearsal-masvingo',
    title: 'Masvingo Hub Combined Choir & Band Rehearsal',
    titleShona: 'Kudzidzira kweMasvingo Hub Choir neBand',
    category: 'rehearsal',
    hub: 'Masvingo Hub',
    congregation: 'Masvingo, Jichidza & Zaka',
    dateIso: '2026-12-19',
    timeLabel: '14:00 - 17:30 CAT',
    venue: 'RCZ Masvingo Sanctuary',
    description:
      'Regional Hub rehearsal for vocalists, sound crew, and instrumentalists preparing Nziyo Dzekereke & Makorasi medleys.',
    descriptionShona:
      'Kudzidzira kwevaimbi nevaridzi vezviridzwa muMasvingo Hub kugadzirira kushumira kweSvondo.',
    isPublished: true,
    authorId: 'seed',
    imageUrl: WORSHIP_BAND_IMAGE_URL,
  },
  {
    id: 'evt-rehearsal-harare',
    title: 'Harare Hub Praise & Media Team Rehearsal',
    titleShona: 'Kudzidzira kweHarare Hub Praise & Media',
    category: 'rehearsal',
    hub: 'Harare Hub',
    congregation: 'Harare Central & Chitungwiza',
    dateIso: '2026-12-19',
    timeLabel: '15:00 - 18:00 CAT',
    venue: 'RCZ Harare Central Sanctuary',
    description:
      'Weekly Harare Hub worship rehearsal, audio-visual check, and livestream coordination.',
    descriptionShona:
      'Kudzidzira kweHarare Hub pamwe nekugadzirira mifananidzo nezviridzwa zvekushumira.',
    isPublished: true,
    authorId: 'seed',
  },
  {
    id: 'evt-rehearsal-midlands',
    title: 'Midlands Hub Praise & Prayer Rehearsal',
    titleShona: 'Kudzidzira kweMidlands Hub neMunamato',
    category: 'rehearsal',
    hub: 'Midlands Hub',
    congregation: 'Gweru, Kwekwe & Zvishavane',
    dateIso: '2026-12-21',
    timeLabel: '14:30 - 17:30 CAT',
    venue: 'RCZ Gweru Mkoba Sanctuary',
    description:
      'Midlands Hub vocal clinic, Makorasi setlist practice, and prayer preparation across Gweru, Kwekwe, and Zvishavane.',
    descriptionShona:
      'Kudzidzira kweMidlands Hub muGweru, Kwekwe, neZvishavane kugadzirira musangano.',
    isPublished: true,
    authorId: 'seed',
  },
  {
    id: 'evt-all-night-dec',
    title: 'Global End-of-Year All Night Prayer Watch',
    titleShona: 'Munamato weHusiku weKugadzirira Gore Idzva',
    category: 'all_night',
    hub: 'Harare Hub',
    congregation: 'Harare Central',
    dateIso: '2026-12-18',
    timeLabel: '21:00 - 05:00 CAT',
    venue: 'Harare Central Sanctuary & Global Livestream',
    description:
      'All Night intercession, prophetic worship, and scripture proclamation led by the Praise & Worship Ministry Team.',
    descriptionShona:
      'Husiku hwose hwekunyengetera, kurumbidza, nekunamata Mwari takabatana muZimbabwe nemudiaspora.',
    isPublished: true,
    authorId: 'seed',
    imageUrl: ALL_NIGHT_IMAGE_URL,
  },
  {
    id: 'evt-dawn-watch',
    title: '05:00 AM Daily Prayer & Worship Watch',
    titleShona: 'Nguva yeKunyengetera ya05:00 Mangwanani',
    category: 'prayer_rally',
    hub: 'Midlands Hub',
    congregation: 'Gweru & Global Altar',
    dateIso: '2026-12-14',
    timeLabel: '05:00 - 06:00 CAT',
    venue: 'WhatsApp Audio Altar & Online Stream',
    description:
      'One-hour morning warfare prayer, Psalms declaration, and gentle acoustic worship to anchor the day.',
    descriptionShona:
      'Awa imwe chete mangwanani ekunyengetera nekupembedza Mwari tisati tatanga mabasa edu.',
    isPublished: true,
    authorId: 'seed',
  },
  {
    id: 'evt-sunday-ministration',
    title: 'Sunday Sanctuary Praise & Ministration',
    titleShona: 'Kushumira kweSvondo muTabernakeri',
    category: 'sunday_ministration',
    hub: 'Masvingo Hub',
    congregation: 'Jichidza & Zaka',
    dateIso: '2026-12-20',
    timeLabel: '09:00 - 12:30 CAT',
    venue: 'Jichidza Central Post & Masvingo Assemblies',
    description:
      'Congregational praise set, choir rehearsal at 07:30 CAT, and Word ministration for families and youth.',
    descriptionShona:
      'Chirongwa cheSvondo chekurumbidza Mwari neChoir neShoko raMwari kumhuri dzose.',
    isPublished: true,
    authorId: 'seed',
    imageUrl: WORSHIP_BAND_IMAGE_URL,
  },
  {
    id: 'evt-midlands-crusade',
    title: 'Midlands Revival & Worship Crusade',
    titleShona: 'Musangano Mukuru weVhangeri muMidlands',
    category: 'crusade',
    hub: 'Midlands Hub',
    congregation: 'Gweru & Kwekwe',
    dateIso: '2026-12-27',
    timeLabel: '14:00 - 19:00 CAT',
    venue: 'Mkoba Grounds, Gweru',
    description:
      'Open-air gospel crusade featuring Midlands Hub unified praise choirs, healing prayer, and bilingual worship ministration.',
    descriptionShona:
      'Musangano mukuru wevhangeri nekurumbidza Mwari pachena muMidlands.',
    isPublished: true,
    authorId: 'seed',
  },
];

export const SEED_SONGS: WorshipSong[] = [
  {
    id: 'song-mwari-wedu-mukuru',
    title: 'Mwari Wedu Mukuru (Our God Is Great)',
    titleShona: 'Mwari Wedu Mukuru Anokunda Zvose',
    language: 'bilingual',
    musicalKey: 'G Major',
    tempo: '74 BPM · 4/4 Worship',
    instrumentationNotes: 'Warm Rhodes pad + acoustic guitar intro (G - D/F# - Em7 - C). Choir enters softly on Verse 2.',
    lyrics: `[Verse 1]
Mwari wedu mukuru, murumbidzei mose
Simba renyu rinopfuura zvose pasi pano
We lift Your holy name, King of righteousness
Your mercy endures through every generation

[Chorus]
Ndimi Mwari wehondo, Munokunda zvose
Hosanna kune Wekumusoro-soro
You are mighty in battle, glorious in praise
Varwi vokunyengetera, tinokukudzai Ishe

[Bridge]
Ngazvikudzwe zita renyu (Let Your name be lifted high)
Munyika dzose dzepasi (In every nation on earth)
Ameni, Ameni, Mbiri ngaive kwaMuri.`,
    mediaUrl: 'https://www.youtube.com/results?search_query=Shona+worship+Mwari+Wedu+Mukuru',
    isPublished: true,
    authorId: 'seed',
  },
  {
    id: 'song-varwi-anthem',
    title: 'Varwi Vokunyengetera Anthem',
    titleShona: 'Rwiyo rweVarwi Vokunyengetera',
    language: 'shona',
    musicalKey: 'D Major',
    tempo: '86 BPM · Steady March',
    instrumentationNotes: 'Lead soprano cue on pickup beat; bass and kick lock in at Chorus. Modulate up to E Major on final refrain.',
    lyrics: `[Verse 1]
Takadaidzwa naIshe, kuva varwi vemweya
Takapfeka nhumbi dzose dzokurwa nadzo
Hatidzokeri shure, panguva yechiedza neyerima
Tinoramba takamira pachokwadi chaMwari

[Chorus]
Simuka murwi wekunyengetera
Rumbidza Mwari nesimba rako rose
Chiedza chaKristu ngachipenye mavari
Varwi vokunyengetera, kukunda ndekwedu

[Verse 2]
MuZimbabwe nemunyika dzose dzekure
Tinobatana pamwe chete mumweya mumwe
Minamato yedu inokwira sechibayiro
Kuna Jehovha Wemasimba ose.`,
    mediaUrl: 'https://www.youtube.com/@VarwiVokunyengeteraIntl',
    isPublished: true,
    authorId: 'seed',
  },
  {
    id: 'song-tinomutenda-mambo',
    title: 'Tinomutenda Mambo (Praise Medley)',
    titleShona: 'Tinomutenda Mambo Nekusingaperi',
    language: 'shona',
    musicalKey: 'F Major',
    tempo: '116 BPM · Joyful Praise',
    instrumentationNotes: 'Zimbabwean jit/sungura-inspired worship groove on electric guitar; clap pattern on 2 and 4.',
    lyrics: `[Intro / Call]
Leader: Haleluya! Tinomutenda!
Congregation: Tinomutenda Mambo!

[Chorus]
Tinomutenda Mambo, nekuti akanaka
Tsitsi dzake dzinogara nekusingaperi
Tinomurumbidza Ishe, nekuti akatiponesa
Mbiri nembiri ngazvive kwaari

[Verse]
Akatibvisa murima, akatiisa muchiedza
Akatipa rugare runopfuura kunzwisisa
Ngatifarei muna Ishe, tipembere pamberi pake
Nekuti nyasha dzake hadzipere.`,
    mediaUrl: 'https://www.facebook.com/VarwiVokunyengeteraInternational/videos',
    isPublished: true,
    authorId: 'seed',
  },
  {
    id: 'song-secret-place',
    title: 'In the Secret Place (Munzvimbo Yakavanda)',
    titleShona: 'Munzvimbo Yakavanda yaWekumusoro',
    language: 'bilingual',
    musicalKey: 'Eb Major',
    tempo: '66 BPM · Intercession',
    instrumentationNotes: 'Piano + cello/pad only on Verse 1. Keep dynamics gentle (mp) for altar prayer ministry.',
    lyrics: `[Verse 1]
In the secret place of the Most High God
My soul finds rest beneath Your mighty wings
Munzvimbo yakavanda yaWekumusoro
Mweya wangu unozorora muna Muri

[Chorus]
Speak Lord, Your servants are listening
Taura Ishe, varanda venyu vanoteerera
Pour out Your Spirit like living water
Mudururire Mweya wenyu pamusoro pedu

[Refrain]
Holy, Holy, Holy is the Lord Almighty
Mutsvene, Mutsvene, ndimi Jehovha.`,
    mediaUrl: 'https://www.youtube.com/results?search_query=In+the+Secret+Place+worship',
    isPublished: true,
    authorId: 'seed',
  },
  {
    id: 'song-ishe-taungana',
    title: 'Ishe Taungana Pamberi Penyenyu',
    titleShona: 'Ishe Taungana Muzita Renyu',
    language: 'shona',
    musicalKey: 'C Major',
    tempo: '78 BPM · Congregational',
    instrumentationNotes: 'Classic four-part SATB harmony. Capo 5 on acoustic guitar playing G shapes.',
    lyrics: `[Verse 1]
Ishe taungana pamberi penyu nhasi
Tichikumbira kuvapo kweMweya Mutsvene
Bvisai kutya kwose mumwoyo yedu
Tizadzei nerudo norugare rwenyu

[Chorus]
Huyai Mweya Mutsvene, huyai pakati pedu
Tinokudaidzai, Ishe wekudenga
Shandurai upenyu hwedu nhasi
Tigokupa mbiri mazuva ose.`,
    mediaUrl: 'https://www.youtube.com/results?search_query=Ishe+Taungana+Shona+hymn',
    isPublished: true,
    authorId: 'seed',
  },
  {
    id: 'song-living-altar',
    title: 'Send Your Fire Upon This Altar',
    titleShona: 'Tumirai Moto Wenyu Paatari Ino',
    language: 'english',
    musicalKey: 'A Major',
    tempo: '72 BPM · Anthem',
    instrumentationNotes: 'Swell cymbals into Bridge. Vocalists hold harmonies cleanly on "Burn within us".',
    lyrics: `[Verse 1]
We bring no offering of our own strength
We lay our burdens at the cross of grace
Every nation, every voice as one
Seeking Your mercy, seeking Your face

[Chorus]
Send Your fire upon this altar Lord
Let our worship rise as a pleasing song
Burn within us with a holy flame
Until the whole earth knows Your name`,
    mediaUrl: 'https://www.youtube.com/results?search_query=Send+Your+Fire+worship+song',
    isPublished: true,
    authorId: 'seed',
  },
];

export const SEED_PRAYERS: PrayerEntry[] = [
  {
    id: 'pray-harare-revival',
    type: 'prayer',
    authorName: 'Mai Chiedza M.',
    location: 'Harare, Zimbabwe',
    message:
      'Praying for unity, peace, and rain across our nation ahead of the December All Night Prayer watch. May every choir member minister under fresh anointing.',
    amenCount: 24,
    status: 'public',
    authorId: 'seed',
    createdAtLabel: '2h ago',
  },
  {
    id: 'pray-uk-testimony',
    type: 'testimony',
    authorName: 'Brother Tawanda K.',
    location: 'Birmingham, UK',
    message:
      'Praise God! After joining the 05:00 AM prayer watch for three weeks, my family received restoration and open doors at work. Tinotenda Ishe!',
    amenCount: 41,
    status: 'public',
    authorId: 'seed',
    createdAtLabel: '1d ago',
  },
  {
    id: 'pray-sa-family',
    type: 'prayer',
    authorName: 'Sister Rumbidzai N.',
    location: 'Johannesburg, South Africa',
    message:
      'Requesting prayer for healing and strength for my mother in Mutare, and safe travels for all saints attending the Bulawayo crusade.',
    amenCount: 19,
    status: 'public',
    authorId: 'seed',
    createdAtLabel: '2d ago',
  },
];

export const SEED_MEMBERS: MemberProfile[] = [
  {
    id: 'mem-lawson-chiwara',
    fullName: 'Lawson Chiwara',
    sex: 'M',
    hub: 'Harare Hub',
    congregation: 'Harare Central',
    rHuru: 'Harare Presbytery',
    mufundisiNameContact: 'Rev. M. Chikwanda · +263 77 100 1101',
    chairpersonNameContact: 'Elder T. Moyo · +263 77 200 1101',
    role: 'Media Coordinator',
    department: 'Media & Information',
    phone: '+263 77 000 1001',
    verifiedDec2026: true,
    subscriptionTier: 'working_20',
    subscriptionPaid2027: true,
    uniformReady: true,
    utezoBudgetUpToDate: true,
    buildingPledgeStatus: 'Paid in Full',
    isActive: true,
    authorId: 'seed',
  },
  {
    id: 'mem-chiedza-moyo',
    fullName: 'Chiedza Moyo',
    sex: 'F',
    hub: 'Masvingo Hub',
    congregation: 'Jichidza',
    rHuru: 'Masvingo South Circuit',
    mufundisiNameContact: 'Rev. P. Maposa · +263 77 100 1102',
    chairpersonNameContact: 'Mrs. G. Shumba · +263 77 200 1102',
    role: 'Vocalist',
    department: 'Vocals / Choir',
    phone: '+263 77 000 1002',
    verifiedDec2026: true,
    subscriptionTier: 'working_20',
    subscriptionPaid2027: true,
    uniformReady: true,
    utezoBudgetUpToDate: true,
    buildingPledgeStatus: 'Partial',
    isActive: true,
    authorId: 'seed',
  },
  {
    id: 'mem-tinotenda-gumbo',
    fullName: 'Tinotenda Gumbo',
    sex: 'M',
    hub: 'Masvingo Hub',
    congregation: 'Zaka',
    rHuru: 'Zaka Circuit',
    mufundisiNameContact: 'Rev. B. Dube · +263 71 100 1103',
    chairpersonNameContact: 'Mr. C. Mutasa · +263 71 200 1103',
    role: 'Instrumentalist',
    department: 'Band / Instrumentalists',
    phone: '+263 71 000 1003',
    verifiedDec2026: true,
    subscriptionTier: 'student_10',
    subscriptionPaid2027: false,
    uniformReady: true,
    utezoBudgetUpToDate: true,
    buildingPledgeStatus: 'Pledged',
    isActive: true,
    authorId: 'seed',
  },
  {
    id: 'mem-nyasha-chidyausiku',
    fullName: 'Nyasha Chidyausiku',
    sex: 'F',
    hub: 'Masvingo Hub',
    congregation: 'Masvingo',
    rHuru: 'Masvingo Central Presbytery',
    mufundisiNameContact: 'Rev. N. Hove · +263 78 100 1104',
    chairpersonNameContact: 'Mr. E. Mataruse · +263 78 200 1104',
    role: 'Audio-Visual Tech',
    department: 'Uniforms & Welfare',
    phone: '+263 78 000 1004',
    verifiedDec2026: true,
    subscriptionTier: 'working_20',
    subscriptionPaid2027: true,
    uniformReady: true,
    utezoBudgetUpToDate: true,
    buildingPledgeStatus: 'Paid in Full',
    isActive: true,
    authorId: 'seed',
  },
  {
    id: 'mem-rumbidzai-zhou',
    fullName: 'Rumbidzai Zhou',
    sex: 'F',
    hub: 'Midlands Hub',
    congregation: 'Gweru',
    rHuru: 'Midlands Presbytery',
    mufundisiNameContact: 'Rev. S. Ndlovu · +263 77 100 1105',
    chairpersonNameContact: 'Mrs. R. Sithole · +263 77 200 1105',
    role: 'Vocalist',
    department: 'Vocals / Choir',
    phone: '+263 77 000 1005',
    verifiedDec2026: false,
    subscriptionTier: 'student_10',
    subscriptionPaid2027: false,
    uniformReady: false,
    utezoBudgetUpToDate: true,
    buildingPledgeStatus: 'Pledged',
    isActive: true,
    authorId: 'seed',
  },
  {
    id: 'mem-farai-mupfumi',
    fullName: 'Farai Mupfumi',
    sex: 'M',
    hub: 'Midlands Hub',
    congregation: 'Kwekwe',
    rHuru: 'Midlands North Circuit',
    mufundisiNameContact: 'Rev. K. Sibanda · +263 71 100 1107',
    chairpersonNameContact: 'Mr. F. Ncube · +263 71 200 1107',
    role: 'Instrumentalist',
    department: 'Band / Instrumentalists',
    phone: '+263 71 000 1007',
    verifiedDec2026: true,
    subscriptionTier: 'working_20',
    subscriptionPaid2027: true,
    uniformReady: true,
    utezoBudgetUpToDate: true,
    buildingPledgeStatus: 'Partial',
    isActive: true,
    authorId: 'seed',
  },
  {
    id: 'mem-tawanda-kureva',
    fullName: 'Tawanda Kureva',
    sex: 'M',
    hub: 'Harare Hub',
    congregation: 'Harare',
    rHuru: 'Harare Presbytery',
    mufundisiNameContact: 'Rev. M. Chikwanda · +263 77 100 1101',
    chairpersonNameContact: 'Elder T. Moyo · +263 77 200 1101',
    role: 'Social Media Manager',
    department: 'Logistics & Food Budget',
    phone: '+263 77 000 1008',
    verifiedDec2026: true,
    subscriptionTier: 'working_20',
    subscriptionPaid2027: true,
    uniformReady: true,
    utezoBudgetUpToDate: true,
    buildingPledgeStatus: 'Paid in Full',
    isActive: true,
    authorId: 'seed',
  },
  {
    id: 'mem-rutendo-ndlovu',
    fullName: 'Rutendo Ndlovu',
    sex: 'F',
    hub: 'Midlands Hub',
    congregation: 'Zvishavane',
    rHuru: 'Midlands South Circuit',
    mufundisiNameContact: 'Rev. D. Mpofu · +263 77 100 1106',
    chairpersonNameContact: 'Mrs. L. Gumbo · +263 77 200 1106',
    role: 'Photographer/Videographer',
    department: 'Media & Information',
    phone: '+263 77 000 1006',
    verifiedDec2026: false,
    subscriptionTier: 'working_20',
    subscriptionPaid2027: false,
    uniformReady: true,
    utezoBudgetUpToDate: false,
    buildingPledgeStatus: 'Not Started',
    isActive: true,
    authorId: 'seed',
  },
];
