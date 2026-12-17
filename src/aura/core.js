// ================================================================== Dades i configuració
const SNAP = JSON.parse(document.getElementById('snapshot').textContent);
const API = 'https://analisi.transparenciacatalunya.cat/resource/';
const CFG = { anysContractes: 2, timeout: 12000, cpv: ['907', '45246', '71313', '7720', '7723'] };
const PROVS = SNAP.provs || {};
const CAT = ['08', '17', '25', '43'], NUTS = { '08': 'ES511', '17': 'ES512', '25': 'ES513', '43': 'ES514' };
const provDe = k => String(k || '').slice(0, 2);
const esCat = k => CAT.includes(provDe(k));
// Dades de la zona: comencen amb el resum lleuger de tot l'Estat i s'omplen amb el paquet de cada província que es visita
const Z = {
  gerado: SNAP.gerado, fontes: SNAP.fontes || {},
  ica: (SNAP.ica || []).map(([cod, nome, lat, lng, t, i, por, parcial]) => ({ cod, nome, lat, lng, ult: [t, i, por, parcial], h24: [], prev: [], lleu: true })),
  xema: (SNAP.xema || []).map(([cod, nome, lat, lng, k, v, alt]) => ({ cod, nome, lat, lng, k, dias: [], sh: [], shp: [], hr: null, vent: v ? [v] : [], vent_alt: alt, lleu: true })),
  normais: {}, seca: Object.fromEntries(Object.entries(SNAP.seca || {}).map(([k, h]) => [k, { hidro: h }])), embass: (SNAP.emb || []).map(([nome, pct, media]) => ({ nome, pct, media, lleu: true })), emb_muni: Object.assign({}, SNAP.emb_muni || {}), rios: [], aquifer: {}, refugis: {},
  pressoes: Object.fromEntries(Object.entries(SNAP.rs || {}).map(([k, v]) => [k, { rs_pct: v }])), rs_cat: SNAP.rs_cat || null,
  nitratos: { zona: SNAP.nitr || {}, area: {}, stats: {} },
  foc_sat: SNAP.foc_sat || [], foc: { munis: {}, comarques: {}, bombers: { munis: {} } },
  gridL: SNAP.grid || {}, grid: {}, prev: { punts: {}, fred: {} }, pollen: { punts: {} }, mar: { punts: [] }
};
const REF = { NO2: { h: 200 }, SO2: { h: 350 }, O3: { h: 180, alerta: 240 }, PM10: { d: 50 } };
const POL = {
  NO2: ['Diòxid de nitrogen', 'NO₂', 'Ve sobretot del trànsit i de les combustions.'],
  O3: ['Ozó', 'O₃', 'Es forma amb el sol a partir d\'altres contaminants; empitjora a l\'estiu.'],
  PM10: ['Partícules PM10', 'PM10', 'Pols fina que entra als pulmons.'],
  'PM2.5': ['Partícules PM2,5', 'PM2,5', 'Partícules encara més petites, que arriben més endins.'],
  PM1: ['Partícules PM1', 'PM1', 'Partícules ultrafines.'],
  SO2: ['Diòxid de sofre', 'SO₂', 'Típic de la indústria i del port.'],
  H2S: ['Sulfur d\'hidrogen', 'H₂S', 'Fa olor d\'ou podrit; indústria i clavegueram.'],
  C6H6: ['Benzè', 'C₆H₆', 'Compost de la indústria química i dels carburants.'],
  CO: ['Monòxid de carboni', 'CO', 'Combustions incompletes (motors, calefaccions).'],
  NO: ['Monòxid de nitrogen', 'NO', 'Surt amb el NO₂ del trànsit i les combustions.'],
  NOX: ['Òxids de nitrogen', 'NOx', 'Suma de NO i NO₂.']
};
const ORDRE_POL = ['NO2', 'O3', 'PM10', 'PM2.5', 'SO2', 'H2S', 'C6H6', 'CO', 'PM1', 'NO', 'NOX'];
const ICA = [null, ['Bona', '#50F0E6'], ['Raonablement bona', '#50CCAA'], ['Regular', '#F0E641'], ['Desfavorable', '#FF5050'], ['Molt desfavorable', '#960032'], ['Extremadament desfavorable', '#7D2181']];
const POL_ICA = { NO2: 'diòxid de nitrogen (NO₂)', O3: 'ozó (O₃)', PM10: 'partícules PM10', 'PM2.5': 'partícules PM2,5', SO2: 'diòxid de sofre (SO₂)' };
const ESTAT = { be: ['Bé', '#0aac23'], atencio: ['Atenció', '#fbb315'], alerta: ['Alerta', '#dc3c3d'], sense: ['Sense dades', '#9c9c9c'] };
const SEQUERA = { NORMALITAT: ['Normalitat', 100], PREALERTA: ['Prealerta', 75], ALERTA: ['Alerta', 50], EXCEPCIONALITAT: ['Excepcionalitat', 30], 'EMERGÈNCIA': ['Emergència', 10] };
const MESOS = ['gener', 'febrer', 'març', 'abril', 'maig', 'juny', 'juliol', 'agost', 'setembre', 'octubre', 'novembre', 'desembre'];
const DIES = ['diumenge', 'dilluns', 'dimarts', 'dimecres', 'dijous', 'divendres', 'dissabte'];
const TEMES_ACCIO = [
  ['altres', 'Altres', /emprened|colònies felines/],
  ['natura', 'Natura i fauna', /exòtic|visó|trachemys|mauremys|ofegabous|tortug|vespa asiàtica|hàbitat|estat ecològic|platja del tor[mn]/],
  ['boscos', 'Boscos i incendis', /incendi|forestal|franges|processi|endoter|\bpins\b|arbori|fusta|oliveres/],
  ['manteniment', 'Manteniment (piscines, plagues, jardins)', /piscin|legionel|plagues|gespa|decoratiu|arecastrum|papereres|drenatge|passarel|extintor|tala de|espais verds|jardiner/],
  ['aigua', 'Aigua, rius i sanejament', /llera|riera|barranc|\bedar\b|depurador|\betap\b|aigües residuals|clavegueram|sèquia|\briu\b/],
  ['aire', 'Aire, soroll i clima', /soroll|acústic|volàtils|petjada de carboni|emissions|qualitat de l'aire/],
  ['residus', 'Residus i educació ambiental', /residu|selectiva|reciclatge|deixalleria|promocional|campanya|sensibilitzaci|divulgaci|tallers|voluntariat|recull fotogr/],
  ['estudis', 'Estudis i planificació', /impacte ambiental|valoració ambiental|eòlic|al·legacions|informe|emas|iso 14|llicències|pla especial|estudi|assessorament|energies|consultoria|auditoria|caracteritz/]
];
const NOM_TEMA = Object.fromEntries(TEMES_ACCIO.map(([k, n]) => [k, n]));
const FORA = /ports de tortosa|poblet|montsià|oliveres monumentals|terres de l'ebre|santes creus/i;
const LLOCS = [[/platja del tor[mn]\b/i, 'Vandellòs']];
const TEMES_NOT = { ar: 'Aire', agua: 'Aigua i rius', industria: 'Indústria', residuos: 'Residus', costa: 'Costa', foc: 'Foc', clima: 'Temps i clima', territorio: 'Territori i energia' };
const TEMES_FITXA = { aigua: 'Aigua, rius i rieres', aire: 'Aire', sol: 'Sòl', natura: 'Natura', industria: 'Indústria', foc: 'Foc', altre: 'Altre' };
const NIVELLS = { oficial: 'Dada oficial', tecnic: 'Evidència tècnica', 'relat-verificat': 'Relat verificat', relat: 'Relat no verificat' };
const COMPETENCIES = [
  { id: 'aigua', problema: 'Rius, rieres, aqüífers i costa (conques internes)', organisme: "Agència Catalana de l'Aigua (ACA)", url: 'https://aca.gencat.cat' },
  { id: 'aire', problema: 'Qualitat de l\'aire', organisme: 'Departament de Territori, Habitatge i Transició Ecològica', url: 'https://mediambient.gencat.cat' },
  { id: 'industria', problema: 'Emissions i llicències d\'indústries', organisme: 'Departament de Territori, Habitatge i Transició Ecològica', url: 'https://mediambient.gencat.cat' },
  { id: 'sol', problema: 'Sòls contaminats', organisme: 'Agència de Residus de Catalunya', url: 'https://residus.gencat.cat' },
  { id: 'residus', problema: 'Residus i abocaments il·legals', organisme: 'Ajuntament; Agència de Residus de Catalunya', url: 'https://residus.gencat.cat' },
  { id: 'foc', problema: 'Incendis i cremes', organisme: 'Bombers i Agents Rurals de la Generalitat; Ajuntament (comunicacions de crema)', url: 'https://interior.gencat.cat/ca/arees_dactuacio/bombers' },
  { id: 'costa', problema: 'Platges i domini marítim', organisme: 'Demarcació de Costes a Catalunya (Ministeri)', url: 'https://www.miteco.gob.es' },
  { id: 'soroll', problema: 'Soroll', organisme: 'Ajuntament', url: '' }
];
const FITXES_BASE = [{
  id: 'exemple-ozo-2021', exemple: true, titol: 'Ozó per sobre del llindar d\'informació', tema: 'aire', municipi: 'Tarragona', lat: 41.1174, lng: 1.2417, nivell: 'oficial',
  resum: 'El 2021 hi va haver 12 hores per sobre del llindar d\'informació d\'ozó (180 µg/m³) en set punts de mesura, entre ells Constantí, Tarragona (Parc de la Ciutat) i Vila-seca, i 1 hora per sobre del llindar d\'alerta (240 µg/m³) al Parc de la Ciutat.',
  fonts: [{ text: 'Estat de la qualitat de l\'aire a Catalunya 2021', url: 'https://www.vic.cat/serveis/territori/medi-ambient/aire/informes-de-la-qualitat-de-l2019aire/estat-qualitat-aire-catalunya-2021.pdf', data: '2021' }],
  competent: 'aire', accions: [], senseAccio: false, actualitzat: '2026-12-10'
}];

// ================================================================== Utilitats
const $ = s => document.querySelector(s);
const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const urlSegura = u => /^https?:\/\//i.test(String(u || '').trim()) ? String(u).trim() : '';
const pad = n => String(n).padStart(2, '0');
const isoLocal = d => d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
const fmtData = s => { if (!s) return ''; const [y, m, d] = s.slice(0, 10).split('-'); return d + '/' + m + '/' + y; };
const fmtDM = s => { if (!s) return ''; const [, m, d] = s.slice(0, 10).split('-'); return d + '/' + m; };
const afegirDies = (iso, n) => { const [y, m, d] = iso.split('-').map(Number); return new Date(Date.UTC(y, m - 1, d + n)).toISOString().slice(0, 10); };
const eur = n => isFinite(n) ? new Intl.NumberFormat('ca-ES', { style: 'currency', currency: 'EUR', maximumFractionDigits: 0 }).format(n) : '';
const nf = (n, dec) => { const p = 10 ** (dec ?? 0), r = Math.round(n * p) / p; return new Intl.NumberFormat('ca-ES', { maximumFractionDigits: dec ?? 0, minimumFractionDigits: 0 }).format(r === 0 ? 0 : r); };
const num = v => { const x = parseFloat(v); return isFinite(x) ? x : null; };
const sq = s => String(s).replace(/'/g, "''");
const pl = (n, u, v) => n === 1 ? u : v;
const senseArticle = n => n.replace(/^(l'|el |la |les |els )/i, '');
const norm = s => String(s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, ' ').trim();
const unitat = u => String(u || '').replace(/^u/i, 'µ').replace('m3', 'm³');
const enllac = (url, txt) => { const u = urlSegura(url); return u ? '<a href="' + esc(u) + '" target="_blank" rel="noopener">' + txt + '</a>' : txt; };
const fosc = () => document.documentElement.dataset.theme !== 'light';
const dataUTC = s => new Date(/Z$|[+-]\d\d:\d\d$/.test(s) ? s : s + 'Z');
const horaCurta = d => pad(d.getDate()) + '/' + pad(d.getMonth() + 1) + ', ' + pad(d.getHours()) + ':' + pad(d.getMinutes());
const horaH = d => d.getHours() + '\u00a0h';
const signe = (v, dec) => (v > 0 ? '+' : v < 0 ? '−' : '') + nf(Math.abs(v), dec ?? 1);
const diesEntre = (a, b) => Math.round((Date.parse(b) - Date.parse(a)) / 864e5);
const lerLS = k => { try { return localStorage.getItem(k); } catch (e) { return null; } };
const gravarLS = (k, v) => { try { localStorage.setItem(k, v); return true; } catch (e) { return false; } };
const movimentReduit = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
// "de Reus", "d'Alforja", "del Morell", "dels Pallaresos"
const nomEst = s => String(s || '').toLowerCase().replace(/(^|[\s('])(\p{L})/gu, (m, a, b) => a + b.toUpperCase()).replace(/(\s)(De|La|El|Les|Els|Del|Dels|I|Los|Las|Y)(?=\s)/g, (m, a, b) => a + b.toLowerCase()).replace(/(\s)(L|D)'/g, (m, a, b) => a + b.toLowerCase() + "'").replace(/\bIes\b/g, 'IES');
// "a Reus", "al Morell", "als Pallaresos", "a la Canonja"; maj = majúscula inicial
const majus = t => t.charAt(0).toUpperCase() + t.slice(1);
const aMuni = (n, maj) => { const t = /^el /i.test(n) ? 'al ' + n.slice(3) : /^els /i.test(n) ? 'als ' + n.slice(4) : 'a ' + n; return maj ? majus(t) : t; };
const MESOS_DE = ['de gener', 'de febrer', 'de març', "d'abril", 'de maig', 'de juny', 'de juliol', "d'agost", 'de setembre', "d'octubre", 'de novembre', 'de desembre'];
const deMuni = n => { if (/^el /i.test(n)) return 'del ' + n.slice(3); if (/^els /i.test(n)) return 'dels ' + n.slice(4); return /^[aeiouàèéíòóúh]/i.test(n) ? "d'" + n : 'de ' + n; };

// ================================================================== Municipis i geometria
// Municipis de tot l'Estat: k (codi INE) | nom | província | comarca (Catalunya) | lat | lng | població | punt de la graella del temps
const COL = new Intl.Collator('ca', { sensitivity: 'base' });
const MUNIS = String(SNAP.munis || '').split('\n').filter(Boolean).map(l => { const [k, n, p, c, lat, lng, pop, g] = l.split('|');
  return { k, n, p, com: c, c: c || PROVS[p] || '', lat: +lat, lng: +lng, pop: +pop || 0, g: 'g' + g, nn: norm(n), ns: norm(senseArticle(n)) }; })
  .sort((a, b) => COL.compare(senseArticle(a.n), senseArticle(b.n)));
const perK = new Map(MUNIS.map(m => [m.k, m]));
const nomProv = p => PROVS[p] || '';
// Busca per nom (primer a Catalunya, on hi ha les notícies i els contractes)
const muniPerNom = n => { const x = norm(n); if (!x) return null; const cs = [m => m.nn === x, m => m.ns === x, m => x.length > 3 && m.nn.startsWith(x)];
  for (const c of cs) { const t = MUNIS.find(m => esCat(m.k) && c(m)) || MUNIS.find(c); if (t) return t; } return null; };
// Geometria: províncies (tot l'Estat) i municipis de cada província (es carreguen quan calen)
function topoFeatures(T, obj) {
  const [sx, sy] = T.transform.scale, [tx, ty] = T.transform.translate;
  const arcs = T.arcs.map(a => { let x = 0, y = 0; return a.map(([dx, dy]) => { x += dx; y += dy; return [x * sx + tx, y * sy + ty]; }); });
  const anell = ids => { const pts = []; ids.forEach(i => { const a = i >= 0 ? arcs[i] : arcs[~i].slice().reverse(); pts.push(...(pts.length ? a.slice(1) : a)); }); return pts; };
  const o = T.objects[obj] || T.objects[Object.keys(T.objects)[0]];
  return o.geometries.filter(g => g.arcs).map(g => {
    const pols = (g.type === 'Polygon' ? [g.arcs] : g.arcs).map(p => p.map(anell)).filter(p => p[0].length >= 4);
    let bb = [180, 90, -180, -90]; pols.forEach(p => p[0].forEach(([x, y]) => { bb = [Math.min(bb[0], x), Math.min(bb[1], y), Math.max(bb[2], x), Math.max(bb[3], y)]; }));
    return { k: (g.properties && g.properties.k) || g.id, pols, bb, arcs: g.arcs };
  }).filter(f => f.pols.length);
}
const GEO = {}, GEO_P = {};
let GEO_ES = null, GEO_ES_P = null;
async function baixarJSON(url) {
  const ctl = new AbortController(), t = setTimeout(() => ctl.abort(), 20000);
  try { const r = await fetch(url, { signal: ctl.signal }); if (!r.ok) throw new Error('error ' + r.status); return await r.json(); }
  catch (e) { throw new Error(e.name === 'AbortError' ? 'ha trigat massa' : 'no s\'ha pogut baixar'); } finally { clearTimeout(t); }
}
function carregarGeo(p) {
  if (GEO[p]) return Promise.resolve(GEO[p]);
  return GEO_P[p] || (GEO_P[p] = baixarJSON('dades/geo/' + p + '.json').then(T => { const fs = topoFeatures(T, 'm'); return (GEO[p] = { T, feats: fs, perK: new Map(fs.map(f => [f.k, f])) }); }).catch(e => { delete GEO_P[p]; throw e; }));
}
function carregarGeoES() {
  if (GEO_ES) return Promise.resolve(GEO_ES);
  return GEO_ES_P || (GEO_ES_P = baixarJSON('dades/geo/es.json').then(T => (GEO_ES = { T, provs: topoFeatures(T, 'provinces').filter(f => PROVS[f.k]) })).catch(e => { GEO_ES_P = null; throw e; }));
}
function dinsAnell(x, y, a) { let d = false; for (let i = 0, j = a.length - 1; i < a.length; j = i++) { const [xi, yi] = a[i], [xj, yj] = a[j]; if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) d = !d; } return d; }
const dinsFeat = (f, lng, lat) => lng >= f.bb[0] && lng <= f.bb[2] && lat >= f.bb[1] && lat <= f.bb[3] && f.pols.some(p => dinsAnell(lng, lat, p[0]) && !p.slice(1).some(h => dinsAnell(lng, lat, h)));
// Municipi d'un punt: primer la província, després el municipi
async function kDelPunt(lat, lng) {
  if (!isFinite(lat) || !isFinite(lng)) return '';
  const G = await carregarGeoES(), pr = G.provs.find(f => dinsFeat(f, lng, lat));
  const p = pr ? pr.k : (mesProper({ lat, lng }, MUNIS) || [99])[0] < 15 ? mesProper({ lat, lng }, MUNIS)[1].p : '';
  if (!p) return '';
  const g = await carregarGeo(p), f = g.feats.find(x => dinsFeat(x, lng, lat));
  if (f) return f.k;
  const pm = mesProper({ lat, lng }, MUNIS.filter(m => m.p === p));   // municipis molt petits o mal dibuixats: el més proper
  return pm && pm[0] < 8 ? pm[1].k : '';
}
// Sense esperar: amb la geometria ja carregada o, si no, el municipi més proper (a menys de 6 km)
function kDelPuntSinc(lat, lng) {
  if (!isFinite(lat) || !isFinite(lng)) return '';
  for (const g of Object.values(GEO)) { const f = g.feats.find(x => dinsFeat(x, lng, lat)); if (f) return f.k; }
  const pm = mesProper({ lat, lng }, MUNIS); return pm && pm[0] < 6 ? pm[1].k : '';
}
const distKm = (a, b, c, d) => { const r = Math.PI / 180, x = (d - b) * r * Math.cos((a + c) / 2 * r), y = (c - a) * r; return Math.sqrt(x * x + y * y) * 6371; };
function mesProper(m, llista) { let best = null, bd = Infinity; for (const s of llista) { const d = distKm(m.lat, m.lng, s.lat, s.lng); if (d < bd) { bd = d; best = s; } } return best ? [bd, best] : null; }

// ================================================================== Estat
const E = {
  ar: { font: 'copia', estacions: [], error: '' },
  contractes: { font: 'copia', llista: [], perProv: {}, des: '', error: '' },
  zona: { xema: Z.xema, embass: Z.embass, rius: Z.rios, font: 'copia', error: '' },
  noticies: [], carregant: false, fons: 'carregant', muni: '', ind: {}, indL: {}, estacio: '', modeMapa: 'aura', marcar: null,
  filtre: { tema: '', q: '', tot: false, manut: false }, notTema: '',
  prev: { font: 'copia', viu: {}, error: '' }, pollen: { viu: {} }, provs: {}, provErr: {}
};

// ================================================================== Aire (XVPCA): sèries de 72 h
function estacionsDeFiles(rows) {
  const est = {};
  for (const r of rows) {
    const id = r.codi_eoi || r.nom_estacio;
    // Algunes files porten les coordenades sense punt decimal: es fan servir les de la còpia o les d'una fila bona
    const bo = /\./.test(String(r.latitud || '')), con = E.ar.estacions.find(x => x.id === id);
    const s = est[id] = est[id] || { id, nome: r.nom_estacio, municipio: r.municipi, lat: con ? con.lat : bo ? num(r.latitud) : NaN, lng: con ? con.lng : bo ? num(r.longitud) : NaN, k: con ? con.k : '', tipo: r.tipus_estacio, area: r.area_urbana, dias: {} };
    if (!isFinite(s.lat) && bo) { s.lat = num(r.latitud); s.lng = num(r.longitud); }
    const d = (r.data || '').slice(0, 10), h = [];
    for (let i = 1; i <= 24; i++) h.push(num(r['h' + pad(i)]));
    (s.dias[d] = s.dias[d] || {})[r.contaminant] = { un: r.unitats || '', h };
  }
  return Object.values(est).map(finestra72).filter(Boolean);
}
function finestra72(s) {
  const amb = Object.keys(s.dias).sort().filter(d => Object.values(s.dias[d]).some(x => x.h.some(v => v !== null)));
  if (!amb.length) return null;
  const ult = amb[amb.length - 1], dies = [afegirDies(ult, -2), afegirDies(ult, -1), ult], pols = new Set(), series = {};
  dies.forEach(d => Object.keys(s.dias[d] || {}).forEach(c => pols.add(c)));
  for (const c of pols) {
    let un = '', v = [];
    for (const d of dies) { const x = (s.dias[d] || {})[c]; if (x) { un = x.un; v = v.concat(x.h); } else v = v.concat(Array(24).fill(null)); }
    while (v.length && v[v.length - 1] === null) v.pop();
    series[c] = { un, v };
  }
  return { id: s.id, nome: s.nome, municipio: s.municipio, lat: s.lat, lng: s.lng, k: s.k, tipo: s.tipo, area: s.area, ini: dies[0], series };
}
const horaDe = (ini, i) => fmtDM(afegirDies(ini, Math.floor(i / 24))) + ', ' + (i % 24 + 1) + ' h';
const TIPUS_EST = { traffic: 'de trànsit', industrial: 'industrial', background: 'de fons' };
const AREA_EST = { urban: 'urbana', suburban: 'suburbana', rural: 'rural' };
function analitzarEstacio(s) {
  const pols = [];
  for (const [c, x] of Object.entries(s.series)) {
    const v = x.v.map(n => (n === null || n === undefined) ? null : n);
    let ui = -1; for (let i = v.length - 1; i >= 0; i--) if (v[i] !== null) { ui = i; break; }
    if (ui < 0) continue;
    const vals = v.filter(n => n !== null), max = Math.max(...vals), ref = REF[c], alertes = [];
    if (ref && ref.alerta) { const n = vals.filter(a => a > ref.alerta).length; if (n) alertes.push(n + ' ' + pl(n, 'hora', 'hores') + ' per sobre del llindar d\'alerta (' + ref.alerta + ')'); }
    if (ref && ref.h) { const n = vals.filter(a => a > ref.h).length; if (n) alertes.push(n + ' ' + pl(n, 'hora', 'hores') + ' per sobre de ' + ref.h + ' µg/m³'); }
    if (ref && ref.d) for (let d = 0; d * 24 < v.length; d++) { const dia = v.slice(d * 24, d * 24 + 24).filter(a => a !== null); if (dia.length >= 18) { const m = dia.reduce((a, b) => a + b, 0) / dia.length; if (m > ref.d) alertes.push('mitjana del ' + fmtDM(afegirDies(s.ini, d)) + ' per sobre de ' + ref.d + ' µg/m³'); } }
    pols.push({ c, nom: (POL[c] || [c])[0], sig: (POL[c] || [c, c])[1], desc: (POL[c] || [])[2] || '', un: unitat(x.un), v, ui, ult: v[ui], max, ref, alertes });
  }
  pols.sort((a, b) => (ORDRE_POL.indexOf(a.c) + 99) % 99 - (ORDRE_POL.indexOf(b.c) + 99) % 99);
  const ui = Math.max(...pols.map(p => p.ui));
  return Object.assign({}, s, { pols, alerta: pols.some(p => p.alertes.length), ultimaHora: horaDe(s.ini, ui), ultimDia: afegirDies(s.ini, Math.floor(ui / 24)),
    k: s.k || (muniPerNom(s.municipio) || {}).k || '', tipusTxt: (TIPUS_EST[s.tipo] || s.tipo || '') + (s.area ? ' en zona ' + (AREA_EST[s.area] || s.area) : '') });
}
// Afegeix (o substitueix) estacions: les de cada província visitada s'acumulen
function aplicarAire(est, font) {
  const nous = est.filter(s => isFinite(s.lat) && isFinite(s.lng)).map(analitzarEstacio), ids = new Set(nous.map(s => s.id));
  E.ar.estacions = E.ar.estacions.filter(s => !ids.has(s.id)).concat(nous).sort((a, b) => a.nome.localeCompare(b.nome, 'ca'));
  E.ar.font = font; E.ar.fins = E.ar.estacions.reduce((m, s) => s.ultimDia > m ? s.ultimDia : m, '');
}

// ================================================================== Contractes
// Abast de cada contracte: municipal (Ajuntament i les seves empreses), comarcal (consell comarcal) o regional (província o tot Catalunya)
const REGIONAL = /^(Departament|Agència|Diputació|Generalitat|Forestal Catalana|Ferrocarrils de la Generalitat|Universitat|Institut Català|Servei Català|Consorci (Centre|del Parc|de Gestió|per a la Gestió)|Infraestructures|Àrea Metropolitana|Centre de Ciència|Centre Tecnològic|Parc Natural|Institut de Recerca|Fundació|Consell Català|Entitat Metropolitana|Ports de la Generalitat|Aigües Ter Llobregat|Agrupació|Patronat (Comarcal|de Turisme))/i;
const NUTS_P = { ES511: '08', ES512: '17', ES513: '25', ES514: '43' };
const COMARQUES = [...new Set(MUNIS.filter(m => m.com).map(m => m.com))];
function comarcaDeConsell(o) {
  if (/Aran/.test(o) && !/Consell Comarcal/.test(o)) return COMARQUES.find(c => /Aran/.test(c)) || '';
  const n = norm(o.replace(/^Consell Comarcal (de l'|del |dels |de la |de les |de )/i, ''));
  return COMARQUES.find(c => norm(c) === n) || COMARQUES.find(c => n.startsWith(norm(c)) || norm(c).startsWith(n)) || '';
}
function contractesDeFiles(rows) {
  return rows.map(r => { const o = r.nom_organ || '', ine = String(r.codi_ine10 || '').slice(0, 5), v = num(r.import_adjudicacio_sense) ?? num(r.pressupost_licitacio_sense), pr0 = NUTS_P[String(r.codi_nuts || '').slice(0, 5)] || '';
    let ab = 'regional', k = '', cc = '';
    if (/^(Consell Comarcal|Conselh Generau d'Aran)/.test(o)) { cc = comarcaDeConsell(o); ab = cc ? 'comarcal' : 'regional'; }
    else if (!REGIONAL.test(o) && perK.has(ine) && esCat(ine)) { ab = 'municipal'; k = ine; }
    const pr = ab === 'municipal' ? provDe(k) : ab === 'comarcal' ? ((MUNIS.find(m => m.com === cc) || {}).p || pr0) : pr0;
    return { o, k, ab, cc, pr, t: (r.denominacio || '').trim(), d: (r.data_publicacio_contracte || '').slice(0, 10), v, q: r.denominacio_adjudicatari || '', u: r.enllac_publicacio && r.enllac_publicacio.url ? r.enllac_publicacio.url : '', cpv: r.codi_cpv || '' }; });
}
const deLaProv = (c, p) => c.ab === 'municipal' ? provDe(c.k) === p : (c.pr === p || !c.pr);
function titolNet(t) {
  let s = t.trim().replace(/\s+/g, ' ');
  if (s === s.toUpperCase()) s = s.toLowerCase();
  s = s.replace(/^l['’]objecte del present contracte menor és (la prestació d['’]un )?/i, '')
    .replace(/^(contractació|contracte) (menor )?(de serveis|d['’]obres|de subministrament)?\s*(de |per a la |per al |per la |per l['’]|per a |d['’])?/i, '')
    .replace(/^contractació d['’]una empresa externa per a /i, '').replace(/[.\s]+$/, '');
  return s.charAt(0).toUpperCase() + s.slice(1);
}
function prepararContractes(compact) {
  const vistos = new Set(), out = [];
  for (const c of compact) {
    const clau = c.o + '|' + norm(c.t) + '|' + (c.v ?? '');
    if (vistos.has(clau)) continue; vistos.add(clau);
    const tl = c.t.toLowerCase(); if (FORA.test(tl)) continue;
    let k = c.k; if (!k && c.pr === '43') for (const [re, nom] of LLOCS) if (re.test(tl)) { const m = muniPerNom(nom); if (m) k = m.k; }
    const tema = (TEMES_ACCIO.find(([, , re]) => re.test(tl)) || ['altres'])[0];
    const abast = k ? 'municipal' : c.ab === 'comarcal' ? 'comarcal' : 'regional';
    out.push(Object.assign({}, c, { k, tema, abast, titol: titolNet(c.t) }));
  }
  return out.sort((a, b) => b.d.localeCompare(a.d));
}
const compta = c => c.tema !== 'manteniment';
const accionsDe = k => E.contractes.llista.filter(c => c.k === k && compta(c));
const nAccions = k => E.contractes.perProv[provDe(k)] ? accionsDe(k).length : ((SNAP.accions || {})[k] || 0);
const llocDe = c => c.k ? perK.get(c.k).n : c.abast === 'comarcal' ? 'Comarca: ' + (c.cc || c.o) : c.pr ? 'Província de ' + nomProv(c.pr) + ' (sense lloc exacte)' : 'Tot Catalunya (sense lloc exacte)';
// Els contractes es guarden per província (es baixen amb el paquet o en directe)
function aplicarContractes(compact, font, des, p) {
  E.contractes.perProv[p] = prepararContractes(compact.filter(c => deLaProv(c, p)));
  const vist = new Set(); E.contractes.llista = Object.values(E.contractes.perProv).flat().filter(c => { const x = c.o + '|' + c.t + '|' + c.d; if (vist.has(x)) return false; vist.add(x); return true; }).sort((a, b) => b.d.localeCompare(a.d));
  E.contractes.font = font; E.contractes.des = des || E.contractes.des;
}
const contractesProv = p => E.contractes.perProv[p] || [];

// ================================================================== Notícies
// Seleccionades a mà (amb resum propi) + automàtiques dels RSS de la premsa local (només titular i enllaç)
const notAuto = (n, i) => { const m = perK.get(n.k); return Object.assign({}, n, { i: 1000 + i, k: m ? n.k : '', pr: n.pr || (m ? m.p : ''), lat: m ? m.lat : undefined, lng: m ? m.lng : undefined, r: n.t, lloc: m ? m.n : n.pr ? 'Província de ' + nomProv(n.pr) : 'Catalunya', auto: true }); };
E.noticies = (SNAP.noticias || []).map((n, i) => { const m = muniPerNom(n.m); return Object.assign({}, n, { i, k: m ? m.k : '', pr: m ? m.p : '43', lat: n.lat ?? (m && m.lat), lng: n.lng ?? (m && m.lng), r: n.r_ca || n.r, lloc: n.m_ca || n.m }); })
  .concat((SNAP.noticias_auto || []).map(notAuto))
  .sort((a, b) => b.d.localeCompare(a.d) || (a.auto ? 1 : 0) - (b.auto ? 1 : 0));
// Les notícies del paquet de la província s'hi afegeixen sense repetir
function afegirNoticies(ll) {
  const vist = new Set(E.noticies.map(n => n.u)), base = E.noticies.length;
  const nous = (ll || []).filter(n => n.u && !vist.has(n.u)).map((n, i) => notAuto(n, base + i));
  if (nous.length) E.noticies = E.noticies.concat(nous).sort((a, b) => b.d.localeCompare(a.d) || (a.auto ? 1 : 0) - (b.auto ? 1 : 0));
}
// tot: totes les de la província (o de Catalunya, si el municipi no hi és)
const noticiesDe = (k, tot) => E.noticies.filter(n => tot ? (!k || !esCat(k) || n.pr === provDe(k)) : (!k || n.k === k));
// Per a Avui: primer les del municipi, després les de la província i després la resta de Catalunya
function noticiesPerAvui(k, n) {
  const p = provDe(k), a = E.noticies.filter(x => x.k === k), b = E.noticies.filter(x => x.k !== k && x.pr === p), c = E.noticies.filter(x => x.pr !== p);
  return a.concat(b, c).slice(0, n);
}
function cercaNoticies(nom, tema) {
  const temes = tema === 'foc' ? '(incendi OR foc OR crema OR "incendio")' : '(medi ambient OR contaminació OR abocament OR riera OR "medio ambiente" OR contaminación)';
  return 'https://news.google.com/search?q=' + encodeURIComponent((nom ? '"' + nom + '" ' : '') + temes) + '&hl=ca&gl=ES&ceid=ES:ca';
}

// ================================================================== Consulta en directe
async function soql(ds, params) {
  const ctl = new AbortController(), t = setTimeout(() => ctl.abort(), CFG.timeout);
  try {
    const r = await fetch(API + ds + '.json?' + new URLSearchParams(params), { signal: ctl.signal });
    if (!r.ok) throw new Error('la font ha respost amb l\'error ' + r.status);
    const j = await r.json(); if (!Array.isArray(j)) throw new Error(j.message || 'resposta inesperada');
    return j;
  } catch (e) {
    if (e.name === 'AbortError') throw new Error('la font ha trigat massa');
    if (e instanceof TypeError) throw new Error('aquesta pàgina no pot accedir a la font');
    throw e;
  } finally { clearTimeout(t); }
}
// Aire hora a hora de les estacions de la província (les que porta el paquet)
async function buscarAire() {
  const m = perK.get(E.muni), ids = m ? E.ar.estacions.filter(s => distKm(m.lat, m.lng, s.lat, s.lng) < 60).map(s => s.id) : []; if (!ids.length) throw new Error('sense estacions');
  const des = new Date(); des.setDate(des.getDate() - 10);
  const est = estacionsDeFiles(await soql('tasf-thgu', { '$where': 'codi_eoi in (' + ids.map(i => "'" + sq(i) + "'").join(',') + ") AND data >= '" + isoLocal(des) + "'", '$limit': '20000', '$order': 'data DESC' }));
  if (!est.length) throw new Error('cap mesura recent'); return est;
}
async function buscarContractes(p) {
  const des = new Date(); des.setFullYear(des.getFullYear() - CFG.anysContractes);
  const cpv = '(' + CFG.cpv.map(c => "codi_cpv like '" + c + "%' OR codi_cpv like '%||" + c + "%'").join(' OR ') + ')';
  const rows = await soql('ybgg-dgi6', { '$select': 'nom_organ,codi_ine10,codi_nuts,codi_expedient,denominacio,data_publicacio_contracte,import_adjudicacio_sense,pressupost_licitacio_sense,denominacio_adjudicatari,codi_cpv,enllac_publicacio',
    '$where': "(codi_nuts like '" + NUTS[p] + "%' OR codi_nuts = 'OT') AND " + cpv + " AND data_publicacio_contracte >= '" + isoLocal(des) + "'", '$order': 'data_publicacio_contracte DESC', '$limit': '5000' });
  return { compact: contractesDeFiles(rows), des: isoLocal(des) };
}
// Meteocat i ACA en directe per a les estacions, embassaments i rius que porta el paquet de la província
async function buscarZona() {
  const xs = E.zona.xema.filter(e => !e.lleu), ems = (E.zona.embass || []), rs = E.zona.rius.filter(r => !r.lleu);
  if (!xs.length) throw new Error('sense estacions');
  const cods = xs.map(e => "'" + sq(e.cod) + "'").join(','), d40 = isoLocal(new Date(Date.now() - 40 * 864e5)), d10 = isoLocal(new Date(Date.now() - 10 * 864e5));
  const h30 = new Date(Date.now() - 30 * 36e5).toISOString().slice(0, 19);
  const [di, sh, em, ri] = await Promise.all([
    soql('7bvh-jvq2', { '$select': 'codi_estacio,data_lectura,codi_variable,valor', '$where': 'codi_estacio in (' + cods + ") AND codi_variable in ('1000','1001','1002','1300','1700') AND data_lectura >= '" + d40 + "'", '$limit': '50000' }),
    soql('nzvn-apee', { '$select': 'codi_estacio,data_lectura,codi_variable,valor_lectura', '$where': 'codi_estacio in (' + cods + ") AND codi_variable in ('32','35','33','30','31','50','46','47','56') AND data_lectura >= '" + h30 + "'", '$order': 'data_lectura', '$limit': '50000' }),
    ems.length ? soql('gn9e-3qhr', { '$where': 'estaci in (' + ems.map(r => "'" + sq(r.id) + "'").join(',') + ") AND dia >= '" + d10 + "'", '$order': 'dia', '$limit': '500' }) : [],
    rs.length ? soql('hprm-xuw7', { '$select': 'codi_estacio,dia,valor', '$where': 'codi_estacio in (' + rs.map(r => "'" + sq(r.cod) + "'").join(',') + ") AND tipus_variable='Cabal riu' AND dia >= '" + d10 + "'", '$order': 'dia', '$limit': '2000' }) : []
  ]);
  const DV = { '1000': 1, '1001': 2, '1002': 3, '1300': 4, '1700': 5 }, nous = {}, shs = {};
  di.forEach(r => { const d = r.data_lectura.slice(0, 10), x = num(r.valor); if (x === null) return; const e = nous[r.codi_estacio] = nous[r.codi_estacio] || {}; (e[d] = e[d] || [d, null, null, null, null, null])[DV[r.codi_variable]] = x; });
  sh.forEach(r => { const x = num(r.valor_lectura); if (x === null) return; const e = shs[r.codi_estacio] = shs[r.codi_estacio] || { t: [], p: [], hr: null, v: {} }, t = r.data_lectura.slice(0, 16), c = r.codi_variable;
    if (c === '32') e.t.push([t, x]); else if (c === '35') e.p.push([t, x]); else if (c === '33') e.hr = x; else (e.v[t] = e.v[t] || {})[c] = x; });
  if (!Object.keys(nous).length && !Object.keys(shs).length) throw new Error('cap dada meteorològica recent');
  const ventDe = v => { const a10 = Object.values(v).some(x => '30' in x), [cv, cd, cr] = a10 ? ['30', '31', '50'] : ['46', '47', '56'];
    return { vent: Object.keys(v).sort().filter(t => v[t][cv] !== undefined && v[t][cd] !== undefined).map(t => [t, v[t][cv], v[t][cd], v[t][cr] ?? null]), vent_alt: a10 ? 10 : 2 }; };
  Z.xema = E.zona.xema = E.zona.xema.map(e => { if (e.lleu) return e; const s = shs[e.cod], w = s ? ventDe(s.v) : null;
    return Object.assign({}, e, nous[e.cod] ? { dias: Object.values(nous[e.cod]).sort((a, b) => a[0].localeCompare(b[0])) } : {}, s ? { sh: s.t, shp: s.p, hr: s.hr ?? e.hr } : {}, w && w.vent.length ? w : {}); });
  Z.embass = E.zona.embass = E.zona.embass.map(r => { const u = em.filter(x => x.estaci === r.id && num(x.percentatge_volum_embassat) !== null).pop(); return u ? Object.assign({}, r, { d: u.dia.slice(0, 10), pct: num(u.percentatge_volum_embassat) }) : r; });
  Z.rios = E.zona.rius = E.zona.rius.map(r => { const u = ri.filter(x => x.codi_estacio === r.cod && num(x.valor) !== null).pop(); return u ? Object.assign({}, r, { d: u.dia.slice(0, 10), v: num(u.valor) }) : r; });
  return true;
}
// ------------------------------------------------------------------ Paquet de dades de cada província
// Desplega les sèries comprimides de l'XEMA
function xemaDesplegar(e) {
  const x = Object.assign({}, e, { dias: [], sh: [], shp: [], vent: [] });
  if (e.dias && e.dias.d0) { const c = e.dias.c; x.dias = c[0].map((_, i) => [afegirDies(e.dias.d0, i), c[0][i], c[1][i], c[2][i], c[3][i], c[4][i]]).filter(r => r.slice(1).some(v => v !== null)); }
  const mh = (s, i) => new Date(Date.parse(s.t0 + ':00Z') + i * 18e5).toISOString().slice(0, 16);
  ['sh', 'shp'].forEach(c => { const s = e[c]; if (s && s.t0) x[c] = s.c[0].map((v, i) => [mh(s, i), v]).filter(r => r[1] !== null); });
  if (e.vent && e.vent.t0) { const s = e.vent; x.vent = s.c[0].map((v, i) => [mh(s, i), v, s.c[1][i], s.c[2][i]]).filter(r => r[1] !== null && r[2] !== null); }
  return x;
}
const perClau = (llista, clau, nous) => { const m = new Map(llista.map(x => [x[clau], x])); (nous || []).forEach(x => m.set(x[clau], x)); return [...m.values()]; };
function fusionar(B) {
  const p = B.p;
  Z.ica = perClau(Z.ica, 'cod', B.ica);
  Object.assign(Z.normais, B.normais || {}); Object.assign(Z.grid, B.grid || {});
  if (B.mar && B.mar.punts) Z.mar = Object.assign({}, B.mar, { punts: perClau(Z.mar.punts || [], 'id', B.mar.punts) });
  if (B.xema) Z.xema = E.zona.xema = perClau(Z.xema, 'cod', B.xema.map(xemaDesplegar));
  if (B.embass) Z.embass = E.zona.embass = B.embass;
  if (B.rios) Z.rios = E.zona.rius = perClau(Z.rios, 'cod', B.rios);
  ['seca', 'emb_muni', 'aquifer', 'refugis'].forEach(c => Object.assign(Z[c], B[c] || {}));
  Object.entries(B.pressoes || {}).forEach(([k, v]) => { Z.pressoes[k] = v; });
  if (B.nitratos) { Object.assign(Z.nitratos.area, B.nitratos.area || {}); Object.assign(Z.nitratos.stats, B.nitratos.stats || {}); }
  if (B.foc) { const F = Z.foc; Object.assign(F.munis, B.foc.munis || {}); Object.assign(F.comarques, B.foc.comarques || {}); Object.assign(F.bombers.munis, (B.foc.bombers || {}).munis || {});
    F.bombers.ate = (B.foc.bombers || {}).ate || F.bombers.ate; F.ano = B.foc.ano || F.ano; F.anos_hist = B.foc.anos_hist || F.anos_hist; }
  if (B.prev && B.prev.punts) { const P = Z.prev; Object.assign(P.punts, B.prev.punts); Object.assign(P.fred, B.prev.fred || {}); ['gerado', 'h0z', 'd0', 'fred_des'].forEach(c => { if (B.prev[c]) P[c] = B.prev[c]; }); }
  if (B.pollen && B.pollen.punts) { Object.assign(Z.pollen.punts, B.pollen.punts); Z.pollen.d0 = B.pollen.d0; Z.pollen.gerado = B.pollen.gerado; }
  if (B.ar && B.ar.length) aplicarAire(B.ar.map(a => Object.assign({}, a)), E.ar.font === 'viu' ? 'viu' : 'copia');
  if (B.contratos) aplicarContractes(B.contratos, E.contractes.font, '', p);
  if (B.noticias_auto) afegirNoticies(B.noticias_auto);
  E.indL = {};
}
const PROV_P = {};
// Baixa el paquet de dades i la geometria de la província (un sol cop)
function carregarProv(p) {
  if (E.provs[p]) return Promise.resolve(true);
  return PROV_P[p] || (PROV_P[p] = Promise.all([baixarJSON('dades/p/' + p + '.json'), carregarGeo(p)]).then(([B]) => {
    fusionar(B); E.provs[p] = true; delete E.provErr[p]; recalcular(); return true;
  }).catch(e => { delete PROV_P[p]; E.provErr[p] = e.message; return false; }));
}
const provLlesta = k => !!E.provs[provDe(k)];
// Consulta en directe: la previsió del municipi sempre; a Catalunya, també Meteocat, ACA, aire i contractes de la província
async function carregarEnDirecte() {
  const k = E.muni, p = provDe(k), cat = esCat(k) && provLlesta(k);
  E.carregant = true; pintarEstat();
  const [ra, rc, rz, rp] = await Promise.allSettled([cat ? buscarAire() : Promise.reject(new Error('')), cat ? buscarContractes(p) : Promise.reject(new Error('')), cat ? buscarZona() : Promise.reject(new Error('')),
    k ? carregarPrevisio(k, true) : null, k ? carregarPollen(k) : null]);
  if (ra.status === 'fulfilled') { aplicarAire(ra.value, 'viu'); E.ar.error = ''; } else E.ar.error = ra.reason.message;
  if (rc.status === 'fulfilled') { aplicarContractes(rc.value.compact, 'viu', rc.value.des, p); E.contractes.error = ''; } else E.contractes.error = rc.reason.message;
  if (rz.status === 'fulfilled') { E.zona.font = 'viu'; E.zona.error = ''; } else E.zona.error = rz.reason.message;
  E.carregant = false; E.indL = {};
  if ([ra, rc, rz].some(x => x.status === 'fulfilled') || (rp.status === 'fulfilled' && rp.value)) { recalcular(); renderitzar(true); } else pintarEstat();
}

// ================================================================== Previsió (Open-Meteo) i vent
const OM = 'https://api.open-meteo.com/v1/forecast', OMQ = 'https://air-quality-api.open-meteo.com/v1/air-quality';
// Previsió del municipi: { h: {t,hr,pp,p,v,dv,r}, h0: Date (UTC), d: {...}, d0, pa, ea, pa0, pas, fred, font }
// En directe si s'ha pogut consultar; si no, la còpia del punt de la graella (hora a hora a Catalunya, només diària a la resta)
function previsio(k) {
  const v = E.prev.viu[k]; if (v) return v;
  const m = perK.get(k); if (!m) return null;
  const P = Z.prev, x = P.punts && P.punts[m.g];
  if (x) return Object.assign({ h0: new Date(P.h0z), d0: P.d0, font: 'copia', gerado: P.gerado, fred: P.fred[m.g], fred_des: P.fred_des }, x);
  const G = Z.grid[m.g]; if (!G) return null;
  const avui = isoLocal(new Date()); let j0 = 0; while (j0 < G.tm.length && afegirDies(G.d0, j0) < avui) j0++;
  const sl = a => (a || []).slice(j0);
  return { font: 'copia', gerado: G.ts, diaria: true, h0: new Date(), h: { t: [], hr: [], pp: [], p: [], v: [], dv: [], r: [] }, d0: afegirDies(G.d0, j0), pa0: G.d0,
    d: { tx: sl(G.tx), tn: sl(G.tn), p: sl(G.p), pp: sl(G.pp), r: sl(G.r), et0: sl(G.et0), uv: sl(G.uv), nu: sl(G.nu) }, pa: G.p.slice(0, j0), ea: G.et0.slice(0, j0) };
}
// Hores de previsió a partir d'ara (salta les que ja han passat si la còpia és antiga)
function horesPrev(P, max) {
  if (!P) return [];
  const ara = Date.now(), out = [];
  for (let i = 0; i < P.h.t.length; i++) { const t = new Date(P.h0.getTime() + i * 36e5); if (t.getTime() + 36e5 <= ara) continue;
    out.push({ i, t, temp: P.h.t[i], hr: P.h.hr[i], pp: P.h.pp[i], p: P.h.p[i], v: P.h.v[i], dv: P.h.dv[i], r: P.h.r[i], ts: P.h.ts ? P.h.ts[i] ?? null : null }); if (out.length >= (max || 72)) break; }
  return out;
}
// Dies de previsió a partir d'avui
function diesPrev(P) {
  if (!P) return [];
  const avui = isoLocal(new Date()), out = [];
  P.d.tx.forEach((_, i) => { const d = afegirDies(P.d0, i); if (d < avui) return; out.push({ d, tx: P.d.tx[i], tn: P.d.tn[i], p: P.d.p[i], pp: P.d.pp[i], r: P.d.r[i], et0: P.d.et0[i], uv: P.d.uv[i], nu: (P.d.nu || [])[i] ?? null }); });
  return out;
}
async function carregarPrevisio(k, silenci) {
  const m = perK.get(k); if (!m || E.prev.viu[k]) return E.prev.viu[k] || null;
  const ctl = new AbortController(), t = setTimeout(() => ctl.abort(), CFG.timeout);
  try {
    // 31 dies passats: pluja, temperatura i evapotranspiració del model per a on no hi ha estacions del Meteocat
    const q = new URLSearchParams({ latitude: m.lat, longitude: m.lng, timezone: 'auto', wind_speed_unit: 'kmh', forecast_hours: 72, forecast_days: 7, past_days: 31,
      hourly: 'temperature_2m,relative_humidity_2m,precipitation_probability,precipitation,wind_speed_10m,wind_direction_10m,wind_gusts_10m,soil_temperature_6cm',
      daily: 'temperature_2m_max,temperature_2m_min,temperature_2m_mean,precipitation_sum,precipitation_probability_max,wind_gusts_10m_max,et0_fao_evapotranspiration,uv_index_max,cloud_cover_mean' });
    const r = await fetch(OM + '?' + q, { signal: ctl.signal }); if (!r.ok) throw new Error('error ' + r.status);
    const j = await r.json(), H = j.hourly, D = j.daily, off = (j.utc_offset_seconds || 0) * 1000, utc = s => Date.parse(s + ':00Z') - off;
    let i0 = H.time.findIndex(s => utc(s) + 36e5 > Date.now()); if (i0 < 0) i0 = 0;
    const sl = a => a.slice(i0, i0 + 72), avui = isoLocal(new Date(Date.now() + off + new Date().getTimezoneOffset() * 6e4));
    let j0 = D.time.indexOf(avui); if (j0 < 0) j0 = D.time.length - 7;
    const P = { font: 'viu', gerado: new Date().toISOString(), h0: new Date(utc(H.time[i0])), d0: D.time[j0], pa0: D.time[0],
      h: { t: sl(H.temperature_2m), hr: sl(H.relative_humidity_2m), pp: sl(H.precipitation_probability), p: sl(H.precipitation), v: sl(H.wind_speed_10m), dv: sl(H.wind_direction_10m), r: sl(H.wind_gusts_10m), ts: sl(H.soil_temperature_6cm || []) },
      d: { tx: D.temperature_2m_max.slice(j0), tn: D.temperature_2m_min.slice(j0), p: D.precipitation_sum.slice(j0), pp: D.precipitation_probability_max.slice(j0), r: D.wind_gusts_10m_max.slice(j0), et0: D.et0_fao_evapotranspiration.slice(j0), uv: D.uv_index_max.slice(j0), nu: D.cloud_cover_mean.slice(j0) },
      pa: D.precipitation_sum.slice(0, j0), ea: D.et0_fao_evapotranspiration.slice(0, j0),
      pas: D.time.slice(0, j0).map((d, i) => [d, D.temperature_2m_mean[i], D.temperature_2m_max[i], D.temperature_2m_min[i], D.precipitation_sum[i], D.et0_fao_evapotranspiration[i]]) };
    if (Z.prev.fred[m.g] !== undefined) { P.fred = Z.prev.fred[m.g]; P.fred_des = Z.prev.fred_des; }
    E.prev.viu[k] = P; E.prev.font = 'viu'; E.prev.error = ''; delete E.indL[k];
    return P;
  } catch (e) { E.prev.error = e.name === 'AbortError' ? 'la font ha trigat massa' : 'aquesta pàgina no pot accedir a la previsió'; if (!silenci) throw e; return null; }
  finally { clearTimeout(t); }
}
// Pol·len (Copernicus CAMS, via Open-Meteo): en directe; a Catalunya també hi ha una còpia per punts
const POL_TIPUS = ['alder', 'birch', 'grass', 'mugwort', 'olive', 'ragweed'];
async function carregarPollen(k) {
  const m = perK.get(k); if (!m || E.pollen.viu[k]) return E.pollen.viu[k] || null;
  try {
    const q = new URLSearchParams({ latitude: m.lat, longitude: m.lng, timezone: 'auto', forecast_days: 3, hourly: POL_TIPUS.map(t => t + '_pollen').join(',') });
    const ctl = new AbortController(), t = setTimeout(() => ctl.abort(), CFG.timeout);
    const r = await fetch(OMQ + '?' + q, { signal: ctl.signal }).finally(() => clearTimeout(t)); if (!r.ok) throw new Error('error ' + r.status);
    const H = (await r.json()).hourly, dies = [...new Set(H.time.map(x => x.slice(0, 10)))].slice(0, 3), x = {};
    POL_TIPUS.forEach(tp => { x[tp] = dies.map(d => Math.max(0, ...H[tp + '_pollen'].filter((v, i) => H.time[i].startsWith(d) && v !== null))); });
    return (E.pollen.viu[k] = { d0: dies[0], gerado: new Date().toISOString(), x });
  } catch (e) { return null; }
}
function pollenDe(k) {
  const v = E.pollen.viu[k]; if (v) return v;
  const m = perK.get(k), x = m && Z.pollen.punts[m.g];
  return x ? { d0: Z.pollen.d0, gerado: Z.pollen.gerado, x } : null;
}
// Vent: rosa catalana, força i polígons petroquímics
const RUMBS = [['tramuntana', 'nord'], ['gregal', 'nord-est'], ['llevant', 'est'], ['xaloc', 'sud-est'], ['migjorn', 'sud'], ['garbí', 'sud-oest'], ['ponent', 'oest'], ['mestral', 'nord-oest']];
const sector = d => Math.round((((d % 360) + 360) % 360) / 45) % 8;
const rumb = d => RUMBS[sector(d)];
const FORCA = [[2, 'calma'], [12, 'fluix'], [29, 'moderat'], [50, 'fort'], [75, 'molt fort'], [1e9, 'temporal']];
const forca = kmh => FORCA.find(([l]) => kmh < l)[1];
const ms2kmh = v => v === null || v === undefined ? null : v * 3.6;
const PETRO = [
  { id: 'nord', nom: 'polígon petroquímic Nord', llocs: 'el Morell, Constantí, la Pobla de Mafumet i Perafort', lat: 41.1825, lng: 1.226, caixa: [41.160, 1.190, 41.205, 1.262] },
  { id: 'sud', nom: 'polígon petroquímic Sud', llocs: 'Vila-seca, la Canonja i Tarragona', lat: 41.1115, lng: 1.1725, caixa: [41.088, 1.130, 41.135, 1.215] }];
function rumbCap(lat1, lng1, lat2, lng2) { const r = Math.PI / 180, y = Math.sin((lng2 - lng1) * r) * Math.cos(lat2 * r), x = Math.cos(lat1 * r) * Math.sin(lat2 * r) - Math.sin(lat1 * r) * Math.cos(lat2 * r) * Math.cos((lng2 - lng1) * r); return (Math.atan2(y, x) / r + 360) % 360; }
const difAng = (a, b) => { const d = Math.abs(a - b) % 360; return d > 180 ? 360 - d : d; };
const dinsCaixa = (m, p) => m.lat >= p.caixa[0] && m.lat <= p.caixa[2] && m.lng >= p.caixa[1] && m.lng <= p.caixa[3];
// Polígons d'on ve l'aire quan el vent bufa des de dir (graus, d'on ve) a v km/h
function ventDelPoligon(k, dir, v) {
  const m = perK.get(k); if (!m || dir === null || dir === undefined || v === null || v < 3) return [];
  return PETRO.filter(p => { const d = distKm(m.lat, m.lng, p.lat, p.lng); if (d > 25 || dinsCaixa(m, p)) return false;
    return difAng(dir, rumbCap(m.lat, m.lng, p.lat, p.lng)) <= (d <= 12 ? 30 : 22.5); });
}
const poligonsProp = k => { const m = perK.get(k); return !!m && PETRO.some(p => distKm(m.lat, m.lng, p.lat, p.lng) <= 30); };
const poligonsVeins = k => { const m = perK.get(k); return m ? PETRO.filter(p => dinsCaixa(m, p) || distKm(m.lat, m.lng, p.lat, p.lng) <= 3) : []; };
// Vent observat: l'estació XEMA més propera amb anemòmetre (penalitza les de 2 m d'alçada)
function ventAra(k) {
  const m = perK.get(k); if (!m || !esCat(k)) return null;
  const c = E.zona.xema.filter(e => e.vent && e.vent.length).map(e => [distKm(m.lat, m.lng, e.lat, e.lng) + (e.vent_alt === 2 ? 6 : 0), e]).sort((a, b) => a[0] - b[0])[0];
  if (!c || c[0] > 35) return null;
  const e = c[1], u = e.vent[e.vent.length - 1], hora = dataUTC(u[0]);
  return { est: e, dist: distKm(m.lat, m.lng, e.lat, e.lng), hora, v: ms2kmh(u[1]), dir: u[2], r: ms2kmh(u[3]), alt: e.vent_alt, vell: Date.now() - hora > 3 * 36e5 };
}
// Condicions per tractar (orientatives): vent, pluja i temperatura
function condTractar(h, seg) {
  const motius = [];
  if (h.v > 15 || h.r > 25) motius.push('massa vent (' + nf(h.v) + ' km/h)');
  else if (h.v < 2) motius.push('vent en calma: risc d\'inversió tèrmica');
  const plou = [h].concat(seg || []).some(x => x.pp >= 40 || x.p >= 0.2);
  if (plou) motius.push('pluja prevista');
  if (h.temp > 25) motius.push('calor (' + nf(h.temp) + ' °C)');
  if (h.temp < 4) motius.push('fred (' + nf(h.temp) + ' °C)');
  if (h.hr !== null && h.hr < 40) motius.push('aire sec (' + h.hr + '%)');
  if (!motius.length) return h.v <= 11 ? ['bona', 'Bones condicions'] : ['justa', 'Acceptable: vent ' + nf(h.v) + ' km/h'];
  return motius.length === 1 && /calma|sec/.test(motius[0]) ? ['justa', 'Atenció: ' + motius[0]] : ['no', motius.join(', ')];
}
const COND = { bona: ['Bones', '#0aac23'], justa: ['Justes', '#fbb315'], no: ['No recomanable', '#dc3c3d'] };

// ================================================================== Indicadors i anells
function normalDia(k, iso, v) {
  const n = ((Z && Z.normais[k]) || {})[v]; if (!n) return null;
  const [y, m, d] = iso.split('-').map(Number), dim = new Date(y, m, 0).getDate();
  let f = (d - (dim + 1) / 2) / dim; const altre = f < 0 ? (m + 10) % 12 : m % 12; f = Math.abs(f);
  return n[m - 1] * (1 - f) + n[altre] * f;
}
function plujaNormalDia(k, iso) { const n = ((Z && Z.normais[k]) || {}).p; if (!n) return null; const [y, m] = iso.split('-').map(Number); return n[m - 1] / new Date(y, m, 0).getDate(); }
const estatDe = s => s === null || s === undefined ? 'sense' : s >= 75 ? 'be' : s >= 50 ? 'atencio' : 'alerta';
const scoreCalor = a7 => a7 === null || a7 === undefined ? null : Math.round(Math.max(0, Math.min(100, 100 - 12 * Math.max(0, Math.abs(a7) - 0.5))));
const nomPunt = g => { const L = Z.gridL[String(g).slice(1)]; const m = L ? mesProper({ lat: L[0], lng: L[1] }, MUNIS) : null; return m ? m[1].n : ''; };
// Fora de les estacions del Meteocat: temperatura i pluja dels últims 31 dies segons el model (Open-Meteo), com si fos una estació
function estacioModel(k) {
  const m = perK.get(k), v = E.prev.viu[k];
  if (v && v.pas && v.pas.length) return { cod: 'om:' + k, nome: m.n, model: true, k, lat: m.lat, lng: m.lng, dias: v.pas, sh: [], shp: [], vent: [], hr: null };
  const G = Z.grid[m.g]; if (!G) return null;
  const avui = isoLocal(new Date()), dias = G.tm.map((_, i) => [afegirDies(G.d0, i), G.tm[i], G.tx[i], G.tn[i], G.p[i], G.et0[i]]).filter(r => r[0] < avui), L = Z.gridL[m.g.slice(1)] || [m.lat, m.lng];
  return { cod: 'om:' + m.g, nome: nomPunt(m.g), model: true, punt: true, k: m.g, lat: L[0], lng: L[1], dias, sh: [], shp: [], vent: [], hr: null };
}
// lleu: només el que cal per pintar el mapa (sense llistes)
function indicadors(k, lleu) {
  const m = perK.get(k), r = { k };
  if (!m) return r;
  // Aire: estació del Ministeri més propera amb índex
  const pa = mesProper(m, Z.ica.filter(e => e.ult && e.ult[1] > 0));
  if (pa && pa[0] <= 60) {
    const [d, e] = pa, cat = e.ult[1], hora = dataUTC(e.ult[0]);
    const prox = e.prev.filter(x => x[1] > 0 && dataUTC(x[0]) > hora && dataUTC(x[0]) - hora <= 24 * 36e5);
    const pitjorPrev = prox.length ? prox.reduce((a, x) => x[1] > a[1] ? x : a) : null;
    const h24 = e.h24.filter(x => x[1] > 0).map(x => x[1]);
    r.aire = { est: e, dist: d, cat, per: e.ult[2], hora, parcial: !!e.ult[3], pitjor24: h24.length ? Math.max(...h24) : null, pitjorPrev, score: [0, 100, 85, 65, 40, 20, 5][cat] };
  }
  // Calor i pluja: estació del Meteocat a menys de 25 km (Catalunya) o, si no n'hi ha, el model
  let px = esCat(k) ? mesProper(m, E.zona.xema.filter(e => e.dias.length)) : null;
  if (px && px[0] > 25) px = null;
  if (!px) { const em = estacioModel(k); if (em && em.dias.length) px = [distKm(m.lat, m.lng, em.lat, em.lng), em]; }
  if (px) {
    const [d, e] = px, kn = e.k || k, dies = e.dias.filter(x => x[1] !== null && x[1] !== undefined);
    const an = dies.map(x => [x[0], x[1] - normalDia(kn, x[0], 'tm'), x]).filter(x => isFinite(x[1]));
    const u7 = an.slice(-7), a7 = u7.length ? u7.reduce((s, x) => s + x[1], 0) / u7.length : null;
    const sh = e.sh.length ? e.sh[e.sh.length - 1] : null, ult = dies[dies.length - 1];
    let score = scoreCalor(a7);
    if (ult && ult[2] >= 35) score = Math.min(score, 35); else if (ult && ult[2] >= 32) score = Math.min(score, 60);
    if (ult && ult[3] <= -5) score = Math.min(score, 60);
    r.calor = { est: e, dist: d, kn, an, a7, ult, ara: sh ? { t: sh[1], hora: dataUTC(sh[0]) } : null, score, model: !!e.model };
    const fi = ult ? ult[0] : null;
    if (fi) {
      const ini = afegirDies(fi, -29), d30 = e.dias.filter(x => x[0] >= ini && x[0] <= fi && x[4] !== null && x[4] !== undefined);
      let nrm = 0; for (let i = 0; i < 30; i++) nrm += plujaNormalDia(kn, afegirDies(ini, i)) || 0;
      const suma = d30.reduce((s, x) => s + x[4], 0), uc = e.dias.slice().reverse().find(x => x[4] >= 1);
      r.pluja = { suma, nrm, pct: nrm > 1 ? suma / nrm * 100 : null, ini, fi, ultPluja: uc ? uc[0] : null, est: e, model: !!e.model };
    }
  } else {
    // Resum de la graella (sense paquet de la província): anomalia de 7 dies i pluja de 30 dies
    const L = Z.gridL[m.g.slice(1)];
    if (L && L[2] !== null) r.calor = { a7: L[2], score: scoreCalor(L[2]), an: [], lleu: true, model: true };
    if (L && L[3] !== null) r.pluja = { suma: L[3], nrm: L[4], pct: L[4] > 1 ? L[3] / L[4] * 100 : null, lleu: true, model: true };
  }
  // Aigua: sequera (ACA), embassaments del seu sistema i pluja
  const seq = Z.seca[k];
  const sSeq = seq ? (SEQUERA[seq.hidro] || [0, 60])[1] : null;
  const embs = (Z.emb_muni[k] || []).map(n => E.zona.embass.find(e => e.nome === n)).filter(Boolean);
  const emb = embs.map(x => Math.min(100, x.pct / x.media * 100));
  const sEmb = emb.length ? emb.reduce((a, b) => a + b, 0) / emb.length : null;
  const sPl = r.pluja && r.pluja.pct !== null ? Math.min(100, r.pluja.pct) : null;
  const parts = [[sSeq, 0.4], [sEmb, 0.3], [sPl, 0.3]].filter(([v]) => v !== null);
  const pes = parts.reduce((a, [, w]) => a + w, 0);
  const pr = lleu ? null : mesProper(m, E.zona.rius);
  // Només amb la pluja (sense sequera ni embassaments), un mes sec és un avís, no una alerta: puntua entre 50 i 100
  const score = !pes ? null : parts.length === 1 && sSeq === null && sEmb === null ? Math.round(50 + sPl / 2) : Math.round(parts.reduce((a, [v, w]) => a + v * w, 0) / pes);
  r.aigua = { seq, sSeq, sEmb, sPl, embs, riu: pr && pr[0] <= 20 ? { dist: pr[0], r: pr[1] } : null, score, nomesPluja: parts.length === 1 && sSeq === null && sEmb === null };
  // Foc: focus de calor dels satèl·lits (sense els industrials ni els que es repeteixen)
  const ara = Date.now(), quan = x => Date.parse(x.d + 'T' + x.h.slice(0, 2) + ':' + x.h.slice(2) + ':00Z');
  if (lleu) {
    let n48 = 0, n7 = 0;
    for (const x of Z.foc_sat) { if (x.ind || x.persist || Math.abs(x.lat - m.lat) > 0.3) continue; const d = distKm(m.lat, m.lng, x.lat, x.lng); if (d <= 25) n7++; if (d <= 10 && ara - quan(x) <= 48 * 36e5) n48++; }
    r.foc = { n48, n7, prop48: { length: n48 }, prop7: { length: n7 }, score: n48 ? 25 : n7 ? 65 : 100, lleu: true };
  } else {
    const sat = Z.foc_sat.filter(x => Math.abs(x.lat - m.lat) < 0.6 && Math.abs(x.lng - m.lng) < 0.8).map(x => Object.assign({}, x, { dist: distKm(m.lat, m.lng, x.lat, x.lng) })).filter(x => x.dist <= 50);
    const reals = sat.filter(x => !x.ind && !x.persist);
    const prop48 = reals.filter(x => x.dist <= 10 && ara - quan(x) <= 48 * 36e5), prop7 = reals.filter(x => x.dist <= 25);
    r.foc = { sat, reals, prop48, prop7, industrials: sat.filter(x => x.ind || x.persist), muni: Z.foc.munis[k] || {}, bombers: Z.foc.bombers.munis[k] || {}, score: prop48.length ? 25 : prop7.length ? 65 : 100 };
  }
  // Fons (de moment, només Catalunya)
  r.nitr = Z.nitratos.zona[k]; r.aq = Z.aquifer[k]; r.press = Z.pressoes[k] || {}; r.norm = Z.normais[k] || {}; r.refugis = Z.refugis[k] || 0;
  return r;
}
// Indicadors complets dels municipis de les províncies carregades; la resta es calculen a mesura que calen (per al mapa)
function recalcular() { E.ind = {}; E.indL = {}; MUNIS.forEach(m => { if (E.provs[m.p]) E.ind[m.k] = indicadors(m.k); }); }
const indDe = k => E.ind[k] || E.indL[k] || (E.indL[k] = indicadors(k, true));
// Mínima prevista dels propers 3 dies: de la previsió (si n'hi ha) o del resum de la graella
function minimaPrev(k) {
  const ds = diesPrev(previsio(k)).slice(0, 3).filter(d => d.tn !== null);
  if (ds.length) { const d = ds.reduce((a, x) => x.tn < a.tn ? x : a); return [d.tn, d.d]; }
  const m = perK.get(k), L = m && Z.gridL[m.g.slice(1)]; return L && L[5] !== null ? [L[5], L[6]] : null;
}
function frasePluja(p) { return p === null || !isFinite(p) ? 'sense referència' : p < 50 ? 'molt per sota del normal' : p < 80 ? 'per sota del normal' : p <= 120 ? 'a prop del normal' : p <= 200 ? 'per sobre del normal' : 'molt per sobre del normal'; }
function fraseTemp(a) { if (a === null || !isFinite(a)) return 'sense dades'; return Math.abs(a) < 1 ? 'a prop del normal' : (Math.abs(a) >= 3 ? 'molt ' : '') + (a > 0 ? 'més calorós que el normal' : 'més fred que el normal'); }
// Resum de cada anell: estat, xifra i frase
function anells(k) {
  const I = indDe(k), out = [];
  const A = I.aire;
  out.push({ id: 'aire', titol: 'L\'aire que respires', curt: 'Aire', score: A ? A.score : null, color: A ? ICA[A.cat][1] : null,
    gran: A ? ICA[A.cat][0] : '—', frase: A ? 'Mesurat a ' + nomEst(A.est.nome) + ', ' + horaH(A.hora) : 'Sense dades' });
  const W = I.aigua, P = I.pluja;
  const seqTxt = W && W.seq ? (SEQUERA[W.seq.hidro] || [W.seq.hidro])[0] : '';
  out.push({ id: 'aigua', titol: 'L\'aigua de la teva zona', curt: 'Aigua', score: W ? W.score : null,
    gran: P && P.pct !== null ? nf(P.pct, 0) + '%' : seqTxt || '—', unitatGran: P && P.pct !== null ? 'de la pluja normal (30 dies)' : 'sequera',
    frase: seqTxt ? 'Sequera: ' + seqTxt.toLowerCase() : esCat(k) ? 'Sense estat de sequera' : P && P.model ? 'Estimació del model, 30 dies' : 'Pluja dels últims 30 dies' });
  const C = I.calor;
  out.push({ id: 'calor', titol: 'La temperatura', curt: 'Calor', score: C ? C.score : null,
    gran: C && C.a7 !== null ? signe(C.a7) + ' °C' : '—', unitatGran: 'respecte al normal (7 dies)', frase: C && C.ara ? 'Ara ' + nf(C.ara.t, 1) + ' °C a ' + C.est.nome : C && C.model ? 'Estimació del model meteorològic' : 'Sense dades' });
  const F = I.foc;
  out.push({ id: 'foc', titol: 'Foc a prop?', curt: 'Foc', score: F ? F.score : null,
    gran: F ? (F.prop48.length ? F.prop48.length + ' ' + pl(F.prop48.length, 'focus', 'focus') : F.prop7.length ? F.prop7.length + ' ' + pl(F.prop7.length, 'focus', 'focus') : 'Cap') : '—',
    unitatGran: F ? (F.prop48.length ? 'a menys de 10 km (48 h)' : F.prop7.length ? 'a menys de 25 km (7 dies)' : 'incendi detectat (7 dies)') : '', frase: 'Satèl·lits de la NASA' });
  out.forEach(a => { a.estat = estatDe(a.score); if (!a.color) a.color = ESTAT[a.estat][1]; });
  return out;
}
function titularDia(k) {
  const m = perK.get(k), A = anells(k), I = indDe(k);
  const motius = [];
  A.forEach(a => {
    if (a.estat === 'atencio' || a.estat === 'alerta') {
      if (a.id === 'aire') motius.push('la qualitat de l\'aire és ' + ICA[I.aire.cat][0].toLowerCase());
      if (a.id === 'aigua') motius.push(I.pluja && I.pluja.pct !== null && I.pluja.pct < 80 ? 'plou poc' : 'l\'aigua de la zona va justa');
      if (a.id === 'calor') motius.push(I.calor.a7 > 0 ? 'fa més calor del normal' : 'fa més fred del normal');
      if (a.id === 'foc') motius.push('hi ha focs detectats a prop');
    }
  });
  const pitjor = A.some(a => a.estat === 'alerta') ? 'alerta' : A.some(a => a.estat === 'atencio') ? 'atencio' : 'be';
  const nom = m.n.charAt(0).toUpperCase() + m.n.slice(1);
  let t;
  if (pitjor === 'be') t = 'Avui, l\'entorn ' + deMuni(m.n) + ' està bé.';
  else if (pitjor === 'atencio') t = 'L\'entorn ' + deMuni(m.n) + ' està bé, però ' + motius.join(' i ') + '.';
  else t = 'Compte avui ' + aMuni(m.n) + ': ' + motius.join(' i ') + '.';
  return { text: t, estat: pitjor };
}

// ================================================================== Gràfics (SVG)
const tip = () => $('#tip');
function mostrarTip(html, x, y) { const t = tip(); t.innerHTML = html; t.hidden = false; const w = t.offsetWidth, h = t.offsetHeight; t.style.left = Math.max(6, Math.min(innerWidth - w - 6, x + 12)) + 'px'; t.style.top = Math.max(6, y - h - 12) + 'px'; }
const amagarTip = () => { const t = tip(); if (t) t.hidden = true; };
function lligarTips(arrel) { arrel.querySelectorAll('[data-tip]').forEach(el => { el.addEventListener('pointermove', ev => mostrarTip(esc(el.dataset.tip), ev.clientX, ev.clientY)); el.addEventListener('pointerleave', amagarTip); }); }
function niceMax(v) { if (v <= 0) return 1; const e = Math.pow(10, Math.floor(Math.log10(v))), f = v / e; return (f <= 1 ? 1 : f <= 2 ? 2 : f <= 2.5 ? 2.5 : f <= 5 ? 5 : 10) * e; }
const fmtV = v => v === null ? '–' : nf(v, v < 10 ? 1 : 0);
function anellSVG(score, color, mida, gruix, id) {
  const r = (mida - gruix) / 2, c = 2 * Math.PI * r, f = score === null ? 0 : Math.max(0.02, score / 100);
  return '<svg class="anell" viewBox="0 0 ' + mida + ' ' + mida + '" width="' + mida + '" height="' + mida + '" aria-hidden="true">' +
    '<circle cx="' + mida / 2 + '" cy="' + mida / 2 + '" r="' + r + '" class="pista" stroke-width="' + gruix + '"/>' +
    '<circle cx="' + mida / 2 + '" cy="' + mida / 2 + '" r="' + r + '" class="prog" stroke="' + color + '" stroke-width="' + gruix + '" stroke-dasharray="' + c.toFixed(1) + '" stroke-dashoffset="' + c.toFixed(1) + '" data-fi="' + (c * (1 - f)).toFixed(1) + '" transform="rotate(-90 ' + mida / 2 + ' ' + mida / 2 + ')"' + (id ? ' id="' + id + '"' : '') + '/></svg>';
}
function animarAnells(arrel) {
  const ps = arrel.querySelectorAll('circle.prog[data-fi]');
  if (movimentReduit()) { ps.forEach(p => p.setAttribute('stroke-dashoffset', p.dataset.fi)); }
  else requestAnimationFrame(() => requestAnimationFrame(() => ps.forEach((p, i) => { p.style.transitionDelay = (i * 120) + 'ms'; p.setAttribute('stroke-dashoffset', p.dataset.fi); })));
  arrel.querySelectorAll('[data-compte]').forEach(el => {
    const fi = +el.dataset.compte; if (movimentReduit() || !isFinite(fi)) { el.textContent = isFinite(fi) ? nf(fi) : el.textContent; return; }
    const t0 = performance.now(); const pas = t => { const x = Math.min(1, (t - t0) / 1100), e = 1 - Math.pow(1 - x, 3); el.textContent = nf(Math.round(fi * e)); if (x < 1) requestAnimationFrame(pas); }; requestAnimationFrame(pas);
  });
}
function graficLinia(el, p, ini) {
  const W = 400, H = 140, L = 34, R = 12, T = 10, B = 22, n = Math.max(p.v.length, 24), iw = W - L - R, ih = H - T - B;
  const refV = p.ref ? (p.ref.h || p.ref.d) : 0, refOn = refV && p.max >= refV * 0.5, ym = niceMax(Math.max(p.max, refOn ? refV : 0) * 1.08);
  const x = i => L + i * iw / (n - 1), y = v => T + ih - v / ym * ih;
  let d = '', ll = false; p.v.forEach((v, i) => { if (v === null) { ll = false; return; } d += (ll ? 'L' : 'M') + x(i).toFixed(1) + ' ' + y(v).toFixed(1); ll = true; });
  let s = '<svg viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="' + esc(p.nom + ': últimes 72 hores, màxim ' + fmtV(p.max) + ' ' + p.un) + '">';
  [0, .5, 1].forEach(f => { const yy = T + ih - f * ih; s += '<line class="' + (f ? 'grid' : 'base') + '" x1="' + L + '" x2="' + (W - R) + '" y1="' + yy + '" y2="' + yy + '"/><text x="' + (L - 6) + '" y="' + (yy + 3.5) + '" text-anchor="end">' + esc(fmtV(ym * f)) + '</text>'; });
  for (let dd = 0; dd * 24 < n; dd++) { const xx = x(dd * 24); if (dd) s += '<line class="grid" x1="' + xx + '" x2="' + xx + '" y1="' + T + '" y2="' + (T + ih) + '"/>'; s += '<text x="' + (xx + 3) + '" y="' + (H - 6) + '">' + esc(fmtDM(afegirDies(ini, dd))) + '</text>'; }
  if (refOn) s += '<line class="ref" x1="' + L + '" x2="' + (W - R) + '" y1="' + y(refV) + '" y2="' + y(refV) + '"/><text x="' + (W - R) + '" y="' + (y(refV) - 4) + '" text-anchor="end">referència ' + refV + (p.ref.d ? ' (mitjana del dia)' : '') + '</text>';
  s += '<path class="ln" d="' + d + '"/><line class="creu" y1="' + T + '" y2="' + (T + ih) + '" visibility="hidden"/><circle class="pt" r="4" visibility="hidden"/><rect x="' + L + '" y="0" width="' + iw + '" height="' + H + '" fill="transparent"/></svg>';
  el.innerHTML = s;
  const svg = el.querySelector('svg'), cr = svg.querySelector('.creu'), pt = svg.querySelector('.pt');
  const moure = ev => { const b = svg.getBoundingClientRect(), px = (ev.clientX - b.left) * W / b.width, i = Math.max(0, Math.min(p.v.length - 1, Math.round((px - L) / iw * (n - 1)))), v = p.v[i];
    cr.setAttribute('x1', x(i)); cr.setAttribute('x2', x(i)); cr.setAttribute('visibility', 'visible');
    if (v !== null) { pt.setAttribute('cx', x(i)); pt.setAttribute('cy', y(v)); pt.setAttribute('visibility', 'visible'); } else pt.setAttribute('visibility', 'hidden');
    mostrarTip('<b>' + esc(horaDe(ini, i)) + '</b><br>' + esc(p.sig) + ': ' + (v === null ? 'sense mesura' : esc(fmtV(v)) + ' ' + esc(p.un)), ev.clientX, ev.clientY); };
  svg.addEventListener('pointermove', moure); svg.addEventListener('pointerdown', moure);
  svg.addEventListener('pointerleave', () => { cr.setAttribute('visibility', 'hidden'); pt.setAttribute('visibility', 'hidden'); amagarTip(); });
}
function minigrafic(vals, W, H, extra) {
  const v = vals.filter(x => x !== null && isFinite(x)); if (v.length < 2) return '';
  const mx = Math.max(...v, extra || 0) * 1.05 || 1, n = vals.length, x = i => 2 + i * (W - 4) / (n - 1), y = a => H - 3 - a / mx * (H - 6);
  let d = '', ll = false; vals.forEach((a, i) => { if (a === null || !isFinite(a)) { ll = false; return; } d += (ll ? 'L' : 'M') + x(i).toFixed(1) + ' ' + y(a).toFixed(1); ll = true; });
  return { d, y, x, mx };
}
function barresAnomalia(an) {
  const L0 = an.slice(-21); if (!L0.length) return '';
  const W = 400, H = 96, T = 6, B = 18, ih = H - T - B, mx = Math.max(2, ...L0.map(x => Math.abs(x[1]))) * 1.1, bw = W / L0.length, y0 = T + ih / 2;
  const c = fosc() ? { q: '#eb6263', f: '#519ced' } : { q: '#ec4647', f: '#257de0' };
  let s = '<svg viewBox="0 0 ' + W + ' ' + H + '" class="barres" role="img" aria-label="Diferència de la temperatura mitjana de cada dia respecte al normal"><line class="base" x1="0" x2="' + W + '" y1="' + y0 + '" y2="' + y0 + '"/>';
  L0.forEach((x, i) => { const v = x[1], h = Math.max(1, Math.abs(v / mx * ih / 2)), y = v >= 0 ? y0 - h : y0;
    s += '<rect x="' + (i * bw + 1.5).toFixed(1) + '" y="' + y.toFixed(1) + '" width="' + (bw - 3).toFixed(1) + '" height="' + h.toFixed(1) + '" rx="2" fill="' + (v >= 0 ? c.q : c.f) + '" data-tip="' + esc(fmtData(x[0]) + ': mitjana ' + nf(x[2][1], 1) + ' °C, ' + signe(v) + ' °C respecte al normal') + '"/>'; });
  s += '<text x="0" y="' + (H - 4) + '">' + esc(fmtDM(L0[0][0])) + '</text><text x="' + W + '" y="' + (H - 4) + '" text-anchor="end">' + esc(fmtDM(L0[L0.length - 1][0])) + '</text></svg>';
  return '<div class="graf">' + s + '<p class="llegenda-g"><span class="lg" style="background:' + c.q + '"></span>més calorós que el normal <span class="lg" style="background:' + c.f + '"></span>més fred</p></div>';
}
function franjaAire(e) {
  if (!e || !e.ult) return '';
  const base = dataUTC(e.ult[0]).getTime(), mapa = {};
  e.h24.forEach(r => { mapa[r[0]] = [r, false]; }); e.prev.forEach(r => { if (dataUTC(r[0]).getTime() > base) mapa[r[0]] = [r, true]; });
  let c = '';
  for (let i = -23; i <= 24; i++) {
    const t = new Date(base + i * 36e5), x = mapa[t.toISOString().slice(0, 19)], cat = x && x[0][1] > 0 ? ICA[x[0][1]] : null;
    c += '<i class="' + (x && x[1] ? 'prev' : '') + (i === 0 ? ' ara' : '') + '" style="background:' + (cat ? cat[1] : 'var(--suau)') + '" data-tip="' + esc(horaCurta(t) + ' · ' + (cat ? cat[0] + (x[0][2] ? ' (' + (POL_ICA[x[0][2].split(',')[0]] || x[0][2]) + ')' : '') : 'sense dada') + (x && x[1] ? ' · previsió' : '')) + '"></i>';
  }
  return '<div class="franja" role="img" aria-label="Índex de qualitat de l\'aire de les últimes 24 hores i previsió de les 24 següents">' + c + '</div><div class="franja-l"><span>fa 24 h</span><span>ara</span><span>previsió 24 h</span></div>';
}
function bala(v, ref, max, etiqueta, color) {
  return '<div class="bala" role="img" aria-label="' + esc(etiqueta) + '"><span class="b" style="width:' + Math.min(100, v / max * 100).toFixed(1) + '%' + (color ? ';background:' + color : '') + '"></span><span class="t" style="left:calc(' + Math.min(100, ref / max * 100).toFixed(1) + '% - 1px)"></span></div>';
}
// Minimapa SVG al voltant del municipi, amb la geometria de la seva província (sense dependre de Leaflet)
// radi: km al voltant del municipi (per defecte, prou per veure'n els veïns)
function bbMuni(k, radi) {
  const m = perK.get(k), g = GEO[provDe(k)], f = g && g.perK.get(k);
  const cy = f ? (f.bb[1] + f.bb[3]) / 2 : m.lat, cx = f ? (f.bb[0] + f.bb[2]) / 2 : m.lng, kx = Math.cos(cy * Math.PI / 180);
  const mida = f ? Math.max((f.bb[2] - f.bb[0]) * kx, f.bb[3] - f.bb[1]) * 111 : 6;
  const r = Math.max(radi || 0, Math.min(45, Math.max(9, mida * 1.5))) / 111;
  return [cx - r / kx, cy - r * 0.72, cx + r / kx, cy + r * 0.72];
}
function projectar(W, H, BB) {
  const kx = Math.cos((BB[1] + BB[3]) / 2 * Math.PI / 180), dx = (BB[2] - BB[0]) * kx, dy = BB[3] - BB[1], s = Math.min(W / dx, H / dy);
  const ox = (W - dx * s) / 2, oy = (H - dy * s) / 2;
  return (lng, lat) => [ox + (lng - BB[0]) * kx * s, oy + (BB[3] - lat) * s];
}
const dinsBB = (b, BB) => !(b[2] < BB[0] || b[0] > BB[2] || b[3] < BB[1] || b[1] > BB[3]);
function minimapa(W, H, opts) {
  const o = opts || {}, k = o.k || E.muni, g = GEO[provDe(k)], BB = o.bb || bbMuni(k, o.radi), P = projectar(W, H, BB);
  let s = '<svg class="minimapa" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="' + esc(o.etiqueta || 'Mapa de la zona') + '">';
  if (g) g.feats.forEach(f => { if (!dinsBB(f.bb, BB)) return;
    const d = f.pols.map(p => p.map(a => 'M' + a.map(([x, y]) => P(x, y).map(v => v.toFixed(1)).join(' ')).join('L') + 'Z').join('')).join('');
    s += '<path d="' + d + '" class="mm' + (f.k === o.k ? ' sel' : '') + '"' + (o.color && o.color(f.k) ? ' style="fill:' + o.color(f.k) + '"' : '') + (o.tip ? ' data-tip="' + esc(o.tip(f.k)) + '" data-k="' + f.k + '"' : '') + '/>'; });
  else { const m = perK.get(k); if (m) { const [x, y] = P(m.lng, m.lat); s += '<circle cx="' + x.toFixed(1) + '" cy="' + y.toFixed(1) + '" r="6" class="mm sel"/>'; } }
  (o.punts || []).forEach(p => { if (p.lng < BB[0] || p.lng > BB[2] || p.lat < BB[1] || p.lat > BB[3]) return; const [x, y] = P(p.lng, p.lat); s += '<circle cx="' + x.toFixed(1) + '" cy="' + y.toFixed(1) + '" r="' + (p.r || 4) + '" class="' + (p.cls || '') + '"' + (p.tip ? ' data-tip="' + esc(p.tip) + '"' : '') + '/>'; });
  return s + '</svg>';
}
