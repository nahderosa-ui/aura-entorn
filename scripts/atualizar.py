"""Actualitza totes les dades i torna a muntar la pàgina (index.html).
Ús: python3 scripts/atualizar.py <carpeta del projecte>
Passos: aire (XVPCA) i contractes (PSCP) -> build_snapshot.py -> zona_snapshot.py -> build_aura.py -> index.html
Si una font falla, es manté l'última còpia bona d'aquella font i la pàgina es munta igualment."""
import datetime as dt, json, pathlib, subprocess, sys, time, urllib.parse

R = pathlib.Path(sys.argv[1]).resolve()
D = R / 'data'
API = 'https://analisi.transparenciacatalunya.cat/resource/'

def soql(ds, params):
    u = API + ds + '.json?' + urllib.parse.urlencode(params)
    for t in range(3):
        r = subprocess.run(['curl', '-s', '-f', '--max-time', '180', u], capture_output=True)
        if r.returncode == 0 and r.stdout: return json.loads(r.stdout)
        time.sleep(5 * (t + 1))
    raise RuntimeError('falhou: ' + ds)

hoje = dt.date.today()
try:
    # ---------------- Ar (XVPCA), últimos 10 dias
    rows = soql('tasf-thgu', {'$where': "nom_comarca in ('Baix Camp','Tarragonès') AND data >= '%s'" % (hoje - dt.timedelta(days=10)).isoformat(), '$limit': '6000', '$order': 'data DESC'})
    st = {}
    for r in rows:
        k = r.get('codi_eoi') or r['nom_estacio']
        s = st.setdefault(k, {'id': k, 'nome': r['nom_estacio'], 'municipio': r.get('municipi'), 'lat': float(r['latitud']), 'lng': float(r['longitud']), 'tipo': r.get('tipus_estacio'), 'area': r.get('area_urbana'), 'dias': {}})
        hs = [round(float(r['h%02d' % h]), 1) if r.get('h%02d' % h) not in (None, '') else None for h in range(1, 25)]
        s['dias'].setdefault(r['data'][:10], {})[r['contaminant']] = {'un': r.get('unitats', ''), 'h': hs}
    ar = sorted(st.values(), key=lambda s: s['nome'])
    for s in ar: s['ultimo'] = max(s['dias'])
    if len(ar) < 5: raise SystemExit('poucas estações de ar: %d' % len(ar))
    # ---------------- Contratos (PSCP): mesmos critérios da busca ao vivo da página
    codes = json.load(open(D / 'codes.json'))
    sq = lambda s: s.replace("'", "''")
    cpv = ['907', '45246', '71313', '7720', '7723']
    reg = ["Agència Catalana de l'Aigua", 'Agència de Residus de Catalunya', 'Departament de Territori', 'Diputació de Tarragona', 'Forestal Catalana']
    muni = '(' + ' OR '.join("codi_ine10 like '%s%%'" % k for k in sorted(codes.values())) + ')'
    cc = "(nom_organ like 'Consell Comarcal del Baix Camp%' OR nom_organ like 'Consell Comarcal del Tarragon%')"
    rg = '((' + ' OR '.join("nom_organ like '%s%%'" % sq(o) for o in reg) + ") AND codi_nuts like 'ES514%')"
    cp = '(' + ' OR '.join("codi_cpv like '%s%%' OR codi_cpv like '%%||%s%%'" % (c, c) for c in cpv) + ')'
    desde = hoje - dt.timedelta(days=730)
    crows = soql('ybgg-dgi6', {'$select': 'nom_organ,codi_ine10,codi_expedient,denominacio,data_publicacio_contracte,import_adjudicacio_sense,pressupost_licitacio_sense,denominacio_adjudicatari,codi_cpv,enllac_publicacio,tipus_contracte,fase_publicacio',
                               '$where': '(%s OR %s OR %s) AND %s AND data_publicacio_contracte >= \'%s\'' % (muni, cc, rg, cp, desde.isoformat()),
                               '$order': 'data_publicacio_contracte DESC', '$limit': '2000'})
    if len(crows) < 20: raise SystemExit('poucos contratos: %d' % len(crows))
    json.dump({'gerado': hoje.isoformat(), 'ar': ar}, open(D / 'snapshot_raw.json', 'w'), ensure_ascii=False)
    json.dump(crows, open(D / 'contratos_raw.json', 'w'), ensure_ascii=False)
    print('ar', len(ar), 'até', max(s['ultimo'] for s in ar), '| contratos', len(crows))
except (Exception, SystemExit) as e:
    print('AVÍS: aire o contractes no actualitzats, es fa servir la còpia anterior:', e)
for script, arg, imprescindible in (('noticies.py', str(R), False), ('build_snapshot.py', str(D), True), ('zona_snapshot.py', str(R), False), ('build_aura.py', str(R), True)):
    r = subprocess.run([sys.executable, '-I', str(R / 'scripts' / script), arg], capture_output=True, text=True)
    print(script, 'ok' if r.returncode == 0 else 'ERRO', (r.stdout.strip().splitlines() or [''])[-1][:160])
    if r.returncode:
        print(r.stderr[-2000:])
        if imprescindible: raise SystemExit(1)
        print('AVÍS: es manté la còpia anterior de data/v12/zona.json')
import shutil
shutil.copyfile(R / 'aura-entorn-v2.html', R / 'index.html')
print('index.html', (R / 'index.html').stat().st_size)
