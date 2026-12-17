"""Recorre una mostra de municipis de totes les províncies (i molts de Catalunya) per les pàgines principals,
amb la xarxa externa bloquejada (només les còpies), i busca valors trencats o errors.
Ús: python3 teste_munis.py <carpeta del projecte> [municipis per província]"""
import functools, http.server, json, pathlib, random, socketserver, sys, threading
from playwright.sync_api import sync_playwright

R = pathlib.Path(sys.argv[1]).resolve(); N = int(sys.argv[2]) if len(sys.argv) > 2 else 3
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
srv = socketserver.ThreadingTCPServer(('127.0.0.1', 0), functools.partial(Q, directory=str(R)))
srv.daemon_threads = True
threading.Thread(target=srv.serve_forever, daemon=True).start()
BASE = 'http://127.0.0.1:%d/' % srv.server_address[1]
M = json.load(open(R / 'data/es/munis.json'))
random.seed(7)
per = {}
for m in M: per.setdefault(m['p'], []).append(m)
mostra = []
for p, ms in sorted(per.items()):
    n = N * 4 if p in ('08', '17', '25', '43') else N
    mostra += [max(ms, key=lambda m: m['pop'])] + random.sample(ms, min(n, len(ms)))
RUTES = ['avui', 'aire', 'aigua', 'calor', 'foc', 'fons', 'temps', 'vent', 'camp', 'camp-tractar', 'camp-salut', 'camp-reg']
dolents, errors = [], []
with sync_playwright() as p:
    b = p.chromium.launch(); pg = b.new_page(viewport={'width': 1280, 'height': 900})
    pg.on('pageerror', lambda e: errors.append(str(e)[:200]))
    pg.route('**/*', lambda rt: rt.continue_() if rt.request.url.startswith(BASE) or 'cdn.jsdelivr.net' in rt.request.url else rt.abort())
    pg.goto(BASE + 'index.html'); pg.wait_for_timeout(800)
    for i, m in enumerate(mostra):
        pg.evaluate("k => triarMuni(k, 'avui')", m['k'])
        try: pg.wait_for_function("k => document.querySelector('.titular')", arg=m['k'], timeout=20000)
        except Exception: dolents.append((m['n'], 'avui', 'no carrega')); continue
        for r in RUTES:
            pg.evaluate("r => { location.hash = '#/' + r; }", r); pg.wait_for_timeout(120)
            t = pg.inner_text('#app')
            bad = [w for w in ('undefined', 'NaN', '[object Object]', 'Infinity') if w in t]
            if bad or len(t) < 100: dolents.append((m['n'], r, bad or 'buida'))
        if i % 25 == 0: print(i, '/', len(mostra), m['n'], flush=True)
    b.close()
srv.shutdown()
print('municipis', len(mostra), '| pàgines amb problemes', len(dolents), '| errors', len(errors))
for d in dolents[:30]: print(' ', d)
for e in errors[:10]: print(' E', e)
sys.exit(1 if dolents or errors else 0)
