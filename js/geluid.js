// Alle geluiden worden hier gemaakt, er zijn geen geluidsbestanden nodig.
window.GELUID = (() => {
  let noiseBuf;
  function noise(c, out, t, d, freq, vol, q = 1) {
    if (!noiseBuf || noiseBuf.sampleRate !== c.sampleRate) {
      noiseBuf = c.createBuffer(1, c.sampleRate, c.sampleRate);
      const a = noiseBuf.getChannelData(0);
      for (let i = 0; i < a.length; i++) a[i] = Math.random() * 2 - 1;
    }
    const s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain();
    s.buffer = noiseBuf; f.type = "bandpass"; f.frequency.value = freq; f.Q.value = q;
    g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.001, t + d);
    s.connect(f).connect(g).connect(out); s.start(t, Math.random() * .3); s.stop(t + d);
  }
  // Toon die langs een rij frequenties glijdt
  function tone(c, out, t, d, freqs, vol, type = "triangle") {
    const o = c.createOscillator(), g = c.createGain();
    o.type = type; o.frequency.setValueAtTime(freqs[0], t);
    freqs.slice(1).forEach((f, i) => o.frequency.exponentialRampToValueAtTime(f, t + (d * (i + 1)) / (freqs.length - 1)));
    g.gain.setValueAtTime(.001, t); g.gain.linearRampToValueAtTime(vol, t + Math.min(.012, d / 4));
    g.gain.setValueAtTime(vol, t + d * .5); g.gain.exponentialRampToValueAtTime(.001, t + d);
    o.connect(g).connect(out); o.start(t); o.stop(t + d);
  }
  const tune = (c, o, t, notes, d, vol = .3) => notes.forEach((f, i) => tone(c, o, t + i * d, i === notes.length - 1 ? d * 2.5 : d, [f], vol));
  let wak = 0;
  return {
    klik: (c, o, t) => tone(c, o, t, .08, [500, 800], .3),
    start: (c, o, t) => tune(c, o, t, [392, 523, 659, 784], .09),
    win: (c, o, t) => tune(c, o, t, [523, 659, 784, 659, 784, 1047], .12, .35),
    lose: (c, o, t) => tune(c, o, t, [494, 440, 392, 311], .17, .35),
    tik: (c, o, t) => tone(c, o, t, .06, [1100], .3, "square"),
    // Poep-Man
    slok: (c, o, t) => tone(c, o, t, .08, (wak ^= 1) ? [420, 760] : [760, 420], .32),
    rol: (c, o, t) => tune(c, o, t, [523, 659, 880, 1175], .06),
    veeg: (c, o, t) => { noise(c, o, t, .22, 2600, .5); tone(c, o, t + .05, .2, [500, 1400], .28); },
    prot: (c, o, t) => { for (let i = 0; i < 7; i++) tone(c, o, t + i * .065, .075, [150 - i * 8, 105 - i * 6], .4, "sawtooth"); noise(c, o, t, .45, 500, .4); },
    // De grote scheet van Bibi: flappert ongelijk, zakt weg en eindigt met een piepje. Ook met boventonen, zodat een telefoon hem laat horen
    scheet: (c, o, t) => {
      const h = [165, 150, 172, 140, 150, 128, 138, 116, 124, 108, 118, 104, 122, 150, 190, 235];
      let x = t;
      h.forEach((f, i) => {
        const d = [.058, .072, .05, .08][i % 4] * (i > 12 ? .75 : 1);
        tone(c, o, x, d * 1.1, [f * 1.12, f * .8], .5, "sawtooth"); tone(c, o, x, d, [f * 3.1, f * 2.3], .2, "square"); noise(c, o, x, d * .8, 900, .35);
        x += d;
      });
    },
    // Klein, stiekem scheetje: steeds net anders
    poepje: (c, o, t) => { const k = 2 + Math.floor(Math.random() * 4), h = 120 + Math.random() * 150; for (let i = 0; i < k; i++) tone(c, o, t + i * .05, .06, [h - i * 6, h * .7], .35, "sawtooth"); noise(c, o, t, k * .05, 700, .2); },
    miauw: (c, o, t) => { tone(c, o, t, .6, [620, 1050, 980, 560], .3, "sawtooth"); tone(c, o, t, .6, [1240, 2100, 1960, 1120], .08, "triangle"); },
    // Moestuin
    zwiep: (c, o, t) => noise(c, o, t, .12, 1500, .35, 2),
    // Kort kerstbelletje na een rake klap
    bel: (c, o, t) => { tone(c, o, t + .05, .35, [2637, 2637], .16, "sine"); tone(c, o, t + .13, .45, [3322, 3322], .13, "sine"); },
    mep: (c, o, t) => { noise(c, o, t, .07, 1800, 1.3); tone(c, o, t, .13, [620, 130], .6, "square"); noise(c, o, t + .06, .2, 750, .9, 2); },
    piep: (c, o, t) => tone(c, o, t, .09, [350, 850], .13),
    auw: (c, o, t) => { noise(c, o, t, .05, 1500, .7); tone(c, o, t + .05, .4, [520, 980, 800, 480], .32, "sawtooth"); tone(c, o, t + .5, .45, [560, 900, 700, 420], .26, "sawtooth"); },
    hap: (c, o, t) => { for (let i = 0; i < 3; i++) noise(c, o, t + i * .09, .07, 1300 + i * 200, 1.1, 1.5); tone(c, o, t + .28, .2, [420, 260], .3); },
    // Keuken
    plons: (c, o, t) => { tone(c, o, t, .1, [900, 320], .35); tone(c, o, t + .08, .12, [380, 950], .3); noise(c, o, t, .18, 1700, .4); },
    gooi: (c, o, t) => { tone(c, o, t, .3, [1300, 480], .14); noise(c, o, t, .12, 2200, .3, 2); },
    fout: (c, o, t) => { tone(c, o, t, .1, [310], .22, "square"); tone(c, o, t + .13, .2, [230], .22, "square"); },
    stap: (c, o, t) => tune(c, o, t + .08, [659, 880], .09, .35),
    slaap: (c, o, t) => tune(c, o, t, [784, 659, 784, 659, 523], .13, .28),
    bah: (c, o, t) => { tone(c, o, t, .18, [330, 260], .35, "sawtooth"); tone(c, o, t + .2, .3, [270, 170], .35, "sawtooth"); },
  };
})();
