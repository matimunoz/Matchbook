# Matchbook — contexto para Claude

Sitio de Matchbook (clubes de lectura en Santiago, Viña y Valparaíso), publicado en **www.matchbook.cl**. El mismo repositorio aloja además algunas páginas personales de Matías.

- Repositorio: https://github.com/matimunoz/Matchbook (rama `main`)
- Hosting: Netlify, con deploy automático en cada push a `main`. El sitio es estático, sin paso de build; las funciones viven en `netlify/functions`.
- Commits: firmar como `Matías <contacto@matchbook.cl>`. Mensajes cortos, en español y en imperativo (por ejemplo "Futuros: quitar la línea de cómo leerlo").
- Vista previa local: `npx -y serve -l 4178 .` y abrir http://localhost:4178

## Estructura

### Sitio público de Matchbook
- `index.html`: home con clubes, fechas, cupos, moderadores, testimonios y preguntas frecuentes. Los cupos se leen en vivo desde Google Sheets mediante un Apps Script.
- `content/datos.json`: contenido editable del sitio. Se edita desde el panel `/admin` (Decap CMS + Netlify Identity + Git Gateway); ver `GUIA-ADMIN.md`.
- `portadas/`, `moderadores/`, `logos/`, `registros/`: imágenes (portadas de libros, fotos de moderadores, logos de aliados, fotos de los encuentros).
- `netlify/functions/`: `mis-reservas.js`, `exportar-usuarios.js`, `inscritos.js`, `calendario.js` (entrega el .ics de "Agregar al calendario") y `reservar.js` (respaldo para reservar y validar códigos cuando el navegador no llega directo al Apps Script).
- `admin/inscritos/`: lista de inscritos por sesión, solo para cuentas con rol `admin`. La alimenta `inscritos.js`, que le pide al Apps Script de reservas la acción `inscritos`. Ese script no está en el repositorio; el agregado que necesita está en `admin/inscritos/apps-script.gs` y hay que pegarlo y publicarlo como versión nueva. Desde el día de la sesión se puede marcar quién asistió, y en cualquier momento quién pagó (solo en reservas con valor, no invitaciones); quedan en las columnas "Asistió" y "Pagado" de la hoja de reservas. La casilla de pago es manual: los links de Mercado Pago son de monto fijo y no traen el código `MB-` de la reserva.
- `matias.html` (perfil del cofundador), `bases-sorteo.html`, `privacidad.html`, `sitemap.xml`, `robots.txt`, `og-image.jpg`.

### Páginas personales (todas con `noindex`)
- `alyn/`: hub instalable como app (PWA) que enlaza las páginas de abajo. `alyn/volver.js` agrega el botón para volver al hub; cada página nueva lo incluye con `<script src="/alyn/volver.js"></script>`.
- `carta/`, `futuro/`, `futuros/`, `linea/`, `lista/`, `momentos/`, `razones/`, `playlist/`, `lectoravip/`, `consulta/`: páginas que cuelgan del hub. `lista/` usa Apps Script (`lista/apps-script.gs`) como backend; `consulta/` (agenda de pacientes de Alyn) guarda todo solo en el `localStorage` de su teléfono, con respaldo a archivo: nunca poner datos de pacientes en el repositorio; `momentos/admin` y `razones/admin` son sus paneles de edición.
- `viaje/`: itinerario de Rapa Nui (enero de 2027) con gastos por día y quién pagó, pendientes y qué llevar. Los planes están en `viaje/itinerario.js`, junto con la historia que abre el botón "i" de cada día; `viaje/listas.js` es solo el punto de partida de las listas (se copia a la hoja una vez). Todo se guarda en las pestañas "Viaje", "Viaje listas" y "Viaje diario" de la hoja de `lista/`, con el mismo Apps Script (`lista/apps-script.gs`, acciones `viaje-*`). El diario y la edición de gastos aparecen solo cuando el Apps Script publicado responde con `diario`. Sin señal quedan en cola en el teléfono y se envían después. La página y el hub abren sin conexión gracias a `sw-viaje.js` (en la raíz): si se agrega un archivo a `viaje/`, sumarlo a su lista y subir el número de `CACHE`. Los botones de Google Maps salen de `lugares` en `viaje/itinerario.js`.
- `alyn/wrapped/`: resumen del año en formato historia. Calcula todo desde los archivos de datos de las demás páginas (y lee las razones desde `razones/index.html`); lo que se elige a mano está en `alyn/wrapped/wrapped.js`.
- `turno/`: página de estudio personal, cifrada con clave (también en `lafranquiciapan.cl/turno`). `index.html` se genera con `turno/cifrar.mjs` a partir de `entrada.html` y del original, que no está en el repositorio. Nunca subir el original ni la clave. El avance se respalda, ya cifrado desde el teléfono, con `netlify/functions/turno-avance.mjs` (Netlify Blobs, almacén "turno"), aparte por persona según un código al azar que se ve al pie de la página; si cambia la clave hay que cambiar ahí la huella.
- `gastos/`: app instalable de Matías para revisar los gastos de su tarjeta (Banco Edwards), aparte del hub de Alyn. Vive solo en `lafranquiciapan.cl/gastos/`: en `matchbook.cl` responde 404 a propósito (reglas en `netlify.toml`). `gastos/motor.js` lee el PDF del estado de cuenta en el navegador (comprueba las sumas contra los subtotales del banco) y la cartola de la cuenta corriente (comprueba el saldo; no cuenta pagos de tarjeta, traspasos a cuentas propias, inversiones ni línea de crédito; de ahí salen también los ingresos, y "Me devolvieron" descuenta de un gasto las transferencias que se elijan: es un cambio con el id del abono y, en `categoria`, el id del gasto; quien comparte gastos con él queda como regla `COMPARTE <nombre>` y con quien se presta plata, `PRESTAMOS <nombre>`, en su hoja, nunca en el código; los topes y el sueldo anotado también son reglas, `TOPE <categoría>` y `AJUSTE SUELDO`, y las cuotas que el correo no dice, `CUOTAS <id>`), propone nombre y categoría con `gastos/comercios.js` y une cada correo con su línea del estado. `gastos/apps-script.gs` corre en su Google: lee cada hora los correos de compra y los recibos de Uber Eats (de ahí sale la tienda de cada pedido) y guarda todo en la hoja privada "Mis gastos". Sin conectar también funciona, guardando en el `localStorage`; al conectar sube todo a la hoja. La URL y la clave se escriben en la app y quedan solo en el teléfono. Nunca subir estados de cuenta, gastos, la clave ni comercios que lo identifiquen: en `comercios.js` van solo cadenas conocidas y palabras genéricas. `?ejemplo` la abre con datos inventados.
- `fichas/`: fichas de compromiso para Global Shapers Valparaíso.

### Hub de Franco, panadería La Franquicia (con `noindex`)
- `franco/`: hub instalable del primo de Matías, que vende pan. Tiene su propio estilo (`franco/estilo.css`, con el café y el naranjo del logo) y no usa nada de `alyn/`. WhatsApp, días de entrega, hora de cierre y los textos de "Entrega y pago" (vacíos no se muestran) se editan en `franco/datos.js`.
- Dominio propio: `lafranquiciapan.cl` es alias del mismo sitio de Netlify. Las reglas de `netlify.toml` ponen pedidos en la raíz y el hub en `/admin` (con `manifest-dominio.json`). Los enlaces se escriben como `/franco/…` y `ruta()` en `franco/comun.js` los traduce; una página nueva del hub necesita su regla.
- `franco/panes/`: donde Franco agrega sus panes con precio, costo por unidad y foto. Con "Se puede pedir" apagado (`enPedidos: false`) el pan es solo de feria y no sale en `pedidos/`. `maximo` es el tope de unidades por día sumando los pedidos de la página (los anotados a mano no cuentan). El costo solo se entrega con la clave: nunca mandarlo en el GET público. Los guarda `netlify/functions/franco-panes.mjs` en Netlify Blobs (almacén "franco"), no en el repositorio. Ahí mismo van los datos para transferir, que se muestran en la página de pedidos desde el servidor: nunca escribirlos en el repositorio. Pide una clave; la función solo tiene su huella y explica cómo cambiarla. `netlify/lib/blobs.mjs` es la librería ya empaquetada, para no depender de `npm install`.
- `franco/pedidos/`: página para los clientes. Arma el pedido como mensaje de WhatsApp y además lo guarda con `netlify/functions/franco-pedidos.mjs` (Netlify Blobs, almacén "franco-pedidos", 60 días).
- `franco/orden/`: pedidos, gastos y ganancia por día. La feria se anota como pedido a mano. El costo de cada pedido sale del costo por unidad de Mis panes y se copia en el pedido (fijo una vez pasado el día); "Otros gastos" es lo que se anota a mano, y lo de la semana o el mes se reparte entre los días de venta. Los pedidos de la página llegan solos si el teléfono tiene la clave; las cuentas quedan en el `localStorage` y se combinan con la nube por `netlify/functions/franco-cuentas.mjs` (almacén "franco-cuentas"): por registro gana el cambio más nuevo (`m`). Nunca poner clientes ni cuentas en el repositorio.

## Convenciones
- Paleta verde suave (`#EBF5ED` de fondo); las páginas personales fuerzan modo claro.
- Textos en español de Chile, tuteando (no voseando).
- Optimizar las imágenes antes de subirlas (JPG o WebP livianos; nunca PNG de varios MB).
- Cada portada de `portadas/` tiene su copia `.webp`. El historial de "Mis lecturas" pide primero la `.webp` aunque la hoja diga `.png` o `.jpg`, y si no existe usa el original. Al subir una portada nueva, crear también su `.webp` (`convert "X.png" -resize "700x1050>" -quality 80 "X.webp"`).
- No subir PDF pesados al repositorio. "Resultados y resumen marca gráfica Matchbook.pdf" (~100 MB) está en `.gitignore` y no viaja con Git.

## Cómo se agrega una página al hub

Todas siguen el mismo molde, así que conviene copiar una que ya exista (`playlist/` o `futuros/` son las más limpias):

1. **Carpeta nueva** con `index.html` y un archivo de datos aparte (`canciones.js`, `escenarios.js`, `preguntas.js`…). El contenido nunca va dentro del HTML: así se edita sin tocar la página.
2. En el `<head>`: `<meta name="robots" content="noindex">` y la paleta de `:root` copiada de otra página.
3. Antes de `</body>`: `<script src="/alyn/volver.js"></script>`, que pone el botón de Inicio. Sin eso queda encerrada, porque en modo app no hay botón de atrás.
4. Al final del contenido: `<div class="foot-amor">te amo 💚</div>`.
5. **Tarjeta en el hub** (`alyn/index.html`), al final de `.grid`, con `animation-delay` 0.07s más que la anterior.
   - Mientras se trabaja: `<div class="tile bloqueado">` con subtítulo "Próximamente" y `🔒`, sin enlace.
   - Al publicarla: pasa a `<a class="tile" href="/loquesea/" data-nuevo="loquesea">` con `<span class="tile-nuevo">Nuevo</span>`. El sello se apaga solo la primera vez que ella entra.
   - Las bloqueadas van siempre al final de la lista.
6. Para revisarla antes de mostrársela: carpeta con nombre impredecible (`revision-<hex>`) y la tarjeta bloqueada. Al aprobarla, `git mv` a su nombre definitivo.

## Trampas conocidas

- **El admin escribe directo a GitHub.** `momentos/admin` y `razones/admin` hacen commit por la API, así que el remoto puede adelantarse mientras se trabaja en local. Si `git push` es rechazado: revisar qué cambió arriba, `git pull --rebase`, verificar que no se perdió nada y recién ahí subir.
- **Nunca `git add -A`.** Matías suele tener cambios propios sin commitear. Agregar solo los archivos tocados. (Ya pasó una vez: se publicaron cambios suyos del sitio público sin que él lo decidiera.)
- **Lo que escribe Alyn llega por Netlify Forms, no al repositorio.** El formulario `sugerencias` queda en el panel de Netlify; para que aparezca en la línea de tiempo hay que copiarlo a mano a `linea/de-alyn.js`. No hay forma de leerlo desde el sitio.
- **El repositorio es público.** Todo lo que ella escribió es legible en GitHub aunque las páginas tengan `noindex`.
- **Netlify Forms tiene cupo mensual** (100 envíos en el plan gratuito). `racha-diaria` ya gasta uno por día. Pensar dos veces antes de agregar registros automáticos.
- **`localStorage` es por navegador y por origen.** El progreso de Alyn vive en su teléfono; cambiar de navegador lo pierde. Por eso `momentos/index.html` tiene un bloque de siembra. Esa siembra corre la primera vez que ella abre en un navegador nuevo, *no* el día que se escribe: nunca fechar nada como "hoy" ahí.
- **El backend de `lista/` vive en la cuenta personal de Google de Matías**: hoja "Lista - Cosas por hacer juntos" y proyecto de Apps Script "Lista compartida" (suelto, no ligado a la hoja; por eso abre la hoja con `HOJA_ID`). Si se cambia `lista/apps-script.gs`, hay que pegarlo en el editor y publicar con Implementar → Gestionar implementaciones → editar → Versión nueva, para que la URL `/exec` no cambie.
- **El panel de vista previa bloquea iframes de terceros.** Los reproductores de Spotify se ven vacíos en `localhost` y funcionan bien en el sitio publicado. Verificarlos ahí.

## Pendientes

- **`momentos/momentos.js` tiene 43 de 100 escritos.** Alyn abre uno por día; cuando se acaben ve "Pronto habrá más momentos". Es lo más urgente.
- **Premios de los días 50 y 100** en `momentos/index.html`: todavía dicen "Escribe aquí el premio del día 50".
- **`RACHA_AL_MIGRAR`** quedó en 2, el valor del 17 de octubre de 2026. Solo importa si ella estrena navegador.
- **`Nuestras lecturas`** está anunciada como próximamente y todavía no existe.

## Historial
Este proyecto se trabajó en tres hilos de Claude Code en el computador Windows de Aurys: "Matchbook" (el sitio), "Aplicación móvil de gatos con geolocalización" y "Alyn <3" (el hub personal). Las sesiones no se migraron al Mac, pero el estado completo del proyecto está en el historial de Git (`git log`).
