/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { ShopProvider } from './context/ShopContext';
import { Navbar } from './components/Navbar';
import { HeroSection } from './components/HeroSection';
import { VisitSection } from './components/VisitSection';
import { ServicesSection } from './components/ServicesSection';
import { BarbersSection } from './components/BarbersSection';
import { BookingModal } from './components/BookingModal';
import { AdminModal } from './components/AdminModal';
import { Footer } from './components/Footer';
import { MAIN_ACTION } from './components/storefront/shopFacts';

/* The kit's behaviour (nav sheet, phone bar, hover layer, the hero's entrance, the moment) runs on the
   rendered page, so its scripts load once after the first render. They live in public/kit. */
let kitLoaded = false;
function loadKitScripts() {
  if (kitLoaded) return;
  kitLoaded = true;
  // BASE_URL keeps these working when the site lives in a sub-folder (GitHub Pages).
  for (const path of ['kit/system.js', 'kit/motion/motion.js', 'kit/layout/layout.js']) {
    const src = import.meta.env.BASE_URL + path;
    const s = document.createElement('script');
    s.type = 'module';
    s.src = src;
    document.body.appendChild(s);
  }
}

function StorefrontContent() {
  const [bookingModalOpen, setBookingModalOpen] = useState(false);
  const [preselectedServiceId, setPreselectedServiceId] = useState<string | undefined>(undefined);
  const [preselectedBarberId, setPreselectedBarberId] = useState<string | undefined>(undefined);
  const [adminModalOpen, setAdminModalOpen] = useState(false);

  useEffect(loadKitScripts, []);

  const openBooking = (serviceId?: string) => {
    setPreselectedServiceId(serviceId);
    setPreselectedBarberId(undefined);
    setBookingModalOpen(true);
  };

  const openBookingWithBarber = (barberId: string) => {
    setPreselectedBarberId(barberId);
    setPreselectedServiceId(undefined);
    setBookingModalOpen(true);
  };

  // The page's header, main, footer and phone bar are direct children of <body>, as the kit's CSS and
  // system.js expect (body > nav.actionbar). The booking and admin windows stay in #root.
  const page = (
    <>
      <Navbar onOpenBooking={() => openBooking()} />
      <main id="top">
        <HeroSection onOpenBooking={() => openBooking()} />
        <VisitSection />
        <ServicesSection onBookService={openBooking} />
        <BarbersSection onOpenBooking={() => openBooking()} onBookWithBarber={openBookingWithBarber} />
      </main>
      <Footer onOpenBooking={() => openBooking()} onOpenAdmin={() => setAdminModalOpen(true)} />
      <nav className="actionbar" aria-label="Quick actions">
        <button type="button" className="btn btn--primary" onClick={() => openBooking()}>
          {MAIN_ACTION}
        </button>
      </nav>
    </>
  );

  return (
    <>
      {createPortal(page, document.body)}
      <BookingModal
        isOpen={bookingModalOpen}
        onClose={() => setBookingModalOpen(false)}
        initialServiceId={preselectedServiceId}
        initialBarberId={preselectedBarberId}
      />
      <AdminModal isOpen={adminModalOpen} onClose={() => setAdminModalOpen(false)} />
    </>
  );
}

export default function App() {
  return (
    <ShopProvider>
      <StorefrontContent />
    </ShopProvider>
  );
}
