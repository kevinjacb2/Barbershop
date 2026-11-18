import React from 'react';
import { MAIN_ACTION } from './storefront/shopFacts';

interface NavbarProps {
  onOpenBooking: () => void;
}

/* nav-split: the words left, the name in the middle, the main action right (system.css .nav--split).
   system.js turns it into a full-screen sheet on a phone and flips aria-expanded on the toggle. */
export const Navbar: React.FC<NavbarProps> = ({ onOpenBooking }) => {
  return (
    <header className="nav nav--split">
      <div className="wrap nav__bar">
        <a className="skip-link" href="#top">
          Skip to content
        </a>
        <a className="nav__logo" href="#top">
          <span className="mark" data-mark="dots" aria-hidden="true"></span>
          Angeelako
        </a>
        <nav className="nav__links" aria-label="Main">
          <div className="nav__item">
            <a className="nav__link" href="#prices">
              Prices
            </a>
          </div>
          <div className="nav__item">
            <a className="nav__link" href="#barbers">
              Barbers
            </a>
          </div>
          <div className="nav__item">
            <a className="nav__link" href="#visit">
              Visit
            </a>
          </div>
        </nav>
        <div className="nav__actions">
          <button type="button" className="btn btn--primary" onClick={onOpenBooking}>
            {MAIN_ACTION}
          </button>
        </div>
        <button className="nav__toggle" type="button" aria-expanded="false" aria-label="Menu">
          <svg width="18" height="18" viewBox="0 0 18 18" aria-hidden="true">
            <path d="M2 5h14M2 13h14" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
          </svg>
        </button>
      </div>
    </header>
  );
};
