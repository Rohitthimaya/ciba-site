import { strict as assert } from "node:assert";
import test from "node:test";
import { registrationCsv } from "./registrationCsv.mjs";

test("exports the supplied registrations with opt-in and safely quoted cells", () => {
  const csv = registrationCsv([
    { name: "Chen, Avery", email: "avery@example.test", businessIdea: 'A "new" idea\nSecond line', consent: true, eventTitle: "Workshop" },
    { name: "  =1+1", businessIdea: "\tNotes", consent: false },
  ]);
  assert.match(csv, /^"Name","Email","Business idea","Updates opt-in"/);
  assert.ok(csv.includes('"Chen, Avery","avery@example.test","A ""new"" idea\nSecond line","Yes","Workshop"'));
  assert.ok(csv.includes('"\'  =1+1","","\'\tNotes","No"'));
  assert.ok(csv.endsWith("\r\n"));
});
