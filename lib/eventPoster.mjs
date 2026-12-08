import { readFileSync } from "fs";
import { dirname, join } from "path";
import { fileURLToPath } from "url";
import QRCode from "qrcode";

const MARKER = "\n---\n";
const W = 1080;

const logoPath = join(dirname(fileURLToPath(import.meta.url)), "../public/images/generator/logo.png");
const logoHref = `data:image/png;base64,${readFileSync(logoPath).toString("base64")}`;

function esc(value) {
  return String(value || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function wrap(text, maxChars) {
  const words = String(text || "").split(/\s+/).filter(Boolean);
  const lines = [];
  let line = "";
  for (const word of words) {
    const next = line ? `${line} ${word}` : word;
    if (next.length > maxChars && line) {
      lines.push(line);
      line = word;
    } else {
      line = next;
    }
  }
  if (line) lines.push(line);
  return lines;
}

function sentences(text) {
  return String(text || "")
    .split(/(?<=[.!?])\s+/)
    .map((part) => part.trim())
    .filter(Boolean);
}

function clock(iso) {
  return new Intl.DateTimeFormat("en-US", {
    timeZone: "America/Vancouver",
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
  })
    .format(new Date(iso))
    .toUpperCase();
}

function longDate(iso) {
  return new Intl.DateTimeFormat("en-US", {
    timeZone: "America/Vancouver",
    weekday: "long",
    month: "long",
    day: "numeric",
    year: "numeric",
  }).format(new Date(iso));
}

function shortPlace(location) {
  const place = String(location || "")
    .replace(/Thompson Rivers University/gi, "TRU")
    .replace(/Old Main\s*/gi, "")
    .split("·")[0]
    .trim();
  if (!place) return "TRU";
  return place.length > 32 ? `${place.slice(0, 30).trim()}…` : place;
}

function seriesFor(event) {
  const program = event.program || "";
  if (/business essentials/i.test(program) && event.tag === "Workshop") {
    return "BUSINESS ESSENTIALS WORKSHOP SERIES";
  }
  if (program) return program.toUpperCase();
  if (event.tag) return event.tag.toUpperCase();
  return "TRU GENERATOR";
}

function outcomeItems(event) {
  const raw = String(event.outcome || "").trim();
  if (!raw) return [];
  const bits = raw
    .split(/\s*;\s+|\s*•\s+/)
    .map((part) => part.replace(/\.$/, "").trim())
    .filter((part) => part.length > 2);
  return (bits.length ? bits : [raw.replace(/\.$/, "")]).slice(0, 3);
}

const THEMES = {
  Workshop: {
    name: "Workshop",
    paper: "#fbf4f1",
    wash: "#f6e4ea",
    wash2: "#f8e1d8",
    wash3: "#f3e7ea",
    ink: "#3d1438",
    muted: "#5c314c",
    brush: "#f3c3d0",
    pill: "#6b2a56",
    soft: "#f8e4ea",
    note: "#f7e7ea",
    line: "#c9a3b4",
    people: ["#6b2a56", "#d97858", "#8d4a6e", "#e08a62", "#c96b84"],
  },
  Mentorship: {
    name: "Mentorship",
    paper: "#f3fbfb",
    wash: "#dff4f4",
    wash2: "#e7f6f3",
    wash3: "#d5ecec",
    ink: "#003e51",
    muted: "#245868",
    brush: "#b7e4e2",
    pill: "#007b81",
    soft: "#e5f6f6",
    note: "#e7f4f4",
    line: "#9ec9c9",
    people: ["#003e51", "#00b0b9", "#0a6b74", "#7ec8c3", "#14919b"],
  },
  CEL: {
    name: "CEL",
    paper: "#f6f4fb",
    wash: "#e6e0f6",
    wash2: "#efe8fb",
    wash3: "#ddd6f3",
    ink: "#2c2158",
    muted: "#3d3568",
    brush: "#d4c6f2",
    pill: "#5b4baf",
    soft: "#efe8fb",
    note: "#f0ecf8",
    line: "#c4b8e6",
    people: ["#3d348b", "#7b6fd6", "#5145a8", "#9b8ee0", "#6a5acd"],
  },
  SFT: {
    name: "SFT",
    paper: "#fff8f2",
    wash: "#ffe6d2",
    wash2: "#fff0e4",
    wash3: "#ffd8bc",
    ink: "#6b2e12",
    muted: "#6b3a22",
    brush: "#f8c9a4",
    pill: "#c65a1e",
    soft: "#fff0e4",
    note: "#fff3e8",
    line: "#e8c4a8",
    people: ["#c65a1e", "#e07a32", "#8a3d16", "#f0a36a", "#a34b1c"],
  },
  Assessment: {
    name: "Assessment",
    paper: "#f4f7fb",
    wash: "#dce6f5",
    wash2: "#e8eef8",
    wash3: "#d3deef",
    ink: "#10243f",
    muted: "#243a58",
    brush: "#c5d4ee",
    pill: "#1d4e89",
    soft: "#e8eef8",
    note: "#eef3fa",
    line: "#b7c8e0",
    people: ["#1d4e89", "#3d6eae", "#163a66", "#7ea0cc", "#2a5f9e"],
  },
  Placement: {
    name: "Placement",
    paper: "#f4faf6",
    wash: "#d9f0e3",
    wash2: "#e7f6ee",
    wash3: "#cfe8da",
    ink: "#0e3d2c",
    muted: "#1e4d38",
    brush: "#b7e4c9",
    pill: "#1f7a4d",
    soft: "#e7f6ee",
    note: "#eef8f2",
    line: "#b7d4c4",
    people: ["#1f7a4d", "#3d9b6a", "#145c3a", "#7dcca0", "#2a8f5c"],
  },
  Deadline: {
    name: "Deadline",
    paper: "#f6f7f8",
    wash: "#e4e8ec",
    wash2: "#eef1f4",
    wash3: "#d9dfe5",
    ink: "#243038",
    muted: "#3a4750",
    brush: "#d5dde3",
    pill: "#3d4c57",
    soft: "#eef1f4",
    note: "#f0f3f5",
    line: "#c5ced4",
    people: ["#3d4c57", "#6a7c89", "#2c3a44", "#8fa0ac", "#4e6270"],
  },
};

export function paletteFor(event) {
  if (THEMES[event?.tag]) return THEMES[event.tag];
  const list = Object.values(THEMES);
  let index = 0;
  for (const char of String(event?.title || "")) index = (index + char.charCodeAt(0)) % list.length;
  return list[index];
}

function plain(value) {
  return String(value || "")
    .toLowerCase()
    .replace(/students leave with:\s*/g, "")
    .replace(/[^a-z0-9]+/g, "");
}

export function posterModel(event) {
  const outcomes = outcomeItems(event).map((item) => item.replace(/^students leave with:\s*/i, ""));
  const outcomePlain = plain(outcomes.join(" "));
  const usable = sentences(event.description).filter((line) => {
    const text = plain(line);
    if (!text || text === plain(event.title)) return false;
    if (/^students leave with\b/i.test(line)) return false;
    if (outcomePlain && (text.includes(outcomePlain) || outcomePlain.includes(text))) return false;
    return true;
  });
  const lead = (usable[0] || "").replace(/\.$/, "");
  const leadLines = wrap(lead, 34);
  const brush = lead && leadLines.length <= 2 ? lead : "";
  const blurb = !brush && lead ? lead : "";
  const note = usable.find((line) => /\bAI\b/.test(line) && line !== usable[0] && line.length <= 140) || "";
  const canRegister = event.tag !== "Deadline";
  return {
    title: event.title || "TRU Generator",
    series: seriesFor(event),
    brush,
    blurb,
    note,
    outcomes,
    date: event.start ? longDate(event.start) : "",
    time: !event.start || event.allDay ? "All day" : `${clock(event.start)} – ${clock(event.end || event.start)}`,
    place: shortPlace(event.location),
    freePizza: canRegister,
    canRegister,
    theme: paletteFor(event).name,
  };
}

export function eventFromRow(row) {
  const text = row?.description || "";
  const at = text.lastIndexOf(MARKER);
  let description = text;
  let details = {};
  if (at >= 0) {
    try {
      const parsed = JSON.parse(text.slice(at + MARKER.length));
      if (parsed?.source === "program_plan") {
        description = text.slice(0, at).trim();
        details = parsed;
      }
    } catch {
      /* keep the stored description */
    }
  }
  if (row?.details && typeof row.details === "object") details = { ...details, ...row.details };
  return {
    id: row.id,
    title: row.title,
    description,
    location: row.location || "",
    tag: row.tag || "",
    start: row.start_at || row.start,
    end: row.end_at || row.end,
    allDay: Boolean(details.allDay),
    outcome: details.outcome || "",
    program: details.program || "",
    note: details.note || "",
  };
}

function withPoster(description, poster) {
  const text = description || "";
  const at = text.lastIndexOf(MARKER);
  let body = text;
  let details = { source: "program_plan" };
  if (at >= 0) {
    try {
      const parsed = JSON.parse(text.slice(at + MARKER.length));
      if (parsed && typeof parsed === "object") {
        body = text.slice(0, at).trim();
        details = parsed.source ? parsed : { ...parsed, source: "program_plan" };
      }
    } catch {
      body = text;
    }
  }
  details.poster = poster;
  if (!details.source) details.source = "program_plan";
  return `${body}${MARKER}${JSON.stringify(details)}`;
}

function person(cx, cy, r, fill) {
  return `<g>
    <circle cx="${cx}" cy="${cy}" r="${r}" fill="${fill}"/>
    <circle cx="${cx}" cy="${cy - r * 0.12}" r="${r * 0.28}" fill="#fff7f4"/>
    <path d="M${cx - r * 0.42} ${cy + r * 0.46} a${r * 0.46} ${r * 0.32} 0 0 1 ${r * 0.84} 0" fill="#fff7f4"/>
  </g>`;
}

function icon(kind, x, y, ink) {
  if (kind === "target") {
    return `<g transform="translate(${x} ${y})" fill="none" stroke="${ink}" stroke-width="3">
      <circle cx="28" cy="28" r="16"/>
      <circle cx="28" cy="28" r="8"/>
      <circle cx="28" cy="28" r="2.5" fill="${ink}" stroke="none"/>
      <path d="M28 6 v6 M28 44 v6 M6 28 h6 M44 28 h6" stroke-linecap="round"/>
    </g>`;
  }
  if (kind === "chat") {
    return `<g transform="translate(${x} ${y})" fill="none" stroke="${ink}" stroke-width="3">
      <path d="M10 16 h28 a8 8 0 0 1 8 8 v10 a8 8 0 0 1 -8 8 H24 l-8 8 v-8 h-6 a8 8 0 0 1 -8 -8 V24 a8 8 0 0 1 8 -8z"/>
      <path d="M20 28 h16 M20 34 h10" stroke-linecap="round"/>
    </g>`;
  }
  return `<g transform="translate(${x} ${y})" fill="none" stroke="${ink}" stroke-width="3" stroke-linecap="round">
    <path d="M16 30 l8 8 16 -18"/>
    <circle cx="28" cy="28" r="18"/>
  </g>`;
}

function textBlock(lines, x, y, size, fill, weight, gap, anchor = "start") {
  return lines
    .map(
      (line, index) =>
        `<text x="${x}" y="${y + index * gap}" fill="${fill}" font-size="${size}" font-weight="${weight}" text-anchor="${anchor}">${esc(line)}</text>`,
    )
    .join("");
}

export async function posterSvg(event, registerUrl) {
  const model = posterModel(event);
  const c = paletteFor(event);
  const titleLines = wrap(model.title, 18).slice(0, 4);
  const titleSize = titleLines.length > 3 ? 52 : 60;
  let y = 188;
  const titleSvg = textBlock(titleLines, 64, y, titleSize, c.ink, 800, titleSize + 6);
  y += titleLines.length * (titleSize + 6) + 8;

  let brushSvg = "";
  if (model.brush) {
    const brushLines = wrap(model.brush, 34);
    const widest = Math.max(...brushLines.map((line) => line.length));
    const brushW = Math.min(620, widest * 15.5 + 48);
    brushSvg = `<rect x="58" y="${y - 32}" width="${brushW}" height="${brushLines.length * 34 + 18}" rx="10" fill="${c.brush}"/>
      ${textBlock(brushLines, 76, y, 26, c.ink, 700, 34)}`;
    y += brushLines.length * 34 + 26;
  }

  let blurbSvg = "";
  if (model.blurb) {
    const blurbLines = wrap(model.blurb, 46).slice(0, 3);
    blurbSvg = textBlock(blurbLines, 72, y, 20, c.muted, 500, 28);
    y += blurbLines.length * 28 + 16;
  }

  const qr = model.canRegister
    ? await QRCode.toDataURL(registerUrl, {
        margin: 1,
        width: 460,
        color: { dark: c.ink, light: "#ffffff" },
      })
    : "";

  const outcomesTop = y + 12;
  const cardCount = model.outcomes.length;
  const cardGap = 16;
  const cardsWidth = cardCount > 1 ? 620 : 420;
  const cardW = cardCount ? (cardsWidth - cardGap * (cardCount - 1)) / cardCount : 0;
  const icons = ["target", "chat", "check"];
  let cardsSvg = "";
  if (cardCount) {
    cardsSvg = `<rect x="64" y="${outcomesTop}" width="250" height="36" rx="18" fill="${c.pill}"/>
      <text x="189" y="${outcomesTop + 24}" fill="#fff" font-size="13" font-weight="700" text-anchor="middle" letter-spacing="1.2">KEY LEARNING OUTCOMES</text>`;
    const wrapped = model.outcomes.map((item) => wrap(item, cardCount === 1 ? 32 : 16).slice(0, 4));
    const lineCount = Math.max(...wrapped.map((lines) => lines.length));
    wrapped.forEach((lines, index) => {
      const x = 64 + index * (cardW + cardGap);
      cardsSvg += `<circle cx="${x + 36}" cy="${outcomesTop + 86}" r="34" fill="${c.soft}"/>
        ${icon(icons[index] || "check", x + 8, outcomesTop + 58, c.ink)}
        ${textBlock(lines, cardCount === 1 ? x + 84 : x + cardW / 2, outcomesTop + (cardCount === 1 ? 78 : 140), 16, c.ink, 600, 21, cardCount === 1 ? "start" : "middle")}`;
    });
    y = outcomesTop + (cardCount === 1 ? 78 + lineCount * 21 : 140 + lineCount * 21) + 16;
  }

  let noteSvg = "";
  if (model.note) {
    const noteLines = wrap(model.note, 52).slice(0, 2);
    noteSvg = `<rect x="64" y="${y}" width="620" height="${noteLines.length * 24 + 28}" rx="24" fill="${c.note}"/>
      ${textBlock(noteLines, 92, y + 28, 16, c.ink, 600, 24)}`;
    y += noteLines.length * 24 + 48;
  }

  const qrY = 430;
  const registerY = qrY + 252;
  const stackBottom = Math.max(y + 12, registerY + 64);
  const footerTop = stackBottom + (model.freePizza ? 88 : 28);
  const H = footerTop + 116;

  const network = `
    <circle cx="860" cy="250" r="118" fill="${c.wash}"/>
    <circle cx="980" cy="160" r="70" fill="${c.wash2}" opacity="0.85"/>
    <circle cx="760" cy="150" r="46" fill="${c.wash3}"/>
    ${person(860, 250, 54, c.people[0])}
    ${person(760, 168, 32, c.people[1])}
    ${person(980, 176, 34, c.people[2])}
    ${person(990, 300, 30, c.people[3])}
    ${person(748, 320, 28, c.people[4])}
    <path d="M792 190 C820 210 830 220 820 236" fill="none" stroke="${c.line}" stroke-width="2" stroke-dasharray="4 5"/>
    <path d="M900 210 C940 190 960 190 968 200" fill="none" stroke="${c.line}" stroke-width="2" stroke-dasharray="4 5"/>
    <path d="M900 280 C940 300 960 300 970 292" fill="none" stroke="${c.line}" stroke-width="2" stroke-dasharray="4 5"/>
  `;

  const qrBlock = model.canRegister
    ? `<rect x="770" y="${qrY}" width="246" height="246" rx="24" fill="#fff" stroke="${c.pill}" stroke-width="8"/>
      <image href="${qr}" x="788" y="${qrY + 16}" width="210" height="210"/>
      <path d="M720 ${registerY} C750 ${registerY - 30} 760 ${qrY + 210} 770 ${qrY + 200}" fill="none" stroke="${c.pill}" stroke-width="4" stroke-linecap="round"/>
      <rect x="770" y="${registerY}" width="246" height="48" rx="24" fill="${c.pill}"/>
      <text x="893" y="${registerY + 31}" fill="#fff" font-size="16" font-weight="800" text-anchor="middle" letter-spacing="1.3">REGISTER HERE</text>`
    : "";

  const pizza = model.freePizza
    ? `<g transform="translate(620 ${footerTop - 72})">
        <ellipse cx="34" cy="52" rx="30" ry="7" fill="#efd3a4"/>
        <path d="M34 6 L58 46 L10 46 Z" fill="#f6d36b" stroke="#e09a32" stroke-width="3" stroke-linejoin="round"/>
        <circle cx="30" cy="32" r="3.5" fill="#c44536"/>
        <circle cx="40" cy="38" r="2.5" fill="#c44536"/>
        <path d="M6 2 l6 8 M18 -2 l2 8" stroke="#e07a45" stroke-width="3" stroke-linecap="round"/>
      </g>
      <text x="710" y="${footerTop - 38}" fill="${c.ink}" font-size="20" font-weight="700" font-style="italic">Free pizza</text>
      <text x="710" y="${footerTop - 14}" fill="${c.ink}" font-size="20" font-weight="700" font-style="italic">after the workshop!</text>`
    : "";

  const dateLines = model.date.split(", ");
  const dateText =
    dateLines.length > 2
      ? `${esc(dateLines[0])},</tspan><tspan x="128" dy="22">${esc(dateLines.slice(1).join(", "))}`
      : esc(model.date);

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(model.title)} poster">
    <rect width="${W}" height="${H}" fill="${c.paper}"/>
    <circle cx="120" cy="80" r="160" fill="${c.wash}"/>
    <circle cx="980" cy="${H - 40}" r="180" fill="${c.wash2}"/>
    <circle cx="180" cy="${H - 80}" r="90" fill="${c.wash3}"/>
    <clipPath id="gmark"><rect x="196" y="32" width="42" height="58"/></clipPath>
    <image href="${logoHref}" x="196" y="32" width="132" height="58" clip-path="url(#gmark)"/>
    <text x="56" y="48" fill="#1f1f1f" font-size="13" font-weight="800" letter-spacing="0.6">THOMPSON</text>
    <text x="56" y="64" fill="#1f1f1f" font-size="13" font-weight="800" letter-spacing="0.6">RIVERS</text>
    <text x="56" y="80" fill="#1f1f1f" font-size="13" font-weight="800" letter-spacing="0.6">UNIVERSITY</text>
    <path d="M262 40 v48" stroke="#1f1f1f" stroke-width="2"/>
    <text x="280" y="78" fill="#1a1a1a" font-size="40" font-weight="800" letter-spacing="1">GENERATOR</text>
    <text x="64" y="128" fill="${c.ink}" font-size="15" font-weight="700" letter-spacing="2.4">${esc(model.series)}</text>
    ${titleSvg}
    ${brushSvg}
    ${blurbSvg}
    ${cardsSvg}
    ${noteSvg}
    ${network}
    ${qrBlock}
    ${pizza}
    <rect x="48" y="${footerTop}" width="984" height="92" rx="46" fill="${c.ink}"/>
    <circle cx="92" cy="${footerTop + 46}" r="22" fill="${c.paper}"/>
    <rect x="82" y="${footerTop + 38}" width="20" height="16" rx="2" fill="none" stroke="${c.ink}" stroke-width="2"/>
    <path d="M82 ${footerTop + 43} h20 M87 ${footerTop + 34} v6 M97 ${footerTop + 34} v6" fill="none" stroke="${c.ink}" stroke-width="2" stroke-linecap="round"/>
    <text x="128" y="${footerTop + (dateLines.length > 2 ? 40 : 52)}" fill="#fff" font-size="16" font-weight="700"><tspan>${dateText}</tspan></text>
    <circle cx="500" cy="${footerTop + 46}" r="22" fill="${c.paper}"/>
    <circle cx="500" cy="${footerTop + 46}" r="8" fill="none" stroke="${c.ink}" stroke-width="2"/>
    <path d="M500 ${footerTop + 42} v5 l4 2" fill="none" stroke="${c.ink}" stroke-width="2" stroke-linecap="round"/>
    <text x="536" y="${footerTop + 52}" fill="#fff" font-size="16" font-weight="700">${esc(model.time)}</text>
    <circle cx="820" cy="${footerTop + 46}" r="22" fill="${c.paper}"/>
    <path d="M820 ${footerTop + 36} c5 0 8 4 8 8 c0 6 -8 14 -8 14 s-8 -8 -8 -14 c0 -4 3 -8 8 -8z" fill="${c.ink}"/>
    <circle cx="820" cy="${footerTop + 44}" r="2.5" fill="${c.paper}"/>
    <text x="856" y="${footerTop + 52}" fill="#fff" font-size="16" font-weight="700">${esc(model.place)}</text>
    <style>text { font-family: "Segoe UI", Helvetica, Arial, sans-serif; }</style>
  </svg>`;
}

export async function storeEventPoster(supabase, row, origin) {
  const event = eventFromRow(row);
  const registerUrl = `${origin}/tru-generator/events/${event.id}${event.tag === "Deadline" ? "" : "#register"}`;
  const svg = await posterSvg(event, registerUrl);
  const path = `event-posters/${event.id}.svg`;
  const { error: uploadError } = await supabase.storage.from("media").upload(path, Buffer.from(svg), {
    contentType: "image/svg+xml",
    upsert: true,
  });
  if (uploadError) throw uploadError;

  const { data: pub } = supabase.storage.from("media").getPublicUrl(path);
  const model = posterModel(event);
  const poster = {
    path,
    imageUrl: pub?.publicUrl || "",
    freePizza: model.freePizza,
    theme: model.theme,
    series: model.series,
    title: model.title,
    date: model.date,
    time: model.time,
    location: model.place,
    outcomes: model.outcomes,
    storedAt: new Date().toISOString(),
  };
  const patch = { description: withPoster(row.description, poster) };
  if (row.details && typeof row.details === "object" && !Array.isArray(row.details)) {
    patch.details = { ...row.details, poster };
  }
  const { error } = await supabase.from("events").update(patch).eq("id", event.id);
  if (error) throw error;

  const { error: mediaError } = await supabase.from("media_assets").upsert(
    { path, alt: `${event.title} poster`, mime: "image/svg+xml" },
    { onConflict: "path" },
  );
  if (mediaError && !/schema cache|media_assets|does not exist/i.test(mediaError.message || "")) {
    throw mediaError;
  }
  return poster;
}
