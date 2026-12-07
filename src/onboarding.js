// Onboarding checklist builder: role-aware, phased checklists with owners and real due dates.

export const ROLES = {
  engineer: { name: "Software engineer", tools: ["code repository access", "local dev environment", "staging deploy rights"], firstWin: "Ship a small fix to production with your buddy" },
  designer: { name: "Product designer", tools: ["design tool seat", "component library", "research repository"], firstWin: "Present a small design improvement in critique" },
  sales: { name: "Account executive", tools: ["CRM seat", "call recording tool", "pricing calculator"], firstWin: "Shadow three discovery calls and run one" },
  people: { name: "People operations partner", tools: ["HR information system", "payroll viewer", "policy library"], firstWin: "Run one new-hire orientation session" },
  intern: { name: "Intern", tools: ["learning workspace", "team chat", "project tracker"], firstWin: "Demo your first project milestone to the team" },
};

const PHASES = [
  { id: "pre", name: "Before day 1", offset: -5 },
  { id: "d1", name: "Day 1", offset: 0 },
  { id: "w1", name: "Week 1", offset: 4 },
  { id: "m1", name: "First 30 days", offset: 29 },
];

/** Add working days (Mon–Fri) to an ISO date. Negative values go backwards. */
export function addWorkdays(iso, days) {
  const d = new Date(`${iso}T12:00:00Z`);
  const step = days < 0 ? -1 : 1;
  let left = Math.abs(days);
  while (left > 0) {
    d.setUTCDate(d.getUTCDate() + step);
    const wd = d.getUTCDay();
    if (wd !== 0 && wd !== 6) left--;
  }
  return d.toISOString().slice(0, 10);
}

/**
 * Build a checklist.
 * @param {{role: keyof typeof ROLES, startDate: string, remote?: boolean, manager?: string, buddy?: boolean}} opts
 * @returns {{role: string, phases: {id: string, name: string, due: string, items: {id: string, text: string, owner: string}[]}[], total: number}}
 */
export function buildChecklist(opts) {
  const role = ROLES[opts.role] ?? ROLES.engineer;
  const mgr = opts.manager?.trim() || "Manager";
  const items = {
    pre: [
      ["Send the welcome email with start time, location and first-week agenda", mgr],
      [opts.remote ? "Ship the laptop and confirm delivery" : "Prepare the desk, laptop and building pass", "IT"],
      ["Create accounts: email, chat, calendar and " + role.tools[0], "IT"],
      ["Send contract, tax and payroll forms for e-signature", "HR"],
      ...(opts.buddy !== false ? [["Pick an onboarding buddy and brief them", mgr]] : []),
    ],
    d1: [
      [opts.remote ? "Video welcome call with the team" : "Welcome and office tour", mgr],
      ["Walk through the 30-60-90 plan and how success is measured", mgr],
      ["Set up " + role.tools.slice(1).join(" and "), "New hire"],
      ["Complete benefits enrolment and emergency contact details", "HR"],
      ...(opts.buddy !== false ? [["Lunch or coffee with your buddy", "Buddy"]] : []),
    ],
    w1: [
      ["Meet each teammate one to one (15 minutes each)", "New hire"],
      ["Read the team handbook and ways-of-working doc", "New hire"],
      ["Complete security and data-protection training", "New hire"],
      ["First weekly check-in: what's clear, what isn't", mgr],
    ],
    m1: [
      [role.firstWin, "New hire"],
      ["30-day check-in with written feedback both ways", mgr],
      ["Onboarding survey: rate the first month", "HR"],
      ["Agree goals for days 31–90", mgr],
    ],
  };
  const phases = PHASES.map((p) => ({
    id: p.id,
    name: p.name,
    due: addWorkdays(opts.startDate, p.offset),
    items: items[p.id].map(([text, owner], i) => ({ id: `${p.id}-${i}`, text, owner })),
  }));
  return { role: role.name, phases, total: phases.reduce((t, p) => t + p.items.length, 0) };
}

/** Progress from a set of done item ids. */
export function progress(checklist, done) {
  const ids = checklist.phases.flatMap((p) => p.items.map((i) => i.id));
  const n = ids.filter((id) => done.has(id)).length;
  return { done: n, total: ids.length, pct: ids.length ? Math.round((100 * n) / ids.length) : 0 };
}

/** Markdown export, ready to paste into a ticket or doc. */
export function toMarkdown(checklist, done = new Set()) {
  return [
    `# Onboarding: ${checklist.role}`,
    ...checklist.phases.flatMap((p) => ["", `## ${p.name} (due ${p.due})`, ...p.items.map((i) => `- [${done.has(i.id) ? "x" : " "}] ${i.text} (${i.owner})`)]),
  ].join("\n");
}
