// ================================================================== Icones
const ICO = {
  aire: '<path d="M3 8h10a3 3 0 1 0-3-3"/><path d="M3 12h15a3 3 0 1 1-3 3"/><path d="M3 16h7"/>',
  aigua: '<path d="M12 3c4 5 6 8.2 6 11a6 6 0 0 1-12 0c0-2.8 2-6 6-11z"/>',
  calor: '<path d="M10 13.5V5a2 2 0 1 1 4 0v8.5a4 4 0 1 1-4 0z"/><path d="M12 9v6"/>',
  foc: '<path d="M12 3c.8 3 5 5.2 5 10a5 5 0 0 1-10 0c0-2.6 1.6-3.8 2-6 .9 1 1.6 1.8 2.6 2.2C11.4 7.4 11 5.3 12 3z"/>',
  avui: '<circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="4"/>',
  mapa: '<path d="M9 4l6 2 6-2v14l-6 2-6-2-6 2V6z"/><path d="M9 4v14M15 6v14"/>',
  actua: '<circle cx="9" cy="8" r="3"/><circle cx="17" cy="9" r="2.5"/><path d="M3 20c.8-3.5 3-5.5 6-5.5s5.2 2 6 5.5M15 14.6c2.6-.4 4.8 1.4 5.6 4.4"/>',
  reporta: '<path d="M5 21V4h11l-2 4 2 4H5"/>',
  info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v6M12 7.5v.5"/>',
  pin: '<path d="M12 21s7-6.1 7-11.2A7 7 0 0 0 5 9.8C5 14.9 12 21 12 21z"/><circle cx="12" cy="10" r="2.5"/>',
  fons: '<path d="M12 3l9 5-9 5-9-5z"/><path d="M3 13l9 5 9-5"/>',
  fletxa: '<path d="M5 12h14M13 6l6 6-6 6"/>', enrere: '<path d="M19 12H5M11 6l-6 6 6 6"/>', mes: '<path d="M12 5v14M5 12h14"/>', loc: '<circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3"/><circle cx="12" cy="12" r="7"/>'
};
const ico = (n, cls) => '<svg class="ico ' + (cls || '') + '" viewBox="0 0 24 24" aria-hidden="true">' + ICO[n] + '</svg>';
const COLORS_ANELL = { aire: '#50CCAA', aigua: '#3a8fe8', calor: '#f2894f', foc: '#e5484d' };

// ================================================================== Navegació
// [ruta, text, icona, text curt per a la barra del mòbil (buit = va a «Més»)]
const NAV = [['avui', 'Avui', 'avui', 'Avui'], ['temps', 'El temps', 'sol', 'Temps'], ['camp', 'Camp', 'camp', 'Camp'], ['mapa', 'Mapa', 'mapa', 'Mapa'], ['noticies', 'Notícies', 'diari', 'Notícies'],
  ['actua', 'Qui hi actua', 'actua', ''], ['reporta', 'Reporta', 'reporta', ''], ['info', 'Info', 'info', '']];
const CLAU_MUNI = 'aura.municipi', CLAU_VIST = 'aura.benvinguda';
function ruta() { const h = location.hash.replace(/^#\/?/, '').split('?')[0]; return h || (E.muni && lerLS(CLAU_VIST) ? 'avui' : 'inici'); }
function anar(r) { if (location.hash === '#/' + r) renderitzar(); else location.hash = '#/' + r; }
function pintarNav() {
  const r = ruta(), base = ['aire', 'aigua', 'calor', 'foc', 'fons'].includes(r) ? 'avui' : r === 'vent' ? 'temps' : r;
  const enllac = (id, txt, ic) => '<a href="#/' + id + '" class="' + (base === id ? 'on' : '') + '"' + (base === id ? ' aria-current="page"' : '') + '>' + ico(ic) + '<span>' + txt + '</span></a>';
  $('#nav').innerHTML = NAV.map(([id, txt, ic]) => enllac(id, txt, ic)).join('');
  const mes = NAV.filter(n => !n[3]).some(n => n[0] === base);
  $('#tabbar').innerHTML = NAV.filter(n => n[3]).map(([id, , ic, curt]) => enllac(id, curt, ic)).join('') + '<button type="button" id="mesBtn" class="' + (mes ? 'on' : '') + '" aria-haspopup="dialog">' + ico('punts') + '<span>Més</span></button>';
  $('#mesBtn').addEventListener('click', obrirMes);
  const m = perK.get(E.muni);
  $('#muniBtn').innerHTML = ico('pin') + '<span>' + (m ? esc(m.n) : 'Tria municipi') + '</span>';
  document.body.classList.toggle('es-inici', r === 'inici');
}
function pintarTema() {
  const b = $('#temaBtn'); if (!b) return; const f = fosc(), t = f ? 'Passa al mode clar' : 'Passa al mode fosc';
  b.innerHTML = ico(f ? 'sol' : 'lluna'); b.setAttribute('aria-label', t); b.title = t;
  const mt = $('#metaTema'); if (mt) mt.content = f ? '#111214' : '#faf9f6';
}
function posarTema(t) { document.documentElement.dataset.theme = t; gravarLS('aura.tema', t); pintarTema(); }
function obrirMes() {
  const f = $('#full');
  f.innerHTML = '<div class="full-caixa" role="dialog" aria-modal="true" aria-labelledby="fullT"><div class="full-cap"><h2 id="fullT">Més</h2><button class="x" id="fullX" aria-label="Tanca">×</button></div><div class="mes-ll">' +
    [['actua', 'Qui hi actua', 'Contractes públics ambientals i qui és responsable de cada cosa', 'actua'], ['reporta', 'Reporta', 'Anota un problema que vegis, amb les fonts', 'reporta'], ['vent', 'El vent', 'D\'on bufa ara i les properes hores', 'vent'], ['info', 'Info', 'Com es calcula tot i d\'on surten les dades', 'info'], ['legal', 'Qui som i avís legal', 'Condicions, privacitat i llicències', 'diari']]
      .map(([r, t, d, ic]) => '<a href="#/' + r + '">' + ico(ic) + '<span><b>' + t + '</b><small>' + d + '</small></span></a>').join('') +
    '<button type="button" id="mesTema">' + ico(fosc() ? 'sol' : 'lluna') + '<span><b>' + (fosc() ? 'Mode clar' : 'Mode fosc') + '</b><small>Canvia els colors d\'Aura</small></span></button></div></div>';
  f.hidden = false; document.body.classList.add('modal');
  f.querySelectorAll('.mes-ll a').forEach(a => a.addEventListener('click', tancarFull));
  $('#mesTema').addEventListener('click', () => { posarTema(fosc() ? 'light' : 'dark'); tancarFull(); renderitzar(true); if (mapa) pintarMapa(); });
  $('#fullX').addEventListener('click', tancarFull);
  f.onclick = ev => { if (ev.target === f) tancarFull(); };
}
function pintarEstat() {
  const b = $('#estat'); if (!b) return;
  const zg = Z && Z.gerado ? new Date(Z.gerado) : null, copia = zg ? horaCurta(zg) : fmtData(SNAP.gerado);
  const fonts = esCat(E.muni) ? [E.ar.font, E.contractes.font, E.zona.font, E.prev.viu[E.muni] ? 'viu' : ''] : [E.prev.viu[E.muni] ? 'viu' : ''], vius = fonts.filter(f => f === 'viu').length;
  let t, cls = '';
  if (E.carregant) { t = 'Actualitzant…'; cls = 'pols'; }
  else if (vius && vius === fonts.length) { t = 'En directe'; cls = 'ok'; }
  else if (vius) { t = 'En part en directe'; cls = 'ok'; }
  else { t = 'Dades de ' + copia; cls = zg && Date.now() - zg < 6 * 36e5 ? 'ok' : ''; }
  b.innerHTML = '<span class="punt ' + cls + '"></span>' + esc(t);
  b.title = vius ? 'Algunes dades s\'han consultat ara mateix a les fonts oficials.' : 'Còpia de les dades oficials guardada a la pàgina. Toca per veure\'n el detall.';
}
function posarAura(estat) {
  const c = { be: ['#0aac23', '#50CCAA'], atencio: ['#fbb315', '#f18a59'], alerta: ['#dc3c3d', '#f18a59'] }[estat] || ['#50CCAA', '#3a8fe8'];
  document.documentElement.style.setProperty('--aura', c[0]); document.documentElement.style.setProperty('--aura2', c[1]);
}

// ================================================================== Tria de municipi
// Cerca: primer els que comencen pel text, i dins de cada grup els més poblats
function llistaMunis(q, limit) {
  const n = norm(q); if (!n) return MUNIS.slice(0, limit || 60);
  const a = [], b = [];
  for (const m of MUNIS) { if (m.nn.startsWith(n) || m.ns.startsWith(n)) a.push(m); else if (m.nn.includes(n)) b.push(m); }
  const o = (x, y) => y.pop - x.pop;
  return a.sort(o).concat(b.sort(o)).slice(0, limit || 60);
}
function cercadorHTML(id, autofocus) {
  return '<div class="cercador"><label class="vh" for="' + id + '">Escriu el teu municipi</label><input id="' + id + '" type="search" autocomplete="off" placeholder="Escriu el teu municipi…"' + (autofocus ? ' autofocus' : '') + '>' +
    '<div class="sugg" id="' + id + '-s" role="listbox"></div></div>';
}
function lligarCercador(id, enTriar, inicials, senseInici) {
  const inp = $('#' + id), box = $('#' + id + '-s');
  const pinta = () => { const ll = inp.value ? llistaMunis(inp.value, 8) : (inicials || []); box.innerHTML = ll.map(m => '<button type="button" role="option" data-k="' + m.k + '">' + ico('pin') + esc(m.n) + '<small>' + esc(m.com ? m.com + ' · ' + nomProv(m.p) : nomProv(m.p)) + '</small></button>').join('') || (inp.value ? '<p class="buit">Cap municipi amb aquest nom.</p>' : ''); box.querySelectorAll('button').forEach(b => b.addEventListener('click', () => enTriar(b.dataset.k))); };
  inp.addEventListener('input', pinta);
  inp.addEventListener('keydown', ev => { if (ev.key === 'Enter') { const p = box.querySelector('button'); if (p) { ev.preventDefault(); p.click(); } } });
  if (!senseInici) pinta();
}
function geolocalitzar(msgEl, enTriar) {
  msgEl.textContent = 'Buscant on ets…';
  try {
    navigator.geolocation.getCurrentPosition(pos => { kDelPunt(pos.coords.latitude, pos.coords.longitude).then(k => {
      if (k) { msgEl.textContent = ''; enTriar(k); } else msgEl.textContent = 'Sembla que ets fora d\'Espanya. Tria un municipi de la llista.'; }, () => { msgEl.textContent = 'No hem pogut situar-te al mapa. Tria el municipi de la llista.'; }); },
    () => { msgEl.textContent = 'No hem pogut saber on ets des d\'aquí. Tria el municipi de la llista.'; }, { timeout: 10000, maximumAge: 600000 });
  } catch (e) { msgEl.textContent = 'No hem pogut saber on ets des d\'aquí. Tria el municipi de la llista.'; }
}
function triarMuni(k, desti) {
  if (!perK.has(k)) return;
  const canvi = k !== E.muni;
  E.muni = k; E.desti = ''; E.fn = null; gravarLS(CLAU_MUNI, k); gravarLS(CLAU_VIST, '1'); tancarFull();
  if (mapa) pintarMapa();
  anar(desti || (['inici', ''].includes(ruta()) ? 'avui' : ruta()));
  // Paquet de la província i, després, les dades en directe
  carregarProv(provDe(k)).then(() => { if (E.muni !== k) return; renderitzar(true); if (canvi || !E.prev.viu[k]) carregarEnDirecte(); });
}
// Suggeriments inicials: els municipis més poblats (o els de la mateixa província del municipi triat)
const GRANS = () => { const p = provDe(E.muni); return MUNIS.filter(m => !p || m.p === p).sort((a, b) => b.pop - a.pop).slice(0, 8); };
function obrirFull() {
  const f = $('#full');
  f.innerHTML = '<div class="full-caixa" role="dialog" aria-modal="true" aria-labelledby="fullT"><div class="full-cap"><h2 id="fullT">On vius?</h2><button class="x" id="fullX" aria-label="Tanca">×</button></div>' +
    cercadorHTML('cercaFull', true) + ('geolocation' in navigator ? '<button class="btn" id="geoFull">' + ico('loc') + 'Fes servir la meva ubicació</button><p class="m" id="geoFullMsg" role="status"></p>' : '') + '</div>';
  f.hidden = false; document.body.classList.add('modal');
  lligarCercador('cercaFull', k => triarMuni(k), GRANS());
  $('#fullX').addEventListener('click', tancarFull);
  f.addEventListener('click', ev => { if (ev.target === f) tancarFull(); });
  if ($('#geoFull')) $('#geoFull').addEventListener('click', () => geolocalitzar($('#geoFullMsg'), k => triarMuni(k)));
  setTimeout(() => $('#cercaFull') && $('#cercaFull').focus(), 30);
}
function tancarFull() { const f = $('#full'); f.hidden = true; f.innerHTML = ''; document.body.classList.remove('modal'); }
document.addEventListener('keydown', ev => { if (ev.key === 'Escape' && !$('#full').hidden) tancarFull(); });

// ================================================================== Pàgina: Benvinguda
const FUNCIONS = [
  ['avui', 'avui', 'Avui', 'Quatre anells: aire, aigua, calor i foc, comparats amb el que és normal.', 'var(--c-aire)'],
  ['temps', 'sol', 'El temps', 'Previsió de 7 dies, hora a hora, i l\'índex UV.', 'var(--c-temps)'],
  ['vent', 'vent', 'El vent', 'D\'on bufa ara, amb quina força i les properes 72 hores.', 'var(--c-vent)'],
  ['camp', 'camp', 'Al camp', 'Gelades, quan es pot tractar, reg i hores de fred.', 'var(--c-camp)'],
  ['mapa', 'mapa', 'Mapa', 'Tots els municipis d\'Espanya pintats per aire, aigua, calor, foc o gelades.', 'var(--c-aigua)'],
  ['noticies', 'diari', 'Notícies', 'El que diu la premsa local sobre l\'entorn, recollit cada hora (Catalunya).', 'var(--noticia)'],
  ['actua', 'actua', 'Qui hi actua', 'Contractes públics ambientals i qui és responsable de cada cosa (Catalunya).', 'var(--c-calor)'],
  ['reporta', 'reporta', 'Reporta', 'Anota un problema que vegis i deixa-hi les fonts.', 'var(--c-foc)']];
const CAL_MUNI = ['avui', 'temps', 'vent', 'camp'];
// Com està ara la província del municipi triat (mediana dels seus municipis); sense municipi, tot Espanya
function resumArea() {
  const p = provDe(E.muni), ms = MUNIS.filter(m => !p || m.p === p);
  const I = ms.map(m => indDe(m.k)), med = v => { const a = v.filter(x => x !== null && x !== undefined && isFinite(x)).sort((x, y) => x - y); return a.length ? a[Math.floor(a.length / 2)] : null; };
  const nA = I.filter(x => x.aire).length, bo = I.filter(x => x.aire && x.aire.cat <= 2).length, plM = med(I.map(x => x.pluja ? x.pluja.pct : null)), anM = med(I.map(x => x.calor ? x.calor.a7 : null));
  const focs = I.filter(x => x.foc && x.foc.prop7 && x.foc.prop7.length).length, set = isoLocal(new Date(Date.now() - 7 * 864e5)), nots = E.noticies.filter(n => n.d >= set && (!p || n.pr === p)).length;
  return [['aire', nA ? nf(Math.round(bo / nA * 100)) + '%' : '–', 'dels municipis amb l\'aire bo'], ['aigua', plM !== null ? nf(plM) + '%' : '–', 'de la pluja normal (30 dies)'], ['calor', anM !== null ? signe(anM) + ' °C' : '–', 'respecte al normal (7 dies)'],
    ['foc', focs ? nf(focs) : 'Cap', focs ? pl(focs, 'municipi amb focus', 'municipis amb focus') + ' a menys de 25 km (7 dies)' : 'incendi vist pels satèl·lits'], ...(p && !esCat(E.muni) ? [] : [['diari', String(nots), pl(nots, 'notícia', 'notícies') + ' aquesta setmana']])];
}
function pgInici() {
  posarAura('');
  const m = perK.get(E.muni), A = resumArea();
  return '<section class="benv">' +
    '<div class="benv-aura" aria-hidden="true"><i class="r1"></i><i class="r2"></i><i class="r3"></i><i class="r4"></i><span class="nucli"></span></div>' +
    '<p class="eyebrow">Tots els municipis d\'Espanya · dades oficials obertes</p>' +
    '<h1>Com està l\'entorn on vius?</h1>' +
    '<p class="sub">Aura reuneix en una pantalla les dades oficials sobre l\'aire que respires, l\'aigua, la calor, el foc i el vent del teu municipi. Et diu en deu segons si tot va bé, ho compara amb el que és normal i t\'explica qui s\'hi ocupa.</p><p class="nom-sig">L\'aura és el que t\'envolta: l\'aire, l\'aigua, la calor i el foc del lloc on vius.</p>' +
    '<div class="benv-tria">' + (m ? '<a class="btn primari gran" href="#/avui">' + ico('pin') + 'Mira com està ' + esc(m.n) + '</a><p class="m">o tria un altre municipi:</p>' : '') + cercadorHTML('cercaInici') +
    ('geolocation' in navigator ? '<button class="btn" id="geoInici">' + ico('loc') + 'Fes servir la meva ubicació</button>' : '') + '<p class="m" id="geoIniciMsg" role="status"></p></div>' +
    (A ? '<div class="zona-ara"><p class="eyebrow">Ara mateix ' + (m ? 'a la província de ' + esc(nomProv(m.p)) : 'a Espanya') + '</p><div class="za">' + A.map(([ic, v, t]) => '<div style="--c:' + (COLORS_ANELL[ic] || 'var(--noticia)') + '">' + ico(ic) + '<b>' + esc(v) + '</b><span>' + esc(t) + '</span></div>').join('') + '</div></div>' : '') +
    '<h2 class="benv-h2">Què hi trobaràs</h2><div class="funcions">' + FUNCIONS.map(([r, ic, t, d, c]) => '<button type="button" class="funcio" data-r="' + r + '" style="--c:' + c + '">' + ico(ic) + '<b>' + t + '</b><span>' + d + '</span></button>').join('') + '</div>' +
    '<p class="passos-l"><span><b>1</b>Mira com està avui</span><span><b>2</b>Compara-ho amb el normal</span><span><b>3</b>Mira qui en té cura i reporta</span></p>' +
    '<p class="peu">' + nf(MUNIS.length) + ' municipis · Ministeri, NASA, Copernicus, Open-Meteo, IGN i INE; a Catalunya, també Meteocat, ACA, Generalitat i premsa local · Prototip · <a href="#/legal">Qui som i avís legal</a></p></section>';
}
function postInici() {
  const desti = () => E.desti || 'avui';
  lligarCercador('cercaInici', k => triarMuni(k, desti()), GRANS());
  if ($('#geoInici')) $('#geoInici').addEventListener('click', () => geolocalitzar($('#geoIniciMsg'), k => triarMuni(k, desti())));
  document.querySelectorAll('.funcio').forEach(b => b.addEventListener('click', () => {
    const r = b.dataset.r;
    if (CAL_MUNI.includes(r) && !E.muni) { E.desti = r; const i = $('#cercaInici'); i.scrollIntoView({ block: 'center', behavior: movimentReduit() ? 'auto' : 'smooth' }); i.focus({ preventScroll: true }); $('#geoIniciMsg').textContent = 'Primer, tria el teu municipi.'; return; }
    gravarLS(CLAU_VIST, '1'); anar(r);
  }));
}

// ================================================================== Pàgina: Avui
function targetaAnell(a) {
  const e = ESTAT[a.estat];
  return '<a class="tanell t-' + a.id + '" href="#/' + a.id + '" style="--c:' + COLORS_ANELL[a.id] + '">' +
    '<div class="tanell-cap">' + ico(a.id) + '<span>' + esc(a.titol) + '</span></div>' +
    '<div class="tanell-anell">' + anellSVG(a.score, a.color, 132, 12) + '<div class="centre"><b>' + esc(e[0]) + '</b><small>' + (a.score === null ? '' : '<span data-compte="' + a.score + '">0</span>/100') + '</small></div></div>' +
    '<div class="tanell-gran">' + esc(a.gran) + '</div><div class="tanell-unitat">' + esc(a.unitatGran || '') + '</div>' +
    '<div class="tanell-frase">' + esc(a.frase) + '</div>' + (a.id === 'aire' ? ventAnell(E.muni) : '') + '<span class="tanell-mes">Veure detall ' + ico('fletxa') + '</span></a>';
}
function curiositat(k) {
  const m = perK.get(k), I = indDe(k), f = [], N = I.norm || {}, F = Z.foc.comarques[m.com] || {};
  if (N.calor !== undefined) f.push('En un any normal, ' + m.n + ' té ' + nf(N.calor) + ' dies de més de 30 °C i ' + nf(N.tropical) + ' nits tropicals.');
  else if (N.tx) { const mx = Math.max(...N.tx), mn = Math.min(...N.tn); f.push('En un any normal, a ' + m.n + ' les màximes del mes més calorós són d\'uns ' + nf(mx) + ' °C i les mínimes del mes més fred, d\'uns ' + nf(mn) + ' °C.'); }
  if (F.area_ano && F.area_hist && F.area_hist.length) { const mitj = F.area_hist.reduce((a, x) => a + x[1], 0) / F.area_hist.length; f.push('Aquest any hi ha hagut ' + F.area_ano.n + ' incendis forestals ' + (m.com ? 'a la comarca (' + m.com + ')' : 'a la zona') + '; la mitjana des del ' + F.area_hist[0][0] + ' és de ' + nf(mitj, 0) + ' l\'any.'); }
  if (I.refugis) f.push(m.n + ' té ' + I.refugis + ' ' + pl(I.refugis, 'refugi climàtic', 'refugis climàtics') + ': llocs frescos on anar quan fa molta calor.');
  if (I.press && I.press.rs_pct !== undefined && Z.rs_cat) f.push(aMuni(m.n, true) + ' es recull separat el ' + nf(I.press.rs_pct, 1) + '% de les deixalles; la mitjana catalana és del ' + nf(Z.rs_cat.pct, 1) + '%.');
  const s = I.aigua && I.aigua.embs && I.aigua.embs[0]; if (s) f.push('L\'embassament de ' + s.nome + ' és al ' + nf(s.pct, 0) + '%; per aquestes dates sol estar al ' + nf(s.media, 0) + '%.');
  return f.length ? f[(new Date().getDate() + k.length) % f.length] : '';
}
function pgAvui() {
  if (!E.muni) return pgInici();
  const m = perK.get(E.muni), A = anells(E.muni), T = titularDia(E.muni), I = indDe(E.muni), avui = new Date(), cat = esCat(E.muni);
  posarAura(T.estat);
  const fons = [];
  if (cat) {
    fons.push(['Nitrats al sòl i l\'aigua', I.nitr ? 'Zona vulnerable' : 'Fora de zona vulnerable', I.nitr ? 'atencio' : 'be']);
    const insp = new Set(((I.press || {}).inspeccions || []).map(x => x[1])).size;
    fons.push(['Indústria vigilada', insp ? insp + ' ' + pl(insp, 'instal·lació', 'instal·lacions') : 'Cap gran instal·lació', insp > 5 ? 'atencio' : 'be']);
    if (I.press.rs_pct !== undefined && Z.rs_cat) { const d = I.press.rs_pct - Z.rs_cat.pct; fons.push(['Recollida selectiva', nf(I.press.rs_pct, 0) + '% (Cat. ' + nf(Z.rs_cat.pct, 0) + '%)', d < -3 ? 'atencio' : 'be']); }
  }
  const accions = accionsDe(E.muni), cur = curiositat(E.muni);
  const fonsBloc = cat ? '<a class="bloc fons-bloc" href="#/fons"><div class="bloc-cap">' + ico('fons') + '<h2>L\'entorn a llarg termini</h2></div><p class="m">El que no canvia d\'un dia per l\'altre.</p><ul class="estats">' +
    fons.map(([t, v, e]) => '<li><span class="punt" style="background:' + ESTAT[e][1] + '"></span><span>' + esc(t) + '</span><b>' + esc(v) + '</b></li>').join('') + '</ul><span class="tanell-mes">Veure-ho tot ' + ico('fletxa') + '</span></a>'
    : '<div class="bloc fons-bloc"><div class="bloc-cap">' + ico('fons') + '<h2>L\'entorn a llarg termini</h2></div><p>Nitrats, aigua de sota terra, indústria vigilada i residus: de moment Aura només en té les dades obertes de Catalunya.</p><p class="m">Ho anirem ampliant comunitat per comunitat.</p></div>';
  const diu = cat ? '<div class="dues dues-n">' + blocNoticiesAvui(E.muni) +
    '<a class="bloc" href="#/actua"><div class="bloc-cap">' + ico('actua') + '<h2>Contractes públics</h2></div><p class="m">Accions ambientals contractades ' + esc(deMuni(m.n)) + ' els últims dos anys.</p>' +
    '<div class="xifres"><div><b data-compte="' + accions.length + '">0</b><span>' + pl(accions.length, 'acció en marxa', 'accions en marxa') + '</span></div></div>' +
    (accions.length ? '<p class="ultima">Última: ' + esc(accions[0].titol.slice(0, 90)) + (accions[0].titol.length > 90 ? '…' : '') + '</p>' : '<p class="ultima">No hem trobat cap contracte ambiental en dos anys. Mira què en diu la premsa.</p>') +
    '<span class="tanell-mes">Veure-ho ' + ico('fletxa') + '</span></a></div>'
    : '<div class="bloc"><div class="bloc-cap">' + ico('diari') + '<h2>Notícies i contractes</h2></div><p>La premsa local i els contractes públics ambientals, de moment, només els recollim a Catalunya.</p>' +
      '<p><a class="btn" href="' + esc(cercaNoticies(m.n)) + '" target="_blank" rel="noopener">Busca notícies ambientals ' + esc(deMuni(m.n)) + ' ↗</a> <a class="btn" href="https://contrataciondelestado.es/wps/portal/plataforma" target="_blank" rel="noopener">Plataforma de Contractació del Sector Públic ↗</a></p></div>';
  return '<section class="pg avui">' +
    '<div class="hero"><div><p class="eyebrow">' + esc(DIES[avui.getDay()].replace(/^./, c => c.toUpperCase()) + ', ' + avui.getDate() + ' ' + MESOS_DE[avui.getMonth()]) + ' · ' + esc(m.n) + ' · ' + esc(m.c) + '</p>' +
    '<h1 class="titular">' + esc(T.text) + '</h1><p class="sub">Quatre anells resumeixen l\'entorn d\'avui comparat amb el normal. Toca\'n un per veure\'n el detall.</p></div>' +
    '<button class="hero-mapa" id="heroMapa" aria-label="Canvia de municipi">' + minimapa(220, 150, { k: E.muni, etiqueta: 'Situació de ' + m.n }) + '<span>' + ico('pin') + 'Canvia</span></button></div>' +
    '<div class="anells">' + A.map(targetaAnell).join('') + '</div>' +
    '<h2 class="seccio">' + ico('sol') + 'El temps i el camp</h2>' + einesAvui(E.muni) +
    '<h2 class="seccio">' + ico('fons') + 'A llarg termini</h2><div class="dues">' + fonsBloc +
    (cur ? '<div class="bloc curiositat-b"><div class="bloc-cap">' + ico('info') + '<h2>Sabies que…?</h2></div><p>' + esc(cur) + '</p></div>' : '') + '</div>' +
    '<h2 class="seccio">' + ico('diari') + 'Què se\'n diu i què s\'hi fa</h2>' + diu +
    '<p class="peu-pg">Els anells són una lectura orientativa d\'Aura feta amb dades oficials. <a href="#/info">Com es calculen</a>.</p></section>';
}
function postAvui() { const b = $('#heroMapa'); if (b) b.addEventListener('click', obrirFull); }

// ================================================================== Capçalera de les pàgines de detall
function capDetall(id, pregunta, resposta, sub) {
  const a = anells(E.muni).find(x => x.id === id), e = ESTAT[a.estat];
  return '<a class="enrere" href="#/avui">' + ico('enrere') + 'Avui</a><div class="cap-detall" style="--c:' + COLORS_ANELL[id] + '">' +
    '<div class="tanell-anell petit">' + anellSVG(a.score, a.color, 104, 10) + '<div class="centre"><b>' + esc(e[0]) + '</b><small>' + (a.score === null ? '' : '<span data-compte="' + a.score + '">0</span>/100') + '</small></div></div>' +
    '<div><p class="eyebrow">' + ico(id) + esc(pregunta) + '</p><h1>' + resposta + '</h1>' + (sub ? '<p class="sub">' + sub + '</p>' : '') + '</div></div>';
}
const font = (txt, url) => '<p class="font">Font: ' + (url ? enllac(url, esc(txt)) : esc(txt)) + '</p>';

// ================================================================== Pàgina: Aire
function pgAire() {
  const m = perK.get(E.muni), I = indDe(E.muni), A = I.aire;
  if (!A) { const pr = mesProper(m, Z.ica || []);
    return '<section class="pg detall">' + capDetall('aire', 'L\'aire que respires', 'Sense estació a prop',
      'No hi ha cap estació oficial de qualitat de l\'aire a menys de 60 km ' + esc(deMuni(m.n)) + (pr ? ' (la més propera, ' + esc(nomEst(pr[1].nome || '')) + ', és a ' + nf(pr[0], 0) + ' km)' : '') + '. Fora de les ciutats i dels polígons, l\'aire acostuma a ser bo, però no ho podem mesurar.') +
      blocVentAire(E.muni) + blocPollen(E.muni) +
      '<div class="bloc"><h2>On mirar-ho</h2><p>El Ministeri publica el mapa de totes les estacions oficials, amb l\'índex de cada hora.</p>' + font('Índex de qualitat de l\'aire, Ministeri per a la Transició Ecològica', 'https://www.miteco.gob.es/es/calidad-y-evaluacion-ambiental/temas/atmosfera-y-calidad-del-aire/calidad-del-aire/ICA.aspx') + '</div></section>'; }
  const cat = ICA[A.cat], xv = E.ar.estacions.filter(s => s.k === E.muni), pe = mesProper(m, E.ar.estacions), xvP = xv.length ? xv[0] : pe && pe[0] <= 25 ? pe[1] : null;
  const recom = [['Bona', 'Gaudeix de l\'aire lliure.'], ['Raonablement bona', 'Pots fer vida normal a l\'aire lliure.'], ['Regular', 'Si ets una persona sensible, valora reduir l\'esforç intens a l\'aire lliure.'],
    ['Desfavorable', 'Les persones sensibles haurien de reduir l\'esforç a l\'aire lliure; la resta, valorar-ho.'], ['Molt desfavorable', 'Tothom hauria de reduir l\'esforç intens a l\'aire lliure.'], ['Extremadament desfavorable', 'Evita l\'esforç a l\'aire lliure.']];
  let h = '<section class="pg detall">' + capDetall('aire', 'L\'aire que respires', 'Qualitat de l\'aire: <b style="color:var(--tinta)">' + esc(cat[0].toLowerCase()) + '</b>',
    'Mesurat a l\'estació oficial ' + esc(nomEst(A.est.nome)) + (A.dist >= 1 ? ', a ' + nf(A.dist) + ' km ' + esc(deMuni(m.n)) : '') + ', a les ' + esc(horaH(A.hora)) + '. ' + (A.per ? 'El que pesa més ara: ' + esc(POL_ICA[A.per] || A.per) + '.' : ''));
  h += '<div class="bloc"><h2>Les últimes 24 hores i les properes 24</h2>' + franjaAire(A.est) +
    '<p>' + (A.pitjor24 ? 'El pitjor nivell de les últimes 24 hores ha estat <b>' + esc(ICA[A.pitjor24][0].toLowerCase()) + '</b>. ' : '') + (A.pitjorPrev ? 'Previsió: com a molt, <b>' + esc(ICA[A.pitjorPrev[1]][0].toLowerCase()) + '</b>' + (A.pitjorPrev[2] ? ' (' + esc(A.pitjorPrev[2].split(',').map(x => POL_ICA[x] || x).join(', ')) + ')' : '') + '.' : 'Aquesta estació no publica previsió.') + '</p>' +
    (A.parcial ? '<p class="m">Aquesta hora l\'estació ha mesurat menys contaminants del normal; l\'índex pot ser incomplet.</p>' : '') +
    font('Índex de qualitat de l\'aire, Ministeri per a la Transició Ecològica (dades provisionals)', 'https://www.miteco.gob.es/es/calidad-y-evaluacion-ambiental/temas/atmosfera-y-calidad-del-aire/calidad-del-aire/ICA.aspx') + '</div>';
  h += blocVentAire(E.muni) + blocPollen(E.muni);
  h += '<div class="bloc"><h2>Què vol dir cada nivell</h2><ul class="nivells">' + recom.map(([n, t], i) => '<li class="' + (i + 1 === A.cat ? 'on' : '') + '"><span class="sw" style="background:' + ICA[i + 1][1] + '"></span><b>' + esc(n) + '</b><span>' + esc(t) + '</span></li>').join('') + '</ul>' +
    '<p class="m">Resum de les recomanacions habituals de l\'índex europeu de qualitat de l\'aire. Si tens asma o problemes de cor, segueix el consell del teu metge.</p></div>';
  if (xvP) {
    h += '<div class="bloc"><h2>Contaminant per contaminant</h2><p class="m">Estació ' + esc(xvP.nome) + ' (' + esc(xvP.tipusTxt) + '). Últimes 72 hores amb dades, fins al ' + esc(xvP.ultimaHora) + '. Passa el dit o el ratolí pel gràfic.</p>' +
      (xvP.alerta ? '<p class="alerta-txt">' + esc(xvP.pols.filter(p => p.alertes.length).map(p => p.sig + ': ' + p.alertes.join('; ')).join(' · ')) + '</p>' : '<p class="be-txt">Cap valor de referència superat en aquestes 72 hores.</p>') +
      xvP.pols.map((p, i) => '<div class="graf"><div class="graf-cap"><b>' + esc(p.nom) + ' (' + esc(p.sig) + ')</b><span class="m">ara ' + esc(fmtV(p.ult)) + ' ' + esc(p.un) + '</span></div><p class="m">' + esc(p.desc) + '</p><div id="gl' + i + '"></div></div>').join('') +
      font('Xarxa de Vigilància i Previsió de la Contaminació Atmosfèrica (Generalitat)', 'https://analisi.transparenciacatalunya.cat/d/tasf-thgu') + '</div>';
  }
  return h + '</section>';
}
function postAire() {
  const m = perK.get(E.muni), xv = E.ar.estacions.filter(s => s.k === E.muni), pe = mesProper(m, E.ar.estacions), xvP = xv.length ? xv[0] : pe && pe[0] <= 25 ? pe[1] : null;
  if (xvP) xvP.pols.forEach((p, i) => { const el = $('#gl' + i); if (el) graficLinia(el, p, xvP.ini); });
}

// ================================================================== Pàgina: Aigua
function pgAigua() {
  const m = perK.get(E.muni), I = indDe(E.muni), W = I.aigua || {}, P = I.pluja;
  const cat = esCat(E.muni), resum = P && P.pct !== null ? (P.pct < 80 ? 'Plou <b style="color:var(--tinta)">poc</b>: ' + nf(P.pct, 0) + '% del normal' : P.pct > 120 ? 'Ha plogut <b style="color:var(--tinta)">més</b> del normal' : 'La pluja és <b style="color:var(--tinta)">normal</b>') : 'L\'aigua de la zona';
  let h = '<section class="pg detall">' + capDetall('aigua', 'L\'aigua de la teva zona', resum, (cat ? 'Pluja, sequera, embassaments i rius' : 'La pluja') + ' de la zona ' + esc(deMuni(m.n)) + ', comparats amb el que és normal per a aquesta època.');
  if (P && !P.lleu) h += '<div class="bloc"><h2>Pluja dels últims 30 dies</h2><div class="xifra"><b>' + nf(P.suma, 0) + ' mm</b><span>fins al ' + esc(fmtData(P.fi)) + ', ' + (P.model ? 'estimació del model per a ' + esc(P.est.nome) : 'estació de ' + esc(P.est.nome)) + '</span></div>' +
    bala(P.suma, P.nrm, Math.max(P.suma, P.nrm) * 1.15 || 1, 'Pluja de 30 dies comparada amb el normal', 'var(--c-aigua)') +
    '<p>El normal per a aquests dies és <b>' + nf(P.nrm, 0) + ' mm</b> (la marca). ' + (P.pct !== null ? 'Ha plogut el <b>' + nf(P.pct, 0) + '% del normal</b>: ' + esc(frasePluja(P.pct)) + '.' : '') + '</p>' +
    (P.ultPluja ? '<p class="m">Últim dia amb almenys 1 mm: ' + esc(fmtData(P.ultPluja)) + ' (fa ' + diesEntre(P.ultPluja, P.fi) + ' dies).</p>' : '<p class="m">Cap dia amb almenys 1 mm en ' + P.est.dias.length + ' dies.</p>') +
    (P.model ? font('Model meteorològic d\'Open-Meteo (pluja dels últims 30 dies) i normals climàtiques del WorldClim 1970–2000', 'https://open-meteo.com/') : font('Meteocat (XEMA) i Atles Climàtic de Catalunya 1991–2020', 'https://analisi.transparenciacatalunya.cat/d/7bvh-jvq2')) + '</div>';
  if (W.seq) { const s = SEQUERA[W.seq.hidro] || [W.seq.hidro, 60], e = estatDe(s[1]);
    h += '<div class="bloc"><h2>Sequera</h2><div class="xifra"><span class="sw gran" style="background:' + ESTAT[e][1] + '"></span><b>' + esc(s[0]) + '</b></div><p>Unitat de subministrament: <b>' + esc(W.seq.unidade) + '</b>, des del ' + esc(fmtData(W.seq.desde)) + '.</p><p class="m">És l\'últim estat que l\'ACA ha publicat en dades obertes; el conjunt no canvia des del maig del 2025.</p>' + font('Agència Catalana de l\'Aigua', 'https://analisi.transparenciacatalunya.cat/d/i5n8-43cw') + '</div>'; }
  if ((W.embs || []).length) h += '<div class="bloc"><h2>Embassaments de la zona</h2><div class="embass">' + W.embs.map(r => {
    const d = r.pct - r.media, t = Math.abs(d) < 5 ? 'a prop de la mitjana' : d > 0 ? 'per sobre de la mitjana' : 'per sota de la mitjana';
    const g = minigrafic(r.serie.map(x => x[1]), 260, 50, 100);
    return '<div class="emb"><div class="emb-cap"><b>' + esc(r.nome) + '</b><span>' + esc(fmtDM(r.d)) + '</span></div><div class="emb-anell">' + anellSVG(r.pct, '#3a8fe8', 92, 10) + '<div class="centre"><b><span data-compte="' + Math.round(r.pct) + '">0</span>%</b></div></div>' +
      '<p>' + esc(t) + ' (' + nf(r.media, 0) + '% de mitjana per a aquest dia, ' + r.anos[0] + '–' + r.anos[1] + ')' + (isFinite(r.ano_passado) ? '. Fa un any: ' + nf(r.ano_passado, 0) + '%.' : '.') + '</p>' +
      (g ? '<svg class="spark" viewBox="0 0 260 50" aria-hidden="true"><line class="mitj" x1="0" x2="260" y1="' + g.y(r.media).toFixed(1) + '" y2="' + g.y(r.media).toFixed(1) + '"/><path d="' + g.d + '"/></svg><p class="m">Últims ' + r.serie.length + ' dies; la línia discontínua és la mitjana.</p>' : '') + '</div>';
  }).join('') + '</div>' + (W.embs.some(r => /Siurana|Riudecanyes/.test(r.nome)) ? '<p class="m">Siurana i Riudecanyes serveixen sobretot el reg del Baix Camp.</p>' : '<p class="m">Embassaments del sistema que abasteix el municipi o, si no en té, els més propers.</p>') + font('Agència Catalana de l\'Aigua', 'https://analisi.transparenciacatalunya.cat/d/gn9e-3qhr') + '</div>';
  if (!cat) h += '<div class="bloc"><h2>Sequera, embassaments i rius</h2><p>Fora de Catalunya, Aura encara no hi té integrades les dades de les confederacions hidrogràfiques. L\'estat dels embassaments de tot Espanya es publica cada setmana al butlletí hidrològic del Ministeri.</p><p><a class="btn" href="https://www.miteco.gob.es/es/agua/temas/evaluacion-de-los-recursos-hidricos/boletin-hidrologico.html" target="_blank" rel="noopener">Butlletí hidrològic ↗</a></p></div>';
  if (W.riu) { const r = W.riu.r, t = r.v < r.p25 ? 'per sota del normal' : r.v > r.p75 ? 'per sobre del normal' : 'normal', g = minigrafic(r.serie.map(x => x[1]), 400, 70, r.mediana_mes);
    h += '<div class="bloc"><h2>El riu més proper: ' + esc(r.rio) + '</h2><div class="xifra"><b>' + nf(r.v, r.v < 1 ? 2 : 1) + ' m³/s</b><span>a ' + esc(r.nome) + ' (a ' + nf(W.riu.dist) + ' km), ' + esc(fmtDM(r.d)) + '</span></div>' +
      '<p>El normal de ' + MESOS[Number(r.d.slice(5, 7)) - 1] + ' és de ' + nf(r.mediana_mes, 2) + ' m³/s (mediana des del ' + esc(r.desde) + '): ara baixa <b>' + esc(t) + '</b>.</p>' +
      (g ? '<svg class="spark gran" viewBox="0 0 400 70" aria-hidden="true"><line class="mitj" x1="0" x2="400" y1="' + g.y(r.mediana_mes).toFixed(1) + '" y2="' + g.y(r.mediana_mes).toFixed(1) + '"/><path d="' + g.d + '"/></svg><p class="m">Cabal dels últims ' + r.serie.length + ' dies; la línia discontínua és el normal del mes.</p>' : '') +
      font('Agència Catalana de l\'Aigua', 'https://analisi.transparenciacatalunya.cat/d/hprm-xuw7') + '</div>'; }
  h += '<div class="bloc"><h2>I l\'aigua de l\'aixeta?</h2><p>No hi ha dades obertes de la qualitat de l\'aigua de l\'aixeta per municipi. La pots demanar a l\'Ajuntament o a l\'empresa que la subministra: per la Llei 27/2006 t\'han de respondre en un mes.</p>' +
    (cat ? '<p>' + (I.nitr ? 'L\'aigua de sota terra d\'aquí té massa nitrats: ' : 'Sobre l\'aigua de sota terra: ') + '<a href="#/fons">mira l\'entorn a llarg termini</a>.</p>' : '') + '</div>';
  h += '<details class="bloc com"><summary>Com es calcula aquest anell</summary><p>' + (cat ? '' : 'Fora de Catalunya, de moment només compta la pluja dels últims 30 dies comparada amb el normal: puntua de 50 (gens de pluja) a 100 (la normal o més), perquè un mes sec sol és un avís, no una alerta. ') + 'A Catalunya, és la mitjana ponderada de tres peces: estat de sequera de l\'ACA (40%: normalitat = 100, prealerta = 75, alerta = 50, excepcionalitat = 30, emergència = 10), embassaments de la zona comparats amb la seva mitjana per a aquest dia (30%) i pluja dels últims 30 dies comparada amb el normal (30%). Cada peça puja com a molt a 100.</p>' +
    '<p>Ara: sequera ' + (W.sSeq ?? '—') + ', embassaments ' + (W.sEmb === null || W.sEmb === undefined ? '—' : nf(W.sEmb)) + ', pluja ' + (W.sPl === null || W.sPl === undefined ? '—' : nf(W.sPl)) + ' → <b>' + (W.score ?? '—') + '/100</b>.</p></details>';
  return h + '</section>';
}

// ================================================================== Pàgina: Calor
function pgCalor() {
  const m = perK.get(E.muni), I = indDe(E.muni), C = I.calor, N = I.norm || {}, mes = new Date().getMonth();
  if (!C || C.lleu) return '<section class="pg"><a class="enrere" href="#/avui">' + ico('enrere') + 'Avui</a><h1>Sense dades de temperatura</h1></section>';
  const u = C.ult, nTx = u ? normalDia(C.kn, u[0], 'tx') : null, nTn = u ? normalDia(C.kn, u[0], 'tn') : null, wc = (Z.normais[C.kn] || {}).font === 'wc';
  let h = '<section class="pg detall">' + capDetall('calor', 'La temperatura', C.a7 === null ? 'Sense comparació' : 'Fa <b style="color:var(--tinta)">' + esc(fraseTemp(C.a7)) + '</b>',
    'Mitjana dels últims 7 dies: ' + signe(C.a7) + ' °C respecte al normal (' + (wc ? '1970–2000' : '1991–2020') + '). ' + (C.model ? 'Estimació del model meteorològic per a ' + esc(C.est.nome) + (C.dist >= 3 ? ', a ' + nf(C.dist) + ' km' : '') + ': fora de Catalunya, Aura encara no té les estacions de l\'AEMET.' : 'Estació del Meteocat a ' + esc(C.est.nome) + (C.dist >= 1 ? ', a ' + nf(C.dist) + ' km' : '') + '.'));
  if (C.ara) h += '<div class="bloc ara"><div class="termo"><b>' + nf(C.ara.t, 1) + '<small>°C</small></b><span>ara (' + esc(horaCurta(C.ara.hora)) + ')</span></div>' +
    (u ? '<div class="ahir"><div><span class="m">Màxima del ' + esc(fmtDM(u[0])) + '</span><b>' + nf(u[2], 1) + ' °C</b><span class="m">normal ' + nf(nTx, 1) + ' °C</span></div><div><span class="m">Mínima del ' + esc(fmtDM(u[0])) + '</span><b>' + nf(u[3], 1) + ' °C</b><span class="m">normal ' + nf(nTn, 1) + ' °C</span></div></div>' : '') + '</div>';
  h += blocCalorPrev(E.muni);
  h += '<div class="bloc"><h2>Les últimes tres setmanes</h2><p class="m">Cada barra és un dia: quant més calorós o més fred que el normal ha estat. Passa el dit per sobre.</p>' + barresAnomalia(C.an) +
    (C.model ? font('Model meteorològic d\'Open-Meteo i normals del WorldClim 1970–2000', 'https://www.worldclim.org/') : font('Meteocat (XEMA) i Atles Climàtic de Catalunya', 'https://analisi.transparenciacatalunya.cat/d/9ehv-pmf5')) + '</div>';
  if (N.calor === undefined) h += N.tx ? '<div class="bloc"><h2>Un any normal ' + esc(aMuni(m.n)) + '</h2><p>Normal de ' + MESOS[mes] + ': màxima de ' + nf(N.tx[mes], 1) + ' °C i mínima de ' + nf(N.tn[mes], 1) + ' °C. El mes més calorós arriba a uns ' + nf(Math.max(...N.tx)) + ' °C de màxima i el més fred baixa a uns ' + nf(Math.min(...N.tn)) + ' °C de mínima.</p>' + font('WorldClim 2.1, normals 1970–2000', 'https://www.worldclim.org/') + '</div>' : '';
  else h += '<div class="bloc"><h2>Un any normal ' + esc(aMuni(m.n)) + '</h2><div class="quatre">' +
    [['Dies de més de 30 °C', N.calor, 'calor'], ['Nits tropicals (més de 20 °C)', N.tropical, 'calor'], ['Dies de glaçada', N.glacada, 'aigua'], ['Refugis climàtics al municipi', I.refugis, 'avui']].map(([t, v, ic]) => '<div class="q">' + ico(ic) + '<b data-compte="' + Math.round(v || 0) + '">0</b><span>' + esc(t) + '</span></div>').join('') + '</div>' +
    (N.tx ? '<p class="m">Normal de ' + MESOS[mes] + ': màxima ' + nf(N.tx[mes], 1) + ' °C i mínima ' + nf(N.tn[mes], 1) + ' °C.</p>' : '') +
    '<p class="m">Els refugis climàtics són llocs frescos i oberts al públic (biblioteques, parcs, piscines) per a les onades de calor.</p>' + font('Refugis climàtics dels municipis de Catalunya', 'https://analisi.transparenciacatalunya.cat/d/9gu7-iwci') + '</div>';
  h += '<details class="bloc com"><summary>Com es calcula aquest anell</summary><p>Comença a 100 i en resta 12 punts per cada grau de diferència (a partir de mig grau) entre la mitjana dels últims 7 dies i el normal del lloc (Atles Climàtic de Catalunya 1991–2020 o, a la resta d\'Espanya, WorldClim 1970–2000). Si l\'últim dia ha passat de 32 °C, no passa de 60; si ha passat de 35 °C, no passa de 35; si ha glaçat a −5 °C o menys, no passa de 60.</p></details>';
  return h + '</section>';
}

// ================================================================== Pàgina: Foc
function pgFoc() {
  const m = perK.get(E.muni), I = indDe(E.muni), F = I.foc || {}, FZ = (Z && Z.foc) || {}, avui = new Date();
  const resp = F.prop48 && F.prop48.length ? '<b style="color:var(--tinta)">' + F.prop48.length + ' ' + pl(F.prop48.length, 'focus', 'focus') + '</b> de calor a prop' : F.prop7 && F.prop7.length ? 'Algun focus a la zona aquesta setmana' : 'Cap incendi <b style="color:var(--tinta)">detectat</b> a prop';
  let h = '<section class="pg detall">' + capDetall('foc', 'Foc a prop?', resp, 'Satèl·lits de la NASA dels últims 7 dies, incendis forestals de l\'any i sortides dels Bombers.');
  const punts = (F.sat || []).map(x => ({ lat: x.lat, lng: x.lng, r: x.ind || x.persist ? 4 : 6, cls: x.ind || x.persist ? 'p-ind' : 'p-foc', tip: fmtDM(x.d) + ' ' + x.h.slice(0, 2) + ':' + x.h.slice(2) + ' UTC · ' + (x.ind ? 'calor industrial (' + x.ind + ')' : x.persist ? 'focus persistent, probablement industrial' : 'possible incendi o crema') }));
  h += '<div class="bloc"><h2>Què veuen els satèl·lits (7 dies)</h2><div class="mm-gran">' + minimapa(520, 340, { k: E.muni, radi: 27, punts, etiqueta: 'Focus de calor detectats pels satèl·lits' }) + '</div>' +
    '<div class="llegenda-g"><span><i class="lg rod" style="background:#e5484d"></i>possible incendi o crema</span><span><i class="lg rod buit"></i>calor industrial (torxes de refineria)</span><span><i class="lg" style="background:var(--tinta);opacity:.25"></i>' + esc(m.n) + '</span></div>' +
    '<p>' + (F.reals && F.reals.length ? F.reals.length + ' ' + pl(F.reals.length, 'focus', 'focus') + ' a l\'àrea; el més proper ' + esc(deMuni(m.n)) + ' a ' + nf(Math.min(...F.reals.map(x => x.dist))) + ' km.' : 'Cap incendi ni crema detectat a l\'àrea aquesta setmana.') +
    (F.industrials && F.industrials.length ? ' Els ' + F.industrials.length + ' punts buits són calor del complex petroquímic (torxes), no incendis.' : '') + '</p>' +
    '<p class="m">Els satèl·lits passen unes quantes vegades al dia i no veuen focs petits o sota núvols.</p>' + font('NASA FIRMS, VIIRS (NOAA-20 i NOAA-21)', 'https://firms.modaps.eosdis.nasa.gov/map/') + '</div>';
  const FC = FZ.comarques && FZ.comarques[m.com];
  if (FC && FC.area_hist && FC.area_hist.length) {
    const anys = FC.area_hist.concat([[FZ.ano, FC.area_ano.n, FC.area_ano.ha, 1]]), mx = Math.max(...anys.map(x => x[1])), mitj = FC.area_hist.reduce((a, x) => a + x[1], 0) / FC.area_hist.length;
    const W = 520, H = 150, WB = 462, bw = WB / anys.length;
    let s = '<svg class="barres-any" viewBox="0 0 ' + W + ' ' + (H + 18) + '" role="img" aria-label="Incendis forestals per any a l\'àrea">';
    anys.forEach((x, i) => { const hh = x[1] / mx * (H - 16); s += '<rect x="' + (i * bw + 3).toFixed(1) + '" y="' + (H - hh).toFixed(1) + '" width="' + (bw - 6).toFixed(1) + '" height="' + hh.toFixed(1) + '" rx="3" class="' + (x[3] ? 'act' : '') + '" data-tip="' + esc(x[0] + ': ' + x[1] + ' incendis, ' + nf(x[2], 1) + ' ha' + (x[3] ? ' (fins ara)' : '')) + '"/>' + (i % 3 === 0 || x[3] ? '<text x="' + (i * bw + bw / 2).toFixed(1) + '" y="' + (H + 14) + '" text-anchor="middle">' + x[0] + '</text>' : ''); });
    const ym = H - mitj / mx * (H - 16); s += '<line class="mitj" x1="0" x2="' + WB + '" y1="' + ym.toFixed(1) + '" y2="' + ym.toFixed(1) + '"/><text x="' + (WB + 6) + '" y="' + (ym + 4).toFixed(1) + '">mitjana</text><text x="' + (WB + 6) + '" y="' + (ym + 17).toFixed(1) + '">' + nf(mitj, 0) + ' / any</text></svg>';
    const fm = F.muni || {};
    h += '<div class="bloc"><h2>Incendis forestals a ' + esc(m.com) + '</h2><p>Aquest any, <b>' + FC.area_ano.n + ' incendis</b> i ' + nf(FC.area_ano.ha, 1) + ' ha cremades' + (FC.area_ano.ult ? ' (l\'últim, el ' + esc(fmtData(FC.area_ano.ult)) + ')' : '') + '. La mitjana ' + FC.area_hist[0][0] + '–' + FC.area_hist[FC.area_hist.length - 1][0] + ' és de ' + nf(mitj, 0) + ' a l\'any.</p>' + s +
      '<p>' + esc(aMuni(m.n, true)) + ': <b>' + (fm.ano_n || 0) + '</b> ' + pl(fm.ano_n || 0, 'incendi', 'incendis') + ' aquest any; la mitjana és de ' + nf(fm.media_n || 0, 1) + ' a l\'any.</p>' + font('Incendis forestals a Catalunya (Agents Rurals)', 'https://analisi.transparenciacatalunya.cat/d/9r29-e8ha') + '</div>';
  }
  const B = F.bombers || {}, nb = Object.values(B).reduce((a, b) => a + b, 0), bAte = (FZ.bombers || {}).ate;
  if (esCat(E.muni)) h += '<div class="bloc"><h2>Sortides dels Bombers per foc de vegetació</h2>' + (nb ? '<div class="quatre">' + Object.entries(B).sort((a, b) => b[1] - a[1]).map(([t, n]) => '<div class="q">' + ico('foc') + '<b data-compte="' + n + '">0</b><span>' + esc(t.charAt(0).toUpperCase() + t.slice(1)) + '</span></div>').join('') + '</div>' : '<p>Cap sortida per foc de vegetació a ' + esc(m.n) + ' aquest any.</p>') +
    '<p class="m">Any ' + avui.getFullYear() + (bAte ? ', fins al ' + esc(fmtData(bAte)) : '') + ' (la font es publica amb uns mesos de retard).</p>' + font('Actuacions dels Bombers de la Generalitat', 'https://analisi.transparenciacatalunya.cat/d/g2ay-3vnj') + '</div>';
  h += '<div class="bloc"><h2>A la premsa</h2><p>Les notícies de foc a la zona solen sortir abans que les dades oficials.</p><p><a class="btn" href="' + esc(cercaNoticies(m.n, 'foc')) + '" target="_blank" rel="noopener">Busca notícies de foc ' + esc(deMuni(m.n)) + ' ↗</a></p></div>';
  h += '<div class="bloc recorda"><h2>Recorda</h2><p>' + (esCat(E.muni) ? 'Del 15 de març al 15 d\'octubre no es pot fer foc als terrenys forestals ni a la franja que els envolta. La resta de l\'any, per cremar restes vegetals cal comunicar-ho abans a l\'Ajuntament.' : 'Cada comunitat autònoma fixa les èpoques de perill d\'incendi i quan es poden cremar restes vegetals: informa-te\'n a l\'Ajuntament abans de fer foc.') + '</p><p>Si veus fum o foc, truca al <b>112</b>.</p></div>';
  h += '<details class="bloc com"><summary>Com es calcula aquest anell</summary><p>100 si els satèl·lits no veuen cap focus a menys de 25 km en 7 dies; 65 si n\'hi ha algun a menys de 25 km; 25 si n\'hi ha algun a menys de 10 km en les últimes 48 hores. No compten els punts de calor del complex petroquímic ni els que es repeteixen al mateix lloc tres dies o més.</p></details>';
  return h + '</section>';
}

// ================================================================== Pàgina: L'entorn a llarg termini
function pgFons() {
  const m = perK.get(E.muni), I = indDe(E.muni), pr = I.press || {}, za = Z.nitratos.area[E.muni], st = (za && Z.nitratos.stats[za]) || null, ins = {};
  if (!esCat(E.muni)) return '<section class="pg detall"><a class="enrere" href="#/avui">' + ico('enrere') + 'Avui</a><p class="eyebrow">' + ico('fons') + 'L\'entorn a llarg termini</p><h1>De moment, només a Catalunya</h1>' +
    '<p class="sub">Nitrats, aigua de sota terra, indústria vigilada i residus surten de dades obertes de la Generalitat. Per a ' + esc(m.n) + ' encara no les tenim; les anirem afegint comunitat per comunitat.</p></section>';
  (pr.inspeccions || []).forEach(x => { if (!ins[x[1]]) ins[x[1]] = x; });
  const li = Object.values(ins);
  let h = '<section class="pg detall"><a class="enrere" href="#/avui">' + ico('enrere') + 'Avui</a><p class="eyebrow">' + ico('fons') + 'L\'entorn a llarg termini</p><h1>El que no canvia d\'un dia per l\'altre ' + esc(aMuni(m.n)) + '</h1>' +
    '<p class="sub">Sòl, aigua de sota terra, indústria i residus: pressions de fons que pesen tant com el temps que fa.</p>';
  h += '<div class="bloc"><h2>Nitrats al sòl i a l\'aigua de sota terra</h2><div class="xifra"><span class="sw gran" style="background:' + (I.nitr ? ESTAT.atencio[1] : ESTAT.be[1]) + '"></span><b>' + (I.nitr ? 'Zona vulnerable' : 'Fora de zona vulnerable') + '</b></div>' +
    (I.nitr ? '<p>' + esc(majus(m.n)) + ' és zona vulnerable a la contaminació per nitrats d\'origen agrari des del ' + esc(I.nitr.match(/\d{4}/)[0]) + ' (' + esc(I.nitr) + '): hi ha límits per als adobs i els fems als camps.</p>' : '<p>' + esc(majus(m.n)) + ' no és dels municipis declarats zona vulnerable.</p>') +
    (I.aq ? '<p>Aqüífer de sota: <b>' + esc(I.aq.massas.join(' i ')) + '</b>' + (I.aq.nitratos ? ', amb contaminació per nitrats comprovada per l\'ACA.' : '.') + '</p>' : '') +
    (st ? '<p class="m">A la seva zona vulnerable (zona ' + za + ' de l\'ACA), el ' + st.ano + ' el ' + nf(st.pct50, 0) + '% de les mostres d\'aigua subterrània passaven de 50 mg/L de nitrats, el límit per a l\'aigua de beure.</p>' : '') +
    '<p class="m">Sòls contaminats: no hi ha dades obertes. Les pots demanar a l\'Agència de Residus de Catalunya (Llei 27/2006).</p>' + font('ACA, fitxes de les zones vulnerables (2021), Ordre TES/80/2021 i Ordre TER/62/2026', 'https://www.agenda2030-ods.udl.cat/export/sites/DesenvolupamentSostenible/ca/.galleries/Documents/Publicacions/02_Fitxes_Zones_Vulnerables.pdf') + '</div>';
  h += '<div class="bloc"><h2>Indústria i abocaments</h2><div class="quatre">' +
    [['Instal·lacions amb inspecció ambiental', li.length, 'actua'], ['Abocaments d\'aigua autoritzats', pr.abocaments || 0, 'aigua'], ['…amb substàncies perilloses', pr.perillosos || 0, 'foc'], ['Sobreeixidors del clavegueram', pr.sobreeixidors || 0, 'aigua']].map(([t, v, ic]) => '<div class="q">' + ico(ic) + '<b data-compte="' + v + '">0</b><span>' + esc(t) + '</span></div>').join('') + '</div>' +
    '<p class="m">Els sobreeixidors són punts on el clavegueram vessa al riu o al mar quan plou fort.</p>' +
    (li.length ? '<details><summary>Últims informes d\'inspecció</summary><ul class="llista">' + li.slice(0, 14).map(x => '<li>' + esc(x[0]) + ' · ' + enllac(x[2], esc(x[1]) + ' ↗') + '</li>').join('') + '</ul></details>' : '') +
    font('Generalitat (inspeccions) i ACA (abocaments i sobreeixidors)', 'https://analisi.transparenciacatalunya.cat/d/jsgs-5iiu') + '</div>';
  if (pr.rs_pct !== undefined && Z.rs_cat) {
    const c = Z.rs_cat;
    h += '<div class="bloc"><h2>Residus</h2><div class="compara"><div><span>' + esc(m.n) + '</span>' + bala(pr.rs_pct, c.pct, 100, 'Recollida selectiva', 'var(--c-aire)') + '<b>' + nf(pr.rs_pct, 1) + '%</b></div></div>' +
      '<p>Es recull separat el <b>' + nf(pr.rs_pct, 1) + '%</b> de les deixalles; la mitjana catalana (la marca) és del ' + nf(c.pct, 1) + '%. Cada habitant genera ' + nf(pr.kg_hab_dia, 2) + ' kg al dia (Catalunya: ' + nf(c.kg_hab_dia, 2) + ').</p>' +
      ((pr.ri_nao || pr.ri_perigo) ? '<p>Residus industrials declarats: ' + nf((pr.ri_nao || 0) + (pr.ri_perigo || 0)) + ' t, ' + nf(pr.ri_perigo || 0) + ' t perillosos.</p>' : '') +
      '<p class="m">Any ' + c.ano + '.</p>' + font('Agència de Residus de Catalunya', 'https://analisi.transparenciacatalunya.cat/d/69zu-w48s') + '</div>';
  }
  return h + '</section>';
}
