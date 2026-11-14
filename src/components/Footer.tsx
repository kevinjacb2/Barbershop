import React from 'react';
import { useShop } from '../context/ShopContext';

interface FooterProps {
  onOpenBooking: () => void;
  onOpenAdmin: () => void;
}

export const Footer: React.FC<FooterProps> = ({
  onOpenBooking,
  onOpenAdmin,
}) => {
  const { shopConfig, shopStatus } = useShop();

  return (
    <footer className="bg-[#09090B] text-zinc-400 py-12 border-t border-zinc-800">
      <div className="max-w-[1280px] mx-auto px-6 flex flex-col md:flex-row items-start md:items-center justify-between gap-8">
        <div className="space-y-2">
          <p className="font-display text-xl font-bold text-zinc-50 tracking-wider">
            {shopConfig.legalName}
          </p>
          <p className="text-xs text-zinc-400">
            {shopConfig.subtitle} · {shopConfig.addressLine},{' '}
            {shopConfig.suburbStatePostcode} · {shopConfig.phone}
          </p>
          <p className="text-xs font-mono-tabular text-zinc-500">
            Status: {shopStatus.headlineLabel} · {shopStatus.detailLabel}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-6 text-xs">
          <a
            href="#services"
            className="hover:text-zinc-100 transition-colors whitespace-nowrap"
          >
            Service Menu
          </a>
          <a
            href="#portfolio"
            className="hover:text-zinc-100 transition-colors whitespace-nowrap"
          >
            Recent Haircuts
          </a>
          <a
            href="#hours-location"
            className="hover:text-zinc-100 transition-colors whitespace-nowrap"
          >
            Hours &amp; Location
          </a>
          <button
            type="button"
            onClick={onOpenBooking}
            className="hover:text-amber-400 transition-colors whitespace-nowrap cursor-pointer"
          >
            Book Online (${shopConfig.fixedDepositAud} Deposit)
          </button>
          <button
            type="button"
            onClick={onOpenAdmin}
            className="hover:text-amber-400 transition-colors whitespace-nowrap cursor-pointer"
          >
            Barber Admin Login
          </button>
        </div>
      </div>
    </footer>
  );
};
