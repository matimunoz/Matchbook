/* ══════════════════════════════════════════════════════════════════════
   La lógica de Mis gastos, sin nada de pantalla: leer el estado de cuenta,
   limpiar nombres, proponer comercio y categoría, y juntar el correo de una
   compra con su línea en el estado de cuenta.
   ══════════════════════════════════════════════════════════════════════ */

const Motor = (() => {
  const D = typeof module !== 'undefined' ? require('./comercios.js')
    : { PASARELAS, COMERCIOS, PISTAS };

  /* ── Nombres ── */
  const plano = s => String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toUpperCase();
  const RE_PASARELA = new RegExp('^(' + D.PASARELAS.join('|') + ')\\s*\\*\\s*');

  /* La clave agrupa los gastos de un mismo comercio, y a ella se pegan las
     reglas. Si cambia esta función, las reglas ya guardadas dejan de calzar. */
  function clave(comercio) {
    let t = plano(comercio).trim();
    const sin = t.replace(RE_PASARELA, '');
    if (/[A-Z]{2}/.test(sin)) t = sin;
    t = t.replace(/\*\s*(?=[A-Z0-9]*\d)[A-Z0-9]+$/, ' ')      // código al final: TREN*X123Y456
         .replace(/[^A-Z0-9&]+/g, ' ').trim();
    const sinNum = t.replace(/^\d{2,}\s+(?=.*[A-Z]{3})/, '');  // "12345 CAFE TAL"
    if (sinNum.length >= 4) t = sinNum;
    const mitad = t.match(/^(.{4,}) \1$/);                     // nombre repetido
    return mitad ? mitad[1] : t;
  }

  const bonito = k => (k.replace(/ (SPA|LTDA|LTD|SA|EIRL)$/, '') || k).toLowerCase().replace(/(^|\s)(\S)/g, (_, a, b) => a + b.toUpperCase());

  /* origen: 'regla' (la puso Matías), 'conocido', 'pista' o 'nada'. */
  function buscarRegla(k, reglas) {
    let mejor = null;
    for (const r of reglas) {
      const calza = r.clave === k
        || (r.clave.length >= 8 && k.startsWith(r.clave + ' '))
        || (k.length >= 10 && r.clave.startsWith(k));          // el banco corta los nombres largos
      if (r.clave === k) return r;
      if (calza && (!mejor || r.clave.length > mejor.clave.length)) mejor = r;
    }
    return mejor;
  }

  /* El banco corta los nombres a distinto largo según el mes: CAFEELPUE,
     CAFEELPUERTO. Une cada clave con la más larga que la continúa, siempre
     que haya una sola continuación posible. */
  function familias(claves) {
    const todas = [...new Set(claves)].sort(), de = {};
    for (const k of todas) {
      const largas = todas.filter(o => o !== k && o.startsWith(k) && k.length >= 7 && (o[k.length] !== ' ' || k.length >= 18));
      const mayor = largas.sort((a, b) => b.length - a.length)[0];
      de[k] = mayor && largas.every(o => mayor.startsWith(o)) ? mayor : k;
    }
    return de;
  }

  function clasificar(comercios, reglas, de = {}) {
    const propias = comercios.map(clave);
    /* Primero la clave larga de la familia; las demás, por si la regla se
       guardó cuando esa todavía no aparecía. */
    const familia = de[propias[0]] || propias[0];
    const ks = [...new Set([familia, ...propias, ...Object.keys(de).filter(k => de[k] === familia)])];
    for (const k of ks) {
      const r = reglas.find(r => r.clave === k);
      if (r) return { clave: k, nombre: r.nombre, categoria: r.categoria, origen: 'regla' };
    }
    for (const k of ks) {
      const r = buscarRegla(k, reglas);
      if (r) return { clave: k, nombre: r.nombre, categoria: r.categoria, origen: 'regla' };
    }
    for (let i = 0; i < ks.length; i++) {
      const crudo = plano(comercios[i] || ks[i]).replace(/[^A-Z0-9]+/g, ' ').trim();
      const c = D.COMERCIOS.find(([re]) => re.test(ks[i]) || re.test(crudo));
      if (c) return { clave: ks[i], nombre: c[1], categoria: c[2], origen: 'conocido' };
    }
    const p = D.PISTAS.find(([re]) => re.test(ks[0]));
    return { clave: ks[0], nombre: bonito(ks[0]), categoria: p ? p[1] : '', origen: p ? 'pista' : 'nada' };
  }

  /* ── Estado de cuenta (Banco Edwards / Banco de Chile, nacional) ──
     Recibe las líneas de texto del PDF. Cada operación trae:
     lugar, fecha, código de 12 dígitos, descripción+ciudad, monto de la
     operación, total a pagar (con interés), n° de cuota y valor cuota. */
  const FILA = /^(.*?)\s*(\d{2})\/(\d{2})\/(\d{2})\s+(\d{12})\s+(.+?)\s+\$\s*(-?[\d.]+)\s*\$\s*(-?[\d.]+)\s+(\d{2})\/(\d{2})\s+\$\s*(-?[\d.]+)$/;
  const num = s => Number(String(s).replace(/\./g, ''));

  /* La ciudad viene pegada al final de la descripción y a veces cortada, igual
     que la columna de lugar (10 letras), que además abrevia algunas. */
  function sinCiudad(desc, lugar) {
    const L = plano(lugar).trim(), d = plano(desc);
    const ciudades = [L, L.replace('V. DEL MAR', 'VINA DEL MAR').replace('I. PASCUA', 'ISLA DE PASCU')
      .replace('V. ALEMANA', 'VILLA ALEMAN').replace('P. HURTADO', 'PADRE HURTADO')];
    for (const c of ciudades) {
      const i = c.length > 3 ? d.lastIndexOf(c) : -1;
      if (i >= 3 && d.length - i <= 14) return desc.slice(0, i).trim();
    }
    return desc.trim();
  }

  /* Pagar la tarjeta no es un gasto. El nombre cambia de un mes a otro. */
  const esPago = comercio => /^(MONTO CANCELADO|PAGO PESOS|PAGO TEF|PAGO EN LINEA)/.test(plano(comercio));

  function leerEstado(lineas) {
    const res = { fecha: '', tarjeta: '', movs: [], pagos: 0, totales: [] };
    const vistos = {};
    let suma = 0, seccion = 0;
    for (const cruda of lineas) {
      const l = cruda.replace(/\s+/g, ' ').trim();
      let m;
      if (!res.fecha && (m = l.match(/FECHA ESTADO DE CUENTA (\d{2})\/(\d{2})\/(\d{4})/))) res.fecha = `${m[3]}-${m[2]}-${m[1]}`;
      if (!res.tarjeta && (m = l.match(/TARJETA DE CR.DITO .*?(\d{4})$/))) res.tarjeta = m[1];

      /* Los subtotales del banco sirven para comprobar que no faltó nada. */
      if ((m = l.match(/^(TOTAL (?:PAGOS A LA CUENTA|PAT A LA CUENTA|TRANSACCIONES EN UNA CUOTA|TRANSACCIONES EN CUOTAS|PRODUCTOS .*CONTRATADOS|CARGOS, COMISIONES, IMPUESTOS Y ABONOS)) [A-G] \$ (-?[\d.]+)$/))) {
        res.totales.push({ nombre: m[1], banco: num(m[2]), leido: suma });
        /* Todo lo que va antes de este subtotal son pagos de la tarjeta. */
        if (/PAGOS A LA CUENTA/.test(m[1])) { res.pagos += -suma; res.movs.splice(seccion); }
        suma = 0; seccion = res.movs.length;
        continue;
      }
      if (!(m = l.match(FILA))) continue;

      const [, lugar, dd, mm, aa, ref, descCruda, op, total, n, de, valor] = m;
      if (n !== '00') suma += num(valor);                      // 00/xx: comprada, aún sin cobrar

      const comercio = sinCiudad(descCruda.replace(/\s*TASA INT\.?\s*[\d,]+\s*%/, ''), lugar);
      const fecha = `20${aa}-${mm}-${dd}`;
      /* Los 4 primeros dígitos del código son la fecha de proceso y cambian
         en cada cuota; el resto identifica la compra. Así las cuotas 1/3,
         2/3 y 3/3, de tres estados distintos, son una sola compra. */
      let id = `e-${fecha}-${ref.slice(4)}-${num(op)}`;
      if (/^0+$/.test(ref.slice(4))) id += '-' + clave(comercio).replace(/ /g, '');
      vistos[id] = (vistos[id] || 0) + 1;
      if (vistos[id] > 1) id += '-' + vistos[id];

      res.movs.push({
        id, fecha, hora: '', comercio, monto: num(total), moneda: 'CLP', tarjeta: res.tarjeta,
        fuente: 'estado', cuotas: Number(de) > 1 ? Number(de) : 1,
        valorCuota: num(valor), montoCompra: num(op), lugar: lugar.length > 2 ? lugar : ''
      });
    }
    res.cuadra = res.totales.length > 0 && res.totales.every(t => t.banco === t.leido) && suma === 0;
    return res;
  }

  /* ── Cartola de la cuenta corriente (la del débito y las transferencias) ──
     Recibe filas de celdas [x inicial, x final, texto]: si un monto es cargo o
     abono solo se sabe por la columna en que está. Guarda los cargos que son
     gasto. Deja fuera, sumando cuánto fue, lo que no lo es: pagar la tarjeta
     (sus compras ya están), invertir y devolver la línea de crédito. Lo que va a
     otra cuenta propia se guarda aparte (fuente "propia"): ver traspasos(). */
  const esCartola = filas => filas.some(f => f.some(c => /DETALLE DE TRANSACCION/.test(c[2])));

  function leerCartola(filas) {
    const res = { fecha: '', movs: [], fuera: { tarjeta: 0, inversiones: 0, linea: 0 }, propias: 0, cuadra: false };
    const texto = filas.map(f => f.map(c => c[2]).join(' ')).join('\n');
    const p = texto.match(/DESDE\s*:\s*\d{2}\/(\d{2})\/(\d{4}).*?HASTA\s*:\s*(\d{2})\/(\d{2})\/(\d{4})/);
    if (!p) return res;
    res.fecha = `${p[5]}-${p[4]}-${p[3]}`;
    const cuenta = ((texto.match(/N° DE CUENTA\s*:\s*([\d-]+)/) || [])[1] || '').slice(-4);
    const nro = (texto.match(/CARTOLA N°\s*:\s*(\d+)/) || [])[1] || '0';
    /* El nombre va debajo de "SR(A)(ES)", en su misma columna. */
    const i = filas.findIndex(f => /^SR\(A\)/.test(f[0][2]));
    const nombre = i < 0 ? null : filas.slice(i + 1).find(f => Math.abs(f[0][0] - filas[i][0][0]) < 5);
    const titular = nombre ? plano(nombre[0][2]).split(/\s+/) : [];
    /* El banco corta el nombre ("JUAN PEREZ S") y cambia las letras con tilde por "?". */
    const propia = n => {
      const t = plano(n).split(/\s+/).map(x => new RegExp('^' + x.replace(/[^A-Z?]/g, '').replace(/\?/g, '.')));
      return t.filter(x => x.source.length > 4).length > 1 && t.every(x => titular.some(y => x.test(y)));
    };

    const INVERSION = /\bAGF\b|FINTUAL|FONDOS? MUTUOS?|CORREDORES? DE BOLSA/;
    const vistos = {};
    const guardar = (fuente, letra, dia, comercio, monto) => {
      const fecha = `${dia[2] > p[4] ? p[2] : p[5]}-${dia[2]}-${dia[1]}`;
      let id = `${letra}-${cuenta}-${p[5]}-${nro}-${fecha}-${clave(comercio).replace(/ /g, '')}-${monto}`;
      vistos[id] = (vistos[id] || 0) + 1;
      if (vistos[id] > 1) id += '-' + vistos[id];
      res.movs.push({ id, fecha, hora: '', comercio, monto, moneda: 'CLP', tarjeta: '', fuente,
        cuotas: 1, valorCuota: monto, montoCompra: monto, lugar: '' });
    };
    let col = null, saldo = null, final = null, bien = true;
    for (const f of filas) {
      const cab = re => f.find(c => re.test(c[2]));
      if (cab(/^MONTO CHEQUES/) && cab(/^MONTO DEPOSITOS/) && cab(/^SALDO$/)) {
        col = { desde: cab(/^MONTO CHEQUES/)[0], fin: [cab(/^MONTO CHEQUES/)[1], cab(/^MONTO DEPOSITOS/)[1], cab(/^SALDO$/)[1]] };
        continue;
      }
      const dia = f[0][2].match(/^(\d{2})\/(\d{2})$/);
      if (!col || !dia || !f[1]) continue;
      const v = [null, null, null], desc = f[1][2];             // cargo, abono, saldo
      f.slice(2).filter(c => c[1] > col.desde && /^-?[\d.]+$/.test(c[2])).forEach(c => {
        const d = col.fin.map(x => Math.abs(x - c[1]));
        v[d.indexOf(Math.min(...d))] = num(c[2]);
      });
      if (/^SALDO INICIAL/.test(desc)) { saldo = v[2]; continue; }
      saldo += (v[1] || 0) - (v[0] || 0);
      if (v[2] !== null && v[2] !== saldo) bien = false;
      if (/^SALDO FINAL/.test(desc)) { final = v[2]; continue; }
      if (v[0] === null && v[1] === null) bien = false;
      if (v[1]) {
        /* Lo que entra: sueldo, pagos y transferencias. No es ingreso retirar
           una inversión, usar la línea de crédito ni mover plata propia. */
        const de = desc.replace(/^(TRASPASO DE|PAGO):\s*/, ''), q = plano(de);
        if (/LINEA DE CREDI/.test(q) || INVERSION.test(q) || propia(de)) continue;
        guardar('abono', 'a', dia, de, v[1]);
        continue;
      }
      if (!v[0]) continue;

      const a = desc.match(/^TRASPASO A:\s*(.+)$/), comercio = desc.replace(/^(TRASPASO A|PAGO):\s*/, ''), t = plano(desc);
      const fuera = /PAGO TC\b|TARJ\w* (DE )?CREDITO/.test(t) ? 'tarjeta' : /^AMORTIZACION A LINEA/.test(t) ? 'linea'
        : a && INVERSION.test(t) ? 'inversiones' : '';
      if (fuera) { res.fuera[fuera] += v[0]; continue; }

      const mia = !!a && propia(comercio);
      if (mia) res.propias += v[0];
      guardar(mia ? 'propia' : 'cuenta', 'b', dia, comercio, v[0]);
    }
    res.cuadra = bien && final !== null;
    return res;
  }

  /* ── Juntar correo y estado de cuenta ── */
  const dias = (a, b) => Math.abs(Date.parse(a) - Date.parse(b)) / 864e5;

  function parecidos(a, b) {
    const x = clave(a), y = clave(b), cx = x.replace(/ /g, ''), cy = y.replace(/ /g, '');
    if (cx.startsWith(cy.slice(0, 6)) || cy.startsWith(cx.slice(0, 6))) return true;
    if (x.split(' ').some(p => p.length >= 4 && y.split(' ').includes(p))) return true;
    const p = clasificar([a], []), q = clasificar([b], []);
    return p.origen === 'conocido' && q.origen === 'conocido' && p.nombre === q.nombre;
  }

  /* Cada correo se une a lo más con una línea del estado, y al revés: dos
     compras iguales el mismo día siguen siendo dos. */
  const marca = m => { const t = plano(m.comercio), x = /\b(UBER|DIDI|CABIFY)/.exec(t); return !x ? '' : x[1] + (/UBER ?EATS|DIDI ?FOOD/.test(t) ? ' EATS' : ''); };
  function conciliar(movs) {
    const correos = movs.filter(m => m.fuente === 'correo');
    const estados = movs.filter(m => m.fuente !== 'correo');
    const porMonto = {};
    estados.forEach((e, i) => e.fuente === 'estado' && new Set([e.monto, e.montoCompra]).forEach(v => {
      (porMonto[e.moneda + v] = porMonto[e.moneda + v] || []).push(i);
    }));
    const pares = [];
    correos.forEach((c, i) => (porMonto[c.moneda + c.monto] || []).forEach(j => {
      const e = estados[j], d = dias(c.fecha, e.fecha);
      /* La misma tarjeta puede cambiar de número: con otro se pide el mismo día o el siguiente. */
      const otra = c.tarjeta && e.tarjeta && c.tarjeta !== e.tarjeta;
      if (d <= (otra ? 1 : 3) && (marca(c) ? marca(c) === marca(e) : parecidos(c.comercio, e.comercio))) pares.push([d + (otra ? 10 : 0), i, j]);
    }));
    pares.sort((a, b) => a[0] - b[0] || a[1] - b[1] || a[2] - b[2]);
    const deCorreo = {}, deEstado = {};
    for (const [, i, j] of pares) if (deCorreo[i] === undefined && deEstado[j] === undefined) { deCorreo[i] = j; deEstado[j] = i; }

    /* El banco avisa cada autorización, aunque después la anule: Uber y DiDi
       reservan un monto y cobran otro. Los cobros llegan al estado a lo más un
       día tarde, así que en los días que ya cubre un estado (hay cobros de esa
       tarjeta poco antes y poco después) un aviso sin su línea no se cobró. */
    const cobrado = {};
    estados.forEach(e => e.fuente === 'estado' && !(e.cuotas > 1) && (cobrado[e.tarjeta] = cobrado[e.tarjeta] || new Set()).add(e.fecha));
    const hay = (c, desde, hasta) => [...(cobrado[c.tarjeta] || [])].some(f => {
      const d = (Date.parse(f) - Date.parse(c.fecha)) / 86400000; return d >= desde && d <= hasta; });
    const cubierto = c => c.moneda === 'CLP' && hay(c, -7, 0) && hay(c, 2, 9);
    /* En los días sin estado se cuenta una vez el aviso repetido: mismo monto
       en el día si es viaje o delivery (llegan con varios nombres), o mismo
       lugar y monto en diez minutos si no. */
    const cuando = c => Date.parse(c.fecha + 'T' + (/^\d\d:\d\d/.test(c.hora) ? c.hora.slice(0, 5) : '12:00') + 'Z') / 60000;
    const igual = (a, b) => a.moneda === b.moneda && a.monto === b.monto && a.tarjeta === b.tarjeta
      && (marca(a) ? marca(a) === marca(b) && Math.abs(cuando(a) - cuando(b)) <= 720
        : a.hora && b.hora && Math.abs(cuando(a) - cuando(b)) <= 10 && clave(a.comercio) === clave(b.comercio));
    const unido = i => deCorreo[i] !== undefined, porIgual = {};
    correos.forEach((c, i) => (porIgual[c.monto] = porIgual[c.monto] || []).push(i));
    const repetido = (c, i) => porIgual[c.monto].some(k => k !== i && (unido(k) || k < i) && igual(c, correos[k]));
    /* Pedir, cancelar y volver a pedir deja varias reservas seguidas de montos
       distintos, y se cobra una. Cuánto es "seguidas", y si vale la primera o la
       última, se aprende de los meses con estado: lo que más veces acierta. */
    const viajes = correos.map((c, i) => i).filter(i => correos[i].moneda === 'CLP' && correos[i].hora && /^(UBER|DIDI|CABIFY)$/.test(marca(correos[i])) && (unido(i) || !repetido(correos[i], i)))
      .sort((a, b) => cuando(correos[a]) - cuando(correos[b]));
    const sobran = (T, ultima) => new Set(viajes.filter((i, n) => {
      const o = viajes[ultima ? n + 1 : n - 1];
      return T && o !== undefined && Math.abs(cuando(correos[o]) - cuando(correos[i])) <= T;
    }));
    const sabidos = viajes.filter(i => cubierto(correos[i]));
    let mejor = sobran(0), puntos = -1;
    if (sabidos.length >= 20) for (const T of [0, 3, 5, 10, 15, 20, 30, 45, 60]) for (const u of [true, false]) {
      const x = sobran(T, u), n = sabidos.filter(i => x.has(i) !== unido(i)).length;
      if (n > puntos) { puntos = n; mejor = x; }
    }
    const sinCobro = (c, i) => cubierto(c) || repetido(c, i) || mejor.has(i);

    return estados.map((e, j) => {
      const c = deEstado[j] === undefined ? null : correos[deEstado[j]];
      return c ? { ...e, fecha: c.fecha, hora: c.hora, ids: [e.id, c.id], comercios: [e.comercio, c.comercio] }
               : { ...e, ids: [e.id], comercios: [e.comercio] };
    }).concat(correos.filter((c, i) => deCorreo[i] === undefined && !sinCobro(c, i))
      .map(c => ({ ...c, ids: [c.id], comercios: [c.comercio] })));
  }

  /* Une cada cobro de Uber Eats con su recibo: mismo monto y a lo más 3 días
     de diferencia, el más cercano primero. Devuelve { posición: recibo }. */
  function conRecibo(gastos, recibos) {
    const pares = [];
    gastos.forEach((g, i) => {
      if (g.moneda !== 'CLP' || !g.comercios.some(c => /UBER ?EATS/.test(plano(c)))) return;
      recibos.forEach((r, j) => {
        const d = dias(g.fecha, r.fecha);
        if (r.monto === g.monto && d <= 3 && (!r.tarjeta || !g.tarjeta || r.tarjeta === g.tarjeta)) pares.push([d, i, j]);
      });
    });
    const res = {}, usado = {};
    pares.sort((a, b) => a[0] - b[0] || a[1] - b[1] || a[2] - b[2]).forEach(([, i, j]) => {
      if (!res[i] && !usado[j]) { res[i] = recibos[j]; usado[j] = true; }
    });
    return res;
  }

  /* Con recibo, el comercio es la tienda: Jumbo va a Supermercado y un
     restaurante sigue siendo Delivery. La clave propia deja ponerle nombre a
     una tienda sin tocar el resto de Uber Eats. */
  function clasificarTienda(tienda, reglas) {
    const k = 'UBER EATS ' + clave(tienda), r = reglas.find(r => r.clave === k);
    if (r) return { clave: k, nombre: r.nombre, categoria: r.categoria, origen: 'regla' };
    const q = clasificar([tienda], []);
    return { clave: k, nombre: (q.origen === 'conocido' ? q.nombre : tienda) + ' · Uber Eats',
      categoria: !q.categoria || q.categoria === 'Comida y cafés' ? 'Delivery' : q.categoria, origen: 'recibo' };
  }

  /* Traspasos a otra cuenta propia. En general no son un gasto, pero si se
     repite un monto parecido (15% de diferencia) una vez al mes, lo más
     probable es que desde allá se pague el arriendo. Cada grupo se llama por
     su monto más repetido, y una regla vale también para los que vengan. */
  function traspasos(movs, reglas) {
    const cerca = (a, b) => Math.abs(a - b) <= b * .15, res = {};
    const propias = reglas.map(r => [r, Number((r.clave.match(/^MIS CUENTAS (\d+)$/) || [])[1])]).filter(x => x[1]);
    let quedan = movs.filter(m => m.fuente === 'propia').filter(m => {
      const r = propias.filter(x => cerca(m.monto, x[1])).sort((a, b) => Math.abs(m.monto - a[1]) - Math.abs(m.monto - b[1]))[0];
      if (r) res[m.id] = { clave: r[0].clave, nombre: r[0].nombre, categoria: r[0].categoria, origen: 'regla' };
      return !r;
    });
    while (quedan.length) {
      const veces = {};
      quedan.forEach(m => { veces[m.monto] = (veces[m.monto] || 0) + 1; });
      const centro = Number(Object.keys(veces).sort((a, b) => veces[b] - veces[a] || b - a)[0]);
      const grupo = quedan.filter(m => cerca(m.monto, centro)), nMeses = new Set(grupo.map(m => m.fecha.slice(0, 7))).size;
      const arriendo = centro >= 150000 && nMeses >= 3 && grupo.length <= nMeses + 1;
      grupo.forEach(m => {
        res[m.id] = { clave: 'MIS CUENTAS ' + centro, nombre: arriendo ? 'Arriendo' : 'Traspaso entre mis cuentas',
          categoria: arriendo ? 'Hogar y cuentas' : 'Transferencias', origen: arriendo ? 'pista' : 'propia' };
      });
      quedan = quedan.filter(m => !grupo.includes(m));
    }
    return res;
  }

  /* "Sebastian Perez" y "SEBASTIAN NICOLAS PER" son la misma persona: el banco
     escribe distinto lo que sale y lo que entra, y corta los nombres. */
  function mismaPersona(a, b) {
    const t = s => plano(s).replace(/[^A-Z ]/g, ' ').split(/\s+/).filter(x => x.length > 2);
    const [x, y] = [t(a), t(b)].sort((p, q) => p.length - q.length);
    return x.length > 1 && x.every(p => y.some(q => p.startsWith(q) || q.startsWith(p)));
  }

  /* Con quien se comparte casa y gastos (regla "COMPARTE <nombre>"): lo que
     manda es su parte y rebaja los gastos; lo que se le manda es un préstamo.
     Una transferencia que cubre todo lo prestado lo devuelve, y el resto es su
     parte. Lo corregido a mano queda fuera de esta cuenta. */
  function compartidos(movs, reglas, porId) {
    const res = {};
    for (const r of reglas.filter(r => r.clave.startsWith('COMPARTE '))) {
      const quien = r.clave.slice(9);
      let debe = 0;
      movs.filter(m => (m.fuente === 'cuenta' || m.fuente === 'abono') && !res[m.id] && (!porId[m.id] || (m.fuente === 'abono' && porId[m.id].oculto && !porId[m.id].categoria)) && mismaPersona(m.comercio, quien))
        .sort((a, b) => a.fecha.localeCompare(b.fecha) || (a.fuente === 'abono') - (b.fuente === 'abono'))
        .forEach(m => {
          /* Marcada "no contar": toda la transferencia devuelve lo prestado. */
          if (porId[m.id]) { debe = Math.max(0, debe - m.monto); return; }
          if (m.fuente === 'cuenta') { debe += m.monto; res[m.id] = { regla: r, prestamo: m.monto, parte: 0 }; return; }
          const paga = debe && m.monto >= debe ? debe : 0;
          debe -= paga;
          res[m.id] = { regla: r, prestamo: paga, parte: m.monto - paga };
        });
    }
    /* Regla "PRESTAMOS <nombre>": con esa persona la plata va y vuelve, así que
       no es gasto ni ingreso. Salvo lo que se le paga por el mismo monto en
       tres meses o más y nunca vino de vuelta: eso es otra cosa (una cancha). */
    for (const r of reglas.filter(r => r.clave.startsWith('PRESTAMOS '))) {
      const suyos = movs.filter(m => (m.fuente === 'cuenta' || m.fuente === 'abono') && !res[m.id] && mismaPersona(m.comercio, r.clave.slice(10)));
      const vino = new Set(suyos.filter(m => m.fuente === 'abono').map(m => m.monto)), veces = {};
      suyos.filter(m => m.fuente === 'cuenta').forEach(m => (veces[m.monto] = veces[m.monto] || new Set()).add(m.fecha.slice(0, 7)));
      /* "A MANO <nombre>" guarda el día en que quedaron en cero: el saldo parte de ahí. */
      const cero = (reglas.find(x => x.clave === 'A MANO ' + r.clave.slice(10)) || {}).nombre || '';
      const saldo = { recibido: 0, mandado: 0, desde: cero };
      suyos.forEach(m => {
        const c = porId[m.id], fijo = m.fuente === 'cuenta' && !vino.has(m.monto) && veces[m.monto].size >= 3;
        if (c ? c.nombre || c.categoria : fijo) return;
        if (m.fecha > cero) saldo[m.fuente === 'abono' ? 'recibido' : 'mandado'] += m.monto;
        if (!c) res[m.id] = { regla: r, prestamo: m.monto, parte: 0, saldo };
      });
    }
    return res;
  }

  /* Una cuenta mensual pagada el 1 suele ser la del mes anterior. Si un mes
     tiene dos pagos de la misma y el de al lado ninguno, se reparten uno y uno.
     Solo rellena huecos entre el primer y el último pago, y solo en lo que se
     paga cerca de una vez al mes. */
  function cadaMes(gastos) {
    const grupos = {};
    gastos.forEach(g => {
      if (!/^(Hogar y cuentas|Suscripciones)$/.test(g.categoria) || g.oculto || g.mes || g.monto <= 0 || g.cuotas > 1) return;
      (grupos[g.nombre] = grupos[g.nombre] || []).push(g);
    });
    for (const l of Object.values(grupos)) {
      l.sort((a, b) => a.fecha < b.fecha ? -1 : 1);
      const mes = g => g.mes || g.fecha.slice(0, 7), pri = mes(l[0]), ult = mes(l[l.length - 1]);
      let largo = 1;
      for (let m = pri; m < ult; m = masMeses(m, 1)) largo++;
      if (l.length < 3 || l.length > largo + 1) continue;
      const de = m => l.filter(g => mes(g) === m), hueco = m => m > pri && m < ult && !de(m).length;
      for (let m = pri; m <= ult; m = masMeses(m, 1)) {
        const x = de(m);
        if (x.length < 2) continue;
        const a = x[0], z = x[x.length - 1];
        if (Number(a.fecha.slice(8)) <= 15 && hueco(masMeses(m, -1))) a.mes = masMeses(m, -1);
        else if (Number(z.fecha.slice(8)) >= 16 && hueco(masMeses(m, 1))) z.mes = masMeses(m, 1);
      }
    }
    return gastos;
  }

  /* Todo junto: lo que muestra la app. "cambios" son correcciones a un solo
     gasto y le ganan a la regla del comercio. */
  function armar(movs, reglas, cambios, recibos = []) {
    const porId = Object.fromEntries(cambios.map(c => [c.id, c]));
    const vivos = movs.filter(m => m.fuente !== 'abono' && !(m.fuente === 'estado' && esPago(m.comercio)));
    const de = familias(vivos.filter(m => m.fuente !== 'propia').map(m => clave(m.comercio)));
    /* El correo no siempre dice en cuántas cuotas fue: se anota como regla
       "CUOTAS <id>" y vale hasta que llega el estado, que sí lo trae. */
    const enCuotas = m => { const r = m.fuente === 'correo' && reglas.find(r => r.clave === 'CUOTAS ' + m.id); return r ? { ...m, cuotas: Number(r.nombre) || 1 } : m; };
    const juntos = conciliar(vivos).map(enCuotas), recibo = conRecibo(juntos, recibos), mios = traspasos(vivos, reglas);
    const comparte = compartidos(movs, reglas, porId);
    /* Una devolución es un cambio con el id del abono, que apunta al gasto. */
    const devueltos = {};
    movs.forEach(m => { const c = m.fuente === 'abono' && porId[m.id]; if (c && c.categoria) (devueltos[c.categoria] = devueltos[c.categoria] || []).push(m); });
    return cadaMes(juntos.map((m, i) => {
      const c = m.ids.map(i => porId[i]).find(Boolean);
      const tienda = recibo[i] ? recibo[i].tienda : '';
      const q = comparte[m.id] ? { clave: 'PRESTAMO ' + comparte[m.id].regla.clave, nombre: (comparte[m.id].saldo ? 'Préstamos con ' : 'Préstamo a ') + comparte[m.id].regla.nombre, saldo: comparte[m.id].saldo, categoria: 'Transferencias', origen: 'prestamo' } : mios[m.id] ? { ...mios[m.id] } : tienda ? clasificarTienda(tienda, reglas) : clasificar(m.comercios, reglas, de);
      /* Una transferencia a alguien que no se reconoce: al menos se sabe qué es. */
      if (m.fuente === 'cuenta' && q.origen === 'nada') Object.assign(q, { categoria: 'Transferencias', origen: 'pista' });
      const propio = c && (c.nombre || c.categoria);
      const abonos = m.ids.flatMap(id => devueltos[id] || []);
      const devuelto = Math.min(m.monto, abonos.reduce((s, a) => s + a.monto, 0));
      return { ...m, ...q, tienda, abonos, devuelto, montoTotal: m.monto, monto: m.monto - devuelto,
        nombre: (c && c.nombre) || q.nombre, categoria: (c && c.categoria) || q.categoria,
        origen: propio ? 'cambio' : q.origen, idCambio: c ? c.id : m.id, oculto: c ? !!c.oculto : q.origen === 'propia' || q.origen === 'prestamo',
        revisar: !propio && (q.origen === 'nada' || q.origen === 'pista') };
    }).concat(movs.filter(m => m.fuente === 'abono' && comparte[m.id] && comparte[m.id].parte).map(m => {
      const { regla, parte } = comparte[m.id];
      /* Lo que paga desde el 25 es su parte del mes que viene: sin esto, un mes
         recibe dos pagos y el siguiente ninguno. */
      const mes = m.fecha.slice(8) >= '25' ? masMeses(m.fecha.slice(0, 7), 1) : '';
      return { ...m, mes, ids: [m.id], comercios: [m.comercio], clave: regla.clave, nombre: 'Parte de ' + regla.nombre, categoria: regla.categoria,
        origen: 'comparte', tienda: '', abonos: [], devuelto: 0, montoTotal: -parte, monto: -parte, idCambio: m.id, oculto: false, revisar: false };
    }))).sort((a, b) => (b.fecha + b.hora).localeCompare(a.fecha + a.hora));
  }

  /* Lo que entró a la cuenta. Lo marcado como devolución de un gasto ya está
     descontado de ese gasto, así que no se cuenta otra vez como ingreso. */
  const esSueldo = c => /SUELDO|REMUNERACION/.test(plano(c));
  function ingresos(movs, reglas, cambios) {
    const porId = Object.fromEntries(cambios.map(c => [c.id, c])), comparte = compartidos(movs, reglas, porId);
    return movs.filter(m => m.fuente === 'abono').map(m => {
      const c = porId[m.id], p = plano(m.comercio), n = (p.match(/^(?:PROVEEDORES|INVERSIONES) (\d+)/) || [])[1];
      const tipo = esSueldo(p) ? 'Sueldo' : n || /^(DEV IMPUESTO|DEVOLUCION)/.test(p) ? 'Otros pagos' : 'Transferencias recibidas';
      return { ...m, tipo, comparte: comparte[m.id] || null, devolucion: !!(c && c.categoria), oculto: !!(c && c.oculto),
        nombre: tipo === 'Sueldo' ? 'Sueldo' : n ? 'Pago de empresa ' + n.replace(/^0+/, '') : /^DEV IMPUESTO/.test(p) ? 'Devolución de impuestos' : bonito(p) };
    }).sort((a, b) => b.fecha.localeCompare(a.fecha));
  }

  /* Tramos de más de 15 días sin ninguna compra del estado de cuenta: casi
     seguro falta subir un PDF. Las cuotas no sirven de prueba, porque
     aparecen también en los estados de los meses siguientes. */
  function huecos(movs) {
    const f = [...new Set(movs.filter(m => m.fuente === 'estado' && m.cuotas === 1 && m.lugar).map(m => m.fecha))].sort();
    return f.slice(1).map((b, i) => [f[i], b]).filter(([a, b]) => dias(a, b) > 15);
  }

  const masMeses = (mes, n) => {
    const [a, m] = mes.split('-').map(Number);
    return new Date(Date.UTC(a, m - 1 + n, 1)).toISOString().slice(0, 7);
  };

  /* En qué mes pesa cada gasto. Con "repartir", una compra en 3 cuotas pesa
     un tercio en el mes de la compra y en cada uno de los dos siguientes. */
  function porMes(gastos, repartir) {
    const res = {};
    const sumar = (mes, g, monto, cuota) => (res[mes] = res[mes] || []).push({ g, monto, cuota });
    for (const g of gastos) {
      if (g.oculto) continue;
      const mes = g.mes || g.fecha.slice(0, 7);
      if (!repartir || !(g.cuotas > 1)) { sumar(mes, g, g.monto, 0); continue; }
      const parte = Math.floor(g.monto / g.cuotas);
      for (let i = 0; i < g.cuotas; i++) {
        sumar(masMeses(mes, i), g, i === g.cuotas - 1 ? g.monto - parte * (g.cuotas - 1) : parte, i + 1);
      }
    }
    return res;
  }

  return { clave, clasificar, leerEstado, esCartola, leerCartola, esSueldo, ingresos, conciliar, armar, porMes, huecos, masMeses, plano };
})();

if (typeof module !== 'undefined') module.exports = Motor;
