import { initializeApp } from 'firebase/app';
import {
  getAuth,
  GoogleAuthProvider,
  onAuthStateChanged,
  signInWithPopup,
  signOut,
  type User,
} from 'firebase/auth';
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocFromServer,
  getDocs,
  getFirestore,
  increment,
  limit,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
} from 'firebase/firestore';
import firebaseConfig from '../firebase-applet-config.json';
import type {
  MinistryEvent,
  MinistrySettings,
  PrayerEntry,
  WorshipSong,
} from './types';

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app, firebaseConfig.firestoreDatabaseId);
export const auth = getAuth(app);

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
    providerInfo?: {
      providerId?: string | null;
      email?: string | null;
    }[];
  };
}

export function handleFirestoreError(
  error: unknown,
  operationType: OperationType,
  path: string | null,
): never {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      emailVerified: auth.currentUser?.emailVerified,
      isAnonymous: auth.currentUser?.isAnonymous,
      tenantId: auth.currentUser?.tenantId,
      providerInfo:
        auth.currentUser?.providerData?.map((provider) => ({
          providerId: provider.providerId,
          email: provider.email,
        })) || [],
    },
    operationType,
    path,
  };
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

async function testConnection() {
  try {
    await getDocFromServer(doc(db, 'test', 'connection'));
  } catch (error) {
    if (error instanceof Error && error.message.includes('the client is offline')) {
      console.error('Please check your Firebase configuration.');
    }
  }
}
void testConnection();

export function subscribeAuth(cb: (user: User | null) => void) {
  return onAuthStateChanged(auth, cb);
}

export async function signInWithGoogle(): Promise<User | null> {
  const provider = new GoogleAuthProvider();
  provider.setCustomParameters({ prompt: 'select_account' });
  const result = await signInWithPopup(auth, provider);
  return result.user;
}

export async function signOutUser(): Promise<void> {
  await signOut(auth);
}

// Sanitize & clamp string fields to match firebase-blueprint.json bounds
function clampStr(val: string, max: number, fallback = ''): string {
  const clean = (val || fallback).trim();
  return clean.slice(0, max);
}

function makeDocId(prefix: string): string {
  const rand = Math.random().toString(36).slice(2, 8);
  return `${prefix}-${Date.now()}-${rand}`.replace(/[^a-zA-Z0-9_-]/g, '');
}

// --- One-time public & admin reads (quota-efficient) ---
export async function fetchPublicEvents(): Promise<MinistryEvent[]> {
  try {
    const q = query(
      collection(db, 'events'),
      where('isPublished', '==', true),
      limit(40),
    );
    const snap = await getDocs(q);
    return snap.docs.map((d) => {
      const data = d.data();
      return {
        id: d.id,
        title: String(data.title || ''),
        titleShona: String(data.titleShona || ''),
        category: data.category || 'prayer_rally',
        dateIso: String(data.dateIso || '2026-12-20'),
        timeLabel: String(data.timeLabel || ''),
        venue: String(data.venue || ''),
        description: String(data.description || ''),
        descriptionShona: String(data.descriptionShona || ''),
        isPublished: Boolean(data.isPublished),
        authorId: String(data.authorId || ''),
      };
    });
  } catch (error) {
    console.warn('Events fetch fallback to local cache:', error);
    return [];
  }
}

export async function fetchPublicSongs(): Promise<WorshipSong[]> {
  try {
    const q = query(
      collection(db, 'songs'),
      where('isPublished', '==', true),
      limit(60),
    );
    const snap = await getDocs(q);
    return snap.docs.map((d) => {
      const data = d.data();
      return {
        id: d.id,
        title: String(data.title || ''),
        titleShona: String(data.titleShona || ''),
        language: data.language || 'bilingual',
        musicalKey: String(data.musicalKey || 'C Major'),
        tempo: String(data.tempo || '72 BPM'),
        instrumentationNotes: String(data.instrumentationNotes || ''),
        lyrics: String(data.lyrics || ''),
        mediaUrl: String(data.mediaUrl || ''),
        isPublished: Boolean(data.isPublished),
        authorId: String(data.authorId || ''),
      };
    });
  } catch (error) {
    console.warn('Songs fetch fallback to local cache:', error);
    return [];
  }
}

export async function fetchPublicPrayers(): Promise<PrayerEntry[]> {
  try {
    const q = query(
      collection(db, 'prayers'),
      where('status', '==', 'public'),
      orderBy('createdAt', 'desc'),
      limit(40),
    );
    const snap = await getDocs(q);
    return snap.docs.map((d) => {
      const data = d.data();
      return {
        id: d.id,
        type: data.type === 'testimony' ? 'testimony' : 'prayer',
        authorName: String(data.authorName || 'Anonymous'),
        location: String(data.location || 'Global'),
        message: String(data.message || ''),
        amenCount: Number(data.amenCount || 0),
        status: data.status === 'hidden' ? 'hidden' : 'public',
        authorId: String(data.authorId || ''),
        createdAtLabel: 'Synced',
      };
    });
  } catch (error) {
    console.warn('Prayers fetch fallback to local cache:', error);
    return [];
  }
}

export async function fetchMinistrySettings(): Promise<MinistrySettings | null> {
  try {
    const snap = await getDoc(doc(db, 'settings', 'ministry'));
    if (!snap.exists()) return null;
    const data = snap.data();
    return {
      whatsappChannelUrl: String(data.whatsappChannelUrl || ''),
      youtubeUrl: String(data.youtubeUrl || ''),
      facebookUrl: String(data.facebookUrl || ''),
    };
  } catch (error) {
    console.warn('Settings fetch fallback to defaults:', error);
    return null;
  }
}

// --- Writes (strictly validated against firebase-blueprint.json) ---
export async function createCloudEvent(
  input: Omit<MinistryEvent, 'id' | 'authorId'>,
): Promise<MinistryEvent> {
  const uid = auth.currentUser?.uid;
  if (!uid) throw new Error('Authentication required');
  const id = makeDocId('evt');
  const path = `events/${id}`;
  const payload = {
    title: clampStr(input.title, 140, 'Ministry Gathering'),
    titleShona: clampStr(input.titleShona || input.title, 140, 'Chirongwa'),
    category: input.category,
    dateIso: /^\d{4}-\d{2}-\d{2}$/.test(input.dateIso) ? input.dateIso : '2026-12-20',
    timeLabel: clampStr(input.timeLabel, 64, '18:00 CAT'),
    venue: clampStr(input.venue, 160, 'Sanctuary & Online'),
    description: clampStr(input.description, 800, 'Praise and prayer gathering.'),
    descriptionShona: clampStr(input.descriptionShona || input.description, 800, 'Musangano wekunyengetera.'),
    isPublished: true,
    authorId: uid,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };
  try {
    await setDoc(doc(db, 'events', id), payload);
    return {
      ...input,
      id,
      authorId: uid,
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function deleteCloudEvent(eventId: string): Promise<void> {
  const path = `events/${eventId}`;
  try {
    await deleteDoc(doc(db, 'events', eventId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function createCloudSong(
  input: Omit<WorshipSong, 'id' | 'authorId'>,
): Promise<WorshipSong> {
  const uid = auth.currentUser?.uid;
  if (!uid) throw new Error('Authentication required');
  const id = makeDocId('song');
  const path = `songs/${id}`;
  const payload = {
    title: clampStr(input.title, 140, 'Untitled Worship Song'),
    titleShona: clampStr(input.titleShona || input.title, 140, 'Rwiyo rweKurumbidza'),
    language: input.language,
    musicalKey: clampStr(input.musicalKey, 32, 'G Major'),
    tempo: clampStr(input.tempo, 48, '74 BPM'),
    instrumentationNotes: clampStr(input.instrumentationNotes, 400, ''),
    lyrics: clampStr(input.lyrics, 6000, 'Lyrics coming soon.'),
    mediaUrl: clampStr(input.mediaUrl, 300, ''),
    isPublished: true,
    authorId: uid,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };
  try {
    await setDoc(doc(db, 'songs', id), payload);
    return {
      ...input,
      id,
      authorId: uid,
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function deleteCloudSong(songId: string): Promise<void> {
  const path = `songs/${songId}`;
  try {
    await deleteDoc(doc(db, 'songs', songId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function createCloudPrayer(
  input: Pick<PrayerEntry, 'type' | 'authorName' | 'location' | 'message'>,
): Promise<PrayerEntry> {
  const uid = auth.currentUser?.uid;
  if (!uid) throw new Error('Authentication required');
  const id = makeDocId('pray');
  const path = `prayers/${id}`;
  const payload = {
    type: input.type,
    authorName: clampStr(input.authorName, 80, 'Anonymous'),
    location: clampStr(input.location, 80, 'Zimbabwe'),
    message: clampStr(input.message, 1200, 'Prayer request'),
    amenCount: 0,
    status: 'public' as const,
    authorId: uid,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };
  try {
    await setDoc(doc(db, 'prayers', id), payload);
    return {
      id,
      type: payload.type,
      authorName: payload.authorName,
      location: payload.location,
      message: payload.message,
      amenCount: 0,
      status: 'public',
      authorId: uid,
      createdAtLabel: 'Just now',
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function incrementCloudAmen(prayerId: string): Promise<void> {
  const path = `prayers/${prayerId}`;
  try {
    await updateDoc(doc(db, 'prayers', prayerId), {
      amenCount: increment(1),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function updateCloudPrayerStatus(
  prayerId: string,
  status: 'public' | 'hidden',
): Promise<void> {
  const path = `prayers/${prayerId}`;
  try {
    await updateDoc(doc(db, 'prayers', prayerId), {
      status,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function saveCloudMinistrySettings(settings: MinistrySettings): Promise<void> {
  const uid = auth.currentUser?.uid;
  if (!uid) throw new Error('Authentication required');
  const path = 'settings/ministry';
  try {
    await setDoc(
      doc(db, 'settings', 'ministry'),
      {
        whatsappChannelUrl: clampStr(settings.whatsappChannelUrl, 300, ''),
        youtubeUrl: clampStr(settings.youtubeUrl, 300, ''),
        facebookUrl: clampStr(settings.facebookUrl, 300, ''),
        updatedBy: uid,
        updatedAt: serverTimestamp(),
      },
      { merge: true },
    );
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function saveCloudAdminPin(pin: string): Promise<void> {
  const uid = auth.currentUser?.uid;
  if (!uid) throw new Error('Authentication required');
  const path = 'settings_private/admin';
  const cleanPin = pin.replace(/[^0-9]/g, '').slice(0, 12);
  if (cleanPin.length < 4) throw new Error('PIN must be 4-12 digits');
  try {
    await setDoc(doc(db, 'settings_private', 'admin'), {
      pin: cleanPin,
      updatedBy: uid,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function fetchCloudAdminPin(): Promise<string | null> {
  try {
    const snap = await getDoc(doc(db, 'settings_private', 'admin'));
    if (!snap.exists()) return null;
    return String(snap.data().pin || '');
  } catch {
    return null;
  }
}
