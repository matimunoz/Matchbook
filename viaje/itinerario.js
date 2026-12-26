// ══════════════════════════════════════════════════════════════════════
//  ITINERARIO DE RAPA NUI
//
//  Un bloque por día. Se puede cambiar título, emoji y planes sin tocar
//  la página. "lugares" son los botones que abren Google Maps: se busca
//  ese nombre en Isla de Pascua. "historia" es lo que se abre con el botón i. La "fecha" no se cambia: los gastos quedan guardados con ella.
// ══════════════════════════════════════════════════════════════════════
const ITINERARIO = [
  // Sin fecha ni plan: solo junta los gastos previos
  { fecha: 'antes', emoji: '🎟️', titulo: 'Antes del viaje',
    bajada: 'Pasajes, alojamiento y reservas' },

  { fecha: '2027-01-21', emoji: '✈️', titulo: 'Llegada a la isla',
    manana: 'Vuelo y llegada',
    tarde:  '19:00 atardecer en Tahai',
    lugares: ['Aeropuerto Mataveri', 'Tahai'],
    historia: { titulo: "Tahai", parrafos: [
      "Tahai está al lado de Hanga Roa y reúne tres plataformas ceremoniales, o ahu: Vai Uri, con cinco moai; Tahai, con uno solo; y Ko Te Riku, el que tiene pukao y ojos repuestos.",
      "Los moai representan a ancestros. Casi todos dan la espalda al mar, porque miraban hacia la aldea para protegerla.",
      "El arqueólogo William Mulloy dirigió la restauración del lugar en el siglo XX. Quiso tanto a la isla que sus restos descansan cerca de ahí."
    ] } },

  { fecha: '2027-01-22', emoji: '🗿', titulo: 'Rano Raraku y Tongariki',
    manana: '9:30 Rano Raraku',
    tarde:  '12:30 Tongariki, 15:00 Te Pito Kura',
    lugares: ['Rano Raraku', 'Ahu Tongariki', 'Ahu Te Pito Kura'],
    historia: { titulo: "La cantera y los quince", parrafos: [
      "De la roca volcánica de Rano Raraku salieron casi todos los moai de la isla. Quedan cerca de 400, muchos a medio tallar. El más grande, todavía pegado al cerro, mide unos 21 metros. Busquen también a Tukuturi, el moai arrodillado.",
      "Los 15 moai de Tongariki están en el ahu más grande de la isla. El maremoto que siguió al terremoto de Valdivia, en 1960, los arrastró tierra adentro. Volvieron a ponerse de pie en los años 90, con una grúa donada desde Japón.",
      "En Te Pito Kura yace Paro, el moai más grande que llegó a levantarse sobre un ahu, de unos 10 metros. Al lado hay una piedra redonda que, según la tradición, trajo el rey Hotu Matu’a."
    ] } },

  { fecha: '2027-01-23', emoji: '🌋', titulo: 'Rano Kau y Orongo',
    manana: '9:30 Rano Kau y Orongo',
    tarde:  '15:00 Ahu Akivi',
    lugares: ['Rano Kau', 'Orongo', 'Ahu Akivi'],
    historia: { titulo: "El Hombre Pájaro", parrafos: [
      "Rano Kau es un volcán con un cráter de cerca de un kilómetro y medio de ancho y una laguna cubierta de totora.",
      "En su borde está Orongo, una aldea de casas bajas de piedra que se usaba para la ceremonia del Tangata Manu. Cada clan mandaba a un competidor a buscar el primer huevo de manutara al islote Motu Nui. El jefe del ganador era el Hombre Pájaro durante un año.",
      "En Ahu Akivi hay siete moai tierra adentro que parecen mirar al mar. Una leyenda dice que son los siete exploradores que Hotu Matu’a envió antes de su viaje. En realidad miran hacia donde estaba la aldea."
    ] } },

  { fecha: '2027-01-24', emoji: '🏖️', titulo: 'Playa Anakena',
    manana: '10:30 playa Anakena',
    tarde:  'Almuerzo y playa hasta las 17:00',
    lugares: ['Playa Anakena'],
    historia: { titulo: "Donde empezó todo", parrafos: [
      "Según la tradición, en Anakena desembarcó Hotu Matu’a, el primer rey, y aquí partió la historia de la isla.",
      "Los moai de Ahu Nau Nau están entre los mejor conservados, porque la arena los cubrió por mucho tiempo. En las excavaciones de 1978 apareció aquí un ojo de coral, y así se supo que los moai tenían ojos.",
      "El moai solitario de Ahu Ature Huki fue el primero en volver a ponerse de pie, en los años 50. Lo levantó un grupo de isleños usando solo troncos y piedras, durante la expedición de Thor Heyerdahl."
    ] } },

  { fecha: '2027-01-25', emoji: '🤿', titulo: 'Bautismo de buceo',
    manana: '9:00 bautismo de buceo',
    tarde:  'Paseo por Hanga Roa',
    lugares: ['Hanga Roa'],
    historia: { titulo: "Bajo el agua y en el pueblo", parrafos: [
      "El mar de Rapa Nui es de los más transparentes del mundo: no hay ríos que lo enturbien y tiene muy poco plancton. Muchos de sus peces no existen en ninguna otra parte.",
      "Hay un moai sumergido que sale en muchas fotos de buceo. No es antiguo: es una réplica moderna.",
      "Hanga Roa también guarda una historia dura. Durante la primera mitad del siglo XX la isla se arrendó como hacienda ovejera, y los rapanui vivieron confinados en el pueblo. Recién en 1966 se les reconocieron plenamente sus derechos como ciudadanos."
    ] } },

  { fecha: '2027-01-26', emoji: '⛵', titulo: 'Navegación a los Motu',
    manana: 'Mañana libre',
    tarde:  'Navegación a los Motu (14:30 o 16:30) y cena con vista al mar',
    lugares: ['Motu Nui'],
    historia: { titulo: "Los tres motu", parrafos: [
      "Motu significa islote. Son tres frente a Rano Kau: Motu Nui, el más grande; Motu Iti, el pequeño; y Motu Kao Kao, una aguja de roca que sale del mar.",
      "A Motu Nui nadaban los hopu, los competidores del Hombre Pájaro, apoyados en un flotador de totora. Esperaban ahí días o semanas hasta encontrar el primer huevo, y después tenían que volver nadando y subir el acantilado sin romperlo.",
      "Desde el bote van a ver Orongo desde abajo, tal como lo veían ellos."
    ] } },

  { fecha: '2027-01-27', emoji: '🌅', titulo: 'Amanecer en Tongariki',
    manana: 'Amanecer en Tongariki (salida aún de noche)',
    tarde:  '20:00 espectáculo cultural con cena',
    lugares: ['Ahu Tongariki'],
    historia: { titulo: "Amanecer y danza", parrafos: [
      "En verano el sol sale detrás de los 15 moai de Tongariki, y primero se ven solo como siluetas.",
      "Cerca de la entrada hay un moai solo, el “moai viajero”. Le dicen así porque en los años 80 lo llevaron a Japón para una exposición, y después volvió.",
      "En la noche, fíjense en el hoko, una danza de fuerza, y en el sau sau, más suave. La pintura corporal se llama takona. También existe el kai kai: figuras hechas con un hilo entre las manos mientras se recita una historia."
    ] } },

  { fecha: '2027-01-28', emoji: '🧳', titulo: 'Regreso a Santiago',
    manana: 'Desayuno',
    tarde:  'Regreso a Santiago',
    lugares: ['Aeropuerto Mataveri'],
    historia: { titulo: "La pista y los moai del continente", parrafos: [
      "La pista de Mataveri es larguísima para una isla tan chica. La NASA financió su ampliación en los años 80, como alternativa de emergencia para los transbordadores espaciales.",
      "La despedida no es total: en Viña del Mar hay un moai original afuera del Museo Fonck, para ir a verlo cuando echen de menos la isla."
    ] } }
];
