// Team directory: a fictional company ("Larkspur Labs") and the search, filter and local-time logic for it.
// Every person here is made up. Names, roles and details are invented for the demo.

export const PEOPLE = [
  { id: 1, name: "Amara Okafor", role: "Head of People", team: "People", tz: "Europe/London", city: "London", skills: ["Hiring", "Policy", "Coaching"], status: "available" },
  { id: 2, name: "Diego Ramírez", role: "Engineering Manager", team: "Engineering", tz: "America/Mexico_City", city: "Mexico City", skills: ["TypeScript", "Mentoring", "Hiring"], status: "busy" },
  { id: 3, name: "Hana Sato", role: "Product Designer", team: "Design", tz: "Asia/Tokyo", city: "Tokyo", skills: ["Figma", "Research", "Accessibility"], status: "available" },
  { id: 4, name: "Leo Brandt", role: "Backend Engineer", team: "Engineering", tz: "Europe/Berlin", city: "Berlin", skills: ["Postgres", "Go", "Supabase"], status: "away" },
  { id: 5, name: "Priya Nair", role: "People Ops Partner", team: "People", tz: "Asia/Kolkata", city: "Bengaluru", skills: ["Onboarding", "Payroll", "Coaching"], status: "available" },
  { id: 6, name: "Samuel Mensah", role: "Account Executive", team: "Sales", tz: "Africa/Accra", city: "Accra", skills: ["Negotiation", "CRM", "Demos"], status: "busy" },
  { id: 7, name: "Chloe Martin", role: "Frontend Engineer", team: "Engineering", tz: "Europe/Paris", city: "Lyon", skills: ["TypeScript", "Next.js", "Accessibility"], status: "available" },
  { id: 8, name: "Omar Haddad", role: "Data Analyst", team: "Operations", tz: "Asia/Dubai", city: "Dubai", skills: ["SQL", "Dashboards", "Python"], status: "available" },
  { id: 9, name: "Grace Liu", role: "Recruiter", team: "People", tz: "America/Vancouver", city: "Vancouver", skills: ["Hiring", "Sourcing", "Interviewing"], status: "busy" },
  { id: 10, name: "Mateus Costa", role: "Customer Success Lead", team: "Sales", tz: "America/Sao_Paulo", city: "São Paulo", skills: ["Onboarding", "Training", "CRM"], status: "available" },
  { id: 11, name: "Ines Duarte", role: "UX Researcher", team: "Design", tz: "Europe/Lisbon", city: "Lisbon", skills: ["Research", "Interviewing", "Surveys"], status: "away" },
  { id: 12, name: "Kofi Asante", role: "Platform Engineer", team: "Engineering", tz: "Europe/London", city: "Manchester", skills: ["Cloudflare", "Go", "Security"], status: "available" },
  { id: 13, name: "Yara Nasser", role: "Learning & Development Lead", team: "People", tz: "Asia/Amman", city: "Amman", skills: ["Training", "Coaching", "Mentoring"], status: "available" },
  { id: 14, name: "Ethan Walsh", role: "Finance Manager", team: "Operations", tz: "America/New_York", city: "Boston", skills: ["Payroll", "Budgeting", "Policy"], status: "busy" },
  { id: 15, name: "Mei Tan", role: "Design Lead", team: "Design", tz: "Asia/Singapore", city: "Singapore", skills: ["Figma", "Mentoring", "Design systems"], status: "available" },
  { id: 16, name: "Noah Fischer", role: "Engineering Intern", team: "Engineering", tz: "Europe/Zurich", city: "Zurich", skills: ["TypeScript", "Python"], status: "available" },
];

export const STATUS = { available: "Available", busy: "In focus time", away: "Out of office" };

/** Initials for the avatar, e.g. "Diego Ramírez" → "DR". */
export const initials = (name) => name.split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w[0].toUpperCase()).join("");

/** Local time for a person as "14:05", given a Date (defaults to now). */
export function localTime(tz, at = new Date()) {
  return new Intl.DateTimeFormat("en-GB", { hour: "2-digit", minute: "2-digit", timeZone: tz }).format(at);
}

/** Is it working hours (09:00–17:59) for this person right now? */
export function inWorkingHours(tz, at = new Date()) {
  const h = Number(new Intl.DateTimeFormat("en-GB", { hour: "2-digit", hourCycle: "h23", timeZone: tz }).format(at));
  return h >= 9 && h < 18;
}

const norm = (s) => s.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "");

/**
 * Search and filter people. Query matches name, role, city and skills, accent-insensitive.
 * @param {typeof PEOPLE} people
 * @param {{q?: string, team?: string, skill?: string, status?: string}} f
 */
export function search(people, f = {}) {
  const terms = norm(f.q ?? "").split(/\s+/).filter(Boolean);
  return people.filter((p) => {
    if (f.team && p.team !== f.team) return false;
    if (f.skill && !p.skills.includes(f.skill)) return false;
    if (f.status && p.status !== f.status) return false;
    const hay = norm(`${p.name} ${p.role} ${p.city} ${p.team} ${p.skills.join(" ")}`);
    return terms.every((t) => hay.includes(t));
  });
}

/** Facet counts for the filter chips. */
export function facets(people) {
  const count = (arr) => Object.entries(arr.reduce((m, k) => ((m[k] = (m[k] || 0) + 1), m), {})).sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]));
  return { teams: count(people.map((p) => p.team)), skills: count(people.flatMap((p) => p.skills)) };
}
