import SectionHeading from './SectionHeading';
import { EVENT_CONFIG } from '../data/eventData';
import './ContactSection.css';

export default function ContactSection() {
  const { venue, contact } = EVENT_CONFIG;

  return (
    <section id="contact" className="section">
      <div className="edge-ring edge-ring--left" aria-hidden="true" />
      <div className="container">
        <SectionHeading
          prefix="CONTACT"
          boxed="US"
          subtitle="Reach out for group bookings, queries, or directions to Nicoli Pasticceria."
        />

        <div className="contact-grid">
          <div className="contact-map-card">
            <h3>Find the Venue</h3>
            <p className="contact-map-card__addr">{venue.fullAddress}</p>
            <div className="contact-map-wrap">
              <iframe
                title="Nicoli Pasticceria Vijayawada Map"
                src={venue.embedMapUrl}
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
              />
            </div>
            <a
              href={venue.mapsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-yellow"
            >
              Open in Google Maps
            </a>
          </div>

          <div className="contact-lavender-panel">
            <h3>Our Location &amp; Contact</h3>

            <div className="contact-row">
              <span className="contact-row__label">Venue</span>
              <p className="contact-row__val">{venue.fullAddress}</p>
            </div>

            <div className="contact-row">
              <span className="contact-row__label">Phone</span>
              <a href={`tel:${contact.phone}`} className="contact-row__link">
                {contact.phone}
              </a>
            </div>

            <div className="contact-row">
              <span className="contact-row__label">Email</span>
              <a href={`mailto:${contact.email}`} className="contact-row__link">
                {contact.email}
              </a>
            </div>

            <div className="contact-row">
              <span className="contact-row__label">Instagram</span>
              <a
                href={contact.instagramUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="contact-row__link"
              >
                {contact.instagramHandle}
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
