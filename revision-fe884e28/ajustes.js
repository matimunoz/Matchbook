// ══════════════════════════════════════════════════════════════════════
//  MI CONSULTA · ajustes
//
//  Aquí no hay pacientes: esos se guardan solo en el teléfono de Alyn
//  (localStorage), nunca en el repositorio, que es público.
//
//  Lo que sí se ajusta desde aquí:
// ══════════════════════════════════════════════════════════════════════
const CONSULTA = {
  // Días en que atiende por su cuenta (0 domingo, 1 lunes … 5 viernes, 6 sábado)
  dias: [1, 5],

  // Precio con que se llena el primer paciente nuevo. Después la página
  // recuerda el precio de cada paciente y el último que usó.
  precioInicial: 25000,

  // Hasta cuántas semanas adelante se ofrecen fechas para reagendar
  semanasParaReagendar: 8,
};
