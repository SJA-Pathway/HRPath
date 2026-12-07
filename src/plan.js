// 30-60-90 day plan generator: learn, contribute, then lead, tuned to role family, seniority and focus areas.

export const FAMILIES = {
  engineering: { name: "Engineering", system: "the codebase and release process", output: "features in production", people: "engineers, product and design", metric: "PRs merged and incidents handled" },
  design: { name: "Design", system: "the design system and research archive", output: "shipped design improvements", people: "product, engineering and research", metric: "designs shipped and usability findings acted on" },
  sales: { name: "Sales & success", system: "the CRM, pricing and sales playbook", output: "qualified pipeline and closed deals", people: "marketing, product and support", metric: "pipeline created and win rate" },
  people: { name: "People & HR", system: "the HR system, policies and hiring process", output: "smoother people processes", people: "managers, finance and leadership", metric: "time-to-hire, onboarding scores and policy adoption" },
  operations: { name: "Operations", system: "the tools, data and vendor contracts", output: "automated, documented processes", people: "finance, people and every team lead", metric: "hours saved and process error rate" },
};

export const FOCUS = {
  relationships: "Build relationships",
  quickwins: "Land quick wins",
  process: "Improve a process",
  hiring: "Help with hiring",
  mentoring: "Mentor others",
  customers: "Understand customers",
};

const LEVEL = {
  junior: { verb: "Contribute to", scope: "a well-scoped task", lead: "Own a small area end to end" },
  mid: { verb: "Own", scope: "a meaningful project", lead: "Lead a cross-team initiative" },
  senior: { verb: "Drive", scope: "a team-level priority", lead: "Set direction for the next two quarters" },
};

/**
 * Generate a plan.
 * @param {{family: keyof typeof FAMILIES, level: keyof typeof LEVEL, focus?: (keyof typeof FOCUS)[], role?: string}} opts
 * @returns {{title: string, phases: {days: string, theme: string, goals: string[], measure: string}[]}}
 */
export function generatePlan(opts) {
  const f = FAMILIES[opts.family] ?? FAMILIES.engineering;
  const l = LEVEL[opts.level] ?? LEVEL.mid;
  const focus = new Set(opts.focus ?? []);
  const role = opts.role?.trim() || `${opts.level === "senior" ? "Senior " : ""}${f.name} hire`;

  const learn = [
    `Learn ${f.system}, and write down three things that surprised you`,
    `Meet one to one with key partners across ${f.people}`,
    `Agree with your manager what "great" looks like at day 90`,
  ];
  const contribute = [
    `${l.verb} ${l.scope}, from plan to delivery`,
    `Share a short written review of what's working and what could be better`,
    `Take over one recurring responsibility from your manager or team`,
  ];
  const lead = [
    l.lead,
    `Propose one improvement backed by data, and get buy-in to run it`,
    `Help the next new starter onboard faster than you did`,
  ];
  if (focus.has("relationships")) learn.push("Join one team ritual outside your own team (demo day, standup, review)");
  if (focus.has("quickwins")) learn.push("Ship one small, visible win in the first two weeks");
  if (focus.has("process")) contribute.push("Map one painful process and pilot a fix with the people who use it");
  if (focus.has("hiring")) contribute.push("Join interview loops and calibrate on the scorecard");
  if (focus.has("mentoring")) lead.push("Start a regular mentoring session with a newer teammate");
  if (focus.has("customers")) learn.push("Sit in on five customer calls or support sessions");

  return {
    title: `30-60-90 plan: ${role}`,
    phases: [
      { days: "Days 1–30", theme: "Learn", goals: learn, measure: "You can explain how the team works and who to ask for what." },
      { days: "Days 31–60", theme: "Contribute", goals: contribute, measure: `Early results in ${f.output}, tracked by ${f.metric}.` },
      { days: "Days 61–90", theme: "Lead", goals: lead, measure: "Your manager and peers see you as the owner of your area." },
    ],
  };
}

export function planToMarkdown(plan) {
  return [`# ${plan.title}`, ...plan.phases.flatMap((p) => ["", `## ${p.days}: ${p.theme}`, ...p.goals.map((g) => `- ${g}`), "", `**Success looks like:** ${p.measure}`])].join("\n");
}
