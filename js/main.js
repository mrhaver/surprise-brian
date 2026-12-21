(() => {
  const app = document.getElementById("app");
  const KEY = "surprise-brian";
  const GAMES = [
    { id: "pacman", naam: "Poep-Man", sub: "Pak alle melkflesjes", icoon: "🍼",
      uitleg: [["🍼", "Verzamel alle melkflesjes in het doolhof."], ["💩", "Blijf uit de buurt van de poepjes. Je hebt 3 levens."],
        ["🧻", "Pak een rol en je kunt de poepjes even zelf opruimen."], ["👆", "Veeg over het scherm om te sturen (of gebruik de pijltjes)."]],
      win: "Alle flesjes binnen, en je handen zijn nog schoon.", verlies: "Dat werd een volle luier." },
    { id: "moestuin", naam: "Moestuin-meppen", sub: "Red je groenten", icoon: "🥬",
      uitleg: [["🐌", "Tik slakken, rupsen en mollen weg voordat ze je groenten pikken."], ["👶", "Niet op de baby tikken! Dat kost ook een krop."],
        ["⏱️", "Hou het 45 seconden vol met minstens één krop sla over."]],
      win: "De oogst is gered en de baby zit onder de modder.", verlies: "De slakken hebben alles op." },
    { id: "keuken", naam: "Papa's keuken", sub: "Kook een stoofpot met bier", icoon: "🍲",
      uitleg: [["🥕", "Vang alles van het recept in je pan."], ["🧦", "Ontwijk luiers, sokken en knuffels. Drie missers en het eten is mislukt."],
        ["⏱️", "Over 50 seconden wordt de baby wakker, dan moet het klaar zijn."], ["👆", "Sleep over het scherm om de pan te bewegen (of gebruik de pijltjes)."]],
      win: "Stoofpot met een flinke scheut bier. Heerlijk.", verlies: "Dit wordt frietjes halen." },
  ];

  // Voortgang. Met ?test in het adres zijn alle spellen meteen open.
  const test = new URLSearchParams(location.search).has("test");
  let S = { won: 0, lost: {}, mute: false };
  try { S = { ...S, ...JSON.parse(localStorage.getItem(KEY)) }; } catch {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch {} };

  // Geluid
  let ac;
  const TONES = { eat: [[620, .04]], good: [[520, .07], [780, .09]], bad: [[200, .12], [130, .18]],
    win: [[523, .11], [659, .11], [784, .11], [1047, .28]], lose: [[392, .16], [330, .16], [262, .32]] };
  function sfx(name) {
    if (S.mute) return;
    try {
      ac ||= new (window.AudioContext || window.webkitAudioContext)();
      if (ac.state === "suspended") ac.resume();
      let t = ac.currentTime;
      for (const [f, d] of TONES[name]) {
        const o = ac.createOscillator(), g = ac.createGain();
        o.type = "triangle"; o.frequency.value = f;
        g.gain.setValueAtTime(.16, t); g.gain.exponentialRampToValueAtTime(.001, t + d);
        o.connect(g).connect(ac.destination); o.start(t); o.stop(t + d); t += d;
      }
    } catch {}
  }
  const mute = document.getElementById("mute");
  const showMute = () => { mute.textContent = S.mute ? "🔇" : "🔊"; mute.setAttribute("aria-label", S.mute ? "Geluid aan" : "Geluid uit"); };
  mute.onclick = () => { S.mute = !S.mute; save(); showMute(); };
  showMute();

  // Schermen
  let running = null;
  function show(html) {
    running?.stop(); running = null;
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
      <p>Handen af van die cadeautjes. Eerst even lezen, dan spelen, dan pas uitpakken.</p>
      <button class="btn">Lees het gedicht</button></section>`);
    bottle($("section"), 0);
    $(".btn").onclick = () => { sfx("good"); poem(); };
  }

  function poem() {
    const $ = show(`<section class="screen"><article class="poem"><h2>Lieve Brian,</h2></article>
      <button class="btn poem-end">Naar de spellen</button></section>`);
    for (const c of window.GEDICHT.trim().split(/\n\s*\n/)) {
      const p = document.createElement("p");
      for (const regel of c.split("\n")) {
        const s = document.createElement("span");
        s.textContent = regel; p.append(s);
      }
      $(".poem").append(p);
    }
    $(".btn").onclick = () => { sfx("good"); map(); };
  }

  function map() {
    const left = 3 - S.won;
    const $ = show(`<section class="screen map"><div class="map-r">
      <h2>${left === 0 ? "De fles is vol!" : left === 3 ? "Vul de fles" : `Nog ${left} te gaan`}</h2>
      ${GAMES.map((g, i) => `<button class="level ${i < S.won ? "done" : ""}" data-i="${i}" ${i > S.won && !test ? "disabled" : ""}>
        <b>${i + 1}. ${g.naam}</b><span>${i < S.won ? "Gehaald ✓" : i > S.won && !test ? "🔒 Nog op slot" : g.sub}</span></button>`).join("")}
      ${left === 0 ? `<button class="btn" id="fin">Naar de cadeaus</button>` : ""}
      <button class="link" id="again">Gedicht nog eens lezen</button></div></section>`);
    bottle($("section"), S.won / 3);
    app.querySelectorAll(".level").forEach((b) => (b.onclick = () => intro(+b.dataset.i)));
    $("#again").onclick = poem;
    if (left === 0) $("#fin").onclick = finale;
  }

  function overlay(html) {
    const o = document.createElement("div");
    o.className = "overlay";
    o.innerHTML = `<div class="card">${html}</div>`;
    app.append(o);
    return o;
  }

  const helpBtn = (g) => (S.lost[g.id] || 0) >= 3 ? `<button class="btn alt" data-easy>👶 Hulp van de baby</button>` : "";
  function bindStart(o, i) {
    o.querySelector("[data-go]").onclick = () => play(i, false);
    const e = o.querySelector("[data-easy]");
    if (e) e.onclick = () => play(i, true);
    o.querySelector("[data-back]").onclick = map;
  }

  function intro(i) {
    const g = GAMES[i];
    show("");
    bindStart(overlay(`<div class="big">${g.icoon}</div><h2>${g.naam}</h2>
      <ul>${g.uitleg.map(([a, b]) => `<li><i>${a}</i><span>${b}</span></li>`).join("")}</ul>
      <button class="btn" data-go>Start</button>${helpBtn(g)}<button class="link" data-back>Terug</button>`), i);
  }

  function play(i, easy) {
    const g = GAMES[i];
    const $ = show(`<section class="game"><div class="hud"><span></span><span></span></div><div class="stage"></div></section>`);
    const [l, r] = app.querySelectorAll(".hud span");
    let over = false;
    const end = (won) => {
      if (over) return;
      over = true;
      sfx(won ? "win" : "lose");
      if (won) S.won = Math.max(S.won, i + 1);
      else S.lost[g.id] = (S.lost[g.id] || 0) + 1;
      save();
      setTimeout(() => {
        running?.stop(); running = null;
        if (won) {
          const o = overlay(`<div class="big">${g.icoon}</div><h2>Gewonnen!</h2><p>${g.win}</p>
            <button class="btn">${i === 2 && S.won === 3 ? "Naar de cadeaus" : "Verder"}</button>`);
          o.querySelector(".btn").onclick = i === 2 && S.won === 3 ? finale : map;
        } else {
          bindStart(overlay(`<div class="big">🙈</div><h2>Mislukt!</h2><p>${g.verlies}</p>
            <button class="btn" data-go>Nog een keer</button>${helpBtn(g)}<button class="link" data-back>Terug</button>`), i);
        }
      }, 700);
    };
    running = window.current = window.SPELLEN[g.id]($(".stage"), {
      easy, sfx, win: () => end(true), lose: () => end(false),
      hud: (a, b) => { if (l.textContent !== a) l.textContent = a; if (r.textContent !== b) r.textContent = b; },
    });
  }

  function finale() {
    const $ = show(`<section class="screen center"><h1></h1><p></p><button class="btn">Speel nog eens</button>
      <div class="confetti" aria-hidden="true"></div></section>`);
    bottle($("section"), 1);
    $("h1").textContent = window.SLOT.titel;
    $("p").textContent = window.SLOT.tekst;
    const em = ["🍺", "🍼", "🥕", "🎁", "🍅", "👶"];
    $(".confetti").innerHTML = Array.from({ length: 26 }, (_, k) =>
      `<i style="left:${Math.random() * 96}%;animation-duration:${4 + Math.random() * 4}s;animation-delay:${-Math.random() * 8}s">${em[k % em.length]}</i>`).join("");
    $(".btn").onclick = map;
    sfx("win");
  }

  if (test || S.won) map(); else start();
})();
