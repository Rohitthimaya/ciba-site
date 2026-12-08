"use client";

import Image from "next/image";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";

const PHOTOS = [
  ["/images/generator/hero.png", "Field testing a drone", "Two people with a drone in a field", "field"],
  ["/images/hero/hero-3.jpeg", "Learning together at CIBA", "An audience watching a presentation"],
  ["/images/hero/hero-1.jpeg", "The CIBA community", "A group posing behind the CIBA banner"],
  ["/images/hero/hero-2.jpeg", "A room full of ideas", "People seated around tables during a talk"],
  ["/images/hero/hero-4.jpeg", "Sharing work with the community", "Three presenters next to a projection screen"],
  ["/images/hero/hero-5.jpeg", "Together at a CIBA event", "Five attendees posing for a photograph"],
  ["/images/hero/hero-6.jpeg", "Meeting the CIBA community", "Attendees posing together in a meeting room"],
  ["/images/hero/hero-7.jpeg", "A talk at TRU", "A speaker at a lectern in front of an audience"],
  ["/images/hero/hero-8.jpeg", "Regional innovation networking", "Attendees behind a welcome sign at a networking event"],
];
const ROTATION_MS = 7000;
const MOTION_QUERY = "(prefers-reduced-motion: reduce)";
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
  const [index, setIndex] = useState(0);
  const [playing, setPlaying] = useState(true);
  const [hovered, setHovered] = useState(false);
  const [inView, setInView] = useState(false);
  const [visible, setVisible] = useState(false);
  const [enhanced, setEnhanced] = useState(false);
  const gallery = useRef(null);
  const gesture = useRef(null);

  useEffect(() => {
    const updateVisibility = () => setVisible(!document.hidden);
    updateVisibility();
    document.addEventListener("visibilitychange", updateVisibility);
    const observer = new IntersectionObserver(([entry]) => setInView(entry.isIntersecting), { threshold: 0.25 });
    observer.observe(gallery.current);
    setEnhanced(true);
    return () => {
      document.removeEventListener("visibilitychange", updateVisibility);
      observer.disconnect();
    };
  }, []);

  const rotating = playing && !hovered && !reduced && inView && visible;
  useEffect(() => {
    if (!rotating) return;
    const timeout = window.setTimeout(() => setIndex(wrap(index + 1)), ROTATION_MS);
    return () => window.clearTimeout(timeout);
  }, [index, rotating]);

  function step(direction) {
    setPlaying(false);
    setIndex(current => wrap(current + direction));
  }

  function onKeyDown(event) {
    if (reduced || event.altKey || event.ctrlKey || event.metaKey || !["ArrowLeft", "ArrowRight"].includes(event.key)) return;
    event.preventDefault();
    step(event.key === "ArrowLeft" ? -1 : 1);
  }

  function beginSwipe(event) {
    if (reduced || !event.isPrimary || event.button !== 0) return;
    gesture.current = { id: event.pointerId, x: event.clientX, y: event.clientY };
    event.currentTarget.setPointerCapture(event.pointerId);
  }

  function endSwipe(event) {
    const start = gesture.current;
    if (start?.id !== event.pointerId) return;
    gesture.current = null;
    const x = event.clientX - start.x;
    const y = event.clientY - start.y;
    if (!reduced && Math.abs(x) >= 38 && Math.abs(x) > Math.abs(y) * 1.35) step(x < 0 ? 1 : -1);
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
        onPointerDown={beginSwipe}
        onPointerUp={endSwipe}
        onLostPointerCapture={() => { gesture.current = null; }}
      >
        {PHOTOS.map(([src, caption, alt, crop], photo) => {
          const position = photo === index ? "current" : photo === wrap(index - 1) ? "previous" : photo === wrap(index + 1) ? "next" : "rest";
          return (
            <li className="hero-gallery__print" key={src} data-position={position} data-crop={crop} aria-hidden={!reduced && position !== "current" ? true : undefined}>
              <Image
                src={src}
                alt={alt}
                fill
                preload={photo === 0}
                loading={photo === 0 ? undefined : "lazy"}
                sizes={reduced ? "(max-width: 740px) 31vw, 230px" : "(max-width: 740px) 73vw, (max-width: 1110px) 46vw, 510px"}
                draggable={false}
              />
            </li>
          );
        })}
      </ul>
      <div className="hero-gallery__footer">
        <p className="hero-gallery__caption" aria-live={playing ? "off" : "polite"} aria-atomic="true">
          <span className="hero-gallery__number">{String(index + 1).padStart(2, "0")} / {String(PHOTOS.length).padStart(2, "0")}</span>
          <span>{PHOTOS[index][1]}</span>
        </p>
        <div className="hero-gallery__controls">
          <button type="button" onClick={() => setPlaying(current => !current)} aria-label={playing ? "Pause photo rotation" : "Play photo rotation"}>
            <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7">
              <path d={playing ? "M9 5v14m6-14v14" : "M8 5l11 7-11 7z"} />
            </svg>
          </button>
          <button type="button" onClick={() => step(-1)} aria-label="Previous photo"><Arrow direction="back" /></button>
          <button type="button" onClick={() => step(1)} aria-label="Next photo"><Arrow direction="forward" /></button>
        </div>
      </div>
    </div>
  );
}
