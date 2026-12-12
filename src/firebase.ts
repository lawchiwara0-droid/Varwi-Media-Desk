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
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
} from 'firebase/firestore';
import firebaseConfig from '../firebase-applet-config.json';
import {
  BUILDING_PLEDGE_OPTIONS,
  FUNCTIONAL_DEPARTMENTS,
  inferDepartmentFromRole,
  inferRegionalHub,
  MEMBER_ROLES,
  type BuildingPledgeStatus,
  type EventCategory,
  type FunctionalDepartment,
  type MemberProfile,
  type MemberRole,
  type MinistryEvent,
  type MinistrySettings,
  type PrayerEntry,
  type SubscriptionTier,
  type WorshipSong,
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

export async function testConnection(): Promise<boolean> {
  try {
    await getDocFromServer(doc(db, 'test', 'connection'));
    return true;
  } catch (error) {
    if (error instanceof Error && error.message.includes('the client is offline')) {
      console.error('Please check your Firebase configuration.');
      return false;
    }
    return true;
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

function clampStr(val: string, max: number, fallback = ''): string {
  const clean = (val || fallback).trim();
  return clean.slice(0, max);
}

function makeDocId(prefix: string): string {
  const rand = Math.random().toString(36).slice(2, 8);
  return `${prefix}-${Date.now()}-${rand}`.replace(/[^a-zA-Z0-9_-]/g, '');
}

function normalizeEventCategory(raw: unknown): EventCategory {
  if (
    raw === 'annual_seminar' ||
    raw === 'main_conference' ||
    raw === 'prayer_rally' ||
    raw === 'rehearsal' ||
    raw === 'crusade' ||
    raw === 'sunday_ministration'
  ) {
    return raw;
  }
  return 'all_night';
}

function normalizeRole(raw: unknown): MemberRole {
  if (typeof raw === 'string' && (MEMBER_ROLES as readonly string[]).includes(raw)) {
    return raw as MemberRole;
  }
  return 'Vocalist';
}

function normalizeSex(raw: unknown): 'M' | 'F' | undefined {
  if (raw === 'M' || raw === 'F') return raw;
  return undefined;
}

function normalizeSubscriptionTier(raw: unknown): SubscriptionTier {
  if (raw === 'student_10') return 'student_10';
  return 'working_20';
}

function normalizeBuildingPledgeStatus(raw: unknown): BuildingPledgeStatus {
  if (
    typeof raw === 'string' &&
    (BUILDING_PLEDGE_OPTIONS as readonly string[]).includes(raw)
  ) {
    return raw as BuildingPledgeStatus;
  }
  return 'Not Started';
}

function normalizeDepartment(raw: unknown, role: MemberRole): FunctionalDepartment {
  if (
    typeof raw === 'string' &&
    (FUNCTIONAL_DEPARTMENTS as readonly string[]).includes(raw)
  ) {
    return raw as FunctionalDepartment;
  }
  return inferDepartmentFromRole(role);
}

// --- One-time public & admin reads ---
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
      const congregation = String(data.congregation || 'Harare Central');
      return {
        id: d.id,
        title: String(data.title || ''),
        titleShona: String(data.titleShona || ''),
        category: normalizeEventCategory(data.category),
        hub: data.hub ? String(data.hub) : inferRegionalHub(congregation),
        congregation,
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

export async function fetchCloudMembers(): Promise<MemberProfile[]> {
  if (!auth.currentUser) return [];
  try {
    const q = query(collection(db, 'members'), limit(100));
    const snap = await getDocs(q);
    return snap.docs.map((d) => {
      const data = d.data();
      const congregation = String(data.congregation || 'Harare');
      const role = normalizeRole(data.role);
      return {
        id: d.id,
        fullName: String(data.fullName || ''),
        sex: normalizeSex(data.sex),
        hub: data.hub ? String(data.hub) : inferRegionalHub(congregation),
        congregation,
        rHuru: data.rHuru ? String(data.rHuru) : '',
        mufundisiNameContact: data.mufundisiNameContact ? String(data.mufundisiNameContact) : '',
        chairpersonNameContact: data.chairpersonNameContact ? String(data.chairpersonNameContact) : '',
        role,
        department: normalizeDepartment(data.department, role),
        phone: String(data.phone || ''),
        verifiedDec2026: Boolean(data.verifiedDec2026),
        subscriptionTier: normalizeSubscriptionTier(data.subscriptionTier),
        subscriptionPaid2027: Boolean(data.subscriptionPaid2027),
        uniformReady: Boolean(data.uniformReady),
        utezoBudgetUpToDate: Boolean(data.utezoBudgetUpToDate),
        buildingPledgeStatus: normalizeBuildingPledgeStatus(data.buildingPledgeStatus),
        isActive: Boolean(data.isActive),
        authorId: String(data.authorId || ''),
      };
    });
  } catch {
    return [];
  }
}

export async function fetchMinistrySettings(): Promise<MinistrySettings | null> {
  try {
    const snap = await getDoc(doc(db, 'settings', 'ministry'));
    if (!snap.exists()) return null;
    const data = snap.data();
    const customHubs = Array.isArray(data.customHubs)
      ? data.customHubs.filter((h): h is string => typeof h === 'string' && h.trim().length >= 2)
      : [];
    const rawBench = Number(data.membershipBenchmark);
    const membershipBenchmark =
      Number.isFinite(rawBench) && rawBench >= 1 && rawBench <= 10000
        ? Math.round(rawBench)
        : 79;
    return {
      whatsappChannelUrl: String(data.whatsappChannelUrl || ''),
      youtubeUrl: String(data.youtubeUrl || ''),
      facebookUrl: String(data.facebookUrl || ''),
      tiktokUrl: String(data.tiktokUrl || ''),
      customHubs,
      membershipBenchmark,
    };
  } catch (error) {
    console.warn('Settings fetch fallback to defaults:', error);
    return null;
  }
}

// --- Real-time live listeners (bounded & read-only) ---
export function subscribePublicEvents(
  onData: (items: MinistryEvent[]) => void,
  onSync?: (ok: boolean) => void,
) {
  const q = query(
    collection(db, 'events'),
    where('isPublished', '==', true),
    limit(40),
  );
  return onSnapshot(
    q,
    (snap) => {
      onSync?.(true);
      onData(
        snap.docs.map((d) => {
          const data = d.data();
          const congregation = String(data.congregation || 'Harare Central');
          return {
            id: d.id,
            title: String(data.title || ''),
            titleShona: String(data.titleShona || ''),
            category: normalizeEventCategory(data.category),
            hub: data.hub ? String(data.hub) : inferRegionalHub(congregation),
            congregation,
            dateIso: String(data.dateIso || '2026-12-20'),
            timeLabel: String(data.timeLabel || ''),
            venue: String(data.venue || ''),
            description: String(data.description || ''),
            descriptionShona: String(data.descriptionShona || ''),
            isPublished: Boolean(data.isPublished),
            authorId: String(data.authorId || ''),
          };
        }),
      );
    },
    (error) => {
      console.warn('Events live sync fallback:', error);
      onSync?.(false);
    },
  );
}

export function subscribePublicSongs(
  onData: (items: WorshipSong[]) => void,
  onSync?: (ok: boolean) => void,
) {
  const q = query(
    collection(db, 'songs'),
    where('isPublished', '==', true),
    limit(60),
  );
  return onSnapshot(
    q,
    (snap) => {
      onSync?.(true);
      onData(
        snap.docs.map((d) => {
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
        }),
      );
    },
    (error) => {
      console.warn('Songs live sync fallback:', error);
      onSync?.(false);
    },
  );
}

export function subscribePublicPrayers(
  onData: (items: PrayerEntry[]) => void,
  onSync?: (ok: boolean) => void,
) {
  const q = query(
    collection(db, 'prayers'),
    where('status', '==', 'public'),
    orderBy('createdAt', 'desc'),
    limit(40),
  );
  return onSnapshot(
    q,
    (snap) => {
      onSync?.(true);
      onData(
        snap.docs.map((d) => {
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
        }),
      );
    },
    (error) => {
      console.warn('Prayers live sync fallback:', error);
      onSync?.(false);
    },
  );
}

export function subscribeMinistrySettings(
  onData: (settings: MinistrySettings | null) => void,
  onSync?: (ok: boolean) => void,
) {
  return onSnapshot(
    doc(db, 'settings', 'ministry'),
    (snap) => {
      onSync?.(true);
      if (!snap.exists()) {
        onData(null);
        return;
      }
      const data = snap.data();
      const customHubs = Array.isArray(data.customHubs)
        ? data.customHubs.filter((h): h is string => typeof h === 'string' && h.trim().length >= 2)
        : [];
      const rawBench = Number(data.membershipBenchmark);
      const membershipBenchmark =
        Number.isFinite(rawBench) && rawBench >= 1 && rawBench <= 10000
          ? Math.round(rawBench)
          : 79;
      onData({
        whatsappChannelUrl: String(data.whatsappChannelUrl || ''),
        youtubeUrl: String(data.youtubeUrl || ''),
        facebookUrl: String(data.facebookUrl || ''),
        tiktokUrl: String(data.tiktokUrl || ''),
        customHubs,
        membershipBenchmark,
      });
    },
    (error) => {
      console.warn('Settings live sync fallback:', error);
      onSync?.(false);
    },
  );
}

export function subscribeCloudMembers(onData: (items: MemberProfile[]) => void) {
  if (!auth.currentUser) return () => {};
  const q = query(collection(db, 'members'), limit(100));
  return onSnapshot(
    q,
    (snap) => {
      onData(
        snap.docs.map((d) => {
          const data = d.data();
          const congregation = String(data.congregation || 'Harare');
          const role = normalizeRole(data.role);
          return {
            id: d.id,
            fullName: String(data.fullName || ''),
            sex: normalizeSex(data.sex),
            hub: data.hub ? String(data.hub) : inferRegionalHub(congregation),
            congregation,
            rHuru: data.rHuru ? String(data.rHuru) : '',
            mufundisiNameContact: data.mufundisiNameContact ? String(data.mufundisiNameContact) : '',
            chairpersonNameContact: data.chairpersonNameContact ? String(data.chairpersonNameContact) : '',
            role,
            department: normalizeDepartment(data.department, role),
            phone: String(data.phone || ''),
            verifiedDec2026: Boolean(data.verifiedDec2026),
            subscriptionTier: normalizeSubscriptionTier(data.subscriptionTier),
            subscriptionPaid2027: Boolean(data.subscriptionPaid2027),
            uniformReady: Boolean(data.uniformReady),
            utezoBudgetUpToDate: Boolean(data.utezoBudgetUpToDate),
            buildingPledgeStatus: normalizeBuildingPledgeStatus(data.buildingPledgeStatus),
            isActive: Boolean(data.isActive),
            authorId: String(data.authorId || ''),
          };
        }),
      );
    },
    () => {
      // Non-admin users fail silently on PII members collection
    },
  );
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
    category: normalizeEventCategory(input.category),
    hub: clampStr(input.hub || inferRegionalHub(input.congregation), 80, 'Harare Hub'),
    congregation: clampStr(input.congregation, 120, 'Harare Central'),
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
      category: payload.category,
      hub: payload.hub,
      congregation: payload.congregation,
      id,
      authorId: uid,
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function updateCloudEvent(
  eventId: string,
  input: Omit<MinistryEvent, 'id' | 'authorId'>,
): Promise<void> {
  const path = `events/${eventId}`;
  try {
    await updateDoc(doc(db, 'events', eventId), {
      title: clampStr(input.title, 140, 'Ministry Gathering'),
      titleShona: clampStr(input.titleShona || input.title, 140, 'Chirongwa'),
      category: normalizeEventCategory(input.category),
      hub: clampStr(input.hub || inferRegionalHub(input.congregation), 80, 'Harare Hub'),
      congregation: clampStr(input.congregation, 120, 'Harare Central'),
      dateIso: /^\d{4}-\d{2}-\d{2}$/.test(input.dateIso) ? input.dateIso : '2026-12-20',
      timeLabel: clampStr(input.timeLabel, 64, '18:00 CAT'),
      venue: clampStr(input.venue, 160, 'Sanctuary & Online'),
      description: clampStr(input.description, 800, 'Praise and prayer gathering.'),
      descriptionShona: clampStr(input.descriptionShona || input.description, 800, 'Musangano wekunyengetera.'),
      isPublished: input.isPublished,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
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

export async function createCloudMember(
  input: Omit<MemberProfile, 'id' | 'authorId'>,
): Promise<MemberProfile> {
  const uid = auth.currentUser?.uid;
  if (!uid) throw new Error('Authentication required');
  const id = makeDocId('mem');
  const path = `members/${id}`;
  const role = normalizeRole(input.role);
  const payload = {
    fullName: clampStr(input.fullName, 120, 'Team Member'),
    sex: input.sex === 'F' ? ('F' as const) : ('M' as const),
    hub: clampStr(input.hub || inferRegionalHub(input.congregation), 80, 'Harare Hub'),
    congregation: clampStr(input.congregation, 120, 'Harare'),
    rHuru: clampStr(input.rHuru || '', 120, ''),
    mufundisiNameContact: clampStr(input.mufundisiNameContact || '', 140, ''),
    chairpersonNameContact: clampStr(input.chairpersonNameContact || '', 140, ''),
    role,
    department: normalizeDepartment(input.department, role),
    phone: clampStr(input.phone, 32, '+2630000000'),
    verifiedDec2026: Boolean(input.verifiedDec2026),
    subscriptionTier: normalizeSubscriptionTier(input.subscriptionTier),
    subscriptionPaid2027: Boolean(input.subscriptionPaid2027),
    uniformReady: Boolean(input.uniformReady),
    utezoBudgetUpToDate: Boolean(input.utezoBudgetUpToDate),
    buildingPledgeStatus: normalizeBuildingPledgeStatus(input.buildingPledgeStatus),
    isActive: Boolean(input.isActive),
    authorId: uid,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };
  try {
    await setDoc(doc(db, 'members', id), payload);
    return {
      ...input,
      sex: payload.sex,
      hub: payload.hub,
      rHuru: payload.rHuru,
      mufundisiNameContact: payload.mufundisiNameContact,
      chairpersonNameContact: payload.chairpersonNameContact,
      role: payload.role,
      department: payload.department,
      verifiedDec2026: payload.verifiedDec2026,
      subscriptionTier: payload.subscriptionTier,
      subscriptionPaid2027: payload.subscriptionPaid2027,
      uniformReady: payload.uniformReady,
      utezoBudgetUpToDate: payload.utezoBudgetUpToDate,
      buildingPledgeStatus: payload.buildingPledgeStatus,
      id,
      authorId: uid,
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function updateCloudMember(
  memberId: string,
  input: Omit<MemberProfile, 'id' | 'authorId'>,
): Promise<void> {
  const path = `members/${memberId}`;
  const role = normalizeRole(input.role);
  try {
    await updateDoc(doc(db, 'members', memberId), {
      fullName: clampStr(input.fullName, 120, 'Team Member'),
      sex: input.sex === 'F' ? ('F' as const) : ('M' as const),
      hub: clampStr(input.hub || inferRegionalHub(input.congregation), 80, 'Harare Hub'),
      congregation: clampStr(input.congregation, 120, 'Harare'),
      rHuru: clampStr(input.rHuru || '', 120, ''),
      mufundisiNameContact: clampStr(input.mufundisiNameContact || '', 140, ''),
      chairpersonNameContact: clampStr(input.chairpersonNameContact || '', 140, ''),
      role,
      department: normalizeDepartment(input.department, role),
      phone: clampStr(input.phone, 32, '+2630000000'),
      verifiedDec2026: Boolean(input.verifiedDec2026),
      subscriptionTier: normalizeSubscriptionTier(input.subscriptionTier),
      subscriptionPaid2027: Boolean(input.subscriptionPaid2027),
      uniformReady: Boolean(input.uniformReady),
      utezoBudgetUpToDate: Boolean(input.utezoBudgetUpToDate),
      buildingPledgeStatus: normalizeBuildingPledgeStatus(input.buildingPledgeStatus),
      isActive: Boolean(input.isActive),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteCloudMember(memberId: string): Promise<void> {
  const path = `members/${memberId}`;
  try {
    await deleteDoc(doc(db, 'members', memberId));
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
  const cleanCustomHubs = (settings.customHubs || [])
    .map((h) => clampStr(h, 80))
    .filter((h) => h.length >= 2)
    .slice(0, 20);
  const rawBench = Number(settings.membershipBenchmark);
  const membershipBenchmark =
    Number.isFinite(rawBench) && rawBench >= 1 && rawBench <= 10000
      ? Math.round(rawBench)
      : 79;
  try {
    await setDoc(
      doc(db, 'settings', 'ministry'),
      {
        whatsappChannelUrl: clampStr(settings.whatsappChannelUrl, 300, ''),
        youtubeUrl: clampStr(settings.youtubeUrl, 300, ''),
        facebookUrl: clampStr(settings.facebookUrl, 300, ''),
        tiktokUrl: clampStr(settings.tiktokUrl, 300, ''),
        customHubs: cleanCustomHubs,
        membershipBenchmark,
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
