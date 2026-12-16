import SectionHeading from './SectionHeading';
import './FleaLalaSection.css';

const FLEA_IMAGES = [
  { src: '/assets/flee-1.png', alt: 'Flea Lala Lifestyle & Fashion' },
  { src: '/assets/flee-2.png', alt: 'Flea Lala Arts & Crafts' },
  { src: '/assets/flee-3.png', alt: 'Flea Lala Paw Games' },
  { src: '/assets/flee-4.png', alt: 'Flea Lala Clothes & Stalls' },
];

const FLEA_CATEGORIES = ['Lifestyle', 'Fashion', 'Arts', 'Paw Games', 'Clothes'];

export default function FleaLalaSection() {
  return (
    <section id="flea-lala" className="section">
      <div className="container">
        <SectionHeading
          prefix="FLEA"
          boxed="LALA"
          subtitle="Add-On Experience • Lifestyle, Fashion, Arts, Paw Games & Clothes"
        />

        <div className="flea-tags">
          {FLEA_CATEGORIES.map((cat) => (
            <span key={cat} className="flea-tag">
              {cat}
            </span>
          ))}
        </div>

        <div className="flea-grid">
          {FLEA_IMAGES.map((item) => (
            <div key={item.src} className="flea-card">
              <img
                src={item.src}
                alt={item.alt}
                loading="lazy"
                className="flea-card__img"
              />
            </div>
          ))}
        </div>

        <div className="flea-ticket-wrap">
          <div className="ticket-stub">
            <span className="ticket-stub__label">Flea Lala Entry</span>
            <span className="ticket-stub__price">₹99/-</span>
          </div>
        </div>
      </div>
    </section>
  );
}
