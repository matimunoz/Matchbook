// Contenido de la página de la Fiesta de Cierre de Año.
// Todo lo que se ve en /fiesta/ sale de aquí: para cambiar un precio, un texto
// o el link de pago no hace falta tocar index.html.

window.FIESTA = {
  nombre: "Fiesta de Cierre de Año",
  bajada: "Despedimos el año como mejor sabemos: entre libros, música y la silla de al lado ocupada.",

  // Fecha y hora reales del inicio (hora de Chile). Sirve para cerrar la venta
  // sola cuando empieza la fiesta y para esconder el aviso de la home después.
  inicio: "2026-12-19T17:00:00-03:00",
  fechaTexto: "Sábado 19 de diciembre",
  horaTexto: "17:00 hrs",

  lugar: "Terraza Madrid",
  ciudad: "Viña del Mar",
  mapa: "https://www.google.com/maps/search/?api=1&query=Terraza+Madrid+Vi%C3%B1a+del+Mar",

  cupoTotal: 30,

  // Tramos de precio, en orden. "hasta" es el número acumulado de entradas
  // vendidas en que se cierra el tramo: la entrada 1 a la 5 es Preventa 1,
  // de la 6 a la 20 Preventa 2, y de la 21 a la 30 General.
  // mpLink: link de pago de Mercado Pago con el monto de ese tramo.
  // Mientras esté vacío, la persona igual reserva y se le avisa que le
  // escribiremos con los datos de pago.
  tramos: [
    { nombre: "Preventa 1", precio: 6000,  hasta: 5,  nota: "Solo las primeras 5", mpLink: "" },
    { nombre: "Preventa 2", precio: 8000,  hasta: 20, nota: "",                    mpLink: "" },
    { nombre: "General",    precio: 10000, hasta: 30, nota: "",                    mpLink: "" }
  ],

  // Qué habrá. Cada línea es un ítem de la lista.
  programa: [
    { icono: "📖", titulo: "Lectura silenciosa", texto: "Un rato para leer juntos, cada uno con su libro, en la misma terraza." },
    { icono: "🎶", titulo: "Música en vivo", texto: "Para acompañar la tarde y lo que venga después de la última página." },
    { icono: "🎁", titulo: "Sorteo de libros", texto: "Cada entrada participa. Puede que te vayas con tu próxima lectura." },
    { icono: "✨", titulo: "Y más sorpresas", texto: "Te contaremos el detalle completo en los próximos días." }
  ],

  foto: "/registros/fiesta-estrella-negra.jpg",
  fotoPie: "Así fue nuestra última Fiesta de Lectura, en el Club de Jazz Estrella Negra.",

  preguntas: [
    { p: "¿Tengo que llevar un libro?", r: "Sí, trae el que estés leyendo (o el que tengas ganas de empezar) para la lectura silenciosa." },
    { p: "¿Puedo comprar entradas para otra persona?", r: "Cada entrada va a nombre de quien asiste. Si vienes con alguien, que saque la suya; así ambos participan en el sorteo." },
    { p: "¿Cuándo queda confirmada mi entrada?", r: "Cuando completas el pago. Si no se paga en 24 horas, el cupo vuelve a quedar disponible." },
    { p: "¿Puedo devolver mi entrada?", r: "Escríbenos a contacto@matchbook.cl o por Instagram a @matchbook.cl y lo vemos caso a caso." }
  ]
};
