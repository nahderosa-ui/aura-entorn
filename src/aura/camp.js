// ================================================================== Al camp: el teu cultiu, tauler, tractar, plagues i malalties, reg
// Referències: FAO-56 (Allen et al. 1998: coeficients de cultiu Kc, profunditat d'arrels, fracció p i aigua útil del sòl),
// taula de Mills revisada (MacHardy i Gadoury, 1989), criteris Hutton (míldiu de la patata), índex de Gubler i Thomas (oïdi de la vinya),
// temperatures mínimes de germinació (Harrington) i guies de gestió integrada de plagues del Ministeri d'Agricultura.

// ------------------------------------------------------------------ Cultius (reg) i el seu grup de plagues
// kc: coeficient de cultiu per mesos (gener→desembre), adaptat de la FAO-56 al calendari mediterrani; zr: arrels que regues (m); p: fracció de l'aigua útil que es pot gastar sense estrès
const CULT = [
  { id: 'olivera', n: 'Olivera', g: 'olivera', t: 'arbre', kc: [.55, .55, .65, .65, .70, .70, .70, .70, .70, .70, .65, .55], zr: 1, p: .65, marc: 42,
    crit: "La floració (maig) i l'engreix de l'oliva (setembre i octubre). A l'estiu, mentre s'endureix el pinyol, aguanta una mica de set: és el moment d'estalviar aigua si en falta." },
  { id: 'vinya', n: 'Vinya', g: 'vinya', t: 'arbre', kc: [0, 0, .15, .30, .50, .70, .70, .65, .45, .35, 0, 0], zr: 1, p: .45, marc: 3,
    crit: "De la brotada a la floració necessita aigua; del verol a la verema, una mica de set millora el raïm. En repòs (de novembre a febrer) no cal regar." },
  { id: 'ametller', n: 'Ametller', g: 'fruiters', t: 'arbre', kc: [0, .30, .40, .55, .75, .90, .90, .90, .75, .65, .45, 0], zr: 1, p: .40, marc: 35,
    crit: "De la floració fins que s'obre la pellofa (juliol i agost). Després de collir, un reg moderat ajuda a formar les flors de l'any vinent." },
  { id: 'avellaner', n: 'Avellaner', g: 'avellaner', t: 'arbre', kc: [0, 0, .40, .55, .75, .95, 1, 1, .85, .65, 0, 0], zr: .8, p: .50, marc: 24, aprox: true,
    crit: "De juny a agost, quan l'avellana s'omple. És dels fruiters que pateixen més la sequera." },
  { id: 'pinyol', n: 'Presseguer, cirerer i altres de pinyol', g: 'fruiters', t: 'arbre', kc: [0, 0, .45, .60, .80, .90, .90, .90, .75, .65, 0, 0], zr: .8, p: .50, marc: 20,
    crit: "Les últimes setmanes abans de collir, quan el fruit engreixa." },
  { id: 'pomera', n: 'Pomera i perera', g: 'pomera', t: 'arbre', kc: [0, 0, .45, .60, .80, .95, .95, .95, .85, .70, 0, 0], zr: .8, p: .50, marc: 12,
    crit: "De la floració a la collita, sobretot quan el fruit creix." },
  { id: 'citrics', n: 'Cítrics', g: 'citrics', t: 'arbre', kc: [.70, .70, .70, .65, .65, .65, .65, .65, .65, .70, .70, .70], zr: .8, p: .50, marc: 20,
    crit: "La floració i el quallat (d'abril a juny): amb set, cauen les flors i els fruits petits." },
  { id: 'hort', n: 'Hort variat', g: 'horta', t: 'hort', kc: [.70, .70, .75, .80, .90, 1, 1.05, 1.05, .95, .85, .75, .70], zr: .4, p: .40,
    crit: "El planter acabat de trasplantar i les verdures de fulla: no deixis que la terra s'assequi." },
  { id: 'tomaquet', n: 'Tomaquera', g: 'horta', t: 'hort', kc: [0, 0, 0, .60, .70, .95, 1.15, 1.15, .85, .70, 0, 0], zr: .6, p: .40,
    crit: "De la floració a la collita. Regar a cops (molt i després res) fa esquerdar els tomàquets i en podreix la base." },
  { id: 'pebrot', n: 'Pebrot i albergínia', g: 'horta', t: 'hort', kc: [0, 0, 0, .60, .65, .85, 1.05, 1.05, .90, .75, 0, 0], zr: .5, p: .30,
    crit: "La floració i el quallat: amb set, les flors cauen." },
  { id: 'carbasso', n: 'Carbassó, cogombre i meló', g: 'horta', t: 'hort', kc: [0, 0, 0, .50, .60, .85, .95, .95, .75, 0, 0, 0], zr: .6, p: .50,
    crit: "La floració i l'engreix del fruit. Rega a peu de planta: les fulles mullades afavoreixen l'oïdi." },
  { id: 'mongeta', n: 'Mongeta', g: 'horta', t: 'hort', kc: [0, 0, 0, .50, .60, .90, 1.05, 1.05, .90, 0, 0, 0], zr: .5, p: .45,
    crit: "La floració i quan es formen les tavelles." },
  { id: 'enciam', n: 'Enciam i verdures de fulla', g: 'horta', t: 'hort', kc: Array(12).fill(.85), zr: .3, p: .30,
    crit: "Tot el cicle: amb poca aigua es tornen amargants i s'espiguen." },
  { id: 'patata', n: 'Patata', g: 'horta', t: 'hort', kc: [0, .50, .50, .75, 1.10, 1.15, .75, 0, 0, 0, 0, 0], zr: .4, p: .35,
    crit: "Quan es formen els tubercles, després de la floració." },
  { id: 'ceba', n: 'Ceba i all', g: 'horta', t: 'hort', kc: [.70, .70, .85, 1, 1.05, .90, .75, 0, 0, .70, .70, .70], zr: .3, p: .30,
    crit: "Quan el bulb engreixa. Deixa de regar unes setmanes abans de collir perquè es conservi." },
  { id: 'cereal', n: 'Blat i ordi', g: 'cereals', t: 'extensiu', kc: [.70, .75, .95, 1.15, 1.10, .40, 0, 0, 0, 0, .40, .60], zr: 1, p: .55,
    crit: "De l'encanyat a l'espigat (de març a maig)." },
  { id: 'panis', n: 'Panís (blat de moro)', g: 'cereals', t: 'extensiu', kc: [0, 0, 0, .30, .35, .80, 1.20, 1.20, .70, 0, 0, 0], zr: 1, p: .55,
    crit: "La floració (juliol): uns quants dies de set poden fer perdre molta collita." },
  { id: 'gespa', n: 'Gespa', g: 'jardi', t: 'jardi', kc: Array(12).fill(.90), zr: .25, p: .40,
    crit: "L'estiu. Rega de matinada, poques vegades i a fons: així les arrels baixen més." },
  { id: 'jardi', n: 'Arbres i arbustos de jardí', g: 'jardi', t: 'jardi', kc: Array(12).fill(.50), zr: .6, p: .50,
    crit: "Els dos primers estius després de plantar; després, les plantes mediterrànies aguanten força la sequera." },
  { id: 'testos', n: 'Testos i jardineres', g: 'jardi', t: 'test', kc: Array(12).fill(.90), zr: .2, p: .50,
    crit: "L'estiu: un test petit i fosc al sol es pot assecar en un sol dia." }];
const GRUPS_CULT = [['Arbres i vinya', 'arbre'], ['Hort', 'hort'], ['Extensius', 'extensiu'], ['Jardí i terrassa', 'jardi', 'test']];
// Aigua útil per metre de sòl (FAO-56, taula 19: mitjana de cada textura) i velocitat d'infiltració orientativa
const SOLS = {
  franc: { n: 'Franc (mitjà)', taw: 150, inf: '10–20', bola: "Amb la terra humida fas una bola que s'esmicola en pressionar-la.", rec: "És el sòl que guarda millor l'aigua sense entollar-se. Rega a fons i espaiat." },
  sorrenc: { n: 'Sorrenc (lleuger)', taw: 80, inf: 'més de 30', bola: "La terra humida no fa bola: s'escorre entre els dits.", rec: "L'aigua hi passa de pressa i se'n va avall: rega menys quantitat i més sovint. L'adob també es renta." },
  argilos: { n: 'Argilós (pesat)', taw: 160, inf: '1–5', bola: "Amb la terra humida fas un cordó llarg, llis i enganxós.", rec: "Guarda molta aigua però l'absorbeix a poc a poc: rega lentament (o en dues tandes) perquè no s'entolli, i no hi entris amb màquines si és xop." },
  nosap: { n: 'No ho sé', taw: 150, inf: '10–20', bola: '', rec: "Aura ho calcula com si fos franc, el més habitual. Fes la prova de la bola per saber-ho." } };
const REGS = { degoteig: { n: 'Degoteig', ef: .90 }, aspersio: { n: 'Aspersió o microaspersió', ef: .75 }, manta: { n: 'A manta (per inundació)', ef: .60 }, ma: { n: 'Mànega o regadora', ef: .80 }, seca: { n: 'Secà (no rego)', ef: 1 } };
// Temperatura mínima de la terra per germinar i interval bo (Harrington, Universitat de Califòrnia); gel: no aguanta les glaçades
const SEMBRA = [['Enciam', 2, 4, 27], ['Espinac', 2, 7, 24], ['Ceba', 2, 10, 35], ['Pèsol', 4, 4, 24], ['Fava', 4, 5, 20], ['Pastanaga', 4, 7, 29], ['Rave', 4, 7, 32], ['Col i bròquil', 4, 7, 35], ['Bleda', 4, 10, 29],
  ['Tomàquet', 10, 16, 29, 1], ['Blat de moro', 10, 16, 35, 1], ['Mongeta', 16, 16, 29, 1], ['Pebrot', 16, 18, 35, 1], ['Albergínia', 16, 24, 32, 1], ['Cogombre', 16, 16, 35, 1], ['Carbassó', 16, 21, 35, 1], ['Meló i síndria', 16, 21, 35, 1]];

// ------------------------------------------------------------------ El teu camp (es guarda al navegador)
const CLAU_CAMP = 'aura.camp';
function perfilCamp() {
  let p = {}; try { p = JSON.parse(lerLS(CLAU_CAMP) || '{}') || {}; } catch (e) { p = {}; }
  return { cultiu: CULT.some(c => c.id === p.cultiu) ? p.cultiu : '', sol: SOLS[p.sol] ? p.sol : 'nosap', reg: REGS[p.reg] ? p.reg : 'degoteig', escala: p.escala === 'finca' ? 'finca' : 'casa', marc: Math.max(0, Math.min(400, +p.marc || 0)) };
}
const desarPerfil = p => gravarLS(CLAU_CAMP, JSON.stringify(p));
const cultDe = pf => CULT.find(c => c.id === pf.cultiu) || null;
const tmD = d => (d.tx + d.tn) / 2;
const sumA = a => a.reduce((s, v) => s + (v || 0), 0);
const pluEf = p => (p || 0) >= 2 ? .8 * p : 0;
const kcDe = (c, iso) => c ? c.kc[+iso.slice(5, 7) - 1] : 1;
const l2 = v => nf(v, v < 10 ? 1 : 0);

// Dies passats (fins a 31): [data, pluja, ET0]. A Catalunya, l'estació del Meteocat més propera (a menys de 30 km); si no, el model
function diesPassats(k) {
  const m = perK.get(k); if (!m) return { font: '', dies: [] };
  const c = (Z.xema || []).filter(e => !e.lleu && e.dias && e.dias.some(x => x[5] !== null && x[5] !== undefined)).map(e => [distKm(m.lat, m.lng, e.lat, e.lng), e]).filter(([d]) => d <= 30).sort((a, b) => a[0] - b[0])[0];
  if (c) { const ds = c[1].dias.filter(x => x[4] !== null && x[4] !== undefined && x[5] !== null && x[5] !== undefined).slice(-30);
    if (ds.length >= 10) return { font: 'xema', est: c[1], dist: c[0], dies: ds.map(x => [x[0], x[4], x[5]]) }; }
  const P = previsio(k);
  if (P && P.pas) return { font: 'om', dies: P.pas.map(x => [x[0], x[4], x[5]]).filter(x => x[1] !== null && x[2] !== null).slice(-30) };
  const G = Z.grid[m.g]; if (!G) return { font: '', dies: [] };
  const avui = isoLocal(new Date()), out = [];
  G.p.forEach((p, i) => { const d = afegirDies(G.d0, i); if (d < avui && p !== null && G.et0[i] !== null) out.push([d, p, G.et0[i]]); });
  return { font: 'om', dies: out.slice(-30) };
}

// Quanta aigua necessita el teu cultiu els propers 7 dies (FAO-56: ETc = ET0 × Kc) i com repartir-la
function necessitatAigua(k, pf) {
  const ds = diesPrev(previsio(k)).slice(0, 7); if (!ds.length) return null;
  const c = cultDe(pf), sol = SOLS[pf.sol] || SOLS.nosap, R = REGS[pf.reg] || REGS.degoteig;
  const kcs = ds.map(d => kcDe(c, d.d)), etc = ds.map((d, i) => (d.et0 || 0) * kcs[i]), pef = ds.map(d => pluEf(d.p));
  const sEtc = sumA(etc), sP = sumA(pef), net = Math.max(0, sEtc - sP), diari = sEtc / ds.length;
  const taw = sol.taw * (c ? c.zr : .3), raw = (c ? c.p : .5) * taw;
  let n = net > 0.5 ? Math.max(1, Math.ceil(net / Math.max(raw, 1))) : 0;
  if (n && pf.reg === 'degoteig') n = Math.max(n, diari > 3 ? 7 : diari > 1.5 ? 3 : 2);
  if (n && pf.reg === 'ma' && c && c.t === 'hort') n = Math.max(n, diari > 3 ? 4 : 2);
  const brut = pf.reg === 'seca' ? 0 : net / R.ef, perReg = n ? brut / n : 0, cada = n ? Math.max(1, Math.round(7 / n)) : 0;
  return { c, sol, R, ds, kcs, etc, pef, sEtc, sP, net, brut, n, perReg, cada, diari, taw, raw, kcAra: kcs[0] };
}
// Aigua que queda al sòl si no regues: balanç diari dels últims 30 dies i els propers 7 (comença a mitges; la pluja forta l'omple)
function reservaSol(k, pf) {
  const c = cultDe(pf), sol = SOLS[pf.sol] || SOLS.nosap, taw = sol.taw * (c ? c.zr : .3), B = diesPassats(k), fut = diesPrev(previsio(k)).slice(0, 7);
  if (B.dies.length < 10) return null;
  let dr = taw / 2; const out = [];
  const pas = (d, p, e, futur) => { dr = Math.max(0, Math.min(taw, dr - pluEf(p) + Math.max(.25, kcDe(c, d)) * (e || 0))); out.push({ d, pct: 100 * (1 - dr / taw), p: p || 0, e: e || 0, futur }); };
  B.dies.forEach(([d, p, e]) => pas(d, p, e, false));
  const ara = out[out.length - 1].pct;
  fut.forEach(x => pas(x.d, x.p, x.et0, true));
  return { serie: out, ara, fi: out[out.length - 1].pct, taw, B };
}
const nivReserva = v => v >= 60 ? ['Humit', 'be', "El sòl té aigua de sobres per als propers dies."] : v >= 35 ? ['A mitges', 'atencio', "Encara hi ha aigua, però les plantes de rel curta ja poden patir."] : ['Sec', 'alerta', "Queda poca aigua a l'abast de les arrels: les plantes comencen a patir set."];
const nivET0 = v => v < 1 ? ['Molt baixa', "Les plantes gairebé no gasten aigua: és època de regar molt poc."] : v < 2.5 ? ['Baixa', "Les plantes gasten poca aigua: rega poc i espaiat."] : v < 4 ? ['Moderada', "Les plantes gasten aigua a un ritme normal de primavera o tardor."] : v < 6 ? ['Alta', "Les plantes gasten molta aigua: rega més sovint i a primera hora."] : ['Molt alta', "Les plantes en gasten moltíssima: si els falta, pateixen en poques hores."];
const freqTest = v => v < 1 ? 'cada 7 a 10 dies' : v < 2.5 ? 'cada 4 a 6 dies' : v < 4 ? 'cada 2 o 3 dies' : v < 6 ? 'cada dia o cada dos dies' : 'cada dia, al vespre (els petits, potser dos cops)';

// Temperatura de la terra (a 6 cm, model) per als propers 3 dies; si no n'hi ha, la de l'aire
function tempSembra(k) {
  const P = previsio(k), hs = horesPrev(P, 72).filter(h => h.ts !== null && h.ts !== undefined);
  if (hs.length >= 24) return { v: sumA(hs.map(h => h.ts)) / hs.length, min: Math.min(...hs.map(h => h.ts)), sol: true };
  const ds = diesPrev(P).slice(0, 3).filter(d => d.tx !== null && d.tn !== null); if (!ds.length) return null;
  return { v: sumA(ds.map(tmD)) / ds.length, min: Math.min(...ds.map(d => d.tn)), sol: false };
}
function estatSembra(T, tn7) {
  return SEMBRA.map(([n, min, a, b, gel]) => {
    let e = T.v < min ? 'no' : T.v < a ? 'lent' : T.v > b ? 'calor' : 'be';
    if (gel && e === 'lent') e = 'no';
    if (gel && e !== 'no' && tn7 !== null && tn7 < 8) e = 'gel';
    return { n, min, a, b, e };
  });
}

// ------------------------------------------------------------------ Hores humides i models de risc de malalties
const humida = h => (h.p || 0) >= 0.1 || (h.hr || 0) >= 90;
function periodesHumits(hs) {
  const out = []; let c = null;
  hs.forEach(h => { if (humida(h)) { if (!c) c = { ini: h.t, n: 0, ts: [] }; c.n++; c.ts.push(h.temp); } else if (c) { out.push(c); c = null; } });
  if (c) out.push(c);
  out.forEach(p => { p.tm = sumA(p.ts) / p.ts.length; p.d = isoLocal(p.ini); });
  return out;
}
function horesPerDia(hs) { const m = {}; hs.forEach(h => { const d = isoLocal(h.t); (m[d] = m[d] || []).push(h); }); return m; }
// Taula de Mills revisada (MacHardy i Gadoury): hores de fulla mullada que necessita el motejat segons la temperatura
function horesMills(T) { if (T < 1 || T > 27) return Infinity; let h = 41; for (const [a, b] of [[1, 41], [2, 35], [3, 30], [4, 28], [5, 21], [6, 18], [7, 15], [8, 13], [9, 12], [10, 11], [11, 9], [12, 8], [14, 7], [16, 6], [25, 8], [26, 11]]) if (T >= a) h = b; return h; }
const quan = d => nomDia(d);
const dePluja = d => (nomDia(d.d) === 'avui' ? 'avui' : nomDia(d.d)) + ' (' + nf(d.p) + ' l/m², ' + nf(tmD(d)) + ' °C de mitjana)';
// Risc per pluja i temperatura: amb previsió hora a hora mira les hores de fulla mullada; si no, la pluja diària
function riscMullat(ds, hs, a, b, hmin, pAlt) {
  const per = periodesHumits(hs).find(p => p.n >= hmin && p.tm >= a && p.tm <= b);
  if (per) return ['alt', 'Fulla mullada unes ' + per.n + ' hores ' + quan(per.d) + ' amb ' + nf(per.tm) + ' °C: condicions d\'infecció.', per.d];
  const d = ds.find(x => (x.p || 0) >= 2 && tmD(x) >= a && tmD(x) <= b);
  return d ? [(d.p >= (pAlt || 5) ? 'alt' : 'mitja'), 'Pluja prevista ' + dePluja(d) + ': condicions d\'infecció.', d.d] : ['baix', 'No es preveu pluja amb temperatures d\'infecció en 7 dies.'];
}
const diesTemp = (ds, a, b) => ds.filter(x => tmD(x) >= a && tmD(x) <= b);
const RISC = {
  repilo: (ds, hs) => riscMullat(ds, hs, 8, 24, 10, 5),
  antracnosi: (ds, hs) => riscMullat(ds, hs, 15, 25, 12, 5),
  motejat: (ds, hs) => { const per = periodesHumits(hs).find(p => p.n >= horesMills(p.tm)); if (per) return ['alt', 'Fulla mullada ' + per.n + ' hores ' + quan(per.d) + ' a ' + nf(per.tm) + ' °C: segons la taula de Mills n\'hi ha prou per infectar.', per.d];
    return riscMullat(ds, [], 6, 24, 99, 5); },
  mildiuVinya: ds => { for (let i = 0; i < ds.length; i++) { const p2 = (ds[i].p || 0) + ((ds[i + 1] || {}).p || 0); if (p2 >= 10 && tmD(ds[i]) >= 10) return ['alt', 'Es compleix la regla dels tres deus ' + quan(ds[i].d) + ': ' + nf(p2) + ' l/m² en dos dies i ' + nf(tmD(ds[i])) + ' °C de mitjana. Si els brots fan més de 10 cm, hi pot haver infecció.', ds[i].d]; }
    return ['baix', 'No es compleix la regla dels tres deus en 7 dies.']; },
  oidiVinya: (ds, hs) => { const H = horesPerDia(hs), fav = Object.entries(H).filter(([, h]) => h.length >= 18 && h.filter(x => x.temp >= 21 && x.temp <= 30).length >= 6).map(([d]) => d);
    if (Object.keys(H).filter(d => H[d].length >= 18).length >= 2) return fav.length >= 2 ? ['alt', fav.length + ' dies seguits amb 6 hores o més entre 21 i 30 °C (índex de Gubler i Thomas): l\'oïdi creix de pressa.', fav[0]] : fav.length ? ['mitja', 'Un dia amb 6 hores o més entre 21 i 30 °C.', fav[0]] : ['baix', 'Hores poc favorables a l\'oïdi els propers dies.'];
    const n = diesTemp(ds, 20, 27).length; return n >= 3 ? ['mitja', n + ' dies amb temperatures suaus que afavoreixen l\'oïdi.'] : ['baix', 'Pocs dies amb temperatures favorables.']; },
  botritis: (ds, hs) => { const H = horesPerDia(hs), d = Object.keys(H).find(x => H[x].filter(h => h.hr >= 90 && h.temp >= 15 && h.temp <= 25).length >= 10);
    if (d) return ['alt', 'Humitat de més del 90% i entre 15 i 25 °C durant moltes hores ' + quan(d) + '.', d];
    const x = ds.find(y => (y.p || 0) >= 2 && tmD(y) >= 15 && tmD(y) <= 25); return x ? ['mitja', 'Pluja i temperatures suaus ' + quan(x.d) + '.', x.d] : ['baix', 'Sense condicions favorables en 7 dies.']; },
  mildiuTomata: (ds, hs) => { const H = horesPerDia(hs), dies = Object.keys(H).filter(d => H[d].length >= 18).sort(), ok = dies.map(d => Math.min(...H[d].map(h => h.temp)) >= 10 && H[d].filter(h => h.hr >= 90).length >= 6);
    for (let i = 0; i + 1 < ok.length; i++) if (ok[i] && ok[i + 1]) return ['alt', 'Període Hutton ' + quan(dies[i]) + ' i ' + quan(dies[i + 1]) + ': dos dies amb mínimes de 10 °C o més i 6 hores o més d\'humitat del 90%.', dies[i]];
    const d = ds.find((x, i) => x.tn >= 10 && (x.p || 0) >= 1 && ds[i + 1] && ds[i + 1].tn >= 10); return d ? ['mitja', 'Nits suaus i pluja ' + quan(d.d) + '.', d.d] : ['baix', 'Sense condicions favorables en 7 dies.']; },
  tavelRoser: (ds, hs) => riscMullat(ds, hs, 18, 24, 7, 5),
  mildiuEnciam: (ds, hs) => riscMullat(ds, hs, 8, 20, 8, 5),
  lepra: (ds, hs) => riscMullat(ds, hs, 7, 20, 10, 5),
  pluja: (min, txt) => ds => { const d = ds.find(x => (x.p || 0) >= min); return d ? ['mitja', 'Pluja prevista ' + quan(d.d) + ' (' + nf(d.p) + ' l/m²): ' + txt, d.d] : ['baix', 'Sense pluges importants en 7 dies.']; },
  temps: (a, b, n, txt) => ds => { const x = diesTemp(ds, a, b); return x.length >= n ? ['mitja', x.length + ' dies entre ' + a + ' i ' + b + ' °C de mitjana: ' + txt, x[0].d] : ['baix', 'Pocs dies favorables en la setmana.']; },
  calorSeca: ds => { const n = ds.filter(x => x.tx >= 30 && (x.p || 0) < 1).length; return n >= 3 ? ['mitja', n + ' dies calorosos i secs: afavoreixen els àcars.'] : ['baix', 'Pocs dies calorosos i secs.']; },
  gelada: ds => { const d = ds.find(x => x.tn !== null && x.tn <= 0); if (d) return ['alt', 'Glaçada ' + quan(d.d) + ' (' + nf(d.tn, 1) + ' °C).', d.d]; const g = ds.find(x => x.tn !== null && x.tn <= 2); return g ? ['mitja', 'Mínimes de ' + nf(g.tn, 1) + ' °C ' + quan(g.d) + ': possible gebrada a les zones baixes.', g.d] : ['baix', 'Sense risc de glaçada en 7 dies.']; },
  calor: ds => { const d = ds.find(x => x.tx >= 35); if (d) return ['alt', 'Fins a ' + nf(d.tx) + ' °C ' + quan(d.d) + '.', d.d]; const g = ds.find(x => x.tx >= 32); return g ? ['mitja', 'Fins a ' + nf(g.tx) + ' °C ' + quan(g.d) + '.', g.d] : ['baix', 'Sense calor extrema en 7 dies.']; },
  carpocapsa: (ds, hs) => { const v = hs.filter(h => h.t.getHours() === 21); if (v.length) { const c = v.find(h => h.temp >= 15); return c ? ['mitja', 'Vespre a ' + nf(c.temp) + ' °C ' + quan(isoLocal(c.t)) + ': per sobre de 15 °C les papallones volen i ponen.', isoLocal(c.t)] : ['baix', 'Vespres de menys de 15 °C: poc vol.']; }
    const d = ds.find(x => x.tn >= 13); return d ? ['mitja', 'Vespres suaus ' + quan(d.d) + ': temps de vol i posta.', d.d] : ['baix', 'Vespres freds: poc vol.']; },
  moscaOliva: ds => { const n = ds.filter(x => x.tx >= 20 && x.tx <= 32).length, c = ds.filter(x => x.tx >= 35).length;
    return c >= 3 ? ['baix', c + ' dies de més de 35 °C: la calor forta frena la mosca.'] : n >= 4 ? ['mitja', n + ' dies amb màximes entre 20 i 32 °C: temperatures bones per a la mosca. Vigila les trampes.'] : ['baix', 'Temperatures poc favorables aquesta setmana.']; },
  tuberculosi: ds => { const d = ds.find(x => x.tn !== null && x.tn <= 0); return d ? ['mitja', 'Glaçada prevista ' + quan(d.d) + ': les ferides que deixa poden obrir pas a la tuberculosi.', d.d] : null; },
  focBacteria: ds => { const d = ds.find(x => x.tx >= 24 && (x.p || 0) >= 1); return d ? ['alt', 'Calor i pluja ' + quan(d.d) + ': condicions favorables si hi ha flors obertes.', d.d] : ['baix', 'Sense dies calorosos amb pluja en 7 dies.']; },
  gespa: ds => { const n = ds.filter(x => x.tn >= 20).length; return n >= 2 ? ['mitja', n + ' nits de més de 20 °C: no reguis al vespre.'] : ['baix', 'Nits fresques.']; },
  podaFusta: ds => { const d = ds.find(x => (x.p || 0) >= 1); return d ? ['mitja', 'Pluja prevista ' + quan(d.d) + ': evita podar just abans.', d.d] : ['baix', 'Setmana seca: bons dies per podar.']; },
  hivern: ds => ['info', ds.filter(x => (x.p || 0) < 1 && x.r < 30).length + ' dels propers ' + ds.length + ' dies seran secs i sense ratxes fortes.'] };

// ------------------------------------------------------------------ Plagues i malalties (c: grups de cultiu; obl: control oficial)
const GRUPS = [['', 'Tots'], ['olivera', 'Olivera'], ['vinya', 'Vinya'], ['fruiters', 'Ametller i fruiters de pinyol'], ['avellaner', 'Avellaner'], ['pomera', 'Pomera i perera'], ['citrics', 'Cítrics'], ['cereals', 'Cereals'], ['horta', 'Hort'], ['jardi', 'Jardí i casa']];
const TIPUS_P = { fong: 'Fong', bacteri: 'Bacteri', insecte: 'Insecte', acar: 'Àcar', fitoplasma: 'Fitoplasma', mollusc: 'Mol·lusc', clima: 'Temps' };
const PLAGUES = [
  // Olivera
  { id: 'repilo', c: ['olivera'], n: 'Ull de gall (repilo)', s: 'Venturia oleaginea', tp: 'fong', m: [10, 11, 12, 1, 2, 3, 4, 5], r: RISC.repilo,
    q: "Taques rodones a les fulles i caiguda de fulla.", sim: "Taques rodones de color marró fosc, a vegades amb un anell groguenc, a l'anvers de les fulles. Les fulles cauen i, si n'hi ha moltes, l'arbre es despulla i fa menys olives.",
    fav: "Fulla mullada (pluja, rosada o boira) durant hores amb temperatures entre 8 i 24 °C; l'òptim és cap als 15 °C. Sobretot a la tardor i la primavera, a la part baixa i ombrívola de l'arbre.",
    fer: ["Poda per airejar la copa: s'asseca abans i infecta menys.", "No et passis amb l'adob nitrogenat.", "Mira les fulles de la part baixa de l'arbre, on comença."], tr: "Els tractaments són preventius: abans de les pluges de tardor i, si cal, de primavera, amb productes autoritzats (per exemple, a base de coure)." },
  { id: 'moscaoliva', c: ['olivera'], n: "Mosca de l'oliva", s: 'Bactrocera oleae', tp: 'insecte', m: [6, 7, 8, 9, 10, 11], r: RISC.moscaOliva,
    q: "Pica l'oliva i la larva la buida.", sim: "Picades petites a la pell de l'oliva; dins, la larva fa galeries. L'oliva cau abans d'hora o fa un oli més àcid.",
    fav: "Estius suaus i tardors càlides. La calor forta (més de 33–35 °C) i l'aire molt sec la frenen.",
    fer: ["Penja trampes (mosqueres amb atraient) per saber quan comença a picar.", "Cull a temps i no deixis olives a terra ni a l'arbre després de la collita."], tr: "Quan les trampes o els avisos oficials diuen que comença la picada. Hi ha la captura massiva amb trampes i els tractaments amb esquer, que no cal aplicar a tot l'arbre." },
  { id: 'antracnosi', c: ['olivera'], n: 'Antracnosi (oliva sabonosa)', s: 'Colletotrichum spp.', tp: 'fong', m: [9, 10, 11, 12], r: RISC.antracnosi,
    q: "Podreix l'oliva quan madura.", sim: "Les olives es tornen toves i marrons, amb taques ataronjades; cauen o fan un oli molt àcid.",
    fav: "Pluges de tardor amb temperatures suaus (15–25 °C) quan l'oliva madura.", fer: ["Cull a temps: com més tard, més risc.", "Treu les olives momificades i les branques seques, on passa l'hivern."],
    tr: "Preventius abans de les pluges de tardor, amb productes autoritzats (per exemple, a base de coure)." },
  { id: 'tuberculosi', c: ['olivera'], n: 'Tuberculosi', s: 'Pseudomonas savastanoi', tp: 'bacteri', m: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12], r: RISC.tuberculosi,
    q: "Berrugues a les branques.", sim: "Bonys o berrugues als branquillons i les branques; les branques afectades s'assequen.",
    fav: "Entra per les ferides de la calamarsa, les glaçades, la poda o la collita amb vara.", fer: ["Poda i cull en dies secs.", "Treu i retira les branques amb berrugues.", "Desinfecta les eines quan passis d'un arbre malalt a un de sa."],
    tr: "Després d'una glaçada, una calamarsada o la collita, un tractament amb coure protegeix les ferides." },
  { id: 'prays', c: ['olivera'], n: "Arna de l'olivera (prays)", s: 'Prays oleae', tp: 'insecte', m: [3, 4, 5, 9, 10],
    q: "Les erugues mengen fulles, flors i el pinyol de l'oliva.", sim: "Fa tres generacions: a l'hivern mina les fulles, a la primavera es menja les flors i a l'estiu entra a l'oliva, que cau a final d'estiu.",
    fav: "Primaveres suaus; la calor forta de l'estiu mata molts ous.", fer: ["Trampes de feromona per seguir el vol.", "Compta les flors afectades per decidir si cal fer res."],
    tr: "Contra la generació de la flor, quan comença la floració; el Bacillus thuringiensis (biològic) hi funciona bé." },
  { id: 'xylella', c: ['olivera', 'fruiters', 'vinya', 'citrics', 'jardi'], n: 'Xylella fastidiosa', s: 'Xylella fastidiosa', tp: 'bacteri', m: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12], obl: true,
    q: "Bacteri de quarantena que asseca branques i plantes senceres.", sim: "Fulles que s'assequen des de la punta o la vora, branques que es moren de cop. A l'ametller fa la cremor de la fulla; a la vinya, la malaltia de Pierce.",
    fav: "La transmeten insectes que xuclen la saba (com l'escumadora, Philaenus spumarius). És present a les Illes Balears i a part de la província d'Alacant.",
    fer: ["Compra planta amb passaport fitosanitari i no portis plantes ni esqueixos de zones afectades.", "Controla les herbes del marge on viuen els insectes que la transmeten."],
    tr: "No té cura. Si la sospites, avisa el servei de sanitat vegetal de la teva comunitat: és una plaga de quarantena." },
  // Vinya
  { id: 'mildiuvinya', c: ['vinya'], n: 'Míldiu', s: 'Plasmopara viticola', tp: 'fong', m: [4, 5, 6, 7], r: RISC.mildiuVinya,
    q: "Taques d'oli a les fulles i floridura blanca al revers.", sim: "Taques groguenques i translúcides (com d'oli) a l'anvers de la fulla i floridura blanca al revers. Els raïms petits s'assequen i es tornen marrons.",
    fav: "Regla dels tres deus: brots de 10 cm, 10 l/m² de pluja en un o dos dies i 10 °C de mitjana. Després, cada pluja o rosada forta amb calor suau pot fer noves infeccions.",
    fer: ["Esporga en verd i desfulla la zona dels raïms perquè s'airegi.", "Evita l'excés de vigor (massa adob o massa reg).", "Vigila sobretot de la brotada fins que el raïm es tanca."], tr: "Preventius abans de la pluja que pot infectar (mira les finestres a «Quan pots tractar»), amb productes autoritzats. Segueix els avisos de Sanitat Vegetal." },
  { id: 'oidivinya', c: ['vinya'], n: 'Oïdi', s: 'Erysiphe necator', tp: 'fong', m: [4, 5, 6, 7, 8], r: RISC.oidiVinya,
    q: "Pols blanca a fulles i raïms.", sim: "Pols blanca o cendrosa a les fulles i els raïms; els grans s'esquerden i es podreixen.",
    fav: "No necessita pluja: li agraden els dies suaus, entre 20 i 27 °C, i l'ombra. Per sobre de 35 °C s'atura.", fer: ["Desfulla la zona dels raïms perquè hi toquin l'aire i la llum.", "Vigila els ceps que ja en van tenir l'any passat."],
    tr: "Des de la brotada fins al verol. El sofre és el producte tradicional: no l'apliquis amb més de 30 °C, que crema." },
  { id: 'botritis', cu: ['vinya', 'tomaquet', 'hort'],  c: ['vinya', 'horta'], n: 'Botritis (podridura grisa)', s: 'Botrytis cinerea', tp: 'fong', m: [5, 6, 8, 9, 10], r: RISC.botritis,
    q: "Floridura grisa que podreix raïms i fruits.", sim: "Els grans de raïm (i també maduixes, tomàquets o flors) es podreixen i es cobreixen d'una floridura grisa polsosa.",
    fav: "Humitat de més del 90% durant moltes hores i 15–25 °C, sobretot quan el fruit madura o té ferides (calamarsa, insectes).", fer: ["Aireja la zona dels fruits.", "Controla el cuc del raïm, que obre ferides.", "Treu els fruits podrits."],
    tr: "A la vinya, en moments clau (final de la floració, tancada del raïm i verol) si el risc és alt." },
  { id: 'cuc', c: ['vinya'], n: 'Cuc del raïm', s: 'Lobesia botrana', tp: 'insecte', m: [4, 5, 6, 7, 8, 9],
    q: "Les erugues es mengen les flors i els grans.", sim: "Niuets de fils a les flors a la primavera; després, grans foradats que es podreixen.", fav: "Fa tres generacions l'any; la calor accelera el cicle.",
    fer: ["Trampes de feromona per seguir el vol.", "La confusió sexual funciona bé en finques grans o en zones on es fa en grup."], tr: "Segons els avisos de Sanitat Vegetal, que diuen quan eclosionen els ous." },
  { id: 'cigarreta', c: ['vinya'], n: 'Mosquit verd (cicadel·la)', s: 'Jacobiasca lybica i Empoasca vitis', tp: 'insecte', m: [6, 7, 8, 9], r: RISC.temps(22, 32, 3, 'estiu calorós, bo per a la cicadel·la.'),
    q: "Vores de les fulles grogues o vermelloses que s'assequen.", sim: "Les vores de les fulles es tornen grogues (varietats blanques) o vermelles (negres) i després s'assequen.", fav: "Estius calorosos.",
    fer: ["Compta les larves al revers de les fulles i compara-ho amb el llindar dels avisos."], tr: "Només si se supera el llindar." },
  { id: 'flavescencia', c: ['vinya'], n: 'Flavescència daurada', s: 'Fitoplasma transmès per Scaphoideus titanus', tp: 'fitoplasma', m: [6, 7, 8, 9, 10], obl: true,
    q: "Malaltia de control obligatori que mata els ceps.", sim: "Fulles enrotllades cap avall, grogues (varietats blanques) o vermelles (negres); sarments que no s'agostenen i raïms que s'assequen.",
    fav: "La transmet la cigarreta Scaphoideus titanus d'un cep a l'altre.", fer: ["Fes servir planta certificada.", "Arrenca els ceps afectats."],
    tr: "Si la sospites, avisa Sanitat Vegetal. A les zones demarcades hi ha tractaments obligatoris contra l'insecte." },
  { id: 'fusta', c: ['vinya'], n: 'Malalties de la fusta', s: 'Esca i altres fongs', tp: 'fong', m: [12, 1, 2], r: RISC.podaFusta,
    q: "Entren pels talls de poda.", sim: "Ceps que s'assequen de cop a l'estiu (apoplexia) o fulles amb taques de tigre.", fav: "Podar amb pluja o just abans: les ferides queden obertes i humides.",
    fer: ["Poda en dies secs i, si pots, al final de l'hivern.", "Protegeix els talls grossos.", "Treu i crema o retira la fusta morta del camp."], tr: "No hi ha tractaments que la curin: la clau és la poda." },
  // Fruiters de pinyol i ametller
  { id: 'gelflor', c: ['fruiters', 'pomera'], n: 'Glaçada en floració', s: 'Ametller, presseguer, cirerer…', tp: 'clima', m: [2, 3, 4], r: RISC.gelada,
    q: "La flor i el fruit petit es perden amb temperatures sota zero.", sim: "Flors amb el pistil negre i fruits petits que cauen dies després.", fav: "Nits serenes i sense vent a les zones baixes, on s'acumula l'aire fred.",
    fer: ["Manté l'herba segada i la terra humida i compactada: desprèn més calor a la nit.", "A les finques grans hi ha sistemes antiglaçada (reg per aspersió, ventiladors)."], tr: "No és una plaga: no es tracta amb productes." },
  { id: 'monilia', c: ['fruiters', 'pomera'], n: 'Monília', s: 'Monilinia spp.', tp: 'fong', m: [2, 3, 4, 5, 6], r: RISC.pluja(2, 'condicions favorables a la monília.'),
    q: "Podreix flors i fruits.", sim: "Flors i brots que s'assequen; fruits amb podridura marró i coixinets de pols grisa en cercles. Els fruits podrits es queden momificats a l'arbre.",
    fav: "Pluja o humitat alta durant la floració i quan el fruit madura.", fer: ["Treu els fruits momificats i els brots secs a l'hivern.", "Evita ferides als fruits (insectes, calamarsa)."], tr: "Preventius a la floració si plou, i abans de collir en varietats sensibles." },
  { id: 'lepra', cu: ['ametller', 'pinyol'],  c: ['fruiters'], n: 'Lepra (abolladura)', s: 'Taphrina deformans', tp: 'fong', m: [1, 2, 3, 4], r: RISC.lepra,
    q: "Fulles arrissades i vermelloses.", sim: "Fulles arrissades, gruixudes i vermelloses que després cauen (presseguer, nectariner, ametller).", fav: "Pluja i temps fresc (7–20 °C) quan els borrons s'inflen i s'obren.",
    fer: ["Quan ja es veuen les fulles arrissades és tard per tractar: treu-les i deixa que l'arbre en faci de noves."], tr: "Preventiu quan els borrons s'inflen, abans de la pluja, amb productes autoritzats (per exemple, a base de coure)." },
  { id: 'tacaocre', cu: ['ametller'],  c: ['fruiters'], n: "Taca ocre de l'ametller", s: 'Polystigma amygdalinum', tp: 'fong', m: [3, 4, 5, 6], r: RISC.pluja(2, 'les pluges de primavera infecten les fulles noves.'),
    q: "Taques grogues i taronja a les fulles.", sim: "Taques grogues que es tornen taronja i marró; a l'estiu les fulles cauen abans d'hora.", fav: "Pluges de primavera, des de la caiguda dels pètals.",
    fer: ["Retira o enterra les fulles caigudes a la tardor: és on passa l'hivern el fong."], tr: "Preventius des de la caiguda dels pètals si plou." },
  { id: 'fusicoccum', cu: ['ametller'],  c: ['fruiters'], n: 'Xancre de l\'ametller (fusicoccum)', s: 'Diaporthe amygdali', tp: 'fong', m: [2, 3, 4, 5, 10, 11], r: RISC.pluja(2, 'la pluja escampa el fong.'),
    q: "Brots que s'assequen de cop.", sim: "Brots i branquillons que s'assequen amb una taca marró al voltant d'una gemma.", fav: "Pluja a la primavera i a la tardor.",
    fer: ["Poda i treu els brots secs."], tr: "Preventius a la caiguda de la fulla i a la brotada si plou." },
  { id: 'mosca', cu: ['pinyol', 'citrics', 'ametller'],  c: ['fruiters', 'citrics'], n: 'Mosca de la fruita', s: 'Ceratitis capitata', tp: 'insecte', m: [6, 7, 8, 9, 10, 11], r: RISC.temps(22, 32, 3, 'calor bona per a la mosca.'),
    q: "Pica la fruita madura.", sim: "Fruits amb una picada petita que es podreixen per dins (préssec, figa, caqui, cítrics…).", fav: "Calor; les varietats tardanes i la fruita caiguda la mantenen.",
    fer: ["Recull la fruita caiguda i la que queda a l'arbre.", "Trampes amb atraient per seguir-la i, a casa, per capturar-ne."], tr: "Quan les trampes en capturen, amb esquers o captura massiva, uns dies abans que la fruita canviï de color." },
  { id: 'pugo', c: ['fruiters', 'pomera', 'citrics', 'horta', 'jardi'], n: 'Pugons', s: 'Àfids (diverses espècies)', tp: 'insecte', m: [3, 4, 5, 6], r: RISC.temps(12, 25, 3, 'el pugó es multiplica de pressa.'),
    q: "Colònies als brots tendres.", sim: "Insectes petits (verds, negres o grisos) als brots i al revers de les fulles, que s'enrotllen i queden enganxoses (melassa) i negres (negreta).",
    fav: "Primavera suau i plantes amb massa adob nitrogenat.", fer: ["Mira el revers de les fulles i els brots un cop per setmana.", "Les marietes, les crisopes i els sírfids se'ls mengen: si n'hi ha, espera.", "A l'hort, un raig d'aigua o sabó potàssic."],
    tr: "Només si les colònies creixen i no hi ha prou enemics naturals." },
  { id: 'hivern', c: ['fruiters', 'pomera'], n: "Tractaments d'hivern", s: 'Fongs i plagues que hivernen', tp: 'clima', m: [11, 12, 1, 2], r: RISC.hivern,
    q: "Època de netejar i tractar amb l'arbre sense fulla.", sim: "", fav: "", fer: ["Treu els fruits momificats, els brots secs i les branques amb xancres.", "Busca dies secs i sense vent."], tr: "Entre la caiguda de la fulla i la brotada, segons els avisos." },
  // Pomera i perera
  { id: 'motejat', c: ['pomera'], n: 'Motejat (taca)', s: 'Venturia inaequalis i V. pirina', tp: 'fong', m: [3, 4, 5, 6], r: RISC.motejat,
    q: "Taques fosques a fulles i fruits.", sim: "Taques verd oliva que es tornen negres a les fulles i els fruits; els fruits s'esquerden.",
    fav: "Fulla mullada unes hores amb temperatures suaus, a la primavera: a 10 °C n'hi ha prou amb unes 11 hores; entre 16 i 24 °C, amb 6.", fer: ["Retira o tritura les fulles caigudes a la tardor.", "Poda per airejar."],
    tr: "Preventius abans de la pluja o curatius just després, segons els avisos (comptant les hores de fulla mullada)." },
  { id: 'focbacteria', c: ['pomera'], n: 'Foc bacterià', s: 'Erwinia amylovora', tp: 'bacteri', m: [3, 4, 5, 6], obl: true, r: RISC.focBacteria,
    q: "Brots i flors negres com cremats.", sim: "Flors i brots que es tornen negres i es dobleguen en forma de gaiato; gotes de líquid enganxós.", fav: "Floració amb calor (més de 18–24 °C) i pluja o rosada.",
    fer: ["Talla les branques afectades ben per sota de la part malalta i desinfecta les eines."], tr: "És de control oficial: si el sospites, avisa Sanitat Vegetal." },
  { id: 'carpocapsa', c: ['pomera', 'avellaner'], n: 'Carpocapsa (cuc de la poma)', s: 'Cydia pomonella', tp: 'insecte', m: [4, 5, 6, 7, 8, 9], r: RISC.carpocapsa,
    q: "La larva entra al fruit.", sim: "Fruits amb un forat i serradures; la larva es menja el cor.", fav: "Vespres de més de 15 °C, quan les papallones volen i ponen.",
    fer: ["Trampes de feromona per seguir el vol.", "Confusió sexual a les finques grans."], tr: "Segons els avisos de vol i les hores de calor acumulades." },
  // Cítrics
  { id: 'cotonet', c: ['citrics'], n: 'Cotonet', s: 'Planococcus citri', tp: 'insecte', m: [6, 7, 8, 9, 10], r: RISC.temps(22, 32, 3, 'estiu bo per al cotonet.'),
    q: "Masses blanques cotonoses entre els fruits.", sim: "Masses blanques com cotó al calze i entre els fruits; melassa i negreta.", fav: "Estius calorosos i humits; les formigues el protegeixen.",
    fer: ["Controla les formigues (bandes enganxoses al tronc).", "Hi ha enemics naturals que es poden alliberar."], tr: "Si se supera el llindar dels avisos." },
  { id: 'cotonetvalls', c: ['citrics'], n: 'Cotonet de les Valls', s: 'Delottococcus aberiae', tp: 'insecte', m: [4, 5, 6, 7, 8, 9, 10],
    q: "Deforma els fruits petits.", sim: "Fruits petits deformats i amb bonys.", fav: "Primavera i inici d'estiu.", fer: ["Vigila els fruits petits a la primavera."], tr: "Segons els avisos de la teva comunitat." },
  { id: 'aranyeta', c: ['citrics', 'horta', 'jardi'], n: 'Aranya roja', s: 'Tetranychus urticae', tp: 'acar', m: [6, 7, 8, 9], r: RISC.calorSeca,
    q: "Fulles amb puntets grocs i teranyines.", sim: "Fulles amb puntets groguencs que es tornen bronzejades; teranyines fines al revers.", fav: "Calor seca.",
    fer: ["Mulla el revers de les fulles a l'hort (no li agrada la humitat).", "Hi ha àcars depredadors que se les mengen."], tr: "Si n'hi ha molta i no hi ha depredadors." },
  { id: 'minador', c: ['citrics'], n: 'Minador dels cítrics', s: 'Phyllocnistis citrella', tp: 'insecte', m: [4, 5, 6, 7, 8, 9, 10], r: RISC.temps(20, 32, 3, 'brots tendres amb calor.'),
    q: "Galeries platejades a les fulles tendres.", sim: "Galeries platejades i serpentejants a les fulles noves, que s'enrotllen.", fav: "Les brotades d'estiu i tardor amb calor.",
    fer: ["Als arbres adults no sol caldre fer res.", "Als joves, protegeix les brotades."], tr: "Només en plantacions joves o planters." },
  { id: 'gomosi', c: ['citrics'], n: 'Gomosi (Phytophthora)', s: 'Phytophthora spp.', tp: 'fong', m: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12], r: RISC.pluja(30, 'evita que s\'entolli al voltant del tronc.'),
    q: "Escorça del coll que s'esquerda i fa goma.", sim: "L'escorça de la base del tronc s'esquerda i treu goma; fulles grogues i fruits que es podreixen a la part baixa.", fav: "Entollament i reg que mulla el tronc.",
    fer: ["Que l'aigua de reg no toqui el tronc.", "Bon drenatge."], tr: "Si ja hi és, consulta un tècnic." },
  // Avellaner
  { id: 'bacteriosi', c: ['avellaner'], n: 'Bacteriosi', s: 'Xanthomonas arboricola pv. corylina', tp: 'bacteri', m: [2, 3, 4, 5, 10, 11, 12], r: RISC.pluja(5, 'la pluja i la humitat escampen la bacteriosi.'),
    q: "Taques i assecament de brots.", sim: "Taques petites als brots i les fulles; brots que s'assequen.", fav: "Pluja i humitat.",
    fer: ["Poda en sec i treu els brots secs."], tr: "Preventius amb coure a l'obertura de borrons, a l'inici de la floració femenina i a la caiguda de la fulla." },
  { id: 'borratxo', c: ['avellaner'], n: 'Borratxó (àcar de les gemmes)', s: 'Phytoptus avellanae', tp: 'acar', m: [2, 3, 4, 5],
    q: "Gemmes inflades que no brotaran.", sim: "Gemmes molt inflades i rodones, que no brotaran.", fav: "La primavera, quan els àcars migren cap a les gemmes noves.", fer: ["Compta les gemmes inflades a l'hivern."], tr: "En el moment de la migració, segons els avisos." },
  { id: 'balani', c: ['avellaner'], n: 'Diabló o balaní', s: 'Curculio nucum', tp: 'insecte', m: [4, 5, 6, 7],
    q: "Corc que pon a l'avellana tendra.", sim: "Avellanes foradades amb la larva a dins.", fav: "Primavera i inici d'estiu.", fer: ["Sacseja les branques sobre un llençol per comptar-ne."], tr: "Sanitat Vegetal avisa del moment de tractar contra la picada de posta." },
  { id: 'xinxes', c: ['avellaner'], n: 'Xinxes (bernat pudent)', s: 'Palomena prasina, Nezara viridula', tp: 'insecte', m: [5, 6, 7, 8, 9, 10],
    q: "Piquen el gra.", sim: "Avellanes que cauen abans d'hora o amb el gra arrugat i amarg.", fav: "Estiu.", fer: ["Sacseja les branques per comptar-ne."], tr: "Segons els avisos i el recompte." },
  { id: 'zeuzera', c: ['avellaner', 'fruiters', 'pomera'], n: 'Barrinador de la fusta', s: 'Zeuzera pyrina', tp: 'insecte', m: [5, 6, 7, 8, 9],
    q: "Les larves fan galeries dins de les branques.", sim: "Branques que s'assequen o es trenquen, amb forats i serradures.", fav: "Estiu.", fer: ["Talla i crema o retira les branques afectades.", "Trampes de feromona."], tr: "Segons els avisos de vol." },
  // Cereals
  { id: 'rovellgroc', cu: ['cereal'],  c: ['cereals'], n: 'Rovell groc', s: 'Puccinia striiformis', tp: 'fong', m: [2, 3, 4, 5], r: RISC.temps(7, 16, 3, 'vigila les varietats sensibles.'),
    q: "Ratlles de pústules grogues a les fulles.", sim: "Ratlles de pols groga o ataronjada al llarg de les fulles.", fav: "Primaveres fresques i humides (10–15 °C).", fer: ["Tria varietats tolerants.", "Vigila les fulles de dalt a partir de l'encanyat."], tr: "Si apareix abans de l'espigat en varietats sensibles." },
  { id: 'rovellbru', cu: ['cereal'],  c: ['cereals'], n: 'Rovell bru', s: 'Puccinia triticina', tp: 'fong', m: [4, 5, 6], r: RISC.temps(15, 22, 3, 'temps bo per al rovell bru.'),
    q: "Pústules petites marró-ataronjades.", sim: "Pústules petites i rodones, marró-ataronjades, escampades per la fulla.", fav: "Temperatures de 15 a 22 °C i rosada a la nit.", fer: ["Varietats tolerants."], tr: "Si afecta les dues fulles de dalt abans del gra pastós." },
  { id: 'septoria', cu: ['cereal'],  c: ['cereals'], n: 'Septòria', s: 'Zymoseptoria tritici', tp: 'fong', m: [3, 4, 5], r: RISC.pluja(5, 'la pluja l\'escampa de les fulles de baix cap amunt.'),
    q: "Taques allargades amb punts negres.", sim: "Taques allargades marró clar amb puntets negres a dins.", fav: "Pluges que l'esquitxen cap a les fulles de dalt.", fer: ["Rotació de cultius i varietats tolerants."], tr: "Si arriba a les fulles de dalt." },
  { id: 'oidicereal', cu: ['cereal'],  c: ['cereals'], n: 'Oïdi dels cereals', s: 'Blumeria graminis', tp: 'fong', m: [3, 4, 5], r: RISC.temps(12, 22, 3, 'temps suau que afavoreix l\'oïdi.'),
    q: "Floridura blanca a les fulles de baix.", sim: "Coixinets blancs i cotonosos a les fulles de baix.", fav: "Temps suau i humitat alta en sembres denses i molt adobades.", fer: ["No sembris massa dens ni et passis d'adob."], tr: "Si puja a les fulles de dalt." },
  { id: 'fusarium', cu: ['cereal'],  c: ['cereals'], n: "Fusariosi de l'espiga", s: 'Fusarium spp.', tp: 'fong', m: [4, 5, 6], r: RISC.pluja(5, 'si el blat floreix, la pluja afavoreix la fusariosi.'),
    q: "Espiguetes blanquinoses i grans arrugats.", sim: "Espiguetes que s'emblanquinen abans d'hora; grans arrugats, a vegades amb toxines.", fav: "Pluja durant la floració del blat amb 20–30 °C, sobretot després de panís.", fer: ["Evita sembrar blat després de panís sense enterrar les restes."], tr: "Només a la floració, si plou." },
  { id: 'taladre', c: ['cereals'], cu: ['panis'], n: 'Taladre del panís', s: 'Ostrinia nubilalis i Sesamia nonagrioides', tp: 'insecte', m: [5, 6, 7, 8, 9], r: RISC.temps(20, 30, 3, 'calor bona per al vol del taladre.'),
    q: "Erugues que foraden la tija i la panotxa.", sim: "Forats a la tija amb serradures, plantes trencades i panotxes rosegades.", fav: "Dues o tres generacions a l'estiu.",
    fer: ["Tritura i enterra les restes de la collita: s'hi passa l'hivern.", "Hi ha varietats i dates de sembra que en pateixen menys."], tr: "Segons els avisos de vol." },
  // Hort
  { id: 'mildiutomata', cu: ['tomaquet', 'patata', 'hort'],  c: ['horta'], n: 'Míldiu de la tomaquera i la patata', s: 'Phytophthora infestans', tp: 'fong', m: [4, 5, 6, 9, 10], r: RISC.mildiuTomata,
    q: "Taques fosques a fulles i fruits.", sim: "Taques marrons que s'estenen de pressa per les fulles i les tiges, amb floridura blanca al revers; fruits amb taques marrons dures.",
    fav: "Dos dies seguits amb mínimes de 10 °C o més i moltes hores d'humitat del 90% (criteri Hutton).", fer: ["Rega a peu de planta, mai les fulles.", "Deixa espai entre plantes i treu les fulles de baix.", "Treu i retira les plantes molt afectades (no al compost)."],
    tr: "Preventius quan la previsió dona dies humits i suaus, amb productes autoritzats (per exemple, a base de coure)." },
  { id: 'oidicucurb', cu: ['carbasso', 'hort'],  c: ['horta'], n: 'Oïdi del carbassó i el meló', s: 'Podosphaera xanthii', tp: 'fong', m: [5, 6, 7, 8, 9], r: RISC.temps(20, 30, 3, 'l\'oïdi creix de pressa.'),
    q: "Pols blanca a les fulles.", sim: "Taques de pols blanca a les fulles, que s'assequen.", fav: "Temps càlid; no necessita pluja.", fer: ["Treu les fulles més afectades.", "Rega a peu de planta."], tr: "Al principi, amb productes autoritzats (per exemple, sofre, sense passar de 30 °C)." },
  { id: 'mildiuenciam', cu: ['enciam', 'hort'],  c: ['horta'], n: "Míldiu de l'enciam", s: 'Bremia lactucae', tp: 'fong', m: [10, 11, 12, 1, 2, 3, 4], r: RISC.mildiuEnciam,
    q: "Taques angulars grogues a les fulles.", sim: "Taques angulars groguenques a l'anvers i floridura blanca al revers.", fav: "Fresc (8–20 °C) i humit, amb rosada.", fer: ["Rega al matí perquè les fulles s'assequin.", "Deixa espai entre plantes."], tr: "Rarament cal a l'hort de casa." },
  { id: 'caragols', cu: ['enciam', 'hort', 'ceba', 'testos', 'jardi', 'gespa'],  c: ['horta', 'jardi'], n: 'Caragols i llimacs', s: '', tp: 'mollusc', m: [10, 11, 12, 1, 2, 3, 4, 5], r: RISC.pluja(2, 'sortiran: protegeix el planter.'),
    q: "Es mengen el planter.", sim: "Forats a les fulles i rastres brillants.", fav: "Nits humides i després de ploure.", fer: ["Cull-los al vespre amb llanterna.", "Barreres de cendra o closca d'ou al voltant del planter.", "Trampes amb cervesa."], tr: "Hi ha esquers de fosfat fèrric, menys tòxics per a gossos i ocells." },
  { id: 'tuta', cu: ['tomaquet', 'hort'],  c: ['horta'], n: 'Tuta del tomàquet', s: 'Tuta absoluta', tp: 'insecte', m: [5, 6, 7, 8, 9, 10], r: RISC.temps(18, 30, 3, 'calor bona per a la tuta.'),
    q: "Galeries a les fulles i els tomàquets.", sim: "Galeries blanquinoses a les fulles i forats als tomàquets.", fav: "Calor.", fer: ["Trampes de feromona.", "Treu les fulles minades."], tr: "Hi ha productes biològics (Bacillus thuringiensis) i insectes depredadors." },
  { id: 'moscablanca', cu: ['tomaquet', 'pebrot', 'carbasso', 'mongeta', 'hort', 'testos', 'jardi'],  c: ['horta', 'jardi'], n: 'Mosca blanca', s: 'Trialeurodes vaporariorum i Bemisia tabaci', tp: 'insecte', m: [5, 6, 7, 8, 9, 10], r: RISC.temps(20, 32, 3, 'la mosca blanca es multiplica.'),
    q: "Mosquetes blanques al revers de les fulles.", sim: "Mosquetes blanques que s'aixequen en tocar la planta; melassa i negreta.", fav: "Calor i llocs tancats (hivernacles, terrasses).", fer: ["Trampes adhesives grogues.", "Treu les fulles de baix plenes de larves."], tr: "Sabó potàssic o enemics naturals." },
  { id: 'escarabat', cu: ['patata', 'pebrot', 'hort'],  c: ['horta'], n: 'Escarabat de la patata', s: 'Leptinotarsa decemlineata', tp: 'insecte', m: [4, 5, 6, 7, 8],
    q: "Escarabats ratllats que es mengen les fulles.", sim: "Escarabats ratllats de groc i negre i larves vermelloses que es mengen les fulles de la patata i l'albergínia.", fav: "Primavera i estiu.",
    fer: ["Cull-los a mà i aixafa les postes (ous taronja al revers de les fulles)."], tr: "Només si n'hi ha molts." },
  { id: 'erugacol', cu: ['enciam', 'hort'],  c: ['horta'], n: 'Eruga de la col', s: 'Pieris brassicae i P. rapae', tp: 'insecte', m: [4, 5, 6, 7, 8, 9, 10],
    q: "Forats a les fulles de cols i bròquils.", sim: "Erugues verdes o grogues i negres que fan forats grossos a les fulles.", fav: "De primavera a tardor.",
    fer: ["Mira el revers de les fulles i treu les postes.", "Malla antiinsectes."], tr: "El Bacillus thuringiensis és un insecticida biològic per a erugues." },
  { id: 'gelplanter', cu: ['hort', 'tomaquet', 'pebrot', 'carbasso', 'mongeta', 'enciam', 'patata', 'ceba', 'testos', 'jardi'],  c: ['horta', 'jardi'], n: 'Glaçada al planter', s: '', tp: 'clima', m: [11, 12, 1, 2, 3, 4], r: RISC.gelada,
    q: "El fred crema el planter i les plantes tendres.", sim: "Fulles que es tornen fosques i toves l'endemà de la glaçada.", fav: "Nits serenes i sense vent.",
    fer: ["Tapa el planter a la nit amb manta tèrmica o plàstic.", "Rega el dia abans: la terra humida guarda més calor.", "Entra els testos delicats."], tr: "" },
  { id: 'calorextrema', c: ['horta', 'fruiters', 'pomera', 'citrics', 'jardi'], n: 'Cop de calor', s: '', tp: 'clima', m: [6, 7, 8, 9], r: RISC.calor,
    q: "Fruits cremats i flors que cauen.", sim: "Fruits cremats pel sol, flors que cauen, plantes pansides al migdia.", fav: "Més de 32–35 °C.",
    fer: ["Rega a primera hora.", "Malla d'ombreig a l'hort.", "Encoixinat (palla o restes de poda triturades) perquè la terra no s'escalfi."], tr: "" },
  // Jardí i casa
  { id: 'tacanegra', cu: ['jardi', 'testos'],  c: ['jardi'], n: 'Taca negra del roser', s: 'Diplocarpon rosae', tp: 'fong', m: [4, 5, 6, 7, 8, 9, 10], r: RISC.tavelRoser,
    q: "Taques negres a les fulles del roser.", sim: "Taques negres rodones amb les vores esfilagarsades; les fulles es tornen grogues i cauen.", fav: "Fulla mullada unes 7 hores entre 18 i 24 °C.",
    fer: ["Rega a peu de planta.", "Recull les fulles caigudes."], tr: "Preventius en rosers sensibles quan el temps és humit." },
  { id: 'oidiroser', cu: ['jardi', 'testos'],  c: ['jardi'], n: 'Oïdi del roser i altres plantes', s: 'Podosphaera pannosa i altres', tp: 'fong', m: [4, 5, 6, 7, 8, 9], r: RISC.temps(15, 27, 3, 'temps bo per a l\'oïdi.'),
    q: "Pols blanca a fulles i brots.", sim: "Pols blanca a les fulles i els brots tendres, que es deformen.", fav: "Dies suaus i nits humides.", fer: ["Lloc assolellat i ventilat."], tr: "Sofre o bicarbonat de potassi autoritzats, sense passar de 30 °C." },
  { id: 'morrut', cu: ['jardi'],  c: ['jardi'], n: 'Morrut roig de la palmera', s: 'Rhynchophorus ferrugineus', tp: 'insecte', m: [3, 4, 5, 6, 7, 8, 9, 10, 11],
    q: "Corc que buida la palmera per dins.", sim: "Les fulles del centre cauen o es pengen; forats a la base de les fulles amb serradures humides i olor de fermentat.", fav: "Ataca sobretot la palmera canària; vola amb calor.",
    fer: ["Poda les palmeres només a l'hivern i protegeix els talls.", "Revisa la corona sovint."], tr: "Hi ha tractaments preventius i biològics (nematodes, fongs). Si en veus, avisa l'ajuntament." },
  { id: 'boix', cu: ['jardi', 'testos'],  c: ['jardi'], n: 'Papallona del boix', s: 'Cydalima perspectalis', tp: 'insecte', m: [4, 5, 6, 7, 8, 9, 10],
    q: "Erugues que deixen el boix sec.", sim: "Erugues verdes amb ratlles negres que es mengen el boix per dins i el deixen sec i amb teranyines.", fav: "De primavera a tardor.",
    fer: ["Revisa l'interior de la mata.", "Trampes de feromona."], tr: "El Bacillus thuringiensis funciona contra les erugues joves." },
  { id: 'tacabruna', cu: ['gespa'],  c: ['jardi'], n: 'Taca bruna de la gespa', s: 'Rhizoctonia solani', tp: 'fong', m: [6, 7, 8, 9], r: RISC.gespa,
    q: "Rodones de gespa marró.", sim: "Rodones de gespa marró de diversos pams.", fav: "Nits càlides (més de 20 °C) i humides; regar al vespre.", fer: ["Rega de matinada, no al vespre.", "No adobis amb nitrogen a l'estiu."], tr: "" },
  { id: 'processionaria', cu: ['jardi'],  c: ['jardi'], n: 'Processionària del pi', s: 'Thaumetopoea pityocampa', tp: 'insecte', m: [12, 1, 2, 3, 4],
    q: "Bosses blanques als pins i erugues en filera.", sim: "Bosses blanques de seda a les puntes dels pins; a final d'hivern les erugues baixen en filera.", fav: "Hiverns suaus.",
    fer: ["Els pèls piquen: compte amb els gossos i la canalla.", "Talla les bosses a l'hivern (amb guants i ulleres).", "Trampes al tronc per capturar les erugues quan baixen."], tr: "A la tardor, contra les erugues petites." },
  { id: 'mosquit', c: ['jardi'], n: 'Mosquit tigre', s: 'Aedes albopictus', tp: 'insecte', m: [5, 6, 7, 8, 9, 10],
    q: "Cria en aigua estancada.", sim: "Mosquits ratllats de blanc i negre que piquen de dia.", fav: "Qualsevol aigua quieta: plats de testos, cubells, joguines, embornals.",
    fer: ["Buida cada setmana els plats dels testos i tot el que acumuli aigua.", "Tapa els dipòsits."], tr: "" }];

const NIV = { alt: ['Risc alt', 'alerta'], mitja: ['Atenció', 'atencio'], baix: ['Risc baix', 'be'], info: ['Ara', 'info'] };
const ORDRE_NIV = { alt: 0, mitja: 1, info: 2, baix: 3 };
// Plagues d'aquest mes i del que ve, amb el risc segons la previsió
function plaguesActives(k, grup, totes, cultiu) {
  const P = previsio(k), ds = diesPrev(P).slice(0, 7), hs = horesPrev(P, 72), mes = new Date().getMonth() + 1, seg = mes % 12 + 1;
  return PLAGUES.filter(p => (!grup || p.c.includes(grup)) && (!cultiu || !p.cu || p.cu.includes(cultiu)) && (totes || p.m.includes(mes) || p.m.includes(seg))).map(p => {
    const ara = p.m.includes(mes), r = ara && p.r && ds.length ? p.r(ds, hs) : null;
    return { p, r, ara };
  }).sort((a, b) => (a.ara ? 0 : 1) - (b.ara ? 0 : 1) || (a.r ? ORDRE_NIV[a.r[0]] : 2.5) - (b.r ? ORDRE_NIV[b.r[0]] : 2.5));
}

// ------------------------------------------------------------------ Peces comunes de les pàgines del camp
const tornaCamp = () => '<a class="enrere" href="#/camp">' + ico('enrere') + 'Al camp</a>';
function barraPerfil() {
  const pf = perfilCamp(), c = cultDe(pf);
  const opc = (v, t, sel) => '<option value="' + esc(v) + '"' + (v === sel ? ' selected' : '') + '>' + esc(t) + '</option>';
  return '<div class="bloc perfil-camp"><div class="pc-cap"><h2>El teu camp</h2><p class="m">Tria-ho una vegada i totes les recomanacions s\'hi adapten. Es guarda només en aquest navegador.</p></div><div class="pc-camps">' +
    '<label>Cultiu<select id="pfCultiu">' + opc('', '— Tria el teu cultiu —', pf.cultiu) + GRUPS_CULT.map(([t, ...ts]) => '<optgroup label="' + esc(t) + '">' + CULT.filter(x => ts.includes(x.t)).map(x => opc(x.id, x.n, pf.cultiu)).join('') + '</optgroup>').join('') + '</select></label>' +
    '<label>Sòl<select id="pfSol">' + Object.entries(SOLS).map(([k, s]) => opc(k, s.n, pf.sol)).join('') + '</select></label>' +
    '<label>Reg<select id="pfReg">' + Object.entries(REGS).map(([k, r]) => opc(k, r.n, pf.reg)).join('') + '</select></label>' +
    '<div class="pc-esc"><span>Escala</span><div class="seg" role="group" aria-label="Escala"><button type="button" data-esc="casa" aria-pressed="' + (pf.escala === 'casa') + '">Hort a casa</button><button type="button" data-esc="finca" aria-pressed="' + (pf.escala === 'finca') + '">Finca</button></div></div>' +
    (c && c.t === 'arbre' ? '<label>Marc de plantació<span class="amb-u"><input id="pfMarc" type="number" inputmode="decimal" min="1" max="400" step="1" value="' + (pf.marc || c.marc) + '"><small>m² per arbre</small></span></label>' : '') + '</div></div>';
}
function lligarPerfil() {
  const desa = canvi => { const pf = Object.assign(perfilCamp(), canvi); if (canvi.cultiu !== undefined) { pf.marc = 0; E.fc = undefined; } desarPerfil(pf); renderitzar(true); };
  const s = id => $('#' + id);
  if (s('pfCultiu')) s('pfCultiu').addEventListener('change', e => desa({ cultiu: e.target.value }));
  if (s('pfSol')) s('pfSol').addEventListener('change', e => desa({ sol: e.target.value }));
  if (s('pfReg')) s('pfReg').addEventListener('change', e => desa({ reg: e.target.value }));
  if (s('pfMarc')) s('pfMarc').addEventListener('change', e => { const v = +e.target.value; if (v >= 1 && v <= 400) desa({ marc: v }); });
  document.querySelectorAll('[data-esc]').forEach(b => b.addEventListener('click', () => desa({ escala: b.dataset.esc })));
}
const nomSol = s => s.n.toLowerCase().replace(/ \(.*\)$/, '').replace('no ho sé', 'franc');
const marcDe = pf => { const c = cultDe(pf); return c && c.t === 'arbre' ? (pf.marc || c.marc) : 0; };
// Frase de reg segons el perfil: quant, quantes vegades i, si és un arbre, litres per arbre
function fraseReg(N, pf) {
  const marc = marcDe(pf);
  if (!N.c) return { gran: l2(N.sEtc) + ' l/m²', que: 'Una gespa gastaria ' + l2(N.sEtc) + ' l/m² en 7 dies. Tria el teu cultiu i et diré quant i cada quan regar.', estat: 'info' };
  if (N.kcAra === 0) return { gran: 'No cal regar', que: ['hort', 'extensiu'].includes(N.c.t) ? 'Fora de temporada: ara no és època de ' + N.c.n.toLowerCase() + '. Mira què pots sembrar a sota.' : N.c.n + ' en repòs: no gasta aigua fins a la brotada.', estat: 'be' };
  if (pf.reg === 'seca') return null;
  if (N.c.t === 'test') return { gran: majus(freqTest(N.ds[0].et0 || 0)), que: 'Rega els testos ' + freqTest(N.ds[0].et0 || 0) + ', fins que l\'aigua surti pel forat de sota. Abans, toca la terra: si els 2–3 primers cm són secs, toca regar.', estat: 'info' };
  if (N.net < 1) return { gran: 'No cal regar', que: 'La pluja prevista (' + l2(N.sP) + ' l/m² que aprofitarà) cobreix el que gastarà en 7 dies (' + l2(N.sEtc) + ' l/m²).', estat: 'be' };
  const perArbre = marc ? N.perReg * marc : 0;
  return { gran: l2(N.brut) + ' l/m² en 7 dies', estat: 'atencio',
    que: (N.n === 1 ? 'Un reg de ' : N.n + ' regs de ') + l2(N.perReg) + ' l/m²' + (N.n > 1 ? ', un cada ' + N.cada + ' ' + pl(N.cada, 'dia', 'dies') : '') + (perArbre ? ' (uns ' + nf(perArbre, 0) + ' litres per arbre cada vegada)' : '') + (pf.escala === 'finca' ? ' · ' + nf(N.brut * 10, 0) + ' m³/ha' : '') + '.' };
}

// ------------------------------------------------------------------ Pàgina: Al camp (tauler)
function pgCamp() {
  const k = E.muni, m = perK.get(k), P = previsio(k), ds = diesPrev(P), hs = horesPrev(P, 72), C = resumCamp(k), pf = perfilCamp(), c = cultDe(pf);
  if (!P) return '<section class="pg detall"><a class="enrere" href="#/avui">' + ico('enrere') + 'Avui</a><h1>Sense previsió</h1><p>Aquest fitxer no porta la previsió per al camp.</p></section>';
  let h = '<section class="pg detall">' + capEina('camp', 'Al camp', esc(C ? C.text : 'El camp ' + aMuni(m.n)), 'Què pots fer avui al camp o a l\'hort ' + esc(aMuni(m.n)) + ', explicat clar. Orientatiu: l\'etiqueta dels productes i els avisos oficials manen.', '<div class="cap-ico">' + ico('camp') + '</div>');
  h += barraPerfil();
  // Tauler
  const T = [];
  // 1. Tractar
  if (hs.length) { const fin = finestres(hs), avui = isoLocal(new Date()), fa = fin.filter(([a]) => isoLocal(a) === avui), mot = condTractar(hs[0], hs.slice(1, 3));
    T.push({ id: 'tractar', ic: 'camp', tit: 'Tractar', href: '#/camp-tractar', estat: fa.length ? 'be' : 'atencio', gran: fa.length ? 'Avui, ' + fmtTram(fa[0]).replace(/^avui /, '') : fin.length ? 'Millor ' + fmtTram(fin[0]) : 'No en 3 dies',
      que: fa.length ? 'Vent fluix, sense pluja i temperatura bona: és un bon moment per ruixar.' : 'Ara mateix: ' + mot[1].toLowerCase() + '. ' + (fin.length ? 'La propera finestra bona és ' + fmtTram(fin[0]) + '.' : 'Cap finestra bona de dia en 72 hores.'), mes: 'Hora a hora i per què' }); }
  else T.push({ id: 'tractar', ic: 'camp', tit: 'Tractar', href: '#/camp-tractar', estat: 'info', gran: 'Sense previsió hora a hora', que: 'Per saber quan tractar cal la previsió hora a hora, que es carrega en directe.', mes: 'Més detall' });
  // 2. Regar
  const N = necessitatAigua(k, pf), Rs = reservaSol(k, pf);
  if (pf.reg === 'seca' && Rs) { const nv = nivReserva(Rs.ara); T.push({ id: 'reg', ic: 'gota', tit: 'Aigua al sòl', href: '#/camp-reg', estat: nv[1], gran: nf(Rs.ara, 0) + '% · ' + nv[0].toLowerCase(), que: nv[2] + ' D\'aquí a 7 dies: ' + nf(Rs.fi, 0) + '%.', mes: 'Com ho calculem' }); }
  else if (N) { const F = fraseReg(N, pf); if (F) T.push({ id: 'reg', ic: 'gota', tit: 'Regar', href: '#/camp-reg', estat: F.estat, gran: F.gran, que: F.que, mes: 'Dia a dia i el teu sòl' }); }
  // 3. Plagues i malalties
  const grup = c ? c.g : '', act = plaguesActives(k, grup, false, c ? c.id : ''), alt = act.filter(x => x.r && x.r[0] === 'alt'), mit = act.filter(x => x.r && x.r[0] === 'mitja');
  T.push({ id: 'salut', ic: 'fons', tit: 'Plagues i malalties', href: '#/camp-salut', estat: alt.length ? 'alerta' : mit.length ? 'atencio' : 'be',
    gran: alt.length ? alt.length + ' amb risc alt' : mit.length ? mit.length + ' per vigilar' : 'Risc baix',
    que: (alt.length ? alt.slice(0, 2).map(x => x.p.n).join(' i ') + ': ' + alt[0].r[1].charAt(0).toLowerCase() + alt[0].r[1].slice(1) : mit.length ? mit.slice(0, 2).map(x => x.p.n).join(' i ') + '. ' + mit[0].r[1] : 'Cap plaga ni malaltia amb condicions favorables aquesta setmana' + (c ? ' per a ' + c.n.toLowerCase() : '') + '.'), mes: act.length + ' d\'aquesta època' + (c ? '' : ' (tria el cultiu per filtrar)') });
  // 4. Glaçades
  const tn = ds.slice(0, 7).filter(d => d.tn !== null), mn = tn.length ? tn.reduce((a, d) => d.tn < a.tn ? d : a) : null;
  if (mn) T.push({ id: 'gel', ic: 'gel', tit: 'Glaçades', href: '#/temps', estat: mn.tn <= 0 ? 'alerta' : mn.tn <= 2 ? 'atencio' : 'be', gran: mn.tn <= 2 ? nf(mn.tn, 1) + ' °C ' + nomDia(mn.d) : 'Cap en 7 dies',
    que: mn.tn <= 0 ? 'Glaçada ' + nomDia(mn.d) + ': tapa el planter, entra els testos delicats i no podis ni rueguis les fulles el dia abans.' : mn.tn <= 2 ? 'Possible gebrada ' + nomDia(mn.d) + ' a les zones baixes: protegeix el planter i les flors.' : 'La mínima més baixa serà de ' + nf(mn.tn, 1) + ' °C ' + nomDia(mn.d) + '.', mes: 'Previsió completa' });
  // 5. Pluja
  const B = diesPassats(k), p30 = sumA(B.dies.map(x => x[1])), n30 = sumA(B.dies.map(x => plujaNormalDia(k, x[0]) || 0)), pct = n30 > 1 ? 100 * p30 / n30 : null, p7 = sumA(ds.slice(0, 7).map(d => d.p));
  if (B.dies.length) T.push({ id: 'pluja', ic: 'pluja', tit: 'Pluja', href: '#/camp-reg', estat: pct === null ? 'info' : pct < 50 ? 'alerta' : pct < 80 ? 'atencio' : 'be',
    gran: nf(p30, 0) + ' l/m² en ' + B.dies.length + ' dies', que: (pct !== null ? (pct < 50 ? 'Molt sec: ' : pct < 80 ? 'Sec: ' : pct <= 120 ? 'Normal: ' : 'Plujós: ') + 'és el ' + nf(pct, 0) + '% del que sol ploure. ' : '') + (p7 >= 1 ? 'Propers 7 dies: uns ' + nf(p7, 0) + ' l/m².' : 'No es preveu pluja en 7 dies.'), mes: 'Aigua i sòl' });
  // 6. Evapotranspiració
  const e0 = ds[0] && ds[0].et0 !== null ? ds[0].et0 : null;
  if (e0 !== null) { const nv = nivET0(e0), kc = c ? kcDe(c, ds[0].d) : null;
    T.push({ id: 'et0', ic: 'sol', tit: 'Aigua que gasten les plantes', href: '#/camp-reg', estat: 'info', gran: l2(e0) + ' l/m² avui · ' + nv[0].toLowerCase(),
      que: 'Una gespa ben regada perdria avui ' + l2(e0) + ' litres d\'aigua per m² (evaporació i transpiració). ' + (c && kc ? 'El teu cultiu (' + c.n.toLowerCase() + '), uns ' + l2(e0 * kc) + '. ' : '') + nv[1], mes: 'Què és l\'evapotranspiració' }); }
  // 7. Terra i sembra
  const TS = tempSembra(k), tn7 = mn ? mn.tn : null;
  if (TS) { const S = estatSembra(TS, tn7), be = S.filter(x => x.e === 'be' || x.e === 'lent').map(x => x.n.toLowerCase()), no = S.filter(x => x.e === 'no' || x.e === 'gel').map(x => x.n.toLowerCase());
    T.push({ id: 'sembra', ic: 'camp', tit: 'Sembrar', href: '#sembra', estat: 'info', gran: (TS.sol ? 'Terra a ' : 'Aire a ') + nf(TS.v, 0) + ' °C',
      que: (be.length ? 'Pots sembrar ' + llistaY(be.slice(0, 4)) + '. ' : '') + (no.length ? 'Encara massa fred per a ' + llistaY(no.slice(0, 3)) + '.' : ''), mes: 'Què pots sembrar ara' }); }
  // 8. Hores de fred
  if (P.fred !== undefined && P.fred_des) T.push({ id: 'fred', ic: 'gel', tit: 'Hores de fred', href: '#fred', estat: 'info', gran: nf(P.fred) + ' hores', que: 'Hores per sota de 7 °C des del ' + fmtData(P.fred_des) + '. Els fruiters en necessiten per brotar i florir bé: l\'ametller i els presseguers primerencs, poques; la pomera, el cirerer i l\'avellaner, moltes més.', mes: 'Més detall' });
  h += '<div class="tauler">' + T.map(t => '<a class="tl ' + t.estat + '" href="' + t.href + '" data-tl="' + t.id + '"><div class="tl-cap">' + ico(t.ic) + '<span>' + esc(t.tit) + '</span></div><b class="tl-gran">' + esc(t.gran) + '</b><p class="tl-que">' + esc(t.que) + '</p><span class="tl-mes">' + esc(t.mes) + ' ' + ico('fletxa') + '</span></a>').join('') + '</div>';
  // Avisos per al camp
  const av = avisosCamp(ds);
  h += '<div class="bloc"><h2>Avisos per al camp, propers ' + ds.length + ' dies</h2>' + (av.length ? '<ul class="avisos">' + av.map(([ic, t, e]) => '<li class="' + e + '">' + ico(ic) + '<span>' + esc(t) + '</span></li>').join('') + '</ul>' : '<p class="be-txt">Cap glaçada, ratxa forta ni pluja forta prevista.</p>') +
    '<p class="m">Glaçada: mínimes de 0 °C o menys. Gebrada a les zones baixes: fins a 2 °C. Ratxes fortes: 50 km/h o més. Pluja forta: 10 l/m² o més.</p>' + fontPrev(P) + '</div>';
  // Què pots sembrar
  if (TS) { const S = estatSembra(TS, tn7), EST = { be: ['Bon moment', 'be'], lent: ['Germina, però a poc a poc', 'atencio'], calor: ['Massa calor', 'atencio'], no: ['Massa fred', 'alerta'], gel: ['Nits massa fredes', 'alerta'] };
    const grup = es => S.filter(x => es.includes(x.e)).map(x => '<span class="xs ' + EST[x.e][1] + '">' + esc(x.n) + '</span>').join('');
    h += '<div class="bloc" id="sembra"><h2>Què pots sembrar ara?</h2><p>' + (TS.sol ? 'La terra, a 6 cm de fondària, estarà de mitjana a <b>' + nf(TS.v, 1) + ' °C</b> els propers 3 dies (mínima de ' + nf(TS.min, 1) + ' °C).' : 'No tenim la temperatura de la terra: fem servir la de l\'aire, <b>' + nf(TS.v, 1) + ' °C</b> de mitjana els propers 3 dies.') + ' Cada llavor necessita una temperatura mínima per germinar.</p>' +
      [['Bon moment', ['be']], ['Germinen, però a poc a poc', ['lent', 'calor']], ['Encara no', ['no', 'gel']]].map(([t, es]) => { const g = grup(es); return g ? '<div class="sembra-g"><b>' + t + '</b><div>' + g + '</div></div>' : ''; }).join('') +
      '<details><summary>Temperatures de cada cultiu</summary><div class="taula"><table class="sembra"><thead><tr><th>Cultiu</th><th>Mínima</th><th>Bona</th><th>Ara</th></tr></thead><tbody>' + S.map(x => '<tr><td>' + esc(x.n) + '</td><td>' + x.min + ' °C</td><td>' + x.a + '–' + x.b + ' °C</td><td><span class="niv ' + EST[x.e][1] + '">' + EST[x.e][0] + '</span></td></tr>').join('') + '</tbody></table></div></details>' +
      '<p class="m">Temperatures de germinació de referència (Harrington). Les plantes que no aguanten el fred (tomàquet, pebrot, mongeta, carbassó, meló…) necessiten la terra a la temperatura bona i nits de més de 8 °C; al planter, a cobert, et pots avançar unes setmanes. Abans de trasplantar-les, espera que no hi hagi risc de glaçada.</p>' + fontPrev(P) + '</div>'; }
  // Hores de fred
  if (P.fred !== undefined && P.fred_des) h += '<div class="bloc" id="fred"><h2>Hores de fred</h2><div class="xifra"><b data-compte="' + P.fred + '">0</b><span>hores per sota de 7 °C des del ' + esc(fmtData(P.fred_des)) + '</span></div>' +
    '<p>L\'avellaner, l\'ametller i molts fruiters necessiten acumular fred a l\'hivern per brotar i florir bé. Si en falten, la brotada és irregular i hi ha menys flor. L\'ametller i les varietats primerenques de presseguer en necessiten poques; la pomera, el cirerer i l\'avellaner, moltes més. Cada varietat té la seva xifra: consulta-la al viver.</p><p class="m">Càlcul d\'Aura amb dades horàries del model, orientatiu.</p>' + font('Open-Meteo, temperatura horària', 'https://open-meteo.com/') + '</div>';
  h += blocLlunaCamp(k);
  // Normes i eines
  const nitr = indDe(k).nitr, cat = esCat(k), mes = new Date().getMonth() + 1, dia = new Date().getDate(), focProhibit = (mes > 3 || (mes === 3 && dia >= 15)) && (mes < 10 || (mes === 10 && dia <= 15));
  h += '<div class="bloc"><h2>Normes i eines</h2><ul class="com-llista">' +
    '<li>' + ico('fons') + '<div><b>Productes fitosanitaris</b>: ' + (pf.escala === 'casa' ? 'a l\'hort o al jardí de casa només pots fer servir productes autoritzats per a usuaris no professionals (a l\'etiqueta diu «jardineria exterior domèstica»).' : 'per fer servir productes d\'ús professional cal el carnet d\'aplicador, anotar cada tractament al quadern d\'explotació i aplicar la gestió integrada de plagues.') + ' Comprova que el producte està autoritzat per al teu cultiu al ' + enllac('https://www.mapa.gob.es/ca/agricultura/temas/sanidad-vegetal/productos-fitosanitarios/registro-productos', 'Registre de productes fitosanitaris') + '.</div></li>' +
    '<li>' + ico('aigua') + '<div><b>Nitrats</b>: ' + (!cat ? 'cada comunitat autònoma designa les seves zones vulnerables a nitrats i el seu programa d\'actuació: consulta-ho a la conselleria d\'agricultura.' : nitr ? esc(m.n) + ' és zona vulnerable per nitrats d\'origen agrari (' + esc(nitr) + '). Hi ha límits per als adobs i els fems i calendaris d\'aplicació. <a href="#/fons">Més informació</a>.' : esc(m.n) + ' no és zona vulnerable per nitrats, però les bones pràctiques d\'adobat també hi compten.') + '</div></li>' +
    '<li>' + ico('foc') + '<div><b>Cremes</b>: ' + (!cat ? 'cada comunitat fixa l\'època de perill d\'incendi i com es comuniquen les cremes de restes agrícoles.' : focProhibit ? 'del 15 de març al 15 d\'octubre no es pot encendre foc als terrenys forestals ni a la franja que els envolta.' : 'ara som fora del període del 15 de març al 15 d\'octubre en què no es pot encendre foc als terrenys forestals ni a la franja que els envolta.') + ' Abans de cremar restes de poda, informa\'t a l\'ajuntament, i no cremis mai amb vent.</div></li>' +
    '<li>' + ico('camp') + '<div><b>Avisos de plagues</b>: ' + (cat ? enllac('https://ruralcat.gencat.cat/web/guest/sanitat_vegetal', 'Sanitat Vegetal (RuralCat)') : 'el servei de sanitat vegetal de la teva comunitat autònoma') + ' · ' + enllac('https://www.mapa.gob.es/ca/agricultura/temas/sanidad-vegetal/productos-fitosanitarios/guias-gestion-plagas', 'Guies de gestió integrada de plagues per cultiu (Ministeri d\'Agricultura)') + '.</div></li>' +
    '<li>' + ico('gota') + '<div><b>Reg</b>: ' + (cat ? enllac('https://ruralcat.gencat.cat/web/guest/oficina-del-regant', 'Oficina del Regant (RuralCat)') + ' · ' + enllac('https://ruralcat.gencat.cat/agrometeo', 'Agrometeorologia (RuralCat)') : enllac('https://servicio.mapa.gob.es/websiar/', 'SiAR, Sistema d\'Informació Agroclimàtica per al Regadiu (Ministeri d\'Agricultura)')) + '.</div></li>' +
    '<li>' + ico('vent') + '<div><b>Avisos meteorològics oficials</b>: ' + (cat ? enllac('https://www.meteo.cat/', 'Meteocat') : enllac('https://www.aemet.es/', 'AEMET')) + '.</div></li></ul></div>';
  return h + '</section>';
}
const llistaY = a => a.length <= 1 ? (a[0] || '') : a.slice(0, -1).join(', ') + ' i ' + a[a.length - 1];
function postCamp() {
  lligarPerfil();
  document.querySelectorAll('.tl[href^="#"]:not([href^="#/"])').forEach(a => a.addEventListener('click', ev => { const el = $(a.getAttribute('href')); if (el) { ev.preventDefault(); el.scrollIntoView({ behavior: movimentReduit() ? 'auto' : 'smooth', block: 'start' }); } }));
}

// ------------------------------------------------------------------ Pàgina: Quan pots tractar?
// Diferència psicromètrica (ΔT): temperatura menys la del termòmetre humit (fórmula de Stull). Bona entre 2 i 8 °C
function deltaT(T, RH) {
  if (T === null || RH === null || RH < 5) return null;
  const tw = T * Math.atan(0.151977 * Math.sqrt(RH + 8.313659)) + Math.atan(T + RH) - Math.atan(RH - 1.676331) + 0.00391838 * Math.pow(RH, 1.5) * Math.atan(0.023101 * RH) - 4.686035;
  return T - tw;
}
function pgCampTractar() {
  const k = E.muni, P = previsio(k), hs = horesPrev(P, 72), pf = perfilCamp(), c = cultDe(pf);
  let h = '<section class="pg detall">' + tornaCamp();
  if (!hs.length) return h + '<h1>Quan pots tractar?</h1><p class="sub">Cal la previsió hora a hora, que Aura carrega en directe quan obres la web. Torna-ho a provar en uns minuts.</p></section>';
  const fin = finestres(hs), avui = isoLocal(new Date()), fa = fin.filter(([a]) => isoLocal(a) === avui), ara = condTractar(hs[0], hs.slice(1, 3));
  h += '<div class="cap-detall" style="--c:' + COLORS_ANELL.camp + '"><div class="cap-ico">' + ico('camp') + '</div><div><p class="eyebrow">' + ico('camp') + 'Quan pots tractar?</p><h1>' + esc(fa.length ? 'Avui, ' + fmtTram(fa[0]).replace(/^avui /, '') : fin.length ? 'Millor ' + fmtTram(fin[0]) : 'Cap bona finestra en 3 dies') + '</h1>' +
    '<p class="sub">Ara mateix: ' + esc(ara[1].toLowerCase()) + '. Les finestres bones són de dia (de 7 a 20 h), de 2 hores o més, amb vent fluix, sense pluja i amb temperatura i humitat adequades.</p></div></div>';
  h += '<div class="bloc"><h2>Properes finestres bones</h2>' + (fin.length ? '<ul class="finestres">' + fin.slice(0, 6).map(t => '<li>' + ico('camp') + '<b>' + esc(fmtTram(t)) + '</b><span class="m">' + t[2].length + ' hores · vent ' + nf(Math.min(...t[2].map(x => x.v))) + '–' + nf(Math.max(...t[2].map(x => x.v))) + ' km/h · ' + nf(Math.min(...t[2].map(x => x.temp))) + '–' + nf(Math.max(...t[2].map(x => x.temp))) + ' °C</span></li>').join('') + '</ul>' : '<p>Cap finestra de 2 hores seguides amb bones condicions de dia en les properes 72 hores.</p>') +
    '<div class="franja f72" role="img" aria-label="Condicions per tractar hora a hora les properes 72 hores">' + hs.map((x, i) => { const [cc, t] = condTractar(x, hs.slice(i + 1, i + 3)); return '<i class="' + (x.t.getHours() < 7 || x.t.getHours() >= 20 ? 'nit' : '') + '" style="background-color:' + COND[cc][1] + '" data-tip="' + esc(nomDia(isoLocal(x.t)) + ', ' + horaH(x.t) + ': ' + t + ' · vent ' + nf(x.v) + ' km/h, ratxes ' + nf(x.r) + ', ' + nf(x.temp) + ' °C, humitat ' + x.hr + '%, pluja ' + x.pp + '%') + '"></i>'; }).join('') + '</div>' +
    '<div class="franja-d">' + marquesDia(hs.map(x => x.t)).map(([i, t]) => '<span style="left:' + (i / hs.length * 100).toFixed(1) + '%">' + esc(t) + '</span>').join('') + '</div>' +
    '<p class="llegenda-g">' + Object.values(COND).map(([t, col]) => '<span><i class="lg" style="background:' + col + '"></i>' + t + '</span>').join('') + '<span><i class="lg nitlg"></i>de nit</span></p>' + fontPrev(P) + '</div>';
  // Abans de la pluja que infecta
  const grup = c ? c.g : '', infec = plaguesActives(k, grup, false, c ? c.id : '').filter(x => x.r && x.r[0] === 'alt' && x.r[2] && !['clima'].includes(x.p.tp));
  if (infec.length) h += '<div class="bloc"><h2>Si vols protegir abans de la infecció</h2><p>Els tractaments contra els fongs funcionen sobretot <b>abans</b> de la pluja o la humitat que infecta. Segons la previsió:</p><ul class="com-llista">' + infec.slice(0, 5).map(({ p, r }) => {
    const lim = r[2], ab = fin.filter(([a]) => isoLocal(a) < lim || (isoLocal(a) === lim && a.getHours() < 10));
    return '<li>' + ico('fons') + '<div><b>' + esc(p.n) + '</b> · infecció possible ' + esc(nomDia(lim)) + '. ' + (ab.length ? 'Finestra bona abans: <b>' + esc(fmtTram(ab[ab.length - 1])) + '</b>.' : lim <= avui ? 'Ja hi som: si cal, consulta un tècnic sobre tractaments curatius.' : 'No hi ha cap finestra bona abans: la previsió hora a hora arriba fins a ' + esc(nomDia(isoLocal(hs[hs.length - 1].t))) + '.') + '</div></li>'; }).join('') + '</ul><p class="m">Detall de cada malaltia a <a href="#/camp-salut">Plagues i malalties</a>.</p></div>';
  // Taula hora a hora (dies)
  const H = horesPerDia(hs.filter(x => x.t.getHours() >= 7 && x.t.getHours() < 21));
  h += '<div class="bloc"><h2>Hora a hora, de dia</h2><p class="m">ΔT és la diferència entre la temperatura i la del termòmetre humit: diu com de ràpid s\'evaporen les gotes. Entre 2 i 8 °C és l\'ideal; per sobre de 10 °C les gotes s\'evaporen abans d\'arribar a la planta; per sota de 2 °C, amb calma, hi pot haver inversió tèrmica.</p>' +
    Object.entries(H).slice(0, 3).map(([d, xs]) => '<h3>' + esc(majus(nomDia(d))) + '</h3><div class="taula"><table class="hores"><thead><tr><th>Hora</th><th>Vent (ratxes)</th><th>°C</th><th>Humitat</th><th>ΔT</th><th>Pluja</th><th>Per tractar</th></tr></thead><tbody>' +
      xs.map(x => { const i = hs.indexOf(x), [cc, t] = condTractar(x, hs.slice(i + 1, i + 3)), dt = deltaT(x.temp, x.hr);
        return '<tr><td>' + x.t.getHours() + ' h</td><td>' + nf(x.v) + ' (' + nf(x.r) + ') km/h</td><td>' + nf(x.temp) + '</td><td>' + (x.hr ?? '–') + '%</td><td' + (dt !== null && (dt > 10 || dt < 2) ? ' class="av"' : '') + '>' + (dt === null ? '–' : nf(dt, 1)) + '</td><td>' + (x.pp ?? '–') + '%</td><td><span class="punt" style="background:' + COND[cc][1] + '"></span> ' + esc(t) + '</td></tr>'; }).join('') + '</tbody></table></div>').join('') + '</div>';
  // Què vol dir cada condició
  h += '<div class="bloc"><h2>Per què importa el temps quan tractes</h2><ul class="com-llista">' +
    '<li>' + ico('vent') + '<div><b>Vent</b>: amb més de 15 km/h (o ratxes de més de 25) el producte va a parar on no toca (deriva): perds eficàcia i pots afectar veïns, rius o abelles. L\'ideal és entre 2 i 11 km/h.</div></li>' +
    '<li>' + ico('vent') + '<div><b>Calma total</b>: sembla ideal, però sovint hi ha inversió tèrmica (aire fred a terra, sobretot a la matinada i al vespre) i les gotes fines queden suspeses i se\'n van lluny.</div></li>' +
    '<li>' + ico('pluja') + '<div><b>Pluja</b>: renta el producte. Cada etiqueta diu quantes hores sense pluja necessita (sovint, d\'1 a 6). Aura demana que no plogui ni aquella hora ni les dues següents.</div></li>' +
    '<li>' + ico('calor') + '<div><b>Calor</b>: amb més de 25 °C les gotes s\'evaporen, l\'eficàcia baixa i alguns productes cremen les fulles (el sofre i els olis, per sobre de 30 °C). Tracta a primera hora del matí o al vespre.</div></li>' +
    '<li>' + ico('gel') + '<div><b>Fred</b>: per sota de 4 °C molts productes gairebé no fan efecte i la planta no els absorbeix. No tractis abans d\'una glaçada.</div></li>' +
    '<li>' + ico('gota') + '<div><b>Aire sec</b>: amb menys del 40% d\'humitat (o ΔT de més de 10 °C) les gotes s\'evaporen abans d\'arribar.</div></li></ul>' +
    '<details><summary>Segons el tipus de producte</summary><ul class="llista"><li><b>Fungicides preventius</b> (coure, sofre…): abans de la pluja que pot infectar; necessiten assecar-se sobre la fulla. El sofre, mai amb més de 30 °C.</li><li><b>Fungicides sistèmics</b>: entren dins la planta en unes hores; l\'etiqueta diu quantes hores sense pluja necessiten.</li>' +
    '<li><b>Insecticides</b>: quan els avisos o les trampes diuen que la plaga és al seu moment feble. Mai amb flors obertes i abelles: si cal, al vespre, quan no volen.</li><li><b>Herbicides</b>: sense vent, amb l\'herba creixent (ni seca ni glaçada) i sense pluja en unes 6 hores.</li><li><b>Adobs foliars</b>: a primera hora o al vespre, amb menys de 25 °C.</li><li><b>Olis</b>: ni amb més de 30 °C ni amb risc de glaçada, i mai barrejats amb sofre.</li></ul></details></div>';
  h += '<div class="bloc"><h2>Seguretat</h2><ul class="llista"><li>Llegeix l\'etiqueta: la dosi, el termini de seguretat (dies entre tractar i collir) i l\'equip de protecció.</li><li>No tractis a prop de pous, rius o basses, i respecta la franja sense tractar que digui l\'etiqueta.</li><li>' + (pf.escala === 'casa' ? 'A casa, només productes d\'ús no professional («jardineria exterior domèstica»).' : 'Anota cada tractament al quadern d\'explotació.') + '</li><li>Renta l\'equip lluny de l\'aigua i porta els envasos buits al punt de recollida.</li></ul>' +
    '<p class="m">Criteris generals de bones pràctiques per reduir la deriva i perdre menys producte; no substitueixen l\'etiqueta ni els avisos de Sanitat Vegetal.</p></div>';
  return h + '</section>';
}

// ------------------------------------------------------------------ Pàgina: Plagues i malalties
function pgCampSalut() {
  const k = E.muni, pf = perfilCamp(), c = cultDe(pf), mes = new Date().getMonth() + 1, seg = mes % 12 + 1;
  if (E.fc === undefined) E.fc = c ? c.g : '';
  const grup = E.fc, totes = !!E.fcTot, nomesMeu = c && grup === c.g, act = plaguesActives(k, grup, totes, nomesMeu ? c.id : ''), alt = act.filter(x => x.r && x.r[0] === 'alt').length;
  let h = '<section class="pg detall">' + tornaCamp() + '<div class="cap-detall" style="--c:' + COLORS_ANELL.camp + '"><div class="cap-ico">' + ico('fons') + '</div><div><p class="eyebrow">' + ico('fons') + 'Plagues i malalties</p><h1>' + (alt ? alt + ' amb risc alt aquesta setmana' : 'Què vigilar ' + esc(MESOS_DE[mes - 1])) + '</h1>' +
    '<p class="sub">El que toca vigilar ' + esc(MESOS_DE[mes - 1]) + ' i ' + esc(MESOS_DE[seg - 1]) + '. Quan el risc depèn del temps, Aura el calcula amb la previsió: hores de fulla mullada, temperatura i pluja.</p></div></div>';
  h += '<div class="chips">' + GRUPS.map(([g, t]) => { const q = PLAGUES.filter(p => (!g || p.c.includes(g)) && (!(c && g === c.g) || !p.cu || p.cu.includes(c.id)) && (totes || p.m.includes(mes) || p.m.includes(seg))).length; return q ? '<button class="chip" data-fc="' + g + '" aria-pressed="' + (grup === g) + '">' + esc(c && g === c.g ? c.n : t) + ' <small>' + q + '</small></button>' : ''; }).join('') +
    '<button class="chip" id="fcTot" aria-pressed="' + totes + '">' + ico('fons') + (totes ? 'Totes les de l\'any' : 'Veure totes les de l\'any') + '</button></div>';
  h += '<div class="plagues pl-g">' + act.map(({ p, r, ara }) => '<div class="plaga' + (r ? ' ' + NIV[r[0]][1] : '') + '"><div class="plaga-cap"><span class="tag">' + esc(TIPUS_P[p.tp] || '') + '</span>' + (r ? '<span class="niv ' + NIV[r[0]][1] + '">' + NIV[r[0]][0] + '</span>' : ara ? '' : '<span class="niv info">' + (p.m.includes(seg) ? 'El mes que ve' : 'Fora d\'època') + '</span>') + '</div>' +
    '<b>' + esc(p.n) + '</b>' + (p.s ? ' <i class="m">' + esc(p.s) + '</i>' : '') + (p.obl ? '<p class="obl">' + ico('reporta') + 'Control oficial: si la sospites, avisa Sanitat Vegetal</p>' : '') + (r ? '<p class="per">' + esc(r[1]) + '</p>' : '') + '<p class="m">' + esc(p.q) + '</p>' +
    '<details><summary>Com reconèixer-la i què fer</summary>' + (p.sim ? '<p><b>Com es veu.</b> ' + esc(p.sim) + '</p>' : '') + (p.fav ? '<p><b>Quan apareix.</b> ' + esc(p.fav) + '</p>' : '') + (p.fer.length ? '<p><b>Què fer.</b></p><ul class="llista">' + p.fer.map(f => '<li>' + esc(f) + '</li>').join('') + '</ul>' : '') + (p.tr ? '<p><b>Si cal tractar.</b> ' + esc(p.tr) + '</p>' : '') + '<p class="m">Cultius: ' + esc(p.c.map(g => (GRUPS.find(x => x[0] === g) || ['', g])[1].toLowerCase()).join(', ')) + '.</p></details>' +
    '<div class="mesos" aria-label="Mesos de risc">' + MESOS.map((x, i) => '<i class="' + (p.m.includes(i + 1) ? 'on' : '') + (i + 1 === mes ? ' ara' : '') + '" title="' + esc(x) + '"></i>').join('') + '</div></div>').join('') + '</div>';
  h += '<div class="bloc"><h2>Abans de fer res</h2><ul class="llista"><li><b>Observa</b>: mira les plantes un cop per setmana (el revers de les fulles, els brots, els fruits). Les trampes diuen quan arriba una plaga.</li><li><b>Prevé</b>: poda per airejar, rega a peu de planta, no et passis d\'adob nitrogenat i treu les restes malaltes.</li><li><b>Deixa treballar els aliats</b>: marietes, crisopes, sírfids, ocells i ratpenats se\'n mengen moltes. Els insecticides també els maten.</li><li><b>Tracta només si cal</b> i amb el producte adequat: ' + (pf.escala === 'casa' ? 'a casa, només els d\'ús no professional («jardineria exterior domèstica»).' : 'amb carnet d\'aplicador i anotant-ho al quadern d\'explotació.') + ' Mira el millor moment a <a href="#/camp-tractar">Quan pots tractar</a>.</li></ul>' +
    '<p class="m">Orientatiu: els riscos surten de regles de sanitat vegetal aplicades a la previsió (taula de Mills, regla dels tres deus, criteri Hutton, índex de Gubler i Thomas…), no de l\'observació del teu camp. Avisos oficials: ' + (esCat(k) ? enllac('https://ruralcat.gencat.cat/web/guest/sanitat_vegetal', 'Sanitat Vegetal (RuralCat)') : 'servei de sanitat vegetal de la teva comunitat') + ' · ' + enllac('https://www.mapa.gob.es/ca/agricultura/temas/sanidad-vegetal/productos-fitosanitarios/guias-gestion-plagas', 'guies de gestió integrada de plagues') + '.</p></div>';
  return h + '</section>';
}
function postCampSalut() {
  document.querySelectorAll('[data-fc]').forEach(b => b.addEventListener('click', () => { E.fc = b.dataset.fc; renderitzar(true); }));
  const t = $('#fcTot'); if (t) t.addEventListener('click', () => { E.fcTot = !E.fcTot; renderitzar(true); });
}

// ------------------------------------------------------------------ Pàgina: Reg
function pgCampReg() {
  const k = E.muni, pf = perfilCamp(), c = cultDe(pf), N = necessitatAigua(k, pf), Rs = reservaSol(k, pf), P = previsio(k), sol = SOLS[pf.sol] || SOLS.nosap, marc = marcDe(pf);
  let h = '<section class="pg detall">' + tornaCamp();
  if (!N) return h + '<h1>Quant has de regar?</h1><p class="sub">No tenim la previsió per a aquest municipi.</p></section>';
  const F = pf.reg === 'seca' ? null : fraseReg(N, pf), nv = Rs ? nivReserva(Rs.ara) : null;
  h += '<div class="cap-detall" style="--c:' + COLORS_ANELL.aigua + '"><div class="cap-ico">' + ico('gota') + '</div><div><p class="eyebrow">' + ico('gota') + (pf.reg === 'seca' ? 'Aigua al sòl' : 'Quant has de regar?') + '</p><h1>' + esc(F ? F.gran : Rs ? nf(Rs.ara, 0) + '% d\'aigua útil al sòl' : 'Secà') + '</h1>' +
    '<p class="sub">' + esc(F ? F.que : nv ? nv[2] : '') + '</p></div></div>';
  h += barraPerfil();
  // Números clau
  h += '<div class="bloc"><h2>Els propers 7 dies' + (c ? ' per a ' + esc(c.n.toLowerCase()) : '') + '</h2><div class="quatre">' +
    [['sol', l2(N.sEtc) + ' l/m²', 'aigua que gastarà ' + (c ? 'el cultiu' : 'una gespa') + ' (ET0 × Kc)'], ['pluja', l2(N.sP) + ' l/m²', 'pluja prevista que aprofitarà'], ['gota', l2(N.net) + ' l/m²', 'el que falta (necessitat neta)'],
      ['camp', pf.reg === 'seca' ? '—' : l2(N.brut) + ' l/m²', pf.reg === 'seca' ? 'secà: no regues' : 'a aplicar amb ' + REGS[pf.reg].n.toLowerCase() + ' (eficiència ' + nf(REGS[pf.reg].ef * 100, 0) + '%)']].map(([ic, v, t]) => '<div class="q">' + ico(ic) + '<b>' + esc(v) + '</b><span>' + esc(t) + '</span></div>').join('') + '</div>';
  if (c && c.t !== 'test' && pf.reg !== 'seca' && N.net >= 1 && N.kcAra > 0) h += '<p><b>Com repartir-ho</b>: ' + esc(F.que) + ' Cada reg, com a màxim ' + l2(N.raw / REGS[pf.reg].ef) + ' l/m²: més aigua de cop se n\'aniria per sota de les arrels en un sòl ' + esc(nomSol(sol)) + '.' + (marc ? ' Amb un marc de ' + nf(marc) + ' m² per arbre, 1 l/m² són ' + nf(marc) + ' litres per arbre.' : '') + (pf.escala === 'finca' ? ' A la finca: 1 l/m² = 10 m³/ha.' : ' A l\'hort: 1 l/m² és una ampolla d\'1 litre per cada metre quadrat.') + '</p>';
  h += '<div class="taula"><table class="reg"><thead><tr><th>Dia</th><th>ET0</th><th>Kc</th><th>Gasta</th><th>Pluja</th><th>Aprofita</th></tr></thead><tbody>' + N.ds.map((d, i) => '<tr><td>' + esc(majus(nomDia(d.d))) + '</td><td>' + l2(d.et0 || 0) + '</td><td>' + nf(N.kcs[i], 2) + '</td><td>' + l2(N.etc[i]) + '</td><td>' + l2(d.p || 0) + '</td><td>' + l2(N.pef[i]) + '</td></tr>').join('') + '</tbody></table></div>' +
    '<p class="m">Tot en litres per m² (= mm). Kc d\'aquest mes per a ' + esc(c ? c.n.toLowerCase() : 'gespa de referència') + ': ' + (N.kcAra ? nf(N.kcAra, 2) : '0 (' + (c && ['hort', 'extensiu'].includes(c.t) ? 'fora de temporada' : 'en repòs') + ')') + (c && c.aprox ? ' (aproximat: la FAO no en dona valors propis)' : '') + '. Aura no compta les pluges de menys de 2 l/m² (s\'evaporen) i de la resta en compta el 80%.</p>' + fontPrev(P) + '</div>';
  // Reserva del sòl
  if (Rs) { h += '<div class="bloc"><h2>Aigua al sòl si no regues</h2><div class="xifra"><span class="sw gran" style="background:' + ESTAT[nv[1]][1] + '"></span><b>' + nf(Rs.ara, 0) + '%</b><span>de l\'aigua útil que hi cap a l\'abast de les arrels (' + nf(Rs.taw, 0) + ' l/m² en un sòl ' + esc(nomSol(sol)) + ')</span></div>' +
      '<p>' + esc(nv[2]) + ' Si les previsions es compleixen, d\'aquí a 7 dies quedarà el <b>' + nf(Rs.fi, 0) + '%</b>.' + (pf.reg !== 'seca' ? ' Si has regat, el sòl en té més: aquest càlcul només compta la pluja.' : '') + '</p>' +
      '<div class="graf" id="gReserva"></div>' + llegendaS([{ nom: 'aigua útil al sòl (%)', color: 'var(--c-aigua)' }]) +
      '<p class="m">Balanç diari: la pluja aprofitable entra i el que gasta el cultiu surt, fins a la capacitat del sòl. Comença fa ' + Rs.B.dies.length + ' dies a mitges (no sabem com estava abans); una pluja forta l\'omple. La zona ombrejada és la previsió. Per sota del ' + nf(100 - (c ? c.p : .5) * 100, 0) + '% el cultiu comença a patir.</p>' +
      (Rs.B.font === 'xema' ? font('Meteocat, estació de ' + nomEst(Rs.B.est.nome) + (Rs.B.dist >= 1 ? ' (a ' + nf(Rs.B.dist) + ' km)' : ''), 'https://analisi.transparenciacatalunya.cat/d/7bvh-jvq2') : fontPrev(P)) + '</div>'; }
  // ET0 explicada
  h += '<div class="bloc"><h2>Què és l\'evapotranspiració (ET0)?</h2><p>És l\'aigua que perd en un dia una gespa ben regada, entre el que s\'evapora de la terra i el que transpiren les fulles. Es mesura en mil·límetres, i <b>1 mm és 1 litre per m²</b>. Depèn del sol, la calor, el vent i la sequedat de l\'aire.</p>' +
    '<p>Cada cultiu en gasta una part, que és el seu <b>coeficient de cultiu (Kc)</b>: un enciam en plena creixença, gairebé tant com la gespa (0,85); una olivera adulta, el 65–70%; una vinya en repòs, gens. <b>Aigua del cultiu = ET0 × Kc</b>.</p>' +
    '<ul class="llista"><li>Menys d\'1 mm al dia: hivern, gairebé no cal regar.</li><li>D\'1 a 2,5: poc.</li><li>De 2,5 a 4: primavera o tardor.</li><li>De 4 a 6: estiu, rega sovint.</li><li>Més de 6: calor i vent, les plantes pateixen de seguida.</li></ul></div>';
  // Sòls
  h += '<div class="bloc"><h2>El teu sòl</h2><p>La terra és com una esponja: com més fina, més aigua guarda, però més a poc a poc l\'absorbeix. Fes la <b>prova de la bola</b>: agafa terra humida i prem-la amb la mà.</p><div class="taula"><table class="sols"><thead><tr><th>Sòl</th><th>Com el reconeixes</th><th>Aigua útil</th><th>Absorbeix</th><th>Com regar</th></tr></thead><tbody>' +
    ['sorrenc', 'franc', 'argilos'].map(s => '<tr' + (pf.sol === s ? ' class="sel"' : '') + '><td><b>' + esc(SOLS[s].n) + '</b></td><td>' + esc(SOLS[s].bola) + '</td><td>' + nf(SOLS[s].taw / 10, 0) + ' l/m² per cada 10 cm</td><td>' + esc(SOLS[s].inf) + ' mm/h</td><td>' + esc(SOLS[s].rec) + '</td></tr>').join('') + '</tbody></table></div>' +
    '<p class="m">Aigua útil: la que la planta pot treure entre la terra ben amarada (capacitat de camp) i quan es pansiria (punt de marciment). Valors mitjans de la FAO-56; la matèria orgànica i les pedres els canvien.</p></div>';
  // Cultius
  const mi = new Date().getMonth();
  h += '<div class="bloc"><h2>Cada cultiu</h2><div class="taula"><table class="cultius"><thead><tr><th>Cultiu</th><th>Kc ara</th><th>Arrels</th><th>Quan no li pot faltar l\'aigua</th></tr></thead><tbody>' +
    CULT.filter(x => x.t !== 'test').map(x => '<tr' + (pf.cultiu === x.id ? ' class="sel"' : '') + '><td><b>' + esc(x.n) + '</b></td><td>' + (x.kc[mi] ? nf(x.kc[mi], 2) : 'repòs') + '</td><td>' + nf(x.zr * 100, 0) + ' cm</td><td>' + esc(x.crit) + '</td></tr>').join('') + '</tbody></table></div>' +
    '<p class="m">Coeficients adaptats de la FAO-56 al calendari mediterrani, per a plantacions adultes que cobreixen bona part del terra; les joves en gasten menys. Arrels: la fondària que convé mullar.</p></div>';
  h += '<div class="bloc"><h2>Consells</h2><ul class="llista">' + (pf.escala === 'casa' ? '<li>Rega a primera hora del matí: s\'evapora menys i les fulles s\'assequen de dia (menys fongs).</li><li>Fes la prova del dit: si els 3–5 primers cm són secs, toca regar.</li><li>Posa encoixinat (palla, fulles, restes de poda triturades): estalvia fins a la meitat de l\'aigua i frena les herbes.</li><li>Rega a peu de planta, sense mullar les fulles.</li><li>Recull l\'aigua de pluja de les teulades.</li>'
    : '<li>Les sondes d\'humitat o els tensiòmetres diuen de veritat quanta aigua hi ha a les arrels: combina-ho amb aquest càlcul.</li><li>Revisa la uniformitat del reg (goters embussats, pressions).</li><li>En olivera, vinya i ametller, el reg deficitari controlat estalvia aigua en les fases que menys ho noten.</li><li>' + (esCat(k) ? 'L\'' + enllac('https://ruralcat.gencat.cat/web/guest/oficina-del-regant', 'Oficina del Regant') + ' publica recomanacions setmanals per comarca i cultiu.' : 'El ' + enllac('https://servicio.mapa.gob.es/websiar/', 'SiAR') + ' té estacions agroclimàtiques per calcular el reg.') + '</li>') + '</ul>' +
    '<p class="m">Càlcul orientatiu amb el mètode de la FAO (Allen i altres, 1998, «Crop evapotranspiration», FAO Irrigation and Drainage Paper 56).</p></div>';
  return h + '</section>';
}
function postCampReg() {
  lligarPerfil();
  const el = $('#gReserva'), Rs = reservaSol(E.muni, perfilCamp()); if (!el || !Rs) return;
  const s = Rs.serie, i0 = s.findIndex(x => x.futur);
  graficHores(el, { n: s.length, un: '%', dec: 0, alt: 140, fixa: [0, 100, [0, 25, 50, 75, 100]], etiqueta: 'Aigua útil al sòl, en percentatge', series: [{ nom: 'aigua útil al sòl', color: 'var(--c-aigua)', v: s.map(x => x.pct) }],
    bandes: i0 >= 0 ? [[i0, s.length - 1, 'var(--eix)']] : [], marques: s.map((x, i) => [i, fmtDM(x.d)]).filter(([i]) => i % 7 === 0), titol: i => fmtData(s[i].d) + (s[i].futur ? ' (previsió)' : ''), extra: i => 'Pluja ' + nf(s[i].p, 1) + ' l/m², ET0 ' + nf(s[i].e, 1) + ' mm' });
}
