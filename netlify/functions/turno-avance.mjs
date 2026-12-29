// Respaldo del avance de /turno/ en Netlify Blobs (almacén "turno").
//
//   POST { id, quien }        → { datos } (o null si no hay)
//   POST { id, quien, datos } → guarda y responde { ok }
//
// "quien" es la huella del código personal de cada equipo o persona: la clave es
// compartida, pero cada avance se guarda aparte. "datos" llega cifrado desde el teléfono y aquí no se puede leer. El id sale de
// la clave de la página; esta función solo tiene su huella (SHA-256). Si cambia
// la clave, hay que cambiar HUELLA, y el respaldo anterior queda ilegible.
import { createHash, timingSafeEqual } from "node:crypto";
import { almacen, json } from "../lib/franco.mjs";

const HUELLA = "5e96e041ecce3c4ad19a11a4a87180f3d3775c3eb8f26d3462e03fe235f8512f";
const MAX = 200000;

export default async (req) => {
  try {
    if (req.method !== "POST") return json(405, { error: "Método no permitido." });
    const d = await req.json().catch(() => null);
    const huella = createHash("sha256").update(String(d?.id ?? "")).digest();
    if (!timingSafeEqual(huella, Buffer.from(HUELLA, "hex"))) return json(401, { error: "La clave no es correcta." });
    if (!/^[0-9a-f]{64}$/.test(d.quien || "")) return json(400, { error: "Falta el código. Recarga la página." });
    const store = almacen("turno"), registro = `personas/${d.quien}`;
    if (d.datos === undefined) return json(200, { datos: (await store.get(registro)) || null });
    if (typeof d.datos !== "string" || d.datos.length > MAX || !/^[A-Za-z0-9+/=]+\.[A-Za-z0-9+/=]+$/.test(d.datos)) {
      return json(400, { error: "Datos inválidos." });
    }
    await store.set(registro, d.datos);
    return json(200, { ok: true });
  } catch (err) {
    console.error("turno-avance:", err);
    return json(500, { error: "No se pudo completar. Prueba de nuevo." });
  }
};
