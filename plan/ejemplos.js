// ══════════════════════════════════════════════════════════════════════
//  EJEMPLOS INVENTADOS
//  Solo se usan mientras la página no está conectada a la hoja (API_URL
//  vacía en config.js), para ver cómo funciona. No son el plan real: ese
//  vive en la Google Sheet privada, porque este repositorio es público.
// ══════════════════════════════════════════════════════════════════════
const EJEMPLOS = {
  frentes: [
    { id: 'C', nombre: 'Captación de pacientes',
      objetivo: 'Ejemplo: sumar pacientes nuevos cada mes.',
      meta: 'Ejemplo: 3 pacientes nuevos al mes',
      resultado: 'Ejemplo: agenda llena los martes y jueves.' },
    { id: 'T', nombre: 'Tarifas',
      objetivo: 'Ejemplo: ordenar los precios y los cobros.',
      meta: 'Ejemplo: 100% de las sesiones pagadas a tiempo',
      resultado: 'Ejemplo: menos cobros pendientes a fin de mes.' },
    { id: 'O', nombre: 'Ampliación de oferta',
      objetivo: 'Ejemplo: probar un servicio nuevo.',
      meta: 'Ejemplo: 1 servicio nuevo funcionando',
      resultado: 'Ejemplo: otra fuente de ingresos además de las sesiones.' },
    { id: 'A', nombre: 'Costos',
      objetivo: 'Ejemplo: revisar en qué se va la plata de la consulta.',
      meta: 'Ejemplo: 2 gastos fijos menos',
      resultado: 'Ejemplo: más margen cada mes.' },
  ],
  acciones: [
    { id: 'e1',  codigo: 'C1', frente: 'C', accion: 'Pedirle a cada familia que recomiende la consulta', inicio: '2027-01-01', limite: '2027-01-31', responsable: '', esfuerzo: 'Bajo',  impacto: 'Alto',  estado: 'En curso',   notas: 'Ejemplo de acción en curso.' },
    { id: 'e2',  codigo: 'C2', frente: 'C', accion: 'Actualizar la ficha de Google con fotos y horarios', inicio: '2027-01-01', limite: '2027-01-15', responsable: '', esfuerzo: 'Bajo',  impacto: 'Medio', estado: 'Hecha',      notas: '' },
    { id: 'e3',  codigo: 'C3', frente: 'C', accion: 'Visitar consultas de pediatría del barrio',          inicio: '2027-02-01', limite: '2027-04-30', responsable: '', esfuerzo: 'Alto',  impacto: 'Alto',  estado: 'Pendiente',  notas: '' },
    { id: 'e4',  codigo: 'T1', frente: 'T', accion: 'Escribir la lista de precios en un solo documento',  inicio: '2027-01-01', limite: '2027-01-31', responsable: '', esfuerzo: 'Bajo',  impacto: 'Medio', estado: 'Pendiente',  notas: '' },
    { id: 'e5',  codigo: 'T2', frente: 'T', accion: 'Mandar recordatorio de pago a fin de mes',           inicio: '2027-02-01', limite: '2027-02-28', responsable: '', esfuerzo: 'Bajo',  impacto: 'Alto',  estado: 'Pendiente',  notas: '' },
    { id: 'e6',  codigo: 'O1', frente: 'O', accion: 'Probar un taller grupal de prueba',                  inicio: '2027-03-01', limite: '2027-04-30', responsable: '', esfuerzo: 'Medio', impacto: 'Alto',  estado: 'Pendiente',  notas: '' },
    { id: 'e7',  codigo: 'O2', frente: 'O', accion: 'Preparar una charla corta para apoderados',          inicio: '2027-05-01', limite: '2027-05-31', responsable: '', esfuerzo: 'Medio', impacto: 'Medio', estado: 'Pendiente',  notas: '' },
    { id: 'e8',  codigo: 'O3', frente: 'O', accion: 'Abrir un canal de YouTube con consejos',             inicio: '2027-07-01', limite: '',           responsable: '', esfuerzo: 'Alto',  impacto: 'Bajo',  estado: 'Postergada', notas: 'Ejemplo de acción postergada.' },
    { id: 'e9',  codigo: 'A1', frente: 'A', accion: 'Comparar planes de internet y teléfono',             inicio: '2027-02-01', limite: '2027-02-28', responsable: '', esfuerzo: 'Bajo',  impacto: 'Bajo',  estado: 'Pendiente',  notas: '' },
    { id: 'e10', codigo: 'A2', frente: 'A', accion: 'Compartir la sala con otra profesional',             inicio: '2027-03-01', limite: '2027-06-30', responsable: '', esfuerzo: 'Medio', impacto: 'Alto',  estado: 'Pendiente',  notas: '' },
    { id: 'e11', codigo: 'A3', frente: 'A', accion: 'Cambiar de software de agenda',                      inicio: '2027-06-01', limite: '2027-06-30', responsable: '', esfuerzo: 'Alto',  impacto: 'Bajo',  estado: 'Pendiente',  notas: '' },
  ],
};
