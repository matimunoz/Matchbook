// ══════════════════════════════════════════════════════════════════════
//  MI CONSULTA · ajustes
//
//  Aquí no hay pacientes: esos se guardan solo en el teléfono de Alyn
//  (localStorage), nunca en el repositorio, que es público.
//
//  La meta mensual, la boleta y el cobro de inasistencias los cambia ella
//  desde la página (sección "Ajustes"); lo de aquí son los valores con que
//  parte.
// ══════════════════════════════════════════════════════════════════════
const CONSULTA = {
  // Días en que atiende por su cuenta (0 domingo, 1 lunes … 5 viernes, 6 sábado).
  // Una sesión suelta puede caer cualquier otro día y igual aparece.
  dias: [1, 5],

  // Precio con que se llena el primer paciente nuevo. Después la página
  // recuerda el precio de cada paciente y el último que usó.
  precioInicial: 25000,

  // Hasta cuántas semanas adelante se ofrecen fechas para reagendar
  semanasParaReagendar: 8,

  // Retención de la boleta de honorarios. Sube cada año hasta 2028:
  // 2026 15,25 % · 2027 16 % · 2028 17 %
  retencion: { 2026: 0.1525, 2027: 0.16, 2028: 0.17 },

  // Valores con que parten los ajustes de la página
  emiteBoleta: true,
  cobraInasistencias: false,
  metaMensual: 0,

  // Recordatorio por WhatsApp. {paciente} es el nombre y {cuando} queda como
  // "mañana a las 15:00" o "el viernes 18 a las 16:30".
  recordatorio: "¡Hola! Te recuerdo la sesión de fonoaudiología de {paciente} {cuando}. ¡Nos vemos! 😊",

  // Feriados de Chile: esos días parten como "no atiendo". Si igual atiende,
  // lo cambia desde el día. Hay que sumar los de 2028 cuando se acerque.
  feriados: {
    "2026-01-01": "Año Nuevo",
    "2026-04-03": "Viernes Santo",
    "2026-04-04": "Sábado Santo",
    "2026-05-01": "Día del Trabajo",
    "2026-05-21": "Glorias Navales",
    "2026-06-21": "Pueblos Indígenas",
    "2026-06-29": "San Pedro y San Pablo",
    "2026-07-16": "Virgen del Carmen",
    "2026-08-15": "Asunción de la Virgen",
    "2026-09-18": "Fiestas Patrias",
    "2026-09-19": "Glorias del Ejército",
    "2026-10-12": "Encuentro de Dos Mundos",
    "2026-10-31": "Iglesias Evangélicas",
    "2026-11-01": "Todos los Santos",
    "2026-12-08": "Inmaculada Concepción",
    "2026-12-25": "Navidad",

    "2027-01-01": "Año Nuevo",
    "2027-03-26": "Viernes Santo",
    "2027-03-27": "Sábado Santo",
    "2027-05-01": "Día del Trabajo",
    "2027-05-21": "Glorias Navales",
    "2027-06-21": "Pueblos Indígenas",
    "2027-06-28": "San Pedro y San Pablo",
    "2027-07-16": "Virgen del Carmen",
    "2027-08-15": "Asunción de la Virgen",
    "2027-09-18": "Fiestas Patrias",
    "2027-09-19": "Glorias del Ejército",
    "2027-10-11": "Encuentro de Dos Mundos",
    "2027-10-31": "Iglesias Evangélicas",
    "2027-11-01": "Todos los Santos",
    "2027-12-08": "Inmaculada Concepción",
    "2027-12-25": "Navidad",
  },
};
