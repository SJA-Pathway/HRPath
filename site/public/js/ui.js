// Page chrome: theme toggle, scroll reveals, nav state, challenge counter, copy buttons and the org-tree hero.
(() => {
  const root = document.documentElement;
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  root.classList.add("js");

  // Theme: system by default, toggle saves a choice.
  const isDark = () => root.dataset.theme ? root.dataset.theme === "dark" : matchMedia("(prefers-color-scheme: dark)").matches;
  const themeBtn = document.getElementById("theme");
  const label = () => themeBtn.setAttribute("aria-label", isDark() ? "Switch to light mode" : "Switch to dark mode");
  label();
  themeBtn.addEventListener("click", () => {
    root.dataset.theme = isDark() ? "light" : "dark";
    try { localStorage.setItem("sja-theme", root.dataset.theme); } catch (e) { /* storage blocked: still works this visit */ }
    label();
  });

  // Nav gets a surface once you scroll.
  const nav = document.getElementById("nav");
  const onScroll = () => nav.classList.toggle("scrolled", scrollY > 12);
  onScroll(); addEventListener("scroll", onScroll, { passive: true });

  // Reveal on scroll, with a small stagger for siblings.
  const io = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      if (!e.isIntersecting) return;
      const sibs = [...e.target.parentElement.children].filter((c) => c.classList.contains("reveal"));
      e.target.style.transitionDelay = `${Math.min(sibs.indexOf(e.target), 6) * 70}ms`;
      e.target.classList.add("in"); io.unobserve(e.target);
    });
  }, { rootMargin: "0px 0px -8% 0px" });
  document.querySelectorAll(".reveal").forEach((el) => io.observe(el));

  // Challenge counter counts up to 50 when it comes into view.
  const count = document.getElementById("count");
  if (count) new IntersectionObserver(([e], o) => {
    if (!e.isIntersecting) return; o.disconnect();
    if (reduce) { count.textContent = "50"; return; }
    const t0 = performance.now();
    const step = (t) => { const p = Math.min(1, (t - t0) / 1600); count.textContent = Math.round(50 * (1 - Math.pow(1 - p, 3))); if (p < 1) requestAnimationFrame(step); };
    requestAnimationFrame(step);
  }, { threshold: .5 }).observe(count);

  // Copy buttons.
  document.querySelectorAll(".copy").forEach((b) => b.addEventListener("click", async () => {
    try { await navigator.clipboard.writeText(document.querySelector(b.dataset.copy).innerText); b.textContent = "Copied"; setTimeout(() => (b.textContent = "Copy"), 1600); } catch (e) { /* clipboard blocked: text stays selectable */ }
  }));


  // Hero: an org tree grows branch by branch, then a new hire walks the Day 1 → 30 → 60 → 90 path,
  // lighting each milestone, and joins the team as a new leaf. The journey repeats for a new team each time.
  const cv = document.getElementById("hero-canvas");
  if (!cv) return;
  const ctx = cv.getContext("2d");
  let W = 0, H = 0;
  const resize = () => { const dpr = Math.min(2, devicePixelRatio || 1); W = cv.clientWidth; H = cv.clientHeight; cv.width = W * dpr; cv.height = H * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0); if (reduce) draw(0); };
  const css = (v) => getComputedStyle(root).getPropertyValue(v).trim();
  const ease = (p) => { p = Math.max(0, Math.min(1, p)); return 1 - Math.pow(1 - p, 3); };
  const nodes = [
    { x: .5, y: .17, r: 26, txt: "AO", parent: -1, born: .1 },
    { x: .2, y: .42, r: 20, txt: "DR", parent: 0, born: .5 },
    { x: .5, y: .42, r: 20, txt: "PN", parent: 0, born: .62 },
    { x: .8, y: .42, r: 20, txt: "MT", parent: 0, born: .74 },
    { x: .09, y: .63, r: 15, txt: "LB", parent: 1, born: 1.0 },
    { x: .29, y: .65, r: 15, txt: "CM", parent: 1, born: 1.08 },
    { x: .42, y: .65, r: 15, txt: "GL", parent: 2, born: 1.16 },
    { x: .58, y: .63, r: 15, txt: "YN", parent: 2, born: 1.24 },
    { x: .71, y: .65, r: 15, txt: "HS", parent: 3, born: 1.32 },
    { x: .91, y: .63, r: 15, txt: "IS", parent: 3, born: 1.4 },
  ];
  const slots = [{ lead: 1, x: .19, y: .7 }, { lead: 2, x: .5, y: .7 }, { lead: 3, x: .81, y: .7 }];
  const path = [[.1, .88], [.35, .8], [.62, .95], [.9, .85]]; // cubic bezier for the journey
  const bz = (t) => { const [a, b, c, d] = path, u = 1 - t; return [0, 1].map((k) => u * u * u * a[k] + 3 * u * u * t * b[k] + 3 * u * t * t * c[k] + t * t * t * d[k]); };
  const MS = [[0, "Day 1"], [1 / 3, "30"], [2 / 3, "60"], [1, "90"]];
  let mx = 0, my = 0;
  cv.parentElement.addEventListener("pointermove", (e) => { const r = cv.getBoundingClientRect(); mx = (e.clientX - r.left) / r.width - .5; my = (e.clientY - r.top) / r.height - .5; });
  const t0 = performance.now();
  const CYCLE = 8;

  function node(x, y, r, txt, fill, ink, stroke, alpha = 1) {
    ctx.globalAlpha = alpha;
    ctx.fillStyle = fill; ctx.strokeStyle = stroke; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill(); ctx.stroke();
    ctx.fillStyle = ink; ctx.font = `600 ${Math.round(r * .72)}px Fraunces, Georgia, serif`; ctx.textAlign = "center"; ctx.textBaseline = "middle";
    ctx.fillText(txt, x, y + 1);
    ctx.globalAlpha = 1;
  }
  function branch(a, b, p, color) {
    if (p <= 0) return;
    const my2 = (a.y + b.y) / 2;
    ctx.strokeStyle = color; ctx.lineWidth = 2; ctx.beginPath();
    const steps = 24;
    for (let i = 0; i <= steps * p; i++) {
      const t = i / steps, u = 1 - t;
      const x = u * u * u * a.x + 3 * u * u * t * a.x + 3 * u * t * t * b.x + t * t * t * b.x;
      const y = u * u * u * a.y + 3 * u * u * t * my2 + 3 * u * t * t * my2 + t * t * t * b.y;
      i ? ctx.lineTo(x, y) : ctx.moveTo(x, y);
    }
    ctx.stroke();
  }

  function draw(now) {
    const t = reduce ? 30 : (now - t0) / 1000;
    const acc = css("--node"), line = css("--line"), card = css("--card"), ink = css("--ink"), onAcc = css("--on-accent"), soft = css("--accent-soft"), ink3 = css("--ink-3");
    ctx.clearRect(0, 0, W, H);
    const s = Math.min(1.15, Math.max(.7, W / 460));
    const P = (n, i) => ({ x: n.x * W + mx * 8 * (i ? 1 : .4), y: n.y * H + my * 8 * (i ? 1 : .4) + Math.sin(t * .8 + i) * 2.2 * Math.min(1, Math.max(0, t - 2)) });
    const pos = nodes.map(P);
    nodes.forEach((n, i) => { if (n.parent >= 0) branch(pos[n.parent], pos[i], ease((t - n.born + .25) / .5), line); });
    // journey
    const cyc = reduce ? .99 : Math.max(0, t - 2.2) / CYCLE;
    const k = Math.floor(cyc), f = cyc - k;
    const slot = slots[reduce ? 1 : k % slots.length];
    const walk = ease(f / .58);
    ctx.setLineDash([3, 7]); ctx.strokeStyle = ink3; ctx.globalAlpha = .55 * ease((t - 1.4) / .8); ctx.lineWidth = 2;
    ctx.beginPath(); for (let i = 0; i <= 40; i++) { const [x, y] = bz(i / 40); i ? ctx.lineTo(x * W, y * H) : ctx.moveTo(x * W, y * H); } ctx.stroke();
    ctx.setLineDash([]); ctx.globalAlpha = 1;
    MS.forEach(([mt, label]) => {
      const [x, y] = bz(mt); const lit = t > 2.2 && walk >= mt - .001;
      ctx.globalAlpha = ease((t - 1.6) / .6);
      ctx.fillStyle = lit ? acc : card; ctx.strokeStyle = lit ? acc : line; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(x * W, y * H, 7 * s, 0, 7); ctx.fill(); ctx.stroke();
      ctx.fillStyle = lit ? ink : ink3; ctx.font = `600 ${Math.round(11 * s)}px "Instrument Sans", sans-serif`; ctx.textAlign = "center"; ctx.textBaseline = "top";
      ctx.fillText(label, x * W, y * H + 12 * s);
      ctx.globalAlpha = 1;
    });
    // nodes on top of branches
    nodes.forEach((n, i) => {
      const p = ease((t - n.born) / .45); if (!p) return;
      const r = n.r * s * (.6 + .4 * p);
      if (i === 0) node(pos[i].x, pos[i].y, r, n.txt, acc, onAcc, acc, p);
      else node(pos[i].x, pos[i].y, r, n.txt, card, ink, i < 4 ? acc : line, p);
    });
    // the new hire: walk the path, then hop up to the team, then settle and fade before the next cycle
    if (t > 2.2) {
      const lead = pos[slot.lead];
      const target = { x: slot.x * W, y: slot.y * H };
      let hx, hy, joined = 0;
      if (f < .58) { const [x, y] = bz(walk); hx = x * W; hy = y * H; }
      else { const q = ease((f - .58) / .14); const [ex, ey] = bz(1); hx = ex * W + (target.x - ex * W) * q; hy = ey * H + (target.y - ey * H) * q - Math.sin(q * Math.PI) * 40 * s; joined = q; }
      const fade = reduce ? 1 : 1 - ease((f - .92) / .08);
      if (joined >= 1) branch(lead, target, ease((f - .72) / .08), acc);
      ctx.globalAlpha = (.18 + .1 * Math.sin(t * 4)) * fade; ctx.fillStyle = acc; ctx.beginPath(); ctx.arc(hx, hy, 18 * s, 0, 7); ctx.fill(); ctx.globalAlpha = 1;
      node(hx, hy, (joined >= 1 ? 13 : 9) * s, joined >= 1 ? "NH" : "", soft, ink, acc, fade);
    }
    if (!reduce) requestAnimationFrame(draw);
  }
  new ResizeObserver(resize).observe(cv);
  if (reduce) { new MutationObserver(() => draw(0)).observe(root, { attributes: true, attributeFilter: ["data-theme"] }); matchMedia("(prefers-color-scheme: dark)").addEventListener("change", () => draw(0)); }
  else requestAnimationFrame(draw);
})();
