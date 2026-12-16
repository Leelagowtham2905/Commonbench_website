import { useState } from 'react';
import SectionHeading from './SectionHeading';
import { EVENT_CONFIG } from '../data/eventData';
import './GallerySection.css';

export default function GallerySection() {
  const images = EVENT_CONFIG.gallery;
  const [index, setIndex] = useState(0);
  const [touchStartX, setTouchStartX] = useState(null);

  const prev = () => setIndex((i) => (i - 1 + images.length) % images.length);
  const next = () => setIndex((i) => (i + 1) % images.length);

  const prevIndex = (index - 1 + images.length) % images.length;
  const nextIndex = (index + 1) % images.length;

  const handleTouchStart = (e) => setTouchStartX(e.touches[0].clientX);
  const handleTouchEnd = (e) => {
    if (touchStartX === null) return;
    const diff = touchStartX - e.changedTouches[0].clientX;
    if (diff > 40) next();
    if (diff < -40) prev();
    setTouchStartX(null);
  };

  return (
    <section id="gallery" className="section section--soft">
      <div className="edge-ring edge-ring--right" aria-hidden="true" />
      <div className="container">
        <SectionHeading
          prefix="OUR"
          boxed="GALLERY"
          subtitle="Moments from our community gatherings and live music nights."
        />

        <div
          className="gallery-carousel"
          onTouchStart={handleTouchStart}
          onTouchEnd={handleTouchEnd}
        >
          <button
            type="button"
            className="gallery-arrow gallery-arrow--left"
            onClick={prev}
            aria-label="Previous gallery image"
          >
            &#8249;
          </button>

          <div className="gallery-stage">
            <div className="gallery-side gallery-side--left" aria-hidden="true">
              <img src={images[prevIndex].src} alt="" loading="lazy" />
            </div>

            <figure className="gallery-center">
              <img
                src={images[index].src}
                alt={images[index].alt}
                loading="lazy"
              />
              <figcaption className="gallery-caption">
                {images[index].caption}
              </figcaption>
            </figure>

            <div className="gallery-side gallery-side--right" aria-hidden="true">
              <img src={images[nextIndex].src} alt="" loading="lazy" />
            </div>
          </div>

          <button
            type="button"
            className="gallery-arrow gallery-arrow--right"
            onClick={next}
            aria-label="Next gallery image"
          >
            &#8250;
          </button>
        </div>
      </div>
    </section>
  );
}
