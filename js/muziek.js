// De Luierblues: eigen 12-maats blues voor het hoofdmenu, live gespeeld door de browser.
window.MUZIEK = (() => {
  const BEAT = 60 / 88, BARS = 24;
  const hz = (m) => 440 * 2 ** ((m - 69) / 12);
  const E = 40, A = 45, B = 47;
  const CHORDS = [E, A, E, E, A, A, E, E, B, A, E, B];
  // Mondharmonica: [maat, tel, noot, lengte in tellen]
  const a = 2 / 3, z = 1 / 3;
  const LICK1 = [[0, 0, 71, a], [0, a, 74, z], [0, 1, 76, 1], [0, 2, 74, a], [0, 2 + a, 71, z], [0, 3, 69, a], [0, 3 + a, 67, z], [1, 0, 64, 2.2]];
  const LICK2 = [[0, 0, 76, 1.4], [0, 1 + a, 79, z], [0, 2, 76, a], [0, 2 + a, 74, z], [0, 3, 71, 1], [1, 0, 74, a], [1, a, 71, z], [1, 1, 69, a], [1, 1 + a, 67, z], [1, 2, 64, 1.6]];
  const END = [[0, 0, 71, a], [0, a, 71, z], [0, 1, 74, a], [0, 1 + a, 76, z], [0, 2, 79, 1], [0, 3, 76, 1], [1, 0, 74, a], [1, a, 71, z], [1, 1, 69, 1], [1, 2, 67, a], [1, 2 + a, 69, z], [1, 3, 67, 1], [2, 0, 64, 2.4]];
  const at = (l, bar) => l.map(([m, ...r]) => [m + bar, ...r]);
  const LEAD = [...at(LICK1, 0), ...at(LICK1, 4), ...at(END, 8), ...at(LICK2, 12), ...at(LICK2, 16), ...at(END, 20)];

  function make(c, out) {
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
      if (k === 2 || k === 6) window.GELUID.auw(c, soft, T(2));
      if (k === 11) window.GELUID.prot(c, soft, T(2));
    }
    return { bus, bar };
  }

  let cur = null;
  return {
    make, BEAT, BARS,
    start(c, out) {
      if (cur) return;
      const m = make(c, out); m.bus.gain.value = .55;
      let n = 0, t = c.currentTime + .15;
      const plan = () => {
        if (t < c.currentTime) t = c.currentTime + .1; // na een pauze niet inhalen
        while (t < c.currentTime + 1.2) { m.bar(n, t); n = (n + 1) % BARS; t += BEAT * 4; }
      };
      plan();
      cur = { m, c, id: setInterval(plan, 200) };
    },
    stop() {
      if (!cur) return;
      const { m, c, id } = cur; cur = null;
      clearInterval(id);
      m.bus.gain.setTargetAtTime(0, c.currentTime, .08);
      setTimeout(() => m.bus.disconnect(), 600);
    },
    get speelt() { return !!cur; },
  };
})();
