/* ══════════════════════════════════════════════════════════════════════
   MIS GASTOS — backend en Google Apps Script

   Lee los correos "Compra con Tarjeta de Crédito" del banco, los anota en
   una hoja privada y se los entrega a lafranquiciapan.cl/gastos/ con una clave.

   CÓMO MONTARLO (una sola vez)
   1. En script.google.com, con la misma cuenta donde llegan los correos:
      Nuevo proyecto. Borra lo que haya y pega este archivo completo.
   2. Arriba elige la función "instalar" y aprieta Ejecutar. Google pide
      permisos: acepta (Configuración avanzada → Ir a…). Crea la hoja,
      programa la revisión cada hora y muestra tu CLAVE en el registro.
   3. Implementar → Nueva implementación → Aplicación web.
         Ejecutar como:  Yo
         Quién accede:   Cualquier persona
   4. En la app pega la URL que termina en /exec y la clave.

   La clave y el ID de la hoja viven en las propiedades del script, no acá:
   el repositorio es público. Nunca escribirlos en este archivo.

   Si cambias algo: Implementar → Gestionar implementaciones → editar →
   Versión nueva, para que la URL no cambie.
   ══════════════════════════════════════════════════════════════════════ */

const HISTORIA_DIAS = 400;                    // cuánto hacia atrás mira la primera vez
const REMITENTES = ['bancoedwards.cl', 'bancochile.cl', 'bancodechile.cl'];
const ASUNTO = /compra con tarjeta de cr[eé]dito/i;

const HOJAS = {
  Movimientos: ['id', 'fecha', 'hora', 'comercio', 'monto', 'moneda', 'tarjeta', 'fuente',
                'cuotas', 'valorCuota', 'montoCompra', 'lugar', 'creado'],
  Reglas:  ['clave', 'nombre', 'categoria', 'cambiado'],
  Cambios: ['id', 'nombre', 'categoria', 'oculto', 'cambiado'],
  'Sin leer': ['id', 'fecha', 'remitente', 'asunto', 'texto']
};
const NUMEROS = ['monto', 'cuotas', 'valorCuota', 'montoCompra'];

const props_ = () => PropertiesService.getScriptProperties();

/* Se puede repetir: conserva la clave y la hoja, y vuelve a leer todos los
   correos sin duplicar (sirve si se agrega un remitente o cambia el formato). */
function instalar() {
  const p = props_();
  if (!p.getProperty('HOJA_ID')) p.setProperty('HOJA_ID', SpreadsheetApp.create('Mis gastos').getId());
  if (!p.getProperty('CLAVE')) p.setProperty('CLAVE', (Utilities.getUuid() + Utilities.getUuid()).replace(/-/g, ''));
  Object.keys(HOJAS).forEach(hoja_);
  ['DESDE', 'INICIO', 'PARTIO'].forEach(k => p.deleteProperty(k));
  const raros = hoja_('Sin leer');
  if (raros.getLastRow() > 1) raros.getRange(2, 1, raros.getLastRow() - 1, HOJAS['Sin leer'].length).clearContent();
  ScriptApp.getProjectTriggers()
    .filter(t => t.getHandlerFunction() === 'revisarCorreos')
    .forEach(t => ScriptApp.deleteTrigger(t));
  ScriptApp.newTrigger('revisarCorreos').timeBased().everyHours(1).create();
  console.log('Tu clave para la app:\n\n' + p.getProperty('CLAVE') +
    '\n\nTu hoja: https://docs.google.com/spreadsheets/d/' + p.getProperty('HOJA_ID'));
  revisarCorreos();
}

/* ── Hoja ── */
function hoja_(nombre) {
  const ss = SpreadsheetApp.openById(props_().getProperty('HOJA_ID'));
  let h = ss.getSheetByName(nombre);
  if (!h) { h = ss.insertSheet(nombre); h.appendRow(HOJAS[nombre]); }
  return h;
}

function leer_(nombre) {
  const h = hoja_(nombre), n = h.getLastRow() - 1, cols = HOJAS[nombre];
  if (n < 1) return [];
  return h.getRange(2, 1, n, cols.length).getValues().map(f => {
    const o = {};
    cols.forEach((c, i) => o[c] = NUMEROS.indexOf(c) >= 0 ? Number(f[i]) || 0 : String(f[i]));
    return o;
  });
}

/* El apóstrofo obliga a la hoja a guardar texto: sin él convierte fechas y
   ejecuta como fórmula un comercio que parta con "=". No queda en el valor. */
const fila_ = (nombre, o) => HOJAS[nombre].map(c => NUMEROS.indexOf(c) >= 0
  ? Number(o[c]) || 0
  : (o[c] === undefined || o[c] === null || o[c] === '' ? '' : "'" + String(o[c]).slice(0, 500)));

/* Agrega solo lo que no está, según la primera columna: repetir no duplica. */
function agregar_(nombre, objetos) {
  return conCandado_(() => {
    const hay = {}, k = HOJAS[nombre][0];
    leer_(nombre).forEach(o => hay[o[k]] = true);
    const nuevos = objetos.filter(o => o[k] && !hay[o[k]] && (hay[o[k]] = true));
    if (nuevos.length) {
      const h = hoja_(nombre);
      h.getRange(h.getLastRow() + 1, 1, nuevos.length, HOJAS[nombre].length)
        .setValues(nuevos.map(o => fila_(nombre, o)));
      SpreadsheetApp.flush();
    }
    return nuevos.length;
  });
}

/* Reemplaza la fila con esa llave (primera columna), o la quita si o es null. */
function guardar_(nombre, llave, o) {
  conCandado_(() => {
    const h = hoja_(nombre), col = HOJAS[nombre][0];
    const i = leer_(nombre).findIndex(f => f[col] === llave);
    if (o) {
      h.getRange(i < 0 ? h.getLastRow() + 1 : i + 2, 1, 1, HOJAS[nombre].length).setValues([fila_(nombre, o)]);
    } else if (i >= 0) h.deleteRow(i + 2);
    SpreadsheetApp.flush();
  });
}

function conCandado_(f) {
  const lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try { return f(); } finally { lock.releaseLock(); }
}

/* ── Correos ── */
function leerCompra_(texto) {
  const t = String(texto).replace(/\s+/g, ' ');
  const m = t.match(/compra por (US\$|USD|\$) ?([\d.,]+) con .{0,60}?\*+ ?(\d{4}) en (.+?) el (\d{2})\/(\d{2})\/(\d{4})(?: (\d{2}:\d{2}))?/i);
  if (!m) return null;
  const dolar = m[1] !== '$';
  let n = m[2].replace(/[.,]$/, '');
  /* Una coma o punto seguido de uno o dos dígitos al final son decimales. */
  const dec = n.match(/[.,](\d{1,2})$/);
  if (dec) n = n.slice(0, -dec[0].length).replace(/[.,]/g, '') + '.' + dec[1];
  else n = n.replace(/[.,]/g, '');
  const cuotas = m[4].match(/ en (\d{1,2}) cuotas/i);
  return {
    fecha: m[7] + '-' + m[6] + '-' + m[5], hora: m[8] || '',
    comercio: m[4].replace(/ en \d{1,2} cuotas.*$/i, '').trim(),
    monto: Number(n), montoCompra: Number(n), moneda: dolar ? 'USD' : 'CLP',
    tarjeta: m[3], fuente: 'correo', cuotas: cuotas ? Number(cuotas[1]) : 1
  };
}

/* Recorre los correos por tandas y recuerda dónde quedó, porque Google
   corta a los 6 minutos y la primera vez puede haber muchos. */
function revisarCorreos(e, presupuesto) {
  const p = props_(), tope = Date.now() + (presupuesto || 270000);
  const solo = LockService.getUserLock();
  if (!solo.tryLock(500)) return;
  try {
    let desde = Number(p.getProperty('DESDE')) || Math.floor(Date.now() / 1000) - HISTORIA_DIAS * 86400;
    let inicio = Number(p.getProperty('INICIO')) || 0;
    if (!inicio) p.setProperties({ DESDE: String(desde), PARTIO: String(Math.floor(Date.now() / 1000)) });

    while (Date.now() < tope) {
      const hilos = GmailApp.search('subject:(compra con tarjeta de credito) after:' + desde, inicio, 20);
      const compras = [], raros = [];
      GmailApp.getMessagesForThreads(hilos).forEach(ms => ms.forEach(msg => {
        const cuando = msg.getDate();
        if (cuando.getTime() / 1000 < desde || !ASUNTO.test(msg.getSubject())) return;
        const quien = msg.getFrom(), dominio = (quien.match(/@([\w.-]+)>?\s*$/) || [])[1] || '';
        const delBanco = REMITENTES.some(r => dominio === r || dominio.slice(-r.length - 1) === '.' + r);
        const compra = delBanco ? leerCompra_(msg.getPlainBody()) : null;
        if (compra) {
          compra.id = 'c-' + msg.getId();
          compra.creado = new Date().toISOString();
          compras.push(compra);
        } else {
          raros.push({
            id: 'c-' + msg.getId(), fecha: cuando.toISOString().slice(0, 10), remitente: quien,
            asunto: msg.getSubject(), texto: msg.getPlainBody().replace(/\s+/g, ' ').slice(0, 300)
          });
        }
      }));
      if (compras.length) agregar_('Movimientos', compras);
      if (raros.length) agregar_('Sin leer', raros);

      if (hilos.length < 20) {
        /* Terminó. La próxima vez mira desde dos días antes de esta partida. */
        p.setProperties({ DESDE: String(Number(p.getProperty('PARTIO')) - 2 * 86400), INICIO: '0',
                          REVISADO: new Date().toISOString() });
        return;
      }
      inicio += 20;
      p.setProperty('INICIO', String(inicio));
    }
  } finally {
    solo.releaseLock();
  }
}

/* ── Lo que usa la app ── */
function doGet() { return ContentService.createTextOutput('Mis gastos'); }

function doPost(e) {
  let salida;
  try {
    const d = JSON.parse(e.postData.contents);
    const clave = props_().getProperty('CLAVE');
    if (!clave || d.clave !== clave) throw new Error('Clave incorrecta');

    if (d.accion === 'revisar') revisarCorreos(null, 20000);
    if (d.accion === 'importar') {
      const ahora = new Date().toISOString();
      agregar_('Movimientos', d.movs.map(m => Object.assign({}, m, { creado: ahora })));
      agregar_('Reglas', (d.reglas || []).map(r => Object.assign({}, r, { cambiado: ahora })));
      agregar_('Cambios', (d.cambios || []).map(c => Object.assign({}, c, { cambiado: ahora })));
    }
    if (d.accion === 'regla') {
      guardar_('Reglas', d.regla.clave, d.regla.nombre && Object.assign({}, d.regla, { cambiado: new Date().toISOString() }));
    }
    if (d.accion === 'cambio') {
      const c = d.cambio;
      guardar_('Cambios', c.id, (c.nombre || c.categoria || c.oculto) && Object.assign({}, c, { cambiado: new Date().toISOString() }));
    }

    salida = {
      ok: true, movs: leer_('Movimientos'), reglas: leer_('Reglas'), cambios: leer_('Cambios'),
      sinLeer: leer_('Sin leer'), revisado: props_().getProperty('REVISADO') || '',
      pendiente: Number(props_().getProperty('INICIO')) > 0
    };
  } catch (err) {
    salida = { ok: false, error: String((err && err.message) || err) };
  }
  return ContentService.createTextOutput(JSON.stringify(salida)).setMimeType(ContentService.MimeType.JSON);
}
