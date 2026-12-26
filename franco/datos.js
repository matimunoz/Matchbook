// ══════════════════════════════════════════════════════════════════════
//  DATOS DE FRANCO: lo único que hay que editar para cambiar panes,
//  precios, lugares y hora de cierre.
//
//  OJO: el repositorio es público. Acá nunca van clientes ni cuentas.
// ══════════════════════════════════════════════════════════════════════
const FRANCO = {
  // Con código de país y sin "+" ni espacios: '56912345678'.
  // Vacío: WhatsApp le pide al cliente elegir a quién mandar el pedido.
  whatsapp: '',

  // PANES Y PRECIOS DE EJEMPLO: cambiar por los reales y luego poner
  // "ejemplo" en false para que se vaya el aviso de la página de pedidos.
  ejemplo: true,
  panes: [
    { nombre: 'Pan amasado',        precio: 500,  detalle: 'Unidad' },
    { nombre: 'Pan integral',       precio: 3500, detalle: 'Molde' },
    { nombre: 'Masa madre',         precio: 4500, detalle: 'Hogaza' },
    { nombre: 'Focaccia',           precio: 3000, detalle: 'Porción grande' }
  ],

  // Días en que se puede pedir y dónde se entrega.
  // 0 domingo, 1 lunes, 2 martes, 3 miércoles, 4 jueves, 5 viernes, 6 sábado
  entregas: {
    2: ['Vecinos', 'Gimnasio'],
    4: ['Vecinos', 'Gimnasio']
  },

  // Los pedidos cierran a esta hora del día anterior (20 = 8 de la tarde)
  horaCierre: 20,

  // Días de feria: solo para el orden interno
  feria: [3, 6]
};
