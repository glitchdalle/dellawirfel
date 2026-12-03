// della wirfel — the dd.nyc page: the dd joke, the index peek, the jv wipes, the remi drag strip, timeless playback, the 311 toggle and the range list.
(function () {
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const fine = matchMedia("(hover: hover) and (pointer: fine)").matches;

  // ---------- the dd joke: della. data. design. ----------
  const dd = document.querySelector(".dn-dd"), note = document.querySelector(".dn-dd-note");
  if (dd && note) {
    const set = on => { note.classList.toggle("on", on); dd.setAttribute("aria-expanded", String(on)); };
    let pinned = false;
    dd.addEventListener("mouseenter", () => set(true));
    dd.addEventListener("mouseleave", () => { if (!pinned) set(false); });
    dd.addEventListener("click", () => { pinned = !pinned; set(pinned); });
    setTimeout(() => { if (!pinned && !dd.matches(":hover")) { set(true); setTimeout(() => { if (!pinned && !dd.matches(":hover")) set(false); }, 2600); } }, reduce ? 0 : 1600);
  }

  // ---------- index: a cropped image follows the cursor ----------
  const peek = document.querySelector(".dn-peek");
  if (peek && fine && !reduce) {
    let x = 0, y = 0, px = 0, py = 0, raf = 0;
    const loop = () => { px += (x - px) * .18; py += (y - py) * .18; peek.style.left = px + "px"; peek.style.top = py + "px"; raf = requestAnimationFrame(loop); };
    document.querySelectorAll(".dn-index a").forEach(a => {
      a.addEventListener("mouseenter", e => { peek.src = a.dataset.img; x = px = e.clientX + 170; y = py = e.clientY; peek.classList.add("on"); if (!raf) loop(); });
      a.addEventListener("mousemove", e => { x = e.clientX + 170; y = e.clientY; });
      a.addEventListener("mouseleave", () => { peek.classList.remove("on"); cancelAnimationFrame(raf); raf = 0; });
    });
  }

  // ---------- joanna vargas: images wipe in as they arrive ----------
  const wipes = document.querySelectorAll(".dn-wipe");
  if (reduce || !("IntersectionObserver" in window)) wipes.forEach(w => w.classList.add("in"));
  else {
    const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } }), { threshold: 0.15 });
    wipes.forEach((w, i) => { w.querySelector(".dn-crop").style.transitionDelay = (i % 3) * 0.12 + "s"; io.observe(w); });
  }

  // ---------- remi: drag the strip sideways ----------
  const strip = document.querySelector(".dn-strip");
  if (strip) {
    let down = false, moved = false, sx = 0, sl = 0;
    strip.addEventListener("pointerdown", e => { if (e.pointerType !== "mouse") return; down = true; moved = false; sx = e.clientX; sl = strip.scrollLeft; });
    addEventListener("pointermove", e => { if (!down) return; const dx = e.clientX - sx; if (Math.abs(dx) > 4) { moved = true; strip.classList.add("drag"); } strip.scrollLeft = sl - dx; });
    addEventListener("pointerup", () => { down = false; strip.classList.remove("drag"); });
    strip.addEventListener("click", e => { if (moved) { e.preventDefault(); e.stopImmediatePropagation(); moved = false; } }, true);   // a drag isn't a click
    strip.addEventListener("keydown", e => { if (e.key === "ArrowRight") strip.scrollBy({ left: 260, behavior: "smooth" }); if (e.key === "ArrowLeft") strip.scrollBy({ left: -260, behavior: "smooth" }); });
  }

  // ---------- timeless: load when near, play while on screen ----------
  const v = document.querySelector(".dn-video video"), play = document.querySelector(".dn-play"), snd = document.querySelector(".dn-sound");
  if (v) {
    let userPaused = reduce;
    const label = () => { play.textContent = v.paused ? "play" : "pause"; play.setAttribute("aria-pressed", String(v.paused)); };
    const near = new IntersectionObserver(es => { if (es.some(e => e.isIntersecting)) { v.src = v.dataset.src; near.disconnect(); } }, { rootMargin: "600px 0px" });
    near.observe(v);
    const vis = new IntersectionObserver(es => es.forEach(e => {
      if (e.isIntersecting && !userPaused) { const p = v.play(); if (p) p.catch(() => {}); } else if (!e.isIntersecting) v.pause();
    }), { threshold: 0.35 });
    vis.observe(v);
    v.addEventListener("play", label); v.addEventListener("pause", label); label();
    play.addEventListener("click", () => { if (v.paused) { userPaused = false; if (!v.src) v.src = v.dataset.src; v.play().catch(() => {}); } else { userPaused = true; v.pause(); } });
    snd.addEventListener("click", () => { v.muted = !v.muted; snd.textContent = v.muted ? "sound off" : "sound on"; snd.setAttribute("aria-pressed", String(!v.muted)); if (!v.muted && v.paused) { userPaused = false; v.play().catch(() => {}); } });
  }

  // ---------- timeless: flip the 14 hand-drawn frames ----------
  const flip = document.querySelector(".dn-flip");
  if (flip) {
    const fr = [...flip.querySelectorAll("img")], num = flip.querySelector(".dn-flip-n");
    let cur = Math.max(0, fr.findIndex(f => f.classList.contains("on")));
    const go = i => { i = (i + fr.length) % fr.length; fr[cur].classList.remove("on"); fr[i].classList.add("on"); cur = i; num.textContent = String(i + 1).padStart(2, "0") + " / " + fr.length; };
    const fromX = x => { const r = flip.getBoundingClientRect(); go(Math.min(fr.length - 1, Math.max(0, Math.floor((x - r.left) / r.width * fr.length)))); };
    flip.addEventListener("pointermove", e => fromX(e.clientX));
    flip.addEventListener("pointerdown", e => fromX(e.clientX));
    flip.addEventListener("keydown", e => { if (e.key === "ArrowRight") { e.preventDefault(); go(cur + 1); } if (e.key === "ArrowLeft") { e.preventDefault(); go(cur - 1); } });
    if (!fine && !reduce) {   // touch screens: it plays itself while on screen, a tap or drag takes over
      let t = 0, touched = false;
      flip.addEventListener("pointerdown", () => { touched = true; clearInterval(t); });
      new IntersectionObserver(es => es.forEach(e => { clearInterval(t); if (e.isIntersecting && !touched) t = setInterval(() => go(cur + 1), 125); }), { threshold: 0.4 }).observe(flip);
    }
  }

  // ---------- 311: own scales vs one shared scale ----------
  const sc = document.querySelector(".dn-scale");
  if (sc) sc.querySelectorAll(".dn-tog button").forEach(b => b.addEventListener("click", () => {
    sc.dataset.mode = b.dataset.mode;
    sc.querySelectorAll(".dn-tog button").forEach(x => x.setAttribute("aria-pressed", String(x === b)));
  }));

  // ---------- range: each skill points back at the work ----------
  const names = { jv: "joanna vargas", remi: "remi", timeless: "timeless", "311": "NYC 311" };
  const out = document.querySelector(".dn-range-out");
  const rows = [...document.querySelectorAll(".dn-index li")];
  document.querySelectorAll(".dn-range li").forEach(li => {
    const ps = li.dataset.p.split(" ");
    const on = () => { li.classList.add("on"); out.innerHTML = "shows up in " + ps.map(p => `<b>${names[p]}</b>`).join(", "); rows.forEach(r => r.classList.toggle("lit", ps.includes(r.dataset.p))); };
    const off = () => { li.classList.remove("on"); out.textContent = ""; rows.forEach(r => r.classList.remove("lit")); };
    li.addEventListener("mouseenter", on); li.addEventListener("mouseleave", off);
    li.addEventListener("focus", on); li.addEventListener("blur", off);
    li.addEventListener("click", on);
  });
})();
