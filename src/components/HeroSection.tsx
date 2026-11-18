import React from 'react';
import { useShop } from '../context/ShopContext';
import { CUT_BEARD_SCULPT_IMAGE } from '../data/initialData';
import { MAIN_ACTION, statusSentence } from './storefront/shopFacts';

interface HeroSectionProps {
  onOpenBooking: () => void;
}

/* The place hero (layout-v4.md section 3): one still photograph of the shop at work under the header,
   nothing on it, the words on the ground below. It enters once on load (data-enter, motion.js). */
export const HeroSection: React.FC<HeroSectionProps> = ({ onOpenBooking }) => {
  const { shopStatus } = useShop();

  return (
    <section className="hero hero--place" data-enter aria-labelledby="hero-h">
      <img
        className="hero__bg"
        data-phone-fill
        src={CUT_BEARD_SCULPT_IMAGE}
        alt="A barber lines up a client's beard with a straight razor in the shop"
        style={{ ['--ly-pos' as string]: '50% 48%' }}
        fetchPriority="high"
        data-source="client"
        data-subject="a straight-razor beard line-up in the shop"
      />
      <div className="wrap">
        <div className="hero-text">
          <div className="hero__text">
            <h1 id="hero-h">Haircuts on Ipswich Road, Annerley</h1>
            <p className="hero__lead">
              Fades, scissor cuts and razor shaves. {statusSentence(shopStatus)}
            </p>
            <div className="btn-row">
              <button type="button" className="btn btn--primary" onClick={onOpenBooking}>
                {MAIN_ACTION}
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
