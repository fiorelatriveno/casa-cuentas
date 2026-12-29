import json, re, datetime
SRC = 'src'
html = open(f'{SRC}/index.html', encoding='utf-8').read()
html = re.sub(r'<meta name="dash-[^>]*>\n', '', html)
css = open(f'{SRC}/bb.css', encoding='utf-8').read()
html = html.replace('<link rel="stylesheet" href="bb.css">', '<style>\n' + css + '\n</style>')
for name in ['bb-calcs.js', 'bb-app.js']:
    html = html.replace(f'<script src="{name}"></script>', '<script>\n' + open(f'{SRC}/{name}', encoding='utf-8').read() + '\n</script>')
data = {k: json.load(open(f'data/{k}.json', encoding='utf-8'))['rows'] for k in ['movimientos','ciclos','abonos','prestamos','aportes','a_favor','casa_meses','servicios','servicios_catalogo','familia','por_procesar']}
params = json.load(open(f'{SRC}/params.json', encoding='utf-8'))
shim = """
<script>
const DATA = %s;
(function(){
  const calcs = {}, draws = {}, listeners = []; const DEF = %s; let params = Object.assign({}, DEF); let cache = {};
  const runOne = (n) => document.querySelectorAll('[data-draw="' + n + '"]').forEach((el) => {
    if (el.closest('[hidden]')) return; const d = draws[n];
    try { if (typeof d === 'function') d(el); else { if (!el.__made) { el.replaceChildren(); el.__made = { v: d.mount ? d.mount(el) : null }; } if (d.update) d.update(el, el.__made.v); } }
    catch (e) { console.error('draw ' + n, e); }
  });
  const all = () => { listeners.forEach((f) => { try { f(); } catch (e) { console.error(e); } }); Object.keys(draws).forEach(runOne); };
  window.dash = {
    colors: ['#3b6fd8', '#d9762b', '#2f9a6a', '#8e5cc9', '#c9a227', '#cf4f78', '#3aa6b9', '#7a8a3c'],
    params: () => params,
    setParams: (p) => { params = Object.assign({}, params, p); cache = {}; all(); },
    resetParams: () => { params = Object.assign({}, DEF); cache = {}; all(); },
    calc: (id, o) => { calcs[id] = o; },
    loader: () => {},
    refresh: () => {},
    data: (id) => {
      if (DATA[id]) return { status: 'ok', data: DATA[id] };
      if (calcs[id]) { if (!(id in cache)) cache[id] = calcs[id].fn(...calcs[id].inputs.map((i) => dash.data(i).data)); return { status: 'ok', data: cache[id] }; }
      return { status: 'missing', data: [] };
    },
    onData: (fn) => { listeners.push(fn); },
    draw: (name, fn) => { if (fn) draws[name] = fn; else runOne(name); },
    setLink: (n) => { history.replaceState(null, '', '#' + n); setTimeout(all, 0); },
    _all: all,
  };
  let rt; window.addEventListener('resize', () => { clearTimeout(rt); rt = setTimeout(all, 150); });
})();
</script>
""" % (json.dumps(data, ensure_ascii=False), json.dumps(params))
head = """<!DOCTYPE html>
<html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>Tarjeta BBVA — Casa vs Fiorela</title>
<script>__D3__</script>
<style>
:root { --color-fg:#1d1d1b; --color-fg-muted:#6b6862; --color-bg:#f6f5f1; --color-panel:#ffffff; --color-border-line:#e6e3dc;
 --color-ok:#2a8a55; --color-warn:#b5620e; --color-bad:#c33a2c;
 --font-anthropic-sans: system-ui, -apple-system, "Segoe UI", Roboto, sans-serif; --font-anthropic-serif: Georgia, "Times New Roman", serif;
 --cds-font-size-caption:13px; --cds-font-size-body:15px; --cds-font-size-heading:17px; --cds-font-size-title:30px; --cds-font-weight-medium:600;
 --cds-gap-xs:6px; --cds-gap-sm:10px; --cds-gap-md:14px; --cds-gap-lg:22px; --cds-gap-xl:32px; --cds-pad-md:12px; --cds-pad-lg:18px; --cds-radius:10px;
 --cds-chart-muted:#b9b5ac; --cds-chart-grid:#ece9e2; --cds-surface-popover:#fff; --cds-border:#e4e1da; --cds-shadow-popover:0 6px 20px rgba(0,0,0,.14); --cds-text-secondary:#6b6862;
 --cds-dur-slow:.4s; --cds-ease-out:cubic-bezier(.2,.8,.2,1); }
@media (prefers-color-scheme: dark) { :root { --color-fg:#ecebe7; --color-fg-muted:#a6a39b; --color-bg:#1a1a18; --color-panel:#242421; --color-border-line:#383733;
 --cds-surface-popover:#2c2c29; --cds-border:#3a3935; --cds-chart-muted:#6e6b64; --cds-chart-grid:#33322e; --cds-text-secondary:#a6a39b; } }
body { margin:0; background:var(--color-bg); color:var(--color-fg); font-family:var(--font-anthropic-sans); font-size:var(--cds-font-size-body); }
.wrap { max-width:1180px; margin:0 auto; padding:28px 20px 48px; }
.dash-select { font:inherit; font-size:13px; padding:7px 28px 7px 12px; border-radius:999px; border:1px solid var(--color-border-line); background-color:var(--color-panel); color:var(--color-fg); }
.stamp { margin-top:32px; font-size:12px; color:var(--color-fg-muted); }
</style></head><body><div class="wrap">
"""
hoy = datetime.datetime.now(datetime.timezone(datetime.timedelta(hours=-5))).strftime('%d/%m/%Y')
tail = f"""
<p class="stamp">Datos al {hoy} · Estado de cuenta BBVA •0117 y movimientos informados por Fiorela. Este archivo no se actualiza solo.</p>
</div><script>dash._all();</script></body></html>"""
i = html.index('<script>')
out = head + html[:i] + shim + html[i:] + tail
out = out.replace('__D3__', open('node_modules/d3/dist/d3.min.js', encoding='utf-8').read())
open('index.html', 'w', encoding='utf-8').write(out)
print(len(out))
