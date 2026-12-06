// ══════════════════════════════════════════════════════════════════════
//  EJEMPLOS INVENTADOS
//  Solo se usan mientras la página no está conectada a la hoja (API_URL
//  vacía en config.js), para ver cómo funciona. No son el plan real: ese
//  vive en la Google Sheet privada, porque este repositorio es público.
// ══════════════════════════════════════════════════════════════════════
const EJEMPLOS = {
  frentes: [
    { id: 'N', nombre: 'Nuevos pacientes' },
    { id: 'A', nombre: 'Ampliación de oferta' },
    { id: 'R', nombre: 'Reducción de costos' },
    { id: 'O', nombre: 'Otros' },
  ],
  acciones: [
    { id: 'e1',  codigo: 'N1', frente: 'N', accion: 'Pedirle a cada familia que recomiende la consulta', inicio: '2027-01-01', limite: '2027-01-31', responsable: '', esfuerzo: 'Bajo',  impacto: 'Alto',  estado: 'En curso' },
    { id: 'e2',  codigo: 'N2', frente: 'N', accion: 'Actualizar la ficha de Google con fotos y horarios', inicio: '2027-01-01', limite: '2027-01-15', responsable: '', esfuerzo: 'Bajo',  impacto: 'Medio', estado: 'Hecha' },
    { id: 'e3',  codigo: 'N3', frente: 'N', accion: 'Visitar consultas de pediatría del barrio',          inicio: '2027-02-01', limite: '2027-04-30', responsable: 'Sí', esfuerzo: 'Alto',  impacto: 'Alto',  estado: 'Pendiente' },
    { id: 'e4',  codigo: 'O1', frente: 'O', accion: 'Escribir la lista de precios en un solo documento',  inicio: '2027-01-01', limite: '2027-01-31', responsable: '', esfuerzo: 'Bajo',  impacto: 'Medio', estado: 'Pendiente' },
    { id: 'e5',  codigo: 'O2', frente: 'O', accion: 'Mandar recordatorio de pago a fin de mes',           inicio: '2027-02-01', limite: '2027-02-28', responsable: '', esfuerzo: 'Bajo',  impacto: 'Alto',  estado: 'Pendiente' },
    { id: 'e6',  codigo: 'A1', frente: 'A', accion: 'Probar un taller grupal de prueba',                  inicio: '2027-03-01', limite: '2027-04-30', responsable: '', esfuerzo: 'Medio', impacto: 'Alto',  estado: 'Pendiente' },
    { id: 'e7',  codigo: 'A2', frente: 'A', accion: 'Preparar una charla corta para apoderados',          inicio: '2027-05-01', limite: '2027-05-31', responsable: '', esfuerzo: 'Medio', impacto: 'Medio', estado: 'Pendiente' },
    { id: 'e8',  codigo: 'A3', frente: 'A', accion: 'Abrir un canal de YouTube con consejos',             inicio: '2027-07-01', limite: '',           responsable: '', esfuerzo: 'Alto',  impacto: 'Bajo',  estado: 'Postergada' },
    { id: 'e9',  codigo: 'R1', frente: 'R', accion: 'Comparar planes de internet y teléfono',             inicio: '2027-02-01', limite: '2027-02-28', responsable: '', esfuerzo: 'Bajo',  impacto: 'Bajo',  estado: 'Pendiente' },
    { id: 'e10', codigo: 'R2', frente: 'R', accion: 'Compartir la sala con otra profesional',             inicio: '2027-03-01', limite: '2027-06-30', responsable: '', esfuerzo: 'Medio', impacto: 'Alto',  estado: 'Pendiente' },
    { id: 'e11', codigo: 'R3', frente: 'R', accion: 'Cambiar de software de agenda',                      inicio: '2027-06-01', limite: '2027-06-30', responsable: '', esfuerzo: 'Alto',  impacto: 'Bajo',  estado: 'Pendiente' },
  ],
};
