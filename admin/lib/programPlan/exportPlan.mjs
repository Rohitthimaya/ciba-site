import JSZip from "jszip";
import { PDFDocument, StandardFonts, rgb } from "pdf-lib";

const SESSION_HEADERS = [
  "Program",
  "Type",
  "Title",
  "Date",
  "Start",
  "End",
  "Location",
  "Outcome",
  "Details",
  "Student next step",
  "Eligibility",
  "Requirements",
  "Register URL",
  "Registered",
  "Attended",
  "Students",
  "Alumni",
  "Notes",
];

function xmlEscape(value) {
  return String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function colName(index) {
  let n = index;
  let name = "";
  while (n > 0) {
    const rem = (n - 1) % 26;
    name = String.fromCharCode(65 + rem) + name;
    n = Math.floor((n - 1) / 26);
  }
  return name;
}

function sheetXml(rows) {
  const body = rows
    .map((row, r) => {
      const cells = row
        .map((value, c) => {
          const ref = `${colName(c + 1)}${r + 1}`;
          return `<c r="${ref}" t="inlineStr"><is><t xml:space="preserve">${xmlEscape(value)}</t></is></c>`;
        })
        .join("");
      return `<row r="${r + 1}">${cells}</row>`;
    })
    .join("");
  return `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><sheetData>${body}</sheetData></worksheet>`;
}

function vancouverParts(iso) {
  const parts = {};
  for (const part of new Intl.DateTimeFormat("en-CA", {
    timeZone: "America/Vancouver",
    year: "numeric",
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
    hourCycle: "h23",
  }).formatToParts(new Date(iso))) {
    if (part.type !== "literal") parts[part.type] = part.value;
  }
  return parts;
}

function formatDate(iso) {
  if (!iso) return "";
  const p = vancouverParts(iso);
  return `${p.month} ${p.day}, ${p.year}`;
}

function formatTime(iso) {
  if (!iso) return "";
  const p = vancouverParts(iso);
  const hour = Number(p.hour);
  const suffix = hour < 12 ? "a.m." : "p.m.";
  const h = hour % 12 || 12;
  return `${h}:${p.minute} ${suffix}`;
}

function sessionRow(event) {
  const details = event.details || {};
  const allDay = Boolean(details.allDay);
  return [
    details.program || "",
    event.tag || "",
    event.title || "",
    formatDate(event.start_at),
    allDay ? "All day" : formatTime(event.start_at),
    allDay ? "" : formatTime(event.end_at),
    event.location || "",
    details.outcome || "",
    event.description || "",
    details.nextStep || "",
    details.eligibility || "",
    details.requirements || "",
    event.register_url || "",
    "",
    "",
    "",
    "",
    "",
  ];
}

export async function planToXlsx(plan, events) {
  const summary = plan.summary || {};
  const sheets = [
    {
      name: "Sessions",
      rows: [SESSION_HEADERS, ...events.map(sessionRow)],
    },
    {
      name: "Programs",
      rows: [
        ["Program", "What CIBA schedules", "Student next step"],
        ...(summary.programs || []).map((p) => [p.title, p.schedule, p.nextStep]),
      ],
    },
    {
      name: "Promotion",
      rows: [
        ["When", "What to promote", "Responsible lead"],
        ...(summary.operations || []).map((p) => [p.when, p.what, p.lead]),
      ],
    },
    {
      name: "Renewal",
      rows: [
        ["Renewal item", "Coverage and action"],
        ...(summary.renewal || []).map((p) => [p.item, p.coverage]),
      ],
    },
    {
      name: "Reporting",
      rows: [
        ["Reporting"],
        [summary.reporting || ""],
        ["Measures"],
        [summary.measures || ""],
      ],
    },
  ];

  const zip = new JSZip();
  zip.file(
    "[Content_Types].xml",
    `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">
<Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>
<Default Extension="xml" ContentType="application/xml"/>
<Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/>
${sheets
  .map(
    (_, i) =>
      `<Override PartName="/xl/worksheets/sheet${i + 1}.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>`,
  )
  .join("")}
</Types>`,
  );
  zip.file(
    "_rels/.rels",
    `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
<Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/>
</Relationships>`,
  );
  zip.file(
    "xl/workbook.xml",
    `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships">
<sheets>
${sheets.map((sheet, i) => `<sheet name="${xmlEscape(sheet.name)}" sheetId="${i + 1}" r:id="rId${i + 1}"/>`).join("")}
</sheets>
</workbook>`,
  );
  zip.file(
    "xl/_rels/workbook.xml.rels",
    `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
${sheets
  .map(
    (_, i) =>
      `<Relationship Id="rId${i + 1}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet${i + 1}.xml"/>`,
  )
  .join("")}
</Relationships>`,
  );
  sheets.forEach((sheet, i) => {
    zip.file(`xl/worksheets/sheet${i + 1}.xml`, sheetXml(sheet.rows));
  });

  return zip.generateAsync({ type: "nodebuffer" });
}

function pdfSafe(value) {
  return String(value ?? "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[\u2013\u2014]/g, "-")
    .replace(/[\u2018\u2019]/g, "'")
    .replace(/[\u201c\u201d]/g, '"')
    .replace(/[·•]/g, "-")
    .replace(/[^\x09\x0A\x0D\x20-\x7E]/g, "");
}

function wrapLine(text, font, size, width) {
  const words = pdfSafe(text).split(/\s+/).filter(Boolean);
  const lines = [];
  let current = "";
  for (const word of words) {
    const next = current ? `${current} ${word}` : word;
    if (font.widthOfTextAtSize(next, size) > width && current) {
      lines.push(current);
      current = word;
    } else {
      current = next;
    }
  }
  if (current) lines.push(current);
  return lines.length ? lines : [""];
}

export async function planToPdf(plan, events) {
  const pdf = await PDFDocument.create();
  const font = await pdf.embedFont(StandardFonts.Helvetica);
  const bold = await pdf.embedFont(StandardFonts.HelveticaBold);
  const summary = plan.summary || {};
  const margin = 48;
  const pageWidth = 612;
  const pageHeight = 792;
  const width = pageWidth - margin * 2;
  let page = pdf.addPage([pageWidth, pageHeight]);
  let y = pageHeight - margin;

  function newPage() {
    page = pdf.addPage([pageWidth, pageHeight]);
    y = pageHeight - margin;
  }

  function ensure(height) {
    if (y - height < margin) newPage();
  }

  function drawLines(text, { size = 10, face = font, gap = 3, color = rgb(0.15, 0.13, 0.12) } = {}) {
    for (const line of String(text || "").split("\n")) {
      for (const piece of wrapLine(line, face, size, width)) {
        ensure(size + gap);
        page.drawText(piece, { x: margin, y, size, font: face, color });
        y -= size + gap;
      }
    }
  }

  drawLines(plan.title || "Program plan", { size: 18, face: bold, gap: 6 });
  drawLines(`${events.length} sessions on the calendar. Times are Pacific.`, { size: 10, gap: 8 });
  y -= 6;

  drawLines("Programs", { size: 13, face: bold, gap: 6 });
  for (const program of summary.programs || []) {
    drawLines(program.title, { size: 11, face: bold, gap: 3 });
    drawLines(program.schedule, { size: 10 });
    drawLines(`Student next step: ${program.nextStep}`, { size: 10, gap: 8 });
  }

  y -= 4;
  drawLines("Calendar", { size: 13, face: bold, gap: 6 });
  for (const event of events) {
    const details = event.details || {};
    const when = details.allDay
      ? `${formatDate(event.start_at)} · all day`
      : `${formatDate(event.start_at)} · ${formatTime(event.start_at)}-${formatTime(event.end_at)}`;
    drawLines(`${when}  ${event.tag || ""}`, { size: 9, face: bold, gap: 2, color: rgb(0, 0.24, 0.3) });
    drawLines(event.title, { size: 11, face: bold, gap: 2 });
    drawLines(`${details.program || ""} · ${event.location || ""}`, { size: 9, gap: 2 });
    if (details.outcome) drawLines(`Outcome: ${details.outcome}`, { size: 9 });
    if (event.description) drawLines(event.description, { size: 9, gap: 8 });
    else y -= 6;
  }

  if ((summary.operations || []).length) {
    ensure(40);
    drawLines("Promotion", { size: 13, face: bold, gap: 6 });
    for (const item of summary.operations) {
      drawLines(item.when, { size: 10, face: bold, gap: 2 });
      drawLines(item.what, { size: 10 });
      drawLines(item.lead, { size: 9, gap: 8 });
    }
  }

  if (summary.reporting) {
    ensure(40);
    drawLines("Reporting", { size: 13, face: bold, gap: 6 });
    drawLines(summary.reporting, { size: 10, gap: 8 });
  }
  if (summary.measures) {
    drawLines("Measures", { size: 13, face: bold, gap: 6 });
    drawLines(summary.measures, { size: 10 });
  }

  return Buffer.from(await pdf.save());
}
