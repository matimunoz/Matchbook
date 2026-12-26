// ══════════════════════════════════════════════════════════════════════
//  DATOS DE FRANCO: WhatsApp, lugares de entrega y hora de cierre.
//
//  OJO: el repositorio es público. Acá nunca van clientes ni cuentas.
// ══════════════════════════════════════════════════════════════════════
const FRANCO = {
  // Con código de país y sin "+" ni espacios: '56912345678'.
  whatsapp: '56956730575',

  // Los panes, precios y fotos los edita Franco en /franco/panes/
  panes: [],

  // Días en que se puede pedir y dónde se entrega.
  // 0 domingo, 1 lunes, 2 martes, 3 miércoles, 4 jueves, 5 viernes, 6 sábado
  entregas: {
    2: ['Vecinos', 'Gimnasio'],
    4: ['Vecinos', 'Gimnasio']
  },

  // Los datos de la cuenta no van acá: Franco los edita en /franco/panes/.
  // Lo que ve el cliente en "Entrega y pago". Lo que quede vacío no se muestra.
  textoEntrega: '',
  textoPago: 'Puedes pagar por transferencia. Los datos aparecen al terminar tu pedido.',

  // Los pedidos cierran a esta hora del día anterior (20 = 8 de la tarde)
  horaCierre: 20,

  // Días de feria: solo para el orden interno
  feria: [3, 6]
};
