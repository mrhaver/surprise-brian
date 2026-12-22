// De Luierblues: eigen 12-maats blues voor het hoofdmenu, live gespeeld door de browser.
window.MUZIEK = (() => {
  const BEAT = 60 / 88, BARS = 48;
  const hz = (m) => 440 * 2 ** ((m - 69) / 12);
  const E = 40, A = 45, B = 47;
  const CHORDS = [E, A, E, E, A, A, E, E, B, A, E, B];
  // Mondharmonica: [maat, tel, noot, lengte in tellen]
  const a = 2 / 3, z = 1 / 3;
  const LICK1 = [[0, 0, 71, a], [0, a, 74, z], [0, 1, 76, 1], [0, 2, 74, a], [0, 2 + a, 71, z], [0, 3, 69, a], [0, 3 + a, 67, z], [1, 0, 64, 2.2]];
  const LICK2 = [[0, 0, 76, 1.4], [0, 1 + a, 79, z], [0, 2, 76, a], [0, 2 + a, 74, z], [0, 3, 71, 1], [1, 0, 74, a], [1, a, 71, z], [1, 1, 69, a], [1, 1 + a, 67, z], [1, 2, 64, 1.6]];
  const END = [[0, 0, 71, a], [0, a, 71, z], [0, 1, 74, a], [0, 1 + a, 76, z], [0, 2, 79, 1], [0, 3, 76, 1], [1, 0, 74, a], [1, a, 71, z], [1, 1, 69, 1], [1, 2, 67, a], [1, 2 + a, 69, z], [1, 3, 67, 1], [2, 0, 64, 2.4]];
  const at = (l, bar) => l.map(([m, ...r]) => [m + bar, ...r]);
  // Drie coupletten zang met de mondharmonica als antwoord, daarna een solo
  const LEAD = [2, 6, 14, 18, 26, 30].flatMap((m, i) => at(i % 2 ? LICK2 : LICK1, m)).concat(at(LICK2, 36), at(LICK2, 40), at(END, 44));
  // Zang uit geluid/zang.mp3: [begin, duur, tekst]
  const ZANG = [
    [0.0, 3.815, "Ik werd wakker vanmorgen, met poep op mijn mouw."],
    [3.965, 3.815, "Ja, wakker vanmorgen, met poep op mijn mouw."],
    [7.93, 3.815, "Die luier zit vol, maar ik hou toch van jou."],
    [11.895, 3.815, "Mijn biertje staat koud, maar de fles moet eerst warm."],
    [15.86, 4.005, "Ja, mijn biertje staat koud, maar de fles moet eerst warm."],
    [20.015, 3.815, "Geen pils in mijn hand, maar een baby op mijn arm."],
    [23.98, 3.815, "In mijn moestuin, daar liggen wat drolletjes klaar."],
    [27.945, 3.815, "Ja, tussen de sla liggen drolletjes klaar."],
    [31.91, 3.815, "De huiskatjes zeggen: wij waren niet daar!"]];
  const REGELS = Object.fromEntries(ZANG.map((r, i) => [Math.floor(i / 3) * 12 + (i % 3) * 4, r]));

  function make(c, out, stem) {
    const bus = c.createGain(); bus.connect(out);
    const len = c.sampleRate, nb = c.createBuffer(1, len, c.sampleRate), nd = nb.getChannelData(0);
    for (let i = 0; i < len; i++) nd[i] = Math.random() * 2 - 1;
    const env = (t, d, v, att = .008) => {
      const g = c.createGain();
      g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(v, t + att); g.gain.exponentialRampToValueAtTime(.0008, t + d);
      return g;
    };
    const filt = (type, f, q = .7) => { const x = c.createBiquadFilter(); x.type = type; x.frequency.value = f; x.Q.value = q; return x; };
    const osc = (type, f, t, d) => { const o = c.createOscillator(); o.type = type; o.frequency.setValueAtTime(f, t); o.start(t); o.stop(t + d); return o; };
    const hit = (t, d, v, type, f) => { const s = c.createBufferSource(); s.buffer = nb; s.connect(filt(type, f)).connect(env(t, d, v, .002)).connect(bus); s.start(t, Math.random() * .5); s.stop(t + d); };

    const kick = (t) => { const o = osc("sine", 170, t, .2); o.frequency.exponentialRampToValueAtTime(48, t + .12); o.connect(env(t, .2, .75, .003)).connect(bus); hit(t, .02, .2, "bandpass", 1200); };
    const snare = (t) => { hit(t, .16, .4, "highpass", 1500); osc("triangle", 210, t, .1).connect(env(t, .1, .3, .003)).connect(bus); };
    const hat = (t, v) => hit(t, .05, v, "highpass", 7000);
    const bass = (t, m, d) => osc("sawtooth", hz(m), t, d).connect(filt("lowpass", 750, 1)).connect(env(t, d, .42)).connect(bus);
    const guitar = (t, notes, d, v) => { const f = filt("lowpass", 1900, 1.2), g = env(t, d, v, .005); f.connect(g).connect(bus); notes.forEach((m) => { osc("sawtooth", hz(m) * 1.002, t, d).connect(f); osc("square", hz(m), t, d).connect(f); }); };
    function harp(t, m, d) {
      const g = c.createGain(), f = filt("bandpass", 1500, .8), f0 = hz(m);
      g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(.34, t + .035); g.gain.setValueAtTime(.34, t + d * .75); g.gain.linearRampToValueAtTime(.0001, t + d);
      f.connect(g).connect(bus);
      const lfo = osc("sine", 5.5, t, d), depth = c.createGain();
      depth.gain.setValueAtTime(0, t); depth.gain.linearRampToValueAtTime(d > .5 ? f0 * .014 : 0, t + Math.min(d, .5)); lfo.connect(depth);
      for (const [type, x] of [["sawtooth", 1], ["square", 1.004]]) {
        const o = osc(type, f0 * .945 * x, t, d); // iets te laag beginnen en omhoog buigen
        o.frequency.exponentialRampToValueAtTime(f0 * x, t + .07); depth.connect(o.frequency); o.connect(f);
      }
    }
    // Zangstem met een klein beetje echo
    const voice = c.createGain(), echo = c.createDelay(1), wet = c.createGain();
    voice.gain.value = 1.35; echo.delayTime.value = BEAT / 3; wet.gain.value = .16;
    voice.connect(bus); voice.connect(echo).connect(wet).connect(bus);
    // Speelt één maat
    function bar(n, t0) {
      const T = (b) => t0 + b * BEAT, k = n % 12, r = CHORDS[k];
      [0, 4, 7, 9].forEach((s, i) => bass(T(i), r + s, BEAT * .85));
      for (let i = 0; i < 4; i++) {
        const top = r + 12 + (i % 2 ? 9 : 7);
        guitar(T(i), [r + 12, top], BEAT * .5, .085); guitar(T(i + a), [r + 12, top], BEAT * .26, .06);
        hat(T(i), .16); hat(T(i + a), .1);
        i % 2 ? snare(T(i)) : kick(T(i));
      }
      if (k === 11) kick(T(3 + a));
      LEAD.filter((x) => x[0] === n).forEach(([, b, m, d]) => harp(T(b), m, d * BEAT * .96));
      // De baby antwoordt, en een luier sluit het couplet af
      const soft = c.createGain(); soft.gain.value = .45; soft.connect(bus);
      if (k === 11) window.GELUID.prot(c, soft, T(2));
      if (n === 11 || n === 23) window.GELUID.auw(c, soft, T(0));
      if (n === 34 || n === 38 || n === 42) window.GELUID.miauw(c, soft, T(n === 34 ? 2 : 0));
      // Stiekeme poepjes, steeds op een andere plek
      if (k !== 11 && Math.random() < .3) {
        const stil = c.createGain(); stil.gain.value = .4 + Math.random() * .5; stil.connect(bus);
        window.GELUID.poepje(c, stil, T(Math.floor(Math.random() * 4) + a));
      }
      const regel = REGELS[n];
      if (regel && stem) { const v = c.createBufferSource(); v.buffer = stem; v.connect(voice); v.start(T(0), regel[0], regel[1] + .1); }
    }
    return { bus, bar };
  }

  let cur = null, stem = null, laden = null;
  const haal = (c) => (laden ||= fetch("geluid/zang.mp3?v=2b70ac").then((r) => (r.ok ? r.arrayBuffer() : Promise.reject()))
    .then((b) => c.decodeAudioData(b)).then((b) => (stem = b)).catch(() => {})); // zonder zang speelt de band gewoon door
  return {
    make, haal, BEAT, BARS,
    // toon(tekst) krijgt steeds de regel die nu gezongen wordt
    start(c, out, toon) {
      if (cur) return;
      const me = (cur = { c });
      Promise.race([haal(c), new Promise((r) => setTimeout(r, 1500))]).then(() => {
        if (cur !== me) return;
        const m = (me.m = make(c, out, stem)); m.bus.gain.value = .55;
        let n = 0, t = c.currentTime + .15, straks = [];
        const plan = () => {
          if (t < c.currentTime) t = c.currentTime + .1; // na een pauze niet inhalen
          while (t < c.currentTime + 1.2) {
            if (REGELS[n]) straks.push([t, REGELS[n][2]]);
            if (n === 36) straks.push([t, "(mondharmonicasolo)"]);
            m.bar(n, t); n = (n + 1) % BARS; t += BEAT * 4;
          }
          while (straks.length && straks[0][0] <= c.currentTime + .05) toon(straks.shift()[1]);
        };
        plan();
        me.id = setInterval(plan, 100);
      });
    },
    stop() {
      if (!cur) return;
      const { m, c, id } = cur; cur = null;
      if (!m) return;
      clearInterval(id);
      m.bus.gain.setTargetAtTime(0, c.currentTime, .08);
      setTimeout(() => m.bus.disconnect(), 600);
    },
    get speelt() { return !!cur; },
  };
})();
