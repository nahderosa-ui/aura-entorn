"""Prova sense cap d'Aura (tot Espanya): web amb CSP i dades reals, xarxa externa bloquejada, i mòbil en mode clar.
Ús: python3 teste_aura.py <carpeta del projecte>   (serveix la carpeta en local, com GitHub Pages)"""
import functools, http.server, pathlib, socketserver, sys, threading
from playwright.sync_api import sync_playwright

R = pathlib.Path(sys.argv[1]).resolve()
SH = R / 'test/aura'; SH.mkdir(parents=True, exist_ok=True)
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
srv = socketserver.ThreadingTCPServer(('127.0.0.1', 0), functools.partial(Q, directory=str(R)))
srv.daemon_threads = True
threading.Thread(target=srv.serve_forever, daemon=True).start()
BASE = 'http://127.0.0.1:%d/' % srv.server_address[1]
falles = []
def ok(c, msg):
    print(('  ok    ' if c else '  FALLA ') + msg)
    if not c: falles.append(msg)
RUTES = ['avui', 'aire', 'aigua', 'calor', 'foc', 'fons', 'temps', 'vent', 'camp', 'noticies', 'actua', 'reporta', 'info', 'legal']

def net(pg, rutes):
    """Repassa les rutes i comprova que no surtin valors trencats"""
    for r in rutes:
        pg.evaluate("r => { location.hash = '#/' + r; }", r); pg.wait_for_timeout(450)
        t = pg.inner_text('#app')
        dolent = [w for w in ('undefined', 'NaN', '[object Object]', 'Infinity') if w in t]
        ok(not dolent and len(t) > 120, f'{r}: {len(t)} caràcters' + (f' amb {dolent}' if dolent else ''))

def cenari(p, nom, fitxer, bloqueja, vp, esquema):
    print('\n==', nom)
    b = p.chromium.launch()
    ctx = b.new_context(viewport=vp, color_scheme=esquema, geolocation={'latitude': 41.1555, 'longitude': 1.1075}, permissions=['geolocation'])
    pg = ctx.new_page(); errors = []
    pg.on('pageerror', lambda e: errors.append(str(e)))
    pg.on('console', lambda m: m.type == 'error' and 'Failed to load resource' not in m.text and 'CORS' not in m.text and errors.append(m.text))
    if bloqueja:   # només la mateixa web i la biblioteca del mapa; la resta (dades en directe) no arriba
        pg.route('**/*', lambda rt: rt.continue_() if rt.request.url.startswith(BASE) or 'cdn.jsdelivr.net' in rt.request.url else rt.abort())
    pg.goto(BASE + fitxer); pg.wait_for_timeout(1200)
    ok("Com està l'entorn on vius?" in pg.inner_text('h1'), 'benvinguda')
    ok('Aura' in pg.title() and 'Aura' in pg.inner_text('.logo'), 'nom Aura')
    pg.screenshot(path=str(SH / f'{nom}-1-inici.png'))
    # Cerca i tria Reus
    pg.fill('#cercaInici', 'reu'); pg.wait_for_timeout(200)
    primer = pg.inner_text('#cercaInici-s button >> nth=0'); ok('Reus' in primer, 'cerca «reu» → ' + primer.replace('\n', ' '))
    pg.click('#cercaInici-s button >> nth=0')
    pg.wait_for_selector('.titular', timeout=30000); pg.wait_for_timeout(2500 if not bloqueja else 800)
    t = pg.inner_text('.titular'); print('  titular:', t)
    ok('Reus' in t, 'Avui de Reus')
    ok(pg.eval_on_selector_all('.tanell', 'e => e.length') == 4, '4 anells')
    ok(pg.query_selector('.hero-mapa svg path.sel') is not None, 'minimapa amb el municipi')
    ok(pg.eval_on_selector_all('.eines .eina', 'e => e.length') == 2, 'temps i camp a Avui')
    print('  estat:', pg.inner_text('#estat'))
    pg.screenshot(path=str(SH / f'{nom}-2-reus.png'), full_page=True)
    net(pg, RUTES)
    # Canvia a Madrid (fora de Catalunya)
    pg.evaluate("location.hash = '#/avui'"); pg.wait_for_timeout(300)
    pg.click('#muniBtn'); pg.fill('#cercaFull', 'madrid'); pg.wait_for_timeout(200)
    pg.click('#cercaFull-s button >> nth=0')
    pg.locator('.titular', has_text='Madrid').wait_for(timeout=30000); pg.wait_for_timeout(1500 if not bloqueja else 500)
    ok('Madrid' in pg.inner_text('.titular'), 'Avui de Madrid: ' + pg.inner_text('.titular'))
    ok(pg.eval_on_selector_all('.tanell', 'e => e.length') == 4, '4 anells a Madrid')
    pg.screenshot(path=str(SH / f'{nom}-3-madrid.png'), full_page=True)
    net(pg, RUTES[:11])
    # Mapa
    pg.evaluate("location.hash = '#/mapa'"); pg.wait_for_timeout(4000)
    ok(pg.query_selector('#map .leaflet-pane canvas') is not None, 'mapa amb municipis (canvas)')
    for i in range(4): pg.click('.leaflet-control-zoom-out'); pg.wait_for_timeout(500)
    pg.wait_for_timeout(1500)
    pg.screenshot(path=str(SH / f'{nom}-4-mapa.png'))
    ok(pg.eval_on_selector_all('#llegenda .ll span', 'e => e.length') >= 3, 'llegenda del mapa')
    # Geolocalització (Reus)
    pg.evaluate("location.hash = '#/inici'"); pg.wait_for_timeout(500)
    if pg.query_selector('#geoInici'):
        pg.click('#geoInici'); pg.wait_for_timeout(3500)
        ok('Reus' in pg.inner_text('#muniBtn'), 'ubicació → ' + pg.inner_text('#muniBtn'))
    ok(not errors, 'sense errors a la consola' + (': ' + ' | '.join(errors[:4]) if errors else ''))
    b.close()

with sync_playwright() as p:
    cenari(p, 'web-csp', 'index.html', False, {'width': 1366, 'height': 900}, 'dark')
    cenari(p, 'sense-xarxa', 'aura-entorn-v2.html', True, {'width': 1280, 'height': 860}, 'dark')
    cenari(p, 'mobil-clar', 'index.html', True, {'width': 390, 'height': 844}, 'light')
srv.shutdown()
print('\nFALLES:', len(falles)); [print(' -', f) for f in falles]
sys.exit(1 if falles else 0)
