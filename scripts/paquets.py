"""Reparteix les dades: un resum lleuger per a tot l'Estat (data/snap.json, va dins de la pàgina) i un paquet per província
(dades/p/<província>.json) que el navegador baixa quan es tria un municipi.
Ús: python3 -I paquets.py <carpeta del projecte>"""
import json, math, pathlib, re, sys
from collections import Counter, defaultdict

R = pathlib.Path(sys.argv[1]).resolve()
D = R / 'data'
OUTP = R / 'dades/p'; OUTP.mkdir(parents=True, exist_ok=True)
CAT = ('08', '17', '25', '43')
def llegir(p, defecte=None):
    try: return json.load(open(p))
    except Exception as e:
        if defecte is None: raise
        print('AVÍS: no es pot llegir', p, e); return defecte
MUNIS = llegir(D / 'es/munis.json'); GRID = llegir(D / 'es/grid.json'); NORMWC = llegir(D / 'es/normals_wc.json'); PROVS = llegir(D / 'es/provs.json')
V = llegir(D / 'es/viu.json', {}); Z = llegir(D / 'cat/zona.json', {}); SN = llegir(D / 'cat/snap.json', {})
perK = {m['k']: m for m in MUNIS}; perG = {g['id']: g for g in GRID}
def dist(a, b, c, d): r = math.pi / 180; return math.hypot((d - b) * r * math.cos((a + c) / 2 * r), (c - a) * r) * 6371

# ---------------------------------------------------------------- Resum lleuger (dins de la pàgina)
MANTENIMENT = re.compile(r'piscin|legionel|plagues|gespa|decoratiu|arecastrum|papereres|drenatge|passarel|extintor|tala de|espais verds|jardiner')
accions = Counter(c['k'] for c in SN.get('contratos', []) if c['k'] and not MANTENIMENT.search(c['t'].lower()))
snap = {
    'gerado': max(filter(None, [V.get('gerado', ''), Z.get('gerado', ''), SN.get('gerado', '')]), default=''),
    'provs': {p: x['n'] for p, x in PROVS.items()},
    # municipis: k|nom|província|comarca|lat|lng|població|punt de la graella
    'munis': '\n'.join('|'.join([m['k'], m['n'], m['p'], m['c'], str(m['lat']), str(m['lng']), str(m['pop'] or 0), m['g'][1:]]) for m in MUNIS),
    'ica': [[e['cod'], e['nome'], e['lat'], e['lng']] + e['ult'] for e in V.get('ica', [])],
    'xema': [[e['cod'], e['nome'], e['lat'], e['lng'], e['k'], e['vent'][-1] if e.get('vent') else None, e.get('vent_alt', 10)] for e in Z.get('xema', []) if e.get('vent')],
    'grid': {g['id'][1:]: [g['lat'], g['lng']] + V.get('grid', {}).get('resum', {}).get(g['id'], [None] * 5) for g in GRID},
    'foc_sat': [{k: d[k] for k in ('lat', 'lng', 'd', 'h', 'frp', 'ind', 'persist')} for d in V.get('foc_sat', [])],
    'nitr': (Z.get('nitratos') or {}).get('zona', {}),
    'seca': {k: v['hidro'] for k, v in (Z.get('seca') or {}).items()},
    'emb': [[e['nome'], e['pct'], e['media']] for e in Z.get('embass', [])],
    'emb_muni': Z.get('emb_muni', {}),
    'rs': {k: p['rs_pct'] for k, p in (Z.get('pressoes') or {}).items() if 'rs_pct' in p},
    'rs_cat': Z.get('rs_cat'),
    'accions': dict(accions),
    'noticias': SN.get('noticias', []),
    'noticias_auto': SN.get('noticias_auto', [])[:200],
    'noticiasAutoData': SN.get('noticiasAutoData', ''), 'noticiasData': SN.get('noticiasData', ''),
    'fontes': {**(Z.get('fontes') or {}), **(V.get('fontes') or {}), 'grid': (V.get('grid') or {}).get('gerado', ''), 'zona': Z.get('gerado', '')},
}
s = json.dumps(snap, ensure_ascii=False, separators=(',', ':'))
open(D / 'snap.json', 'w').write(s)
print('resum lleuger', len(s), {k: len(json.dumps(v, ensure_ascii=False)) for k, v in snap.items() if len(json.dumps(v, ensure_ascii=False)) > 20000})

# ---------------------------------------------------------------- Compressió de les sèries XEMA (el navegador les torna a desplegar)
def serie_mitja_hora(llista, ncols):
    """[[t, v...], ...] cada 30 min -> {t0, n, c: [[...], ...]} amb buits com a null"""
    if not llista: return None
    import datetime as dt
    t0 = dt.datetime.fromisoformat(llista[0][0]); idx = {}
    for x in llista: idx[int((dt.datetime.fromisoformat(x[0]) - t0).total_seconds() // 1800)] = x[1:]
    n = max(idx) + 1
    return {'t0': llista[0][0], 'c': [[(idx.get(i) or [None] * ncols)[j] for i in range(n)] for j in range(ncols)]}
def xema_compacte(e):
    x = {k: e[k] for k in ('cod', 'nome', 'k', 'lat', 'lng', 'alt', 'hr', 'vent_alt') if k in e}
    if e.get('dias'):
        import datetime as dt
        d0 = dt.date.fromisoformat(e['dias'][0][0]); idx = {(dt.date.fromisoformat(r[0]) - d0).days: r[1:] for r in e['dias']}
        n = max(idx) + 1
        x['dias'] = {'d0': e['dias'][0][0], 'c': [[(idx.get(i) or [None] * 5)[j] for i in range(n)] for j in range(5)]}
    for c, nc in (('sh', 1), ('shp', 1), ('vent', 3)):
        v = serie_mitja_hora(e.get(c) or [], nc)
        if v: x[c] = v
    return x
def rels(ms, llista, n, radi):
    """Les n estacions més properes de cada municipi i totes les de menys de radi km"""
    out = set()
    for m in ms:
        ds = sorted((dist(m['lat'], m['lng'], e['lat'], e['lng']), i) for i, e in enumerate(llista))
        out |= {i for d, i in ds[:n]} | {i for d, i in ds if d <= radi}
    return [llista[i] for i in sorted(out)]

# ---------------------------------------------------------------- Paquets per província
per_prov = defaultdict(list)
for m in MUNIS: per_prov[m['p']].append(m)
mida = {}
for p, ms in sorted(per_prov.items()):
    la = [m['lat'] for m in ms]; lo = [m['lng'] for m in ms]
    bb = (min(la) - 0.25, min(lo) - 0.3, max(la) + 0.25, max(lo) + 0.3)
    dins = lambda e: bb[0] <= e['lat'] <= bb[2] and bb[1] <= e['lng'] <= bb[3]
    ks = {m['k'] for m in ms}
    gids = {m['g'] for m in ms}
    P = {'p': p, 'gerado': snap['gerado'], 'ica': rels(ms, V.get('ica', []), 3, 0),
         'mar': dict(V['mar'], punts=[x for x in V['mar']['punts'] if any(dist(m['lat'], m['lng'], x['lat'], x['lng']) <= 30 for m in ms)]) if V.get('mar') else None,
         'grid': {g: (V.get('grid') or {}).get('punts', {}).get(g) for g in gids if (V.get('grid') or {}).get('punts', {}).get(g)}}
    normais = {}
    if p in CAT:
        ZN = Z.get('normais', {})
        xd = [e for e in Z.get('xema', []) if e.get('dias')]; xv = [e for e in Z.get('xema', []) if e.get('vent')]
        xema = {e['cod']: e for e in rels(ms, xd, 2, 8) + rels(ms, xv, 2, 0)}.values()
        for k in ks | {e['k'] for e in xema if e.get('k')}:
            if k in ZN: normais[k] = ZN[k]
        P.update({
            'xema': [xema_compacte(e) for e in xema], 'seca': {k: v for k, v in Z.get('seca', {}).items() if k in ks}, 'embass': Z.get('embass', []),
            'emb_muni': {k: v for k, v in Z.get('emb_muni', {}).items() if k in ks}, 'rios': [dict(r, serie=r['serie'][-30:]) for r in rels(ms, Z.get('rios', []), 1, 0)],
            'aquifer': {k: v for k, v in Z.get('aquifer', {}).items() if k in ks}, 'pressoes': {k: dict(v, inspeccions=v.get('inspeccions', [])[:15]) for k, v in Z.get('pressoes', {}).items() if k in ks},
            'refugis': {k: v for k, v in Z.get('refugis', {}).items() if k in ks}, 'nitratos': {'area': {k: v for k, v in (Z.get('nitratos') or {}).get('area', {}).items() if k in ks}, 'stats': (Z.get('nitratos') or {}).get('stats', {})},
            'ar': rels(ms, SN.get('ar', []), 2, 0),
            'contratos': [c for c in SN.get('contratos', []) if (c['ab'] == 'municipal' and c['k'] in ks) or (c['ab'] != 'municipal' and c['pr'] in (p, ''))],
            'noticias_auto': [n for n in SN.get('noticias_auto', []) if n.get('pr') == p]})
        F = Z.get('foc') or {}
        coms = {m['c'] for m in ms}
        P['foc'] = {'munis': {k: v for k, v in (F.get('munis') or {}).items() if k in ks}, 'comarques': {c: v for c, v in (F.get('comarques') or {}).items() if c in coms},
                    'ano': F.get('ano'), 'anos_hist': F.get('anos_hist'), 'bombers': {'ate': (F.get('bombers') or {}).get('ate'), 'munis': {k: v for k, v in ((F.get('bombers') or {}).get('munis') or {}).items() if k in ks}}}
        PR = V.get('prev') or {}
        P['prev'] = {x: PR[x] for x in ('gerado', 'h0z', 'd0', 'fred_des', 'fred_gerado') if x in PR}
        P['prev']['punts'] = {g: PR['punts'][g] for g in gids if g in (PR.get('punts') or {})}
        P['prev']['fred'] = {g: PR['fred'][g] for g in gids if g in (PR.get('fred') or {})}
        PO = V.get('pollen') or {}
        P['pollen'] = {'gerado': PO.get('gerado'), 'd0': PO.get('d0'), 'punts': {g: PO['punts'][g] for g in gids if g in (PO.get('punts') or {})}}
    for k in ks:
        if k not in normais and k in NORMWC: normais[k] = dict(NORMWC[k], font='wc')
    for g in gids:
        if g in NORMWC: normais[g] = dict(NORMWC[g], font='wc')
    P['normais'] = normais
    s = json.dumps(P, ensure_ascii=False, separators=(',', ':'))
    open(OUTP / (p + '.json'), 'w').write(s)
    mida[p] = len(s)
print('paquets', len(mida), 'mida total', sum(mida.values()), '| Catalunya', {p: mida[p] for p in CAT}, '| la resta, mitjana', round(sum(v for p, v in mida.items() if p not in CAT) / max(1, len(mida) - 4)))
