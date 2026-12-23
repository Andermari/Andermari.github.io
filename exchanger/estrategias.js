// Las fichas de las seis estrategias: textos para personas y un dibujo de cómo funciona cada una.
// Las reglas son las de agents/strategies.py en Exchanger. Los dibujos son esquemas, no datos.
window.ESTRATEGIAS = (() => {
  const compra = (x, y) => `<path class="e-compra" d="M${x} ${y}l-9 15h18z"/>`;     // la punta toca el punto
  const venta = (x, y) => `<path class="e-venta" d="M${x} ${y}l-9 -15h18z"/>`;
  const precio = (d) => `<path class="e-precio" d="${d}"/>`;
  const regla = (d) => `<path class="e-regla" d="${d}"/>`;
  const barra = (x, y, alto, color) => `<rect x="${x}" y="${y}" width="16" height="${alto}" fill="${color}"/>`;
  const SUBE = "#7fa3ab", BAJA = "#0e3a45";

  return {
    sma_cross: {
      idea: "Compara el precio medio reciente con el de hace más tiempo. Si lo reciente se pone por encima, cree que empieza una subida.",
      compra: "La media de las 10 últimas velas cruza por encima de la media de las 30 últimas.",
      vende: "La media de 10 vuelve a cruzar por debajo de la de 30.",
      bien: "En tendencias largas y claras.",
      mal: "Cuando el precio va de lado: las medias se cruzan sin parar y cada cruce paga comisión.",
      pie: "Línea oscura: media rápida. Línea a rayas: media lenta.",
      dibujo: regla("M8 78C70 96 110 98 150 84S230 58 292 72") + precio("M8 100C40 122 70 122 104 95S180 24 214 34S262 92 292 116") + compra(106, 97) + venta(240, 62),
    },
    bollinger: {
      idea: "Espera a que el precio caiga más de lo normal y compra pensando que rebotará, como una goma que se estira.",
      compra: "El cierre cae por debajo de la banda inferior, calculada con 20 velas y 2 desviaciones.",
      vende: "El precio vuelve a su media de 20 velas.",
      bien: "Cuando el precio va y viene dentro de un rango.",
      mal: "En las caídas de verdad: compra barato algo que sigue bajando.",
      pie: "Rayas de arriba: precio medio. Rayas de abajo: el límite de lo normal.",
      dibujo: regla("M8 52C90 46 200 60 292 54") + regla("M8 104C90 98 200 112 292 106") + precio("M8 50C28 34 46 62 66 70S96 126 118 118S150 78 172 57S214 34 238 44S274 66 292 60") + compra(108, 120) + venta(174, 55),
    },
    macd: {
      idea: "No mira el precio, sino si la subida va cogiendo fuerza o se está desinflando.",
      compra: "El impulso (MACD 12, 26) cruza por encima de su señal, que es su media de 9 velas.",
      vende: "El impulso vuelve a cruzar por debajo de su señal.",
      bien: "Cuando los movimientos arrancan con ganas y duran.",
      mal: "Con mucho ruido: es la que más opera de las seis, y eso sale caro.",
      pie: "Barras hacia arriba: gana fuerza. Hacia abajo: la pierde.",
      dibujo: `<path d="M8 76H292" stroke="#0e3a45" stroke-width="1.500"/>` + [[14, -14], [36, -30], [58, -36], [80, -20], [102, 12], [124, 30], [146, 44], [168, 38], [190, 20], [212, -10], [234, -26], [256, -34]].map(([x, v]) => barra(x, v > 0 ? 76 - v : 76, Math.abs(v), v > 0 ? "#b97700" : SUBE)).join("") + compra(110, 82) + venta(220, 70),
    },
    donchian: {
      idea: "Compra cuando el precio rompe su techo reciente: si ha llegado hasta ahí, quizá siga subiendo.",
      compra: "El cierre supera el máximo de las 20 velas anteriores.",
      vende: "El precio pierde el mínimo de las 10 velas anteriores.",
      bien: "Cuando una ruptura es el principio de una subida larga.",
      mal: "Con las rupturas falsas: asoma por encima del techo, compras y se da la vuelta.",
      pie: "Rayas de arriba: el techo reciente. Rayas de abajo: el suelo reciente.",
      dibujo: regla("M8 70H150") + regla("M176 74H292") + precio("M8 100L30 78L52 108L76 76L100 104L126 82L156 64L182 30L204 44L224 24L246 48L264 74L292 104") + compra(150, 72) + venta(264, 70),
    },
    gap_fade: {
      idea: "Busca saltos bruscos entre una vela y la siguiente, y apuesta a que el precio volverá a rellenar el hueco.",
      compra: "Una vela abre al menos un 1 % por debajo del cierre anterior.",
      vende: "El hueco se cierra, o pasan 5 velas.",
      bien: "En bolsa, donde el mercado cierra por la noche y a veces abre con un salto.",
      mal: "Cuando el salto trae una mala noticia y no hay vuelta atrás. En Bitcoin casi no hay huecos, porque nunca cierra.",
      pie: "Entre las rayas está el hueco que espera ver cerrado.",
      dibujo: regla("M8 62H292") + regla("M104 100H292") + [[20, 30, 26, BAJA], [48, 38, 16, SUBE], [76, 36, 26, BAJA], [128, 94, 12, SUBE], [160, 82, 18, SUBE], [192, 72, 16, SUBE], [224, 58, 18, SUBE]].map((v) => barra(...v)).join("") + compra(136, 112) + venta(232, 54),
    },
    trailing: {
      idea: "Se sube a la tendencia y la acompaña. El punto de salida sube con el precio y nunca baja.",
      compra: "El cierre cruza por encima de su media de 50 velas.",
      vende: "El precio cae desde su máximo tres veces lo que suele moverse (ATR de 14 velas).",
      bien: "En subidas largas: no se baja hasta que se tuercen.",
      mal: "Con sustos cortos: te saca justo antes de que siga subiendo.",
      pie: "La línea a rayas es el punto de salida, que va subiendo por debajo del precio.",
      dibujo: regla("M62 128H96V112H128V92H160V74H200V60H262") + precio("M8 118L34 126L62 98L84 80L104 90L130 62L150 70L176 38L200 24L222 40L242 52L256 60L272 88L292 98") + compra(62, 102) + venta(256, 56),
    },
  };
})();
