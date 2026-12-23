// Añade al índice los repos públicos de GitHub que no estén ya en el HTML.
const USUARIO = "Andermari";
const OCULTOS = [`${USUARIO}.github.io`, "Curso_Python_0"];

// El estado se pone en GitHub, en los "topics" del repo: idea, en-obras o encendida.
// Sin topic, sale en obras.
function estadoDe(repo) {
  const temas = repo.topics ?? [];
  if (temas.includes("encendida")) return ["encendida", "Encendida"];
  if (temas.includes("idea")) return ["idea", "Idea"];
  return ["obras", "En obras"];
}

function parrafo(clase, texto) {
  const p = document.createElement("p");
  p.className = clase;
  p.textContent = texto;
  return p;
}

function crearApp(repo) {
  const [estado, situacion] = estadoDe(repo);
  const app = document.createElement("article");
  app.className = "app";
  app.id = `repo-${repo.name}`;
  app.dataset.estado = estado;
  app.dataset.corto = repo.description || "";
  app.innerHTML = '<svg class="icono" viewBox="0 0 96 96" aria-hidden="true"><rect x="1" y="1" width="94" height="94" rx="20"/><use href="#icono-cayena"/></svg>';

  const titulo = document.createElement("h3");
  const enlace = document.createElement("a");
  enlace.href = repo.html_url;
  enlace.textContent = repo.name;
  titulo.append(enlace);

  app.append(titulo, parrafo("situacion", situacion));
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
  if (nuevos.length) refrescar(); // corona.js: enciende las cayenas nuevas
}

cargar().catch((error) => console.warn("No se pudieron cargar los repos:", error.message));
