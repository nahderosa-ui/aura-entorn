import json, pathlib, sys
R = pathlib.Path(sys.argv[1])
snap = json.loads((R / 'data/snapshot.json').read_text())
zona = R / 'data/v12/zona.json'
if zona.exists(): snap['zona'] = json.loads(zona.read_text())
tpl = (R / 'src/aura/index.html').read_text()
codi = '\n'.join((R / 'src/aura' / f).read_text() for f in ('core.js', 'pages.js', 'pages3.js', 'pages2.js'))
js = json.dumps(snap, ensure_ascii=False, separators=(',', ':')).replace('</', '<\\/')
assert tpl.count('__SNAPSHOT__') == 1 and tpl.count('/*__CODI__*/') == 1
out = R / 'aura-entorn-v2.html'
out.write_text(tpl.replace('/*__CODI__*/', codi).replace('__SNAPSHOT__', js))
print(out, out.stat().st_size)
