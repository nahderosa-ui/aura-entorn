"""Notícies ambientals automàtiques a partir dels RSS de la premsa local.
Només es desen el titular, la font, la data i l'enllaç (mai el text de l'article).
Ús: python3 -I noticies.py <carpeta del projecte>   ->   data/noticies_auto.json"""
import datetime as dt, email.utils, html, json, pathlib, re, subprocess, sys, unicodedata
import xml.etree.ElementTree as ET

R = pathlib.Path(sys.argv[1]).resolve()
OUT = R / 'data/noticies_auto.json'
AGORA = dt.datetime.now(dt.timezone.utc)
# (nom, url, local): les locals poden donar notícies de tota l'àrea; les generals han d'esmentar un municipi
FONTS = [
    ('Diari de Tarragona', 'https://www.diaridetarragona.com/rss', True),
    ('Tarragona Digital', 'https://www.tarragonadigital.com/rss', True),
    ('La Vanguardia', 'https://www.lavanguardia.com/rss/local/tarragona.xml', True),
    ('Canal Reus', 'https://www.canalreus.cat/feed/', True),
    ('Ara', 'https://www.ara.cat/rss/', False),
    ('NacióDigital', 'https://www.naciodigital.cat/rss', False),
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
AREA = re.compile(r'camp de tarragona|demarcacio de tarragona|demarcacion de tarragona|provincia de tarragona|comarques de tarragona|comarcas de tarragona|baix camp|tarragones|costa daurada|costa dorada')

munis = json.load(open(R / 'data/munis_pts.json')); codes = json.load(open(R / 'data/codes.json'))
def patro_muni(n):
    base = re.sub(r"^(l'|el |la |les |els )", '', n, flags=re.I)
    alt = {"Vandellòs i l'Hospitalet de l'Infant": r'vandellos|hospitalet de l infant', 'Mont-roig del Camp': r'mont-roig|montroig|miami platja', 'la Selva del Camp': r'selva del camp',
           'les Borges del Camp': r'borges del camp', 'Castellvell del Camp': r'castellvell'}
    return re.compile(r'\b(' + (alt.get(n) or re.escape(norm(base))) + r')\b')
PM = [(m['n'], codes[m['n']], patro_muni(m['n'])) for m in munis]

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
for nom, url, local in FONTS:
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
        if not tria and not (AREA.search(nt + ' ' + nd) or nom in ('Tarragona Digital', 'Canal Reus')): continue
        n, k = tria[0] if len(tria) == 1 or mt else ('', '')
        nous.append({'d': d.astimezone(dt.timezone(dt.timedelta(hours=1))).date().isoformat(), 't': t[:220], 'fonte': nom, 'u': u, 'k': k, 'm': n, 'tema': tema, 'auto': 1})

ant = []
try: ant = json.load(open(OUT)).get('items', [])
except Exception: pass
vist, tot = set(), []
for x in sorted(nous + ant, key=lambda x: x['d'], reverse=True):
    clau = (x['u'], norm(x['t'])[:80])
    if x['u'] in vist or clau[1] in vist: continue
    vist.add(x['u']); vist.add(clau[1])
    if x['d'] >= (AGORA.date() - dt.timedelta(days=120)).isoformat(): tot.append(x)
tot = tot[:120]
json.dump({'gerado': AGORA.isoformat(timespec='minutes'), 'items': tot, 'errors': errors}, open(OUT, 'w'), ensure_ascii=False, indent=0)
print('notícies', len(nous), 'noves,', len(tot), 'en total; fonts que han fallat:', errors or 'cap')
for x in tot[:12]: print(' ', x['d'], x['fonte'], '|', x['m'] or '(àrea)', '|', x['tema'], '|', x['t'][:90])
