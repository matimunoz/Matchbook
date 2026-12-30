/* ══════════════════════════════════════════════════════════════════════
   MIS GASTOS — backend en Google Apps Script

   Lee los correos "Compra con Tarjeta de Crédito" del banco y los recibos de
   Uber Eats (para saber en qué tienda fue cada pedido), los anota en una
   hoja privada y se los entrega a lafranquiciapan.cl/gastos/ con una clave.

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
const ASUNTO = /compra con tarjeta de credito/i;    // se compara sin tildes

const HOJAS = {
  Movimientos: ['id', 'fecha', 'hora', 'comercio', 'monto', 'moneda', 'tarjeta', 'fuente',
                'cuotas', 'valorCuota', 'montoCompra', 'lugar', 'creado'],
  Reglas:  ['clave', 'nombre', 'categoria', 'cambiado'],
  Cambios: ['id', 'nombre', 'categoria', 'oculto', 'cambiado'],
  Recibos: ['id', 'fecha', 'hora', 'tienda', 'monto', 'tarjeta'],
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
  BUSQUEDAS.forEach(b => ['DESDE', 'INICIO', 'PARTIO'].forEach(k => p.deleteProperty(b.pre + k)));
  const raros = hoja_('Sin leer');
  if (raros.getLastRow() > 1) raros.getRange(2, 1, raros.getLastRow() - 1, HOJAS['Sin leer'].length).clearContent();
  ScriptApp.getProjectTriggers()
    .filter(t => t.getHandlerFunction() === 'revisarCorreos')
    .forEach(t => ScriptApp.deleteTrigger(t));
  ScriptApp.newTrigger('revisarCorreos').timeBased().everyHours(1).create();
  console.log('Tu clave para la app:\n\n' + p.getProperty('CLAVE') +
    '\n\nTu hoja: https://docs.google.com/spreadsheets/d/' + p.getProperty('HOJA_ID'));
  console.log('Este Gmail tiene ' + GmailApp.getInboxUnreadCount() + ' conversaciones sin leer en Recibidos y ' +
    GmailApp.search('newer_than:7d', 0, 50).length + ' de los últimos 7 días (cuenta hasta 50).');
  BUSQUEDAS.forEach(revision_);
  revisarCorreos();
  console.log('Listo. En la hoja hay ' + leer_('Movimientos').filter(m => m.fuente === 'correo').length + ' compras leídas del correo, ' +
    leer_('Recibos').length + ' cobros con recibo de Uber Eats y ' + leer_('Sin leer').length + ' correos sin entender.');
}

/* Cuenta en el registro qué ve en este Gmail, para saber dónde está el problema. */
function revision_(b) {
  const ms = GmailApp.getMessagesForThreads(GmailApp.search(b.q, 0, 20)).reduce((t, x) => t.concat(x), []);
  const rs = ms.map(b.leer), van = h => rs.filter(r => r && r.hoja === h).length;
  console.log('Prueba "' + b.q + '": ' + ms.length + ' correos vistos, ' + (rs.length - van('Sin leer') - rs.filter(r => !r).length) +
    ' leídos bien, ' + van('Sin leer') + ' sin entender y ' + rs.filter(r => !r).length + ' de otra cosa.');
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
  const t = String(texto).normalize('NFC').replace(/[\s\u00a0\u200b-\u200d\ufeff]+/g, ' ');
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

/* Recibo de Uber Eats: el banco dice solo "UBER EATS"; acá está la tienda.
   Devuelve una fila por cada cobro, porque un pedido puede tener más de uno
   (la propina va aparte). No guarda la dirección ni qué se pidió. */
function leerRecibo_(texto) {
  const t = String(texto).replace(/[\s\u00a0\u200b-\u200d\ufeff]+/g, ' ');
  const m = t.match(/este es el recibo de (.{2,90}?)\.? Total:? (?:CLP ?)?\$ ?([\d.]+)/i);
  if (!m) return null;
  const f = t.match(/(\d{2})-(\d{2})-(\d{4}) ?, ?(\d{1,2}:\d{2})/);
  const pagos = (t.match(/ Pagos (.*?)(?:Detalles del pedido|Cambiar|$)/) || [])[1] || '';
  const montos = (pagos.match(/\$ ?\d[\d.]*/g) || []).map(numero_).filter(n => n > 0);
  return {
    tienda: m[1].trim(), fecha: f ? f[3] + '-' + f[2] + '-' + f[1] : '', hora: f ? f[4] : '',
    tarjeta: (pagos.match(/[•*·]{2,} ?(\d{4})/) || [])[1] || '',
    montos: montos.length ? montos : [numero_(m[2])]
  };
}
const numero_ = s => Number(String(s).replace(/\D/g, ''));

const sinHtml_ = h => String(h).replace(/<(style|script|head)[\s\S]*?<\/\1>/gi, ' ').replace(/<[^>]+>/g, ' ')
  .replace(/&nbsp;|&#160;/gi, ' ').replace(/&amp;/gi, '&').replace(/&#36;/g, '$').replace(/&bull;|&#8226;/gi, '•')
  .replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(Number(n)))
  .replace(/&([aeiou])acute;/gi, (_, v) => v + '\u0301').replace(/&(n)tilde;/gi, (_, v) => v + '\u0303').normalize('NFC');

const viene_ = (msg, dominios) => {
  const dominio = (msg.getFrom().match(/@([\w.-]+)>?\s*$/) || [])[1] || '';
  return dominios.some(r => dominio === r || dominio.slice(-r.length - 1) === '.' + r);
};

const sinTildes_ = t => String(t).normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/\s+/g, ' ');

/* Cada búsqueda lleva su propia cuenta de hasta dónde leyó. "leer" devuelve
   { hoja, filas }, o null si el correo no es de los que interesan. Se busca
   solo por remitente y se elige acá: buscar por palabras desde Apps Script no
   encontró correos que Gmail sí muestra. */
const BUSQUEDAS = [
  { pre: 'BANCO_', q: 'from:(' + REMITENTES.join(' OR ') + ')', leer: msg => {
    if (!ASUNTO.test(sinTildes_(msg.getSubject()))) return null;
    const c = viene_(msg, REMITENTES) ? leerCompra_(msg.getPlainBody()) || leerCompra_(sinHtml_(msg.getBody())) : null;
    if (!c) return raro_(msg);
    return { hoja: 'Movimientos', filas: [Object.assign(c, { id: 'c-' + msg.getId(), creado: new Date().toISOString() })] };
  } },
  { pre: 'EATS_', q: 'from:uber.com', leer: msg => {
    if (!viene_(msg, ['uber.com']) || /\bviaje\b/i.test(msg.getSubject())) return null;
    const cuerpo = sinHtml_(msg.getBody()), r = leerRecibo_(msg.getPlainBody()) || leerRecibo_(cuerpo);
    if (!r) return /este es el recibo de/i.test(cuerpo.replace(/\s+/g, ' ')) ? raro_(msg) : null;
    const fecha = r.fecha || Utilities.formatDate(msg.getDate(), 'America/Santiago', 'yyyy-MM-dd');
    return { hoja: 'Recibos', filas: r.montos.map((monto, i) => ({
      id: 'u-' + msg.getId() + '-' + i, fecha: fecha, hora: r.hora, tienda: r.tienda, monto: monto, tarjeta: r.tarjeta })) };
  } }
];

const raro_ = msg => ({ hoja: 'Sin leer', filas: [{
  id: 'c-' + msg.getId(), fecha: msg.getDate().toISOString().slice(0, 10), remitente: msg.getFrom(),
  asunto: msg.getSubject(), texto: msg.getPlainBody().replace(/\s+/g, ' ').slice(0, 300) }] });

/* Google corta a los 6 minutos y la primera vez puede haber muchos correos:
   va por tandas y recuerda dónde quedó. */
function revisarCorreos(e, presupuesto) {
  const tope = Date.now() + (presupuesto || 270000);
  const solo = LockService.getUserLock();
  if (!solo.tryLock(500)) return;
  try {
    if (BUSQUEDAS.map(b => recorrer_(b, tope)).every(Boolean)) props_().setProperty('REVISADO', new Date().toISOString());
  } finally {
    solo.releaseLock();
  }
}

/* Devuelve true si alcanzó a terminar. */
function recorrer_(b, tope) {
  const p = props_(), k = n => b.pre + n;
  const desde = Number(p.getProperty(k('DESDE'))) || Math.floor(Date.now() / 1000) - HISTORIA_DIAS * 86400;
  let inicio = Number(p.getProperty(k('INICIO'))) || 0;
  if (!inicio) p.setProperties({ [k('DESDE')]: String(desde), [k('PARTIO')]: String(Math.floor(Date.now() / 1000)) });

  while (Date.now() < tope) {
    const hilos = GmailApp.search(b.q + ' after:' + desde, inicio, 20), porHoja = {};
    GmailApp.getMessagesForThreads(hilos).forEach(ms => ms.forEach(msg => {
      const r = msg.getDate().getTime() / 1000 < desde ? null : b.leer(msg);
      if (r) porHoja[r.hoja] = (porHoja[r.hoja] || []).concat(r.filas);
    }));
    Object.keys(porHoja).forEach(h => agregar_(h, porHoja[h]));

    if (hilos.length < 20) {
      /* Terminó. La próxima vez mira desde dos días antes de esta partida. */
      p.setProperties({ [k('DESDE')]: String(Number(p.getProperty(k('PARTIO'))) - 2 * 86400), [k('INICIO')]: '0' });
      return true;
    }
    inicio += 20;
    p.setProperty(k('INICIO'), String(inicio));
  }
  return false;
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
      recibos: leer_('Recibos'), sinLeer: leer_('Sin leer'), revisado: props_().getProperty('REVISADO') || '',
      pendiente: BUSQUEDAS.some(b => Number(props_().getProperty(b.pre + 'INICIO')) > 0)
    };
  } catch (err) {
    salida = { ok: false, error: String((err && err.message) || err) };
  }
  return ContentService.createTextOutput(JSON.stringify(salida)).setMimeType(ContentService.MimeType.JSON);
}
