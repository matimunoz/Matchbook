/* ══════════════════════════════════════════════════════════════════════
   PLAN 2027 DE LA CONSULTA — backend en Google Apps Script

   Este archivo vive en el repositorio a propósito (como el de la lista):
   si editas en el editor de Apps Script, pega el cambio acá también.

   NO lleva datos ni la clave: el repositorio es público. La clave y el ID
   de la hoja quedan en las Propiedades del script, y los datos iniciales
   vienen en un archivo aparte (semilla-plan.gs) que no se sube a GitHub.

   CÓMO MONTARLO
   1. Crea una Google Sheet NUEVA, por ejemplo "Plan 2027 consulta".
      No uses la de la lista ni la de reservas.
   2. En la hoja: Extensiones → Apps Script. Borra lo que haya y pega este
      archivo. Agrega un segundo archivo (＋ → Secuencia de comandos),
      llámalo "semilla-plan" y pega ahí el contenido de semilla-plan.gs.
   3. Configuración del proyecto (engranaje) → Propiedades de la secuencia
      de comandos → Agregar propiedad:  CLAVE = una frase que ambos
      recuerden (es lo que van a escribir una vez en cada teléfono).
   4. Vuelve al editor, elige la función "instalar" y presiona Ejecutar.
      Pide permisos la primera vez. Crea las pestañas Frentes y Acciones y
      carga los datos iniciales. Si las pestañas ya tienen datos, no los toca.
      Después puedes borrar el archivo semilla-plan.
   5. Implementar → Nueva implementación → Aplicación web.
         Ejecutar como:  Yo
         Quién accede:   Cualquier persona
   6. Copia la URL que termina en /exec y pégala en config.js (API_URL).

   Si después cambias este archivo: Implementar → Gestionar implementaciones
   → editar → Versión nueva. Así la URL /exec no cambia.
   ══════════════════════════════════════════════════════════════════════ */

const HOJA_FRENTES  = 'Frentes';
const HOJA_ACCIONES = 'Acciones';

const COLS_FRENTES  = ['id', 'nombre', 'objetivo', 'meta', 'resultado'];
const COLS_ACCIONES = ['id', 'codigo', 'frente', 'accion', 'inicio', 'limite',
                       'responsable', 'esfuerzo', 'impacto', 'estado', 'notas', 'actualizado'];

const NIVELES = ['Bajo', 'Medio', 'Alto'];
const ESTADOS = ['Pendiente', 'En curso', 'Hecha', 'Postergada'];

/* ── Instalación (se ejecuta a mano, una vez, desde el editor) ───────── */
function instalar() {
  const props = PropertiesService.getScriptProperties();
  if (!props.getProperty('CLAVE')) {
    throw new Error('Falta la propiedad CLAVE: agrégala en Configuración del proyecto → Propiedades de la secuencia de comandos.');
  }

  // Este script está ligado a la hoja, así que acá getActiveSpreadsheet()
  // sí funciona. La app web la abre después por ID, que no falla nunca.
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  if (!ss) throw new Error('Abre el editor desde la hoja: Extensiones → Apps Script.');
  props.setProperty('HOJA_ID', ss.getId());

  const hf = hoja_(ss, HOJA_FRENTES, COLS_FRENTES);
  const ha = hoja_(ss, HOJA_ACCIONES, COLS_ACCIONES);

  if (typeof SEMILLA === 'undefined') {
    Logger.log('Listo. No encontré SEMILLA, así que las pestañas quedaron vacías.');
    return;
  }
  if (hf.getLastRow() === 1) {
    SEMILLA.frentes.forEach(f => escribirFila_(hf, hf.getLastRow() + 1, COLS_FRENTES, f));
  }
  if (ha.getLastRow() === 1) {
    SEMILLA.acciones.forEach((a, i) => escribirFila_(ha, ha.getLastRow() + 1, COLS_ACCIONES,
      Object.assign({ id: 's' + (i + 1), responsable: '', notas: '', actualizado: '' }, a)));
  }
  Logger.log('Listo: ' + (hf.getLastRow() - 1) + ' frentes y ' + (ha.getLastRow() - 1) + ' acciones.');
}

/* ── App web ─────────────────────────────────────────────────────────── */
function doGet(e) {
  const p  = (e && e.parameter) || {};
  const cb = /^[A-Za-z0-9_]+$/.test(p.cb || '') ? p.cb : 'callback';
  let salida;

  try {
    const props = PropertiesService.getScriptProperties();
    const clave = props.getProperty('CLAVE');
    if (!clave || p.clave !== clave) throw new Error('Clave incorrecta');

    /* Siempre por ID y por nombre de pestaña, nunca por posición. */
    const ss = SpreadsheetApp.openById(props.getProperty('HOJA_ID'));
    const hf = hoja_(ss, HOJA_FRENTES, COLS_FRENTES);
    const ha = hoja_(ss, HOJA_ACCIONES, COLS_ACCIONES);

    if (p.accion === 'guardar' || p.accion === 'borrar') {
      const lock = LockService.getScriptLock();
      lock.waitLock(20000);
      try {
        if (p.accion === 'guardar') guardar_(ha, leer_(hf, COLS_FRENTES), p);
        if (p.accion === 'borrar')  ha.deleteRow(buscarFila_(ha, p.id));
        SpreadsheetApp.flush();
      } finally {
        lock.releaseLock();
      }
    }

    salida = { ok: true, frentes: leer_(hf, COLS_FRENTES), acciones: leer_(ha, COLS_ACCIONES) };
  } catch (err) {
    salida = { ok: false, error: String((err && err.message) || err) };
  }

  return ContentService
    .createTextOutput(cb + '(' + JSON.stringify(salida) + ')')
    .setMimeType(ContentService.MimeType.JAVASCRIPT);
}

/* ── Hoja ────────────────────────────────────────────────────────────── */
function hoja_(ss, nombre, cols) {
  let h = ss.getSheetByName(nombre);
  if (!h) {
    h = ss.insertSheet(nombre);
    h.getRange(1, 1, 1, cols.length).setValues([cols]).setFontWeight('bold');
    h.setFrozenRows(1);
  }
  return h;
}

function leer_(h, cols) {
  if (h.getLastRow() < 2) return [];
  const tz = Session.getScriptTimeZone();
  return h.getRange(2, 1, h.getLastRow() - 1, cols.length).getValues()
    .filter(f => String(f[0]).length)
    .map(f => {
      const o = {};
      cols.forEach((c, i) => {
        const v = f[i];
        // Si alguien escribe una fecha a mano en la hoja, Sheets la guarda
        // como fecha y no como texto: se devuelve igual como AAAA-MM-DD.
        o[c] = v instanceof Date ? Utilities.formatDate(v, tz, 'yyyy-MM-dd') : String(v);
      });
      return o;
    });
}

/* Todo como texto ('@'): si no, Sheets convierte "2027-01-31" o "1/2" en
   fechas y String() las devuelve en inglés. */
function escribirFila_(h, fila, cols, obj) {
  h.getRange(fila, 1, 1, cols.length).setNumberFormat('@')
   .setValues([cols.map(c => obj[c] == null ? '' : String(obj[c]))]);
}

function buscarFila_(h, id) {
  const ids = h.getRange(1, 1, h.getLastRow(), 1).getValues();
  for (let i = 1; i < ids.length; i++) {
    if (String(ids[i][0]) === String(id)) return i + 1;
  }
  throw new Error('Esa acción ya no existe. Recarga la página.');
}

/* ── Guardar (nueva o editada) ───────────────────────────────────────── */
function guardar_(ha, frentes, p) {
  const accion = String(p.accionTexto || '').trim().slice(0, 300);
  if (!accion) throw new Error('Falta la acción');
  if (!frentes.some(f => f.id === p.frente)) throw new Error('Frente desconocido');

  const fecha = v => {
    v = String(v || '').trim();
    if (v && !/^\d{4}-\d{2}-\d{2}$/.test(v)) throw new Error('Fecha inválida: ' + v);
    return v;
  };
  const inicio = fecha(p.inicio), limite = fecha(p.limite);
  if (inicio && limite && inicio > limite) throw new Error('La fecha de inicio es posterior a la fecha límite');

  const elegir = (v, lista, porDefecto) => lista.indexOf(v) >= 0 ? v : porDefecto;
  const actuales = leer_(ha, COLS_ACCIONES);
  const previa = p.id ? actuales.find(a => a.id === p.id) : null;
  if (p.id && !previa) throw new Error('Esa acción ya no existe. Recarga la página.');

  // El código lo pone el servidor: el siguiente número libre del frente.
  // Si se cambia de frente, se renumera; si alguien lo escribió a mano, se respeta.
  let codigo = String(p.codigo || '').trim().slice(0, 10);
  const cambioFrente = previa && previa.frente !== p.frente && codigo === previa.codigo;
  if (!codigo || cambioFrente) {
    const usados = actuales
      .filter(a => a.codigo.indexOf(p.frente) === 0)
      .map(a => parseInt(a.codigo.slice(p.frente.length), 10) || 0);
    codigo = p.frente + (Math.max(0, ...usados) + 1);
  }

  const obj = {
    id:          previa ? previa.id : 'a' + Date.now(),
    codigo,
    frente:      p.frente,
    accion,
    inicio,
    limite,
    responsable: String(p.responsable || '').trim().slice(0, 60),
    esfuerzo:    elegir(p.esfuerzo, NIVELES, 'Medio'),
    impacto:     elegir(p.impacto,  NIVELES, 'Medio'),
    estado:      elegir(p.estado,   ESTADOS, 'Pendiente'),
    notas:       String(p.notas || '').trim().slice(0, 1000),
    actualizado: Utilities.formatDate(new Date(), Session.getScriptTimeZone(), 'yyyy-MM-dd HH:mm'),
  };

  const fila = previa ? buscarFila_(ha, previa.id) : ha.getLastRow() + 1;
  escribirFila_(ha, fila, COLS_ACCIONES, obj);
}
