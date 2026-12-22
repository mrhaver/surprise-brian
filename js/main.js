(() => {
  const app = document.getElementById("app");
  const KEY = "surprise-brian";
  const GAMES = [
    { id: "pacman", naam: "Poep-Man", sub: "Pak alle melkflesjes", icoon: "🍼", doel: "Pak alle melkflesjes, dan heb je gewonnen.",
      uitleg: [["🍼", "Rijd over een flesje om het te pakken. Bovenin zie je hoeveel er nog liggen."], ["💩", "Blijf uit de buurt van de poepjes. Je hebt 3 levens."],
        ["🧻", "Pak een rol en je kunt de poepjes even zelf opruimen."], ["👆", "Veeg over het scherm om te sturen (of gebruik de pijltjes)."]] },
    { id: "moestuin", naam: "Moestuin-meppen", sub: "Red het kerstdiner", icoon: "🥬", doel: "Bescherm je sla 45 seconden lang, tot het kerstdiner. Al je sla kwijt? Dan heb je verloren.",
      uitleg: [["🐌", "Mep slakken, rupsen en mollen plat voordat ze je sla opeten."], ["👶", "Sla niet op de baby! Dat doet auw en kost je ook een krop."],
        ["<img src='img/niet-meppen.webp?v=2' alt=''>", "J.P. mag je ook niet slaan. Echt niet doen!"],
        ["🥬", "Elk beest dat ontsnapt eet een krop sla op."]] },
    { id: "keuken", naam: "Papa's keuken", sub: "Kook een stoofpot met bier", icoon: "🍲", doel: "Vang het recept in de juiste volgorde, voordat de tijd om is.",
      uitleg: [["🥕", "Vang wat bovenin oranje is. Iets anders vangen kost een hartje."], ["👶", "De baby gooit luiers, sokken en knuffels naar je pan. Raak kost ook een hartje."],
        ["😴", "Vang de speen, dan slaapt de baby 6 seconden."],
        ["👆", "Sleep met je vinger om de pan te bewegen (of gebruik de pijltjes)."]] },
  ];

  // Voortgang. Met ?test in het adres zijn alle spellen meteen open.
  const test = new URLSearchParams(location.search).has("test");
  let S = { won: 0, lost: {}, mute: false };
  try { S = { ...S, ...JSON.parse(localStorage.getItem(KEY)) }; } catch {}
  if (test) S = { won: 0, lost: {}, mute: S.mute, code: S.code, gast: S.gast }; // testen begint steeds opnieuw
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch {} };

  // Geluid
  let ac, out, hoofd, mz, menu = false; // menu: hoort er nu muziek te klinken?
  // Wat J.P. roept na een klap, om de beurt: [begin, duur, tekst] uit geluid/jp.mp3
  const ROEP = [[0.0, 1.41, "Stoute piñata!"], [1.66, 2.1, "Au! Wij waren toch een team?"], [4.01, 1.96, "Hé, ik ben geen piñata!"], [6.22, 2.24, "Nog één keer en ik pak de gewichten!"]];
  let roepBuf = null, haalt = false, klappen = 0;
  function haalRoep() {
    if (haalt || roepBuf) return;
    haalt = true;
    fetch("geluid/jp.mp3?v=aaabbc").then((r) => (r.ok ? r.arrayBuffer() : Promise.reject())).then((b) => ac.decodeAudioData(b))
      .then((b) => (roepBuf = b)).catch(() => {}).finally(() => (haalt = false));
  }
  let bron = null;
  function jpRoep() {
    const [begin, duur, tekst] = ROEP[klappen++ % ROEP.length];
    if (!roepBuf) sfx("auw"); // nog niet geladen
    else if (klinkt() && !S.mute) {
      try { bron?.stop(); } catch {}
      bron = ac.createBufferSource(); bron.buffer = roepBuf; bron.connect(out); bron.start(0, begin, duur);
    }
    return tekst;
  }
  // De kerstman na elk spel: [begin, duur, tekst] uit geluid/kerstman.mp3
  const HOHO = {
    pacman: [0.0, 6.76, "Ho ho ho! Goed gedaan, Brian! Alle flesjes binnen, en geen poep aan je sokken!"],
    moestuin: [6.96, 7.17, "Ho ho ho! Goed gedaan! De sla is gered, het kerstdiner kan beginnen!"],
    keuken: [14.33, 7.65, "Ho ho ho! Goed gedaan, chef! Dat ruikt heerlijk. Schep voor mij ook maar een bordje op!"],
    slot: [22.18, 6.94, "Ho ho ho! Vrolijk kerstfeest, papa Brian! Nu mag je de cadeautjes uitpakken!"],
    poep: [29.32, 6.58, "Ho ho, oh nee! Een volle luier! En ik heb net een schone broek aan."],
    slakken: [36.1, 7.26, "Ho ho, helaas! De slakken hebben je sla op. Zelfs mijn rendieren eten netter."],
    baby: [43.56, 7.31, "Ho ho ho, stop! Dat was de baby! Nu sta jij op mijn stoute lijstje."],
    jp: [51.07, 8.58, "Ho ho ho, stop! Dat is geen mol, dat is J.P.! Jij krijgt dit jaar een zak aardappels."],
    rommel: [59.85, 6.4, "Ho ho, bah! Er zit een luier in de stoofpot! Ik neem wel een koekje."],
    volgorde: [66.45, 6.53, "Ho ho ho, wacht even, chef! Dat is niet de goede volgorde. Kijk eens bovenin."],
    tijd: [73.18, 7.0, "Ho ho, helaas! Te laat! Mijn rendieren hebben al bij de buren gegeten."],
  };
  let hohoBuf = null, hohoHaalt = false, hohoBron = null, hohoKlaar = 0, praat = "";
  function haalHoho() {
    if (hohoHaalt || hohoBuf) return;
    hohoHaalt = true;
    fetch("geluid/kerstman.mp3?v=a2f71e").then((r) => (r.ok ? r.arrayBuffer() : Promise.reject())).then((b) => ac.decodeAudioData(b))
      .then((b) => (hohoBuf = b)).catch(() => {}).finally(() => (hohoHaalt = false));
  }
  // Muziek heel zacht op de achtergrond, en na zoveel seconden rustig terug
  function demp(sec, terug = 2.5) {
    if (!mz) return;
    const g = mz.gain, t = ac.currentTime, v = MUZIEK.speelt ? g.value : .1;
    g.cancelScheduledValues(t); g.setValueAtTime(v, t);
    if (sec) { g.linearRampToValueAtTime(.1, t + .25); g.setValueAtTime(.1, t + Math.max(.3, sec)); }
    g.linearRampToValueAtTime(1, t + sec + terug);
  }
  function kerstman(wat) {
    zwijg(true);
    const [begin, duur, tekst] = HOHO[wat];
    praat = tekst;
    if (hohoBuf && klinkt()) {
      demp(duur + .2);
      hohoBron = ac.createBufferSource(); hohoBron.buffer = hohoBuf; hohoBron.connect(out); hohoBron.start(ac.currentTime + .1, begin, duur);
      SAMEN.host.hoho(wat);
    }
    hohoKlaar = setTimeout(() => { praat = ""; hohoBron = null; toon(); }, duur * 1000 + 400);
    toon();
  }
  function zwijg(door) {
    clearTimeout(hohoKlaar); praat = "";
    if (!hohoBron) return;
    try { hohoBron.stop(); } catch {}
    hohoBron = null;
    if (!door) demp(0, .4);
  }
  // Confetti bij winst, drolletjes bij verlies
  function strooi(won) {
    document.getElementById("strooi")?.remove();
    const el = document.createElement("div"), kleur = ["#e23b3b", "#f2b01f", "#4fb56a", "#5aa9e6", "#fff4d9"], em = won ? ["🎉", "⭐", "🎄", "🎁"] : ["💩", "💩", "🧻"];
    el.id = "strooi"; el.setAttribute("aria-hidden", "true");
    el.innerHTML = Array.from({ length: won ? 90 : 16 }, (_, k) => {
      const papier = won && k % 6;
      return `<i class="${papier ? "papier" : ""}" style="left:${Math.random() * 100}%;--x:${Math.random() * 30 - 15}vw;--r:${(Math.random() * 6 - 3).toFixed(1)}turn;animation-duration:${(won ? 2.4 : 3.4) + Math.random() * 2}s;animation-delay:${Math.random() * (won ? .9 : 1.4)}s;${papier ? `background:${kleur[k % 5]}` : ""}">${papier ? "" : em[k % em.length]}</i>`;
    }).join("");
    document.body.append(el); setTimeout(() => el.remove(), 7500);
  }
  let stuk = false, aanVoorTik = false;
  const klinkt = () => ac?.state === "running";
  function music() {
    if (klinkt()) { haalRoep(); haalHoho(); }
    if (menu && klinkt()) MUZIEK.start(ac, mz, toon); else MUZIEK.stop();
    showMute(); toon();
  }
  // De meelopende liedtekst staat onderin elk scherm waar muziek klinkt
  let regel = "";
  function toon(tekst) {
    if (tekst) regel = "♪ " + tekst;
    const el = app.querySelector(".lied");
    if (!el) return;
    const vraag = !S.mute && !klinkt();
    el.classList.toggle("vraag", vraag);
    if (vraag) { if (!el.querySelector("button")) el.innerHTML = `<button class="btn klein">🎵 Zet de muziek aan</button>`; } // de tik zelf wekt het geluid
    else el.textContent = praat ? "🎅 " + praat : !S.mute && MUZIEK.speelt ? regel : "";
  }
  function liedAan() {
    menu = true;
    if (!app.querySelector(".lied")) app.insertAdjacentHTML("beforeend", `<p class="lied" aria-live="off"></p>`);
    toon();
    queueMicrotask(music);
  }
  function wake() {
    // Niet elke aanraking telt voor de telefoon als toestemming (vegen bijvoorbeeld niet); wacht dan op de volgende.
    if (!klinkt() && navigator.userActivation && !navigator.userActivation.isActive) return;
    try {
      if (stuk) { MUZIEK.stop(); ac.onstatechange = null; ac.close().catch(() => {}); ac = null; stuk = false; }
      if (!ac) {
        // Op iPhone ook geluid als de stilteknop aan staat; uitzetten kan met de knop rechtsboven.
        if (navigator.audioSession) navigator.audioSession.type = "playback";
        ac = new (window.AudioContext || window.webkitAudioContext)();
        out = ac.createDynamicsCompressor(); hoofd = ac.createGain(); hoofd.gain.value = S.mute ? 0 : 1;
        out.connect(hoofd).connect(ac.destination);
        mz = ac.createGain(); mz.connect(out); hohoBron = null; // de muziek apart, zodat die zachter kan als de kerstman praat
        ac.onstatechange = music;
      }
      if (!klinkt()) {
        ac.resume().catch(() => {});
        const stil = ac.createBufferSource(); stil.buffer = ac.createBuffer(1, 1, 22050); stil.connect(ac.destination); stil.start(); // iPhones willen in de tik zelf iets afspelen
      }
      // iPhones laten het geluid na een telefoontje of andere app soms hangen: dan bij de volgende tik opnieuw beginnen
      const c = ac, t = c.currentTime;
      setTimeout(() => { if (c === ac && !document.hidden) stuk = !klinkt() || c.currentTime === t; }, 900);
    } catch {}
  }
  // Browsers geven geluid pas vrij na een echte tik of toets. Onthoud wat er vóór die tik te horen was.
  for (const e of ["pointerdown", "keydown"]) addEventListener(e, () => (aanVoorTik = klinkt()), { capture: true, passive: true });
  for (const e of ["pointerup", "touchend", "click", "keydown"]) addEventListener(e, wake, { capture: true, passive: true });
  // Niet doorspelen als de telefoon vergrendeld is of een andere app open staat.
  document.addEventListener("visibilitychange", () => { if (ac) (document.hidden ? ac.suspend() : ac.resume()).catch(() => {}); });
  addEventListener("pageshow", () => { if (ac && !klinkt()) ac.resume().catch(() => {}); });
  function sfx(name) {
    if (S.mute || !klinkt()) return;
    try { GELUID[name](ac, out, ac.currentTime + .005); } catch {}
  }
  const mute = document.getElementById("mute");
  function showMute() {
    const aan = !S.mute && klinkt();
    mute.textContent = aan ? "🔊" : "🔇"; mute.setAttribute("aria-label", aan ? "Geluid uit" : "Geluid aan");
  }
  mute.onclick = () => {
    // Was er nog niets te horen, dan betekent de tik "aan"; anders wisselt hij.
    S.mute = !S.mute && aanVoorTik; save();
    if (hoofd) hoofd.gain.setTargetAtTime(S.mute ? 0 : 1, ac.currentTime, .012);
    showMute(); toon(); sfx("klik");
  };
  showMute();

  new Image().src = "img/niet-meppen-groot.webp?v=2"; // alvast laden

  // Schermen
  let running = null, gast = null;
  function show(html) {
    running?.stop(); running = null; speelt = null;
    gast?.stop(); gast = null; SAMEN.host.spel(null);
    menu = false; KERST.toon(!!html && !html.includes('class="game"')); queueMicrotask(music); // alleen tijdens het spelen blijft de muziek uit
    app.innerHTML = html;
    scrollTo(0, 0);
    return (sel) => app.querySelector(sel);
  }
  function bottle(host, vol) {
    host.prepend(document.getElementById("bottle").content.cloneNode(true));
    const b = host.querySelector(".bottle");
    b.style.setProperty("--vol", Math.max(0, vol - 1 / 3));
    b.getBoundingClientRect();
    requestAnimationFrame(() => b.style.setProperty("--vol", vol));
  }

  function start() {
    const $ = show(`<section class="screen center"><h1>Hoi Brian!</h1>
      <p>Handen af van die cadeautjes onder de boom. Win eerst drie spellen, dan komen de pakjes zo.</p>
      <button class="btn">Ik ben Brian, begin!</button><button class="btn alt" id="mee">👥 Meedoen met code</button></section>`);
    liedAan();
    bottle($("section"), 0);
    $(".btn").onclick = () => { sfx("klik"); map(); };
    $("#mee").onclick = meedoen;
  }

  // Andere telefoon: meedoen als pestkop
  function meedoen() {
    show("");
    S.gast ||= {};
    KERST.toon(true);
    gast = SAMEN.gast(app, { sfx, terug: S.won ? map : start, bewaard: S.gast, bewaar: save,
      hoho: (wat) => { if (Object.hasOwn(HOHO, wat)) demp(HOHO[wat][1] + .2); },
      muziek: (aan) => { if (aan) liedAan(); else { menu = false; music(); } } });
  }

  // Brians telefoon: anderen laten meedoen
  const DOET = {
    pacman: { pest: "laat een poepje los!", help: "gooit een wc-rol. Lief!" },
    moestuin: { pest: "stuurt een beest!", help: "plant een krop sla. Lief!" },
    keuken: { pest: "gooit een luier!", help: "gooit een speen. Lief!" },
  };
  let speelt = null, toastTimer = 0;
  function toast(tekst, lief) {
    let el = document.getElementById("toast");
    if (!el) { el = document.createElement("div"); el.id = "toast"; el.setAttribute("role", "status"); document.body.append(el); }
    el.textContent = tekst; el.className = lief ? "aan lief" : "aan";
    clearTimeout(toastTimer); toastTimer = setTimeout(() => (el.className = ""), 2200);
  }
  const samenCb = {
    rust: () => 2500 + 3500 * (speelt ? hulp(speelt) : 0),
    actie: (wat, naam, plek) => {
      if (!speelt || !running?.[wat]?.(naam, plek)) return false;
      toast(`${naam} ${DOET[speelt.id][wat]}`, wat === "help");
      return true;
    },
    namen: (lijst, nieuw) => { if (nieuw) { toast(`${nieuw} doet mee!`, true); sfx("rol"); } samenTekst(); },
  };
  const wie = () => { const n = SAMEN.host.namen(); return n.length ? n.join(", ") : "Nog niemand"; };
  function samenTekst() {
    const k = document.getElementById("samen"), l = document.getElementById("wie");
    if (k) k.textContent = SAMEN.host.actief ? `👥 Code ${SAMEN.host.code} · ${SAMEN.host.namen().length} ${SAMEN.host.namen().length === 1 ? "doet" : "doen"} mee` : "👥 Samen spel starten";
    const mee = document.getElementById("mee");
    if (mee && k) mee.hidden = SAMEN.host.actief; // wie zelf gastheer is, hoeft niet mee te doen
    if (l) l.textContent = wie();
  }
  async function samen() {
    sfx("klik");
    let o = overlay(`<div class="big">📡</div><h2>Even verbinden…</h2>`);
    try {
      S.code = await SAMEN.host.open(S.code, samenCb); save();
      o.querySelector(".card").innerHTML = `<h2>Samen spel gestart!</h2>
        <p>Laat de anderen de QR-code op de fles scannen, op "Meedoen met code" tikken en dit invullen:</p>
        <p class="code">${SAMEN.host.code}</p><p><b>Wie doen er mee?</b><br><span id="wie"></span></p>
        <button class="btn">Klaar</button><button class="link">Stoppen met samen spelen</button>`;
      o.querySelector(".link").onclick = () => { SAMEN.host.sluit(); S.code = ""; save(); o.remove(); samenTekst(); };
    } catch {
      o.querySelector(".card").innerHTML = `<div class="big">📡</div><h2>Dat lukt nu niet</h2><p>Controleer je internet en probeer het nog eens. Alleen spelen kan gewoon.</p><button class="btn">Oké</button>`;
    }
    o.querySelector(".btn").onclick = () => o.remove();
    samenTekst();
  }

  function map() {
    const left = 3 - S.won;
    const $ = show(`<section class="screen map"><div class="map-r">
      <h2>${left === 0 ? "De fles is vol!" : left === 3 ? "Vul de fles" : `Nog ${left} te gaan`}</h2>
      ${GAMES.map((g, i) => `<button class="level ${i < S.won ? "done" : ""}" data-i="${i}" ${i > S.won && !test ? "disabled" : ""}>
        <b>${i + 1}. ${g.naam}</b><span>${i < S.won ? "Gehaald ✓" : i > S.won && !test ? "🔒 Nog op slot" : g.sub}</span></button>`).join("")}
      ${left === 0 ? `<button class="btn" id="fin">Naar de cadeaus</button>` : ""}<button class="btn klein" id="samen"></button><button class="btn klein alt" id="mee">Meedoen met code</button></div></section>`);
    liedAan();
    bottle($("section"), S.won / 3);
    app.querySelectorAll(".level").forEach((b) => (b.onclick = () => intro(+b.dataset.i)));
    if (left === 0) $("#fin").onclick = finale;
    $("#samen").onclick = samen; $("#mee").onclick = meedoen; samenTekst();
  }

  function overlay(html) {
    const o = document.createElement("div");
    o.className = "overlay";
    o.innerHTML = `<div class="card">${html}</div>`;
    app.append(o);
    return o;
  }

  // Elke verloren poging maakt een spel een stap makkelijker.
  const HULP = [0, .2, .4, .6, .8, 1];
  const hulp = (g) => HULP[Math.min(S.lost[g.id] || 0, HULP.length - 1)];
  function bindStart(o, i) {
    o.querySelector("[data-go]").onclick = () => play(i);
    o.querySelector("[data-back]").onclick = map;
  }

  function intro(i) {
    const g = GAMES[i];
    show("");
    bindStart(overlay(`<div class="big">${g.icoon}</div><h2>${g.naam}</h2>
      <p class="doel">Doel: ${g.doel[0].toLowerCase() + g.doel.slice(1)}</p>
      <ul>${g.uitleg.map(([a, b]) => `<li><i>${a}</i><span>${b}</span></li>`).join("")}</ul>
      <button class="btn" data-go>Start</button><button class="link" data-back>Terug</button>`), i);
    liedAan();
  }

  function play(i) {
    const g = GAMES[i];
    zwijg(); document.getElementById("strooi")?.remove();
    const $ = show(`<section class="game"><div class="hud"><span></span><span></span></div><div class="stage"></div></section>`);
    const [l, r] = app.querySelectorAll(".hud span");
    let over = false;
    const end = (won, reden) => {
      if (over) return;
      over = true; speelt = null;
      sfx(won ? "win" : "lose"); strooi(won); if (won) sfx("bel");
      if (won) S.won = Math.max(S.won, i + 1);
      else S.lost[g.id] = (S.lost[g.id] || 0) + 1;
      save();
      setTimeout(() => {
        SAMEN.host.uitslag(g.id, won, won && S.won === 3); SAMEN.host.spel(null);
        running?.stop(); running = null;
        if (won) {
          const [titel, tekst] = MELDINGEN.gewonnen[g.id];
          const o = overlay(`<div class="big">${g.icoon}</div><h2>${titel}</h2><p>${tekst}</p>
            <button class="btn">${i === 2 && S.won === 3 ? "Naar de cadeaus" : "Verder"}</button>`);
          o.querySelector(".btn").onclick = i === 2 && S.won === 3 ? finale : map;
        } else {
          const keer = S.lost[g.id] - 1, om = (rij) => rij[keer % rij.length];
          const [titel, tekst] = om(MELDINGEN.verloren[reden]);
          bindStart(overlay(`${KERST.JP}<h2>${titel}</h2><p>${tekst}</p>
            <p class="doel">${om(MELDINGEN.jp[g.id])}</p>
            <button class="btn" data-go>Nog een keer</button><button class="link" data-back>Terug</button>`), i);
        }
        liedAan();
        queueMicrotask(() => kerstman(won ? g.id : reden));
      }, g.id === "moestuin" ? 1500 : 900);
    };
    sfx("start");
    speelt = g; SAMEN.host.spel(g.id);
    running = window.current = window.SPELLEN[g.id]($(".stage"), {
      hulp: hulp(g), sfx, jpRoep,
      eersteKeerJP: () => { if (S.jp) return false; S.jp = true; save(); return true; },
      melding: (html, knop, verder) => {
        const m = overlay(`${html}<button class="btn">${knop}</button>`);
        m.querySelector(".btn").onclick = () => { sfx("klik"); m.remove(); verder(); };
      },
      win: () => end(true), lose: (reden) => end(false, reden),
      hud: (a, b) => { if (l.textContent !== a) l.textContent = a; if (r.textContent !== b) r.textContent = b; SAMEN.host.stand(`${a}  ${b}`); },
    });
  }

  function finale() {
    const $ = show(`<section class="screen center"><h1></h1><p></p><button class="btn">Speel nog eens</button>
      <div class="confetti" aria-hidden="true"></div></section>`);
    bottle($("section"), 1);
    $("h1").textContent = window.SLOT.titel;
    $("p").textContent = window.SLOT.tekst;
    const em = ["🎄", "🍼", "🎁", "🍺", "⭐", "👶", "🎅", "❄️"];
    $(".confetti").innerHTML = Array.from({ length: 26 }, (_, k) =>
      `<i style="left:${Math.random() * 96}%;animation-duration:${4 + Math.random() * 4}s;animation-delay:${-Math.random() * 8}s">${em[k % em.length]}</i>`).join("");
    $(".btn").onclick = map;
    liedAan();
    sfx("win"); strooi(true);
    queueMicrotask(() => kerstman("slot"));
  }

  // Na herladen de anderen weer laten aanhaken
  if (S.code) SAMEN.host.open(S.code, samenCb).then((c) => { S.code = c; save(); samenTekst(); }).catch(() => {});
  if (test || S.won) map(); else start();
})();
