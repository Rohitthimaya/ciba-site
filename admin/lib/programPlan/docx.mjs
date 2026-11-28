import JSZip from "jszip";

function decodeXml(value) {
  return value
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&apos;/g, "'");
}

/** Paragraphs from a .docx, in reading order, including table cells. */
export async function docxParagraphs(buffer) {
  const zip = await JSZip.loadAsync(buffer);
  const file = zip.file("word/document.xml");
  if (!file) throw new Error("This file is not a Word document.");
  const xml = await file.async("string");
  const paragraphs = [];
  for (const chunk of xml.split(/<w:p[\s>]/)) {
    const texts = [];
    const re = /<w:t(?:\s[^>]*)?>([^<]*)<\/w:t>/g;
    let match;
    while ((match = re.exec(chunk))) texts.push(decodeXml(match[1]));
    const line = texts.join("").replace(/\s+/g, " ").trim();
    if (line) paragraphs.push(line);
  }
  if (!paragraphs.length) throw new Error("No text found in that document.");
  return paragraphs;
}
