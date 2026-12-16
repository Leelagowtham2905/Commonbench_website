import SectionHeading from './SectionHeading';
import { EVENT_CONFIG } from '../data/eventData';
import './UpcomingEvents.css';

export default function UpcomingEvents() {
  return (
    <section id="events" className="section">
      <div className="edge-ring edge-ring--left" aria-hidden="true" />
      <div className="container">
        <SectionHeading
          prefix="UPCOMING"
          boxed="EVENTS"
          subtitle="Two unforgettable evenings at Nicoli Pasticceria, Vijayawada. Register for either or both."
        />

        <div className="events-panel">
          <div className="events-panel__media">
            <img
              src="/assets/Retro Cassette Meets Spotify Beats.png"
              alt="Retro Cassette Meets Spotify Beats"
              loading="lazy"
            />
          </div>

          <div className="events-panel__list">
            {EVENT_CONFIG.events.map((ev) => (
              <article key={ev.id} className="event-row">
                <div className="event-row__date">
                  <span className="event-row__day">{ev.day}</span>
                  <span className="event-row__month">{ev.month}</span>
                </div>

                <div className="event-row__info">
                  <span className="event-row__tag">{ev.tag}</span>
                  <h3 className="event-row__title">{ev.title}</h3>
                  <p className="event-row__meta">
                    {ev.time} &bull; {ev.venue} &bull; Entry: <strong>{ev.price}</strong>
                  </p>
                </div>

                <a href="#register" className="event-row__action">
                  Register &rarr;
                </a>
              </article>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
