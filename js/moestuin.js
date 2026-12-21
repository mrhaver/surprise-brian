(window.SPELLEN ||= {}).moestuin = (stage, o) => {
  const MOL = `<svg viewBox="0 0 100 100"><path d="M12 100V55Q12 12 50 12T88 55V100Z" fill="#5b4a48"/><path d="M28 100V74Q28 56 50 56T72 74V100Z" fill="#7d6866"/>
    <circle cx="33" cy="42" r="5" fill="#120c0b"/><circle cx="67" cy="42" r="5" fill="#120c0b"/><ellipse cx="50" cy="55" rx="11" ry="8" fill="#f08fa0"/>
    <path d="M44 66H56V77H44Z" fill="#fff"/><path d="M50 66V77" stroke="#5b4a48" stroke-width="2"/>
    <path d="M4 88Q10 72 24 80L28 96H4ZM96 88Q90 72 76 80L72 96H96Z" fill="#f08fa0"/></svg>`;
  const PESTS = ["🐌", "🐛", MOL];
  const TIME = 45, BABY = o.easy ? .12 : .24;
  stage.innerHTML = `<div class="beds">${`<div class="bed"><div class="pop"></div><div class="say"></div><div class="crop">🥬</div></div>`.repeat(12)}</div>`;
  const beds = [...stage.querySelectorAll(".bed")].map((el) => ({ el, pop: el.querySelector(".pop"), say: el.querySelector(".say"), kind: null, t: 0, rest: 0 }));
  let time = TIME, veg = o.easy ? 9 : 6, next = .8, done = false;

  // De overgebleven kroppen staan zichtbaar tussen de molshopen.
  const crops = [...stage.querySelectorAll(".crop")].map((el, i) => [el, (i * 5) % 12]).sort((a, b) => a[1] - b[1]).map((a) => a[0]);
  const showCrops = () => crops.forEach((el, i) => el.classList.toggle("gone", i >= veg));
  showCrops();

  function say(b, txt) { b.say.textContent = txt; b.say.classList.remove("on"); void b.say.offsetWidth; b.say.classList.add("on"); }
  function lose(b, txt) {
    veg--; showCrops(); o.sfx("bad"); say(b, txt);
    if (veg <= 0) { done = true; o.lose(); }
  }
  function hide(b, cls) {
    b.kind = null; b.rest = .35;
    b.el.classList.remove("up");
    if (cls) { b.el.classList.add(cls); setTimeout(() => b.el.classList.remove(cls), 150); }
  }
  beds.forEach((b) => (b.el.onpointerdown = (e) => {
    e.preventDefault();
    if (done || !b.kind) return;
    const k = b.kind;
    hide(b, "hit");
    if (k === "baby") lose(b, "Au! 😭"); else { o.sfx("good"); say(b, ["Mep!", "Raak!", "Weg jij!"][Math.floor(Math.random() * 3)]); }
  }));

  function step(dt) {
    if (done) return;
    time -= dt;
    if (time <= 0) { done = true; time = 0; beds.forEach((b) => b.kind && hide(b)); o.win(); return; }
    const f = 1 - time / TIME; // 0 aan het begin, 1 aan het eind
    for (const b of beds) {
      if (b.rest > 0) b.rest -= dt;
      if (b.kind && (b.t -= dt) <= 0) {
        const k = b.kind; hide(b);
        if (k === "pest") { lose(b, "Hap! 🥬"); if (done) return; }
      }
    }
    if ((next -= dt) <= 0) {
      next = (o.easy ? 1.05 : .85) - f * (o.easy ? .3 : .42);
      const open = beds.filter((b) => !b.kind && b.rest <= 0);
      if (!open.length) return;
      const b = open[Math.floor(Math.random() * open.length)];
      b.kind = Math.random() < BABY ? "baby" : "pest";
      b.pop.innerHTML = b.kind === "baby" ? "👶" : PESTS[Math.floor(Math.random() * 3)];
      b.t = (o.easy ? 2.1 : 1.55) - f * (o.easy ? .5 : .65);
      b.el.classList.add("up");
    }
  }
  let last = performance.now(), raf = requestAnimationFrame(function loop(t) {
    raf = requestAnimationFrame(loop);
    step(Math.max(0, Math.min(.05, (t - last) / 1000))); last = t;
    o.hud(`🥬 ${veg}`, `⏱️ ${Math.ceil(time)}`);
  });
  return { stop: () => cancelAnimationFrame(raf), beds };
};
