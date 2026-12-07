// ══════════════════════════════════════════════════════════════════════
//  PLAN 2027 — configuración
//
//  Las ideas NO están acá: viven en una Google Sheet privada, porque el
//  repositorio es público. Este archivo solo dice cómo se muestran.
//
//  API_URL es la URL /exec de la implementación del Apps Script
//  (apps-script.gs). No es secreta: sin la clave no devuelve nada.
//  Mientras esté vacía, la página funciona sola en este teléfono.
// ══════════════════════════════════════════════════════════════════════
const API_URL = 'https://script.google.com/macros/s/AKfycbxL7Y0mXFpp3O3wZa-Chlbbe8sDxW6ywb-SiavhToiTR2fMndqAEYJTx24H4o-GYOvuxw/exec';

// Categorías, en el orden en que se muestran. El nombre y la letra del
// código salen de acá; la hoja solo aporta, fila por fila, el id con que
// se guardan (la 1ª categoría usa la 1ª fila de la pestaña Frentes, y así).
// Por eso no hace falta renombrar nada en la hoja: basta con que tenga al
// menos tantas filas como categorías, y que no se reordenen.
const CATEGORIAS = [
  { nombre: 'Nuevos pacientes',     prefijo: 'N', emoji: '🌱' },
  { nombre: 'Ampliación de oferta', prefijo: 'A', emoji: '✨' },
  { nombre: 'Reducción de costos',  prefijo: 'R', emoji: '✂️' },
  { nombre: 'Otros',                prefijo: 'O', emoji: '📌' },
];

// Color de cada categoría, en el mismo orden. Si hay más, se repiten.
const PALETA = ['#45856A', '#5B7DAE', '#A35F78', '#B0823A', '#6F8A3A', '#3F8F8F'];
