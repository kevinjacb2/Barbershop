import React from 'react';

interface NavbarProps {
  onOpenBooking: (preselectedServiceId?: string) => void;
  onOpenAdmin: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({ onOpenBooking, onOpenAdmin }) => {
  return (
    <header className="sticky top-0 z-40 bg-[#09090B]/95 backdrop-blur-md border-b border-zinc-800">
      <div className="max-w-[1280px] mx-auto flex items-center justify-between gap-8 px-6 py-4">
        {/* Zone 1: Single text element wordmark */}
        <a
          href="#top"
          className="font-display text-2xl font-bold tracking-wider text-zinc-50 whitespace-nowrap shrink-0"
        >
          ANGEELAKO
        </a>

        {/* Zone 2: 4–5 clean single-line text navigation links */}
        <nav className="hidden md:flex items-center gap-8 text-sm font-medium text-zinc-400">
          <a
            href="#services"
            className="hover:text-zinc-50 hover:underline underline-offset-8 decoration-amber-500 transition-colors whitespace-nowrap shrink-0"
          >
            Services
          </a>
          <a
            href="#portfolio"
            className="hover:text-zinc-50 hover:underline underline-offset-8 decoration-amber-500 transition-colors whitespace-nowrap shrink-0"
          >
            Portfolio
          </a>
          <a
            href="#hours-location"
            className="hover:text-zinc-50 hover:underline underline-offset-8 decoration-amber-500 transition-colors whitespace-nowrap shrink-0"
          >
            Hours &amp; Location
          </a>
          <button
            type="button"
            onClick={onOpenAdmin}
            className="hover:text-zinc-50 hover:underline underline-offset-8 decoration-amber-500 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            Barber Admin
          </button>
        </nav>

        {/* Zone 3: 1 primary action */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={() => onOpenBooking()}
            className="px-5 py-2.5 text-xs font-semibold tracking-wide text-zinc-950 bg-amber-500 hover:bg-amber-400 transition-colors rounded-none whitespace-nowrap shrink-0 cursor-pointer"
          >
            Book Appointment
          </button>
        </div>
      </div>
    </header>
  );
};
