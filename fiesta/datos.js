// Datos de la página de la Fiesta de Lectura (/fiesta/).
// Precios, fechas, lugares, artistas, links de pago, fotos y preguntas salen de
// aquí: para cambiar uno no hace falta tocar index.html. Los textos de la carta
// de venta (hero, "Imagina la experiencia", "¿Y si no conozco a nadie?", etc.)
// están escritos directamente en index.html.

window.FIESTA = {
  // OJO: "nombre" es la clave con que se anotan las entradas en el Sheet de
  // reservas (columna "club") y con la que se cuentan los cupos. Cambiarlo
  // deja el contador en cero. Para el nombre que se ve, usar "titulo".
  nombre: "Fiesta de Cierre de Año",
  titulo: "Fiesta de Lectura Matchbook",
  // Cuántas entradas se pueden comprar de una vez
  maxPorCompra: 4,

  // Descripción para la ficha de evento de Google
  bajada: "Una fiesta en la que nadie habla durante 40 minutos. Trae tu libro, disfruta de música en vivo y conoce personas tan curiosas como tú. 19 de diciembre en Viña y 20 en Santiago.",

  // Una entrada por cada fiesta. Cada una tiene su propio cupo y su propio
  // conteo: la Preventa 1 de Viña no le quita cupos a la de Santiago.
  //   id:       va en el link para abrir la página con esa ciudad elegida
  //             (matchbook.cl/fiesta/?ciudad=santiago)
  //   inicio:   fecha y hora reales (hora de Chile). A esa hora se cierra la
  //             venta de esa fiesta.
  //   fechaTexto + horaTexto: así se anota en el Sheet de reservas
  //             ("Sábado 19 de diciembre, 17:00 hrs"). No cambiarlos después
  //             de empezar a vender, o el contador vuelve a cero.
  //   lugar:    así se anota en el Sheet (no se muestra en la página).
  //   lugarTexto + referencia: así se muestra el lugar en la tarjeta.
  //   ciudadBoton: la ciudad en el botón "Comprar mi entrada para …".
  //   artista:  la línea de la tarjeta: "Nos acompañará <nombre>, <rol>, <frase>"
  fechas: [
    {
      id: "vina",
      ciudad: "Viña del Mar",
      region: "Valparaíso",               // para la ficha de evento en Google
      fechaTexto: "Sábado 19 de diciembre",
      fechaCorta: "Sáb 19 dic",           // la que va en el botón de la ciudad
      horaTexto: "17:00 hrs",
      inicio: "2026-12-19T17:00:00-03:00",
      lugar: "Terraza Madrid",
      lugarTexto: "Café Terraza Madrid",
      referencia: "Traslaviña, Viña del Mar",
      ciudadBoton: "Viña",
      duracion: "2 horas y media",
      artista: { nombre: "Camila Leal", rol: "compositora y violoncelista", frase: "quien creará una atmósfera sonora para acompañar nuestra lectura." },
      mapa: "https://www.google.com/maps/search/?api=1&query=Terraza+Madrid+Vi%C3%B1a+del+Mar",
      cupoTotal: 35,
      // Músico invitado. Mientras "nombre" esté vacío, la tarjeta dice
      // "Pronto anunciaremos quién toca".
      //   foto:      subir a fiesta/musicos/ (JPG o WebP liviano, ojalá horizontal)
      //   estilo:    una línea corta, por ejemplo "Jazz y bossa nova"
      //   texto:     dos o tres líneas sobre quién es
      //   escuchar:  link a Spotify, YouTube o SoundCloud (opcional)
      //   spotify:   link de open.spotify.com (artista, canción, álbum o
      //              playlist). Si está, la tarjeta muestra el reproductor
      //              para escuchar sin salir de la página (opcional)
      //   instagram: usuario sin @ (opcional)
      musico: {
        nombre: "Camila Leal Gómez",
        foto: "/fiesta/musicos/camila-leal-gomez.jpg",
        estilo: "Violoncello y composición",
        texto: "Violoncellista, compositora y docente de Puerto Varas, radicada en Viña del Mar. Formada en la PUCV, cruza la música de cámara con creaciones inspiradas en el territorio. En 2026 fue compositora residente de la Orquesta Sinfónica de Antofagasta.",
        escuchar: "",
        spotify: "https://open.spotify.com/playlist/3E8iDweb4nKPfkKDLN3awF",
        instagram: "camiferle"
      }
    },
    {
      id: "santiago",
      ciudad: "Santiago",
      region: "Región Metropolitana",
      fechaTexto: "Domingo 20 de diciembre",
      fechaCorta: "Dom 20 dic",
      horaTexto: "17:00 hrs",
      inicio: "2026-12-20T17:00:00-03:00",
      lugar: "Velvet Bar, Providencia",
      lugarTexto: "Bar Velvet",
      referencia: "Cercano a Metro Manuel Montt, Providencia",
      ciudadBoton: "Santiago",
      duracion: "2 horas y media",
      artista: { nombre: "Joaquín Fuentes", rol: "compositor y pianista", frase: "quien nos invitará a sumergirnos en nuestros libros a través de su música." },
      mapa: "https://www.google.com/maps/search/?api=1&query=Velvet+Bar+Providencia+Santiago",
      cupoTotal: 45,
      musico: {
        nombre: "Joaquín Fuentes",
        foto: "/fiesta/musicos/joaquin-fuentes.jpg",
        estilo: "Piano y composición",
        texto: "Pianista y compositor nacido en Viña del Mar y radicado en Santiago. Autodidacta, se formó en las jam sessions santiaguinas y cruza el jazz con el rock progresivo y la música contemporánea. Su disco más reciente es Quinta Temporada (2025), y en 2025 tocó en el Clubnight de Jazzahead! en Bremen, Alemania.",
        escuchar: "",
        spotify: "https://open.spotify.com/artist/7utRpzJu9mCUZ2PVgysdBt",
        instagram: "joaquin.fuentes.romero"
      }
    }
  ],

  // Tramos de precio, en orden. Valen igual para las dos fiestas, pero cada
  // una los recorre con su propio conteo. Un tramo se cierra con lo que pase
  // primero:
  //   hasta:      número acumulado de entradas vendidas (Preventa 1 = las 5 primeras)
  //   hastaFecha: fecha y hora en que termina, aunque queden entradas
  // Así: entradas 1 a 5 a $6.000; después $8.000 hasta el martes 15 de
  // diciembre; desde el miércoles 16, $12.000. Hasta 35 en Viña y 45 en Santiago (el tope de cada ciudad es su cupoTotal).
  // El último tramo tiene que llegar hasta el cupoTotal, o se agota antes.
  // mpLink: link de pago de Mercado Pago con el monto de ese tramo (sirve el
  // mismo para ambas ciudades). Mientras esté vacío, la persona igual aparta
  // su entrada y se le avisa que le escribiremos con los datos de pago.
  // finTexto: cómo se dice en la página hasta cuándo dura ese tramo.
  //
  // Toda la página (hero, tarjetas de ciudad, oferta y barra inferior) toma
  // de aquí el precio vigente: mientras haya una preventa sin vencer muestra
  // "Preventa $X · Precio general $Y"; cuando vence (hastaFecha), muestra solo
  // el precio general y desaparece todo lo que habla de la preventa.
  tramos: [
    { nombre: "Preventa 1", precio: 6000,  hasta: 5,  hastaFecha: "2026-12-14T00:00:00-03:00", nota: "Solo las primeras 5",          mpLink: "https://mpago.la/2nn7FnL" },
    { nombre: "Preventa 2", precio: 8000,  hasta: 45, hastaFecha: "2026-12-16T00:00:00-03:00", nota: "Hasta el 15 de diciembre",        finTexto: "martes 15 de diciembre", mpLink: "https://mpago.la/2KQ1shs" },
    { nombre: "General",    precio: 12000, hasta: 45,                                          nota: "Desde el 16 de diciembre",        mpLink: "https://mpago.la/2912ary" }
  ],

  // Links de Mercado Pago por MONTO TOTAL de la compra. Si existe el link del
  // total, la persona paga todo con un solo botón. Si no existe, se usan los
  // mpLink de cada tramo (un botón por entrada) o, si tampoco hay, se le avisa
  // que le escribiremos por WhatsApp.
  // Se escribe el monto sin puntos, entre comillas: "20000": "https://mpago.la/...".
  // Montos posibles con hasta 4 entradas: 6000, 8000, 12000, 14000, 16000,
  // 18000, 20000, 22000, 24000, 26000, 28000, 30000, 32000, 36000 y 48000.
  // 26000 y 28000 no tienen link propio todavía: esas compras pagan con un
  // botón por entrada (los mpLink de cada tramo).
  linksPorTotal: {
    "6000":  "https://mpago.la/2nn7FnL",
    "8000":  "https://mpago.la/2KQ1shs",
    "12000": "https://mpago.la/2912ary",
    "14000": "https://mpago.la/2Fc5xJx",
    "16000": "https://mpago.la/2oWvToe",
    "18000": "https://mpago.la/1VEy4Uf",
    "20000": "https://mpago.la/1Um19yr",
    "22000": "https://mpago.la/14PFJCo",
    "24000": "https://mpago.la/2uZYjXj",
    "26000": "https://mpago.la/1SiYKwi",
    "28000": "https://mpago.la/1k9cQD5",
    "30000": "https://mpago.la/2Beb1oo",
    "32000": "https://mpago.la/2g4K13U",
    "36000": "https://mpago.la/2XDpSLj",
    "48000": "https://mpago.la/1cbRyvA"
  },

  // Organización que colabora. Va en una franja propia, antes del pie de
  // página. Para quitarla, borra este bloque.
  //   logo:   subir a fiesta/colabora/ (PNG o WebP con fondo transparente)
  //   link:   su sitio o Instagram (opcional)
  //   paises: banderas que se muestran; hay dibujo para "chile",
  //           "argentina" y "uruguay"
  colabora: {
    etiqueta: "Colabora:",
    nombre: "Save the Day",
    logo: "/fiesta/colabora/save-the-day.webp",
    link: "",
    texto: "Junto a Save the Day hacemos que las Fiestas de Lectura sucedan en tres países.",
    paises: ["chile", "argentina", "uruguay"]
  },

  // Foto para la ficha de evento de Google. Las fotos que se ven en la página
  // (hero, relato, galería y cierre) se cambian en index.html y viven en
  // fiesta/fotos/ (cada una en .jpg y .webp).
  foto: "/registros/fiesta-estrella-negra.jpg",
  fotoPie: "Una de nuestras Fiestas de Lectura, en el Club de Jazz Estrella Negra.",

  preguntas: [
    { p: "¿Tengo que leer un libro específico?", r: "No. Trae el libro que tú quieras. Cada participante tiene su propia lectura." },
    { p: "¿Puedo asistir si no tengo el hábito de leer?", r: "¡Por supuesto! Esta puede ser una excelente oportunidad para comenzar a desarrollarlo." },
    { p: "¿Puedo ir solo?", r: "Absolutamente. Las actividades están diseñadas para que puedas conocer a otras personas desde el primer momento." },
    { p: "¿Necesito ser miembro de Matchbook?", r: "No. La Fiesta de Lectura está abierta a todas las personas que quieran participar." },
    { p: "¿Pueden asistir niños?", r: "Sí, siempre que puedan respetar la atmósfera de silencio y concentración durante la lectura." },
    { p: "¿La entrada incluye comida o bebidas?", r: "No. Puedes pedir lo que quieras directamente en el local y pagar tu consumo por separado." },
    { p: "¿Puedo comprar entradas para otra persona?", r: "Sí. Puedes comprar varias entradas en una sola compra (hasta 4) para venir con amigos, pareja o familia. Cada entrada participa en el sorteo." }
  ]
};
