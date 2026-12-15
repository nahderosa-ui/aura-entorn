"""Monta data/v12/zona.json: o estado de cada município (ar, calor, chuva, seca, água, nitratos, pressões).
Uso: python3 -I zona_snapshot.py <pasta do projeto>"""
import csv, datetime as dt, io, json, math, pathlib, statistics, subprocess, sys, time, unicodedata, urllib.parse
from collections import Counter, defaultdict

R = pathlib.Path(sys.argv[1]).resolve()
OUT = R / 'data/v12'; OUT.mkdir(parents=True, exist_ok=True)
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

MUNIS = json.load(open(R / 'data/munis_pts.json'))
CODES = json.load(open(R / 'data/codes.json'))
for m in MUNIS: m['k'] = CODES[m['n']]
KS = [m['k'] for m in MUNIS]
INLIST = ','.join("'" + k + "'" for k in KS)
porNomeInv = {chave_invertida(m['n']): m['k'] for m in MUNIS}
porNome = {norm(m['n']): m['k'] for m in MUNIS}
def k_de_nome(nome):
    n = norm(nome)
    return porNome.get(n) or porNomeInv.get(n) or porNomeInv.get(norm(nome.replace(',', ' ')))

S = {'gerado': AGORA.isoformat(timespec='minutes'), 'fontes': {}}

# ---------------------------------------------------------------- Ar: ICA (MITECO), última hora, 24 h e previsão
def ler_ica(nome):
    txt = baixar('https://ica.miteco.es/datos/' + nome).decode('utf-8')
    linhas = []
    for r in csv.DictReader(io.StringIO(txt)):
        try: lat, lng = float(r['latitud']), float(r['longitud'])
        except ValueError: continue
        if not (40.88 <= lat <= 41.42 and 0.72 <= lng <= 1.58): continue
        if r['indice'] in ('', None): continue
        i = int(r['indice'])
        linhas.append({'cod': r['cod_estacion'], 'nome': r['nombre'], 'tipo': r['tipo'], 'lat': lat, 'lng': lng, 'ativa': r['activa'] == 'true',
                       't': r['fecha'], 'i': (i // 10 if i >= 10 else i), 'parcial': i >= 10, 'por': r['debido_a']})
    return linhas
est = {}
for arq, campo in (('ica-ultimas-24-horas.csv', 'h24'), ('ica-ultima-hora.csv', 'ult'), ('ica-previsto.csv', 'prev')):
    for l in ler_ica(arq):
        e = est.setdefault(l['cod'], {'cod': l['cod'], 'nome': l['nome'], 'tipo': l['tipo'], 'lat': l['lat'], 'lng': l['lng'], 'h24': [], 'prev': []})
        reg = [l['t'], l['i'], l['por'], 1 if l['parcial'] else 0]
        if campo == 'ult': e['ult'] = reg
        else: e[campo].append(reg)
for e in est.values():
    for c in ('h24', 'prev'): e[c] = sorted({r[0]: r for r in e[c]}.values())
    if 'ult' not in e and e['h24']: e['ult'] = e['h24'][-1]
S['ica'] = sorted([e for e in est.values() if e.get('ult')], key=lambda e: e['nome'])
S['fontes']['ica'] = max((e['ult'][0] for e in S['ica']), default='')
print('ICA estações', len(S['ica']), S['fontes']['ica'])

# ---------------------------------------------------------------- Clima: normais 1991–2020 por município (Atles Climàtic)
MES = ['gener', 'febrer', 'marc', 'abril', 'maig', 'juny', 'juliol', 'agost', 'setembre', 'octubre', 'novembre', 'desembre']
VAR = {'Temperatura màxima mitjana': 'tx', 'Temperatura mínima mitjana': 'tn', 'Temperatura mitjana': 'tm', 'Precipitació mitjana': 'p'}
normais = defaultdict(dict)
for r in q('9ehv-pmf5', where=f'codi_municipi in ({INLIST})'):
    v = VAR.get(r['variable'])
    if v: normais[r['codi_municipi']][v] = [float(r[m]) for m in MES]
EXT = {'Dies de calor (TX >= 30 ºC)': 'calor', 'Dies tòrrids (TX >= 35 ºC)': 'torrid', 'Nits tropicals (TN >= 20 ºC)': 'tropical', 'Dies de glaçada (TN < 0 ºC)': 'glacada'}
for r in q('tqdx-tz5i', where=f'codi_municipi in ({INLIST})'):
    v = EXT.get(r['variable'])
    if v: normais[r['codi_municipi']][v] = round(float(r['valor']), 1)
S['normais'] = normais
print('normais', len(normais))

# ---------------------------------------------------------------- Meteo: XEMA (Meteocat)
xe = q('yqwd-vj5e', where="nom_comarca in ('Baix Camp','Tarragonès') AND nom_estat_ema='Operativa'")
estX = []
for e in xe:
    k = e['codi_municipi'] if e['codi_municipi'] in KS else ''
    estX.append({'cod': e['codi_estacio'], 'nome': e['nom_estacio'], 'k': k, 'lat': float(e['latitud']), 'lng': float(e['longitud']), 'alt': float(e['altitud'])})
codsX = ','.join("'" + e['cod'] + "'" for e in estX)
desde_d = (HOJE - dt.timedelta(days=40)).isoformat()
diarias = q('7bvh-jvq2', select='codi_estacio,data_lectura,codi_variable,valor', where=f"codi_estacio in ({codsX}) AND codi_variable in ('1000','1001','1002','1300','1700') AND data_lectura >= '{desde_d}'")
DV = {'1000': 'tm', '1001': 'tx', '1002': 'tn', '1300': 'p', '1700': 'et0'}
dias = defaultdict(lambda: defaultdict(dict))
for r in diarias:
    try: dias[r['codi_estacio']][r['data_lectura'][:10]][DV[r['codi_variable']]] = float(r['valor'])
    except (ValueError, KeyError): pass
desde_h = (AGORA - dt.timedelta(hours=30)).strftime('%Y-%m-%dT%H:%M:%S')
semi = q('nzvn-apee', select='codi_estacio,data_lectura,codi_variable,valor_lectura', where=f"codi_estacio in ({codsX}) AND codi_variable in ('32','35','33','30','31','50','46','47','56') AND data_lectura >= '{desde_h}'", order='data_lectura')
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
print('XEMA', [(e['cod'], len(e['dias']), len(e['sh'])) for e in estX], S['fontes']['xema'])

# ---------------------------------------------------------------- Refúgios climáticos
S['refugis'] = {r['codi_municipi']: int(r['count']) for r in q('9gu7-iwci', select='codi_municipi,count(*)', where=f'codi_municipi in ({INLIST})', group='codi_municipi')}

# ---------------------------------------------------------------- Seca (ACA): último estado declarado por município
seca = {}
for r in sorted(q('i5n8-43cw', where=f'codi_municipi in ({INLIST})'), key=lambda r: r['data_canvi_estat_sequera']):
    seca[r['codi_municipi']] = {'unidade': r['unitat_explotaci'], 'hidro': r['estat_sequera_hidrol_gic'], 'pluvio': r['estat_sequera_pluviom_tric'], 'desde': r['data_canvi_estat_sequera'][:10]}
S['seca'] = seca

# ---------------------------------------------------------------- Reservatórios (ACA)
def doy(d): return d.timetuple().tm_yday
emb = []
for nome in ('Embassament de Siurana (Cornudella de Montsant)', 'Embassament de Riudecanyes'):
    rows = q('gn9e-3qhr', select='dia,percentatge_volum_embassat,volum_embassat', where=f"estaci='{nome}'", order='dia')
    serie = [(dt.date.fromisoformat(r['dia'][:10]), float(r['percentatge_volum_embassat']), float(r.get('volum_embassat') or 'nan')) for r in rows if r.get('percentatge_volum_embassat')]
    ult = serie[-1]
    alvo = doy(ult[0])
    hist = defaultdict(list)
    for d, p, _ in serie:
        if d.year < ult[0].year and min(abs(doy(d) - alvo), 366 - abs(doy(d) - alvo)) <= 3: hist[d.year].append(p)
    por_ano = {a: sum(v) / len(v) for a, v in hist.items()}
    emb.append({'nome': nome.split(' (')[0].replace('Embassament de ', ''), 'id': nome, 'd': ult[0].isoformat(), 'pct': ult[1], 'hm3': ult[2],
                'media': round(statistics.mean(por_ano.values()), 1), 'min': round(min(por_ano.values()), 1), 'max': round(max(por_ano.values()), 1),
                'anos': [min(por_ano), max(por_ano)], 'ano_passado': round(por_ano.get(ult[0].year - 1, float('nan')), 1),
                'serie': [[d.isoformat(), p] for d, p, _ in serie[-120:]]})
S['embass'] = emb
print('embassaments', [(e['nome'], e['pct'], e['media']) for e in emb])

# ---------------------------------------------------------------- Rios (ACA): vazão de hoje e mediana do mês
from pyproj import Transformer
utm = Transformer.from_crs('EPSG:25831', 'EPSG:4326', always_xy=True)
rios = []
for cod, rio in (('EA079', 'Francolí'), ('EA014', 'Riera de Riudecanyes'), ('EA007', 'Gaià')):
    rows = q('hprm-xuw7', select='dia,valor,estacio,utm_x,utm_y', where=f"codi_estacio='{cod}' AND tipus_variable='Cabal riu'", order='dia')
    serie = [(r['dia'][:10], float(r['valor'])) for r in rows if r.get('valor') not in (None, '')]
    ult = serie[-1]; mes = ult[0][5:7]; ano = ult[0][:4]
    do_mes = [v for d, v in serie if d[5:7] == mes and d[:4] < ano]
    lng, lat = utm.transform(float(rows[-1]['utm_x']), float(rows[-1]['utm_y']))
    rios.append({'cod': cod, 'rio': rio, 'nome': rows[-1]['estacio'].replace('Aforament - ', ''), 'lat': round(lat, 5), 'lng': round(lng, 5),
                 'd': ult[0], 'v': ult[1], 'mediana_mes': round(statistics.median(do_mes), 3), 'p25': round(statistics.quantiles(do_mes, n=4)[0], 3),
                 'p75': round(statistics.quantiles(do_mes, n=4)[2], 3), 'desde': serie[0][0][:4], 'serie': [[d, v] for d, v in serie[-60:]]})
S['rios'] = rios
print('rios', [(r['rio'], r['v'], r['mediana_mes'], r['d']) for r in rios])

# ---------------------------------------------------------------- Nitratos e aquíferos
ZV = {  # Fitxes de les zones vulnerables (ACA, 2021), zona 4; Ordre TES/80/2021
  'Decret 283/1998': ['les Borges del Camp', 'Botarell', 'Cambrils', 'Montbrió del Camp', 'Mont-roig del Camp', 'el Morell', 'els Pallaresos', 'Perafort', 'la Pobla de Mafumet', 'Reus', 'Riudoms', 'la Secuita', 'la Selva del Camp', 'Vilallonga del Camp', "Vilanova d'Escornalbou", 'Vinyols i els Arcs'],
  'Decret 476/2004': ['Constantí', 'Salou', 'Vila-seca'],
  'Ordre TES/80/2021': ['Alforja', 'Creixell', 'Maspujols', 'Roda de Berà']}
zv = {}
for norma, nomes in ZV.items():
    for n in nomes:
        k = k_de_nome(n); assert k, n
        zv[k] = norma
S['nitratos'] = {'zona': zv, 'stats': {'ano': 2020, 'pontos': 41, 'mediana': 44.8, 'p90': 109.0, 'pct50': 45.0}}
MAS_NITRATOS = {'Baix Francolí', 'Alt Camp', 'Baix Camp', 'Prades - alt Francolí', 'Llaberia - Prades meridional'}
k5 = ','.join("'" + k[:5] + "'" for k in KS)
pz = q('6899-hrme', select='codi_ine_municipi,massa_d_aigua,count(*)', where=f'codi_ine_municipi in ({k5})', group='codi_ine_municipi,massa_d_aigua')
mas = defaultdict(Counter)
for r in pz: mas[r['codi_ine_municipi']][r['massa_d_aigua']] += int(r['count'])
aq = {}
for k in KS:
    c = mas.get(k[:5])
    if c:
        nomes = [n for n, _ in c.most_common()]
        aq[k] = {'massas': nomes[:2], 'nitratos': any(n in MAS_NITRATOS for n in nomes[:2])}
S['aquifer'] = aq
print('aquiferos', len(aq), Counter(tuple(v['massas'][:1]) for v in aq.values()).most_common(6))

# ---------------------------------------------------------------- Pressões e indústria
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
for r in q('63re-p88u', select='codi_ine,classe_residu,sum(quantitat_anual)', where=f"any='2024' AND codi_ine in ({INLIST})", group='codi_ine,classe_residu'):
    p = press[r['codi_ine']]
    p['ri_perigo' if r['classe_residu'] == 'Perillós' else 'ri_nao'] = round(float(r['sum_quantitat_anual']))
rs_cat = q('69zu-w48s', select='sum(total_recollida_selectiva),sum(generaci_residus_municipal),sum(poblaci)', where="any='2024'")[0]
for r in q('69zu-w48s', where=f"any='2024' AND codi_municipi in ({INLIST})"):
    p = press[r['codi_municipi']]
    p['rs_pct'] = float(r['r_s_r_m_total']); p['kg_hab_dia'] = float(r['kg_hab_dia']); p['pop'] = int(r['poblaci'])
S['pressoes'] = press
S['rs_cat'] = {'pct': round(100 * float(rs_cat['sum_total_recollida_selectiva']) / float(rs_cat['sum_generaci_residus_municipal']), 1),
               'kg_hab_dia': round(1000 * float(rs_cat['sum_generaci_residus_municipal']) / float(rs_cat['sum_poblaci']) / 366, 2), 'ano': 2024}
print('pressoes', len(press), 'rs_cat', S['rs_cat'])
print('inspecoes', {porNome.get(norm(m['n'])) and m['n']: len(press[m['k']]['inspeccions']) for m in MUNIS if press[m['k']]['inspeccions']})

# ---------------------------------------------------------------- Foc
# Satélite: VIIRS (NOAA-20 e NOAA-21), arquivos públicos da NASA FIRMS, Europa, 7 dias
from shapely.geometry import shape, Point
GEO = [(f['properties']['k'], shape(f['geometry'])) for f in json.load(open(R / 'data/base_munis.json'))['features']]
INDUSTRIA = [('complex petroquímic nord', 41.160, 41.205, 1.190, 1.262), ('complex petroquímic sud', 41.088, 41.135, 1.130, 1.215)]
det = []
for url in ('https://firms.modaps.eosdis.nasa.gov/data/active_fire/noaa-20-viirs-c2/csv/J1_VIIRS_C2_Europe_7d.csv',
            'https://firms.modaps.eosdis.nasa.gov/data/active_fire/noaa-21-viirs-c2/csv/J2_VIIRS_C2_Europe_7d.csv'):
    try: txt = baixar(url).decode('utf-8')
    except Exception as e: print('FIRMS falhou', url[-30:], e); continue
    for r in csv.DictReader(io.StringIO(txt)):
        lat, lng = float(r['latitude']), float(r['longitude'])
        if not (40.85 <= lat <= 41.45 and 0.70 <= lng <= 1.62): continue
        pt = Point(lng, lat)
        k = next((kk for kk, g in GEO if g.contains(pt)), '')
        ind = next((n for n, a1, a2, b1, b2 in INDUSTRIA if a1 <= lat <= a2 and b1 <= lng <= b2), '')
        det.append({'lat': round(lat, 4), 'lng': round(lng, 4), 'd': r['acq_date'], 'h': r['acq_time'], 'conf': r['confidence'], 'frp': float(r['frp'] or 0), 'sat': r['satellite'], 'k': k, 'ind': ind})
dias_por_ponto = defaultdict(set)
for d in det: dias_por_ponto[(round(d['lat'] * 100), round(d['lng'] * 100))].add(d['d'])
for d in det:
    d['persist'] = len(dias_por_ponto[(round(d['lat'] * 100), round(d['lng'] * 100))]) >= 3
S['foc_sat'] = sorted(det, key=lambda d: (d['d'], d['h']))
S['fontes']['firms'] = AGORA.isoformat(timespec='minutes')
# Incêndios florestais: ano em curso e média 2011–2024 por município
ano = q('9r29-e8ha', where="comarca in ('Baix Camp','Tarragonès')")
hist = q('bks7-dkfd', select='codi_municipi,date_extract_y(data_incendi) as y,count(*) as n,sum(haforestal) as ha', where="comarca in ('Baix Camp','Tarragonès')", group='codi_municipi,y')
anos_hist = sorted({int(r['y']) for r in hist})
foc = defaultdict(lambda: {'ano_n': 0, 'ano_ha': 0.0, 'ano_ult': '', 'hist_n': 0, 'hist_ha': 0.0})
for r in ano:
    k = r['codi_municipi'].zfill(6)
    if k not in KS: continue
    f = foc[k]; f['ano_n'] += 1; f['ano_ha'] += float(r.get('haforestal') or 0); f['ano_ult'] = max(f['ano_ult'], r['data_incendi'][:10])
for r in hist:
    k = r['codi_municipi'].zfill(6)
    if k not in KS: continue
    foc[k]['hist_n'] += int(r['n']); foc[k]['hist_ha'] += float(r['ha'] or 0)
na = len(anos_hist) or 1
for f in foc.values():
    f['media_n'] = round(f.pop('hist_n') / na, 1); f['media_ha'] = round(f.pop('hist_ha') / na, 2); f['ano_ha'] = round(f['ano_ha'], 2)
area_ano = {'n': len(ano), 'ha': round(sum(float(r.get('haforestal') or 0) for r in ano), 1), 'ult': max((r['data_incendi'][:10] for r in ano), default='')}
area_hist = defaultdict(lambda: [0, 0.0])
for r in hist: area_hist[int(r['y'])][0] += int(r['n']); area_hist[int(r['y'])][1] += float(r['ha'] or 0)
S['foc'] = {'munis': foc, 'ano': int(AGORA.year), 'anos_hist': [anos_hist[0], anos_hist[-1]] if anos_hist else [], 'area_ano': area_ano,
            'area_hist': [[y, v[0], round(v[1], 1)] for y, v in sorted(area_hist.items())]}
# Bombeiros: saídas por incêndio de vegetação no ano em curso
bomb = q('g2ay-3vnj', select='codi_ine,tal_nom_alarma,count(*)', where=f"nom_comarca in ('Baix Camp','Tarragonès') AND any='{AGORA.year}' AND tga_nom_grupo='incendi vegetació'", group='codi_ine,tal_nom_alarma')
ult_b = q('g2ay-3vnj', select='max(act_dat_actuacio)')[0]['max_act_dat_actuacio'][:10]
bv = defaultdict(dict)
for r in bomb:
    k = next((kk for kk in KS if kk.startswith(r['codi_ine'].zfill(5))), None)
    if k: bv[k][r['tal_nom_alarma'].replace('Incendi vegetació ', '')] = int(r['count'])
S['foc']['bombers'] = {'ate': ult_b, 'munis': bv}
print('foc: satélite', len(det), 'industriais', sum(1 for d in det if d['ind']), '| ano', area_ano, '| média', round(sum(v[0] for v in area_hist.values()) / na, 1), '| bombeiros até', ult_b, len(bv))

# ---------------------------------------------------------------- Previsió, camp i pol·len: Open-Meteo (models oberts; sense clau)
ANTIC = {}
try: ANTIC = json.load(open(OUT / 'zona.json'))
except Exception: pass
LAT = ','.join(str(m['lat']) for m in MUNIS); LNG = ','.join(str(m['lng']) for m in MUNIS)
def om(base, **p):
    u = base + '?' + urllib.parse.urlencode(dict(latitude=LAT, longitude=LNG, timezone='Europe/Madrid', **p))
    j = json.loads(baixar(u))
    if isinstance(j, dict): j = [j]
    if len(j) != len(MUNIS): raise RuntimeError('Open-Meteo: resposta incompleta')
    return j
def r1(v): return None if v is None else round(v, 1)
def r0(v): return None if v is None else int(round(v))
try:
    # Sense dies passats: el balanç d'aigua surt de l'evapotranspiració del Meteocat. Així cada execució costa poc a Open-Meteo.
    F = om('https://api.open-meteo.com/v1/forecast', wind_speed_unit='kmh', forecast_hours=72, forecast_days=7,
           hourly='temperature_2m,relative_humidity_2m,precipitation_probability,precipitation,wind_speed_10m,wind_direction_10m,wind_gusts_10m',
           daily='temperature_2m_max,temperature_2m_min,precipitation_sum,precipitation_probability_max,wind_gusts_10m_max,et0_fao_evapotranspiration,uv_index_max,cloud_cover_mean')
    prev = {'gerado': AGORA.isoformat(timespec='minutes'), 'h0': '', 'd0': '', 'munis': {}}
    for m, x in zip(MUNIS, F):
        H, D = x['hourly'], x['daily']
        # Open-Meteo dona les hores a partir de les 00 h d'avui quan hi ha past_days: ens quedem amb les 72 a partir de l'hora actual
        ara = AGORA.astimezone(dt.timezone(dt.timedelta(seconds=x.get('utc_offset_seconds', 3600)))).strftime('%Y-%m-%dT%H:00')
        i0 = H['time'].index(ara) if ara in H['time'] else 0
        sl = slice(i0, i0 + 72)
        j0 = D['time'].index(HOJE.isoformat()) if HOJE.isoformat() in D['time'] else 0
        prev['h0'] = H['time'][i0]; prev['d0'] = D['time'][j0]; prev['pa0'] = D['time'][0]
        prev['h0z'] = (dt.datetime.fromisoformat(H['time'][i0]) - dt.timedelta(seconds=x.get('utc_offset_seconds', 3600))).strftime('%Y-%m-%dT%H:%M:00Z')
        prev['munis'][m['k']] = {
            'h': {'t': [r1(v) for v in H['temperature_2m'][sl]], 'hr': [r0(v) for v in H['relative_humidity_2m'][sl]], 'pp': [r0(v) for v in H['precipitation_probability'][sl]],
                  'p': [r1(v) for v in H['precipitation'][sl]], 'v': [r0(v) for v in H['wind_speed_10m'][sl]], 'dv': [r0(v) for v in H['wind_direction_10m'][sl]], 'r': [r0(v) for v in H['wind_gusts_10m'][sl]]},
            'd': {'tx': [r1(v) for v in D['temperature_2m_max'][j0:]], 'tn': [r1(v) for v in D['temperature_2m_min'][j0:]], 'p': [r1(v) for v in D['precipitation_sum'][j0:]],
                  'pp': [r0(v) for v in D['precipitation_probability_max'][j0:]], 'r': [r0(v) for v in D['wind_gusts_10m_max'][j0:]], 'et0': [r1(v) for v in D['et0_fao_evapotranspiration'][j0:]], 'uv': [r1(v) for v in D['uv_index_max'][j0:]], 'nu': [r0(v) for v in D['cloud_cover_mean'][j0:]]},
            # 30 dies anteriors: pluja i evapotranspiració (balanç d'aigua)
            'pa': [r1(v) for v in D['precipitation_sum'][:j0]], 'ea': [r1(v) for v in D['et0_fao_evapotranspiration'][:j0]]}
    # hores de fred (< 7 °C) des de l'1 de novembre, només de novembre a març; es recalculen un cop al dia
    AP = ANTIC.get('prev') or {}
    fred_vell = AP.get('fred_gerado', '')[:10] != HOJE.isoformat() or not AP.get('munis')
    if HOJE.month in (11, 12, 1, 2, 3) and not fred_vell:
        for k, x in prev['munis'].items():
            if k in AP['munis'] and 'fred' in AP['munis'][k]: x['fred'] = AP['munis'][k]['fred']
        prev['fred_des'] = AP.get('fred_des'); prev['fred_gerado'] = AP.get('fred_gerado')
    elif HOJE.month in (11, 12, 1, 2, 3):
        ini = dt.date(HOJE.year if HOJE.month >= 11 else HOJE.year - 1, 11, 1)
        nd = min(92, (HOJE - ini).days + 1)
        FR = om('https://api.open-meteo.com/v1/forecast', hourly='temperature_2m', past_days=nd, forecast_days=1)
        lim = AGORA.astimezone(MAD).strftime('%Y-%m-%dT%H:00')
        for m, x in zip(MUNIS, FR):
            H = x['hourly']
            prev['munis'][m['k']]['fred'] = sum(1 for t, v in zip(H['time'], H['temperature_2m']) if v is not None and t >= ini.isoformat() and t <= lim and v < 7)
        prev['fred_des'] = ini.isoformat(); prev['fred_gerado'] = AGORA.isoformat(timespec='minutes')
    S['prev'] = prev
    S['fontes']['prev'] = prev['gerado']
    print('previsió', prev['h0'], prev['d0'], 'fred' in next(iter(prev['munis'].values())))
except Exception as ex:
    print('AVÍS previsió:', ex)
    if ANTIC.get('prev'): S['prev'] = ANTIC['prev']; S['fontes']['prev'] = ANTIC['prev'].get('gerado', '')
try:
    TIPUS = ['alder', 'birch', 'grass', 'mugwort', 'olive', 'ragweed']
    ap = ANTIC.get('pollen') or {}
    if ap.get('gerado') and (AGORA - dt.datetime.fromisoformat(ap['gerado'])).total_seconds() < 3 * 3600 and ap.get('d0') == HOJE.isoformat():
        raise StopIteration('pol·len recent, es reaprofita')
    P = om('https://air-quality-api.open-meteo.com/v1/air-quality', forecast_days=3, hourly=','.join(t + '_pollen' for t in TIPUS))
    pol = {'gerado': AGORA.isoformat(timespec='minutes'), 'd0': P[0]['hourly']['time'][0][:10], 'munis': {}}
    for m, x in zip(MUNIS, P):
        H = x['hourly']; dies = sorted(set(t[:10] for t in H['time']))[:3]
        pol['munis'][m['k']] = {t: [r1(max([v for tt, v in zip(H['time'], H[t + '_pollen']) if tt.startswith(d) and v is not None] or [0])) for d in dies] for t in TIPUS}
    S['pollen'] = pol
    print('pol·len', pol['d0'])
except (Exception, StopIteration) as ex:
    print('AVÍS pol·len:', ex)
    if ANTIC.get('pollen'): S['pollen'] = ANTIC['pollen']

# ---------------------------------------------------------------- Mar: onades i temperatura de l'aigua (Open-Meteo Marine), 4 punts davant de la costa
try:
    PM = [('hospitalet', "l'Hospitalet de l'Infant i Miami Platja", 40.98, 0.92), ('cambrils', 'Cambrils i Salou', 41.04, 1.10),
          ('tarragona', 'Tarragona i la Pineda', 41.10, 1.27), ('torredembarra', 'Torredembarra i Creixell', 41.12, 1.45)]
    u = 'https://marine-api.open-meteo.com/v1/marine?' + urllib.parse.urlencode(dict(latitude=','.join(str(x[2]) for x in PM), longitude=','.join(str(x[3]) for x in PM),
        hourly='wave_height,wave_direction,wave_period,sea_surface_temperature', forecast_hours=72, forecast_days=3, timezone='Europe/Madrid'))
    MJ = json.loads(baixar(u)); MJ = MJ if isinstance(MJ, list) else [MJ]
    mar = {'gerado': AGORA.isoformat(timespec='minutes'), 'h0z': '', 'punts': []}
    for (pid, nom, la, lo), x in zip(PM, MJ):
        H = x['hourly']; ara = AGORA.astimezone(MAD).strftime('%Y-%m-%dT%H:00')
        i0 = H['time'].index(ara) if ara in H['time'] else 0
        sl = slice(i0, i0 + 72)
        mar['h0z'] = (dt.datetime.fromisoformat(H['time'][i0]) - dt.timedelta(seconds=x.get('utc_offset_seconds', 3600))).strftime('%Y-%m-%dT%H:%M:00Z')
        sst = [v for v in H['sea_surface_temperature'][sl] if v is not None]
        mar['punts'].append({'id': pid, 'nom': nom, 'lat': la, 'lng': lo, 'h': {'a': [r1(v) for v in H['wave_height'][sl]], 'd': [r0(v) for v in H['wave_direction'][sl]], 'p': [r1(v) for v in H['wave_period'][sl]]},
                             'sst': r1(sst[0]) if sst else None})
    S['mar'] = mar
    print('mar', [(m['id'], m['h']['a'][:3], m['sst']) for m in mar['punts']])
except Exception as ex:
    print('AVÍS mar:', ex)
    if ANTIC.get('mar'): S['mar'] = ANTIC['mar']

json.dump(S, open(OUT / 'zona.json', 'w'), ensure_ascii=False, separators=(',', ':'))
print('bytes', (OUT / 'zona.json').stat().st_size)
