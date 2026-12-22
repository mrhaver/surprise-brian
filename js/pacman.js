(window.SPELLEN ||= {}).pacman = (stage, o) => {
  // o.hulp loopt van 0 (eerste poging, net niet te halen) naar 1 (makkelijk)
  const mix = (zwaar, licht) => zwaar + (licht - zwaar) * o.hulp;
  // Linkerhelft van het doolhof; de rechterhelft is het spiegelbeeld.
  // # muur  . melkflesje  o wc-rol  - deurtje  _ poepjeshok
  const HALF = [
    "########", "#o.....#", "#.##.#.#", "#....#..", "#.##.##.", "#.##....", "#....##-", "#.##.#__",
    "#.##.###", "........", "#.##.##.", "#....#..", "##.#.#.#", "#.......", "#.####.#", "#o......", "########"];
  const map = HALF.map((r) => [...r, ...[...r.slice(0, 7)].reverse()]);
  const H = map.length, W = 15, PEN = { x: 7, y: 7 }, HOME = { x: 7, y: 13 };
  const D = { ArrowUp: [0, -1], ArrowDown: [0, 1], ArrowLeft: [-1, 0], ArrowRight: [1, 0] };
  const cell = (x, y) => map[y]?.[(x + W) % W] ?? "#";
  const free = (x, y) => !"#-_".includes(cell(x, y));

  const cv = document.createElement("canvas"), c = cv.getContext("2d");
  stage.append(cv);
  let T = 20, dpr = 1;
  function size() {
    dpr = Math.min(3, devicePixelRatio || 1);
    T = Math.floor(Math.min((stage.clientWidth - 8) / W, (stage.clientHeight - 8) / H));
    cv.width = W * T * dpr; cv.height = H * T * dpr;
    cv.style.width = W * T + "px"; cv.style.height = H * T + "px";
  }
  size();
  addEventListener("resize", size);

  const SPEED = 6, GSPEED = mix(5.8, 2.9), N = o.hulp > .85 ? 2 : 3, FRIGHT = mix(3.5, 11), WAIT = mix(1.5, 4.5), ROAM = mix(1, 9);
  let left = map.flat().filter((k) => k === "." || k === "o").length;
  let lives = 3, fright = 0, clock = 0, ready = 1.6, dead = false, done = false;
  let pac, ghosts;
  const st = { get pac() { return pac; }, get ghosts() { return ghosts; }, get fright() { return fright; }, map, free, D, stop };

  const mk = (p) => ({ x: p.x, y: p.y, d: [0, 0], p: 0 });
  function reset() {
    pac = { ...mk(HOME), want: [0, 0], face: [1, 0] };
    ghosts = Array.from({ length: N }, (_, i) => ({ ...mk({ x: PEN.x - 1 + i, y: PEN.y }), i, wait: i * WAIT, scared: false }));
    fright = 0;
  }
  reset();
  const pos = (e) => [e.x + e.d[0] * e.p, e.y + e.d[1] * e.p];

  function move(e, dist, choose) {
    if (!e.d[0] && !e.d[1]) choose(e);
    if (!e.d[0] && !e.d[1]) return;
    e.p += dist;
    while (e.p >= 1) {
      e.p -= 1; e.x = (e.x + e.d[0] + W) % W; e.y += e.d[1];
      choose(e);
      if (!e.d[0] && !e.d[1]) { e.p = 0; break; }
    }
  }
  function pacChoose(e) {
    const k = cell(e.x, e.y);
    if (k === "." || k === "o") {
      map[e.y][e.x] = " "; left--;
      if (k === "o") { fright = FRIGHT; ghosts.forEach((g) => (g.scared = true)); o.sfx("rol"); } else o.sfx("slok");
      if (!left) { done = true; o.win(); }
    }
    if ((e.want[0] || e.want[1]) && free(e.x + e.want[0], e.y + e.want[1])) e.d = e.want;
    else if (!free(e.x + e.d[0], e.y + e.d[1])) e.d = [0, 0];
    if (e.d[0] || e.d[1]) e.face = e.d;
  }
  function ghostChoose(g) {
    if (cell(g.x, g.y) === "_") { g.d = g.x === PEN.x ? [0, -1] : [Math.sign(PEN.x - g.x), 0]; return; }
    if (cell(g.x, g.y) === "-") { g.d = [0, -1]; return; }
    let opt = Object.values(D).filter((d) => free(g.x + d[0], g.y + d[1]));
    const fwd = opt.filter((d) => d[0] !== -g.d[0] || d[1] !== -g.d[1]);
    if (fwd.length) opt = fwd;
    // Afwisselend jagen en even naar een hoek afdwalen.
    const roam = clock % 20 < ROAM;
    let t = [pac.x, pac.y];
    if (g.i === 1) t = [pac.x + pac.face[0] * 3, pac.y + pac.face[1] * 3];
    if (roam) t = [[1, 1], [13, 1], [1, 15]][g.i];
    if (g.scared || (g.i === 2 && Math.random() < mix(.1, .6))) g.d = opt[Math.floor(Math.random() * opt.length)];
    else g.d = opt.reduce((a, b) => Math.hypot(g.x + b[0] - t[0], g.y + b[1] - t[1]) < Math.hypot(g.x + a[0] - t[0], g.y + a[1] - t[1]) ? b : a);
  }

  function steer(d) {
    pac.want = d;
    // Midden in een gang meteen kunnen omkeren.
    if (pac.p > 0 && d[0] === -pac.d[0] && d[1] === -pac.d[1]) {
      pac.x = (pac.x + pac.d[0] + W) % W; pac.y += pac.d[1]; pac.p = 1 - pac.p; pac.d = pac.face = d;
    } else if (pac.p > 0 && pac.p < .45 && d[0] !== pac.d[0] && d[1] !== pac.d[1] && free(pac.x + d[0], pac.y + d[1])) {
      // Net voorbij de bocht: toch nog afslaan, en vloeiend laten zien.
      pac.slide = [(pac.d[0] - d[0]) * pac.p, (pac.d[1] - d[1]) * pac.p];
      pac.d = pac.face = d;
    }
  }
  st.steer = steer;

  // Een pestkop laat in een hoek een extra poepje los, dat na een paar seconden weer verdwijnt.
  st.pest = (naam, plek) => {
    if (done || dead || ready > 0 || ghosts.filter((g) => g.naam).length >= 2) return false;
    const hoek = [[1, 1], [13, 1], [1, 15], [13, 15]].map(([x, y]) => ({ x, y })), ver = (h) => Math.hypot(h.x - pac.x, h.y - pac.y);
    let h = hoek[plek % 4];
    if (ver(h) < 6) h = hoek.reduce((a, b) => (ver(b) > ver(a) ? b : a)); // niet boven op Brian
    ghosts.push({ ...mk(h), i: 0, wait: .6, scared: false, naam, over: mix(9, 5) });
    return true;
  };
  st.help = () => {
    if (done || dead || ready > 0) return false;
    fright = Math.max(fright, FRIGHT); ghosts.forEach((g) => (g.scared = true)); o.sfx("rol");
    return true;
  };

  function step(dt) {
    if (done) return;
    if (ready > 0) {
      ready -= dt;
      if (ready <= 0 && dead) { dead = false; reset(); ready = 1; }
      return;
    }
    clock += dt;
    if (fright > 0 && (fright -= dt) <= 0) ghosts.forEach((g) => (g.scared = false));
    if (pac.slide) { pac.slide = pac.slide.map((v) => v * Math.exp(-dt * 28)); if (Math.hypot(...pac.slide) < .02) pac.slide = null; }
    ghosts = ghosts.filter((g) => !g.naam || (g.over -= dt) > 0);
    move(pac, SPEED * dt, pacChoose);
    for (const g of ghosts) {
      if (g.wait > 0) { g.wait -= dt; continue; }
      move(g, GSPEED * (g.scared ? .55 : 1) * dt, ghostChoose);
      const [a, b] = pos(g), [x, y] = pos(pac);
      if (!done && Math.hypot(a - x, b - y) < .62) {
        if (g.scared && g.naam) { g.over = 0; o.sfx("veeg"); }
        else if (g.scared) { Object.assign(g, mk(PEN), { scared: false, wait: 3 }); o.sfx("veeg"); }
        else {
          lives--; o.sfx("prot");
          if (!lives) { done = true; o.lose("poep"); } else { dead = true; ready = 1; }
          break;
        }
      }
    }
  }

  function emoji(s, x, y, size) {
    c.font = `${size}px "Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif`;
    c.textAlign = "center"; c.textBaseline = "middle"; c.fillStyle = "#000"; c.fillText(s, x, y);
  }
  function milk(x, y) {
    c.fillStyle = "#f3b98a"; c.beginPath(); c.arc(x, y - T * .2, T * .08, 0, 7); c.fill();
    c.fillStyle = "#8fcbdc"; c.fillRect(x - T * .12, y - T * .16, T * .24, T * .08);
    c.fillStyle = "#fffdf6"; c.beginPath(); c.roundRect(x - T * .14, y - T * .08, T * .28, T * .34, T * .07); c.fill();
  }
  function draw() {
    c.setTransform(dpr, 0, 0, dpr, 0, 0);
    c.fillStyle = "#0b2822"; c.fillRect(0, 0, W * T, H * T);
    // Muren als dikke afgeronde lijnen tussen naburige muurvakken.
    c.lineCap = c.lineJoin = "round";
    for (const [w, col] of [[.62, "#a9d8e6"], [.4, "#1c5145"]]) {
      c.strokeStyle = col; c.lineWidth = T * w; c.beginPath();
      map.forEach((r, y) => r.forEach((k, x) => {
        if (k !== "#") return;
        const X = (x + .5) * T, Y = (y + .5) * T;
        c.moveTo(X, Y); c.lineTo(X + .01, Y);
        if (r[x + 1] === "#") { c.moveTo(X, Y); c.lineTo(X + T, Y); }
        if (map[y + 1]?.[x] === "#") { c.moveTo(X, Y); c.lineTo(X, Y + T); }
      }));
      c.stroke();
    }
    map.forEach((r, y) => r.forEach((k, x) => {
      const X = (x + .5) * T, Y = (y + .5) * T;
      if (k === ".") milk(X, Y);
      if (k === "o") emoji("🧻", X, Y, T * (.8 + .08 * Math.sin(performance.now() / 180)));
      if (k === "-") { c.fillStyle = "#f3b98a"; c.fillRect(x * T, Y - 2, T, 4); }
    }));
    const [px, py] = pos(pac).map((v, i) => v + (pac.slide?.[i] || 0)), a = Math.atan2(pac.face[1], pac.face[0]);
    const m = dead ? 1 - Math.max(0, ready) * .7 : pac.d[0] || pac.d[1] ? .08 + .2 * Math.abs(Math.sin(clock * 13)) : .16;
    c.save(); c.translate((px + .5) * T, (py + .5) * T); c.rotate(a);
    if (Math.abs(a) > 2) c.scale(1, -1);
    c.fillStyle = "#f2a51f"; c.beginPath(); c.moveTo(0, 0); c.arc(0, 0, T * .46, m * Math.PI, (2 - m) * Math.PI); c.fill();
    if (!dead) { c.fillStyle = "#2b2117"; c.beginPath(); c.arc(T * .05, -T * .24, T * .07, 0, 7); c.fill(); }
    c.restore();
    if (!dead) KERST.muts(c, (px + .5) * T, (py + .5) * T - T * .4, T * .62);
    for (const g of ghosts) {
      const [x, y] = pos(g), X = (x + .5) * T, Y = (y + .5) * T;
      if (g.scared) {
        const flash = fright < 2 && Math.floor(fright * 5) % 2;
        c.fillStyle = flash ? "#c2452d" : "#a9d8e6"; c.beginPath(); c.arc(X, Y, T * .55, 0, 7); c.fill();
      }
      if (g.naam && g.over < 2 && Math.floor(g.over * 6) % 2) continue;
      emoji("💩", X, Y, T * .92);
      if (!g.scared) KERST.muts(c, X, Y - T * .36, T * .5);
      if (g.naam) {
        c.font = `${Math.max(12, T * .55)}px Lilita, sans-serif`; c.textAlign = "center"; c.textBaseline = "middle"; c.lineWidth = 4; c.strokeStyle = "#0b2822"; c.fillStyle = "#f2a51f";
        const nx = Math.max(T * 1.6, Math.min((W - 1.6) * T, X)), ny = Math.max(T * .4, Y - T * 1.05);
        c.strokeText(g.naam, nx, ny); c.fillText(g.naam, nx, ny);
      }
    }
    if (ready > 0 && !dead && !done) {
      c.font = `${T * 1.1}px Lilita, sans-serif`; c.textAlign = "center"; c.textBaseline = "middle";
      c.lineWidth = 6; c.strokeStyle = "#0b2822"; c.fillStyle = "#fff4d9";
      c.strokeText("Klaar?", W * T / 2, 9.5 * T); c.fillText("Klaar?", W * T / 2, 9.5 * T);
    }
    o.hud("❤️".repeat(lives) || "💔", `🍼 nog ${left}`);
  }

  const key = (e) => { if (D[e.key]) { e.preventDefault(); steer(D[e.key]); } };
  let from = null;
  const area = stage.parentElement;
  const down = (e) => (from = [e.clientX, e.clientY]);
  const drag = (e) => {
    if (!from) return;
    const dx = e.clientX - from[0], dy = e.clientY - from[1];
    if (Math.max(Math.abs(dx), Math.abs(dy)) < 10) return;
    steer(Math.abs(dx) > Math.abs(dy) ? [Math.sign(dx), 0] : [0, Math.sign(dy)]);
    from = [e.clientX, e.clientY];
  };
  const up = () => (from = null);
  addEventListener("keydown", key);
  area.addEventListener("pointerdown", down); area.addEventListener("pointermove", drag);
  addEventListener("pointerup", up); addEventListener("pointercancel", up);

  let last = performance.now(), raf = requestAnimationFrame(function loop(t) {
    raf = requestAnimationFrame(loop);
    step(Math.max(0, Math.min(.05, (t - last) / 1000))); last = t; draw();
  });
  function stop() {
    cancelAnimationFrame(raf);
    removeEventListener("resize", size); removeEventListener("keydown", key);
    removeEventListener("pointerup", up); removeEventListener("pointercancel", up);
  }
  return st;
};
