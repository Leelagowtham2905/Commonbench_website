import { EVENT_CONFIG } from '../data/eventData';
import './Footer.css';

export default function Footer() {
  return (
    <footer className="footer">
      <div className="container footer__inner">
        <div>
          <p className="footer__brand">{EVENT_CONFIG.communityName}</p>
          <p className="footer__tagline">{EVENT_CONFIG.tagline}</p>
        </div>

        <div className="footer__links">
          <a href="#events">Events</a>
          <a href="#cassette">Cassette X Spotify</a>
          <a href="#tarab">Meet Tarab</a>
          <a href="#tambola">Tambola</a>
          <a href="#register">Register</a>
          <a
            href={EVENT_CONFIG.contact.instagramUrl}
            target="_blank"
            rel="noopener noreferrer"
          >
            Instagram
          </a>
        </div>
      </div>

      <div className="container footer__bottom">
        <p>
          &copy; {new Date().getFullYear()} {EVENT_CONFIG.communityName}. All
          rights reserved.
        </p>
      </div>
    </footer>
  );
}
