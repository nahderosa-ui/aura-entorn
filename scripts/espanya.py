"""Dades de tot l'Estat que s'actualitzen soles: qualitat de l'aire (Ministeri), focus de calor (NASA FIRMS),
graella diària de temps (Open-Meteo), estat de la mar de tota la costa, i la previsió hora a hora, el pol·len i les hores de fred
dels punts de Catalunya. Escriu data/es/viu.json.
Ús: python3 -I espanya.py <carpeta del projecte>
Open-Meteo (pla gratuït, menys de 10.000 crides al dia): la graella es renova a trossos (1/24 a cada execució horària),
la previsió i el pol·len de Catalunya cada 3 i 6 hores, la mar cada 3 hores."""
import csv, datetime as dt, io, json, math, pathlib, subprocess, sys, time, urllib.parse
from collections import defaultdict
from zoneinfo import ZoneInfo

R = pathlib.Path(sys.argv[1]).resolve()
D = R / 'data/es'
AGORA = dt.datetime.now(dt.timezone.utc)
MAD = ZoneInfo('Europe/Madrid')
HOJE = AGORA.astimezone(MAD).date()
CAT = ('08', '17', '25', '43')
OUT = D / 'viu.json'
ANTIC = {}
try: ANTIC = json.load(open(OUT))
except Exception: pass
S = {'gerado': AGORA.isoformat(timespec='minutes'), 'fontes': {}}

def baixar(url, tentativas=3, temps=180):
    for t in range(tentativas):
        r = subprocess.run(['curl', '-s', '-f', '--max-time', str(temps), url], capture_output=True)
        if r.returncode == 0 and r.stdout: return r.stdout
        time.sleep(4 * (t + 1))
    raise RuntimeError('falhou: ' + url[:120])
def r1(v): return None if v is None else round(v, 1)
def r0(v): return None if v is None else int(round(v))
def vell(clau, hores):
    g = (ANTIC.get(clau) or {}).get('gerado')
    return not g or (AGORA - dt.datetime.fromisoformat(g)).total_seconds() >= hores * 3600 - 600

MUNIS = json.load(open(D / 'munis.json'))
GRID = json.load(open(D / 'grid.json'))
NORM = json.load(open(D / 'normals_wc.json'))

# ---------------------------------------------------------------- Aire: índex de qualitat de l'aire (Ministeri), tot l'Estat
try:
    def ler_ica(nome):
        out = []
        for r in csv.DictReader(io.StringIO(baixar('https://ica.miteco.es/datos/' + nome).decode('utf-8'))):
            try: lat, lng = float(r['latitud']), float(r['longitud'])
            except ValueError: continue
            if r['indice'] in ('', None): continue
            i = int(r['indice'])
            out.append({'cod': r['cod_estacion'], 'nome': r['nombre'], 'tipo': r['tipo'], 'lat': lat, 'lng': lng, 't': r['fecha'], 'i': (i // 10 if i >= 10 else i), 'parcial': i >= 10, 'por': r['debido_a']})
        return out
    est = {}
    for arq, campo in (('ica-ultimas-24-horas.csv', 'h24'), ('ica-ultima-hora.csv', 'ult'), ('ica-previsto.csv', 'prev')):
        for l in ler_ica(arq):
            e = est.setdefault(l['cod'], {'cod': l['cod'], 'nome': l['nome'], 'tipo': l['tipo'], 'lat': round(l['lat'], 5), 'lng': round(l['lng'], 5), 'h24': [], 'prev': []})
            reg = [l['t'], l['i'], l['por'], 1 if l['parcial'] else 0]
            if campo == 'ult': e['ult'] = reg
            else: e[campo].append(reg)
    for e in est.values():
        for c in ('h24', 'prev'): e[c] = sorted({r[0]: r for r in e[c]}.values())
        if 'ult' not in e and e['h24']: e['ult'] = e['h24'][-1]
    S['ica'] = sorted([e for e in est.values() if e.get('ult')], key=lambda e: e['cod'])
    S['fontes']['ica'] = max((e['ult'][0] for e in S['ica']), default='')
    if len(S['ica']) < 100: raise RuntimeError('poques estacions: %d' % len(S['ica']))
    print('ICA estacions', len(S['ica']), S['fontes']['ica'])
except Exception as ex:
    print('AVÍS ICA:', ex)
    if ANTIC.get('ica'): S['ica'] = ANTIC['ica']; S['fontes']['ica'] = ANTIC['fontes'].get('ica', '')

# ---------------------------------------------------------------- Foc: VIIRS (NOAA-20 i NOAA-21), NASA FIRMS, 7 dies
try:
    from shapely.geometry import shape, Point
    from shapely.strtree import STRtree
    T = json.load(open(R / 'dades/geo/es.json'))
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
    from shapely.geometry import Polygon, MultiPolygon
    def geom(g):
        ps = [g['arcs']] if g['type'] == 'Polygon' else g['arcs']
        return MultiPolygon([Polygon(anell(p[0]), [anell(r) for r in p[1:] if len(anell(r)) >= 4]) for p in ps if len(anell(p[0])) >= 4]).buffer(0.01)
    PROV = [(g['id'], geom(g)) for g in T['objects']['provinces']['geometries'] if g['id'] not in ('54',)]
    arbre = STRtree([g for _, g in PROV])
    INDUSTRIA = [('complex petroquímic nord', 41.160, 41.205, 1.190, 1.262), ('complex petroquímic sud', 41.088, 41.135, 1.130, 1.215)]
    det = []
    fonts = []
    for sat in ('noaa-20-viirs-c2/csv/J1_VIIRS_C2', 'noaa-21-viirs-c2/csv/J2_VIIRS_C2'):
        for reg in ('Europe', 'Northern_and_Central_Africa'):
            fonts.append('https://firms.modaps.eosdis.nasa.gov/data/active_fire/%s_%s_7d.csv' % (sat, reg))
    ok = 0
    for url in fonts:
        try: txt = baixar(url, temps=240).decode('utf-8'); ok += 1
        except Exception as e: print('FIRMS ha fallat', url[-40:], e); continue
        for r in csv.DictReader(io.StringIO(txt)):
            lat, lng = float(r['latitude']), float(r['longitude'])
            if not ((35.1 <= lat <= 43.9 and -9.4 <= lng <= 4.4) or (27.5 <= lat <= 29.5 and -18.3 <= lng <= -13.3)): continue
            pt = Point(lng, lat)
            p = next((PROV[i][0] for i in arbre.query(pt) if PROV[i][1].contains(pt)), '')
            if not p: continue
            ind = next((n for n, a1, a2, b1, b2 in INDUSTRIA if a1 <= lat <= a2 and b1 <= lng <= b2), '')
            det.append({'lat': round(lat, 4), 'lng': round(lng, 4), 'd': r['acq_date'], 'h': r['acq_time'], 'conf': r['confidence'], 'frp': float(r['frp'] or 0), 'p': p, 'ind': ind})
    if not ok: raise RuntimeError('cap fitxer de FIRMS')
    vist = set(); dd = []
    for d in sorted(det, key=lambda d: (d['d'], d['h'])):
        c = (d['lat'], d['lng'], d['d'], d['h'])
        if c not in vist: vist.add(c); dd.append(d)
    dies = defaultdict(set)
    for d in dd: dies[(round(d['lat'] * 100), round(d['lng'] * 100))].add(d['d'])
    for d in dd: d['persist'] = len(dies[(round(d['lat'] * 100), round(d['lng'] * 100))]) >= 3
    S['foc_sat'] = dd
    S['fontes']['firms'] = AGORA.isoformat(timespec='minutes')
    print('FIRMS', len(dd), 'persistents', sum(1 for d in dd if d['persist']))
except Exception as ex:
    print('AVÍS FIRMS:', ex)
    if 'foc_sat' in ANTIC: S['foc_sat'] = ANTIC['foc_sat']; S['fontes']['firms'] = ANTIC['fontes'].get('firms', '')

# ---------------------------------------------------------------- Open-Meteo
def om(base, pts, **p):
    """Crida per a diversos punts, en grups de 50 i sense passar de ~400 crides ponderades per minut."""
    out = []
    for i in range(0, len(pts), 50):
        lot = pts[i:i + 50]
        u = base + '?' + urllib.parse.urlencode(dict(latitude=','.join(str(x['lat']) for x in lot), longitude=','.join(str(x['lng']) for x in lot), **p))
        j = json.loads(baixar(u))
        j = j if isinstance(j, list) else [j]
        if len(j) != len(lot): raise RuntimeError('Open-Meteo: resposta incompleta')
        out += j
        if i + 50 < len(pts): time.sleep(16)
    return out
def normal_dia(n, iso, v):
    a = (n or {}).get(v)
    if not a: return None
    y, m, d = map(int, iso.split('-')); dim = (dt.date(y + (m == 12), m % 12 + 1, 1) - dt.timedelta(days=1)).day
    f = (d - (dim + 1) / 2) / dim; altre = (m + 10) % 12 if f < 0 else m % 12
    return a[m - 1] * (1 - abs(f)) + a[altre] * abs(f)

# Graella diària: 31 dies passats + 7 de previsió. A cada execució es renova 1/24 dels punts (els més antics primer).
GD = dict((ANTIC.get('grid') or {}).get('punts') or {})
try:
    ordre = sorted(GRID, key=lambda g: (GD.get(g['id']) or {}).get('ts', ''))
    lot = ordre if '--tot' in sys.argv else ordre[:max(1, math.ceil(len(GRID) / 24))]
    J = om('https://api.open-meteo.com/v1/forecast', lot, timezone='auto', past_days=31, forecast_days=7,
           daily='temperature_2m_mean,temperature_2m_max,temperature_2m_min,precipitation_sum,precipitation_probability_max,wind_gusts_10m_max,et0_fao_evapotranspiration,uv_index_max,cloud_cover_mean')
    for g, x in zip(lot, J):
        Dd = x['daily']
        GD[g['id']] = {'ts': AGORA.isoformat(timespec='minutes'), 'd0': Dd['time'][0], 'tz': x.get('timezone', ''),
                       'tm': [r1(v) for v in Dd['temperature_2m_mean']], 'tx': [r1(v) for v in Dd['temperature_2m_max']], 'tn': [r1(v) for v in Dd['temperature_2m_min']],
                       'p': [r1(v) for v in Dd['precipitation_sum']], 'pp': [r0(v) for v in Dd['precipitation_probability_max']], 'r': [r0(v) for v in Dd['wind_gusts_10m_max']],
                       'et0': [r1(v) for v in Dd['et0_fao_evapotranspiration']], 'uv': [r1(v) for v in Dd['uv_index_max']], 'nu': [r0(v) for v in Dd['cloud_cover_mean']]}
    print('graella: renovats', len(lot), 'de', len(GRID), '| tenim', len(GD))
except Exception as ex:
    print('AVÍS graella:', ex)
# Resum per al mapa: anomalia de 7 dies, pluja de 30 dies respecte al normal i mínima dels propers 3 dies
res = {}
avui = HOJE.isoformat()
for g in GRID:
    x = GD.get(g['id'])
    if not x: continue
    dates = [(dt.date.fromisoformat(x['d0']) + dt.timedelta(days=i)).isoformat() for i in range(len(x['tm']))]
    n = NORM.get(g['id'])
    passat = [i for i, d in enumerate(dates) if d < avui]
    an = [x['tm'][i] - normal_dia(n, dates[i], 'tm') for i in passat[-7:] if x['tm'][i] is not None and normal_dia(n, dates[i], 'tm') is not None]
    p30 = [x['p'][i] for i in passat[-30:] if x['p'][i] is not None]
    pn = sum((normal_dia(n, dates[i], 'p') or 0) / 30.4 for i in passat[-30:])
    fut = [i for i, d in enumerate(dates) if d >= avui][:3]
    tn = [(x['tn'][i], dates[i]) for i in fut if x['tn'][i] is not None]
    mn = min(tn) if tn else (None, None)
    res[g['id']] = [round(sum(an) / len(an), 1) if len(an) >= 5 else None, round(sum(p30), 1) if len(p30) >= 25 else None, round(pn, 1), mn[0], mn[1]]
S['grid'] = {'gerado': AGORA.isoformat(timespec='minutes'), 'punts': GD, 'resum': res}

# Previsió hora a hora dels punts de Catalunya (cada 3 h) i hores de fred (un cop al dia, de novembre a març)
PC = [g for g in GRID if g['p'] in CAT]
try:
    if not vell('prev', 3): raise StopIteration('previsió recent')
    F = om('https://api.open-meteo.com/v1/forecast', PC, timezone='Europe/Madrid', wind_speed_unit='kmh', forecast_hours=72, forecast_days=7,
           hourly='temperature_2m,relative_humidity_2m,precipitation_probability,precipitation,wind_speed_10m,wind_direction_10m,wind_gusts_10m',
           daily='temperature_2m_max,temperature_2m_min,precipitation_sum,precipitation_probability_max,wind_gusts_10m_max,et0_fao_evapotranspiration,uv_index_max,cloud_cover_mean')
    prev = {'gerado': AGORA.isoformat(timespec='minutes'), 'punts': {}}
    for g, x in zip(PC, F):
        H, Dd = x['hourly'], x['daily']
        ara = AGORA.astimezone(MAD).strftime('%Y-%m-%dT%H:00')
        i0 = H['time'].index(ara) if ara in H['time'] else 0
        sl = slice(i0, i0 + 72)
        j0 = Dd['time'].index(avui) if avui in Dd['time'] else 0
        prev['h0z'] = (dt.datetime.fromisoformat(H['time'][i0]) - dt.timedelta(seconds=x.get('utc_offset_seconds', 3600))).strftime('%Y-%m-%dT%H:%M:00Z')
        prev['d0'] = Dd['time'][j0]
        prev['punts'][g['id']] = {
            'h': {'t': [r1(v) for v in H['temperature_2m'][sl]], 'hr': [r0(v) for v in H['relative_humidity_2m'][sl]], 'pp': [r0(v) for v in H['precipitation_probability'][sl]],
                  'p': [r1(v) for v in H['precipitation'][sl]], 'v': [r0(v) for v in H['wind_speed_10m'][sl]], 'dv': [r0(v) for v in H['wind_direction_10m'][sl]], 'r': [r0(v) for v in H['wind_gusts_10m'][sl]]},
            'd': {'tx': [r1(v) for v in Dd['temperature_2m_max'][j0:]], 'tn': [r1(v) for v in Dd['temperature_2m_min'][j0:]], 'p': [r1(v) for v in Dd['precipitation_sum'][j0:]],
                  'pp': [r0(v) for v in Dd['precipitation_probability_max'][j0:]], 'r': [r0(v) for v in Dd['wind_gusts_10m_max'][j0:]], 'et0': [r1(v) for v in Dd['et0_fao_evapotranspiration'][j0:]],
                  'uv': [r1(v) for v in Dd['uv_index_max'][j0:]], 'nu': [r0(v) for v in Dd['cloud_cover_mean'][j0:]]}}
    AP = ANTIC.get('prev') or {}
    if HOJE.month in (11, 12, 1, 2, 3):
        if (AP.get('fred_gerado') or '')[:10] == avui and AP.get('fred'):
            prev['fred'] = AP['fred']; prev['fred_des'] = AP.get('fred_des'); prev['fred_gerado'] = AP['fred_gerado']
        else:
            ini = dt.date(HOJE.year if HOJE.month >= 11 else HOJE.year - 1, 11, 1)
            nd = min(92, (HOJE - ini).days + 1)
            FR = om('https://api.open-meteo.com/v1/forecast', PC, timezone='Europe/Madrid', hourly='temperature_2m', past_days=nd, forecast_days=1)
            lim = AGORA.astimezone(MAD).strftime('%Y-%m-%dT%H:00')
            prev['fred'] = {g['id']: sum(1 for t, v in zip(x['hourly']['time'], x['hourly']['temperature_2m']) if v is not None and ini.isoformat() <= t <= lim and v < 7) for g, x in zip(PC, FR)}
            prev['fred_des'] = ini.isoformat(); prev['fred_gerado'] = AGORA.isoformat(timespec='minutes')
    S['prev'] = prev
    print('previsió Catalunya', len(prev['punts']), 'punts', prev['d0'], 'fred' in prev)
except (Exception, StopIteration) as ex:
    print('previsió:', ex)
    if ANTIC.get('prev'): S['prev'] = ANTIC['prev']
try:
    if not vell('pollen', 6) and (ANTIC.get('pollen') or {}).get('d0') == avui: raise StopIteration('pol·len recent')
    TIPUS = ['alder', 'birch', 'grass', 'mugwort', 'olive', 'ragweed']
    P = om('https://air-quality-api.open-meteo.com/v1/air-quality', PC, timezone='Europe/Madrid', forecast_days=3, hourly=','.join(t + '_pollen' for t in TIPUS))
    pol = {'gerado': AGORA.isoformat(timespec='minutes'), 'd0': P[0]['hourly']['time'][0][:10], 'punts': {}}
    for g, x in zip(PC, P):
        H = x['hourly']; dies_ = sorted(set(t[:10] for t in H['time']))[:3]
        pol['punts'][g['id']] = {t: [r1(max([v for tt, v in zip(H['time'], H[t + '_pollen']) if tt.startswith(d) and v is not None] or [0])) for d in dies_] for t in TIPUS}
    S['pollen'] = pol
    print('pol·len', pol['d0'])
except (Exception, StopIteration) as ex:
    print('pol·len:', ex)
    if ANTIC.get('pollen'): S['pollen'] = ANTIC['pollen']

# ---------------------------------------------------------------- Mar: onades i temperatura de l'aigua de tota la costa (cada 3 h)
MAR = [('portbou', 'Portbou i Llançà', 42.39, 3.20), ('cadaques', 'Cadaqués i Roses', 42.24, 3.19), ('escala', "l'Escala i l'Estartit", 42.10, 3.22), ('palamos', 'Palamós i Calella de Palafrugell', 41.84, 3.15),
       ('guixols', 'Sant Feliu de Guíxols i Platja d\'Aro', 41.76, 3.05), ('lloret', 'Lloret i Tossa', 41.68, 2.88), ('blanes', 'Blanes i Malgrat', 41.64, 2.78), ('calella', 'Calella i Pineda de Mar', 41.60, 2.67),
       ('mataro', 'Mataró i el Maresme', 41.52, 2.48), ('barcelona', 'Barcelona i Badalona', 41.38, 2.25), ('castelldefels', 'Castelldefels i Gavà', 41.24, 1.99), ('sitges', 'Sitges', 41.21, 1.82),
       ('vilanova', 'Vilanova i la Geltrú i Cubelles', 41.18, 1.70), ('calafell', 'Calafell i Coma-ruga', 41.16, 1.57), ('torredembarra', 'Torredembarra i Creixell', 41.12, 1.45),
       ('tarragona', 'Tarragona i la Pineda', 41.10, 1.27), ('cambrils', 'Cambrils i Salou', 41.04, 1.10), ('hospitalet', "l'Hospitalet de l'Infant i Miami Platja", 40.98, 0.92),
       ('ametlla', "l'Ametlla de Mar", 40.86, 0.83), ('ampolla', "l'Ampolla i el Delta de l'Ebre", 40.78, 0.92), ('rapita', 'la Ràpita i Alcanar', 40.57, 0.65),
       ('vinaros', 'Vinaròs i Benicarló', 40.44, 0.48), ('peniscola', 'Peníscola i Orpesa', 40.20, 0.25), ('castello', 'Castelló de la Plana', 39.97, 0.06), ('sagunt', 'Sagunt', 39.65, -0.18),
       ('valencia', 'València', 39.45, -0.29), ('cullera', 'Cullera', 39.17, -0.20), ('gandia', 'Gandia', 38.98, -0.12), ('denia', 'Dénia i Xàbia', 38.83, 0.17), ('benidorm', 'Benidorm', 38.52, -0.10),
       ('alacant', 'Alacant', 38.33, -0.45), ('torrevieja', 'Torrevieja', 37.96, -0.65), ('cartagena', 'Cartagena i el Mar Menor', 37.60, -0.95), ('aguilas', 'Mazarrón i Águilas', 37.40, -1.55),
       ('almeria', 'Almería i Cabo de Gata', 36.78, -2.25), ('motril', 'Motril i Almuñécar', 36.70, -3.55), ('malaga', 'Málaga', 36.68, -4.40), ('marbella', 'Marbella', 36.48, -4.88),
       ('estepona', 'Estepona', 36.40, -5.12), ('tarifa', 'Algeciras i Tarifa', 36.00, -5.55), ('cadiz', 'Cádiz i Barbate', 36.38, -6.30), ('chipiona', 'Chipiona i Sanlúcar', 36.75, -6.50),
       ('huelva', 'Huelva', 37.10, -6.95), ('ayamonte', 'Ayamonte i Isla Cristina', 37.15, -7.35), ('baiona', 'Vigo i Baiona', 42.15, -8.95), ('sanxenxo', 'Pontevedra i Sanxenxo', 42.38, -8.90),
       ('arousa', 'Ribeira i Arousa', 42.55, -9.10), ('fisterra', 'Fisterra i Muxía', 42.90, -9.32), ('coruna', 'A Coruña', 43.40, -8.45), ('ferrol', 'Ferrol', 43.50, -8.35),
       ('viveiro', 'Viveiro i Burela', 43.72, -7.55), ('ribadeo', 'Ribadeo', 43.58, -7.05), ('luarca', 'Luarca', 43.58, -6.55), ('gijon', 'Gijón i Avilés', 43.60, -5.80), ('llanes', 'Llanes', 43.45, -4.75),
       ('santander', 'Santander', 43.50, -3.80), ('castro', 'Castro Urdiales', 43.42, -3.20), ('bilbao', 'Bilbao i Getxo', 43.40, -3.05), ('bermeo', 'Bermeo i Mundaka', 43.45, -2.72),
       ('donostia', 'Donostia i Zarautz', 43.35, -2.05), ('palma', 'Palma', 39.50, 2.62), ('alcudia', 'Alcúdia i Pollença', 39.85, 3.15), ('manacor', 'Manacor i Cala Rajada', 39.65, 3.50),
       ('santanyi', 'Santanyí', 39.30, 3.10), ('soller', 'Sóller', 39.82, 2.67), ('mao', 'Maó', 39.85, 4.32), ('ciutadella', 'Ciutadella', 39.98, 3.78), ('eivissa', 'Eivissa', 38.88, 1.48),
       ('santantoni', 'Sant Antoni de Portmany', 38.98, 1.25), ('formentera', 'Formentera', 38.65, 1.50), ('laspalmas', 'Las Palmas de Gran Canaria', 28.15, -15.38), ('maspalomas', 'Maspalomas', 27.70, -15.58),
       ('santacruz', 'Santa Cruz de Tenerife', 28.45, -16.20), ('cristianos', 'Los Cristianos', 28.02, -16.73), ('puertocruz', 'Puerto de la Cruz', 28.45, -16.58), ('arrecife', 'Arrecife', 28.92, -13.52),
       ('corralejo', 'Corralejo', 28.75, -13.85), ('morrojable', 'Morro Jable', 28.03, -14.35), ('lapalma', 'La Palma', 28.65, -17.75), ('gomera', 'La Gomera', 28.08, -17.10), ('hierro', 'El Hierro', 27.75, -17.88),
       ('ceuta', 'Ceuta', 35.90, -5.30), ('melilla', 'Melilla', 35.30, -2.92)]
try:
    if not vell('mar', 3): raise StopIteration('mar recent')
    pts = [{'lat': la, 'lng': lo} for _, _, la, lo in MAR]
    MJ = om('https://marine-api.open-meteo.com/v1/marine', pts, hourly='wave_height,wave_direction,wave_period,sea_surface_temperature', forecast_hours=72, forecast_days=3, timezone='GMT')
    mar = {'gerado': AGORA.isoformat(timespec='minutes'), 'h0z': '', 'punts': []}
    ara = AGORA.strftime('%Y-%m-%dT%H:00')
    for (pid, nom, la, lo), x in zip(MAR, MJ):
        H = x['hourly']
        if not any(v is not None for v in H['wave_height']): continue
        i0 = H['time'].index(ara) if ara in H['time'] else 0
        sl = slice(i0, i0 + 72)
        mar['h0z'] = H['time'][i0] + ':00Z'
        sst = [v for v in H['sea_surface_temperature'][sl] if v is not None]
        mar['punts'].append({'id': pid, 'nom': nom, 'lat': la, 'lng': lo, 'h': {'a': [r1(v) for v in H['wave_height'][sl]], 'd': [r0(v) for v in H['wave_direction'][sl]], 'p': [r1(v) for v in H['wave_period'][sl]]},
                             'sst': r1(sst[0]) if sst else None})
    S['mar'] = mar
    print('mar', len(mar['punts']), 'punts de', len(MAR))
except (Exception, StopIteration) as ex:
    print('mar:', ex)
    if ANTIC.get('mar'): S['mar'] = ANTIC['mar']

json.dump(S, open(OUT, 'w'), ensure_ascii=False, separators=(',', ':'))
print('bytes', OUT.stat().st_size)
