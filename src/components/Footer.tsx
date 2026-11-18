import React from 'react';
import { useShop } from '../context/ShopContext';
import {
  MAIN_ACTION,
  hoursRows,
  mapSearchUrl,
  shopUnit,
  statusSentence,
  telHref,
} from './storefront/shopFacts';

interface FooterProps {
  onOpenBooking: () => void;
  onOpenAdmin: () => void;
}

/* footer.closing: row 1 the close (close-word's head row, no name), row 2 footer-visit (the address set
   large, the hours, the nav words, the legal row with the barbers' login). */
export const Footer: React.FC<FooterProps> = ({ onOpenBooking, onOpenAdmin }) => {
  const { shopConfig, shopStatus } = useShop();
  const suburb = shopConfig.suburbStatePostcode.split(/\s+/)[0];

  return (
    <footer className="footer closing footer--visit" id="contact" aria-labelledby="close-h">
      <div className="wrap">
        <div className="closing__cta close--word">
          <div className="section-head--split">
            <div>
              <h2 id="close-h">Your next haircut</h2>
              <p className="t-lead">{statusSentence(shopStatus)} Walk-ins welcome.</p>
            </div>
            <button type="button" className="btn btn--primary" onClick={onOpenBooking}>
              {MAIN_ACTION}
            </button>
          </div>
        </div>
        <div className="closing__links">
          <div className="grid">
            <div className="span-6 stack-4">
              <address className="footer__address">
                <a href={mapSearchUrl(shopConfig)} target="_blank" rel="noopener">
                  {shopUnit(shopConfig)}, {suburb}
                </a>
              </address>
              <p>
                <a className="link link--plain" href={telHref(shopConfig.phone)}>
                  {shopConfig.phone}
                </a>
              </p>
            </div>
            <div className="span-6 stack-4">
              <h3>Opening hours</h3>
              <dl className="hours">
                {hoursRows(shopConfig.tradingHours).map((row) => (
                  <React.Fragment key={row.label}>
                    <dt className={row.isToday ? 'is-today' : undefined}>{row.label}</dt>
                    <dd className={row.isToday ? 'is-today' : undefined}>{row.value}</dd>
                  </React.Fragment>
                ))}
              </dl>
            </div>
          </div>
          <nav className="footer__nav" aria-label="Footer">
            <a href="#prices">Prices</a>
            <a href="#barbers">Barbers</a>
            <a href="#visit">Visit</a>
          </nav>
          <div className="footer__legal">
            <span>&copy; {new Date().getFullYear()} Angeelako Barber Shop Pty Ltd</span>
            <button type="button" className="footer__login" onClick={onOpenAdmin}>
              Barber login
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
};
