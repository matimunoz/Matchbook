// ══════════════════════════════════════════════════════════════════════
//  NUESTRO WRAPPED
//
//  El resumen del año sale de todo el hub: los momentos (los tuyos y los
//  que escribió ella en /linea/de-alyn.js), las razones, la playlist,
//  Conversemos del futuro y Futuros posibles. Los conteos, los meses, los
//  emojis y las palabras se calculan solos, así que cada cosa nueva que
//  escribas en cualquiera de esas páginas ya aparece acá sin tocar nada.
//
//  Lo de abajo es lo que no se puede calcular: qué es una "primera vez",
//  qué lugares contar, qué comimos. Cada cosa lleva el número del momento
//  donde pasó (tal como sale en el admin). Si ella todavía no ha abierto
//  ese momento, no se le muestra: así el wrapped nunca le adelanta nada.
// ══════════════════════════════════════════════════════════════════════
const WRAPPED = {
  anio:        2026,
  primeraCita: '2025-12-20',
  pololeo:     '2026-08-13',   // la misma fecha que usa el hub

  // Momentos cuyo texto no dice la fecha completa, o que son de otro año.
  // Número de momento → fecha.
  fechasExtra: {
    19: '2025-12-20',
    42: '2026-10-24',
  },

  // Las primeras veces, en orden
  primeras: [
    { momento: 19, frase: `Nuestra primera cita` },
    { momento: 15, frase: `"Me gustas, quiero estar contigo"` },
    { momento: 6,  frase: `El primer "te quiero"` },
    { momento: 41, frase: `"Quiero que seas mi polola"` },
    { momento: 16, frase: `Tu primer "te amo"` },
    { momento: 30, frase: `Nuestro primer mes` },
  ],

  // Se cuenta en cuántos momentos aparece cada uno. Salen los 5 primeros.
  lugares: [
    { emoji: `🏠`, nombre: `El depa`,     buscar: `departamento|\\bdepa\\b` },
    { emoji: `🌆`, nombre: `Placeres`,    buscar: `placeres` },
    { emoji: `⚓`, nombre: `Valparaíso`,  buscar: `valpara[ií]so` },
    { emoji: `🌙`, nombre: `Media Luna`,  buscar: `media luna` },
    { emoji: `☕`, nombre: `WIP Coffee`,  buscar: `wip coffee` },
    { emoji: `✉️`, nombre: `Fausto`,      buscar: `fausto` },
    { emoji: `📸`, nombre: `Cafeyna`,     buscar: `cafeyna` },
    { emoji: `🌊`, nombre: `Concón`,      buscar: `conc[oó]n` },
    { emoji: `📚`, nombre: `El Pasaje`,   buscar: `el pasaje` },
    { emoji: `🫖`, nombre: `Fidelio`,     buscar: `fidelio` },
  ],

  menu: [
    { emoji: `🍣`, nombre: `Sushi del Mundial`,        momento: 4 },
    { emoji: `🍌`, nombre: `Banana bread`,             momento: 6 },
    { emoji: `🍕`, nombre: `Pizzas en el MUT`,         momento: 7 },
    { emoji: `🎂`, nombre: `Una torta completa`,       momento: 11 },
    { emoji: `🍪`, nombre: `Galletas dubai`,           momento: 24 },
    { emoji: `🥐`, nombre: `Desayuno en Concón`,       momento: 26 },
    { emoji: `🦪`, nombre: `Machas a la parmesana`,    momento: 35 },
    { emoji: `🧀`, nombre: `Vino y quesitos`,          momento: 37 },
    { emoji: `🍰`, nombre: `Café y pastel en Media Luna`, momento: 40 },
    { emoji: `🥗`, nombre: `Un vegetariano nuevo`,     momento: 42 },
  ],

  cartelera: [
    { tipo: `Libro`,      nombre: `El Caballero de la Armadura Oxidada`, momento: 18 },
    { tipo: `Club`,       nombre: `La Naranja Mecánica`,  momento: 35 },
    { tipo: `Concurso`,   nombre: `ESI en 100 palabras (¡ganaste!)`, momento: 13 },
    { tipo: `Película`,   nombre: `Sentimental Value`,    momento: 15 },
    { tipo: `Película`,   nombre: `The Drama`,            momento: 20 },
    { tipo: `Película`,   nombre: `Juan Gabriel`,         momento: 22 },
    { tipo: `Show`,       nombre: `Pink Floyd`,           momento: 7 },
    { tipo: `Show`,       nombre: `Demian The Rat`,       momento: 24 },
    { tipo: `Jazz`,       nombre: `Antonio Monasterio`,   momento: 41 },
    { tipo: `Carta`,      nombre: `Pierre Curie`,         momento: 37 },
    { tipo: `Documental`, nombre: `Mon Laferte`,          momento: 43 },
  ],

  // Se cuenta cuántas veces aparece cada una en todos los momentos
  palabras: [
    { palabra: `amor`,       buscar: `\\bamor\\b` },
    { palabra: `lindo`,      buscar: `\\blind[oa]s?\\b` },
    { palabra: `rico`,       buscar: `\\bric[oa]s?\\b` },
    { palabra: `te amo`,     buscar: `te amo` },
    { palabra: `afortunado`, buscar: `afortunad[oa]s?` },
  ],

  // Razones que no se nombran en el wrapped (por número, como en el admin)
  razones: {
    ocultar:   [3, 17],
    destacada: 1,
  },

  carta: {
    titulo: `Hipnotizados por nuestros sueños`,
    fecha:  `13 de octubre`,
    suenos: [
      { emoji: `👨‍👩‍👧`, texto: `Una familia contigo` },
      { emoji: `🕊️`, texto: `Crecer en la fe a tu lado` },
      { emoji: `🌱`, texto: `Seguir desarrollando nuestra vocación` },
    ],
    cita: `Sería, sin embargo, hermoso pasar la vida uno al lado del otro, hipnotizados en nuestros sueños.`,
  },

  // De los cuatro de /futuros, el que queremos
  futuroElegido: `Nos elegimos`,

  dificiles: {
    momentos: [20, 23, 32, 33, 36],
    cita:     `Si queremos compartir nuestras vidas, es indispensable el cuidado, de las palabras y las acciones.`,
    deMomento: 23,
  },

  perfil: {
    emoji:  `📖`,
    nombre: `La romántica que no sabía que lo era`,
    rasgos: [
      `Mantiene la calma cuando todo se mueve`,
      `Convierte unos plátanos maduros en panorama`,
      `Le agrega un corazón a mi nombre`,
      `Escribe tan bien que gana concursos`,
    ],
  },

  // Copia de los premios de /momentos (MILESTONES). Si cambian allá, cámbialos acá.
  premios: {
    10:  `Café y pastel en Media Luna`,
    25:  `Un masaje`,
    50:  `El premio del día 50`,
    100: `El premio del día 100`,
  },
};
