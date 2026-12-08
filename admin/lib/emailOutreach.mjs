function sessionKey(title, start) {
  const timestamp = Date.parse(start);
  return title && Number.isFinite(timestamp) ? JSON.stringify([title, timestamp]) : null;
}

function count(contacts) {
  return { total: contacts.size, optedIn: [...contacts.values()].filter(Boolean).length };
}

function addContact(contacts, email, consent) {
  contacts.set(email, Boolean(contacts.get(email) || consent));
}

export function summarizeAudiences(rows, events) {
  const all = new Map();
  const sessions = new Map();
  for (const row of rows) {
    const email = row.email.trim().toLowerCase();
    if (!email) continue;
    addContact(all, email, row.consent);
    const key = sessionKey(row.eventTitle, row.eventStart);
    if (!key) continue;
    if (!sessions.has(key)) sessions.set(key, new Map());
    addContact(sessions.get(key), email, row.consent);
  }
  return {
    all: count(all),
    byEvent: Object.fromEntries(events.map((event) => [
      event.id,
      count(sessions.get(sessionKey(event.title, event.start_at)) ?? new Map()),
    ])),
  };
}

export function mergeEmailText(text, fields) {
  return text.replace(/\{([a-z_]+)\}(\.?)/g, (token, field, period) => {
    if (!Object.hasOwn(fields, field)) return token;
    const value = String(fields[field]);
    return value.endsWith(".") ? value : value + period;
  });
}
