// Lo que comparten las páginas de Franco
const plata = n => (n < 0 ? '-$' : '$') + Math.abs(Math.round(n)).toLocaleString('es-CL');
const esc = s => String(s).replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
const dos = n => String(n).padStart(2, '0');
// Fechas siempre en hora local: toISOString() adelanta un día en la noche
const aISO = d => d.getFullYear() + '-' + dos(d.getMonth() + 1) + '-' + dos(d.getDate());
const deISO = s => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };
const fechaLarga = iso => deISO(iso).toLocaleDateString('es-CL', { weekday: 'long', day: 'numeric', month: 'long' });

// En el dominio propio, pedidos está en la raíz y el hub en /admin (ver
// netlify.toml). Los enlaces se escriben siempre como /franco/… y se traducen.
const DOMINIO = location.hostname === 'lafranquiciapan.cl';
const ruta = p => !DOMINIO ? p : p.replace(/^\/franco\/pedidos\//, '/').replace(/^\/franco\//, '/admin/');
if (DOMINIO) document.addEventListener('click', e => {
  const a = e.target.closest('a[href^="/franco/"]');
  if (a) a.setAttribute('href', ruta(a.getAttribute('href')));
}, true);

// ── Panes: los guarda netlify/functions/franco-panes.mjs ──
const API_PEDIDOS = '/.netlify/functions/franco-pedidos';
const API_CUENTAS = '/.netlify/functions/franco-cuentas';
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
  const d = await r.json();
  FRANCO.panes = d.panes;
  FRANCO.transferencia = d.transferencia;
  try { localStorage.setItem('franco_panes', JSON.stringify(FRANCO.panes)); } catch (e) {}
}
// Lo último que se vio en este teléfono, para anotar pedidos sin señal
function panesGuardados() {
  try { FRANCO.panes = JSON.parse(localStorage.getItem('franco_panes')) || []; } catch (e) {}
}

// Lista de panes con botones − y +. Devuelve cómo leerla y vaciarla.
// Con "escribir", la cantidad también se puede teclear (para anotar la feria).
function selectorPanes(caja, alCambiar = () => {}, escribir = false) {
  // Tope de cada pan; poner con limitar()
  const max = FRANCO.panes.map(() => escribir ? 999 : 99);
  const cant = FRANCO.panes.map(() => 0);
  caja.innerHTML = FRANCO.panes.map((p, i) => `
    <div class="pan">
      ${fotoPan(p)}
      <span class="pan-txt"><b>${esc(p.nombre)}</b>${detallePan(p)}<small class="queda"></small></span>
      <button type="button" data-i="${i}" data-d="-1" aria-label="Quitar ${esc(p.nombre)}">−</button>
      ${escribir ? `<input class="cant" type="number" inputmode="numeric" min="0" max="${max[i]}" value="0" data-n="${i}" aria-label="Cantidad de ${esc(p.nombre)}">` : '<output>0</output>'}
      <button type="button" data-i="${i}" data-d="1" aria-label="Agregar ${esc(p.nombre)}">+</button>
    </div>`).join('');
  const pintar = () => {
    caja.querySelectorAll('output, .cant').forEach((o, i) => { o.value = cant[i]; });
    caja.querySelectorAll('button[data-d="1"]').forEach((b, i) => { b.disabled = cant[i] >= max[i]; });
    alCambiar();
  };
  caja.onclick = e => {
    const b = e.target.closest('button');
    if (!b) return;
    cant[b.dataset.i] = Math.min(max[b.dataset.i], Math.max(0, cant[b.dataset.i] + Number(b.dataset.d)));
    pintar();
  };
  // Al tocar la cantidad se escribe encima del número
  caja.querySelectorAll('.cant').forEach(c => { c.onfocus = () => c.select(); });
  caja.oninput = e => {
    if (!e.target.dataset.n) return;
    cant[e.target.dataset.n] = Math.min(max[e.target.dataset.n], Math.max(0, Math.floor(Number(e.target.value)) || 0));
    alCambiar();
  };
  return {
    items: () => FRANCO.panes.map((p, i) => ({ nombre: p.nombre, precio: p.precio, cant: cant[i] })).filter(x => x.cant),
    // quedan: { pan: unidades }. Si había más elegido, lo baja y devuelve true
    limitar: quedan => {
      let bajo = false;
      FRANCO.panes.forEach((p, i) => {
        const q = quedan[p.nombre];
        max[i] = q === undefined ? 99 : Math.min(99, q);
        if (cant[i] > max[i]) { cant[i] = max[i]; bajo = true; }
        caja.querySelectorAll('.queda')[i].textContent = q === 0 ? 'Agotado este día' : q <= 10 ? (q === 1 ? 'Queda 1' : 'Quedan ' + q) : '';
      });
      pintar();
      return bajo;
    },
    // Pone estas cantidades; devuelve los panes que no cupieron o ya no están
    poner: items => {
      cant.fill(0);
      const fuera = items.filter(x => {
        const i = FRANCO.panes.findIndex(p => p.nombre === x.nombre);
        if (i >= 0) cant[i] = Math.min(max[i], x.cant);
        return i < 0 || cant[i] < x.cant;
      }).map(x => x.nombre);
      pintar();
      return fuera;
    },
    vaciar: () => { cant.fill(0); pintar(); }
  };
}
const totalItems = items => items.reduce((s, x) => s + x.precio * x.cant, 0);

// Zoom con dos dedos en Safari (lo demás lo bloquea touch-action en estilo.css)
document.addEventListener('gesturestart', e => e.preventDefault());

// Botón para volver al hub. Solo aparece en teléfonos que ya abrieron el
// hub. En la página de pedidos, además, solo dentro de la app instalada, donde
// no hay botón de atrás: en el navegador se ve igual que para un cliente.
(function () {
  let conoce = false;
  try { conoce = localStorage.getItem('franco_hub') === '1'; } catch (e) {}
  const aqui = location.pathname.replace(/index\.html$/, '').replace(/\/?$/, '/');
  if (!conoce || aqui === ruta('/franco/')) return;
  const app = navigator.standalone === true || matchMedia('(display-mode: standalone)').matches;
  if (aqui === ruta('/franco/pedidos/') && !app) return;
  const a = document.createElement('a');
  a.className = 'volver';
  a.href = ruta('/franco/');
  a.textContent = '‹ Inicio';
  document.querySelector('.wrap').prepend(a);
})();
