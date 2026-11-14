import React, { useState } from 'react';
import {
  X,
  Lock,
  Clock,
  Users,
  DollarSign,
  Image as ImageIcon,
  Calendar,
  Plus,
  Trash2,
  RotateCcw,
  LogOut,
  Upload,
  Check,
} from 'lucide-react';
import { formatTime12h, useShop } from '../context/ShopContext';
import {
  BookingStatus,
  DayOfWeek,
  PortfolioCategory,
  ServiceCategory,
  ShopStatusMode,
} from '../types/barber';
import { CUT_SKIN_FADE_IMAGE } from '../data/initialData';

interface AdminModalProps {
  isOpen: boolean;
  onClose: () => void;
}

type AdminTab = 'status_hours' | 'barbers' | 'prices' | 'photos' | 'bookings';

const ALL_DAYS: DayOfWeek[] = [
  'Monday',
  'Tuesday',
  'Wednesday',
  'Thursday',
  'Friday',
  'Saturday',
  'Sunday',
];

export const AdminModal: React.FC<AdminModalProps> = ({ isOpen, onClose }) => {
  const {
    shopConfig,
    shopStatus,
    services,
    barbers,
    portfolio,
    bookings,
    isAdminAuthenticated,
    loginAdmin,
    logoutAdmin,
    updateShopStatusMode,
    updateFixedDeposit,
    updateTradingDay,
    updateService,
    addService,
    deleteService,
    updateBarber,
    addBarber,
    addPortfolioPhoto,
    deletePortfolioPhoto,
    updateBookingStatus,
    resetToFactoryDefaults,
  } = useShop();

  // Login state
  const [email, setEmail] = useState('admin@angeelako.com.au');
  const [password, setPassword] = useState('');
  const [loginError, setLoginError] = useState('');

  // Active tab
  const [activeTab, setActiveTab] = useState<AdminTab>('status_hours');
  const [toastMessage, setToastMessage] = useState('');

  // New Service state
  const [newSrvName, setNewSrvName] = useState('');
  const [newSrvCat, setNewSrvCat] =
    useState<Exclude<ServiceCategory, 'All'>>('Fades & Zero');
  const [newSrvPrice, setNewSrvPrice] = useState(35);
  const [newSrvDuration, setNewSrvDuration] = useState(30);
  const [newSrvDesc, setNewSrvDesc] = useState('');

  // New Barber state
  const [newBarberName, setNewBarberName] = useState('');
  const [newBarberRole, setNewBarberRole] = useState('Senior Barber');
  const [newBarberSpecialties, setNewBarberSpecialties] = useState(
    'Skin Fades, Line-Ups'
  );

  // New Portfolio Photo state
  const [photoTitle, setPhotoTitle] = useState('');
  const [photoCat, setPhotoCat] =
    useState<Exclude<PortfolioCategory, 'All Cuts'>>('Skin Fades');
  const [photoBarber, setPhotoBarber] = useState('Angeelako');
  const [photoService, setPhotoService] = useState('Skin Fade');
  const [photoDuration, setPhotoDuration] = useState('40 min');
  const [photoUrl, setPhotoUrl] = useState('');
  const [photoFeatured, setPhotoFeatured] = useState(false);

  if (!isOpen) return null;

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage('');
    }, 2800);
  };

  const handleLoginSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const ok = loginAdmin(email, password);
    if (!ok) {
      setLoginError(
        'Invalid credentials. Use admin@angeelako.com.au and passkey barber4103.'
      );
    } else {
      setLoginError('');
    }
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setPhotoUrl(reader.result);
        showToast('Photo loaded from device — click Add Photo to publish.');
      }
    };
    reader.readAsDataURL(file);
  };

  const handleAddService = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newSrvName.trim()) return;
    addService({
      name: newSrvName.trim(),
      category: newSrvCat,
      priceAud: Number(newSrvPrice) || 30,
      durationMinutes: Number(newSrvDuration) || 30,
      description:
        newSrvDesc.trim() ||
        'Precision studio grooming service at Shop 11/478 Ipswich Rd.',
      active: true,
    });
    setNewSrvName('');
    setNewSrvDesc('');
    showToast(`Added "${newSrvName}" to service menu.`);
  };

  const handleAddBarber = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newBarberName.trim()) return;
    addBarber({
      name: newBarberName.trim(),
      role: newBarberRole.trim() || 'Barber',
      experienceYears: 5,
      specialties: newBarberSpecialties
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean),
      bio: 'Precision barber at Angeelako Barber Shop Annerley.',
      avatarUrl: CUT_SKIN_FADE_IMAGE,
      workingDays: [
        'Monday',
        'Wednesday',
        'Thursday',
        'Friday',
        'Saturday',
      ],
      shiftStart: '09:00',
      shiftEnd: '18:00',
      active: true,
    });
    setNewBarberName('');
    showToast(`Added barber "${newBarberName}" to roster.`);
  };

  const handleAddPhoto = (e: React.FormEvent) => {
    e.preventDefault();
    if (!photoTitle.trim()) return;
    addPortfolioPhoto({
      title: photoTitle.trim(),
      category: photoCat,
      imageUrl: photoUrl.trim() || CUT_SKIN_FADE_IMAGE,
      barberName: photoBarber.trim() || 'Angeelako',
      serviceName: photoService.trim() || 'Skin Fade',
      durationLabel: photoDuration.trim() || '35 min',
      dateLabel: 'Just Added',
      featuredSpan: photoFeatured,
    });
    setPhotoTitle('');
    setPhotoUrl('');
    setPhotoFeatured(false);
    showToast('Published new haircut photo to portfolio.');
  };

  const toggleBarberWorkingDay = (
    barberId: string,
    currentDays: DayOfWeek[],
    day: DayOfWeek
  ) => {
    const exists = currentDays.includes(day);
    const updated = exists
      ? currentDays.filter((d) => d !== day)
      : [...currentDays, day];
    updateBarber(barberId, { workingDays: updated });
    showToast(`Updated ${day} shift roster.`);
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/85 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
      <div className="relative w-full max-w-5xl bg-[#121215] border border-zinc-700 my-8 overflow-hidden">
        {/* Top Admin Header */}
        <div className="flex items-center justify-between px-6 py-4 bg-[#09090B] border-b border-zinc-800">
          <div>
            <p className="text-xs font-mono-tabular text-amber-500">
              ANGEELAKO BARBER SHOP PTY LTD · STUDIO MANAGEMENT
            </p>
            <h2 className="font-display text-xl font-bold text-zinc-50">
              Barber Admin Console
            </h2>
          </div>

          <div className="flex items-center gap-3">
            {isAdminAuthenticated && (
              <>
                <button
                  type="button"
                  onClick={() => {
                    resetToFactoryDefaults();
                    showToast('Restored default shop hours, prices & photos.');
                  }}
                  className="px-3 py-1.5 text-xs font-mono-tabular text-zinc-400 hover:text-zinc-100 border border-zinc-800 hover:border-zinc-600 flex items-center gap-1.5 cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Reset Defaults</span>
                </button>
                <button
                  type="button"
                  onClick={logoutAdmin}
                  className="px-3 py-1.5 text-xs font-mono-tabular text-zinc-400 hover:text-rose-400 border border-zinc-800 hover:border-rose-800 flex items-center gap-1.5 cursor-pointer"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  <span>Sign Out</span>
                </button>
              </>
            )}

            <button
              type="button"
              onClick={onClose}
              className="p-2 text-zinc-400 hover:text-zinc-100 border border-zinc-800 hover:border-zinc-600 transition-colors cursor-pointer"
              aria-label="Close admin panel"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Toast Notification Banner */}
        {toastMessage && (
          <div className="px-6 py-2.5 bg-emerald-950/90 border-b border-emerald-500/40 text-emerald-300 text-xs font-mono-tabular flex items-center gap-2">
            <Check className="w-4 h-4 text-emerald-400 shrink-0" />
            <span>{toastMessage}</span>
          </div>
        )}

        {/* Unauthenticated Login Screen */}
        {!isAdminAuthenticated ? (
          <div className="p-8 sm:p-12 max-w-md mx-auto">
            <div className="flex items-center gap-2.5 text-amber-500 mb-3">
              <Lock className="w-5 h-5" />
              <span className="text-xs font-mono-tabular font-semibold">
                OWNER &amp; BARBER LOGIN
              </span>
            </div>
            <h3 className="font-display text-2xl font-bold text-zinc-50 mb-2">
              Sign In to Manage Shop
            </h3>
            <p className="text-xs text-zinc-400 mb-6 leading-relaxed">
              Update live shop Open/Closed status, weekly trading hours, barber
              rosters, cut prices, and portfolio photos.
            </p>

            {loginError && (
              <div className="mb-4 p-3 bg-rose-950/50 border border-rose-700 text-rose-200 text-xs">
                {loginError}
              </div>
            )}

            <form onSubmit={handleLoginSubmit} className="space-y-4">
              <div>
                <label className="block text-xs text-zinc-400 mb-1">
                  Barber Email / Username
                </label>
                <input
                  type="text"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-zinc-950 border border-zinc-700 text-sm text-zinc-100 focus:outline-none focus:border-amber-500"
                />
              </div>

              <div>
                <label className="block text-xs text-zinc-400 mb-1">
                  Studio Passkey
                </label>
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter barber4103"
                  className="w-full px-3.5 py-2.5 bg-zinc-950 border border-zinc-700 text-sm text-zinc-100 focus:outline-none focus:border-amber-500"
                />
              </div>

              <div className="flex items-center justify-between pt-2">
                <button
                  type="button"
                  onClick={() => {
                    setEmail('admin@angeelako.com.au');
                    setPassword('barber4103');
                    setLoginError('');
                  }}
                  className="text-xs font-mono-tabular text-amber-400 hover:text-amber-300 underline cursor-pointer"
                >
                  Auto-fill Barber Passkey
                </button>

                <button
                  type="submit"
                  className="px-6 py-2.5 bg-amber-500 hover:bg-amber-400 text-zinc-950 text-xs font-bold tracking-wide cursor-pointer"
                >
                  Unlock Admin Panel
                </button>
              </div>
            </form>
          </div>
        ) : (
          /* Authenticated Admin Workspace */
          <div>
            {/* Navigation Tabs */}
            <div className="flex flex-wrap border-b border-zinc-800 bg-zinc-950 px-6 gap-2">
              <button
                type="button"
                onClick={() => setActiveTab('status_hours')}
                className={`py-3.5 px-4 text-xs font-medium border-b-2 transition-colors flex items-center gap-2 whitespace-nowrap shrink-0 cursor-pointer ${
                  activeTab === 'status_hours'
                    ? 'border-amber-500 text-amber-400 font-semibold'
                    : 'border-transparent text-zinc-400 hover:text-zinc-200'
                }`}
              >
                <Clock className="w-4 h-4" />
                <span>Shop Status &amp; Hours</span>
              </button>

              <button
                type="button"
                onClick={() => setActiveTab('barbers')}
                className={`py-3.5 px-4 text-xs font-medium border-b-2 transition-colors flex items-center gap-2 whitespace-nowrap shrink-0 cursor-pointer ${
                  activeTab === 'barbers'
                    ? 'border-amber-500 text-amber-400 font-semibold'
                    : 'border-transparent text-zinc-400 hover:text-zinc-200'
                }`}
              >
                <Users className="w-4 h-4" />
                <span>Barber Schedules ({barbers.length})</span>
              </button>

              <button
                type="button"
                onClick={() => setActiveTab('prices')}
                className={`py-3.5 px-4 text-xs font-medium border-b-2 transition-colors flex items-center gap-2 whitespace-nowrap shrink-0 cursor-pointer ${
                  activeTab === 'prices'
                    ? 'border-amber-500 text-amber-400 font-semibold'
                    : 'border-transparent text-zinc-400 hover:text-zinc-200'
                }`}
              >
                <DollarSign className="w-4 h-4" />
                <span>Services &amp; Prices ({services.length})</span>
              </button>

              <button
                type="button"
                onClick={() => setActiveTab('photos')}
                className={`py-3.5 px-4 text-xs font-medium border-b-2 transition-colors flex items-center gap-2 whitespace-nowrap shrink-0 cursor-pointer ${
                  activeTab === 'photos'
                    ? 'border-amber-500 text-amber-400 font-semibold'
                    : 'border-transparent text-zinc-400 hover:text-zinc-200'
                }`}
              >
                <ImageIcon className="w-4 h-4" />
                <span>Portfolio Photos ({portfolio.length})</span>
              </button>

              <button
                type="button"
                onClick={() => setActiveTab('bookings')}
                className={`py-3.5 px-4 text-xs font-medium border-b-2 transition-colors flex items-center gap-2 whitespace-nowrap shrink-0 cursor-pointer ${
                  activeTab === 'bookings'
                    ? 'border-amber-500 text-amber-400 font-semibold'
                    : 'border-transparent text-zinc-400 hover:text-zinc-200'
                }`}
              >
                <Calendar className="w-4 h-4" />
                <span>Bookings &amp; Deposits ({bookings.length})</span>
              </button>
            </div>

            {/* Tab Content Body */}
            <div className="p-6 max-h-[72vh] overflow-y-auto space-y-8">
              {/* TAB 1: SHOP OPEN/CLOSED STATUS & WEEKLY TRADING HOURS */}
              {activeTab === 'status_hours' && (
                <div className="space-y-8">
                  {/* Live Shop Status Override */}
                  <div className="p-5 bg-zinc-950 border border-zinc-800 space-y-4">
                    <div className="flex flex-wrap items-center justify-between gap-4">
                      <div>
                        <h3 className="font-display text-lg font-bold text-zinc-50">
                          Live Shop Open / Closed Status
                        </h3>
                        <p className="text-xs text-zinc-400">
                          Let customers know immediately if the shop is currently
                          Open or Closed.
                        </p>
                      </div>
                      <div className="text-right font-mono-tabular">
                        <span className="text-xs text-zinc-400">
                          Current Storefront Banner:{' '}
                        </span>
                        <span
                          className={`text-sm font-bold ${
                            shopStatus.isOpen
                              ? 'text-emerald-400'
                              : 'text-amber-400'
                          }`}
                        >
                          {shopStatus.headlineLabel} · {shopStatus.detailLabel}
                        </span>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                      {(
                        [
                          {
                            mode: 'force_open',
                            title: 'Set Shop OPEN NOW',
                            desc: 'Shows "Open Now" across the site immediately',
                          },
                          {
                            mode: 'force_closed',
                            title: 'Set Shop CLOSED',
                            desc: 'Shows "Closed · Opens tomorrow 9 am"',
                          },
                          {
                            mode: 'auto',
                            title: 'Auto (Follow Weekly Hours)',
                            desc: 'Opens & closes automatically by Brisbane time',
                          },
                        ] as {
                          mode: ShopStatusMode;
                          title: string;
                          desc: string;
                        }[]
                      ).map((opt) => {
                        const isSelected = shopConfig.statusMode === opt.mode;
                        return (
                          <button
                            key={opt.mode}
                            type="button"
                            onClick={() => {
                              updateShopStatusMode(opt.mode);
                              showToast(`Shop status mode set to: ${opt.title}`);
                            }}
                            className={`p-4 text-left border transition-colors cursor-pointer ${
                              isSelected
                                ? 'border-amber-500 bg-amber-500/15'
                                : 'border-zinc-800 bg-[#121215] hover:border-zinc-700'
                            }`}
                          >
                            <p className="font-display text-base font-bold text-zinc-50">
                              {opt.title}
                            </p>
                            <p className="text-xs text-zinc-400 mt-1">
                              {opt.desc}
                            </p>
                          </button>
                        );
                      })}
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-3 border-t border-zinc-800">
                      <div className="md:col-span-2">
                        <label className="block text-xs text-zinc-400 mb-1">
                          Custom Storefront Notice / Announcement Banner
                        </label>
                        <input
                          type="text"
                          value={shopConfig.customStatusMessage}
                          onChange={(e) =>
                            updateShopStatusMode(
                              shopConfig.statusMode,
                              e.target.value
                            )
                          }
                          placeholder="e.g. Opens tomorrow 9 am · Walk-ins welcome"
                          className="w-full px-3.5 py-2 bg-[#121215] border border-zinc-700 text-sm text-zinc-100 focus:outline-none focus:border-amber-500"
                        />
                      </div>

                      <div>
                        <label className="block text-xs text-zinc-400 mb-1">
                          Online Booking Deposit ($ AUD)
                        </label>
                        <input
                          type="number"
                          min={5}
                          max={100}
                          value={shopConfig.fixedDepositAud}
                          onChange={(e) =>
                            updateFixedDeposit(Number(e.target.value))
                          }
                          className="w-full px-3.5 py-2 bg-[#121215] border border-zinc-700 text-sm font-mono-tabular text-zinc-100 focus:outline-none focus:border-amber-500"
                        />
                      </div>
                    </div>
                  </div>

                  {/* Weekly Trading Hours Table Editor */}
                  <div className="p-5 bg-zinc-950 border border-zinc-800 space-y-4">
                    <div>
                      <h3 className="font-display text-lg font-bold text-zinc-50">
                        Weekly Opening &amp; Closing Times
                      </h3>
                      <p className="text-xs text-zinc-400">
                        Adjust opening hours or mark days as Closed (Tuesday is
                        Closed by default).
                      </p>
                    </div>

                    <div className="divide-y divide-zinc-800">
                      {shopConfig.tradingHours.map((dayItem) => (
                        <div
                          key={dayItem.day}
                          className="py-3 flex flex-wrap items-center justify-between gap-4"
                        >
                          <div className="w-32 font-medium text-sm text-zinc-100">
                            {dayItem.day}
                          </div>

                          <label className="flex items-center gap-2 text-xs text-zinc-300 cursor-pointer">
                            <input
                              type="checkbox"
                              checked={!dayItem.isClosed}
                              onChange={(e) => {
                                updateTradingDay(dayItem.day, {
                                  isClosed: !e.target.checked,
                                });
                                showToast(`Updated ${dayItem.day} status.`);
                              }}
                              className="accent-amber-500"
                            />
                            <span>
                              {dayItem.isClosed ? 'Shop Closed' : 'Shop Open'}
                            </span>
                          </label>

                          {!dayItem.isClosed ? (
                            <div className="flex items-center gap-2 font-mono-tabular text-xs">
                              <input
                                type="time"
                                value={dayItem.openTime}
                                onChange={(e) =>
                                  updateTradingDay(dayItem.day, {
                                    openTime: e.target.value,
                                  })
                                }
                                className="px-2.5 py-1.5 bg-[#121215] border border-zinc-700 text-zinc-100"
                              />
                              <span className="text-zinc-500">to</span>
                              <input
                                type="time"
                                value={dayItem.closeTime}
                                onChange={(e) =>
                                  updateTradingDay(dayItem.day, {
                                    closeTime: e.target.value,
                                  })
                                }
                                className="px-2.5 py-1.5 bg-[#121215] border border-zinc-700 text-zinc-100"
                              />
                            </div>
                          ) : (
                            <span className="text-xs font-mono-tabular text-zinc-500">
                              Closed all day
                            </span>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {/* TAB 2: BARBER SCHEDULES & ROSTERS */}
              {activeTab === 'barbers' && (
                <div className="space-y-6">
                  <div className="grid grid-cols-1 gap-4">
                    {barbers.map((barber) => (
                      <div
                        key={barber.id}
                        className="p-5 bg-zinc-950 border border-zinc-800 space-y-4"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-4">
                          <div>
                            <h4 className="font-display text-lg font-bold text-zinc-50">
                              {barber.name}
                            </h4>
                            <p className="text-xs text-zinc-400">
                              {barber.role} · Specialties:{' '}
                              {barber.specialties.join(', ')}
                            </p>
                          </div>

                          <label className="flex items-center gap-2 text-xs font-mono-tabular cursor-pointer">
                            <input
                              type="checkbox"
                              checked={barber.active}
                              onChange={(e) => {
                                updateBarber(barber.id, {
                                  active: e.target.checked,
                                });
                                showToast(
                                  `${barber.name} roster status updated.`
                                );
                              }}
                              className="accent-amber-500"
                            />
                            <span
                              className={
                                barber.active
                                  ? 'text-emerald-400 font-semibold'
                                  : 'text-zinc-500'
                              }
                            >
                              {barber.active
                                ? 'Active for Online Bookings'
                                : 'Off Roster / On Leave'}
                            </span>
                          </label>
                        </div>

                        <div className="flex flex-wrap items-center gap-4 pt-3 border-t border-zinc-800 text-xs">
                          <div className="flex items-center gap-2 font-mono-tabular">
                            <span className="text-zinc-400">Shift Start:</span>
                            <input
                              type="time"
                              value={barber.shiftStart}
                              onChange={(e) =>
                                updateBarber(barber.id, {
                                  shiftStart: e.target.value,
                                })
                              }
                              className="px-2.5 py-1 bg-[#121215] border border-zinc-700 text-zinc-100"
                            />
                          </div>

                          <div className="flex items-center gap-2 font-mono-tabular">
                            <span className="text-zinc-400">Shift End:</span>
                            <input
                              type="time"
                              value={barber.shiftEnd}
                              onChange={(e) =>
                                updateBarber(barber.id, {
                                  shiftEnd: e.target.value,
                                })
                              }
                              className="px-2.5 py-1 bg-[#121215] border border-zinc-700 text-zinc-100"
                            />
                          </div>
                        </div>

                        <div>
                          <p className="text-xs text-zinc-400 mb-2">
                            Active Working Days (Click to toggle):
                          </p>
                          <div className="flex flex-wrap gap-1.5">
                            {ALL_DAYS.map((day) => {
                              const isWorking =
                                barber.workingDays.includes(day);
                              return (
                                <button
                                  key={day}
                                  type="button"
                                  onClick={() =>
                                    toggleBarberWorkingDay(
                                      barber.id,
                                      barber.workingDays,
                                      day
                                    )
                                  }
                                  className={`px-3 py-1.5 text-xs font-mono-tabular border transition-colors cursor-pointer ${
                                    isWorking
                                      ? 'border-amber-500 bg-amber-500 text-zinc-950 font-semibold'
                                      : 'border-zinc-800 bg-[#121215] text-zinc-500 hover:text-zinc-300'
                                  }`}
                                >
                                  {day.slice(0, 3)}
                                </button>
                              );
                            })}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* Add New Barber Form */}
                  <form
                    onSubmit={handleAddBarber}
                    className="p-5 bg-zinc-950 border border-zinc-800 space-y-4"
                  >
                    <h4 className="font-display text-base font-bold text-zinc-50 flex items-center gap-2">
                      <Plus className="w-4 h-4 text-amber-500" />
                      <span>Add Barber to Studio Roster</span>
                    </h4>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                      <input
                        type="text"
                        required
                        value={newBarberName}
                        onChange={(e) => setNewBarberName(e.target.value)}
                        placeholder="Barber Name (e.g. Sam R.)"
                        className="px-3 py-2 bg-[#121215] border border-zinc-700 text-xs text-zinc-100"
                      />
                      <input
                        type="text"
                        value={newBarberRole}
                        onChange={(e) => setNewBarberRole(e.target.value)}
                        placeholder="Title (e.g. Fade Specialist)"
                        className="px-3 py-2 bg-[#121215] border border-zinc-700 text-xs text-zinc-100"
                      />
                      <input
                        type="text"
                        value={newBarberSpecialties}
                        onChange={(e) =>
                          setNewBarberSpecialties(e.target.value)
                        }
                        placeholder="Specialties (comma-separated)"
                        className="px-3 py-2 bg-[#121215] border border-zinc-700 text-xs text-zinc-100"
                      />
                    </div>
                    <button
                      type="submit"
                      className="px-4 py-2 bg-amber-500 hover:bg-amber-400 text-zinc-950 text-xs font-bold cursor-pointer"
                    >
                      Add Barber to Roster
                    </button>
                  </form>
                </div>
              )}

              {/* TAB 3: SERVICES & PRICES */}
              {activeTab === 'prices' && (
                <div className="space-y-6">
                  <div className="divide-y divide-zinc-800 border border-zinc-800 bg-zinc-950">
                    {services.map((srv) => (
                      <div
                        key={srv.id}
                        className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                      >
                        <div className="space-y-1 flex-1">
                          <div className="flex items-center gap-2">
                            <span className="font-mono-tabular text-xs text-amber-500">
                              {srv.indexNumber}.
                            </span>
                            <input
                              type="text"
                              value={srv.name}
                              onChange={(e) =>
                                updateService(srv.id, { name: e.target.value })
                              }
                              className="px-2 py-1 bg-[#121215] border border-zinc-800 text-sm font-bold text-zinc-100"
                            />
                            <span className="text-xs text-zinc-500">
                              ({srv.category})
                            </span>
                          </div>
                          <input
                            type="text"
                            value={srv.description}
                            onChange={(e) =>
                              updateService(srv.id, {
                                description: e.target.value,
                              })
                            }
                            className="w-full px-2 py-1 bg-[#121215] border border-zinc-800 text-xs text-zinc-400"
                          />
                        </div>

                        <div className="flex items-center gap-3 shrink-0 font-mono-tabular text-xs">
                          <div>
                            <label className="block text-[10px] text-zinc-400">
                              Price ($ AUD)
                            </label>
                            <input
                              type="number"
                              min={5}
                              value={srv.priceAud}
                              onChange={(e) =>
                                updateService(srv.id, {
                                  priceAud: Number(e.target.value) || 0,
                                })
                              }
                              className="w-20 px-2.5 py-1.5 bg-[#121215] border border-zinc-700 text-zinc-100 font-bold"
                            />
                          </div>

                          <div>
                            <label className="block text-[10px] text-zinc-400">
                              Mins
                            </label>
                            <input
                              type="number"
                              min={10}
                              step={5}
                              value={srv.durationMinutes}
                              onChange={(e) =>
                                updateService(srv.id, {
                                  durationMinutes: Number(e.target.value) || 20,
                                })
                              }
                              className="w-16 px-2 py-1.5 bg-[#121215] border border-zinc-700 text-zinc-100"
                            />
                          </div>

                          <button
                            type="button"
                            onClick={() => {
                              deleteService(srv.id);
                              showToast(`Removed ${srv.name}.`);
                            }}
                            className="p-2 text-zinc-500 hover:text-rose-400 border border-zinc-800 hover:border-rose-800 mt-4 cursor-pointer"
                            title="Delete service"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* Add New Service Form */}
                  <form
                    onSubmit={handleAddService}
                    className="p-5 bg-zinc-950 border border-zinc-800 space-y-4"
                  >
                    <h4 className="font-display text-base font-bold text-zinc-50 flex items-center gap-2">
                      <Plus className="w-4 h-4 text-amber-500" />
                      <span>Add New Grooming Service</span>
                    </h4>
                    <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
                      <input
                        type="text"
                        required
                        value={newSrvName}
                        onChange={(e) => setNewSrvName(e.target.value)}
                        placeholder="Service Name (e.g. Burst Fade)"
                        className="px-3 py-2 bg-[#121215] border border-zinc-700 text-xs text-zinc-100"
                      />
                      <select
                        value={newSrvCat}
                        onChange={(e) =>
                          setNewSrvCat(
                            e.target.value as Exclude<ServiceCategory, 'All'>
                          )
                        }
                        className="px-3 py-2 bg-[#121215] border border-zinc-700 text-xs text-zinc-100"
                      >
                        <option value="Fades & Zero">Fades &amp; Zero</option>
                        <option value="Haircuts">Haircuts</option>
                        <option value="Beard & Shave">Beard &amp; Shave</option>
                        <option value="Senior & Kids">Senior &amp; Kids</option>
                        <option value="Colour">Colour</option>
                      </select>
                      <input
                        type="number"
                        value={newSrvPrice}
                        onChange={(e) => setNewSrvPrice(Number(e.target.value))}
                        placeholder="Price AUD"
                        className="px-3 py-2 bg-[#121215] border border-zinc-700 text-xs font-mono-tabular text-zinc-100"
                      />
                      <input
                        type="number"
                        value={newSrvDuration}
                        onChange={(e) =>
                          setNewSrvDuration(Number(e.target.value))
                        }
                        placeholder="Duration mins"
                        className="px-3 py-2 bg-[#121215] border border-zinc-700 text-xs font-mono-tabular text-zinc-100"
                      />
                    </div>
                    <input
                      type="text"
                      value={newSrvDesc}
                      onChange={(e) => setNewSrvDesc(e.target.value)}
                      placeholder="Short service description..."
                      className="w-full px-3 py-2 bg-[#121215] border border-zinc-700 text-xs text-zinc-100"
                    />
                    <button
                      type="submit"
                      className="px-4 py-2 bg-amber-500 hover:bg-amber-400 text-zinc-950 text-xs font-bold cursor-pointer"
                    >
                      Add Service to Price List
                    </button>
                  </form>
                </div>
              )}

              {/* TAB 4: PORTFOLIO PHOTOS */}
              {activeTab === 'photos' && (
                <div className="space-y-6">
                  {/* Upload / Add New Photo Form */}
                  <form
                    onSubmit={handleAddPhoto}
                    className="p-5 bg-zinc-950 border border-zinc-800 space-y-4"
                  >
                    <h4 className="font-display text-base font-bold text-zinc-50 flex items-center gap-2">
                      <Upload className="w-4 h-4 text-amber-500" />
                      <span>Upload Recent Haircut Photo to Lookbook</span>
                    </h4>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                      <input
                        type="text"
                        required
                        value={photoTitle}
                        onChange={(e) => setPhotoTitle(e.target.value)}
                        placeholder="Cut Title (e.g. High Drop Skin Fade)"
                        className="px-3 py-2 bg-[#121215] border border-zinc-700 text-xs text-zinc-100"
                      />

                      <select
                        value={photoCat}
                        onChange={(e) =>
                          setPhotoCat(
                            e.target.value as Exclude<
                              PortfolioCategory,
                              'All Cuts'
                            >
                          )
                        }
                        className="px-3 py-2 bg-[#121215] border border-zinc-700 text-xs text-zinc-100"
                      >
                        <option value="Skin Fades">Skin Fades</option>
                        <option value="Zero & Buzz">Zero &amp; Buzz</option>
                        <option value="Scissor & Classic">
                          Scissor &amp; Classic
                        </option>
                        <option value="Beard Work">Beard Work</option>
                      </select>

                      <input
                        type="text"
                        value={photoBarber}
                        onChange={(e) => setPhotoBarber(e.target.value)}
                        placeholder="Barber Credit (e.g. Angeelako)"
                        className="px-3 py-2 bg-[#121215] border border-zinc-700 text-xs text-zinc-100"
                      />
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 items-center">
                      <input
                        type="text"
                        value={photoService}
                        onChange={(e) => setPhotoService(e.target.value)}
                        placeholder="Service Name (e.g. Skin Fade)"
                        className="px-3 py-2 bg-[#121215] border border-zinc-700 text-xs text-zinc-100"
                      />

                      <input
                        type="text"
                        value={photoUrl}
                        onChange={(e) => setPhotoUrl(e.target.value)}
                        placeholder="Paste Image URL or upload file ->"
                        className="px-3 py-2 bg-[#121215] border border-zinc-700 text-xs text-zinc-100"
                      />

                      <label className="px-3 py-2 bg-[#121215] border border-zinc-700 hover:border-amber-500 text-xs text-zinc-200 flex items-center justify-center gap-2 cursor-pointer">
                        <Upload className="w-3.5 h-3.5 text-amber-500" />
                        <span>Choose Photo File</span>
                        <input
                          type="file"
                          accept="image/*"
                          onChange={handleFileUpload}
                          className="hidden"
                        />
                      </label>
                    </div>

                    <div className="flex items-center justify-between pt-2">
                      <label className="flex items-center gap-2 text-xs text-zinc-300 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={photoFeatured}
                          onChange={(e) => setPhotoFeatured(e.target.checked)}
                          className="accent-amber-500"
                        />
                        <span>Feature as wide 2-column Bento showcase card</span>
                      </label>

                      <button
                        type="submit"
                        className="px-5 py-2 bg-amber-500 hover:bg-amber-400 text-zinc-950 text-xs font-bold cursor-pointer"
                      >
                        Publish Photo to Portfolio
                      </button>
                    </div>
                  </form>

                  {/* Existing Portfolio Grid */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
                    {portfolio.map((item) => (
                      <div
                        key={item.id}
                        className="border border-zinc-800 bg-zinc-950 overflow-hidden flex flex-col justify-between"
                      >
                        <div className="aspect-[16/10] bg-black overflow-hidden">
                          <img
                            src={item.imageUrl}
                            alt={item.title}
                            referrerPolicy="no-referrer"
                            className="w-full h-full object-cover grayscale contrast-125"
                          />
                        </div>
                        <div className="p-3.5 flex items-center justify-between gap-2">
                          <div>
                            <p className="font-display text-sm font-bold text-zinc-100">
                              {item.title}
                            </p>
                            <p className="text-[11px] text-zinc-400">
                              {item.category} · {item.barberName}
                            </p>
                          </div>
                          <button
                            type="button"
                            onClick={() => {
                              deletePortfolioPhoto(item.id);
                              showToast(`Deleted "${item.title}".`);
                            }}
                            className="p-2 text-zinc-500 hover:text-rose-400 border border-zinc-800 hover:border-rose-800 cursor-pointer"
                            title="Delete photo"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* TAB 5: APPOINTMENTS & DEPOSITS LEDGER */}
              {activeTab === 'bookings' && (
                <div className="space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h4 className="font-display text-lg font-bold text-zinc-50">
                      Customer Bookings &amp; Online Deposit Ledger
                    </h4>
                    <p className="text-xs font-mono-tabular text-zinc-400">
                      Total Deposits Collected: $
                      {bookings
                        .filter((b) => b.status !== 'cancelled')
                        .reduce((acc, b) => acc + b.depositPaidAud, 0)}
                      .00 AUD
                    </p>
                  </div>

                  {bookings.length === 0 ? (
                    <div className="p-8 border border-zinc-800 bg-zinc-950 text-center text-xs text-zinc-400">
                      No customer appointments recorded yet.
                    </div>
                  ) : (
                    <div className="divide-y divide-zinc-800 border border-zinc-800 bg-zinc-950">
                      {bookings.map((bk) => (
                        <div
                          key={bk.id}
                          className="p-4 flex flex-col md:flex-row md:items-center justify-between gap-4"
                        >
                          <div className="space-y-1">
                            <div className="flex flex-wrap items-center gap-2 text-xs font-mono-tabular">
                              <span className="text-amber-400 font-bold">
                                {bk.referenceCode}
                              </span>
                              <span aria-hidden="true">·</span>
                              <span className="text-zinc-200 font-semibold">
                                {bk.date} at {formatTime12h(bk.timeSlot)}
                              </span>
                              <span aria-hidden="true">·</span>
                              <span className="text-zinc-400">
                                Barber: {bk.barberName}
                              </span>
                            </div>

                            <p className="text-sm font-semibold text-zinc-100">
                              {bk.clientName} ·{' '}
                              <span className="font-mono-tabular text-zinc-300">
                                {bk.clientPhone}
                              </span>
                            </p>

                            <p className="text-xs text-zinc-400">
                              Services: {bk.serviceNames.join(' + ')} (
                              {bk.totalDurationMinutes}m)
                              {bk.clientNotes ? ` · Note: "${bk.clientNotes}"` : ''}
                            </p>
                          </div>

                          <div className="flex flex-wrap items-center gap-3 shrink-0">
                            <div className="text-right font-mono-tabular text-xs">
                              <div className="text-emerald-400">
                                Deposit Paid: ${bk.depositPaidAud}
                              </div>
                              <div className="text-zinc-300">
                                Balance In-Shop: ${bk.balanceDueInShopAud}
                              </div>
                            </div>

                            <select
                              value={bk.status}
                              onChange={(e) => {
                                updateBookingStatus(
                                  bk.id,
                                  e.target.value as BookingStatus
                                );
                                showToast(
                                  `Updated ${bk.referenceCode} status to ${e.target.value}.`
                                );
                              }}
                              className="px-3 py-2 bg-[#121215] border border-zinc-700 text-xs font-mono-tabular text-zinc-100"
                            >
                              <option value="confirmed">Confirmed</option>
                              <option value="checked-in">Checked In</option>
                              <option value="completed">
                                Completed (Balance Paid)
                              </option>
                              <option value="cancelled">Cancelled</option>
                            </select>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
