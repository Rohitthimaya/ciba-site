"use client";

import Image from "next/image";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";

const PHOTOS = [
  ["/images/generator/drone-field.webp", "Field testing a drone", "A drone hovering in a field with its operators", "field"],
  ["/images/about.jpg", "A workshop with CIBA", "Entrepreneurs discussing their work around a meeting table", "workshop"],
  ["/images/generator/tru-campus.webp", "Thompson Rivers University", "People walking past a building at Thompson Rivers University", "campus"],
];
const ROTATION_MS = 8000;
const MOTION_QUERY = "(prefers-reduced-motion: reduce)";
const SLIDE_SIZES = "(max-width: 820px) 73vw, (max-width: 1390px) 53vw, 730px";
const STATIC_SIZES = [
  "(max-width: 480px) 92vw, (max-width: 1390px) 30vw, 421px",
  "(max-width: 480px) 45vw, (max-width: 1390px) 30vw, 421px",
];
const wrap = index => (index + PHOTOS.length) % PHOTOS.length;

function subscribeMotion(notify) {
  const media = window.matchMedia(MOTION_QUERY);
  media.addEventListener("change", notify);
  return () => media.removeEventListener("change", notify);
}

function Arrow({ direction }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7">
      <path d={direction === "back" ? "M20 12H5m7 7-7-7 7-7" : "M4 12h15m-7-7 7 7-7 7"} />
    </svg>
  );
}

export default function HeroGallery() {
  const reduced = useSyncExternalStore(subscribeMotion, () => window.matchMedia(MOTION_QUERY).matches, () => false);
  const [{ index, direction }, setSlide] = useState({ index: 0, direction: 0 });
  const [playing, setPlaying] = useState(true);
  const [hovered, setHovered] = useState(false);
  const [inView, setInView] = useState(false);
  const [visible, setVisible] = useState(false);
  const [enhanced, setEnhanced] = useState(false);
  const [dragging, setDragging] = useState(false);
  const gallery = useRef(null);
  const gesture = useRef(null);

  useEffect(() => {
    const updateVisibility = () => setVisible(!document.hidden);
    updateVisibility();
    document.addEventListener("visibilitychange", updateVisibility);
    const observer = new IntersectionObserver(([entry]) => setInView(entry.intersectionRatio >= 0.25), { threshold: 0.25 });
    observer.observe(gallery.current);
    setEnhanced(true);
    return () => {
      document.removeEventListener("visibilitychange", updateVisibility);
      observer.disconnect();
    };
  }, []);

  const rotating = playing && !hovered && !dragging && !reduced && inView && visible;
  const next = wrap(index + 1);
  useEffect(() => {
    if (!rotating) return;
    const timeout = window.setTimeout(() => setSlide({ index: wrap(index + 1), direction: 1 }), ROTATION_MS);
    return () => window.clearTimeout(timeout);
  }, [index, rotating]);

  function step(direction) {
    setPlaying(false);
    setSlide(current => ({ index: wrap(current.index + direction), direction }));
  }

  function onKeyDown(event) {
    if (reduced || event.altKey || event.ctrlKey || event.metaKey || !["ArrowLeft", "ArrowRight"].includes(event.key)) return;
    event.preventDefault();
    step(event.key === "ArrowLeft" ? -1 : 1);
  }

  function beginSwipe(event) {
    if (reduced || !event.isPrimary || event.button !== 0) return;
    gesture.current = {
      id: event.pointerId,
      x: event.clientX,
      y: event.clientY,
      limit: event.currentTarget.clientWidth * .2,
      sampleX: event.clientX,
      sampleTime: event.timeStamp,
      velocity: 0,
    };
    setDragging(true);
    event.currentTarget.setPointerCapture(event.pointerId);
  }

  function moveSwipe(event) {
    const start = gesture.current;
    if (reduced || start?.id !== event.pointerId) return;
    const x = event.clientX - start.x;
    if (Math.abs(x) <= Math.abs(event.clientY - start.y) * 1.15) return;
    if (event.timeStamp > start.sampleTime) {
      start.velocity = (event.clientX - start.sampleX) / (event.timeStamp - start.sampleTime);
      start.sampleX = event.clientX;
      start.sampleTime = event.timeStamp;
    }
    const shift = Math.max(-start.limit, Math.min(start.limit, x * .68));
    event.currentTarget.style.setProperty("--drag-x", `${shift}px`);
  }

  function finishSwipe(event) {
    const start = gesture.current;
    if (start?.id !== event.pointerId) return;
    gesture.current = null;
    setDragging(false);
    event.currentTarget.style.removeProperty("--drag-x");
    if (reduced || event.type !== "pointerup") return;
    const x = event.clientX - start.x;
    const y = event.clientY - start.y;
    const flick = event.timeStamp - start.sampleTime < 90 && Math.abs(start.velocity) > .45 && x * start.velocity > 0;
    if (Math.abs(x) >= (flick ? 18 : 44) && Math.abs(x) > Math.abs(y) * 1.35) step(x < 0 ? 1 : -1);
  }

  return (
    <div
      className="hero-gallery"
      role="group"
      aria-label="Photos from CIBA and TRU Generator"
      aria-roledescription={reduced ? undefined : "carousel"}
      data-enhanced={enhanced ? "" : undefined}
      ref={gallery}
      onKeyDown={onKeyDown}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      onFocus={(event) => {
        if (event.target.matches(":focus-visible") && !event.currentTarget.contains(event.relatedTarget)) setPlaying(false);
      }}
    >
      <ul
        className="hero-gallery__stage"
        data-dragging={dragging ? "" : undefined}
        onPointerDown={beginSwipe}
        onPointerMove={moveSwipe}
        onPointerUp={finishSwipe}
        onPointerCancel={finishSwipe}
        onLostPointerCapture={finishSwipe}
      >
        {PHOTOS.map(([src, , alt, crop], photo) => {
          const position = photo === index ? "current" : photo === next ? "next" : "previous";
          const crossed = direction !== 0 && position === (direction > 0 ? "next" : "previous");
          return (
            <li className="hero-gallery__print" key={src} data-position={position} data-crossed={crossed ? "" : undefined} data-crop={crop} aria-hidden={!reduced && position !== "current" ? true : undefined}>
              <Image
                src={src}
                alt={alt}
                fill
                preload={photo === 0}
                loading={photo === 0 ? undefined : "lazy"}
                sizes={reduced ? STATIC_SIZES[photo === 0 ? 0 : 1] : SLIDE_SIZES}
                draggable={false}
              />
            </li>
          );
        })}
      </ul>
      <div className="hero-gallery__footer">
        <p className="hero-gallery__caption" aria-live={playing ? "off" : "polite"} aria-atomic="true">
          <span key={index}>{PHOTOS[index][1]}</span>
        </p>
        <div className="hero-gallery__controls">
          <button type="button" className="hero-gallery__previous" onClick={() => step(-1)} aria-label="Previous photo"><Arrow direction="back" /></button>
          <button type="button" className="hero-gallery__next" onClick={() => step(1)} aria-label="Next photo"><Arrow direction="forward" /></button>
          <button type="button" className="hero-gallery__pause" onClick={() => setPlaying(current => !current)} aria-label={playing ? "Pause photo rotation" : "Play photo rotation"}>
            <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7">
              <path d={playing ? "M9 5v14m6-14v14" : "M8 5l11 7-11 7z"} />
            </svg>
          </button>
        </div>
      </div>
    </div>
  );
}
