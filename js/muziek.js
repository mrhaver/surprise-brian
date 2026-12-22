// De Luierblues: eigen stop-time blues voor het hoofdmenu, live gespeeld door de browser.
window.MUZIEK = (() => {
  const BEAT = 60 / 92, a = 2 / 3, z = 1 / 3;
  const hz = (m) => 440 * 2 ** ((m - 69) / 12);
  // Couplet van 16 maten: acht maten stop-time met twee grappen, dan het refrein.
  const E = 40, A = 45, B = 47;
  const REFREIN = [A, A, E, E, B, A, E, B];
  // Zes coupletten van 16 maten; vóór het laatste zit een solo van 8 maten
  const SOLO0 = 5 * 16, SLOT0 = SOLO0 + 8, BARS = SLOT0 + 16;
  // Plek van maat n: [solo?, maat binnen het couplet (0-7 grappen, 8-15 refrein), couplet]
  const plaats = (n) => n < SOLO0 ? [false, n % 16, Math.floor(n / 16)] : n < SLOT0 ? [true, n - SOLO0, 5] : [false, n - SLOT0, 5];
  // Zang uit geluid/zang.mp3: [maat, begin, duur, aanloop vóór de eerste tel (negatief: erna), tekst]
  const ZANG = [
    [0, 0.0, 1.848, 0.17, "Doe maar gewoon,"],
    [2, 2.048, 2.941, 0.31, "die luier maakt zichzelf niet schoon!"],
    [4, 5.189, 2.562, 0.06, "Nee, vergeet het maar,"],
    [6, 7.951, 3.778, 0.33, "slapen is echt zóóó vorig jaar!"],
    [8, 73.858, 2.982, 0.277, "Dit is de luierblues,"],
    [10, 77.04, 2.929, 0.277, "de kerst- en luierblues,"],
    [12, 80.169, 2.88, 0.287, "hé, er zit poep op mijn kerstblouse!"],
    [16, 11.929, 2.751, 0.16, "Hee, ik zie poep overal,"],
    [18, 14.88, 2.801, 0.11, "had ik maar een overall!"],
    [20, 17.881, 2.432, 0.49, "Een pakje onder de boom,"],
    [22, 20.513, 2.517, 0.36, "het ruikt niet naar slagroom!"],
    [24, 73.858, 2.982, 0.277, "Dit is de luierblues,"],
    [26, 77.04, 2.929, 0.277, "de kerst- en luierblues,"],
    [28, 80.169, 2.88, 0.287, "hé, er zit poep op mijn kerstblouse!"],
    [32, 23.23, 2.667, 0.1, "Kling klokje, klingeling,"],
    [34, 26.097, 3.521, 0.2, "wat is dat voor een warm, bruin ding?"],
    [36, 29.818, 2.416, 0.16, "Ha, ruik ik stoofpot?"],
    [38, 32.434, 2.323, 0.19, "Nee, de luier is kapot!"],
    [40, 73.858, 2.982, 0.277, "Dit is de luierblues,"],
    [42, 77.04, 2.929, 0.277, "de kerst- en luierblues,"],
    [44, 80.169, 2.88, 0.287, "hé, er zit poep op mijn kerstblouse!"],
    [48, 34.957, 3.756, 0.35, "Stille nacht, heilige nacht?"],
    [50, 38.913, 3.801, 0.41, "één scheetje van Manouk en iedereen lacht!"],
    [52, 42.914, 1.81, 0.06, "Eerst een luiertje,"],
    [54, 44.924, 1.934, 0.37, "en dan pas een biertje!"],
    [56, 73.858, 2.982, 0.277, "Dit is de luierblues,"],
    [58, 77.04, 2.929, 0.277, "de kerst- en luierblues,"],
    [60, 80.169, 2.88, 0.287, "hé, er zit poep op mijn kerstblouse!"],
    [64, 47.058, 2.383, 0.17, "Vroeger ging ik laat naar bed,"],
    [66, 49.641, 4.228, 0.13, "nu heeft de baby de wekker gezet!"],
    [68, 54.069, 2.942, 0.14, "Game over, zei de baby blij,"],
    [70, 57.211, 3.973, 0.297, "en spuugde alles over mij-ie-ei!"],
    [72, 73.858, 2.982, 0.277, "Dit is de luierblues,"],
    [74, 77.04, 2.929, 0.277, "de kerst- en luierblues,"],
    [76, 80.169, 2.88, 0.287, "hé, er zit poep op mijn kerstblouse!"],
    [88, 61.384, 1.987, 0.2, "Bibi, was jij dat?"],
    [90, 63.571, 2.893, 0.3, "Of kwam het uit iemand anders' gat?"],
    [92, 66.664, 3.74, 0.105, "Rudolf heeft een rode neus,"],
    [94, 70.604, 3.054, 0.09, "ja, van die luierlucht, echt heus!"],
    [96, 73.858, 2.982, 0.277, "Dit is de luierblues,"],
    [98, 77.04, 2.929, 0.277, "de kerst- en luierblues,"],
    [100, 83.249, 4.377, 0.277, "het is maar goed dat er een lied bestaat,"],
    [102, 87.826, 3.725, 0.277, "dat over kerstluiers gaat!"]];
  const REGELS = {};
  ZANG.forEach(([n, begin, duur, aanloop, tekst], i) => {
    // De tweede helft van een grap (en van de slotzin) komt achter de eerste helft in beeld
    const eerst = ZANG[i - 1]?.[4], samen = eerst?.endsWith(",") && !/luierblues/.test(eerst) || /[?]$/.test(eerst) && /^(één|Of|wat|Nee)/.test(tekst);
    REGELS[n] = { stem: [begin, duur, aanloop], tekst: samen ? eerst + " " + tekst : tekst };
  });
  REGELS[SOLO0] = { tekst: "(jingelbelletjes-solo)" };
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
    voice.gain.value = 1.35; echo.delayTime.value = BEAT / 3; wet.gain.value = .04;
    voice.connect(bus); voice.connect(echo).connect(wet).connect(bus);
    const G = window.GELUID;
    const zacht = (v) => { const g = c.createGain(); g.gain.value = v; g.connect(bus); return g; };
    const klap = (t, r, v = 1) => { kick(t); snare(t); bass(t, r, .3); guitar(t, [r + 12, r + 19, r + 22], .28, .13 * v); };
    // Speelt één maat
    function bar(n, t0, N = n) {
      // Toeval dat op elke telefoon hetzelfde uitvalt
      const lot = (i) => { const x = Math.sin(N * 12.9898 + i * 78.233) * 43758.5453; return x - Math.floor(x); };
      const T = (b) => t0 + b * BEAT, [solo, k, vers] = plaats(n);
      if (!solo && k < 8 && k % 2 === 0) {
        // Stop-time: één klap op de eerste tel, alleen de hihat tikt door onder de tekst
        klap(T(0), E); klok(T(0), 76, 1.2, .12); klok(T(0), 80, 1.2, .1);
        for (let i = 1; i < 4; i++) slee(T(i), .2);
      } else {
        const stop = !solo && k < 8, r = solo ? SOLO_AKKOORD[k] : stop ? E : REFREIN[k - 8], scheet = n === SLOT0 - 1, eind = scheet ? 2 : stop ? 3 : 4;
        [0, 4, 7, 9].slice(0, eind).forEach((s, i) => bass(T(i), r + s, BEAT * .85));
        for (let i = 0; i < eind; i++) {
          const top = r + 12 + (i % 2 ? 9 : 7);
          guitar(T(i), [r + 12, top], BEAT * .5, .085); guitar(T(i + a), [r + 12, top], BEAT * .26, .06);
          slee(T(i), .26); hat(T(i + a), .12); slee(T(i + a), .1);
          i % 2 ? snare(T(i)) : kick(T(i));
        }
        // Twee klappen als opmaat naar de volgende stop
        if (stop || k === 15) { klap(T(3), stop ? E : B, .8); klap(T(3 + a), stop ? E : B, .8); }
        const lick = scheet ? null : solo ? SOLO[k] : n === SLOT0 + 13 ? null : lickVoor(k, vers), kerst = solo ? k < 4 : [1, 5, 11].includes(k);
        lick?.forEach(([b, m, d]) => { harp(T(b), m, d * BEAT * .96); if (kerst) klok(T(b), m + 12, .9, .18); }); // klokjes spelen alleen de kerstliedjes mee
        // Klokjes door het refrein
        if (!stop && !solo) [0, 7, 12, 16].forEach((x, i) => klok(T(i), r + 36 + x, .9, .11));
      }
      // Geluidjes na de grappen
      if (!solo && k === 7) (vers % 2 ? G.miauw : G.auw)(c, zacht(.4), T(0));
      if (n === 35 || n === SOLO0 + 2) G.miauw(c, zacht(.5), T(1));
      if (n === SLOT0 - 1) G.scheet(c, zacht(1.5), T(2)); // de band valt stil: wie was dat?
      if (!solo && k === 15) G.prot(c, zacht(.5), T(1));
      // Bibi antwoordt, en miauwt verder af en toe zomaar ergens
      if (n === SLOT0) G.miauw(c, zacht(.75), T(2 + a));
      else if (n !== SLOT0 - 1 && n !== SLOT0 + 1 && lot(4) < .09) G.miauw(c, zacht(.3 + lot(5) * .3), T(Math.floor(lot(6) * 3) + z));
      // Stiekeme poepjes, steeds op een andere plek
      if (k !== 15 && n !== SLOT0 - 1 && lot(1) < .28) G.poepje(c, zacht(.4 + lot(2) * .5), T(Math.floor(lot(3) * 3) + a));
      const v = REGELS[n]?.stem;
      if (v && (stem || geladen)) {
        const x = c.createBufferSource(); x.buffer = stem || geladen; x.connect(voice);
        const t = T(0) - v[2], laat = Math.max(0, c.currentTime - t); // de aanloop valt vóór de eerste tel
        if (laat < v[1]) x.start(t + laat, v[0] + laat, v[1] + .1 - laat);
      }
    }
    return { bus, bar };
  }

  let cur = null, geladen = null, laden = null, verschil = 0;
  const haal = (c) => (laden ||= fetch("geluid/zang.mp3?v=0c6944").then((r) => (r.ok ? r.arrayBuffer() : Promise.reject()))
    .then((b) => c.decodeAudioData(b)).then((b) => (geladen = b)).catch(() => { laden = null; })); // zonder zang speelt de band gewoon door

  // Het lied loopt op de klok, niet vanaf het moment van aanzetten: zo zingen alle telefoons tegelijk.
  // verschil: hoeveel ms Brians klok voorloopt op deze telefoon (gemeten in samen.js)
  const MAAT = BEAT * 4;
  const nu = () => Date.now() + verschil;
  // Welk moment van de audio komt er nu echt uit de luidspreker?
  function hoorbaar(c) {
    const s = c.getOutputTimestamp?.();
    if (s?.contextTime > 0) {
      const h = s.contextTime + (performance.now() - s.performanceTime) / 1000;
      if (h < c.currentTime + .03 && h > c.currentTime - .6) return h;
    }
    return c.currentTime - (c.outputLatency || c.baseLatency || 0);
  }
  function uit(m, c) {
    m.bus.gain.cancelScheduledValues(0);
    m.bus.gain.setTargetAtTime(0, c.currentTime, .05);
    setTimeout(() => m.bus.disconnect(), c.state === "running" ? 400 : 0);
  }
  return {
    make, haal, BEAT, BARS, nu,
    gelijk(ms) { verschil = ms; },
    // toon(tekst) krijgt steeds de regel die nu gezongen wordt
    start(c, out, toon) {
      if (cur) return;
      const me = (cur = { c });
      haal(c);
      let metingen = [], anker = 0, N = 0, straks = [];
      const plan = () => {
        // Klok min audiotijd; de middelste van de laatste metingen vangt haperingen op
        metingen.push(nu() / 1000 - hoorbaar(c));
        if (metingen.length > 15) metingen.shift();
        if (metingen.length < 6) return;
        const d = [...metingen].sort((x, y) => x - y)[metingen.length >> 1];
        if (!me.m || Math.abs(d - anker) > .06) { // begin, of de klok is versprongen: opnieuw inhaken
          if (me.m) uit(me.m, c);
          me.m = make(c, out, null);
          me.m.bus.gain.setValueAtTime(0, c.currentTime); me.m.bus.gain.linearRampToValueAtTime(.55, c.currentTime + .15);
          straks = []; anker = d;
          N = Math.floor((c.currentTime + d) / MAAT); // halverwege een maat inhaken mag
          if (N * MAAT - d < .5) N++; // behalve als die maat vóór het begin van de audio ligt
        }
        for (let t; (t = N * MAAT - d) < c.currentTime + 1.2; N++) {
          const n = N % BARS;
          if (REGELS[n]) straks.push([t - (REGELS[n].stem?.[2] || 0), REGELS[n].tekst]);
          me.m.bar(n, t, N); me.laatste = [N * MAAT, t];
        }
        while (straks.length && straks[0][0] <= hoorbaar(c) + .05) toon(straks.shift()[1]);
      };
      me.id = setInterval(plan, 50);
    },
    stop() {
      if (!cur) return;
      const { m, c, id } = cur; cur = null;
      clearInterval(id);
      if (m) uit(m, c);
    },
    get speelt() { return !!cur; },
    // Seconde van het lied die nu te horen is (voor de test op gelijklopen)
    get plek() { return cur?.laatste ? cur.laatste[0] + hoorbaar(cur.c) - cur.laatste[1] : null; },
  };
})();
