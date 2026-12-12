// Entrega una sesión como archivo .ics para agregarla al calendario.
//
// Se sirve desde una función, y no como enlace data: armado en el navegador,
// porque el iPhone solo ofrece "Agregar al calendario" cuando el archivo llega
// desde un servidor con el tipo text/calendar.
//
// Parámetros (todos texto, ninguno se guarda):
//   t  título            i  inicio en UTC, formato 20270116T210000Z
//   l  lugar             f  término en UTC, mismo formato
//   d  detalle

const FECHA = /^\d{8}T\d{6}Z$/;

// Escapa según RFC 5545 y corta largos absurdos.
const txt = (v, max) => String(v || "")
  .slice(0, max)
  .replace(/\\/g, "\\\\")
  .replace(/;/g, "\\;")
  .replace(/,/g, "\\,")
  .replace(/\r?\n/g, "\\n");

// Las líneas de un .ics no deben pasar de 75 bytes; las largas se doblan.
const doblar = linea => {
  const partes = [];
  let actual = "";
  for (const ch of linea) {
    if (Buffer.byteLength(actual + ch) > 73) { partes.push(actual); actual = " "; }
    actual += ch;
  }
  partes.push(actual);
  return partes.join("\r\n");
};

exports.handler = async (event) => {
  const q = event.queryStringParameters || {};
  if (!FECHA.test(q.i || "") || !FECHA.test(q.f || "")) {
    return { statusCode: 400, headers: { "Content-Type": "text/plain; charset=utf-8" }, body: "Fecha inválida" };
  }
  const titulo = txt(q.t, 160) || "Matchbook";
  const ahora = new Date().toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");
  const uid = (q.i + "-" + titulo).replace(/[^A-Za-z0-9]/g, "").slice(0, 60) + "@matchbook.cl";

  const lineas = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Matchbook//Clubes de lectura//ES",
    "CALSCALE:GREGORIAN",
    "METHOD:PUBLISH",
    "BEGIN:VEVENT",
    "UID:" + uid,
    "DTSTAMP:" + ahora,
    "DTSTART:" + q.i,
    "DTEND:" + q.f,
    "SUMMARY:" + titulo,
    q.l ? "LOCATION:" + txt(q.l, 200) : "",
    q.d ? "DESCRIPTION:" + txt(q.d, 600) : "",
    "URL:https://www.matchbook.cl/",
    "BEGIN:VALARM",
    "TRIGGER:-PT3H",
    "ACTION:DISPLAY",
    "DESCRIPTION:" + titulo,
    "END:VALARM",
    "END:VEVENT",
    "END:VCALENDAR"
  ].filter(Boolean).map(doblar);

  return {
    statusCode: 200,
    headers: {
      "Content-Type": "text/calendar; charset=utf-8",
      "Content-Disposition": 'attachment; filename="matchbook.ics"',
      "Cache-Control": "public, max-age=3600"
    },
    body: lineas.join("\r\n") + "\r\n"
  };
};
