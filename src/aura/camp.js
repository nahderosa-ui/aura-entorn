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
  { id: 'flors', n: 'Flors de tall (rosa, clavell, gerbera…)', g: 'flors', t: 'flor', kc: [.60, .60, .70, .85, .95, 1, 1, 1, .90, .80, .70, .60], zr: .4, p: .40, aprox: true,
    crit: "De quan es forma el botó floral fins a collir: amb set, les tiges surten curtes i les flors, petites. Rega sense mullar les flors (botritis)." },
  { id: 'aromatiques', n: 'Aromàtiques mediterrànies (romaní, farigola, lavanda, sàlvia)', g: 'aromatiques', t: 'flor', kc: [.30, .30, .35, .40, .45, .45, .45, .45, .40, .35, .30, .30], zr: .4, p: .60, aprox: true,
    crit: "Només els primers mesos després de plantar. Un cop arrelades aguanten la sequera, i pateixen més per excés d'aigua que per falta." },
  { id: 'aromtendres', n: 'Aromàtiques tendres (alfàbrega, julivert, menta)', g: 'aromatiques', t: 'flor', kc: [.70, .70, .75, .85, .90, .95, .95, .95, .90, .80, .70, .70], zr: .3, p: .35, aprox: true,
    crit: "Tot el cicle: amb set, l'alfàbrega s'espiga i la menta s'endureix. L'alfàbrega només fa de maig a octubre." },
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
const GRUPS_CULT = [['Arbres i vinya', 'arbre'], ['Hort', 'hort'], ['Flors i aromàtiques', 'flor'], ['Extensius', 'extensiu'], ['Jardí i terrassa', 'jardi', 'test']];
// Aigua útil per metre de sòl (FAO-56, taula 19: mitjana de cada textura) i velocitat d'infiltració orientativa
const SOLS = {
  franc: { n: 'Franc (mitjà)', taw: 150, inf: '10–20', bola: "Amb la terra humida fas una bola que s'esmicola en pressionar-la.", rec: "És el sòl que guarda millor l'aigua sense entollar-se. Rega a fons i espaiat." },
  sorrenc: { n: 'Sorrenc (lleuger)', taw: 80, inf: 'més de 30', bola: "La terra humida no fa bola: s'escorre entre els dits.", rec: "L'aigua hi passa de pressa i se'n va avall: rega menys quantitat i més sovint. L'adob també es renta." },
  argilos: { n: 'Argilós (pesat)', taw: 160, inf: '1–5', bola: "Amb la terra humida fas un cordó llarg, llis i enganxós.", rec: "Guarda molta aigua però l'absorbeix a poc a poc: rega lentament (o en dues tandes) perquè no s'entolli, i no hi entris amb màquines si és xop." },
  nosap: { n: 'No ho sé', taw: 150, inf: '10–20', bola: '', rec: "Aura ho calcula com si fos franc, el més habitual. Fes la prova de la bola per saber-ho." } };
const REGS = { degoteig: { n: 'Degoteig', ef: .90 }, aspersio: { n: 'Aspersió o microaspersió', ef: .75 }, manta: { n: 'A manta (per inundació)', ef: .60 }, ma: { n: 'Mànega o regadora', ef: .80 }, seca: { n: 'Secà (no rego)', ef: 1 } };
// Temperatura mínima de la terra per germinar i interval bo (Harrington, Universitat de Califòrnia); gel: no aguanta les glaçades
const SEMBRA = [['Enciam', 2, 4, 27], ['Espinac', 2, 7, 24], ['Ceba', 2, 10, 35], ['Pèsol', 4, 4, 24], ['Fava', 4, 5, 20], ['Pastanaga', 4, 7, 29], ['Rave', 4, 7, 32], ['Col i bròquil', 4, 7, 35], ['Bleda', 4, 10, 29],
  ['Tomàquet', 10, 16, 29, 1], ['Blat de moro', 10, 16, 35, 1], ['Mongeta', 16, 16, 29, 1], ['Pebrot', 16, 18, 35, 1], ['Albergínia', 16, 24, 32, 1], ['Cogombre', 16, 16, 35, 1], ['Carbassó', 16, 21, 35, 1], ['Meló i síndria', 16, 21, 35, 1], ['Julivert', 4, 10, 29], ['Alfàbrega', 10, 20, 30, 1], ['Gira-sol', 8, 15, 30, 1], ['Zínnia', 16, 21, 30, 1]];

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
  if (n && pf.reg === 'ma' && c && ['hort', 'flor'].includes(c.t)) n = Math.max(n, diari > 3 ? 4 : 2);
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
const GRUPS = [['', 'Tots'], ['olivera', 'Olivera'], ['vinya', 'Vinya'], ['fruiters', 'Ametller i fruiters de pinyol'], ['avellaner', 'Avellaner'], ['pomera', 'Pomera i perera'], ['citrics', 'Cítrics'], ['cereals', 'Cereals'], ['horta', 'Hort'], ['flors', 'Flors de tall'], ['aromatiques', 'Aromàtiques'], ['jardi', 'Jardí i casa']];
const TIPUS_P = { fong: 'Fong', bacteri: 'Bacteri', insecte: 'Insecte', acar: 'Àcar', fitoplasma: 'Fitoplasma', mollusc: 'Mol·lusc', clima: 'Temps', maneig: 'Maneig' };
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
  { id: 'xylella', c: ['olivera', 'fruiters', 'vinya', 'citrics', 'aromatiques', 'jardi'], n: 'Xylella fastidiosa', s: 'Xylella fastidiosa', tp: 'bacteri', m: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12], obl: true,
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
  { id: 'botritis', cu: ['vinya', 'tomaquet', 'hort', 'flors'],  c: ['vinya', 'horta', 'flors'], n: 'Botritis (podridura grisa)', s: 'Botrytis cinerea', tp: 'fong', m: [5, 6, 8, 9, 10], r: RISC.botritis,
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
  { id: 'pugo', c: ['fruiters', 'pomera', 'citrics', 'horta', 'flors', 'aromatiques', 'jardi'], n: 'Pugons', s: 'Àfids (diverses espècies)', tp: 'insecte', m: [3, 4, 5, 6], r: RISC.temps(12, 25, 3, 'el pugó es multiplica de pressa.'),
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
  { id: 'aranyeta', c: ['citrics', 'horta', 'flors', 'aromatiques', 'jardi'], n: 'Aranya roja', s: 'Tetranychus urticae', tp: 'acar', m: [6, 7, 8, 9], r: RISC.calorSeca,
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
  { id: 'caragols', cu: ['enciam', 'hort', 'ceba', 'testos', 'jardi', 'gespa', 'flors', 'aromtendres'],  c: ['horta', 'flors', 'aromatiques', 'jardi'], n: 'Caragols i llimacs', s: '', tp: 'mollusc', m: [10, 11, 12, 1, 2, 3, 4, 5], r: RISC.pluja(2, 'sortiran: protegeix el planter.'),
    q: "Es mengen el planter.", sim: "Forats a les fulles i rastres brillants.", fav: "Nits humides i després de ploure.", fer: ["Cull-los al vespre amb llanterna.", "Barreres de cendra o closca d'ou al voltant del planter.", "Trampes amb cervesa."], tr: "Hi ha esquers de fosfat fèrric, menys tòxics per a gossos i ocells." },
  { id: 'tuta', cu: ['tomaquet', 'hort'],  c: ['horta'], n: 'Tuta del tomàquet', s: 'Tuta absoluta', tp: 'insecte', m: [5, 6, 7, 8, 9, 10], r: RISC.temps(18, 30, 3, 'calor bona per a la tuta.'),
    q: "Galeries a les fulles i els tomàquets.", sim: "Galeries blanquinoses a les fulles i forats als tomàquets.", fav: "Calor.", fer: ["Trampes de feromona.", "Treu les fulles minades."], tr: "Hi ha productes biològics (Bacillus thuringiensis) i insectes depredadors." },
  { id: 'moscablanca', cu: ['tomaquet', 'pebrot', 'carbasso', 'mongeta', 'hort', 'testos', 'jardi', 'flors', 'aromtendres'],  c: ['horta', 'flors', 'aromatiques', 'jardi'], n: 'Mosca blanca', s: 'Trialeurodes vaporariorum i Bemisia tabaci', tp: 'insecte', m: [5, 6, 7, 8, 9, 10], r: RISC.temps(20, 32, 3, 'la mosca blanca es multiplica.'),
    q: "Mosquetes blanques al revers de les fulles.", sim: "Mosquetes blanques que s'aixequen en tocar la planta; melassa i negreta.", fav: "Calor i llocs tancats (hivernacles, terrasses).", fer: ["Trampes adhesives grogues.", "Treu les fulles de baix plenes de larves."], tr: "Sabó potàssic o enemics naturals." },
  { id: 'escarabat', cu: ['patata', 'pebrot', 'hort'],  c: ['horta'], n: 'Escarabat de la patata', s: 'Leptinotarsa decemlineata', tp: 'insecte', m: [4, 5, 6, 7, 8],
    q: "Escarabats ratllats que es mengen les fulles.", sim: "Escarabats ratllats de groc i negre i larves vermelloses que es mengen les fulles de la patata i l'albergínia.", fav: "Primavera i estiu.",
    fer: ["Cull-los a mà i aixafa les postes (ous taronja al revers de les fulles)."], tr: "Només si n'hi ha molts." },
  { id: 'erugacol', cu: ['enciam', 'hort'],  c: ['horta'], n: 'Eruga de la col', s: 'Pieris brassicae i P. rapae', tp: 'insecte', m: [4, 5, 6, 7, 8, 9, 10],
    q: "Forats a les fulles de cols i bròquils.", sim: "Erugues verdes o grogues i negres que fan forats grossos a les fulles.", fav: "De primavera a tardor.",
    fer: ["Mira el revers de les fulles i treu les postes.", "Malla antiinsectes."], tr: "El Bacillus thuringiensis és un insecticida biològic per a erugues." },
  { id: 'gelplanter', cu: ['hort', 'tomaquet', 'pebrot', 'carbasso', 'mongeta', 'enciam', 'patata', 'ceba', 'testos', 'jardi', 'flors', 'aromtendres'],  c: ['horta', 'flors', 'aromatiques', 'jardi'], n: 'Glaçada al planter', s: '', tp: 'clima', m: [11, 12, 1, 2, 3, 4], r: RISC.gelada,
    q: "El fred crema el planter i les plantes tendres.", sim: "Fulles que es tornen fosques i toves l'endemà de la glaçada.", fav: "Nits serenes i sense vent.",
    fer: ["Tapa el planter a la nit amb manta tèrmica o plàstic.", "Rega el dia abans: la terra humida guarda més calor.", "Entra els testos delicats."], tr: "" },
  { id: 'calorextrema', c: ['horta', 'fruiters', 'pomera', 'citrics', 'flors', 'aromatiques', 'jardi'], n: 'Cop de calor', s: '', tp: 'clima', m: [6, 7, 8, 9], r: RISC.calor,
    q: "Fruits cremats i flors que cauen.", sim: "Fruits cremats pel sol, flors que cauen, plantes pansides al migdia.", fav: "Més de 32–35 °C.",
    fer: ["Rega a primera hora.", "Malla d'ombreig a l'hort.", "Encoixinat (palla o restes de poda triturades) perquè la terra no s'escalfi."], tr: "" },
  // Flors de tall i aromàtiques
  { id: 'trips', c: ['flors', 'horta'], cu: ['flors', 'tomaquet', 'pebrot', 'carbasso', 'enciam', 'hort'], n: 'Trips', s: 'Frankliniella occidentalis', tp: 'insecte', m: [4, 5, 6, 7, 8, 9, 10], r: RISC.temps(20, 32, 3, 'calor: el trips es multiplica.'),
    q: "Insectes diminuts que ratllen flors i fulles.", sim: "Flors amb taques blanquinoses o marrons i pètals deformats; fulles platejades amb puntets negres. A més, transmet virus, com el del bronzejat del tomàquet.",
    fav: "Calor i ambient sec, sobretot a l'hivernacle.", fer: ["Trampes adhesives blaves per detectar-lo.", "Hi ha àcars i xinxes depredadors que se'l mengen."], tr: "Al principi, quan les trampes en comencen a capturar." },
  { id: 'fusariflors', c: ['flors'], cu: ['flors'], n: 'Fusariosi (marciment)', s: 'Fusarium oxysporum', tp: 'fong', m: [5, 6, 7, 8, 9, 10],
    q: "La planta es pansa d'un costat i s'asseca.", sim: "Plantes que es pansen per una banda, amb la tija marró per dins (clavell, crisantem, gerbera…).", fav: "Terra calenta i un fong que viu anys al sòl.",
    fer: ["Planta varietats resistents i planter sa.", "Canvia de lloc el cultiu o renova el substrat.", "Arrenca les plantes afectades amb la terra de les arrels."], tr: "Quan apareix ja no es cura: la clau és prevenir." },
  { id: 'mildiualf', c: ['aromatiques'], cu: ['aromtendres', 'aromatiques'], n: "Míldiu de l'alfàbrega", s: 'Peronospora belbahrii', tp: 'fong', m: [6, 7, 8, 9, 10], r: (ds, hs) => riscMullat(ds, hs, 15, 25, 8, 5),
    q: "Fulles grogues amb floridura grisa al revers.", sim: "Fulles que es tornen groguenques entre els nervis i, al revers, una floridura de color gris fosc.", fav: "Nits humides i rosada amb temperatures suaus.",
    fer: ["Rega al matí i a peu de planta.", "Deixa espai entre plantes i treu les fulles afectades."], tr: "A l'hort de casa, millor arrencar les plantes molt afectades i sembrar-ne de noves." },
  { id: 'rovellmenta', c: ['aromatiques'], cu: ['aromtendres', 'aromatiques'], n: 'Rovell de la menta', s: 'Puccinia menthae', tp: 'fong', m: [4, 5, 6, 7, 8, 9], r: RISC.pluja(2, 'la humitat afavoreix el rovell.'),
    q: "Pústules taronja al revers de les fulles.", sim: "Pústules petites, taronja i després marró fosc, al revers de les fulles, que cauen.", fav: "Humitat i reg que mulla les fulles.",
    fer: ["Talla les tiges afectades arran de terra: rebrotaran netes.", "No mullis les fulles en regar."], tr: "Rarament cal: tallar i deixar rebrotar sol ser suficient." },
  { id: 'excesaigua', c: ['aromatiques', 'jardi'], cu: ['aromatiques', 'jardi', 'testos'], n: "Excés d'aigua (podridura d'arrels)", s: 'Asfíxia i fongs del sòl (Phytophthora, Pythium)', tp: 'maneig', m: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12], r: RISC.pluja(20, "si la terra no drena, l'aigua s'entolla a les arrels."),
    q: "Les aromàtiques mediterrànies es moren més per massa aigua que per poca.", sim: "La planta es pansa tot i tenir la terra humida; arrels marrons i toves; base de la tija fosca.", fav: "Terra pesada que no drena, plats de test sempre plens i regar massa sovint.",
    fer: ["Planta-les en terra lleugera, amb sorra o grava.", "Deixa que la terra s'assequi entre regs.", "Buida els plats dels testos."], tr: "No hi ha tractament efectiu: canvia la planta de lloc o de terra." },
  // Jardí i casa
  { id: 'tacanegra', cu: ['jardi', 'testos', 'flors'],  c: ['flors', 'jardi'], n: 'Taca negra del roser', s: 'Diplocarpon rosae', tp: 'fong', m: [4, 5, 6, 7, 8, 9, 10], r: RISC.tavelRoser,
    q: "Taques negres a les fulles del roser.", sim: "Taques negres rodones amb les vores esfilagarsades; les fulles es tornen grogues i cauen.", fav: "Fulla mullada unes 7 hores entre 18 i 24 °C.",
    fer: ["Rega a peu de planta.", "Recull les fulles caigudes."], tr: "Preventius en rosers sensibles quan el temps és humit." },
  { id: 'oidiroser', cu: ['jardi', 'testos', 'flors', 'aromatiques', 'aromtendres'],  c: ['flors', 'aromatiques', 'jardi'], n: 'Oïdi del roser i altres plantes', s: 'Podosphaera pannosa i altres', tp: 'fong', m: [4, 5, 6, 7, 8, 9], r: RISC.temps(15, 27, 3, 'temps bo per a l\'oïdi.'),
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
const SUBNAV_CAMP = [['camp', 'avui', 'Avui al camp'], ['camp-tractar', 'vent', 'Tractar'], ['camp-reg', 'gota', 'Regar'], ['camp-salut', 'fons', 'Plagues i malalties'], ['camp-sembra', 'camp', 'Sembrar'], ['camp-normes', 'info', 'Normes i enllaços']];
const navCamp = actiu => '<nav class="subnav" aria-label="Seccions del camp">' + SUBNAV_CAMP.map(([r, ic, t]) => '<a href="#/' + r + '"' + (r === actiu ? ' aria-current="page"' : '') + '>' + ico(ic) + t + '</a>').join('') + '</nav>';
const capCamp = (ic, eyebrow, titol, sub, color) => '<div class="cap-detall compacte" style="--c:' + (color || COLORS_ANELL.camp) + '"><div class="cap-ico">' + ico(ic) + '</div><div><p class="eyebrow">' + ico(ic) + esc(eyebrow) + '</p><h1>' + esc(titol) + '</h1>' + (sub ? '<p class="sub">' + sub + '</p>' : '') + '</div></div>';
// Bloc plegable: títol sempre visible i contingut en obrir-lo
const plegable = (titol, cos, obert) => '<details class="bloc plegable"' + (obert ? ' open' : '') + '><summary><h2>' + titol + '</h2>' + ico('fletxa') + '</summary>' + cos + '</details>';
const nomSol = s => s.n.toLowerCase().replace(/ \(.*\)$/, '').replace('no ho sé', 'franc');
const marcDe = pf => { const c = cultDe(pf); return c && c.t === 'arbre' ? (pf.marc || c.marc) : 0; };
function barraPerfil() {
  const pf = perfilCamp(), c = cultDe(pf);
  const opc = (v, t, sel) => '<option value="' + esc(v) + '"' + (v === sel ? ' selected' : '') + '>' + esc(t) + '</option>';
  const resum = c ? esc(c.n) + '</b><span>' + esc(['sòl ' + nomSol(SOLS[pf.sol]), REGS[pf.reg].n.toLowerCase(), pf.escala === 'casa' ? 'hort a casa' : 'finca'].join(' · ')) + '</span>' : 'Tria el teu cultiu</b><span>i veuràs què has de fer avui</span>';
  return '<details class="bloc perfil-camp"' + (c ? '' : ' open') + '><summary>' + ico('camp') + '<span class="pc-resum"><b>' + resum + '</span><span class="pc-canvi">' + (c ? 'Canvia' : 'Tria') + '</span></summary>' +
    '<p class="m">Tria-ho una vegada: totes les recomanacions s\'hi adapten. Es guarda només en aquest navegador.</p><div class="pc-camps">' +
    '<label>Cultiu<select id="pfCultiu">' + opc('', '— Tria el teu cultiu —', pf.cultiu) + GRUPS_CULT.map(([t, ...ts]) => '<optgroup label="' + esc(t) + '">' + CULT.filter(x => ts.includes(x.t)).map(x => opc(x.id, x.n, pf.cultiu)).join('') + '</optgroup>').join('') + '</select></label>' +
    '<label>Sòl<select id="pfSol">' + Object.entries(SOLS).map(([k, s]) => opc(k, s.n, pf.sol)).join('') + '</select></label>' +
    '<label>Reg<select id="pfReg">' + Object.entries(REGS).map(([k, r]) => opc(k, r.n, pf.reg)).join('') + '</select></label>' +
    '<div class="pc-esc"><span>Escala</span><div class="seg" role="group" aria-label="Escala"><button type="button" data-esc="casa" aria-pressed="' + (pf.escala === 'casa') + '">Hort a casa</button><button type="button" data-esc="finca" aria-pressed="' + (pf.escala === 'finca') + '">Finca</button></div></div>' +
    (c && c.t === 'arbre' ? '<label>Marc de plantació<span class="amb-u"><input id="pfMarc" type="number" inputmode="decimal" min="1" max="400" step="1" value="' + (pf.marc || c.marc) + '"><small>m² per arbre</small></span></label>' : '') + '</div></details>';
}
function lligarPerfil() {
  const desa = canvi => { const pf = Object.assign(perfilCamp(), canvi); if (canvi.cultiu !== undefined) { pf.marc = 0; E.fc = undefined; } desarPerfil(pf); E.pfObert = true; renderitzar(true); };
  const s = id => $('#' + id);
  if (s('pfCultiu')) s('pfCultiu').addEventListener('change', e => desa({ cultiu: e.target.value }));
  if (s('pfSol')) s('pfSol').addEventListener('change', e => desa({ sol: e.target.value }));
  if (s('pfReg')) s('pfReg').addEventListener('change', e => desa({ reg: e.target.value }));
  if (s('pfMarc')) s('pfMarc').addEventListener('change', e => { const v = +e.target.value; if (v >= 1 && v <= 400) desa({ marc: v }); });
  document.querySelectorAll('[data-esc]').forEach(b => b.addEventListener('click', () => desa({ escala: b.dataset.esc })));
  // Després de canviar una opció, el formulari es queda obert
  const d = $('.perfil-camp'); if (d && E.pfObert) { d.open = true; E.pfObert = false; }
}
// Frase de reg segons el perfil: quant, quantes vegades i, si és un arbre, litres per arbre
function fraseReg(N, pf) {
  const marc = marcDe(pf);
  if (!N.c) return { gran: l2(N.sEtc) + ' l/m²', centre: '?', score: null, que: 'Una gespa gastaria ' + l2(N.sEtc) + ' l/m² en 7 dies. Tria el teu cultiu i et diré quant i cada quan regar.', estat: 'sense' };
  if (N.kcAra === 0) return { gran: ['hort', 'extensiu'].includes(N.c.t) ? 'Fora de temporada' : 'En repòs', centre: 'No cal', score: 100, que: ['hort', 'extensiu'].includes(N.c.t) ? 'Ara no és època de ' + N.c.n.toLowerCase() + '.' : N.c.n + ' en repòs: no gasta aigua fins a la brotada.', estat: 'be' };
  if (pf.reg === 'seca') return null;
  if (N.c.t === 'test') return { gran: majus(freqTest(N.ds[0].et0 || 0)), centre: 'Testos', score: 60, que: 'Rega ' + freqTest(N.ds[0].et0 || 0) + ', fins que l\'aigua surti pel forat de sota. Abans, toca la terra: si els 2–3 primers cm són secs, toca regar.', estat: 'atencio' };
  if (N.net < 1) return { gran: 'Plou prou', centre: 'No cal', score: 100, que: 'La pluja prevista (' + l2(N.sP) + ' l/m² que aprofitarà) cobreix el que gastarà en 7 dies (' + l2(N.sEtc) + ' l/m²).', estat: 'be' };
  const perArbre = marc ? N.perReg * marc : 0;
  return { gran: l2(N.brut) + ' l/m²', centre: 'Rega', score: Math.round(100 * Math.min(1, N.sP / Math.max(N.sEtc, .1))), estat: 'atencio',
    que: 'En 7 dies: ' + (N.n === 1 ? 'un reg de ' : N.n + ' regs de ') + l2(N.perReg) + ' l/m²' + (N.n > 1 ? ', un cada ' + N.cada + ' ' + pl(N.cada, 'dia', 'dies') : '') + (perArbre ? ' (uns ' + nf(perArbre, 0) + ' litres per arbre cada vegada)' : '') + (pf.escala === 'finca' ? ' · ' + nf(N.brut * 10, 0) + ' m³/ha' : '') + '.' };
}
const minuscula = t => t ? t.charAt(0).toLowerCase() + t.slice(1) : '';

// ------------------------------------------------------------------ Dades del dia per al camp (un sol càlcul per a anells, llista i setmana)
function dadesCamp(k, pf) {
  const P = previsio(k), ds = diesPrev(P).slice(0, 7), hs = horesPrev(P, 72), c = cultDe(pf), avui = isoLocal(new Date());
  const D = { P, ds, hs, c, anells: [], fer: [] };
  // Tractar
  D.fin = hs.length ? finestres(hs) : [];
  const fa = D.fin.filter(([a]) => isoLocal(a) === avui), dema = isoLocal(new Date(Date.now() + 864e5)), ara = hs.length ? condTractar(hs[0], hs.slice(1, 3)) : null;
  if (!hs.length) D.anells.push({ id: 'tractar', ic: 'vent', titol: 'Tractar', href: '#/camp-tractar', estat: 'sense', score: null, centre: '–', gran: 'Sense previsió', frase: 'Cal la previsió hora a hora.', mes: 'Més detall' });
  else { const f0 = D.fin[0], quan = f0 ? isoLocal(f0[0]) : null;
    D.anells.push({ id: 'tractar', ic: 'vent', titol: 'Tractar', href: '#/camp-tractar', estat: fa.length ? 'be' : f0 ? 'atencio' : 'alerta', score: fa.length ? 92 : quan === dema ? 55 : f0 ? 35 : 8,
      centre: fa.length ? 'Sí' : quan === dema ? 'Demà' : f0 ? 'Espera' : 'No', gran: fa.length ? fmtTram(fa[0]).replace(/^avui /, '') : f0 ? fmtTram(f0) : 'en 3 dies', frase: fa.length ? 'Bon moment per ruixar' : 'Ara: ' + minuscula(ara[1]), mes: 'Hora a hora' });
    D.fer.push(fa.length ? ['vent', 'Bon moment per tractar avui, ' + fmtTram(fa[0]).replace(/^avui /, '') + '.', 'be', '#/camp-tractar'] : ['vent', 'Avui no tractis (' + minuscula(ara[1]) + ').' + (f0 ? ' Millor ' + fmtTram(f0) + '.' : ' No hi ha bones finestres en 3 dies.'), 'atencio', '#/camp-tractar']); }
  // Regar
  D.N = necessitatAigua(k, pf); D.Rs = reservaSol(k, pf);
  if (pf.reg === 'seca' && D.Rs) { const nv = nivReserva(D.Rs.ara);
    D.anells.push({ id: 'reg', ic: 'gota', titol: 'Aigua al sòl', href: '#/camp-reg', estat: nv[1], score: Math.round(D.Rs.ara), centre: nf(D.Rs.ara, 0) + '%', gran: nv[0], frase: 'Secà · en 7 dies, ' + nf(D.Rs.fi, 0) + '%', mes: 'Com ho calculem' });
    D.fer.push(['gota', 'Aigua al sòl: ' + nv[0].toLowerCase() + ' (' + nf(D.Rs.ara, 0) + '%). ' + nv[2], nv[1], '#/camp-reg']); }
  else if (D.N) { const F = fraseReg(D.N, pf); if (F) {
    D.anells.push({ id: 'reg', ic: 'gota', titol: 'Regar', href: '#/camp-reg', estat: F.estat, score: F.score, centre: F.centre, gran: F.gran, frase: F.centre === 'Rega' ? 'en 7 dies, ' + D.N.n + ' ' + pl(D.N.n, 'reg', 'regs') : F.centre === '?' ? 'tria el cultiu' : F.centre === 'Testos' ? 'els testos' : 'aquesta setmana', mes: 'Dia a dia' });
    D.fer.push(['gota', F.centre === 'Rega' ? 'Rega: ' + minuscula(F.que) : F.centre === 'No cal' ? 'No cal regar: ' + minuscula(F.que) : F.que, F.estat === 'sense' ? 'info' : F.estat, '#/camp-reg']); } }
  // Plagues i malalties
  D.act = plaguesActives(k, c ? c.g : '', false, c ? c.id : '');
  const alt = D.act.filter(x => x.r && x.r[0] === 'alt'), mit = D.act.filter(x => x.r && x.r[0] === 'mitja'), top = alt[0] || mit[0];
  D.anells.push({ id: 'salut', ic: 'fons', titol: 'Plagues i malalties', href: '#/camp-salut', estat: alt.length ? 'alerta' : mit.length ? 'atencio' : 'be', score: alt.length ? 15 : mit.length ? 50 : 90,
    centre: alt.length ? 'Alt' : mit.length ? 'Vigila' : 'Baix', gran: top ? top.p.n.replace(/ \(.*\)$/, '') : 'Res a destacar', frase: alt.length + mit.length > 1 ? 'i ' + (alt.length + mit.length - 1) + ' més per vigilar' : top ? 'aquesta setmana' : (c ? 'per a ' + c.n.toLowerCase().replace(/ \(.*\)$/, '') : 'aquesta setmana'), mes: 'Què vigilar' });
  [...alt, ...mit].slice(0, 2).forEach(x => D.fer.push(['fons', x.p.n + ': ' + minuscula(x.r[1]), x.r[0] === 'alt' ? 'alerta' : 'atencio', '#/camp-salut']));
  // Temps per al camp: glaçada, vent, calor i pluja forta
  const R = [];
  ds.forEach(d => {
    if (d.tn !== null && d.tn <= 2) R.push([d.tn <= 0 ? 3 : 2, 'gel', d.tn <= 0 ? 'Glaçada ' + nomDia(d.d) : 'Gebrada ' + nomDia(d.d), (d.tn <= 0 ? 'Glaçada ' : 'Possible gebrada ') + nomDia(d.d) + ' (' + nf(d.tn, 1) + ' °C): tapa el planter i entra els testos delicats.', d.d]);
    if (d.r >= 50) R.push([d.r >= 70 ? 3 : 2, 'vent', 'Ratxes ' + nomDia(d.d), 'Ratxes de ' + nf(d.r) + ' km/h ' + nomDia(d.d) + ': lliga els tutors, revisa els hivernacles i recull el que pugui volar.', d.d]);
    if (d.tx >= 32) R.push([d.tx >= 35 ? 3 : 2, 'calor', 'Calor ' + nomDia(d.d), nf(d.tx) + ' °C ' + nomDia(d.d) + ': rega a primera hora i posa malla d\'ombreig a l\'hort.', d.d]);
    if ((d.p || 0) >= 20) R.push([d.p >= 40 ? 3 : 2, 'pluja', 'Pluja forta ' + nomDia(d.d), 'Pluja forta ' + nomDia(d.d) + ' (' + nf(d.p) + ' l/m²): no hi entris amb màquines i vigila els entollaments.', d.d]);
  });
  R.sort((a, b) => b[0] - a[0] || (a[4] < b[4] ? -1 : 1));
  // Un avís per tipus (el més fort; si són iguals, el primer)
  const vist = new Set(); D.riscos = R.filter(r => !vist.has(r[1]) && vist.add(r[1]));
  const R1 = D.riscos, r0 = R1[0], nivT = r0 ? r0[0] : 0;
  D.anells.push({ id: 'temps', ic: r0 ? r0[1] : 'sol', titol: 'Temps per al camp', href: '#/temps', estat: nivT >= 3 ? 'alerta' : nivT === 2 ? 'atencio' : 'be', score: nivT >= 3 ? 15 : nivT === 2 ? 50 : 90,
    centre: nivT >= 3 ? 'Alerta' : nivT === 2 ? 'Atenció' : 'Bo', gran: r0 ? r0[2] : 'Sense riscos', frase: R1.length > 1 ? 'i ' + (R1.length - 1) + ' ' + pl(R1.length - 1, 'avís', 'avisos') + ' més' : r0 ? 'propers 7 dies' : 'ni glaçades ni ratxes fortes', mes: 'El temps' });
  R1.slice(0, 2).forEach(r => D.fer.push([r[1], r[3], r[0] >= 3 ? 'alerta' : 'atencio', '#/temps']));
  // Sembrar
  const tn7 = ds.filter(d => d.tn !== null).reduce((a, d) => Math.min(a, d.tn), 99);
  D.TS = tempSembra(k);
  if (D.TS) { D.S = estatSembra(D.TS, tn7 === 99 ? null : tn7); const be = D.S.filter(x => x.e === 'be').map(x => x.n.toLowerCase());
    if (be.length) D.fer.push(['camp', 'Pots sembrar ' + (be.length > 4 ? be.slice(0, 4).join(', ') + ' i més' : llistaY(be)) + ' (' + (D.TS.sol ? 'terra' : 'aire') + ' a ' + nf(D.TS.v, 0) + ' °C).', 'be', '#/camp-sembra']); }
  return D;
}
const llistaY = a => a.length <= 1 ? (a[0] || '') : a.slice(0, -1).join(', ') + ' i ' + a[a.length - 1];
const anellCamp = a => '<a class="tanell" href="' + a.href + '" style="--c:' + ESTAT[a.estat][1] + '"><div class="tanell-cap">' + ico(a.ic) + '<span>' + esc(a.titol) + '</span></div>' +
  '<div class="tanell-anell petit">' + anellSVG(a.score, ESTAT[a.estat][1], 104, 10) + '<div class="centre"><b>' + esc(a.centre) + '</b></div></div>' +
  '<div class="tanell-gran">' + esc(a.gran) + '</div><div class="tanell-frase">' + esc(a.frase) + '</div><span class="tanell-mes">' + esc(a.mes) + ' ' + ico('fletxa') + '</span></a>';

// ------------------------------------------------------------------ Pàgina: Avui al camp
function pgCamp() {
  const k = E.muni, m = perK.get(k), pf = perfilCamp(), P = previsio(k);
  let h = '<section class="pg detall">' + navCamp('camp');
  if (!P) return h + '<h1>Sense previsió</h1><p>Aquest fitxer no porta la previsió per al camp.</p></section>';
  const D = dadesCamp(k, pf), avui = isoLocal(new Date());
  h += capCamp('camp', 'Al camp · ' + m.n, 'Avui al camp', '');
  h += barraPerfil();
  h += '<div class="anells anells-camp">' + D.anells.map(anellCamp).join('') + '</div>';
  h += '<div class="bloc"><h2>Què fer avui</h2><ul class="fer-avui">' + D.fer.slice(0, 7).map(([ic, t, e, href]) => '<li class="' + e + '"><span class="fa-ico">' + ico(ic) + '</span><span class="fa-t">' + esc(t) + '</span>' + (href ? '<a href="' + href + '" aria-label="Més detall">' + ico('fletxa') + '</a>' : '') + '</li>').join('') + '</ul></div>';
  // La setmana d'un cop d'ull
  const ultHora = D.hs.length ? isoLocal(D.hs[D.hs.length - 1].t) : null, finDia = new Set(D.fin.map(([a]) => isoLocal(a)));
  h += '<div class="bloc"><h2>La setmana al camp</h2><div class="setmana-c">' + D.ds.map(d => {
    const mk = [d.tn !== null && d.tn <= 2 ? '<span class="mk ' + (d.tn <= 0 ? 'alerta' : 'atencio') + '" title="Glaçada">' + ico('gel') + '</span>' : '', d.r >= 50 ? '<span class="mk ' + (d.r >= 70 ? 'alerta' : 'atencio') + '" title="Ratxes fortes">' + ico('vent') + '</span>' : '', d.tx >= 32 ? '<span class="mk ' + (d.tx >= 35 ? 'alerta' : 'atencio') + '" title="Calor">' + ico('calor') + '</span>' : ''].join('');
    const tr = ultHora && d.d <= ultHora ? (finDia.has(d.d) ? '<span class="tr si">Tractar</span>' : '<span class="tr no">No tractar</span>') : '<span class="tr">–</span>';
    return '<div class="sd' + (d.d === avui ? ' avui' : '') + '"><b>' + esc(majus(nomDia(d.d, true))) + '</b>' + ico(celDe(d)) + '<span class="sd-t">' + nf(d.tx) + '° <small>' + nf(d.tn) + '°</small></span><span class="sd-p">' + ((d.p || 0) >= .5 ? nf(d.p) + ' l/m²' : '<small>sec</small>') + '</span><span class="sd-mk">' + mk + '</span>' + tr + '</div>'; }).join('') + '</div>' +
    '<p class="m">«Tractar»: hi ha una finestra bona de 2 hores o més aquell dia (previsió hora a hora fins a 3 dies). Icones: glaçada, ratxes de 50 km/h o més i calor de 32 °C o més.</p>' + fontPrev(D.P) + '</div>';
  h += '<p class="m nota-camp">Orientatiu: l\'etiqueta dels productes, els avisos de Sanitat Vegetal i el teu tècnic manen. <a href="#/camp-normes">Normes i enllaços</a>.</p>';
  return h + '</section>';
}
function postCamp() { lligarPerfil(); }

// ------------------------------------------------------------------ Pàgina: Quan pots tractar?
// Diferència psicromètrica (ΔT): temperatura menys la del termòmetre humit (fórmula de Stull). Bona entre 2 i 8 °C
function deltaT(T, RH) {
  if (T === null || RH === null || RH < 5) return null;
  const tw = T * Math.atan(0.151977 * Math.sqrt(RH + 8.313659)) + Math.atan(T + RH) - Math.atan(RH - 1.676331) + 0.00391838 * Math.pow(RH, 1.5) * Math.atan(0.023101 * RH) - 4.686035;
  return T - tw;
}
function pgCampTractar() {
  const k = E.muni, P = previsio(k), hs = horesPrev(P, 72), pf = perfilCamp(), c = cultDe(pf);
  let h = '<section class="pg detall">' + navCamp('camp-tractar');
  if (!hs.length) return h + capCamp('vent', 'Quan pots tractar?', 'Sense previsió hora a hora', 'Cal la previsió hora a hora, que Aura carrega en directe quan obres la web. Torna-ho a provar en uns minuts.') + '</section>';
  const fin = finestres(hs), avui = isoLocal(new Date()), fa = fin.filter(([a]) => isoLocal(a) === avui), ara = condTractar(hs[0], hs.slice(1, 3));
  h += capCamp('vent', 'Quan pots tractar?', fa.length ? 'Avui, ' + fmtTram(fa[0]).replace(/^avui /, '') : fin.length ? 'Millor ' + fmtTram(fin[0]) : 'Cap bona finestra en 3 dies',
    'Ara mateix: ' + esc(minuscula(ara[1])) + '. Una finestra bona és de dia, de 2 hores o més, amb vent fluix, sense pluja i amb temperatura i humitat adequades.');
  h += '<div class="bloc"><h2>Properes finestres bones</h2>' + (fin.length ? '<ul class="finestres">' + fin.slice(0, 5).map(t => '<li>' + ico('vent') + '<b>' + esc(fmtTram(t)) + '</b><span class="m">' + t[2].length + ' hores · vent ' + nf(Math.min(...t[2].map(x => x.v))) + '–' + nf(Math.max(...t[2].map(x => x.v))) + ' km/h · ' + nf(Math.min(...t[2].map(x => x.temp))) + '–' + nf(Math.max(...t[2].map(x => x.temp))) + ' °C</span></li>').join('') + '</ul>' : '<p>Cap finestra de 2 hores seguides amb bones condicions de dia en les properes 72 hores.</p>') +
    '<div class="franja f72" role="img" aria-label="Condicions per tractar hora a hora les properes 72 hores">' + hs.map((x, i) => { const [cc, t] = condTractar(x, hs.slice(i + 1, i + 3)); return '<i class="' + (x.t.getHours() < 7 || x.t.getHours() >= 20 ? 'nit' : '') + '" style="background-color:' + COND[cc][1] + '" data-tip="' + esc(nomDia(isoLocal(x.t)) + ', ' + horaH(x.t) + ': ' + t + ' · vent ' + nf(x.v) + ' km/h, ratxes ' + nf(x.r) + ', ' + nf(x.temp) + ' °C, humitat ' + x.hr + '%, pluja ' + x.pp + '%') + '"></i>'; }).join('') + '</div>' +
    '<div class="franja-d">' + marquesDia(hs.map(x => x.t)).map(([i, t]) => '<span style="left:' + (i / hs.length * 100).toFixed(1) + '%">' + esc(t) + '</span>').join('') + '</div>' +
    '<p class="llegenda-g">' + Object.values(COND).map(([t, col]) => '<span><i class="lg" style="background:' + col + '"></i>' + t + '</span>').join('') + '<span><i class="lg nitlg"></i>de nit</span></p>' + fontPrev(P) + '</div>';
  // Abans de la pluja que infecta
  const infec = plaguesActives(k, c ? c.g : '', false, c ? c.id : '').filter(x => x.r && x.r[0] === 'alt' && x.r[2] && !['clima', 'maneig'].includes(x.p.tp));
  if (infec.length) h += '<div class="bloc"><h2>Si vols protegir abans de la infecció</h2><p>Els tractaments contra els fongs funcionen sobretot <b>abans</b> de la pluja o la humitat que infecta.</p><ul class="fer-avui">' + infec.slice(0, 4).map(({ p, r }) => {
    const lim = r[2], ab = fin.filter(([a]) => isoLocal(a) < lim || (isoLocal(a) === lim && a.getHours() < 10));
    return '<li class="' + (ab.length ? 'be' : 'atencio') + '"><span class="fa-ico">' + ico('fons') + '</span><span class="fa-t"><b>' + esc(p.n) + '</b>: infecció possible ' + esc(nomDia(lim)) + '. ' + esc(ab.length ? 'Finestra bona abans: ' + fmtTram(ab[ab.length - 1]) + '.' : lim <= avui ? 'Ja hi som: si cal, consulta un tècnic sobre tractaments curatius.' : 'No hi ha cap finestra bona abans.') + '</span></li>'; }).join('') + '</ul></div>';
  // Hora a hora (plegat)
  const H = horesPerDia(hs.filter(x => x.t.getHours() >= 7 && x.t.getHours() < 21));
  h += plegable('Hora a hora, de dia', '<p class="m">ΔT és la diferència entre la temperatura i la del termòmetre humit: diu com de ràpid s\'evaporen les gotes. Entre 2 i 8 °C és l\'ideal; per sobre de 10 °C s\'evaporen abans d\'arribar a la planta; per sota de 2 °C, amb calma, hi pot haver inversió tèrmica.</p>' +
    Object.entries(H).slice(0, 3).map(([d, xs]) => '<h3>' + esc(majus(nomDia(d))) + '</h3><div class="taula"><table class="hores"><thead><tr><th>Hora</th><th>Vent (ratxes)</th><th>°C</th><th>Humitat</th><th>ΔT</th><th>Pluja</th><th>Per tractar</th></tr></thead><tbody>' +
      xs.map(x => { const i = hs.indexOf(x), [cc, t] = condTractar(x, hs.slice(i + 1, i + 3)), dt = deltaT(x.temp, x.hr);
        return '<tr><td>' + x.t.getHours() + ' h</td><td>' + nf(x.v) + ' (' + nf(x.r) + ') km/h</td><td>' + nf(x.temp) + '</td><td>' + (x.hr ?? '–') + '%</td><td' + (dt !== null && (dt > 10 || dt < 2) ? ' class="av"' : '') + '>' + (dt === null ? '–' : nf(dt, 1)) + '</td><td>' + (x.pp ?? '–') + '%</td><td><span class="punt" style="background:' + COND[cc][1] + '"></span> ' + esc(t) + '</td></tr>'; }).join('') + '</tbody></table></div>').join(''));
  h += plegable('Per què importa el temps quan tractes', '<ul class="com-llista">' +
    '<li>' + ico('vent') + '<div><b>Vent</b>: amb més de 15 km/h (o ratxes de més de 25) el producte va a parar on no toca (deriva): perds eficàcia i pots afectar veïns, rius o abelles. L\'ideal és entre 2 i 11 km/h.</div></li>' +
    '<li>' + ico('vent') + '<div><b>Calma total</b>: sembla ideal, però sovint hi ha inversió tèrmica (aire fred a terra, sobretot a la matinada i al vespre) i les gotes fines queden suspeses i se\'n van lluny.</div></li>' +
    '<li>' + ico('pluja') + '<div><b>Pluja</b>: renta el producte. Cada etiqueta diu quantes hores sense pluja necessita (sovint, d\'1 a 6). Aura demana que no plogui ni aquella hora ni les dues següents.</div></li>' +
    '<li>' + ico('calor') + '<div><b>Calor</b>: amb més de 25 °C les gotes s\'evaporen, l\'eficàcia baixa i alguns productes cremen les fulles (el sofre i els olis, per sobre de 30 °C). Tracta a primera hora del matí o al vespre.</div></li>' +
    '<li>' + ico('gel') + '<div><b>Fred</b>: per sota de 4 °C molts productes gairebé no fan efecte i la planta no els absorbeix. No tractis abans d\'una glaçada.</div></li>' +
    '<li>' + ico('gota') + '<div><b>Aire sec</b>: amb menys del 40% d\'humitat (o ΔT de més de 10 °C) les gotes s\'evaporen abans d\'arribar.</div></li></ul>');
  h += plegable('Segons el tipus de producte', '<ul class="llista"><li><b>Fungicides preventius</b> (coure, sofre…): abans de la pluja que pot infectar; necessiten assecar-se sobre la fulla. El sofre, mai amb més de 30 °C.</li><li><b>Fungicides sistèmics</b>: entren dins la planta en unes hores; l\'etiqueta diu quantes hores sense pluja necessiten.</li>' +
    '<li><b>Insecticides</b>: quan els avisos o les trampes diuen que la plaga és al seu moment feble. Mai amb flors obertes i abelles: si cal, al vespre, quan no volen.</li><li><b>Herbicides</b>: sense vent, amb l\'herba creixent (ni seca ni glaçada) i sense pluja en unes 6 hores.</li><li><b>Adobs foliars</b>: a primera hora o al vespre, amb menys de 25 °C.</li><li><b>Olis</b>: ni amb més de 30 °C ni amb risc de glaçada, i mai barrejats amb sofre.</li></ul>');
  h += plegable('Seguretat', '<ul class="llista"><li>Llegeix l\'etiqueta: la dosi, el termini de seguretat (dies entre tractar i collir) i l\'equip de protecció.</li><li>No tractis a prop de pous, rius o basses, i respecta la franja sense tractar que digui l\'etiqueta.</li><li>' + (pf.escala === 'casa' ? 'A casa, només productes d\'ús no professional («jardineria exterior domèstica»).' : 'Anota cada tractament al quadern d\'explotació.') + '</li><li>Renta l\'equip lluny de l\'aigua i porta els envasos buits al punt de recollida.</li></ul>' +
    '<p class="m">Criteris generals de bones pràctiques per reduir la deriva i perdre menys producte; no substitueixen l\'etiqueta ni els avisos de Sanitat Vegetal.</p>');
  return h + '</section>';
}

// ------------------------------------------------------------------ Pàgina: Plagues i malalties
const targetaPlaga = ({ p, r }) => '<div class="plaga ' + NIV[r[0]][1] + '"><div class="plaga-cap"><span class="tag">' + esc(TIPUS_P[p.tp] || '') + '</span><span class="niv ' + NIV[r[0]][1] + '">' + NIV[r[0]][0] + '</span></div>' +
  '<b>' + esc(p.n) + '</b>' + (p.s ? ' <i class="m">' + esc(p.s) + '</i>' : '') + (p.obl ? '<p class="obl">' + ico('reporta') + 'Control oficial: si la sospites, avisa Sanitat Vegetal</p>' : '') + '<p class="per">' + esc(r[1]) + '</p>' + detallPlaga(p) + '</div>';
const detallPlaga = p => '<details><summary>Com reconèixer-la i què fer</summary>' + (p.sim ? '<p><b>Com es veu.</b> ' + esc(p.sim) + '</p>' : '') + (p.fav ? '<p><b>Quan apareix.</b> ' + esc(p.fav) + '</p>' : '') + (p.fer.length ? '<p><b>Què fer.</b></p><ul class="llista">' + p.fer.map(f => '<li>' + esc(f) + '</li>').join('') + '</ul>' : '') + (p.tr ? '<p><b>Si cal tractar.</b> ' + esc(p.tr) + '</p>' : '') +
  '<div class="mesos" aria-label="Mesos de risc">' + MESOS.map((x, i) => '<i class="' + (p.m.includes(i + 1) ? 'on' : '') + (i + 1 === new Date().getMonth() + 1 ? ' ara' : '') + '" title="' + esc(x) + '"></i>').join('') + '</div><p class="m">Cultius: ' + esc(p.c.map(g => (GRUPS.find(x => x[0] === g) || ['', g])[1].toLowerCase()).join(', ')) + '.</p></details>';
function pgCampSalut() {
  const k = E.muni, pf = perfilCamp(), c = cultDe(pf), mes = new Date().getMonth() + 1, seg = mes % 12 + 1;
  if (E.fc === undefined) E.fc = c ? c.g : '';
  const grup = E.fc, totes = !!E.fcTot, meu = c && grup === c.g, act = plaguesActives(k, grup, totes, meu ? c.id : '');
  const alt = act.filter(x => x.r && x.r[0] === 'alt'), mit = act.filter(x => x.r && x.r[0] === 'mitja'), resta = act.filter(x => !x.r || !['alt', 'mitja'].includes(x.r[0]));
  let h = '<section class="pg detall">' + navCamp('camp-salut') + capCamp('fons', 'Plagues i malalties', alt.length ? alt.length + ' amb risc alt aquesta setmana' : mit.length ? mit.length + ' per vigilar aquesta setmana' : 'Setmana tranquil·la',
    'El que toca vigilar ' + esc(MESOS_DE[mes - 1]) + ' i ' + esc(MESOS_DE[seg - 1]) + (meu ? ' per a ' + esc(c.n.toLowerCase()) : '') + '. El risc es calcula amb la previsió: hores de fulla mullada, temperatura i pluja.');
  h += '<div class="chips">' + GRUPS.map(([g, t]) => { const q = PLAGUES.filter(p => (!g || p.c.includes(g)) && (!(c && g === c.g) || !p.cu || p.cu.includes(c.id)) && (totes || p.m.includes(mes) || p.m.includes(seg))).length; return q ? '<button class="chip" data-fc="' + g + '" aria-pressed="' + (grup === g) + '">' + esc(c && g === c.g ? c.n.replace(/ \(.*\)$/, '') : t) + ' <small>' + q + '</small></button>' : ''; }).join('') +
    '<button class="chip" id="fcTot" aria-pressed="' + totes + '">' + (totes ? 'Només aquesta època' : 'Totes les de l\'any') + '</button></div>';
  if (alt.length) h += '<h2 class="sec-t alerta">' + ico('fons') + 'Risc alt</h2><div class="plagues pl-g">' + alt.map(targetaPlaga).join('') + '</div>';
  if (mit.length) h += '<h2 class="sec-t atencio">' + ico('fons') + 'Per vigilar</h2><div class="plagues pl-g">' + mit.map(targetaPlaga).join('') + '</div>';
  if (!alt.length && !mit.length) h += '<p class="be-txt">Cap plaga ni malaltia amb condicions favorables aquesta setmana' + (meu ? ' per a ' + esc(c.n.toLowerCase()) : '') + '.</p>';
  if (resta.length) h += '<h2 class="sec-t">' + (totes ? 'La resta de l\'any' : 'També d\'aquesta època') + '</h2><div class="pl-llista">' + resta.map(({ p, r, ara }) =>
    '<details class="pl-fila"><summary><span class="tag">' + esc(TIPUS_P[p.tp] || '') + '</span><b>' + esc(p.n) + '</b><span class="m">' + esc(r ? r[1] : ara ? p.q : p.m.includes(seg) ? 'El mes que ve' : 'Fora d\'època') + '</span>' + (p.obl ? '<span class="obl-mini" title="Control oficial">' + ico('reporta') + '</span>' : '') + ico('fletxa') + '</summary>' +
    (p.obl ? '<p class="obl">' + ico('reporta') + 'Control oficial: si la sospites, avisa Sanitat Vegetal</p>' : '') + '<p>' + esc(p.q) + '</p>' + detallPlaga(p).replace('<details><summary>Com reconèixer-la i què fer</summary>', '').replace(/<\/details>$/, '') + '</details>').join('') + '</div>';
  h += plegable('Abans de fer res', '<ul class="llista"><li><b>Observa</b>: mira les plantes un cop per setmana (el revers de les fulles, els brots, els fruits). Les trampes diuen quan arriba una plaga.</li><li><b>Prevé</b>: poda per airejar, rega a peu de planta, no et passis d\'adob nitrogenat i treu les restes malaltes.</li><li><b>Deixa treballar els aliats</b>: marietes, crisopes, sírfids, ocells i ratpenats se\'n mengen moltes. Els insecticides també els maten.</li><li><b>Tracta només si cal</b> i amb el producte adequat: ' + (pf.escala === 'casa' ? 'a casa, només els d\'ús no professional («jardineria exterior domèstica»).' : 'amb carnet d\'aplicador i anotant-ho al quadern d\'explotació.') + ' Mira el millor moment a <a href="#/camp-tractar">Tractar</a>.</li></ul>' +
    '<p class="m">Orientatiu: els riscos surten de regles de sanitat vegetal aplicades a la previsió (taula de Mills, regla dels tres deus, criteri Hutton, índex de Gubler i Thomas…), no de l\'observació del teu camp. Avisos oficials: ' + (esCat(k) ? enllac('https://ruralcat.gencat.cat/web/guest/sanitat_vegetal', 'Sanitat Vegetal (RuralCat)') : 'servei de sanitat vegetal de la teva comunitat') + ' · ' + enllac('https://www.mapa.gob.es/ca/agricultura/temas/sanidad-vegetal/productos-fitosanitarios/guias-gestion-plagas', 'guies de gestió integrada de plagues') + '.</p>');
  return h + '</section>';
}
function postCampSalut() {
  document.querySelectorAll('[data-fc]').forEach(b => b.addEventListener('click', () => { E.fc = b.dataset.fc; renderitzar(true); }));
  const t = $('#fcTot'); if (t) t.addEventListener('click', () => { E.fcTot = !E.fcTot; renderitzar(true); });
}

// ------------------------------------------------------------------ Pàgina: Regar
function pgCampReg() {
  const k = E.muni, pf = perfilCamp(), c = cultDe(pf), N = necessitatAigua(k, pf), Rs = reservaSol(k, pf), P = previsio(k), sol = SOLS[pf.sol] || SOLS.nosap, marc = marcDe(pf);
  let h = '<section class="pg detall">' + navCamp('camp-reg');
  if (!N) return h + capCamp('gota', 'Regar', 'Sense previsió', 'No tenim la previsió per a aquest municipi.', COLORS_ANELL.aigua) + '</section>';
  const F = pf.reg === 'seca' ? null : fraseReg(N, pf), nv = Rs ? nivReserva(Rs.ara) : null;
  h += capCamp('gota', pf.reg === 'seca' ? 'Aigua al sòl' : 'Quant has de regar?', F ? (F.centre === 'Rega' ? F.gran + ' aquesta setmana' : F.gran === 'Plou prou' ? 'No cal regar: plou prou' : F.gran) : Rs ? nf(Rs.ara, 0) + '% d\'aigua al sòl' : 'Secà', esc(F ? F.que : nv ? nv[2] : ''), COLORS_ANELL.aigua);
  h += barraPerfil();
  h += '<div class="bloc"><h2>Els propers 7 dies' + (c ? ' · ' + esc(c.n.replace(/ \(.*\)$/, '').toLowerCase()) : '') + '</h2><div class="quatre">' +
    [['sol', l2(N.sEtc) + ' l/m²', 'gastarà ' + (c ? 'el cultiu' : 'una gespa')], ['pluja', l2(N.sP) + ' l/m²', 'aportarà la pluja'], ['gota', l2(N.net) + ' l/m²', 'falta'],
      ['camp', pf.reg === 'seca' ? '—' : l2(N.brut) + ' l/m²', pf.reg === 'seca' ? 'secà: no regues' : 'a regar (' + REGS[pf.reg].n.toLowerCase() + ')']].map(([ic, v, t]) => '<div class="q">' + ico(ic) + '<b>' + esc(v) + '</b><span>' + esc(t) + '</span></div>').join('') + '</div>';
  if (c && c.t !== 'test' && pf.reg !== 'seca' && N.net >= 1 && N.kcAra > 0) h += '<p><b>Com repartir-ho</b>: ' + esc(F.que.replace(/^En 7 dies: /, '')) + ' Cada reg, com a màxim ' + l2(N.raw / REGS[pf.reg].ef) + ' l/m²: més aigua de cop se n\'aniria per sota de les arrels.' + (marc ? ' Amb ' + nf(marc) + ' m² per arbre, 1 l/m² són ' + nf(marc) + ' litres per arbre.' : '') + (pf.escala === 'finca' ? ' 1 l/m² = 10 m³/ha.' : ' 1 l/m² és una ampolla d\'1 litre per cada metre quadrat.') + '</p>';
  h += '<details class="sub-pleg"><summary>Dia a dia ' + ico('fletxa') + '</summary><div class="taula"><table class="reg"><thead><tr><th>Dia</th><th>ET0</th><th>Kc</th><th>Gasta</th><th>Pluja</th><th>Aprofita</th></tr></thead><tbody>' + N.ds.map((d, i) => '<tr><td>' + esc(majus(nomDia(d.d))) + '</td><td>' + l2(d.et0 || 0) + '</td><td>' + nf(N.kcs[i], 2) + '</td><td>' + l2(N.etc[i]) + '</td><td>' + l2(d.p || 0) + '</td><td>' + l2(N.pef[i]) + '</td></tr>').join('') + '</tbody></table></div>' +
    '<p class="m">Tot en litres per m² (= mm). Kc d\'aquest mes per a ' + esc(c ? c.n.toLowerCase() : 'gespa de referència') + ': ' + (N.kcAra ? nf(N.kcAra, 2) : '0 (' + (c && ['hort', 'extensiu'].includes(c.t) ? 'fora de temporada' : 'en repòs') + ')') + (c && c.aprox ? ' (aproximat: la FAO no en dona valors propis)' : '') + '. No es compten les pluges de menys de 2 l/m² (s\'evaporen) i de la resta se\'n compta el 80%.</p></details>' + fontPrev(P) + '</div>';
  if (Rs) h += '<div class="bloc"><h2>Aigua al sòl si no regues</h2><div class="xifra"><span class="sw gran" style="background:' + ESTAT[nv[1]][1] + '"></span><b>' + nf(Rs.ara, 0) + '%</b><span>' + esc(nv[0].toLowerCase()) + ' · d\'aquí a 7 dies, ' + nf(Rs.fi, 0) + '%</span></div>' +
    '<div class="graf" id="gReserva"></div>' + llegendaS([{ nom: 'aigua útil al sòl (%)', color: 'var(--c-aigua)' }]) +
    '<p class="m">Percentatge de l\'aigua que hi cap a l\'abast de les arrels (' + nf(Rs.taw, 0) + ' l/m² en un sòl ' + esc(nomSol(sol)) + '). Només compta la pluja' + (pf.reg !== 'seca' ? ': si has regat, n\'hi ha més' : '') + '. Comença fa ' + Rs.B.dies.length + ' dies a mitges; la zona ombrejada és la previsió. Per sota del ' + nf(100 - (c ? c.p : .5) * 100, 0) + '%, el cultiu comença a patir.</p>' +
    (Rs.B.font === 'xema' ? font('Meteocat, estació de ' + nomEst(Rs.B.est.nome) + (Rs.B.dist >= 1 ? ' (a ' + nf(Rs.B.dist) + ' km)' : ''), 'https://analisi.transparenciacatalunya.cat/d/7bvh-jvq2') : fontPrev(P)) + '</div>';
  // El teu sòl i el teu cultiu (fitxes curtes; la resta, plegada)
  const mi = new Date().getMonth();
  h += '<div class="dues fitxes"><div class="bloc"><p class="eyebrow">' + ico('camp') + 'El teu sòl</p><h3>' + esc(sol.n) + '</h3><p>' + esc(sol.rec) + '</p><p class="m">Aigua útil: ' + nf(sol.taw / 10, 0) + ' l/m² per cada 10 cm · absorbeix ' + esc(sol.inf) + ' mm/h' + (sol.bola ? ' · ' + esc(sol.bola) : '') + '</p></div>' +
    '<div class="bloc"><p class="eyebrow">' + ico('gota') + 'El teu cultiu</p><h3>' + esc(c ? c.n : 'Encara no l\'has triat') + '</h3>' + (c ? '<p><b>Quan no li pot faltar l\'aigua.</b> ' + esc(c.crit) + '</p><p class="m">Kc ara: ' + (c.kc[mi] ? nf(c.kc[mi], 2) : 'repòs') + ' · arrels a regar: ' + nf(c.zr * 100, 0) + ' cm</p>' : '<p>Tria\'l a «El teu camp» per saber quant i quan regar.</p>') + '</div></div>';
  h += plegable('Tots els sòls i la prova de la bola', '<p>La terra és com una esponja: com més fina, més aigua guarda, però més a poc a poc l\'absorbeix. Agafa terra humida i prem-la amb la mà.</p><div class="taula"><table class="sols"><thead><tr><th>Sòl</th><th>Com el reconeixes</th><th>Aigua útil</th><th>Absorbeix</th><th>Com regar</th></tr></thead><tbody>' +
    ['sorrenc', 'franc', 'argilos'].map(s => '<tr' + (pf.sol === s ? ' class="sel"' : '') + '><td><b>' + esc(SOLS[s].n) + '</b></td><td>' + esc(SOLS[s].bola) + '</td><td>' + nf(SOLS[s].taw / 10, 0) + ' l/m² per 10 cm</td><td>' + esc(SOLS[s].inf) + ' mm/h</td><td>' + esc(SOLS[s].rec) + '</td></tr>').join('') + '</tbody></table></div>' +
    '<p class="m">Aigua útil: la que la planta pot treure entre la terra ben amarada (capacitat de camp) i quan es pansiria (punt de marciment). Valors mitjans de la FAO-56; la matèria orgànica i les pedres els canvien.</p>');
  h += plegable('Tots els cultius', '<div class="taula"><table class="cultius"><thead><tr><th>Cultiu</th><th>Kc ara</th><th>Arrels</th><th>Quan no li pot faltar l\'aigua</th></tr></thead><tbody>' +
    CULT.filter(x => x.t !== 'test').map(x => '<tr' + (pf.cultiu === x.id ? ' class="sel"' : '') + '><td><b>' + esc(x.n) + '</b></td><td>' + (x.kc[mi] ? nf(x.kc[mi], 2) : 'repòs') + '</td><td>' + nf(x.zr * 100, 0) + ' cm</td><td>' + esc(x.crit) + '</td></tr>').join('') + '</tbody></table></div>' +
    '<p class="m">Coeficients adaptats de la FAO-56 al calendari mediterrani, per a plantacions adultes; les joves en gasten menys. Per a avellaner, flors de tall i aromàtiques són aproximats: la FAO no en dona valors propis.</p>');
  h += plegable('Què és l\'evapotranspiració (ET0)?', '<p>És l\'aigua que perd en un dia una gespa ben regada, entre el que s\'evapora de la terra i el que transpiren les fulles. Es mesura en mil·límetres, i <b>1 mm és 1 litre per m²</b>. Depèn del sol, la calor, el vent i la sequedat de l\'aire.</p>' +
    '<p>Cada cultiu en gasta una part, que és el seu <b>coeficient de cultiu (Kc)</b>: un enciam en plena creixença, gairebé tant com la gespa (0,85); una olivera adulta, el 65–70%; una vinya en repòs, gens. <b>Aigua del cultiu = ET0 × Kc</b>.</p>' +
    '<ul class="llista"><li>Menys d\'1 mm al dia: hivern, gairebé no cal regar.</li><li>D\'1 a 2,5: poc.</li><li>De 2,5 a 4: primavera o tardor.</li><li>De 4 a 6: estiu, rega sovint.</li><li>Més de 6: calor i vent, les plantes pateixen de seguida.</li></ul>');
  h += plegable('Consells', '<ul class="llista">' + (pf.escala === 'casa' ? '<li>Rega a primera hora del matí: s\'evapora menys i les fulles s\'assequen de dia (menys fongs).</li><li>Fes la prova del dit: si els 3–5 primers cm són secs, toca regar.</li><li>Posa encoixinat (palla, fulles, restes de poda triturades): estalvia molta aigua i frena les herbes.</li><li>Rega a peu de planta, sense mullar les fulles.</li><li>Recull l\'aigua de pluja de les teulades.</li>'
    : '<li>Les sondes d\'humitat o els tensiòmetres diuen de veritat quanta aigua hi ha a les arrels: combina-ho amb aquest càlcul.</li><li>Revisa la uniformitat del reg (goters embussats, pressions).</li><li>En olivera, vinya i ametller, el reg deficitari controlat estalvia aigua en les fases que menys ho noten.</li><li>' + (esCat(k) ? 'L\'' + enllac('https://ruralcat.gencat.cat/web/guest/oficina-del-regant', 'Oficina del Regant') + ' publica recomanacions setmanals per comarca i cultiu.' : 'El ' + enllac('https://servicio.mapa.gob.es/websiar/', 'SiAR') + ' té estacions agroclimàtiques per calcular el reg.') + '</li>') + '</ul>' +
    '<p class="m">Càlcul orientatiu amb el mètode de la FAO (Allen i altres, 1998, «Crop evapotranspiration», FAO Irrigation and Drainage Paper 56).</p>');
  return h + '</section>';
}
function postCampReg() {
  lligarPerfil();
  const el = $('#gReserva'), Rs = reservaSol(E.muni, perfilCamp()); if (!el || !Rs) return;
  const s = Rs.serie, i0 = s.findIndex(x => x.futur);
  graficHores(el, { n: s.length, un: '%', dec: 0, alt: 130, fixa: [0, 100, [0, 50, 100]], etiqueta: 'Aigua útil al sòl, en percentatge', series: [{ nom: 'aigua útil al sòl', color: 'var(--c-aigua)', v: s.map(x => x.pct) }],
    bandes: i0 >= 0 ? [[i0, s.length - 1, 'var(--eix)']] : [], marques: s.map((x, i) => [i, fmtDM(x.d)]).filter(([i]) => i % 7 === 0), titol: i => fmtData(s[i].d) + (s[i].futur ? ' (previsió)' : ''), extra: i => 'Pluja ' + nf(s[i].p, 1) + ' l/m², ET0 ' + nf(s[i].e, 1) + ' mm' });
}

// ------------------------------------------------------------------ Pàgina: Sembrar
function pgCampSembra() {
  const k = E.muni, P = previsio(k), D = dadesCamp(k, perfilCamp());
  let h = '<section class="pg detall">' + navCamp('camp-sembra');
  if (!D.TS) return h + capCamp('camp', 'Sembrar', 'Sense previsió', '') + '</section>';
  const EST = { be: ['Bon moment', 'be'], lent: ['Germina, però a poc a poc', 'atencio'], calor: ['Massa calor', 'atencio'], no: ['Massa fred', 'alerta'], gel: ['Nits massa fredes', 'alerta'] };
  h += capCamp('camp', 'Què pots sembrar?', (D.TS.sol ? 'Terra a ' : 'Aire a ') + nf(D.TS.v, 0) + ' °C', D.TS.sol ? 'Temperatura mitjana de la terra a 6 cm de fondària els propers 3 dies (mínima de ' + nf(D.TS.min, 1) + ' °C). Cada llavor necessita una temperatura mínima per germinar.' : 'No tenim la temperatura de la terra: fem servir la mitjana de l\'aire els propers 3 dies. Cada llavor necessita una temperatura mínima per germinar.');
  const grup = es => D.S.filter(x => es.includes(x.e)).map(x => '<span class="xs ' + EST[x.e][1] + '">' + esc(x.n) + '</span>').join('');
  h += '<div class="bloc">' + [['Bon moment', ['be'], 'be'], ['Germinen, però a poc a poc', ['lent', 'calor'], 'atencio'], ['Encara no', ['no', 'gel'], 'alerta']].map(([t, es, e]) => { const g = grup(es); return g ? '<div class="sembra-g"><b class="' + e + '">' + t + '</b><div>' + g + '</div></div>' : ''; }).join('') +
    '<p class="m">Les plantes que no aguanten el fred (tomàquet, pebrot, mongeta, carbassó, meló, alfàbrega, zínnia…) necessiten la terra a la temperatura bona i nits de més de 8 °C. Al planter, a cobert, et pots avançar unes setmanes; abans de trasplantar-les, espera que no hi hagi risc de glaçada.</p>' +
    '<details class="sub-pleg"><summary>Temperatures de cada cultiu ' + ico('fletxa') + '</summary><div class="taula"><table class="sembra"><thead><tr><th>Cultiu</th><th>Mínima</th><th>Bona</th><th>Ara</th></tr></thead><tbody>' + D.S.map(x => '<tr><td>' + esc(x.n) + '</td><td>' + x.min + ' °C</td><td>' + x.a + '–' + x.b + ' °C</td><td><span class="niv ' + EST[x.e][1] + '">' + EST[x.e][0] + '</span></td></tr>').join('') + '</tbody></table></div>' +
    '<p class="m">Temperatures de germinació de referència (Harrington per a les hortalisses; guies de jardineria per a flors i aromàtiques).</p></details>' + fontPrev(P) + '</div>';
  if (P.fred !== undefined && P.fred_des) h += '<div class="bloc" id="fred"><h2>Hores de fred</h2><div class="xifra"><b data-compte="' + P.fred + '">0</b><span>hores per sota de 7 °C des del ' + esc(fmtData(P.fred_des)) + '</span></div>' +
    '<p>Molts fruiters necessiten acumular fred a l\'hivern per brotar i florir bé. L\'ametller i les varietats primerenques de presseguer en necessiten poques; la pomera, el cirerer i l\'avellaner, moltes més. Cada varietat té la seva xifra: consulta-la al viver.</p><p class="m">Càlcul d\'Aura amb dades horàries del model, orientatiu.</p>' + font('Open-Meteo, temperatura horària', 'https://open-meteo.com/') + '</div>';
  h += blocLlunaCamp(k);
  return h + '</section>';
}

// ------------------------------------------------------------------ Pàgina: Normes i enllaços
function pgCampNormes() {
  const k = E.muni, m = perK.get(k), pf = perfilCamp(), nitr = indDe(k).nitr, cat = esCat(k), mes = new Date().getMonth() + 1, dia = new Date().getDate(), focProhibit = (mes > 3 || (mes === 3 && dia >= 15)) && (mes < 10 || (mes === 10 && dia <= 15));
  let h = '<section class="pg detall">' + navCamp('camp-normes') + capCamp('info', 'Normes i enllaços', 'El que cal saber', 'Normes bàsiques i on trobar els avisos oficials ' + esc(aMuni(m.n)) + '.');
  h += '<div class="bloc"><ul class="com-llista">' +
    '<li>' + ico('fons') + '<div><b>Productes fitosanitaris</b>: ' + (pf.escala === 'casa' ? 'a l\'hort o al jardí de casa només pots fer servir productes autoritzats per a usuaris no professionals (a l\'etiqueta diu «jardineria exterior domèstica»).' : 'per fer servir productes d\'ús professional cal el carnet d\'aplicador, anotar cada tractament al quadern d\'explotació i aplicar la gestió integrada de plagues.') + ' Comprova que el producte està autoritzat per al teu cultiu al ' + enllac('https://www.mapa.gob.es/ca/agricultura/temas/sanidad-vegetal/productos-fitosanitarios/registro-productos', 'Registre de productes fitosanitaris') + '.</div></li>' +
    '<li>' + ico('aigua') + '<div><b>Nitrats</b>: ' + (!cat ? 'cada comunitat autònoma designa les seves zones vulnerables a nitrats i el seu programa d\'actuació: consulta-ho a la conselleria d\'agricultura.' : nitr ? esc(m.n) + ' és zona vulnerable per nitrats d\'origen agrari (' + esc(nitr) + '). Hi ha límits per als adobs i els fems i calendaris d\'aplicació. <a href="#/fons">Més informació</a>.' : esc(m.n) + ' no és zona vulnerable per nitrats, però les bones pràctiques d\'adobat també hi compten.') + '</div></li>' +
    '<li>' + ico('foc') + '<div><b>Cremes</b>: ' + (!cat ? 'cada comunitat fixa l\'època de perill d\'incendi i com es comuniquen les cremes de restes agrícoles.' : focProhibit ? 'del 15 de març al 15 d\'octubre no es pot encendre foc als terrenys forestals ni a la franja que els envolta.' : 'ara som fora del període del 15 de març al 15 d\'octubre en què no es pot encendre foc als terrenys forestals ni a la franja que els envolta.') + ' Abans de cremar restes de poda, informa\'t a l\'ajuntament, i no cremis mai amb vent.</div></li>' +
    '<li>' + ico('reporta') + '<div><b>Plagues de control oficial</b> (Xylella, foc bacterià, flavescència daurada…): si en sospites alguna, avisa el servei de sanitat vegetal de la teva comunitat.</div></li></ul></div>';
  h += '<div class="bloc"><h2>Avisos i eines oficials</h2><ul class="com-llista">' +
    '<li>' + ico('fons') + '<div><b>Plagues</b>: ' + (cat ? enllac('https://ruralcat.gencat.cat/web/guest/sanitat_vegetal', 'Sanitat Vegetal (RuralCat)') : 'el servei de sanitat vegetal de la teva comunitat autònoma') + ' · ' + enllac('https://www.mapa.gob.es/ca/agricultura/temas/sanidad-vegetal/productos-fitosanitarios/guias-gestion-plagas', 'Guies de gestió integrada de plagues per cultiu (Ministeri d\'Agricultura)') + '.</div></li>' +
    '<li>' + ico('gota') + '<div><b>Reg</b>: ' + (cat ? enllac('https://ruralcat.gencat.cat/web/guest/oficina-del-regant', 'Oficina del Regant (RuralCat)') + ' · ' + enllac('https://ruralcat.gencat.cat/agrometeo', 'Agrometeorologia (RuralCat)') : enllac('https://servicio.mapa.gob.es/websiar/', 'SiAR, Sistema d\'Informació Agroclimàtica per al Regadiu (Ministeri d\'Agricultura)')) + '.</div></li>' +
    '<li>' + ico('vent') + '<div><b>Avisos meteorològics</b>: ' + (cat ? enllac('https://www.meteo.cat/', 'Meteocat') : enllac('https://www.aemet.es/', 'AEMET')) + '.</div></li></ul></div>';
  h += plegable('D\'on surten els càlculs d\'Aura', '<ul class="llista"><li><b>Previsió</b>: Open-Meteo (models meteorològics oberts), amb la temperatura de la terra a 6 cm quan es carrega en directe.</li><li><b>Reg</b>: mètode de la FAO-56 (ET0 × coeficient de cultiu, pluja aprofitable, aigua útil del sòl i eficiència del reg).</li><li><b>Plagues i malalties</b>: regles de sanitat vegetal aplicades a la previsió: taula de Mills revisada, regla dels tres deus, criteri Hutton, índex de Gubler i Thomas i les condicions de temperatura i humitat de cada una.</li><li><b>Tractar</b>: vent de 2 a 11 km/h, ratxes de menys de 25, sense pluja, entre 4 i 25 °C i humitat del 40% o més; ΔT amb la fórmula de Stull.</li><li><b>Sembra</b>: temperatures mínimes de germinació de Harrington.</li></ul><p class="m">Tot és orientatiu i no substitueix l\'etiqueta dels productes, els avisos oficials ni el consell d\'un tècnic.</p>');
  return h + '</section>';
}
function postCampSembra() {}
