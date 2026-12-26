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

    /* Gastos de /viaje/: van en su propia pestaña y responden aparte. */
    if (String(p.accion || '').indexOf('viaje-') === 0) {
      return responder_(cb, { ok: true, gastos: viaje_(ss, p) });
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

/* ── Gastos del viaje (/viaje/) ─────────────────────────────────────────
   El id lo crea el teléfono, para que reintentar un envío no lo duplique.
   Por lo mismo, borrar algo que ya no está no es un error. */
const HOJA_VIAJE = 'Viaje';

function viaje_(ss, p) {
  const lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    let h = ss.getSheetByName(HOJA_VIAJE);
    if (!h) {
      h = ss.insertSheet(HOJA_VIAJE);
      h.appendRow(['id', 'fecha', 'texto', 'monto', 'quien', 'creado']);
    }
    const ids  = h.getDataRange().getValues().map(f => String(f[0]));
    const fila = ids.indexOf(String(p.id || ''), 1) + 1;   // 0 si no está

    if (p.accion === 'viaje-agregar' && !fila) {
      const texto = String(p.texto || '').trim();
      const monto = Math.round(Number(p.monto));
      if (!p.id || !texto || !(monto > 0) || !/^\d{4}-\d{2}-\d{2}$/.test(p.fecha || '')) {
        throw new Error('Gasto incompleto');
      }
      const n = h.getLastRow() + 1;
      h.getRange(n, 1, 1, 3).setNumberFormat('@').setValues([[String(p.id), p.fecha, texto.slice(0, 200)]]);
      h.getRange(n, 4).setValue(monto);
      h.getRange(n, 5).setNumberFormat('@').setValue(String(p.quien || ''));
      h.getRange(n, 6).setValue(new Date());
    }
    if (p.accion === 'viaje-borrar' && p.id && fila) h.deleteRow(fila);
    SpreadsheetApp.flush();

    return h.getDataRange().getValues().slice(1)
      .filter(f => String(f[0]).length)
      .map(f => ({
        id: String(f[0]), fecha: String(f[1]), texto: String(f[2]),
        monto: Number(f[3]) || 0, quien: String(f[4])
      }));
  } finally {
    lock.releaseLock();
  }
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
