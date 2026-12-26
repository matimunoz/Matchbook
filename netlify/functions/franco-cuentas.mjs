// Las cuentas de /franco/orden/ (pedidos con sus marcas, gastos y sobras) en
// Netlify Blobs, para no perderlas y verlas igual en más de un teléfono.
//
//   POST { registros: [{ tipo, id, m, borrado?, dato? }] } → { registros }
//
// Siempre con la clave de Franco. "m" es cuándo se cambió: por cada registro
// gana el más nuevo. El teléfono manda siempre todo lo que tiene, así que si dos
// guardan en el mismo instante y uno pisa al otro, se arregla en la vuelta
// siguiente. Los borrados quedan anotados para que no vuelvan desde otro teléfono.
import { almacen, autorizado, json } from "../lib/franco.mjs";

const TIPOS = ["pedidos", "ventas", "costos", "sobras"];
const MAX = 50000;

const vale = r => r && TIPOS.includes(r.tipo) && typeof r.id === "string" && r.id.length > 0 && r.id.length <= 60
  && Number.isFinite(r.m) && r.m >= 0
  && (r.borrado === true || (r.dato && typeof r.dato === "object" && r.dato.id === r.id && /^\d{4}-\d{2}-\d{2}$/.test(r.dato.fecha)));

export default async (req) => {
  try {
    if (req.method !== "POST") return json(405, { error: "Método no permitido." });
    if (!autorizado(req)) return json(401, { error: "La clave no es correcta." });
    const d = await req.json().catch(() => null);
    if (!d || !Array.isArray(d.registros) || d.registros.length > MAX || !d.registros.every(vale)) {
      return json(400, { error: "Datos inválidos." });
    }

    const store = almacen("franco-cuentas");
    const antes = (await store.get("registros", { type: "json" })) || [];
    const todos = new Map(antes.map(r => [r.tipo + " " + r.id, r]));
    let cambio = false;
    d.registros.forEach(r => {
      const k = r.tipo + " " + r.id, q = todos.get(k);
      const nuevo = r.borrado ? { tipo: r.tipo, id: r.id, m: r.m, borrado: true } : { tipo: r.tipo, id: r.id, m: r.m, dato: r.dato };
      // Con la misma fecha solo puede diferir el costo por unidad, que se
      // recalcula solo: vale el último que llega. Un borrado no se deshace así.
      if (q && (q.m > r.m || (q.m === r.m && (q.borrado || JSON.stringify(q) === JSON.stringify(nuevo))))) return;
      todos.set(k, nuevo);
      cambio = true;
    });
    const registros = [...todos.values()];
    if (cambio) await store.setJSON("registros", registros);
    return json(200, { registros });
  } catch (err) {
    console.error("franco-cuentas:", err);
    return json(500, { error: "No se pudo completar. Prueba de nuevo." });
  }
};
