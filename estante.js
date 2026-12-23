// Dibuja lo que falta en el estante: las siete cayenas de cada aplicación y las latas vacías.
const CAYENAS = 7;
const POR_BALDA = 3; // latas por fila; se completa con vacías la última balda

function situacion(picante) {
  if (picante === 0) return "Próximamente";
  return picante === CAYENAS ? "Se puede usar" : "En obras";
}

function pintarPicante(app) {
  const picante = Math.min(CAYENAS, Math.max(0, Number(app.dataset.picante) || 0));
  app.querySelectorAll(".picante, .situacion").forEach((viejo) => viejo.remove());
  const cayenas = Array.from({ length: CAYENAS }, (_, i) =>
    `<svg viewBox="0 0 27 10" aria-hidden="true"><use href="#${i < picante ? "llena" : "vacia-px"}"${i < picante ? "" : ' class="vacia"'}/></svg>`).join("");
  app.querySelector("h3").insertAdjacentHTML("afterend",
    `<div class="picante" role="img" aria-label="${picante} de ${CAYENAS} cayenas">${cayenas}</div><p class="situacion">${situacion(picante)}</p>`);
}

function pintarVacias(cuantas) {
  document.getElementById("apps").insertAdjacentHTML("beforeend", `
    <div class="app libre">
      <div class="balda"><svg class="lata" viewBox="0 0 44 57" aria-hidden="true"><use href="#lata-vacia"/><use href="#vacia-px" transform="translate(8 28)"/></svg></div>
      <h3>Hueco libre</h3>
    </div>`.repeat(cuantas));
}

// repos.js la llama cuando añade aplicaciones
function refrescar() {
  document.querySelectorAll("#apps .libre").forEach((lata) => lata.remove());
  const apps = document.querySelectorAll("#apps .app");
  apps.forEach(pintarPicante);
  pintarVacias((POR_BALDA - (apps.length % POR_BALDA)) % POR_BALDA);
}

refrescar();
