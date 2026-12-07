// Intern management: match a cohort of interns to mentors by shared skills, time-zone overlap and capacity.
// The cohort below is fictional sample data.

export const INTERNS = [
  { id: "i1", name: "Aisha Bello", track: "Frontend", skills: ["TypeScript", "Accessibility", "Next.js"], utc: 1, milestones: 3 },
  { id: "i2", name: "Tomás Vidal", track: "Data", skills: ["SQL", "Python", "Dashboards"], utc: -3, milestones: 2 },
  { id: "i3", name: "Rina Kapoor", track: "Design", skills: ["Figma", "Research"], utc: 5.5, milestones: 4 },
  { id: "i4", name: "Jonah Reed", track: "Backend", skills: ["Go", "Postgres", "Security"], utc: 0, milestones: 1 },
  { id: "i5", name: "Lucía Moreno", track: "People Ops", skills: ["Onboarding", "Surveys", "Policy"], utc: -6, milestones: 3 },
  { id: "i6", name: "Kenji Mori", track: "Frontend", skills: ["TypeScript", "Figma"], utc: 9, milestones: 2 },
  { id: "i7", name: "Zara Ahmed", track: "Data", skills: ["Python", "SQL"], utc: 4, milestones: 5 },
];

export const MENTORS = [
  { id: "m1", name: "Chloe Martin", skills: ["TypeScript", "Next.js", "Accessibility"], utc: 1, capacity: 2 },
  { id: "m2", name: "Omar Haddad", skills: ["SQL", "Dashboards", "Python"], utc: 4, capacity: 2 },
  { id: "m3", name: "Mei Tan", skills: ["Figma", "Design systems", "Research"], utc: 8, capacity: 2 },
  { id: "m4", name: "Kofi Asante", skills: ["Go", "Security", "Cloudflare"], utc: 0, capacity: 1 },
  { id: "m5", name: "Priya Nair", skills: ["Onboarding", "Payroll", "Coaching"], utc: 5.5, capacity: 2 },
];

export const MILESTONES = ["Kick-off", "First PR or deliverable", "Mid-point review", "Project demo", "Final review"];

/** Hours of overlap between two 09:00–17:00 local working days, given UTC offsets. */
export function overlapHours(a, b) {
  const start = Math.max(9 - a, 9 - b), end = Math.min(17 - a, 17 - b);
  return Math.max(0, end - start);
}

/** Score one intern–mentor pair, with the reasons behind it. */
export function pairScore(intern, mentor, weights = { skill: 10, overlap: 2 }) {
  const shared = intern.skills.filter((s) => mentor.skills.includes(s));
  const overlap = overlapHours(intern.utc, mentor.utc);
  const score = shared.length * weights.skill + overlap * weights.overlap;
  const reasons = [];
  if (shared.length) reasons.push(`Shares ${shared.join(", ")}`);
  else reasons.push("No shared skills: a stretch pairing");
  reasons.push(overlap >= 6 ? `${overlap}h working overlap` : overlap > 0 ? `Only ${overlap}h overlap` : "No working-hours overlap");
  return { score, shared, overlap, reasons };
}

/**
 * Greedy matching: take the strongest remaining pair first, respecting mentor capacity.
 * Returns pairs plus any interns left without a mentor.
 */
export function matchCohort(interns = INTERNS, mentors = MENTORS, weights) {
  const cap = Object.fromEntries(mentors.map((m) => [m.id, m.capacity]));
  const candidates = interns.flatMap((i) => mentors.map((m) => ({ intern: i, mentor: m, ...pairScore(i, m, weights) })));
  candidates.sort((a, b) => b.score - a.score || a.intern.name.localeCompare(b.intern.name));
  const taken = new Set();
  const pairs = [];
  for (const c of candidates) {
    if (taken.has(c.intern.id) || cap[c.mentor.id] <= 0) continue;
    taken.add(c.intern.id);
    cap[c.mentor.id]--;
    pairs.push(c);
  }
  const unmatched = interns.filter((i) => !taken.has(i.id));
  const load = mentors.map((m) => ({ ...m, assigned: pairs.filter((p) => p.mentor.id === m.id).length }));
  return { pairs, unmatched, load };
}

/** Cohort progress through the shared milestones. */
export function cohortProgress(interns = INTERNS) {
  const total = interns.length * MILESTONES.length;
  const done = interns.reduce((t, i) => t + Math.min(i.milestones, MILESTONES.length), 0);
  const atRisk = interns.filter((i) => i.milestones <= 1).map((i) => i.name);
  return { pct: Math.round((100 * done) / total), done, total, atRisk };
}
