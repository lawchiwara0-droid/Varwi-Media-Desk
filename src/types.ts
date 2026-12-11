export type Language = 'en' | 'sn';

export type TabId = 'home' | 'songbook' | 'flyer' | 'prayer';

export type EventCategory = 'pungwe' | 'prayer_rally' | 'crusade' | 'sunday_ministration';

export interface MinistryEvent {
  id: string;
  title: string;
  titleShona: string;
  category: EventCategory;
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

export interface MinistrySettings {
  whatsappChannelUrl: string;
  youtubeUrl: string;
  facebookUrl: string;
}

export type FlyerTemplateId = 'royal_navy' | 'dawn_worship' | 'clean_poster';
