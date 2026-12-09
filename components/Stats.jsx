"use client";

import { useEffect, useRef, useState } from "react";
import { COMPANIES_SUPPORTED } from "@/lib/siteImpact";

const STATS = [
  [2012, "", "", "Year established"],
  [COMPANIES_SUPPORTED, "", "+", "Companies supported"],
  [250, "", "+", "Entrepreneurs mentored one to one"],
  [150, "", "+", "Jobs created"],
  [42, "$", "M", "New revenue"],
  [8.8, "$", "M", "New investment"],
];

function statValue(value, prefix, suffix, progress) {
  const digits = Number.isInteger(value) ? 0 : 1;
  return `${prefix}${(value * progress).toFixed(digits)}${suffix}`;
}

export default function Stats() {
  const grid = useRef(null);
  const [progress, setProgress] = useState(1);

  useEffect(() => {
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (motion.matches) return;
    let frame;
    let start;
    function draw(now) {
      start ??= now;
      const elapsed = Math.min((now - start) / 850, 1);
      setProgress(1 - (1 - elapsed) ** 3);
      if (elapsed < 1) frame = requestAnimationFrame(draw);
    }
    const observer = new IntersectionObserver(entries => {
      if (!entries.some(entry => entry.isIntersecting && entry.intersectionRatio >= .2)) return;
      observer.disconnect();
      frame = requestAnimationFrame(draw);
    }, { threshold: .2 });
    const stop = () => {
      if (!motion.matches) return;
      observer.disconnect();
      cancelAnimationFrame(frame);
      setProgress(1);
    };
    observer.observe(grid.current);
    motion.addEventListener("change", stop);
    return () => {
      observer.disconnect();
      motion.removeEventListener("change", stop);
      cancelAnimationFrame(frame);
    };
  }, []);

  return (
    <section className="home-impact" aria-labelledby="home-impact-title">
      <div className="container">
        <h2 id="home-impact-title">Our impact in the Central Interior</h2>
        <dl className="home-impact__grid" ref={grid}>
          {STATS.map(([value, prefix, suffix, label], index) => (
            <div key={label}>
              <dt>{label}</dt>
              <dd>
                <span aria-hidden="true">{statValue(value, prefix, suffix, index === 0 ? 1 : progress)}</span>
                <span className="home-visually-hidden">{statValue(value, prefix, suffix, 1)}</span>
              </dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
