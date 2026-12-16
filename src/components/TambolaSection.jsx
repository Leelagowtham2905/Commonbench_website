import SectionHeading from './SectionHeading';
import { EVENT_CONFIG } from '../data/eventData';
import './TambolaSection.css';

export default function TambolaSection() {
  const tambola = EVENT_CONFIG.events[0];

  return (
    <section id="tambola" className="section section--soft">
      <div className="container">
        <SectionHeading
          prefix="TAMBOLA"
          boxed="EVENING"
          subtitle="26 December 2026 • 2:00 PM – 4:00 PM IST • Silver Coins & Exciting Gifts"
        />

        <div className="tambola-grid">
          <div className="tambola-card tambola-card--highlight">
            <img
              src="/assets/tambola.jpeg"
              alt="Tambola Evening"
              loading="lazy"
              style={{ width: '100%', height: '180px', objectFit: 'cover', borderRadius: '12px', marginBottom: '16px' }}
            />
            <span className="tambola-card__pill">Grand Prizes</span>
            <h3>Silver Coins &amp; Gifts</h3>
            <p>
              Winners take home <strong>{tambola.prizes}</strong> for Three Full
              House.
            </p>
            <div className="ticket-stub">
              <span className="ticket-stub__label">Tambola Entry</span>
              <span className="ticket-stub__price">{tambola.price}</span>
            </div>
          </div>

          <div className="tambola-card">
            <span className="tambola-card__pill">How to Play</span>
            <h3>Simple Rules</h3>
            <ul className="tambola-rules">
              <li>Collect your physical Tambola ticket at the venue counter.</li>
              <li>Listen carefully as numbers are called out live.</li>
              <li>Strike off matching numbers on your sheet.</li>
              <li>Shout &ldquo;Tambola!&rdquo; immediately when you complete a winning line.</li>
              <li>Show your confirmation email at the counter to collect your ticket.</li>
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}
