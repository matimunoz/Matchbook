// ══════════════════════════════════════════════════════════════════════
//  PLAN 2027 DE LA CONSULTA — configuración
//
//  Las acciones y los frentes NO están acá: viven en una Google Sheet
//  privada, porque el repositorio es público y el plan trae ingresos y
//  tarifas de la consulta. Este archivo solo dice cómo se muestran.
//
//  API_URL es la URL /exec de la implementación del Apps Script
//  (apps-script.gs). No es secreta: sin la clave no devuelve nada.
//  Mientras esté vacía, la página funciona sola en este teléfono.
// ══════════════════════════════════════════════════════════════════════
const API_URL = 'https://script.google.com/macros/s/AKfycbxL7Y0mXFpp3O3wZa-Chlbbe8sDxW6ywb-SiavhToiTR2fMndqAEYJTx24H4o-GYOvuxw/exec';

const NIVELES = ['Bajo', 'Medio', 'Alto'];
const ESTADOS = ['Pendiente', 'En curso', 'Hecha', 'Postergada'];

// Sugerencias para el campo Responsable (se puede escribir cualquier otro)
const PERSONAS = ['Alyn', 'Matías'];

// Meses de la vista por mes. Lo que cae antes o después va a sus propios grupos.
const PERIODO = { desde: '2027-01', hasta: '2027-06' };

// Color de cada frente, por su prefijo. Un frente nuevo sin color usa el gris.
// N = Nuevos pacientes · A = Ampliación de oferta · R = Reducción de costos · O = Otros
const COLORES_FRENTE = {
  N: '#45856A',
  A: '#5B7DAE',
  R: '#A35F78',
  O: '#8A8270',
};

// Matriz esfuerzo‑impacto. Las cuatro esquinas son los cuadrantes; lo que
// tiene algún valor "Medio" queda sobre la línea que los separa.
const CUADRANTES = {
  'Bajo|Alto':  { nombre: 'Hacer ya',         emoji: '⚡' },
  'Alto|Alto':  { nombre: 'Proyectos clave',  emoji: '🏗️' },
  'Bajo|Bajo':  { nombre: 'Si sobra tiempo',  emoji: '🌤️' },
  'Alto|Bajo':  { nombre: 'Postergar',        emoji: '⏸️' },
  'Medio|Alto': { nombre: 'Entre Hacer ya y Proyectos clave' },
  'Bajo|Medio': { nombre: 'Entre Hacer ya y Si sobra tiempo' },
  'Alto|Medio': { nombre: 'Entre Proyectos clave y Postergar' },
  'Medio|Bajo': { nombre: 'Entre Si sobra tiempo y Postergar' },
  'Medio|Medio':{ nombre: 'Al centro de la matriz' },
};
