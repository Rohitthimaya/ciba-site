function cell(value) {
  const text = String(value ?? "");
  const safe = /^[\s\uFEFF]*[=+@-]|^[\t\r\n]/.test(text) ? "'" + text : text;
  return '"' + safe.replaceAll('"', '""') + '"';
}

export function registrationCsv(rows) {
  return [
    ["Name", "Email", "Business idea", "Updates opt-in", "Session", "Session type", "Session start", "Registered at"],
    ...rows.map((row) => [
      row.name, row.email, row.businessIdea, row.consent ? "Yes" : "No",
      row.eventTitle, row.eventTag, row.eventStart, row.createdAt,
    ]),
  ].map((line) => line.map(cell).join(",")).join("\r\n") + "\r\n";
}
