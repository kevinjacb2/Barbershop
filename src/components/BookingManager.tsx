import React, { useMemo, useState } from 'react';
import {
  Search,
  Plus,
  Download,
  Pencil,
  Trash2,
  UserCheck,
  CheckCircle2,
  XCircle,
  RotateCcw,
  X,
  Save,
} from 'lucide-react';
import { formatTime12h, useShop } from '../context/ShopContext';
import { BookingRecord, BookingStatus } from '../types/barber';

interface BookingManagerProps {
  onToast: (msg: string) => void;
}

type DateView = 'today' | 'upcoming' | 'past' | 'all' | 'date';

const STATUS_LABELS: Record<BookingStatus, string> = {
  confirmed: 'Confirmed',
  'checked-in': 'Checked in',
  completed: 'Completed',
  cancelled: 'Cancelled',
};

const STATUS_STYLES: Record<BookingStatus, string> = {
  confirmed: 'border-amber-500/50 text-amber-300 bg-amber-500/10',
  'checked-in': 'border-sky-500/50 text-sky-300 bg-sky-500/10',
  completed: 'border-emerald-500/50 text-emerald-300 bg-emerald-500/10',
  cancelled: 'border-rose-500/50 text-rose-300 bg-rose-500/10',
};

function todayString(): string {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(
    d.getDate()
  ).padStart(2, '0')}`;
}

function formatDateHeading(dateStr: string): string {
  const [y, m, d] = dateStr.split('-').map(Number);
  const dt = new Date(y, (m || 1) - 1, d || 1);
  return dt.toLocaleDateString('en-AU', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
}

function csvCell(value: string | number): string {
  const s = String(value ?? '');
  return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
}

const inputCls =
  'w-full px-3 py-2 bg-[#121215] border border-zinc-700 text-xs font-mono-tabular text-zinc-100 focus:outline-none focus:border-amber-500';
const labelCls = 'block text-[11px] uppercase tracking-wider text-zinc-500 mb-1';

export const BookingManager: React.FC<BookingManagerProps> = ({ onToast }) => {
  const {
    bookings,
    barbers,
    services,
    createBooking,
    updateBooking,
    updateBookingStatus,
    deleteBooking,
    getAvailableSlotsForDate,
  } = useShop();

  const today = todayString();

  // Filters
  const [query, setQuery] = useState('');
  const [dateView, setDateView] = useState<DateView>('upcoming');
  const [specificDate, setSpecificDate] = useState(today);
  const [statusFilter, setStatusFilter] = useState<BookingStatus | 'all'>('all');
  const [barberFilter, setBarberFilter] = useState<string>('all');

  // Edit state
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editDraft, setEditDraft] = useState<{
    clientName: string;
    clientPhone: string;
    clientNotes: string;
    barberId: string;
    date: string;
    timeSlot: string;
  } | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  // New walk-in / phone booking state
  const [showNewForm, setShowNewForm] = useState(false);
  const [newName, setNewName] = useState('');
  const [newPhone, setNewPhone] = useState('');
  const [newNotes, setNewNotes] = useState('');
  const [newServiceIds, setNewServiceIds] = useState<string[]>([]);
  const [newBarberId, setNewBarberId] = useState<string>('any');
  const [newDate, setNewDate] = useState(today);
  const [newSlot, setNewSlot] = useState('');
  const [newError, setNewError] = useState('');

  // ---- Summary figures ----
  const stats = useMemo(() => {
    const live = bookings.filter((b) => b.status !== 'cancelled');
    return {
      today: live.filter((b) => b.date === today).length,
      upcoming: live.filter((b) => b.date >= today && b.status === 'confirmed').length,
      deposits: live.reduce((acc, b) => acc + b.depositPaidAud, 0),
      outstanding: live
        .filter((b) => b.status !== 'completed')
        .reduce((acc, b) => acc + b.balanceDueInShopAud, 0),
    };
  }, [bookings, today]);

  // ---- Filtered + grouped list ----
  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = bookings.filter((b) => {
      if (dateView === 'today' && b.date !== today) return false;
      if (dateView === 'upcoming' && b.date < today) return false;
      if (dateView === 'past' && b.date >= today) return false;
      if (dateView === 'date' && b.date !== specificDate) return false;
      if (statusFilter !== 'all' && b.status !== statusFilter) return false;
      if (barberFilter !== 'all' && b.barberId !== barberFilter) return false;
      if (q) {
        const hay = `${b.clientName} ${b.clientPhone} ${b.referenceCode} ${b.serviceNames.join(
          ' '
        )}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
    const newestFirst = dateView === 'past';
    list.sort((a, b) => {
      const ka = `${a.date} ${a.timeSlot}`;
      const kb = `${b.date} ${b.timeSlot}`;
      return newestFirst ? kb.localeCompare(ka) : ka.localeCompare(kb);
    });
    return list;
  }, [bookings, query, dateView, specificDate, statusFilter, barberFilter, today]);

  const grouped = useMemo(() => {
    const groups: { date: string; items: BookingRecord[] }[] = [];
    filtered.forEach((b) => {
      const last = groups[groups.length - 1];
      if (last && last.date === b.date) last.items.push(b);
      else groups.push({ date: b.date, items: [b] });
    });
    return groups;
  }, [filtered]);

  // ---- Slots for edit form (the booking being edited doesn't block itself) ----
  const editSlots = useMemo(() => {
    if (!editDraft || !editingId) return [];
    const original = bookings.find((b) => b.id === editingId);
    return getAvailableSlotsForDate(
      editDraft.date,
      editDraft.barberId,
      original?.totalDurationMinutes || 30,
      editingId
    ).map((s) => s.timeSlot);
  }, [editDraft, editingId, bookings, getAvailableSlotsForDate]);

  const newDuration = useMemo(
    () =>
      services
        .filter((s) => newServiceIds.includes(s.id))
        .reduce((acc, s) => acc + s.durationMinutes, 0) || 30,
    [services, newServiceIds]
  );

  const newSlots = useMemo(
    () => getAvailableSlotsForDate(newDate, newBarberId, newDuration),
    [newDate, newBarberId, newDuration, getAvailableSlotsForDate]
  );

  // ---- Actions ----
  const setStatus = (bk: BookingRecord, status: BookingStatus) => {
    updateBookingStatus(bk.id, status);
    onToast(`${bk.referenceCode} marked as ${STATUS_LABELS[status].toLowerCase()}.`);
  };

  const startEdit = (bk: BookingRecord) => {
    setEditingId(bk.id);
    setConfirmDeleteId(null);
    setEditDraft({
      clientName: bk.clientName,
      clientPhone: bk.clientPhone,
      clientNotes: bk.clientNotes || '',
      barberId: bk.barberId,
      date: bk.date,
      timeSlot: bk.timeSlot,
    });
  };

  const saveEdit = (bk: BookingRecord) => {
    if (!editDraft) return;
    if (!editDraft.clientName.trim()) {
      onToast('Client name cannot be empty.');
      return;
    }
    if (!editSlots.includes(editDraft.timeSlot)) {
      onToast('That time is not available. Pick another slot.');
      return;
    }
    const barber = barbers.find((b) => b.id === editDraft.barberId);
    updateBooking(bk.id, {
      clientName: editDraft.clientName.trim(),
      clientPhone: editDraft.clientPhone.trim(),
      clientNotes: editDraft.clientNotes.trim(),
      barberId: editDraft.barberId,
      barberName: barber ? barber.name : bk.barberName,
      wasAnyBarberSelected:
        editDraft.barberId === bk.barberId ? bk.wasAnyBarberSelected : false,
      date: editDraft.date,
      timeSlot: editDraft.timeSlot,
    });
    setEditingId(null);
    setEditDraft(null);
    onToast(`Saved changes to ${bk.referenceCode}.`);
  };

  const handleDelete = (bk: BookingRecord) => {
    deleteBooking(bk.id);
    setConfirmDeleteId(null);
    onToast(`Deleted ${bk.referenceCode}.`);
  };

  const resetNewForm = () => {
    setNewName('');
    setNewPhone('');
    setNewNotes('');
    setNewServiceIds([]);
    setNewBarberId('any');
    setNewDate(today);
    setNewSlot('');
    setNewError('');
  };

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim()) return setNewError('Add the client’s name.');
    if (newPhone.replace(/\D/g, '').length < 8)
      return setNewError('Add a valid contact number.');
    if (newServiceIds.length === 0) return setNewError('Pick at least one service.');
    const slot = newSlots.find((s) => s.timeSlot === newSlot);
    if (!slot) return setNewError('Pick an available time slot.');

    const chosen = services.filter((s) => newServiceIds.includes(s.id));
    const barberId = newBarberId === 'any' ? slot.availableBarberIds[0] : newBarberId;
    const barber = barbers.find((b) => b.id === barberId);
    if (!barber) return setNewError('No barber available for that slot.');

    const total = chosen.reduce((acc, s) => acc + s.priceAud, 0);
    const created = createBooking({
      clientName: newName.trim(),
      clientPhone: newPhone.trim(),
      clientNotes: newNotes.trim(),
      serviceIds: chosen.map((s) => s.id),
      serviceNames: chosen.map((s) => s.name),
      barberId: barber.id,
      barberName: barber.name,
      wasAnyBarberSelected: newBarberId === 'any',
      date: newDate,
      timeSlot: newSlot,
      totalDurationMinutes: chosen.reduce((acc, s) => acc + s.durationMinutes, 0),
      totalPriceAud: total,
      depositPaidAud: 0,
      balanceDueInShopAud: total,
      cardLast4: '----',
    });
    resetNewForm();
    setShowNewForm(false);
    onToast(`Added ${created.referenceCode} for ${created.clientName}.`);
  };

  const exportCsv = () => {
    const header = [
      'Reference',
      'Date',
      'Time',
      'Client',
      'Phone',
      'Barber',
      'Services',
      'Minutes',
      'Total AUD',
      'Deposit AUD',
      'Balance AUD',
      'Status',
      'Notes',
    ];
    const rows = filtered.map((b) => [
      b.referenceCode,
      b.date,
      b.timeSlot,
      b.clientName,
      b.clientPhone,
      b.barberName,
      b.serviceNames.join(' + '),
      b.totalDurationMinutes,
      b.totalPriceAud,
      b.depositPaidAud,
      b.balanceDueInShopAud,
      STATUS_LABELS[b.status],
      b.clientNotes || '',
    ]);
    const csv = [header, ...rows].map((r) => r.map(csvCell).join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `bookings-${today}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    onToast(`Exported ${rows.length} bookings.`);
  };

  const viewButtons: { key: DateView; label: string }[] = [
    { key: 'today', label: 'Today' },
    { key: 'upcoming', label: 'Upcoming' },
    { key: 'past', label: 'Past' },
    { key: 'all', label: 'All' },
    { key: 'date', label: 'Pick date' },
  ];

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h4 className="font-display text-lg font-bold text-zinc-50">Booking Management</h4>
        <div className="flex gap-2">
          <button
            type="button"
            onClick={exportCsv}
            className="px-3 py-2 text-xs font-mono-tabular text-zinc-300 border border-zinc-700 hover:border-zinc-500 flex items-center gap-1.5 cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            Export CSV
          </button>
          <button
            type="button"
            onClick={() => {
              setShowNewForm((v) => !v);
              setNewError('');
            }}
            className="px-3 py-2 text-xs font-semibold bg-amber-500 hover:bg-amber-400 text-zinc-950 flex items-center gap-1.5 cursor-pointer"
          >
            {showNewForm ? <X className="w-3.5 h-3.5" /> : <Plus className="w-3.5 h-3.5" />}
            {showNewForm ? 'Close' : 'Walk-in / Phone Booking'}
          </button>
        </div>
      </div>

      {/* Summary tiles */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        {[
          { label: 'Today', value: String(stats.today) },
          { label: 'Upcoming confirmed', value: String(stats.upcoming) },
          { label: 'Deposits held', value: `$${stats.deposits}` },
          { label: 'Balance to collect', value: `$${stats.outstanding}` },
        ].map((t) => (
          <div key={t.label} className="p-3 border border-zinc-800 bg-zinc-950">
            <div className="text-[11px] uppercase tracking-wider text-zinc-500">{t.label}</div>
            <div className="mt-1 text-xl font-mono-tabular font-bold text-zinc-50">
              {t.value}
            </div>
          </div>
        ))}
      </div>

      {/* New booking form */}
      {showNewForm && (
        <form
          onSubmit={handleCreate}
          className="p-4 border border-amber-500/40 bg-zinc-950 space-y-4"
        >
          <p className="text-xs text-zinc-400">
            For walk-ins and phone bookings. No deposit is taken, so the full price is due in
            the shop.
          </p>
          <div className="grid md:grid-cols-2 gap-3">
            <div>
              <label className={labelCls}>Client name</label>
              <input className={inputCls} value={newName} onChange={(e) => setNewName(e.target.value)} />
            </div>
            <div>
              <label className={labelCls}>Phone</label>
              <input className={inputCls} value={newPhone} onChange={(e) => setNewPhone(e.target.value)} />
            </div>
          </div>

          <div>
            <label className={labelCls}>Services</label>
            <div className="flex flex-wrap gap-2">
              {services
                .filter((s) => s.active)
                .map((s) => {
                  const on = newServiceIds.includes(s.id);
                  return (
                    <button
                      type="button"
                      key={s.id}
                      onClick={() =>
                        setNewServiceIds((prev) =>
                          on ? prev.filter((id) => id !== s.id) : [...prev, s.id]
                        )
                      }
                      className={`px-2.5 py-1.5 text-xs border cursor-pointer ${
                        on
                          ? 'border-amber-500 text-amber-300 bg-amber-500/10'
                          : 'border-zinc-700 text-zinc-400 hover:border-zinc-500'
                      }`}
                    >
                      {s.name} · ${s.priceAud}
                    </button>
                  );
                })}
            </div>
          </div>

          <div className="grid md:grid-cols-3 gap-3">
            <div>
              <label className={labelCls}>Barber</label>
              <select
                className={inputCls}
                value={newBarberId}
                onChange={(e) => {
                  setNewBarberId(e.target.value);
                  setNewSlot('');
                }}
              >
                <option value="any">Any available</option>
                {barbers
                  .filter((b) => b.active)
                  .map((b) => (
                    <option key={b.id} value={b.id}>
                      {b.name}
                    </option>
                  ))}
              </select>
            </div>
            <div>
              <label className={labelCls}>Date</label>
              <input
                type="date"
                className={inputCls}
                value={newDate}
                min={today}
                onChange={(e) => {
                  setNewDate(e.target.value);
                  setNewSlot('');
                }}
              />
            </div>
            <div>
              <label className={labelCls}>Time</label>
              <select className={inputCls} value={newSlot} onChange={(e) => setNewSlot(e.target.value)}>
                <option value="">
                  {newSlots.length ? 'Choose a time' : 'No open slots'}
                </option>
                {newSlots.map((s) => (
                  <option key={s.timeSlot} value={s.timeSlot}>
                    {formatTime12h(s.timeSlot)}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className={labelCls}>Notes (optional)</label>
            <input className={inputCls} value={newNotes} onChange={(e) => setNewNotes(e.target.value)} />
          </div>

          {newError && <p className="text-xs text-rose-400">{newError}</p>}

          <button
            type="submit"
            className="px-4 py-2 text-xs font-semibold bg-amber-500 hover:bg-amber-400 text-zinc-950 cursor-pointer"
          >
            Add booking
          </button>
        </form>
      )}

      {/* Filters */}
      <div className="space-y-3 p-3 border border-zinc-800 bg-zinc-950">
        <div className="flex flex-wrap gap-1.5">
          {viewButtons.map((v) => (
            <button
              key={v.key}
              type="button"
              onClick={() => setDateView(v.key)}
              className={`px-3 py-1.5 text-xs border cursor-pointer ${
                dateView === v.key
                  ? 'border-amber-500 text-amber-300 bg-amber-500/10'
                  : 'border-zinc-800 text-zinc-400 hover:text-zinc-200'
              }`}
            >
              {v.label}
            </button>
          ))}
          {dateView === 'date' && (
            <input
              type="date"
              value={specificDate}
              onChange={(e) => setSpecificDate(e.target.value)}
              className="px-2 py-1 bg-[#121215] border border-zinc-700 text-xs font-mono-tabular text-zinc-100"
            />
          )}
        </div>
        <div className="grid md:grid-cols-3 gap-2">
          <div className="relative">
            <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-zinc-500" />
            <input
              placeholder="Search name, phone, ref or service"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              className={`${inputCls} pl-8`}
            />
          </div>
          <select
            className={inputCls}
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as BookingStatus | 'all')}
          >
            <option value="all">All statuses</option>
            {(Object.keys(STATUS_LABELS) as BookingStatus[]).map((s) => (
              <option key={s} value={s}>
                {STATUS_LABELS[s]}
              </option>
            ))}
          </select>
          <select
            className={inputCls}
            value={barberFilter}
            onChange={(e) => setBarberFilter(e.target.value)}
          >
            <option value="all">All barbers</option>
            {barbers.map((b) => (
              <option key={b.id} value={b.id}>
                {b.name}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* List */}
      {grouped.length === 0 ? (
        <div className="p-8 border border-zinc-800 bg-zinc-950 text-center text-xs text-zinc-400">
          No bookings match these filters.
        </div>
      ) : (
        <div className="space-y-5">
          {grouped.map((g) => (
            <div key={g.date}>
              <div className="flex items-baseline justify-between mb-2">
                <h5 className="text-sm font-semibold text-zinc-200">
                  {formatDateHeading(g.date)}
                  {g.date === today && (
                    <span className="ml-2 text-[11px] text-amber-400 uppercase tracking-wider">
                      Today
                    </span>
                  )}
                </h5>
                <span className="text-[11px] font-mono-tabular text-zinc-500">
                  {g.items.length} booking{g.items.length === 1 ? '' : 's'}
                </span>
              </div>

              <div className="divide-y divide-zinc-800 border border-zinc-800 bg-zinc-950">
                {g.items.map((bk) => {
                  const isEditing = editingId === bk.id && editDraft;
                  return (
                    <div key={bk.id} className="p-4 space-y-3">
                      <div className="flex flex-col md:flex-row md:items-start justify-between gap-3">
                        <div className="space-y-1 min-w-0">
                          <div className="flex flex-wrap items-center gap-2 text-xs font-mono-tabular">
                            <span className="text-zinc-50 font-bold text-sm">
                              {formatTime12h(bk.timeSlot)}
                            </span>
                            <span className="text-amber-400">{bk.referenceCode}</span>
                            <span
                              className={`px-2 py-0.5 border text-[11px] ${STATUS_STYLES[bk.status]}`}
                            >
                              {STATUS_LABELS[bk.status]}
                            </span>
                            {bk.depositPaidAud === 0 && (
                              <span className="px-2 py-0.5 border border-zinc-700 text-[11px] text-zinc-400">
                                Walk-in / phone
                              </span>
                            )}
                          </div>
                          <p className="text-sm font-semibold text-zinc-100">
                            {bk.clientName} ·{' '}
                            <a
                              href={`tel:${bk.clientPhone.replace(/\s/g, '')}`}
                              className="font-mono-tabular text-zinc-300 hover:text-amber-300"
                            >
                              {bk.clientPhone}
                            </a>
                          </p>
                          <p className="text-xs text-zinc-400">
                            {bk.serviceNames.join(' + ')} ({bk.totalDurationMinutes} min) · with{' '}
                            {bk.barberName}
                          </p>
                          {bk.clientNotes && (
                            <p className="text-xs text-zinc-500 italic">“{bk.clientNotes}”</p>
                          )}
                        </div>

                        <div className="text-left md:text-right font-mono-tabular text-xs shrink-0">
                          <div className="text-zinc-300">Total ${bk.totalPriceAud}</div>
                          <div className="text-emerald-400">Deposit ${bk.depositPaidAud}</div>
                          <div className="text-zinc-400">
                            {bk.status === 'completed'
                              ? 'Balance paid'
                              : `Balance $${bk.balanceDueInShopAud}`}
                          </div>
                        </div>
                      </div>

                      {/* Actions */}
                      <div className="flex flex-wrap gap-2">
                        {bk.status === 'confirmed' && (
                          <ActionBtn icon={<UserCheck className="w-3.5 h-3.5" />} onClick={() => setStatus(bk, 'checked-in')}>
                            Check in
                          </ActionBtn>
                        )}
                        {(bk.status === 'confirmed' || bk.status === 'checked-in') && (
                          <ActionBtn icon={<CheckCircle2 className="w-3.5 h-3.5" />} onClick={() => setStatus(bk, 'completed')}>
                            Complete
                          </ActionBtn>
                        )}
                        {bk.status !== 'cancelled' && bk.status !== 'completed' && (
                          <ActionBtn
                            tone="danger"
                            icon={<XCircle className="w-3.5 h-3.5" />}
                            onClick={() => setStatus(bk, 'cancelled')}
                          >
                            Cancel
                          </ActionBtn>
                        )}
                        {(bk.status === 'cancelled' || bk.status === 'completed') && (
                          <ActionBtn icon={<RotateCcw className="w-3.5 h-3.5" />} onClick={() => setStatus(bk, 'confirmed')}>
                            Reopen
                          </ActionBtn>
                        )}
                        {bk.status !== 'completed' && !isEditing && (
                          <ActionBtn icon={<Pencil className="w-3.5 h-3.5" />} onClick={() => startEdit(bk)}>
                            Edit / reschedule
                          </ActionBtn>
                        )}
                        {confirmDeleteId === bk.id ? (
                          <>
                            <ActionBtn tone="danger" icon={<Trash2 className="w-3.5 h-3.5" />} onClick={() => handleDelete(bk)}>
                              Confirm delete
                            </ActionBtn>
                            <ActionBtn onClick={() => setConfirmDeleteId(null)}>Keep</ActionBtn>
                          </>
                        ) : (
                          <ActionBtn
                            tone="danger"
                            icon={<Trash2 className="w-3.5 h-3.5" />}
                            onClick={() => setConfirmDeleteId(bk.id)}
                          >
                            Delete
                          </ActionBtn>
                        )}
                      </div>

                      {/* Inline editor */}
                      {isEditing && editDraft && (
                        <div className="p-3 border border-zinc-700 bg-[#121215] space-y-3">
                          <div className="grid md:grid-cols-2 gap-3">
                            <div>
                              <label className={labelCls}>Client name</label>
                              <input
                                className={inputCls}
                                value={editDraft.clientName}
                                onChange={(e) => setEditDraft({ ...editDraft, clientName: e.target.value })}
                              />
                            </div>
                            <div>
                              <label className={labelCls}>Phone</label>
                              <input
                                className={inputCls}
                                value={editDraft.clientPhone}
                                onChange={(e) => setEditDraft({ ...editDraft, clientPhone: e.target.value })}
                              />
                            </div>
                          </div>
                          <div className="grid md:grid-cols-3 gap-3">
                            <div>
                              <label className={labelCls}>Barber</label>
                              <select
                                className={inputCls}
                                value={editDraft.barberId}
                                onChange={(e) =>
                                  setEditDraft({ ...editDraft, barberId: e.target.value, timeSlot: '' })
                                }
                              >
                                {barbers
                                  .filter((b) => b.active || b.id === bk.barberId)
                                  .map((b) => (
                                    <option key={b.id} value={b.id}>
                                      {b.name}
                                    </option>
                                  ))}
                              </select>
                            </div>
                            <div>
                              <label className={labelCls}>Date</label>
                              <input
                                type="date"
                                className={inputCls}
                                value={editDraft.date}
                                onChange={(e) =>
                                  setEditDraft({ ...editDraft, date: e.target.value, timeSlot: '' })
                                }
                              />
                            </div>
                            <div>
                              <label className={labelCls}>Time</label>
                              <select
                                className={inputCls}
                                value={editDraft.timeSlot}
                                onChange={(e) => setEditDraft({ ...editDraft, timeSlot: e.target.value })}
                              >
                                <option value="">
                                  {editSlots.length ? 'Choose a time' : 'No open slots'}
                                </option>
                                {editSlots.map((t) => (
                                  <option key={t} value={t}>
                                    {formatTime12h(t)}
                                  </option>
                                ))}
                              </select>
                            </div>
                          </div>
                          <div>
                            <label className={labelCls}>Notes</label>
                            <input
                              className={inputCls}
                              value={editDraft.clientNotes}
                              onChange={(e) => setEditDraft({ ...editDraft, clientNotes: e.target.value })}
                            />
                          </div>
                          <div className="flex gap-2">
                            <button
                              type="button"
                              onClick={() => saveEdit(bk)}
                              className="px-3 py-2 text-xs font-semibold bg-amber-500 hover:bg-amber-400 text-zinc-950 flex items-center gap-1.5 cursor-pointer"
                            >
                              <Save className="w-3.5 h-3.5" />
                              Save changes
                            </button>
                            <ActionBtn
                              onClick={() => {
                                setEditingId(null);
                                setEditDraft(null);
                              }}
                            >
                              Discard
                            </ActionBtn>
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

const ActionBtn: React.FC<{
  onClick: () => void;
  icon?: React.ReactNode;
  tone?: 'default' | 'danger';
  children: React.ReactNode;
}> = ({ onClick, icon, tone = 'default', children }) => (
  <button
    type="button"
    onClick={onClick}
    className={`px-2.5 py-1.5 text-xs border flex items-center gap-1.5 cursor-pointer transition-colors ${
      tone === 'danger'
        ? 'border-zinc-800 text-zinc-400 hover:text-rose-400 hover:border-rose-800'
        : 'border-zinc-800 text-zinc-300 hover:text-zinc-50 hover:border-zinc-600'
    }`}
  >
    {icon}
    {children}
  </button>
);
