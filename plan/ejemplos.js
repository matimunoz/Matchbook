// ══════════════════════════════════════════════════════════════════════
//  EJEMPLOS INVENTADOS
//  Solo se usan mientras la página no está conectada a la hoja (API_URL
//  vacía en config.js), para ver cómo funciona. No son el plan real: ese
//  vive en la Google Sheet privada, porque este repositorio es público.
// ══════════════════════════════════════════════════════════════════════
const EJEMPLOS = {
  frentes: [
    { id: 'C', nombre: 'Captación de pacientes' },
    { id: 'T', nombre: 'Tarifas' },
    { id: 'O', nombre: 'Ampliación de oferta' },
    { id: 'A', nombre: 'Costos' },
  ],
  acciones: [
    { id: 'e1',  codigo: 'C1', frente: 'C', accion: 'Pedirle a cada familia que recomiende la consulta', inicio: '2027-01-01', limite: '2027-01-31', responsable: '', esfuerzo: 'Bajo',  impacto: 'Alto',  estado: 'En curso' },
    { id: 'e2',  codigo: 'C2', frente: 'C', accion: 'Actualizar la ficha de Google con fotos y horarios', inicio: '2027-01-01', limite: '2027-01-15', responsable: '', esfuerzo: 'Bajo',  impacto: 'Medio', estado: 'Hecha' },
    { id: 'e3',  codigo: 'C3', frente: 'C', accion: 'Visitar consultas de pediatría del barrio',          inicio: '2027-02-01', limite: '2027-04-30', responsable: 'Sí', esfuerzo: 'Alto',  impacto: 'Alto',  estado: 'Pendiente' },
    { id: 'e4',  codigo: 'T1', frente: 'T', accion: 'Escribir la lista de precios en un solo documento',  inicio: '2027-01-01', limite: '2027-01-31', responsable: '', esfuerzo: 'Bajo',  impacto: 'Medio', estado: 'Pendiente' },
    { id: 'e5',  codigo: 'T2', frente: 'T', accion: 'Mandar recordatorio de pago a fin de mes',           inicio: '2027-02-01', limite: '2027-02-28', responsable: '', esfuerzo: 'Bajo',  impacto: 'Alto',  estado: 'Pendiente' },
    { id: 'e6',  codigo: 'O1', frente: 'O', accion: 'Probar un taller grupal de prueba',                  inicio: '2027-03-01', limite: '2027-04-30', responsable: '', esfuerzo: 'Medio', impacto: 'Alto',  estado: 'Pendiente' },
    { id: 'e7',  codigo: 'O2', frente: 'O', accion: 'Preparar una charla corta para apoderados',          inicio: '2027-05-01', limite: '2027-05-31', responsable: '', esfuerzo: 'Medio', impacto: 'Medio', estado: 'Pendiente' },
    { id: 'e8',  codigo: 'O3', frente: 'O', accion: 'Abrir un canal de YouTube con consejos',             inicio: '2027-07-01', limite: '',           responsable: '', esfuerzo: 'Alto',  impacto: 'Bajo',  estado: 'Postergada' },
    { id: 'e9',  codigo: 'A1', frente: 'A', accion: 'Comparar planes de internet y teléfono',             inicio: '2027-02-01', limite: '2027-02-28', responsable: '', esfuerzo: 'Bajo',  impacto: 'Bajo',  estado: 'Pendiente' },
    { id: 'e10', codigo: 'A2', frente: 'A', accion: 'Compartir la sala con otra profesional',             inicio: '2027-03-01', limite: '2027-06-30', responsable: '', esfuerzo: 'Medio', impacto: 'Alto',  estado: 'Pendiente' },
    { id: 'e11', codigo: 'A3', frente: 'A', accion: 'Cambiar de software de agenda',                      inicio: '2027-06-01', limite: '2027-06-30', responsable: '', esfuerzo: 'Alto',  impacto: 'Bajo',  estado: 'Pendiente' },
  ],
};
