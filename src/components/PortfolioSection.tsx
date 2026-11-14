import React, { useEffect, useState } from 'react';
import { Maximize2, X, Scissors, ArrowUpRight } from 'lucide-react';
import { useShop } from '../context/ShopContext';
import { PortfolioCategory, PortfolioPhoto } from '../types/barber';

interface PortfolioSectionProps {
  onBookCutStyle: (serviceName: string) => void;
}

const PORTFOLIO_CATEGORIES: PortfolioCategory[] = [
  'All Cuts',
  'Skin Fades',
  'Zero & Buzz',
  'Scissor & Classic',
  'Beard Work',
];

export const PortfolioSection: React.FC<PortfolioSectionProps> = ({
  onBookCutStyle,
}) => {
  const { portfolio } = useShop();
  const [activeCategory, setActiveCategory] =
    useState<PortfolioCategory>('All Cuts');
  const [lightboxItem, setLightboxItem] = useState<PortfolioPhoto | null>(null);
  const [failedIds, setFailedIds] = useState<Record<string, boolean>>({});

  const filteredPhotos =
    activeCategory === 'All Cuts'
      ? portfolio
      : portfolio.filter((item) => item.category === activeCategory);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setLightboxItem(null);
      }
    };
    if (lightboxItem) {
      window.addEventListener('keydown', handleKeyDown);
    }
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [lightboxItem]);

  return (
    <section
      id="portfolio"
      className="py-16 lg:py-24 border-b border-zinc-800 bg-[#09090B]"
    >
      <div className="max-w-[1280px] mx-auto px-6">
        {/* Header & Filter Bar */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-10">
          <div>
            <div className="flex items-center gap-2 text-xs font-mono-tabular text-zinc-400 mb-2">
              <span>Annerley Lookbook</span>
              <span aria-hidden="true">·</span>
              <span>Recent Chair Work</span>
              <span aria-hidden="true">·</span>
              <span>{portfolio.length} Curated Cuts</span>
            </div>
            <h2
              className="font-display text-3xl sm:text-4xl font-bold text-zinc-50 tracking-tight"
              style={{ textWrap: 'balance' }}
            >
              Recent Haircuts &amp; Studio Portfolio
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-1.5 p-1.5 bg-[#121215] border border-zinc-800">
            {PORTFOLIO_CATEGORIES.map((cat) => {
              const isSelected = activeCategory === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setActiveCategory(cat)}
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

        {/* Asymmetric Bento Lookbook Grid */}
        {filteredPhotos.length === 0 ? (
          <div className="border border-zinc-800 bg-[#121215] p-12 text-center">
            <p className="text-sm text-zinc-400">
              No haircut photos in this category yet. The barber can upload new
              photos from the Barber Admin panel.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredPhotos.map((photo, index) => {
              const isWide =
                activeCategory === 'All Cuts' &&
                (photo.featuredSpan || index === 0);
              const hasFailed = !!failedIds[photo.id];

              return (
                <article
                  key={photo.id}
                  className={`group relative border border-zinc-800 bg-[#121215] overflow-hidden flex flex-col justify-between ${
                    isWide ? 'md:col-span-2' : 'col-span-1'
                  }`}
                >
                  {/* Image Container with Resilient Fallback */}
                  <div
                    onClick={() => setLightboxItem(photo)}
                    className="relative aspect-[16/10] w-full overflow-hidden bg-zinc-950 cursor-pointer"
                  >
                    {!hasFailed ? (
                      <img
                        src={photo.imageUrl}
                        alt={photo.title}
                        referrerPolicy="no-referrer"
                        onError={() =>
                          setFailedIds((prev) => ({ ...prev, [photo.id]: true }))
                        }
                        className="w-full h-full object-cover grayscale contrast-125 group-hover:scale-[1.03] transition-transform duration-200"
                      />
                    ) : (
                      <div className="w-full h-full flex flex-col items-center justify-center p-6 text-center bg-gradient-to-br from-zinc-900 to-zinc-950">
                        <Scissors className="w-8 h-8 text-amber-500 mb-2" />
                        <p className="font-display text-lg text-zinc-100">
                          {photo.title}
                        </p>
                        <p className="text-xs text-zinc-400 mt-1">
                          {photo.serviceName} · {photo.barberName}
                        </p>
                      </div>
                    )}

                    {/* Subtle Hover Lightbox Trigger */}
                    <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent opacity-80 group-hover:opacity-95 transition-opacity" />
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setLightboxItem(photo);
                      }}
                      aria-label={`Inspect ${photo.title}`}
                      className="absolute top-4 right-4 p-2.5 bg-zinc-950/80 border border-zinc-700 text-zinc-200 hover:text-amber-400 hover:border-amber-500 transition-colors cursor-pointer"
                    >
                      <Maximize2 className="w-4 h-4" />
                    </button>
                  </div>

                  {/* Card Footer: Title + Clean Unboxed Metadata + Book Action */}
                  <div className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-[#121215] border-t border-zinc-800">
                    <div>
                      <h3 className="font-display text-lg font-bold text-zinc-50 tracking-wide">
                        {photo.title}
                      </h3>
                      {/* Zero-Pill Metadata Discipline */}
                      <div className="flex flex-wrap items-center gap-2 text-xs text-zinc-400 mt-1">
                        <span className="text-zinc-200">
                          Cut by {photo.barberName}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span>{photo.serviceName}</span>
                        <span aria-hidden="true">·</span>
                        <span className="font-mono-tabular">
                          {photo.durationLabel}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span>{photo.dateLabel}</span>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => onBookCutStyle(photo.serviceName)}
                      className="px-4 py-2 text-xs font-semibold text-zinc-100 border border-zinc-700 hover:border-amber-500 hover:bg-amber-500 hover:text-zinc-950 transition-colors flex items-center gap-1.5 whitespace-nowrap shrink-0 self-start sm:self-center cursor-pointer"
                    >
                      <span>Book This Cut</span>
                      <ArrowUpRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>

      {/* Fullscreen Lightbox Modal */}
      {lightboxItem && (
        <div
          className="fixed inset-0 z-50 bg-black/90 backdrop-blur-sm flex items-center justify-center p-4 sm:p-8"
          onClick={() => setLightboxItem(null)}
        >
          <div
            className="relative max-w-4xl w-full bg-[#121215] border border-zinc-700 overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between px-6 py-4 border-b border-zinc-800">
              <div>
                <h3 className="font-display text-xl font-bold text-zinc-50">
                  {lightboxItem.title}
                </h3>
                <div className="flex items-center gap-2 text-xs text-zinc-400 mt-0.5">
                  <span>Barber: {lightboxItem.barberName}</span>
                  <span aria-hidden="true">·</span>
                  <span>Service: {lightboxItem.serviceName}</span>
                  <span aria-hidden="true">·</span>
                  <span>{lightboxItem.durationLabel}</span>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setLightboxItem(null)}
                className="p-2 text-zinc-400 hover:text-zinc-50 border border-zinc-800 hover:border-zinc-600 transition-colors cursor-pointer"
                aria-label="Close lightbox"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="bg-black max-h-[70vh] flex items-center justify-center overflow-hidden">
              {!failedIds[lightboxItem.id] ? (
                <img
                  src={lightboxItem.imageUrl}
                  alt={lightboxItem.title}
                  referrerPolicy="no-referrer"
                  className="max-h-[70vh] w-auto object-contain grayscale contrast-125"
                />
              ) : (
                <div className="p-16 text-center">
                  <Scissors className="w-12 h-12 text-amber-500 mx-auto mb-3" />
                  <p className="text-zinc-200">{lightboxItem.title}</p>
                </div>
              )}
            </div>

            <div className="px-6 py-4 border-t border-zinc-800 flex flex-wrap items-center justify-between gap-4">
              <p className="text-xs text-zinc-400">
                Shot at Angeelako Barber Shop · Shop 11/478 Ipswich Rd, Annerley
              </p>
              <button
                type="button"
                onClick={() => {
                  const targetService = lightboxItem.serviceName;
                  setLightboxItem(null);
                  onBookCutStyle(targetService);
                }}
                className="px-5 py-2.5 bg-amber-500 hover:bg-amber-400 text-zinc-950 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                Book {lightboxItem.serviceName} Now
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
