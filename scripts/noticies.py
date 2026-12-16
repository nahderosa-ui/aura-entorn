"""Notícies ambientals automàtiques a partir dels RSS de la premsa local.
Només es desen el titular, la font, la data i l'enllaç (mai el text de l'article).
Ús: python3 -I noticies.py <carpeta del projecte>   ->   data/noticies_auto.json"""
import datetime as dt, email.utils, html, json, pathlib, re, subprocess, sys, unicodedata
import xml.etree.ElementTree as ET

R = pathlib.Path(sys.argv[1]).resolve()
OUT = R / 'data/noticies_auto.json'
AGORA = dt.datetime.now(dt.timezone.utc)
# (nom, url, província): les fonts locals (amb província) poden donar notícies de la seva demarcació sense municipi;
# les generals (sense província) han d'esmentar un municipi de Catalunya
FONTS = [
    ('Diari de Tarragona', 'https://www.diaridetarragona.com/rss', '43'),
    ('Tarragona Digital', 'https://www.tarragonadigital.com/rss', '43'),
    ('La Vanguardia', 'https://www.lavanguardia.com/rss/local/tarragona.xml', '43'),
    ('Canal Reus', 'https://www.canalreus.cat/feed/', '43'),
    ('Ebredigital', 'https://www.ebredigital.cat/rss', '43'),
    ('La Vanguardia', 'https://www.lavanguardia.com/rss/local/barcelona.xml', '08'),
    ('La Vanguardia', 'https://www.lavanguardia.com/rss/local/girona.xml', '17'),
    ('La Vanguardia', 'https://www.lavanguardia.com/rss/local/lleida.xml', '25'),
    ('La Manyana', 'https://www.lamanyana.cat/feed/', '25'),
    ('Ara', 'https://www.ara.cat/rss/', ''),
    ('NacióDigital', 'https://www.naciodigital.cat/rss', ''),
    ('VilaWeb', 'https://www.vilaweb.cat/feed/', ''),
]
# Titulars que no són ambientals encara que esmentin la indústria o un lloc (vagues, sinistres a casa, successos)
NO_AMB = re.compile(r'\bvaga\b|huelga|conveni|sindicat|acomiad|despid|desnona|desahuci|robatori|\brobos?\b|detingut|detenid|habitatge|vivienda|monoxid')
EXCLOU = re.compile(r'/(deportes|esports|esport|cultura|opinion|opinio|gente|bona-gent|tele|series|cine|musica|gastronomia|horoscopo|loterias|necrologicas)/', re.I)

def norm(s):
    s = unicodedata.normalize('NFD', str(s or '').lower())
    return ''.join(c for c in s if unicodedata.category(c) != 'Mn').replace('·', '').replace("'", ' ').replace('’', ' ')

# Temes i paraules clau (sense accents, en català i castellà). L'ordre decideix el tema quan n'hi ha més d'un.
TEMES = [
    ('foc', r'incendi(o)? (forestal|de vegetacio|agricola)|foc forestal|hectarees cremades|hectareas quemadas'),
    ('ar', r'qualitat de l aire|calidad del aire|contaminacio atmosferica|contaminacion atmosferica|emissions?\b|emisiones|fuita (de gas|quimica)|fuga (de gas|quimica|toxica)|nuvol toxic|nube toxica|gas toxic|gases toxicos|\bolors?\b|males olors|malos olores|particules|particulas|\bozo(no)?\b|dioxid|dioxido|antorch|torxa|plaseqta'),
    ('industria', r'petroquimic|quimic|refineri|repsol|iqoxe|covestro|basf|ercros|dow chemical|enagas|hidrogen|hidrogeno|polígon industrial|poligono industrial|risc quimic|riesgo quimico'),
    ('agua', r'aigua potable|agua potable|qualitat de l aigua|calidad del agua|sequera|sequia|embassament|embalse|\bpanta\b|pantano|\b(el|del|al|un|dels) riu\b|\b(el|del|al) rio\b|\brieres\b|desbordament|desbordamiento|francoli|\b(riu|rio|el|del) gaia\b|aqüifer|aquifer|acuifero|nitrat|purins|purines|depuradora|aigues residuals|aguas residuales|clavegueram|alcantarillado|dessalinitzadora|desaladora|agencia catalana de l aigua|\baca\b|exolum'),
    ('residuos', r'residu|residuo|reciclatge|reciclaje|deixalleria|abocament|abocador|vertido|vertedero|\brunes?\b|escombraries|basura|recollida selectiva|recogida selectiva|porta a porta|puerta a puerta|amiant|amianto'),
    ('costa', r'pellets?|platja (bruta|tancada)|playa (sucia|cerrada)|bandera blava|bandera azul|regeneracio de platges|regeneracion de playas|abocament al mar|vertido al mar'),
    ('clima', r'onada de calor|ola de calor|canvi climatic|cambio climatico|emergencia climatica|refugis? climatics?|refugios? climaticos?|temperatures? record|temperaturas? record|gelades?\b|onada de fred|ola de frio|tempesta|tormenta|granissada|granizo|calamarsa|aiguat|inundaci|riuada|riada|\bdana\b|temporal de (vent|mar|pluja)|temporal de (viento|lluvia)|pluja|lluvia'),
    ('territorio', r'medi ambient|medio ambiente|mediambiental|medioambiental|ambiental|ecologic|sostenib|renovable|fotovolt|parc solar|planta solar|plaques solars|placas solares|eolic|aerogenerador|biogas|espai natural|espacio natural|parc natural|parque natural|paratge|tala d arbres|tala de arboles|arbrat|arbolado|fauna|mosquit|mosquito|plaga|senglar|jabali|contaminacio acustica|contaminacion acustica|soroll'),
]
TEMES = [(t, re.compile(p)) for t, p in TEMES]
AREA = re.compile(r'camp de tarragona|(demarcacio|demarcacion|provincia|comarques|comarcas|terres|tierras|regio|region|area metropolitana|area) de (barcelona|girona|lleida|tarragona)|costa daurada|costa dorada|costa brava|terres de l ebre|tierras del ebro|pirineu|pirineo|catalunya central')

munis = [m for m in json.load(open(R / 'data/es/munis.json')) if m['p'] in ('08', '17', '25', '43')]
# Noms d'una sola paraula que també són paraules corrents o cognoms: no es fan servir per trobar el municipi
AMBIGU = {'sort', 'salt', 'bot', 'cava', 'roses', 'torrent', 'garriga', 'ger', 'alp', 'les', 'pals', 'riner', 'rubi', 'tona', 'sora', 'gaia', 'batea', 'isona', 'martorell', 'ripoll', 'cabanes',
          'bellcaire', 'gurb', 'vilada', 'lles', 'ivars', 'prats', 'begues', 'bossost', 'moia', 'calaf', 'seva', 'olius', 'pinos', 'alcover', 'flix', 'ulla', 'aiguafreda', 'serra', 'corbera', 'bellvei', 'arbeca', 'pont'}
def patro_muni(n):
    base = norm(re.sub(r"^(l'|el |la |les |els )", '', n, flags=re.I))
    alt = {"Vandellòs i l'Hospitalet de l'Infant": r'vandellos|hospitalet de l infant', 'Mont-roig del Camp': r'mont-roig|montroig|miami platja', 'la Selva del Camp': r'selva del camp',
           'les Borges del Camp': r'borges del camp', 'Castellvell del Camp': r'castellvell del camp', "l'Hospitalet de Llobregat": r'hospitalet de llobregat|l hospitalet\b(?! de l infant)',
           'el Prat de Llobregat': r'prat de llobregat', 'la Seu d\'Urgell': r'seu d urgell|la seu d urgell', 'Sant Cugat del Vallès': r'sant cugat',
           'Siurana': r'(?<!riu )(?<!rio )(?<!del )(?<!el )siurana', 'Tordera': r'(?<!riu )(?<!rio )(?<!del )(?<!el )tordera'}
    if n in alt: return re.compile(r'\b(' + alt[n] + r')\b')
    if base in AMBIGU or len(base) < 4: return None
    return re.compile(r'\b(' + re.escape(base) + r')\b')
PM = [(m['n'], m['k'], p) for m in munis for p in [patro_muni(m['n'])] if p]
PROV_DE = {m['k']: m['p'] for m in munis}

def baixar(url):
    r = subprocess.run(['curl', '-s', '-L', '-f', '--max-time', '40', '-A', 'Mozilla/5.0 (Aura; dades ambientals obertes)', url], capture_output=True)
    return r.stdout if r.returncode == 0 else b''

def items(xml):
    try: root = ET.fromstring(xml)
    except ET.ParseError: return []
    out = []
    for it in root.iter('item'):
        t = html.unescape(re.sub(r'\s+', ' ', it.findtext('title') or '')).strip()
        u = (it.findtext('link') or '').strip()
        desc = re.sub(r'<[^>]+>', ' ', html.unescape(it.findtext('description') or ''))
        cats = ' '.join(c.text or '' for c in it.findall('category'))
        try: d = email.utils.parsedate_to_datetime(it.findtext('pubDate') or '')
        except (TypeError, ValueError): d = None
        if t and u.startswith('http') and d: out.append((t, u, desc, cats, d))
    return out

nous, errors = [], []
for nom, url, prov in FONTS:
    local = bool(prov)
    xml = baixar(url)
    if not xml: errors.append(nom); continue
    for t, u, desc, cats, d in items(xml):
        if EXCLOU.search(u) or re.search(r'deport|esport|cultura|opini|bona gent', norm(cats)): continue
        nt, nd = norm(t), norm(desc)[:600]
        if NO_AMB.search(nt): continue
        tema = next((k for k, p in TEMES if p.search(nt)), None)
        if not tema: continue                       # el titular ha de parlar d'un tema ambiental
        net = AREA.sub(' ', nt + ' ' + nd)
        mm = [(n, k) for n, k, p in PM if p.search(net)]
        mt = [(n, k) for n, k, p in PM if p.search(AREA.sub(' ', nt))]
        tria = (mt or mm)
        if not tria and not local: continue           # font general sense municipi de l'àrea
        if not tria and not (AREA.search(nt + ' ' + nd) or nom in ('Tarragona Digital', 'Canal Reus', 'Ebredigital', 'La Manyana')): continue
        n, k = tria[0] if len(tria) == 1 or mt else ('', '')
        nous.append({'d': d.astimezone(dt.timezone(dt.timedelta(hours=1))).date().isoformat(), 't': t[:220], 'fonte': nom, 'u': u, 'k': k, 'm': n, 'pr': PROV_DE.get(k) or prov, 'tema': tema, 'auto': 1})

ant = []
try: ant = json.load(open(OUT)).get('items', [])
except Exception: pass
for x in ant:                                   # còpies antigues amb codi de 6 dígits
    if len(x.get('k') or '') == 6: x['k'] = x['k'][:5]
    x.setdefault('pr', PROV_DE.get(x.get('k')) or '43')
vist, tot = set(), []
for x in sorted(nous + ant, key=lambda x: x['d'], reverse=True):
    clau = (x['u'], norm(x['t'])[:80])
    if x['u'] in vist or clau[1] in vist: continue
    vist.add(x['u']); vist.add(clau[1])
    if x['d'] >= (AGORA.date() - dt.timedelta(days=120)).isoformat(): tot.append(x)
tot = tot[:500]
json.dump({'gerado': AGORA.isoformat(timespec='minutes'), 'items': tot, 'errors': errors}, open(OUT, 'w'), ensure_ascii=False, indent=0)
print('notícies', len(nous), 'noves,', len(tot), 'en total; fonts que han fallat:', errors or 'cap')
for x in tot[:12]: print(' ', x['d'], x['fonte'], '|', x['m'] or '(àrea)', '|', x['tema'], '|', x['t'][:90])
