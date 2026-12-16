import { useEffect, useState } from 'react';
import { EVENT_CONFIG } from '../data/eventData';
import './Hero.css';

function getTimeLeft(targetIso) {
  const diff = Math.max(0, new Date(targetIso).getTime() - Date.now());
  return {
    days: Math.floor(diff / (1000 * 60 * 60 * 24)),
    hours: Math.floor((diff / (1000 * 60 * 60)) % 24),
    minutes: Math.floor((diff / (1000 * 60)) % 60),
    seconds: Math.floor((diff / 1000) % 60),
  };
}

export default function Hero() {
  const [timeLeft, setTimeLeft] = useState(() =>
    getTimeLeft(EVENT_CONFIG.countdownTargetIso)
  );

  useEffect(() => {
    const timer = setInterval(() => {
      setTimeLeft(getTimeLeft(EVENT_CONFIG.countdownTargetIso));
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  return (
    <section id="top" className="hero">
      <div className="hero__bg" aria-hidden="true">
        <img src="/assets/background image.jpeg" alt="" className="hero__img" fetchPriority="high" />
        <div className="hero__overlay" />
      </div>

      <div className="edge-ring edge-ring--left" aria-hidden="true" />
      <div className="edge-ring edge-ring--right" aria-hidden="true" />

      <div className="container hero__content">
        <div className="hero__collab-logos">
          <img
            src={EVENT_CONFIG.logos.community}
            alt="The Common Bench Vijayawada Logo"
            className="hero__logo"
          />
          <span className="hero__collab-x" aria-hidden="true">&times;</span>
          <img
            src={EVENT_CONFIG.logos.tarab}
            alt="Band Tarab Logo"
            className="hero__logo"
          />
        </div>
        <span className="hero__pill">
          26 &amp; 27 December 2026 &nbsp;|&nbsp; {EVENT_CONFIG.venue.name},{' '}
          {EVENT_CONFIG.venue.city}
        </span>

        <h1 className="hero__title">{EVENT_CONFIG.communityName}</h1>
        <p className="hero__tagline">{EVENT_CONFIG.tagline}</p>

        <div className="hero__countdown" aria-label="Countdown to Tambola Evening">
          {[
            { label: 'Days', value: timeLeft.days },
            { label: 'Hours', value: timeLeft.hours },
            { label: 'Mins', value: timeLeft.minutes },
            { label: 'Secs', value: timeLeft.seconds },
          ].map((item) => (
            <div key={item.label} className="hero__count-box">
              <span className="hero__count-num">
                {String(item.value).padStart(2, '0')}
              </span>
              <span className="hero__count-label">{item.label}</span>
            </div>
          ))}
        </div>

        <div className="hero__actions">
          <a href="#register" className="btn-yellow">
            Register Now
          </a>
          <a href="#events" className="btn-outline">
            Explore Events
          </a>
        </div>
      </div>
    </section>
  );
}
