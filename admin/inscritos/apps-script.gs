/*  Matchbook · Apps Script · acción "inscritos"
 *
 *  Es solo el agregado para la página /admin/inscritos. El resto del script
 *  no está en el repositorio. Para instalarlo:
 *
 *   1. En doGet, justo ANTES de  if (p.action === "misreservas") {
 *      pega el bloque A (las acciones "inscritos" y "asistencia").
 *   2. Al final del archivo pega las funciones del bloque B (listaInscritos,
 *      clavesHistorico, marcarAsistencia y columnaAsistencia).
 *   3. Implementar → Gestionar implementaciones → editar (lápiz) →
 *      Versión: "Nueva versión" → Implementar. Así la URL /exec no cambia.
 *
 *  Si ya tenías instalada la versión anterior (sin asistencia): reemplaza el
 *  bloque A y la función listaInscritos completos, agrega marcarAsistencia y
 *  columnaAsistencia, y publica la versión nueva.
 *
 *  La asistencia queda en una columna "Asistió" de la hoja de reservas, que
 *  el script crea solo la primera vez que alguien marca a una persona.
 *
 *  Usa el mismo API_SECRET que "misreservas": no hay que crear nada nuevo.
 */


/* ---------- Bloque A: dentro de doGet ---------- */

  // Lista completa de reservas para /admin/inscritos. La llama la Netlify
  // Function "inscritos", que antes comprueba que la cuenta sea admin.
  if (p.action === "inscritos") {
    var secretoIns = PropertiesService.getScriptProperties().getProperty("API_SECRET");
    if (!secretoIns || p.secret !== secretoIns) {
      return ContentService.createTextOutput(JSON.stringify({error:"no autorizado"}))
        .setMimeType(ContentService.MimeType.JSON);
    }
    return ContentService.createTextOutput(JSON.stringify({inscritos: listaInscritos(),
                                                       historico: clavesHistorico()}))
      .setMimeType(ContentService.MimeType.JSON);
  }

  // Marca o desmarca la asistencia de una reserva. También la llama "inscritos".
  if (p.action === "asistencia") {
    var secretoAs = PropertiesService.getScriptProperties().getProperty("API_SECRET");
    if (!secretoAs || p.secret !== secretoAs) {
      return ContentService.createTextOutput(JSON.stringify({error:"no autorizado"}))
        .setMimeType(ContentService.MimeType.JSON);
    }
    return ContentService.createTextOutput(JSON.stringify(marcarAsistencia(p)))
      .setMimeType(ContentService.MimeType.JSON);
  }


/* ---------- Bloque B: al final del archivo ---------- */

/* Una entrada por fila de la hoja de reservas, con lo que necesita ver un
 * moderador. Solo lectura: no escribe nada en la planilla. */
function listaInscritos() {
  var hoja = hojaReservas(SpreadsheetApp.getActiveSpreadsheet());
  var datos = hoja.getDataRange().getValues();
  var colCompra = columnaDe(hoja, "Compra", false);
  var colAsis = columnaAsistencia(hoja, false);
  var salida = [];

  for (var i = 1; i < datos.length; i++) {
    var f = datos[i];
    if (!f[4] || !f[6]) continue;                 // sin club o sin fecha
    salida.push({
      fila:         i + 1,
      marca:        (f[0] instanceof Date) ? f[0].toISOString() : String(f[0] || ""),
      nombre:       String(f[1] || "").trim(),
      email:        correoLimpio(f[2]),
      telefono:     String(f[3] || "").trim(),
      club:         String(f[4]).trim(),
      libro:        String(f[5] || "").trim(),
      fecha:        String(fechaLegible(f[6])).trim(),
      lugar:        String(f[7] || "").trim(),
      precio:       String(f[8] || "").trim(),
      confirmacion: String(f[COL_CONFIRMACION - 1] || "").trim(),
      compra:       colCompra ? String(f[colCompra - 1] || "").trim() : "",
      asistio:      colAsis ? /^(s|x|1|true|✓)/i.test(String(f[colAsis - 1]).trim()) : false,
      fiesta:       esFiesta(f[4])
    });
  }
  return salida;
}

/* Quienes ya vinieron antes de la web, para que /admin/inscritos no marque
 * como "Primera vez" a alguien que lleva años. Solo correos y nombres
 * normalizados, sin más datos. */
function clavesHistorico() {
  var hoja = hojaHistorico(SpreadsheetApp.getActiveSpreadsheet());
  var correos = {}, nombres = {};
  if (hoja && hoja.getLastRow() > 1) {
    var hr = hoja.getRange(2, 1, hoja.getLastRow() - 1, 2).getValues();   // A correo, B nombre
    for (var i = 0; i < hr.length; i++) {
      var c = correoLimpio(hr[i][0]), n = normNombre(hr[i][1]);
      if (c) correos[c] = 1;
      if (n) nombres[n] = 1;
    }
  }
  return { correos: Object.keys(correos), nombres: Object.keys(nombres) };
}

/* Escribe "Sí" (o lo deja vacío) en la columna "Asistió" de una fila.
 * Antes de escribir comprueba que la fila siga siendo la misma persona
 * (club, nombre y correo), por si alguien ordenó o borró filas en la
 * planilla desde que se cargó la página. */
function marcarAsistencia(p) {
  var fila = parseInt(p.fila, 10);
  if (!(fila >= 2)) return { error: "fila inválida" };

  var lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    var hoja = hojaReservas(SpreadsheetApp.getActiveSpreadsheet());
    if (fila > hoja.getLastRow()) return { error: "la planilla cambió: actualiza la página" };
    var f = hoja.getRange(fila, 1, 1, 5).getValues()[0];
    var igual = String(f[4] || "").trim() === String(p.club || "").trim() &&
                String(f[1] || "").trim() === String(p.nombre || "").trim() &&
                correoLimpio(f[2]) === correoLimpio(p.email);
    if (!igual) return { error: "la planilla cambió: actualiza la página" };

    var col = columnaAsistencia(hoja, true);
    hoja.getRange(fila, col).setValue(p.asistio === "1" ? "Sí" : "");
    return { ok: true };
  } finally {
    lock.releaseLock();
  }
}

/* Número de la columna "Asistió" (con o sin tilde). Si no existe y crear es
 * true, la agrega al final de los encabezados; si no, devuelve 0. */
function columnaAsistencia(hoja, crear) {
  var ultima = hoja.getLastColumn();
  var cab = hoja.getRange(1, 1, 1, ultima).getValues()[0];
  for (var i = 0; i < cab.length; i++) {
    var t = String(cab[i] || "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").trim();
    if (t === "asistio") return i + 1;
  }
  if (!crear) return 0;
  hoja.getRange(1, ultima + 1).setValue("Asistió");
  return ultima + 1;
}
