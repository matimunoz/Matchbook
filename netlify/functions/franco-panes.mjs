// Panes de Franco: nombre, precio, detalle y foto. Se guardan en Netlify
// Blobs (almacén "franco"), no en el repositorio.
//
//   GET             → { panes: [{ id, nombre, precio, detalle, foto }], transferencia }
//                     (solo los que se pueden pedir; los de feria no salen)
//                     (el costo no va: es público y solo le sirve a Franco)
//   GET  ?foto=ID   → la imagen
//   POST { accion: "transferencia", datos }  datos para pagar: los ve cualquiera
//        en la página de pedidos (van en el GET), pero nunca en el repositorio
//   POST ?foto=1    (cuerpo: JPEG)  → { foto: ID }
//   POST { accion: "probar" | "guardar" | "mostrar" | "borrar", ... } → { panes }
//
// Los POST piden la clave de Franco (ver netlify/lib/franco.mjs).
import { almacen, autorizado, esId, json, limpio } from "../lib/franco.mjs";

const MAX_FOTO = 1024 * 1024;
const MAX_PANES = 60;

const nuevoId = () => crypto.randomUUID().replace(/-/g, "");

export default async (req) => {
  try {
    const store = almacen("franco");
    const leer = async () => (await store.get("panes", { type: "json" })) || [];
    const foto = new URL(req.url).searchParams.get("foto");

    if (req.method === "GET") {
      if (foto === null) return json(200, { panes: (await leer()).filter(p => p.enPedidos !== false).map(({ costo, enPedidos, ...p }) => p), transferencia: await store.get("transferencia", { type: "json" }) });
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
    if (d.accion === "probar") return json(200, { panes, transferencia: await store.get("transferencia", { type: "json" }) });
    if (d.accion === "transferencia") {
      const t = Object.fromEntries(["nombre", "rut", "banco", "tipo", "cuenta", "correo"].map(k => [k, limpio(d.datos && d.datos[k], 80)]));
      const vacio = !Object.values(t).some(Boolean);
      if (!vacio && !(t.nombre && t.rut && t.banco && t.tipo && t.cuenta)) return json(400, { error: "Completa todos los datos (el correo es opcional) o déjalos todos vacíos." });
      if (vacio) await store.delete("transferencia"); else await store.setJSON("transferencia", t);
      return json(200, { transferencia: vacio ? null : t });
    }

    const antes = panes.find(p => p.id === d.id);
    if (d.accion === "guardar") {
      const pan = {
        id: antes ? antes.id : nuevoId(), nombre: limpio(d.nombre, 60),
        precio: Math.round(Number(d.precio)), detalle: limpio(d.detalle, 80), foto: esId(d.foto) ? d.foto : "",
        // Opcional: 0 es "sin costo anotado"
        costo: d.costo === undefined ? (antes && antes.costo) || 0 : Math.round(Number(d.costo)),
        // Tope por día sumando todos los pedidos de la página: 0 es "sin tope"
        maximo: d.maximo === undefined ? (antes && antes.maximo) || 0 : Math.round(Number(d.maximo)),
        enPedidos: typeof d.enPedidos === "boolean" ? d.enPedidos : !antes || antes.enPedidos !== false
      };
      if (!pan.nombre || !(pan.precio > 0 && pan.precio < 1e6)) return json(400, { error: "Falta el nombre o el precio." });
      if (!(pan.costo >= 0 && pan.costo < 1e6)) return json(400, { error: "Revisa el costo." });
      if (!(pan.maximo >= 0 && pan.maximo < 1e4)) return json(400, { error: "Revisa el máximo por día." });
      if (d.id && !antes) return json(404, { error: "Ese pan ya no existe. Recarga la página." });
      // El nombre identifica al pan en el mensaje de WhatsApp
      if (panes.some(p => p !== antes && p.nombre.toLowerCase() === pan.nombre.toLowerCase())) {
        return json(409, { error: "Ya tienes un pan con ese nombre." });
      }
      if (!antes && panes.length >= MAX_PANES) return json(400, { error: "Ya tienes el máximo de panes." });
      panes = antes ? panes.map(p => p === antes ? pan : p) : [...panes, pan];
      await store.setJSON("panes", panes);
      if (antes && antes.foto && antes.foto !== pan.foto) await store.delete("foto-" + antes.foto);
    } else if (d.accion === "mostrar") {
      if (!antes) return json(404, { error: "Ese pan ya no existe. Recarga la página." });
      panes = panes.map(p => p === antes ? { ...p, enPedidos: d.enPedidos === true } : p);
      await store.setJSON("panes", panes);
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
