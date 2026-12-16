import { useState } from 'react';
import './Navbar.css';

const NAV_LINKS = [
  { label: 'Events', href: '#events' },
  { label: 'Cassette X Spotify', href: '#cassette' },
  { label: 'Tarab', href: '#tarab' },
  { label: 'Tambola', href: '#tambola' },
  { label: 'Contact', href: '#contact' },
];

export default function Navbar() {
  const [open, setOpen] = useState(false);

  return (
    <header className="navbar">
      <div className="container navbar__inner">
        <a href="#top" className="navbar__brand" aria-label="The Common Bench Vijayawada Home">
          <img
            src="/assets/Common bench logo.png"
            alt="The Common Bench Vijayawada Logo"
            className="navbar__logo-img"
          />
          <span className="navbar__brand-text">The Common Bench</span>
        </a>

        <button
          type="button"
          className="navbar__toggle"
          aria-expanded={open}
          aria-controls="primary-nav"
          aria-label="Toggle navigation menu"
          onClick={() => setOpen((prev) => !prev)}
        >
          <span className="navbar__bar" />
          <span className="navbar__bar" />
          <span className="navbar__bar" />
        </button>

        <nav id="primary-nav" className={`navbar__nav ${open ? 'is-open' : ''}`}>
          {NAV_LINKS.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="navbar__link"
              onClick={() => setOpen(false)}
            >
              {link.label}
            </a>
          ))}
          <a
            href="#register"
            className="btn-yellow navbar__cta"
            onClick={() => setOpen(false)}
          >
            Register
          </a>
        </nav>
      </div>
    </header>
  );
}
