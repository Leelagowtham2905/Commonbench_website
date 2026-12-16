import SectionHeading from './SectionHeading';
import { EVENT_CONFIG } from '../data/eventData';
import './MeetTarab.css';

export default function MeetTarab() {
  return (
    <section id="tarab" className="section">
      <div className="container">
        <div className="tarab-intro-logo-wrap">
          <img
            src={EVENT_CONFIG.logos.tarab}
            alt="Band Tarab Logo"
            className="tarab-intro-logo"
            onError={(e) => {
              e.currentTarget.style.display = 'none';
            }}
          />
        </div>

        <SectionHeading
          prefix="MEET"
          boxed="TARAB"
          subtitle={EVENT_CONFIG.tarab.intro}
        />

        <div className="tarab-grid">
          {EVENT_CONFIG.tarab.members.map((member) => (
            <article key={member.name} className="tarab-card">
              <div className="tarab-card__outer-frame">
                <div className="tarab-card__mat">
                  <div className="tarab-card__frame">
                    <img
                      src={member.image}
                      alt={member.alt}
                      loading="lazy"
                      className="tarab-card__img"
                    />
                  </div>
                </div>
              </div>
              <div className="tarab-card__plaque">
                <h3 className="tarab-card__name">{member.name}</h3>
                <p className="tarab-card__role">{member.role}</p>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
