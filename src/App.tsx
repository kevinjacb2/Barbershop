/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { ShopProvider, useShop } from './context/ShopContext';
import { Navbar } from './components/Navbar';
import { HeroSection } from './components/HeroSection';
import { ServicesSection } from './components/ServicesSection';
import { PortfolioSection } from './components/PortfolioSection';
import { LocationHoursSection } from './components/LocationHoursSection';
import { BookingModal } from './components/BookingModal';
import { AdminModal } from './components/AdminModal';
import { Footer } from './components/Footer';

function StorefrontContent() {
  const { services } = useShop();
  const [bookingModalOpen, setBookingModalOpen] = useState(false);
  const [preselectedServiceId, setPreselectedServiceId] = useState<
    string | undefined
  >(undefined);
  const [preselectedBarberId, setPreselectedBarberId] = useState<
    string | undefined
  >(undefined);
  const [adminModalOpen, setAdminModalOpen] = useState(false);

  const handleOpenBookingWithService = (serviceId?: string) => {
    setPreselectedServiceId(serviceId);
    setPreselectedBarberId(undefined);
    setBookingModalOpen(true);
  };

  const handleOpenBookingByServiceName = (serviceName: string) => {
    const matched = services.find(
      (s) => s.name.toLowerCase() === serviceName.toLowerCase()
    );
    setPreselectedServiceId(matched?.id);
    setPreselectedBarberId(undefined);
    setBookingModalOpen(true);
  };

  const handleOpenBookingWithBarber = (barberId: string) => {
    setPreselectedBarberId(barberId);
    setPreselectedServiceId(undefined);
    setBookingModalOpen(true);
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#09090B] text-[#FAFAFA]">
      <Navbar
        onOpenBooking={() => handleOpenBookingWithService(undefined)}
        onOpenAdmin={() => setAdminModalOpen(true)}
      />

      <main className="flex-1">
        <HeroSection
          onOpenBooking={() => handleOpenBookingWithService(undefined)}
          onOpenAdmin={() => setAdminModalOpen(true)}
        />

        <ServicesSection
          onSelectServiceForBooking={(srvId) =>
            handleOpenBookingWithService(srvId)
          }
        />

        <PortfolioSection
          onBookCutStyle={(srvName) => handleOpenBookingByServiceName(srvName)}
        />

        <LocationHoursSection
          onBookWithBarber={(barberId) => handleOpenBookingWithBarber(barberId)}
        />
      </main>

      <Footer
        onOpenBooking={() => handleOpenBookingWithService(undefined)}
        onOpenAdmin={() => setAdminModalOpen(true)}
      />

      <BookingModal
        isOpen={bookingModalOpen}
        onClose={() => setBookingModalOpen(false)}
        initialServiceId={preselectedServiceId}
        initialBarberId={preselectedBarberId}
      />

      <AdminModal
        isOpen={adminModalOpen}
        onClose={() => setAdminModalOpen(false)}
      />
    </div>
  );
}

export default function App() {
  return (
    <ShopProvider>
      <StorefrontContent />
    </ShopProvider>
  );
}
