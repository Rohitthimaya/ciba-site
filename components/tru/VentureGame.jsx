"use client";

import { useEffect, useRef, useState } from "react";
import { track } from "@/components/Analytics";

/*
 * Venture Builder — the isometric 3D business game on the TRU Generator home page.
 * Each round poses a startup decision; every answer adds a floor to your HQ
 * (coloured by how sound the call was), moves your capital, customers, and
 * momentum, and the run ends in a verdict plus a nudge to get in touch for the
 * real thing. The 3D scene is pure CSS transforms — no libraries. Scenery
 * (clouds, the delivery car, the beacon) is decorative and respects
 * prefers-reduced-motion via CSS.
 */

const START = { cap: 25, cust: 0, mom: 50 };

const ROUNDS = [
  {
    q: "You have an idea and $25k in savings. First move?",
    choices: [
      {
        label: "Build the full product in stealth for six months",
        effect: { cap: -12, cust: 0, mom: -8 },
        tone: "risk",
        note: "Six months heads-down, zero feedback. The market moved while you weren't looking.",
      },
      {
        label: "Interview 30 potential customers first",
        effect: { cap: -2, cust: 4, mom: 12 },
        tone: "good",
        note: "Validation! Three of them ask to pilot whatever you build.",
      },
      {
        label: "Order branded hoodies and a slick logo",
        effect: { cap: -5, cust: 1, mom: 4 },
        tone: "ok",
        note: "Great hoodies. Still no product — but hey, you look like a company now.",
      },
    ],
  },
  {
    q: "Your prototype is rough but it works. What now?",
    choices: [
      {
        label: "Pilot it with three local businesses",
        effect: { cap: -3, cust: 8, mom: 8 },
        tone: "good",
        note: "Real users, real complaints, real progress. Two pilots convert to paying.",
      },
      {
        label: "Keep polishing until it's perfect",
        effect: { cap: -8, cust: 0, mom: -6 },
        tone: "risk",
        note: "Perfect is expensive. Your burn rate noticed before you did.",
      },
      {
        label: "Join an accelerator for mentorship",
        effect: { cap: -1, cust: 4, mom: 14 },
        tone: "good",
        note: "A mentor spots your pricing mistake in week one. Worth it already.",
      },
    ],
  },
  {
    q: "How do you price the product?",
    choices: [
      {
        label: "Undercut everyone — volume will save us",
        effect: { cap: -4, cust: 6, mom: -6 },
        tone: "risk",
        note: "Customers love it. Your accountant does not. The race to the bottom has no podium.",
      },
      {
        label: "Price on value, tested in customer interviews",
        effect: { cap: 6, cust: 4, mom: 6 },
        tone: "good",
        note: "Turns out people pay for outcomes. Margins appear for the first time.",
      },
      {
        label: "Copy the competitor's pricing page",
        effect: { cap: 2, cust: 2, mom: 0 },
        tone: "ok",
        note: "It works, sort of. You inherit their pricing mistakes along with their numbers.",
      },
    ],
  },
  {
    q: "A bigger competitor launches something similar.",
    choices: [
      {
        label: "Panic-pivot to a brand-new idea",
        effect: { cap: -6, cust: 0, mom: -12 },
        tone: "risk",
        note: "You threw away six months of learning to start from zero. Ouch.",
      },
      {
        label: "Double down on your niche and your customers",
        effect: { cap: 0, cust: 8, mom: 10 },
        tone: "good",
        note: "They serve everyone; you serve yours better. Churn drops to almost nil.",
      },
      {
        label: "Ignore them completely",
        effect: { cap: 0, cust: 0, mom: -4 },
        tone: "ok",
        note: "Confidence is good. A competitive teardown would have been better.",
      },
    ],
  },
  {
    q: "You need capital to grow. Where does it come from?",
    choices: [
      {
        label: "Pitch angels with your traction data",
        effect: { cap: 18, cust: 2, mom: 8 },
        tone: "good",
        note: "The pilot numbers do the talking. A cheque lands — and a great advisor with it.",
      },
      {
        label: "Max out the credit cards",
        effect: { cap: 8, cust: 0, mom: -8 },
        tone: "risk",
        note: "Fast money, heavy interest. Every bad month now costs double.",
      },
      {
        label: "Apply for regional grants and programs",
        effect: { cap: 14, cust: 0, mom: 6 },
        tone: "good",
        note: "Non-dilutive funding clears. Paperwork hurt; the runway didn't.",
      },
    ],
  },
  {
    q: "Time for your first hire.",
    choices: [
      {
        label: "A salesperson to chase revenue",
        effect: { cap: -6, cust: 12, mom: 0 },
        tone: "good",
        note: "They close three deals in month one. You should have hired sooner.",
      },
      {
        label: "Your best friend — role TBD",
        effect: { cap: -6, cust: 0, mom: -8 },
        tone: "risk",
        note: "Great friend, unclear job. Now every disagreement is personal.",
      },
      {
        label: "An engineer to automate operations",
        effect: { cap: -6, cust: 4, mom: 8 },
        tone: "good",
        note: "Onboarding drops from two weeks to two days. Customers notice.",
      },
    ],
  },
  {
    q: "You're working 80-hour weeks, and it's showing.",
    choices: [
      {
        label: "Push through — sleep is for exits",
        effect: { cap: 0, cust: 0, mom: -10 },
        tone: "risk",
        note: "You snap at a customer and ship a broken build in the same week.",
      },
      {
        label: "Build a weekly rhythm and delegate",
        effect: { cap: 0, cust: 2, mom: 10 },
        tone: "good",
        note: "The company runs without you for a whole day. That's a feature, not a threat.",
      },
      {
        label: "Take a week off to reset",
        effect: { cap: -2, cust: 0, mom: 2 },
        tone: "ok",
        note: "You come back clearer. The inbox survived. Mostly.",
      },
    ],
  },
  {
    q: "Customers keep asking about AI features.",
    choices: [
      {
        label: "Slap “AI-powered” on the website",
        effect: { cap: 0, cust: 2, mom: -8 },
        tone: "risk",
        note: "The demo call goes badly when someone asks what the AI actually does.",
      },
      {
        label: "Run a small AI pilot on one real workflow",
        effect: { cap: -4, cust: 6, mom: 12 },
        tone: "good",
        note: "One workflow, measured results, honest claims. It sells itself.",
      },
      {
        label: "Wait for the hype to pass",
        effect: { cap: 0, cust: 0, mom: -4 },
        tone: "ok",
        note: "The hype didn't pass. Two competitors shipped something useful.",
      },
    ],
  },
  {
    q: "An out-of-province buyer offers to acquire you.",
    choices: [
      {
        label: "Sell everything and ride into the sunset",
        effect: { cap: 30, cust: 0, mom: -15 },
        tone: "ok",
        note: "A clean exit. The team relocates; the logo hoodie becomes a collector's item.",
      },
      {
        label: "Decline — build a regional anchor company",
        effect: { cap: 0, cust: 8, mom: 12 },
        tone: "good",
        note: "You stay, you hire locally, and the next founders come to you for advice.",
      },
      {
        label: "Negotiate a partnership instead",
        effect: { cap: 10, cust: 4, mom: 6 },
        tone: "good",
        note: "Their distribution, your product. Everyone wins — especially your customers.",
      },
    ],
  },
];

const TIERS = [
  { min: 195, title: "Regional Anchor Company", blurb: "Hiring locally, shipping globally. The Central Interior's next success story." },
  { min: 150, title: "Scale-Up Ready", blurb: "Traction, team, and runway. You're exactly who accelerators love to meet." },
  { min: 100, title: "Growing Venture", blurb: "Real customers and real momentum. The next decisions matter most." },
  { min: -Infinity, title: "Scrappy Side Hustle", blurb: "It lives! A little guidance would go a long way from here." },
];

const MILESTONES = [
  [2, "The Garage"],
  [4, "First Office"],
  [7, "Scale-Up HQ"],
  [Infinity, "Regional Anchor"],
];

const CONFETTI_COLORS = ["#007b81", "#35a8ad", "#fdb930", "#ffcd00", "#003e51"];

const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));

/* A CSS cuboid in the Z-up scene: top face plus four walls built from one div each. */
function Box({ x, y, w, d, h, z = 0, className = "" }) {
  return (
    <div
      className={`vg-box ${className}`}
      style={{
        width: w,
        height: d,
        transform: `translate3d(${x}px, ${y}px, ${z}px)`,
        "--w": `${w}px`,
        "--d": `${d}px`,
        "--h": `${h}px`,
      }}
    >
      <i className="vg-face vg-face--top" />
      <i className="vg-face vg-face--n" />
      <i className="vg-face vg-face--s" />
      <i className="vg-face vg-face--e" />
      <i className="vg-face vg-face--w" />
    </div>
  );
}

function Tree({ x, y }) {
  return (
    <>
      <Box x={x} y={y} w={6} d={6} h={10} className="vg-trunk" />
      <Box x={x - 6} y={y - 6} w={18} d={18} h={16} z={10} className="vg-canopy" />
    </>
  );
}

const FLOOR_W = 110;
const FLOOR_H = 26;
const BASE_H = 14;

export default function VentureGame({ contactHref = "/tru-generator/contact" }) {
  const [round, setRound] = useState(0);
  const [stats, setStats] = useState(START);
  const [floors, setFloors] = useState([]); // tone per completed round
  const [note, setNote] = useState("");
  const [last, setLast] = useState(null); // last effect, for the +/- badges
  const [bust, setBust] = useState(false);

  const spinRef = useRef(null);
  const angle = useRef(-32);
  const drag = useRef(null);

  /* Slow auto-rotation; pauses while dragging and under prefers-reduced-motion. */
  useEffect(() => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let raf;
    const tick = () => {
      if (!drag.current && !reduced) angle.current += 0.1;
      if (spinRef.current) {
        spinRef.current.style.transform = `rotateZ(${angle.current}deg)`;
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, []);

  const onPointerDown = (e) => {
    drag.current = e.clientX;
    e.currentTarget.setPointerCapture(e.pointerId);
  };
  const onPointerMove = (e) => {
    if (drag.current == null) return;
    angle.current += (e.clientX - drag.current) * 0.45;
    drag.current = e.clientX;
  };
  const onPointerUp = () => {
    drag.current = null;
  };

  const done = round >= ROUNDS.length;
  const over = done || bust;
  const towerTop = BASE_H + floors.length * FLOOR_H;

  function choose(choice) {
    const next = {
      cap: stats.cap + choice.effect.cap,
      cust: Math.max(0, stats.cust + choice.effect.cust),
      mom: clamp(stats.mom + choice.effect.mom, 0, 100),
    };
    const nextRound = round + 1;
    const score = next.cap + next.cust * 2 + next.mom;
    track("game_choice", {
      round: round + 1,
      tone: choice.tone,
      cap: next.cap,
      cust: next.cust,
      mom: next.mom,
    });
    setStats(next);
    setFloors((f) => [...f, choice.tone]);
    setNote(choice.note);
    setLast({ ...choice.effect, id: round });
    if (next.cap <= 0) {
      setBust(true);
      track("game_bust", { round: nextRound, cap: next.cap, cust: next.cust, mom: next.mom, score });
    } else if (nextRound >= ROUNDS.length) {
      setRound(nextRound);
      const tier = TIERS.find((t) => score >= t.min);
      track("game_complete", {
        round: nextRound,
        cap: next.cap,
        cust: next.cust,
        mom: next.mom,
        score,
        tier: tier?.title || "",
      });
    } else {
      setRound(nextRound);
    }
  }

  function restart() {
    track("game_restart", { from_round: round, bust: bust || false });
    setRound(0);
    setStats(START);
    setFloors([]);
    setNote("");
    setLast(null);
    setBust(false);
    track("game_start", { restart: true });
  }

  useEffect(() => {
    track("game_start", { restart: false });
  }, []);

  const score = stats.cap + stats.cust * 2 + stats.mom;
  const tier = TIERS.find((t) => score >= t.min);
  const milestone = MILESTONES.find(([max]) => floors.length < max)[1];

  function onCta(kind) {
    track("cta_click", {
      kind,
      round,
      bust: bust || false,
      done: round >= ROUNDS.length,
    });
  }

  const deltaBadge = (key) => {
    if (!last || !last[key]) return null;
    const v = last[key];
    const text =
      key === "cap"
        ? `${v > 0 ? "+" : "−"}$${Math.abs(v)}k`
        : `${v > 0 ? "+" : "−"}${Math.abs(v)}`;
    return (
      <span key={`${last.id}-${key}`} className={`vg-delta ${v > 0 ? "vg-delta--up" : "vg-delta--down"}`}>
        {text}
      </span>
    );
  };

  return (
    <div className="vg">
      <div
        className="vg-stage"
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerUp}
        role="img"
        aria-label={`Isometric 3D headquarters with ${floors.length} floor${floors.length === 1 ? "" : "s"}. Drag to rotate.`}
      >
        <div className="vg-sky" aria-hidden="true">
          <i className="vg-cloud vg-cloud--1" />
          <i className="vg-cloud vg-cloud--2" />
          <i className="vg-cloud vg-cloud--3" />
        </div>
        <div className="vg-tilt">
          <div className="vg-spin" ref={spinRef}>
            <div className="vg-ground" />
            <div className="vg-road" />
            <Tree x={-122} y={68} />
            <Tree x={96} y={-116} />
            <Tree x={108} y={88} />
            <Tree x={-115} y={-108} />
            {/* company sign by the entrance */}
            <Box x={-2} y={94} w={4} d={4} h={12} className="vg-trunk" />
            <Box x={-13} y={92} w={26} d={4} h={10} z={12} className="vg-sign" />
            {/* delivery car looping the plot */}
            <div className="vg-car" aria-hidden="true">
              <Box x={-8} y={-4.5} w={16} d={9} h={5} className="vg-car-body" />
              <Box x={-4} y={-3} w={7} d={6} h={4} z={5} className="vg-car-cab" />
            </div>
            <Box x={-65} y={-65} w={130} d={130} h={BASE_H} className="vg-podium" />
            {floors.map((tone, i) => (
              <div className="vg-drop" key={i}>
                <Box
                  x={-FLOOR_W / 2}
                  y={-FLOOR_W / 2}
                  w={FLOOR_W}
                  d={FLOOR_W}
                  h={FLOOR_H}
                  z={BASE_H + i * FLOOR_H}
                  className={`vg-floor vg-floor--${tone}`}
                />
              </div>
            ))}
            {done && !bust && (
              <div className="vg-drop">
                <Box x={-3} y={-3} w={6} d={6} h={34} z={towerTop} className="vg-antenna" />
                <span className="vg-beacon" style={{ transform: `translate3d(-5px, -5px, ${towerTop + 36}px)` }} />
              </div>
            )}
          </div>
        </div>
        <span className="vg-milestone">{milestone}</span>
        <span className="vg-hint">drag to spin</span>
        {done && !bust && (
          <div className="vg-confetti" aria-hidden="true">
            {Array.from({ length: 26 }, (_, i) => (
              <i
                key={i}
                style={{
                  left: `${(i * 37) % 100}%`,
                  background: CONFETTI_COLORS[i % CONFETTI_COLORS.length],
                  animationDelay: `${(i % 9) * 0.18}s`,
                  animationDuration: `${2.4 + (i % 5) * 0.35}s`,
                }}
              />
            ))}
          </div>
        )}
      </div>

      <div className="vg-panel">
        <div className="vg-panel__head">
          <p className="vg-kicker">Venture Builder</p>
          <div className="vg-dots" aria-label={`Decision ${Math.min(round + 1, ROUNDS.length)} of ${ROUNDS.length}`}>
            {ROUNDS.map((_, i) => (
              <i
                key={i}
                className={
                  i < floors.length ? "is-done" : i === round && !over ? "is-current" : undefined
                }
              />
            ))}
          </div>
        </div>

        <div className="vg-stats" aria-label="Venture stats">
          <div className="vg-stat">
            <span className="vg-stat__label">Capital</span>
            <span className="vg-stat__value">
              ${Math.max(0, stats.cap)}k {deltaBadge("cap")}
            </span>
            <span className="vg-bar"><i style={{ width: `${clamp((stats.cap / 60) * 100, 0, 100)}%` }} /></span>
          </div>
          <div className="vg-stat">
            <span className="vg-stat__label">Customers</span>
            <span className="vg-stat__value">
              {stats.cust} {deltaBadge("cust")}
            </span>
            <span className="vg-bar"><i style={{ width: `${clamp((stats.cust / 50) * 100, 0, 100)}%` }} /></span>
          </div>
          <div className="vg-stat">
            <span className="vg-stat__label">Momentum</span>
            <span className="vg-stat__value">
              {stats.mom}% {deltaBadge("mom")}
            </span>
            <span className="vg-bar"><i style={{ width: `${stats.mom}%` }} /></span>
          </div>
        </div>

        {note && <p className="vg-note" aria-live="polite">{note}</p>}

        {!over && (
          <div className="vg-round">
            <p className="vg-progress">Decision {round + 1} of {ROUNDS.length}</p>
            <h3 className="vg-question">{ROUNDS[round].q}</h3>
            <div className="vg-choices">
              {ROUNDS[round].choices.map((c) => (
                <button key={c.label} type="button" className="vg-choice" onClick={() => choose(c)}>
                  {c.label}
                </button>
              ))}
            </div>
          </div>
        )}

        {bust && (
          <div className="vg-end">
            <h3 className="vg-question">Out of runway!</h3>
            <p>
              Even great founders run out of road — that&apos;s exactly what mentors and
              accelerators are for.
            </p>
            <div className="vg-actions">
              <button type="button" className="vg-btn" onClick={restart}>Try again</button>
              <a
                className="vg-btn vg-btn--gold"
                href={contactHref}
                onClick={() => onCta("mentor")}
              >
                Talk to a real mentor
              </a>
            </div>
          </div>
        )}

        {done && !bust && (
          <div className="vg-end">
            <p className="vg-progress">Final verdict</p>
            <h3 className="vg-question">{tier.title}</h3>
            <p>{tier.blurb}</p>
            <p className="vg-score">
              ${Math.max(0, stats.cap)}k capital · {stats.cust} customers · {stats.mom}% momentum
            </p>
            <div className="vg-actions">
              <button type="button" className="vg-btn" onClick={restart}>Play again</button>
              <a
                className="vg-btn vg-btn--gold"
                href={contactHref}
                onClick={() => onCta("build")}
              >
                Build it for real — contact us
              </a>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
