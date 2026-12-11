import type { MinistryEvent, MinistrySettings, PrayerEntry, WorshipSong } from '../types';

export const HERO_IMAGE_URL = '/src/assets/images/hero_worship_sanctuary_1796992401644.jpg';
export const PUNGWE_IMAGE_URL = '/src/assets/images/pungwe_prayer_vigil_1796992404074.jpg';
export const WORSHIP_BAND_IMAGE_URL = '/src/assets/images/worship_band_ministration_1796992401713.jpg';

export const DEFAULT_SETTINGS: MinistrySettings = {
  whatsappChannelUrl: 'https://whatsapp.com/channel/0029VaVarwiVokunyengetera',
  youtubeUrl: 'https://www.youtube.com/@VarwiVokunyengeteraIntl',
  facebookUrl: 'https://www.facebook.com/VarwiVokunyengeteraInternational',
};

export const SEED_EVENTS: MinistryEvent[] = [
  {
    id: 'evt-pungwe-dec',
    title: 'Global End-of-Year Pungwe Prayer Watch',
    titleShona: 'Pungwe yeKugadzirira Gore Idzva Pasi Rose',
    category: 'pungwe',
    dateIso: '2026-12-18',
    timeLabel: '21:00 - 05:00 CAT',
    venue: 'Harare Central Sanctuary & Global Livestream',
    description:
      'All-night intercession, prophetic worship, and scripture proclamation led by the Praise & Worship Ministry Team.',
    descriptionShona:
      'Husiku hwose hwekunyengetera, kurumbidza, nekunamata Mwari takabatana muZimbabwe nemudiaspora.',
    isPublished: true,
    authorId: 'seed',
    imageUrl: PUNGWE_IMAGE_URL,
  },
  {
    id: 'evt-dawn-watch',
    title: '05:00 AM Daily Prayer & Worship Watch',
    titleShona: 'Nguva yeKunyengetera ya05:00 Mangwanani',
    category: 'prayer_rally',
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
    dateIso: '2026-12-20',
    timeLabel: '09:00 - 12:30 CAT',
    venue: 'Harare Main Auditorium & Regional Assemblies',
    description:
      'Congregational praise set, choir rehearsal at 07:30 CAT, and Word ministration for families and youth.',
    descriptionShona:
      'Chirongwa cheSvondo chekurumbidza Mwari neChoir neShoko raMwari kumhuri dzose.',
    isPublished: true,
    authorId: 'seed',
    imageUrl: WORSHIP_BAND_IMAGE_URL,
  },
  {
    id: 'evt-bulawayo-crusade',
    title: 'Mthwakazi Revival & Worship Crusade',
    titleShona: 'Musangano Mukuru weVhangeri neKurumbidza',
    category: 'crusade',
    dateIso: '2026-12-27',
    timeLabel: '14:00 - 19:00 CAT',
    venue: 'White City Grounds, Bulawayo',
    description:
      'Open-air gospel crusade featuring unified praise choirs, healing prayer, and bilingual worship ministration.',
    descriptionShona:
      'Musangano mukuru wevhangeri nekurumbidza Mwari pachena muBulawayo.',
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
    mediaUrl: 'https://www.youtube.com/results?search_query=Tinomutenda+Mambo+Shona+praise',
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
      'Praying for unity, peace, and rain across our nation ahead of the December Pungwe watch. May every choir member minister under fresh anointing.',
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
