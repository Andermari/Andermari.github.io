// Repite una sesión de Exchanger ya calculada. No hay lógica de trading aquí:
// las decisiones, los precios y la cuenta vienen hechos en datos.js.
(() => {
  const D = window.DEMO;
  const $ = (id) => document.getElementById(id);
  const TOTAL = D.velas.length;
  const APERTURA = D.velas[0][1];
  const COLOR = { sube: "#ffffff", baja: "#7fa3ab", compra: "#f2a900", venta: "#ff7466", eje: "#b9c8cb", rejilla: "#23505b" };

  const numero = (n, dec = 0) => new Intl.NumberFormat("es-ES", { minimumFractionDigits: dec, maximumFractionDigits: dec, useGrouping: "always" }).format(n);
  const dinero = (n, dec = 0) => `${numero(n, dec)}\u00a0$`;
  // Exchanger añade a algunos motivos una coletilla técnica tras el punto y coma
  const motivo = (d) => `${d.motivo.split(";")[0]}.`;
  const signo = (n, dec = 2) => (n > 0 ? "+" : "") + numero(n, dec);
  const formato = (opciones) => new Intl.DateTimeFormat("es-ES", { timeZone: "UTC", ...opciones });
  const conHora = formato({ day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" });
  const diaLargo = formato({ day: "numeric", month: "long", year: "numeric" });
  const diaCorto = formato({ day: "numeric", month: "short" });
  const fecha = (i, f = conHora) => f.format(new Date(D.velas[i][0] * 1000));

  let e = D.estrategias[0]; // estrategia elegida
  let i = 0;                // vela actual
  let reloj = 0;            // requestAnimationFrame en marcha, o 0
  let previo = 0;
  let resto = 0;

  // La posición abierta en la vela n: la última compra aprobada sin venta posterior
  function posicion(n) {
    let abierta = null;
    for (const d of e.diario) {
      if (d.i > n) break;
      if (d.ok) abierta = d.lado === "buy" ? d : null;
    }
    return abierta;
  }

  /* ---------- Bots ---------- */
  let pendiente = null;       // decisión cuya marca aún no se ha dibujado
  let puntoDe = () => null;   // dónde cae la vela n dentro del lienzo; lo fija dibujar()

  async function contarDecision(d) {
    pendiente = d.ok ? d : null;
    dibujar();
    await window.bots.contar(d, () => {
      const p = puntoDe(d), r = lienzo.getBoundingClientRect();
      return { x: r.left + p.x, y: r.top + p.y };
    }, () => { pendiente = null; dibujar(); avisar(d); }, Number($("velocidad").value) > 4 ? 0.6 : 1);
  }
  function soltarBots() {
    window.bots.cancelar();
    pendiente = null;
  }

  /* ---------- Gráfico ---------- */
  const lienzo = $("grafico");
  const ctx = lienzo.getContext("2d");

  function dibujar() {
    const ancho = lienzo.clientWidth, alto = lienzo.clientHeight, densidad = window.devicePixelRatio || 1;
    if (lienzo.width !== Math.round(ancho * densidad) || lienzo.height !== Math.round(alto * densidad)) {
      lienzo.width = Math.round(ancho * densidad);
      lienzo.height = Math.round(alto * densidad);
    }
    ctx.setTransform(densidad, 0, 0, densidad, 0, 0);
    ctx.clearRect(0, 0, ancho, alto);
    ctx.font = '16px "Zilla Slab", serif';

    const margen = 66, pie = 28;
    const caben = Math.max(40, Math.floor((ancho - margen) / 9));
    const primera = Math.max(0, i - caben + 1);
    const visibles = D.velas.slice(primera, i + 1);
    let min = Math.min(...visibles.map((v) => v[3])), max = Math.max(...visibles.map((v) => v[2]));
    const abierta = posicion(i);
    if (abierta) { min = Math.min(min, abierta.precio); max = Math.max(max, abierta.precio); }
    const aire = (max - min) * 0.12 || 1;
    min -= aire; max += aire;
    const paso = (ancho - margen) / caben;
    const X = (n) => (n - primera + 0.5) * paso;
    const Y = (p) => (max - p) / (max - min) * (alto - pie);

    puntoDe = (d) => ({ x: X(d.i), y: d.lado === "buy" ? Y(D.velas[d.i][3]) + 30 : Y(D.velas[d.i][2]) - 30 });

    // Rejilla y precios
    const bruto = (max - min) / 5, base = 10 ** Math.floor(Math.log10(bruto));
    const salto = [1, 2, 5, 10].map((k) => k * base).find((s) => s >= bruto);
    ctx.textBaseline = "middle";
    for (let p = Math.ceil(min / salto) * salto; p < max; p += salto) {
      ctx.fillStyle = COLOR.rejilla;
      ctx.fillRect(0, Math.round(Y(p)), ancho - margen, 1);
      ctx.fillStyle = COLOR.eje;
      ctx.fillText(numero(p), ancho - margen + 8, Y(p));
    }
    // Días
    ctx.textBaseline = "alphabetic";
    let ultimo = -100;
    for (let n = primera; n <= i; n++) {
      if (D.velas[n][0] % 86400 !== 0 || X(n) - ultimo < 80 || X(n) > ancho - margen - 40) continue;
      ultimo = X(n);
      ctx.fillStyle = COLOR.eje;
      ctx.fillText(fecha(n, diaCorto), X(n), alto - 6);
    }
    // Velas
    const cuerpo = Math.max(2, Math.floor(paso * 0.66));
    for (let n = primera; n <= i; n++) {
      const [, a, x, b, c] = D.velas[n];
      ctx.fillStyle = c >= a ? COLOR.sube : COLOR.baja;
      ctx.fillRect(Math.round(X(n)) - 0.5, Y(x), 1, Math.max(1, Y(b) - Y(x)));
      ctx.fillRect(Math.round(X(n) - cuerpo / 2), Y(Math.max(a, c)), cuerpo, Math.max(1.5, Math.abs(Y(a) - Y(c))));
    }
    // Precio de entrada
    if (abierta) {
      ctx.strokeStyle = COLOR.compra; ctx.lineWidth = 2; ctx.setLineDash([7, 5]);
      ctx.beginPath(); ctx.moveTo(Math.max(0, X(abierta.i)), Y(abierta.precio)); ctx.lineTo(ancho - margen, Y(abierta.precio)); ctx.stroke();
      ctx.setLineDash([]);
    }
    // Compras y ventas
    for (const d of e.diario) {
      if (!d.ok || d.i < primera || d.i > i || d === pendiente) continue; // la marca pendiente la pone el Executor al llegar
      const compra = d.lado === "buy", v = D.velas[d.i];
      const y = compra ? Y(v[3]) + 8 : Y(v[2]) - 8, s = compra ? 1 : -1;
      ctx.fillStyle = compra ? COLOR.compra : COLOR.venta;
      ctx.beginPath(); ctx.moveTo(X(d.i), y); ctx.lineTo(X(d.i) - 8, y + 13 * s); ctx.lineTo(X(d.i) + 8, y + 13 * s); ctx.fill();
    }
  }

  /* ---------- Textos ---------- */
  function pintarAgentes(hoy) {
    const v = D.velas[i], hubo = hoy.length > 0, orden = hoy.find((d) => d.ok);
    const agentes = [
      ["Scanner", "Lee la vela", `Vela ${numero(i + 1)} de ${numero(TOTAL)}. Cierre: ${dinero(v[4])}.`, false],
      ["Analyzer", "Busca señales", hubo ? hoy.map(motivo).join(" ") : "Sin señal.", hubo],
      ["Risk Manager", "Pone los límites", hubo ? hoy.map((d) => `${d.ok ? "Aprobada" : "Descartada"}: ${d.riesgo}.`).join(" ") : "Nada que revisar.", hubo],
      ["Executor", "Da la orden", orden ? `${orden.lado === "buy" ? "Compra" : "Vende"} ${numero(orden.cant, 5)} BTC a ${dinero(orden.precio)}.` : "Sin órdenes.", Boolean(orden)],
      ["Recorder", "Lo apunta todo", `Cuenta: ${dinero(e.equity[i], 2)}.`, Boolean(orden)],
    ];
    $("agentes").replaceChildren(...agentes.map(([nombre, papel, dice, activo]) => {
      const li = document.createElement("li");
      li.className = activo ? "activo" : "";
      const cabeza = document.createElement("div"), fuerte = document.createElement("strong"), em = document.createElement("em"), p = document.createElement("p");
      fuerte.textContent = nombre; em.textContent = papel; p.textContent = dice;
      cabeza.append(fuerte, em); li.append(cabeza, p);
      return li;
    }));
  }

  // Pica cuenta lo que pasa. Aquí se elige la situación; las frases están en frases.js
  function comentar(hoy, cierres, abierta) {
    const orden = hoy.find((d) => d.ok);
    let clave, datos = {};
    if (i >= TOTAL - 1) {
      const saldo = e.equity[i] - D.capital;
      clave = !e.diario.length ? "finSinOperar" : saldo < 0 ? "finPerdiendo" : "finGanando";
      datos = { saldo: dinero(Math.abs(saldo)), operaciones: numero(cierres.length) };
    } else if (orden?.lado === "buy") {
      clave = "compra"; datos = { importe: dinero(orden.cant * orden.precio) };
    } else if (orden) {
      clave = orden.pnl > 0 ? "ventaGanando" : "ventaPerdiendo"; datos = { importe: dinero(Math.abs(orden.pnl), 2) };
    } else if (hoy.length) {
      clave = hoy[0].lado === "sell" ? "frenaVenta" : "frenaCompra";
    } else if (abierta) {
      clave = D.velas[i][4] >= abierta.precio ? "dentroGanando" : "dentroPerdiendo"; datos = { precio: dinero(abierta.precio) };
    } else {
      clave = "esperando";
    }
    $("comentario").textContent = window.guia.decir(window.FRASES.comentario[clave], datos);
  }

  let apuntadas = -1;
  function pintarDiario(pasadas) {
    if (apuntadas === pasadas.length) return; // no rehacer la lista en cada vela
    apuntadas = pasadas.length;
    const filas = pasadas.slice().reverse().map((d) => {
      const li = document.createElement("li");
      const celda = (clase, texto) => { const s = document.createElement("span"); s.className = clase; s.textContent = texto; li.append(s); };
      celda("fecha", fecha(d.i));
      celda(d.ok ? "que" : "que no", d.ok ? (d.lado === "buy" ? "Compra" : "Venta") : "Descartada");
      celda("motivo", d.ok ? motivo(d) : `${motivo(d)} ${d.riesgo}.`);
      celda("cuanto", d.pnl === undefined ? "" : `${signo(d.pnl)}\u00a0$`);
      return li;
    });
    if (!filas.length) {
      const li = document.createElement("li"), s = document.createElement("span");
      s.className = "vacio";
      s.textContent = e.diario.length ? "Todavía no ha habido ninguna señal." : "Esta estrategia no ha dado ni una señal: espera huecos entre velas, y Bitcoin cotiza sin parar.";
      li.style.display = "block"; li.append(s); filas.push(li);
    }
    $("diario").replaceChildren(...filas);
  }

  function cifra(id, valor, detalle) {
    const pequeno = document.createElement("small");
    pequeno.textContent = detalle;
    $(id).replaceChildren(valor, pequeno);
  }

  function pintar() {
    const pasadas = e.diario.filter((d) => d.i <= i), cierres = pasadas.filter((d) => d.pnl !== undefined);
    const cierre = D.velas[i][4], cuenta = e.equity[i], btc = D.capital * cierre / APERTURA, abierta = posicion(i);
    const variacion = (n) => `${signo((n / D.capital - 1) * 100)} %`;
    cifra("c-cuenta", dinero(cuenta), variacion(cuenta));
    cifra("c-btc", dinero(btc), variacion(btc));
    cifra("c-posicion", abierta ? `${numero(abierta.cant, 4)} BTC` : "Fuera", abierta ? `Entró a ${dinero(abierta.precio)}` : "Todo en efectivo");
    cifra("c-cierres", numero(cierres.length), `${numero(cierres.filter((d) => d.pnl > 0).length)} con ganancia`);
    $("fecha").textContent = `${fecha(i)} UTC`;
    $("vela").value = i;
    $("vela").setAttribute("aria-valuetext", `Vela ${i + 1} de ${TOTAL}, ${fecha(i)}`);
    $("siguiente").disabled = !e.diario.some((d) => d.i > i);
    const hoy = pasadas.filter((d) => d.i === i);
    pintarAgentes(hoy);
    comentar(hoy, cierres, abierta);
    pintarDiario(pasadas);
    dibujar();
  }

  /* ---------- Vibración: un toque al comprar y otro distinto al vender ---------- */
  // Solo en móviles que la permiten (Android). Safari en iPhone no la ofrece a las webs.
  const puedeVibrar = "vibrate" in navigator && matchMedia("(pointer: coarse)").matches;
  const recordado = (() => { try { return localStorage.getItem("7c-vibrar"); } catch { return null; } })();
  let vibra = puedeVibrar && (recordado ? recordado === "si" : !matchMedia("(prefers-reduced-motion: reduce)").matches);

  function avisar(d) {
    if (vibra && d?.ok) navigator.vibrate(d.lado === "buy" ? 40 : d.pnl > 0 ? [35, 60, 35] : 140);
  }
  function pintarVibrar() {
    $("vibrar").textContent = vibra ? "Vibración: sí" : "Vibración: no";
    $("vibrar").setAttribute("aria-pressed", vibra);
  }

  /* ---------- Pantalla completa ---------- */
  // Si el navegador no la permite (iPhone), la mesa ocupa toda la ventana con CSS.
  const mesa = $("mesa");
  function pintarCompleta(si) {
    mesa.classList.toggle("completa", si);
    document.documentElement.classList.toggle("sin-scroll", si);
    $("completa").textContent = si ? "Salir" : "Pantalla completa";
    dibujar();
  }
  async function alternarCompleta() {
    if (document.fullscreenElement) return document.exitFullscreen();
    if (mesa.classList.contains("completa")) return pintarCompleta(false);
    pintarCompleta(true);
    try { await mesa.requestFullscreen({ navigationUI: "hide" }); } catch { /* se queda la versión con CSS */ }
  }
  document.addEventListener("fullscreenchange", () => pintarCompleta(Boolean(document.fullscreenElement)));
  addEventListener("keydown", (ev) => { if (ev.key === "Escape" && !document.fullscreenElement && mesa.classList.contains("completa")) pintarCompleta(false); });

  /* ---------- Reproducción ---------- */
  function pintarAnimar() {
    $("animar").textContent = window.bots.activo() ? "Animación: sí" : "Animación: no";
    $("animar").setAttribute("aria-pressed", window.bots.activo());
  }

  function parar() {
    window.bots.trabajando(false);
    cancelAnimationFrame(reloj);
    reloj = 0;
    $("play").textContent = i >= TOTAL - 1 ? "Repetir" : "Reproducir";
  }
  function cuadro(ahora) {
    resto += Math.min(0.25, Math.max(0, ahora - previo) / 1000) * Number($("velocidad").value);
    previo = ahora;
    const avanza = Math.floor(resto);
    if (avanza) {
      resto -= avanza;
      const antes = i, hasta = Math.min(TOTAL - 1, i + avanza), d = e.diario.find((x) => x.i > antes && x.i <= hasta);
      // Al llegar a una decisión, el tiempo se para mientras los bots la cuentan. A velocidad rápida
      // no: se acumularían y la animación iría por detrás de los datos.
      if (d && window.bots.puede() && Number($("velocidad").value) < 60) {
        i = d.i;
        pendiente = d.ok ? d : null;
        pintar();
        window.bots.trabajando(false);
        const mia = (reloj = -1 - Math.random()); // sigue «en marcha», pero sin cuadros
        contarDecision(d).then(() => { if (reloj === mia) seguir(); });
        return;
      }
      i = hasta;
      pintar();
      avisar(e.diario.filter((x) => x.ok && x.i > antes && x.i <= i).at(-1));
    }
    if (i >= TOTAL - 1) return parar();
    reloj = requestAnimationFrame(cuadro);
  }
  function seguir() {
    if (i >= TOTAL - 1) return parar();
    previo = performance.now(); resto = 0;
    window.bots.trabajando(true);
    reloj = requestAnimationFrame(cuadro);
  }
  function arrancar() {
    if (i >= TOTAL - 1) i = 0;
    $("play").textContent = "Pausar";
    seguir();
  }

  // La ficha de la estrategia: los textos y el dibujo están en estrategias.js
  function pintarFicha() {
    const f = window.ESTRATEGIAS[e.clave], m = e.m;
    $("ficha-nombre").textContent = e.nombre;
    $("resumen").textContent = f.idea;
    $("esquema").innerHTML = f.dibujo;
    $("esquema-pie").textContent = f.pie;
    const aqui = m.closed_trades
      ? `Pierde un ${numero(Math.abs(m.return_pct), 2)}\u00a0%. Cierra ${numero(m.closed_trades)} operaciones y gana en el ${numero(m.win_rate_pct)}\u00a0%.`
      : "No opera ni una vez: en Bitcoin apenas hay huecos.";
    $("ficha-datos").replaceChildren(...[["Compra cuando", f.compra], ["Vende cuando", f.vende], ["Le va bien", f.bien], ["Se equivoca", f.mal], ["En esta demo", aqui]].map(([nombre, texto]) => {
      const div = document.createElement("div"), dt = document.createElement("dt"), dd = document.createElement("dd");
      dt.textContent = nombre; dd.textContent = texto; div.append(dt, dd);
      return div;
    }));
  }

  function elegir(nueva) {
    soltarBots();
    e = nueva;
    apuntadas = -1;
    $("cual").value = e.clave;
    document.querySelectorAll("#estrategias button").forEach((b, n) => b.setAttribute("aria-pressed", D.estrategias[n] === e));
    document.querySelectorAll("#tabla tr").forEach((f) => f.classList.toggle("elegida", f.dataset.clave === e.clave));
    pintarFicha();
    pintar();
  }

  /* ---------- Montaje ---------- */
  $("estrategias").append(...D.estrategias.map((s) => {
    const b = document.createElement("button");
    b.type = "button"; b.textContent = s.nombre;
    b.addEventListener("click", () => elegir(s));
    return b;
  }));
  $("cual").append(...D.estrategias.map((s) => new Option(s.nombre, s.clave)));
  $("cual").addEventListener("change", (ev) => elegir(D.estrategias.find((s) => s.clave === ev.target.value)));
  $("completa").addEventListener("click", alternarCompleta);
  $("vibrar").hidden = !puedeVibrar;
  $("vibrar").addEventListener("click", () => {
    vibra = !vibra;
    try { localStorage.setItem("7c-vibrar", vibra ? "si" : "no"); } catch { /* no se recuerda */ }
    if (vibra) navigator.vibrate(40);
    pintarVibrar();
  });
  pintarVibrar();
  $("animar").addEventListener("click", () => { window.bots.alternar(); if (!window.bots.activo()) { pendiente = null; dibujar(); } else if (reloj) window.bots.trabajando(true); pintarAnimar(); });
  pintarAnimar();
  $("tabla").append(...D.estrategias.slice().sort((a, b) => b.m.return_pct - a.m.return_pct).map((s) => {
    const fila = document.createElement("tr"), sin = s.m.closed_trades === 0;
    fila.dataset.clave = s.clave;
    const nombre = document.createElement("th");
    nombre.scope = "row"; nombre.textContent = s.nombre;
    fila.append(nombre, ...[
      sin ? "No operó" : `${signo(s.m.return_pct)} %`, sin ? "" : `${numero(s.m.max_drawdown_pct, 2)} %`, numero(s.m.closed_trades),
      sin ? "" : `${numero(s.m.win_rate_pct)} %`, `${numero(s.m.exposure_pct, 1)} %`,
    ].map((t) => { const td = document.createElement("td"); td.textContent = t; return td; }));
    return fila;
  }));
  $("hold").textContent = `${numero(Math.abs(D.estrategias[0].m.buy_hold_pct))}\u00a0%`;
  $("desde").textContent = fecha(0, diaLargo);
  $("hasta").textContent = fecha(TOTAL - 1, diaLargo);
  $("vela").max = TOTAL - 1;

  $("play").addEventListener("click", () => { const iba = reloj; soltarBots(); if (iba) { parar(); dibujar(); } else arrancar(); });
  $("siguiente").addEventListener("click", () => {
    const d = e.diario.find((x) => x.i > i);
    soltarBots();
    if (d) i = d.i;
    parar();
    if (d && window.bots.puede()) { pendiente = d.ok ? d : null; pintar(); contarDecision(d); } else { pintar(); avisar(d); }
  });
  $("vela").addEventListener("input", (ev) => { soltarBots(); i = Number(ev.target.value); parar(); pintar(); });
  new ResizeObserver(dibujar).observe(lienzo);
  document.fonts.ready.then(dibujar);
  addEventListener("guia:nombre", pintar);

  // Empieza parada en una compra, con velas suficientes para llenar el gráfico
  i = (e.diario.find((d) => d.ok && d.lado === "buy" && d.i > 150) ?? { i: 150 }).i;
  elegir(e);
})();
