import { test } from "node:test";
import assert from "node:assert/strict";
import { addWorkdays, buildChecklist, progress, toMarkdown } from "../src/onboarding.js";
import { PEOPLE, facets, inWorkingHours, initials, localTime, search } from "../src/directory.js";
import { generatePlan, planToMarkdown } from "../src/plan.js";
import { INTERNS, MENTORS, cohortProgress, matchCohort, overlapHours } from "../src/mentors.js";

test("addWorkdays skips weekends", () => {
  assert.equal(addWorkdays("2026-12-04", 1), "2026-12-07"); // Fri -> Mon
  assert.equal(addWorkdays("2026-12-07", -1), "2026-12-04"); // Mon -> Fri
  assert.equal(addWorkdays("2026-12-07", 0), "2026-12-07");
});

test("checklist adapts to role, remote and buddy options", () => {
  const remote = buildChecklist({ role: "engineer", startDate: "2027-01-11", remote: true, manager: "Diego" });
  assert.equal(remote.phases.length, 4);
  assert.ok(remote.phases[0].items.some((i) => i.text.includes("Ship the laptop")));
  assert.ok(remote.phases[0].items.some((i) => i.owner === "Diego"));
  assert.equal(remote.phases[1].due, "2027-01-11");
  const noBuddy = buildChecklist({ role: "sales", startDate: "2027-01-11", buddy: false });
  assert.ok(noBuddy.total < remote.total);
  assert.ok(noBuddy.phases[3].items[0].text.includes("discovery calls"));
  const p = progress(remote, new Set(["pre-0", "pre-1"]));
  assert.equal(p.done, 2);
  assert.match(toMarkdown(remote, new Set(["pre-0"])), /- \[x\] Send the welcome email/);
});

test("directory search is accent-insensitive and filterable", () => {
  assert.equal(search(PEOPLE, { q: "ramirez" })[0].name, "Diego Ramírez");
  assert.ok(search(PEOPLE, { skill: "TypeScript", team: "Engineering" }).every((p) => p.team === "Engineering" && p.skills.includes("TypeScript")));
  assert.equal(search(PEOPLE, { q: "nobody-here" }).length, 0);
  assert.equal(initials("Diego Ramírez"), "DR");
  assert.equal(facets(PEOPLE).teams.reduce((t, [, n]) => t + n, 0), PEOPLE.length);
  const noonUtc = new Date("2026-12-07T12:00:00Z");
  assert.equal(localTime("Europe/London", noonUtc), "12:00");
  assert.equal(inWorkingHours("Europe/London", noonUtc), true);
  assert.equal(inWorkingHours("Asia/Tokyo", noonUtc), false);
});

test("30-60-90 plan grows with focus areas", () => {
  const base = generatePlan({ family: "people", level: "mid" });
  const more = generatePlan({ family: "people", level: "mid", focus: ["hiring", "customers", "mentoring"], role: "People Partner" });
  assert.equal(base.phases.length, 3);
  assert.equal(more.title, "30-60-90 plan: People Partner");
  assert.ok(more.phases.every((p, i) => p.goals.length >= base.phases[i].goals.length));
  assert.ok(more.phases[1].goals.some((g) => g.includes("interview")));
  assert.match(planToMarkdown(more), /## Days 61–90: Lead/);
});

test("mentor matching respects capacity and prefers shared skills", () => {
  assert.equal(overlapHours(0, 0), 8);
  assert.equal(overlapHours(0, 9), 0);
  const { pairs, unmatched, load } = matchCohort();
  assert.equal(pairs.length + unmatched.length, INTERNS.length);
  for (const m of load) assert.ok(m.assigned <= MENTORS.find((x) => x.id === m.id).capacity);
  const jonah = pairs.find((p) => p.intern.name === "Jonah Reed");
  assert.equal(jonah.mentor.name, "Kofi Asante");
  const c = cohortProgress();
  assert.ok(c.pct > 0 && c.pct < 100);
  assert.deepEqual(c.atRisk, ["Jonah Reed"]);
});
