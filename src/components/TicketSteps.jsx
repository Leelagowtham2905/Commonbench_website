import SectionHeading from './SectionHeading';
import { EVENT_CONFIG } from '../data/eventData';
import './TicketSteps.css';

const STEPS = [
  {
    num: '01',
    title: 'Fill Form & Upload Payment',
    desc: 'Choose Tambola Evening, Cassette X Spotify, or Both, and upload your payment screenshot.',
  },
  {
    num: '02',
    title: 'Receive Confirmation Email',
    desc: 'Get an email from The Common Bench Vijayawada with your unique Ticket ID.',
  },
  {
    num: '03',
    title: 'Collect Physical Ticket',
    desc: 'Show your confirmation email at the venue counter on the event day to collect your ticket.',
  },
];

export default function TicketSteps() {
  return (
    <section id="tickets" className="section">
      <div className="container">
        <SectionHeading
          prefix="HOW TO GET YOUR"
          boxed="TICKET"
          subtitle={EVENT_CONFIG.ticketRule}
        />

        <div className="steps-grid">
          {STEPS.map((s) => (
            <div key={s.num} className="step-card">
              <span className="step-card__num">{s.num}</span>
              <h3 className="step-card__title">{s.title}</h3>
              <p className="step-card__desc">{s.desc}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
