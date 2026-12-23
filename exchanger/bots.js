// Los cinco bots de Exchanger y su animación. Cuenta lo que pasó en esa decisión: no es un adorno en bucle.
//   Scanner lee la vela -> Analyzer saca la señal -> Risk Manager la deja pasar o la frena
//   -> Executor viaja hasta la vela y pone la marca -> Recorder lo apunta.
window.bots = (() => {
  const COLOR = { b: "#dfe8ea", s: "#9fb4b9", k: "#06222a", y: "#f2a900", r: "#ff5a4c", w: "#ffffff" };
  const CUERPO = [ // 18 x 16. Un punto es transparente
    "........y.........",
    "........s.........",
    "...bbbbbbbbbbb....",
    "..bkkkkkkkkkkkb...",
    "..bkkkkkkkkkkkb...",
    "..bkkkkkkkkkkkb...",
    "..bkkkkkkkkkkkb...",
    "...bbbbbbbbbbb....",
    ".....sssssss......",
    "..bbbbbbbbbbbbb...",
    ".bb.bbbbbbbbb.bb..",
    ".b..bbbbbbbbb..b..",
    ".s..bbbbbbbbb..s..",
    "....sssssssss.....",
    "....bb.....bb.....",
    "...bbb.....bbb....",
  ];
  const ojos = [[4, 5, "yy"], [4, 6, "yy"], [11, 5, "yy"], [11, 6, "yy"]];
  // Lo que distingue a cada uno: [columna, fila, píxeles]
  const EXTRA = {
    Scanner: [[6, 3, "yyyyy"], [5, 4, "yywwwyy"], [5, 5, "yywkwyy"], [6, 6, "yyyyy"], [7, 11, "yyy"]], // un solo ojo, como una lente
    Analyzer: [...ojos, [5, 12, "y.y.y.y"], [7, 11, "y.y.y"], [9, 10, "y.y"]],                       // un gráfico en el pecho
    Risk: [...ojos, [4, 1, "rrrrrrrrr"], [3, 2, "rrrrrrrrrrr"], [8, 0, "r"], [12, 9, "rrrrrr"], [12, 10, "rwwwwr"], [12, 11, "rwwwwr"], [13, 12, "rwwr"], [14, 13, "rr"]], // casco y escudo
    Executor: [...ojos, [8, 9, "yy"], [7, 10, "yy"], [6, 11, "yyyyy"], [8, 12, "yy"], [7, 13, "yy"]], // un rayo
    Recorder: [...ojos, [11, 9, "wwwwwww"], [11, 10, "wkkkkkw"], [11, 11, "wwwwwww"], [11, 12, "wkkkwww"], [11, 13, "wwwwwww"]], // un cuaderno
  };
  const NOMBRES = { Scanner: "Scanner", Analyzer: "Analyzer", Risk: "Risk", Executor: "Executor", Recorder: "Recorder" };

  function dibujo(quien) {
    const filas = CUERPO.map((f) => [...f]);
    for (const [x, y, trozo] of EXTRA[quien]) [...trozo].forEach((c, n) => { if (c !== ".") filas[y][x + n] = c; });
    const trazos = {};
    filas.forEach((fila, y) => fila.forEach((c, x) => { if (c !== ".") trazos[c] = `${trazos[c] ?? ""}M${x} ${y}h1v1h-1z`; }));
    return `<svg class="bot" viewBox="0 0 18 16" aria-hidden="true">${Object.entries(trazos).map(([c, d]) => `<path fill="${COLOR[c]}" d="${d}"/>`).join("")}</svg>`;
  }

  const tira = document.getElementById("bots"), mesa = document.getElementById("mesa");
  tira.innerHTML = Object.keys(EXTRA).map((q) => `<li data-bot="${q}">${dibujo(q)}<span>${NOMBRES[q]}</span></li>`).join("");
  const escena = document.createElement("div"); // por encima de la mesa, para lo que viaja
  escena.className = "escena";
  mesa.append(escena);

  const reducido = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const recordado = (() => { try { return localStorage.getItem("7c-animar"); } catch { return null; } })();
  let activo = recordado ? recordado === "si" : !reducido;
  let turno = 0;        // cada animación tiene el suyo; si cambia, la anterior se abandona
  let vivas = [];
  let ritmo = 1;        // 1 es la velocidad lenta; menos de 1, más deprisa

  const bot = (q) => tira.querySelector(`[data-bot="${q}"] .bot`);
  function centro(elemento) { // en coordenadas de la mesa
    const r = elemento.getBoundingClientRect(), m = mesa.getBoundingClientRect();
    return { x: r.left - m.left + mesa.scrollLeft + r.width / 2, y: r.top - m.top + mesa.scrollTop + r.height / 2 };
  }
  function mover(elemento, fotogramas, ms, opciones = {}) {
    const a = elemento.animate(fotogramas, { duration: ms * ritmo, easing: "ease-in-out", fill: "forwards", ...opciones });
    vivas.push(a);
    return a.finished;
  }
  const salto = (q) => mover(bot(q), [{ transform: "none" }, { transform: "translateY(-28%)" }, { transform: "none" }], 260, { fill: "none", easing: "ease-out" });
  const en = (p) => `translate(${p.x}px, ${p.y}px) translate(-50%, -50%)`;

  function cancelar() {
    turno++;
    vivas.forEach((a) => a.cancel());
    vivas = [];
    escena.replaceChildren();
    tira.querySelectorAll(".fuera, .freno").forEach((e) => e.classList.remove("fuera", "freno"));
  }

  // d: la decisión. vela(): dónde está su vela, en la pantalla. alLlegar(): el Executor ha puesto la marca.
  async function contar(d, vela, alLlegar, aRitmo = 1) {
    cancelar();
    ritmo = aRitmo;
    const mio = turno, sigo = () => mio === turno;
    try {
      const ficha = document.createElement("div");
      ficha.className = "ficha-dato";
      escena.append(ficha);
      const encima = (q) => { const c = centro(bot(q)); return { x: c.x, y: c.y - bot(q).getBoundingClientRect().height * 0.72 }; };
      const pasar = (de, a) => mover(ficha, [{ transform: en(encima(de)) }, { transform: en(encima(a)) }], 270);

      ficha.style.transform = en(encima("Scanner"));
      await salto("Scanner");
      await pasar("Scanner", "Analyzer");
      ficha.classList.add(d.lado === "buy" ? "compra" : "venta");
      await salto("Analyzer");
      await pasar("Analyzer", "Risk");

      if (!d.ok) { // la frena: la ficha no pasa de aquí
        ficha.className = "ficha-dato no";
        tira.querySelector('[data-bot="Risk"]').classList.add("freno");
        const p = encima("Risk"), a = (dx) => ({ transform: en({ x: p.x + dx, y: p.y }) });
        await mover(ficha, [a(0), a(-7), a(7), a(-5), a(5), a(0)], 380);
        await mover(ficha, [{ ...a(0), opacity: 1 }, { transform: en({ x: p.x, y: p.y + 26 }), opacity: 0 }], 220);
      } else {
        await salto("Risk");
        await pasar("Risk", "Executor");
        ficha.style.visibility = "hidden";
        const original = bot("Executor"), viajero = original.cloneNode(true), casa = centro(original), destino = vela(), m = mesa.getBoundingClientRect();
        const alli = { x: destino.x - m.left + mesa.scrollLeft, y: destino.y - m.top + mesa.scrollTop };
        viajero.style.width = `${original.getBoundingClientRect().width}px`;
        escena.append(viajero);
        original.classList.add("fuera");
        await mover(viajero, [{ transform: en(casa) }, { transform: `${en(alli)} scale(.8)` }], 420);
        if (!sigo()) return;
        alLlegar();
        await mover(viajero, [{ transform: `${en(alli)} scale(.8)` }, { transform: `${en(alli)} scale(.95)` }, { transform: `${en(alli)} scale(.8)` }], 260);
        await mover(viajero, [{ transform: `${en(alli)} scale(.8)` }, { transform: en(casa) }], 360);
        original.classList.remove("fuera");
        viajero.remove();
        ficha.style.visibility = "";
        await pasar("Executor", "Recorder");
      }
      await salto("Recorder"); // también se apunta lo que se descarta
    } catch { /* cancelada a medias: cancelar() ya lo ha dejado limpio */ }
    if (sigo()) cancelar();
  }

  return {
    contar, cancelar,
    puede: () => activo && tira.offsetParent !== null && !document.hidden,
    activo: () => activo,
    alternar() {
      activo = !activo;
      try { localStorage.setItem("7c-animar", activo ? "si" : "no"); } catch { /* no se recuerda */ }
      if (!activo) cancelar();
    },
    // En una vela sin señal solo trabajan el Scanner y el Analyzer
    trabajando: (si) => tira.classList.toggle("trabajando", si && activo),
  };
})();
