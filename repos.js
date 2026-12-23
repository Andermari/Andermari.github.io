// Añade al índice los repos públicos de GitHub que no estén ya en el HTML.
const USUARIO = "Andermari";
const OCULTOS = [`${USUARIO}.github.io`, "Curso_Python_0"];

// El picante se pone en GitHub, en los "topics" del repo: picante-0 a picante-7.
// Sin topic, sale con una cayena.
function picanteDe(repo) {
  const tema = (repo.topics ?? []).find((t) => /^picante-[0-7]$/.test(t));
  return tema ? tema.at(-1) : "1";
}

function parrafo(clase, texto) {
  const p = document.createElement("p");
  p.className = clase;
  p.textContent = texto;
  return p;
}

function crearApp(repo) {
  const app = document.createElement("article");
  app.className = "app";
  app.id = `repo-${repo.name}`;
  app.dataset.picante = picanteDe(repo);
  app.innerHTML = '<div class="balda"><svg class="lata" viewBox="0 0 44 57" aria-hidden="true"><use href="#lata"/><use href="#icono-cayena"/></svg></div>';

  const titulo = document.createElement("h3");
  const enlace = document.createElement("a");
  enlace.href = repo.html_url;
  enlace.textContent = repo.name;
  titulo.append(enlace);

  app.append(titulo);
  if (repo.description) app.append(parrafo("", repo.description));
  if (repo.language) app.append(parrafo("dato", `${repo.language}. Repo público.`));
  return app;
}

async function cargar() {
  const respuesta = await fetch(`https://api.github.com/users/${USUARIO}/repos?sort=pushed&per_page=100`);
  if (!respuesta.ok) throw new Error(`GitHub respondió ${respuesta.status}`);
  const yaEstan = [...document.querySelectorAll("#indice h3")].map((h) => h.textContent.trim());
  const nuevos = (await respuesta.json()).filter(
    (r) => !r.fork && !r.archived && !OCULTOS.includes(r.name) && !yaEstan.includes(r.name));
  document.getElementById("apps").append(...nuevos.map(crearApp));
  if (nuevos.length) refrescar(); // estante.js: les pone sus cayenas
}

cargar().catch((error) => console.warn("No se pudieron cargar los repos:", error.message));
