import json, sys, datetime
D = sys.argv[1]
raw = json.load(open(D + '/snapshot_raw.json'))
codes = json.load(open(D + '/codes.json'))            # nome -> CODIMUNI (6 dígitos)
pts = json.load(open(D + '/munis_pts.json'))
base = json.load(open(D + '/base_munis.json'))
contr = json.load(open(D + '/contratos_raw.json'))
# Municípios
munis = []
for p in pts:
    munis.append({'n': p['n'], 'c': p['c'], 'k': codes[p['n']], 'lat': p['lat'], 'lng': p['lng']})
munis.sort(key=lambda m: m['n'].lower().lstrip("l'").replace('el ', '').replace('la ', '').replace('les ', '').replace('els ', ''))
xs, ys = [], []
def _walk(c):
    if isinstance(c[0], (int, float)): xs.append(c[0]); ys.append(c[1])
    else:
        for z in c: _walk(z)
for f in base['features']: _walk(f['geometry']['coordinates'])
base['bounds'] = [round(min(xs), 4), round(min(ys), 4), round(max(xs), 4), round(max(ys), 4)]
for f in base['features']:
    f['properties'] = {'n': f['properties']['n'], 'k': f['properties']['k']}
# Ar: últimas 72 horas por poluente
ar = []
for s in raw['ar']:
    comdados = [d for d in sorted(s['dias']) if any(any(v is not None for v in x['h']) for x in s['dias'][d].values())]
    if not comdados: continue
    ult = datetime.date.fromisoformat(comdados[-1])
    dias = [(ult - datetime.timedelta(days=i)).isoformat() for i in (2, 1, 0)]
    ini = dias[0]
    series = {}
    pols = sorted({c for d in dias for c in s['dias'].get(d, {})})
    for c in pols:
        vals, un = [], ''
        for d in dias:
            x = s['dias'].get(d, {}).get(c)
            if x: un = x['un']; vals += x['h']
            else: vals += [None] * 24
        while vals and vals[-1] is None: vals.pop()
        series[c] = {'un': un, 'v': vals}
    ar.append({'id': s['id'], 'nome': s['nome'], 'municipio': s['municipio'], 'lat': s['lat'], 'lng': s['lng'], 'tipo': s['tipo'], 'area': s['area'], 'ini': ini, 'series': series})
# Contratos
k2n = {v: k for k, v in codes.items()}
out = []
seen = set()
for r in contr:
    key = (r['nom_organ'], r.get('codi_expedient'), (r.get('denominacio') or '').strip().lower())
    if key in seen: continue
    seen.add(key)
    ine = (r.get('codi_ine10') or '')[:6]
    v = r.get('import_adjudicacio_sense') or r.get('pressupost_licitacio_sense')
    out.append({'o': r['nom_organ'], 'k': ine if ine in k2n else '', 't': (r.get('denominacio') or '').strip(), 'd': r['data_publicacio_contracte'][:10],
                'v': round(float(v), 2) if v else None, 'q': r.get('denominacio_adjudicatari') or '', 'u': (r.get('enllac_publicacio') or {}).get('url', ''),
                'cpv': r.get('codi_cpv') or '', 'tipo': r.get('tipus_contracte') or '', 'f': r.get('fase_publicacio') or ''})
# Notícias (selecionadas à mão; resumo próprio)
noticias = [
  {'d': '2026-10-20', 'm': 'Reus', 'tema': 'residuos', 'fonte': 'Diari de Tarragona', 'u': 'https://www.diaridetarragona.com/reus/272700/veins-sant-josep-obrer-denuncien-abocament-il-legal-runa-i-restes-d-obra-recurrent.html',
   'r': 'Moradores de Sant Josep Obrer reclamam de um ponto de contêineres que virou depósito irregular de entulho. A prefeitura analisa as câmeras para identificar os responsáveis.'},
  {'d': '2026-04-20', 'm': 'Alcover (Alt Camp, rio acima)', 'tema': 'agua', 'fonte': 'APD', 'u': 'https://www.apd.cat/en/tarragona/valls-investigates-15-million-waste-next-to-the-iberboard-mill-plant-in-alcover_6039_102.html', 'lat': 41.2627, 'lng': 1.1703,
   'r': 'Um juizado de Valls apura se o depósito de resíduos da papeleira Iberboard, fechada desde 2024, é crime ambiental. A Promotoria alerta que pode poluir o Francolí; a retirada começou em dezembro.'},
  {'d': '2026-04-18', 'm': 'Tarragona', 'tema': 'ar', 'fonte': 'APD', 'u': 'https://www.apd.cat/en/tarragona/camp-de-tarragona-has-not-met-its-air-table-since-july-22-2022_5964_102.html',
   'r': 'O fórum público sobre qualidade do ar do Camp de Tarragona está parado desde julho de 2022. O Departament de Territori diz que falta pessoal para operar os novos medidores.'},
  {'d': '2026-03-31', 'm': 'Vila-seca', 'tema': 'costa', 'fonte': 'Ara', 'u': 'https://en.ara.cat/tarragona/the-rains-fill-the-beach-with-pellets-again-in-tarragona_1_5694695.html',
   'r': 'Depois das chuvas do inverno, bolinhas de plástico industrial (pellets) chegaram de novo às praias pelos córregos. Vila-seca mandou relatórios à Promotoria e ao Governo catalão.'},
  {'d': '2026-03-25', 'm': 'el Morell', 'tema': 'ar', 'fonte': 'Ara', 'u': 'https://es.ara.cat/tarragona/apagon-electrico-2025-empeoro-forma-puntual-emisiones-industria-tarragona_1_5689443.html',
   'r': 'No apagão de abril de 2025, um sensor da indústria no Morell registrou pico de 1,3-butadieno de 150 µg/m³; a média anual ficou abaixo de 2. Dados do observatório promovido pelo próprio setor petroquímico.'},
  {'d': '2026-03-23', 'm': 'Montbrió del Camp', 'tema': 'territorio', 'fonte': 'APD', 'u': 'https://www.apd.cat/en/tarragona/6-wind-turbines-of-150-meters-and-30-km-of-high-voltage-the-project-that-mobilized-300-people-in-montbrio_4822_102.html',
   'r': 'Cerca de 300 pessoas protestaram contra seis parques eólicos previstos na planície do Baix Camp, logo após um primeiro parecer desfavorável da Generalitat.'},
  {'d': '2026-02-23', 'm': 'Tarragona', 'tema': 'agua', 'fonte': 'Diari Més', 'u': 'https://www.diarimes.com/ca/tarragona/260223/ematsa-duplica-les-xarxes-retencio-clavegueram-i-incrementa-46-els-residus-atrapats_210154.html',
   'r': 'As redes que seguram o lixo do esgoto antes de chegar ao Francolí e às praias da Arrabassada e do Miracle recolheram 27,3 t em 2025 (46% a mais). A empresa de águas dobrou o número de pontos.'},
]
CA = {'Reus': "Veïns de Sant Josep Obrer denuncien que un punt de contenidors s'ha convertit en un abocador de runa. L'Ajuntament revisa les càmeres per trobar-ne els responsables.", 'Alcover': 'Un jutjat de Valls investiga si el dipòsit de residus de la paperera Iberboard, tancada des del 2024, és un delicte ambiental. La Fiscalia avisa que pot contaminar el Francolí; la retirada va començar al desembre.', 'Tarragona-ar': "La taula de qualitat de l'aire del Camp de Tarragona no es reuneix des del juliol del 2022. Territori diu que li falta personal per posar en marxa els nous mesuradors.", 'Vila-seca': "Després de les pluges de l'hivern, les boletes de plàstic industrial (pellets) han tornat a les platges pels torrents. Vila-seca ha enviat informes a la Fiscalia i al Govern.", 'el Morell': "Durant l'apagada d'abril del 2025, un sensor de la indústria al Morell va marcar un pic d'1,3-butadiè de 150 µg/m³; la mitjana anual va quedar per sota de 2. Són dades de l'observatori que impulsa el mateix sector petroquímic.", 'Montbrió del Camp': "Unes 300 persones es manifesten contra sis parcs eòlics previstos a la plana del Baix Camp, just després d'un primer informe desfavorable de la Generalitat.", 'Tarragona-agua': "Les xarxes que aturen la brossa del clavegueram abans d'arribar al Francolí i a les platges de l'Arrabassada i el Miracle van recollir 27,3 tones el 2025, un 46% més. L'empresa d'aigües n'ha doblat els punts."}
for n in noticias:
    chave = n['m'].split(' (')[0] if n['m'] not in ('Tarragona',) else 'Tarragona-' + n['tema']
    n['r_ca'] = CA[chave]
    n['m_ca'] = 'Alcover (Alt Camp, riu amunt)' if n['m'].startswith('Alcover') else n['m']
import os
auto = []
if os.path.exists(D + '/noticies_auto.json'):
    na = json.load(open(D + '/noticies_auto.json'))
    auto = [{k: x[k] for k in ('d', 't', 'fonte', 'u', 'k', 'm', 'tema')} for x in na.get('items', [])]
snap = {'noticiasData': '2026-12-11', 'gerado': raw['gerado'], 'municipios': munis, 'base': base, 'ar': ar, 'contratos': out, 'noticias': noticias, 'noticias_auto': auto,
        'noticiasAutoData': na.get('gerado', '') if auto else ''}
s = json.dumps(snap, ensure_ascii=False, separators=(',', ':'))
open(D + '/snapshot.json', 'w').write(s)
print('bytes', len(s), '| munis', len(munis), '| ar', len(ar), '| contratos', len(out), '| noticias', len(noticias), '+ auto', len(auto))
print('ar ini/len', [(a['nome'][:12], a['ini'], max(len(v['v']) for v in a['series'].values())) for a in ar][:4])
