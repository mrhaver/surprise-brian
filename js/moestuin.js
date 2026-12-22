(window.SPELLEN ||= {}).moestuin = (stage, o) => {
  // o.hulp loopt van 0 (eerste poging, net niet te halen) naar 1 (makkelijk)
  const mix = (zwaar, licht) => zwaar + (licht - zwaar) * o.hulp;
  const MOL = `<svg viewBox="0 0 100 100"><path d="M12 100V55Q12 12 50 12T88 55V100Z" fill="#5b4a48"/><path d="M28 100V74Q28 56 50 56T72 74V100Z" fill="#7d6866"/>
    <circle cx="33" cy="42" r="5" fill="#120c0b"/><circle cx="67" cy="42" r="5" fill="#120c0b"/><ellipse cx="50" cy="55" rx="11" ry="8" fill="#f08fa0"/>
    <path d="M44 66H56V77H44Z" fill="#fff"/><path d="M50 66V77" stroke="#5b4a48" stroke-width="2"/>
    <path d="M4 88Q10 72 24 80L28 96H4ZM96 88Q90 72 76 80L72 96H96Z" fill="#f08fa0"/></svg>`;
  const HAMER = `<svg viewBox="0 0 120 120"><path d="M52 50H66V116Q59 122 52 116Z" fill="#fff"/><path d="M52 66L66 56V66L52 76ZM52 86L66 76V86L52 96ZM52 106L66 96V106L52 116Z" fill="#d3202f"/><rect x="14" y="12" width="90" height="46" rx="9" fill="#2f7d4a"/>
    <path d="M14 21Q14 12 23 12H30V58H23Q14 58 14 49ZM88 12H95Q104 12 104 21V49Q104 58 95 58H88Z" fill="#c2452d"/></svg>`;
  // Kerstmuts op een beest: links en boven in procenten van het plaatje
  const metMuts = (beest, l, b, w, soort) => `<span class="kind ${soort}">${beest}<svg class="muts" style="left:${l}%;top:${b}%;width:${w}%" viewBox="-24 -32 58 40"><path d="M-17 0Q-10 -27 8 -28Q24 -27 26 -10Q17 -17 13 -13L17 0Z" fill="#d3202f"/><rect x="-21" y="-5" width="42" height="10" rx="5" fill="#fff"/><circle cx="26" cy="-8" r="6" fill="#fff"/></svg></span>`;
  // Plaatje en de kleuren van de brokstukken
  const PESTS = [[metMuts("🐌", 32, -22, 62, ""), ["#a5673f", "#7b4526", "#e8c79a"]], [metMuts("🐛", 18, -30, 62, ""), ["#8bc34a", "#5d9732", "#d4ec8e"]], [metMuts(MOL, 14, -23, 84, "mol"), ["#5b4a48", "#7d6866", "#f08fa0"]]];
  const KIND = metMuts("👶", 12, -30, 88, "");
  const FOTO = `<img src="img/niet-meppen.webp?v=2" alt="" draggable="false">`;
  const RUSTIG = matchMedia("(prefers-reduced-motion:reduce)").matches;
  const TIME = 45, BABY = mix(.32, .15);
  stage.innerHTML = `<div class="goal"><b></b><div class="track"><i></i></div></div><div class="beds"><div class="lampjes">${"<i></i>".repeat(12)}</div>${`<div class="bed"><div class="pop"></div><div class="say"></div><div class="crop">🥬</div></div>`.repeat(12)}</div>`;
  const beds = [...stage.querySelectorAll(".bed")].map((el) => ({ el, pop: el.querySelector(".pop"), say: el.querySelector(".say"), kind: null, t: 0, rest: 0 }));
  let time = TIME, veg = Math.round(mix(4, 8)), next = 1.9, done = false, pauze = false;

  // De overgebleven kroppen staan zichtbaar tussen de molshopen.
  const crops = [...stage.querySelectorAll(".crop")].map((el, i) => [el, (i * 5) % 12]).sort((a, b) => a[1] - b[1]).map((a) => a[0]);
  const showCrops = () => crops.forEach((el, i) => el.classList.toggle("gone", i >= veg));
  showCrops();

  function say(b, txt) { b.say.textContent = txt; b.say.classList.remove("on"); void b.say.offsetWidth; b.say.classList.add("on"); }
  const field = stage.querySelector(".beds");
  const goalText = stage.querySelector(".goal b"), goalBar = stage.querySelector(".goal i");
  function banner(txt, ms) {
    const el = fx("banner", "", field.offsetWidth / 2, field.offsetHeight * .42, [{ transform: "translate(-50%,-50%) scale(.6)", opacity: 0 }, { transform: "translate(-50%,-50%)", opacity: 1, offset: .12 },
      { transform: "translate(-50%,-50%)", opacity: 1, offset: .85 }, { transform: "translate(-50%,-50%) scale(1.1)", opacity: 0 }], ms);
    el.innerHTML = txt;
  }
  function fx(cls, html, x, y, frames, ms) {
    const el = document.createElement("div");
    el.className = cls; el.innerHTML = html;
    el.style.left = x + "px"; el.style.top = y + "px";
    field.append(el);
    el.animate(frames, { duration: ms, easing: "ease-out", fill: "both" }).onfinish = () => el.remove();
    return el;
  }
  function hammer(e) {
    const r = field.getBoundingClientRect();
    fx("hammer", HAMER, e.clientX - r.left, e.clientY - r.top, [
      { transform: "rotate(75deg)", opacity: 1 }, { transform: "rotate(-12deg)", opacity: 1, offset: .25 },
      { transform: "rotate(-4deg)", opacity: 1, offset: .6 }, { transform: "rotate(25deg)", opacity: 0 }], 320);
  }
  const mid = (b) => [b.el.offsetLeft + b.el.offsetWidth / 2, b.el.offsetTop + b.el.offsetHeight * .55];
  function smash(b) {
    const [x, y] = mid(b);
    fx("boem", "💥", x, y, [{ transform: "translate(-50%,-50%) scale(.3)", opacity: 1 }, { transform: "translate(-50%,-50%) scale(1.25)", opacity: 1, offset: .4 }, { transform: "translate(-50%,-50%) scale(1.4)", opacity: 0 }], 380);
    if (RUSTIG) return;
    for (let i = 0; i < 12; i++) {
      const a = Math.PI * (1.05 + .9 * Math.random()), d = 40 + Math.random() * 60, dx = Math.cos(a) * d, dy = Math.sin(a) * d;
      const s = fx("shard", "", x, y, [{ transform: "translate(0,0)", opacity: 1 }, { transform: `translate(${dx}px,${dy}px) rotate(200deg)`, opacity: 1, offset: .5 },
        { transform: `translate(${dx * 1.5}px,${dy + 80}px) rotate(500deg)`, opacity: 0 }], 650);
      s.style.background = i % 4 === 3 ? "#fff" : b.colors[i % 3]; // ook wat sneeuw
      s.style.width = s.style.height = 7 + Math.random() * 10 + "px";
    }
  }
  function lose(b, txt, reden) {
    veg--; showCrops(); if (txt) say(b, txt);
    const x = mid(b)[0], y = b.el.offsetTop + b.el.offsetHeight * .86;
    fx("minus", "−1 🥬", x, y, [{ transform: "translate(-50%,-30%) scale(.5)", opacity: 1 }, { transform: "translate(-50%,-60%) scale(1.15)", opacity: 1, offset: .2 },
      { transform: "translate(-50%,-80%) scale(1)", opacity: 1, offset: .7 }, { transform: "translate(-50%,-130%)", opacity: 0 }], 1000);
    field.animate([{ boxShadow: "inset 0 0 0 14px #e2351d" }, { boxShadow: "inset 0 0 0 14px #e2351d00" }], 450);
    if (veg <= 0) { done = true; o.lose(reden); }
  }
  function hide(b, cls) {
    b.kind = null; b.rest = cls === "auw" ? 1 : .5;
    b.el.classList.remove("up");
    if (cls) { b.el.classList.add(cls); setTimeout(() => b.el.classList.remove(cls), cls === "auw" ? 850 : 360); }
  }
  beds.forEach((b) => (b.el.onpointerdown = (e) => {
    e.preventDefault();
    if (done || pauze) return;
    hammer(e);
    if (!b.kind) { o.sfx("zwiep"); return; }
    const k = b.kind;
    const lief = k !== "pest"; // baby of foto: niet slaan
    hide(b, lief ? "auw" : "hit");
    navigator.vibrate?.(lief ? [60, 50, 120] : 35);
    if (k === "baby") {
      b.pop.innerHTML = "😭"; o.sfx("auw");
      lose(b, "AUW!", "baby");
    } else if (k === "foto") {
      // De ingesproken zin in beeld, boven het vakje maar binnen het veld
      const x = Math.max(80, Math.min(field.offsetWidth - 80, mid(b)[0])), y = b.el.offsetTop + 4;
      fx("roep", o.jpRoep(), x, y, [{ transform: "translate(-50%,0) scale(.6)", opacity: 0 }, { transform: "translate(-50%,0)", opacity: 1, offset: .08 }, { transform: "translate(-50%,0)", opacity: 1, offset: .85 }, { transform: "translate(-50%,-10px)", opacity: 0 }], 2300);
      if (o.eersteKeerJP()) { // eerste klap: waarschuwing, nog geen krop kwijt
        pauze = true;
        setTimeout(() => o.melding(`${KERST.JP}<h2>Ho, stop!</h2>
          <p>Dit moet je echt niet doen! Jullie zijn een team vanaf nu.</p><p>De volgende klap kost je een krop sla.</p>`, "Oké, wij zijn een team", () => (pauze = false)), 1300);
        return;
      }
      lose(b, "", "jp");
    } else { smash(b); o.sfx("mep"); o.sfx("bel"); say(b, ["BAM!", "KRAK!", "SPLET!", "HO HO HO!", "KLING!"][Math.floor(Math.random() * 5)]); }
  }));

  function step(dt) {
    if (done || pauze) return;
    const sec = Math.ceil(time);
    time -= dt;
    if (sec <= 6 && Math.ceil(time) < sec && time > 0) o.sfx("tik");
    if (time <= 0) { done = true; time = 0; beds.forEach((b) => b.kind && hide(b)); banner("AAN TAFEL!<small>Het kerstdiner is gered</small>", 2500); o.win(); return; }
    const f = 1 - time / TIME; // 0 aan het begin, 1 aan het eind
    for (const b of beds) {
      if (b.rest > 0) b.rest -= dt;
      if (b.kind && (b.t -= dt) <= 0) {
        const k = b.kind; hide(b);
        if (k === "pest") { o.sfx("hap"); lose(b, "HAP!", "slakken"); if (done) return; }
      }
    }
    if ((next -= dt) <= 0) {
      next = mix(.8, 1.05) - f * mix(.45, .3);
      const open = beds.filter((b) => !b.kind && b.rest <= 0);
      if (!open.length) return;
      const b = open[Math.floor(Math.random() * open.length)];
      b.kind = Math.random() >= BABY ? "pest" : Math.random() < .5 ? "baby" : "foto";
      const [img, colors] = PESTS[Math.floor(Math.random() * 3)];
      b.colors = colors;
      b.pop.innerHTML = b.kind === "baby" ? KIND : b.kind === "foto" ? FOTO : img;
      b.el.classList.toggle("is-foto", b.kind === "foto");
      b.t = mix(1.17, 2.1) - f * mix(.55, .5);
      b.el.classList.add("up");
      o.sfx("piep");
    }
  }
  banner("Red je sla!<small>Nog 45 seconden tot het kerstdiner</small>", 1900);
  function pest(naam, plek) {
    let b = beds[plek];
    if (done || pauze) return false;
    if (b.kind || b.rest > 0) b = beds.find((x) => !x.kind && x.rest <= 0);
    if (!b) return false;
    const [img, colors] = PESTS[Math.floor(Math.random() * 3)];
    b.kind = "pest"; b.colors = colors; b.pop.innerHTML = img; b.t = mix(1.5, 2.3);
    b.el.classList.remove("is-foto"); b.el.classList.add("up"); o.sfx("piep"); say(b, naam);
    return true;
  }
  function help() {
    if (done || pauze || veg >= 12) return false;
    veg++; showCrops(); o.sfx("rol");
    return true;
  }
  let last = performance.now(), raf = requestAnimationFrame(function loop(t) {
    raf = requestAnimationFrame(loop);
    step(Math.max(0, Math.min(.05, (t - last) / 1000))); last = t;
    o.hud(`🥬 nog ${veg}`, "");
    const sec = Math.ceil(time), txt = sec > 10 ? `Nog ${sec} sec tot het kerstdiner` : sec > 0 ? `Bijna aan tafel! Nog ${sec}` : "Aan tafel!";
    if (goalText.textContent !== txt) goalText.textContent = txt;
    goalBar.style.width = (1 - time / TIME) * 100 + "%";
  });
  return { stop: () => cancelAnimationFrame(raf), beds, pest, help };
};
