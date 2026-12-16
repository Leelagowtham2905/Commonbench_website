import SectionHeading from './SectionHeading';
import { EVENT_CONFIG } from '../data/eventData';
import './CassetteSection.css';

export default function CassetteSection() {
  const { sideA, sideB } = EVENT_CONFIG.cassetteTracklist;

  return (
    <section id="cassette" className="section section--dark">
      <div className="edge-ring edge-ring--right" aria-hidden="true" />
      <div className="container">
        <SectionHeading
          prefix="CASSETTE X"
          boxed="SPOTIFY"
          subtitle="27 December 2026 • 7:30 PM – 9:30 PM IST • Gen Z vs 90s Live Jamming Session"
        />

        {/* Music visual */}
        <div className="cassette-graphic">
          <img
            src="/assets/music.jpeg"
            alt="Cassette X Spotify Live Jamming"
            loading="lazy"
            style={{ width: '100%', borderRadius: '18px', border: '2px solid #e9ddf8', objectFit: 'cover', maxHeight: '260px' }}
          />
        </div>

        <div className="cassette-split">
          <div className="track-card track-card--amber">
            <span className="track-card__badge">{sideA.label}</span>
            <ul className="track-list">
              {sideA.tracks.map((t) => (
                <li key={t.no} className="track-list__item">
                  <span className="track-list__no">{t.no}</span>
                  <span className="track-list__title">{t.title}</span>
                  <span className="track-list__time">{t.time}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="track-card track-card--mint">
            <span className="track-card__badge">{sideB.label}</span>
            <ul className="track-list">
              {sideB.tracks.map((t) => (
                <li key={t.no} className="track-list__item">
                  <span className="track-list__no">{t.no}</span>
                  <span className="track-list__title">{t.title}</span>
                  <span className="track-list__time">{t.time}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div style={{ display: 'flex', justifyContent: 'center', marginTop: '30px' }}>
          <div className="ticket-stub">
            <span className="ticket-stub__label">Jamming Session</span>
            <span className="ticket-stub__price">{EVENT_CONFIG.events[1].price}</span>
          </div>
        </div>
      </div>
    </section>
  );
}
