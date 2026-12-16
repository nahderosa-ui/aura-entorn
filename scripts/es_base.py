"""Base fixa de tot l'Estat (s'executa a mà, un cop): municipis, punts, població, graella de previsió,
normals climàtiques del WorldClim i geometria (nacional i per província).
Ús: python3 -I es_base.py <carpeta del projecte> <es-atlas municipalities.json> <pop.json de l'INE> <carpeta WorldClim> <mapshaper>
Fonts: IGN (límits municipals, via es-atlas), ICGC (límits i capitals de Catalunya), INE (població), WorldClim 2.1 (1970–2000)."""
import json, math, pathlib, subprocess, sys, tempfile, zipfile
from collections import defaultdict
import numpy as np, rasterio
from rasterio.windows import from_bounds
from shapely.geometry import shape, mapping, Polygon, MultiPolygon
from shapely.validation import make_valid

R, ATLAS, POP, WC, MAPSHAPER = pathlib.Path(sys.argv[1]).resolve(), sys.argv[2], sys.argv[3], pathlib.Path(sys.argv[4]), sys.argv[5]
OUT = R / 'data/es'; OUT.mkdir(parents=True, exist_ok=True)
GEO = R / 'dades/geo'; GEO.mkdir(parents=True, exist_ok=True)
CAT = ('08', '17', '25', '43')

# ---------------------------------------------------------------- TopoJSON -> shapely
T = json.load(open(ATLAS))
sx, sy = T['transform']['scale']; tx, ty = T['transform']['translate']
ARCS = []
for a in T['arcs']:
    x = y = 0; p = []
    for dx, dy in a: x += dx; y += dy; p.append((x * sx + tx, y * sy + ty))
    ARCS.append(p)
def anell(ids):
    pts = []
    for i in ids:
        a = ARCS[i] if i >= 0 else ARCS[~i][::-1]
        pts.extend(a if not pts else a[1:])
    return pts
def pol(rs):
    rs = [anell(r) for r in rs]; rs = [r for r in rs if len(r) >= 4]
    return Polygon(rs[0], rs[1:]) if rs else None
MITJA = {}
def geom(g):
    tots = [pt for p in ([g['arcs']] if g['type'] == 'Polygon' else g['arcs']) for r in p for pt in anell(r)]
    MITJA[g['id']] = (sum(y for x, y in tots) / len(tots), sum(x for x, y in tots) / len(tots))
    ps = [pol(g['arcs'])] if g['type'] == 'Polygon' else [pol(p) for p in g['arcs']]
    ps = [p for p in ps if p is not None]
    return ps[0] if len(ps) == 1 else MultiPolygon(ps)
PROVS = {g['id']: g['properties']['name'] for g in T['objects']['provinces']['geometries']}
CCAA = {g['id']: g['properties']['name'] for g in T['objects']['autonomous_regions']['geometries']}
munis = {}
for g in T['objects']['municipalities']['geometries']:
    k = g['id']
    if k[:2] in ('53', '54'): continue          # comunitats de terres i Gibraltar: no són municipis
    munis[k] = {'k': k, 'n': g['properties']['name'], 'p': k[:2], 'geo': make_valid(geom(g))}
print('municipis', len(munis))

# ---------------------------------------------------------------- Catalunya: noms oficials, comarques i capitals (ICGC)
icgc = json.load(open(R / 'data/munis250.json'))
caps = {f['properties']['CODIMUNI']: f['geometry']['coordinates'] for f in json.load(open(R / 'data/caps_muni.json'))['features']}
COMARCA_DE = {}
for f in icgc['features']:
    p = f['properties']; k = p['CODIMUNI'][:5]
    if k in munis:
        munis[k]['n'] = p['NOMMUNI']; COMARCA_DE[k] = p['NOMCOMAR']
        c = caps.get(p['CODIMUNI'])
        if c: munis[k]['pt'] = (c[1], c[0])
print('Catalunya amb nom ICGC', len(COMARCA_DE))

# ---------------------------------------------------------------- Punts, població
pop = json.load(open(POP))
for m in munis.values():
    if True:
        gg = m['geo'] if m['geo'].geom_type in ('Polygon', 'MultiPolygon') else MultiPolygon([y for x in getattr(m['geo'], 'geoms', []) for y in (x.geoms if x.geom_type == 'MultiPolygon' else [x]) if y.geom_type == 'Polygon'])
        m['geo'] = gg
        if 'pt' not in m:
            if gg.is_empty or gg.area == 0: m['pt'] = MITJA[m['k']]   # geometria massa simplificada: mitjana dels vèrtexs
            else: rp = gg.representative_point(); m['pt'] = (rp.y, rp.x)
    m['pop'] = pop['pop'].get(m['k'])
sense = [m['n'] for m in munis.values() if m['pop'] is None]
print('sense població', len(sense), sense[:8])

# ---------------------------------------------------------------- Graella de previsió (0,25°): el municipi més poblat de cada cel·la
G = 0.25
cel = defaultdict(list)
for m in munis.values(): cel[(math.floor(m['pt'][0] / G), math.floor(m['pt'][1] / G))].append(m)
grid = []
for i, (c, ms) in enumerate(sorted(cel.items())):
    rep = max(ms, key=lambda m: m['pop'] or 0)
    gid = 'g%d' % i
    grid.append({'id': gid, 'lat': round(rep['pt'][0], 4), 'lng': round(rep['pt'][1], 4), 'k': rep['k'], 'p': rep['p']})
    for m in ms: m['g'] = gid
print('punts de la graella', len(grid), 'a Catalunya', sum(1 for g in grid if g['p'] in CAT))

# ---------------------------------------------------------------- Normals del WorldClim 2.1 (1970–2000) als punts dels municipis i de la graella
BB = (-18.5, 27.4, 4.6, 44.0)
def capa(var, mes):
    z = zipfile.ZipFile(WC / ('wc2.1_2.5m_%s.zip' % var))
    nom = 'wc2.1_2.5m_%s_%02d.tif' % (var, mes)
    with tempfile.TemporaryDirectory() as d:
        z.extract(nom, d)
        with rasterio.open(pathlib.Path(d) / nom) as src:
            w = from_bounds(*BB, transform=src.transform)
            a = src.read(1, window=w).astype('float64'); tr = src.window_transform(w); nd = src.nodata
    a[a == nd] = np.nan; a[a < -1e30] = np.nan
    return a, tr
def mostra(a, tr, lat, lng):
    col, fil = ~tr * (lng, lat); fil, col = int(fil), int(col)
    for r in range(0, 6):            # punts de costa: el píxel de terra més proper
        bloc = a[max(0, fil - r):fil + r + 1, max(0, col - r):col + r + 1]
        if np.isfinite(bloc).any():
            if r == 0: return float(bloc[0, 0])
            return float(np.nanmean(bloc))
    return None
punts = [(m['k'], m['pt']) for m in munis.values()] + [(g['id'], (g['lat'], g['lng'])) for g in grid]
NORM = defaultdict(dict)
for var, clau in (('tmax', 'tx'), ('tmin', 'tn'), ('prec', 'p')):
    vals = defaultdict(list)
    for mes in range(1, 13):
        a, tr = capa(var, mes)
        for k, (la, lo) in punts: vals[k].append(mostra(a, tr, la, lo))
    for k, v in vals.items():
        if all(x is not None for x in v): NORM[k][clau] = [round(x, 1) for x in v]
for k, n in NORM.items():
    if 'tx' in n and 'tn' in n: n['tm'] = [round((a + b) / 2, 1) for a, b in zip(n['tx'], n['tn'])]
fall = [k for k, _ in punts if len(NORM.get(k, {})) < 4]
print('normals', len(NORM), 'sense normals', len(fall), fall[:10])
print('Reus', NORM.get('43123'), '| Madrid', NORM.get('28079'))

# ---------------------------------------------------------------- Sortides
pr = {}
for p, n in PROVS.items():
    if p in ('53', '54'): continue
    pr[p] = {'n': n, 'ca': next((c for c, gs in [] if p in gs), '')}
NOM_CA = {'08': 'Barcelona', '17': 'Girona', '25': 'Lleida', '43': 'Tarragona'}
for p, n in NOM_CA.items(): pr[p]['n'] = n
llista = []
for m in sorted(munis.values(), key=lambda m: m['k']):
    llista.append({'k': m['k'], 'n': m['n'], 'p': m['p'], 'c': COMARCA_DE.get(m['k'], ''), 'lat': round(m['pt'][0], 4), 'lng': round(m['pt'][1], 4), 'pop': m['pop'], 'g': m['g']})
json.dump(llista, open(OUT / 'munis.json', 'w'), ensure_ascii=False, separators=(',', ':'))
json.dump(grid, open(OUT / 'grid.json', 'w'), ensure_ascii=False, separators=(',', ':'))
json.dump(NORM, open(OUT / 'normals_wc.json', 'w'), separators=(',', ':'))
json.dump(pr, open(OUT / 'provs.json', 'w'), ensure_ascii=False, separators=(',', ':'))
print('escrit', OUT)

# ---------------------------------------------------------------- Geometria: nacional (lleugera) i per província (detallada)
with tempfile.TemporaryDirectory() as d:
    d = pathlib.Path(d)
    fc = {'type': 'FeatureCollection', 'features': [{'type': 'Feature', 'properties': {'k': m['k'], 'p': m['p']}, 'geometry': mapping(m['geo'])} for m in munis.values() if not m['geo'].is_empty]}
    json.dump(fc, open(d / 'm.json', 'w'))
    def ms(*args):
        r = subprocess.run([MAPSHAPER, *args], capture_output=True, text=True)
        if r.returncode: raise SystemExit(r.stderr)
    # Nacional: només províncies i comunitats (els municipis es carreguen per província quan s'apropa el mapa)
    import shutil; shutil.copy(pathlib.Path(ATLAS).with_name('provinces.json'), GEO / 'es.json')
    print('es.json', (GEO / 'es.json').stat().st_size)
    # Per província
    for p in sorted(pr):
        if p in CAT:
            feats = [{'type': 'Feature', 'properties': {'k': f['properties']['CODIMUNI'][:5]}, 'geometry': f['geometry']} for f in icgc['features'] if f['properties']['CODIMUNI'][:2] == p]
            iv = '60'
        else:
            feats = [f for f in fc['features'] if f['properties']['p'] == p]; iv = '0'
        json.dump({'type': 'FeatureCollection', 'features': feats}, open(d / ('p%s.json' % p), 'w'))
        args = ['-i', str(d / ('p%s.json' % p)), 'name=m']
        if iv != '0': args += ['-simplify', 'dp', 'interval=' + iv, 'keep-shapes']
        ms(*args, '-filter-fields', 'k', '-o', str(GEO / ('%s.json' % p)), 'format=topojson', 'quantization=20000')
    print('províncies', len(list(GEO.glob('[0-9][0-9].json'))), 'mida total', sum(f.stat().st_size for f in GEO.glob('[0-9][0-9].json')))
