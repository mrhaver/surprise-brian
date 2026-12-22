// De Luierblues: eigen stop-time blues voor het hoofdmenu, live gespeeld door de browser.
window.MUZIEK = (() => {
  const BEAT = 60 / 92, a = 2 / 3, z = 1 / 3;
  const hz = (m) => 440 * 2 ** ((m - 69) / 12);
  // Couplet van 16 maten: acht maten stop-time met twee grappen, dan het refrein. Na vier coupletten een solo; het nummer opent met de eerste helft daarvan.
  const E = 40, A = 45, B = 47;
  const REFREIN = [A, A, E, E, B, A, E, B];
  const BARS = 4 * 16 + 8;
  // Zang uit geluid/zang.mp3: [begin, duur, aanloop vóór de eerste tel, tekst]
  const ZANG = [
    [0.0, 1.27, 0.144, "Doe maar gewoon,"],
    [1.42, 2.83, 0.348, "die luier maakt zichzelf niet schoon!"],
    [4.4, 1.73, 0.144, "Nee, vergeet het maar,"],
    [6.28, 2.64, 0.208, "slapen was echt zo vorig jaar!"],
    [9.07, 2.035, 0.208, "Hee, ik zie poep overal,"],
    [11.255, 1.91, 0.096, "had ik maar een overal!"],
    [13.315, 2.115, 0.336, "Een pakje onder de boom,"],
    [15.58, 2.16, 0.363, "het ruikt niet naar slagroom!"],
    [17.89, 1.86, 0.144, "Wie poepte in mijn sla?"],
    [19.9, 2.015, 0.298, "De katten kijken me na!"],
    [22.065, 2.295, 0.128, "Ha, ruik ik stoofpot?"],
    [24.51, 2.56, 0.128, "Nee, de luier is kapot!"],
    [27.22, 2.02, 0.192, "Stille nacht, heilige nacht?"],
    [29.39, 2.61, 0.048, "één scheet en iedereen lacht!"],
    [32.15, 1.56, 0.048, "Eerst een luiertje,"],
    [33.86, 1.62, 0.16, "dan pas een biertje!"],
    [35.63, 3.34, 0.329, "Dit is de luierblues,"],
    [39.12, 3.42, 0.409, "de kerst- en luierblues,"],
    [42.69, 3.895, 0.265, "er zit poep op mijn kerstbloes!"]];
  const REGELS = {};
  for (let c = 0; c < 4; c++) {
    [0, 2, 4, 6].forEach((m, i) => (REGELS[c * 16 + m] = { stem: ZANG[c * 4 + i], tekst: i % 2 ? ZANG[c * 4 + i - 1][3] + " " + ZANG[c * 4 + i][3] : ZANG[c * 4 + i][3] }));
    [8, 10, 12].forEach((m, i) => (REGELS[c * 16 + m] = { stem: ZANG[16 + i], tekst: ZANG[16 + i][3] }));
  }
  REGELS[64] = { tekst: "(jingelbelletjes-solo)" };
  // Mondharmonica: [tel, noot, lengte in tellen]
  // Kerstliedjes in shuffle: Jingle Bells en Deck the Halls (beide rechtenvrij)
  const KERSTLICK = [
    [[0, 68, a], [a, 68, z], [1, 68, .9], [2, 68, a], [2 + a, 68, z], [3, 68, .9]],
    [[0, 71, a], [a, 69, z], [1, 68, a], [1 + a, 66, z], [2, 64, a], [2 + a, 66, z], [3, 68, a], [3 + a, 64, z]],
    [[0, 68, a], [a, 71, z], [1, 64, a], [1 + a, 66, z], [2, 68, 1.7]],
    [[0, 66, z], [z, 68, z], [a, 69, z], [1, 66, a], [1 + a, 68, z], [2, 66, a], [2 + a, 64, z], [3, 64, .9]]];
  // Echte blueslicks met blue notes
  const BLUESLICK = [
    [[0, 71, a], [a, 74, z], [1, 76, 1], [2, 74, a], [2 + a, 71, z], [3, 69, .9]],
    [[0, 76, 1], [1, 79, a], [1 + a, 76, z], [2, 74, a], [2 + a, 76, z], [3, 71, .9]],
    [[0, 64, a], [a, 67, z], [1, 69, a], [1 + a, 70, z], [2, 71, 1.8]],
    [[a, 79, z], [1, 76, a], [1 + a, 74, z], [2, 71, a], [2 + a, 69, z], [3, 67, .9]]];
  // Kerst en blues geven elkaar om de beurt antwoord
  const lickVoor = (k, vers) => ({ 1: KERSTLICK, 3: BLUESLICK, 5: KERSTLICK, 7: BLUESLICK, 9: BLUESLICK, 11: KERSTLICK, 13: BLUESLICK })[k]?.[(vers + (k >> 1)) % 4];
  // Solo: vier maten Jingle Bells (James Pierpont, 1857, rechtenvrij), dan vier maten blues
  const SOLO_AKKOORD = [E, E, E, E, B, A, E, B];
  const SOLO = [
    [[0, 68, 1], [1, 68, 1], [2, 68, 1.7]], [[0, 68, 1], [1, 68, 1], [2, 68, 1.7]], [[0, 68, 1], [1, 71, 1], [2, 64, 1 + a], [3 + a, 66, z]], [[0, 68, 3]],
    [[0, 83, 1.6], [1 + a, 81, z], [2, 79, 1], [3, 76, 1]], [[0, 81, a], [a, 79, z], [1, 76, 1], [2, 74, a], [2 + a, 71, z], [3, 69, 1]],
    [[0, 71, a], [a, 69, z], [1, 67, a], [1 + a, 69, z], [2, 64, 1.9]], [[0, 71, a], [a, 74, z], [1, 71, 1]]];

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
    // Sleebellen en klokjes
    const slee = (t, v) => { hit(t, .11, v, "bandpass", 5200); hit(t + .025, .09, v * .7, "highpass", 8000); osc("sine", 4186, t, .1).connect(env(t, .1, v * .12, .002)).connect(bus); };
    const klok = (t, m, d, v = .2) => { const f = hz(m); [[1, 1], [2.76, .35], [5.4, .12]].forEach(([x, y]) => osc("sine", f * x, t, d).connect(env(t, d, v * y, .003)).connect(bus)); };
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
    const G = window.GELUID;
    const zacht = (v) => { const g = c.createGain(); g.gain.value = v; g.connect(bus); return g; };
    const klap = (t, r, v = 1) => { kick(t); snare(t); bass(t, r, .3); guitar(t, [r + 12, r + 19, r + 22], .28, .13 * v); };
    // Speelt één maat
    function bar(n, t0) {
      const T = (b) => t0 + b * BEAT, solo = n >= 64, k = n % 16, vers = Math.floor(n / 16);
      if (!solo && k < 8 && k % 2 === 0) {
        // Stop-time: één klap op de eerste tel, alleen de hihat tikt door onder de tekst
        klap(T(0), E); klok(T(0), 76, 1.2, .12); klok(T(0), 80, 1.2, .1);
        for (let i = 1; i < 4; i++) slee(T(i), .2);
      } else {
        const stop = !solo && k < 8, r = solo ? SOLO_AKKOORD[k] : stop ? E : REFREIN[k - 8], eind = stop ? 3 : 4;
        [0, 4, 7, 9].slice(0, eind).forEach((s, i) => bass(T(i), r + s, BEAT * .85));
        for (let i = 0; i < eind; i++) {
          const top = r + 12 + (i % 2 ? 9 : 7);
          guitar(T(i), [r + 12, top], BEAT * .5, .085); guitar(T(i + a), [r + 12, top], BEAT * .26, .06);
          slee(T(i), .26); hat(T(i + a), .12); slee(T(i + a), .1);
          i % 2 ? snare(T(i)) : kick(T(i));
        }
        // Twee klappen als opmaat naar de volgende stop
        if (stop || k === 15 || (solo && k === 7)) { klap(T(3), stop ? E : B, .8); klap(T(3 + a), stop ? E : B, .8); }
        const lick = solo ? SOLO[k] : lickVoor(k, vers), kerst = solo ? k < 4 : [1, 5, 11].includes(k);
        lick?.forEach(([b, m, d]) => { harp(T(b), m, d * BEAT * .96); if (kerst) klok(T(b), m + 12, .9, .18); }); // klokjes spelen alleen de kerstliedjes mee
        // Klokjes door het refrein
        if (!stop && !solo) [0, 7, 12, 16].forEach((x, i) => klok(T(i), r + 36 + x, .9, .11));
      }
      // Geluidjes na de grappen
      if (!solo && k === 7) (vers % 2 ? G.miauw : G.auw)(c, zacht(.4), T(0));
      if (n === 35 || n === 66) G.miauw(c, zacht(.5), T(1));
      if (!solo && k === 15) G.prot(c, zacht(.5), T(1));
      // Stiekeme poepjes, steeds op een andere plek
      if (k !== 15 && Math.random() < .28) G.poepje(c, zacht(.4 + Math.random() * .5), T(Math.floor(Math.random() * 3) + a));
      const v = REGELS[n]?.stem;
      if (v && stem) {
        const x = c.createBufferSource(); x.buffer = stem; x.connect(voice);
        const t = T(0) - v[2]; // de aanloop valt vóór de eerste tel
        x.start(Math.max(t, c.currentTime), v[0], v[1] + .1);
      }
    }
    return { bus, bar };
  }

  let cur = null, stem = null, laden = null;
  const haal = (c) => (laden ||= fetch("geluid/zang.mp3?v=be94e7").then((r) => (r.ok ? r.arrayBuffer() : Promise.reject()))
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
        let n = 64, intro = true, t = c.currentTime + .45, straks = [];
        const plan = () => {
          if (t < c.currentTime) t = c.currentTime + .1; // na een pauze niet inhalen
          while (t < c.currentTime + 1.2) {
            if (REGELS[n] && !(intro && n === 64)) straks.push([t, REGELS[n].tekst]);
            m.bar(n, t); n = (n + 1) % BARS; if (intro && n === 68) { n = 0; intro = false; } t += BEAT * 4;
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
