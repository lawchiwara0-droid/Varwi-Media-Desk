export type Language = 'en' | 'sn';

export type TabId = 'home' | 'songbook' | 'flyer' | 'members' | 'prayer';

export type EventCategory =
  | 'annual_seminar'
  | 'main_conference'
  | 'all_night'
  | 'prayer_rally'
  | 'crusade'
  | 'sunday_ministration';

export interface MinistryEvent {
  id: string;
  title: string;
  titleShona: string;
  category: EventCategory;
  congregation: string;
  dateIso: string;
  timeLabel: string;
  venue: string;
  description: string;
  descriptionShona: string;
  isPublished: boolean;
  authorId: string;
  imageUrl?: string;
}

export type SongLanguage = 'shona' | 'english' | 'bilingual';

export interface WorshipSong {
  id: string;
  title: string;
  titleShona: string;
  language: SongLanguage;
  musicalKey: string;
  tempo: string;
  instrumentationNotes: string;
  lyrics: string;
  mediaUrl: string;
  isPublished: boolean;
  authorId: string;
}

export type PrayerEntryType = 'prayer' | 'testimony';

export interface PrayerEntry {
  id: string;
  type: PrayerEntryType;
  authorName: string;
  location: string;
  message: string;
  amenCount: number;
  status: 'public' | 'hidden';
  authorId: string;
  createdAtLabel: string;
}

export const MEMBER_ROLES = [
  'Vocalist',
  'Instrumentalist',
  'Media Coordinator',
  'Content Creator',
  'Social Media Manager',
  'Audio-Visual Tech',
  'Photographer/Videographer',
  'Information Officer',
  'Training/Youth Mentor',
] as const;

export type MemberRole = (typeof MEMBER_ROLES)[number];

export const CONGREGATION_PRESETS = [
  'Harare',
  'Jichidza',
  'Zaka',
  'Masvingo',
  'Bulawayo',
  'Diaspora',
] as const;

export interface MemberProfile {
  id: string;
  fullName: string;
  congregation: string;
  role: MemberRole;
  phone: string;
  isActive: boolean;
  authorId: string;
}

export interface MinistrySettings {
  whatsappChannelUrl: string;
  youtubeUrl: string;
  facebookUrl: string;
  tiktokUrl: string;
}

export type FlyerTemplateId = 'royal_navy' | 'dawn_worship' | 'clean_poster';

export interface FlyerPreset {
  id: string;
  labelEn: string;
  labelSn: string;
  title: string;
  congregation: string;
  message: string;
  dateVenue: string;
  template: FlyerTemplateId;
}

export interface GalleryPhoto {
  id: string;
  title: string;
  titleShona: string;
  caption: string;
  congregation: string;
  imageUrl: string;
  isHero?: boolean;
}
