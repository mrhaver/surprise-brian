// Kerstversiering: mutsen in de spellen, sneeuw en lampjes in de menu's.
window.KERST = (() => {
  // Kerstmuts op canvas; (x, y) is het midden van de witte rand, b de breedte daarvan
  function muts(c, x, y, b, schuin = -.12) {
    c.save(); c.translate(x, y); c.rotate(schuin); c.scale(b / 40, b / 40);
    c.fillStyle = "#d3202f"; c.beginPath(); c.moveTo(-17, 0); c.quadraticCurveTo(-10, -27, 8, -28); c.quadraticCurveTo(24, -27, 26, -10); c.quadraticCurveTo(17, -17, 13, -13); c.lineTo(17, 0); c.closePath(); c.fill();
    c.fillStyle = "#fff"; c.beginPath(); c.roundRect(-21, -5, 42, 10, 5); c.fill();
    c.beginPath(); c.arc(26, -8, 6, 0, 7); c.fill();
    c.restore();
  }
  const KLEUR = ["#e23b3b", "#f2b01f", "#4fb56a", "#5aa9e6"];
  // Lampjes langs een lijn op canvas
  function lampjes(c, y, w, n) {
    const t = Math.floor(performance.now() / 450);
    for (let i = 0; i < n; i++) {
      c.globalAlpha = (i + t) % 2 ? 1 : .55; c.fillStyle = KLEUR[i % 4];
      c.beginPath(); c.ellipse((i + .5) * w / n, y, 4, 6, 0, 0, 7); c.fill();
    }
    c.globalAlpha = 1;
  }
  const el = document.createElement("div");
  el.id = "kerst"; el.setAttribute("aria-hidden", "true");
  el.innerHTML = `<div class="slinger">${Array.from({ length: 13 }, (_, i) => `<i style="background:${KLEUR[i % 4]};margin-top:${[4, 10, 13, 10][i % 4]}px;animation-delay:${(i % 2) * -.9}s"></i>`).join("")}</div>` +
    Array.from({ length: 34 }, () => { const s = 3 + Math.random() * 6, d = 7 + Math.random() * 9; return `<b style="left:${Math.random() * 100}%;width:${s}px;height:${s}px;opacity:${.35 + Math.random() * .5};animation-duration:${d}s;animation-delay:${-Math.random() * d}s"></b>`; }).join("");
  document.body.prepend(el);
  return { muts, lampjes, toon: (aan) => (el.className = aan ? "aan" : "") };
})();
