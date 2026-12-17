// ================================================================== Pàgina: Mapa (Leaflet, es crea la primera vegada)
let mapa = null, capaMunis, capaEst, capaNot, capaFitxes, capaSat, capaRot, capaVent;
const COLOR_BASE = () => fosc() ? { zero: '#383838', vora: '#121314', tinta: '#eeeeec', fons: '#1b1c1e', seq: ['#1757ac', '#2370cd', '#338ced', '#84b9f3'] } : { zero: '#ecece8', vora: '#ffffff', tinta: '#16181b', fons: '#ffffff', seq: ['#84b9f3', '#338ced', '#1b64be', '#0e3d7e'] };
const DIV = () => fosc() ? ['#519ced', '#1f4f86', '#383838', '#8a3535', '#eb6263'] : ['#257de0', '#84b9f3', '#ecece8', '#f4a4a4', '#ec4647'];
const SAC = [[1, 1, '1'], [2, 3, '2–3'], [4, 6, '4–6'], [7, 1e9, '7+']];
const MODES = {
  aura: { nom: 'Com està l\'entorn (Aura)', cls: () => [[ESTAT.be[1], 'Bé'], [ESTAT.atencio[1], 'Atenció'], [ESTAT.alerta[1], 'Alerta']],
    color: k => ESTAT[titularDia(k).estat][1], tip: k => titularDia(k).text },
  aire: { nom: 'Aire ara', cls: () => ICA.slice(1).map(([n, c]) => [c, n]),
    color: k => { const a = indDe(k).aire; return a ? ICA[a.cat][1] : COLOR_BASE().zero; }, tip: k => { const a = indDe(k).aire; return a ? 'Aire ' + ICA[a.cat][0].toLowerCase() + ' (' + nomEst(a.est.nome) + ')' : 'Sense dades'; } },
  aigua: { nom: 'Aigua (anell)', cls: () => [[ESTAT.be[1], 'Bé (75+)'], [ESTAT.atencio[1], 'Atenció (50–74)'], [ESTAT.alerta[1], 'Alerta (<50)']],
    color: k => { const w = indDe(k).aigua; return w && w.score !== null ? ESTAT[estatDe(w.score)][1] : COLOR_BASE().zero; }, tip: k => { const w = indDe(k).aigua; return w && w.score !== null ? 'Aigua: ' + w.score + '/100' : 'Sense dades'; } },
  calor: { nom: 'Temperatura vs. normal (7 dies)', cls: () => { const d = DIV(); return [[d[0], '≤ −3 °C'], [d[1], '−3 a −1'], [d[2], 'normal'], [d[3], '+1 a +3'], [d[4], '≥ +3 °C']]; },
    color: k => { const c = indDe(k).calor, d = DIV(); if (!c || c.a7 === null) return COLOR_BASE().zero; const a = c.a7; return d[a <= -3 ? 0 : a <= -1 ? 1 : a < 1 ? 2 : a < 3 ? 3 : 4]; },
    tip: k => { const c = indDe(k).calor; return c && c.a7 !== null ? signe(c.a7) + ' °C respecte al normal' : 'Sense dades'; } },
  foc: { nom: 'Foc (satèl·lits, 7 dies)', cls: () => [[ESTAT.be[1], 'Cap focus a prop'], [ESTAT.atencio[1], 'Focus a menys de 25 km'], [ESTAT.alerta[1], 'Focus a menys de 10 km (48 h)']],
    color: k => { const f = indDe(k).foc; return f ? ESTAT[estatDe(f.score)][1] : COLOR_BASE().zero; }, tip: k => { const f = indDe(k).foc; return f ? (f.prop7.length ? f.prop7.length + ' focus a menys de 25 km' : 'Cap focus a prop') : 'Sense dades'; } },
  vent: { nom: 'Vent ara: aire dels polígons petroquímics', cls: () => [[ESTAT.alerta[1], 'Li arriba aire d\'un polígon'], [ESTAT.atencio[1], 'Té el polígon al costat'], [COLOR_BASE().zero, 'No']],
    color: k => { const V = ventAra(k); if (poligonsVeins(k).length) return ESTAT.atencio[1]; return V && ventDelPoligon(k, V.dir, V.v).length ? ESTAT.alerta[1] : COLOR_BASE().zero; },
    tip: k => { const R = resumVent(k); return R ? R.nom + ' (' + R.det + '). ' + R.nota : esCat(k) ? 'Sense dades de vent' : 'Vent observat: només Catalunya'; } },
  gelada: { nom: 'Mínima prevista (3 dies)', cls: () => { const c = COLOR_BASE(); return [[c.seq[3], '−2 °C o menys'], [c.seq[2], 'de −2 a 0 °C'], [c.seq[1], 'de 0 a 2 °C'], [c.zero, 'més de 2 °C']]; },
    color: k => { const c = COLOR_BASE(), g = minimaPrev(k); if (!g) return c.zero; const t = g[0]; return t <= -2 ? c.seq[3] : t <= 0 ? c.seq[2] : t <= 2 ? c.seq[1] : c.zero; },
    tip: k => { const g = minimaPrev(k); return g ? 'Mínima prevista: ' + nf(g[0], 1) + ' °C ' + nomDia(g[1]) : 'Sense previsió'; } },
  nitrats: { nom: 'Zona vulnerable a nitrats', cls: () => [[ESTAT.atencio[1], 'Zona vulnerable'], [COLOR_BASE().zero, 'Fora de la zona']],
    color: k => indDe(k).nitr ? ESTAT.atencio[1] : COLOR_BASE().zero, tip: k => indDe(k).nitr ? 'Zona vulnerable a nitrats' : esCat(k) ? 'Fora de la zona vulnerable' : 'Dades només de Catalunya' },
  accions: { nom: 'Accions ambientals (contractes)', cls: () => { const c = COLOR_BASE(); return [[c.zero, '0']].concat(SAC.map(([, , t], i) => [c.seq[i], t])); },
    color: k => { const c = COLOR_BASE(); if (!esCat(k)) return c.zero; const n = nAccions(k), i = SAC.findIndex(([a, b]) => n >= a && n <= b); return i < 0 ? c.zero : c.seq[i]; }, tip: k => { if (!esCat(k)) return 'Dades només de Catalunya'; const n = nAccions(k); return n ? n + ' ' + pl(n, 'acció ambiental', 'accions ambientals') : 'Cap acció trobada'; } },
  seleccio: { nom: 'Recollida selectiva vs. Catalunya', cls: () => { const d = DIV(); return [[d[4], '−10 o menys'], [d[3], '−10 a −3'], [d[2], 'a la mitjana'], [d[1], '+3 a +10'], [d[0], '+10 o més']]; },
    color: k => { const p = (indDe(k).press || {}).rs_pct, d = DIV(); if (p === undefined) return COLOR_BASE().zero; const x = p - Z.rs_cat.pct; return d[x <= -10 ? 4 : x <= -3 ? 3 : x < 3 ? 2 : x < 10 ? 1 : 0]; },
    tip: k => { const p = (indDe(k).press || {}).rs_pct; return p !== undefined ? 'Recollida selectiva ' + nf(p, 1) + '% (Cat. ' + nf(Z.rs_cat.pct, 1) + '%)' : esCat(k) ? 'Sense dades' : 'Dades només de Catalunya'; } }
};
const NOMES_CAT = ['vent', 'nitrats', 'accions', 'seleccio'];
const estilMuni = k => { const c = COLOR_BASE(), sel = k === E.muni; return { color: sel ? c.tinta : c.vora, weight: sel ? 3 : 0.8, fillColor: MODES[E.modeMapa].color(k), fillOpacity: E.fons === 'fallat' ? 0.9 : 0.62 }; };
// Color d'una província (mapa allunyat): el color més repetit entre els seus municipis
const COLOR_PROV = {};
function colorProv(p) {
  const clau = E.modeMapa + '|' + (E.indVer || 0); if (COLOR_PROV[p] && COLOR_PROV[p][0] === clau) return COLOR_PROV[p][1];
  const n = {}; MUNIS.forEach(m => { if (m.p === p) { const c = MODES[E.modeMapa].color(m.k); n[c] = (n[c] || 0) + 1; } });
  const c = Object.entries(n).sort((a, b) => b[1] - a[1])[0]; COLOR_PROV[p] = [clau, c ? c[0] : COLOR_BASE().zero]; return COLOR_PROV[p][1];
}
function avisMapa(t) { $('#avisMapaTxt').textContent = t; $('#avisMapa').hidden = !t; }
const ZOOM_MUNIS = 8;
const capesProv = {};
let rend, capaProvs;
const llLat = pols => pols.map(p => p.map(r => r.map(([x, y]) => [y, x])));
function iniciarMapa() {
  if (mapa || !window.L) { if (!window.L) $('#map').innerHTML = '<p class="buit" style="padding:20px">El mapa necessita internet per carregar la biblioteca Leaflet. La resta d\'Aura funciona igual.</p>'; return; }
  rend = L.canvas({ padding: 0.4, tolerance: 2 });
  mapa = L.map('map', { minZoom: 5, maxZoom: 18, zoomControl: true, preferCanvas: true, worldCopyJump: false, maxBounds: [[25, -22], [46, 8]] });
  const m = perK.get(E.muni);
  if (m) mapa.setView([m.lat, m.lng], 10); else mapa.fitBounds([[36, -9.4], [43.8, 4.3]]);
  const W = 'https://www.ign.es/wmts/', q = (srv, capa, fmt) => W + srv + '?layer=' + capa + '&style=default&tilematrixset=GoogleMapsCompatible&Service=WMTS&Request=GetTile&Version=1.0.0&Format=' + fmt + '&TileMatrix={z}&TileCol={x}&TileRow={y}';
  const att = '© <a href="https://www.ign.es" target="_blank" rel="noopener">Instituto Geográfico Nacional</a>';
  const bases = { 'Mapa gris': L.tileLayer(q('ign-base', 'IGNBase-gris', 'image/jpeg'), { maxZoom: 18, attribution: att }), 'Mapa estàndard': L.tileLayer(q('ign-base', 'IGNBaseTodo', 'image/jpeg'), { maxZoom: 18, attribution: att }),
    'Ortofoto': L.tileLayer(q('pnoa-ma', 'OI.OrthoimageCoverage', 'image/jpeg'), { maxZoom: 19, attribution: att + ' (PNOA)' }) };
  let ok = 0, err = 0;
  Object.entries(bases).forEach(([n, l]) => {
    l.on('tileload', () => { ok++; if (E.fons !== 'ok') { E.fons = 'ok'; mapa.getContainer().classList.remove('sensefons'); } });
    l.on('tileerror', () => { err++; if (!ok && err >= 4 && E.fons !== 'fallat') { E.fons = 'fallat'; mapa.getContainer().classList.add('sensefons'); pintarMapa(); avisMapa('El mapa de fons no es pot carregar des d\'aquí. Els municipis i totes les dades hi són igualment.'); } });
    l.on('add', () => mapa.getContainer().classList.toggle('gris', n === 'Mapa gris'));
  });
  bases['Mapa gris'].addTo(mapa);
  mapa.createPane('munis'); mapa.getPane('munis').style.zIndex = 350;
  capaMunis = L.layerGroup().addTo(mapa); capaProvs = L.layerGroup().addTo(mapa);
  capaRot = L.layerGroup().addTo(mapa);
  capaVent = L.layerGroup(); capaEst = L.layerGroup().addTo(mapa); capaSat = L.layerGroup().addTo(mapa); capaNot = L.layerGroup().addTo(mapa); capaFitxes = L.layerGroup().addTo(mapa);
  L.control.layers(bases, { 'Colors per municipi': capaMunis, 'Vent a les estacions (Catalunya)': capaVent, 'Estacions de qualitat de l\'aire': capaEst, 'Focus de calor (satèl·lit)': capaSat, 'Notícies (Catalunya)': capaNot, 'Reports': capaFitxes }, { collapsed: true }).addTo(mapa);
  const lg = L.control({ position: 'bottomright' });
  lg.onAdd = () => { const d = L.DomUtil.create('div', 'llegenda' + (innerWidth <= 600 ? ' tancada' : '')); d.id = 'llegenda'; L.DomEvent.disableClickPropagation(d); return d; };
  lg.addTo(mapa);
  mapa.on('moveend', () => { actualitzarVista(); pintarRotuls(); capesZoom(); });
  mapa.on('click', ev => { if (E.marcar) marcarPunt(ev.latlng); });
  carregarGeoES().then(() => { capaProvsFer(); actualitzarVista(); }).catch(() => avisMapa('No s\'han pogut carregar els límits de les províncies.'));
  pintarMapa();
}
// Amb el mapa allunyat no es dibuixen els punts (focus i estacions): s'hi apropa per veure'ls
let capesAmagades = [];
function capesZoom() {
  if (!mapa) return; const z = mapa.getZoom();
  [[capaSat, 7], [capaEst, 7]].forEach(([c, zmin]) => { const tenia = mapa.hasLayer(c) || capesAmagades.includes(c);
    if (!tenia) return;
    if (z < zmin && mapa.hasLayer(c)) { mapa.removeLayer(c); capesAmagades.push(c); }
    else if (z >= zmin && capesAmagades.includes(c)) { c.addTo(mapa); capesAmagades = capesAmagades.filter(x => x !== c); } });
}
// Províncies (mapa allunyat)
let provsFetes = false;
function capaProvsFer() {
  if (provsFetes || !GEO_ES) return; provsFetes = true;
  GEO_ES.provs.forEach(f => { const l = L.polygon(llLat(f.pols), { renderer: rend, pane: 'munis', color: COLOR_BASE().vora, weight: 1, fillOpacity: 0.62, fillColor: COLOR_BASE().zero });
    l.bindTooltip(() => '<b>' + esc(nomProv(f.k)) + '</b><br>Apropa el mapa per veure els municipis', { sticky: true, className: 'mt', direction: 'top', offset: [0, -6] });
    l.on('click', ev => { if (E.marcar) return marcarPunt(ev.latlng); mapa.fitBounds([[f.bb[1], f.bb[0]], [f.bb[3], f.bb[2]]]); });
    l.p = f.k; capaProvs.addLayer(l); });
}
// Municipis de les províncies que es veuen (s'hi apropa el mapa)
function capaProv(p) {
  if (capesProv[p]) return capesProv[p];
  const g = GEO[p]; if (!g) return null;
  const gr = L.layerGroup();
  g.feats.forEach(f => { if (!perK.has(f.k)) return; const l = L.polygon(llLat(f.pols), Object.assign({ renderer: rend, pane: 'munis' }, estilMuni(f.k)));
    l.bindTooltip(() => '<b>' + esc(perK.get(f.k).n) + '</b><br>' + esc(MODES[E.modeMapa].tip(f.k)), { sticky: true, className: 'mt', direction: 'top', offset: [0, -6] });
    l.on('click', ev => { if (E.marcar) { L.DomEvent.stopPropagation(ev.originalEvent); marcarPunt(ev.latlng); return; } popupMuni(f.k, ev.latlng); });
    l.k = f.k; gr.addLayer(l); });
  return (capesProv[p] = gr);
}
function provsALaVista() { if (!GEO_ES) return []; const b = mapa.getBounds(), BB = [b.getWest(), b.getSouth(), b.getEast(), b.getNorth()]; return GEO_ES.provs.filter(f => dinsBB(f.bb, BB)).map(f => f.k); }
function actualitzarVista() {
  if (!mapa || !GEO_ES) return;
  const prop = mapa.getZoom() >= ZOOM_MUNIS, vis = prop ? provsALaVista() : [];
  capaProvs.eachLayer(l => { const amagar = vis.includes(l.p); l.setStyle({ fillOpacity: amagar ? 0 : (E.fons === 'fallat' ? 0.9 : 0.62), opacity: amagar ? 0 : 1, fillColor: amagar ? 'transparent' : colorProv(l.p) }); });
  Object.keys(capesProv).forEach(p => { if (!vis.includes(p) && capaMunis.hasLayer(capesProv[p])) capaMunis.removeLayer(capesProv[p]); });
  vis.forEach(p => { if (GEO[p]) { const c = capaProv(p); if (!capaMunis.hasLayer(c)) { c.eachLayer(l => l.setStyle(estilMuni(l.k))); capaMunis.addLayer(c); } }
    else carregarGeo(p).then(() => { if (mapa.getZoom() >= ZOOM_MUNIS && provsALaVista().includes(p)) actualitzarVista(); }).catch(() => {}); });
}
function marcarPunt(ll) {
  if (!E.marcar) return;
  E.marcar.lat = +ll.lat.toFixed(6); E.marcar.lng = +ll.lng.toFixed(6);
  const fi = k => { if (k) E.marcar.k = k; E.marcar.tornat = true; mapa.getContainer().style.cursor = ''; anar('reporta'); };
  kDelPunt(E.marcar.lat, E.marcar.lng).then(fi, () => fi(''));
}
// Rètols: els municipis més poblats primer; tots a partir del zoom 12
function pintarRotuls() {
  if (!mapa) return; const z = mapa.getZoom(); capaRot.clearLayers(); if (z < 7) return;
  const b = mapa.getBounds().pad(0.1), min = z >= 12 ? 0 : z >= 11 ? 2500 : z >= 10 ? 10000 : z >= 9 ? 40000 : z >= 8 ? 100000 : 400000;
  let n = 0;
  for (const m of MUNIS) { if (m.pop < min || !b.contains([m.lat, m.lng])) continue;
    m.rot = m.rot || L.marker([m.lat, m.lng], { icon: L.divIcon({ className: 'rot', html: '<span>' + esc(m.n) + '</span>', iconSize: [0, 0] }), interactive: false, keyboard: false });
    capaRot.addLayer(m.rot); if (++n > 250) break; }
}
function pintarLlegenda() {
  const d = $('#llegenda'); if (!d) return; const M = MODES[E.modeMapa], c = COLOR_BASE();
  d.innerHTML = '<button class="tg" type="button">Llegenda</button><div class="cos"><b>' + esc(M.nom) + '</b><div class="ll">' + M.cls().map(([col, t]) => '<span><i style="background:' + col + '"></i>' + esc(t) + '</span>').join('') + '</div>' +
    (NOMES_CAT.includes(E.modeMapa) ? '<p class="m">Dades només de Catalunya.</p>' : mapa.getZoom() < ZOOM_MUNIS ? '<p class="m">Cada província té el color més repetit entre els seus municipis. Apropa el mapa per veure\'ls.</p>' : '') +
    '<div class="simb"><span><svg viewBox="0 0 12 12"><circle cx="6" cy="6" r="4.5" fill="' + c.fons + '" stroke="' + c.tinta + '" stroke-width="2"/></svg>Estació d\'aire</span><span><svg viewBox="0 0 12 12"><circle cx="6" cy="6" r="5" fill="#e5484d"/></svg>Possible incendi</span>' +
    '<span><svg viewBox="0 0 12 12"><circle cx="6" cy="6" r="4" fill="none" stroke="#8a8a8a" stroke-width="2"/></svg>Calor industrial</span><span><i class="nq"></i>Notícia</span><span><i class="nr"></i>Report</span></div></div>';
  d.querySelector('.tg').addEventListener('click', () => d.classList.toggle('tancada'));
}
function pintarMapa() {
  if (!mapa) return; const c = COLOR_BASE();
  E.indVer = (E.indVer || 0) + 1;
  Object.values(capesProv).forEach(g => g.eachLayer(l => l.setStyle(estilMuni(l.k))));
  actualitzarVista(); pintarLlegenda();
  capaEst.clearLayers();
  // Estacions del Ministeri (tot l'Estat), amb el color de l'índex; a Catalunya, les de la Generalitat amb avisos
  Z.ica.forEach(e => { const cat = e.ult && e.ult[1] > 0 ? ICA[e.ult[1]] : null;
    L.circleMarker([e.lat, e.lng], { renderer: rend, radius: 5, weight: 1.5, color: c.tinta, fillColor: cat ? cat[1] : c.fons, fillOpacity: 1, bubblingMouseEvents: false })
      .bindTooltip('<b>' + esc(nomEst(e.nome)) + '</b><br>' + (cat ? 'Aire ' + esc(cat[0].toLowerCase()) + ' · ' + esc(horaCurta(dataUTC(e.ult[0]))) : 'Sense índex ara'), { className: 'mt', direction: 'top' })
      .on('click', ev => { if (E.marcar) return marcarPunt(ev.latlng); const pm = mesProper(e, MUNIS); if (pm) triarMuni(pm[1].k, 'aire'); }).addTo(capaEst); });
  E.ar.estacions.filter(s => s.alerta).forEach(s => L.circleMarker([s.lat, s.lng], { renderer: rend, radius: 8, weight: 2.5, color: c.fons, fillColor: '#dc3c3d', fillOpacity: 1, bubblingMouseEvents: false })
    .bindTooltip('<b>' + esc(s.nome) + '</b><br>Ha superat un valor de referència (72 h)', { className: 'mt', direction: 'top' }).on('click', ev => { if (E.marcar) return marcarPunt(ev.latlng); E.estacio = s.id; triarMuni(s.k || E.muni || MUNIS[0].k, 'aire'); }).addTo(capaEst));
  capaVent.clearLayers();
  if (E.modeMapa === 'vent' || E.modeMapa === 'gelada') { if (!mapa.hasLayer(capaVent)) capaVent.addTo(mapa); } else if (mapa.hasLayer(capaVent)) mapa.removeLayer(capaVent);
  E.zona.xema.filter(e => e.vent && e.vent.length).forEach(e => { const u = e.vent[e.vent.length - 1], v = ms2kmh(u[1]), calma = v < 2;
    L.marker([e.lat, e.lng], { icon: L.divIcon({ className: 'fx', html: '<span class="fv-m">' + (calma ? '<i class="calma"></i>' : '<svg viewBox="-12 -12 24 24" style="transform:rotate(' + ((u[2] + 180) % 360) + 'deg)"><path d="M0 -10 L6 6 L0 2.5 L-6 6 Z"/></svg>') + '<b>' + nf(v) + '</b></span>', iconSize: [40, 40], iconAnchor: [20, 20] }), bubblingMouseEvents: false, keyboard: false })
      .bindTooltip('<b>' + esc(nomEst(e.nome)) + '</b><br>' + (calma ? 'Calma' : esc(majus(rumb(u[2])[0]) + ', ' + nf(v) + ' km/h' + (u[3] !== null && u[3] !== undefined ? ' (ratxes de ' + nf(ms2kmh(u[3])) + ')' : ''))) + '<br>' + esc(horaHM(dataUTC(u[0]))) + (e.vent_alt === 2 ? ' · a 2 m' : ''), { className: 'mt', direction: 'top' })
      .on('click', ev => { if (E.marcar) return marcarPunt(ev.latlng); }).addTo(capaVent); });
  capaSat.clearLayers();
  Z.foc_sat.forEach(x => { const ind = x.ind || x.persist;
    L.circleMarker([x.lat, x.lng], { renderer: rend, radius: ind ? 5 : 7, weight: 2, color: ind ? '#8a8a8a' : '#ffffff', fillColor: '#e5484d', fillOpacity: ind ? 0 : 1, bubblingMouseEvents: false })
      .bindTooltip(esc(fmtDM(x.d) + ' ' + x.h.slice(0, 2) + ':' + x.h.slice(2) + ' UTC · ' + (x.ind ? 'calor industrial (' + x.ind + ')' : x.persist ? 'focus persistent, probablement industrial' : 'possible incendi o crema')), { className: 'mt' }).on('click', ev => { if (E.marcar) marcarPunt(ev.latlng); }).addTo(capaSat); });
  capaNot.clearLayers();
  const usats = {};
  E.noticies.forEach(n => { if (!isFinite(n.lat)) return; const j = usats[n.k + n.lat] = (usats[n.k + n.lat] || 0) + 1;
    L.marker([n.lat + 0.004 * j, n.lng + 0.006 * j], { icon: L.divIcon({ className: 'fx', html: '<span class="nq"></span>', iconSize: [14, 14], iconAnchor: [7, 7] }), title: n.fonte + ': ' + n.r, bubblingMouseEvents: false })
      .bindTooltip('<b>' + esc(n.fonte) + ', ' + esc(fmtData(n.d)) + '</b><br>' + esc(n.r.slice(0, 120)) + (n.r.length > 120 ? '…' : ''), { className: 'mt', direction: 'top' })
      .on('click', ev => { if (E.marcar) return marcarPunt(ev.latlng); E.fn = { tot: !(n.k && n.k === E.muni), tema: '' }; anar('noticies'); }).addTo(capaNot); });
  capaFitxes.clearLayers();
  totesFitxes().forEach(f => { if (!isFinite(f.lat)) return; L.marker([f.lat, f.lng], { icon: L.divIcon({ className: 'fx', html: '<span class="nr' + (f.senseAccio ? ' sense' : '') + '"></span>', iconSize: [15, 15], iconAnchor: [8, 8] }), title: f.titol, bubblingMouseEvents: false })
    .on('click', ev => { if (E.marcar) return marcarPunt(ev.latlng); E.fitxa = f.id; anar('reporta'); }).addTo(capaFitxes); });
}
function popupMuni(k, ll) {
  const m = perK.get(k), A = anells(k);
  const html = '<div class="pop"><b>' + esc(m.n) + '</b><small class="m">' + esc(m.c) + '</small><div class="pop-a">' + A.map(a => '<span><i style="background:' + ESTAT[a.estat][1] + '"></i>' + esc(a.curt) + '</span>').join('') + '</div><button class="btn primari" data-k="' + k + '">Mira com està ' + ico('fletxa') + '</button></div>';
  const p = L.popup({ maxWidth: 260 }).setLatLng(ll).setContent(html).openOn(mapa);
  const b = p.getElement().querySelector('button'); b.addEventListener('click', () => { mapa.closePopup(); triarMuni(k, 'avui'); });
}
function mostrarMapa() {
  const s = $('#pg-mapa');
  $('#mapaCap').innerHTML = (E.marcar ? '<div class="marcant">' + ico('pin') + '<b>Toca el mapa on has vist el problema.</b><button class="btn" id="cancelMarca">Cancel·la</button></div>' : '') +
    '<div class="mapa-titol"><div><p class="eyebrow">' + ico('mapa') + 'Mapa de l\'entorn</p><h1>Com està cada municipi</h1></div><label class="selmode">Pinta per<select id="modeMapa">' + Object.entries(MODES).map(([k, v]) => '<option value="' + k + '"' + (k === E.modeMapa ? ' selected' : '') + '>' + esc(v.nom) + (NOMES_CAT.includes(k) ? ' (Catalunya)' : '') + '</option>').join('') + '</select></label></div>';
  $('#modeMapa').addEventListener('change', ev => { E.modeMapa = ev.target.value; pintarMapa(); });
  if ($('#cancelMarca')) $('#cancelMarca').addEventListener('click', () => { E.marcar.tornat = true; anar('reporta'); });
  s.hidden = false; iniciarMapa();
  if (mapa) { if (E.marcar) mapa.closePopup(); setTimeout(() => mapa.invalidateSize(), 30); pintarMapa(); mapa.getContainer().style.cursor = E.marcar ? 'crosshair' : ''; }
}

// ================================================================== Pàgina: Qui hi actua
function targetaContracte(c, curt) {
  return '<div class="fitxa-c"><div class="t" title="' + esc(c.t) + '">' + esc(c.titol) + '</div><div class="m">' + (curt ? '' : esc(llocDe(c)) + ' · ') + esc(fmtData(c.d)) + (c.v ? ' · ' + esc(eur(c.v)) : '') + ' · <span class="tag">' + esc(NOM_TEMA[c.tema] || 'Altres') + '</span></div>' +
    '<div class="m">' + esc(c.o) + (c.q ? ' → ho fa ' + esc(c.q) : '') + '</div>' + (urlSegura(c.u) ? '<div class="acc">' + enllac(c.u, 'Anunci oficial ↗') + '</div>' : '') + '</div>';
}
function targetaNoticia(n, compacta) {
  return '<a class="fitxa-c not' + (compacta ? ' comp' : '') + '" href="' + esc(urlSegura(n.u)) + '" target="_blank" rel="noopener">' +
    '<div class="m"><span class="tag">' + esc(TEMES_NOT[n.tema] || n.tema) + '</span>' + (n.auto ? '' : '<span class="tag sel">Resum d\'Aura</span>') + ' ' + esc(n.fonte) + ' · ' + esc(fmtData(n.d)) + ' · ' + esc(n.lloc) + '</div>' +
    '<div class="t n">' + esc(n.r) + '</div><div class="acc">Llegeix-la a ' + esc(n.fonte) + ' ↗</div></a>';
}
function blocSenseAccio(m) {
  return '<div class="buit-bloc"><p><b>No hem trobat cap contracte ambiental ' + (m ? esc(aMuni(m.n)) + ' ' : '') + 'des del ' + esc(fmtData(E.contractes.des)) + '.</b></p><p class="m">No vol dir que no s\'hi faci res: hi pot haver obres d\'altres organismes o contractes sense codi ambiental. La premsa sol ser la millor pista.</p>' +
    '<p><a class="btn" href="' + esc(cercaNoticies(m ? m.n : '')) + '" target="_blank" rel="noopener">Busca notícies' + (m ? ' ' + esc(deMuni(m.n)) : '') + ' ↗</a></p><p class="m">També ho pots preguntar a l\'Ajuntament: per la Llei 27/2006, t\'han de respondre en un mes.</p></div>';
}
function pgActua() {
  E.sub = E.sub || 'accions';
  const m = perK.get(E.muni), F = E.filtre;
  let h = '<section class="pg"><p class="eyebrow">' + ico('actua') + 'Qui hi actua</p><h1>Què s\'està fent per l\'entorn' + (m && !F.tot ? ' ' + esc(deMuni(m.n)) : '') + '</h1><p class="sub">Contractes públics ambientals i qui és responsable de cada problema. Les notícies són a la secció <a href="#/noticies">Notícies</a>.</p>' +
    '<div class="segment" role="tablist">' + [['accions', 'Accions en marxa'], ['resp', 'Qui és responsable']].map(([k, t]) => '<button role="tab" aria-selected="' + (E.sub === k) + '" data-sub="' + k + '">' + t + '</button>').join('') + '</div>';
  if (E.sub !== 'resp' && m && esCat(m.k)) h += '<div class="abast"><button class="chip" aria-pressed="' + !F.tot + '" data-tot="0">' + ico('pin') + esc(m.n) + '</button><button class="chip" aria-pressed="' + F.tot + '" data-tot="1">Tota la província de ' + esc(nomProv(m.p)) + '</button></div>';
  if (E.sub === 'accions' && m && !esCat(m.k)) h += '<div class="buit-bloc"><p><b>Els contractes públics ambientals, de moment, només els recollim a Catalunya.</b></p><p class="m">Els de ' + esc(m.n) + ' els trobaràs a la Plataforma de Contractació del Sector Públic o al perfil del contractant de l\'Ajuntament.</p><p><a class="btn" href="https://contrataciondelestado.es/wps/portal/plataforma" target="_blank" rel="noopener">Plataforma de Contractació ↗</a></p></div>';
  else if (E.sub === 'accions') {
    const base = (m ? contractesProv(m.p) : E.contractes.llista).filter(c => (F.manut || compta(c)) && (F.tot || !m || c.k === E.muni));
    const temes = TEMES_ACCIO.filter(([k]) => F.manut || k !== 'manteniment').map(([k, n]) => [k, n, base.filter(c => c.tema === k).length]).filter(x => x[2]);
    const q = norm(F.q), llista = base.filter(c => (!F.tema || c.tema === F.tema) && (!q || norm(c.t + ' ' + c.o + ' ' + c.q).includes(q)));
    h += '<div class="filtres"><input type="search" id="cercaAcc" placeholder="Busca per títol, organisme o empresa" value="' + esc(F.q) + '" aria-label="Busca contractes"><label class="chk"><input type="checkbox" id="manut"' + (F.manut ? ' checked' : '') + '> Inclou manteniment (piscines, plagues, jardins)</label></div>' +
      '<div class="chips">' + '<button class="chip" data-tema="" aria-pressed="' + !F.tema + '">Tots <small>' + base.length + '</small></button>' + temes.map(([k, n, c]) => '<button class="chip" data-tema="' + k + '" aria-pressed="' + (F.tema === k) + '">' + esc(n) + ' <small>' + c + '</small></button>').join('') + '</div>' +
      (llista.length ? '<div class="llista-c">' + llista.map(c => targetaContracte(c, !F.tot && m)).join('') + '</div>' : (!F.tot && m && !F.q && !F.tema ? blocSenseAccio(m) : '<div class="buit-bloc"><p>Cap contracte amb aquests filtres.</p></div>')) +
      '<p class="m">Contractes amb codi d\'activitat ambiental (CPV) publicats des del ' + esc(fmtData(E.contractes.des)) + '. Gairebé tots són contractes menors.</p>' + font('Plataforma de serveis de contractació pública', 'https://analisi.transparenciacatalunya.cat/d/ybgg-dgi6');
  } else {
    h += '<div class="resp">' + COMPETENCIES.map(c => '<div class="fitxa-c"><div class="t">' + esc(c.problema) + '</div><div class="m">' + (c.url ? enllac(c.url, esc(c.organisme) + ' ↗') : esc(c.organisme)) + '</div></div>').join('') + '</div><p class="m">Esborrany per validar amb un tècnic.</p>';
  }
  return h + '</section>';
}
function postActua() {
  document.querySelectorAll('[data-sub]').forEach(b => b.addEventListener('click', () => { E.sub = b.dataset.sub; renderitzar(true); }));
  document.querySelectorAll('[data-tot]').forEach(b => b.addEventListener('click', () => { E.filtre.tot = b.dataset.tot === '1'; renderitzar(true); }));
  document.querySelectorAll('[data-tema]').forEach(b => b.addEventListener('click', () => { E.filtre.tema = b.dataset.tema; renderitzar(true); }));
  const c = $('#cercaAcc'); if (c) c.addEventListener('input', ev => { E.filtre.q = ev.target.value; const pos = ev.target.selectionStart; renderitzar(true); const n = $('#cercaAcc'); n.focus(); n.setSelectionRange(pos, pos); });
  const mm = $('#manut'); if (mm) mm.addEventListener('change', ev => { E.filtre.manut = ev.target.checked; if (!ev.target.checked && E.filtre.tema === 'manteniment') E.filtre.tema = ''; renderitzar(true); });
}

// ================================================================== Pàgina: Reporta (fitxes)
const CLAU_FITXES = 'aura.fitxes';
function migrarFitxes() {
  try {
    if (localStorage.getItem(CLAU_FITXES) || !localStorage.getItem('mapaAmbiental.fichas.v1')) return;
    const T = { agua: 'aigua', ar: 'aire', solo: 'sol', natureza: 'natura', industria: 'industria', outro: 'altre' }, N = { oficial: 'oficial', tecnico: 'tecnic', 'relato-verificado': 'relat-verificat', relato: 'relat' };
    const v = JSON.parse(localStorage.getItem('mapaAmbiental.fichas.v1') || '[]').map(f => ({ id: f.id, titol: f.titulo, tema: T[f.tema] || 'altre', municipi: f.municipio, lat: f.lat, lng: f.lng, nivell: N[f.nivel] || 'relat', resum: f.resumo,
      fonts: (f.fontes || []).map(x => ({ text: x.texto, url: x.url, data: x.data })), competent: f.competente, accions: (f.acoes || []).map(x => ({ text: x.texto, url: x.url })), senseAccio: !!f.semAcao, actualitzat: f.atualizado }));
    localStorage.setItem(CLAU_FITXES, JSON.stringify(v));
  } catch (e) { /* sense emmagatzematge */ }
}
const fitxesLocals = () => { try { const v = JSON.parse(localStorage.getItem(CLAU_FITXES) || '[]'); return Array.isArray(v) ? v : []; } catch (e) { return []; } };
const desarFitxes = a => { try { localStorage.setItem(CLAU_FITXES, JSON.stringify(a)); return true; } catch (e) { return false; } };
const FITXES_SESSIO = [];
function totesFitxes() { const l = fitxesLocals().concat(FITXES_SESSIO), ids = new Set(l.map(f => f.id)); return FITXES_BASE.filter(f => !ids.has(f.id)).concat(l); }
function pgReporta() {
  const m = perK.get(E.muni);
  if (E.marcar && E.marcar.tornat) return formFitxa();
  if (E.fitxa) return detallFitxa(E.fitxa);
  const tot = totesFitxes(), meus = m ? tot.filter(f => (f.k || kDelPuntSinc(f.lat, f.lng)) === E.muni) : [], altres = tot.filter(f => !meus.includes(f));
  const card = f => '<button class="fitxa-c clic" data-f="' + esc(f.id) + '"><div class="t">' + esc(f.titol) + '</div><div class="m">' + esc(TEMES_FITXA[f.tema] || 'Altre') + ' · ' + esc(f.municipi || '') + ' · ' + esc(NIVELLS[f.nivell] || '') + (f.senseAccio ? ' · <span class="alerta-txt">sense cap acció</span>' : '') + '</div>' + (f.exemple ? '<div class="m"><i>Exemple amb dades reals del 2021</i></div>' : '') + '</button>';
  return '<section class="pg"><p class="eyebrow">' + ico('reporta') + 'Reporta</p><h1>Has vist alguna cosa que no està bé?</h1><p class="sub">Espuma en una riera, un abocament, fum, olors… Deixa\'n constància amb la prova, qui n\'és responsable i si ja s\'hi fa alguna cosa.</p>' +
    '<p><button class="btn primari gran" id="novaFitxa">' + ico('mes') + 'Fes un report</button></p>' +
    (m ? '<h2 class="h2">' + esc(aMuni(m.n, true)) + '</h2>' + (meus.length ? '<div class="llista-c">' + meus.map(card).join('') + '</div>' : '<p class="m">Encara no hi ha cap report aquí.</p>') : '') +
    (altres.length ? '<h2 class="h2">En altres llocs</h2><div class="llista-c">' + altres.map(card).join('') + '</div>' : '') +
    '<details class="bloc"><summary>Guarda o recupera els teus reports</summary><p class="m">Els reports es guarden només en aquest navegador. Copia\'ls per guardar-los en un altre lloc i enganxa\'ls aquí per recuperar-los.</p><p><button class="btn" id="copiaF">Copia els reports (JSON)</button> <span class="m" id="copiat"></span></p><textarea id="impF" aria-label="Enganxa els reports en JSON" placeholder="Enganxa aquí el JSON"></textarea><p><button class="btn" id="importaF">Importa</button></p></details></section>';
}
function detallFitxa(id) {
  const f = totesFitxes().find(x => x.id === id); if (!f) { E.fitxa = ''; return pgReporta(); }
  const comp = COMPETENCIES.find(c => c.id === f.competent), local = fitxesLocals().some(x => x.id === f.id);
  return '<section class="pg detall"><button class="enrere" id="tornaF">' + ico('enrere') + 'Reports</button><p class="eyebrow">' + esc(TEMES_FITXA[f.tema] || 'Altre') + ' · ' + esc(f.municipi || '') + '</p><h1>' + esc(f.titol) + '</h1>' +
    '<p class="sub">' + esc(NIVELLS[f.nivell] || '') + (f.actualitzat ? ' · actualitzat el ' + esc(fmtData(f.actualitzat)) : '') + '</p>' + (f.exemple ? '<p class="m"><i>Exemple amb dades reals del 2021: comprova-les i actualitza-les.</i></p>' : '') +
    '<div class="bloc"><p>' + esc(f.resum || '') + '</p><h2>Proves</h2>' + ((f.fonts || []).length ? '<ul class="llista">' + f.fonts.map(s => '<li>' + enllac(s.url, esc(s.text || s.url)) + (s.data ? ' (' + esc(s.data) + ')' : '') + '</li>').join('') + '</ul>' : '<p class="m">Sense font.</p>') +
    '<h2>Qui n\'és responsable</h2><p>' + (comp ? esc(comp.organisme) : 'Per identificar') + '</p><h2>Què s\'hi fa</h2>' + ((f.accions || []).length ? '<ul class="llista">' + f.accions.map(a => '<li>' + enllac(a.url, esc(a.text || a.url)) + '</li>').join('') + '</ul>' : f.senseAccio ? '<p class="alerta-txt">No s\'hi ha trobat cap acció.</p>' : '<p class="m">Encara no s\'ha buscat.</p>') + '</div>' +
    (local ? '<p><button class="btn" id="editaF">Edita</button> <button class="btn" id="esborraF">Esborra</button></p>' : '') + '</section>';
}
function formFitxa() {
  const d = E.marcar || {}, mk = perK.get(d.k || E.muni);
  const opt = (o, v) => Object.entries(o).map(([k, t]) => '<option value="' + esc(k) + '"' + (k === v ? ' selected' : '') + '>' + esc(t) + '</option>').join('');
  return '<section class="pg detall"><button class="enrere" id="cancelF">' + ico('enrere') + 'Cancel·la</button><p class="eyebrow">' + ico('reporta') + (d.id ? 'Edita el report' : 'Nou report') + '</p><h1>Què has vist?</h1><form id="formF" class="form">' +
    '<label for="fT">Títol *</label><input id="fT" required value="' + esc(d.titol || '') + '" placeholder="p. ex. Escuma a la riera després de ploure">' +
    '<label for="fTema">Tema</label><select id="fTema">' + opt(TEMES_FITXA, d.tema || 'aigua') + '</select>' +
    '<label for="fMuniC">On *</label>' + cercadorHTML('fMuniC').replace('placeholder="Escriu el teu municipi…"', 'placeholder="Escriu el municipi…" value="' + esc(mk ? mk.n : '') + '"') + '<input type="hidden" id="fMuni" value="' + esc(mk ? mk.k : '') + '">' +
    '<div class="fila"><button type="button" class="btn" id="fGeo">' + ico('loc') + 'La meva ubicació</button><button type="button" class="btn" id="fMarca">' + ico('mapa') + 'Marca-ho al mapa</button></div><p class="m" id="fPos">' + (isFinite(d.lat) ? 'Punt marcat: ' + d.lat.toFixed(5) + ', ' + d.lng.toFixed(5) : 'Si no marques el punt, el posarem al centre del municipi.') + '</p>' +
    '<label for="fR">Què passa</label><textarea id="fR">' + esc(d.resum || '') + '</textarea>' +
    '<label for="fN">Com de comprovat està</label><select id="fN">' + opt(NIVELLS, d.nivell || 'relat') + '</select>' +
    '<details' + (d.fontU || d.comp ? ' open' : '') + '><summary>Prova, responsable i acció (opcional)</summary><label for="fFT">Prova (títol)</label><input id="fFT" value="' + esc(d.fontT || '') + '"><label for="fFU">Prova (enllaç)</label><input id="fFU" type="url" placeholder="https://…" value="' + esc(d.fontU || '') + '">' +
    '<label for="fC">Qui n\'és responsable</label><select id="fC"><option value="">Per identificar</option>' + COMPETENCIES.map(c => '<option value="' + c.id + '"' + (c.id === d.comp ? ' selected' : '') + '>' + esc(c.problema) + '</option>').join('') + '</select>' +
    '<label for="fAT">Acció en marxa (títol)</label><input id="fAT" value="' + esc(d.accT || '') + '"><label for="fAU">Acció en marxa (enllaç)</label><input id="fAU" type="url" placeholder="https://…" value="' + esc(d.accU || '') + '">' +
    '<label class="chk"><input type="checkbox" id="fS"' + (d.sense ? ' checked' : '') + '> He buscat i no s\'hi fa res</label></details>' +
    '<p class="alerta-txt" id="fMsg" role="alert"></p><p><button class="btn primari gran" type="submit">Desa el report</button></p></form></section>';
}
function llegirForm() {
  const g = id => $('#' + id) ? $('#' + id).value.trim() : '';
  return Object.assign(E.marcar || {}, { titol: g('fT'), tema: g('fTema'), k: g('fMuni'), resum: g('fR'), nivell: g('fN'), fontT: g('fFT'), fontU: g('fFU'), comp: g('fC'), accT: g('fAT'), accU: g('fAU'), sense: $('#fS') ? $('#fS').checked : false });
}
function postReporta() {
  const nf_ = $('#novaFitxa'); if (nf_) nf_.addEventListener('click', () => { E.marcar = { tornat: true }; renderitzar(true); });
  document.querySelectorAll('[data-f]').forEach(b => b.addEventListener('click', () => { E.fitxa = b.dataset.f; renderitzar(true); }));
  const t = $('#tornaF'); if (t) t.addEventListener('click', () => { E.fitxa = ''; renderitzar(true); });
  const ed = $('#editaF'); if (ed) ed.addEventListener('click', () => { const f = totesFitxes().find(x => x.id === E.fitxa);
    E.marcar = { tornat: true, id: f.id, titol: f.titol, tema: f.tema, k: f.k || kDelPuntSinc(f.lat, f.lng), lat: f.lat, lng: f.lng, resum: f.resum, nivell: f.nivell, fontT: (f.fonts[0] || {}).text, fontU: (f.fonts[0] || {}).url, comp: f.competent, accT: (f.accions[0] || {}).text, accU: (f.accions[0] || {}).url, sense: f.senseAccio }; E.fitxa = ''; renderitzar(true); });
  const es = $('#esborraF'); if (es) es.addEventListener('click', () => { if (es.dataset.conf !== '1') { es.dataset.conf = '1'; es.textContent = 'Segur? Toca per esborrar'; return; } desarFitxes(fitxesLocals().filter(x => x.id !== E.fitxa)); E.fitxa = ''; renderitzar(true); });
  const cf = $('#cancelF'); if (cf) cf.addEventListener('click', () => { E.marcar = null; renderitzar(true); });
  const fg = $('#fGeo'); if (fg) fg.addEventListener('click', () => { llegirForm(); $('#fPos').textContent = 'Buscant on ets…';
    try { navigator.geolocation.getCurrentPosition(p => { E.marcar.lat = +p.coords.latitude.toFixed(6); E.marcar.lng = +p.coords.longitude.toFixed(6); kDelPunt(E.marcar.lat, E.marcar.lng).then(k => { if (k) { E.marcar.k = k; $('#fMuni').value = k; $('#fMuniC').value = perK.get(k).n; } }).catch(() => {}); $('#fPos').textContent = 'Punt marcat: ' + E.marcar.lat.toFixed(5) + ', ' + E.marcar.lng.toFixed(5); }, () => { $('#fPos').textContent = 'No hem pogut saber on ets; marca-ho al mapa.'; }, { timeout: 10000 }); } catch (e) { $('#fPos').textContent = 'No hem pogut saber on ets; marca-ho al mapa.'; } });
  const fm = $('#fMarca'); if (fm) fm.addEventListener('click', () => { llegirForm(); E.marcar.tornat = false; anar('mapa'); });
  if ($('#fMuniC')) lligarCercador('fMuniC', k => { $('#fMuni').value = k; $('#fMuniC').value = perK.get(k).n; $('#fMuniC-s').innerHTML = ''; }, [], true);
  const ff = $('#formF');
  if (ff) ff.addEventListener('submit', ev => {
    ev.preventDefault(); const d = llegirForm(), msg = $('#fMsg');
    if (!d.titol) { msg.textContent = 'Escriu un títol.'; $('#fT').focus(); return; }
    if (!d.k && !isFinite(d.lat)) { msg.textContent = 'Tria on ha passat.'; return; }
    if ((d.fontU && !urlSegura(d.fontU)) || (d.accU && !urlSegura(d.accU))) { msg.textContent = 'Els enllaços han de començar per http:// o https://.'; return; }
    const mm = perK.get(d.k), id = d.id || 'f-' + Date.now().toString(36);
    const f = { id, titol: d.titol, tema: d.tema, municipi: mm ? mm.n : '', k: mm ? mm.k : '', lat: isFinite(d.lat) ? d.lat : mm.lat, lng: isFinite(d.lng) ? d.lng : mm.lng, nivell: d.nivell, resum: d.resum,
      fonts: d.fontT || d.fontU ? [{ text: d.fontT, url: d.fontU }] : [], competent: d.comp, accions: d.accT || d.accU ? [{ text: d.accT, url: d.accU }] : [], senseAccio: d.sense, actualitzat: isoLocal(new Date()) };
    const loc = fitxesLocals().filter(x => x.id !== id); loc.push(f);
    if (!desarFitxes(loc)) FITXES_SESSIO.push(f);
    E.marcar = null; E.fitxa = id; if (mapa) pintarMapa(); renderitzar(true);
  });
  const cp = $('#copiaF'); if (cp) cp.addEventListener('click', async () => { const t = JSON.stringify(fitxesLocals(), null, 2); try { await navigator.clipboard.writeText(t); $('#copiat').textContent = 'Copiat.'; } catch (e) { $('#impF').value = t; $('#impF').select(); $('#copiat').textContent = 'Seleccionat a la caixa: copia\'l amb Ctrl+C.'; } });
  const im = $('#importaF'); if (im) im.addEventListener('click', () => { try { const a = JSON.parse($('#impF').value); if (!Array.isArray(a)) throw new Error('no és una llista'); const ok = a.filter(f => f && typeof f.id === 'string' && typeof f.titol === 'string' && isFinite(f.lat) && isFinite(f.lng)); desarFitxes(fitxesLocals().filter(x => !ok.some(f => f.id === x.id)).concat(ok)); $('#copiat').textContent = ok.length + ' ' + pl(ok.length, 'report importat', 'reports importats') + '.'; } catch (e) { $('#copiat').textContent = 'JSON no vàlid: ' + e.message; } });
}

// ================================================================== Pàgina: Info
function pgInfo() {
  const zg = Z.gerado ? horaCurta(new Date(Z.gerado)) : '', fg = c => Z.fontes[c] ? horaCurta(new Date(Z.fontes[c])) : zg;
  const est = (f, err) => f === 'viu' ? '<span class="ok-txt">● en directe</span>' : 'còpia de ' + esc(zg) + (err ? '<br><span class="m">' + esc(err) + '</span>' : '');
  const F = [
    ['Índex de qualitat de l\'aire (tot Espanya)', 'Ministeri per a la Transició Ecològica', 'https://www.miteco.gob.es/es/calidad-y-evaluacion-ambiental/temas/atmosfera-y-calidad-del-aire/calidad-del-aire/ICA.aspx', 'còpia de ' + esc(zg) + ' (la font no es pot llegir des de la pàgina)'],
    ['Previsió de 7 dies i temperatura i pluja dels últims 30 dies', 'Open-Meteo (models oberts)', 'https://open-meteo.com/', E.prev.font === 'viu' ? '<span class="ok-txt">● en directe</span>' : 'còpia de ' + esc(fg('grid')) + (E.prev.error ? '<br><span class="m">' + esc(E.prev.error) + '</span>' : '')],
    ['Pol·len', 'Copernicus CAMS, via Open-Meteo', 'https://open-meteo.com/en/docs/air-quality-api', Object.keys(E.pollen.viu).length ? '<span class="ok-txt">● en directe</span>' : 'es consulta en obrir l\'aire'],
    ['Normals climàtiques', 'WorldClim 2.1 (1970–2000); a Catalunya, Atles Climàtic (1991–2020)', 'https://www.worldclim.org/', 'dins de la pàgina'],
    ['Focus de calor', 'NASA FIRMS (VIIRS)', 'https://firms.modaps.eosdis.nasa.gov/map/', 'còpia de ' + esc(fg('firms'))],
    ['Estat de la mar', 'Open-Meteo Marine', 'https://open-meteo.com/en/docs/marine-weather-api', 'còpia de ' + esc(zg)],
    ['Municipis i límits', 'IGN (límits), INE (població) i ICGC (Catalunya)', 'https://www.ign.es', 'dins de la pàgina'],
    ['Mapa de fons', 'Instituto Geográfico Nacional', 'https://www.ign.es', E.fons === 'ok' ? '<span class="ok-txt">● carregat</span>' : E.fons === 'fallat' ? 'el mapa de fons no carrega aquí' : 'es carrega en obrir el mapa'],
    ['Catalunya: contaminants hora a hora', 'Generalitat (XVPCA)', 'https://analisi.transparenciacatalunya.cat/d/tasf-thgu', est(E.ar.font, E.ar.error)],
    ['Catalunya: temperatura, pluja, vent i evapotranspiració', 'Meteocat (XEMA)', 'https://analisi.transparenciacatalunya.cat/d/nzvn-apee', est(E.zona.font, E.zona.error)],
    ['Catalunya: embassaments, rius i sequera', 'Agència Catalana de l\'Aigua', 'https://analisi.transparenciacatalunya.cat/d/gn9e-3qhr', est(E.zona.font)],
    ['Catalunya: incendis forestals i Bombers', 'Generalitat', 'https://analisi.transparenciacatalunya.cat/d/9r29-e8ha', 'còpia de ' + esc(fg('zona'))],
    ['Catalunya: nitrats, aqüífers, indústria i residus', 'ACA, Generalitat i ARC', 'https://analisi.transparenciacatalunya.cat/d/jsgs-5iiu', 'dins de la pàgina'],
    ['Catalunya: contractes públics', 'Plataforma de contractació pública', 'https://analisi.transparenciacatalunya.cat/d/ybgg-dgi6', est(E.contractes.font, E.contractes.error)],
    ['Catalunya: notícies', 'Premsa local i catalana (titulars)', '', E.noticies.length + ' notícies' + (SNAP.noticiasAutoData ? ', recollides a les ' + esc(horaCurta(new Date(SNAP.noticiasAutoData))) : '')]
  ];
  return '<section class="pg"><p class="eyebrow">' + ico('info') + 'Info</p><h1>Què és Aura</h1><p class="sub">Un anell per a l\'entorn on vius: reuneix dades oficials obertes d\'aire, aigua, calor i foc dels ' + nf(MUNIS.length) + ' municipis d\'Espanya i les explica comparades amb el que és normal. També mostra el vent, la previsió per al camp, la lluna i el mar. A Catalunya hi ha més dades (Meteocat, ACA, contractes i notícies); la resta d\'Espanya s\'anirà completant.</p>' +
    '<div class="bloc"><h2>Com es calculen els anells</h2><ul class="com-llista">' +
    '<li>' + ico('aire') + '<div><b>Aire</b>: la categoria oficial de l\'índex de qualitat de l\'aire a l\'estació més propera, a menys de 60 km (Bona = 100, Raonablement bona = 85, Regular = 65, Desfavorable = 40, Molt desfavorable = 20, Extremadament desfavorable = 5).</div></li>' +
    '<li>' + ico('aigua') + '<div><b>Aigua</b>: a Catalunya, sequera de l\'ACA (40%), embassaments del seu sistema respecte a la seva mitjana per a aquest dia (30%) i pluja de 30 dies respecte al normal (30%). A la resta d\'Espanya, de moment, només la pluja.</div></li>' +
    '<li>' + ico('calor') + '<div><b>Calor</b>: com s\'allunya la temperatura dels últims 7 dies del normal; baixa més si l\'últim dia ha fet més de 32 o 35 °C o ha glaçat fort. A Catalunya es fa amb les estacions del Meteocat i l\'Atles Climàtic (1991–2020); a la resta, amb el model meteorològic i el WorldClim (1970–2000).</div></li>' +
    '<li>' + ico('foc') + '<div><b>Foc</b>: focus de calor dels satèl·lits a menys de 25 km (7 dies) o de 10 km (48 hores), sense comptar les torxes industrials ni els que es repeteixen al mateix lloc.</div></li>' +
    '<li>' + ico('vent') + '<div><b>Vent</b> (no és un anell): a Catalunya, l\'estació del Meteocat més propera amb anemòmetre; a la resta, la previsió per a l\'hora actual. Prop de Tarragona diu si l\'aire ve d\'un polígon petroquímic (±30° a menys de 12 km, ±22,5° més lluny, a menys de 25 km i a més de 3 km/h).</div></li>' +
    '<li>' + ico('camp') + '<div><b>Camp</b> (no és un anell): previsió d\'Open-Meteo; finestres per tractar amb vent de 2 a 11 km/h, ratxes de menys de 25, sense pluja, entre 4 i 25 °C i humitat del 40% o més. Reg amb el mètode FAO-56 (ET0 × coeficient de cultiu, pluja aprofitable, aigua útil del sòl i eficiència del reg). Risc de plagues i malalties amb regles de sanitat vegetal (taula de Mills, regla dels tres deus, criteri Hutton, índex de Gubler i Thomas) aplicades a la previsió. Sembra amb la temperatura de la terra a 6 cm i les mínimes de germinació de Harrington.</div></li></ul>' +
    '<p class="m">75 o més = Bé · de 50 a 74 = Atenció · menys de 50 = Alerta. És una lectura orientativa d\'Aura, no un índex oficial.</p></div>' +
    '<div class="bloc"><h2>D\'on surten les dades</h2><div class="taula"><table><thead><tr><th>Dada</th><th>Font</th><th>Estat ara</th></tr></thead><tbody>' + F.map(([d, f, u, e]) => '<tr><td>' + esc(d) + '</td><td>' + (u ? enllac(u, esc(f)) : esc(f)) + '</td><td>' + e + '</td></tr>').join('') + '</tbody></table></div>' +
    '<p><button class="btn" id="actualitza">Actualitza ara</button> <a class="btn" href="#/legal">Qui som, condicions i privacitat</a></p><p class="m">Aura consulta en directe la previsió i el pol·len del municipi triat i, a Catalunya, el temps observat, l\'aigua, l\'aire hora a hora i els contractes. La resta ve de la còpia que el servidor renova cada hora. Dins de Claude només mostra la còpia guardada.</p></div>' +
    '<div class="bloc"><h2>El que encara no sabem</h2><ul class="llista"><li>Fora de Catalunya: les estacions de l\'AEMET, els embassaments de les confederacions, els contractes i les notícies locals.</li><li>Els límits dels municipis petits de fora de Catalunya són aproximats.</li><li>La qualitat de l\'aigua de l\'aixeta i la química dels rius no són dades obertes per municipi.</li><li>L\'estat de sequera de l\'ACA no s\'actualitza a les dades obertes des del maig del 2025.</li><li>Els satèl·lits no veuen focs petits ni sota núvols.</li></ul></div></section>';
}
function postInfo() { const b = $('#actualitza'); if (b) b.addEventListener('click', carregarEnDirecte); }

// ================================================================== Encaminador
const PAGINES = { inici: [pgInici, postInici], avui: [pgAvui, postAvui], temps: [pgTemps, postTemps], vent: [pgVent, postVent], camp: [pgCamp, postCamp], 'camp-tractar': [pgCampTractar], 'camp-salut': [pgCampSalut, postCampSalut], 'camp-reg': [pgCampReg, postCampReg], 'camp-sembra': [pgCampSembra, postCampSembra], 'camp-normes': [pgCampNormes], noticies: [pgNoticies, postNoticies], legal: [pgLegal], aire: [pgAire, postAire], aigua: [pgAigua], calor: [pgCalor], foc: [pgFoc], fons: [pgFons], actua: [pgActua, postActua], reporta: [pgReporta, postReporta], info: [pgInfo, postInfo] };
let rutaAnterior = '';
function renderitzar(mateixa) {
  amagarTip();
  let r = ruta();
  if ((['avui', 'aire', 'aigua', 'calor', 'foc', 'fons', 'vent', 'temps'].includes(r) || r.startsWith('camp')) && !E.muni) r = 'inici';
  if (r === 'actua' && E.sub === 'noticies') E.sub = 'accions';
  pintarNav(); pintarEstat();
  const pm = $('#pg-mapa'), app = $('#app');
  if (r === 'mapa') { app.hidden = true; mostrarMapa(); rutaAnterior = r; document.title = 'Mapa · Aura'; return; }
  pm.hidden = true; app.hidden = false;
  let [pg, post] = PAGINES[r] || PAGINES.inici;
  // Les pàgines d'un municipi esperen el paquet de dades de la seva província
  const p = provDe(E.muni);
  if (E.muni && !E.provs[p] && (['avui', 'aire', 'aigua', 'calor', 'foc', 'fons', 'vent', 'temps', 'actua', 'noticies'].includes(r) || r.startsWith('camp'))) {
    const err = E.provErr[p];
    pg = () => '<section class="pg carrega"><div class="benv-aura petita" aria-hidden="true"><i class="r1"></i><i class="r2"></i><i class="r3"></i><i class="r4"></i><span class="nucli"></span></div>' +
      (err ? '<h1>No s\'han pogut baixar les dades</h1><p class="sub">' + esc(perK.get(E.muni).n) + ': ' + esc(err) + '.</p><p><button class="btn primari" id="tornaProv">Torna-ho a provar</button></p>'
        : '<h1>Carregant ' + esc(perK.get(E.muni).n) + '…</h1><p class="sub">Baixant les dades de la província de ' + esc(nomProv(p)) + '.</p>') + '</section>';
    post = () => { const b = $('#tornaProv'); if (b) b.addEventListener('click', () => { delete E.provErr[p]; renderitzar(true); }); };
    if (!err) carregarProv(p).then(ok => { if (provDe(E.muni) === p) renderitzar(true); });
  }
  app.innerHTML = pg();
  if (!mateixa) { app.classList.remove('entra'); void app.offsetWidth; app.classList.add('entra'); }
  if (post) post();
  animarAnells(app); lligarTips(app);
  if (!mateixa && rutaAnterior !== r) { scrollTo(0, 0); app.focus({ preventScroll: true }); }
  rutaAnterior = r;
  const m = perK.get(E.muni), tit = { inici: 'Aura · Com està l\'entorn on vius?', avui: 'Avui' + (m ? ' a ' + m.n : ''), aire: 'Aire', aigua: 'Aigua', calor: 'Calor', foc: 'Foc', fons: 'A llarg termini', vent: 'El vent', camp: 'Al camp', 'camp-tractar': 'Quan pots tractar', 'camp-salut': 'Plagues i malalties', 'camp-reg': 'Regar', 'camp-sembra': 'Sembrar', 'camp-normes': 'Normes i enllaços', temps: 'El temps', noticies: 'Notícies', legal: 'Qui som i avís legal', actua: 'Qui hi actua', reporta: 'Reporta', info: 'Info' }[r];
  document.title = r === 'inici' ? tit : tit + ' · Aura';
}

// ================================================================== Inici
migrarFitxes();
E.contractes.des = afegirDies(String(SNAP.gerado).slice(0, 10), -730);
// El municipi triat es guarda al navegador (les versions anteriors feien servir el codi de 6 xifres de l'Idescat)
{ let k = lerLS(CLAU_MUNI) || ''; if (k.length === 6) k = k.slice(0, 5); if (perK.has(k)) { E.muni = k; gravarLS(CLAU_MUNI, k); } }
$('#muniBtn').addEventListener('click', obrirFull);
$('#estat').addEventListener('click', () => anar('info'));
window.addEventListener('hashchange', () => renderitzar());
$('#temaBtn').addEventListener('click', () => { posarTema(fosc() ? 'light' : 'dark'); renderitzar(true); if (mapa) pintarMapa(); });
pintarTema();
$('#avisMapaX').addEventListener('click', () => { $('#avisMapa').hidden = true; });
renderitzar();
if (E.muni) carregarProv(provDe(E.muni)).then(ok => { renderitzar(true); if (ok) carregarEnDirecte(); });
