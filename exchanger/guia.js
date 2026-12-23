// Visita guiada de la demo. Señala partes de la página y las explica; no calcula nada.
// El nombre se guarda solo en este navegador (localStorage) y no sale de él.
window.guia = (() => {
  const $ = (id) => document.getElementById(id);
  const leer = (clave) => { try { return localStorage.getItem(clave) || ""; } catch { return ""; } };
  const guardar = (clave, valor) => { try { valor ? localStorage.setItem(clave, valor) : localStorage.removeItem(clave); } catch { /* sin almacenamiento, se olvida al salir */ } };

  let nombre = leer("7c-nombre");
  // Rellena los huecos de una frase de frases.js. {,nombre} pone la coma y el nombre, si se sabe
  const decir = (frase, datos = {}) => frase.replace(/\{(,?)(\w+)\}/g, (_, coma, clave) => {
    const valor = clave === "nombre" ? nombre : datos[clave] ?? "";
    return valor && coma ? `, ${valor}` : valor;
  });

  // Cada paso: qué parte de la página señala, qué frase dice y, si hace falta, un botón para probarlo
  const PASOS = [
    { ver: "estrategias", frase: "estrategias" },
    { ver: "cifras", frase: "marcador" },
    { ver: "grafico", frase: "grafico" },
    { ver: "mandos", frase: "mandos", prueba: ["Ponlo en marcha", () => $("play").click(), () => $("play").textContent !== "Pausar"] },
    { ver: "taller", frase: "equipo", al: () => { if (!$("siguiente").disabled) $("siguiente").click(); },
      prueba: ["Otra decisión", () => $("siguiente").click(), () => !$("siguiente").disabled] },
    { ver: "diario", frase: "diario" },
    { ver: "resultado", frase: "resultado" },
  ];

  const caja = $("guia"), foco = $("foco"), form = $("guia-form"), campo = $("guia-nombre");
  let paso = -1;        // -1 es la bienvenida; PASOS.length, la despedida
  let volverA = null;   // a quién devolver el foco del teclado al salir

  function botones(lista) {
    $("guia-botones").replaceChildren(...lista.filter(Boolean).map(([texto, accion, clase = ""]) => {
      const b = document.createElement("button");
      b.type = "button"; b.textContent = texto; b.className = clase;
      b.addEventListener("click", accion);
      return b;
    }));
  }

  function senalar(elemento) {
    if (!elemento) { // sin nada que señalar: solo se oscurece la página
      Object.assign(foco.style, { left: "0", top: "-40px", width: "0", height: "0" });
      foco.classList.add("vacio");
      return;
    }
    foco.classList.remove("vacio");
    const r = elemento.getBoundingClientRect(), aire = 10;
    const izquierda = Math.max(4, r.left - aire), derecha = Math.min(document.documentElement.clientWidth - 4, r.right + aire);
    Object.assign(foco.style, { left: `${izquierda + scrollX}px`, top: `${r.top + scrollY - aire}px`, width: `${derecha - izquierda}px`, height: `${r.height + 2 * aire}px` });
  }

  function hablar(clave) {
    const [titulo, texto] = window.FRASES.visita[clave];
    $("guia-titulo").textContent = decir(titulo);
    $("guia-texto").textContent = decir(texto);
  }

  function mostrar(n) {
    paso = n;
    const bienvenida = n < 0, final = n >= PASOS.length, p = PASOS[n];
    form.hidden = !bienvenida;
    if (bienvenida) {
      hablar(nombre ? "vuelve" : "bienvenida");
      campo.value = nombre;
      botones([["Empezar la visita", empezar, "principal"], ["Prefiero ir por libre", salir]]);
    } else if (final) {
      hablar("despedida");
      botones([["Acepto el reto", () => { salir(); $("estrategias").scrollIntoView({ block: "center" }); $("estrategias").querySelector("button").focus({ preventScroll: true }); }, "principal"], ["Atrás", () => mostrar(n - 1)]]);
    } else {
      p.al?.();
      hablar(p.frase);
      botones([
        [n === PASOS.length - 1 ? "Terminar" : "Siguiente", () => mostrar(n + 1), "principal"],
        p.prueba && [p.prueba[0], () => { if (p.prueba[2]()) p.prueba[1](); }],
        ["Atrás", () => mostrar(n - 1)],
        ["Salir", salir],
      ]);
      const cuenta = document.createElement("span");
      cuenta.textContent = `${n + 1} de ${PASOS.length}`;
      $("guia-botones").append(cuenta);
    }
    const objetivo = bienvenida || final ? null : $(p.ver);
    if (objetivo) scrollTo({ top: Math.max(0, objetivo.getBoundingClientRect().top + scrollY - 26), behavior: "instant" });
    senalar(objetivo);
    (bienvenida ? campo : caja).focus({ preventScroll: true });
  }

  function abrir() {
    if (caja.hidden) volverA = document.activeElement;
    caja.hidden = foco.hidden = false;
    document.body.classList.add("con-guia");
    mostrar(-1);
  }

  function salir() {
    recordarNombre();
    caja.hidden = foco.hidden = true;
    document.body.classList.remove("con-guia");
    guardar("7c-visita", "1");
    volverA?.focus?.({ preventScroll: true });
  }

  function recordarNombre() {
    if (paso >= 0) return;
    nombre = campo.value.trim().replace(/\s+/g, " ");
    guardar("7c-nombre", nombre);
    dispatchEvent(new Event("guia:nombre"));
  }

  function empezar() { recordarNombre(); mostrar(0); }

  form.addEventListener("submit", (ev) => { ev.preventDefault(); empezar(); });
  document.querySelectorAll("[data-guia]").forEach((b) => b.addEventListener("click", abrir));
  addEventListener("keydown", (ev) => { if (ev.key === "Escape" && !caja.hidden) salir(); });
  // Si algo cambia de tamaño (el diario crece, se gira el móvil), el marco se recoloca
  new ResizeObserver(() => { if (!caja.hidden && PASOS[paso]) senalar($(PASOS[paso].ver)); }).observe(document.body);
  addEventListener("DOMContentLoaded", () => { if (!leer("7c-visita")) abrir(); });

  return { decir };
})();
