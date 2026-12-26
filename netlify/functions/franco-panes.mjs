// Panes de Franco: nombre, precio, detalle y foto. Se guardan en Netlify
// Blobs (almacén "franco"), no en el repositorio.
//
//   GET             → { panes: [{ id, nombre, precio, detalle, foto }] }
//   GET  ?foto=ID   → la imagen
//   POST ?foto=1    (cuerpo: JPEG)  → { foto: ID }
//   POST { accion: "probar" | "guardar" | "borrar", ... } → { panes }
//
// Los POST piden la clave de Franco en el encabezado X-Clave. Acá solo está su
// huella SHA-256. Para cambiarla: crear una clave larga y al azar (nunca una
// palabra o un PIN, porque esto es público) y reemplazar HUELLA por
//   printf %s "la-clave" | shasum -a 256
import { createHash, timingSafeEqual } from "node:crypto";
import { getStore } from "../lib/blobs.mjs";

const HUELLA = "9bc7e9ab4cf845b265807b6c045122f987f5c3e59455ecd7aefc9d6f40c77430";
const MAX_FOTO = 1024 * 1024;
const MAX_PANES = 60;

const json = (status, body) => new Response(JSON.stringify(body), {
  status, headers: { "Content-Type": "application/json", "Cache-Control": "no-store" }
});
const limpio = (s, n) => String(s || "").replace(/\s+/g, " ").trim().slice(0, n);
const nuevoId = () => crypto.randomUUID().replace(/-/g, "");
const esId = s => /^[0-9a-f]{32}$/.test(s || "");

function autorizado(req) {
  const h = createHash("sha256").update(req.headers.get("x-clave") || "").digest();
  return timingSafeEqual(h, Buffer.from(HUELLA, "hex"));
}

export default async (req) => {
  try {
    const store = getStore({ name: "franco", consistency: "strong" });
    const leer = async () => (await store.get("panes", { type: "json" })) || [];
    const foto = new URL(req.url).searchParams.get("foto");

    if (req.method === "GET") {
      if (foto === null) return json(200, { panes: await leer() });
      const img = esId(foto) && await store.get("foto-" + foto, { type: "arrayBuffer" });
      if (!img) return json(404, { error: "No existe esa foto." });
      // Cada foto nueva tiene otro ID, así que se puede guardar en caché siempre
      return new Response(img, { headers: {
        "Content-Type": "image/jpeg", "X-Content-Type-Options": "nosniff",
        "Cache-Control": "public, max-age=31536000, immutable"
      } });
    }

    if (req.method !== "POST") return json(405, { error: "Método no permitido." });
    if (!autorizado(req)) return json(401, { error: "La clave no es correcta." });

    if (foto !== null) {
      const img = await req.arrayBuffer(), b = new Uint8Array(img);
      if (b.length > MAX_FOTO) return json(413, { error: "La foto es muy pesada." });
      if (b[0] !== 0xff || b[1] !== 0xd8 || b[2] !== 0xff) return json(400, { error: "La foto no es válida." });
      const id = nuevoId();
      await store.set("foto-" + id, img);
      return json(200, { foto: id });
    }

    const d = await req.json().catch(() => null);
    if (!d) return json(400, { error: "Datos inválidos." });
    let panes = await leer();
    if (d.accion === "probar") return json(200, { panes });

    const antes = panes.find(p => p.id === d.id);
    if (d.accion === "guardar") {
      const pan = {
        id: antes ? antes.id : nuevoId(), nombre: limpio(d.nombre, 60),
        precio: Math.round(Number(d.precio)), detalle: limpio(d.detalle, 80), foto: esId(d.foto) ? d.foto : ""
      };
      if (!pan.nombre || !(pan.precio > 0 && pan.precio < 1e6)) return json(400, { error: "Falta el nombre o el precio." });
      if (d.id && !antes) return json(404, { error: "Ese pan ya no existe. Recarga la página." });
      // El nombre identifica al pan en el mensaje de WhatsApp
      if (panes.some(p => p !== antes && p.nombre.toLowerCase() === pan.nombre.toLowerCase())) {
        return json(409, { error: "Ya tienes un pan con ese nombre." });
      }
      if (!antes && panes.length >= MAX_PANES) return json(400, { error: "Ya tienes el máximo de panes." });
      panes = antes ? panes.map(p => p === antes ? pan : p) : [...panes, pan];
      await store.setJSON("panes", panes);
      if (antes && antes.foto && antes.foto !== pan.foto) await store.delete("foto-" + antes.foto);
    } else if (d.accion === "borrar") {
      panes = panes.filter(p => p !== antes);
      await store.setJSON("panes", panes);
      if (antes && antes.foto) await store.delete("foto-" + antes.foto);
    } else return json(400, { error: "Acción desconocida." });
    return json(200, { panes });
  } catch (err) {
    console.error("franco-panes:", err);
    return json(500, { error: "No se pudo completar. Prueba de nuevo." });
  }
};
