"""Monta data/cat/zona.json: dades riques de tota Catalunya (Meteocat, ACA, Generalitat): temperatura, pluja i vent observats,
normals de l'Atles Climàtic, sequera, embassaments, rius, nitrats, aqüífers, pressions, incendis i Bombers.
L'aire, els satèl·lits, la previsió i la mar són a espanya.py (tot l'Estat).
Ús: python3 -I zona_snapshot.py <carpeta del projecte>"""
import csv, datetime as dt, io, json, math, pathlib, re, statistics, subprocess, sys, time, unicodedata, urllib.parse
from collections import Counter, defaultdict

R = pathlib.Path(sys.argv[1]).resolve()
OUT = R / 'data/cat'; OUT.mkdir(parents=True, exist_ok=True)
API = 'https://analisi.transparenciacatalunya.cat/resource/'
AGORA = dt.datetime.now(dt.timezone.utc)
from zoneinfo import ZoneInfo
MAD = ZoneInfo('Europe/Madrid')
HOJE = AGORA.astimezone(MAD).date()

def baixar(url, tentativas=3):
    for t in range(tentativas):
        r = subprocess.run(['curl', '-s', '-f', '--max-time', '180', url], capture_output=True)
        if r.returncode == 0 and r.stdout: return r.stdout
        time.sleep(4 * (t + 1))
    raise RuntimeError('falhou: ' + url[:120])

def q(ds, **p):
    p.setdefault('limit', 50000)
    u = API + ds + '.json?' + urllib.parse.urlencode({('$' + k): v for k, v in p.items()})
    return json.loads(baixar(u))
def qtot(ds, **p):
    """Consulta paginada (més de 50.000 files)."""
    out, off = [], 0
    while True:
        lot = q(ds, offset=off, **p)
        out += lot
        if len(lot) < p.get('limit', 50000): return out
        off += len(lot)

def norm(s):
    s = unicodedata.normalize('NFD', str(s or '').lower())
    return ' '.join(''.join(c for c in s if c.isalnum() or c in " '").replace("'", ' ').split())

def chave_invertida(nome):
    """'la Canonja' -> 'canonja la' ; "l'Aleixar" -> 'aleixar l'."""
    n = nome.strip()
    for art in ("l'", 'el ', 'la ', 'les ', 'els '):
        if n.lower().startswith(art):
            return norm(n[len(art):] + ' ' + art.strip())
    return norm(n)

def dist_km(a, b, c, d):
    r = math.pi / 180
    x = (d - b) * r * math.cos((a + c) / 2 * r); y = (c - a) * r
    return math.hypot(x, y) * 6371

MUNIS = [m for m in json.load(open(R / 'data/es/munis.json')) if m['k'][:2] in ('08', '17', '25', '43')]
KS = {m['k'] for m in MUNIS}
COMARCA = {m['k']: m['c'] for m in MUNIS}
def k5(c):
    """Codi de municipi de 6 dígits (Idescat) o de 5 (INE) -> 5 dígits, si és de Catalunya."""
    c = str(c or '').strip()
    if not c.isdigit(): return ''
    for x in (c.zfill(5), c.zfill(6)[:5]):
        if x in KS: return x
    return ''

porNomeInv = {chave_invertida(m['n']): m['k'] for m in MUNIS}
porNome = {norm(m['n']): m['k'] for m in MUNIS}
def k_de_nome(nome):
    n = norm(nome)
    return porNome.get(n) or porNomeInv.get(n) or porNomeInv.get(norm(nome.replace(',', ' ')))

S = {'gerado': AGORA.isoformat(timespec='minutes'), 'fontes': {}}

# ---------------------------------------------------------------- Clima: normais 1991–2020 por município (Atles Climàtic)
MES = ['gener', 'febrer', 'marc', 'abril', 'maig', 'juny', 'juliol', 'agost', 'setembre', 'octubre', 'novembre', 'desembre']
VAR = {'Temperatura màxima mitjana': 'tx', 'Temperatura mínima mitjana': 'tn', 'Temperatura mitjana': 'tm', 'Precipitació mitjana': 'p'}
normais = defaultdict(dict)
for r in q('9ehv-pmf5'):
    v = VAR.get(r['variable']); k = k5(r['codi_municipi'])
    if v and k: normais[k][v] = [float(r[m]) for m in MES]
EXT = {'Dies de calor (TX >= 30 ºC)': 'calor', 'Dies tòrrids (TX >= 35 ºC)': 'torrid', 'Nits tropicals (TN >= 20 ºC)': 'tropical', 'Dies de glaçada (TN < 0 ºC)': 'glacada'}
for r in q('tqdx-tz5i'):
    v = EXT.get(r['variable']); k = k5(r['codi_municipi'])
    if v and k: normais[k][v] = round(float(r['valor']), 1)
S['normais'] = normais
print('normais', len(normais))

# ---------------------------------------------------------------- Meteo: XEMA (Meteocat)
xe = q('yqwd-vj5e', where="nom_estat_ema='Operativa'")
estX = []
for e in xe:
    k = k5(e.get('codi_municipi'))
    estX.append({'cod': e['codi_estacio'], 'nome': e['nom_estacio'], 'k': k, 'lat': float(e['latitud']), 'lng': float(e['longitud']), 'alt': float(e['altitud'])})
desde_d = (HOJE - dt.timedelta(days=40)).isoformat()
diarias = qtot('7bvh-jvq2', select='codi_estacio,data_lectura,codi_variable,valor', order='data_lectura,codi_estacio,codi_variable', where=f"codi_variable in ('1000','1001','1002','1300','1700') AND data_lectura >= '{desde_d}'")
DV = {'1000': 'tm', '1001': 'tx', '1002': 'tn', '1300': 'p', '1700': 'et0'}
dias = defaultdict(lambda: defaultdict(dict))
for r in diarias:
    try: dias[r['codi_estacio']][r['data_lectura'][:10]][DV[r['codi_variable']]] = float(r['valor'])
    except (ValueError, KeyError): pass
desde_h = (AGORA - dt.timedelta(hours=30)).strftime('%Y-%m-%dT%H:%M:%S')
semi = qtot('nzvn-apee', select='codi_estacio,data_lectura,codi_variable,valor_lectura', where=f"codi_variable in ('32','35','33','30','31','50','46','47','56') AND data_lectura >= '{desde_h}'", order='data_lectura,codi_estacio,codi_variable')
sh = defaultdict(list)
for r in semi:
    try: sh[r['codi_estacio']].append([r['data_lectura'][:16], r['codi_variable'], float(r['valor_lectura'])])
    except ValueError: pass
for e in estX:
    e['dias'] = [[d] + [v.get(c) for c in ('tm', 'tx', 'tn', 'p', 'et0')] for d, v in sorted(dias[e['cod']].items())]
    e['sh'] = [[t, v] for t, c, v in sh[e['cod']] if c == '32']
    e['shp'] = [[t, v] for t, c, v in sh[e['cod']] if c == '35']
    hr = [v for t, c, v in sh[e['cod']] if c == '33']
    e['hr'] = hr[-1] if hr else None
    # vent: a 10 m (30/31/50) si l'estació el mesura; si no, a 2 m (46/47/56)
    vv = defaultdict(dict)
    for t, c, v in sh[e['cod']]:
        if c in ('30', '31', '50', '46', '47', '56'): vv[t][c] = v
    alt10 = any('30' in x for x in vv.values())
    cv, cd, cr = ('30', '31', '50') if alt10 else ('46', '47', '56')
    e['vent'] = [[t, x.get(cv), x.get(cd), x.get(cr)] for t, x in sorted(vv.items()) if x.get(cv) is not None and x.get(cd) is not None]
    e['vent_alt'] = 10 if alt10 else 2
S['xema'] = estX
S['fontes']['xema'] = max((e['sh'][-1][0] for e in estX if e['sh']), default='')
print('XEMA', len(estX), 'estacions,', sum(1 for e in estX if e['dias']), 'amb dades diàries,', sum(1 for e in estX if e['vent']), 'amb vent', S['fontes']['xema'])

# ---------------------------------------------------------------- Refúgios climáticos
S['refugis'] = {k5(r['codi_municipi']): int(r['count']) for r in q('9gu7-iwci', select='codi_municipi,count(*)', group='codi_municipi') if k5(r['codi_municipi'])}

# ---------------------------------------------------------------- Seca (ACA): último estado declarado por município
seca = {}
for r in sorted(q('i5n8-43cw'), key=lambda r: r['data_canvi_estat_sequera']):
    if not k5(r['codi_municipi']): continue
    seca[k5(r['codi_municipi'])] = {'unidade': r['unitat_explotaci'], 'hidro': r['estat_sequera_hidrol_gic'], 'pluvio': r['estat_sequera_pluviom_tric'], 'desde': r['data_canvi_estat_sequera'][:10]}
S['seca'] = seca

# ---------------------------------------------------------------- Embassaments (ACA): tots els de les conques internes
def doy(d): return d.timetuple().tm_yday
EMB = {  # coordenades aproximades de la presa
    'Embassament de Sau (Vilanova de Sau)': (41.970, 2.395), 'Embassament de Susqueda (Osor)': (41.985, 2.522), 'Embassament de la Baells (Cercs)': (42.130, 1.870),
    'Embassament de la Llosa del Cavall (Navès)': (42.120, 1.597), 'Embassament de Sant Ponç (Clariana de Cardener)': (41.965, 1.600), 'Embassament de Darnius Boadella (Darnius)': (42.355, 2.812),
    'Embassament de Foix (Castellet i la Gornal)': (41.258, 1.643), 'Embassament de Siurana (Cornudella de Montsant)': (41.260, 0.935), 'Embassament de Riudecanyes': (41.140, 0.958)}
rows = qtot('gn9e-3qhr', select='estaci,dia,percentatge_volum_embassat,volum_embassat', where="estaci in (" + ','.join("'" + n.replace("'", "''") + "'" for n in EMB) + ")", order='estaci,dia')
per = defaultdict(list)
for r in rows:
    if r.get('percentatge_volum_embassat'): per[r['estaci']].append((dt.date.fromisoformat(r['dia'][:10]), float(r['percentatge_volum_embassat']), float(r.get('volum_embassat') or 'nan')))
emb = []
for nome, (la, lo) in EMB.items():
    serie = per.get(nome)
    if not serie: continue
    ult = serie[-1]; alvo = doy(ult[0]); hist = defaultdict(list)
    for d, p, _ in serie:
        if d.year < ult[0].year and min(abs(doy(d) - alvo), 366 - abs(doy(d) - alvo)) <= 3: hist[d.year].append(p)
    por_ano = {a: sum(v) / len(v) for a, v in hist.items()}
    if not por_ano: continue
    emb.append({'nome': nome.split(' (')[0].replace('Embassament de ', ''), 'id': nome, 'lat': la, 'lng': lo, 'd': ult[0].isoformat(), 'pct': ult[1], 'hm3': ult[2],
                'media': round(statistics.mean(por_ano.values()), 1), 'min': round(min(por_ano.values()), 1), 'max': round(max(por_ano.values()), 1),
                'anos': [min(por_ano), max(por_ano)], 'ano_passado': round(por_ano.get(ult[0].year - 1, float('nan')), 1),
                'serie': [[d.isoformat(), p] for d, p, _ in serie[-120:]]})
S['embass'] = emb
# Quins embassaments compten per a cada municipi: els del seu sistema d'abastament; si no en té, els de menys de 35 km
UNITAT = {'Embassament Ter- Llobregat': ['Sau', 'Susqueda', 'la Baells', 'la Llosa del Cavall', 'Sant Ponç'], 'Embassament del Ter': ['Sau', 'Susqueda'],
          'Embassament del Llobregat': ['la Baells', 'la Llosa del Cavall', 'Sant Ponç'], 'Embassament Darnius- Boadella': ['Darnius Boadella'], 'Riudecanyes': ['Riudecanyes']}
emb_muni = {}
for m in MUNIS:
    u = (seca.get(m['k']) or {}).get('unidade')
    noms = UNITAT.get(u) or [e['nome'] for e in sorted(emb, key=lambda e: dist_km(m['lat'], m['lng'], e['lat'], e['lng'])) if dist_km(m['lat'], m['lng'], e['lat'], e['lng']) <= 35][:2]
    if noms: emb_muni[m['k']] = noms
S['emb_muni'] = emb_muni
print('embassaments', [(e['nome'], e['pct'], e['media']) for e in emb], '| municipis amb embassament', len(emb_muni))

# ---------------------------------------------------------------- Rius (ACA): cabal d'avui i mediana del mes (la mediana es calcula un cop al mes)
from pyproj import Transformer
utm = Transformer.from_crs('EPSG:25831', 'EPSG:4326', always_xy=True)
CACHE = R / 'data/cache'; CACHE.mkdir(parents=True, exist_ok=True)
mes = '%02d' % HOJE.month
desde60 = (HOJE - dt.timedelta(days=60)).isoformat()
rec = qtot('hprm-xuw7', select='codi_estacio,estacio,subconca,dia,valor,utm_x,utm_y', where=f"tipus_variable='Cabal riu' AND dia >= '{desde60}'", order='codi_estacio,dia')
cf = CACHE / 'rius_mes.json'
st = {}
try:
    c = json.load(open(cf))
    if c.get('mes') == HOJE.strftime('%Y-%m'): st = c['st']
except Exception: pass
if not st:
    hist = qtot('hprm-xuw7', select='codi_estacio,dia,valor', where=f"tipus_variable='Cabal riu' AND date_extract_m(dia)={HOJE.month} AND dia < '{HOJE.year}-01-01'", order='codi_estacio,dia')
    vals = defaultdict(list); des = {}
    for r in hist:
        if r.get('valor') not in (None, ''):
            vals[r['codi_estacio']].append(float(r['valor'])); des.setdefault(r['codi_estacio'], r['dia'][:4])
    for cod, v in vals.items():
        if len(v) >= 60:
            qq = statistics.quantiles(v, n=4)
            st[cod] = {'mediana': round(statistics.median(v), 3), 'p25': round(qq[0], 3), 'p75': round(qq[2], 3), 'desde': des[cod]}
    json.dump({'mes': HOJE.strftime('%Y-%m'), 'st': st}, open(cf, 'w'))
serie = defaultdict(list); info = {}
for r in rec:
    if r.get('valor') in (None, ''): continue
    serie[r['codi_estacio']].append([r['dia'][:10], float(r['valor'])]); info[r['codi_estacio']] = r
rios = []
for cod, sr in serie.items():
    if cod not in st or not sr: continue
    r = info[cod]
    try: lng, lat = utm.transform(float(r['utm_x']), float(r['utm_y']))
    except (TypeError, ValueError): continue
    rios.append({'cod': cod, 'rio': re.sub(r'^(El|La|Els|Les) ', lambda x: x.group(1).lower() + ' ', (r.get('subconca') or '').strip()) or r['estacio'], 'nome': r['estacio'].replace('Aforament - ', ''), 'lat': round(lat, 5), 'lng': round(lng, 5),
                 'd': sr[-1][0], 'v': sr[-1][1], 'mediana_mes': st[cod]['mediana'], 'p25': st[cod]['p25'], 'p75': st[cod]['p75'], 'desde': st[cod]['desde'], 'serie': sr[-60:]})
S['rios'] = rios
print('rius', len(rios), 'estacions amb mediana del mes', len(st))

# ---------------------------------------------------------------- Nitrats (zones vulnerables, ACA 2021 + Ordre TER/62/2026) i aqüífers
ZV = json.load(open(R / 'data/es/zv.json'))
S['nitratos'] = {'zona': {k: v for k, v in ZV['zona'].items() if k in KS}, 'area': {k: v for k, v in ZV['area'].items() if k in KS}, 'stats': ZV['stats']}
MAS_NITRATOS = {'Baix Francolí', 'Alt Camp', 'Baix Camp', 'Prades - alt Francolí', 'Llaberia - Prades meridional'}
pz = q('6899-hrme', select='codi_ine_municipi,massa_d_aigua,count(*)', group='codi_ine_municipi,massa_d_aigua')
mas = defaultdict(Counter)
for r in pz:
    k = k5(r.get('codi_ine_municipi'))
    if k: mas[k][r['massa_d_aigua']] += int(r['count'])
aq = {}
for k, c in mas.items():
    nomes = [n for n, _ in c.most_common()]
    aq[k] = {'massas': nomes[:2], 'nitratos': any(n in MAS_NITRATOS for n in nomes[:2])}
S['aquifer'] = aq
print('nitrats', len(S['nitratos']['zona']), '| aqüífers', len(aq))

# ---------------------------------------------------------------- Pressions i indústria
press = defaultdict(lambda: {'abocaments': 0, 'perillosos': 0, 'sobreeixidors': 0, 'inspeccions': []})
for r in q('rneu-w4f4', select='terme_municipal,mat_ria_perillosa,count(*)', group='terme_municipal,mat_ria_perillosa'):
    k = k_de_nome(r['terme_municipal'])
    if k:
        press[k]['abocaments'] += int(r['count'])
        if r.get('mat_ria_perillosa') in (True, 'true'): press[k]['perillosos'] += int(r['count'])
for r in q('qb78-67ft', select='terme_municipal,count(*)', group='terme_municipal'):
    k = k_de_nome(r['terme_municipal'])
    if k: press[k]['sobreeixidors'] += int(r['count'])
for r in q('jsgs-5iiu', order='programa DESC'):
    k = k_de_nome(r.get('municipi', ''))
    if k: press[k]['inspeccions'].append([r['programa'].replace('PROG. ', ''), r['nom_establiment'], (r.get('enllac') or {}).get('url', ''), r.get('grup_activitat', '')])
anyr = str(HOJE.year - 2)
for r in q('63re-p88u', select='codi_ine,classe_residu,sum(quantitat_anual)', where=f"any='{anyr}'", group='codi_ine,classe_residu'):
    k = k5(r.get('codi_ine'))
    if k: press[k]['ri_perigo' if r['classe_residu'] == 'Perillós' else 'ri_nao'] = round(float(r['sum_quantitat_anual']))
rs_cat = q('69zu-w48s', select='sum(total_recollida_selectiva),sum(generaci_residus_municipal),sum(poblaci)', where=f"any='{anyr}'")[0]
for r in q('69zu-w48s', where=f"any='{anyr}'"):
    k = k5(r.get('codi_municipi'))
    if not k: continue
    p = press[k]
    try: p['rs_pct'] = float(r['r_s_r_m_total']); p['kg_hab_dia'] = float(r['kg_hab_dia']); p['pop'] = int(r['poblaci'])
    except (KeyError, ValueError): pass
for p in press.values(): p['inspeccions'] = p['inspeccions'][:30]
S['pressoes'] = press
S['rs_cat'] = {'pct': round(100 * float(rs_cat['sum_total_recollida_selectiva']) / float(rs_cat['sum_generaci_residus_municipal']), 1),
               'kg_hab_dia': round(1000 * float(rs_cat['sum_generaci_residus_municipal']) / float(rs_cat['sum_poblaci']) / 366, 2), 'ano': int(anyr)}
print('pressions', len(press), 'rs_cat', S['rs_cat'])

# ---------------------------------------------------------------- Foc: incendis forestals (any en curs i mitjana) i sortides dels Bombers
ano = qtot('9r29-e8ha', order='data_incendi')
hist = q('bks7-dkfd', select='codi_municipi,date_extract_y(data_incendi) as y,count(*) as n,sum(haforestal) as ha', group='codi_municipi,y')
anos_hist = sorted({int(r['y']) for r in hist})
foc = defaultdict(lambda: {'ano_n': 0, 'ano_ha': 0.0, 'ano_ult': '', 'hist_n': 0, 'hist_ha': 0.0})
com_ano = defaultdict(lambda: {'n': 0, 'ha': 0.0, 'ult': ''}); com_hist = defaultdict(lambda: defaultdict(lambda: [0, 0.0]))
for r in ano:
    k = k5(r.get('codi_municipi'))
    if not k: continue
    f = foc[k]; ha = float(r.get('haforestal') or 0); f['ano_n'] += 1; f['ano_ha'] += ha; f['ano_ult'] = max(f['ano_ult'], r['data_incendi'][:10])
    c = com_ano[COMARCA[k]]; c['n'] += 1; c['ha'] += ha; c['ult'] = max(c['ult'], r['data_incendi'][:10])
for r in hist:
    k = k5(r.get('codi_municipi'))
    if not k: continue
    foc[k]['hist_n'] += int(r['n']); foc[k]['hist_ha'] += float(r['ha'] or 0)
    h = com_hist[COMARCA[k]][int(r['y'])]; h[0] += int(r['n']); h[1] += float(r['ha'] or 0)
na = len(anos_hist) or 1
for f in foc.values():
    f['media_n'] = round(f.pop('hist_n') / na, 1); f['media_ha'] = round(f.pop('hist_ha') / na, 2); f['ano_ha'] = round(f['ano_ha'], 2)
comarques = {}
for c in set(COMARCA.values()):
    a = com_ano.get(c, {'n': 0, 'ha': 0.0, 'ult': ''})
    comarques[c] = {'area_ano': {'n': a['n'], 'ha': round(a['ha'], 1), 'ult': a['ult']}, 'area_hist': [[y, com_hist[c][y][0], round(com_hist[c][y][1], 1)] for y in anos_hist]}
S['foc'] = {'munis': foc, 'ano': int(AGORA.year), 'anos_hist': [anos_hist[0], anos_hist[-1]] if anos_hist else [], 'comarques': comarques}
bomb = q('g2ay-3vnj', select='codi_ine,tal_nom_alarma,count(*)', where=f"any='{AGORA.year}' AND tga_nom_grupo='incendi vegetació'", group='codi_ine,tal_nom_alarma')
ult_b = q('g2ay-3vnj', select='max(act_dat_actuacio)')[0]['max_act_dat_actuacio'][:10]
bv = defaultdict(dict)
for r in bomb:
    k = k5(str(r.get('codi_ine') or '').zfill(5))
    if k: bv[k][r['tal_nom_alarma'].replace('Incendi vegetació ', '')] = int(r['count'])
S['foc']['bombers'] = {'ate': ult_b, 'munis': bv}
print('foc: any', len(ano), 'incendis | municipis amb incendis', len(foc), '| bombers fins al', ult_b, len(bv))

json.dump(S, open(OUT / 'zona.json', 'w'), ensure_ascii=False, separators=(',', ':'))
print('bytes', (OUT / 'zona.json').stat().st_size)
