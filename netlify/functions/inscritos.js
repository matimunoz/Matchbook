// Devuelve todas las reservas de la planilla para la página /admin/inscritos.
//
// Son los datos personales de quienes reservaron (correo y teléfono), así que
// solo responde a cuentas con el rol "admin". El secreto del Apps Script vive
// aquí dentro y nunca llega al navegador.
//
// Variables de entorno: las mismas de mis-reservas.js
//   APPS_SCRIPT_URL    la URL /exec del Apps Script
//   APPS_SCRIPT_SECRET el valor de API_SECRET en las propiedades del script
//
// El Apps Script tiene que conocer la acción "inscritos" (ver listaInscritos
// en el script). Si responde sin la lista, es porque todavía no se publicó
// la versión nueva.
//
// Con POST marca si una persona vino o si pagó:
//   { fila, asistio: true|false, club, nombre, email }  → acción "asistencia"
//   { fila, pagado: true|false, club, nombre, email }   → acción "pago"

exports.handler = async (event, context) => {
  const json = (statusCode, body) => ({
    statusCode,
    headers: { "Content-Type": "application/json", "Cache-Control": "no-store" },
    body: JSON.stringify(body)
  });

  const user = context.clientContext && context.clientContext.user;
  if (!user) return json(401, { error: "Necesitas iniciar sesión." });

  const roles = (user.app_metadata && user.app_metadata.roles) || [];
  if (roles.indexOf("admin") === -1) {
    return json(403, { error: "Esta página es solo para administradores." });
  }

  const { APPS_SCRIPT_URL, APPS_SCRIPT_SECRET } = process.env;
  if (!APPS_SCRIPT_URL || !APPS_SCRIPT_SECRET) {
    console.error("Faltan APPS_SCRIPT_URL o APPS_SCRIPT_SECRET");
    return json(500, { error: "La lista de inscritos no está configurada todavía." });
  }

  if (event.httpMethod === "POST") return marcar(event, json, APPS_SCRIPT_URL, APPS_SCRIPT_SECRET);

  const url = APPS_SCRIPT_URL
    + "?action=inscritos"
    + "&secret=" + encodeURIComponent(APPS_SCRIPT_SECRET);

  try {
    const r = await fetch(url, { redirect: "follow" });
    if (!r.ok) throw new Error("Apps Script respondió " + r.status);

    // Una versión vieja del script no conoce la acción y cae en la respuesta
    // de los cupos, que es JSONP y no JSON.
    const sinAccion = new Error("el Apps Script no conoce la acción inscritos (¿falta publicar la versión nueva?)");
    let data;
    try { data = JSON.parse(await r.text()); } catch (e) { throw sinAccion; }
    if (data.error) throw new Error(data.error);
    if (!Array.isArray(data.inscritos)) throw sinAccion;

    // "historico" (correos y nombres de antes de la web) llega solo con la
    // versión del script que lo incluye; sin él la página igual funciona.
    return json(200, { inscritos: data.inscritos, historico: data.historico || null });
  } catch (err) {
    console.error("inscritos:", err.message);
    return json(502, { error: "No pudimos leer la planilla: " + err.message });
  }
};

async function marcar(event, json, base, secreto) {
  let b;
  try { b = JSON.parse(event.body || "{}"); } catch (e) { return json(400, { error: "Datos inválidos." }); }
  const fila = parseInt(b.fila, 10);
  if (!(fila >= 2)) return json(400, { error: "Falta la fila de la reserva." });

  const esPago = "pagado" in b;
  const accion = esPago ? "pago" : "asistencia";
  const params = new URLSearchParams({
    action: accion,
    secret: secreto,
    fila: String(fila),
    club: String(b.club || ""),
    nombre: String(b.nombre || ""),
    email: String(b.email || "")
  });
  if (esPago) params.set("pagado", b.pagado ? "1" : "0");
  else params.set("asistio", b.asistio ? "1" : "0");

  const sinAccion = "el Apps Script no conoce la acción " + accion + " (¿falta publicar la versión nueva?)";
  try {
    const r = await fetch(base + "?" + params.toString(), { redirect: "follow" });
    if (!r.ok) throw new Error("Apps Script respondió " + r.status);
    let data;
    try { data = JSON.parse(await r.text()); }
    catch (e) { throw new Error(sinAccion); }
    if (data.error) throw new Error(data.error);
    if (!data.ok) throw new Error(sinAccion);
    return json(200, { ok: true });
  } catch (err) {
    console.error(accion + ":", err.message);
    return json(502, { error: "No se guardó: " + err.message });
  }
}
