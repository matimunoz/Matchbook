/* ══════════════════════════════════════════════════════════════════════
   FICHAS DE TÉCNICA

   Una por ejercicio, con la misma clave que en ejercicios.js.
     fotos    true si existen tecnica/<clave>-0.jpg (inicio) y -1.jpg (final).
              Vienen de free-exercise-db (github.com/yuhonas/free-exercise-db),
              que es de dominio público (Unlicense). Muestran el movimiento,
              no necesariamente la misma máquina de tu gimnasio.
     claves   Lo que hay que hacer bien.
     errores  Lo que se suele hacer mal.
     video    Lo que se busca en YouTube con el botón "Ver videos".

   Los ejercicios que crees desde la página no tienen ficha: se puede
   agregar acá después, con la clave que les haya tocado.
   ══════════════════════════════════════════════════════════════════════ */

const TECNICA = {
  /* ── Piernas ── */
  'leg-extension': {
    fotos: true,
    claves: [
      'La rodilla alineada con el eje de la máquina (el punto donde gira).',
      'El rodillo apoyado justo sobre el tobillo, no en el empeine.',
      'Sube hasta estirar la pierna y aprieta el cuádriceps un segundo arriba.',
      'Baja lento, en unos 2 segundos, sin dejar que las placas choquen.',
    ],
    errores: [
      'Despegar la espalda o el trasero del asiento para empujar.',
      'Patear con impulso en vez de subir controlado.',
    ],
    video: 'leg extension unilateral técnica',
  },
  'leg-curl': {
    fotos: true,
    claves: [
      'La rodilla alineada con el eje de la máquina.',
      'El rodillo apoyado sobre el talón, por detrás del tobillo.',
      'Trae el talón hacia atrás lo más que puedas y aprieta el isquio.',
      'Vuelve lento, sin dejar que la pierna se estire de golpe.',
    ],
    errores: [
      'Levantar la cadera del asiento al final del movimiento.',
      'Hacer el recorrido a medias.',
    ],
    video: 'leg curl sentado unilateral técnica',
  },
  'hip-abduction': {
    fotos: true,
    claves: [
      'Espalda apoyada en el respaldo y tómate de las manillas.',
      'Abre las piernas empujando con la parte de afuera de las rodillas.',
      'Mantén la apertura un segundo y cierra lento.',
    ],
    errores: [
      'Echar el tronco hacia adelante para ayudarte.',
      'Soltar el peso de golpe al cerrar.',
    ],
    video: 'hip abduction machine técnica',
  },
  'hip-adduction': {
    fotos: true,
    claves: [
      'Espalda apoyada en el respaldo y tómate de las manillas.',
      'Cierra las piernas apretando con la parte de adentro de los muslos.',
      'Aguanta un segundo con las piernas juntas y abre lento.',
    ],
    errores: [
      'Abrir más de lo cómodo al inicio: tira la ingle.',
      'Soltar el peso de golpe al abrir.',
    ],
    video: 'hip adduction machine técnica',
  },
  'elevacion-talon': {
    fotos: true,
    claves: [
      'Solo la punta del pie sobre el escalón, con el talón en el aire.',
      'Baja el talón hasta sentir el estiramiento del gemelo.',
      'Sube lo más alto que puedas y aguanta un segundo arriba.',
      'Rodillas estiradas pero sin bloquearlas.',
    ],
    errores: [
      'Rebotar abajo para aprovechar el impulso.',
      'Doblar las rodillas para empujar con las piernas.',
    ],
    video: 'standing calf raise machine técnica',
  },
  'calf-raise': {
    fotos: true,
    claves: [
      'Sentado, con las rodillas dobladas en 90°: así trabaja el sóleo.',
      'El cojín apoyado sobre los muslos, cerca de las rodillas.',
      'Baja el talón hasta estirar y sube completo.',
      'Pausa de un segundo arriba y otro abajo.',
    ],
    errores: [
      'Hacer repeticiones cortas y rápidas.',
      'Empujar con las manos sobre el cojín.',
    ],
    video: 'seated calf raise técnica',
  },
  'belt-squat': {
    fotos: false,
    claves: [
      'El cinturón bien ajustado a la cadera, no a la cintura.',
      'Pies al ancho de los hombros y puntas un poco hacia afuera.',
      'Baja con el pecho arriba hasta que los muslos queden paralelos al piso.',
      'Sube empujando el piso con todo el pie.',
    ],
    errores: [
      'Juntar las rodillas hacia adentro al subir.',
      'Levantar los talones.',
    ],
    video: 'belt squat técnica',
  },

  /* ── Pecho, espalda y brazos ── */
  'press-mancuernas': {
    fotos: true,
    claves: [
      'Junta los omóplatos y apóyalos en el banco; los pies firmes en el piso.',
      'Los codos a unos 45° del cuerpo, no abiertos en cruz.',
      'Baja hasta que las mancuernas lleguen al costado del pecho.',
      'Sube juntándolas arriba, sin que choquen.',
    ],
    errores: [
      'Abrir los codos a 90°, lo que carga el hombro.',
      'Despegar la cadera del banco.',
    ],
    video: 'press banca mancuernas técnica',
  },
  'pullover-polea': {
    fotos: true,
    claves: [
      'De pie, con el tronco un poco inclinado y los brazos casi estirados.',
      'Lleva la barra hasta los muslos con la fuerza de la espalda, en un arco.',
      'Los codos quedan fijos y levemente doblados todo el recorrido.',
      'Vuelve lento hasta que la barra quede a la altura de los ojos.',
    ],
    errores: [
      'Doblar los codos y convertirlo en un press de tríceps.',
      'Balancear el cuerpo para bajar la barra.',
    ],
    video: 'straight arm pulldown pullover polea técnica',
  },
  'curl-zottman': {
    fotos: true,
    claves: [
      'Sube con las palmas hacia arriba, como un curl normal.',
      'Arriba, gira las muñecas hasta que las palmas miren hacia abajo.',
      'Baja lento con las palmas hacia abajo: esa es la parte que más trabaja el antebrazo.',
      'Los codos pegados al cuerpo.',
    ],
    errores: [
      'Bajar rápido y perder la mitad del ejercicio.',
      'Balancear el cuerpo para subir.',
    ],
    video: 'zottman curl técnica',
  },
  'press-jm': {
    fotos: true,
    claves: [
      'Acostado en el banco, con los brazos estirados sobre el pecho.',
      'Baja doblando los codos y llevándolos un poco hacia adelante, hacia los pies.',
      'El peso baja hacia el cuello o el mentón, a medio camino entre un press y una extensión.',
      'Sube estirando los brazos con los tríceps.',
    ],
    errores: [
      'Abrir los codos hacia los lados.',
      'Bajar sin control cerca de la cara.',
    ],
    video: 'JM press mancuernas técnica',
  },
  'low-row': {
    fotos: true,
    claves: [
      'El pecho apoyado en el cojín y la espalda recta.',
      'Tira llevando los codos hacia atrás, pegados al cuerpo.',
      'Al final junta los omóplatos un segundo.',
      'Vuelve lento hasta estirar los brazos y sentir la espalda.',
    ],
    errores: [
      'Despegar el pecho del cojín para tirar con el cuerpo.',
      'Encoger los hombros hacia las orejas.',
    ],
    video: 'low row machine técnica',
  },
  'press-plano-smith': {
    fotos: true,
    claves: [
      'Banco plano centrado bajo la barra: que baje a la altura del pecho, a la línea de los pezones.',
      'Escápulas juntas y hacia abajo, pies firmes en el suelo.',
      'Baja controlado hasta rozar el pecho, con los codos a unos 45° del cuerpo.',
      'Empuja sin bloquear los codos arriba.',
    ],
    errores: [
      'Abrir los codos a 90°, que carga el hombro.',
      'Rebotar la barra en el pecho.',
    ],
    video: 'press banca en máquina smith técnica',
  },
  'press-inclinado-smith': {
    fotos: true,
    claves: [
      'Banco a unos 30°; la barra baja a la parte alta del pecho, bajo las clavículas.',
      'Escápulas juntas y el pecho arriba durante toda la serie.',
      'Baja lento y empuja sin bloquear los codos.',
    ],
    errores: [
      'Inclinar demasiado el banco: pasa a ser un press de hombro.',
      'Despegar el trasero del banco para empujar.',
    ],
    video: 'press inclinado smith técnica',
  },
  'curl-martillo': {
    fotos: true,
    claves: [
      'Palmas mirándose entre sí durante todo el movimiento.',
      'Codos pegados al cuerpo; solo se mueve el antebrazo.',
      'Sube hasta que el antebrazo quede casi vertical y baja lento.',
    ],
    errores: [
      'Balancear el cuerpo para subir el peso.',
      'Adelantar los codos al subir.',
    ],
    video: 'curl martillo técnica',
  },
  'extension-katana': {
    fotos: true,
    claves: [
      'Polea a la altura del pecho o más abajo, de lado; tomas el cable con la mano del lado contrario.',
      'Parte con la mano cerca del hombro contrario y el codo apuntando hacia adelante.',
      'Estira el brazo en diagonal hacia arriba y afuera, como desenvainando una espada.',
      'Vuelve lento; el codo se queda en su sitio, solo se mueve el antebrazo.',
    ],
    errores: [
      'Mover el hombro y el tronco en vez del codo.',
      'Hacer el recorrido corto por usar demasiado peso.',
    ],
    video: 'katana triceps extension cable',
  },
  'incline-press': {
    fotos: true,
    claves: [
      'Las manillas a la altura de la parte alta del pecho.',
      'Omóplatos juntos y apoyados en el respaldo.',
      'Empuja hacia arriba y adelante sin bloquear los codos.',
      'Baja lento hasta sentir el estiramiento del pecho.',
    ],
    errores: [
      'Despegar la espalda del respaldo.',
      'Subir los hombros al empujar.',
    ],
    video: 'incline chest press machine técnica',
  },

  /* ── Hombros y antebrazo ── */
  'lateral-raise': {
    fotos: true,
    claves: [
      'Sube los brazos hacia los costados hasta la altura de los hombros, no más.',
      'Los codos, un poco doblados, guían el movimiento.',
      'Piensa en llevar los codos lejos, no en subir las manos.',
      'Baja en 2 o 3 segundos.',
    ],
    errores: [
      'Encoger los hombros (trabaja el trapecio en vez del deltoides).',
      'Usar impulso con el cuerpo.',
    ],
    video: 'elevaciones laterales técnica',
  },
  'gripper': {
    fotos: false,
    claves: [
      'Siéntate derecho y toma las manillas con toda la mano.',
      'Cierra apretando fuerte hasta el final del recorrido.',
      'Aguanta un segundo cerrado y abre lento.',
    ],
    errores: [
      'Abrir de golpe y perder la fase negativa.',
      'Ayudarte con el brazo o el hombro.',
    ],
    video: 'grip machine antebrazo técnica',
  },
  'posterior-banca': {
    fotos: true,
    claves: [
      'Pecho apoyado en la banca a 30°, mirando hacia el piso.',
      'Abre los brazos hacia los lados con los codos un poco doblados.',
      'Sube hasta la altura de los hombros y junta un poco los omóplatos.',
      'Baja lento; con poco peso basta.',
    ],
    errores: [
      'Levantar el pecho de la banca.',
      'Usar demasiado peso y doblar los codos para ayudarte.',
    ],
    video: 'rear delt raise banco inclinado técnica',
  },
  'farmer-walk': {
    fotos: true,
    claves: [
      'Levanta las mancuernas como si fuera un peso muerto: con las piernas y la espalda recta.',
      'Pecho arriba, hombros atrás y abdomen apretado.',
      'Pasos cortos y firmes, sin balancear las mancuernas.',
      'Aprieta fuerte las manillas toda la vuelta.',
    ],
    errores: [
      'Encorvar la espalda o dejar caer los hombros.',
      'Inclinarte hacia un lado.',
    ],
    video: 'farmer walk técnica',
  },
  'shoulder-press': {
    fotos: true,
    claves: [
      'Espalda apoyada en el respaldo; las manillas a la altura de los hombros.',
      'Empuja hacia arriba sin bloquear los codos.',
      'Baja lento hasta que las manos queden a la altura de las orejas.',
    ],
    errores: [
      'Arquear la espalda baja para empujar.',
      'Bajar solo hasta la mitad.',
    ],
    video: 'shoulder press machine técnica',
  },
  'vuelos-posterior-polea': {
    fotos: true,
    claves: [
      'Poleas a la altura de los hombros; cruza los cables y toma cada uno con la mano contraria.',
      'Brazos casi estirados, con una leve flexión fija en el codo.',
      'Abre los brazos hacia atrás apretando la parte trasera del hombro, sin juntar los omóplatos de más.',
      'Vuelve lento hasta que las manos se crucen.',
    ],
    errores: [
      'Tirar con la espalda en vez del hombro.',
      'Doblar y estirar los codos durante el movimiento.',
    ],
    video: 'reverse fly polea deltoide posterior',
  },
  'shoulder-press-mancuernas': {
    fotos: true,
    claves: [
      'Sentado con respaldo; mancuernas a la altura de los hombros, palmas hacia adelante.',
      'Empuja hacia arriba hasta casi juntar las mancuernas, sin bloquear los codos.',
      'Baja lento hasta que las mancuernas queden a la altura de las orejas.',
    ],
    errores: [
      'Arquear la espalda baja para empujar.',
      'Bajar solo hasta la mitad.',
    ],
    video: 'press de hombros con mancuernas sentado técnica',
  },
  'wrist-curl': {
    fotos: true,
    claves: [
      'El antebrazo apoyado en el muslo o en la banca, con la muñeca afuera.',
      'Palma hacia arriba; deja que la mancuerna baje hasta los dedos.',
      'Sube doblando solo la muñeca, lo más que puedas.',
      'Un brazo a la vez, con movimiento lento.',
    ],
    errores: [
      'Levantar el antebrazo del apoyo.',
      'Hacer el movimiento muy corto.',
    ],
    video: 'wrist curl mancuerna técnica',
  },
};
