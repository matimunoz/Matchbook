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

// Período del plan. Las fechas de este año se muestran sin el año.
const PERIODO = { desde: '2027-01', hasta: '2027-06' };

// Categorías del plan, en el orden en que se muestran. El nombre y la letra
// del código salen de acá; la hoja solo aporta, fila por fila, el id con que
// se guardan (la 1ª categoría usa la 1ª fila de la pestaña Frentes, y así).
// Por eso no hace falta renombrar nada en la hoja: basta con que tenga al
// menos tantas filas como categorías, y que no se reordenen.
const CATEGORIAS = [
  { nombre: 'Nuevos pacientes',     prefijo: 'N' },
  { nombre: 'Ampliación de oferta', prefijo: 'A' },
  { nombre: 'Reducción de costos',  prefijo: 'R' },
  { nombre: 'Otros',                prefijo: 'O' },
];

// Color de cada frente, según el orden en que aparecen en la hoja
// (el primero toma el primer color, y así). Si hay más frentes, se repiten.
const PALETA_FRENTES = ['#45856A', '#5B7DAE', '#A35F78', '#B0823A', '#6F8A3A', '#3F8F8F'];

// Escala de color de esfuerzo e impacto. Poco esfuerzo es bueno (verde) y
// mucho esfuerzo cuesta (terracota); el impacto va de gris a azul intenso.
const COLORES_NIVEL = {
  esfuerzo: {
    Bajo:  { c: '#3F8A5E', bg: '#E3F2E7' },
    Medio: { c: '#B07A1E', bg: '#FBF0DC' },
    Alto:  { c: '#B4533F', bg: '#FAE6E1' },
  },
  impacto: {
    Bajo:  { c: '#7D8B93', bg: '#EEF1F3' },
    Medio: { c: '#4F7DB0', bg: '#E5EDF7' },
    Alto:  { c: '#2B5795', bg: '#D9E4F4' },
  },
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
