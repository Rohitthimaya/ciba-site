import assert from "node:assert/strict";
import test from "node:test";
import { mergeEmailText, summarizeAudiences } from "./emailOutreach.mjs";

test("recipient counts deduplicate email and match sessions by title and instant", () => {
  const first = "2027-01-20T18:00:00Z";
  const second = "2027-01-21T18:00:00Z";
  const events = [
    { id: "a", title: "Workshop", start_at: first },
    { id: "b", title: "Workshop", start_at: second },
    { id: "c", title: "Workshop", start_at: "2027-01-22T18:00:00Z" },
  ];
  const row = (email, consent, eventStart) => ({ email, consent, eventStart, eventTitle: "Workshop" });
  assert.deepEqual(summarizeAudiences([
    row(" First@example.test ", false, "2027-01-20T10:00:00-08:00"),
    row("first@example.test", true, first),
    row("first@example.test", false, second),
    row("second@example.test", false, first),
    row("third@example.test", true, "invalid"),
    row("", true, second),
  ], events), {
    all: { total: 3, optedIn: 2 },
    byEvent: { a: { total: 2, optedIn: 1 }, b: { total: 1, optedIn: 0 }, c: { total: 0, optedIn: 0 } },
  });
});

test("preview replaces known fields without recursively expanding names or erasing unknown fields", () => {
  assert.equal(mergeEmailText("Hi {first_name}. {event_title} {other} {event_title}", {
    first_name: "{event_title}", event_title: "A workshop",
  }), "Hi {event_title}. A workshop {other} A workshop");
});

test("preview does not repeat a period after a merge value that already ends in one", () => {
  const fields = { event_date: "December 15 at 11:00 a.m.", event_title: "Startup Workshop" };
  assert.equal(mergeEmailText("{event_title} is on {event_date}.", fields), "Startup Workshop is on December 15 at 11:00 a.m.");
  assert.equal(mergeEmailText("When: {event_date}\nEvent: {event_title}. {unknown}.", fields),
    "When: December 15 at 11:00 a.m.\nEvent: Startup Workshop. {unknown}.");
});
