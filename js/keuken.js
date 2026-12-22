(window.SPELLEN ||= {}).keuken = (stage, o) => {
  // o.hulp loopt van 0 (eerste poging, net niet te halen) naar 1 (makkelijk)
  const mix = (zwaar, licht) => zwaar + (licht - zwaar) * o.hulp;
  const need = Object.fromEntries([["🥩", 5, 2], ["🥕", 6, 3], ["🧅", 6, 3], ["🥔", 6, 3], ["🍺", 4, 2]].map(([s, zwaar, licht]) => [s, Math.round(mix(zwaar, licht))]));
  const BAD = ["luier", "🧦", "🧸"];
  const W = 360, PAN = mix(68, 115);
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

  const TIME = Math.round(mix(40, 60)), TOP = 58, BABY_Y = TOP + 36;
  let time = TIME, lives = Math.round(mix(3, 6)), next = 1.2, done = false, flash = 0, keys = 0;
  let items = [], pops = [];
  const pan = { x: W / 2, to: W / 2, w: PAN };
  const baby = { x: W / 2, throwIn: 2.5, sleep: 0, speenIn: mix(16, 9) };
  const steps = Object.keys(need);
  const step1 = () => steps.find((s) => need[s] > 0); // wat er nu in de pan moet
  const st = { need, pan, baby, get step() { return step1(); }, get items() { return items; }, get panY() { return panY(); }, stop };
  const panY = () => H - 74;
  const pop = (x, s, col) => pops.push({ x: Math.max(60, Math.min(W - 60, x)), y: panY(), t: .9, s, col });
  const pick = (l) => l[Math.floor(Math.random() * l.length)];

  function hurt(i, txt, reden) {
    lives--; flash = .35; navigator.vibrate?.(90); pop(i.x, `${txt} −1 ❤️`, "#c2301a");
    if (!lives) { done = true; o.lose(reden); }
  }
  function caught(i) {
    if (i.s === "speen") { baby.sleep = 6; o.sfx("slaap"); pop(i.x, "Sssst!", "#1c6f8c"); return; }
    if (i.bad) {
      o.sfx("bah"); hurt(i, "Bah!", { tekst: "Er zit van alles in je stoofpot, behalve eten. Dit wordt frietjes halen." });
    } else if (i.s === step1()) {
      need[i.s]--; o.sfx("plons");
      if (!step1()) { done = true; pop(i.x, "Klaar!", "#2f7d4a"); o.win(); }
      else if (!need[i.s]) { o.sfx("stap"); pop(i.x, `Nu ${step1()}!`, "#2f7d4a"); }
      else pop(i.x, "Plons!", "#2b2117");
    } else {
      o.sfx("fout");
      const txt = need[i.s] ? "Nog niet!" : "Genoeg!";
      if (o.hulp > .85) pop(i.x, txt, "#b96f08"); // na veel pogingen kost dit niets meer
      else hurt(i, txt, { tekst: "Alles door elkaar in de pan, dat is geen recept meer. Let op wat bovenin oranje is." });
    }
  }

  st.pest = (naam, plek) => {
    if (done) return false;
    items.push({ s: "luier", bad: true, naam, x: W * [.18, .5, .82][plek % 3], y: TOP - 10, vx: 0, v: mix(260, 170), r: 0, w: 5 });
    o.sfx("gooi");
    return true;
  };
  st.help = (naam) => {
    if (done || items.some((i) => i.s === "speen")) return false;
    items.push({ s: "speen", naam, x: Math.max(40, Math.min(W - 40, pan.x)), y: TOP - 10, vx: 0, v: 200, r: 0, w: 3 });
    return true;
  };

  function step(dt) {
    flash = Math.max(0, flash - dt);
    pops = pops.filter((p) => (p.t -= dt) > 0);
    if (done) return;
    const sec = Math.ceil(time);
    time -= dt;
    if (sec <= 6 && Math.ceil(time) < sec && time > 0) o.sfx("tik");
    if (time <= 0) { time = 0; done = true; o.lose({ tekst: "Te laat! Iedereen heeft honger en de stoofpot is nog niet klaar." }); return; }
    const f = 1 - time / TIME;
    if (keys) pan.to += keys * 420 * dt;
    pan.to = Math.max(PAN / 2, Math.min(W - PAN / 2, pan.to));
    pan.x += (pan.to - pan.x) * Math.min(1, dt * 22);

    // Eten: ongeveer de helft is wat je nu nodig hebt, de rest brengt je in de war.
    if ((next -= dt) <= 0) {
      next = mix(.55, .85) - f * .12;
      const now = step1(), s = Math.random() < mix(.4, .7) ? now : pick(steps.filter((x) => x !== now));
      items.push({ s, x: 26 + Math.random() * (W - 52), y: TOP - 10, vx: 0,
        v: mix(250, 150) + f * mix(130, 40) + Math.random() * 40, r: Math.random() * 6, w: (Math.random() - .5) * 3 });
    }
    // De baby kruipt achter je aan en gooit rommel naar de plek waar je pan staat.
    if (baby.sleep > 0) baby.sleep -= dt;
    else {
      const go = pan.x - baby.x, max = mix(150, 50) * dt;
      baby.x += Math.max(-max, Math.min(max, go));
      if ((baby.throwIn -= dt) <= 0) {
        baby.throwIn = mix(.95, 3.4) - f * mix(.4, .4);
        const v = mix(300, 170) + f * mix(120, 40), t = (panY() - BABY_Y) / v;
        items.push({ s: pick(BAD), bad: true, x: baby.x, y: BABY_Y, v, vx: (pan.x + (Math.random() - .5) * 50 - baby.x) / t, r: 0, w: 7 });
        o.sfx("gooi");
      }
    }
    if ((baby.speenIn -= dt) <= 0) {
      baby.speenIn = mix(19, 12);
      items.push({ s: "speen", x: 40 + Math.random() * (W - 80), y: TOP - 10, vx: 0, v: 230, r: 0, w: 3 });
    }
    const y = panY();
    items = items.filter((i) => {
      const was = i.y;
      i.y += i.v * dt; i.x += i.vx * dt; i.r += i.w * dt;
      if (!done && was < y && i.y >= y && Math.abs(i.x - pan.x) < PAN / 2 + (i.bad ? -2 : 8)) { caught(i); return false; }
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
  function speen() {
    c.fillStyle = "#ffffffb0"; c.beginPath(); c.arc(0, 0, 25, 0, 7); c.fill();
    c.strokeStyle = "#1c6f8c"; c.lineWidth = 4; c.beginPath(); c.arc(0, 11, 8, 0, 7); c.stroke();
    c.fillStyle = "#f3b98a"; c.beginPath(); c.arc(0, -13, 7, 0, 7); c.fill();
    c.fillStyle = "#5fb4cf"; c.beginPath(); c.ellipse(0, 0, 19, 8, 0, 0, 7); c.fill();
  }
  function draw() {
    // Keukenmuur met tegels, aanrecht onderaan
    c.fillStyle = flash ? "#e9a08f" : "#cfe6ea"; c.fillRect(0, 0, W, H);
    c.strokeStyle = "#ffffff"; c.lineWidth = 2; c.beginPath();
    for (let x = 0; x <= W; x += 45) { c.moveTo(x, 0); c.lineTo(x, H); }
    for (let y = TOP; y <= H; y += 45) { c.moveTo(0, y); c.lineTo(W, y); }
    c.stroke();
    c.fillStyle = "#8a5a2b"; c.fillRect(0, H - 24, W, 24);
    // De baby op de plank
    c.fillStyle = "#b98150"; c.fillRect(0, BABY_Y + 20, W, 8);
    KERST.lampjes(c, BABY_Y + 34, W, 14);
    const windup = baby.sleep <= 0 && baby.throwIn < .4;
    c.save(); c.translate(baby.x, BABY_Y - (windup ? 5 : 0)); if (windup) c.rotate(Math.sin(performance.now() / 25) * .22);
    emoji(baby.sleep > 0 ? "😴" : "👶", 0, 0, 42); KERST.muts(c, 0, -15, 32); c.restore();
    if (baby.sleep > 0) { c.fillStyle = "#1c6f8c"; c.fillRect(baby.x - 20, BABY_Y + 30, 40 * baby.sleep / 6, 5); }
    for (const i of items) {
      c.save(); c.translate(i.x, i.y); c.rotate(Math.sin(i.r) * .5);
      if (i.s === "luier") diaper(); else if (i.s === "speen") speen(); else emoji(i.s, 0, 0, 36);
      c.restore();
      if (i.naam) {
        c.font = "16px Lilita, sans-serif"; c.textAlign = "center"; c.textBaseline = "middle"; c.lineWidth = 4; c.strokeStyle = "#fff"; c.fillStyle = "#c2301a";
        c.strokeText(i.naam, i.x, i.y - 30); c.fillText(i.naam, i.x, i.y - 30);
      }
    }
    // Pan
    const y = panY(), l = pan.x - PAN / 2;
    c.fillStyle = "#2b2117"; c.beginPath(); c.roundRect(l - 14, y + 12, PAN + 28, 9, 4); c.fill();
    c.fillStyle = "#c2452d"; c.beginPath(); c.roundRect(l, y, PAN, 50, [4, 4, 16, 16]); c.fill();
    c.fillStyle = "#7a2415"; c.beginPath(); c.ellipse(pan.x, y + 1, PAN / 2, 8, 0, 0, 7); c.fill();
    c.font = "19px Lilita, sans-serif"; c.textAlign = "center"; c.textBaseline = "middle"; c.fillStyle = "#fff4d9";
    c.fillText("PAPA", pan.x, y + 31);
    for (const p of pops) {
      c.font = "22px Lilita, sans-serif"; c.lineWidth = 5; c.strokeStyle = "#fff"; c.fillStyle = p.col;
      c.strokeText(p.s, p.x, p.y - 50 + p.t * 30); c.fillText(p.s, p.x, p.y - 50 + p.t * 30);
    }
    // Recept
    c.fillStyle = "#fff4d9"; c.fillRect(0, 0, W, TOP - 6);
    Object.entries(need).forEach(([s, n], i) => {
      const x = W / 5 * (i + .5), nu = s === step1();
      if (nu) { c.fillStyle = "#f2a51f"; c.beginPath(); c.roundRect(x - 34, 4, 68, TOP - 14, 10); c.fill(); }
      c.globalAlpha = nu ? 1 : .4; emoji(s, x - 14, 27, 26);
      c.font = "20px Lilita, sans-serif"; c.textAlign = "left"; c.fillStyle = n ? "#2b2117" : "#2f7d4a";
      c.globalAlpha = n && !nu ? .5 : 1; c.fillText(n ? "×" + n : "✓", x + 5, 28); c.globalAlpha = 1;
    });
    o.hud("❤️".repeat(lives) || "💔", `⏱️ ${Math.ceil(time)}`);
  }

  const area = stage.parentElement;
  // Vinger of muis ergens op het scherm: de pan volgt. (Niet op pressure letten, die is op iPhones 0.)
  const point = (e) => { pan.to = (e.clientX - cv.getBoundingClientRect().left) / k; };
  const noScroll = (e) => e.cancelable && e.preventDefault();
  area.addEventListener("pointerdown", point); area.addEventListener("pointermove", point);
  area.addEventListener("touchmove", noScroll, { passive: false });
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
