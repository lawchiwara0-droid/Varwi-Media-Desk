import React, { useMemo, useRef, useState } from 'react';
import {
  Check,
  ChevronDown,
  ChevronUp,
  ClipboardCopy,
  ClipboardPaste,
  Lock,
  MessageCircle,
  Pencil,
  Plus,
  Printer,
  RotateCcw,
  Search,
  ShieldCheck,
  Trash2,
  Unlock,
  UserCheck,
  UserX,
  X,
} from 'lucide-react';
import { formatMemberRole, type Dictionary } from '../i18n';
import {
  BUILDING_PLEDGE_OPTIONS,
  CONGREGATION_PRESETS,
  FUNCTIONAL_DEPARTMENTS,
  inferDepartmentFromRole,
  inferRegionalHub,
  MEMBER_ROLES,
  type BuildingPledgeStatus,
  type ExecutiveCommitteeMember,
  type FunctionalDepartment,
  type Language,
  type MemberProfile,
  type MemberRole,
  type MemberSex,
  type SubscriptionTier,
} from '../types';
import { normalizeAssetUrl } from '../utils/assetUrl';

interface Props {
  lang: Language;
  t: Dictionary;
  members: MemberProfile[];
  hubs: string[];
  logoUrl: string;
  membershipBenchmark: number;
  execCommittee: ExecutiveCommitteeMember[];
  isAdminUnlocked: boolean;
  onUnlockAdmin: (pin: string) => boolean;
  onLockAdmin: () => void;
  onSaveExecCommittee: (next: ExecutiveCommitteeMember[]) => void;
  onResetExecCommittee: () => void;
  onAddMember: (member: Omit<MemberProfile, 'id' | 'authorId'>) => Promise<void>;
  onBulkAddMembers: (members: Array<Omit<MemberProfile, 'id' | 'authorId'>>) => Promise<void>;
  onUpdateMember: (id: string, member: Omit<MemberProfile, 'id' | 'authorId'>) => Promise<void>;
  onDeleteMember: (id: string) => Promise<void>;
}

function normalizeWhatsAppDigits(phone: string): string {
  return phone.replace(/[^0-9]/g, '');
}

function matchRole(raw: string): MemberRole {
  const lower = raw.trim().toLowerCase();
  const exact = MEMBER_ROLES.find((r) => r.toLowerCase() === lower);
  if (exact) return exact;
  const partial = MEMBER_ROLES.find(
    (r) =>
      r.toLowerCase().includes(lower) ||
      lower.includes(r.toLowerCase().split('/')[0]),
  );
  return partial ?? 'Vocalist';
}

function parseSexToken(token: string): MemberSex | null {
  const clean = token.trim().toLowerCase();
  if (clean === 'm' || clean === 'male') return 'M';
  if (clean === 'f' || clean === 'female') return 'F';
  return null;
}

function isPhoneToken(token: string): boolean {
  const clean = token.trim();
  const digits = clean.replace(/[^0-9]/g, '');
  return digits.length >= 7 && digits.length <= 16 && /^[+\d\s().-]+$/.test(clean);
}

function isRoleToken(token: string): boolean {
  const lower = token.trim().toLowerCase();
  return MEMBER_ROLES.some(
    (r) =>
      r.toLowerCase() === lower ||
      r.toLowerCase().includes(lower) ||
      lower.includes(r.toLowerCase().split('/')[0]),
  );
}

function matchDepartment(raw: string): FunctionalDepartment | null {
  const lower = raw.trim().toLowerCase();
  const exact = FUNCTIONAL_DEPARTMENTS.find((d) => d.toLowerCase() === lower);
  if (exact) return exact;
  if (/vocal|choir/.test(lower)) return 'Vocals / Choir';
  if (/band|instrument/.test(lower)) return 'Band / Instrumentalists';
  if (/uniform|welfare|chitenge|blazer|mataruse/.test(lower)) return 'Uniforms & Welfare';
  if (/media|info|photo|video|content|audio|visual/.test(lower)) return 'Media & Information';
  if (/logistic|food|budget|catering|transport/.test(lower)) return 'Logistics & Food Budget';
  return null;
}

function defaultCongregationForHub(hubName: string): string {
  const lower = hubName.toLowerCase();
  if (lower.includes('masvingo')) return 'Masvingo';
  if (lower.includes('midlands')) return 'Gweru';
  if (lower.includes('harare')) return 'Harare';
  return hubName.replace(/\s*hub$/i, '').trim() || 'Harare';
}

function cleanWhatsAppLine(raw: string): string {
  return raw
    .replace(/[\u200e\u200f\u202a-\u202e\ufeff]/g, '')
    .replace(/^[•\-*\s]*~\s*/g, '')
    .replace(/\b(group admin|group creator|admin)\b/gi, '')
    .replace(/\s{2,}/g, ' ')
    .trim();
}

function isWhatsAppNoiseLine(rawLine: string): boolean {
  const clean = rawLine
    .replace(/[\u200e\u200f\u202a-\u202e\ufeff]/g, '')
    .trim();
  if (!clean) return true;
  if (
    /^(you|admin|group admin|group creator|available|busy|at school|at work|at the movies|in a meeting|sleeping|urgent calls only|can't talk,\s*whatsapp only|battery about to die|hey there!\s*i am using whatsapp\.?|add participants|add members|invite via link|yesterday|today|\.{2,})$/i.test(
      clean,
    )
  ) {
    return true;
  }
  if (/^\d+\s+(participants|members)$/i.test(clean)) return true;
  if (/^\d{1,2}:\d{2}(\s?(am|pm))?$/i.test(clean)) return true;
  return false;
}

function parseBulkLines(
  text: string,
  defaultHub: string,
  availableHubs: string[],
): Array<Omit<MemberProfile, 'id' | 'authorId'>> {
  const lines = text
    .split(/\r?\n/)
    .map((l) => l.replace(/[\u200e\u200f\u202a-\u202e\ufeff]/g, '').trim())
    .filter(Boolean);

  const parsed: Array<Omit<MemberProfile, 'id' | 'authorId'>> = [];
  let pendingName: string | null = null;
  let pendingPhone: string | null = null;

  const pushEntry = (opts: {
    fullName: string;
    phone?: string;
    sex?: MemberSex;
    hub?: string;
    congregation?: string;
    rHuru?: string;
    role?: MemberRole;
    department?: FunctionalDepartment | null;
    isActive?: boolean;
  }) => {
    const cleanName = cleanWhatsAppLine(opts.fullName);
    if (cleanName.length < 2) return;
    const resolvedHub = opts.hub || defaultHub || 'Masvingo Hub';
    const resolvedCong =
      opts.congregation || defaultCongregationForHub(resolvedHub);
    const resolvedRole = opts.role || 'Vocalist';
    parsed.push({
      fullName: cleanName.slice(0, 120),
      sex: opts.sex || 'M',
      hub: resolvedHub,
      congregation: resolvedCong,
      rHuru: opts.rHuru || '',
      mufundisiNameContact: '',
      chairpersonNameContact: '',
      role: resolvedRole,
      department: opts.department || inferDepartmentFromRole(resolvedRole),
      phone: (opts.phone || '+263 77 000 0000').slice(0, 32),
      verifiedDec2026: false,
      subscriptionTier: 'working_20',
      subscriptionPaid2027: false,
      uniformReady: false,
      utezoBudgetUpToDate: false,
      buildingPledgeStatus: 'Not Started',
      isActive: opts.isActive ?? true,
    });
  };

  const flushPending = () => {
    if (pendingName && pendingPhone) {
      pushEntry({ fullName: pendingName, phone: pendingPhone });
    } else if (pendingName) {
      pushEntry({ fullName: pendingName });
    } else if (pendingPhone) {
      pushEntry({ fullName: `Member (${pendingPhone})`, phone: pendingPhone });
    }
    pendingName = null;
    pendingPhone = null;
  };

  for (const rawLine of lines) {
    if (isWhatsAppNoiseLine(rawLine)) {
      continue;
    }

    // Structured delimiter format: Name | Phone OR Name, Sex, Phone, Hub, Congregation, Role
    if (rawLine.includes('|') || rawLine.includes(',')) {
      flushPending();
      const parts = rawLine.includes('|')
        ? rawLine.split('|').map((p) => cleanWhatsAppLine(p)).filter(Boolean)
        : rawLine.split(',').map((p) => cleanWhatsAppLine(p)).filter(Boolean);
      if (parts.length < 1) continue;

      let fullName = '';
      let sex: MemberSex = 'M';
      let phone = '';
      let hub = '';
      let role: MemberRole = 'Vocalist';
      let department: FunctionalDepartment | null = null;
      let isActive = true;
      const remaining: string[] = [];

      for (let i = 0; i < parts.length; i++) {
        const token = parts[i];
        if (i === 0 && !isPhoneToken(token)) {
          fullName = token;
          continue;
        }
        const detectedSex = parseSexToken(token);
        if (detectedSex) {
          sex = detectedSex;
          continue;
        }
        if (!phone && isPhoneToken(token)) {
          phone = token;
          continue;
        }
        const matchedHub = availableHubs.find(
          (h) =>
            h.toLowerCase() === token.toLowerCase() ||
            h.toLowerCase().replace(/\s*hub$/i, '') === token.toLowerCase(),
        );
        if (!hub && (matchedHub || /hub$/i.test(token))) {
          hub = matchedHub || token;
          continue;
        }
        if (/^(active|inactive)$/i.test(token)) {
          isActive = token.toLowerCase() === 'active';
          continue;
        }
        const matchedDept = matchDepartment(token);
        if (!department && matchedDept) {
          department = matchedDept;
          continue;
        }
        if (isRoleToken(token)) {
          role = matchRole(token);
          continue;
        }
        remaining.push(token);
      }

      if (!fullName && phone) {
        fullName = remaining.shift() || `Member (${phone})`;
      }
      const congregation = remaining[0] || '';
      const rHuru = remaining[1] || '';
      if (!hub) {
        hub = congregation ? inferRegionalHub(congregation) : defaultHub;
      }
      pushEntry({
        fullName,
        sex,
        phone,
        hub,
        congregation,
        rHuru,
        role,
        department,
        isActive,
      });
      continue;
    }

    const cleaned = cleanWhatsAppLine(rawLine);
    if (!cleaned || isWhatsAppNoiseLine(cleaned)) {
      continue;
    }

    // Pure phone line (WhatsApp Web multi-line)
    if (isPhoneToken(cleaned)) {
      if (pendingName) {
        pushEntry({ fullName: pendingName, phone: cleaned });
        pendingName = null;
        pendingPhone = null;
      } else {
        if (pendingPhone) {
          flushPending();
        }
        pendingPhone = cleaned;
      }
      continue;
    }

    // Inline "Name +263 77 123 4567" or "+263 77 123 4567 Name"
    const inlinePhoneMatch = cleaned.match(/(\+?\d[\d\s().-]{6,}\d)/);
    if (inlinePhoneMatch && isPhoneToken(inlinePhoneMatch[1])) {
      flushPending();
      const extractedPhone = inlinePhoneMatch[1].trim();
      const extractedName = cleanWhatsAppLine(
        cleaned.replace(inlinePhoneMatch[1], '').replace(/[·—–-]+/g, ' '),
      );
      if (extractedName.length >= 2) {
        pushEntry({ fullName: extractedName, phone: extractedPhone });
        continue;
      }
    }

    // Name line (WhatsApp Web multi-line)
    if (pendingPhone) {
      pushEntry({ fullName: cleaned, phone: pendingPhone });
      pendingPhone = null;
      pendingName = null;
    } else {
      if (pendingName) {
        flushPending();
      }
      pendingName = cleaned;
    }
  }

  flushPending();
  return parsed;
}

async function copyTextWithFallback(text: string): Promise<void> {
  try {
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(text);
      return;
    }
  } catch {
    // Fall through to execCommand fallback
  }
  const textarea = document.createElement('textarea');
  textarea.value = text;
  textarea.style.position = 'fixed';
  textarea.style.opacity = '0';
  document.body.appendChild(textarea);
  textarea.focus();
  textarea.select();
  try {
    document.execCommand('copy');
  } finally {
    document.body.removeChild(textarea);
  }
}

function formatRegisterForWhatsApp(data: {
  fullName: string;
  sex?: MemberSex;
  hub?: string;
  congregation: string;
  rHuru?: string;
  mufundisiNameContact?: string;
  chairpersonNameContact?: string;
  phone: string;
  role: MemberRole;
  department?: FunctionalDepartment;
  verifiedDec2026?: boolean;
  subscriptionTier?: SubscriptionTier;
  subscriptionPaid2027?: boolean;
  uniformReady?: boolean;
  utezoBudgetUpToDate?: boolean;
  buildingPledgeStatus?: BuildingPledgeStatus;
}): string {
  const hubName = data.hub || inferRegionalHub(data.congregation);
  const deptName = data.department || inferDepartmentFromRole(data.role);
  const tierText =
    data.subscriptionTier === 'student_10' ? '$10 Student' : '$20 Working Class';
  return [
    '*RCZ · VARWI VOKUNYENGETERA INTERNATIONAL*',
    '*31 DEC 2026 CONTINUOUS MEMBER REGISTER*',
    `1) *Full Name:* ${data.fullName || '[Your Full Name]'}${data.sex ? ` (${data.sex})` : ''}`,
    `2) *Regional Hub:* ${hubName}`,
    `3) *Congregation (Ungano):* ${data.congregation || '[Your Congregation]'}`,
    `4) *R/Huru (Presbytery / Circuit):* ${data.rHuru || '[Your Presbytery / Circuit]'}`,
    `5) *Mufundisi (Minister) Name & Contact:* ${data.mufundisiNameContact || '[Name & Phone]'}`,
    `   *Chairperson Name & Contact:* ${data.chairpersonNameContact || '[Name & Phone]'}`,
    `   *Member Phone / WhatsApp & Role:* ${data.phone || '[Phone]'} · ${data.role} (${deptName})`,
    '',
    '*Standing & Readiness Checklist:*',
    `• Verified by 31 Dec 2026: ${data.verifiedDec2026 ? 'Yes' : 'Pending'}`,
    `• 2027 Subscription (${tierText}, due 30 Jan 2027): ${data.subscriptionPaid2027 ? 'Paid' : 'Pending'}`,
    `• Uniform Ready: ${data.uniformReady ? 'Yes' : 'Pending'}`,
    `• Utezo & Congregation Budget Up to Date: ${data.utezoBudgetUpToDate ? 'Yes' : 'Pending'}`,
    `• National Conference Center Building Pledge: ${data.buildingPledgeStatus || 'Not Started'}`,
  ].join('\n');
}

export const MembersDirectoryView: React.FC<Props> = ({
  lang,
  t,
  members,
  hubs,
  logoUrl,
  membershipBenchmark,
  execCommittee,
  isAdminUnlocked,
  onUnlockAdmin,
  onLockAdmin,
  onSaveExecCommittee,
  onResetExecCommittee,
  onAddMember,
  onBulkAddMembers,
  onUpdateMember,
  onDeleteMember,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [hubFilter, setHubFilter] = useState<string>('all');
  const [deptFilter, setDeptFilter] = useState<FunctionalDepartment | 'all'>('all');
  const [congFilter, setCongFilter] = useState<string>('all');
  const [roleFilter, setRoleFilter] = useState<MemberRole | 'all'>('all');
  const [activeOnly, setActiveOnly] = useState(false);
  const [verifiedOnly, setVerifiedOnly] = useState(false);

  // Admin unlock prompt inside Members tab
  const [showPinPrompt, setShowPinPrompt] = useState(false);
  const [pinAttempt, setPinAttempt] = useState('');
  const [pinError, setPinError] = useState('');

  // Add / Update Member Register Drawer State
  const [showAddForm, setShowAddForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [fullName, setFullName] = useState('');
  const [sex, setSex] = useState<MemberSex>('M');
  const [hub, setHub] = useState<string>(hubs[0] || 'Masvingo Hub');
  const [congregation, setCongregation] = useState('Harare');
  const [rHuru, setRHuru] = useState('');
  const [mufundisiNameContact, setMufundisiNameContact] = useState('');
  const [chairpersonNameContact, setChairpersonNameContact] = useState('');
  const [role, setRole] = useState<MemberRole>('Vocalist');
  const [department, setDepartment] = useState<FunctionalDepartment>('Vocals / Choir');
  const [departmentManual, setDepartmentManual] = useState(false);
  const [phone, setPhone] = useState('');
  const [verifiedDec2026, setVerifiedDec2026] = useState(true);
  const [subscriptionTier, setSubscriptionTier] = useState<SubscriptionTier>('working_20');
  const [subscriptionPaid2027, setSubscriptionPaid2027] = useState(false);
  const [uniformReady, setUniformReady] = useState(false);
  const [utezoBudgetUpToDate, setUtezoBudgetUpToDate] = useState(true);
  const [buildingPledgeStatus, setBuildingPledgeStatus] =
    useState<BuildingPledgeStatus>('Pledged');
  const [isActive, setIsActive] = useState(true);

  // Executive Committee Showcase State
  const [execExpanded, setExecExpanded] = useState(true);
  const [showExecForm, setShowExecForm] = useState(false);
  const [editingExecId, setEditingExecId] = useState<string | null>(null);
  const [execRoleTitle, setExecRoleTitle] = useState('');
  const [execName, setExecName] = useState('');
  const [execPhone, setExecPhone] = useState('');
  const [execHub, setExecHub] = useState<string>(hubs[0] || 'Masvingo Hub');
  const [execNote, setExecNote] = useState('');

  // Bulk Paste state
  const [showBulk, setShowBulk] = useState(false);
  const [bulkDefaultHub, setBulkDefaultHub] = useState<string>(hubs[0] || 'Masvingo Hub');
  const [bulkText, setBulkText] = useState('');
  const [toast, setToast] = useState('');

  const fullNameInputRef = useRef<HTMLInputElement | null>(null);

  const congregationOptions = useMemo(() => {
    const set = new Set<string>(CONGREGATION_PRESETS);
    for (const m of members) {
      if (m.congregation.trim()) set.add(m.congregation.trim());
    }
    return Array.from(set).sort((a, b) => a.localeCompare(b));
  }, [members]);

  const filteredMembers = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return members.filter((m) => {
      const mHub = m.hub || inferRegionalHub(m.congregation);
      const mDept = m.department || inferDepartmentFromRole(m.role);
      if (activeOnly && !m.isActive) return false;
      if (verifiedOnly && !m.verifiedDec2026) return false;
      if (hubFilter !== 'all' && mHub.toLowerCase() !== hubFilter.toLowerCase()) {
        return false;
      }
      if (deptFilter !== 'all' && mDept !== deptFilter) {
        return false;
      }
      if (congFilter !== 'all' && m.congregation.toLowerCase() !== congFilter.toLowerCase()) {
        return false;
      }
      if (roleFilter !== 'all' && m.role !== roleFilter) return false;
      if (!q) return true;
      return (
        m.fullName.toLowerCase().includes(q) ||
        mHub.toLowerCase().includes(q) ||
        mDept.toLowerCase().includes(q) ||
        m.congregation.toLowerCase().includes(q) ||
        (m.rHuru || '').toLowerCase().includes(q) ||
        (m.mufundisiNameContact || '').toLowerCase().includes(q) ||
        (m.chairpersonNameContact || '').toLowerCase().includes(q) ||
        m.role.toLowerCase().includes(q) ||
        m.phone.toLowerCase().includes(q)
      );
    });
  }, [members, searchQuery, hubFilter, deptFilter, congFilter, roleFilter, activeOnly, verifiedOnly]);

  const parsedBulkPreview = useMemo(
    () => parseBulkLines(bulkText, bulkDefaultHub, hubs),
    [bulkText, bulkDefaultHub, hubs],
  );

  const membersByHubForPrint = useMemo(() => {
    const groups = new Map<string, MemberProfile[]>();
    for (const m of filteredMembers) {
      const mHub = m.hub || inferRegionalHub(m.congregation);
      const list = groups.get(mHub) ?? [];
      list.push(m);
      groups.set(mHub, list);
    }
    return Array.from(groups.entries());
  }, [filteredMembers]);

  const flashToast = (msg: string) => {
    setToast(msg);
    window.setTimeout(() => setToast(''), 2800);
  };

  const resetForm = () => {
    setEditingId(null);
    setFullName('');
    setSex('M');
    setHub(hubs[0] || 'Masvingo Hub');
    setCongregation('Harare');
    setRHuru('');
    setMufundisiNameContact('');
    setChairpersonNameContact('');
    setRole('Vocalist');
    setDepartment('Vocals / Choir');
    setDepartmentManual(false);
    setPhone('');
    setVerifiedDec2026(true);
    setSubscriptionTier('working_20');
    setSubscriptionPaid2027(false);
    setUniformReady(false);
    setUtezoBudgetUpToDate(true);
    setBuildingPledgeStatus('Pledged');
    setIsActive(true);
  };

  const resetExecForm = () => {
    setEditingExecId(null);
    setExecRoleTitle('');
    setExecName('');
    setExecPhone('');
    setExecHub(hubs[0] || 'Masvingo Hub');
    setExecNote('');
    setShowExecForm(false);
  };

  const startEditExec = (item: ExecutiveCommitteeMember) => {
    setEditingExecId(item.id);
    setExecRoleTitle(item.roleTitle);
    setExecName(item.name);
    setExecPhone(item.phone);
    setExecHub(item.hub);
    setExecNote(item.note || '');
    setExecExpanded(true);
    setShowExecForm(true);
  };

  const handleExecSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (execRoleTitle.trim().length < 2 || execName.trim().length < 2) return;
    if (editingExecId) {
      const next = execCommittee.map((item) =>
        item.id === editingExecId
          ? {
              ...item,
              roleTitle: execRoleTitle.trim(),
              roleTitleShona: item.roleTitle === execRoleTitle.trim() ? item.roleTitleShona : execRoleTitle.trim(),
              name: execName.trim(),
              phone: execPhone.trim() || '+263 77 000 0000',
              hub: execHub.trim() || 'All Regional Hubs',
              note: execNote.trim() || undefined,
            }
          : item,
      );
      onSaveExecCommittee(next);
    } else {
      const created: ExecutiveCommitteeMember = {
        id: `exec-${Date.now()}`,
        roleTitle: execRoleTitle.trim(),
        roleTitleShona: execRoleTitle.trim(),
        name: execName.trim(),
        phone: execPhone.trim() || '+263 77 000 0000',
        hub: execHub.trim() || 'All Regional Hubs',
        note: execNote.trim() || undefined,
      };
      onSaveExecCommittee([...execCommittee, created]);
    }
    resetExecForm();
    flashToast(t.savedToast);
  };

  const handleDeleteExec = (id: string) => {
    onSaveExecCommittee(execCommittee.filter((item) => item.id !== id));
    flashToast(t.savedToast);
  };

  const openNewMemberForm = () => {
    if (showAddForm && !editingId) {
      setShowAddForm(false);
      return;
    }
    resetForm();
    setShowBulk(false);
    setShowAddForm(true);
    window.setTimeout(() => {
      fullNameInputRef.current?.focus();
    }, 60);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (fullName.trim().length < 2 || phone.trim().length < 5) return;
    const payload: Omit<MemberProfile, 'id' | 'authorId'> = {
      fullName: fullName.trim(),
      sex,
      hub: hub || inferRegionalHub(congregation),
      congregation: congregation.trim() || 'Harare',
      rHuru: rHuru.trim(),
      mufundisiNameContact: mufundisiNameContact.trim(),
      chairpersonNameContact: chairpersonNameContact.trim(),
      role,
      department,
      phone: phone.trim(),
      verifiedDec2026: isAdminUnlocked ? verifiedDec2026 : false,
      subscriptionTier,
      subscriptionPaid2027: isAdminUnlocked ? subscriptionPaid2027 : false,
      uniformReady: isAdminUnlocked ? uniformReady : false,
      utezoBudgetUpToDate: isAdminUnlocked ? utezoBudgetUpToDate : false,
      buildingPledgeStatus: isAdminUnlocked ? buildingPledgeStatus : 'Not Started',
      isActive: isAdminUnlocked ? isActive : true,
    };

    if (editingId && isAdminUnlocked) {
      await onUpdateMember(editingId, payload);
    } else {
      await onAddMember(payload);
    }
    resetForm();
    setShowAddForm(false);
    flashToast(t.savedToast);
  };

  const handleBulkImport = async () => {
    if (!isAdminUnlocked || parsedBulkPreview.length === 0) return;
    await onBulkAddMembers(parsedBulkPreview);
    setBulkText('');
    setShowBulk(false);
    flashToast(`${parsedBulkPreview.length} · ${t.savedToast}`);
  };

  const handleCopyRegisterForHubLeader = async (member?: MemberProfile) => {
    const source = member ?? {
      fullName: fullName.trim(),
      sex,
      hub,
      congregation: congregation.trim(),
      rHuru: rHuru.trim(),
      mufundisiNameContact: mufundisiNameContact.trim(),
      chairpersonNameContact: chairpersonNameContact.trim(),
      phone: phone.trim(),
      role,
      department,
      verifiedDec2026,
      subscriptionTier,
      subscriptionPaid2027,
      uniformReady,
      utezoBudgetUpToDate,
      buildingPledgeStatus,
    };
    const formatted = formatRegisterForWhatsApp(source);
    await copyTextWithFallback(formatted);
    flashToast(t.registerCopiedToast);
  };

  const startEdit = (m: MemberProfile) => {
    setEditingId(m.id);
    setFullName(m.fullName);
    setSex(m.sex || 'M');
    setHub(m.hub || inferRegionalHub(m.congregation));
    setCongregation(m.congregation);
    setRHuru(m.rHuru || '');
    setMufundisiNameContact(m.mufundisiNameContact || '');
    setChairpersonNameContact(m.chairpersonNameContact || '');
    setRole(m.role);
    setDepartment(m.department || inferDepartmentFromRole(m.role));
    setDepartmentManual(true);
    setPhone(m.phone);
    setVerifiedDec2026(Boolean(m.verifiedDec2026));
    setSubscriptionTier(m.subscriptionTier || 'working_20');
    setSubscriptionPaid2027(Boolean(m.subscriptionPaid2027));
    setUniformReady(Boolean(m.uniformReady));
    setUtezoBudgetUpToDate(Boolean(m.utezoBudgetUpToDate));
    setBuildingPledgeStatus(m.buildingPledgeStatus || 'Not Started');
    setIsActive(m.isActive);
    setShowBulk(false);
    setShowAddForm(true);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const toggleStatus = async (m: MemberProfile) => {
    await onUpdateMember(m.id, {
      fullName: m.fullName,
      sex: m.sex,
      hub: m.hub || inferRegionalHub(m.congregation),
      congregation: m.congregation,
      rHuru: m.rHuru || '',
      mufundisiNameContact: m.mufundisiNameContact || '',
      chairpersonNameContact: m.chairpersonNameContact || '',
      role: m.role,
      department: m.department || inferDepartmentFromRole(m.role),
      phone: m.phone,
      verifiedDec2026: m.verifiedDec2026,
      subscriptionTier: m.subscriptionTier,
      subscriptionPaid2027: m.subscriptionPaid2027,
      uniformReady: m.uniformReady,
      utezoBudgetUpToDate: m.utezoBudgetUpToDate,
      buildingPledgeStatus: m.buildingPledgeStatus,
      isActive: !m.isActive,
    });
  };

  const benchmarkStats = useMemo(() => {
    const safeBenchmark = Math.max(1, membershipBenchmark || 79);
    const verifiedCount = members.filter((m) => m.verifiedDec2026).length;
    const verifiedPct = Math.min(100, Math.round((verifiedCount / safeBenchmark) * 100));
    const subPaidCount = members.filter((m) => m.subscriptionPaid2027).length;
    const workingPaidCount = members.filter(
      (m) => m.subscriptionPaid2027 && m.subscriptionTier !== 'student_10',
    ).length;
    const studentPaidCount = members.filter(
      (m) => m.subscriptionPaid2027 && m.subscriptionTier === 'student_10',
    ).length;
    const uniformReadyCount = members.filter((m) => m.uniformReady).length;
    return {
      safeBenchmark,
      verifiedCount,
      verifiedPct,
      subPaidCount,
      workingPaidCount,
      studentPaidCount,
      uniformReadyCount,
    };
  }, [members, membershipBenchmark]);

  const verifiedCount = benchmarkStats.verifiedCount;

  return (
    <>
    <div className="no-print space-y-6">
      {/* Top Heading & Prominent Register Actions */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div>
          <h2 className="text-2xl sm:text-3xl font-bold text-[#102542] dark:text-slate-100">
            {t.membersHeading}
          </h2>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
            {t.membersSubheading}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={openNewMemberForm}
            className="inline-flex items-center justify-center gap-2 min-h-[46px] px-5 py-2.5 rounded-xl bg-[#D4A72C] text-[#102542] text-sm font-bold hover:bg-[#e0b43b] transition-colors whitespace-nowrap"
          >
            <Plus className="w-4 h-4 shrink-0" />
            <span>
              {isAdminUnlocked ? t.addUpdateRegisterBtn : t.publicRegisterBtn}
            </span>
          </button>

          <button
            type="button"
            onClick={() => void handleCopyRegisterForHubLeader()}
            className="inline-flex items-center justify-center gap-2 min-h-[46px] px-4 py-2.5 rounded-xl bg-[#102542] text-white dark:bg-slate-800 dark:text-[#E5B942] border border-[#102542] dark:border-[#D4A72C]/50 text-xs sm:text-sm font-semibold hover:opacity-90 transition-opacity whitespace-nowrap"
          >
            <ClipboardCopy className="w-4 h-4 shrink-0" />
            <span>{t.copyMyRegisterBtn}</span>
          </button>

          {isAdminUnlocked ? (
            <button
              type="button"
              onClick={() => {
                setShowBulk((prev) => !prev);
                setShowAddForm(false);
              }}
              className={`inline-flex items-center justify-center gap-2 min-h-[46px] px-4 py-2.5 rounded-xl border text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap ${
                showBulk
                  ? 'bg-[#102542] text-white border-[#102542] dark:bg-slate-800 dark:text-[#E5B942] dark:border-[#D4A72C]'
                  : 'border-[#E6E1D8] dark:border-slate-800 bg-white dark:bg-[#102038] text-[#102542] dark:text-slate-100 hover:bg-slate-50 dark:hover:bg-slate-800'
              }`}
            >
              <ClipboardPaste className="w-4 h-4 text-[#D4A72C] shrink-0" />
              <span>{t.bulkAddToggle}</span>
            </button>
          ) : null}

          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center justify-center gap-2 min-h-[46px] px-4 py-2.5 rounded-xl border border-[#E6E1D8] dark:border-slate-800 bg-white dark:bg-[#102038] text-[#102542] dark:text-slate-100 text-xs sm:text-sm font-semibold hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors whitespace-nowrap"
          >
            <Printer className="w-4 h-4 text-[#D4A72C] shrink-0" />
            <span>{t.printSavePdfBtn}</span>
          </button>

          {isAdminUnlocked ? (
            <button
              type="button"
              onClick={() => {
                onLockAdmin();
                setShowBulk(false);
                setShowExecForm(false);
                if (editingId) {
                  resetForm();
                  setShowAddForm(false);
                }
              }}
              className="inline-flex items-center justify-center gap-1.5 min-h-[46px] px-3.5 py-2.5 rounded-xl border border-emerald-300 dark:border-emerald-800 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-800 dark:text-emerald-300 text-xs font-bold whitespace-nowrap"
            >
              <Lock className="w-3.5 h-3.5 shrink-0" />
              <span>{t.adminModeActiveBtn}</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={() => {
                setShowPinPrompt((prev) => !prev);
                setPinError('');
              }}
              className="inline-flex items-center justify-center gap-1.5 min-h-[46px] px-3.5 py-2.5 rounded-xl border border-[#E6E1D8] dark:border-slate-800 bg-white dark:bg-[#102038] text-[#102542] dark:text-slate-200 text-xs font-semibold hover:bg-slate-50 dark:hover:bg-slate-800 whitespace-nowrap"
            >
              <Unlock className="w-3.5 h-3.5 text-[#D4A72C] shrink-0" />
              <span>{t.adminUnlockShortBtn}</span>
            </button>
          )}
        </div>
      </div>

      {!isAdminUnlocked && showPinPrompt ? (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (onUnlockAdmin(pinAttempt)) {
              setPinAttempt('');
              setPinError('');
              setShowPinPrompt(false);
            } else {
              setPinError(t.invalidPinError);
            }
          }}
          className="rounded-2xl border border-[#D4A72C]/55 bg-white dark:bg-[#102038] p-4 sm:p-5 flex flex-col sm:flex-row sm:items-end gap-3"
        >
          <div className="flex-1">
            <label
              htmlFor="members-admin-pin"
              className="block text-xs font-bold text-[#102542] dark:text-[#E5B942] mb-1.5"
            >
              {t.adminPinPromptTitle}
            </label>
            <input
              id="members-admin-pin"
              type="password"
              inputMode="numeric"
              maxLength={12}
              value={pinAttempt}
              onChange={(e) => setPinAttempt(e.target.value)}
              placeholder="••••"
              className="w-full sm:max-w-xs min-h-[42px] px-3.5 py-2 rounded-xl border border-[#E6E1D8] dark:border-slate-700 bg-[#FAF8F5] dark:bg-[#091322] text-sm font-mono-tabular text-[#102542] dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-[#D4A72C]"
            />
            {pinError ? (
              <p className="mt-1 text-xs font-semibold text-rose-600 dark:text-rose-400">
                {pinError}
              </p>
            ) : null}
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="submit"
              className="inline-flex items-center gap-1.5 min-h-[42px] px-4 py-2 rounded-xl bg-[#102542] text-white dark:bg-[#D4A72C] dark:text-[#102542] text-xs font-bold"
            >
              <Unlock className="w-3.5 h-3.5" />
              <span>{t.unlockDeskBtn}</span>
            </button>
            <button
              type="button"
              onClick={() => setShowPinPrompt(false)}
              className="min-h-[42px] px-3 py-2 rounded-xl border border-[#E6E1D8] dark:border-slate-700 text-xs font-semibold text-slate-600 dark:text-slate-300"
            >
              {t.adminCancelEdit}
            </button>
          </div>
        </form>
      ) : null}

      {toast ? (
        <div className="rounded-xl border border-emerald-200 dark:border-emerald-800 bg-emerald-50 dark:bg-emerald-950/50 px-4 py-3 text-xs font-semibold text-emerald-800 dark:text-emerald-200 flex items-center gap-2">
          <Check className="w-4 h-4 shrink-0" />
          <span>{toast}</span>
        </div>
      ) : null}

      {/* 79-Member 31 Dec 2026 Continuous Verification Benchmark & Standing Counters */}
      <section
        aria-label={t.benchmarkCardTitle}
        className="grid grid-cols-1 md:grid-cols-3 gap-4"
      >
        <div className="rounded-2xl border border-[#D4A72C]/55 bg-white dark:bg-[#102038] p-4 sm:p-5 space-y-2.5">
          <div className="flex items-start justify-between gap-2">
            <p className="text-xs font-bold text-[#102542] dark:text-[#E5B942]">
              {t.benchmarkCardTitle}
            </p>
            <span className="text-xs font-bold font-mono-tabular text-[#8C6A10] dark:text-[#E5B942] shrink-0">
              {benchmarkStats.verifiedPct}%
            </span>
          </div>
          <p className="text-2xl font-bold font-mono-tabular text-[#102542] dark:text-slate-100">
            {benchmarkStats.verifiedCount} / {benchmarkStats.safeBenchmark}
          </p>
          <div
            role="progressbar"
            aria-label={t.benchmarkCardTitle}
            aria-valuenow={benchmarkStats.verifiedCount}
            aria-valuemin={0}
            aria-valuemax={benchmarkStats.safeBenchmark}
            className="w-full h-2.5 rounded-full bg-[#EFECE6] dark:bg-slate-800 overflow-hidden"
          >
            <svg className="block w-full h-full" preserveAspectRatio="none">
              <rect
                width={`${benchmarkStats.verifiedPct}%`}
                height="100%"
                rx="5"
                fill="#D4A72C"
              />
            </svg>
          </div>
          <p className="text-[11px] text-slate-600 dark:text-slate-300 font-mono-tabular">
            {benchmarkStats.safeBenchmark} {t.benchmarkProgressSuffix}
          </p>
        </div>

        <div className="rounded-2xl border border-[#E6E1D8] dark:border-slate-800 bg-white dark:bg-[#102038] p-4 sm:p-5 space-y-2">
          <p className="text-xs font-bold text-[#102542] dark:text-slate-200">
            {t.benchmarkSubsTitle}
          </p>
          <p className="text-2xl font-bold font-mono-tabular text-[#102542] dark:text-slate-100">
            {benchmarkStats.subPaidCount} / {members.length}
          </p>
          <p className="text-[11px] text-slate-600 dark:text-slate-300 font-mono-tabular">
            {t.benchmarkSubsDueNote} · {benchmarkStats.workingPaidCount} ($20) ·{' '}
            {benchmarkStats.studentPaidCount} ($10)
          </p>
        </div>

        <div className="rounded-2xl border border-[#E6E1D8] dark:border-slate-800 bg-white dark:bg-[#102038] p-4 sm:p-5 space-y-2">
          <p className="text-xs font-bold text-[#102542] dark:text-slate-200">
            {t.benchmarkUniformTitle}
          </p>
          <p className="text-2xl font-bold font-mono-tabular text-[#0F6E6E] dark:text-[#57B8B8]">
            {benchmarkStats.uniformReadyCount} / {members.length}
          </p>
          <p className="text-[11px] text-slate-600 dark:text-slate-300">
            {t.benchmarkUniformNote}
          </p>
        </div>
      </section>

      {/* Official 31 Dec 2026 Member Register Form */}
      {showAddForm ? (
        <form
          onSubmit={(e) => void handleSubmit(e)}
          className="rounded-2xl border-2 border-[#D4A72C]/55 bg-white dark:bg-[#102038] p-5 sm:p-6 space-y-5"
        >
          <div className="flex items-center justify-between gap-2">
            <div>
              <h3 className="text-lg font-bold text-[#102542] dark:text-slate-100">
                {editingId && isAdminUnlocked
                  ? t.editMemberTitle
                  : isAdminUnlocked
                    ? t.addMemberTitle
                    : t.publicRegisterFormTitle}
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {isAdminUnlocked ? t.standingSectionLabel : t.publicPendingNotice}
              </p>
            </div>
            <button
              type="button"
              onClick={() => {
                resetForm();
                setShowAddForm(false);
              }}
              aria-label={t.adminCancelEdit}
              className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-xl text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {/* 1) Full Name */}
            <div>
              <label
                htmlFor="member-fullname"
                className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5"
              >
                {t.fullNameLabel}
              </label>
              <input
                ref={fullNameInputRef}
                id="member-fullname"
                type="text"
                required
                minLength={2}
                maxLength={120}
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder={t.fullNamePlaceholder}
                className="w-full min-h-[44px] px-3.5 py-2 rounded-xl border border-[#E6E1D8] dark:border-slate-700 bg-[#FAF8F5] dark:bg-[#091322] text-sm text-[#102542] dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-[#D4A72C]"
              />
            </div>

            {/* Sex (M/F) */}
            <div>
              <span className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                {t.sexLabel}
              </span>
              <div
                role="radiogroup"
                aria-label={t.sexLabel}
                className="grid grid-cols-2 gap-2"
              >
                {(
                  [
                    { value: 'M', label: t.sexMale },
                    { value: 'F', label: t.sexFemale },
                  ] as const
                ).map((opt) => {
                  const selected = sex === opt.value;
                  return (
                    <button
                      key={opt.value}
                      type="button"
                      role="radio"
                      aria-checked={selected}
                      onClick={() => setSex(opt.value)}
                      className={`min-h-[44px] px-3 py-2 rounded-xl text-xs font-bold border transition-colors ${
                        selected
                          ? 'bg-[#102542] text-white border-[#102542] dark:bg-[#D4A72C] dark:text-[#102542] dark:border-[#D4A72C]'
                          : 'border-[#E6E1D8] dark:border-slate-700 bg-[#FAF8F5] dark:bg-[#091322] text-slate-700 dark:text-slate-300'
                      }`}
                    >
                      {opt.label}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* 2) Regional Hub */}
            <div>
              <label
                htmlFor="member-hub"
                className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5"
              >
                {t.regionalHubLabel}
              </label>
              <select
                id="member-hub"
                value={hub}
                onChange={(e) => setHub(e.target.value)}
                className="w-full min-h-[44px] px-3.5 py-2 rounded-xl border border-[#E6E1D8] dark:border-slate-700 bg-[#FAF8F5] dark:bg-[#091322] text-sm text-[#102542] dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-[#D4A72C]"
              >
                {hubs.map((h) => (
                  <option key={h} value={h}>
                    {h}
                  </option>
                ))}
              </select>
            </div>

            {/* 3) Congregation (Ungano) */}
            <div>
              <label
                htmlFor="member-congregation"
                className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5"
              >
                {t.congregationLabel}
              </label>
              <input
                id="member-congregation"
                type="text"
                required
                list="member-congregation-list"
                maxLength={120}
                value={congregation}
                onChange={(e) => setCongregation(e.target.value)}
                placeholder={t.congregationPlaceholder}
                className="w-full min-h-[44px] px-3.5 py-2 rounded-xl border border-[#E6E1D8] dark:border-slate-700 bg-[#FAF8F5] dark:bg-[#091322] text-sm text-[#102542] dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-[#D4A72C]"
              />
              <datalist id="member-congregation-list">
                {CONGREGATION_PRESETS.map((c) => (
                  <option key={c} value={c} />
                ))}
              </datalist>
            </div>

            {/* 4) R/Huru (Presbytery / Circuit) */}
            <div>
              <label
                htmlFor="member-rhuru"
                className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5"
              >
                {t.rHuruLabel}
              </label>
              <input
                id="member-rhuru"
                type="text"
                maxLength={120}
                value={rHuru}
                onChange={(e) => setRHuru(e.target.value)}
                placeholder={t.rHuruPlaceholder}
                className="w-full min-h-[44px] px-3.5 py-2 rounded-xl border border-[#E6E1D8] dark:border-slate-700 bg-[#FAF8F5] dark:bg-[#091322] text-sm text-[#102542] dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-[#D4A72C]"
              />
            </div>

            {/* 5) Mufundisi (Minister) Name & Contact */}
            <div>
              <label
                htmlFor="member-mufundisi"
                className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5"
              >
                {t.mufundisiLabel}
              </label>
              <input
                id="member-mufundisi"
                type="text"
                maxLength={140}
                value={mufundisiNameContact}
                onChange={(e) => setMufundisiNameContact(e.target.value)}
                placeholder={t.mufundisiPlaceholder}
                className="w-full min-h-[44px] px-3.5 py-2 rounded-xl border border-[#E6E1D8] dark:border-slate-700 bg-[#FAF8F5] dark:bg-[#091322] text-sm text-[#102542] dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-[#D4A72C]"
              />
            </div>

            {/* 6) Chairperson Name & Contact */}
            <div>
              <label
                htmlFor="member-chairperson"
                className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5"
              >
                {t.chairpersonLabel}
              </label>
              <input
                id="member-chairperson"
                type="text"
                maxLength={140}
                value={chairpersonNameContact}
                onChange={(e) => setChairpersonNameContact(e.target.value)}
                placeholder={t.chairpersonPlaceholder}
                className="w-full min-h-[44px] px-3.5 py-2 rounded-xl border border-[#E6E1D8] dark:border-slate-700 bg-[#FAF8F5] dark:bg-[#091322] text-sm text-[#102542] dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-[#D4A72C]"
              />
            </div>

            {/* 7a) Member Phone / WhatsApp */}
            <div>
              <label
                htmlFor="member-phone"
                className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5"
              >
                {t.phoneLabel}
              </label>
              <input
                id="member-phone"
                type="tel"
                required
                minLength={5}
                maxLength={32}
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder={t.phonePlaceholder}
                className="w-full min-h-[44px] px-3.5 py-2 rounded-xl border border-[#E6E1D8] dark:border-slate-700 bg-[#FAF8F5] dark:bg-[#091322] text-sm font-mono-tabular text-[#102542] dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-[#D4A72C]"
              />
            </div>

            {/* 7b) Role */}
            <div>
              <label
                htmlFor="member-role"
                className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5"
              >
                {t.roleLabel}
              </label>
              <select
                id="member-role"
                value={role}
                onChange={(e) => {
                  const nextRole = e.target.value as MemberRole;
                  setRole(nextRole);
                  if (!editingId && !departmentManual) {
                    setDepartment(inferDepartmentFromRole(nextRole));
                  }
                }}
                className="w-full min-h-[44px] px-3.5 py-2 rounded-xl border border-[#E6E1D8] dark:border-slate-700 bg-[#FAF8F5] dark:bg-[#091322] text-sm text-[#102542] dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-[#D4A72C]"
              >
                {MEMBER_ROLES.map((r) => (
                  <option key={r} value={r}>
                    {formatMemberRole(r, lang)}
                  </option>
                ))}
              </select>
            </div>

            {/* 7c) Functional Department */}
            <div className="sm:col-span-2 lg:col-span-3">
              <label
                htmlFor="member-department"
                className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5"
              >
                {t.departmentLabel}
              </label>
              <select
                id="member-department"
                value={department}
                onChange={(e) => {
                  setDepartment(e.target.value as FunctionalDepartment);
                  setDepartmentManual(true);
                }}
                className="w-full sm:max-w-md min-h-[44px] px-3.5 py-2 rounded-xl border border-[#E6E1D8] dark:border-slate-700 bg-[#FAF8F5] dark:bg-[#091322] text-sm text-[#102542] dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-[#D4A72C]"
              >
                {FUNCTIONAL_DEPARTMENTS.map((dept) => (
                  <option key={dept} value={dept}>
                    {dept}
                  </option>
                ))}
              </select>
              {department === 'Uniforms & Welfare' ? (
                <p className="mt-1.5 text-[11px] text-[#0F6E6E] dark:text-[#57B8B8]">
                  {t.uniformWelfareHint}
                </p>
              ) : null}
            </div>
          </div>

          {/* 8) Verification & Standing Checkboxes (Admin Only) */}
          {isAdminUnlocked ? (
            <div className="pt-4 border-t border-[#EFECE6] dark:border-slate-800 space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <span className="text-xs font-bold text-[#102542] dark:text-[#E5B942]">
                  {t.standingSectionLabel}
                </span>

                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-xs font-medium text-slate-600 dark:text-slate-300">
                    {t.subscriptionTierLabel}:
                  </span>
                  {(
                    [
                      { value: 'working_20', label: t.tierWorkingLabel },
                      { value: 'student_10', label: t.tierStudentLabel },
                    ] as const
                  ).map((tier) => (
                    <button
                      key={tier.value}
                      type="button"
                      onClick={() => setSubscriptionTier(tier.value)}
                      className={`min-h-[38px] px-3 py-1.5 rounded-xl text-xs font-bold border transition-colors ${
                        subscriptionTier === tier.value
                          ? 'bg-[#102542] text-white border-[#102542] dark:bg-[#D4A72C] dark:text-[#102542] dark:border-[#D4A72C]'
                          : 'border-[#E6E1D8] dark:border-slate-700 bg-[#FAF8F5] dark:bg-[#091322] text-slate-700 dark:text-slate-300'
                      }`}
                    >
                      {tier.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <label className="flex items-start gap-3 min-h-[44px] p-3 rounded-xl border border-[#E6E1D8] dark:border-slate-700 bg-[#FAF8F5] dark:bg-[#091322] text-xs font-semibold text-[#102542] dark:text-slate-200 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={verifiedDec2026}
                    onChange={(e) => setVerifiedDec2026(e.target.checked)}
                    className="mt-0.5 w-4 h-4 accent-[#D4A72C] shrink-0"
                  />
                  <span>{t.verifiedDec2026Label}</span>
                </label>

                <label className="flex items-start gap-3 min-h-[44px] p-3 rounded-xl border border-[#E6E1D8] dark:border-slate-700 bg-[#FAF8F5] dark:bg-[#091322] text-xs font-semibold text-[#102542] dark:text-slate-200 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={subscriptionPaid2027}
                    onChange={(e) => setSubscriptionPaid2027(e.target.checked)}
                    className="mt-0.5 w-4 h-4 accent-[#D4A72C] shrink-0"
                  />
                  <span>{t.subscriptionPaidLabel}</span>
                </label>

                <label className="flex items-start gap-3 min-h-[44px] p-3 rounded-xl border border-[#E6E1D8] dark:border-slate-700 bg-[#FAF8F5] dark:bg-[#091322] text-xs font-semibold text-[#102542] dark:text-slate-200 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={uniformReady}
                    onChange={(e) => setUniformReady(e.target.checked)}
                    className="mt-0.5 w-4 h-4 accent-[#D4A72C] shrink-0"
                  />
                  <span>{t.uniformReadyLabel}</span>
                </label>

                <label className="flex items-start gap-3 min-h-[44px] p-3 rounded-xl border border-[#E6E1D8] dark:border-slate-700 bg-[#FAF8F5] dark:bg-[#091322] text-xs font-semibold text-[#102542] dark:text-slate-200 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={utezoBudgetUpToDate}
                    onChange={(e) => setUtezoBudgetUpToDate(e.target.checked)}
                    className="mt-0.5 w-4 h-4 accent-[#D4A72C] shrink-0"
                  />
                  <span>{t.utezoBudgetLabel}</span>
                </label>
              </div>

              <div className="max-w-md">
                <label
                  htmlFor="member-pledge-status"
                  className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5"
                >
                  {t.buildingPledgeLabel}
                </label>
                <select
                  id="member-pledge-status"
                  value={buildingPledgeStatus}
                  onChange={(e) =>
                    setBuildingPledgeStatus(e.target.value as BuildingPledgeStatus)
                  }
                  className="w-full min-h-[44px] px-3.5 py-2 rounded-xl border border-[#E6E1D8] dark:border-slate-700 bg-[#FAF8F5] dark:bg-[#091322] text-sm text-[#102542] dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-[#D4A72C]"
                >
                  {BUILDING_PLEDGE_OPTIONS.map((opt) => (
                    <option key={opt} value={opt}>
                      {opt}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          ) : (
            <div className="pt-4 border-t border-[#EFECE6] dark:border-slate-800 flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-xs font-medium text-slate-600 dark:text-slate-300">
                  {t.subscriptionTierLabel}:
                </span>
                {(
                  [
                    { value: 'working_20', label: t.tierWorkingLabel },
                    { value: 'student_10', label: t.tierStudentLabel },
                  ] as const
                ).map((tier) => (
                  <button
                    key={tier.value}
                    type="button"
                    onClick={() => setSubscriptionTier(tier.value)}
                    className={`min-h-[38px] px-3 py-1.5 rounded-xl text-xs font-bold border transition-colors ${
                      subscriptionTier === tier.value
                        ? 'bg-[#102542] text-white border-[#102542] dark:bg-[#D4A72C] dark:text-[#102542] dark:border-[#D4A72C]'
                        : 'border-[#E6E1D8] dark:border-slate-700 bg-[#FAF8F5] dark:bg-[#091322] text-slate-700 dark:text-slate-300'
                    }`}
                  >
                    {tier.label}
                  </button>
                ))}
              </div>
              <p className="text-xs font-medium text-amber-700 dark:text-amber-300">
                {t.publicPendingNotice}
              </p>
            </div>
          )}

          <div className="pt-3 flex flex-wrap items-center justify-between gap-3 border-t border-[#EFECE6] dark:border-slate-800">
            <div className="flex flex-wrap items-center gap-2">
              {isAdminUnlocked ? (
                <button
                  type="button"
                  onClick={() => setIsActive((prev) => !prev)}
                  className={`min-h-[42px] px-4 py-2 rounded-xl text-xs font-semibold border transition-colors ${
                    isActive
                      ? 'border-emerald-300 bg-emerald-50 text-emerald-800 dark:border-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-300'
                      : 'border-[#E6E1D8] bg-slate-100 text-slate-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300'
                  }`}
                >
                  {isActive ? t.activeStatus : t.inactiveStatus}
                </button>
              ) : null}

              <button
                type="button"
                onClick={() => void handleCopyRegisterForHubLeader()}
                className="inline-flex items-center gap-1.5 min-h-[42px] px-3.5 py-2 rounded-xl border border-[#D4A72C]/60 bg-[#FAF8F5] dark:bg-[#091322] text-xs font-semibold text-[#102542] dark:text-[#E5B942] hover:bg-[#D4A72C]/10"
              >
                <ClipboardCopy className="w-3.5 h-3.5 shrink-0" />
                <span>{t.copyMyRegisterBtn}</span>
              </button>
            </div>

            <div className="flex flex-wrap items-center gap-2 ml-auto">
              <button
                type="button"
                onClick={() => {
                  resetForm();
                  setShowAddForm(false);
                }}
                className="min-h-[44px] px-4 py-2 rounded-xl border border-[#E6E1D8] dark:border-slate-700 text-xs font-semibold text-slate-600 dark:text-slate-300"
              >
                {t.adminCancelEdit}
              </button>
              <button
                type="submit"
                className="inline-flex items-center justify-center gap-2 min-h-[44px] px-6 py-2.5 rounded-xl bg-[#D4A72C] text-[#102542] text-sm font-bold hover:bg-[#e0b43b] transition-colors"
              >
                <Plus className="w-4 h-4" />
                <span>{editingId && isAdminUnlocked ? t.saveChanges : t.addMemberBtn}</span>
              </button>
            </div>
          </div>
        </form>
      ) : null}

      {/* Smart WhatsApp Group & CSV Bulk Paste Members Panel (Admin Only) */}
      {isAdminUnlocked && showBulk ? (
        <div className="rounded-2xl border-2 border-[#D4A72C]/55 bg-white dark:bg-[#102038] p-5 sm:p-6 space-y-3.5">
          <div className="flex items-center justify-between gap-2">
            <h3 className="text-base font-bold text-[#102542] dark:text-slate-100">
              {t.bulkAddTitle}
            </h3>
            <span className="text-xs font-mono-tabular text-slate-500 dark:text-slate-400">
              {parsedBulkPreview.length} ready
            </span>
          </div>
          <p className="text-xs text-slate-600 dark:text-slate-300">
            Paste <code>Name | Phone</code>, full CSV lines, or raw WhatsApp Web participant copies (automatically cleans <code>~</code> prefixes, &ldquo;Admin&rdquo;, &ldquo;You&rdquo;, and status messages).
          </p>

          <div className="max-w-xs">
            <label
              htmlFor="bulk-default-hub"
              className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1"
            >
              {t.bulkDefaultHubLabel}
            </label>
            <select
              id="bulk-default-hub"
              value={bulkDefaultHub}
              onChange={(e) => setBulkDefaultHub(e.target.value)}
              className="w-full min-h-[42px] px-3 py-2 rounded-xl border border-[#E6E1D8] dark:border-slate-700 bg-[#FAF8F5] dark:bg-[#091322] text-sm text-[#102542] dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-[#D4A72C]"
            >
              {hubs.map((h) => (
                <option key={h} value={h}>
                  {h}
                </option>
              ))}
            </select>
          </div>

          <textarea
            rows={5}
            value={bulkText}
            onChange={(e) => setBulkText(e.target.value)}
            placeholder={
              'Tatenda Moyo | +263771234567\n~ Chipo Shumba\nHey there! I am using WhatsApp.\n+263 71 234 5678\nAdmin'
            }
            className="w-full px-3.5 py-2.5 rounded-xl border border-[#E6E1D8] dark:border-slate-700 bg-[#FAF8F5] dark:bg-[#091322] text-sm text-[#102542] dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-[#D4A72C]"
          />
          {parsedBulkPreview.length > 0 ? (
            <div className="rounded-xl bg-[#FAF8F5] dark:bg-[#091322] border border-[#E6E1D8] dark:border-slate-800 p-3 space-y-1 max-h-36 overflow-y-auto text-xs">
              {parsedBulkPreview.map((item, idx) => (
                <div
                  key={`${item.fullName}-${idx}`}
                  className="flex flex-wrap items-center gap-x-2 text-slate-700 dark:text-slate-300"
                >
                  <span className="font-bold text-[#102542] dark:text-slate-100">
                    {item.fullName}
                  </span>
                  <span>· {item.hub}</span>
                  <span>· {item.congregation}</span>
                  <span>· {item.role}</span>
                  <span className="font-mono-tabular">· {item.phone}</span>
                </div>
              ))}
            </div>
          ) : null}
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              disabled={parsedBulkPreview.length === 0}
              onClick={() => void handleBulkImport()}
              className="inline-flex items-center gap-2 min-h-[44px] px-5 py-2.5 rounded-xl bg-[#D4A72C] text-[#102542] text-xs font-bold disabled:opacity-50"
            >
              <Plus className="w-4 h-4" />
              <span>
                {t.bulkImportBtn} ({parsedBulkPreview.length})
              </span>
            </button>
            <button
              type="button"
              onClick={() => setShowBulk(false)}
              className="min-h-[44px] px-4 py-2 rounded-xl border border-[#E6E1D8] dark:border-slate-700 text-xs font-semibold text-slate-600 dark:text-slate-300"
            >
              {t.adminCancelEdit}
            </button>
          </div>
        </div>
      ) : null}

      {/* Executive Committee (Komiti yeVarwi) Directory & Election Transition */}
      <section
        aria-label={t.execHeading}
        className="rounded-2xl border border-[#D4A72C]/55 bg-white dark:bg-[#102038] p-5 sm:p-6 space-y-4"
      >
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div>
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#8C6A10] dark:text-[#E5B942]">
              <ShieldCheck className="w-4 h-4" />
              <span>February 2027 Seminar Executive Elections · Transition Ready</span>
            </div>
            <h3 className="mt-1 text-lg sm:text-xl font-bold text-[#102542] dark:text-slate-100">
              {t.execHeading}
            </h3>
            <p className="mt-0.5 text-xs text-slate-600 dark:text-slate-300">
              {t.execSubheading}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            {isAdminUnlocked ? (
              <>
                <button
                  type="button"
                  onClick={() => {
                    if (showExecForm && !editingExecId) {
                      resetExecForm();
                    } else {
                      setEditingExecId(null);
                      setExecRoleTitle('');
                      setExecName('');
                      setExecPhone('');
                      setExecHub(hubs[0] || 'Masvingo Hub');
                      setExecNote('');
                      setExecExpanded(true);
                      setShowExecForm(true);
                    }
                  }}
                  className="inline-flex items-center gap-1.5 min-h-[40px] px-3.5 py-2 rounded-xl bg-[#102542] text-white dark:bg-[#D4A72C] dark:text-[#102542] text-xs font-bold hover:opacity-90 whitespace-nowrap"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>{t.execAddBtn}</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onResetExecCommittee();
                    resetExecForm();
                    flashToast(t.savedToast);
                  }}
                  className="inline-flex items-center gap-1.5 min-h-[40px] px-3 py-2 rounded-xl border border-[#E6E1D8] dark:border-slate-700 text-xs font-semibold text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 whitespace-nowrap"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>{t.execResetBtn}</span>
                </button>
              </>
            ) : null}
            <button
              type="button"
              onClick={() => setExecExpanded((prev) => !prev)}
              aria-expanded={execExpanded}
              aria-label={execExpanded ? 'Collapse committee' : 'Expand committee'}
              className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-xl border border-[#E6E1D8] dark:border-slate-700 text-[#102542] dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800"
            >
              {execExpanded ? (
                <ChevronUp className="w-4 h-4" />
              ) : (
                <ChevronDown className="w-4 h-4" />
              )}
            </button>
          </div>
        </div>

        {isAdminUnlocked && showExecForm ? (
          <form
            onSubmit={handleExecSubmit}
            className="rounded-xl border border-[#D4A72C]/55 bg-[#FAF8F5] dark:bg-[#091322] p-4 space-y-3"
          >
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              <div>
                <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-300 mb-1">
                  {t.execRoleFieldLabel}
                </label>
                <input
                  type="text"
                  required
                  maxLength={80}
                  value={execRoleTitle}
                  onChange={(e) => setExecRoleTitle(e.target.value)}
                  placeholder={t.execNewRolePlaceholder}
                  className="w-full min-h-[42px] px-3 py-1.5 rounded-xl border border-[#E6E1D8] dark:border-slate-700 bg-white dark:bg-[#102038] text-xs text-[#102542] dark:text-slate-100"
                />
              </div>
              <div>
                <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-300 mb-1">
                  {t.execNameFieldLabel}
                </label>
                <input
                  type="text"
                  required
                  maxLength={100}
                  value={execName}
                  onChange={(e) => setExecName(e.target.value)}
                  placeholder={t.execNewNamePlaceholder}
                  className="w-full min-h-[42px] px-3 py-1.5 rounded-xl border border-[#E6E1D8] dark:border-slate-700 bg-white dark:bg-[#102038] text-xs text-[#102542] dark:text-slate-100"
                />
              </div>
              <div>
                <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-300 mb-1">
                  {t.execPhoneFieldLabel}
                </label>
                <input
                  type="tel"
                  maxLength={32}
                  value={execPhone}
                  onChange={(e) => setExecPhone(e.target.value)}
                  placeholder="+263 77 ..."
                  className="w-full min-h-[42px] px-3 py-1.5 rounded-xl border border-[#E6E1D8] dark:border-slate-700 bg-white dark:bg-[#102038] text-xs font-mono-tabular text-[#102542] dark:text-slate-100"
                />
              </div>
              <div>
                <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-300 mb-1">
                  {t.execHubFieldLabel}
                </label>
                <select
                  value={execHub}
                  onChange={(e) => setExecHub(e.target.value)}
                  className="w-full min-h-[42px] px-3 py-1.5 rounded-xl border border-[#E6E1D8] dark:border-slate-700 bg-white dark:bg-[#102038] text-xs text-[#102542] dark:text-slate-100"
                >
                  {hubs.map((h) => (
                    <option key={h} value={h}>
                      {h}
                    </option>
                  ))}
                  <option value="All Regional Hubs">All Regional Hubs</option>
                </select>
              </div>
            </div>
            <div>
              <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-300 mb-1">
                {t.execNoteFieldLabel}
              </label>
              <input
                type="text"
                maxLength={180}
                value={execNote}
                onChange={(e) => setExecNote(e.target.value)}
                placeholder={t.execNewNotePlaceholder}
                className="w-full min-h-[42px] px-3 py-1.5 rounded-xl border border-[#E6E1D8] dark:border-slate-700 bg-white dark:bg-[#102038] text-xs text-[#102542] dark:text-slate-100"
              />
            </div>
            <div className="flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={resetExecForm}
                className="min-h-[40px] px-4 py-1.5 rounded-xl border border-[#E6E1D8] dark:border-slate-700 text-xs font-semibold text-slate-600 dark:text-slate-300"
              >
                {t.adminCancelEdit}
              </button>
              <button
                type="submit"
                className="min-h-[40px] px-4 py-1.5 rounded-xl bg-[#D4A72C] text-[#102542] text-xs font-bold hover:bg-[#e0b43b]"
              >
                {t.saveChanges}
              </button>
            </div>
          </form>
        ) : null}

        {execExpanded ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3.5">
            {execCommittee.map((leader) => {
              const digits = normalizeWhatsAppDigits(leader.phone);
              const leaderWa = `https://wa.me/${digits}?text=${encodeURIComponent(
                `Mhoroi / Greetings ${leader.name} (${leader.roleTitle}), Varwi Vokunyengetera International:`,
              )}`;
              return (
                <article
                  key={leader.id}
                  className="rounded-xl border border-[#E6E1D8] dark:border-slate-800 bg-[#FAF8F5] dark:bg-[#091322] p-4 flex flex-col justify-between gap-3"
                >
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[11px] font-semibold">
                      <span className="text-[#8C6A10] dark:text-[#E5B942]">
                        {lang === 'sn' ? leader.roleTitleShona : leader.roleTitle}
                      </span>
                      <span aria-hidden="true" className="text-slate-400">
                        ·
                      </span>
                      <span className="text-[#0F6E6E] dark:text-[#57B8B8]">{leader.hub}</span>
                    </div>
                    <h4 className="text-base font-bold text-[#102542] dark:text-slate-100">
                      {leader.name}
                    </h4>
                    <p className="text-xs font-mono-tabular text-slate-600 dark:text-slate-300">
                      {leader.phone}
                    </p>
                    {leader.note ? (
                      <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-snug pt-0.5">
                        {leader.note}
                      </p>
                    ) : null}
                  </div>

                  <div className="pt-2 border-t border-[#E6E1D8] dark:border-slate-800 flex items-center justify-between gap-2">
                    <a
                      href={leaderWa}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 min-h-[36px] px-3 py-1.5 rounded-lg bg-[#102542] text-white dark:bg-[#D4A72C] dark:text-[#102542] text-[11px] font-semibold hover:opacity-90"
                    >
                      <MessageCircle className="w-3.5 h-3.5" />
                      <span>WhatsApp</span>
                    </a>
                    {isAdminUnlocked ? (
                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => startEditExec(leader)}
                          aria-label={`${t.editBtn} ${leader.name}`}
                          className="min-h-[36px] min-w-[36px] flex items-center justify-center rounded-lg border border-[#E6E1D8] dark:border-slate-700 text-[#102542] dark:text-[#E5B942] hover:bg-white dark:hover:bg-slate-800"
                        >
                          <Pencil className="w-3.5 h-3.5" />
                        </button>
                        {execCommittee.length > 1 ? (
                          <button
                            type="button"
                            onClick={() => handleDeleteExec(leader.id)}
                            aria-label={`${t.deleteBtn} ${leader.name}`}
                            className="min-h-[36px] min-w-[36px] flex items-center justify-center rounded-lg border border-[#E6E1D8] dark:border-slate-700 text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        ) : null}
                      </div>
                    ) : null}
                  </div>
                </article>
              );
            })}
          </div>
        ) : null}
      </section>

      {/* Roster List & Filters */}
      <div className="space-y-4">
        {/* Regional Hub Filter Chips */}
        <div
          role="tablist"
          aria-label={t.regionalHubLabel}
          className="flex flex-wrap items-center gap-2"
        >
          <button
            type="button"
            role="tab"
            aria-selected={hubFilter === 'all'}
            onClick={() => setHubFilter('all')}
            className={`min-h-[40px] px-3.5 py-1.5 rounded-xl text-xs font-bold transition-colors whitespace-nowrap ${
              hubFilter === 'all'
                ? 'bg-[#D4A72C] text-[#102542]'
                : 'bg-white dark:bg-[#102038] text-[#102542] dark:text-slate-200 border border-[#D4A72C]/55 hover:bg-[#D4A72C]/10'
            }`}
          >
            {t.allHubsLabel}
          </button>
          {hubs.map((hubName) => {
            const active = hubFilter.toLowerCase() === hubName.toLowerCase();
            return (
              <button
                key={hubName}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setHubFilter(hubName)}
                className={`min-h-[40px] px-3.5 py-1.5 rounded-xl text-xs font-semibold transition-colors whitespace-nowrap ${
                  active
                    ? 'bg-[#D4A72C] text-[#102542] font-bold'
                    : 'bg-white dark:bg-[#102038] text-[#102542] dark:text-slate-200 border border-[#D4A72C]/55 hover:bg-[#D4A72C]/10'
                }`}
              >
                {hubName}
              </button>
            );
          })}
        </div>

        {/* Functional Departments Filter Bar */}
        <div
          role="tablist"
          aria-label={t.departmentLabel}
          className="flex flex-wrap items-center gap-2"
        >
          <button
            type="button"
            role="tab"
            aria-selected={deptFilter === 'all'}
            onClick={() => setDeptFilter('all')}
            className={`min-h-[38px] px-3.5 py-1.5 rounded-xl text-xs font-bold transition-colors whitespace-nowrap ${
              deptFilter === 'all'
                ? 'bg-[#102542] text-white dark:bg-[#E5B942] dark:text-[#102542]'
                : 'bg-white dark:bg-[#102038] text-[#102542] dark:text-slate-200 border border-[#E6E1D8] dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800'
            }`}
          >
            {t.allDepartmentsLabel}
          </button>
          {FUNCTIONAL_DEPARTMENTS.map((dept) => {
            const active = deptFilter === dept;
            return (
              <button
                key={dept}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setDeptFilter(dept)}
                className={`min-h-[38px] px-3.5 py-1.5 rounded-xl text-xs font-semibold transition-colors whitespace-nowrap ${
                  active
                    ? 'bg-[#102542] text-white dark:bg-[#E5B942] dark:text-[#102542] font-bold'
                    : 'bg-white dark:bg-[#102038] text-[#102542] dark:text-slate-200 border border-[#E6E1D8] dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800'
                }`}
              >
                {dept}
              </button>
            );
          })}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
          <div className="relative sm:col-span-2 lg:col-span-2">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={t.searchMembersPlaceholder}
              className="w-full min-h-[44px] pl-10 pr-3.5 py-2 rounded-xl border border-[#E6E1D8] dark:border-slate-800 bg-white dark:bg-[#102038] text-sm text-[#102542] dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-[#D4A72C]"
            />
          </div>

          <select
            value={congFilter}
            onChange={(e) => setCongFilter(e.target.value)}
            aria-label={t.allCongregations}
            className="min-h-[44px] px-3 py-2 rounded-xl border border-[#E6E1D8] dark:border-slate-800 bg-white dark:bg-[#102038] text-xs font-medium text-[#102542] dark:text-slate-100"
          >
            <option value="all">{t.allCongregations}</option>
            {congregationOptions.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>

          <select
            value={roleFilter}
            onChange={(e) => setRoleFilter(e.target.value as MemberRole | 'all')}
            aria-label={t.allRoles}
            className="min-h-[44px] px-3 py-2 rounded-xl border border-[#E6E1D8] dark:border-slate-800 bg-white dark:bg-[#102038] text-xs font-medium text-[#102542] dark:text-slate-100"
          >
            <option value="all">{t.allRoles}</option>
            {MEMBER_ROLES.map((r) => (
              <option key={r} value={r}>
                {formatMemberRole(r, lang)}
              </option>
            ))}
          </select>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-600 dark:text-slate-400">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 font-mono-tabular">
            <span>
              {filteredMembers.length} / {members.length}
            </span>
            <span aria-hidden="true">·</span>
            <span className="text-emerald-700 dark:text-emerald-400 font-semibold">
              {verifiedCount} / {members.length} 31 Dec Verified
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setVerifiedOnly((prev) => !prev)}
              className={`min-h-[38px] px-3 py-1.5 rounded-xl font-semibold border transition-colors ${
                verifiedOnly
                  ? 'bg-[#102542] text-white border-[#102542] dark:bg-[#D4A72C] dark:text-[#102542] dark:border-[#D4A72C]'
                  : 'border-[#E6E1D8] dark:border-slate-800 bg-white dark:bg-[#102038] text-slate-700 dark:text-slate-300'
              }`}
            >
              {t.verifiedOnlyFilter}
            </button>

            <button
              type="button"
              onClick={() => setActiveOnly((prev) => !prev)}
              className={`min-h-[38px] px-3 py-1.5 rounded-xl font-semibold border transition-colors ${
                activeOnly
                  ? 'bg-[#102542] text-white border-[#102542] dark:bg-[#D4A72C] dark:text-[#102542] dark:border-[#D4A72C]'
                  : 'border-[#E6E1D8] dark:border-slate-800 bg-white dark:bg-[#102038] text-slate-700 dark:text-slate-300'
              }`}
            >
              {t.activeOnly}
            </button>
          </div>
        </div>

        {filteredMembers.length === 0 ? (
          <div className="rounded-2xl border border-[#E6E1D8] dark:border-slate-800 bg-white dark:bg-[#102038] p-8 text-center text-sm text-slate-600 dark:text-slate-300">
            {t.noMembersFound}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredMembers.map((member) => {
              const memberHub = member.hub || inferRegionalHub(member.congregation);
              const memberDepartment =
                member.department || inferDepartmentFromRole(member.role);
              const digits = normalizeWhatsAppDigits(member.phone);
              const waUrl = `https://wa.me/${digits}?text=${encodeURIComponent(
                `Mhoroi / Greetings ${member.fullName} (${memberHub} · ${member.congregation}), Varwi Vokunyengetera Media Team:`,
              )}`;
              const tierAmount = member.subscriptionTier === 'student_10' ? '$10' : '$20';

              return (
                <article
                  key={member.id}
                  className="rounded-2xl border border-[#E6E1D8] dark:border-slate-800 bg-white dark:bg-[#102038] p-5 flex flex-col justify-between gap-4"
                >
                  <div className="space-y-2">
                    <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs font-medium text-[#8C6A10] dark:text-[#E5B942]">
                      <span className="font-bold text-[#102542] dark:text-slate-100">
                        {memberDepartment}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span>{formatMemberRole(member.role, lang)}</span>
                      <span aria-hidden="true">·</span>
                      <span className="text-[#0F6E6E] dark:text-[#57B8B8] font-semibold">
                        {memberHub}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span className="text-[#102542] dark:text-slate-200 font-semibold">
                        {member.congregation}
                      </span>
                      {member.sex ? (
                        <>
                          <span aria-hidden="true">·</span>
                          <span className="font-mono-tabular text-slate-600 dark:text-slate-300">
                            {member.sex}
                          </span>
                        </>
                      ) : null}
                    </div>

                    <div>
                      <h3 className="text-lg font-bold text-[#102542] dark:text-slate-100">
                        {member.fullName}
                      </h3>
                      <p className="mt-0.5 text-xs font-mono-tabular text-slate-600 dark:text-slate-300">
                        {member.phone}
                      </p>
                    </div>

                    {(member.rHuru || member.mufundisiNameContact || member.chairpersonNameContact) ? (
                      <div className="text-xs text-slate-600 dark:text-slate-300 space-y-0.5 pt-1">
                        {member.rHuru ? (
                          <p>
                            <span className="font-semibold text-[#102542] dark:text-slate-200">
                              R/Huru:
                            </span>{' '}
                            {member.rHuru}
                          </p>
                        ) : null}
                        {member.mufundisiNameContact ? (
                          <p>
                            <span className="font-semibold text-[#102542] dark:text-slate-200">
                              Mufundisi:
                            </span>{' '}
                            {member.mufundisiNameContact}
                          </p>
                        ) : null}
                        {member.chairpersonNameContact ? (
                          <p>
                            <span className="font-semibold text-[#102542] dark:text-slate-200">
                              Chairperson:
                            </span>{' '}
                            {member.chairpersonNameContact}
                          </p>
                        ) : null}
                      </div>
                    ) : null}

                    {/* Clean Unboxed Verification & Standing Line */}
                    <div className="pt-2 border-t border-[#EFECE6] dark:border-slate-800/80 flex flex-wrap items-center gap-x-2 gap-y-1 text-[11px] font-medium text-slate-600 dark:text-slate-300">
                      <span
                        className={
                          member.verifiedDec2026
                            ? 'text-emerald-700 dark:text-emerald-400 font-semibold'
                            : 'text-amber-700 dark:text-amber-400 font-semibold'
                        }
                      >
                        {member.verifiedDec2026
                          ? t.statusVerified
                          : t.statusPendingVerification}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span>
                        Sub {tierAmount}: {member.subscriptionPaid2027 ? 'Paid' : 'Due 30 Jan'}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span>Uniform: {member.uniformReady ? 'Ready' : 'Pending'}</span>
                      <span aria-hidden="true">·</span>
                      <span>Utezo: {member.utezoBudgetUpToDate ? 'OK' : 'Pending'}</span>
                      <span aria-hidden="true">·</span>
                      <span>Pledge: {member.buildingPledgeStatus || 'Not Started'}</span>
                    </div>
                  </div>

                  <div className="pt-3 border-t border-[#EFECE6] dark:border-slate-800 space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <a
                        href={waUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex-1 inline-flex items-center justify-center gap-1.5 min-h-[44px] px-3 py-2 rounded-xl bg-[#102542] text-white dark:bg-[#D4A72C] dark:text-[#102542] text-xs font-semibold hover:opacity-90 transition-opacity whitespace-nowrap"
                      >
                        <MessageCircle className="w-4 h-4 shrink-0" />
                        <span>{t.whatsappMemberBtn}</span>
                      </a>

                      <button
                        type="button"
                        onClick={() => void handleCopyRegisterForHubLeader(member)}
                        aria-label={`${t.copyCardRegisterBtn} ${member.fullName}`}
                        className="inline-flex items-center justify-center gap-1 min-h-[44px] px-3 py-2 rounded-xl border border-[#D4A72C]/60 text-[#102542] dark:text-[#E5B942] text-xs font-semibold hover:bg-[#D4A72C]/10 whitespace-nowrap"
                      >
                        <ClipboardCopy className="w-3.5 h-3.5 shrink-0" />
                        <span>{t.copyCardRegisterBtn}</span>
                      </button>
                    </div>

                    <div className="flex items-center justify-between gap-2">
                      <span
                        className={`text-xs font-semibold ${
                          member.isActive
                            ? 'text-emerald-700 dark:text-emerald-400'
                            : 'text-slate-500 dark:text-slate-400'
                        }`}
                      >
                        {member.isActive ? t.activeStatus : t.inactiveStatus}
                      </span>

                      {isAdminUnlocked ? (
                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => void toggleStatus(member)}
                            aria-label={`Toggle active status for ${member.fullName}`}
                            className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-xl border border-[#E6E1D8] dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800"
                          >
                            {member.isActive ? (
                              <UserCheck className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                            ) : (
                              <UserX className="w-4 h-4 text-slate-400" />
                            )}
                          </button>

                          <button
                            type="button"
                            onClick={() => startEdit(member)}
                            aria-label={`${t.editBtn} ${member.fullName}`}
                            className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-xl border border-[#E6E1D8] dark:border-slate-700 text-[#102542] dark:text-[#E5B942] hover:bg-slate-50 dark:hover:bg-slate-800"
                          >
                            <Pencil className="w-4 h-4" />
                          </button>

                          <button
                            type="button"
                            onClick={() => void onDeleteMember(member.id)}
                            aria-label={`${t.deleteBtn} ${member.fullName}`}
                            className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-xl border border-[#E6E1D8] dark:border-slate-700 text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      ) : null}
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </div>

    {/* Pure-White A4 Print / Save as PDF Register View */}
    <section className="print-only space-y-5 text-slate-900 bg-white">
      <div className="flex items-center justify-between gap-4 border-b-2 border-slate-900 pb-3">
        <div className="flex items-center gap-3">
          <img
            src={normalizeAssetUrl(logoUrl)}
            alt="Varwi Vokunyengetera Logo"
            className="w-12 h-12 rounded-full object-cover border border-slate-400"
          />
          <div>
            <p className="text-[9.5pt] font-bold uppercase tracking-wider text-slate-700">
              Reformed Church in Zimbabwe (RCZ) · Varwi Vokunyengetera International
            </p>
            <h1 className="text-lg font-bold text-slate-900">
              31 Dec 2026 Continuous Verification Register &amp; 2027 Readiness Report
            </h1>
          </div>
        </div>
        <div className="text-right text-[8.5pt] text-slate-600">
          <p>Hub: {hubFilter === 'all' ? t.allHubsLabel : hubFilter}</p>
          <p>Dept: {deptFilter === 'all' ? t.allDepartmentsLabel : deptFilter}</p>
          <p>Printed: {new Date().toLocaleDateString('en-GB')}</p>
        </div>
      </div>

      <div className="grid grid-cols-3 gap-3 text-[9pt]">
        <div className="rounded border border-slate-300 p-2.5 bg-white">
          <p className="text-[8pt] font-bold uppercase text-slate-600">
            31 Dec 2026 Verified
          </p>
          <p className="text-base font-bold text-slate-900 mt-0.5">
            {benchmarkStats.verifiedCount} / {benchmarkStats.safeBenchmark} ({benchmarkStats.verifiedPct}%)
          </p>
        </div>
        <div className="rounded border border-slate-300 p-2.5 bg-white">
          <p className="text-[8pt] font-bold uppercase text-slate-600">
            2027 Subscriptions ($20/$10)
          </p>
          <p className="text-base font-bold text-slate-900 mt-0.5">
            {benchmarkStats.subPaidCount} / {members.length} Paid
          </p>
        </div>
        <div className="rounded border border-slate-300 p-2.5 bg-white">
          <p className="text-[8pt] font-bold uppercase text-slate-600">
            Official Uniforms Ready
          </p>
          <p className="text-base font-bold text-slate-900 mt-0.5">
            {benchmarkStats.uniformReadyCount} / {members.length} Ready
          </p>
        </div>
      </div>

      <div className="space-y-1.5">
        <h2 className="text-xs font-bold uppercase tracking-wider text-slate-800">
          Executive Committee (Komiti yeVarwi)
        </h2>
        <table className="print-table">
          <thead>
            <tr>
              <th>Role</th>
              <th>Name</th>
              <th>Regional Hub</th>
              <th>Phone / WhatsApp</th>
              <th>Portfolio / Election Note</th>
            </tr>
          </thead>
          <tbody>
            {execCommittee.map((leader) => (
              <tr key={leader.id} className="print-avoid-break">
                <td className="font-semibold">{leader.roleTitle}</td>
                <td>{leader.name}</td>
                <td>{leader.hub}</td>
                <td>{leader.phone}</td>
                <td>{leader.note || '—'}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="space-y-4">
        <h2 className="text-xs font-bold uppercase tracking-wider text-slate-800">
          Verified Member Register by Hub ({filteredMembers.length} listed)
        </h2>
        {membersByHubForPrint.map(([hubName, hubMembers]) => (
          <div key={hubName} className="space-y-1.5">
            <h3 className="text-[10pt] font-bold text-slate-900 border-b border-slate-300 pb-0.5">
              {hubName} ({hubMembers.length})
            </h3>
            <table className="print-table">
              <thead>
                <tr>
                  <th>#</th>
                  <th>Full Name</th>
                  <th>Congregation / R.Huru</th>
                  <th>Department &amp; Role</th>
                  <th>Phone</th>
                  <th>31 Dec Status</th>
                  <th>2027 Sub</th>
                  <th>Uniform</th>
                </tr>
              </thead>
              <tbody>
                {hubMembers.map((m, idx) => (
                  <tr key={m.id} className="print-avoid-break">
                    <td>{idx + 1}</td>
                    <td className="font-semibold">
                      {m.fullName} {m.sex ? `(${m.sex})` : ''}
                    </td>
                    <td>
                      <div>{m.congregation}</div>
                      {m.rHuru ? <div className="text-[8pt] text-slate-600">{m.rHuru}</div> : null}
                    </td>
                    <td>
                      <div>{m.department || inferDepartmentFromRole(m.role)}</div>
                      <div className="text-[8pt] text-slate-600">{m.role}</div>
                    </td>
                    <td>{m.phone}</td>
                    <td className="font-semibold">
                      {m.verifiedDec2026 ? 'Verified ✓' : 'Pending Verification'}
                    </td>
                    <td>
                      {m.subscriptionTier === 'student_10' ? '$10' : '$20'} ·{' '}
                      {m.subscriptionPaid2027 ? 'Paid' : 'Due'}
                    </td>
                    <td>{m.uniformReady ? 'Ready' : 'Pending'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ))}
      </div>
    </section>
    </>
  );
};
