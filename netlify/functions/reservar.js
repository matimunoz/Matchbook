// Vía de respaldo para reservar cuando el navegador no logra hablar directo
// con el Apps Script (red que bloquea script.google.com, extensiones, un
// error pasajero de Google). index.html y fiesta/ la usan solo si el envío
// directo falla.
//
//   GET  ?codigo=XXX   → { valido: true|false }
//   POST { nombre, email, telefono, club, libro, fecha, lugar, codigo, precio }
//        (las entradas de fiesta agregan compra, cantidad, total y pago)
//                      → { ok: true } solo si la fila quedó en la planilla
//
// Variables de entorno: las mismas de mis-reservas.js

const CAMPOS = ["nombre", "email", "telefono", "club", "libro", "fecha", "lugar", "codigo", "precio"];
const CAMPOS_FIESTA = ["compra", "cantidad", "total", "pago"];
const RECIENTE = 15 * 60000;
const igual = (a, b) => String(a || "").trim().toLowerCase() === String(b || "").trim().toLowerCase();

const json = (statusCode, body) => ({
  statusCode,
  headers: { "Content-Type": "application/json", "Cache-Control": "no-store" },
  body: JSON.stringify(body)
});

async function pedir(url, opciones) {
  const r = await fetch(url, Object.assign({ redirect: "follow" }, opciones));
  if (!r.ok) throw new Error("Apps Script respondió " + r.status);
  // Cuando el script falla, Google responde una página HTML con estado 200.
  try { return JSON.parse(await r.text()); }
  catch (e) { throw new Error("Apps Script no respondió JSON"); }
}

// El envío directo pudo guardar la fila y perderse solo la respuesta. Se busca
// antes de escribir, para no anotar dos veces a la misma persona.
async function yaAnotada(base, secreto, d) {
  if (!secreto) return false;
  try {
    const { inscritos } = await pedir(base + "?action=inscritos&secret=" + encodeURIComponent(secreto));
    return (inscritos || []).some(i =>
      igual(i.email, d.email) && igual(i.nombre, d.nombre) &&
      igual(i.club, d.club) && igual(i.fecha, d.fecha) &&
      // "Entrada General (1 de 3)" y "(2 de 3)" son filas distintas
      igual(i.libro, d.libro) && (!d.compra || !i.compra || igual(i.compra, d.compra)) &&
      Date.now() - Date.parse(i.marca) < RECIENTE);
  } catch (e) {
    // Ante la duda se escribe: una fila repetida se borra, una perdida no se ve.
    console.warn("reservar, revisión de repetidas:", e.message);
    return false;
  }
}

exports.handler = async (event) => {
  const { APPS_SCRIPT_URL, APPS_SCRIPT_SECRET } = process.env;
  if (!APPS_SCRIPT_URL) {
    console.error("Falta APPS_SCRIPT_URL");
    return json(500, { error: "Las reservas no están configuradas." });
  }

  try {
    if (event.httpMethod === "GET") {
      const codigo = String((event.queryStringParameters || {}).codigo || "").slice(0, 80);
      const r = await pedir(APPS_SCRIPT_URL + "?action=validarcodigo&codigo=" + encodeURIComponent(codigo));
      if (typeof r.valido !== "boolean") throw new Error("respuesta inesperada al validar el código");
      return json(200, { valido: r.valido });
    }
    if (event.httpMethod !== "POST") return json(405, { error: "Método no permitido." });

    let b;
    try { b = JSON.parse(event.body || "{}") || {}; } catch (e) { return json(400, { error: "Datos inválidos." }); }
    const d = {};
    CAMPOS.forEach(c => { d[c] = String(b[c] == null ? "" : b[c]).slice(0, 300); });
    if (b.compra) CAMPOS_FIESTA.forEach(c => { d[c] = String(b[c] == null ? "" : b[c]).slice(0, 300); });
    if (!d.nombre.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(d.email) || !d.club.trim() || !d.fecha.trim()) {
      return json(400, { error: "Faltan datos de la reserva." });
    }

    if (await yaAnotada(APPS_SCRIPT_URL, APPS_SCRIPT_SECRET, d)) return json(200, { ok: true });

    const r = await pedir(APPS_SCRIPT_URL, {
      method: "POST",
      headers: { "Content-Type": "text/plain;charset=utf-8" },
      body: JSON.stringify(d)
    });
    if (r.ok !== true) throw new Error(r.error || "el script no confirmó la reserva");
    return json(200, { ok: true });
  } catch (err) {
    console.error("reservar:", err.message);
    return json(502, { error: "No pudimos hablar con la planilla." });
  }
};
