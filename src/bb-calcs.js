// ---- Valores calculados (se pueden ver en Fuentes)
dash.calc('totales', {
  inputs: ['movimientos', 'ciclos'],
  title: 'Totales por grupo',
  description: 'Consumos netos de la facturación elegida, por grupo y moneda, y su equivalente en soles.',
  fn: (movimientos, ciclos) => {
    const ciclo = dash.params().ciclo;
    const cy = ciclos.find((r) => r.ciclo === ciclo) || {};
    const tc = Number(cy.tc_ref) || 0;
    return ['Casa', 'Fiorela', 'Préstamos', 'Por asignar'].map((grupo) => {
      const rs = movimientos.filter((r) => r.ciclo === ciclo && r.grupo === grupo);
      const pen = rs.filter((r) => r.moneda === 'PEN').reduce((s, r) => s + Number(r.neto), 0);
      const usd = rs.filter((r) => r.moneda === 'USD').reduce((s, r) => s + Number(r.neto), 0);
      return { grupo, pen: Math.round(pen * 100) / 100, usd: Math.round(usd * 100) / 100, equiv: Math.round((pen + usd * tc) * 100) / 100, n: rs.length };
    });
  },
});

dash.calc('ruben', {
  inputs: ['movimientos', 'aportes'],
  title: 'Lo que falta que deposite Rubén',
  description: 'Gastos de Casa de la facturación elegida, cada moneda por separado (como los cobra la tarjeta), más o menos los saldos que se pasan entre facturaciones, menos lo que Rubén ya depositó (en soles).',
  fn: (movimientos, aportes) => {
    const ciclo = dash.params().ciclo;
    const r2 = (v) => Math.round(v * 100) / 100;
    const casa = movimientos.filter((r) => r.ciclo === ciclo && r.grupo === 'Casa');
    const gp = casa.filter((r) => r.moneda === 'PEN').reduce((s, r) => s + Number(r.neto), 0);
    const gu = casa.filter((r) => r.moneda === 'USD').reduce((s, r) => s + Number(r.neto), 0);
    const del = aportes.filter((r) => r.ciclo === ciclo);
    const ya = del.filter((r) => (r.tipo || 'deposito') === 'deposito').reduce((s, r) => s + Number(r.monto_pen), 0);
    const arr = del.filter((r) => r.tipo === 'arrastre').reduce((s, r) => s + Number(r.monto_pen), 0);
    const nota = del.filter((r) => r.tipo === 'arrastre').map((r) => r.detalle).join(' ');
    return [{ gastos_pen: r2(gp), gastos_usd: r2(gu), gastos_casa: r2(gp), aportes: r2(ya), arrastre: r2(arr), nota, por_depositar: r2(gp + arr - ya), por_depositar_usd: r2(gu) }];
  },
});

dash.calc('bbva', {
  inputs: ['ciclos', 'abonos'],
  title: 'Saldo por pagar a BBVA',
  description: 'Saldo del estado de cuenta (o de la app el día de la consulta) menos los abonos hechos después, incluidos los adelantos registrados en la facturación siguiente antes del vencimiento: BBVA los aplica a la deuda más antigua. Separa los adelantos de la familia de los de Fiorela. En la facturación en curso da el saldo a favor que dejó la facturación anterior.',
  fn: (ciclos, abonos) => {
    const ciclo = dash.params().ciclo;
    const orden = ciclos.slice().sort((a, b) => (a.ciclo < b.ciclo ? -1 : 1));
    const r2 = (v) => Math.round(v * 100) / 100;
    const calc = (k) => {
      const cy = orden[k]; const sig = orden[k + 1];
      if (!cy || !cy.facturado || cy.saldo_app_pen == null) return null;
      const despues = (mon) => abonos.filter((a) => a.ciclo === cy.ciclo && a.moneda === mon && a.momento === 'Después del saldo app').reduce((s, a) => s + Number(a.monto), 0);
      const adelL = (mon) => !sig ? [] : abonos.filter((a) => a.ciclo === sig.ciclo && a.moneda === mon && a.momento === 'Adelanto próxima facturación'
        && (!cy.saldo_app_fecha || a.fecha > cy.saldo_app_fecha) && (!cy.vence || a.fecha <= cy.vence));
      const tot = (l) => l.reduce((s, a) => s + Number(a.monto), 0);
      const bp = Number(cy.saldo_app_pen) - despues('PEN'); const bu = Number(cy.saldo_app_usd) - despues('USD');
      const ap = tot(adelL('PEN')); const au = tot(adelL('USD'));
      const fp = tot(adelL('PEN').filter((a) => a.de === 'Fiorela')); const fu = tot(adelL('USD').filter((a) => a.de === 'Fiorela'));
      const favP = Math.max(0, ap - bp); const favU = Math.max(0, au - bu);
      return {
        deuda_pen: Number(cy.deuda_pen), deuda_usd: Number(cy.deuda_usd),
        base_pen: r2(bp), base_usd: r2(bu), adelanto_pen: r2(ap), adelanto_usd: r2(au),
        adelanto_fio_pen: r2(fp), adelanto_fio_usd: r2(fu), adelanto_fam_pen: r2(ap - fp), adelanto_fam_usd: r2(au - fu),
        pendiente_pen: r2(Math.max(0, bp - ap)), pendiente_usd: r2(Math.max(0, bu - au)),
        favor_pen: r2(favP), favor_usd: r2(favU),
        favor_fio_pen: r2(Math.min(fp, Math.max(0, favP - (ap - fp)))), favor_fio_usd: r2(Math.min(fu, Math.max(0, favU - (au - fu)))),
      };
    };
    const i = orden.findIndex((r) => r.ciclo === ciclo);
    if (i < 0) return [];
    const r = calc(i);
    if (r) return [r];
    const prev = calc(i - 1);
    if (!prev || orden[i].facturado) return [];
    return [{ en_curso: true, favor_prev_pen: prev.favor_pen, favor_prev_usd: prev.favor_usd, favor_prev_fio_pen: prev.favor_fio_pen, favor_prev_fio_usd: prev.favor_fio_usd }];
  },
});
dash.calc('mov_total', {
  inputs: ['movimientos'],
  title: 'Movimientos filtrados',
  description: 'Cantidad y suma neta de los movimientos que muestran los filtros de la tabla.',
  fn: (movimientos) => {
    const p = dash.params();
    const q = String(p.f_q || '').toLowerCase();
    const rs = movimientos.filter((r) => r.ciclo === p.ciclo
      && (!p.f_grupo || r.grupo === p.f_grupo) && (!p.f_cat || r.categoria === p.f_cat)
      && (!p.f_mon || r.moneda === p.f_mon) && (!p.f_estado || r.estado === p.f_estado)
      && (!p.f_com || r.comercio === p.f_com) && (!p.f_abon || r.abonado === p.f_abon)
      && (!p.f_fecha || r.fecha === p.f_fecha)
      && (!q || [r.comercio, r.detalle, r.nota, r.persona].join(' ').toLowerCase().includes(q)));
    const sum = (m) => Math.round(rs.filter((r) => r.moneda === m).reduce((s, r) => s + Number(r.neto), 0) * 100) / 100;
    const pend = (m) => Math.round(rs.filter((r) => r.moneda === m && r.abonado === 'Pendiente').reduce((s, r) => s + Number(r.neto), 0) * 100) / 100;
    return [{ n: rs.length, pen: sum('PEN'), usd: sum('USD'), pend_pen: pend('PEN'), pend_usd: pend('USD') }];
  },
});

dash.calc('cat_sel', {
  inputs: ['movimientos', 'ciclos'],
  title: 'Gasto por categoría y grupo',
  description: 'Consumos netos de la facturación por categoría y grupo, en soles equivalentes, según el grupo elegido.',
  fn: (movimientos, ciclos) => {
    const p = dash.params();
    const cy = ciclos.find((r) => r.ciclo === p.ciclo) || {};
    const tc = Number(cy.tc_ref) || 0;
    const m = new Map();
    movimientos.filter((r) => r.ciclo === p.ciclo && Number(r.neto) > 0 && (!p.g_cat || r.grupo === p.g_cat)).forEach((r) => {
      const k = r.categoria + '|' + r.grupo;
      m.set(k, (m.get(k) || 0) + Number(r.neto) * (r.moneda === 'USD' ? tc : 1));
    });
    return [...m].map(([k, v]) => ({ categoria: k.split('|')[0], grupo: k.split('|')[1], equiv: Math.round(v * 100) / 100 }));
  },
});

dash.calc('cat_tot', {
  inputs: ['cat_sel'],
  title: 'Total por categoría',
  description: 'Suma por categoría del grupo elegido y su porcentaje del total.',
  fn: (cat_sel) => {
    const m = new Map();
    (cat_sel || []).forEach((r) => m.set(r.categoria, (m.get(r.categoria) || 0) + r.equiv));
    const total = [...m.values()].reduce((s, v) => s + v, 0);
    return [...m].map(([categoria, v]) => ({ categoria, equiv: Math.round(v * 100) / 100, pct: total ? Math.round((v / total) * 1000) / 10 : 0 }))
      .sort((a, b) => b.equiv - a.equiv);
  },
});

dash.calc('cat_resumen', {
  inputs: ['cat_tot'],
  title: 'Total del filtro de categorías',
  description: 'Suma en soles equivalentes y número de categorías del grupo elegido.',
  fn: (cat_tot) => [{ total: Math.round((cat_tot || []).reduce((s, r) => s + r.equiv, 0) * 100) / 100, n: (cat_tot || []).length }],
});

dash.calc('abonos_tot', {
  inputs: ['abonos'],
  title: 'Total abonado por moneda',
  description: 'Suma de los abonos a BBVA de la facturación elegida, por moneda.',
  fn: (abonos) => {
    const c = dash.params().ciclo;
    return ['PEN', 'USD'].map((moneda) => ({ moneda, total: Math.round(abonos.filter((a) => a.ciclo === c && a.moneda === moneda).reduce((s, a) => s + Number(a.monto), 0) * 100) / 100 }));
  },
});

dash.calc('reemb_tot', {
  inputs: ['prestamos'],
  title: 'Totales de reembolsos',
  description: 'Sumas de lo prestado, cobrado, por cobrar, abonado a BBVA y cobrado sin abonar, de todas las facturaciones, en soles y en dólares por separado.',
  fn: (prestamos) => {
    const s = (f, m) => Math.round(prestamos.filter((r) => (r.moneda || 'PEN') === m).reduce((t, r) => t + Number(r[f]), 0) * 100) / 100;
    return [{
      prestado: s('prestado', 'PEN'), cobrado: s('cobrado', 'PEN'), por_cobrar: s('por_cobrar', 'PEN'), abonado_bbva: s('abonado_bbva', 'PEN'), sin_abonar: s('sin_abonar', 'PEN'),
      prestado_usd: s('prestado', 'USD'), cobrado_usd: s('cobrado', 'USD'), por_cobrar_usd: s('por_cobrar', 'USD'), abonado_bbva_usd: s('abonado_bbva', 'USD'), sin_abonar_usd: s('sin_abonar', 'USD'),
    }];
  },
});

dash.calc('estado_cards', {
  inputs: ['movimientos', 'ruben', 'bbva', 'prestamos'],
  title: 'Estado de pago de cada tarjeta',
  description: 'Pagado si todos los consumos del grupo ya están abonados (o, para Rubén y BBVA, si no queda saldo); si no, Pendiente.',
  fn: (movimientos, ruben, bbva, prestamos) => {
    const c = dash.params().ciclo;
    const del = (g) => movimientos.filter((r) => r.ciclo === c && r.grupo === g);
    const est = (g) => { const rs = del(g); return !rs.length ? 'Sin consumos' : rs.some((r) => r.abonado === 'Pendiente') ? 'Pendiente' : 'Pagado'; };
    const pr = prestamos.filter((r) => r.ciclo === c);
    const rb = (ruben || [])[0]; const bb = (bbva || [])[0];
    const prest = est('Préstamos') === 'Sin consumos' ? 'Sin consumos'
      : (est('Préstamos') === 'Pendiente' || pr.some((r) => Number(r.por_cobrar) > 0 || Number(r.sin_abonar) > 0)) ? 'Pendiente' : 'Pagado';
    return [
      { card: 'casa', estado: est('Casa') },
      { card: 'fiorela', estado: est('Fiorela') },
      { card: 'prestamos', estado: prest },
      { card: 'ruben', estado: !rb || (!rb.gastos_pen && !rb.gastos_usd) ? 'Sin consumos' : (rb.por_depositar > 0.005 || rb.por_depositar_usd > 0.005) ? 'Pendiente' : 'Pagado' },
      { card: 'bbva', estado: !bb ? 'Por facturar' : (bb.pendiente_pen > 0.005 || bb.pendiente_usd > 0.005) ? 'Pendiente' : 'Pagado' },
    ];
  },
});

dash.calc('a_favor_tot', {
  inputs: ['a_favor', 'ciclos'],
  title: 'Saldo a favor de Fiorela',
  description: 'Lo que Fiorela paga de su bolsillo por Casa y debe restar de su parte en el próximo estado de cuenta.',
  fn: (a_favor, ciclos) => {
    const tc = Number((ciclos.find((c) => c.tc_ref) || {}).tc_ref) || 0;
    const rs = a_favor.filter((r) => r.quien === 'Fiorela' && r.estado !== 'Aplicado');
    const usd = rs.filter((r) => r.moneda === 'USD').reduce((s, r) => s + Number(r.monto), 0);
    const pen = rs.filter((r) => r.moneda === 'PEN').reduce((s, r) => s + Number(r.monto), 0);
    return [{ usd: Math.round(usd * 100) / 100, pen: Math.round(pen * 100) / 100, equiv: Math.round((pen + usd * tc) * 100) / 100, n: rs.length }];
  },
});

dash.calc('por_verificar', {
  inputs: ['abonos'],
  title: 'Pagos con puntos por verificar',
  description: 'Pagos con puntos BBVA de la facturación elegida que aún hay que confirmar en el estado de cuenta.',
  fn: (abonos) => {
    const c = dash.params().ciclo;
    const rs = abonos.filter((a) => a.ciclo === c && a.confirmacion === 'Por verificar');
    const s = (m) => Math.round(rs.filter((a) => a.moneda === m).reduce((t, a) => t + Number(a.monto), 0) * 100) / 100;
    return [{ n: rs.length, pen: s('PEN'), usd: s('USD'), puntos: rs.reduce((t, a) => t + Number(a.puntos || 0), 0) }];
  },
});

dash.calc('reparto', {
  inputs: ['movimientos', 'ciclos', 'aportes', 'bbva', 'prestamos'],
  title: 'Cuánto pone cada uno',
  description: 'Cada moneda por separado. En una facturación cerrada: la parte de cada uno en el estado de cuenta (Rubén lo pendiente de Casa más saldos arrastrados menos lo que ya depositó, cada préstamo lo suyo y Fiorela el resto), luego los abonos que la familia ya hizo y lo que falta pagar al banco. En la facturación en curso es una estimación con lo registrado hasta hoy.',
  fn: (movimientos, ciclos, aportes, bbva, prestamos) => {
    const c = dash.params().ciclo;
    const cy = ciclos.find((r) => r.ciclo === c);
    if (!cy) return [];
    const r2 = (v) => Math.round(v * 100) / 100;
    const pagado2312 = (r) => /^23\/12/.test(r.pago_ref || '');
    const pend = movimientos.filter((r) => r.ciclo === c && (r.abonado === 'Pendiente' || pagado2312(r)));
    const sum = (rs, m) => rs.filter((r) => r.moneda === m).reduce((s, r) => s + Number(r.neto), 0);
    const del = aportes.filter((r) => r.ciclo === c);
    const arr = del.filter((r) => r.tipo === 'arrastre').reduce((s, r) => s + Number(r.monto_pen), 0);
    const dep = del.filter((r) => (r.tipo || 'deposito') === 'deposito').reduce((s, r) => s + Number(r.monto_pen), 0);
    const casa = pend.filter((r) => r.grupo === 'Casa');
    const rows = [{ quien: 'Rubén', rol: 'Casa', pen: r2(sum(casa, 'PEN') + arr - dep), usd: r2(sum(casa, 'USD')),
      nota: 'Gastos de Casa' + (arr > 0 ? ' + S/ ' + arr.toFixed(2) + ' de la facturación anterior' : '') + (dep ? ' − S/ ' + dep.toFixed(2) + ' que ya depositó' : '') }];
    const pres = pend.filter((r) => r.grupo === 'Préstamos');
    [...new Set(pres.map((r) => r.persona))].forEach((p) => {
      const rs = pres.filter((r) => r.persona === p);
      const pr = (prestamos || []).filter((x) => x.persona === p && x.ciclo === c);
      const debe = pr.reduce((t, x) => t + Number(x.por_cobrar || 0), 0); const cob = pr.reduce((t, x) => t + Number(x.cobrado || 0), 0);
      const sinAb = pr.reduce((t, x) => t + Number(x.sin_abonar || 0), 0);
      let nota = 'Lo adelantas tú hasta que te pague';
      if (rs.every(pagado2312)) nota = p === 'Rosarela y Robert' ? 'Saldado el 23/12: abonaron US$ 573 y lo demás se compensó con tus pasajes y los de Rubén' : 'Ya lo pagó el 23/12 directo a la tarjeta';
      else if (pr.length && debe < 0.005 && cob > 0) nota = sinAb > 0.005 ? 'Ya te pagó: abona ese dinero a la tarjeta' : 'Ya te pagó';
      else if (cob > 0) nota = 'Te pagó una parte; el resto lo adelantas tú';
      rows.push({ quien: p, rol: rs.every(pagado2312) ? 'Pagado' : 'Préstamo', pen: r2(sum(rs, 'PEN')), usd: r2(sum(rs, 'USD')), nota });
    });
    const asig = pend.filter((r) => r.grupo === 'Por asignar');
    if (cy.facturado) {
      const b = (bbva || [])[0];
      if (!b) return [];
      const base = { pen: Math.max(0, b.base_pen), usd: Math.max(0, b.base_usd) };
      if (base.pen < 0.005 && base.usd < 0.005) return [];
      const otros = (m) => rows.reduce((s, r) => s + r[m], 0);
      rows.push({ quien: 'Fiorela', rol: 'Tú', pen: r2(base.pen - otros('pen')), usd: r2(base.usd - otros('usd')), nota: 'Tu parte, con tus saldos a favor ya descontados' + (b.adelanto_fio_pen > 0.005 ? '. En soles ya está cubierta con tu adelanto' : '') });
      rows.push({ quien: 'Total del estado de cuenta', rol: 'Subtotal', pen: r2(base.pen), usd: r2(base.usd), nota: 'Lo que debía cada uno en esta facturación' });
      if (b.adelanto_fam_pen > 0.005 || b.adelanto_fam_usd > 0.005) {
        rows.push({ quien: 'Ya abonado por la familia', rol: 'Adelanto', pen: r2(-b.adelanto_fam_pen), usd: r2(-b.adelanto_fam_usd), nota: 'Pagos del 23/12 que BBVA aplica a esta deuda. Incluyen gastos de la próxima facturación: guarda lo que no pagues ahora para febrero' });
      }
      if (b.adelanto_fio_pen > 0.005 || b.adelanto_fio_usd > 0.005) {
        rows.push({ quien: 'Ya abonado por ti', rol: 'Adelanto', pen: r2(-b.adelanto_fio_pen), usd: r2(-b.adelanto_fio_usd), nota: 'Los S/ 3,748 que pagó tu hermana por error y ya le devolviste: ahora son tu dinero. Cubren todo lo que se debía en soles, incluida la parte de la casa' });
      }
      rows.push({ quien: 'Falta pagar a BBVA', rol: 'Total', pen: r2(b.pendiente_pen), usd: r2(b.pendiente_usd), nota: (cy.vence ? 'Hasta el ' + cy.vence.split('-').reverse().join('/') + ' a las 10 p.m. ' : '') + 'Paga justo esto: si pagas dólares de más, el banco los pasa a soles con su tipo de cambio' });
      if (b.favor_pen > 0.005 || b.favor_usd > 0.005) rows.push({ quien: 'Queda a tu favor en la tarjeta', rol: 'Favor', pen: r2(b.favor_pen), usd: r2(b.favor_usd), nota: 'Se descuenta solo de la próxima facturación' });
      return rows;
    }
    const fio = pend.filter((r) => r.grupo === 'Fiorela');
    rows.push({ quien: 'Fiorela', rol: 'Tú', pen: r2(sum(fio, 'PEN')), usd: r2(sum(fio, 'USD')), nota: 'Tus consumos registrados hasta hoy' });
    if (asig.length) rows.push({ quien: 'Por asignar', rol: 'Por asignar', pen: r2(sum(asig, 'PEN')), usd: r2(sum(asig, 'USD')), nota: 'Falta decir de quién son' });
    const t = (m) => rows.reduce((s, r) => s + r[m], 0);
    const tp = r2(t('pen') - (arr - dep)); const tu = r2(t('usd'));
    const b = (bbva || [])[0];
    if (b && b.en_curso && (b.favor_prev_pen > 0.005 || b.favor_prev_usd > 0.005)) {
      rows.push({ quien: 'Total de consumos', rol: 'Subtotal', pen: tp, usd: tu, nota: 'Registrados hasta hoy; el monto real llega con el estado de cuenta' });
      const fam = r2(b.favor_prev_pen - b.favor_prev_fio_pen);
      const partes = []; if (b.favor_prev_fio_pen > 0.005) partes.push('S/ ' + b.favor_prev_fio_pen.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + ' son tu adelanto (lo que devolviste a tu hermana)'); if (fam > 0.005) partes.push('S/ ' + fam.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + ' los pagó la familia por compras de esta facturación');
      rows.push({ quien: 'Ya a favor en la tarjeta', rol: 'Adelanto', pen: r2(-b.favor_prev_pen), usd: r2(-b.favor_prev_usd), nota: 'Sobró de la facturación anterior' + (partes.length ? ': ' + partes.join(' y ') : '') });
      rows.push({ quien: 'Faltaría pagar (estimado)', rol: 'Total', pen: r2(Math.max(0, tp - b.favor_prev_pen)), usd: r2(Math.max(0, tu - b.favor_prev_usd)), nota: 'Con lo registrado hasta hoy. Paga cada moneda en su moneda y solo lo que diga el estado de cuenta' });
      if (tp - b.favor_prev_pen < -0.005) rows.push({ quien: 'Seguiría a tu favor', rol: 'Favor', pen: r2(b.favor_prev_pen - tp), usd: 0, nota: 'Si no hay más consumos en soles' });
      return rows;
    }
    rows.push({ quien: 'Total estimado', rol: 'Total', pen: tp, usd: tu, nota: 'Consumos de esta facturación registrados hasta hoy; el monto real llega con el estado de cuenta' });
    return rows;
  },
});

dash.calc('acumulado', {
  inputs: ['movimientos'],
  title: 'Acumulado de la facturación',
  description: 'Suma neta de todos los consumos de la facturación elegida, por moneda (ya restados los pagos con puntos).',
  fn: (movimientos) => {
    const c = dash.params().ciclo;
    const rs = movimientos.filter((r) => r.ciclo === c);
    const s = (m) => Math.round(rs.filter((r) => r.moneda === m).reduce((t, r) => t + Number(r.neto), 0) * 100) / 100;
    return [{ pen: s('PEN'), usd: s('USD'), n: rs.length }];
  },
});

dash.calc('avance', {
  inputs: ['movimientos', 'ciclos'],
  title: 'Avance de pago por grupo',
  description: 'Parte de los consumos de cada grupo, en soles equivalentes, que ya está abonada a la tarjeta (con dinero o con puntos).',
  fn: (movimientos, ciclos) => {
    const c = dash.params().ciclo;
    const tc = Number((ciclos.find((r) => r.ciclo === c) || {}).tc_ref) || 0;
    return ['Casa', 'Fiorela', 'Préstamos', 'Por asignar'].map((grupo) => {
      const rs = movimientos.filter((r) => r.ciclo === c && r.grupo === grupo && Number(r.neto) > 0);
      const eq = (r) => Number(r.neto) * (r.moneda === 'USD' ? tc : 1);
      const total = rs.reduce((s, r) => s + eq(r), 0);
      const pagado = rs.filter((r) => r.abonado !== 'Pendiente').reduce((s, r) => s + eq(r), 0);
      return { grupo, total: Math.round(total * 100) / 100, pagado: Math.round(pagado * 100) / 100, pct: total ? Math.round((pagado / total) * 100) : 0, n: rs.length };
    });
  },
});

dash.calc('por_dia', {
  inputs: ['movimientos', 'ciclos'],
  title: 'Gasto por día',
  description: 'Consumos netos de cada día de la facturación elegida, por grupo, en soles equivalentes.',
  fn: (movimientos, ciclos) => {
    const c = dash.params().ciclo;
    const tc = Number((ciclos.find((r) => r.ciclo === c) || {}).tc_ref) || 0;
    const m = new Map();
    movimientos.filter((r) => r.ciclo === c && r.fecha && Number(r.neto) > 0).forEach((r) => {
      const k = r.fecha + '|' + r.grupo;
      const v = Number(r.neto) * (r.moneda === 'USD' ? tc : 1);
      const o = m.get(k) || { fecha: r.fecha, grupo: r.grupo, equiv: 0, n: 0 };
      o.equiv += v; o.n += 1; m.set(k, o);
    });
    return [...m.values()].map((o) => ({ fecha: o.fecha, grupo: o.grupo, equiv: Math.round(o.equiv * 100) / 100, n: o.n }))
      .sort((a, b) => (a.fecha < b.fecha ? -1 : a.fecha > b.fecha ? 1 : 0));
  },
});

dash.calc('deudas', {
  inputs: ['prestamos'],
  title: 'Lo que te debe cada persona',
  description: 'Por persona, lo que falta que te devuelvan de todas las facturaciones, en soles y en dólares por separado, y lo ya devuelto que aún no abonas a la tarjeta.',
  fn: (prestamos) => {
    const m = new Map();
    prestamos.forEach((r) => {
      const o = m.get(r.persona) || { persona: r.persona, pen: 0, usd: 0, sin_abonar_pen: 0, n: 0 };
      const usd = (r.moneda || 'PEN') === 'USD';
      const pc = Number(r.por_cobrar) || 0;
      if (usd) o.usd += pc; else o.pen += pc;
      if (!usd) o.sin_abonar_pen += Number(r.sin_abonar) || 0;
      if (pc > 0.005) o.n += 1;
      m.set(r.persona, o);
    });
    const r2 = (v) => Math.round(v * 100) / 100;
    return [...m.values()].filter((o) => o.pen > 0.005 || o.usd > 0.005 || o.sin_abonar_pen > 0.005)
      .map((o) => ({ persona: o.persona, pen: r2(o.pen), usd: r2(o.usd), sin_abonar_pen: r2(o.sin_abonar_pen), n: o.n }))
      .sort((a, b) => (b.usd * 3.5 + b.pen) - (a.usd * 3.5 + a.pen));
  },
});

dash.calc('casa_mes', {
  inputs: ['casa_meses', 'servicios', 'reparto', 'ciclos', 'movimientos'],
  title: 'Casa del mes',
  description: 'En soles: depósito base de Rubén menos los servicios del mes y menos la parte de Casa en soles de la tarjeta que vence ese mes. En dólares: la parte de Casa en dólares, que se paga en dólares. Como referencia, cuánto faltaría si los dólares se compran con lo que sobra en soles, al tipo de cambio de referencia.',
  fn: (casa_meses, servicios, reparto, ciclos, movimientos) => {
    const c = dash.params().ciclo;
    const m = casa_meses.find((r) => r.ciclo === c);
    if (!m) return [];
    const cy = ciclos.find((r) => r.ciclo === c) || {};
    const tc = Number(cy.tc_ref) || 0;
    const r2 = (v) => Math.round(v * 100) / 100;
    const sv = servicios.filter((r) => r.mes === m.mes);
    const svPag = sv.filter((r) => r.estado === 'Pagado').reduce((s, r) => s + Number(r.monto || 0), 0);
    const svTot = sv.reduce((s, r) => s + Number(r.monto || 0), 0);
    const rb = (reparto || []).find((r) => r.rol === 'Casa');
    const tPen = rb ? rb.pen : 0; const tUsd = rb ? rb.usd : 0;
    const base = Number(m.base) || 0;
    const soles = base - svTot - tPen;
    const ref = soles - tUsd * tc;
    return [{ mes: m.mes, nombre: m.nombre, base: r2(base), base_recibido: !!m.base_recibido, servicios: r2(svTot), servicios_pagados: r2(svPag), n_servicios: sv.length,
      tarjeta_pen: r2(tPen), tarjeta_usd: r2(tUsd), tc,
      saldo_soles: r2(soles), sobra_soles: r2(Math.max(0, soles)), falta_soles: r2(Math.max(0, -soles)), dolares: r2(tUsd),
      ref_falta: r2(Math.max(0, -ref)), ref_sobra: r2(Math.max(0, ref)), estimado: !cy.facturado, vence: cy.vence || null }];
  },
});

dash.calc('por_devolver', {
  inputs: ['abonos'],
  title: 'Dinero por devolver',
  description: 'Abonos a la tarjeta que hizo otra persona por error y que Fiorela tiene que devolver.',
  fn: (abonos) => abonos.filter((a) => a.devolver_a && a.devolver_estado !== 'Devuelto').map((a) => ({ id: a.id, a_quien: a.devolver_a, moneda: a.moneda, monto: Number(a.monto), fecha: a.fecha, motivo: a.motivo })),
});

// ================= Deudas de la familia (tarjeta + billetera) =================
dash.calc('fam_tot', {
  inputs: ['familia'],
  title: 'Deudas de la familia: totales',
  description: 'Saldos pendientes por moneda: lo que la familia te debe, lo que tú debes, y lo que ya te devolvieron por compras con tarjeta pero aún no abonas a la tarjeta.',
  fn: (rows) => {
    const r2 = (v) => Math.round(v * 100) / 100; const t = { te_pen: 0, te_usd: 0, tu_pen: 0, tu_usd: 0, abonar_pen: 0, n_pend: 0, n_tu: 0 };
    rows.forEach((r) => {
      const s = Number(r.saldo) || 0; const usd = r.moneda === 'USD';
      if (r.direccion === 'Te deben') { if (usd) t.te_usd += s; else t.te_pen += s; if (s > 0.005) t.n_pend += 1; }
      else { if (usd) t.tu_usd += s; else t.tu_pen += s; if (s > 0.005) t.n_tu += 1; }
      if (!usd) t.abonar_pen += Number(r.falta_abonar) || 0;
    });
    Object.keys(t).forEach((k) => { t[k] = r2(t[k]); });
    return [t];
  },
});
dash.calc('fam_personas', {
  inputs: ['familia'],
  title: 'Deudas por persona',
  description: 'Por cada familiar: lo que te debe y lo que le debes (saldo pendiente, por moneda), y cuántas deudas siguen abiertas.',
  fn: (rows) => {
    const r2 = (v) => Math.round(v * 100) / 100; const m = new Map();
    rows.forEach((r) => {
      if (!m.has(r.persona)) m.set(r.persona, { persona: r.persona, te_pen: 0, te_usd: 0, tu_pen: 0, tu_usd: 0, n_pend: 0, n: 0, abonar_pen: 0 });
      const o = m.get(r.persona); const s = Number(r.saldo) || 0; const k = (r.direccion === 'Te deben' ? 'te_' : 'tu_') + (r.moneda === 'USD' ? 'usd' : 'pen');
      o[k] += s; o.n += 1; if (s > 0.005) o.n_pend += 1; if (r.moneda !== 'USD') o.abonar_pen += Number(r.falta_abonar) || 0;
    });
    return [...m.values()].map((o) => Object.assign(o, { te_pen: r2(o.te_pen), te_usd: r2(o.te_usd), tu_pen: r2(o.tu_pen), tu_usd: r2(o.tu_usd), abonar_pen: r2(o.abonar_pen) }))
      .sort((a, b) => (b.tu_pen + b.te_pen + 3.5 * (b.te_usd + b.tu_usd)) - (a.tu_pen + a.te_pen + 3.5 * (a.te_usd + a.tu_usd)) || b.n - a.n);
  },
});
dash.calc('fam_lista', {
  inputs: ['familia'],
  title: 'Deudas de la familia (filtradas)',
  description: 'Las deudas según la persona, el estado (pendientes o todas) y cómo se pagó (tarjeta o billetera) elegidos.',
  fn: (rows) => {
    const p = dash.params();
    return rows.filter((r) => (!p.f_persona || r.persona === p.f_persona)
      && (p.d_estado !== 'pend' || Number(r.saldo) > 0.005 || Number(r.falta_abonar) > 0.005)
      && (!p.d_medio || (p.d_medio === 'tarjeta' ? r.medio === 'Tarjeta BBVA' : ['Yape', 'Plin', 'Transferencia'].includes(r.medio))))
      .sort((a, b) => (Number(b.saldo) > 0.005) - (Number(a.saldo) > 0.005) || (a.fecha < b.fecha ? 1 : -1));
  },
});

// ================= Casa: pagos del mes y evolutivo =================
dash.calc('casa_check', {
  inputs: ['casa_mes', 'servicios_catalogo', 'servicios', 'bbva'],
  title: 'Pagos de la casa del mes',
  description: 'Lista para marcar: el depósito de Rubén, cada servicio de la casa (pagado o pendiente) y la parte de la casa en la tarjeta, en su moneda.',
  fn: (cm, cat, servicios, bbva) => {
    const r = cm[0]; if (!r) return [];
    const b = (bbva || [])[0];
    const out = [{ orden: 0, tipo: 'deposito', item: 'Depósito de Rubén', detalle: 'Base para servicios', moneda: 'PEN', monto: r.base, estado: r.base_recibido ? 'Recibido' : 'Por confirmar' }];
    cat.forEach((c, i) => {
      const s = servicios.find((x) => x.mes === r.mes && x.servicio === c.clave);
      const prev = servicios.filter((x) => x.servicio === c.clave && x.mes < r.mes).sort((a, b) => (a.mes < b.mes ? 1 : -1))[0];
      out.push({ orden: 1 + i, tipo: 'servicio', item: c.servicio, detalle: c.empresa, moneda: 'PEN', monto: s ? s.monto : (prev ? prev.monto : null),
        estado: s ? s.estado : 'Pendiente', fecha: s ? s.fecha : null, nota: s ? s.nota : (prev ? 'El mes pasado: S/ ' + Number(prev.monto).toFixed(2) : (c.confirmado ? 'Falta el recibo' : 'Falta el recibo · ¿aplica a tu casa?')), estimado: !s });
    });
    const v = r.vence ? r.vence.split('-').reverse().slice(0, 2).join('/') : '';
    const cubSol = !r.estimado && b && !b.en_curso && b.pendiente_pen < 0.005 && b.adelanto_fio_pen > 0.005;
    out.push({ orden: 50, tipo: 'tarjeta', item: 'Tarjeta BBVA: parte de la casa en soles', detalle: r.estimado ? 'Facturación en curso (estimado)' : 'Vence el ' + v, moneda: 'PEN', monto: r.tarjeta_pen,
      estado: cubSol ? 'Pagado' : 'Pendiente', nota: cubSol ? 'La cubrió tu adelanto en soles (lo que devolviste a tu hermana): ese monto del depósito de Rubén es para ti' : null });
    if (r.tarjeta_usd > 0.005) out.push({ orden: 51, tipo: 'tarjeta', item: 'Tarjeta BBVA: parte de la casa en dólares', detalle: (r.estimado ? 'Estimado' : 'Vence el ' + v) + ' · en dólares', moneda: 'USD', monto: r.tarjeta_usd, estado: 'Pendiente' });
    return out;
  },
});
dash.calc('casa_evol', {
  inputs: ['servicios', 'servicios_catalogo', 'movimientos', 'ciclos'],
  title: 'Evolutivo de los gastos de la casa',
  description: 'Mes a mes, cuánto se pagó de cada servicio de la casa y de cada categoría de la casa en la tarjeta (por moneda). El mes de la tarjeta es el de su cierre.',
  fn: (servicios, cat, mov, ciclos) => {
    const r2 = (v) => Math.round(v * 100) / 100; const m = new Map();
    const mesDe = (ciclo) => { const c = ciclos.find((r) => r.ciclo === ciclo); return c && c.cierre ? c.cierre.slice(0, 7) : ciclo; };
    const add = (key, item, grupo, moneda, mes, v) => {
      if (!m.has(key)) m.set(key, { key, item, grupo, moneda, meses: {} });
      const o = m.get(key); o.meses[mes] = r2((o.meses[mes] || 0) + v);
    };
    cat.forEach((c, ci) => servicios.filter((s) => s.servicio === c.clave).forEach((s) => { add('s:' + c.servicio, c.servicio, 'Servicios', 'PEN', s.mes, Number(s.monto)); m.get('s:' + c.servicio).orden = ci; }));
    mov.filter((r) => r.grupo === 'Casa').forEach((r) => {
      const mes = mesDe(r.ciclo); const mon = r.moneda; const v = Number(r.neto) || 0;
      add('t:' + r.categoria + ':' + mon, r.categoria, 'Tarjeta (casa)', mon, mes, v);
      add('tot:' + mon, 'Total tarjeta casa', 'Total', mon, mes, v);
    });
    return [...m.values()].map((o) => Object.assign(o, { total: r2(Object.values(o.meses).reduce((s, v) => s + v, 0)) }))
      .sort((a, b) => ['Servicios', 'Total', 'Tarjeta (casa)'].indexOf(a.grupo) - ['Servicios', 'Total', 'Tarjeta (casa)'].indexOf(b.grupo) || ((a.orden ?? 99) - (b.orden ?? 99)) || (a.moneda < b.moneda ? 1 : a.moneda > b.moneda ? -1 : 0) || b.total - a.total);
  },
});
