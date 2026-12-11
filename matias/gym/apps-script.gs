/* ══════════════════════════════════════════════════════════════════════
   GYM — backend en Google Apps Script

   Igual que lista/apps-script.gs: este archivo vive en el repositorio para
   que el código no exista solo en el editor. Si editas allá, pega el
   cambio acá también.

   CÓMO MONTARLO (una sola vez)
   1. Crea un Google Sheet nuevo, por ejemplo "Gym - Registro".
   2. Copia su ID (lo que va entre /d/ y /edit en la URL) en HOJA_ID.
   3. Ve a script.google.com → Nuevo proyecto, ponle "Gym" y pega
      este archivo completo.
   4. Implementar → Nueva implementación → tipo Aplicación web.
         Ejecutar como:  Yo
         Quién accede:   Cualquier persona
      Autoriza los permisos que pida (es tu propia cuenta).
   5. Copia la URL que termina en /exec y pégala en index.html (API_URL).

   Las pestañas (Series, Sesiones, Ajustes, Rutinas, Ejercicios,
   Suplementos, Tomas y Cuerpo) se crean solas.

   SI CAMBIAS ESTE SCRIPT DESPUÉS: Implementar → Gestionar implementaciones
   → lápiz → Versión: Nueva versión. Así la URL /exec no cambia.

   OJO: el repositorio es público, así que el TOKEN no es secreto. Solo
   evita que cualquiera que encuentre la URL escriba en la hoja.
   ══════════════════════════════════════════════════════════════════════ */

const TOKEN   = 'gym-fd165e58977eb53c2a4ca224f176af60';
const HOJA_ID = '1-1KQOKfFe7URWFIuQLhCMGQq8oO-sNGRneFzpPZMVOY';

/* La primera columna es la clave de cada fila. Las columnas de NUM se
   guardan como número (para poder sumar en la hoja); el resto como texto,
   para que Sheets no convierta "2026-12-06" ni "R: 3" en otra cosa. */
const TABLAS = {
  Series: {
    cols: ['id', 'sesion', 'fecha', 'programa', 'dia', 'ejercicio', 'nombre', 'serie', 'peso', 'unidad', 'reps', 'hora'],
    num:  ['serie', 'peso', 'reps'],
  },
  Sesiones: {
    cols: ['id', 'fecha', 'programa', 'dia', 'inicio', 'fin', 'minutos', 'calentamiento', 'nota'],
    num:  ['minutos'],
  },
  Ajustes: {
    cols: ['ejercicio', 'nombre', 'texto', 'actualizado'],
    num:  [],
  },
  /* ejercicios va como JSON: [{"ej":"leg-curl","series":4,"reps":12,"peso":3}, …]
     orden es la posición en la rotación de oficiales (1 a 3) o vacío. */
  Rutinas: {
    cols: ['id', 'nombre', 'foco', 'ejercicios', 'orden', 'archivada', 'actualizado'],
    num:  ['orden'],
  },
  /* Ejercicios creados desde la página (los de base están en ejercicios.js). */
  Ejercicios: {
    cols: ['id', 'nombre', 'musculo', 'maquina', 'unidad', 'paso', 'medida', 'unilateral', 'nota', 'creado'],
    num:  ['paso'],
  },
  /* Suplementos agregados o editados desde la página (los de partida
     están en suplementos.js). */
  Suplementos: {
    cols: ['id', 'nombre', 'dosis', 'archivado', 'actualizado'],
    num:  [],
  },
  /* Una fila por suplemento y día; id = fecha_suplemento. */
  Tomas: {
    cols: ['id', 'fecha', 'suplemento', 'nombre', 'hora'],
    num:  [],
  },
  /* Evaluaciones InBody, una por día; id = fecha. Solo viven en la hoja,
     nunca en el repositorio (que es público). */
  Cuerpo: {
    cols: ['id', 'fecha', 'hora', 'peso', 'musculo', 'grasa_pct', 'grasa_kg', 'visceral', 'puntuacion',
           'libre_grasa', 'agua', 'cintura_cadera', 'angulo_fase', 'tmb', 'imc', 'nota'],
    num:  ['peso', 'musculo', 'grasa_pct', 'grasa_kg', 'visceral', 'puntuacion',
           'libre_grasa', 'agua', 'cintura_cadera', 'angulo_fase', 'tmb', 'imc'],
  },
};

function doGet(e) {
  const p  = (e && e.parameter) || {};
  const cb = /^[\w$]+$/.test(p.cb || '') ? p.cb : 'callback';
  let salida;

  try {
    if (p.token !== TOKEN) throw new Error('No autorizado');
    const ss = SpreadsheetApp.openById(HOJA_ID);

    if (p.accion === 'guardar') {
      const ops = JSON.parse(p.datos || '[]');
      const lock = LockService.getScriptLock();
      lock.waitLock(20000);
      try {
        guardar_(ss, ops);
        SpreadsheetApp.flush();
      } finally {
        lock.releaseLock();
      }
      salida = { ok: true, guardados: ops.length };
    } else {
      salida = { ok: true };
      Object.keys(TABLAS).forEach(n => { salida[n] = leer_(ss, n); });
    }
  } catch (err) {
    salida = { ok: false, error: String((err && err.message) || err) };
  }

  return ContentService
    .createTextOutput(cb + '(' + JSON.stringify(salida) + ')')
    .setMimeType(ContentService.MimeType.JAVASCRIPT);
}

/* Siempre por nombre, nunca por posición. */
function hoja_(ss, nombre) {
  let h = ss.getSheetByName(nombre);
  if (!h) {
    h = ss.insertSheet(nombre);
    h.appendRow(TABLAS[nombre].cols);
    h.setFrozenRows(1);
    h.getRange(1, 1, 1, TABLAS[nombre].cols.length).setFontWeight('bold');
  }
  return h;
}

function leer_(ss, nombre) {
  const h = hoja_(ss, nombre);
  const tz = ss.getSpreadsheetTimeZone();
  const filas = h.getDataRange().getValues();
  const cab = filas.shift().map(String);
  return filas
    .filter(f => String(f[0]).length)
    .map(f => {
      const o = {};
      cab.forEach((c, i) => {
        let v = f[i];
        /* Por si alguien escribe una fecha a mano en la hoja. */
        if (v instanceof Date) v = Utilities.formatDate(v, tz, c === 'fecha' ? 'yyyy-MM-dd' : 'HH:mm');
        o[c] = v;
      });
      return o;
    });
}

/* ops: [{ tabla, accion: 'poner' | 'borrar', obj | id }]
   'poner' agrega la fila o la reemplaza si la clave ya existe.
   'borrar' de una clave que no existe no hace nada (puede pasar si la
   página reintenta un envío que en realidad sí había llegado). */
function guardar_(ss, ops) {
  ops.forEach(o => { if (!TABLAS[o.tabla]) throw new Error('Tabla desconocida: ' + o.tabla); });
  Object.keys(TABLAS).forEach(nombre => {
    const mias = ops.filter(o => o.tabla === nombre);
    if (!mias.length) return;

    const t = TABLAS[nombre];
    const h = hoja_(ss, nombre);
    const ultima = h.getLastRow();
    const claves = ultima > 1
      ? h.getRange(2, 1, ultima - 1, 1).getValues().map(r => String(r[0]))
      : [];
    const filaDe = clave => { const i = claves.indexOf(String(clave)); return i < 0 ? 0 : i + 2; };
    const aFila  = obj => t.cols.map(c => {
      const v = obj[c];
      if (t.num.indexOf(c) >= 0) return v === '' || v == null ? '' : Number(v);
      return v == null ? '' : String(v).slice(0, 20000);
    });
    const formatear = (fila, cuantas) => t.cols.forEach((c, i) => {
      if (t.num.indexOf(c) < 0) h.getRange(fila, i + 1, cuantas, 1).setNumberFormat('@');
    });

    /* 1. Reemplazos y filas nuevas. */
    const nuevas = [];
    mias.filter(o => o.accion === 'poner').forEach(o => {
      const fila = filaDe(o.obj[t.cols[0]]);
      if (fila) {
        formatear(fila, 1);
        h.getRange(fila, 1, 1, t.cols.length).setValues([aFila(o.obj)]);
      } else {
        nuevas.push(aFila(o.obj));
      }
    });
    if (nuevas.length) {
      const desde = h.getLastRow() + 1;
      formatear(desde, nuevas.length);
      h.getRange(desde, 1, nuevas.length, t.cols.length).setValues(nuevas);
    }

    /* 2. Borrados, de abajo hacia arriba para no correr las filas. */
    mias.filter(o => o.accion === 'borrar')
      .map(o => filaDe(o.id))
      .filter(Boolean)
      .sort((a, b) => b - a)
      .forEach(f => h.deleteRow(f));
  });
}
