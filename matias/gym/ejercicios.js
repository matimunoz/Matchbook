/* ══════════════════════════════════════════════════════════════════════
   CATÁLOGO DE EJERCICIOS

   Un ejercicio vive acá una sola vez, aunque aparezca en varios programas.
   Así su historial y su gráfico de progreso siguen siendo el mismo cuando
   el instructor arma un programa nuevo.

   Campos:
     nombre      Como aparece en la página.
     musculo     Grupo muscular, tal como lo anota la hoja del gimnasio.
     maquina     Número pegado en la máquina. null = mancuernas libres.
     ajuste      Cómo dejar la máquina. Es el valor de partida: si lo
                 cambias desde la página, manda lo que guardaste allá.
     unidad      'placas', 'kg', 'lb' o 'kg/lado'.
     paso        Cuánto suben o bajan los botones − y +.
     medida      'reps' (si no se pone) o 'vueltas'.
     unilateral  true si se hace un lado a la vez.
     nota        Algo que conviene ver siempre (opcional).
     descanso    Segundos de descanso entre series, si no son los de
                 siempre (DESCANSO en rutinas.js).

   Nunca cambies la clave (lo que va antes de los dos puntos) de un
   ejercicio que ya tenga series anotadas: con esa clave se guarda en la
   hoja y se perdería el hilo de su historial.
   ══════════════════════════════════════════════════════════════════════ */

const EJERCICIOS = {
  /* ── Piernas ── */
  'leg-extension':   { nombre: 'Leg extension',     musculo: 'Cuádriceps', maquina: '19',  ajuste: 'R: 3 · ∡: 4',   unidad: 'placas',  paso: 1,   unilateral: true },
  'leg-curl':        { nombre: 'Leg curl',          musculo: 'Isquios',    maquina: '19',  ajuste: '∡: 4',          unidad: 'placas',  paso: 1,   unilateral: true },
  'hip-abduction':   { nombre: 'Hip abduction',     musculo: 'Abductores', maquina: '12',  ajuste: '∡: 1',          unidad: 'placas',  paso: 1 },
  'elevacion-talon': { nombre: 'Elevación de talón', musculo: 'Gemelos',   maquina: '21',  ajuste: 'Hombros: 5',    unidad: 'placas',  paso: 1 },
  'calf-raise':      { nombre: 'Calf raise',        musculo: 'Sóleo',      maquina: '22',  ajuste: '',              unidad: 'kg',      paso: 2.5 },
  'belt-squat':      { nombre: 'Belt squat',        musculo: 'Piernas',    maquina: '58',  ajuste: 'Con cinturón',  unidad: 'kg',      paso: 5,   descanso: 120 },

  /* ── Pecho, espalda y brazos ── */
  'press-mancuernas':{ nombre: 'Press con mancuernas', musculo: 'Pecho',   maquina: null,  ajuste: 'Banco plano',   unidad: 'lb',      paso: 5 },
  'pullover-polea':  { nombre: 'Pullover en polea', musculo: 'Espalda',    maquina: '41',  ajuste: 'Barra 4',       unidad: 'kg',      paso: 2.5 },
  'curl-zottman':    { nombre: 'Curl Zottman',      musculo: 'Bíceps',     maquina: null,  ajuste: '',              unidad: 'lb',      paso: 5 },
  'press-jm':        { nombre: 'Press JM',          musculo: 'Tríceps',    maquina: null,  ajuste: 'Banco plano',   unidad: 'lb',      paso: 5 },
  'low-row':         { nombre: 'Low row',           musculo: 'Espalda',    maquina: '40',  ajuste: 'A: 1',          unidad: 'kg/lado', paso: 2.5 },
  'incline-press':   { nombre: 'Incline press',     musculo: 'Pecho',      maquina: '36',  ajuste: 'A: 3',          unidad: 'kg/lado', paso: 2.5 },

  /* ── Hombros y antebrazo ── */
  'lateral-raise':   { nombre: 'Lateral raise',     musculo: 'Hombros',    maquina: '34',  ajuste: 'C/P 180',       unidad: 'placas',  paso: 1 },
  'gripper':         { nombre: 'Gripper',           musculo: 'Antebrazo',  maquina: 'B15', ajuste: '',              unidad: 'kg',      paso: 2.5, descanso: 60 },
  'posterior-banca': { nombre: 'Posterior en banca inclinada', musculo: 'Hombros', maquina: 'B9', ajuste: 'Banca a 30°', unidad: 'kg', paso: 1 },
  'farmer-walk':     { nombre: 'Farmer walk',       musculo: 'Antebrazo',  maquina: null,  ajuste: '',              unidad: 'lb',      paso: 5,   medida: 'vueltas', nota: 'Peso por mano', descanso: 120 },
  'shoulder-press':  { nombre: 'Shoulder press',    musculo: 'Hombros',    maquina: '46',  ajuste: 'R: 1',          unidad: 'placas',  paso: 1 },
  'wrist-curl':      { nombre: 'Wrist curl',        musculo: 'Antebrazo',  maquina: 'B18', ajuste: '',              unidad: 'kg',      paso: 1,   unilateral: true, descanso: 60 },
};
