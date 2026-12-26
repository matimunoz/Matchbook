// Pedidos hechos en /franco/pedidos/, para que lleguen solos a /franco/orden/.
// Se guardan en Netlify Blobs (almacén "franco-pedidos"), uno por archivo, y
// se borran a los 60 días de la entrega.
//
//   POST { id, nombre, fecha, items: [{ nombre, cant }] } → { ok, transferencia }  (cualquiera)
//        409 si se pasa del máximo por día de un pan ("maximo" en Mis panes)
//   GET  ?tomados=1 → { tomados: { fecha: { pan: unidades } } }  (cualquiera: solo sumas)
//   POST { accion: "borrar", pedidos: [{ id, fecha }] }  (con la clave) libera el cupo
//   GET  → { pedidos }  (con la clave de Franco: son datos de clientes)
import { almacen, autorizado, esId, json, limpio } from "../lib/franco.mjs";

const DIA = 86400000;
const MAX_POR_DIA = 200;
const FECHA = /^\d{4}-\d{2}-\d{2}$/;
const dia = ms => new Date(ms).toISOString().slice(0, 10);

function sumar(pedidos) {
  const t = {};
  pedidos.filter(Boolean).forEach(p => p.items.forEach(x => { t[x.nombre] = (t[x.nombre] || 0) + x.cant; }));
  return t;
}

export default async (req) => {
  try {
    const store = almacen("franco-pedidos");

    if (req.method === "GET" && new URL(req.url).searchParams.has("tomados")) {
      const desde = dia(Date.now() - DIA), porFecha = {};
      const claves = (await store.list()).blobs.map(b => b.key).filter(k => k.slice(0, 10) >= desde);
      (await Promise.all(claves.map(k => store.get(k, { type: "json" })))).filter(Boolean)
        .forEach(p => { (porFecha[p.fecha] = porFecha[p.fecha] || []).push(p); });
      return json(200, { tomados: Object.fromEntries(Object.entries(porFecha).map(([f, ps]) => [f, sumar(ps)])) });
    }

    if (req.method === "GET") {
      if (!autorizado(req)) return json(401, { error: "La clave no es correcta." });
      const limite = dia(Date.now() - 60 * DIA);
      const claves = (await store.list()).blobs.map(b => b.key);
      await Promise.all(claves.filter(k => k.slice(0, 10) < limite).map(k => store.delete(k)));
      const pedidos = await Promise.all(claves.filter(k => k.slice(0, 10) >= limite).map(k => store.get(k, { type: "json" })));
      return json(200, { pedidos: pedidos.filter(Boolean) });
    }
    if (req.method !== "POST") return json(405, { error: "Método no permitido." });

    const d = await req.json().catch(() => null);
    if (d && d.accion === "borrar") {
      if (!autorizado(req)) return json(401, { error: "La clave no es correcta." });
      const ps = (Array.isArray(d.pedidos) ? d.pedidos : []).filter(p => p && esId(p.id) && FECHA.test(p.fecha)).slice(0, 100);
      await Promise.all(ps.map(p => store.delete(p.fecha + "-" + p.id)));
      return json(200, { ok: true });
    }
    const nombre = limpio(d && d.nombre, 60), fecha = String((d && d.fecha) || "");
    // Un día de holgura por la diferencia entre la hora de Chile y la del servidor
    if (!d || !esId(d.id) || !nombre || !FECHA.test(fecha)
      || fecha < dia(Date.now() - DIA) || fecha > dia(Date.now() + 16 * DIA)
      || !Array.isArray(d.items) || !d.items.length || d.items.length > 60) return json(400, { error: "Pedido incompleto." });

    // Los precios salen siempre de Mis panes, nunca de lo que manda el navegador
    const panes = (await almacen("franco").get("panes", { type: "json" })) || [];
    const items = d.items.map(x => {
      const pan = x && panes.find(p => p.nombre === x.nombre && p.enPedidos !== false), cant = Number(x && x.cant);
      return pan && Number.isInteger(cant) && cant > 0 && cant < 100 ? { nombre: pan.nombre, cant, precio: pan.precio } : null;
    });
    if (items.includes(null)) return json(400, { error: "Uno de los panes ya no está disponible." });

    // El mismo envío repetido trae el mismo id: no se anota dos veces
    const clave = fecha + "-" + d.id;
    const delDia = (await store.list({ prefix: fecha + "-" })).blobs;
    const listo = async () => json(200, { ok: true, transferencia: await almacen("franco").get("transferencia", { type: "json" }) });
    if (delDia.some(b => b.key === clave)) return listo();
    if (delDia.length >= MAX_POR_DIA) return json(429, { error: "Demasiados pedidos para ese día." });

    const conTope = panes.filter(p => p.maximo > 0 && items.some(x => x.nombre === p.nombre));
    if (conTope.length) {
      const tomados = sumar(await Promise.all(delDia.map(b => store.get(b.key, { type: "json" }))));
      const pide = sumar([{ items }]);
      const pasados = conTope.filter(p => (tomados[p.nombre] || 0) + pide[p.nombre] > p.maximo)
        .map(p => { const q = Math.max(0, p.maximo - (tomados[p.nombre] || 0)); return q ? p.nombre + " (quedan " + q + ")" : p.nombre + " (agotado)"; });
      if (pasados.length) return json(409, { error: "Para ese día no alcanza: " + pasados.join(", ") + "." });
    }
    await store.setJSON(clave, { id: d.id, fecha, nombre, items });
    return listo();
  } catch (err) {
    console.error("franco-pedidos:", err);
    return json(500, { error: "No se pudo completar. Prueba de nuevo." });
  }
};
