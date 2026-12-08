/** Public copy for the TRU Generator programs page. Staff edits live in site_settings. */

export const GENERATOR_PROGRAMS_KEY = "generator_programs";

export const SFT_VIDEO_URL =
  "https://ptcalwijcqycajdmerky.supabase.co/storage/v1/object/public/media/program-videos/startup-foundation-training.mp4";

export const CEL_VIDEO_URL =
  "https://ptcalwijcqycajdmerky.supabase.co/storage/v1/object/public/media/program-videos/cel.mp4";

export const MENTORSHIP_VIDEO_URL =
  "https://ptcalwijcqycajdmerky.supabase.co/storage/v1/object/public/media/program-videos/mentorship.mp4";

export const BUSINESS_ESSENTIALS_VIDEO_URL =
  "https://ptcalwijcqycajdmerky.supabase.co/storage/v1/object/public/media/program-videos/business-essentials.mp4";

export const DEFAULT_GENERATOR_PROGRAMS = {
  intro:
    "TRU Generator offers four programs in 2027. Drop into a workshop, book office hours, practise for a job, or join a cohort if you already have a venture.",
  closing: "Own a Venture is a proposed program for 2028. It is not open for registration this year.",
  programs: [
    {
      id: "business-essentials",
      title: "Business Essentials and Applied AI",
      schedule: "15 two-hour workshops, with a practical AI lab in each",
      summary:
        "Join any Wednesday session. You can work a shared fictional case or your own approved example. Each lab is ten minutes of recap, 35 minutes of instruction, 65 minutes of hands-on work, and 10 minutes to review and save what you made.",
      sections: [
        {
          heading: "Winter",
          items: [
            "Opportunity discovery — an interview guide",
            "Customer discovery — verified themes and a journey map",
            "Market and competition — a sourced comparison",
            "Value proposition and business model — a revised canvas",
            "MVP design — a prototype and a manual baseline",
            "Validation and risk — an evaluation and a failure log",
          ],
        },
        {
          heading: "Summer",
          items: [
            "Pilot design and sales outreach — a pilot brief",
            "Operations, privacy, and quality control — a human-review checklist and edge cases",
            "Pricing and unit economics — a cost model and tested assumptions",
          ],
        },
        {
          heading: "Fall",
          items: [
            "Go-to-market strategy — a channel experiment",
            "Sales and customer onboarding — a demo and an onboarding flow",
            "Product iteration and customer success — feedback analysis and a retest",
            "Finance and growth planning — 12-month cash-flow scenarios",
            "Commercialization readiness — an intellectual-property and decision checklist",
            "Pilot demo — an evidence summary and next steps",
          ],
        },
      ],
      note: "In the lab you use AI to draft and critique questions, synthesize notes, compare a market, test a model, prototype one workflow, and rehearse a presentation. You check the output and record what improved against doing it by hand.",
      next: "Book a mentor, take Startup Foundation Training with a venture, or submit work for the AI project talent pool.",
      videoUrl: BUSINESS_ESSENTIALS_VIDEO_URL,
    },
    {
      id: "mentorship",
      title: "Mentorship and Venture Support",
      schedule: "Weekly office hours, founder support, and a small fall Founder’s Squad",
      summary:
        "Office hours are Thursdays, 11 a.m.–3 p.m., in Old Main OM 1662. Each session holds six 30-minute appointments and one hour for drop-ins. Bring a business idea or a decision on customers, product, pricing, pitching, or referrals.",
      sections: [
        {
          heading: "Founder’s Squad",
          items: [
            "A selective fall placement for a TRU founder who is already working with the Generator.",
            "Students from any faculty can express interest with two work samples and one AI workflow that includes a manual baseline, review steps, and evaluation notes.",
            "An August assessment asks you to map a process, outline a working AI workflow, test it, and explain where a person should review the result.",
            "The fall pilot starts with one small team. A second placement runs only when a scoped project and a supervisor are ready.",
          ],
        },
      ],
      note: "AI Micro-Teams are how those applied projects are delivered. Founder’s Squads use that model to support TRU founders.",
      next: "Move from a first conversation to a milestone plan, Startup Foundation Training, a squad, or a referral.",
      videoUrl: MENTORSHIP_VIDEO_URL,
    },
    {
      id: "cel",
      title: "AI Career Workshops with CEL",
      schedule: "Three workshops each semester, including mock interviews",
      summary:
        "Career and Experiential Learning keeps registration in Career Connections. The series is for building an application and interview portfolio.",
      sections: [
        {
          heading: "Each semester",
          items: [
            "Build your skills story and portfolio with AI. You leave with an evidence inventory and an edited story.",
            "Tailor your résumé and cover letter with AI. You leave with a tailored draft and a checklist.",
            "Industry mock interviews. You apply to one of five fictional roles. Selected students interview with industry mentors, and every applicant gets feedback or a referral to more CEL practice.",
          ],
        },
      ],
      note: "The audience can register separately to watch and practise. Individual interview feedback stays private.",
      next: "Build an application and interview portfolio, or take a referral from Career and Experiential Learning.",
      videoUrl: CEL_VIDEO_URL,
    },
    {
      id: "sft",
      title: "Startup Foundation Training",
      schedule: "Two cohorts, each with three two-hour sessions",
      summary:
        "Bring a real idea or venture. Week 1 covers customer evidence and the business model. Week 2 covers MVP design, validation, and financial assumptions. Week 3 covers pitching, milestones, and referrals for financing or commercialization.",
      sections: [
        {
          heading: "What you finish with",
          items: ["A one-page business case", "A test plan", "A 90-day roadmap"],
        },
      ],
      note: "Applications are due February 19 and October 22, with offers the following week. Follow-up after the cohort happens in Thursday office hours.",
      next: "Leave with a tested business case and a 90-day plan, then look for deeper support if you are ready.",
      videoUrl: SFT_VIDEO_URL,
    },
  ],
};

function cleanLines(value) {
  return String(value ?? "")
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean)
    .slice(0, 24);
}

function safeVideo(value) {
  const url = String(value ?? "").trim();
  if (!url) return "";
  try {
    const parsed = new URL(url);
    if (parsed.protocol !== "https:" && parsed.protocol !== "http:") return "";
    return parsed.toString();
  } catch {
    return "";
  }
}

export function normalizeGeneratorPrograms(value) {
  const source =
    value && Array.isArray(value.programs) && value.programs.length
      ? value
      : DEFAULT_GENERATOR_PROGRAMS;
  return {
    intro: String(source.intro || DEFAULT_GENERATOR_PROGRAMS.intro).trim().slice(0, 600),
    closing: String(source.closing ?? DEFAULT_GENERATOR_PROGRAMS.closing).trim().slice(0, 400),
    programs: source.programs.slice(0, 8).map((program, index) => ({
      id: String(program.id || `program-${index + 1}`)
        .toLowerCase()
        .replace(/[^a-z0-9-]/g, "")
        .slice(0, 40),
      title: String(program.title || "").trim().slice(0, 160),
      schedule: String(program.schedule || "").trim().slice(0, 240),
      summary: String(program.summary || "").trim().slice(0, 2000),
      note: String(program.note || "").trim().slice(0, 2000),
      next: String(program.next || "").trim().slice(0, 600),
      videoUrl: safeVideo(program.videoUrl),
      sections: (Array.isArray(program.sections) ? program.sections : []).slice(0, 8).map((section) => ({
        heading: String(section.heading || "").trim().slice(0, 120),
        items: Array.isArray(section.items) ? section.items.map((item) => String(item).trim()).filter(Boolean).slice(0, 24) : cleanLines(section.items),
      })).filter((section) => section.heading || section.items.length),
    })).filter((program) => program.id && program.title),
  };
}
