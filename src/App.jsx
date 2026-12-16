import { useEffect } from 'react';
import Navbar from './components/Navbar';
import Hero from './components/Hero';
import UpcomingEvents from './components/UpcomingEvents';
import CassetteSection from './components/CassetteSection';
import MeetTarab from './components/MeetTarab';
import TambolaSection from './components/TambolaSection';
import FleaLalaSection from './components/FleaLalaSection';
import TicketSteps from './components/TicketSteps';
import RegisterSection from './components/RegisterSection';
import ContactSection from './components/ContactSection';
import Footer from './components/Footer';

export default function App() {
  useEffect(() => {
    const sections = document.querySelectorAll('main > section:not(#top)');
    if (!sections.length) return;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12 }
    );

    sections.forEach((sec) => {
      sec.classList.add('reveal-section');
      const imgs = sec.querySelectorAll(
        '.flea-card, .tarab-card, .events-panel__media img, .cassette-graphic img, .tambola-card img'
      );
      imgs.forEach((img, idx) => {
        img.classList.add('reveal-img');
        img.style.transitionDelay = `${idx * 90}ms`;
      });
      observer.observe(sec);
    });

    return () => observer.disconnect();
  }, []);

  return (
    <>
      <Navbar />
      <main>
        <Hero />
        <FleaLalaSection />
        <UpcomingEvents />
        <CassetteSection />
        <MeetTarab />
        <TambolaSection />
        <TicketSteps />
        <RegisterSection />
        <ContactSection />
      </main>
      <Footer />
    </>
  );
}
