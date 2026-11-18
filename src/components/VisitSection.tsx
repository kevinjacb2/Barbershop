import React from 'react';
import { useShop } from '../context/ShopContext';
import {
  hoursRows,
  mapSearchUrl,
  shopUnit,
  statusSentence,
  streetAndSuburb,
  telHref,
} from './storefront/shopFacts';

/* Visit, always screen 2: the h2, the street set large (the dealt "address" type moment), then the
   address, the hours and the way in as three columns of open type. */
export const VisitSection: React.FC = () => {
  const { shopConfig, shopStatus } = useShop();
  const { street, suburb } = streetAndSuburb(shopConfig);
  const mapUrl = mapSearchUrl(shopConfig);

  return (
    <section className="section" id="visit" data-place="visit" aria-labelledby="visit-h">
      <div className="wrap">
        <div className="section-head">
          <h2 id="visit-h">Find us</h2>
        </div>
        <p className="type-moment">
          <a href={mapUrl} target="_blank" rel="noopener">
            {street}, {suburb}
          </a>
        </p>
        <div className="visit visit--cols">
          <div className="visit__head">
            <p className="t-small" data-status={shopStatus.isOpen ? 'open' : 'closed'}>
              {statusSentence(shopStatus)}
            </p>
          </div>
          <div className="visit__cols">
            <div className="visit__col stack-4">
              <p className="t-label">Address</p>
              <address className="visit__address">
                {shopUnit(shopConfig)}
                <br />
                {shopConfig.suburbStatePostcode.replace('Queensland', 'QLD')}
              </address>
              <a className="link" href={mapUrl} target="_blank" rel="noopener">
                Get directions
              </a>
            </div>
            <div className="visit__col">
              <p className="t-label">Opening hours</p>
              <dl className="hours">
                {hoursRows(shopConfig.tradingHours).map((row) => (
                  <React.Fragment key={row.label}>
                    <dt className={row.isToday ? 'is-today' : undefined}>{row.label}</dt>
                    <dd className={row.isToday ? 'is-today' : undefined}>{row.value}</dd>
                  </React.Fragment>
                ))}
              </dl>
            </div>
            <div className="visit__col stack-4">
              <p className="t-label">Phone</p>
              <p className="visit__address">
                <a className="link link--plain" href={telHref(shopConfig.phone)}>
                  {shopConfig.phone}
                </a>
              </p>
              <p className="muted">Ring to check the walk-in queue on the day.</p>
            </div>
          </div>
          <ul className="visit__rows">
            <li>
              <span>Walk-ins</span>
              <span>Welcome. Booked chairs go first.</span>
            </li>
            <li>
              <span>After hours</span>
              <span>{shopConfig.afterHoursNote.replace(/\.$/, '')}.</span>
            </li>
          </ul>
        </div>
      </div>
    </section>
  );
};
