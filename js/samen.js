// Samen spelen: anderen pesten (en helpen) Brian live vanaf hun eigen telefoon.
// De telefoons vinden elkaar via de gratis dienst PeerJS; daarna praten ze rechtstreeks met elkaar.
window.SAMEN = (() => {
  const ID = (code) => "surprise-brian-luier-" + code;
  const MAX = 12, PEST_RUST = 5000, HELP_RUST = 20000;
  let lib;
  const laad = () => (lib ||= new Promise((ok, nee) => {
    const s = document.createElement("script");
    s.src = "js/peerjs.min.js"; s.onload = ok;
    s.onerror = () => { lib = null; nee(new Error("laden")); };
    document.head.append(s);
  }));
  const opties = () => window.PEER_OPTIES || {};
  const netjes = (n) => String(n ?? "").replace(/[\p{C}<>]/gu, "").trim().slice(0, 12);

  /* ---------- Brians telefoon ---------- */
  let peer = null, code = "", gasten = new Map(), spel = null, stand = "", laatstePest = 0, cb = {};
  const namen = () => [...gasten.values()].filter((g) => g.naam).map((g) => g.naam);
  const stuur = (c, m) => { try { if (c.open) c.send(m); } catch {} };
  const iedereen = (m) => gasten.forEach((g, c) => stuur(c, m));
  const staat = () => ({ t: "staat", spel, stand });

  function ontvang(c, m) {
    const g = gasten.get(c);
    if (!g || !m || typeof m !== "object") return;
    if (m.t === "tik") return stuur(c, { t: "tok", a: m.a, b: MUZIEK.nu() }); // klok gelijkzetten voor de muziek
    if (m.t === "hoi" && !g.naam) {
      g.naam = netjes(m.naam) || "Iemand";
      stuur(c, staat()); cb.namen?.(namen(), g.naam);
    }
    if (m.t !== "doe" || !g.naam) return;
    const nu = Date.now(), help = m.wat === "help";
    // Niet te veel tegelijk, hoeveel pestkoppen er ook zijn. Bij makkelijker pogingen zit er meer rust tussen.
    const mag = spel && (help ? nu - g.help > HELP_RUST - 500 : nu - g.pest > PEST_RUST - 500 && nu - laatstePest > (cb.rust?.() ?? 2500));
    const plek = Number.isInteger(m.plek) && m.plek >= 0 && m.plek < 12 ? m.plek : 0;
    if (mag && cb.actie(help ? "help" : "pest", g.naam, plek)) {
      if (help) g.help = nu; else g.pest = laatstePest = nu;
      stuur(c, { t: "ok", wat: help ? "help" : "pest", ms: help ? HELP_RUST : PEST_RUST });
    } else stuur(c, { t: "nee", wat: help ? "help" : "pest" });
  }

  async function open(vorige, callbacks) {
    cb = callbacks;
    if (peer) return code;
    await laad();
    for (let poging = 0; poging < 6; poging++) {
      // Na herladen eerst dezelfde code proberen, anders een nieuwe.
      const k = vorige && poging < 3 ? vorige : String(1000 + Math.floor(Math.random() * 9000));
      const p = new Peer(ID(k), opties());
      const uit = await new Promise((r) => { p.once("open", () => r("ok")); p.once("error", (e) => r(e.type || "fout")); setTimeout(() => r("tijd"), 12000); });
      if (uit === "ok") { peer = p; code = k; break; }
      p.destroy();
      if (uit !== "unavailable-id") throw new Error(uit);
      if (vorige) await new Promise((r) => setTimeout(r, 1500));
    }
    if (!peer) throw new Error("code");
    const mijn = peer;
    peer.on("error", () => {});
    peer.on("disconnected", () => setTimeout(() => { if (peer === mijn && !mijn.destroyed) mijn.reconnect(); }, 1500));
    peer.on("connection", (c) => {
      if (gasten.size >= MAX) { c.on("open", () => { stuur(c, { t: "vol" }); setTimeout(() => c.close(), 500); }); return; }
      gasten.set(c, { naam: "", pest: 0, help: 0 });
      const weg = () => { if (gasten.delete(c)) cb.namen?.(namen()); };
      c.on("data", (m) => ontvang(c, m)); c.on("close", weg); c.on("error", weg);
      c.on("iceStateChanged", (s) => { if (s === "failed" || s === "closed") weg(); });
    });
    return code;
  }
  function sluit() { iedereen({ t: "dag" }); const p = peer; peer = null; code = ""; gasten.clear(); setTimeout(() => p?.destroy(), 300); }
  let hudTimer = 0;
  const host = {
    open, sluit, namen, get code() { return code; }, get actief() { return !!peer; },
    spel(id) { if (id !== spel) { spel = id; stand = ""; iedereen(staat()); } },
    stand(t) { if (!peer || t === stand) return; stand = t; if (!hudTimer) hudTimer = setTimeout(() => { hudTimer = 0; iedereen(staat()); }, 700); },
    hoho(wat) { iedereen({ t: "hoho", wat }); }, // de kerstman praat bij Brian: overal de muziek even zacht
    uitslag(id, won, klaar) { iedereen({ t: "uitslag", won, klaar }); },
  };
  document.addEventListener("visibilitychange", () => { if (!document.hidden && peer?.disconnected && !peer.destroyed) peer.reconnect(); });

  /* ---------- Telefoon van een pestkop ---------- */
  const PADS = {
    pacman: { naam: "Poep-Man", tip: "Kies een hoek en laat daar een poepje los.", kol: 2, icoon: "💩", n: 4, help: "🧻 Gooi een wc-rol" },
    moestuin: { naam: "Moestuin-meppen", tip: "Kies een molshoop en laat een beest opduiken.", kol: 3, icoon: "🐌", n: 12, help: "🥬 Plant een krop sla" },
    keuken: { naam: "Papa's keuken", tip: "Kies waar je een vieze luier gooit.", kol: 3, icoon: "💩", n: 3, help: "😴 Gooi een speen" },
  };
  function gast(app, { sfx, terug, bewaard, bewaar, muziek, hoho }) {
    let p = null, conn = null, nu = null, dicht = false, pogingen = 0;
    const $ = (s) => app.querySelector(s);
    const scherm = (html) => { app.innerHTML = `<section class="screen center gast">${html}</section>`; };
    const stop = () => { dicht = true; clearInterval(klokTimer); try { conn?.close(); p?.destroy(); } catch {} };

    // Meet het verschil met Brians klok; de snelste van een paar rondjes is het nauwkeurigst.
    let klokTimer = 0, rondjes = [];
    function gelijkzetten(c) {
      clearInterval(klokTimer); rondjes = [];
      const tik = () => { if (c.open) c.send({ t: "tik", a: performance.now() }); };
      for (let i = 0; i < 8; i++) setTimeout(tik, i * 120);
      klokTimer = setInterval(tik, 5000);
    }
    function tok(m) {
      const nu = performance.now(), heen = nu - m.a;
      if (!(heen >= 0 && heen < 3000) || !Number.isFinite(m.b)) return;
      rondjes.push([heen, m.b + heen / 2 - Date.now()]); if (rondjes.length > 12) rondjes.shift();
      if (rondjes.length >= 5) MUZIEK.gelijk(rondjes.reduce((x, y) => (y[0] < x[0] ? y : x))[1]);
    }

    function formulier(fout) {
      stop(); dicht = false; nu = null;
      scherm(`<div class="big">😈</div><h1>Doe mee!</h1><p>Pest Brian tijdens het spelen, of help een handje. Brian start een samen spel en krijgt dan een code. Vul die hier in.</p>
        <form><label>Jouw naam<input name="naam" maxlength="12" autocomplete="off" required></label>
        <label>Code<input name="code" inputmode="numeric" pattern="[0-9]{4}" maxlength="4" autocomplete="off" required></label>
        <p class="fout" role="alert"></p><button class="btn">Meedoen</button></form><button class="link" type="button">Terug</button>`);
      $("[name=naam]").value = bewaard.naam || ""; $("[name=code]").value = bewaard.code || "";
      if (fout) $(".fout").textContent = fout;
      muziek(true);
      $(".link").onclick = () => { stop(); terug(); };
      $("form").onsubmit = (e) => {
        e.preventDefault();
        const naam = netjes($("[name=naam]").value), code = $("[name=code]").value.trim();
        if (!naam) { $(".fout").textContent = "Vul je naam in."; return; }
        Object.assign(bewaard, { naam, code }); bewaar(); pogingen = 0; sfx("klik"); verbind();
      };
    }
    async function verbind() {
      scherm(`<div class="big">📡</div><h2>Verbinden met Brian…</h2><button class="link">Stoppen</button>`);
      $(".link").onclick = () => formulier();
      const mis = (t) => { if (!dicht) formulier(t); };
      try { await laad(); } catch { return mis("Er is geen internet. Probeer het zo nog eens."); }
      if (dicht) return;
      p = new Peer(opties());
      const mijn = p, klok = setTimeout(() => { if (p === mijn && !conn?.open) mis("Verbinden lukt niet. Zet wifi of 4G even om en probeer het nog eens."); }, 15000);
      p.on("error", (e) => { if (p !== mijn || conn?.open) return; clearTimeout(klok); mis(e.type === "peer-unavailable" ? "Die code klopt niet, of Brians scherm staat uit." : "Verbinden lukt niet. Probeer het zo nog eens."); });
      p.on("open", () => {
        if (dicht || p !== mijn) return;
        conn = p.connect(ID(bewaard.code), { reliable: true });
        const c = conn;
        c.on("open", () => { clearTimeout(klok); pogingen = 0; c.send({ t: "hoi", naam: bewaard.naam }); wacht(); gelijkzetten(c); });
        c.on("data", (m) => { if (m && typeof m === "object") bericht(m); });
        const weg = () => {
          if (dicht || conn !== c) return;
          conn = null; mijn.destroy();
          if (++pogingen <= 4) setTimeout(() => { if (!dicht) verbind(); }, 1500); else mis("De verbinding met Brian is weg.");
        };
        c.on("close", weg); c.on("iceStateChanged", (s) => { if (s === "failed") weg(); });
      });
    }
    function wacht(titel, tekst) {
      nu = null;
      scherm(`<div class="big">😈</div><h2></h2><p></p><button class="link">Stoppen</button>`);
      $("h2").textContent = titel || "Je doet mee, " + bewaard.naam + "!";
      $("p").textContent = tekst || "Wacht tot Brian een spel start.";
      muziek(true);
      $(".link").onclick = () => formulier();
    }
    function pad(id) {
      const d = PADS[id]; nu = id; muziek(false);
      scherm(`<h2>${d.naam}</h2><p class="stand"></p><p>${d.tip}</p>
        <div class="pad" style="--k:${d.kol}">${Array.from({ length: d.n }, (_, i) => `<button data-p="${i}" aria-label="Plek ${i + 1}">${d.icoon}</button>`).join("")}</div>
        <p class="melding" role="status">Pesten maar!</p><button class="btn alt">${d.help}</button><button class="link">Stoppen</button>`);
      app.querySelectorAll(".pad button").forEach((b) => (b.onclick = () => doe("pest", +b.dataset.p)));
      $(".btn.alt").onclick = () => doe("help", 0);
      $(".link").onclick = () => formulier();
    }
    const knoppen = (wat) => [...app.querySelectorAll(wat === "help" ? ".btn.alt" : ".pad button")];
    function doe(wat, plek) { if (conn?.open) { conn.send({ t: "doe", wat, plek }); rust(wat, 700); } }
    function rust(wat, ms) {
      const k = knoppen(wat), id = nu;
      k.forEach((b) => { b.disabled = true; b.style.setProperty("--rust", ms + "ms"); });
      clearTimeout(rust[wat]);
      rust[wat] = setTimeout(() => { if (nu === id) k.forEach((b) => (b.disabled = false)); }, ms);
    }
    function bericht(m) {
      if (m.t === "tok") return tok(m);
      if (m.t === "staat") {
        if (PADS[m.spel]) { if (nu !== m.spel) pad(m.spel); $(".stand").textContent = String(m.stand || "").slice(0, 60); }
        else if (nu) wacht("Even pauze", "Wacht tot Brian weer een spel start.");
      } else if (m.t === "uitslag") {
        sfx(m.won ? "win" : "lose");
        wacht(m.klaar ? "Brian heeft alles gehaald!" : m.won ? "Verdorie, Brian wint!" : "Hoppa, Brian ligt eruit!", m.klaar ? "Tijd voor de cadeaus. Doe alsof je hem de hele tijd hielp." : m.won ? "De volgende keer harder pesten." : "Goed gepest! Kijk onschuldig en wacht op de volgende poging.");
      } else if (m.t === "hoho") { if (!nu) hoho(m.wat);
      } else if (m.t === "ok" && nu) {
        sfx(m.wat === "help" ? "rol" : "prot"); navigator.vibrate?.(30);
        $(".melding").textContent = m.wat === "help" ? "Wat lief van je!" : ["Hihi, raak!", "Arme Brian…", "Goed bezig!"][Math.floor(Math.random() * 3)];
        rust(m.wat, m.wat === "help" ? HELP_RUST : PEST_RUST);
      } else if (m.t === "nee" && nu) $(".melding").textContent = "Net te druk, probeer het zo weer.";
      else if (m.t === "vol") formulier("Er doen al genoeg mensen mee.");
      else if (m.t === "dag") formulier("Brian is gestopt met samen spelen.");
    }
    formulier();
    return { stop };
  }
  return { host, gast };
})();
