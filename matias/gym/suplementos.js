/* ══════════════════════════════════════════════════════════════════════
   SUPLEMENTOS DE PARTIDA

   Los que se marcan cada día en la tarjeta "Suplementos de hoy". Desde la
   página (botón Editar) se pueden agregar, renombrar o quitar: eso se
   guarda en la hoja, en la pestaña Suplementos, y si una fila tiene el
   mismo id que uno de acá, manda la de la hoja.

     id      Clave con la que se guardan las tomas. No la cambies si ya
             tiene días anotados: se perdería el hilo de su historial.
     nombre  Como aparece en la página.
     dosis   Opcional, solo para recordarla.

   Cada toma queda en la pestaña Tomas: una fila por suplemento y día.
   ══════════════════════════════════════════════════════════════════════ */

const SUPLEMENTOS_BASE = [
  { id: 'creatina', nombre: 'Creatina', dosis: '5 g' },
  { id: 'proteina', nombre: 'Proteína', dosis: '1 scoop' },
];
