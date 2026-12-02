// della wirfel — the mochi health page: the pencil/pixels/claude headline, the three lenses, and the concept prototype.
(function () {
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;

  // ---------- hero: the headline drawn three ways ----------
  const title = document.getElementById("mo-title");
  const stages = [...document.querySelectorAll(".mo-stage")];
  const texts = [...document.querySelectorAll(".mo-stage-txt")];
  let auto = null;
  function setStage(i) {
    title.dataset.stage = i;
    stages.forEach(b => b.setAttribute("aria-pressed", String(+b.dataset.stage === i)));
    texts.forEach(t => (t.hidden = +t.dataset.stage !== i));
  }
  stages.forEach(b => b.addEventListener("click", () => { clearInterval(auto); setStage(+b.dataset.stage); }));
  if (title && !reduce) {
    let i = 0;
    auto = setInterval(() => { i += 1; setStage(i); if (i >= 2) clearInterval(auto); }, 2600);
  } else if (title) setStage(2);

  // ---------- one decision, three lenses ----------
  const box = document.querySelector(".mo-lensbox");
  if (box) {
    box.dataset.lens = "design";
    box.querySelectorAll(".mo-lens").forEach(b => b.addEventListener("click", () => {
      box.dataset.lens = b.dataset.lens;
      box.querySelectorAll(".mo-lens").forEach(x => x.setAttribute("aria-pressed", String(x === b)));
      box.querySelectorAll(".mo-lens-txt").forEach(t => (t.hidden = t.dataset.lens !== b.dataset.lens));
    }));
  }

  // ---------- the concept prototype (fictional data) ----------
  const ph = document.getElementById("mc");
  if (!ph) return;
  const screens = [...ph.querySelectorAll(".mc-screen")];
  const dots = [...ph.querySelectorAll(".mc-dots i")];
  const sheet = ph.querySelector(".mc-sheet");
  function show(s, focus) {
    screens.forEach(x => (x.hidden = x.dataset.s !== String(s)));
    dots.forEach((d, i) => d.classList.toggle("on", String(i + 1) === String(s)));
    if (sheet) sheet.hidden = true;
    const cur = screens.find(x => !x.hidden);
    if (focus && cur) { const h = cur.querySelector("h4"); h.tabIndex = -1; h.focus({ preventScroll: true }); }
  }
  function load(then) { show("loading"); setTimeout(() => show(then, false), reduce ? 0 : 1100); }
  const stateBtns = [...document.querySelectorAll(".mc-states button")];
  function setState(st) {
    stateBtns.forEach(b => b.setAttribute("aria-pressed", String(b.dataset.state === st)));
    if (st === "normal") load(1); else if (st === "error") load("error"); else show("empty", true);
  }
  stateBtns.forEach(b => b.addEventListener("click", () => setState(b.dataset.state)));
  ph.addEventListener("click", e => {
    const go = e.target.closest("[data-go]"), st = e.target.closest("[data-state]"), sh = e.target.closest("[data-sheet]");
    if (go) show(go.dataset.go, true);
    else if (st) setState(st.dataset.state);
    else if (sh) { sheet.hidden = sh.dataset.sheet === "close"; if (!sheet.hidden) sheet.querySelector("button").focus(); else ph.querySelector('[data-sheet="open"]').focus(); }
    else if (e.target.closest(".mc-more")) { const b = e.target.closest(".mc-more"), w = ph.querySelector("#mc-why"); w.hidden = !w.hidden; b.setAttribute("aria-expanded", String(!w.hidden)); }
    else if (e.target.closest("[data-msg]")) { ph.querySelector(".mc-sent").hidden = false; }
  });
  ph.addEventListener("keydown", e => { if (e.key === "Escape" && sheet && !sheet.hidden) { sheet.hidden = true; ph.querySelector('[data-sheet="open"]').focus(); } });
  // start the demo when the phone scrolls into view
  const io = new IntersectionObserver(es => { if (es.some(x => x.isIntersecting)) { io.disconnect(); load(1); } }, { threshold: 0.35 });
  io.observe(ph);
})();
