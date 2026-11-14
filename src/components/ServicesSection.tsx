import React from 'react';
import { useShop } from '../context/ShopContext';
import { CUT_BEARD_SCULPT_IMAGE } from '../data/initialData';
import { ServiceCategory, ServiceItem } from '../types/barber';

interface ServicesSectionProps {
  onBookService: (serviceId?: string) => void;
}

const HAIRCUT_CATEGORIES: ServiceCategory[] = ['Fades & Zero', 'Haircuts', 'Senior & Kids'];

/* The offer: the head row, the price list as two groups of ruled rows, and the dealt "pair" of
   photographs beside them. Each photograph is a link that opens the booking for that cut. */
export const ServicesSection: React.FC<ServicesSectionProps> = ({ onBookService }) => {
  const { services, portfolio, shopConfig } = useShop();
  const active = services.filter((s) => s.active);
  const groups: { label: string; items: ServiceItem[] }[] = [
    { label: 'Haircuts', items: active.filter((s) => HAIRCUT_CATEGORIES.includes(s.category)) },
    { label: 'Shaves and colour', items: active.filter((s) => !HAIRCUT_CATEGORIES.includes(s.category)) },
  ].filter((g) => g.items.length > 0);

  // The cuts the barbers uploaded, less the hero's photograph; the first two sit beside the list.
  const photos = portfolio.filter((p) => p.imageUrl !== CUT_BEARD_SCULPT_IMAGE).slice(0, 2);
  const serviceIdFor = (serviceName: string) =>
    active.find((s) => s.name.toLowerCase() === serviceName.toLowerCase())?.id;

  return (
    <section className="section ground-surface" id="prices" aria-labelledby="prices-h">
      <div className="wrap">
        <div className="section-head grid head-row">
          <h2 id="prices-h" className="span-6">
            Haircuts and prices
          </h2>
          <p className="head-aside span-6">
            ${shopConfig.fixedDepositAud} online holds the chair; the rest is paid after your cut.{' '}
            <a className="link" href="#barbers">
              Choose a barber
            </a>
          </p>
        </div>
        <div className="grid grid--top prices">
          {groups.map((group) => (
            <div className="span-3 price-group" key={group.label}>
              <p className="t-label">{group.label}</p>
              <ul className="rows">
                {group.items.map((srv) => (
                  <li key={srv.id}>
                    <span className="rows__name">{srv.name}</span>
                    <span className="rows__value">${srv.priceAud}</span>
                    <p className="muted">{srv.durationMinutes} minutes</p>
                  </li>
                ))}
              </ul>
            </div>
          ))}
          {photos.map((photo) => (
            <figure className="pl-photo span-3 m-zoom price-photo" key={photo.id}>
              <button
                type="button"
                className="photo-link"
                onClick={() => onBookService(serviceIdFor(photo.serviceName))}
                aria-label={`Book a ${photo.serviceName.toLowerCase()}`}
              >
                <img
                  src={photo.imageUrl}
                  alt={`${photo.serviceName} by ${photo.barberName}`}
                  loading="lazy"
                  data-source="client"
                  data-subject={photo.serviceName}
                />
              </button>
            </figure>
          ))}
        </div>
      </div>
    </section>
  );
};
