// TODO LO QUE DICE PICA. Cambia los textos entre comillas; no hace falta tocar nada más.
//
// Los trozos entre llaves se rellenan solos:
//   {,nombre}   pone «, Ander» si sabe el nombre y nada si no lo sabe
//   {importe}   dinero de la operación       {precio}       precio al que compró
//   {saldo}     lo ganado o perdido al final  {operaciones}  cuántas ha cerrado
// Si quieres comillas dentro de una frase, usa « ».
window.FRASES = {

  // Botón que se queda siempre en la esquina para llamarla
  boton: "¿Te ayudo?",

  // ---------- Antes de entrar: [título, texto] ----------
  edad: {
    pregunta: ["Esto pica un poco", "¿Qué edad tienes?"],
    // Menores de 18: no entran
    menor: ["Alto ahí, valiente", "Esto quema y es para mayores de 18. Vuelve cuando los cumplas: yo no caduco."],
  },

  // ---------- Comentarios debajo del gráfico ----------
  comentario: {
    // 1. No tiene nada comprado y no hay señal
    esperando: "No tiene nada comprado. Está mirando y esperando una señal.",
    // 2. Acaba de comprar            -> {importe}
    compra: "Acaba de comprar {importe} de Bitcoin, solo una parte pequeña de la cuenta. Ahora espera la señal de venta.",
    // 3. Tiene Bitcoin y va ganando  -> {precio}
    dentroGanando: "Tiene Bitcoin comprado a {precio} y el precio está por encima. Espera la señal de venta.",
    // 4. Tiene Bitcoin y va perdiendo -> {precio}
    dentroPerdiendo: "Tiene Bitcoin comprado a {precio} y el precio está por debajo. Espera la señal de venta.",
    // 5. Vende con ganancia          -> {importe}
    ventaGanando: "Bien{,nombre}. Vende y gana {importe}, con las comisiones ya descontadas.",
    // 6. Vende con pérdida           -> {importe}
    ventaPerdiendo: "Vende y pierde {importe}. Las comisiones también cuentan.",
    // 7. Señal de venta sin nada que vender (la frena el Risk Manager)
    frenaVenta: "Había señal de venta, pero no tiene nada que vender. El Risk Manager la descarta.",
    // 8. Señal de compra cuando ya tiene Bitcoin (la frena el Risk Manager)
    frenaCompra: "Había señal de compra, pero ya tiene Bitcoin. El Risk Manager no deja repetir.",
    // 9. Final de la repetición, perdiendo -> {saldo} {operaciones}
    finPerdiendo: "Fin{,nombre}. Ha perdido {saldo} en {operaciones} operaciones. ¿Pruebas otra estrategia?",
    // 10. Final de la repetición, ganando  -> {saldo} {operaciones}
    finGanando: "Fin{,nombre}. Ha ganado {saldo} en {operaciones} operaciones. ¿Pruebas otra estrategia?",
    // 11. Final sin haber operado ni una vez
    finSinOperar: "Fin{,nombre}. No ha operado ni una vez: esta regla no es para Bitcoin. Prueba otra.",
  },

  // ---------- Visita guiada: [título, texto] ----------
  visita: {
    // Primera vez que entra alguien
    bienvenida: ["Hola, soy Kay", "Te enseño Exchanger en un minuto, sin tecnicismos. ¿Cómo te llamas?"],
    // Cuando ya sabe el nombre
    vuelve: ["Hola de nuevo{,nombre}", "¿Damos otra vuelta? Si prefieres que te llame de otra manera, cámbialo aquí."],
    // Pregunta tras cada 3 pasos  -> {vistos} {total} {quedan}
    pausa: ["¿Seguimos{,nombre}?", "Llevamos {vistos} de {total}: {quedan}. Si prefieres mirar por tu cuenta, estaré en el botón de la esquina."],
    // Vuelve a llamarla habiendo dejado la visita a medias  -> {vistos} {total} {quedan}
    retomar: ["¿Por dónde íbamos{,nombre}?", "Dejamos la visita a medias: {quedan}. ¿La terminamos?"],
    estrategias: ["Empieza por aquí{,nombre}", "Son seis maneras distintas de decidir cuándo comprar y cuándo vender. Todas ven las mismas velas, así que puedes compararlas. Toca la que quieras: debajo tienes su ficha, con un dibujo de cómo funciona y cuándo se equivoca."],
    marcador: ["Tu marcador", "A la izquierda, la cuenta de Exchanger, que empezó con 10.000 $ ficticios. Al lado, lo que tendrías si lo hubieras metido todo en Bitcoin. Son los dos números que hay que vigilar."],
    grafico: ["El precio, hora a hora", "Cada barrita es una hora. Blanca, el precio subió; gris, bajó. El triángulo amarillo es una compra y el rojo, una venta."],
    mandos: ["Ahora tú{,nombre}", "Pon el tiempo en marcha, cambia la velocidad o arrastra la barra. Con «Siguiente decisión» saltas a lo interesante. Y si lo quieres en grande, pulsa «Pantalla completa»."],
    equipo: ["El equipo", "Míralos trabajar. El Scanner lee la vela y el Analyzer busca la señal. El Risk Manager la deja pasar o la frena. El Executor va hasta la vela y da la orden, y el Recorder lo apunta."],
    diario: ["Nada pasa sin motivo", "Aquí queda escrito por qué se hizo cada cosa y cuánto ganó o perdió. También lo que se descartó. Si algo sale mal, sabrás qué pasó."],
    resultado: ["Y ahora, la verdad{,nombre}", "Las seis, cara a cara. Ninguna ganó en estas semanas, y no lo escondo: descubrirlo aquí es gratis. Descubrirlo con tu dinero, no."],
    despedida: ["Ya lo tienes{,nombre}", "Exchanger no promete hacerte rico. Hace algo más útil: te dice que no antes de que pongas un euro. Ahora te toca a ti: ¿cuál de las seis crees que pierde menos?"],
  },
};
