# HRPath

### ▶️ Live: **[hrpath.sjapathway.com](https://hrpath.sjapathway.com)**

[![MIT License](https://img.shields.io/badge/licence-MIT-b8862b.svg)](LICENSE)

**Open-source people-ops tools: an onboarding checklist builder, team directory, 30-60-90 plan generator and intern mentor matcher, plus a performance tracker being built in the open.**

HRPath is an [SJA Pathway](https://sjapathway.com) open-source project for the **HR and people operations** track. HR people and developers build it together, and every tool works in your browser right now.

![HRPath hero: an org tree with a new hire walking the Day 1 to Day 90 path](site/public/og.jpg)

## The problem it solves

Small companies run onboarding from scattered docs, keep the team directory in a spreadsheet, and match interns to mentors by gut feel. Commercial HR suites are expensive and opaque. HRPath gives people teams simple, transparent tools they can read, adapt and self-host: due dates that skip weekends, plans with clear success measures, and mentor matches that show their reasons. Every person in the demo is fictional, so anyone can try it safely, and contributors build real, portfolio-worthy people-ops software.

## The tools

| Tool | What it does | Code |
| --- | --- | --- |
| **Onboarding checklist** | Pick a role, start date, work mode and buddy option to get a phased checklist (before day 1, day 1, week 1, first 30 days) with owners and working-day due dates. Tick items off, see progress, copy it as Markdown. | [`src/onboarding.js`](src/onboarding.js) |
| **Team directory** | Search a fictional company, Larkspur Labs, by name, role, city or skill (accent-insensitive), filter by team, status and skill chips, and see each person's live local time. | [`src/directory.js`](src/directory.js) |
| **30-60-90 plan** | Learn, contribute, lead: goals tuned to role family, seniority and focus areas, each phase with a "success looks like" line. Copy as Markdown. | [`src/plan.js`](src/plan.js) |
| **Intern mentor match** | Matches a fictional intern cohort to mentors by shared skills and time-zone overlap within mentor capacity, shows the reasons and mentor load, and flags interns who need a check-in. Sliders change the weights live. | [`src/mentors.js`](src/mentors.js) |
| **Performance tracker** | The next big build: goals, check-ins and review cycles, designed with fairness and privacy in mind. It starts from the task board. | [`tasks.json`](tasks.json) |

The toolkit in `src/` is plain ES modules with zero dependencies. The live site imports exactly the same files the tests cover. The planned stack for the backend is TypeScript, Next.js and Supabase; the task board covers that migration.

## Run it locally

Needs Node 20 or newer.

```bash
git clone https://github.com/SJA-Pathway/HRPath.git
cd HRPath
npm test                 # toolkit tests (node:test, no install needed)
npm run verify           # tests + checks issues.json matches tasks.json

cd site
npm install
npm run dev              # builds and serves the site at http://localhost:8787
```

No environment variables are needed for the toolkit or the site. The planned Supabase backend will read its settings from environment variables listed by name in `.env.example`; values are never committed.

## Project layout

```
HRPath/
├── src/                 # the toolkit: onboarding.js, directory.js, plan.js, mentors.js
├── test/                # node:test suites for every module
├── tasks.json           # the 100-task board, source of truth for the site
├── issues.json          # the same tasks as GitHub issues (generated)
├── scripts/issues.mjs   # tasks.json → issues.json (--check to verify)
└── site/
    ├── public/          # index.html, styles, js/app.js (demo), js/board.js (task board), js/ui.js (theme, hero)
    ├── scripts/build.mjs# copies public/, src/ (as /js/lib) and tasks.json into dist/
    └── wrangler.jsonc   # static assets Worker served at hrpath.sjapathway.com
```

## How the site and task board work

- `site/scripts/build.mjs` copies the static site into `site/dist/`, puts `src/` at `/js/lib` so the demo runs the real toolkit, and copies `tasks.json` to `/data/tasks.json`.
- The task board renders from that file: filter by track (AI, web, content, design), area, level or keyword, and expand any task to see its acceptance criteria.
- **Claim on GitHub** opens a pre-filled issue titled with the task id, so nobody duplicates work. When you ship, set the task's `status` to `"done"` in the same PR and run `npm run issues`.
- Deploys are manual from `site/` with `npm run deploy` (Cloudflare Workers static assets). There is no CI in this repo by design; `npm run verify` is the pre-PR check.

## Design notes

HRPath shares the SJA Pathway open-source family look with AIPath, Cairn, Lifeloop, PlayPath and GrowthPath: warm paper neutrals, the SJA Pathway gold as the single accent, Fraunces for display type, Instrument Sans for text and JetBrains Mono for code. Dark mode is a re-picked night palette, not an inversion, and follows your system setting with a toggle that remembers your choice.

The hero is HRPath's own idea: an org tree grows branch by branch, then a new hire walks the Day 1 → 30 → 60 → 90 path, lighting each milestone, and joins a team as a new leaf. Each loop the new hire joins a different team. It reacts gently to the pointer and is drawn once, fully onboarded, when reduced motion is on. People are shown as initials avatars only: no photos, and every name is invented.

## Who can contribute

Contributing is completely free and open to everyone. This track is aimed at people with 2–3 years of HR, people operations or full-stack experience. If you have strong projects, 1 year works too. Content and design tasks need no code at all.

1. Pick an open task on the [live board](https://hrpath.sjapathway.com/#tasks). Good first issues are a gentle start.
2. Claim it on GitHub so others know it's taken.
3. Fork and branch as `feat/<task-id>-short-name`, and open a PR with tests.
4. Mark it done in `tasks.json` in the same PR.
5. Tag the maintainer on the PR and say hello on Discord.

Please never put real employee or candidate data in issues, PRs, fixtures or screenshots. Use fictional data like Larkspur Labs.

## Monthly challenge

Make 50 meaningful commits this month and you'll get a **certificate of appreciation**, plus a feature on SJA Pathway's LinkedIn and website. Meaningful means real work: features, fixes, tests and docs.

This is separate from the internship certificate and reference letter that come with the paid [internship plans](https://sjapathway.com/#pricing).

## Community

| | |
| --- | --- |
| Live site | [hrpath.sjapathway.com](https://hrpath.sjapathway.com) |
| Discord (100+ members) | [discord.gg/N2hvaYvQDS](https://discord.gg/N2hvaYvQDS) |
| WhatsApp channel (1,000+ followers) | [Follow the channel](https://whatsapp.com/channel/0029Vb6wksoL7UVaeAyIRA1N) |
| GitHub | [SJA-Pathway/HRPath](https://github.com/SJA-Pathway/HRPath) |
| Other Paths | [Cairn (WebPath)](https://webpath.sjapathway.com) · [AIPath](https://aipath.sjapathway.com) · [Lifeloop (AppPath)](https://apppath.sjapathway.com) · [PlayPath](https://playpath.sjapathway.com) |
| Contact | info@sjapathway.com |

## Deployment

The live site at [hrpath.sjapathway.com](https://hrpath.sjapathway.com) is served by one shared Cloudflare Worker that hosts every SJA Pathway Path site. Its source is in [`SJA-Pathway/AIPath` → `hub/`](https://github.com/SJA-Pathway/AIPath/tree/main/hub). `npm run deploy` in `site/` builds `site/dist` locally; maintainers then deploy from the hub (`cd hub && node build.mjs && npx wrangler deploy`), which picks up this repo's `site/` build.

## Licence

MIT. See [LICENSE](LICENSE).
