import React, { useMemo, useState } from 'react';
import {
  Check,
  ClipboardPaste,
  MessageCircle,
  Pencil,
  Plus,
  Search,
  Trash2,
  UserCheck,
  UserX,
} from 'lucide-react';
import { formatMemberRole, type Dictionary } from '../i18n';
import {
  CONGREGATION_PRESETS,
  inferRegionalHub,
  MEMBER_ROLES,
  type Language,
  type MemberProfile,
  type MemberRole,
} from '../types';

interface Props {
  lang: Language;
  t: Dictionary;
  members: MemberProfile[];
  hubs: string[];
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

function parseBulkLines(text: string): Array<Omit<MemberProfile, 'id' | 'authorId'>> {
  const lines = text
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);

  const parsed: Array<Omit<MemberProfile, 'id' | 'authorId'>> = [];
  for (const line of lines) {
    const parts = line.includes('|')
      ? line.split('|').map((p) => p.trim())
      : line.split(',').map((p) => p.trim());
    if (parts.length < 2) continue;

    const fullName = parts[0];
    const congregation = parts[1] || 'Harare';
    const role = parts[2] ? matchRole(parts[2]) : 'Vocalist';
    const phone = parts[3] || '+263 77 000 0000';
    const isActive =
      parts[4] !== undefined ? !/inactive|no|false|0/i.test(parts[4]) : true;

    if (fullName.length >= 2) {
      parsed.push({
        fullName,
        hub: inferRegionalHub(congregation),
        congregation,
        role,
        phone,
        isActive,
      });
    }
  }
  return parsed;
}

export const MembersDirectoryView: React.FC<Props> = ({
  lang,
  t,
  members,
  hubs,
  onAddMember,
  onBulkAddMembers,
  onUpdateMember,
  onDeleteMember,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [hubFilter, setHubFilter] = useState<string>('all');
  const [congFilter, setCongFilter] = useState<string>('all');
  const [roleFilter, setRoleFilter] = useState<MemberRole | 'all'>('all');
  const [activeOnly, setActiveOnly] = useState(false);

  // Form state
  const [editingId, setEditingId] = useState<string | null>(null);
  const [fullName, setFullName] = useState('');
  const [hub, setHub] = useState<string>(hubs[0] || 'Masvingo Hub');
  const [congregation, setCongregation] = useState('Harare');
  const [role, setRole] = useState<MemberRole>('Vocalist');
  const [phone, setPhone] = useState('');
  const [isActive, setIsActive] = useState(true);

  // Bulk Paste state
  const [showBulk, setShowBulk] = useState(false);
  const [bulkText, setBulkText] = useState('');
  const [toast, setToast] = useState('');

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
      if (activeOnly && !m.isActive) return false;
      if (hubFilter !== 'all' && mHub.toLowerCase() !== hubFilter.toLowerCase()) {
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
        m.congregation.toLowerCase().includes(q) ||
        m.role.toLowerCase().includes(q) ||
        m.phone.toLowerCase().includes(q)
      );
    });
  }, [members, searchQuery, hubFilter, congFilter, roleFilter, activeOnly]);

  const parsedBulkPreview = useMemo(() => parseBulkLines(bulkText), [bulkText]);

  const flashToast = (msg: string) => {
    setToast(msg);
    window.setTimeout(() => setToast(''), 2600);
  };

  const resetForm = () => {
    setEditingId(null);
    setFullName('');
    setHub(hubs[0] || 'Masvingo Hub');
    setCongregation('Harare');
    setRole('Vocalist');
    setPhone('');
    setIsActive(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (fullName.trim().length < 2 || phone.trim().length < 5) return;
    const payload = {
      fullName: fullName.trim(),
      hub: hub || inferRegionalHub(congregation),
      congregation: congregation.trim() || 'Harare',
      role,
      phone: phone.trim(),
      isActive,
    };

    if (editingId) {
      await onUpdateMember(editingId, payload);
    } else {
      await onAddMember(payload);
    }
    resetForm();
    flashToast(t.savedToast);
  };

  const handleBulkImport = async () => {
    if (parsedBulkPreview.length === 0) return;
    await onBulkAddMembers(parsedBulkPreview);
    setBulkText('');
    setShowBulk(false);
    flashToast(`${parsedBulkPreview.length} · ${t.savedToast}`);
  };

  const startEdit = (m: MemberProfile) => {
    setEditingId(m.id);
    setFullName(m.fullName);
    setHub(m.hub || inferRegionalHub(m.congregation));
    setCongregation(m.congregation);
    setRole(m.role);
    setPhone(m.phone);
    setIsActive(m.isActive);
  };

  const toggleStatus = async (m: MemberProfile) => {
    await onUpdateMember(m.id, {
      fullName: m.fullName,
      hub: m.hub || inferRegionalHub(m.congregation),
      congregation: m.congregation,
      role: m.role,
      phone: m.phone,
      isActive: !m.isActive,
    });
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h2 className="text-2xl sm:text-3xl font-bold text-[#102542] dark:text-slate-100">
            {t.membersHeading}
          </h2>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
            {t.membersSubheading}
          </p>
        </div>

        <button
          type="button"
          onClick={() => setShowBulk((prev) => !prev)}
          className="inline-flex items-center justify-center gap-2 min-h-[44px] px-4 py-2 rounded-xl border border-[#E6E1D8] dark:border-slate-800 bg-white dark:bg-[#102038] text-xs font-semibold text-[#102542] dark:text-slate-100 hover:bg-slate-50 dark:hover:bg-slate-800 self-start sm:self-auto whitespace-nowrap"
        >
          <ClipboardPaste className="w-4 h-4 text-[#D4A72C]" />
          <span>{t.bulkAddToggle}</span>
        </button>
      </div>

      {toast ? (
        <div className="rounded-xl border border-emerald-200 dark:border-emerald-800 bg-emerald-50 dark:bg-emerald-950/50 px-4 py-3 text-xs font-semibold text-emerald-800 dark:text-emerald-200 flex items-center gap-2">
          <Check className="w-4 h-4 shrink-0" />
          <span>{toast}</span>
        </div>
      ) : null}

      {/* Bulk Paste / Add Panel */}
      {showBulk ? (
        <div className="rounded-2xl border border-[#E6E1D8] dark:border-slate-800 bg-white dark:bg-[#102038] p-5 sm:p-6 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <h3 className="text-base font-bold text-[#102542] dark:text-slate-100">
              {t.bulkAddTitle}
            </h3>
            <span className="text-xs font-mono-tabular text-slate-500 dark:text-slate-400">
              {parsedBulkPreview.length} ready
            </span>
          </div>
          <p className="text-xs text-slate-600 dark:text-slate-300">{t.bulkAddHelp}</p>
          <textarea
            rows={4}
            value={bulkText}
            onChange={(e) => setBulkText(e.target.value)}
            placeholder={t.bulkAddPlaceholder}
            className="w-full px-3.5 py-2.5 rounded-xl border border-[#E6E1D8] dark:border-slate-700 bg-[#FAF8F5] dark:bg-[#091322] text-sm text-[#102542] dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-[#D4A72C]"
          />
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

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Add / Edit Single Member Form */}
        <form
          onSubmit={(e) => void handleSubmit(e)}
          className="lg:col-span-4 rounded-2xl border border-[#E6E1D8] dark:border-slate-800 bg-white dark:bg-[#102038] p-5 sm:p-6 space-y-3.5"
        >
          <div className="flex items-center justify-between gap-2">
            <h3 className="text-base font-bold text-[#102542] dark:text-slate-100">
              {editingId ? t.editMemberTitle : t.addMemberTitle}
            </h3>
            {editingId ? (
              <button
                type="button"
                onClick={resetForm}
                className="text-xs font-semibold text-slate-500 hover:text-[#102542] dark:hover:text-white"
              >
                {t.adminCancelEdit}
              </button>
            ) : null}
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
              {t.fullNameLabel}
            </label>
            <input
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

          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
              {t.regionalHubLabel}
            </label>
            <select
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

          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
              {t.congregationLabel}
            </label>
            <input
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

          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
              {t.roleLabel}
            </label>
            <select
              value={role}
              onChange={(e) => setRole(e.target.value as MemberRole)}
              className="w-full min-h-[44px] px-3.5 py-2 rounded-xl border border-[#E6E1D8] dark:border-slate-700 bg-[#FAF8F5] dark:bg-[#091322] text-sm text-[#102542] dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-[#D4A72C]"
            >
              {MEMBER_ROLES.map((r) => (
                <option key={r} value={r}>
                  {formatMemberRole(r, lang)}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
              {t.phoneLabel}
            </label>
            <input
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

          <div className="flex items-center justify-between pt-1">
            <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">
              {isActive ? t.activeStatus : t.inactiveStatus}
            </span>
            <button
              type="button"
              onClick={() => setIsActive((prev) => !prev)}
              className={`min-h-[38px] px-3.5 py-1.5 rounded-xl text-xs font-semibold border transition-colors ${
                isActive
                  ? 'border-emerald-300 bg-emerald-50 text-emerald-800 dark:border-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-300'
                  : 'border-[#E6E1D8] bg-slate-100 text-slate-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300'
              }`}
            >
              {isActive ? t.activeStatus : t.inactiveStatus}
            </button>
          </div>

          <button
            type="submit"
            className="w-full inline-flex items-center justify-center gap-2 min-h-[48px] px-5 py-3 rounded-xl bg-[#D4A72C] text-[#102542] text-sm font-bold hover:bg-[#e0b43b] transition-colors"
          >
            <Plus className="w-4 h-4" />
            <span>{editingId ? t.saveChanges : t.addMemberBtn}</span>
          </button>
        </form>

        {/* Roster List & Filters */}
        <div className="lg:col-span-8 space-y-4">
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

          <div className="flex items-center justify-between gap-2 text-xs text-slate-600 dark:text-slate-400">
            <span className="font-mono-tabular">
              {filteredMembers.length} / {members.length}
            </span>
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

          {filteredMembers.length === 0 ? (
            <div className="rounded-2xl border border-[#E6E1D8] dark:border-slate-800 bg-white dark:bg-[#102038] p-8 text-center text-sm text-slate-600 dark:text-slate-300">
              {t.noMembersFound}
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {filteredMembers.map((member) => {
                const memberHub = member.hub || inferRegionalHub(member.congregation);
                const digits = normalizeWhatsAppDigits(member.phone);
                const waUrl = `https://wa.me/${digits}?text=${encodeURIComponent(
                  `Mhoroi / Greetings ${member.fullName} (${memberHub} · ${member.congregation}), Varwi Vokunyengetera Media Team:`,
                )}`;

                return (
                  <article
                    key={member.id}
                    className="rounded-2xl border border-[#E6E1D8] dark:border-slate-800 bg-white dark:bg-[#102038] p-5 flex flex-col justify-between gap-4"
                  >
                    <div>
                      <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs font-medium text-[#8C6A10] dark:text-[#E5B942]">
                        <span>{formatMemberRole(member.role, lang)}</span>
                        <span aria-hidden="true">·</span>
                        <span className="text-[#0F6E6E] dark:text-[#57B8B8] font-semibold">
                          {memberHub}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span className="text-[#102542] dark:text-slate-200 font-semibold">
                          {member.congregation}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span
                          className={
                            member.isActive
                              ? 'text-emerald-700 dark:text-emerald-400'
                              : 'text-slate-500 dark:text-slate-400'
                          }
                        >
                          {member.isActive ? t.activeStatus : t.inactiveStatus}
                        </span>
                      </div>

                      <h3 className="mt-1.5 text-lg font-bold text-[#102542] dark:text-slate-100">
                        {member.fullName}
                      </h3>

                      <p className="mt-1 text-xs font-mono-tabular text-slate-600 dark:text-slate-300">
                        {member.phone}
                      </p>
                    </div>

                    <div className="pt-3 border-t border-[#EFECE6] dark:border-slate-800 flex items-center justify-between gap-2">
                      <a
                        href={waUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex-1 inline-flex items-center justify-center gap-1.5 min-h-[44px] px-3.5 py-2 rounded-xl bg-[#102542] text-white dark:bg-[#D4A72C] dark:text-[#102542] text-xs font-semibold hover:opacity-90 transition-opacity whitespace-nowrap"
                      >
                        <MessageCircle className="w-4 h-4 shrink-0" />
                        <span>{t.whatsappMemberBtn}</span>
                      </a>

                      <button
                        type="button"
                        onClick={() => void toggleStatus(member)}
                        aria-label={`Toggle active status for ${member.fullName}`}
                        className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl border border-[#E6E1D8] dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800"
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
                        className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl border border-[#E6E1D8] dark:border-slate-700 text-[#102542] dark:text-[#E5B942] hover:bg-slate-50 dark:hover:bg-slate-800"
                      >
                        <Pencil className="w-4 h-4" />
                      </button>

                      <button
                        type="button"
                        onClick={() => void onDeleteMember(member.id)}
                        aria-label={`${t.deleteBtn} ${member.fullName}`}
                        className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl border border-[#E6E1D8] dark:border-slate-700 text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
