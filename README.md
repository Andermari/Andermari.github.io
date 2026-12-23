# andev

Landing de Ander García: [andermari.github.io](https://andermari.github.io)

HTML, CSS y dos scripts pequeños, sin dependencias ni compilación.

- **Aplicaciones:** cada `<article class="app">` de `#apps`, en `index.html`, es una aplicación y ocupa una cayena de la portada, en el mismo orden.
- **Estado:** `data-estado` vale `idea`, `obras` o `encendida` y cambia el color del icono. El texto visible (`.situacion`) se cambia a mano a la vez.
- **Iconos:** se dibujan en el `<defs>` de `index.html` con la pieza `#pieza`, la cayena del logo.
- **`corona.js`:** dibuja la corona leyendo esas aplicaciones y rellena el índice con huecos libres. La corona enseña las siete primeras; el índice, todas.
- **`repos.js`:** añade solos los repos públicos nuevos. Su estado sale de los *topics* del repo en GitHub (`idea`, `en-obras`, `encendida`); sin topic, en obras.
- **Ocultar un repo:** añádelo a `OCULTOS` en `repos.js`.
- **Verla en local:** `python -m http.server 8123 --bind 127.0.0.1` y abre `http://127.0.0.1:8123`.
- **Logo:** `logo.svg`, un 7 cruzado por una cayena.
- **Tipografía:** Archivo, en `fonts/`, con licencia SIL OFL (`fonts/LICENSE.txt`).
