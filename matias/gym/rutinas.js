/* ══════════════════════════════════════════════════════════════════════
   RUTINAS DE PARTIDA

   Estas son las del programa vigente del instructor (PROGRAMA). Las rutinas que crees o
   edites desde la página (pestaña Rutina) se guardan en la hoja, en la
   pestaña Rutinas; si una fila de la hoja tiene el mismo id que una de
   acá, manda la de la hoja.

   orden   Posición en la rotación de las oficiales (1, 2, 3). Vacío o
           ausente = rutina que no rota. Se cambia desde la página.

   En cada ejercicio:
     ej      Clave del ejercicio en ejercicios.js.
     series  Cuántas series.
     reps    Repeticiones (o vueltas) por serie.
     peso    Peso meta, en la unidad del ejercicio. Solo se usa la primera
             vez: después la página propone lo que hiciste la última vez.

   No cambies el id de una rutina que ya tenga sesiones: con ese id se
   guardan en la hoja. Cuando llegue un programa nuevo, pasa las rutinas
   de RUTINAS_BASE a RUTINAS_ANTERIORES (quedan archivadas, con su
   historial) y escribe las nuevas con ids nuevos.
   ══════════════════════════════════════════════════════════════════════ */

const DESCANSO        = 90;                       // segundos entre series
const META_SEMANAL    = 3;                        // días de gimnasio por semana
const OFICIALES_MAX   = 3;                        // rutinas que rotan
const CALENTAMIENTO   = '5 minutos de caminata';
const PROGRAMA        = 'II';                     // se anota en cada sesión

/* Programa II · 16/12/2026 · Giancarlo L.
   Series 3-4 y repeticiones en rango (8-12 o 10-15): la meta es la parte
   alta del rango; cuando la completes en todas las series, sube el peso. */
const RUTINAS_BASE = [
  {
    id: 'P2-1', nombre: 'Día 1', foco: 'Pecho, espalda y brazos', orden: 1,
    ejercicios: [
      { ej: 'press-plano-smith',     series: 4, reps: 12, peso: 30 },
      { ej: 'pullover-polea',        series: 4, reps: 15, peso: 30 },
      { ej: 'curl-martillo',         series: 4, reps: 15, peso: 20 },
      { ej: 'extension-katana',      series: 4, reps: 15, peso: 3.75 },
      { ej: 'low-row',               series: 4, reps: 12, peso: 20 },
      { ej: 'press-inclinado-smith', series: 4, reps: 12, peso: 30 },
    ],
  },
  {
    id: 'P2-2', nombre: 'Día 2', foco: 'Piernas', orden: 2,
    ejercicios: [
      { ej: 'belt-squat',      series: 4, reps: 12, peso: 40 },
      { ej: 'leg-curl',        series: 4, reps: 15, peso: 3 },
      { ej: 'leg-extension',   series: 4, reps: 15, peso: 3 },
      { ej: 'hip-abduction',   series: 4, reps: 15, peso: 4 },
      { ej: 'hip-adduction',   series: 4, reps: 15, peso: 4 },
      { ej: 'elevacion-talon', series: 4, reps: 15, peso: 3 },
    ],
  },
  {
    id: 'P2-3', nombre: 'Día 3', foco: 'Hombros y antebrazo', orden: 3,
    ejercicios: [
      { ej: 'lateral-raise',             series: 4, reps: 15, peso: 6 },
      { ej: 'gripper',                   series: 4, reps: 15, peso: 35 },
      { ej: 'vuelos-posterior-polea',    series: 4, reps: 15, peso: 2.5 },
      { ej: 'farmer-walk',               series: 4, reps: 1,  peso: 60 },
      { ej: 'shoulder-press-mancuernas', series: 4, reps: 12, peso: 20 },
    ],
  },
];

/* Programa I. Archivadas: no rotan, pero sus sesiones siguen en el historial. */
const RUTINAS_ANTERIORES = [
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
];
