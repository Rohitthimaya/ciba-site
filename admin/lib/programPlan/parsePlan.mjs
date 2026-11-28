/**
 * Turns a CIBA / TRU Generator program document into programs and calendar sessions.
 * Reads the 2027 program plan (a public-program table and a proposed calendar) and the
 * 2027 event briefing (a "When …" block for each session). Internal setup notes stay
 * off the public calendar.
 */

const MONTHS = {
  jan: 0,
  feb: 1,
  mar: 2,
  apr: 3,
  may: 4,
  jun: 5,
  jul: 6,
  aug: 7,
  sep: 8,
  oct: 9,
  nov: 10,
  dec: 11,
};

const MONTH = "Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec";
const MONTH_WORD =
  "January|February|March|April|May|June|July|August|September|October|November|December|Jan|Feb|Mar|Apr|Jun|Jul|Aug|Sep|Sept|Oct|Nov|Dec";
const TIME =
  "\\d{1,2}(?::\\d{2})?\\s*(?:a\\.m\\.|p\\.m\\.)?\\s*[\\u2013-]\\s*\\d{1,2}(?::\\d{2})?\\s*(?:a\\.m\\.|p\\.m\\.)";

const REGISTER_URL = "https://www.tru.ca/forms/generator/contact/";
const MENTORSHIP_LOCATION = "Old Main OM 1662, Thompson Rivers University";
const CAMPUS_LOCATION = "TRU Generator, Thompson Rivers University";

const SFT_WEEKS = [
  "Week 1 covers customer evidence and the business model.",
  "Week 2 covers MVP design, validation, and financial assumptions.",
  "Week 3 covers pitching, milestones, and financing or commercialization referrals.",
];

function monthIndex(name) {
  return MONTHS[name.slice(0, 3).toLowerCase()];
}

function pad(n) {
  return String(n).padStart(2, "0");
}

function kamloopsOffset(date) {
  const zone = new Intl.DateTimeFormat("en-US", {
    timeZone: "America/Vancouver",
    timeZoneName: "longOffset",
  })
    .formatToParts(new Date(`${date}T12:00:00Z`))
    .find((part) => part.type === "timeZoneName")?.value;
  return (zone || "GMT-08:00").slice(3) || "-08:00";
}

function atKamloops(year, month, day, hours, minutes) {
  const date = `${year}-${pad(month + 1)}-${pad(day)}`;
  const offset = kamloopsOffset(date);
  return new Date(`${date}T${pad(hours)}:${pad(minutes)}:00${offset}`).toISOString();
}

function parseClock(token, meridiem) {
  const [rawHour, rawMinute] = token.split(":");
  let hour = Number(rawHour);
  const minute = Number(rawMinute || 0);
  const mer = (meridiem || "").toLowerCase();
  if (mer.startsWith("p") && hour < 12) hour += 12;
  if (mer.startsWith("a") && hour === 12) hour = 0;
  return { hour, minute };
}

function parseTimeRange(text) {
  const match = String(text || "").match(
    /(\d{1,2}(?::\d{2})?)\s*(a\.m\.|p\.m\.)?\s*[\u2013-]\s*(\d{1,2}(?::\d{2})?)\s*(a\.m\.|p\.m\.)/i,
  );
  if (!match) return null;
  const endMer = match[4];
  const start = parseClock(match[1], match[2] || endMer);
  const end = parseClock(match[3], endMer);
  return { start, end, label: match[0].replace(/\s+/g, " ") };
}

function classify(title) {
  const t = title.toLowerCase();
  if (t.includes("sft") || t.includes("startup foundation")) {
    return { tag: "SFT", program: "Startup Foundation Training" };
  }
  if (
    t.includes("mock interview") ||
    t.includes("skills story") ||
    t.includes("résumé") ||
    t.includes("resume") ||
    t.includes("cover letter")
  ) {
    return { tag: "CEL", program: "AI Career Workshops with CEL" };
  }
  if (t.includes("assessment")) {
    return { tag: "Assessment", program: "Business Essentials and Applied AI" };
  }
  if (t.includes("squad") || t.includes("placement") || t.includes("founder")) {
    return { tag: "Placement", program: "Mentorship and Venture Support" };
  }
  if (
    t.includes("due") ||
    t.includes("deadline") ||
    t.includes("applications close") ||
    t.includes("notification")
  ) {
    return { tag: "Deadline", program: "Program deadline" };
  }
  if (t.includes("mentorship") || t.includes("office hours")) {
    return { tag: "Mentorship", program: "Mentorship and Venture Support" };
  }
  return { tag: "Workshop", program: "Business Essentials and Applied AI" };
}

function findProgram(programs, name) {
  const needle = name.toLowerCase();
  return (
    programs.find((p) => p.title.toLowerCase() === needle) ||
    programs.find((p) => needle.startsWith(p.title.toLowerCase().slice(0, 18))) ||
    programs.find((p) => p.title.toLowerCase().includes(needle.slice(0, 18))) ||
    null
  );
}

function eligibilityFor(tag) {
  switch (tag) {
    case "Workshop":
      return "Students can join any session and use a common fictional case or their own approved example. Use institution-approved tools. Students verify the AI output and record what improved compared with a manual approach.";
    case "CEL":
      return "For students building an application and interview practice portfolio. Mock interviews use five fictional roles. Human reviewers select finalists; other applicants receive the rubric, common feedback, and a CEL referral.";
    case "SFT":
      return "For founders bringing a real idea or venture. Each cohort is three sessions. Participants leave with a one-page case, a test plan, and a 90-day roadmap.";
    case "Mentorship":
      return "Six 30-minute appointments and one drop-in hour. Follow-up support is for ventures with a named founder and a milestone plan.";
    case "Assessment":
      return "Open to students from any TRU faculty who submitted interest and work samples. Ninety minutes, two reviewers, with accessibility accommodations.";
    case "Placement":
      return "A selective placement for students matched from the talent pool to a TRU founder who is already receiving Generator mentorship.";
    default:
      return "";
  }
}

function formatFor(title) {
  const t = title.toLowerCase();
  if (t.includes("skills story")) {
    return "Fifteen minutes on responsible AI and evidence, 40 minutes to turn one project or experience into a STAR story and portfolio entry, and 20 minutes of peer review.";
  }
  if (t.includes("résumé") || t.includes("resume") || t.includes("cover letter")) {
    return "Fifteen minutes to read one simulated job description, 45 minutes to map real experience to its criteria and revise the application, and 15 minutes for peer review and fact-checking.";
  }
  if (t.includes("mock interview") && !t.includes("applications close")) {
    return "Ten minutes for briefing, five 15-minute live interviews, 20 minutes on AI rehearsal and evidence checking, and 15 minutes for common feedback and questions. Written feedback goes to finalists within five business days.";
  }
  return "";
}

const WORKSHOP_FORMAT =
  "Ten minutes of recap, 35 minutes of instruction, 65 minutes of lab work, and 10 minutes to review and save the output.";

function extractPrograms(paragraphs) {
  const start = paragraphs.findIndex((p) => /^public program$/i.test(p));
  if (start < 0) return [];
  const rows = [];
  for (let i = start + 1; i < paragraphs.length; i++) {
    const line = paragraphs[i];
    if (/^renewal alignment/i.test(line) || /^ai micro-teams are/i.test(line)) break;
    if (/^what ciba schedules$/i.test(line) || /^student next step$/i.test(line)) continue;
    rows.push(line);
  }
  const programs = [];
  for (let i = 0; i + 2 < rows.length; i += 3) {
    programs.push({ title: rows[i], schedule: rows[i + 1], nextStep: rows[i + 2] });
  }
  return programs;
}

function extractRenewal(paragraphs) {
  const start = paragraphs.findIndex(
    (p, i) => /^renewal item$/i.test(p) && /^coverage and action$/i.test(paragraphs[i + 1] || ""),
  );
  if (start < 0) return [];
  const rows = [];
  for (let i = start + 2; i < paragraphs.length; i++) {
    const line = paragraphs[i];
    if (/^mentorship takes place/i.test(line) || /^proposed /i.test(line)) break;
    rows.push(line);
  }
  const items = [];
  for (let i = 0; i + 1 < rows.length; i += 2) {
    items.push({ item: rows[i], coverage: rows[i + 1] });
  }
  return items;
}

function extractOperations(paragraphs) {
  const start = paragraphs.findIndex(
    (p, i) => p === "When" && paragraphs[i + 1] === "What to promote" && paragraphs[i + 2] === "Responsible lead",
  );
  if (start < 0) return [];
  const rows = [];
  for (let i = start + 3; i < paragraphs.length; i++) {
    const line = paragraphs[i];
    if (/^Use classroom/i.test(line) || /^Capacity\./i.test(line)) break;
    rows.push(line);
  }
  const items = [];
  for (let i = 0; i + 2 < rows.length; i += 3) {
    items.push({ when: rows[i], what: rows[i + 1], lead: rows[i + 2] });
  }
  return items;
}

function calendarSlice(paragraphs) {
  const start = paragraphs.findIndex((p) => /proposed \d{4} calendar|business essentials workshop dates/i.test(p));
  if (start < 0) return paragraphs;
  let end = paragraphs.findIndex((p, i) => i > start && /^promotion and operations/i.test(p));
  if (end < 0) end = paragraphs.length;
  return paragraphs.slice(start, end);
}

function pushSession(sessions, seen, session) {
  const key = `${session.start}|${session.title.toLowerCase()}`;
  if (seen.has(key)) return;
  seen.add(key);
  sessions.push(session);
}

function makeSession({
  year,
  month,
  day,
  title,
  outcome = "",
  term = "",
  range = null,
  allDay = false,
  note = "",
  requirements = "",
  programs,
  text,
  register = true,
  tag,
  programName,
  location = "",
  eligibility: eligibilityOverride = "",
  why = "",
  handsOn = "",
  humanCheck = "",
  eventCode = "",
  registrationNote = "",
  nextStep = "",
  programSchedule = "",
}) {
  const kind = classify(title);
  if (tag) kind.tag = tag;
  if (programName) kind.program = programName;
  const program = findProgram(programs, kind.program);
  const start = allDay
    ? atKamloops(year, month, day, 0, 0)
    : atKamloops(year, month, day, range.start.hour, range.start.minute);
  const end = allDay
    ? atKamloops(year, month, day, 23, 59)
    : atKamloops(year, month, day, range.end.hour, range.end.minute);
  const eligibility = eligibilityOverride || eligibilityFor(kind.tag);
  const format = requirements || (!handsOn && formatFor(title)) || (kind.tag === "Workshop" && !handsOn ? WORKSHOP_FORMAT : "");
  const date = `${year}-${pad(month + 1)}-${pad(day)}`;
  const parts = [];
  if (why) parts.push(sentence(why));
  if (outcome) parts.push(`Students leave with: ${outcome.replace(/\.\s*$/, "")}.`);
  if (handsOn) parts.push(`Hands-on: ${sentence(handsOn)}`);
  if (humanCheck) parts.push(`Human check: ${sentence(humanCheck)}`);
  if (format) parts.push(format);
  if (eventCode) parts.push(`Event ID ${eventCode}.`);
  if (registrationNote) parts.push(sentence(registrationNote));
  if (note) parts.push(note);
  if (kind.tag === "CEL") {
    parts.push("CEL keeps registration in Career Connections. The Generator contact form is the shared link until that destination is confirmed.");
  }
  const room = location || (kind.tag === "Mentorship" ? MENTORSHIP_LOCATION : CAMPUS_LOCATION);
  return {
    title: title.replace(/\s+/g, " ").trim().replace(/^./, (c) => c.toUpperCase()),
    date,
    outcome,
    term,
    tag: kind.tag,
    program: program?.title || kind.program,
    nextStep: nextStep || program?.nextStep || "",
    programSchedule: programSchedule || program?.schedule || "",
    eligibility,
    requirements: format || program?.schedule || "",
    note,
    eventCode,
    description: parts.join(" "),
    location: room,
    start,
    end,
    allDay,
    registerUrl: register && kind.tag !== "Deadline" ? REGISTER_URL : "",
  };
}

function sentence(value) {
  const text = String(value || "").replace(/\s+/g, " ").trim();
  if (!text) return "";
  return /[.!?]$/.test(text) ? text : `${text}.`;
}

function extractBusinessEssentials(paragraphs, year, programs, text, sessions, seen) {
  const start = paragraphs.findIndex((p) => /business essentials workshop dates/i.test(p));
  if (start < 0) return;
  const range =
    parseTimeRange(text.match(/Business Essentials runs[^.]*?((?:\d{1,2}(?::\d{2})?\s*(?:a\.m\.|p\.m\.)?\s*[\u2013-]\s*\d{1,2}(?::\d{2})?\s*(?:a\.m\.|p\.m\.)))/i)?.[1] || "") ||
    parseTimeRange("4–6 p.m.");
  let term = "";
  for (let i = start + 1; i < paragraphs.length; i++) {
    const line = paragraphs[i];
    if (/^use ai in the lab/i.test(line) || /^term$/i.test(line)) break;
    const termMatch = line.match(/^(Winter|Summer|Fall|Spring)\b/i);
    if (termMatch && line.length < 40) {
      term = termMatch[1];
      continue;
    }
    const chunks = line.split(new RegExp(`(?=(?:${MONTH})\\s+\\d{1,2}\\b)`));
    for (const chunk of chunks) {
      const match = chunk.trim().match(new RegExp(`^(${MONTH})\\s+(\\d{1,2})\\s+(.+)$`, "i"));
      if (!match) continue;
      const body = match[3].replace(/\.\s*$/, "");
      const [title, outcome = ""] = body.split(/\s+[·•]\s+/);
      pushSession(
        sessions,
        seen,
        makeSession({
          year,
          month: monthIndex(match[1]),
          day: Number(match[2]),
          title,
          outcome: outcome.replace(/\.$/, "").trim(),
          term,
          range,
          programs,
          text,
        }),
      );
    }
  }
}

function consume(source, regex, onMatch) {
  return source.replace(regex, (...args) => {
    onMatch(args);
    return " ";
  });
}

function extractDated(paragraphs, year, programs, text, sessions, seen) {
  let blob = paragraphs.join("\n");
  const multi = new RegExp(
    `(${MONTH})\\s+(\\d{1,2}(?:\\s*,\\s*\\d{1,2})+)\\s*,\\s*(${TIME})\\s*,\\s*([^\\n.]+)`,
    "gi",
  );
  blob = consume(blob, multi, ([, monthName, days, time, title]) => {
    const range = parseTimeRange(time);
    if (!range) return;
    const dayList = days.split(/\s*,\s*/).map(Number);
    const label = title.trim();
    dayList.forEach((day, index) => {
      const week = /sft/i.test(label) ? SFT_WEEKS[index] || "" : "";
      pushSession(
        sessions,
        seen,
        makeSession({
          year,
          month: monthIndex(monthName),
          day,
          title: /sft/i.test(label) ? `${label} · ${week ? `week ${index + 1}` : `session ${index + 1}`}` : label,
          outcome: week,
          requirements: week,
          range,
          programs,
          text,
        }),
      );
    });
  });

  const commaTime = new RegExp(`(${MONTH})\\s+(\\d{1,2})\\s*,\\s*(${TIME})\\s*,\\s*([^\\n.]+)`, "gi");
  blob = consume(blob, commaTime, ([, monthName, day, time, title]) => {
    const range = parseTimeRange(time);
    if (!range) return;
    pushSession(
      sessions,
      seen,
      makeSession({
        year,
        month: monthIndex(monthName),
        day: Number(day),
        title: title.trim(),
        range,
        programs,
        text,
      }),
    );
  });

  const titled = new RegExp(`(${MONTH})\\s+(\\d{1,2})\\s+([^\\n.]{3,140}?),\\s*(${TIME})`, "gi");
  consume(blob, titled, ([, monthName, day, title, time]) => {
    const range = parseTimeRange(time);
    if (!range) return;
    const clean = title.replace(/^,+|,+$/g, "").trim();
    if (!clean || /^(and|or)$/i.test(clean)) return;
    pushSession(
      sessions,
      seen,
      makeSession({
        year,
        month: monthIndex(monthName),
        day: Number(day),
        title: clean,
        range,
        programs,
        text,
      }),
    );
  });
}

function extractMentorship(text, year, programs, sessions, seen) {
  const startAt = text.search(/Mentorship\.\s*Thursdays/i);
  if (startAt < 0) return;
  const block = text.slice(startAt, startAt + 500);
  const range = parseTimeRange(block);
  const skipMatch = block.match(/Skip\s+([^.]+)/i);
  if (!range || !skipMatch) return;
  const skips = new Set();
  for (const skip of skipMatch[1].matchAll(new RegExp(`(${MONTH})\\s+(\\d{1,2})`, "gi"))) {
    skips.add(`${monthIndex(skip[1])}-${Number(skip[2])}`);
  }
  const ranges = [
    ...block.matchAll(new RegExp(`(${MONTH})\\s+(\\d{1,2})\\s*[\\u2013-]\\s*(${MONTH})\\s+(\\d{1,2})`, "gi")),
  ];
  for (const item of ranges) {
    const start = new Date(year, monthIndex(item[1]), Number(item[2]));
    const end = new Date(year, monthIndex(item[3]), Number(item[4]));
    const cursor = new Date(start);
    while (cursor.getDay() !== 4) cursor.setDate(cursor.getDate() + 1);
    for (; cursor <= end; cursor.setDate(cursor.getDate() + 7)) {
      const key = `${cursor.getMonth()}-${cursor.getDate()}`;
      if (skips.has(key)) continue;
      pushSession(
        sessions,
        seen,
        makeSession({
          year,
          month: cursor.getMonth(),
          day: cursor.getDate(),
          title: "Mentorship office hours",
          outcome: "A booked appointment or a drop-in conversation, and a next step toward a milestone plan.",
          requirements: "Six 30-minute appointments and one drop-in hour.",
          note: "Confirm office-hour exceptions and summer mentor coverage before bookings open.",
          range,
          programs,
          text,
        }),
      );
    }
  }
}

function extractDeadlines(text, year, programs, sessions, seen) {
  const add = (monthName, day, title, note, programHint) => {
    pushSession(
      sessions,
      seen,
      makeSession({
        year,
        month: monthIndex(monthName),
        day: Number(day),
        title,
        note,
        allDay: true,
        register: false,
        tag: "Deadline",
        programName: programHint,
        programs,
        text,
      }),
    );
  };

  const apps = text.match(/Applications due\s+([^.]+)/i);
  if (apps) {
    for (const item of apps[1].matchAll(new RegExp(`(${MONTH})\\s+(\\d{1,2})`, "gi"))) {
      add(item[1], item[2], "SFT applications due", "Offers go out the following week.", "Startup Foundation Training");
    }
  }
  const close = text.match(/Close applications\s+([^.]+)/i);
  if (close) {
    for (const item of close[1].matchAll(new RegExp(`(${MONTH})\\s+(\\d{1,2})`, "gi"))) {
      add(item[1], item[2], "Mock interview applications close", "Students submit one résumé and cover letter for one fictional role.", "AI Career Workshops with CEL");
    }
  }
  const portfolio = text.match(new RegExp(`(${MONTH})\\s+(\\d{1,2})\\s+portfolio and interest submissions due`, "i"));
  if (portfolio) {
    add(portfolio[1], portfolio[2], "Portfolio and interest submissions due", "Work samples for the talent pool and August assessment.", "Business Essentials and Applied AI");
  }
  const results = text.match(new RegExp(`(${MONTH})\\s+(\\d{1,2})\\s+proposed result notifications`, "i"));
  if (results) {
    add(results[1], results[2], "Assessment result notifications", "Share assessment and matching decisions privately.", "Business Essentials and Applied AI");
  }
}

function extractPlacement(text, year, programs, sessions, seen) {
  const match = text.match(
    new RegExp(`(${MONTH})\\s+(\\d{1,2})\\s*[\\u2013-]\\s*(${MONTH})\\s+(\\d{1,2})\\s+eight-week placement`, "i"),
  );
  if (!match) return;
  pushSession(
    sessions,
    seen,
    makeSession({
      year,
      month: monthIndex(match[1]),
      day: Number(match[2]),
      title: "Founder's Squad placement",
      outcome: "A prototype or workflow, test results, limitations, and a short operating guide.",
      note: `Eight-week placement through ${match[3]} ${match[4]}. Weekly 20-minute check-in. Review progress at week four.`,
      allDay: true,
      programs,
      text,
    }),
  );
}

function annotate(text, sessions) {
  if (/talent-pool interest Jan\s+20/i.test(text)) {
    const session = sessions.find((s) => s.tag === "Workshop" && s.date.endsWith("-01-20"));
    if (session) {
      session.note = "Talent-pool interest opens at this session. Collect lab artifacts through April.";
      session.description = [session.description, session.note].filter(Boolean).join(" ");
    }
  }
  if (/opens January 27/i.test(text)) {
    const session = sessions.find((s) => s.tag === "Workshop" && s.date.endsWith("-01-27"));
    if (session && !/talent pool opens/i.test(session.note || "")) {
      session.note = "The student talent pool also opens on this date.";
      session.description = [session.description, session.note].filter(Boolean).join(" ");
    }
  }
  if (/Dec(?:ember)?\s+1\b[\s\S]{0,80}pilot showcase|use the December 1 workshop for the pilot showcase/i.test(text)) {
    const session = sessions.find((s) => s.tag === "Workshop" && s.date.endsWith("-12-01") && /pilot demo/i.test(s.title));
    if (session && !/pilot showcase/i.test(session.note || "")) {
      session.note = "This workshop is also the Founder's Squad pilot showcase.";
      session.description = [session.description, session.note].filter(Boolean).join(" ");
    }
  }
}

const BRIEFING_FIELD =
  /^(When|Why attend|Learning outcomes|Hands-on AI|Human check|Registration|Who can join|Booking|Participant information|Cohort application)\b/i;

function isBriefingHeading(line) {
  return /business essentials and applied ai|cel career workshops|startup foundation training|mentorship and venture support|micro-team interest/i.test(line);
}

function splitEventCode(value) {
  const match = String(value || "").match(/^([A-Z][A-Z0-9-]*)\s*[·•]\s*(.*)$/);
  if (!match) return { code: "", text: String(value || "").trim() };
  return { code: match[1], text: match[2].trim() };
}

function whoCanJoin(text) {
  const sentences = String(text || "")
    .split(/(?<=[.])\s+/)
    .map((part) => part.trim())
    .filter(Boolean);
  const hit = sentences.find((part) => /open to|students|alumni|founders|faculty/i.test(part));
  return (hit || "").replace(/\.\s*$/, "");
}

function roomFrom(text) {
  const room = String(text || "").match(/HL\s*(\d+)/i);
  if (room) return `HL ${room[1]}, Thompson Rivers University`;
  if (/OM\s*1662|Old Main/i.test(text || "")) return MENTORSHIP_LOCATION;
  return "";
}

function monthDates(text) {
  return [...String(text || "").matchAll(new RegExp(`(${MONTH_WORD})\\s+(\\d{1,2})(?:\\s*,\\s*(20\\d{2}))?`, "gi"))].map((match) => ({
    monthName: match[1],
    day: Number(match[2]),
    year: match[3] ? Number(match[3]) : null,
  }));
}

function expandThursdays(block, year, programs, sessions, seen, extra) {
  const range = parseTimeRange(block);
  const skipMatch = block.match(/Skip\s+([^.]+)/i);
  if (!range || !skipMatch) return 0;
  const skips = new Set();
  for (const skip of skipMatch[1].matchAll(new RegExp(`(${MONTH_WORD})\\s+(\\d{1,2})`, "gi"))) {
    skips.add(`${monthIndex(skip[1])}-${Number(skip[2])}`);
  }
  const ranges = [
    ...block.matchAll(new RegExp(`(${MONTH_WORD})\\s+(\\d{1,2})\\s*[\\u2013-]\\s*(${MONTH_WORD})\\s+(\\d{1,2})`, "gi")),
  ];
  let added = 0;
  for (const item of ranges) {
    const start = new Date(year, monthIndex(item[1]), Number(item[2]));
    const end = new Date(year, monthIndex(item[3]), Number(item[4]));
    const cursor = new Date(start);
    while (cursor.getDay() !== 4) cursor.setDate(cursor.getDate() + 1);
    for (; cursor <= end; cursor.setDate(cursor.getDate() + 7)) {
      const key = `${cursor.getMonth()}-${cursor.getDate()}`;
      if (skips.has(key)) continue;
      const before = sessions.length;
      pushSession(
        sessions,
        seen,
        makeSession({
          year,
          month: cursor.getMonth(),
          day: cursor.getDate(),
          title: "Mentorship office hours",
          outcome: extra.outcome || "A booked appointment or a drop-in conversation, and a next step toward a milestone plan.",
          why: extra.why || "",
          requirements: extra.requirements || "Six 30-minute appointments and one drop-in hour.",
          note: extra.note || "Confirm office-hour exceptions and summer mentor coverage before bookings open.",
          eligibility: extra.eligibility || "",
          eventCode: extra.eventCode || "",
          registrationNote: extra.registrationNote || "",
          nextStep: extra.nextStep || "",
          range,
          location: MENTORSHIP_LOCATION,
          tag: "Mentorship",
          programName: "Mentorship and Venture Support",
          programs,
          text: block,
        }),
      );
      if (sessions.length > before) added += 1;
    }
  }
  return added;
}

function parseBriefingWhen(body, year) {
  const head = body.match(new RegExp(`^(${MONTH_WORD})\\s+(\\d{1,2})(?:\\s*,\\s*(20\\d{2}))?`, "i"));
  if (!head) return null;
  const rest = body.slice(head[0].length).replace(/^[\s,·•]+/, "");
  const timeRe = /(\d{1,2}(?::\d{2})?)\s*(a\.m\.|p\.m\.)?\s*[\u2013-]\s*(\d{1,2}(?::\d{2})?)\s*(a\.m\.|p\.m\.)/i;
  const timeMatch = timeRe.exec(rest);
  const range = timeMatch ? parseTimeRange(timeMatch[0]) : null;
  const after = timeMatch ? rest.slice(timeMatch.index + timeMatch[0].length) : rest;
  return {
    year: head[3] ? Number(head[3]) : year,
    month: monthIndex(head[1]),
    day: Number(head[2]),
    range,
    after,
    location: roomFrom(after),
    proposed: /proposed date/i.test(after),
  };
}

function briefingKind(section, title) {
  const name = section.toLowerCase();
  if (name.includes("cel")) return { tag: "CEL", program: "AI Career Workshops with CEL" };
  if (name.includes("startup foundation")) return { tag: "SFT", program: "Startup Foundation Training" };
  if (name.includes("mentorship")) return { tag: "Mentorship", program: "Mentorship and Venture Support" };
  if (name.includes("micro-team") || name.includes("squad")) {
    const kind = classify(title);
    return { tag: kind.tag === "Workshop" ? "Placement" : kind.tag, program: "Founder's Squad" };
  }
  return { tag: "Workshop", program: "Business Essentials and Applied AI" };
}

function titleBefore(paragraphs, index) {
  for (let k = index - 1; k >= 0; k--) {
    const prev = paragraphs[k];
    if (isBriefingHeading(prev)) return "";
    if (BRIEFING_FIELD.test(prev)) continue;
    if (prev.length > 180) return "";
    return prev;
  }
  return "";
}

function pushBriefing(sessions, seen, session) {
  const before = sessions.length;
  pushSession(sessions, seen, session);
  return sessions.length > before;
}

function extractBriefing(paragraphs, year, programs, text, sessions, seen, notes) {
  const before = sessions.length;
  let section = "";
  const lab = /10 minutes for recap/i.test(text)
    ? "Allow 10 minutes for recap, 35 minutes for instruction, 65 minutes for the lab and 10 minutes for review."
    : "";

  for (let i = 0; i < paragraphs.length; i++) {
    const line = paragraphs[i];
    if (isBriefingHeading(line)) {
      section = line;
      continue;
    }
    if (/^Cohort application\b/i.test(line)) {
      const coded = splitEventCode(line.replace(/^Cohort application\s+/i, ""));
      const due = line.match(new RegExp(`(?:deadline|apply by)\\s+(${MONTH_WORD})\\s+(\\d{1,2})`, "i"));
      if (!due) continue;
      const term = /summer/i.test(section) ? "Summer" : /fall/i.test(section) ? "Fall" : "SFT";
      pushBriefing(
        sessions,
        seen,
        makeSession({
          year,
          month: monthIndex(due[1]),
          day: Number(due[2]),
          title: `${term} Startup Foundation Training applications due`,
          note: coded.text,
          eligibility: whoCanJoin(coded.text),
          eventCode: coded.code,
          allDay: true,
          register: false,
          tag: "Deadline",
          programName: "Startup Foundation Training",
          programs,
          text,
        }),
      );
      continue;
    }
    if (!/^When\s+\S/i.test(line)) continue;
    const whenIndex = i;

    const fields = { when: line.replace(/^When\s+/i, "").trim() };
    let j = i + 1;
    for (; j < paragraphs.length; j++) {
      const match = paragraphs[j].match(
        /^(Why attend|Learning outcomes|Hands-on AI|Human check|Registration|Who can join|Booking|Participant information)\s+([\s\S]+)$/i,
      );
      if (!match) break;
      fields[match[1].toLowerCase()] = match[2].trim();
    }
    i = j - 1;

    const title = titleBefore(paragraphs, whenIndex);
    const kind = briefingKind(section, title);
    const registration = splitEventCode(fields.registration || fields.booking || "");
    const eligibility = whoCanJoin(fields["who can join"] || registration.text || fields["participant information"] || "");

    if (/thursdays/i.test(fields.when)) {
      expandThursdays(fields.when, year, programs, sessions, seen, {
        why: fields["why attend"] || "",
        outcome: "A booked appointment or a drop-in conversation, and a practical next step.",
        eligibility,
        eventCode: registration.code,
        registrationNote: registration.text,
        requirements: "Six 30-minute appointments and one hour for drop-ins.",
        nextStep: registration.text,
        note: "Confirm office-hour exceptions before bookings open.",
      });
      continue;
    }

    if (/^opens\b/i.test(fields.when)) {
      const opened = fields.when.match(new RegExp(`opens\\s+(${MONTH_WORD})\\s+(\\d{1,2})`, "i"));
      const due = fields.when.match(new RegExp(`due\\s+(${MONTH_WORD})\\s+(\\d{1,2})`, "i"));
      const info = fields["participant information"] || "";
      if (opened) {
        pushBriefing(
          sessions,
          seen,
          makeSession({
            year,
            month: monthIndex(opened[1]),
            day: Number(opened[2]),
            title: "Student talent pool opens",
            note: info,
            eligibility: eligibility || "TRU students from any faculty.",
            eventCode: registration.code,
            registrationNote: registration.text,
            nextStep: registration.text,
            allDay: true,
            register: false,
            tag: "Deadline",
            programName: "Founder's Squad",
            programs,
            text,
          }),
        );
      }
      if (due) {
        pushBriefing(
          sessions,
          seen,
          makeSession({
            year,
            month: monthIndex(due[1]),
            day: Number(due[2]),
            title: "Portfolio and interest submissions due",
            note: info,
            eligibility: eligibility || "TRU students from any faculty.",
            eventCode: registration.code,
            registrationNote: registration.text,
            nextStep: registration.text,
            allDay: true,
            register: false,
            tag: "Deadline",
            programName: "Founder's Squad",
            programs,
            text,
          }),
        );
      }
      continue;
    }

    if (/^before\b/i.test(fields.when) && !monthDates(fields.when).length) {
      notes.push(`${title || "Founder project intake"}: ${fields.when}. This date is not on the calendar until it is confirmed.`);
      continue;
    }

    const when = parseBriefingWhen(fields.when, year);
    if (!when) continue;
    const sessionTitle = title || kind.program;
    const proposedNote = when.proposed ? "This date is still proposed. Confirm it before publication." : "";
    const info = fields["participant information"] || "";

    if (when.range) {
      pushBriefing(
        sessions,
        seen,
        makeSession({
          year: when.year,
          month: when.month,
          day: when.day,
          title: sessionTitle,
          why: fields["why attend"] || "",
          outcome: fields["learning outcomes"] || "",
          handsOn: fields["hands-on ai"] || "",
          humanCheck: fields["human check"] || "",
          requirements: kind.tag === "Workshop" ? lab : "",
          note: [proposedNote, info].filter(Boolean).join(" "),
          eligibility,
          eventCode: registration.code,
          registrationNote: registration.text,
          nextStep: registration.text,
          location: when.location,
          range: when.range,
          tag: kind.tag,
          programName: kind.program,
          programs,
          text,
        }),
      );
    }

    const results = when.after.match(new RegExp(`results proposed\\s+(${MONTH_WORD})\\s+(\\d{1,2})`, "i"));
    if (results) {
      pushBriefing(
        sessions,
        seen,
        makeSession({
          year: when.year,
          month: monthIndex(results[1]),
          day: Number(results[2]),
          title: "Assessment result notifications",
          note: "Share assessment and matching decisions privately.",
          eligibility,
          allDay: true,
          register: false,
          tag: "Deadline",
          programName: kind.program,
          programs,
          text,
        }),
      );
    }

    const placement = when.after.match(
      new RegExp(`placement\\s+(${MONTH_WORD})\\s+(\\d{1,2})\\s*[\\u2013-]\\s*(${MONTH_WORD})\\s+(\\d{1,2})`, "i"),
    );
    if (placement) {
      pushBriefing(
        sessions,
        seen,
        makeSession({
          year: when.year,
          month: monthIndex(placement[1]),
          day: Number(placement[2]),
          title: "Founder's Squad placement",
          outcome: "A tested workflow with instructions, handed over at the end of the placement.",
          note: `Supervised placement through ${placement[3]} ${placement[4]}. ${info}`.trim(),
          eligibility,
          eventCode: registration.code,
          allDay: true,
          tag: "Placement",
          programName: "Founder's Squad",
          programs,
          text,
        }),
      );
    }

    const applyBy = registration.text.match(new RegExp(`(?:apply by|register by)\\s+(${MONTH_WORD})\\s+(\\d{1,2})`, "i"));
    if (applyBy) {
      const term = /winter/i.test(section) ? "Winter" : /summer/i.test(section) ? "Summer" : /fall/i.test(section) ? "Fall" : "";
      pushBriefing(
        sessions,
        seen,
        makeSession({
          year: when.year,
          month: monthIndex(applyBy[1]),
          day: Number(applyBy[2]),
          title: `${term} mock interview registration closes`.trim(),
          note: registration.text,
          eligibility,
          eventCode: registration.code,
          allDay: true,
          register: false,
          tag: "Deadline",
          programName: kind.program,
          programs,
          text,
        }),
      );
    }
  }

  return sessions.length > before;
}

export function parsePlan(paragraphs) {
  const title = paragraphs[0] || "Program plan";
  const year = Number((title.match(/\b(20\d{2})\b/) || paragraphs.join("\n").match(/\b(20\d{2})\b/) || [])[1]) || new Date().getFullYear();
  const text = paragraphs.join("\n");
  const programs = extractPrograms(paragraphs);
  const renewal = extractRenewal(paragraphs);
  const operations = extractOperations(paragraphs);
  let reporting = paragraphs.find((p) => /^Record dates and topics/i.test(p)) || "";
  const measures = paragraphs.find((p) => /^Measures\./i.test(p)) || "";
  const slice = calendarSlice(paragraphs);
  const sliceText = slice.join("\n");
  const sessions = [];
  const seen = new Set();
  const notes = [];

  const fromBriefing = extractBriefing(paragraphs, year, programs, text, sessions, seen, notes);
  if (!fromBriefing) {
    extractBusinessEssentials(slice, year, programs, text, sessions, seen);
    extractDated(slice, year, programs, text, sessions, seen);
    extractMentorship(sliceText, year, programs, sessions, seen);
    extractDeadlines(sliceText, year, programs, sessions, seen);
    extractPlacement(sliceText, year, programs, sessions, seen);
  }
  annotate(fromBriefing ? text : sliceText, sessions);

  if (!reporting) {
    const setup = paragraphs.filter((p) => /^(Event pages|Standard event form|Routing and files|Business Essentials format)\b/.test(p));
    if (setup.length) reporting = setup.join("\n\n");
  }

  sessions.sort((a, b) => new Date(a.start) - new Date(b.start));

  if (!programs.length) {
    const seenPrograms = new Set();
    for (const session of sessions) {
      if (!session.program || seenPrograms.has(session.program)) continue;
      seenPrograms.add(session.program);
      const nextStep = String(session.nextStep || "").split(/(?<=\.)\s+/)[0].trim();
      programs.push({
        title: session.program,
        schedule: session.eligibility || "",
        nextStep: nextStep.length > 220 ? `${nextStep.slice(0, 217)}…` : nextStep,
      });
    }
  }
  if (!programs.length) notes.push("No public-program table was found. Sessions were still read from the calendar section.");
  if (!sessions.length) notes.push("No dated sessions were found. Check that the document includes a proposed calendar.");

  return {
    title,
    year,
    programs,
    sessions,
    operations,
    renewal,
    reporting,
    measures,
    notes,
  };
}
