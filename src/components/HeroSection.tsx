import React, { useState } from 'react';
import { Phone, MapPin, Clock, ArrowUpRight, ShieldCheck, Scissors } from 'lucide-react';
import { useShop } from '../context/ShopContext';
import { HERO_STUDIO_IMAGE } from '../data/initialData';

interface HeroSectionProps {
  onOpenBooking: (preselectedServiceId?: string) => void;
  onOpenAdmin: () => void;
}

export const HeroSection: React.FC<HeroSectionProps> = ({
  onOpenBooking,
  onOpenAdmin,
}) => {
  const { shopConfig, shopStatus, barbers } = useShop();
  const [imgFailed, setImgFailed] = useState(false);

  const activeBarberCount = barbers.filter((b) => b.active).length;

  return (
    <section id="top" className="border-b border-zinc-800 bg-[#09090B]">
      <div className="max-w-[1280px] mx-auto px-6 pt-10 pb-12 lg:py-16">
        {/* 2-Column Split with items-stretch */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-stretch">
          {/* Left Column: Typographic Hierarchy & Shop Identity */}
          <div className="lg:col-span-7 flex flex-col justify-between py-2">
            <div>
              {/* Unboxed Kicker Metadata */}
              <div className="flex flex-wrap items-center gap-2 text-xs font-mono-tabular text-zinc-400 mb-5">
                <span className="text-zinc-100 font-semibold">
                  {shopConfig.legalName}
                </span>
                <span aria-hidden="true">·</span>
                <span>{shopConfig.subtitle}</span>
                <span aria-hidden="true">·</span>
                <span>Annerley 4103</span>
              </div>

              {/* Dominant Headline */}
              <h1
                className="font-display font-bold text-zinc-50 tracking-tight leading-[1.03] mb-6 max-w-2xl"
                style={{
                  fontSize: 'clamp(2.5rem, 4.5vw, 4.25rem)',
                  textWrap: 'balance',
                }}
              >
                Sharp Skin Fades &amp; Precision Street Grooming on Ipswich Road.
              </h1>

              {/* Lead Copy */}
              <p className="text-zinc-300 text-base leading-relaxed max-w-[62ch] mb-8">
                Skip the Saturday morning walk-in queue. Lock in your chair online
                with a fixed{' '}
                <span className="text-zinc-50 font-mono-tabular font-semibold">
                  ${shopConfig.fixedDepositAud}.00 AUD
                </span>{' '}
                booking deposit and pay the remaining balance in-shop after your
                cut.
              </p>

              {/* Verified Shop Details Card (Unboxed Hairline Architecture) */}
              <div className="border border-zinc-800 bg-[#121215] p-5 mb-8">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
                  <div className="space-y-1.5">
                    <div className="flex items-center gap-2 text-zinc-400 text-xs">
                      <MapPin className="w-3.5 h-3.5 text-amber-500 shrink-0" />
                      <span>Studio Location</span>
                    </div>
                    <p className="text-zinc-100 font-medium">
                      {shopConfig.addressLine}, {shopConfig.suburbStatePostcode} ·{' '}
                      <span className="text-zinc-400 font-mono-tabular">
                        {shopConfig.distanceNote}
                      </span>
                    </p>
                  </div>

                  <div className="space-y-1.5">
                    <div className="flex items-center gap-2 text-zinc-400 text-xs">
                      <Phone className="w-3.5 h-3.5 text-amber-500 shrink-0" />
                      <span>Direct Studio Line</span>
                    </div>
                    <p className="font-mono-tabular text-zinc-100 font-semibold">
                      <a
                        href={`tel:${shopConfig.phone.replace(/\s+/g, '')}`}
                        className="hover:text-amber-400 transition-colors"
                      >
                        {shopConfig.phone}
                      </a>
                    </p>
                  </div>
                </div>

                <div className="mt-4 pt-4 border-t border-zinc-800/80 flex flex-wrap items-center justify-between gap-3 text-xs">
                  <div className="flex flex-wrap items-center gap-2">
                    <Clock className="w-3.5 h-3.5 text-amber-500 shrink-0" />
                    <span
                      className={
                        shopStatus.isOpen
                          ? 'text-emerald-400 font-semibold'
                          : 'text-amber-400 font-semibold'
                      }
                    >
                      {shopStatus.headlineLabel}
                    </span>
                    <span className="text-zinc-500" aria-hidden="true">
                      ·
                    </span>
                    <span className="text-zinc-200">{shopStatus.detailLabel}</span>
                    {shopStatus.customNotice && (
                      <>
                        <span className="text-zinc-500" aria-hidden="true">
                          ·
                        </span>
                        <span className="text-zinc-400">
                          {shopStatus.customNotice}
                        </span>
                      </>
                    )}
                  </div>

                  <a
                    href="#hours-location"
                    className="text-zinc-300 hover:text-amber-400 underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
                  >
                    More hours
                  </a>
                </div>
              </div>
            </div>

            {/* Primary CTA & Secondary Navigation */}
            <div className="flex flex-wrap items-center gap-4">
              <button
                type="button"
                onClick={() => onOpenBooking()}
                className="px-7 py-4 bg-amber-500 hover:bg-amber-400 text-zinc-950 font-semibold text-sm tracking-wide transition-colors flex items-center gap-2 whitespace-nowrap shrink-0 cursor-pointer"
              >
                <span>Book Chair Online (${shopConfig.fixedDepositAud} Deposit)</span>
                <ArrowUpRight className="w-4 h-4" />
              </button>

              <a
                href="#portfolio"
                className="px-6 py-4 border border-zinc-700 hover:border-zinc-400 text-zinc-100 text-sm font-medium transition-colors whitespace-nowrap shrink-0"
              >
                View Recent Haircuts
              </a>

              <button
                type="button"
                onClick={onOpenAdmin}
                className="px-4 py-4 text-xs font-mono-tabular text-zinc-400 hover:text-zinc-100 underline underline-offset-4 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                Barber Login
              </button>
            </div>
          </div>

          {/* Right Column: High-Contrast Studio Photography with Scrim & Fallback */}
          <div className="lg:col-span-5 flex">
            <div className="relative w-full min-h-[380px] lg:h-full border border-zinc-800 bg-[#121215] overflow-hidden flex flex-col justify-end">
              {!imgFailed ? (
                <img
                  src={HERO_STUDIO_IMAGE}
                  alt="Master barber executing a precision skin fade inside Angeelako Barber Shop studio"
                  referrerPolicy="no-referrer"
                  onError={() => setImgFailed(true)}
                  className="absolute inset-0 w-full h-full object-cover grayscale contrast-125"
                />
              ) : (
                <div className="absolute inset-0 bg-gradient-to-br from-zinc-900 via-zinc-950 to-black flex flex-col items-center justify-center p-8 text-center">
                  <Scissors className="w-12 h-12 text-amber-500 mb-3" />
                  <p className="font-display text-xl text-zinc-100">
                    ANGEELAKO BARBER SHOP STUDIO
                  </p>
                  <p className="text-xs text-zinc-400 mt-1">
                    Shop 11/478 Ipswich Rd, Annerley QLD 4103
                  </p>
                </div>
              )}

              {/* Measured Contrast Scrim */}
              <div className="relative z-10 bg-gradient-to-t from-black/90 via-black/60 to-transparent p-6 pt-20">
                <div className="flex items-center justify-between gap-4 border-t border-zinc-700/80 pt-4">
                  <div>
                    <p className="text-xs font-mono-tabular text-amber-400">
                      SHOP 11 / 478 IPSWICH RD
                    </p>
                    <p className="text-sm font-medium text-zinc-100 mt-0.5">
                      Walk-ins welcome · Priority given to confirmed online deposits
                    </p>
                  </div>
                  <span className="font-mono-tabular text-xs text-zinc-300 shrink-0">
                    QLD 4103
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Full-Width 4-Column Studio Strip Below Hero Split */}
        <div className="mt-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 border border-zinc-800 bg-[#121215] divide-y sm:divide-y-0 sm:divide-x divide-zinc-800">
          <div className="p-5">
            <p className="text-xs text-zinc-400 mb-1">Live Shop Status</p>
            <p className="font-display text-xl text-zinc-50 tracking-wide">
              {shopStatus.headlineLabel} · {shopStatus.detailLabel}
            </p>
          </div>

          <div className="p-5">
            <p className="text-xs text-zinc-400 mb-1">Online Booking Policy</p>
            <p className="font-mono-tabular text-lg font-semibold text-zinc-50">
              ${shopConfig.fixedDepositAud}.00 AUD Deposit · Balance In-Shop
            </p>
          </div>

          <div className="p-5">
            <p className="text-xs text-zinc-400 mb-1">Active Barber Roster</p>
            <p className="font-mono-tabular text-lg font-semibold text-zinc-50">
              {activeBarberCount} Barbers · Individual &amp; &ldquo;Any&rdquo; Slots
            </p>
          </div>

          <div className="p-5 flex items-center justify-between gap-4">
            <div>
              <p className="text-xs text-zinc-400 mb-1">Annerley Studio Pricing</p>
              <p className="font-mono-tabular text-lg font-semibold text-zinc-50">
                Cuts $25 – $40 AUD
              </p>
            </div>
            <ShieldCheck className="w-5 h-5 text-amber-500 shrink-0" />
          </div>
        </div>
      </div>
    </section>
  );
};
