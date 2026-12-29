window.BB = window.BB || {};
BB.sort = { key: 'fecha', dir: -1 };
BB.open = new Set();
BB.hl = null;
BB.GRUPOS = ['Casa', 'Fiorela', 'Préstamos', 'Por asignar'];
BB.color = (g) => ({ 'Casa': dash.colors[0], 'Fiorela': dash.colors[1], 'Préstamos': dash.colors[2] }[g] || 'var(--cds-chart-muted)');
BB.n2 = d3.format(',.2f');
BB.pen = (v) => 'S/ ' + BB.n2(Number(v));
BB.usd = (v) => 'US$ ' + BB.n2(Number(v));
BB.MES = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'set', 'oct', 'nov', 'dic'];
BB.DIA = ['dom', 'lun', 'mar', 'mié', 'jue', 'vie', 'sáb'];
BB.parse = (s) => { const p = String(s).split('-').map(Number); return new Date(Date.UTC(p[0], p[1] - 1, p[2])); };
BB.dm = (s) => { if (!s) return ''; const p = String(s).split('-'); return p[2] + '/' + p[1]; };
BB.dLarga = (s) => { if (!s) return ''; const d = BB.parse(s); return BB.DIA[d.getUTCDay()] + ' ' + d.getUTCDate() + ' ' + BB.MES[d.getUTCMonth()]; };
BB.done = (el, st) => { if (st !== 'loading') el.classList.remove('dash-skeleton'); };
BB.el = (tag, cls, txt) => { const e = document.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; };
BB.svg = (tag, attrs) => { const e = document.createElementNS('http://www.w3.org/2000/svg', tag); Object.entries(attrs || {}).forEach(([k, v]) => e.setAttribute(k, v)); return e; };
BB.enc = (v) => encodeURIComponent(String(v));
BB.mark = (e, src, field, where) => { e.dataset.source = src; e.dataset.field = field; if (where) e.dataset.where = where; return e; };
BB.msgRow = (tb, cols, t) => { const tr = BB.el('tr'); const td = BB.el('td', 'bb-empty', t); td.colSpan = cols; tr.append(td); tb.append(tr); };
BB.FILTROS = ['f_grupo', 'f_cat', 'f_mon', 'f_estado', 'f_com', 'f_abon', 'f_q', 'f_fecha'];
BB.COLPARAM = { grupo: 'f_grupo', categoria: 'f_cat', moneda: 'f_mon', estado: 'f_estado', comercio: 'f_com', abonado: 'f_abon' };
BB.initials = (s) => { const w = String(s).replace(/\(.*\)/, '').split(/\s+y\s+|\s+/).filter(Boolean); return (w.length > 1 ? w[0][0] + w[1][0] : String(s).slice(0, 2)).toUpperCase(); };
BB.cy = () => { const d = dash.data('ciclos'); return d.status === 'ok' ? d.data.find((r) => r.ciclo === dash.params().ciclo) : null; };
BB.ahora = () => Date.now();
BB.limite = (fecha) => new Date(fecha + 'T22:00:00-05:00').getTime();

// Tooltip dentro de su caja
BB.tip = (box) => {
  const tt = BB.el('div', 'bb-tt'); tt.hidden = true; box.append(tt);
  return {
    show: (nodes) => { tt.replaceChildren(...nodes); tt.hidden = false; },
    move: (e) => {
      const b = box.getBoundingClientRect();
      let x = e.clientX - b.left + 14; let y = e.clientY - b.top + 14;
      if (x + tt.offsetWidth > b.width) x = Math.max(0, e.clientX - b.left - tt.offsetWidth - 14);
      if (y + tt.offsetHeight > b.height + 40) y = Math.max(0, e.clientY - b.top - tt.offsetHeight - 10);
      tt.style.left = x + 'px'; tt.style.top = y + 'px';
    },
    hide: () => { tt.hidden = true; },
  };
};
BB.ttRow = (color, label, value) => {
  const r = BB.el('div', 'bb-tt-r'); const a = BB.el('span');
  if (color) { const d = BB.el('i', 'bb-dot'); d.style.background = color; a.append(d); }
  a.append(document.createTextNode(label)); r.append(a, BB.el('span', null, value)); return r;
};

// ---- Colores de grupo (solo estilo)
document.querySelectorAll('.bb').forEach((root) => {
  root.style.setProperty('--g-casa', BB.color('Casa'));
  root.style.setProperty('--g-fio', BB.color('Fiorela'));
  root.style.setProperty('--g-pre', BB.color('Préstamos'));
});

// ---- Secciones (Tarjeta, Casa, Deudas) y pestañas de la tarjeta
BB.SECS = ['tarjeta', 'casa', 'deudas'];
BB.ALIAS = { 'casa-mes': 'casa', reembolsos: 'deudas' };
BB.openSec = (sec) => {
  const ok = BB.SECS.includes(sec) ? sec : 'tarjeta';
  document.querySelectorAll('.bb-sect').forEach((s) => { s.hidden = s.id !== ok; });
  document.querySelectorAll('.bb-sect-b').forEach((b) => { const on = b.dataset.sec === ok; b.classList.toggle('is-on', on); b.setAttribute('aria-selected', on ? 'true' : 'false'); });
  return ok;
};
BB.openTab = (id) => {
  id = BB.ALIAS[id] || id;
  if (BB.SECS.includes(id) && id !== 'tarjeta') { BB.openSec(id); dash.setLink(id); return; }
  BB.openSec('tarjeta');
  const ok = document.querySelector('.bb-tab[data-tab="' + id + '"]') ? id : 'resumen';
  document.querySelectorAll('.bb-panel').forEach((s) => { s.hidden = s.id !== ok; });
  document.querySelectorAll('.bb-tab').forEach((b) => { const on = b.dataset.tab === ok; b.classList.toggle('is-on', on); b.setAttribute('aria-selected', on ? 'true' : 'false'); });
  dash.setLink(ok);
};
document.querySelectorAll('.bb-tab').forEach((b) => b.addEventListener('click', () => BB.openTab(b.dataset.tab)));
document.querySelectorAll('.bb-sect-b').forEach((b) => b.addEventListener('click', () => {
  if (b.dataset.sec === 'tarjeta') { const cur = document.querySelector('.bb-tab.is-on'); BB.openTab(cur ? cur.dataset.tab : 'resumen'); } else BB.openTab(b.dataset.sec);
}));
if (location.hash) BB.openTab(location.hash.slice(1));
BB.printEls = () => [...document.querySelectorAll('.bb-panel, .bb-sect')];
window.addEventListener('beforeprint', () => { if (BB.printPrev) return; BB.printPrev = BB.printEls().map((s) => s.hidden); BB.printEls().forEach((s) => { s.hidden = false; }); });
window.addEventListener('afterprint', () => { if (!BB.printPrev) return; BB.printEls().forEach((s, i) => { s.hidden = BB.printPrev[i]; }); BB.printPrev = null; });

BB.verMovs = (filtros) => {
  const reset = {}; BB.FILTROS.forEach((k) => { reset[k] = ''; });
  dash.setParams(Object.assign(reset, filtros));
  document.querySelectorAll('#bb-buscar').forEach((i) => { i.value = ''; });
  BB.openTab('movimientos');
};
BB.verPersona = (p) => { dash.setParams({ f_persona: p || '' }); BB.openTab('deudas'); };

// ---- Controles fijos
document.querySelectorAll('.bb-gcard[data-g]').forEach((b) => { if (b.tagName === 'BUTTON') b.addEventListener('click', () => BB.verMovs({ f_grupo: b.dataset.g })); });
document.querySelectorAll('#bb-buscar').forEach((inp) => {
  inp.value = dash.params().f_q || '';
  let t; inp.addEventListener('input', () => { clearTimeout(t); t = setTimeout(() => dash.setParams({ f_q: inp.value.trim() }), 250); });
});
document.querySelectorAll('#bb-limpiar').forEach((b) => b.addEventListener('click', () => {
  const reset = {}; BB.FILTROS.forEach((k) => { reset[k] = ''; });
  dash.setParams(reset);
  document.querySelectorAll('#bb-buscar').forEach((i) => { i.value = ''; });
}));
document.querySelectorAll('#solo-pend').forEach((b) => b.addEventListener('click', () => dash.setParams({ f_abon: dash.params().f_abon === 'Pendiente' ? '' : 'Pendiente' })));
document.querySelectorAll('.bb-sort').forEach((btn) => btn.addEventListener('click', () => {
  const k = btn.dataset.sort;
  BB.sort = { key: k, dir: BB.sort.key === k ? -BB.sort.dir : -1 };
  dash.draw('tabla');
  BB.syncSort();
}));
BB.syncSort = () => document.querySelectorAll('.bb-sort').forEach((x) => { x.classList.toggle('is-asc', x.dataset.sort === BB.sort.key && BB.sort.dir === 1); x.classList.toggle('is-desc', x.dataset.sort === BB.sort.key && BB.sort.dir === -1); });
BB.syncSort();
document.querySelectorAll('#filtro-cat .bb-segb').forEach((b) => b.addEventListener('click', () => dash.setParams({ g_cat: b.dataset.gCat || '' })));
document.querySelectorAll('#leyenda-dias .bb-lg').forEach((b) => {
  const set = () => document.querySelectorAll('#leyenda-dias .bb-lg').forEach((x) => x.setAttribute('aria-pressed', x.dataset.g === BB.hl ? 'true' : 'false'));
  b.addEventListener('click', () => { BB.hl = BB.hl === b.dataset.g ? null : b.dataset.g; set(); dash.draw('dias'); });
});

// Estado de los controles fijos según los filtros
dash.onData(() => {
  const p = dash.params();
  document.querySelectorAll('#solo-pend').forEach((b) => b.setAttribute('aria-pressed', p.f_abon === 'Pendiente' ? 'true' : 'false'));
  document.querySelectorAll('#bb-limpiar').forEach((b) => { b.disabled = !BB.FILTROS.some((f) => p[f]); });
  document.querySelectorAll('#filtro-cat .bb-segb').forEach((x) => x.classList.toggle('is-on', (x.dataset.gCat || '') === (p.g_cat || '')));
  // Próximo pago: estado de cuenta cerrado o facturación en curso
  const cy = BB.cy(); const fact = !cy || cy.facturado;
  document.querySelectorAll('#hero-fact').forEach((e) => { e.hidden = !fact; });
  document.querySelectorAll('#hero-curso').forEach((e) => { e.hidden = fact; });
});

// ---- Facturaciones
dash.draw('ciclos-pills', (el) => {
  const d = dash.data('ciclos');
  if (d.status !== 'ok') { el.textContent = ''; return; }
  const cur = dash.params().ciclo;
  const rows = d.data.slice().sort((a, b) => (a.ciclo < b.ciclo ? 1 : -1));
  el.replaceChildren(...rows.map((r) => {
    const b = BB.el('button', 'bb-cyc' + (r.ciclo === cur ? ' is-on' : '')); b.type = 'button';
    b.setAttribute('aria-pressed', r.ciclo === cur ? 'true' : 'false');
    const pagada = r.facturado && r.vence && BB.limite(r.vence) < BB.ahora();
    const tag = !r.facturado ? 'En curso' : pagada ? 'Pagada' : 'Por pagar · ' + BB.dm(r.vence);
    b.append(BB.el('span', null, r.nombre.replace(/ 20\d\d/g, '')), BB.el('small', null, tag));
    b.addEventListener('click', () => { BB.open.clear(); dash.setParams({ ciclo: r.ciclo, f_fecha: '' }); });
    return b;
  }));
});

// ---- Cifras sueltas
dash.draw('kpi', (el) => {
  const d = dash.data(el.dataset.source);
  BB.done(el, d.status);
  if (d.status !== 'ok' || !Array.isArray(d.data)) { el.textContent = '—'; return; }
  let row = d.data[Number(el.dataset.row || 0)];
  if (el.dataset.where) { const [k, v] = el.dataset.where.split('='); row = d.data.find((r) => String(r[k]) === decodeURIComponent(v)); }
  const v = row ? row[el.dataset.field] : null;
  if (v == null) { el.textContent = '—'; return; }
  const f = el.dataset.fmt;
  el.textContent = f === 'usd' ? BB.usd(v) : f === 'int' ? String(v) : BB.pen(v);
});

dash.draw('ciclo-campo', (el) => {
  const cy = BB.cy();
  if (!cy || cy[el.dataset.campo] == null) { el.textContent = '—'; return; }
  const s = BB.mark(BB.el('span', null, el.dataset.fmt === 'usd' ? BB.usd(cy[el.dataset.campo]) : BB.pen(cy[el.dataset.campo])), 'ciclos', el.dataset.campo, 'ciclo=' + BB.enc(cy.ciclo));
  el.replaceChildren(s);
});

dash.draw('badge', (el) => {
  const d = dash.data('estado_cards');
  if (d.status !== 'ok' || !Array.isArray(d.data)) { el.textContent = ''; return; }
  const card = decodeURIComponent((el.dataset.where || '').split('=')[1] || '');
  const row = d.data.find((r) => r.card === card);
  const v = row ? row.estado : '';
  el.textContent = v;
  el.classList.toggle('is-ok', v === 'Pagado');
  el.classList.toggle('is-bad', v === 'Pendiente');
  el.classList.toggle('is-mut', v !== 'Pagado' && v !== 'Pendiente');
});

// ---- Próximo pago

BB.ventana = (cy) => {
  const d = dash.data('ciclos');
  const rows = d.status === 'ok' ? d.data.slice().sort((a, b) => (a.ciclo < b.ciclo ? -1 : 1)) : [];
  const i = rows.findIndex((r) => r.ciclo === cy.ciclo);
  const prev = i > 0 ? rows[i - 1] : null;
  if (cy.facturado) return { desde: BB.limite(cy.cierre), hasta: BB.limite(cy.vence), meta: cy.vence, tipo: 'pago' };
  const desde = prev ? BB.limite(prev.cierre) : BB.limite(cy.cierre) - 30 * 864e5;
  return { desde, hasta: BB.limite(cy.cierre), meta: cy.cierre, tipo: 'cierre' };
};

dash.draw('hero-due', (el) => {
  const cy = BB.cy();
  if (!cy) { el.textContent = '—'; return; }
  const w = BB.ventana(cy);
  const dias = Math.ceil((w.hasta - BB.ahora()) / 864e5);
  const f = BB.mark(BB.el('span', null, (w.tipo === 'pago' ? 'Vence el ' : 'Cierra el ') + BB.dLarga(w.meta) + (w.tipo === 'pago' ? ', 10 p.m.' : '')), 'ciclos', w.tipo === 'pago' ? 'vence' : 'cierre', 'ciclo=' + BB.enc(cy.ciclo));
  const pend = dash.data('bbva');
  const sb = pend.status === 'ok' && pend.data && pend.data[0];
  const pagado = w.tipo === 'pago' && sb && sb.pendiente_pen <= 0.005 && sb.pendiente_usd <= 0.005;
  let chip;
  if (pagado) chip = BB.el('span', 'bb-chip is-ok', 'Pagado');
  else if (dias < 0) chip = BB.el('span', 'bb-chip ' + (w.tipo === 'pago' ? 'is-bad' : ''), w.tipo === 'pago' ? 'Venció' : 'Ya cerró');
  else if (dias === 0) chip = BB.el('span', 'bb-chip is-bad', 'Hoy');
  else chip = BB.el('span', 'bb-chip ' + (w.tipo === 'pago' && dias <= 5 ? 'is-bad' : w.tipo === 'pago' && dias <= 12 ? 'is-warn' : ''), 'Faltan ' + dias + (dias === 1 ? ' día' : ' días'));
  el.replaceChildren(f, chip);
});

dash.draw('hero-ring', (el) => {
  const cy = BB.cy();
  if (!cy) { el.textContent = ''; return; }
  const w = BB.ventana(cy);
  const now = BB.ahora();
  const dias = Math.max(0, Math.ceil((w.hasta - now) / 864e5));
  const frac = Math.min(1, Math.max(0, (now - w.desde) / (w.hasta - w.desde)));
  const S = el.clientWidth || 132; const R = S / 2; const sw = Math.max(7, S * 0.075);
  const svg = BB.svg('svg', { width: S, height: S, viewBox: [0, 0, S, S].join(' '), 'aria-hidden': 'true' });
  const arc = d3.arc().innerRadius(R - sw).outerRadius(R).startAngle(0).cornerRadius(sw / 2);
  const g = BB.svg('g', { transform: 'translate(' + R + ',' + R + ')' });
  const bg = BB.svg('path', { d: arc({ endAngle: Math.PI * 2 }) }); bg.style.fill = 'var(--cds-chart-grid, var(--color-border-line))';
  const fg = BB.svg('path', { d: arc({ endAngle: Math.PI * 2 * Math.max(0.02, frac) }) });
  fg.style.fill = w.tipo === 'pago' && dias <= 5 ? 'var(--color-bad)' : w.tipo === 'pago' && dias <= 12 ? 'var(--color-warn)' : BB.color('Casa');
  g.append(bg, fg); svg.append(g);
  const c = BB.el('div', 'bb-ring-c');
  c.append(BB.el('span', 'bb-ring-n', String(dias)), BB.el('span', 'bb-ring-l', (dias === 1 ? 'día ' : 'días ') + (w.tipo === 'pago' ? 'para pagar' : 'para el cierre')));
  el.replaceChildren(svg, c);
});

// ---- Avisos
dash.draw('alertas', (ul) => {
  const cy = BB.cy();
  const get = (id) => { const d = dash.data(id); return d.status === 'ok' && Array.isArray(d.data) ? d.data : null; };
  ul.replaceChildren();
  if (!cy) return;
  const item = (tipo, icon, partes, accion) => {
    const li = BB.el('li', 'bb-al is-' + tipo); li.append(BB.el('span', 'bb-al-i', icon));
    const t = BB.el('div'); partes.forEach((p) => t.append(typeof p === 'string' ? document.createTextNode(p) : p));
    if (accion) { const b = BB.el('button', 'bb-linkbtn', accion[0]); b.type = 'button'; b.addEventListener('click', accion[1]); t.append(document.createTextNode(' '), b); }
    li.append(t); ul.append(li);
  };
  const b = BB.el;
  const bbva = (get('bbva') || [])[0];
  if (cy.facturado && bbva && (bbva.pendiente_pen > 0.005 || bbva.pendiente_usd > 0.005)) {
    item('bad', '!', [b('b', null, 'Paga lo que falta, no solo el mínimo. '), 'Tienes el cobro automático del pago mínimo; si solo se cobra el mínimo pagarías intereses.']);
  }
  (get('por_devolver') || []).forEach((r) => item('bad', '↩', [b('b', null, 'Devuelve ' + (r.moneda === 'USD' ? BB.usd(r.monto) : BB.pen(r.monto)) + ' a ' + (r.a_quien === 'Hermana' ? 'tu hermana' : r.a_quien) + '. '), r.motivo + '. Ya está abonado a tu tarjeta, así que ese dinero ahora es tuyo en la tarjeta.']));
  if (cy.facturado && bbva && bbva.pendiente_usd > 0.005) item('warn', '$', [b('b', null, 'En dólares paga exacto ' + BB.usd(bbva.pendiente_usd) + '. '), 'Si pagas de más, el banco pasa el excedente a soles con su tipo de cambio, que no te conviene. No adelantes pagos: paga cada mes lo que corresponde.']);
  if (cy.facturado && bbva && bbva.favor_pen > 0.005) item('ok', '+', [b('b', null, 'En soles no tienes que pagar nada. '), 'Te queda ' + BB.pen(bbva.favor_pen) + ' a favor, que el banco descuenta de la próxima facturación' + (bbva.favor_fio_pen > 0.005 ? ': ' + BB.pen(bbva.favor_fio_pen) + ' son tu adelanto (lo que le devolviste a tu hermana) y el resto lo pagó la familia por compras de enero.' : '.')]);
  const pp = (get('por_procesar') || []).filter((r) => !r.procesado);
  if (pp.length) {
    const fm = (r) => (r.app_moneda === 'USD' ? BB.usd(r.app_monto) : BB.pen(r.app_monto));
    const lista = pp.map((r) => r.detalle + ' (' + BB.dm(r.fecha) + '): en la app ' + fm(r) + (r.registrado && r.registrado !== fm(r) ? ', registrado como ' + r.registrado : '')).join(' · ');
    item('warn', '⏳', [b('b', null, pp.length + (pp.length === 1 ? ' cargo pendiente de procesar. ' : ' cargos pendientes de procesar. ')), 'El monto puede cambiar: a veces salen en soles y luego pasan a dólares. Mándame la captura cuando se procesen. ' + lista]);
  }
  const pv = (get('por_verificar') || [])[0];
  if (pv && pv.n) {
    const m = [pv.pen ? BB.pen(pv.pen) : '', pv.usd ? BB.usd(pv.usd) : ''].filter(Boolean).join(' + ');
    item('warn', '★', [b('b', null, pv.n + (pv.n === 1 ? ' pago con puntos' : ' pagos con puntos') + ' por verificar '), '(' + m + ', ' + d3.format(',')(pv.puntos) + ' puntos). Revisa que figure en el estado de cuenta.'], ['Ver', () => BB.openTab('pagos')]);
  }
  const af = (get('a_favor_tot') || [])[0];
  if (af && af.n) {
    const m = [af.usd ? BB.usd(af.usd) : '', af.pen ? BB.pen(af.pen) : ''].filter(Boolean).join(' + ');
    item('warn', '↺', [b('b', null, 'Saldo a tu favor: ' + m + '. '), 'Réstalo de tu parte en el próximo estado de cuenta para no pagar doble.']);
  }
  const rt = (get('reemb_tot') || [])[0];
  if (rt && rt.sin_abonar > 0.005) item('warn', 'S/', [b('b', null, 'Te devolvieron ' + BB.pen(rt.sin_abonar) + ' '), 'que aún no abonas a la tarjeta.'], ['Ver quién', () => BB.verPersona('')]);
  if (rt && rt.sin_abonar_usd > 0.005) item('warn', '⇄', [b('b', null, BB.usd(rt.sin_abonar_usd) + ' se compensaron con tus pasajes y los de Rubén. '), 'Ese dinero no entró a la tarjeta: esa parte la cubren ustedes.'], ['Ver', () => BB.verPersona('Rosarela y Robert')]);
  const tot = get('totales') || [];
  const pa = tot.find((r) => r.grupo === 'Por asignar');
  if (pa && pa.n) item('warn', '?', [b('b', null, pa.n + (pa.n === 1 ? ' movimiento' : ' movimientos') + ' sin asignar '), '(' + BB.pen(pa.equiv) + '). Dime de quién son.'], ['Ver', () => BB.verMovs({ f_grupo: 'Por asignar' })]);
  const rb = (get('ruben') || [])[0];
  if (rb && rb.arrastre > 0.005) item('warn', '→', [b('b', null, 'Rubén: ' + BB.pen(rb.arrastre) + ' vienen de la facturación anterior. '), rb.nota]);
  if (!ul.children.length) item('ok', '✓', [b('b', null, 'Todo en orden. '), 'No hay pendientes especiales en esta facturación.']);
});

// ---- Avance de pago en cada tarjeta
dash.draw('avance', (el) => {
  const d = dash.data('avance');
  if (d.status !== 'ok' || !d.data) { el.replaceChildren(); return; }
  const r = d.data.find((x) => x.grupo === el.dataset.g);
  if (!r || !r.n) { el.replaceChildren(BB.el('span', 'bb-prog-t', 'Sin consumos')); return; }
  const bar = BB.el('span', 'bb-prog-bar'); const i = BB.el('i'); i.style.width = r.pct + '%'; bar.append(i);
  const t = BB.el('span', 'bb-prog-t');
  t.append(BB.mark(BB.el('span', null, r.pct + '%'), 'avance', 'pct', 'grupo=' + BB.enc(r.grupo)), document.createTextNode(' abonado · ' + r.n + (r.n === 1 ? ' consumo' : ' consumos')));
  el.replaceChildren(bar, t);
});

// ---- Gasto día a día
dash.draw('dias', (el) => {
  const d = dash.data('por_dia');
  BB.done(el, d.status);
  if (d.status === 'error') { el.replaceChildren(BB.el('p', 'bb-empty', 'No se pudo cargar el gasto por día.')); return; }
  if (d.status !== 'ok' || !d.data) { el.textContent = '—'; return; }
  const cy = BB.cy();
  if (!d.data.length || !cy) { el.replaceChildren(BB.el('p', 'bb-empty', 'Sin consumos con fecha en esta facturación.')); return; }
  const w0 = BB.ventana(cy);
  const ini = new Date(w0.desde + 864e5); const fin = cy.facturado ? new Date(BB.limite(cy.cierre)) : new Date(Math.min(BB.limite(cy.cierre), BB.ahora()));
  const iso = (t) => new Date(t).toISOString().slice(0, 10);
  const first = d.data[0].fecha < iso(ini) ? d.data[0].fecha : iso(ini);
  const lastData = d.data[d.data.length - 1].fecha; const last = lastData > iso(fin) ? lastData : iso(fin);
  const days = []; for (let t = BB.parse(first).getTime(); t <= BB.parse(last).getTime(); t += 864e5) days.push(iso(t));
  const by = d3.group(d.data, (r) => r.fecha);
  const W = Math.max(280, el.clientWidth || 600); const H = 220;
  const M = { t: 10, r: 8, b: 26, l: 8 };
  const totals = days.map((k) => d3.sum(by.get(k) || [], (r) => r.equiv)).sort((a, b) => b - a);
  // Un día muy grande (como el crucero) aplastaría los demás: se recorta y se rotula su total
  const cap = totals[1] > 0 && totals[0] > 3 * totals[1] ? totals[1] * 1.4 : null;
  const max = cap || totals[0] || 1;
  M.t = cap ? 22 : 10;
  const y = d3.scaleLinear().domain([0, max]).nice(4).range([H - M.b, M.t]);
  const yTop = y.domain()[1];
  const ticks = y.ticks(4);
  const svg = BB.svg('svg', { width: W, height: H, viewBox: [0, 0, W, H].join(' '), role: 'img', 'aria-label': 'Gasto por día de la facturación, apilado por grupo' });
  // margen izquierdo según la etiqueta más ancha
  const probe = BB.svg('text', {}); probe.textContent = 'S/ ' + d3.format(',')(ticks[ticks.length - 1]); svg.append(probe); el.replaceChildren(svg);
  M.l = Math.ceil((probe.getComputedTextLength() || 48) + 10); probe.remove();
  const x = d3.scaleBand().domain(days).range([M.l, W - M.r]).paddingInner(days.length > 40 ? 0.15 : 0.25);
  ticks.forEach((v) => {
    const ln = BB.svg('line', { x1: M.l, x2: W - M.r, y1: y(v), y2: y(v) }); ln.style.stroke = 'var(--cds-chart-grid, var(--color-border-line))'; svg.append(ln);
    const tx = BB.svg('text', { x: M.l - 6, y: y(v) + 4, 'text-anchor': 'end' }); tx.textContent = (v ? 'S/ ' : '') + d3.format(',')(v); svg.append(tx);
  });
  const every = Math.max(1, Math.ceil(days.length / Math.max(2, Math.floor((W - M.l) / 52))));
  days.forEach((k, i) => { if (i % every) return; const tx = BB.svg('text', { x: x(k) + x.bandwidth() / 2, y: H - 8, 'text-anchor': 'middle' }); tx.textContent = BB.dm(k); svg.append(tx); });
  const tip = BB.tip(el);
  const anim = !BB.diasDrawn && window.matchMedia && window.matchMedia('(prefers-reduced-motion: no-preference)').matches;
  days.forEach((k) => {
    const rows = (by.get(k) || []).slice().sort((a, b) => BB.GRUPOS.indexOf(a.grupo) - BB.GRUPOS.indexOf(b.grupo));
    const g = BB.svg('g', { class: 'bb-col', tabindex: rows.length ? '0' : '-1' });
    g.append(BB.svg('rect', { class: 'hit', x: x(k) - 1, y: M.t, width: x.bandwidth() + 2, height: H - M.b - M.t, rx: 3 }));
    let acc = 0;
    const dayTot = d3.sum(rows, (r) => r.equiv); const k2 = cap && dayTot > yTop ? yTop / dayTot : 1;
    rows.forEach((r) => {
      const y1 = y((acc + r.equiv) * k2); const h = y(acc * k2) - y1; acc += r.equiv;
      const rc = BB.svg('rect', { x: x(k), y: y1, width: x.bandwidth(), height: Math.max(0.5, h - (h > 2 ? 1 : 0)), rx: Math.min(3, x.bandwidth() / 3) });
      rc.style.fill = BB.color(r.grupo); rc.style.opacity = BB.hl && BB.hl !== r.grupo ? '0.2' : '1';
      if (anim) { rc.style.transformOrigin = 'center ' + (H - M.b) + 'px'; rc.style.transform = 'scaleY(0)'; rc.style.transition = 'transform var(--cds-dur-slow, .4s) var(--cds-ease-out, ease)'; requestAnimationFrame(() => requestAnimationFrame(() => { rc.style.transform = 'scaleY(1)'; })); }
      g.append(rc);
    });
    if (k2 < 1) {
      const cx = x(k) + x.bandwidth() / 2; const yb = y(yTop * 0.82);
      const brk = BB.svg('path', { d: 'M' + (x(k) - 3) + ',' + (yb + 3) + 'l' + (x.bandwidth() + 6) + ',-6', 'stroke-width': 4 }); brk.style.stroke = 'var(--color-panel)'; g.append(brk);
      const lb = BB.svg('text', { x: cx, y: M.t - 8, 'text-anchor': 'middle' }); lb.textContent = 'S/ ' + d3.format(',.0f')(dayTot); lb.style.fontWeight = '600'; lb.style.fill = 'var(--color-fg)'; g.append(lb);
    }
    if (!rows.length) { svg.append(g); return; }
    const show = (e) => {
      const nodes = [BB.el('b', null, BB.dLarga(k))];
      rows.forEach((r) => nodes.push(BB.ttRow(BB.color(r.grupo), r.grupo, BB.pen(r.equiv))));
      if (rows.length > 1) nodes.push(BB.ttRow(null, 'Total', BB.pen(acc)));
      tip.show(nodes); if (e) tip.move(e);
    };
    g.addEventListener('pointerenter', show); g.addEventListener('pointermove', (e) => tip.move(e)); g.addEventListener('pointerleave', () => tip.hide());
    g.addEventListener('focus', () => show()); g.addEventListener('blur', () => tip.hide());
    g.addEventListener('click', () => BB.verMovs({ f_fecha: k }));
    g.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); BB.verMovs({ f_fecha: k }); } });
    svg.append(g);
  });
  BB.diasDrawn = true;
});

// ---- Cuánto pone cada uno
dash.draw('reparto-nota', (el) => {
  const cy = BB.cy();
  el.textContent = !cy ? '' : cy.facturado
    ? 'Reparto de lo que falta pagar del estado de cuenta. Cada moneda se paga en su moneda.'
    : 'Estimación con lo registrado hasta hoy. El monto real llega con el estado de cuenta del ' + BB.dLarga(cy.cierre) + '.';
});

dash.draw('pagadores', (el) => {
  const d = dash.data('reparto');
  if (d.status === 'error') { el.replaceChildren(BB.el('p', 'bb-empty', 'No se pudo calcular el reparto.')); return; }
  if (d.status !== 'ok') { el.textContent = '—'; return; }
  if (!d.data || !d.data.length) { el.replaceChildren(BB.el('p', 'bb-empty', 'No queda nada por pagar en esta facturación.')); return; }
  const cy = BB.cy(); const tc = Number(cy && cy.tc_ref) || 3.5;
  const eq = (r) => Math.max(0, r.pen) + Math.max(0, r.usd) * tc;
  const shares = d.data.filter((r) => !['Total', 'Subtotal', 'Adelanto', 'Favor'].includes(r.rol));
  const sub = d.data.find((r) => r.rol === 'Subtotal') || d.data.find((r) => r.rol === 'Total');
  const T = sub ? eq(sub) : d3.sum(shares, eq);
  const gOf = (r) => r.rol === 'Casa' ? 'Casa' : r.rol === 'Tú' ? 'Fiorela' : r.rol === 'Préstamo' ? 'Préstamos' : r.rol === 'Por asignar' ? 'Por asignar' : '';
  el.replaceChildren(...d.data.map((r) => {
    const tot = ['Total', 'Subtotal', 'Adelanto', 'Favor'].includes(r.rol);
    const row = BB.el('div', 'bb-payer' + (r.rol === 'Total' ? ' is-total' : '') + (r.rol === 'Subtotal' ? ' is-sub' : '') + (r.rol === 'Adelanto' || r.rol === 'Favor' ? ' is-adel' : '') + (r.rol === 'Pagado' ? ' is-paid' : ''));
    const g = r.rol === 'Pagado' ? 'Préstamos' : gOf(r); if (g) row.dataset.g = g;
    const av = BB.el('span', 'bb-av', r.rol === 'Total' ? '=' : r.rol === 'Subtotal' ? 'Σ' : r.rol === 'Adelanto' ? '−' : r.rol === 'Favor' ? '+' : r.rol === 'Por asignar' ? '?' : BB.initials(r.quien));
    if (tot) av.style.background = r.rol === 'Adelanto' || r.rol === 'Favor' ? 'var(--color-ok)' : 'var(--color-fg)';
    const mid = BB.el('div'); const nm = BB.el('div', 'bb-payer-n', r.quien); if (r.rol === 'Pagado') nm.append(document.createTextNode(' '), BB.el('span', 'bb-chip is-ok', 'Pagado'));
    mid.append(nm, BB.el('div', 'bb-payer-s', r.nota));
    const v = BB.el('div', 'bb-payer-v');
    const w = 'quien=' + BB.enc(r.quien);
    const sg = (x, f) => (x < 0 ? '− ' : '') + f(Math.abs(x));
    if (Math.abs(r.pen) > 0.005 || !Math.abs(r.usd)) v.append(BB.mark(BB.el('span', null, sg(r.pen, BB.pen)), 'reparto', 'pen', w));
    if (Math.abs(r.usd) > 0.005) v.append(BB.mark(BB.el('span', null, sg(r.usd, BB.usd)), 'reparto', 'usd', w));
    row.append(av, mid, v);
    if (!tot) { const bar = BB.el('div', 'bb-payer-bar'); const i = BB.el('i'); i.style.width = (T ? Math.min(100, (eq(r) / T) * 100) : 0) + '%'; bar.append(i); row.append(bar); }
    return row;
  }));
});

// ---- Tu familia te debe
dash.draw('deudores', (el) => {
  const d = dash.data('deudas');
  if (d.status === 'error') { el.replaceChildren(BB.el('p', 'bb-empty', 'No se pudieron cargar las deudas.')); return; }
  if (d.status !== 'ok') { el.textContent = '—'; return; }
  if (!d.data || !d.data.length) { el.replaceChildren(BB.el('p', 'bb-empty', 'Nadie te debe nada. ¡Todo cobrado!')); return; }
  el.replaceChildren(...d.data.map((r) => {
    const b = BB.el('button', 'bb-debtor'); b.type = 'button';
    const mid = BB.el('div'); mid.append(BB.el('div', 'bb-payer-n', r.persona));
    const s = r.n ? r.n + (r.n === 1 ? ' compra pendiente' : ' compras pendientes') : 'Ya te pagó';
    mid.append(BB.el('div', 'bb-debtor-s', s + (r.sin_abonar_pen > 0.005 ? ' · ' + BB.pen(r.sin_abonar_pen) + ' cobrados sin abonar a la tarjeta' : '')));
    const v = BB.el('div', 'bb-debtor-v'); const w = 'persona=' + BB.enc(r.persona);
    if (r.usd > 0.005) v.append(BB.mark(BB.el('span', null, BB.usd(r.usd)), 'deudas', 'usd', w));
    if (r.pen > 0.005) v.append(BB.mark(BB.el('span', null, BB.pen(r.pen)), 'deudas', 'pen', w));
    if (!(r.usd > 0.005) && !(r.pen > 0.005)) v.append(BB.el('span', 'bb-chip is-ok', 'Pagado'));
    b.append(BB.el('span', 'bb-av', BB.initials(r.persona)), mid, v);
    b.setAttribute('aria-label', 'Ver lo que debe ' + r.persona);
    b.addEventListener('click', () => BB.verPersona(r.persona));
    return b;
  }));
});

// ---- Movimientos: grupo, filtros y tabla
BB.movsFiltrados = (data, sin) => {
  const p = dash.params(); const q = String(p.f_q || '').toLowerCase();
  return data.filter((r) => r.ciclo === p.ciclo
    && (sin === 'grupo' || !p.f_grupo || r.grupo === p.f_grupo) && (!p.f_cat || r.categoria === p.f_cat)
    && (!p.f_mon || r.moneda === p.f_mon) && (!p.f_estado || r.estado === p.f_estado)
    && (!p.f_com || r.comercio === p.f_com) && (!p.f_abon || r.abonado === p.f_abon)
    && (!p.f_fecha || r.fecha === p.f_fecha)
    && (!q || [r.comercio, r.detalle, r.nota, r.persona, r.categoria].join(' ').toLowerCase().includes(q)));
};

dash.draw('seg-grupo', (el) => {
  const d = dash.data('movimientos');
  if (d.status !== 'ok') { el.replaceChildren(); return; }
  const rs = BB.movsFiltrados(d.data, 'grupo'); const cur = dash.params().f_grupo || '';
  const mk = (val, label) => {
    const b = BB.el('button', 'bb-segb' + (cur === val ? ' is-on' : '')); b.type = 'button'; b.setAttribute('aria-pressed', cur === val ? 'true' : 'false');
    if (val) { const dot = BB.el('i', 'bb-dot'); dot.dataset.g = val; b.append(dot); }
    b.append(document.createTextNode(label + ' '), BB.el('small', null, String(val ? rs.filter((r) => r.grupo === val).length : rs.length)));
    b.addEventListener('click', () => dash.setParams({ f_grupo: val }));
    return b;
  };
  el.replaceChildren(mk('', 'Todos'), ...BB.GRUPOS.map((g) => mk(g, g)));
});

dash.draw('colfilter', (sel) => {
  const d = dash.data('movimientos');
  const col = sel.dataset.col; const pk = BB.COLPARAM[col]; const p = dash.params();
  const vals = d.status === 'ok' ? [...new Set(d.data.filter((r) => r.ciclo === p.ciclo).map((r) => r[col]).filter((v) => v != null && v !== ''))].sort((a, b) => String(a).localeCompare(String(b), 'es')) : [];
  const cur = p[pk] || '';
  if (cur && !vals.includes(cur)) vals.unshift(cur);
  const label = { categoria: 'Todas las categorías', moneda: 'Soles y dólares' }[col] || 'Todos';
  const name = (v) => (col === 'moneda' ? ({ PEN: 'Solo soles', USD: 'Solo dólares' }[v] || v) : v);
  sel.replaceChildren(new Option(label, ''), ...vals.map((v) => new Option(name(v), v)));
  sel.value = cur;
  sel.classList.toggle('is-set', !!cur);
  sel.onchange = () => dash.setParams({ [pk]: sel.value });
});

dash.draw('filtros-activos', (el) => {
  const p = dash.params(); const chips = [];
  const mk = (txt, clear) => { const b = BB.el('button', 'bb-chip is-warn', txt + '  ×'); b.type = 'button'; b.setAttribute('aria-label', 'Quitar filtro ' + txt); b.addEventListener('click', clear); chips.push(b); };
  if (p.f_fecha) mk('Día ' + BB.dLarga(p.f_fecha), () => dash.setParams({ f_fecha: '' }));
  if (p.f_com) mk(p.f_com, () => dash.setParams({ f_com: '' }));
  if (p.f_estado) mk(p.f_estado, () => dash.setParams({ f_estado: '' }));
  if (p.f_q) mk('“' + p.f_q + '”', () => { dash.setParams({ f_q: '' }); document.querySelectorAll('#bb-buscar').forEach((i) => { i.value = ''; }); });
  el.replaceChildren(...chips);
});

dash.draw('tabla', (tb) => {
  const d = dash.data('movimientos');
  tb.replaceChildren();
  if (d.status === 'error') return BB.msgRow(tb, 6, 'No se pudieron cargar los movimientos.');
  if (d.status !== 'ok') return BB.msgRow(tb, 6, 'Cargando…');
  const rows = BB.movsFiltrados(d.data);
  const k = BB.sort.key, dir = BB.sort.dir;
  rows.sort((a, b) => {
    const va = k === 'neto' ? Number(a.neto) : (a.fecha || '9999'); const vb = k === 'neto' ? Number(b.neto) : (b.fecha || '9999');
    return (va < vb ? -1 : va > vb ? 1 : (a.id < b.id ? -1 : 1)) * dir;
  });
  if (!rows.length) return BB.msgRow(tb, 6, 'No hay movimientos con estos filtros.');
  rows.forEach((r) => {
    const tr = BB.el('tr', 'bb-row' + (BB.open.has(r.id) ? ' is-open' : '')); tr.dataset.key = r.id; tr.tabIndex = 0;
    tr.setAttribute('aria-expanded', BB.open.has(r.id) ? 'true' : 'false');
    const td = (cls) => { const c = BB.el('td', cls); tr.append(c); return c; };
    td('nw').textContent = r.fecha ? BB.dm(r.fecha) : '—';
    const c2 = td(); c2.append(BB.el('span', 'bb-cm', r.comercio), BB.el('span', 'bb-cd', r.detalle + (r.persona ? ' · ' + r.persona : '')));
    if (r.procesado === false) c2.append(BB.el('span', 'bb-chip is-warn bb-proc', 'Pendiente de procesar'));
    const g = td('nw'); const pill = BB.el('span', 'bb-pill'); pill.dataset.g = r.grupo; pill.append(BB.el('i', 'bb-dot'), document.createTextNode(r.grupo)); g.append(pill);
    td('sm bb-hide-s').textContent = r.categoria;
    const m = td('n'); m.append(BB.el('span', 'bb-cur', r.moneda === 'USD' ? 'US$' : 'S/'), document.createTextNode(BB.n2(r.neto)));
    const st = td('nw'); st.append(BB.el('span', 'bb-st ' + (r.abonado === 'Pendiente' ? 'is-warn' : r.abonado === 'Con puntos' ? 'is-pts' : 'is-ok'), r.abonado));
    const toggle = () => { if (BB.open.has(r.id)) BB.open.delete(r.id); else BB.open.add(r.id); dash.draw('tabla'); };
    tr.addEventListener('click', toggle);
    tr.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); toggle(); } });
    tb.append(tr);
    if (BB.open.has(r.id)) {
      const xr = BB.el('tr', 'bb-xrow'); const xc = BB.el('td'); xc.colSpan = 6;
      const dl = BB.el('dl', 'bb-x');
      const add = (k2, v) => { if (v == null || v === '') return; const w = BB.el('div'); w.append(BB.el('dt', null, k2), BB.el('dd', null, v)); dl.append(w); };
      add('Nota', r.nota); add('Cómo se pagó', r.pago_ref || (r.abonado === 'Pendiente' ? 'Aún no se abona a la tarjeta' : ''));
      add('Categoría', r.categoria); add('Estado en el banco', r.estado);
      if (Number(r.puntos)) add('Pagado con puntos', BB.n2(r.puntos) + (r.moneda === 'USD' ? ' US$' : ' S/'));
      add('Cargo original', (r.moneda === 'USD' ? BB.usd(r.cargo) : BB.pen(r.cargo)));
      add('Fecha', r.fecha ? BB.dLarga(r.fecha) : 'Sin fecha');
      xc.append(dl); xr.append(xc); tb.append(xr);
    }
  });
});

// ---- Dona por categoría
dash.draw('donut', (el) => {
  const d = dash.data('cat_tot');
  BB.done(el, d.status);
  if (d.status === 'error') { el.replaceChildren(BB.el('p', 'bb-empty', 'No se pudo cargar el gráfico.')); return; }
  if (d.status !== 'ok' || !d.data) { el.textContent = '—'; return; }
  el.replaceChildren(); el.classList.remove('is-hl');
  if (!d.data.length) { el.append(BB.el('p', 'bb-empty', 'Sin consumos para este grupo en esta facturación.')); return; }
  const pal = dash.colors.length ? dash.colors : ['var(--color-fg)'];
  const MAXN = Math.min(pal.length, 7);
  const rows = d.data.slice(0, MAXN).map((r, i) => ({ categoria: r.categoria, equiv: r.equiv, pct: r.pct, color: pal[i % pal.length] }));
  const rest = d.data.slice(MAXN);
  if (rest.length) rows.push({ categoria: 'Otras (' + rest.length + ')', equiv: d3.sum(rest, (r) => r.equiv), pct: Math.round(d3.sum(rest, (r) => r.pct) * 10) / 10, color: 'var(--cds-chart-muted)', otras: true });
  const size = Math.max(170, Math.min(230, (el.clientWidth || 300) - 20));
  const R = size / 2, r0 = R * 0.62;
  const svg = BB.svg('svg', { width: size, height: size, viewBox: [-R, -R, size, size].join(' '), role: 'img', 'aria-label': 'Dona por categoría' });
  const pie = d3.pie().sort(null).value((r) => r.equiv).padAngle(0.012);
  const arc = d3.arc().innerRadius(r0).outerRadius(R - 4).cornerRadius(3);
  const arcH = d3.arc().innerRadius(r0).outerRadius(R).cornerRadius(3);
  const total = d3.sum(d.data, (r) => r.equiv);
  const t1 = BB.svg('text', { 'text-anchor': 'middle', y: -6 }); t1.style.fontSize = '12px'; t1.style.fill = 'var(--color-fg-muted)';
  const t2 = BB.svg('text', { 'text-anchor': 'middle', y: 16 }); t2.style.fontSize = '17px'; t2.style.fill = 'var(--color-fg)'; t2.style.fontVariantNumeric = 'tabular-nums'; t2.style.fontFamily = 'var(--font-anthropic-serif)';
  const centro = (r) => { t1.textContent = r ? (r.categoria.length > 22 ? r.categoria.slice(0, 21) + '…' : r.categoria) + ' · ' + r.pct + '%' : (dash.params().g_cat || 'Todos los grupos'); t2.textContent = BB.pen(r ? r.equiv : total); };
  centro(null);
  const ver = (r) => { if (!r.otras) BB.verMovs({ f_cat: r.categoria, f_grupo: dash.params().g_cat || '' }); };
  const paths = []; const items = [];
  const hl = (i) => {
    el.classList.toggle('is-hl', i != null);
    paths.forEach((p, j) => { p.classList.toggle('is-hl', j === i); p.setAttribute('d', (j === i ? arcH : arc)(p.__a)); });
    items.forEach((b, j) => b.classList.toggle('is-hl', j === i));
    centro(i == null ? null : rows[i]);
  };
  pie(rows).forEach((a, i) => {
    const path = BB.svg('path', { d: arc(a), tabindex: '-1' }); path.__a = a; path.style.fill = a.data.color;
    path.addEventListener('pointerenter', () => hl(i)); path.addEventListener('pointerleave', () => hl(null));
    path.addEventListener('click', () => ver(a.data));
    svg.append(path); paths.push(path);
  });
  svg.append(t1, t2);
  const lg = BB.el('div', 'bb-dl');
  rows.forEach((r, i) => {
    const b = BB.el('button'); b.type = 'button';
    const sw = BB.el('i', 'bb-dot'); sw.style.background = r.color;
    b.append(sw, BB.el('span', null, r.categoria), BB.el('span', 'v', BB.pen(r.equiv)), BB.el('span', 'p', r.pct + '%'));
    b.addEventListener('pointerenter', () => hl(i)); b.addEventListener('pointerleave', () => hl(null));
    b.addEventListener('focus', () => hl(i)); b.addEventListener('blur', () => hl(null));
    b.addEventListener('click', () => ver(r));
    lg.append(b); items.push(b);
  });
  el.append(svg, lg);
});

// ---- Barras por categoría
dash.draw('cats', (el) => {
  const d = dash.data('cat_sel'); const t = dash.data('cat_tot');
  BB.done(el, d.status);
  if (d.status === 'error' || t.status === 'error') { el.replaceChildren(BB.el('p', 'bb-empty', 'No se pudo cargar el gasto por categoría.')); return; }
  if (d.status !== 'ok' || t.status !== 'ok' || !d.data || !t.data) { el.textContent = '—'; return; }
  el.replaceChildren();
  if (!t.data.length) { el.append(BB.el('p', 'bb-empty', 'Sin consumos para este grupo en esta facturación.')); return; }
  const max = d3.max(t.data, (c) => c.equiv) || 1;
  const tip = BB.tip(el);
  t.data.forEach((c) => {
    const row = BB.el('div', 'bb-cr');
    row.addEventListener('click', () => BB.verMovs({ f_cat: c.categoria, f_grupo: dash.params().g_cat || '' }));
    const h = BB.el('div', 'bb-cr-h'); h.append(BB.el('span', null, c.categoria), BB.el('span', null, BB.pen(c.equiv)));
    const bar = BB.el('div', 'bb-cr-bar');
    const segs = d.data.filter((s) => s.categoria === c.categoria).sort((a, b) => BB.GRUPOS.indexOf(a.grupo) - BB.GRUPOS.indexOf(b.grupo));
    segs.forEach((s) => { const seg = BB.el('div'); seg.style.width = ((s.equiv / max) * 100) + '%'; seg.style.background = BB.color(s.grupo); bar.append(seg); });
    row.addEventListener('pointerenter', (e) => { tip.show([BB.el('b', null, c.categoria), ...segs.map((s) => BB.ttRow(BB.color(s.grupo), s.grupo, BB.pen(s.equiv)))]); tip.move(e); });
    row.addEventListener('pointermove', (e) => tip.move(e)); row.addEventListener('pointerleave', () => tip.hide());
    row.append(h, bar); el.append(row);
  });
});

// ---- Pagos con puntos
dash.draw('puntos', (el) => {
  const d = dash.data('abonos');
  if (d.status === 'error') { el.replaceChildren(BB.el('p', 'bb-empty', 'No se pudieron cargar los pagos.')); return; }
  if (d.status !== 'ok') { el.textContent = '—'; return; }
  const rows = d.data.filter((a) => a.momento === 'Pago con puntos').sort((a, b) => (a.fecha < b.fecha ? 1 : -1));
  if (!rows.length) { el.replaceChildren(BB.el('p', 'bb-empty', 'Aún no hay pagos con puntos.')); return; }
  el.replaceChildren(...rows.map((a) => {
    const ok = a.confirmacion === 'Confirmado';
    const c = BB.el('div', 'bb-pt' + (ok ? '' : ' is-warn'));
    const h = BB.el('div', 'bb-pt-h'); h.append(BB.el('span', 'bb-pt-s', BB.dLarga(a.fecha) + (a.hora ? ', ' + a.hora : '')), BB.el('span', 'bb-chip ' + (ok ? 'is-ok' : 'is-warn'), ok ? 'Confirmado' : 'Por verificar'));
    const v = BB.mark(BB.el('span', 'bb-pt-v', a.moneda === 'USD' ? BB.usd(a.monto) : BB.pen(a.monto)), 'abonos', 'monto', 'id=' + BB.enc(a.id));
    c.append(h, v, BB.el('span', null, a.motivo.replace(/^Puntos BBVA: /, '')), BB.el('span', 'bb-pt-s', (a.puntos ? d3.format(',')(a.puntos) + ' puntos · ' : '') + a.documento));
    return c;
  }));
});

dash.draw('tabla-abonos', (tb) => {
  const d = dash.data('abonos');
  tb.replaceChildren();
  if (d.status === 'error') return BB.msgRow(tb, 7, 'No se pudieron cargar los pagos.');
  if (d.status !== 'ok') return BB.msgRow(tb, 7, 'Cargando…');
  const rows = d.data.filter((r) => r.ciclo === dash.params().ciclo);
  if (!rows.length) return BB.msgRow(tb, 7, 'Aún no hay pagos para esta facturación.');
  rows.forEach((r) => {
    const tr = BB.el('tr'); tr.dataset.key = r.id;
    const td = (txt, cls) => { const c = BB.el('td', cls, txt == null ? '' : txt); tr.append(c); return c; };
    td(BB.dm(r.fecha) + (r.hora ? ' · ' + r.hora : ''), 'nw'); td(r.moneda === 'USD' ? 'US$' : 'S/', 'sm'); td(BB.n2(r.monto), 'n'); td(r.motivo); td(r.documento, 'sm bb-hide-s');
    const c = td('', 'nw'); c.append(BB.el('span', 'bb-st ' + (r.confirmacion === 'Confirmado' ? 'is-ok' : 'is-warn'), r.confirmacion));
    td(r.notas, 'sm bb-hide-s');
    tb.append(tr);
  });
});

// ---- Familia
BB.prestFiltrados = (data) => { const p = dash.params().f_persona; return data.filter((r) => !p || r.persona === p); };

dash.draw('seg-persona', (el) => {
  const d = dash.data('prestamos');
  if (d.status !== 'ok') { el.replaceChildren(); return; }
  const cur = dash.params().f_persona || '';
  const pend = (p) => d.data.filter((r) => r.persona === p && (Number(r.por_cobrar) > 0.005 || Number(r.sin_abonar) > 0.005)).length;
  const personas = [...new Set(d.data.map((r) => r.persona))].sort((a, b) => pend(b) - pend(a) || a.localeCompare(b, 'es'));
  const mk = (val, label, n) => {
    const b = BB.el('button', 'bb-segb' + (cur === val ? ' is-on' : '')); b.type = 'button'; b.setAttribute('aria-pressed', cur === val ? 'true' : 'false');
    b.append(document.createTextNode(label + (n != null ? ' ' : '')));
    if (n != null) b.append(BB.el('small', null, n ? String(n) : '✓'));
    b.addEventListener('click', () => dash.setParams({ f_persona: val }));
    return b;
  };
  el.replaceChildren(mk('', 'Todas'), ...personas.map((p) => mk(p, p, pend(p))));
});

dash.draw('prestamos-lista', (el) => {
  const d = dash.data('prestamos');
  if (d.status === 'error') { el.replaceChildren(BB.el('p', 'bb-empty', 'No se pudieron cargar los préstamos.')); return; }
  if (d.status !== 'ok') { el.textContent = '—'; return; }
  const rows = BB.prestFiltrados(d.data).slice().sort((a, b) => {
    const pa = Number(a.por_cobrar) > 0.005 ? 0 : Number(a.sin_abonar) > 0.005 ? 1 : 2; const pb = Number(b.por_cobrar) > 0.005 ? 0 : Number(b.sin_abonar) > 0.005 ? 1 : 2;
    return pa - pb || (a.id < b.id ? 1 : -1);
  });
  if (!rows.length) { el.replaceChildren(BB.el('p', 'bb-empty', 'Sin préstamos para esta persona.')); return; }
  el.replaceChildren(...rows.map((r) => {
    const usd = r.moneda === 'USD'; const f = usd ? BB.usd : BB.pen;
    const pc = Number(r.por_cobrar); const sa = Number(r.sin_abonar); const pr = Number(r.prestado) || 0;
    const estado = pc > 0.005 ? (Number(r.cobrado) > 0.005 ? ['Parcial', 'is-warn'] : ['Pendiente', 'is-warn']) : sa > 0.005 ? ['Cobrado, falta abonar', 'is-warn'] : ['Pagado', 'is-ok'];
    const c = BB.el('div', 'bb-loan' + (estado[0] === 'Pagado' ? ' is-done' : ''));
    const h = BB.el('div', 'bb-loan-h'); const left = BB.el('div');
    left.append(BB.el('div', 'bb-loan-p', r.persona + ' · ' + r.fecha_ref), BB.el('div', 'bb-loan-c', r.compra));
    h.append(left, BB.el('span', 'bb-chip ' + estado[1], estado[0]));
    const w = 'id=' + BB.enc(r.id);
    const v = BB.mark(BB.el('span', 'bb-loan-v', f(pc > 0.005 ? pc : pr)), 'prestamos', pc > 0.005 ? 'por_cobrar' : 'prestado', w);
    const bar = BB.el('span', 'bb-prog-bar'); const i = BB.el('i'); i.style.width = (pr ? Math.min(100, (Number(r.cobrado) / pr) * 100) : 0) + '%'; bar.append(i);
    const s = BB.el('span', 'bb-loan-s', (pc > 0.005 ? 'Falta cobrar de ' + f(pr) : 'Prestado ' + f(pr)) + (Number(r.cobrado) > 0.005 ? ' · devuelto ' + f(r.cobrado) : '') + (sa > 0.005 ? ' · sin abonar a la tarjeta ' + f(sa) : ''));
    c.append(h, v, bar, s);
    if (r.observaciones) c.append(BB.el('span', 'bb-loan-s', r.observaciones));
    return c;
  }));
});

dash.draw('tabla-reembolsos', (tb) => {
  const d = dash.data('prestamos');
  tb.replaceChildren();
  if (d.status === 'error') return BB.msgRow(tb, 9, 'No se pudieron cargar los reembolsos.');
  if (d.status !== 'ok') return BB.msgRow(tb, 9, 'Cargando…');
  BB.prestFiltrados(d.data).forEach((r) => {
    const tr = BB.el('tr'); tr.dataset.key = r.id;
    const td = (txt, cls) => tr.append(BB.el('td', cls, txt == null ? '' : txt));
    td(r.fecha_ref, 'nw'); td(r.persona, 'nw'); td(r.compra); td(r.moneda === 'USD' ? 'US$' : 'S/', 'sm');
    td(BB.n2(r.prestado), 'n'); td(BB.n2(r.cobrado), 'n'); td(BB.n2(r.por_cobrar), 'n'); td(BB.n2(r.sin_abonar), 'n'); td(r.observaciones, 'sm');
    tb.append(tr);
  });
});

// ---- Casa del mes
BB.cm = () => { const d = dash.data('casa_mes'); return d.status === 'ok' && Array.isArray(d.data) ? d.data[0] || null : null; };

dash.draw('cm-campo', (el) => {
  const d = dash.data('casa_mes'); BB.done(el, d.status);
  const r = BB.cm();
  if (!r) { el.textContent = '—'; return; }
  let k = el.dataset.campo; let v = r[k];
  if (k === 'saldo_abs') { k = r.saldo_soles < 0 ? 'falta_soles' : 'sobra_soles'; v = r[k]; }
  if (k === 'nombre') { el.textContent = String(v); return; }
  const txt = el.dataset.fmt === 'usd' ? BB.usd(v) : el.dataset.fmt === 'pen' ? BB.pen(v) : String(v);
  el.replaceChildren(BB.mark(BB.el('span', null, txt), 'casa_mes', k, 'mes=' + BB.enc(r.mes)));
});

dash.draw('cm-lsol', (el) => { const r = BB.cm(); el.textContent = !r ? 'Soles' : r.saldo_soles < 0 ? 'Faltan en soles' : 'Sobran en soles'; });

dash.draw('cm-titulo', (el) => {
  const r = BB.cm();
  const falta = !!r && (r.saldo_soles < 0 || r.ref_falta > 0.005);
  el.textContent = !r ? 'Casa del mes' : (falta ? 'Hay que pedirle un adicional a Rubén' : 'El depósito alcanza') + (r.estimado ? ' (estimado)' : '');
  const card = el.closest('.bb-cm-ask'); if (card) card.classList.toggle('is-ok', !!r && !falta);
});

dash.draw('cm-estado', (el) => {
  const r = BB.cm();
  if (!r) { el.textContent = 'Este mes aún no tiene control'; el.className = 'bb-chip'; return; }
  el.textContent = r.base_recibido ? 'Depósito base recibido' : 'Depósito base por confirmar';
  el.className = 'bb-chip ' + (r.base_recibido ? 'is-ok' : 'is-warn');
});

dash.draw('cm-explica', (el) => {
  const r = BB.cm();
  if (!r) { el.textContent = 'No hay control de casa para esta facturación. Empieza en enero 2027.'; return; }
  let t = 'Soles: depósito ' + BB.pen(r.base) + ' − servicios ' + BB.pen(r.servicios) + (r.n_servicios ? '' : ' (aún sin registrar)') + ' − tarjeta casa ' + BB.pen(r.tarjeta_pen) + '. Dólares: ' + BB.usd(r.tarjeta_usd) + ' de la tarjeta, que se pagan en dólares.';
  if (r.tarjeta_usd > 0.005) t += r.ref_falta > 0.005
    ? ' Si compras esos dólares con los soles que sobran, faltarían aprox. ' + BB.pen(r.ref_falta) + ' (tipo de cambio de referencia ' + r.tc.toFixed(2) + '; el real puede variar).'
    : ' Los soles que sobran alcanzarían para comprar esos dólares (tipo de cambio de referencia ' + r.tc.toFixed(2) + ').';
  if (r.estimado) t += ' Es un estimado: el monto real llega con el estado de cuenta.';
  el.textContent = t;
});

dash.draw('cm-flujo', (el) => {
  const r = BB.cm();
  if (!r) { el.replaceChildren(BB.el('p', 'bb-empty', 'Sin control para esta facturación.')); return; }
  const steps = [
    { k: 'Depósito base', v: r.base, tipo: 'in' },
    { k: 'Servicios', v: -r.servicios, tipo: 'out' },
    { k: 'Tarjeta en soles', v: -r.tarjeta_pen, tipo: 'out' },
  ];
  const fin = r.saldo_soles;
  const W = Math.max(280, el.clientWidth || 500); const H = 230; const M = { t: 24, r: 8, b: 34, l: 8 };
  let acc = 0; const bars = steps.map((s) => { const y0 = acc; acc += s.v; return Object.assign({}, s, { y0, y1: acc }); });
  bars.push({ k: fin < 0 ? 'Faltan' : 'Sobran', v: fin, y0: 0, y1: fin, tipo: fin < 0 ? 'bad' : 'ok' });
  const lo = Math.min(0, d3.min(bars, (b) => Math.min(b.y0, b.y1))); const hi = Math.max(0, d3.max(bars, (b) => Math.max(b.y0, b.y1)));
  const y = d3.scaleLinear().domain([lo, hi]).nice(4).range([H - M.b, M.t]);
  const x = d3.scaleBand().domain(bars.map((b) => b.k)).range([M.l, W - M.r]).padding(0.3);
  const svg = BB.svg('svg', { width: W, height: H, viewBox: [0, 0, W, H].join(' '), role: 'img', 'aria-label': 'Cascada en soles del depósito de la casa' });
  const z = BB.svg('line', { x1: M.l, x2: W - M.r, y1: y(0), y2: y(0) }); z.style.stroke = 'var(--cds-chart-axis, var(--color-border-line))'; svg.append(z);
  const col = { in: BB.color('Casa'), out: 'var(--cds-chart-muted)', bad: 'var(--color-bad)', ok: 'var(--color-ok)' };
  bars.forEach((b, i) => {
    const top = y(Math.max(b.y0, b.y1)); const h = Math.max(1, Math.abs(y(b.y0) - y(b.y1)));
    const rc = BB.svg('rect', { x: x(b.k), y: top, width: x.bandwidth(), height: h, rx: 4 }); rc.style.fill = col[b.tipo]; svg.append(rc);
    if (i < steps.length) {
      const nx = bars[i + 1]; const ln = BB.svg('line', { x1: x(b.k) + x.bandwidth(), x2: x(nx.k), y1: y(b.y1), y2: y(b.y1) }); ln.style.stroke = 'var(--cds-chart-reference, var(--color-fg-muted))'; ln.style.strokeDasharray = '3 3'; svg.append(ln);
    }
    const val = BB.svg('text', { x: x(b.k) + x.bandwidth() / 2, y: top - 6, 'text-anchor': 'middle' });
    val.textContent = (b.tipo === 'out' && b.v ? '− ' : '') + 'S/ ' + d3.format(',.2f')(Math.abs(b.v)); val.style.fontWeight = '600'; val.style.fill = 'var(--color-fg)'; svg.append(val);
    const lb = BB.svg('text', { x: x(b.k) + x.bandwidth() / 2, y: H - M.b + 18, 'text-anchor': 'middle' }); lb.textContent = b.k; svg.append(lb);
  });
  el.replaceChildren(svg);
});

dash.draw('cm-servicios', (el) => {
  const d = dash.data('servicios'); const r = BB.cm();
  if (d.status === 'error') { el.replaceChildren(BB.el('p', 'bb-empty', 'No se pudieron cargar los servicios.')); return; }
  if (d.status !== 'ok') { el.textContent = '—'; return; }
  const rows = r ? d.data.filter((s) => s.mes === r.mes) : [];
  if (!rows.length) { el.replaceChildren(BB.el('p', 'bb-empty', 'Aún no hay servicios registrados este mes. Mándame la lista (luz, agua, internet, gas, mantenimiento…) o los recibos, y los voy marcando como pagados.')); return; }
  el.replaceChildren(...rows.map((s) => {
    const ok = s.estado === 'Pagado';
    const row = BB.el('div', 'bb-svc-row');
    const chk = BB.el('span', 'bb-svc-chk' + (ok ? ' is-ok' : ''), ok ? '✓' : '');
    const mid = BB.el('div'); mid.append(BB.el('div', 'bb-payer-n', s.servicio), BB.el('div', 'bb-payer-s', (ok ? 'Pagado' : 'Por pagar') + (s.fecha ? ' · ' + BB.dLarga(s.fecha) : '') + (s.nota ? ' · ' + s.nota : '')));
    const v = BB.mark(BB.el('span', 'bb-svc-v', BB.pen(s.monto)), 'servicios', 'monto', 'mes=' + BB.enc(s.mes) + '&servicio=' + BB.enc(s.servicio));
    row.append(chk, mid, v);
    return row;
  }));
});

dash.draw('cm-extras', (el) => {
  const d = dash.data('movimientos'); const cy = BB.cy();
  if (d.status !== 'ok' || !cy) { el.textContent = '—'; return; }
  const big = (r) => (r.moneda === 'USD' ? Number(r.neto) >= 100 : Number(r.neto) >= 300);
  const rows = d.data.filter((r) => r.ciclo === cy.ciclo && r.grupo === 'Casa' && big(r))
    .sort((a, b) => (a.moneda === b.moneda ? Number(b.neto) - Number(a.neto) : a.moneda === 'PEN' ? -1 : 1));
  if (!rows.length) { el.replaceChildren(BB.el('p', 'bb-empty', 'Este mes no hubo gastos grandes de la casa.')); return; }
  el.replaceChildren(...rows.map((r) => {
    const row = BB.el('div', 'bb-svc-row');
    const ic = BB.el('span', 'bb-svc-chk is-big', '★');
    const mid = BB.el('div'); mid.append(BB.el('div', 'bb-payer-n', r.detalle), BB.el('div', 'bb-payer-s', BB.dLarga(r.fecha) + ' · ' + r.comercio));
    const v = BB.el('span', 'bb-svc-v', r.moneda === 'USD' ? BB.usd(r.neto) : BB.pen(r.neto));
    row.append(ic, mid, v); return row;
  }));
});

// Mensaje para Rubén (se arma al tocar el botón)
document.querySelectorAll('#cm-copiar').forEach((b) => b.addEventListener('click', () => {
  const r = BB.cm(); if (!r) return;
  const lines = ['Hola, este es el resumen de la casa de ' + r.nombre.toLowerCase() + ':',
    '• Depósito para la casa: ' + BB.pen(r.base),
    '• Servicios: ' + BB.pen(r.servicios),
    '• Tarjeta (parte de la casa): ' + BB.pen(r.tarjeta_pen) + (r.tarjeta_usd ? ' + ' + BB.usd(r.tarjeta_usd) : ''),
    r.saldo_soles < 0 ? '• En soles faltan ' + BB.pen(r.falta_soles) : '• En soles sobran ' + BB.pen(r.sobra_soles)];
  if (r.tarjeta_usd > 0.005) lines.push('• En dólares hay que pagar ' + BB.usd(r.tarjeta_usd) + (r.ref_falta > 0.005 ? '. Comprándolos con lo que sobra en soles, faltarían aprox. ' + BB.pen(r.ref_falta) + '. ¿Me los depositas?' : ''));
  if (r.estimado) lines.push('(Es un estimado: el monto exacto llega con el estado de cuenta.)');
  const txt = lines.join('\n');
  const done = () => document.querySelectorAll('#cm-copiado').forEach((s) => { s.hidden = false; setTimeout(() => { s.hidden = true; }, 2200); });
  if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(txt).then(done, () => {});
}));

// ================= Botones de sección: una línea con lo importante =================
dash.draw('sec-sub', (el) => {
  const s = el.dataset.sec;
  if (s === 'tarjeta') {
    const b = dash.data('bbva'); const cy = BB.cy();
    if (b.status !== 'ok' || !b.data[0] || !cy) { el.textContent = '—'; return; }
    const r = b.data[0];
    if (!cy.facturado) { el.textContent = cy.nombre.replace(/ 20\d\d/g, '') + ' · en curso'; return; }
    const parts = []; if (r.pendiente_pen > 0.005) parts.push(BB.pen(r.pendiente_pen)); if (r.pendiente_usd > 0.005) parts.push(BB.usd(r.pendiente_usd));
    el.textContent = parts.length ? 'Por pagar ' + parts.join(' + ') + (cy.vence ? ' · ' + BB.dm(cy.vence) : '') : 'Nada por pagar';
  } else if (s === 'casa') {
    const d = dash.data('casa_check'); const m = BB.cm();
    if (d.status !== 'ok' || !m) { el.textContent = 'Sin control este mes'; return; }
    const sv = d.data.filter((x) => x.tipo !== 'deposito'); const ok = sv.filter((x) => x.estado === 'Pagado').length;
    el.textContent = m.nombre.split(' ')[0] + ' · ' + ok + ' de ' + sv.length + ' pagados';
  } else {
    const d = dash.data('fam_tot');
    if (d.status !== 'ok' || !d.data[0]) { el.textContent = '—'; return; }
    const t = d.data[0]; const parts = [];
    if (t.te_pen > 0.005) parts.push(BB.pen(t.te_pen)); if (t.te_usd > 0.005) parts.push(BB.usd(t.te_usd));
    el.textContent = (parts.length ? 'Te deben ' + parts.join(' + ') : 'Nadie te debe') + (t.tu_pen > 0.005 ? ' · debes ' + BB.pen(t.tu_pen) : '');
  }
});

// ================= Casa =================
dash.draw('casa-pills', (el) => {
  const d = dash.data('casa_meses'); const c = dash.data('ciclos');
  if (d.status !== 'ok' || c.status !== 'ok') { el.textContent = ''; return; }
  const cur = dash.params().ciclo;
  const rows = d.data.slice().sort((a, b) => (a.mes < b.mes ? 1 : -1));
  el.replaceChildren(...rows.map((r) => {
    const cy = c.data.find((x) => x.ciclo === r.ciclo) || {};
    const b = BB.el('button', 'bb-cyc' + (r.ciclo === cur ? ' is-on' : '')); b.type = 'button';
    b.setAttribute('aria-pressed', r.ciclo === cur ? 'true' : 'false');
    b.append(BB.el('span', null, r.nombre), BB.el('small', null, cy.facturado ? 'Tarjeta vence ' + BB.dm(cy.vence) : 'Tarjeta en curso'));
    b.addEventListener('click', () => dash.setParams({ ciclo: r.ciclo, f_fecha: '' }));
    return b;
  }));
  if (!rows.some((r) => r.ciclo === cur)) el.append(BB.el('span', 'bb-note bb-pill-note', 'Este mes aún no tiene control de la casa'));
});
BB.ckPend = (rows) => rows.filter((x) => x.tipo !== 'deposito');
dash.draw('cm-avance', (el) => {
  const d = dash.data('casa_check');
  if (d.status !== 'ok' || !d.data.length) { el.textContent = ''; el.className = 'bb-chip'; return; }
  const sv = BB.ckPend(d.data); const ok = sv.filter((x) => x.estado === 'Pagado').length;
  el.textContent = ok + ' de ' + sv.length + ' pagados'; el.className = 'bb-chip' + (ok === sv.length ? ' is-ok' : ' is-warn');
});
dash.draw('cm-barra', (el) => {
  const d = dash.data('casa_check');
  const sv = d.status === 'ok' ? BB.ckPend(d.data) : []; const ok = sv.filter((x) => x.estado === 'Pagado').length;
  el.style.width = (sv.length ? Math.round(100 * ok / sv.length) : 0) + '%';
});
dash.draw('cm-check', (el) => {
  const d = dash.data('casa_check');
  if (d.status === 'error') { el.replaceChildren(BB.el('p', 'bb-empty', 'No se pudieron cargar los pagos de la casa.')); return; }
  if (d.status !== 'ok') { el.textContent = '—'; return; }
  if (!d.data.length) { el.replaceChildren(BB.el('p', 'bb-empty', 'Este mes aún no tiene control de la casa. Elige otro mes arriba.')); return; }
  const m = BB.cm();
  el.replaceChildren(...d.data.map((s) => {
    const ok = s.estado === 'Pagado' || s.estado === 'Recibido';
    const row = BB.el('div', 'bb-svc-row' + (s.tipo === 'deposito' ? ' is-in' : '') + (s.tipo === 'tarjeta' ? ' is-card' : ''));
    const chk = BB.el('span', 'bb-svc-chk' + (ok ? ' is-ok' : ''), ok ? '✓' : ''); chk.setAttribute('aria-label', ok ? 'Pagado' : 'Pendiente');
    const mid = BB.el('div');
    const name = BB.el('div', 'bb-payer-n', s.item + (s.detalle ? ' ' : '')); if (s.detalle) name.append(BB.el('small', 'bb-svc-emp', s.detalle));
    const est = s.tipo === 'deposito' ? (ok ? 'Recibido' : 'Por confirmar: avísame cuando llegue') : ok ? 'Pagado' + (s.fecha ? ' · ' + BB.dLarga(s.fecha) : '') : 'Pendiente';
    mid.append(name, BB.el('div', 'bb-payer-s', est + (s.nota ? ' · ' + s.nota : '')));
    const f = s.moneda === 'USD' ? BB.usd : BB.pen;
    const w = 'item=' + BB.enc(s.item);
    const v = s.monto == null ? BB.el('span', 'bb-svc-v is-na', '—') : BB.mark(BB.el('span', 'bb-svc-v' + (s.estimado ? ' is-est' : ''), (s.estimado ? '≈ ' : '') + f(s.monto)), 'casa_check', 'monto', w);
    if (s.estimado) v.title = 'Aproximado: monto del mes anterior';
    row.append(chk, mid, v);
    return row;
  }));
  if (m && m.estimado) el.append(BB.el('p', 'bb-note', 'La parte de la tarjeta es un estimado: la facturación sigue abierta.'));
});

// Evolutivo
BB.evolMes = (k) => { const [y, m] = k.split('-').map(Number); return BB.MES[m - 1] + ' ' + String(y).slice(2); };
BB.evolMeses = (rows) => [...new Set(rows.flatMap((r) => Object.keys(r.meses)))].sort();
BB.evolCur = (rows) => {
  const k = dash.params().evol; const r = rows.find((x) => x.key === k);
  return r || rows.find((x) => x.key === 's:Luz') || rows[0];
};
BB.evolFmt = (r) => (r.moneda === 'USD' ? BB.usd : BB.pen);
BB.evolName = (r) => (r.grupo === 'Servicios' ? r.item : r.item + (r.moneda === 'USD' ? ' (US$)' : ' (S/)'));
dash.draw('evol-sel', (el) => {
  const d = dash.data('casa_evol');
  if (d.status !== 'ok') { el.textContent = ''; return; }
  const cur = BB.evolCur(d.data); const grupos = ['Servicios', 'Total', 'Tarjeta (casa)'];
  const out = [];
  grupos.forEach((g) => {
    const rs = d.data.filter((r) => r.grupo === g && (g !== 'Tarjeta (casa)' || r === cur)); if (!rs.length) return;
    out.push(BB.el('span', 'bb-seg-k', g === 'Total' ? 'Tarjeta (casa)' : g === 'Tarjeta (casa)' ? 'Categoría' : 'Servicios'));
    rs.forEach((r) => {
      const b = BB.el('button', 'bb-segb' + (r === cur ? ' is-on' : ''), BB.evolName(r)); b.type = 'button';
      b.setAttribute('aria-pressed', r === cur ? 'true' : 'false');
      b.addEventListener('click', () => dash.setParams({ evol: r.key }));
      out.push(b);
    });
  });
  out.push(BB.el('span', 'bb-note bb-seg-hint', 'Para ver una categoría de la tarjeta, tócala en la tabla de abajo.'));
  el.replaceChildren(...out);
});
dash.draw('evol-chart', (el) => {
  const d = dash.data('casa_evol'); const cy = dash.data('ciclos');
  if (d.status === 'error') { el.replaceChildren(BB.el('p', 'bb-empty', 'No se pudo cargar el evolutivo.')); return; }
  if (d.status !== 'ok' || !d.data.length) { el.textContent = ''; return; }
  const r = BB.evolCur(d.data); const meses = BB.evolMeses(d.data); const f = BB.evolFmt(r);
  const enCurso = new Set(cy.status === 'ok' ? cy.data.filter((c) => !c.facturado && c.cierre).map((c) => c.cierre.slice(0, 7)) : []);
  const vals = meses.map((m) => ({ m, v: r.meses[m], curso: r.grupo !== 'Servicios' && enCurso.has(m) }));
  const con = vals.filter((x) => x.v != null);
  const W = Math.max(280, el.clientWidth || 600); const H = 240; const M = { t: 28, r: 8, b: 40, l: 8 };
  const bw = Math.min(W - M.l - M.r, meses.length * 170); const x0 = M.l + (W - M.l - M.r - bw) / 2;
  const x = d3.scaleBand().domain(meses).range([x0, x0 + bw]).padding(0.3);
  const y = d3.scaleLinear().domain([0, d3.max(con, (c) => c.v) || 1]).nice(4).range([H - M.b, M.t]);
  const svg = BB.svg('svg', { width: W, height: H, viewBox: [0, 0, W, H].join(' '), role: 'img', 'aria-label': BB.evolName(r) + ' mes a mes' });
  const base = BB.svg('line', { x1: M.l, x2: W - M.r, y1: y(0), y2: y(0) }); base.style.stroke = 'var(--cds-chart-axis, var(--color-border-line))'; svg.append(base);
  const col = r.grupo === 'Servicios' ? 'var(--g-casa)' : BB.color('Casa');
  const box = BB.el('div', 'bb-evol-box'); const tt = BB.tip(box);
  vals.forEach((c, i) => {
    const cx = x(c.m) + x.bandwidth() / 2;
    const lb = BB.svg('text', { x: cx, y: H - M.b + 18, 'text-anchor': 'middle' }); lb.textContent = BB.evolMes(c.m) + (c.curso ? ' *' : ''); svg.append(lb);
    if (c.v == null) {
      const t = BB.svg('text', { x: cx, y: y(0) - 8, 'text-anchor': 'middle', class: 'bb-evol-na' }); t.textContent = 'sin dato'; svg.append(t); return;
    }
    const h = Math.max(2, y(0) - y(c.v));
    const rc = BB.svg('rect', { x: x(c.m), y: y(0) - h, width: x.bandwidth(), height: h, rx: 5 }); rc.style.fill = col; if (c.curso) rc.style.opacity = '.45';
    rc.style.cursor = 'default';
    const prev = i > 0 ? vals[i - 1].v : null;
    rc.addEventListener('pointerenter', () => tt.show([BB.ttRow(null, BB.evolMes(c.m), f(c.v)), prev != null ? BB.ttRow(null, 'vs. mes anterior', (c.v >= prev ? '+' : '−') + f(Math.abs(c.v - prev)).replace(/^(S\/|US\$) /, '$1 ')) : null].filter(Boolean)));
    rc.addEventListener('pointermove', (e) => tt.move(e)); rc.addEventListener('pointerleave', () => tt.hide());
    svg.append(rc);
    const t = BB.svg('text', { x: cx, y: y(0) - h - 8, 'text-anchor': 'middle' }); t.textContent = f(c.v); t.style.fontWeight = '600'; t.style.fill = 'var(--color-fg)'; svg.append(t);
    if (prev != null && prev > 0) {
      const p = Math.round(100 * (c.v - prev) / prev);
      const dt = BB.svg('text', { x: cx, y: H - M.b + 33, 'text-anchor': 'middle', class: 'bb-evol-d' + (p > 0 ? ' is-up' : p < 0 ? ' is-down' : '') }); dt.textContent = (p > 0 ? '▲ ' : p < 0 ? '▼ ' : '= ') + Math.abs(p) + '%'; svg.append(dt);
    }
  });
  box.prepend(BB.el('p', 'bb-evol-t', BB.evolName(r) + (r.grupo === 'Servicios' ? '' : ' · parte de la casa en la tarjeta')), svg);
  const notas = [];
  if (con.length < 2) notas.push(r.grupo === 'Servicios' ? 'Por ahora solo hay ' + (con.length ? BB.evolMes(con[0].m) : 'ningún mes') + '. Mándame recibos de meses anteriores (la app del servicio los guarda) y se arma la evolución.' : 'Aún hay un solo mes con datos.');
  if (vals.some((c) => c.curso && c.v != null)) notas.push('* Facturación en curso: el monto puede subir hasta el cierre.');
  el.replaceChildren(box, ...notas.map((n) => BB.el('p', 'bb-note', n)));
});
dash.draw('evol-head', (el) => {
  const d = dash.data('casa_evol'); if (d.status !== 'ok') { el.textContent = ''; return; }
  const tr = BB.el('tr'); tr.append(BB.el('th', null, 'Qué'));
  BB.evolMeses(d.data).forEach((m) => tr.append(BB.el('th', 'n', BB.evolMes(m))));
  el.replaceChildren(tr);
});
dash.draw('evol-body', (el) => {
  const d = dash.data('casa_evol');
  if (d.status !== 'ok') { el.textContent = ''; return; }
  const meses = BB.evolMeses(d.data); const cur = BB.evolCur(d.data); let g0 = null; const out = [];
  d.data.forEach((r) => {
    if (r.grupo !== g0) { g0 = r.grupo; const tr = BB.el('tr', 'bb-mx-g'); const td = BB.el('td', null, r.grupo === 'Total' ? 'Tarjeta: parte de la casa' : r.grupo === 'Tarjeta (casa)' ? 'Tarjeta: por categoría' : 'Servicios (depósito de Rubén)'); td.colSpan = meses.length + 1; tr.append(td); out.push(tr); }
    const tr = BB.el('tr', r === cur ? 'is-sel' : ''); tr.dataset.key = r.key; tr.tabIndex = 0;
    tr.append(BB.el('td', null, BB.evolName(r)));
    const f = BB.evolFmt(r);
    meses.forEach((m) => { const v = r.meses[m]; tr.append(v == null ? BB.el('td', 'n bb-mx-na', '—') : BB.mark(BB.el('td', 'n', f(v)), 'casa_evol', 'meses', 'key=' + BB.enc(r.key))); });
    const go = () => dash.setParams({ evol: r.key });
    tr.addEventListener('click', go); tr.addEventListener('keydown', (e) => { if (e.key === 'Enter') go(); });
    out.push(tr);
  });
  el.replaceChildren(...out);
});

// ================= Deudas de la familia =================
BB.MEDIO_IC = { 'Tarjeta BBVA': '▭', Yape: 'Y', Plin: 'P', Transferencia: '⇄', 'Compensación': '⇆', 'Pago a tu tarjeta': '↩' };
BB.famVal = (pen, usd) => { const s = []; if (pen > 0.005) s.push(BB.pen(pen)); if (usd > 0.005) s.push(BB.usd(usd)); return s; };
dash.draw('fam-personas', (el) => {
  const d = dash.data('fam_personas');
  if (d.status === 'error') { el.replaceChildren(BB.el('p', 'bb-empty', 'No se pudieron cargar las deudas.')); return; }
  if (d.status !== 'ok') { el.textContent = '—'; return; }
  const cur = dash.params().f_persona || '';
  const all = BB.el('button', 'bb-person' + (!cur ? ' is-on' : '')); all.type = 'button';
  all.append(BB.el('span', 'bb-av is-all', '∑'), (() => { const m = BB.el('div'); m.append(BB.el('div', 'bb-payer-n', 'Toda la familia'), BB.el('div', 'bb-debtor-s', d.data.length + ' personas')); return m; })());
  all.addEventListener('click', () => dash.setParams({ f_persona: '' }));
  el.replaceChildren(all, ...d.data.map((r) => {
    const b = BB.el('button', 'bb-person' + (cur === r.persona ? ' is-on' : '')); b.type = 'button';
    b.setAttribute('aria-pressed', cur === r.persona ? 'true' : 'false');
    const te = BB.famVal(r.te_pen, r.te_usd); const tu = BB.famVal(r.tu_pen, r.tu_usd);
    const mid = BB.el('div'); mid.append(BB.el('div', 'bb-payer-n', r.persona));
    const v = BB.el('div', 'bb-person-v');
    if (tu.length) { v.append(BB.el('span', 'bb-person-tu', 'Le debes ' + tu.join(' + '))); }
    if (te.length) { v.append(BB.el('span', null, 'Te debe ' + te.join(' + '))); }
    if (!te.length && !tu.length) v.append(BB.el('span', 'bb-chip is-ok', 'Al día'));
    mid.append(v);
    if (r.abonar_pen > 0.005) mid.append(BB.el('div', 'bb-debtor-s', 'Te pagó ' + BB.pen(r.abonar_pen) + ': falta abonarlo a la tarjeta'));
    b.append(BB.el('span', 'bb-av', BB.initials(r.persona)), mid);
    b.addEventListener('click', () => dash.setParams({ f_persona: cur === r.persona ? '' : r.persona }));
    return b;
  }));
});
dash.draw('fam-seg', (el) => {
  const k = el.dataset.param; const cur = dash.params()[k] || '';
  const opts = k === 'd_estado' ? [['pend', 'Pendientes'], ['', 'Todas']] : [['', 'Tarjeta y billetera'], ['tarjeta', 'Con tarjeta'], ['billetera', 'Con Yape, Plin o transferencia']];
  el.replaceChildren(...opts.map(([v, t]) => {
    const b = BB.el('button', 'bb-segb' + (cur === v ? ' is-on' : ''), t); b.type = 'button'; b.setAttribute('aria-pressed', cur === v ? 'true' : 'false');
    b.addEventListener('click', () => dash.setParams({ [k]: v })); return b;
  }));
});
dash.draw('fam-lista', (el) => {
  const d = dash.data('fam_lista');
  if (d.status === 'error') { el.replaceChildren(BB.el('p', 'bb-empty', 'No se pudieron cargar las deudas.')); return; }
  if (d.status !== 'ok') { el.textContent = '—'; return; }
  const p = dash.params();
  if (!d.data.length) { el.replaceChildren(BB.el('p', 'bb-empty', p.d_estado === 'pend' ? 'Nada pendiente con este filtro. Elige “Todas” para ver lo ya pagado.' : 'No hay deudas con este filtro.')); return; }
  el.replaceChildren(...d.data.map((r) => {
    const tu = r.direccion === 'Tú debes'; const pend = Number(r.saldo) > 0.005; const f = r.moneda === 'USD' ? BB.usd : BB.pen;
    const row = BB.el('div', 'bb-debt' + (tu ? ' is-tu' : '') + (pend ? '' : ' is-done'));
    const ic = BB.el('span', 'bb-medio', BB.MEDIO_IC[r.medio] || '•'); ic.dataset.medio = r.medio; ic.title = r.medio;
    const mid = BB.el('div', 'bb-debt-m');
    mid.append(BB.el('div', 'bb-loan-c', r.concepto));
    mid.append(BB.el('div', 'bb-debt-s', [tu ? 'Le debes a ' + r.persona : r.persona, BB.dLarga(r.fecha), r.medio, r.receptor ? 'a ' + r.receptor : null].filter(Boolean).join(' · ')));
    if (r.nota) mid.append(BB.el('div', 'bb-debt-s', r.nota));
    const v = BB.el('div', 'bb-debt-v'); const w = 'id=' + BB.enc(r.id);
    v.append(BB.mark(BB.el('span', 'bb-loan-v', f(pend ? r.saldo : r.monto)), 'familia', pend ? 'saldo' : 'monto', w));
    const chips = BB.el('div', 'bb-debt-chips');
    if (pend) chips.append(BB.el('span', 'bb-chip ' + (tu ? 'is-bad' : 'is-warn'), tu ? 'Por devolver' : r.estado === 'Parcial' ? 'Parcial · de ' + f(r.monto) : 'Pendiente'));
    else chips.append(BB.el('span', 'bb-chip is-ok', 'Pagado'));
    if (Number(r.falta_abonar) > 0.005) chips.append(BB.el('span', 'bb-chip is-bad', 'Abonar ' + f(r.falta_abonar) + ' a la tarjeta'));
    v.append(chips);
    row.append(ic, mid, v);
    return row;
  }));
});
dash.draw('fam-resumen', (el) => {
  const d = dash.data('fam_personas');
  if (d.status !== 'ok') { el.textContent = '—'; return; }
  const rows = d.data.filter((r) => r.te_pen + r.te_usd + r.tu_pen + r.tu_usd + r.abonar_pen > 0.005);
  if (!rows.length) { el.replaceChildren(BB.el('p', 'bb-empty', 'Nadie te debe y no debes nada.')); return; }
  el.replaceChildren(...rows.map((r) => {
    const b = BB.el('button', 'bb-debtor'); b.type = 'button';
    const tu = BB.famVal(r.tu_pen, r.tu_usd); const te = BB.famVal(r.te_pen, r.te_usd);
    const mid = BB.el('div'); mid.append(BB.el('div', 'bb-payer-n', r.persona));
    const s = [];
    if (tu.length) s.push('Le debes'); else if (te.length) s.push(r.n_pend + (r.n_pend === 1 ? ' deuda pendiente' : ' deudas pendientes'));
    if (r.abonar_pen > 0.005) s.push(BB.pen(r.abonar_pen) + ' cobrados sin abonar a la tarjeta');
    if (!s.length) s.push('Al día');
    mid.append(BB.el('div', 'bb-debtor-s', s.join(' · ')));
    const v = BB.el('div', 'bb-debtor-v');
    (tu.length ? tu : te).forEach((t) => v.append(BB.el('span', tu.length ? 'bb-neg' : null, t)));
    if (!tu.length && !te.length) v.append(BB.el('span', 'bb-chip is-ok', 'Pagado'));
    b.append(BB.el('span', 'bb-av', BB.initials(r.persona)), mid, v);
    b.addEventListener('click', () => BB.verPersona(r.persona));
    return b;
  }));
});
