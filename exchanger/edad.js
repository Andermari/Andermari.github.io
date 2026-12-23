// Pregunta la edad antes de enseñar la demo. Es lo que la persona declara: no prueba su edad real.
// Solo guarda en este navegador que es mayor de 18, no el tramo que eligió. No se envía nada.
window.edad = (() => {
  const CLAVE = "7c-adulto";
  const leer = (almacen) => { try { return window[almacen].getItem(CLAVE); } catch { return null; } };
  const guardar = (almacen, valor) => { try { window[almacen].setItem(CLAVE, valor); } catch { /* sin almacenamiento, preguntará otra vez */ } };

  // Va sin «defer» para tapar la página antes de que se llegue a ver
  const pagina = document.documentElement;
  let adulto = leer("localStorage") === "si";
  if (!adulto) pagina.classList.add("sin-edad");

  // [botón, ¿puede entrar?]
  const TRAMOS = [["Menos de 18", false], ["De 18 a 30", true], ["Más de 30", true]];

  addEventListener("DOMContentLoaded", () => {
    if (adulto) return;
    const $ = (id) => document.getElementById(id);
    const hablar = (clave) => { [$("edad-titulo").textContent, $("edad-texto").textContent] = window.FRASES.edad[clave]; };

    function cerrarPaso() {
      hablar("menor");
      const volver = document.createElement("a");
      volver.href = "../#indice"; volver.className = "principal"; volver.textContent = "Volver al estante";
      $("edad-botones").replaceChildren(volver);
      $("edad-nota").hidden = true;
      $("edad").focus();
    }

    $("edad").hidden = false;
    if (leer("sessionStorage") === "no") return cerrarPaso(); // recargar no vuelve a preguntar; cerrar la pestaña, sí
    hablar("pregunta");
    $("edad-botones").replaceChildren(...TRAMOS.map(([texto, entra]) => {
      const b = document.createElement("button");
      b.type = "button"; b.textContent = texto;
      b.addEventListener("click", () => {
        if (!entra) { guardar("sessionStorage", "no"); return cerrarPaso(); }
        adulto = true;
        guardar("localStorage", "si");
        $("edad").hidden = true;
        pagina.classList.remove("sin-edad");
        dispatchEvent(new Event("edad:ok"));
      });
      return b;
    }));
    $("edad").focus();
  });

  return { adulto: () => adulto };
})();
