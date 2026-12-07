// ══════════════════════════════════════════════════════════════════════
//  EJEMPLOS INVENTADOS
//  Solo se usan mientras la página no está conectada a la hoja (API_URL
//  vacía en config.js), para ver cómo funciona. No son el plan real: ese
//  vive en la Google Sheet privada, porque este repositorio es público.
// ══════════════════════════════════════════════════════════════════════
const EJEMPLOS = {
  frentes: [{ id: 'N' }, { id: 'A' }, { id: 'R' }, { id: 'O' }],
  acciones: [
    { id: 'e1', codigo: 'N1', frente: 'N', accion: 'Pedirle a cada familia que recomiende la consulta', responsable: '',   estado: 'Hecha' },
    { id: 'e2', codigo: 'N2', frente: 'N', accion: 'Visitar consultas de pediatría del barrio',          responsable: 'Sí', estado: 'Pendiente' },
    { id: 'e3', codigo: 'A1', frente: 'A', accion: 'Probar un taller grupal para padres',                responsable: '',   estado: 'Pendiente' },
    { id: 'e4', codigo: 'R1', frente: 'R', accion: 'Comparar planes de internet y teléfono',             responsable: '',   estado: 'Pendiente' },
    { id: 'e5', codigo: 'O1', frente: 'O', accion: 'Separar la cuenta de la consulta de la personal',    responsable: '',   estado: 'Pendiente' },
  ],
};
