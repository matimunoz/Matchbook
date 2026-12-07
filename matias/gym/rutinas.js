/* ══════════════════════════════════════════════════════════════════════
   RUTINAS

   Cada programa es una hoja del instructor. Cuando te den uno nuevo:
   agrégalo al final de PROGRAMAS con un id nuevo ('p2', 'p3'…) y cambia
   PROGRAMA_ACTUAL. No borres los anteriores: el historial los nombra.

   En cada ejercicio de un día:
     ej      Clave del ejercicio en ejercicios.js.
     series  Cuántas series.
     reps    Repeticiones (o vueltas) por serie.
     peso    Peso meta, en la unidad del ejercicio. Solo se usa la primera
             vez: después la página propone lo que hiciste la última vez.
   ══════════════════════════════════════════════════════════════════════ */

const DESCANSO      = 90;                       // segundos entre series
const META_SEMANAL  = 3;                        // días de gimnasio por semana
const CALENTAMIENTO = '5 minutos de caminata';

const PROGRAMA_ACTUAL = 'p1';

const PROGRAMAS = [
  {
    id: 'p1',
    nombre: 'Programa I',
    dias: [
      {
        id: 'I', nombre: 'Día I', foco: 'Piernas',
        ejercicios: [
          { ej: 'leg-extension',   series: 4, reps: 12, peso: 3 },
          { ej: 'leg-curl',        series: 4, reps: 12, peso: 3 },
          { ej: 'hip-abduction',   series: 3, reps: 20, peso: 4 },
          { ej: 'elevacion-talon', series: 4, reps: 20, peso: 3 },
          { ej: 'calf-raise',      series: 4, reps: 20, peso: 10 },
          { ej: 'belt-squat',      series: 4, reps: 12, peso: 40 },
        ],
      },
      {
        id: 'II', nombre: 'Día II', foco: 'Pecho, espalda y brazos',
        ejercicios: [
          { ej: 'press-mancuernas', series: 4, reps: 12, peso: 30 },
          { ej: 'pullover-polea',   series: 4, reps: 12, peso: 30 },
          { ej: 'curl-zottman',     series: 4, reps: 10, peso: 15 },
          { ej: 'press-jm',         series: 4, reps: 12, peso: 15 },
          { ej: 'low-row',          series: 4, reps: 12, peso: 20 },
          { ej: 'incline-press',    series: 4, reps: 12, peso: 10 },
        ],
      },
      {
        id: 'III', nombre: 'Día III', foco: 'Hombros y antebrazo',
        ejercicios: [
          { ej: 'lateral-raise',   series: 4, reps: 12, peso: 4 },
          { ej: 'gripper',         series: 4, reps: 20, peso: 30 },
          { ej: 'posterior-banca', series: 4, reps: 12, peso: 4 },
          { ej: 'farmer-walk',     series: 4, reps: 1,  peso: 55 },
          { ej: 'shoulder-press',  series: 4, reps: 12, peso: 3 },
          { ej: 'wrist-curl',      series: 4, reps: 12, peso: 2 },
        ],
      },
    ],
  },
];
