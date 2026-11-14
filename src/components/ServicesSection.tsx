import React, { useState } from 'react';
import { ArrowRight } from 'lucide-react';
import { useShop } from '../context/ShopContext';
import { ServiceCategory } from '../types/barber';

interface ServicesSectionProps {
  onSelectServiceForBooking: (serviceId: string) => void;
}

const CATEGORIES: ServiceCategory[] = [
  'All',
  'Fades & Zero',
  'Haircuts',
  'Beard & Shave',
  'Senior & Kids',
  'Colour',
];

export const ServicesSection: React.FC<ServicesSectionProps> = ({
  onSelectServiceForBooking,
}) => {
  const { services, shopConfig } = useShop();
  const [selectedCategory, setSelectedCategory] = useState<ServiceCategory>('All');

  const activeServices = services.filter((s) => s.active);
  const filteredServices =
    selectedCategory === 'All'
      ? activeServices
      : activeServices.filter((s) => s.category === selectedCategory);

  return (
    <section id="services" className="py-16 lg:py-24 border-b border-zinc-800 bg-[#09090B]">
      <div className="max-w-[1280px] mx-auto px-6">
        {/* Section Header */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-10">
          <div>
            <div className="flex items-center gap-2 text-xs font-mono-tabular text-zinc-400 mb-2">
              <span>Service Menu &amp; Rates</span>
              <span aria-hidden="true">·</span>
              <span>All prices in AUD</span>
              <span aria-hidden="true">·</span>
              <span>${shopConfig.fixedDepositAud} online deposit locks your slot</span>
            </div>
            <h2
              className="font-display text-3xl sm:text-4xl font-bold text-zinc-50 tracking-tight"
              style={{ textWrap: 'balance' }}
            >
              Precision Cuts, Skin Fades &amp; Straight-Razor Work
            </h2>
          </div>

          {/* Interactive Filter Controls (Buttons with click handlers) */}
          <div className="flex flex-wrap items-center gap-1.5 p-1.5 bg-[#121215] border border-zinc-800">
            {CATEGORIES.map((cat) => {
              const isSelected = selectedCategory === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setSelectedCategory(cat)}
                  className={`px-3.5 py-2 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    isSelected
                      ? 'bg-amber-500 text-zinc-950 font-semibold'
                      : 'text-zinc-400 hover:text-zinc-100'
                  }`}
                >
                  {cat}
                </button>
              );
            })}
          </div>
        </div>

        {/* Editorial Numbered Service List */}
        {filteredServices.length === 0 ? (
          <div className="border border-zinc-800 bg-[#121215] p-10 text-center">
            <p className="text-zinc-300 text-sm">
              No active services in this category right now.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 border-t border-l border-zinc-800">
            {filteredServices.map((srv) => {
              const balanceInShop = Math.max(
                0,
                srv.priceAud - shopConfig.fixedDepositAud
              );
              return (
                <div
                  key={srv.id}
                  className="border-r border-b border-zinc-800 bg-[#121215]/60 hover:bg-[#121215] transition-colors p-6 flex flex-col justify-between gap-5"
                >
                  <div>
                    <div className="flex items-baseline justify-between gap-4 mb-2">
                      <h3 className="font-display text-xl font-bold text-zinc-50 tracking-wide">
                        <span className="font-mono-tabular text-amber-500 mr-2.5 text-base">
                          {srv.indexNumber}.
                        </span>
                        {srv.name}
                      </h3>
                      <span className="font-mono-tabular text-2xl font-bold text-zinc-50 shrink-0">
                        ${srv.priceAud}
                      </span>
                    </div>

                    <p className="text-sm text-zinc-400 leading-relaxed mb-4">
                      {srv.description}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-4 pt-4 border-t border-zinc-800/80">
                    {/* Unboxed inline metadata */}
                    <div className="flex items-center gap-2 text-xs font-mono-tabular text-zinc-400">
                      <span>{srv.category}</span>
                      <span aria-hidden="true">·</span>
                      <span>{srv.durationMinutes} mins</span>
                      <span aria-hidden="true">·</span>
                      <span>
                        ${shopConfig.fixedDepositAud} now + ${balanceInShop} in-shop
                      </span>
                    </div>

                    <button
                      type="button"
                      onClick={() => onSelectServiceForBooking(srv.id)}
                      className="px-4 py-2 text-xs font-semibold text-zinc-100 border border-zinc-700 hover:border-amber-500 hover:bg-amber-500 hover:text-zinc-950 transition-colors flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      <span>Book Service</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* After-hours & Walk-in Footnote */}
        <div className="mt-6 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs text-zinc-400">
          <p>{shopConfig.afterHoursNote}</p>
          <p className="font-mono-tabular text-zinc-300">
            Need a multi-service combo? Select multiple items inside the booking
            window.
          </p>
        </div>
      </div>
    </section>
  );
};
