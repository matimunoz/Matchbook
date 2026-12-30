/* ══════════════════════════════════════════════════════════════════════
   Primera hipótesis de cada gasto: qué comercio es y de qué categoría.

   El repositorio es público: acá van solo cadenas conocidas y palabras
   genéricas. Los nombres que Matías corrige a mano quedan en su hoja de
   Google (pestaña "Reglas"), nunca en este archivo.
   ══════════════════════════════════════════════════════════════════════ */

const CATEGORIAS = [
  ['Supermercado', '🛒'], ['Comida y cafés', '🍽️'], ['Delivery', '🛵'],
  ['Transporte', '🚇'], ['Viajes', '✈️'], ['Hogar y cuentas', '🏠'],
  ['Salud y farmacia', '💊'], ['Cuidado personal', '🧴'], ['Deporte', '🏃'],
  ['Compras', '🛍️'], ['Libros y educación', '📚'], ['Entretenimiento', '🎬'],
  ['Suscripciones', '🔁'], ['Mascotas', '🐾'], ['Regalos', '🎁'],
  ['Compras en dólares', '💵'], ['Banco y comisiones', '🏦'],
  ['Transferencias', '🤝'], ['Efectivo', '💸'], ['Otros', '📦']
];

/* Pasarelas de pago: van antes del nombre real y no dicen nada.
   "MERPAGO*CGE" es CGE, "PAYU *UBER TRIP" es UBER TRIP. */
const PASARELAS = ['MERPAGO', 'MERCADOPAGO', 'MERCADO PAGO', 'MP', 'PAYU', 'DL', 'DLOCAL', 'TUU',
  'HAULMER', 'FUDO', 'FLOW', 'DP', 'SUMUP', 'GETNET', 'KLAP', 'KHIPU', 'YA GANA', 'PAYPAL', 'SQ',
  'WEBPAY', 'RAPYD', 'FINTOC', 'TRANSBANK', 'COMPRAQUI', 'VENTIPAY', 'TOKU', 'RECURRENTE', 'EBANX', 'STRIPE'];

/* [patrón, nombre, categoría]. Gana el primero que calza, así que lo
   específico va antes que lo general (Uber Eats antes que Uber).
   Se prueba en mayúsculas, sin tildes y con los símbolos como espacios. */
const COMERCIOS = [
  // Banco: lo que cobra la tarjeta misma
  [/TRASPASO DEUDA INTERNACIONAL/, 'Compras en dólares (traspaso)', 'Compras en dólares'],
  [/COMISION ADMINISTRACION/, 'Comisión de la tarjeta', 'Banco y comisiones'],
  [/^INTERES(ES)? (ROTATIVOS?|DE MORA)/, 'Intereses de la tarjeta', 'Banco y comisiones'],
  [/^IMPUESTO DECRETO LEY/, 'Impuesto al crédito', 'Banco y comisiones'],
  [/^(COMISION|IMPUESTO|INTERES|(PRIMA )?SEGURO DESGRAVAMEN)/, 'Cargo del banco', 'Banco y comisiones'],

  [/^GIRO (CAJERO|DE CUENTA)/, 'Giro en efectivo', 'Efectivo'],
  [/CASHBACK|^DCTO /, 'Descuentos y cashback', 'Otros'],

  // Delivery y transporte
  [/UBER ?EATS/, 'Uber Eats', 'Delivery'],
  [/(\b|APP)UBER/, 'Uber', 'Transporte'],
  [/PEDIDOS ?YA/, 'PedidosYa', 'Delivery'],
  [/\bRAPPI/, 'Rappi', 'Delivery'],
  [/\bDIDI ?FOOD/, 'DiDi Food', 'Delivery'],
  [/\bDIDI\b/, 'DiDi', 'Transporte'],
  [/\bCABIFY/, 'Cabify', 'Transporte'],
  [/\bINDRIVE/, 'inDrive', 'Transporte'],
  [/RED MOVILIDAD/, 'Red Movilidad (metro y micro)', 'Transporte'],
  [/METRO ?DE ?SANTIAGO|^METRO |CARGA BIP|^BIP ?QR/, 'Metro de Santiago', 'Transporte'],
  [/\bEFE /, 'EFE Trenes', 'Transporte'],
  [/\bCOPEC|^PRONTO /, 'Copec', 'Transporte'],
  [/\bSHELL\b/, 'Shell', 'Transporte'],
  [/PETROBRAS|\bARAMCO/, 'Aramco', 'Transporte'],
  [/AUTOPASE|COSTANERA NORTE|VESPUCIO (NORTE|SUR)|AUTOPISTA/, 'Autopista', 'Transporte'],

  // Farmacias (antes de los buses: hay locales dentro de los terminales)
  [/CRUZ ?VERDE|\bC VERDE\b|^CV /, 'Cruz Verde', 'Salud y farmacia'],
  [/SALCOBRAND|^SB \d+/, 'Salcobrand', 'Salud y farmacia'],
  [/FARMACIAS? AHUMADA|^AHUM |\bFASA\b/, 'Farmacias Ahumada', 'Salud y farmacia'],
  [/DR ?SIMI|FARMACIAS? SIMILARES/, 'Dr. Simi', 'Salud y farmacia'],

  // Viajes
  [/TUR ?BUS|^(\d+ )?(TERMINAL )?TB /, 'Turbus', 'Viajes'],
  [/FLIXBUS/, 'FlixBus', 'Viajes'],
  [/PASAJE ?BUS/, 'PasajeBus', 'Viajes'],
  [/PULLMAN/, 'Pullman Bus', 'Viajes'],
  [/^(\d+ )?CONDOR VINA/, 'Cóndor Bus', 'Viajes'],
  [/\bLATAM/, 'LATAM Airlines', 'Viajes'],
  [/SKY ?AIRLINE/, 'SKY Airline', 'Viajes'],
  [/JET ?SMART/, 'JetSMART', 'Viajes'],
  [/AIRBNB/, 'Airbnb', 'Viajes'],
  [/BOOKING/, 'Booking', 'Viajes'],
  [/DESPEGAR/, 'Despegar', 'Viajes'],

  // Supermercados
  [/\bJUMBO/, 'Jumbo', 'Supermercado'],
  [/^EXPRESS (?!DEL?\b)/, 'Express de Lider', 'Supermercado'],
  [/\bLIDER\b|\bWALMART/, 'Lider', 'Supermercado'],
  [/(SANTA|STA) ?ISABEL/, 'Santa Isabel', 'Supermercado'],
  [/\bUNIMARC/, 'Unimarc', 'Supermercado'],
  [/\bTOTTUS/, 'Tottus', 'Supermercado'],
  [/SUPER ?BODEGA|\bACUENTA/, 'aCuenta', 'Supermercado'],
  [/OXXO|\bOK MARKET/, 'Oxxo', 'Supermercado'],

  // Casa y cuentas
  [/\bCGE\b/, 'CGE (luz)', 'Hogar y cuentas'],
  [/CHILQUINTA/, 'Chilquinta (luz)', 'Hogar y cuentas'],
  [/\bENEL\b/, 'Enel (luz)', 'Hogar y cuentas'],
  [/\bESVAL/, 'Esval (agua)', 'Hogar y cuentas'],
  [/AGUAS ANDINAS/, 'Aguas Andinas', 'Hogar y cuentas'],
  [/GASVALPO/, 'GasValpo', 'Hogar y cuentas'],
  [/METROGAS|LIPIGAS|ABASTIBLE|\bGASCO\b/, 'Gas', 'Hogar y cuentas'],
  [/MOVISTAR/, 'Movistar', 'Hogar y cuentas'],
  [/\bENTEL/, 'Entel', 'Hogar y cuentas'],
  [/\bVTR\b/, 'VTR', 'Hogar y cuentas'],
  [/\bWOM\b/, 'WOM', 'Hogar y cuentas'],
  [/MUNDO ?PACIFICO/, 'Mundo', 'Hogar y cuentas'],
  [/SODIMAC|HOMECENTER/, 'Sodimac', 'Hogar y cuentas'],
  [/\bEASY\b/, 'Easy', 'Hogar y cuentas'],
  [/\bIKEA/, 'IKEA', 'Hogar y cuentas'],
  [/SERVIPAG|SENCILLITO/, 'Pago de cuentas', 'Hogar y cuentas'],

  // Suscripciones
  [/NETFLIX/, 'Netflix', 'Suscripciones'],
  [/SPOTIFY/, 'Spotify', 'Suscripciones'],
  [/DISNEY/, 'Disney+', 'Suscripciones'],
  [/HBO|\bMAX COM/, 'HBO Max', 'Suscripciones'],
  [/PRIME ?VIDEO|AMAZON PRIME/, 'Amazon Prime', 'Suscripciones'],
  [/OPENAI|CHATGPT/, 'ChatGPT', 'Suscripciones'],
  [/ANTHROPIC|CLAUDE ?AI/, 'Claude', 'Suscripciones'],
  [/APPLE COM BILL|ITUNES/, 'Apple (suscripciones)', 'Suscripciones'],
  [/YOUTUBE/, 'YouTube', 'Suscripciones'],
  [/GOOGLE/, 'Google', 'Suscripciones'],
  [/MICROSOFT/, 'Microsoft', 'Suscripciones'],
  [/\bCANVA\b/, 'Canva', 'Suscripciones'],
  [/\bMUBI\b/, 'MUBI', 'Suscripciones'],
  [/NOTION/, 'Notion', 'Suscripciones'],
  [/NETLIFY/, 'Netlify', 'Suscripciones'],

  // Tiendas
  [/MERCADO ?LIB|^MERCADO$/, 'Mercado Libre', 'Compras'],
  [/FALABELLA/, 'Falabella', 'Compras'],
  [/RIPLEY/, 'Ripley', 'Compras'],
  [/^PARIS\b/, 'Paris', 'Compras'],
  [/\bZARA\b/, 'Zara', 'Compras'],
  [/^H ?[MY] ?M\b|^H&M/, 'H&M', 'Compras'],
  [/^PANDORA/, 'Pandora', 'Compras'],
  [/MINISO/, 'Miniso', 'Compras'],
  [/^MONARCH/, 'Monarch', 'Compras'],
  [/APPLE COM/, 'Apple', 'Compras'],
  [/PC ?FACTORY/, 'PC Factory', 'Compras'],
  [/DECATHLON/, 'Decathlon', 'Deporte'],
  [/ALIEXPRESS/, 'AliExpress', 'Compras'],
  [/\bSHEIN/, 'Shein', 'Compras'],
  [/\bTEMU/, 'Temu', 'Compras'],
  [/AMAZON|AMZN/, 'Amazon', 'Compras'],

  // Comida
  [/STARBUCKS|(\b|\d)SBX\b/, 'Starbucks', 'Comida y cafés'],
  [/JUAN VALDEZ/, 'Juan Valdez', 'Comida y cafés'],
  [/MC ?DONALD/, "McDonald's", 'Comida y cafés'],
  [/BURGER KING/, 'Burger King', 'Comida y cafés'],
  [/\bKFC\b/, 'KFC', 'Comida y cafés'],
  [/DUNKIN/, "Dunkin'", 'Comida y cafés'],
  [/PAPA JOHN/, "Papa John's", 'Comida y cafés'],
  [/CASTANO/, 'Castaño', 'Comida y cafés'],
  [/NIU SUSHI/, 'Niu Sushi', 'Comida y cafés'],
  [/KIOSCLUB/, 'Kiosclub', 'Comida y cafés'],
  [/VARSOVIENNE/, 'Varsovienne', 'Comida y cafés'],
  [/VENDOMATICA/, 'Vendomática (máquina)', 'Comida y cafés'],

  // Panoramas, libros, deporte
  [/PUNTO ?TICKET/, 'PuntoTicket', 'Entretenimiento'],
  [/TICKET ?MASTER/, 'Ticketmaster', 'Entretenimiento'],
  [/TICKET ?PLUS/, 'Ticketplus', 'Entretenimiento'],
  [/PASS ?LINE/, 'Passline', 'Entretenimiento'],
  [/PORTAL ?DISC/, 'Portaldisc', 'Entretenimiento'],
  [/CINEMARK/, 'Cinemark', 'Entretenimiento'],
  [/CINEPOLIS|HOYTS/, 'Cinépolis', 'Entretenimiento'],
  [/CINEPLANET/, 'Cineplanet', 'Entretenimiento'],
  [/STEAM ?(GAMES|POWERED)/, 'Steam', 'Entretenimiento'],
  [/BUSCALIBRE/, 'Buscalibre', 'Libros y educación'],
  [/^QUE LEO/, 'Qué Leo', 'Libros y educación'],
  [/ANTARTICA/, 'Antártica Libros', 'Libros y educación'],
  [/SMART ?FIT/, 'Smart Fit', 'Deporte'],
  [/ALL ?NUTRITION/, 'AllNutrition', 'Deporte']
];

/* Palabras que solo dan una pista de la categoría. Estos gastos quedan
   igual en "Por revisar", pero con la categoría ya propuesta. */
const PISTAS = [
  [/^COMUNIDAD |GASTOS COMUNES/, 'Hogar y cuentas'],
  [/FARMA|PHARMA|MEDIC|CLINICA|DENTAL|LABORATORIO|HOSPITAL|OPTICA|PSICOLOG|SALUD/, 'Salud y farmacia'],
  [/PELUQUER|BARBER|\bSPA DE|DERMO|COSMETIC|SKIN|BEAUTY|BELLEZA/, 'Cuidado personal'],
  [/VETERINARI|PET ?SHOP|MASCOTA/, 'Mascotas'],
  [/LIBRERIA|LIBRO|UNIVERSIDAD|U CATOLICA|COLEGIO|INSTITUTO/, 'Libros y educación'],
  [/CULTURAL|TEATRO|MUSEO|\bCINE\b|\bPUB\b|DISCO|JAZZ|VINYL|RECORDS|JUEGOS/, 'Entretenimiento'],
  [/MINIMARKET|\bMARKET|SUPERMERC|ALMACEN|LICORES|BOTILLERIA|FRUTER|VERDUL/, 'Supermercado'],
  [/CAFE(?!N)|GASTRONOM|GOURMET|MASITAS|FUENTE DE SOD|CANTINER|\bBEER\b|COFFEE|RESTO|RESTAU|SUSHI|PIZZ|BURGER|BAKERY|PANADER|PASTELER|EMPANAD|SODA |FOOD|COCINA|PICADA|SANDW|HELAD|GELAT|DULCE|CHOCOLAT|CHURR|XURRO|CATERING|\bBAR\b|SABOR|MEDIALUNA/, 'Comida y cafés'],
  [/GIMNASIO|\bGYM\b|FITNESS|CROSSFIT|DEPORT/, 'Deporte'],
  [/HOTEL|HOSTAL|HOSTEL|CABANA|TRAVEL|TURISMO/, 'Viajes'],
  [/ESTACIONAMIENTO|PARKING|TAXI|\bBUSES\b/, 'Transporte'],
  [/FLORER/, 'Regalos'],
  [/TIENDA|STORE|BOUTIQUE|ZAPAT|\bMODA\b/, 'Compras']
];

if (typeof module !== 'undefined') module.exports = { CATEGORIAS, PASARELAS, COMERCIOS, PISTAS };
