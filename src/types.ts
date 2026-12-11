export type Language = 'en' | 'sn';

export type TabId = 'home' | 'songbook' | 'flyer' | 'members' | 'prayer';

export const DEFAULT_REGIONAL_HUBS = [
  'Masvingo Hub',
  'Harare Hub',
  'Midlands Hub',
] as const;

export function inferRegionalHub(congregation?: string): string {
  const c = (congregation || '').toLowerCase();
  if (/masvingo|jichidza|zaka|chivi|gut|bikita|mwenezi|chiredzi/.test(c)) {
    return 'Masvingo Hub';
  }
  if (/midlands|gweru|kwekwe|zvishavane|shurugwi|gokwe|redcliff/.test(c)) {
    return 'Midlands Hub';
  }
  return 'Harare Hub';
}

export type EventCategory =
  | 'annual_seminar'
  | 'main_conference'
  | 'all_night'
  | 'prayer_rally'
  | 'rehearsal'
  | 'crusade'
  | 'sunday_ministration';

export interface MinistryEvent {
  id: string;
  title: string;
  titleShona: string;
  category: EventCategory;
  hub?: string;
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
  'Gweru',
  'Kwekwe',
  'Zvishavane',
  'Bulawayo',
  'Diaspora',
] as const;

export type MemberSex = 'M' | 'F';

export type SubscriptionTier = 'working_20' | 'student_10';

export const BUILDING_PLEDGE_OPTIONS = [
  'Not Started',
  'Pledged',
  'Partial',
  'Paid in Full',
] as const;

export type BuildingPledgeStatus = (typeof BUILDING_PLEDGE_OPTIONS)[number];

export interface MemberProfile {
  id: string;
  fullName: string;
  sex?: MemberSex;
  hub?: string;
  congregation: string;
  rHuru?: string;
  mufundisiNameContact?: string;
  chairpersonNameContact?: string;
  role: MemberRole;
  phone: string;
  verifiedDec2026?: boolean;
  subscriptionTier?: SubscriptionTier;
  subscriptionPaid2027?: boolean;
  uniformReady?: boolean;
  utezoBudgetUpToDate?: boolean;
  buildingPledgeStatus?: BuildingPledgeStatus;
  isActive: boolean;
  authorId: string;
}

export interface MinistrySettings {
  whatsappChannelUrl: string;
  youtubeUrl: string;
  facebookUrl: string;
  tiktokUrl: string;
  customHubs?: string[];
}

export type FlyerTemplateId = 'royal_navy' | 'dawn_worship' | 'clean_poster';

export interface FlyerPreset {
  id: string;
  labelEn: string;
  labelSn: string;
  title: string;
  hub?: string;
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

export type SetlistItemKind = 'hymn' | 'korasi';

export interface SetlistItem {
  id: string;
  kind: SetlistItemKind;
  hymnNumber?: number;
  title: string;
  keyOrNote?: string;
  sectionLabel?: string;
}

