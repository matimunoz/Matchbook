/*  Matchbook · Apps Script · acción "inscritos"
 *
 *  Es solo el agregado para la página /admin/inscritos. El resto del script
 *  no está en el repositorio. Para instalarlo:
 *
 *   1. En doGet, justo ANTES de  if (p.action === "misreservas") {
 *      pega el bloque A.
 *   2. Al final del archivo pega las funciones del bloque B (listaInscritos y clavesHistorico).
 *   3. Implementar → Gestionar implementaciones → editar (lápiz) →
 *      Versión: "Nueva versión" → Implementar. Así la URL /exec no cambia.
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


/* ---------- Bloque B: al final del archivo ---------- */

/* Una entrada por fila de la hoja de reservas, con lo que necesita ver un
 * moderador. Solo lectura: no escribe nada en la planilla. */
function listaInscritos() {
  var hoja = hojaReservas(SpreadsheetApp.getActiveSpreadsheet());
  var datos = hoja.getDataRange().getValues();
  var colCompra = columnaDe(hoja, "Compra", false);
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
