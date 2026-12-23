# 7 Cayenas

El índice de microaplicaciones de Ander García: [andermari.github.io](https://andermari.github.io)

HTML, CSS y dos scripts pequeños, sin dependencias ni compilación.

- **Aplicaciones:** cada `<article class="app">` de `#apps`, en `index.html`, es una lata del estante.
- **Picante:** `data-picante` va de 0 a 7 y dice lo hecha que está: 0 es próximamente (lata amarilla), de 1 a 6 está en obras y con 7 se puede usar. El texto sale solo.
- **`estante.js`:** dibuja las cayenas llenas y vacías y completa la última balda con latas vacías.
- **`repos.js`:** añade solos los repos públicos nuevos. Su picante sale de un *topic* del repo en GitHub, de `picante-0` a `picante-7`; sin topic, 1.
- **Demo de Exchanger:** carpeta `exchanger/`. Es una repetición: `datos.js` trae las velas y las decisiones ya calculadas con el motor de Exchanger, y `demo.js` solo las dibuja. `frases.js` tiene todo lo que dice Kay, para cambiarlo sin tocar código. `edad.js` pregunta la edad y no deja pasar a menores de 18; es lo que la persona declara, no una comprobación. `guia.js` lleva la visita guiada (el nombre del visitante se queda en su navegador), `estrategias.js` las fichas de las estrategias y `bots.js` la animación de los agentes. Para rehacer `datos.js`, mira la cabecera de `exchanger/generar_datos.py`.
- **Ocultar un repo:** añádelo a `OCULTOS` en `repos.js`.
- **Iconos:** se componen en el `<defs>` de `index.html` con una sola pieza, la cayena de píxeles.
- **Verla en local:** `python -m http.server 8123 --bind 127.0.0.1` y abre `http://127.0.0.1:8123`.
- **Tipografía:** Zilla Slab, en `fonts/`, con licencia SIL OFL (`fonts/LICENSE.txt`).
