"use client";

import { useState } from "react";
import TruIcon from "./TruIcon";

export default function ContactGallery({ images }) {
  const [index, setIndex] = useState(0);
  const count = images.length;
  if (!count) return null;
  const current = images[index];

  function step(delta) {
    setIndex((value) => (value + delta + count) % count);
  }

  return (
    <div className="gen-gallery">
      <img src={current.src} alt={current.alt} />
      <button type="button" className="gen-gallery__nav gen-gallery__nav--prev" onClick={() => step(-1)} aria-label="Previous photo">
        <TruIcon name="chevron-left" />
      </button>
      <button type="button" className="gen-gallery__nav gen-gallery__nav--next" onClick={() => step(1)} aria-label="Next photo">
        <TruIcon name="chevron-right" />
      </button>
      <div className="gen-gallery__dots" role="tablist" aria-label="Photos">
        {images.map((image, i) => (
          <button
            key={image.src}
            type="button"
            role="tab"
            aria-selected={i === index}
            aria-label={`Photo ${i + 1}`}
            className={i === index ? "is-active" : undefined}
            onClick={() => setIndex(i)}
          />
        ))}
      </div>
    </div>
  );
}
