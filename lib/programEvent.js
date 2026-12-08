const MARKER = "\n---\n";

/** Split the public description from the program details stored on the same event. */
export function readProgramDetails(description) {
  const text = description || "";
  const at = text.lastIndexOf(MARKER);
  if (at < 0) return { description: text, details: {} };
  try {
    const parsed = JSON.parse(text.slice(at + MARKER.length));
    if (!parsed || parsed.source !== "program_plan") return { description: text, details: {} };
    return { description: text.slice(0, at).trim(), details: parsed };
  } catch {
    return { description: text, details: {} };
  }
}
