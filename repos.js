// Añade a la lista los repos públicos de GitHub que no tengan ya ficha en el HTML.
const USUARIO = "Andermari";
const OCULTOS = [`${USUARIO}.github.io`];

function fila(repo) {
  const li = document.createElement("li");
  const titulo = document.createElement("h3");
  const enlace = document.createElement("a");
  enlace.href = repo.html_url;
  enlace.textContent = repo.name;
  titulo.append(enlace);

  const texto = document.createElement("p");
  texto.textContent = repo.description || "";

  const dato = document.createElement("span");
  dato.className = "dato";
  const fecha = new Date(repo.pushed_at).toLocaleDateString("es-ES", { month: "short", year: "numeric" });
  dato.textContent = [repo.language, fecha].filter(Boolean).join(", ");

  li.append(titulo, texto, dato);
  return li;
}

async function cargar() {
  const respuesta = await fetch(`https://api.github.com/users/${USUARIO}/repos?sort=pushed&per_page=100`);
  if (!respuesta.ok) throw new Error(`GitHub respondió ${respuesta.status}`);
  const lista = document.getElementById("lista-repos");
  const conFicha = [...lista.querySelectorAll("h3")].map((h) => h.textContent.trim());
  const nuevos = (await respuesta.json()).filter(
    (r) => !r.fork && !r.archived && !OCULTOS.includes(r.name) && !conFicha.includes(r.name));
  lista.append(...nuevos.map(fila));
}

cargar().catch((error) => console.warn("No se pudieron cargar los repos:", error.message));
