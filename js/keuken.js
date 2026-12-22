(window.SPELLEN ||= {}).keuken = (stage, o) => {
  const need = { "🥩": 3, "🥕": 4, "🧅": 4, "🥔": 4, "🍺": 3 };
  const BAD = ["luier", "🧦", "🧸"];
  const W = 360, PAN = o.easy ? 120 : 88, BADP = o.easy ? .25 : .42;
  const cv = document.createElement("canvas"), c = cv.getContext("2d");
  stage.append(cv);
  let H = 500, k = 1;
  function size() {
    const w = stage.clientWidth, h = stage.clientHeight, dpr = Math.min(3, devicePixelRatio || 1);
    k = Math.min(w / W, h / 420); H = h / k;
    cv.width = W * k * dpr; cv.height = h * dpr;
    cv.style.width = W * k + "px"; cv.style.height = h + "px";
    c.setTransform(k * dpr, 0, 0, k * dpr, 0, 0);
  }
  size();
  addEventListener("resize", size);

  let time = 50, lives = 3, next = .5, done = false, flash = 0, keys = 0;
  const TOP = 58;
  let items = [], pops = [];
  const pan = { x: W / 2, to: W / 2 };
  const st = { need, pan, get items() { return items; }, get panY() { return panY(); }, stop };
  const panY = () => H - 74;

  function step(dt) {
    flash = Math.max(0, flash - dt);
    pops = pops.filter((p) => (p.t -= dt) > 0);
    if (done) return;
    const sec = Math.ceil(time);
    time -= dt;
    if (sec <= 6 && Math.ceil(time) < sec && time > 0) o.sfx("tik");
    if (time <= 0) { time = 0; done = true; o.lose(); return; }
    const f = 1 - time / 50;
    if (keys) pan.to += keys * 420 * dt;
    pan.to = Math.max(PAN / 2, Math.min(W - PAN / 2, pan.to));
    pan.x += (pan.to - pan.x) * Math.min(1, dt * 22);
    if ((next -= dt) <= 0) {
      next = .68 - f * .2;
      const want = Object.keys(need).filter((i) => need[i] > 0);
      const bad = Math.random() < BADP;
      const list = bad ? BAD : want;
      items.push({ s: list[Math.floor(Math.random() * list.length)], bad, x: 26 + Math.random() * (W - 52), y: TOP - 10,
        v: (o.easy ? 150 : 185) + f * (o.easy ? 50 : 110) + Math.random() * 40, r: Math.random() * 6, w: (Math.random() - .5) * 3 });
    }
    const y = panY();
    items = items.filter((i) => {
      const was = i.y;
      i.y += i.v * dt; i.r += i.w * dt;
      if (!done && was < y && i.y >= y && Math.abs(i.x - pan.x) < PAN / 2 + 6) {
        if (i.bad) {
          lives--; flash = .35; o.sfx("bah"); pops.push({ x: i.x, y, t: .7, s: "Bah!" });
          if (!lives) { done = true; o.lose(); }
        } else {
          const useful = need[i.s] > 0;
          if (useful) need[i.s]--;
          o.sfx("plons"); pops.push({ x: i.x, y, t: .7, s: useful ? "Plons!" : "Genoeg!" });
          if (Object.values(need).every((n) => !n)) { done = true; o.win(); }
        }
        return false;
      }
      return i.y < H + 40;
    });
  }

  function emoji(s, x, y, z) {
    c.font = `${z}px "Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif`;
    c.textAlign = "center"; c.textBaseline = "middle"; c.fillStyle = "#000"; c.fillText(s, x, y);
  }
  function diaper() {
    c.fillStyle = "#fff"; c.strokeStyle = "#7fb9cb"; c.lineWidth = 2;
    c.beginPath(); c.moveTo(-20, -13); c.lineTo(20, -13); c.lineTo(20, -2); c.quadraticCurveTo(8, 2, 8, 15);
    c.lineTo(-8, 15); c.quadraticCurveTo(-8, 2, -20, -2); c.closePath(); c.fill(); c.stroke();
    c.fillStyle = "#8a5a2b"; c.beginPath(); c.ellipse(0, 3, 6, 7, 0, 0, 7); c.fill();
    c.fillStyle = "#a9d8e6"; c.fillRect(-20, -12, 8, 6); c.fillRect(12, -12, 8, 6);
  }
  function draw() {
    // Keukenmuur met tegels, aanrecht onderaan
    c.fillStyle = flash ? "#e9a08f" : "#cfe6ea"; c.fillRect(0, 0, W, H);
    c.strokeStyle = "#ffffff"; c.lineWidth = 2; c.beginPath();
    for (let x = 0; x <= W; x += 45) { c.moveTo(x, 0); c.lineTo(x, H); }
    for (let y = TOP; y <= H; y += 45) { c.moveTo(0, y); c.lineTo(W, y); }
    c.stroke();
    c.fillStyle = "#8a5a2b"; c.fillRect(0, H - 24, W, 24);
    for (const i of items) {
      c.save(); c.translate(i.x, i.y); c.rotate(Math.sin(i.r) * .5);
      if (i.s === "luier") diaper(); else emoji(i.s, 0, 0, 36);
      c.restore();
    }
    // Pan
    const y = panY(), l = pan.x - PAN / 2;
    c.fillStyle = "#2b2117"; c.beginPath(); c.roundRect(l - 14, y + 12, PAN + 28, 9, 4); c.fill();
    c.fillStyle = "#c2452d"; c.beginPath(); c.roundRect(l, y, PAN, 50, [4, 4, 16, 16]); c.fill();
    c.fillStyle = "#7a2415"; c.beginPath(); c.ellipse(pan.x, y + 1, PAN / 2, 8, 0, 0, 7); c.fill();
    c.font = "19px Lilita, sans-serif"; c.textAlign = "center"; c.textBaseline = "middle"; c.fillStyle = "#fff4d9";
    c.fillText("PAPA", pan.x, y + 31);
    for (const p of pops) {
      c.font = "22px Lilita, sans-serif"; c.lineWidth = 5; c.strokeStyle = "#fff"; c.fillStyle = "#2b2117";
      c.strokeText(p.s, p.x, p.y - 50 + p.t * 30); c.fillText(p.s, p.x, p.y - 50 + p.t * 30);
    }
    // Recept
    c.fillStyle = "#fff4d9"; c.fillRect(0, 0, W, TOP - 6);
    Object.entries(need).forEach(([s, n], i) => {
      const x = W / 5 * (i + .5);
      c.globalAlpha = n ? 1 : .45; emoji(s, x - 14, 27, 26); c.globalAlpha = 1;
      c.font = "20px Lilita, sans-serif"; c.textAlign = "left"; c.fillStyle = n ? "#2b2117" : "#2f7d4a";
      c.fillText(n ? "×" + n : "✓", x + 5, 28);
    });
    o.hud("❤️".repeat(lives) || "💔", `⏱️ ${Math.ceil(time)}`);
  }

  const area = stage.parentElement;
  const point = (e) => { if (e.pointerType === "mouse" || e.pressure > 0 || e.type === "pointerdown") pan.to = (e.clientX - cv.getBoundingClientRect().left) / k; };
  area.addEventListener("pointerdown", point); area.addEventListener("pointermove", point);
  const kd = (e) => { if (e.key === "ArrowLeft") keys = -1; if (e.key === "ArrowRight") keys = 1; };
  const ku = (e) => { if (e.key.startsWith("Arrow")) keys = 0; };
  addEventListener("keydown", kd); addEventListener("keyup", ku);

  let last = performance.now(), raf = requestAnimationFrame(function loop(t) {
    raf = requestAnimationFrame(loop);
    step(Math.max(0, Math.min(.05, (t - last) / 1000))); last = t; draw();
  });
  function stop() {
    cancelAnimationFrame(raf);
    removeEventListener("resize", size); removeEventListener("keydown", kd); removeEventListener("keyup", ku);
  }
  return st;
};
