// Dibuja la corona de la portada a partir de las aplicaciones del índice.
// No hay lista de aplicaciones aquí: la única fuente son los <article class="app"> de #apps.
const CAYENAS = 7;
const PASO = 360 / CAYENAS;
const HUECOS = 3; // el índice enseña huecos libres hasta llegar a este número de aplicaciones
const SITUACION = { idea: "Idea", obras: "En obras", encendida: "Encendida" };
const LIBRE = { nombre: "Cayena libre", situacion: "", texto: "Aquí irá la siguiente aplicación." };

let elegida = 0;
let giro = -90; // con -90° la primera cayena queda a la izquierda, junto al texto

function leerApps() {
  return [...document.querySelectorAll("#apps .app:not(.libre)")].map((ficha) => ({
    ficha,
    nombre: ficha.querySelector("h3").textContent.trim(),
    situacion: SITUACION[ficha.dataset.estado] ?? "",
    texto: ficha.dataset.corto || "",
  }));
}

function pintarHuecos(apps) {
  document.querySelectorAll("#apps .libre").forEach((hueco) => hueco.remove());
  const huecos = Math.max(0, HUECOS - apps.length);
  document.getElementById("apps").insertAdjacentHTML("beforeend", `
    <div class="app libre">
      <svg class="icono" viewBox="0 0 96 96" aria-hidden="true"><rect x="1" y="1" width="94" height="94" rx="20"/><use href="#icono-cayena"/></svg>
      <h3>Hueco libre</h3>
    </div>`.repeat(huecos));
}

function pintarPortada(apps) {
  const caja = document.getElementById("giro");
  caja.style.transform = `rotate(${giro}deg)`;
  caja.querySelectorAll("use").forEach((u, i) => {
    u.setAttribute("class", i === elegida ? "elegida" : apps[i] ? "llena" : "");
  });
  caja.querySelectorAll("button").forEach((b, i) => {
    b.setAttribute("aria-label", apps[i]?.nombre ?? `${LIBRE.nombre} ${i + 1}`);
    b.setAttribute("aria-pressed", i === elegida);
  });

  const actual = apps[elegida] ?? LIBRE;
  const panel = document.getElementById("elegido");
  panel.querySelector("h2").textContent = actual.nombre;
  panel.querySelector(".situacion").textContent = actual.situacion;
  panel.querySelector(".resumen").textContent = actual.texto;
  const boton = panel.querySelector("a");
  boton.hidden = !actual.ficha;
  if (actual.ficha) boton.href = `#${actual.ficha.id}`;
}

function elegir(i) {
  // Gira por el camino más corto
  let salto = ((elegida - i) * PASO) % 360;
  if (salto > 180) salto -= 360;
  if (salto < -180) salto += 360;
  giro += salto;
  elegida = i;
  pintarPortada(leerApps());
}

function montar() {
  const caja = document.getElementById("giro");
  caja.innerHTML = `<svg viewBox="25 25 250 250" aria-hidden="true">${Array.from({ length: CAYENAS }, (_, i) =>
    `<use href="#gajo" transform="rotate(${180 + i * PASO} 150 150)"/>`).join("")}</svg>`;
  for (let i = 0; i < CAYENAS; i++) {
    const angulo = (i * 2 * Math.PI) / CAYENAS;
    const boton = document.createElement("button");
    boton.type = "button";
    boton.style.left = `${50 + 41.2 * Math.sin(angulo)}%`;
    boton.style.top = `${50 - 41.2 * Math.cos(angulo)}%`;
    boton.addEventListener("click", () => elegir(i));
    caja.append(boton);
  }
  refrescar();
}

// repos.js la llama cuando añade aplicaciones
function refrescar() {
  const apps = leerApps();
  pintarHuecos(apps);
  pintarPortada(apps);
}

montar();
