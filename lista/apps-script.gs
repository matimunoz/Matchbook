/* ══════════════════════════════════════════════════════════════════════
   LISTA COMPARTIDA — backend en Google Apps Script

   Este archivo vive en el repositorio a propósito: el script de reservas
   solo existe en el editor y eso ya costó un bug caro. Si editas allá,
   pega el cambio acá también.

   CÓMO MONTARLO
   1. Crea un Google Sheet NUEVO (no uses el de reservas: ese tiene datos
      personales y debe seguir restringido).
   2. Extensiones → Apps Script. Borra lo que haya y pega este archivo.
   3. Cambia TOKEN por una frase cualquiera, larga y sin espacios, y pon en
      HOJA_ID el ID de la hoja (lo que va entre /d/ y /edit en su URL).
   4. Implementar → Nueva implementación → Aplicación web.
         Ejecutar como:  Yo
         Quién accede:   Cualquier persona
   5. Copia la URL que termina en /exec y pégala en index.html (API_URL),
      junto con el mismo TOKEN.

   La pestaña se crea sola la primera vez.
   ══════════════════════════════════════════════════════════════════════ */

const HOJA    = 'Lista';
const TOKEN   = 'lista-36c79ab4fe84d48c04076ec9b3bef819';
const HOJA_ID = '1k1FQN1oyDxLfDliNuirvZCj_i59ts4M_N_vEMOCUluE';

/* Siempre por nombre, nunca por posición: getSheets()[0] es posicional y
   deja de apuntar a la hoja correcta si alguien reordena las pestañas. */
function hojaLista_(ss) {
  let h = ss.getSheetByName(HOJA);
  if (!h) {
    h = ss.insertSheet(HOJA);
    h.appendRow(['id', 'texto', 'categoria', 'quien', 'creado', 'hecho', 'hechoPor']);
  }
  return h;
}

function doGet(e) {
  const p  = (e && e.parameter) || {};
  const cb = p.cb || 'callback';
  let salida;

  try {
    if (p.token !== TOKEN) throw new Error('No autorizado');

    /* Por ID y no getActiveSpreadsheet(): este proyecto no quedó ligado a
       la hoja, y en una app web suelta getActiveSpreadsheet() da null. */
    const ss = SpreadsheetApp.openById(HOJA_ID);

    /* Lo de /viaje/ va en sus propias pestañas y responde aparte. */
    if (String(p.accion || '').indexOf('viaje-') === 0) {
      return responder_(cb, viaje_(ss, p));
    }

    const h  = hojaLista_(ss);

    if (p.accion && p.accion !== 'listar') {
      const lock = LockService.getScriptLock();
      lock.waitLock(20000);
      try {
        if (p.accion === 'agregar')  agregar_(h, p);
        if (p.accion === 'alternar') alternar_(h, p);
        if (p.accion === 'borrar')   borrar_(h, p);
        SpreadsheetApp.flush();
      } finally {
        lock.releaseLock();
      }
    }

    salida = { ok: true, items: leer_(h) };
  } catch (err) {
    salida = { ok: false, error: String((err && err.message) || err) };
  }

  return responder_(cb, salida);
}

function responder_(cb, salida) {
  return ContentService
    .createTextOutput(cb + '(' + JSON.stringify(salida) + ')')
    .setMimeType(ContentService.MimeType.JAVASCRIPT);
}

/* ── Viaje (/viaje/): gastos, listas y diario ───────────────────────────
   Cada acción responde con todo: { gastos, items, diario }. La página solo
   muestra el diario y la edición de gastos si la respuesta trae "diario".
   Los id los crea el teléfono, para que reintentar un envío no duplique.
   Por lo mismo, cambiar o borrar algo que ya no está no es un error. */
const HOJA_VIAJE  = 'Viaje';
const HOJA_LISTAS = 'Viaje listas';
const HOJA_DIARIO = 'Viaje diario';

function viaje_(ss, p) {
  const lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    const nueva  = !ss.getSheetByName(HOJA_LISTAS);
    const gastos = pestana_(ss, HOJA_VIAJE, ['id', 'fecha', 'texto', 'monto', 'quien', 'creado']);
    const listas = pestana_(ss, HOJA_LISTAS, ['id', 'lista', 'texto', 'quien', 'limite', 'hecho', 'creado']);
    const diario = pestana_(ss, HOJA_DIARIO, ['id', 'fecha', 'quien', 'texto', 'cambiado']);

    /* Las listas parten con lo que trae viaje/listas.js, una sola vez. */
    if (nueva && p.base) JSON.parse(p.base).forEach(it => itemAgregar_(listas, it));

    if (p.accion === 'viaje-agregar')      gastoAgregar_(gastos, p);
    if (p.accion === 'viaje-borrar')       quitar_(gastos, p.id);
    if (p.accion === 'viaje-gasto-cambiar') gastoCambiar_(gastos, p);
    if (p.accion === 'viaje-nota')         notaGuardar_(diario, p);
    if (p.accion === 'viaje-item-agregar') itemAgregar_(listas, p);
    if (p.accion === 'viaje-item-cambiar') itemCambiar_(listas, p);
    if (p.accion === 'viaje-item-borrar')  quitar_(listas, p.id);
    SpreadsheetApp.flush();

    return {
      ok: true,
      gastos: filas_(gastos).map(f => ({
        id: String(f[0]), fecha: String(f[1]), texto: String(f[2]),
        monto: Number(f[3]) || 0, quien: String(f[4])
      })),
      items: filas_(listas).map(f => ({
        id: String(f[0]), lista: String(f[1]), texto: String(f[2]),
        quien: String(f[3]), limite: String(f[4]), hecho: String(f[5])
      })),
      diario: filas_(diario).map(f => ({
        fecha: String(f[1]), quien: String(f[2]), texto: String(f[3])
      }))
    };
  } finally {
    lock.releaseLock();
  }
}

function pestana_(ss, nombre, cabecera) {
  let h = ss.getSheetByName(nombre);
  if (!h) {
    h = ss.insertSheet(nombre);
    h.appendRow(cabecera);
  }
  return h;
}

function filas_(h) {
  return h.getDataRange().getValues().slice(1).filter(f => String(f[0]).length);
}

/* Número de fila de ese id, o 0 si no está */
function filaDe_(h, id) {
  if (!id) return 0;
  return h.getDataRange().getValues().map(f => String(f[0])).indexOf(String(id), 1) + 1;
}

function quitar_(h, id) {
  const fila = filaDe_(h, id);
  if (fila) h.deleteRow(fila);
}

function gastoAgregar_(h, p) {
  if (filaDe_(h, p.id)) return;
  const texto = String(p.texto || '').trim();
  const monto = Math.round(Number(p.monto));
  if (!p.id || !texto || !(monto > 0) || !/^(antes|\d{4}-\d{2}-\d{2})$/.test(p.fecha || '')) {
    throw new Error('Gasto incompleto');
  }
  const n = h.getLastRow() + 1;
  h.getRange(n, 1, 1, 3).setNumberFormat('@').setValues([[String(p.id), p.fecha, texto.slice(0, 200)]]);
  h.getRange(n, 4).setValue(monto);
  h.getRange(n, 5).setNumberFormat('@').setValue(String(p.quien || ''));
  h.getRange(n, 6).setValue(new Date());
}

/* Cambia solo los campos que vienen y son válidos */
function gastoCambiar_(h, p) {
  const fila = filaDe_(h, p.id);
  if (!fila) return;
  const texto = String(p.texto || '').trim();
  const monto = Math.round(Number(p.monto));
  if (texto) h.getRange(fila, 3).setNumberFormat('@').setValue(texto.slice(0, 200));
  if (monto > 0) h.getRange(fila, 4).setValue(monto);
  if (p.quien) h.getRange(fila, 5).setNumberFormat('@').setValue(String(p.quien));
}

/* Una nota por persona y por día. Guardarla vacía la quita. */
function notaGuardar_(h, p) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(p.fecha || '') || !p.quien) throw new Error('Nota incompleta');
  const id = p.fecha + ' ' + p.quien;
  const texto = String(p.texto || '').trim();
  if (!texto) { quitar_(h, id); return; }
  const n = filaDe_(h, id) || h.getLastRow() + 1;
  h.getRange(n, 1, 1, 4).setNumberFormat('@').setValues([[id, p.fecha, String(p.quien), texto.slice(0, 500)]]);
  h.getRange(n, 5).setValue(new Date());
}

function itemAgregar_(h, p) {
  if (filaDe_(h, p.id)) return;
  const texto = String(p.texto || '').trim();
  if (!p.id || !texto || ['pendientes', 'llevar'].indexOf(p.lista) < 0) {
    throw new Error('Ítem incompleto');
  }
  const n = h.getLastRow() + 1;
  h.getRange(n, 1, 1, 6).setNumberFormat('@').setValues([[
    String(p.id), p.lista, texto.slice(0, 200), String(p.quien || ''), String(p.limite || ''), String(p.hecho || '')
  ]]);
  h.getRange(n, 7).setValue(new Date());
}

/* Cambia solo los campos que vienen */
function itemCambiar_(h, p) {
  const fila = filaDe_(h, p.id);
  if (!fila) return;
  ['texto', 'quien', 'limite', 'hecho'].forEach((campo, i) => {
    if (p[campo] === undefined || (campo === 'texto' && !p.texto.trim())) return;
    h.getRange(fila, 3 + i).setNumberFormat('@').setValue(String(p[campo]).slice(0, 200));
  });
}

function leer_(h) {
  const filas = h.getDataRange().getValues();
  filas.shift();                      // cabecera
  return filas
    .filter(f => String(f[0]).length)
    .map(f => ({
      id:        String(f[0]),
      texto:     String(f[1]),
      categoria: String(f[2]),
      quien:     String(f[3]),
      hecho:     f[5] ? String(f[5]) : '',
      hechoPor:  f[6] ? String(f[6]) : ''
    }));
}

function agregar_(h, p) {
  const texto = String(p.texto || '').trim();
  if (!texto) throw new Error('Texto vacío');

  /* Formato texto ('@') antes de escribir: si no, Sheets convierte "1/2" o
     "1 de diciembre de 2026" en fechas y String() las devuelve en inglés. */
  const fila = h.getLastRow() + 1;
  h.getRange(fila, 1, 1, 4).setNumberFormat('@').setValues([[
    'i' + Date.now(),
    texto.slice(0, 200),
    String(p.categoria || 'Otros'),
    String(p.quien || '')
  ]]);
  h.getRange(fila, 5).setValue(new Date());
}

function alternar_(h, p) {
  const fila = buscarFila_(h, p.id);
  const celdas = h.getRange(fila, 6, 1, 2).setNumberFormat('@');
  const yaEstaba = h.getRange(fila, 6).getValue();
  if (yaEstaba) {
    celdas.setValues([['', '']]);
  } else {
    celdas.setValues([[String(p.fecha || ''), String(p.quien || '')]]);
  }
}

function borrar_(h, p) {
  h.deleteRow(buscarFila_(h, p.id));
}

function buscarFila_(h, id) {
  const ids = h.getRange(1, 1, h.getLastRow(), 1).getValues();
  for (let i = 1; i < ids.length; i++) {
    if (String(ids[i][0]) === String(id)) return i + 1;
  }
  throw new Error('No encontrado: ' + id);
}
