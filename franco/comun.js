// Lo que comparten las páginas de Franco
const plata = n => (n < 0 ? '-$' : '$') + Math.abs(Math.round(n)).toLocaleString('es-CL');
const esc = s => String(s).replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
const dos = n => String(n).padStart(2, '0');
// Fechas siempre en hora local: toISOString() adelanta un día en la noche
const aISO = d => d.getFullYear() + '-' + dos(d.getMonth() + 1) + '-' + dos(d.getDate());
const deISO = s => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };
const fechaLarga = iso => deISO(iso).toLocaleDateString('es-CL', { weekday: 'long', day: 'numeric', month: 'long' });

// ── Panes: los guarda netlify/functions/franco-panes.mjs ──
const API_PEDIDOS = '/.netlify/functions/franco-pedidos';
const API_PANES = '/.netlify/functions/franco-panes';
const urlFoto = p => API_PANES + '?foto=' + encodeURIComponent(p.foto);
const fotoPan = p => p.foto ? `<img class="foto" src="${urlFoto(p)}" alt="" loading="lazy">` : '<span class="foto" aria-hidden="true">🥖</span>';
// Todo se vende por unidad: si el detalle ya parte con "Unidad", no se repite
function detallePan(p) {
  const d = p.detalle.replace(/^(por )?unidad\b[\s,.:·-]*/i, '');
  return `<span class="precio">${plata(p.precio)} <i>por unidad</i></span>${d ? `<small>${esc(d[0].toUpperCase() + d.slice(1))}</small>` : ''}`;
}
async function cargarPanes() {
  const r = await fetch(API_PANES);
  if (!r.ok) throw new Error('Panes: ' + r.status);
  FRANCO.panes = (await r.json()).panes;
  try { localStorage.setItem('franco_panes', JSON.stringify(FRANCO.panes)); } catch (e) {}
}
// Lo último que se vio en este teléfono, para anotar pedidos sin señal
function panesGuardados() {
  try { FRANCO.panes = JSON.parse(localStorage.getItem('franco_panes')) || []; } catch (e) {}
}

// Lista de panes con botones − y +. Devuelve cómo leerla y vaciarla.
// Con "escribir", la cantidad también se puede teclear (para anotar la feria).
function selectorPanes(caja, alCambiar = () => {}, escribir = false) {
  const max = escribir ? 999 : 99;
  const cant = FRANCO.panes.map(() => 0);
  caja.innerHTML = FRANCO.panes.map((p, i) => `
    <div class="pan">
      ${fotoPan(p)}
      <span class="pan-txt"><b>${esc(p.nombre)}</b>${detallePan(p)}</span>
      <button type="button" data-i="${i}" data-d="-1" aria-label="Quitar ${esc(p.nombre)}">−</button>
      ${escribir ? `<input class="cant" type="number" inputmode="numeric" min="0" max="${max}" value="0" data-n="${i}" aria-label="Cantidad de ${esc(p.nombre)}">` : '<output>0</output>'}
      <button type="button" data-i="${i}" data-d="1" aria-label="Agregar ${esc(p.nombre)}">+</button>
    </div>`).join('');
  const pintar = () => {
    caja.querySelectorAll('output, .cant').forEach((o, i) => { o.value = cant[i]; });
    alCambiar();
  };
  caja.onclick = e => {
    const b = e.target.closest('button');
    if (!b) return;
    cant[b.dataset.i] = Math.min(max, Math.max(0, cant[b.dataset.i] + Number(b.dataset.d)));
    pintar();
  };
  // Al tocar la cantidad se escribe encima del número
  caja.querySelectorAll('.cant').forEach(c => { c.onfocus = () => c.select(); });
  caja.oninput = e => {
    if (!e.target.dataset.n) return;
    cant[e.target.dataset.n] = Math.min(max, Math.max(0, Math.floor(Number(e.target.value)) || 0));
    alCambiar();
  };
  return {
    items: () => FRANCO.panes.map((p, i) => ({ nombre: p.nombre, precio: p.precio, cant: cant[i] })).filter(x => x.cant),
    vaciar: () => { cant.fill(0); pintar(); }
  };
}
const totalItems = items => items.reduce((s, x) => s + x.precio * x.cant, 0);

// Botón para volver al hub. Solo aparece en teléfonos que ya abrieron el
// hub: los clientes que reciben el link de pedidos no lo ven.
(function () {
  let conoce = false;
  try { conoce = localStorage.getItem('franco_hub') === '1'; } catch (e) {}
  if (!conoce || !/^\/franco\/./.test(location.pathname)) return;
  const a = document.createElement('a');
  a.className = 'volver';
  a.href = '/franco/';
  a.textContent = '‹ Inicio';
  document.querySelector('.wrap').prepend(a);
})();
