/* Datos inventados para mirar la app sin conectarla (/gastos/?ejemplo). */
function datosDeEjemplo() {
  const movs = [], hoy = new Date();
  const base = [
    [1, 'PAYU *UBER TRIP', 4990], [2, 'MERPAGO*ALMACENDONPEPE', 7350], [3, 'JUMBO COSTANERA', 48320],
    [4, 'Red Movilidad Santiago', 1630], [5, 'MERPAGO*CGE', 21400], [6, 'NETFLIX.COM', 10990],
    [8, 'TUU*CAFE LA ESQUINA', 4200], [9, 'DL*UBEREATS', 18750], [11, 'CRUZ VERDE LOC 12', 8990],
    [12, 'APPUBERX', 3870], [14, 'INVERSIONES XYZ 22', 15900], [16, 'COPEC RUTA 68', 30000],
    [18, 'PUNTO TICKET WEB', 36000], [21, 'SUMUP *JPEREZ', 6500], [24, 'UNIMARC 114', 27410], [27, 'BUSCALIBRE COM', 19900]
  ];
  for (let k = 5; k >= 0; k--) {
    const mes = new Date(Date.UTC(hoy.getFullYear(), hoy.getMonth() - k, 1)).toISOString().slice(0, 7);
    base.forEach(([d, comercio, monto], i) => {
      if ((i * 7 + k * 3) % 11 < 2 || (k === 0 && d > hoy.getDate())) return;
      const v = Math.round(monto * (1 + ((i * 5 + k * 7) % 9 - 4) / 12) / 10) * 10;
      movs.push({ id: `x-${k}-${i}`, fecha: `${mes}-${String(d).padStart(2, '0')}`, hora: k ? '' : '13:17', comercio,
        monto: v, montoCompra: v, moneda: 'CLP', tarjeta: '0000', fuente: k ? 'estado' : 'correo', cuotas: 1 });
    });
    if (k === 2) movs.push({ id: 'x-cuotas', fecha: `${mes}-10`, hora: '', comercio: 'FALABELLA.COM', monto: 149970,
      montoCompra: 149970, moneda: 'CLP', tarjeta: '0000', fuente: 'estado', cuotas: 3, valorCuota: 49990 });
    if (k === 0) movs.push({ id: 'x-usd', fecha: `${mes}-01`, hora: '09:00', comercio: 'OPENAI *CHATGPT', monto: 20,
      montoCompra: 20, moneda: 'USD', tarjeta: '0000', fuente: 'correo', cuotas: 1 });
  }
  return { ok: true, movs, reglas: [], cambios: [], sinLeer: [], revisado: hoy.toISOString(), pendiente: false };
}
