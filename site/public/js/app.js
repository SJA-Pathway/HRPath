// Live demo: the four HRPath tools, wired to the toolkit in src/ (copied to /js/lib at build time).
import { buildChecklist, progress, toMarkdown } from "./lib/onboarding.js";
import { PEOPLE, STATUS, facets, inWorkingHours, initials, localTime, search } from "./lib/directory.js";
import { FOCUS, generatePlan, planToMarkdown } from "./lib/plan.js";
import { INTERNS, MILESTONES, cohortProgress, matchCohort } from "./lib/mentors.js";
import { esc, initBoard } from "./board.js";

const REPO = "https://github.com/SJA-Pathway/HRPath";
const $ = (s) => document.querySelector(s);
const debounce = (fn, ms = 150) => { let t; return (...a) => { clearTimeout(t); t = setTimeout(() => fn(...a), ms); }; };
const hue = (name) => [...name].reduce((h, c) => (h * 31 + c.charCodeAt(0)) % 360, 7);
const avatar = (name, status) => `<span class="avatar" style="--h:${hue(name)}" aria-hidden="true">${esc(initials(name))}${status ? `<i class="${status}"></i>` : ""}</span>`;
const fmtDate = (iso) => new Date(`${iso}T12:00:00Z`).toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month: "short", timeZone: "UTC" });

async function copyText(btn, text, label) {
  try { await navigator.clipboard.writeText(text); btn.textContent = "Copied"; } catch { btn.textContent = "Copy blocked by the browser"; }
  setTimeout(() => (btn.textContent = label), 1600);
}

// ------------------------------------------------------------------ Tabs
const rendered = {};
function selectTool(tool) {
  document.querySelectorAll(".tabs button").forEach((b) => b.setAttribute("aria-selected", String(b.dataset.tool === tool)));
  document.querySelectorAll(".panel").forEach((p) => (p.hidden = p.id !== `panel-${tool}`));
  if (!rendered[tool]) { rendered[tool] = true; RUN[tool](); }
}

// ------------------------------------------------------------------ Onboarding
const STORE = "hrpath-onboarding-v1";
let done = new Set();
try { done = new Set(JSON.parse(localStorage.getItem(STORE) || "[]")); } catch { /* storage blocked: progress lasts this visit */ }
let checklist;

function nextMonday() {
  const d = new Date();
  d.setDate(d.getDate() + ((8 - d.getDay()) % 7 || 7));
  return d.toISOString().slice(0, 10);
}

function runOnboard() {
  const f = new FormData($("#ob-form"));
  const startDate = f.get("startDate") || nextMonday();
  checklist = buildChecklist({ role: f.get("role"), startDate, remote: f.get("remote") === "on", buddy: f.get("buddy") === "on", manager: f.get("manager") });
  const key = `${f.get("role")}|`;
  const scoped = () => new Set([...done].filter((d) => d.startsWith(key)).map((d) => d.slice(key.length)));
  const p = progress(checklist, scoped());
  $("#ob-out").innerHTML = `
    <div class="ob-head"><span class="ring big" id="ob-ring" style="--p:${p.pct}"><b id="ob-pct">${p.pct}%</b></span>
      <div><h3>${esc(checklist.role)}</h3><p>Starts ${fmtDate(startDate)} · <span id="ob-count">${p.done} of ${p.total}</span> done</p></div></div>
    ${checklist.phases.map((ph, n) => `<section class="phase ${ph.items.every((i) => done.has(key + i.id)) ? "complete" : ""}" style="animation-delay:${n * 70}ms">
      <h4>${esc(ph.name)} <small>due ${fmtDate(ph.due)}</small></h4>
      <ul class="ob-items">${ph.items.map((i) => `<li class="ob-item"><label><input type="checkbox" data-id="${key + i.id}" ${done.has(key + i.id) ? "checked" : ""}><span class="txt">${esc(i.text)}</span><span class="own">${esc(i.owner)}</span></label></li>`).join("")}</ul>
    </section>`).join("")}
    <div class="out-actions"><button class="btn primary small" type="button" id="ob-copy">Copy as Markdown</button><button class="btn small ghost" type="button" id="ob-clear">Untick all</button></div>`;
  const update = () => {
    const q = progress(checklist, scoped());
    $("#ob-ring").style.setProperty("--p", q.pct); $("#ob-pct").textContent = `${q.pct}%`; $("#ob-count").textContent = `${q.done} of ${q.total}`;
    document.querySelectorAll("#ob-out .phase").forEach((sec) => sec.classList.toggle("complete", [...sec.querySelectorAll("input")].every((c) => c.checked)));
    try { localStorage.setItem(STORE, JSON.stringify([...done])); } catch { /* storage blocked */ }
  };
  $("#ob-out").querySelectorAll("input[type=checkbox]").forEach((c) => c.addEventListener("change", () => { c.checked ? done.add(c.dataset.id) : done.delete(c.dataset.id); update(); }));
  $("#ob-copy").addEventListener("click", (e) => copyText(e.target, toMarkdown(checklist, scoped()), "Copy as Markdown"));
  $("#ob-clear").addEventListener("click", () => { [...done].filter((d) => d.startsWith(key)).forEach((d) => done.delete(d)); runOnboard(); try { localStorage.setItem(STORE, JSON.stringify([...done])); } catch { /* storage blocked */ } });
}

// ------------------------------------------------------------------ Directory
let skill = "";
function runDirectory() {
  const list = search(PEOPLE, { q: $("#dir-q").value, team: $("#dir-team").value, status: $("#dir-status").value, skill });
  $("#dir-count").textContent = `${list.length} of ${PEOPLE.length} people${skill ? ` with ${skill}` : ""}`;
  const now = new Date();
  $("#dir-out").innerHTML = list.length
    ? list.map((p, i) => `<li class="person" style="animation-delay:${Math.min(i, 8) * 40}ms">
        <div class="p-top">${avatar(p.name, p.status)}<div><h4>${esc(p.name)}</h4><p class="r">${esc(p.role)} · ${esc(p.team)}</p></div></div>
        <ul class="skills">${p.skills.map((s) => `<li>${esc(s)}</li>`).join("")}</ul>
        <div class="meta"><span>${esc(p.city)}</span><span class="${inWorkingHours(p.tz, now) ? "" : "off"}">${localTime(p.tz, now)} local · ${STATUS[p.status]}</span></div>
      </li>`).join("")
    : `<li class="empty-state"><svg viewBox="0 0 24 24" width="40" height="40" aria-hidden="true"><circle cx="9" cy="8" r="4" fill="none" stroke="currentColor" stroke-width="2"/><path d="M2 21c0-4 3-6 7-6s7 2 7 6M17 11l4 4m0-4-4 4" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg><p>Nobody matches. Try a different name, skill or team.</p></li>`;
}

function setupDirectory() {
  const f = facets(PEOPLE);
  $("#dir-team").insertAdjacentHTML("beforeend", f.teams.map(([t, n]) => `<option value="${esc(t)}">${esc(t)} (${n})</option>`).join(""));
  $("#dir-skills").innerHTML = f.skills.filter(([, n]) => n > 1).map(([s, n]) => `<button type="button" class="chip-btn" aria-pressed="false" data-skill="${esc(s)}">${esc(s)}<small>${n}</small></button>`).join("");
  $("#dir-skills").addEventListener("click", (e) => {
    const b = e.target.closest(".chip-btn"); if (!b) return;
    skill = skill === b.dataset.skill ? "" : b.dataset.skill;
    document.querySelectorAll("#dir-skills .chip-btn").forEach((x) => x.setAttribute("aria-pressed", String(x.dataset.skill === skill)));
    runDirectory();
  });
  $("#dir-q").addEventListener("input", debounce(runDirectory, 100));
  ["#dir-team", "#dir-status"].forEach((id) => $(id).addEventListener("change", runDirectory));
}

// ------------------------------------------------------------------ 30-60-90 plan
function runPlan() {
  const f = new FormData($("#plan-form"));
  const plan = generatePlan({ family: f.get("family"), level: f.get("level"), role: f.get("role"), focus: f.getAll("focus") });
  $("#plan-out").innerHTML = `<p class="out-h">${esc(plan.title)}</p><div class="plan-cols">${plan.phases.map((p, i) => `
    <article class="plan-col" style="animation-delay:${i * 80}ms"><header><span class="theme">${p.theme}</span><span class="days">${p.days}</span></header>
      <ul>${p.goals.map((g) => `<li>${esc(g)}</li>`).join("")}</ul><p class="measure"><strong>Success looks like:</strong> ${esc(p.measure)}</p></article>`).join("")}</div>
    <div class="out-actions"><button class="btn primary small" type="button" id="plan-copy">Copy as Markdown</button></div>`;
  $("#plan-copy").addEventListener("click", (e) => copyText(e.target, planToMarkdown(plan), "Copy as Markdown"));
}

// ------------------------------------------------------------------ Mentor match
function runMentors() {
  const weights = { skill: Number($("#w-skill").value), overlap: Number($("#w-overlap").value) };
  const { pairs, unmatched, load } = matchCohort(undefined, undefined, weights);
  const c = cohortProgress();
  $("#mm-out").innerHTML = `<div class="mm-grid">
    <div><p class="out-h">Suggested pairs · ${pairs.length} of ${INTERNS.length} interns matched</p>
      <ul class="pairs">${pairs.map((p, i) => `<li class="pair-row" style="animation-delay:${i * 50}ms">
        <div class="who">${avatar(p.intern.name)}<div><b>${esc(p.intern.name)}</b><small>${esc(p.intern.track)} intern</small></div></div>
        <span class="link" aria-hidden="true">⟷</span>
        <div class="who">${avatar(p.mentor.name)}<div><b>${esc(p.mentor.name)}</b><small>Mentor</small></div></div>
        <div class="why"><span class="sc">${p.score} pts</span>${p.reasons.map(esc).join(" · ")}</div></li>`).join("")}</ul>
      ${unmatched.length ? `<p class="warn-note">No mentor capacity left for ${unmatched.map((u) => esc(u.name)).join(", ")}. Add a mentor or raise someone's capacity.</p>` : ""}
    </div>
    <div class="side"><h4>Mentor load</h4><ul class="load">${load.map((m) => `<li><span>${esc(m.name)}</span><span>${m.assigned} / ${m.capacity}</span><div class="bar"><span style="width:${(100 * m.assigned) / m.capacity}%"></span></div></li>`).join("")}</ul>
      <h4>Cohort milestones · ${c.pct}%</h4><ul class="miles">${INTERNS.map((i) => `<li><span>${esc(i.name.split(" ")[0])}</span><span class="dots" role="img" aria-label="${i.milestones} of ${MILESTONES.length} milestones">${MILESTONES.map((m, k) => `<span class="${k < i.milestones ? "on" : ""}" title="${esc(m)}"></span>`).join("")}</span></li>`).join("")}</ul>
      ${c.atRisk.length ? `<p class="warn-note">Check in with ${c.atRisk.map(esc).join(", ")}: still on the first milestone.</p>` : ""}
    </div></div>`;
}

const RUN = { onboard: runOnboard, directory: runDirectory, plan: runPlan, mentors: runMentors };

// ------------------------------------------------------------------ Init
$("#ob-form").startDate.value = nextMonday();
$("#ob-form").addEventListener("input", debounce(runOnboard));
$("#ob-form").addEventListener("submit", (e) => e.preventDefault());
$("#plan-focus").innerHTML = Object.entries(FOCUS).map(([k, v], i) => `<label class="check"><input type="checkbox" name="focus" value="${k}" ${i < 2 || k === "hiring" ? "checked" : ""}> ${esc(v)}</label>`).join("");
$("#plan-form").addEventListener("input", debounce(runPlan));
$("#plan-form").addEventListener("submit", (e) => e.preventDefault());
["#w-skill", "#w-overlap"].forEach((id) => $(id).addEventListener("input", debounce(runMentors, 60)));
setupDirectory();
document.querySelectorAll(".tabs button").forEach((b) => b.addEventListener("click", () => selectTool(b.dataset.tool)));
const initial = new URLSearchParams(location.search).get("tool");
selectTool(RUN[initial] ? initial : "onboard");

initBoard({ repo: REPO, site: "https://hrpath.sjapathway.com" });
