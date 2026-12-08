import { spawn } from "node:child_process";
import { once } from "node:events";
import { createServer } from "node:http";
import { fileURLToPath } from "node:url";

const host = "127.0.0.1";
const appPort = 3000;
const empty = process.argv.includes("--empty");
const programId = "business-essentials";
const eventId = "6e000000-0000-4000-8000-000000000001";
const base = new Date();
base.setUTCHours(18, 0, 0, 0);

function dateIn(days, hourOffset = 0) {
  return new Date(base.getTime() + days * 86400000 + hourOffset * 3600000).toISOString();
}

const definitions = [
  [eventId, "Validate Your Business Idea", "Workshop", 7, "TRU Generator, Old Main 1662",
    "Turn a promising idea into a practical test. Bring a business idea or start with a blank page and work through real customer discovery examples."],
  ["6e000000-0000-4000-8000-000000000002", "Founder Office Hours", "Mentorship", 11, "TRU Generator, Old Main 1662",
    "Bring a question, an early prototype, or a customer challenge for a conversation with a mentor."],
  ["6e000000-0000-4000-8000-000000000003", "Startup Coffee: Meet the Founders", "Networking", 18, "Thompson Rivers University, Kamloops",
    "Meet founders and other aspiring entrepreneurs over coffee and an informal conversation."],
  ["6e000000-0000-4000-8000-000000000004", "Startup Foundation Applications Close", "Deadline", 25, "",
    "Submit your application before the closing date."],
  ["6e000000-0000-4000-8000-000000000005", "Introduction to Business Planning", "Workshop", -18, "TRU Generator",
    "A past session for browsing in the calendar."],
];
const events = definitions.filter(([, , , days]) => !empty || days < 0).map(([id, title, tag, days, location, description]) => ({
  id, title, tag, location, description, start_at: dateIn(days), end_at: dateIn(days, 1),
  published: true,
  details: id === eventId ? {
    program: "Business Essentials",
    eligibility: "Open to TRU students, faculty, staff, and alumni. No business experience required.",
    outcome: "Leave with a short customer discovery plan and a concrete next step for your idea.",
  } : { allDay: tag === "Deadline" },
}));

const settings = [{
  key: "generator_programs",
  value: {
    intro: "Explore mentoring, workshops, and programs for your next step.",
    programs: [{
      id: programId,
      title: "Business Essentials",
      schedule: "Workshops throughout the term",
      summary: "A practical introduction to testing, planning, and developing a business idea.",
    }],
  },
}];
const announcements = [{
  id: "preview-announcement",
  title: "Business Essentials workshops are open",
  body: "Join the next workshop to test a business idea with help from the TRU Generator.",
  image_path: "/images/about.jpg",
  created_at: dateIn(-1),
  sort_order: 1,
}];

const serviceKey = "local-event-preview-writes";
const server = createServer(async (request, response) => {
  const url = new URL(request.url, `http://${host}`);
  function json(code, body) {
    response.writeHead(code, { "Content-Type": "application/json" });
    response.end(JSON.stringify(body));
  }

  if (request.method === "GET") {
    if (url.pathname === "/rest/v1/events") {
      const idFilter = url.searchParams.get("id");
      return json(200, idFilter ? events.filter(({ id }) => idFilter === `eq.${id}`) : events);
    }
    if (url.pathname === "/rest/v1/site_settings") return json(200, settings);
    if (url.pathname === "/rest/v1/generator_announcements") return json(200, announcements);
    if (url.pathname.startsWith("/rest/v1/")) return json(200, []);
  }

  if (request.method === "POST" && url.pathname === "/rest/v1/event_registrations" && request.headers.apikey === serviceKey) {
    let body = "";
    for await (const chunk of request) body += chunk;
    try {
      const row = JSON.parse(body);
      if (!events.some(({ id }) => id === row.event_id) || typeof row.consent !== "boolean") {
        return json(422, { message: "Invalid preview registration." });
      }
    } catch {
      return json(400, { message: "Invalid preview request." });
    }
    console.log("Accepted a local preview registration; nothing stored.");
    response.writeHead(201).end();
    return;
  }

  json(404, { message: "Not available in the local preview." });
});

server.listen(0, host);
await once(server, "listening");
const app = spawn(process.execPath, ["node_modules/next/dist/bin/next", "dev", "--port", String(appPort)], {
  cwd: fileURLToPath(new URL("..", import.meta.url)),
  stdio: "inherit",
  env: {
    ...process.env,
    NEXT_PUBLIC_SUPABASE_URL: `http://${host}:${server.address().port}`,
    NEXT_PUBLIC_SUPABASE_ANON_KEY: "local-event-preview-reads",
    NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY: "local-event-preview-reads",
    SUPABASE_SERVICE_ROLE_KEY: serviceKey,
    NEXT_PUBLIC_SITE_URL: `http://localhost:${appPort}`,
  },
});

for (const signal of ["SIGINT", "SIGTERM"]) process.on(signal, () => app.kill(signal));
app.once("exit", (code) => {
  server.close();
  process.exitCode = code ?? 0;
});
