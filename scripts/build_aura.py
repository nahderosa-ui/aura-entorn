"""Munta la pàgina: aura-entorn-v2.html (còpia per a l'artefacte de Claude) i index.html (web publicada, amb política de seguretat).
Ús: python3 -I build_aura.py <carpeta del projecte>"""
import base64, hashlib, json, pathlib, re, sys
R = pathlib.Path(sys.argv[1])
snap = json.loads((R / 'data/snapshot.json').read_text())
zona = R / 'data/v12/zona.json'
if zona.exists(): snap['zona'] = json.loads(zona.read_text())
tpl = (R / 'src/aura/index.html').read_text()
codi = '\n'.join((R / 'src/aura' / f).read_text() for f in ('core.js', 'astro.js', 'pages.js', 'pages3.js', 'pages2.js'))
js = json.dumps(snap, ensure_ascii=False, separators=(',', ':')).replace('</', '<\\/')
assert tpl.count('__SNAPSHOT__') == 1 and tpl.count('/*__CODI__*/') == 1 and tpl.count('<!--__CSP__-->') == 1
html = tpl.replace('/*__CODI__*/', codi).replace('__SNAPSHOT__', js)
# Còpia per a Claude: el visor injecta el seu propi codi, així que no hi posem CSP
out = R / 'aura-entorn-v2.html'
out.write_text(html.replace('<!--__CSP__-->\n', ''))
# Web: CSP amb el hash de cada script en línia executable (el JSON de dades no s'executa)
hashos = []
for m in re.finditer(r'<script(?![^>]*\bsrc=)(?![^>]*application/json)[^>]*>(.*?)</script>', html, re.S):
    hashos.append("'sha256-" + base64.b64encode(hashlib.sha256(m.group(1).encode()).digest()).decode() + "'")
csp = ("default-src 'none'; script-src " + ' '.join(hashos) + " https://cdn.jsdelivr.net; style-src 'unsafe-inline' https://cdn.jsdelivr.net; "
       "img-src data: https://geoserveis.icgc.cat https://cdn.jsdelivr.net; connect-src https://analisi.transparenciacatalunya.cat https://api.open-meteo.com https://air-quality-api.open-meteo.com; "
       "base-uri 'none'; form-action 'none'; object-src 'none'")
web = R / 'index.html'
web.write_text(html.replace('<!--__CSP__-->', '<meta http-equiv="Content-Security-Policy" content="' + csp + '">'))
print(out, out.stat().st_size, '|', web, web.stat().st_size, '| scripts amb hash:', len(hashos))
