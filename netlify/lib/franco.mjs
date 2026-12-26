// Lo que comparten franco-panes y franco-pedidos.
//
// La clave de Franco viaja en el encabezado X-Clave. Acá solo está su huella
// SHA-256. Para cambiarla: crear una clave larga y al azar (nunca una palabra
// o un PIN, porque esto es público) y reemplazar HUELLA por
//   printf %s "la-clave" | shasum -a 256
import { createHash, timingSafeEqual } from "node:crypto";
import { getStore } from "./blobs.mjs";

const HUELLA = "9bc7e9ab4cf845b265807b6c045122f987f5c3e59455ecd7aefc9d6f40c77430";

export function autorizado(req) {
  const h = createHash("sha256").update(req.headers.get("x-clave") || "").digest();
  return timingSafeEqual(h, Buffer.from(HUELLA, "hex"));
}
export const json = (status, body) => new Response(JSON.stringify(body), {
  status, headers: { "Content-Type": "application/json", "Cache-Control": "no-store" }
});
export const limpio = (s, n) => String(s || "").replace(/\s+/g, " ").trim().slice(0, n);
export const esId = s => /^[0-9a-f]{32}$/.test(s || "");
export const almacen = nombre => getStore({ name: nombre, consistency: "strong" });
