import SectionHeading from './SectionHeading';
import { EVENT_CONFIG } from '../data/eventData';
import './RegisterSection.css';

export default function RegisterSection() {
  return (
    <section id="register" className="section section--dark">
      <div className="container">
        <SectionHeading
          boxed="REGISTER"
          suffix="NOW"
          subtitle="Book your spot for Tambola Evening, Cassette X Spotify, or Both."
        />

        <div className="register-box">
          <div className="register-box__content">
            <span className="register-box__badge">Official Registration</span>
            <h3 className="register-box__title">
              Ready to Join The Common Bench Vijayawada?
            </h3>
            <p className="register-box__desc">
              Click below to open the registration form, select your event(s),
              upload your payment screenshot, and receive your unique Ticket ID
              by email.
            </p>
            <a
              href={EVENT_CONFIG.form.viewUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-yellow register-box__btn"
            >
              Register Now &rarr;
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
