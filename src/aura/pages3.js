// ================================================================== Vent, camp, pol·len i UV (V2.1)
Object.assign(ICO, {
  vent: '<circle cx="12" cy="12" r="9"/><path d="M15.5 8.5l-2 5-5 2 2-5z"/>',
  camp: '<path d="M12 21v-8"/><path d="M12 13c0-4 3-7 8-7 0 4-3 7-8 7z"/><path d="M12 15.5c0-3-2.5-5.5-7-5.5 0 3 2.5 5.5 7 5.5z"/>',
  sol: '<circle cx="12" cy="12" r="4"/><path d="M12 2.5v2M12 19.5v2M2.5 12h2M19.5 12h2M5.3 5.3l1.4 1.4M17.3 17.3l1.4 1.4M5.3 18.7l1.4-1.4M17.3 6.7l1.4-1.4"/>',
  solnu: '<circle cx="9" cy="9" r="3.2"/><path d="M9 3v1.3M3 9h1.3M4.8 4.8l.9.9M13.2 4.8l-.9.9"/><path d="M9.5 19.5h7.5a3.5 3.5 0 0 0 .4-6.97A5 5 0 0 0 8.4 13.4a3 3 0 0 0 1.1 6.1z"/>',
  nuvol: '<path d="M7 18.5h10a4 4 0 0 0 .5-7.97A6 6 0 0 0 6.1 11.4 3.5 3.5 0 0 0 7 18.5z"/>',
  pluja: '<path d="M7 14.5h10a4 4 0 0 0 .5-7.97A6 6 0 0 0 6.1 7.4 3.5 3.5 0 0 0 7 14.5z"/><path d="M9 17.5l-1 2.5M13 17.5l-1 2.5M17 17.5l-1 2.5"/>',
  gel: '<path d="M12 3v18M4.2 7.5l15.6 9M4.2 16.5l15.6-9"/><path d="M9.8 4.8l2.2 2 2.2-2M9.8 19.2l2.2-2 2.2 2"/>',
  gota: '<path d="M12 3c4 5 6 8.2 6 11a6 6 0 0 1-12 0c0-2.8 2-6 6-11z"/>'
});
Object.assign(COLORS_ANELL, { vent: '#8b7cf6', camp: '#7ea32f' });
const DIES_C = ['dg.', 'dl.', 'dt.', 'dc.', 'dj.', 'dv.', 'ds.'];
const dataDe = iso => { const [y, m, d] = iso.split('-').map(Number); return new Date(y, m - 1, d); };
function nomDia(iso, curt) {
  const avui = isoLocal(new Date()); if (iso === avui) return 'avui'; if (iso === afegirDies(avui, 1)) return 'demà';
  const d = dataDe(iso); return curt ? DIES_C[d.getDay()] + ' ' + d.getDate() : DIES[d.getDay()];
}
const deH = h => (h === 1 || h === 11 ? 'd\'' : 'de ') + h;
const horaHM = d => d.getHours() + ':' + pad(d.getMinutes()) + ' h';
const delRumb = r => /^[eo]/.test(r) ? 'de l\'' + r : 'del ' + r;
// Agrupa hores consecutives que compleixen una condició: [[inici, fi (exclosa), hores]]
function trams(hs, cond) {
  const out = []; let a = null;
  hs.forEach((h, i) => { const ok = cond(h, i); if (ok && !a) a = [h.t, null, [h]]; else if (ok) a[2].push(h); if ((!ok || i === hs.length - 1) && a) { const ult = a[2][a[2].length - 1]; a[1] = new Date(ult.t.getTime() + 36e5); out.push(a); a = null; } });
  return out;
}
function fmtTram([a, b]) {
  const da = isoLocal(a), db = isoLocal(new Date(b.getTime() - 1));
  if (da === db) return nomDia(da) + ' ' + deH(a.getHours()) + ' a ' + (b.getHours() || 24) + '\u00a0h';
  return nomDia(da) + ' ' + a.getHours() + '\u00a0h – ' + nomDia(isoLocal(b)) + ' ' + b.getHours() + '\u00a0h';
}
const celDe = d => d.tn !== null && d.tn <= 0 ? 'gel' : d.pp >= 50 && d.p >= 1 ? 'pluja' : d.nu !== null && d.nu >= 75 ? 'nuvol' : d.nu !== null && d.nu >= 35 || d.pp >= 30 ? 'solnu' : 'sol';
const CEL_TXT = { gel: 'risc de glaçada', pluja: 'pluja', nuvol: 'ennuvolat', solnu: 'sol i núvols', sol: 'assolellat' };

// ------------------------------------------------------------------ Gràfic per hores o dies (mateixa unitat, un sol eix)
// Escala amb 2 a 4 divisions rodones (0, 10, 20, 30…)
function escala(max) {
  const e = Math.pow(10, Math.floor(Math.log10(Math.max(max, 1e-9)))) / 10;
  for (const f of [1, 2, 5, 10, 20, 50, 100]) { const st = f * e; if (Math.ceil(max * 1.02 / st) <= 4) { const ym = Math.max(st, Math.ceil(max * 1.02 / st) * st); return { ym, ticks: Array.from({ length: Math.round(ym / st) + 1 }, (_, i) => +(i * st).toFixed(6)) }; } }
  return { ym: max, ticks: [0, max] };
}
function graficHores(el, o) {
  const W = Math.max(300, Math.round(el.clientWidth || 400)), fl = !!o.fletxes, H = (o.alt || 160) + (fl ? 18 : 0), L = 32, R = 10, T = 10, B = fl ? 40 : 22, n = o.n, iw = W - L - R, ih = H - T - B;
  const tots = o.series.flatMap(s => s.v).filter(v => v !== null && isFinite(v)), E_ = escala(Math.max(o.min || 1, ...tots));
  const ym = E_.ym, pas = iw / Math.max(1, n - 1), x = i => L + i * pas, y = v => T + ih - v / ym * ih;
  let s = '<svg viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="' + esc(o.etiqueta) + '">';
  (o.bandes || []).forEach(([a, b, col]) => { s += '<rect x="' + Math.max(L, x(a) - pas / 2).toFixed(1) + '" y="' + T + '" width="' + Math.max(2, Math.min(W - R, x(b) + pas / 2) - Math.max(L, x(a) - pas / 2)).toFixed(1) + '" height="' + ih + '" fill="' + col + '" opacity=".16" rx="3"/>'; });
  E_.ticks.forEach(v => { const yy = y(v); s += '<line class="' + (v ? 'grid' : 'base') + '" x1="' + L + '" x2="' + (W - R) + '" y1="' + yy + '" y2="' + yy + '"/><text x="' + (L - 6) + '" y="' + (yy + 3.5) + '" text-anchor="end">' + esc(nf(v)) + '</text>'; });
  let ultX = -99; (o.marques || []).forEach(([i, t], j) => { const xx = x(i); if (j || i > 0) s += '<line class="grid" x1="' + xx + '" x2="' + xx + '" y1="' + T + '" y2="' + (T + ih) + '"/>'; if (xx < W - R - 24 && xx - ultX >= 38) { s += '<text x="' + (xx + 3) + '" y="' + (H - 6) + '">' + esc(t) + '</text>'; ultX = xx; } });
  if (fl) o.fletxes.forEach((d, i) => { if (d === null || d === undefined || i % (o.cadaFletxa || 3)) return; s += '<g transform="translate(' + x(i).toFixed(1) + ' ' + (T + ih + 14) + ') rotate(' + ((d + 180) % 360) + ')"><path class="fv" d="M0 -6 L3.6 3 L0 1.2 L-3.6 3 Z"/></g>'; });
  o.series.forEach(se => { let d = '', ll = false; se.v.forEach((v, i) => { if (v === null || !isFinite(v)) { ll = false; return; } d += (ll ? 'L' : 'M') + x(i).toFixed(1) + ' ' + y(v).toFixed(1); ll = true; });
    s += '<path class="ln" d="' + d + '" style="stroke:' + se.color + (se.puntejat ? ';stroke-dasharray:4 3' : '') + '"/>'; });
  s += '<line class="creu" y1="' + T + '" y2="' + (T + ih) + '" visibility="hidden"/>' + o.series.map(se => '<circle class="pt" r="4" style="fill:' + se.color + '" visibility="hidden"/>').join('') + '<rect x="' + L + '" y="0" width="' + iw + '" height="' + H + '" fill="transparent"/></svg>';
  el.innerHTML = s;
  const svg = el.querySelector('svg'), cr = svg.querySelector('.creu'), pts = svg.querySelectorAll('.pt');
  const moure = ev => { const b = svg.getBoundingClientRect(), px = (ev.clientX - b.left) * W / b.width, i = Math.max(0, Math.min(n - 1, Math.round((px - L) / pas)));
    cr.setAttribute('x1', x(i)); cr.setAttribute('x2', x(i)); cr.setAttribute('visibility', 'visible');
    o.series.forEach((se, j) => { const v = se.v[i]; if (v === null || !isFinite(v)) pts[j].setAttribute('visibility', 'hidden'); else { pts[j].setAttribute('cx', x(i)); pts[j].setAttribute('cy', y(v)); pts[j].setAttribute('visibility', 'visible'); } });
    mostrarTip('<b>' + esc(o.titol(i)) + '</b>' + o.series.map(se => '<br>' + esc(se.nom) + ': ' + (se.v[i] === null || !isFinite(se.v[i]) ? '–' : esc(nf(se.v[i], o.dec ?? 0)) + ' ' + esc(o.un))).join('') + (o.extra ? '<br>' + esc(o.extra(i)) : ''), ev.clientX, ev.clientY); };
  svg.addEventListener('pointermove', moure); svg.addEventListener('pointerdown', moure);
  svg.addEventListener('pointerleave', () => { cr.setAttribute('visibility', 'hidden'); pts.forEach(p => p.setAttribute('visibility', 'hidden')); amagarTip(); });
}
const llegendaS = series => '<p class="llegenda-g">' + series.map(se => '<span><i class="lg" style="background:' + se.color + '"></i>' + esc(se.nom) + '</span>').join('') + '</p>';
// Marques de dia per a sèries horàries
const marquesDia = ts => ts.map((t, i) => [i, t]).filter(([i, t]) => i === 0 || t.getHours() === 0).map(([i, t]) => [i, i === 0 && t.getHours() ? 'ara' : nomDia(isoLocal(t), true)]);

// ------------------------------------------------------------------ Brúixola i rosa dels vents
function bruixola(dir, v, mida, petita) {
  const c = mida / 2, R = c - 6, calma = v === null || v < 2, dur = calma ? 0 : Math.max(1.2, 4 - v / 15);
  let s = '<svg class="bruix' + (petita ? ' petita' : '') + '" viewBox="0 0 ' + mida + ' ' + mida + '" width="' + mida + '" height="' + mida + '" role="img" aria-label="' + esc(calma ? 'Vent en calma' : 'Vent ' + delRumb(rumb(dir)[1]) + ', ' + nf(v) + ' km/h') + '">';
  s += '<circle cx="' + c + '" cy="' + c + '" r="' + R + '" class="b-cerc"/>';
  for (let a = 0; a < 360; a += 45) { const r = Math.PI / 180 * a, l = a % 90 ? 4 : 7; s += '<line class="b-tic" x1="' + (c + Math.sin(r) * R).toFixed(1) + '" y1="' + (c - Math.cos(r) * R).toFixed(1) + '" x2="' + (c + Math.sin(r) * (R - l)).toFixed(1) + '" y2="' + (c - Math.cos(r) * (R - l)).toFixed(1) + '"/>'; }
  if (!petita) [['N', 0], ['E', 90], ['S', 180], ['O', 270]].forEach(([t, a]) => { const r = Math.PI / 180 * a; s += '<text class="b-lt" x="' + (c + Math.sin(r) * (R - 16)).toFixed(1) + '" y="' + (c - Math.cos(r) * (R - 16) + 4).toFixed(1) + '" text-anchor="middle">' + t + '</text>'; });
  if (calma) s += '<circle cx="' + c + '" cy="' + c + '" r="' + (R * 0.22) + '" class="b-calma"/>';
  else { const l = R * 0.78; s += '<g transform="rotate(' + ((dir + 180) % 360) + ' ' + c + ' ' + c + ')"><g class="oscil" style="animation-duration:' + dur.toFixed(1) + 's"><path class="b-fl" d="M' + c + ' ' + (c - l) + ' L' + (c + l * 0.26) + ' ' + (c - l * 0.42) + ' L' + (c + l * 0.08) + ' ' + (c - l * 0.48) + ' L' + (c + l * 0.08) + ' ' + (c + l * 0.86) + ' L' + (c - l * 0.08) + ' ' + (c + l * 0.86) + ' L' + (c - l * 0.08) + ' ' + (c - l * 0.48) + ' L' + (c - l * 0.26) + ' ' + (c - l * 0.42) + ' Z"/></g></g>'; }
  return s + '</svg>';
}
function rosaVents(vent) {
  const ok = vent.filter(x => x[1] !== null && x[2] !== null); if (ok.length < 8) return '';
  const c = Array(8).fill(0), vs = Array(8).fill(0), calma = ok.filter(x => ms2kmh(x[1]) < 2).length;
  ok.forEach(([, v, d]) => { if (ms2kmh(v) < 2) return; const s = sector(d); c[s]++; vs[s] += ms2kmh(v); });
  const mx = Math.max(1, ...c), W = 300, Hh = 236, cx = 150, cy = 118, R = 84, rad = a => Math.PI / 180 * a, pt = (a, r) => [(cx + Math.sin(rad(a)) * r).toFixed(1), (cy - Math.cos(rad(a)) * r).toFixed(1)];
  let s = '<svg class="rosa" viewBox="0 0 ' + W + ' ' + Hh + '" role="img" aria-label="Rosa dels vents de les últimes 24 hores">';
  [0.5, 1].forEach(f => { s += '<circle cx="' + cx + '" cy="' + cy + '" r="' + (R * f) + '" class="r-grid"/>'; });
  c.forEach((n, i) => { if (!n) return; const r = Math.max(6, R * n / mx), a = i * 45, [x1, y1] = pt(a - 19, r), [x2, y2] = pt(a + 19, r), mitj = vs[i] / n;
    s += '<path class="r-pet" d="M' + cx + ' ' + cy + 'L' + x1 + ' ' + y1 + 'A' + r.toFixed(1) + ' ' + r.toFixed(1) + ' 0 0 1 ' + x2 + ' ' + y2 + 'Z" style="opacity:' + (0.45 + 0.55 * Math.min(1, mitj / 30)).toFixed(2) + '" data-tip="' + esc(RUMBS[i][0][0].toUpperCase() + RUMBS[i][0].slice(1) + ' (ve ' + delRumb(RUMBS[i][1]) + '): ' + nf(n / ok.length * 100) + '% del temps, de mitjana ' + nf(mitj) + ' km/h') + '"/>'; });
  RUMBS.forEach(([nom], i) => { const a = i * 45, [x, y] = pt(a, R + 14), an = i === 0 || i === 4 ? 'middle' : i < 4 ? 'start' : 'end'; s += '<text x="' + x + '" y="' + (+y + 4) + '" text-anchor="' + an + '">' + nom + '</text>'; });
  s += '<circle cx="' + cx + '" cy="' + cy + '" r="3" class="r-centre"/></svg>';
  return s + '<p class="m">Cada pètal mostra quant de temps ha bufat el vent des d\'aquella direcció; com més intens el color, més fort de mitjana.' + (calma ? ' En calma: ' + nf(calma / ok.length * 100) + '% del temps.' : '') + '</p>';
}
// Minimapa amb els polígons petroquímics i la fletxa del vent
function mapaVent(k, dir, v, W, H) {
  const m = perK.get(k), P = projectar(W, H);
  let s = minimapa(W, H, { k, etiqueta: 'Polígons petroquímics i direcció del vent' }).replace('</svg>', '');
  PETRO.forEach(p => { const [x1, y1] = P(p.caixa[1], p.caixa[2]), [x2, y2] = P(p.caixa[3], p.caixa[0]); s += '<rect class="p-petro" x="' + x1.toFixed(1) + '" y="' + y1.toFixed(1) + '" width="' + (x2 - x1).toFixed(1) + '" height="' + (y2 - y1).toFixed(1) + '" rx="4" data-tip="' + esc(majus(p.nom) + ' (' + p.llocs + ')') + '"/>'; });
  if (m && dir !== null && v >= 2) {
    const d = 14, la = m.lat + Math.cos(dir * Math.PI / 180) * d / 111, lo = m.lng + Math.sin(dir * Math.PI / 180) * d / (111 * Math.cos(m.lat * Math.PI / 180));
    const [x0, y0] = P(lo, la), [x1, y1] = P(m.lng, m.lat), ang = Math.atan2(y1 - y0, x1 - x0), hx = x1 - Math.cos(ang) * 7, hy = y1 - Math.sin(ang) * 7;
    s += '<line class="v-fl" x1="' + x0.toFixed(1) + '" y1="' + y0.toFixed(1) + '" x2="' + hx.toFixed(1) + '" y2="' + hy.toFixed(1) + '"/><path class="v-cap" d="M' + x1.toFixed(1) + ' ' + y1.toFixed(1) + 'L' + (hx + Math.sin(ang) * 6).toFixed(1) + ' ' + (hy - Math.cos(ang) * 6).toFixed(1) + 'L' + (hx - Math.sin(ang) * 6).toFixed(1) + ' ' + (hy + Math.cos(ang) * 6).toFixed(1) + 'Z"/>';
  }
  if (m) { const [x, y] = P(m.lng, m.lat); s += '<circle cx="' + x.toFixed(1) + '" cy="' + y.toFixed(1) + '" r="4.5" class="v-muni"/>'; }
  return s + '</svg>';
}

// ------------------------------------------------------------------ Resums per a la pàgina Avui
function resumVent(k) {
  const V = ventAra(k); if (!V) return null;
  const nom = V.v < 2 ? 'Calma' : majus(rumb(V.dir)[0]) + ' ' + forca(V.v), pol = V.v >= 3 ? ventDelPoligon(k, V.dir, V.v) : [];
  return { V, nom, det: V.v < 2 ? 'Vent de menys de 2 km/h' : nf(V.v) + ' km/h' + (V.r ? ' · ratxes de ' + nf(V.r) : ''), pol,
    nota: pol.length ? 'Ara bufa des del ' + pol[0].nom : poligonsVeins(k).length ? 'El ' + poligonsVeins(k)[0].nom + ' és aquí mateix' : V.v < 3 ? 'Amb poc vent l\'aire es renova poc' : 'No ve dels polígons petroquímics' };
}
function resumCamp(k) {
  const P = previsio(k), ds = diesPrev(P), hs = horesPrev(P, 72); if (!ds.length) return null;
  const g = ds.slice(0, 4).find(d => d.tn !== null && d.tn <= 0), r = ds.slice(0, 3).find(d => d.r >= 60), pl = ds.slice(0, 3).find(d => d.p >= 20);
  if (g) return { estat: 'alerta', text: 'Risc de glaçada ' + nomDia(g.d) + ': mínima de ' + nf(g.tn, 1) + ' °C', ds, hs };
  if (r) return { estat: 'atencio', text: 'Ratxes fortes ' + nomDia(r.d) + ': fins a ' + nf(r.r) + ' km/h', ds, hs };
  if (pl) return { estat: 'atencio', text: 'Pluja forta ' + nomDia(pl.d) + ': uns ' + nf(pl.p) + ' l/m²', ds, hs };
  const avui = isoLocal(new Date()), fin = finestres(hs).filter(([a]) => isoLocal(a) === avui);
  if (fin.length) return { estat: 'be', text: 'Avui pots tractar ' + fmtTram(fin[0]).replace(/^avui /, ''), ds, hs };
  const dem = finestres(hs)[0];
  return { estat: 'atencio', text: dem ? 'Avui no és bon dia per tractar; millor ' + fmtTram(dem) : 'Sense bones finestres per tractar en 3 dies', ds, hs };
}
// Finestres per tractar de dia (7–20 h), de 2 hores o més
function finestres(hs) {
  return trams(hs, (h, i) => h.t.getHours() >= 7 && h.t.getHours() < 20 && condTractar(h, hs.slice(i + 1, i + 3))[0] === 'bona').filter(t => t[2].length >= 2);
}
function einesAvui(k) {
  const V = resumVent(k), C = resumCamp(k);
  if (!V && !C) return '';
  let h = '<div class="eines">';
  if (V) h += '<a class="bloc eina" href="#/vent" style="--c:' + COLORS_ANELL.vent + '">' + bruixola(V.V.dir, V.V.v, 76, true) + '<div><p class="eyebrow">' + ico('vent') + 'El vent ara</p><b class="eina-gran">' + esc(V.nom) + '</b><span class="m">' + esc(V.det) + '</span>' +
    '<span class="eina-nota' + (V.pol.length ? ' av' : '') + '">' + esc(V.nota) + '</span></div><span class="tanell-mes">' + ico('fletxa') + '</span></a>';
  if (C) h += '<a class="bloc eina" href="#/camp" style="--c:' + COLORS_ANELL.camp + '"><div class="eina-ico">' + ico('camp') + '</div><div><p class="eyebrow">' + ico('camp') + 'Al camp</p><b class="eina-gran">' + esc(C.text) + '</b>' +
    '<span class="mini3">' + C.ds.slice(0, 3).map(d => '<span>' + ico(celDe(d)) + '<small>' + esc(nomDia(d.d, true)) + '</small>' + nf(d.tx) + '°/' + nf(d.tn) + '°</span>').join('') + '</span></div><span class="tanell-mes">' + ico('fletxa') + '</span></a>';
  return h + '</div>';
}

// ------------------------------------------------------------------ Pàgina: Vent
function capEina(id, pregunta, resposta, sub, visual) {
  return '<a class="enrere" href="#/avui">' + ico('enrere') + 'Avui</a><div class="cap-detall" style="--c:' + COLORS_ANELL[id] + '">' + visual +
    '<div><p class="eyebrow">' + ico(id) + esc(pregunta) + '</p><h1>' + resposta + '</h1>' + (sub ? '<p class="sub">' + sub + '</p>' : '') + '</div></div>';
}
function pgVent() {
  const k = E.muni, m = perK.get(k), V = ventAra(k), P = previsio(k), hs = horesPrev(P, 72);
  const h0 = hs[0], dir = V ? V.dir : h0 ? h0.dv : null, vel = V ? V.v : h0 ? h0.v : null;
  let resp = 'Sense dades de vent', sub = '';
  if (V) { resp = V.v < 2 ? 'Ara hi ha <b style="color:var(--tinta)">calma</b>' : 'Bufa <b style="color:var(--tinta)">' + esc(rumb(V.dir)[0]) + '</b> ' + esc(forca(V.v));
    sub = (V.v >= 2 ? 'Ve ' + esc(delRumb(rumb(V.dir)[1])) + ' a ' + nf(V.v) + ' km/h' + (V.r ? ', amb ratxes de ' + nf(V.r) + ' km/h' : '') + '. ' : '') + 'Estació del Meteocat de ' + esc(nomEst(V.est.nome)) + (V.dist >= 1 ? ', a ' + nf(V.dist) + ' km' : '') + ', a les ' + esc(horaHM(V.hora)) + (V.alt === 2 ? ' (anemòmetre a 2 m d\'alçada, mesura menys vent que a 10 m)' : '') + '.' + (V.vell ? ' <b>Atenció: és una lectura de fa més de 3 hores.</b>' : ''); }
  else if (h0) { resp = 'Previst: <b style="color:var(--tinta)">' + esc(rumb(h0.dv)[0]) + '</b> ' + esc(forca(h0.v)); sub = 'No hi ha cap estació amb anemòmetre a prop; és la previsió per a les ' + esc(horaH(h0.t)) + '.'; }
  let h = '<section class="pg detall">' + capEina('vent', 'El vent', resp, sub, bruixola(dir, vel, 112));
  // D'on ve l'aire
  const veins = poligonsVeins(k), ara = V && V.v >= 3 ? ventDelPoligon(k, V.dir, V.v) : [];
  const prox = trams(hs, x => ventDelPoligon(k, x.dv, x.v).length > 0);
  h += '<div class="bloc' + (ara.length ? ' avis-bloc' : '') + '"><h2>D\'on ve l\'aire que respires?</h2>';
  if (veins.length) h += '<p>El <b>' + esc(veins[0].nom) + '</b> és dins o tocant ' + esc(m.n) + '. Sigui quin sigui el vent, la indústria és a prop: mira sobretot <a href="#/aire">l\'aire que respires</a>.</p>';
  if (ara.length) h += '<p class="alerta-txt">Ara mateix el vent porta aire del ' + esc(ara.map(p => p.nom).join(' i del ')) + ' cap ' + esc(aMuni(m.n)) + '.</p><p>Quan passa això és més fàcil notar olors i que pugin alguns contaminants. No vol dir que hi hagi un episodi: <a href="#/aire">mira com està l\'aire</a>.</p>';
  else if (V && V.v < 3) h += '<p>Ara hi ha molt poc vent. Amb calma l\'aire es renova poc i el que s\'emet es queda més a prop d\'on surt.</p>';
  else if (V) h += '<p class="be-txt">Ara el vent no porta aire dels polígons petroquímics cap ' + esc(aMuni(m.n)) + '.</p>';
  h += prox.length ? '<p>Previsió: el vent bufarà des d\'un polígon cap aquí <b>' + esc(prox.slice(0, 4).map(fmtTram).join(', ')) + '</b>' + (prox.length > 4 ? ' i ' + (prox.length - 4) + ' ' + pl(prox.length - 4, 'estona', 'estones') + ' més' : '') + '.</p>' : hs.length ? '<p class="m">Segons la previsió, en les properes 72 hores el vent no bufarà dels polígons cap ' + esc(aMuni(m.n)) + '.</p>' : '';
  h += '<div class="mm-gran">' + mapaVent(k, dir, vel || 0, 520, 340) + '</div><div class="llegenda-g"><span><i class="lg" style="background:var(--c-petro)"></i>polígons petroquímics</span><span><i class="lg" style="background:var(--c-vent)"></i>d\'on ve el vent ara</span></div>' +
    '<p class="m">Aura considera que l\'aire ve d\'un polígon quan el vent bufa en la seva direcció (±30° a menys de 12 km, ±22,5° més lluny), a menys de 25 km i a més de 3 km/h. És una orientació, no una mesura de contaminació.</p></div>';
  // Últimes 24 hores
  if (V && V.est.vent.length > 6) {
    const lim = Date.now() - 24 * 36e5, u = V.est.vent.filter(x => dataUTC(x[0]).getTime() >= lim);
    h += '<div class="bloc"><h2>Les últimes 24 hores</h2><div class="dues-g"><div>' + rosaVents(u) + '</div><div><div class="graf" id="gVentObs"></div>' + llegendaS([{ nom: 'vent mitjà', color: 'var(--c-vent)' }, { nom: 'ratxa màxima', color: 'var(--t2)' }]) + '</div></div>' +
      font('Meteocat, Xarxa d\'Estacions Meteorològiques Automàtiques (dades cada 30 minuts)', 'https://analisi.transparenciacatalunya.cat/d/nzvn-apee') + '</div>';
  }
  if (hs.length) h += '<div class="bloc"><h2>Les properes 72 hores</h2><p class="m">Vent i ratxes previstes ' + esc(aMuni(m.n)) + '. Les fletxes indiquen cap on bufa.' + (prox.length ? ' Les franges de color marquen quan vindrà d\'un polígon.' : '') + '</p><div class="graf" id="gVentPrev"></div>' +
    llegendaS([{ nom: 'vent mitjà', color: 'var(--c-vent)' }, { nom: 'ratxes', color: 'var(--t2)' }].concat(prox.length ? [{ nom: 'aire des d\'un polígon', color: 'var(--c-petro)' }] : [])) + fontPrev(P) + '</div>';
  h += '<div class="bloc"><h2>Com es llegeix</h2><div class="taula"><table><thead><tr><th>Vent</th><th>km/h</th><th>Què notes</th></tr></thead><tbody>' +
    [['Calma', 'menys de 2', 'El fum puja recte.'], ['Fluix', '2 a 11', 'Es nota a la cara i mou les fulles.'], ['Moderat', '12 a 28', 'Aixeca pols i papers; mou branques petites.'], ['Fort', '29 a 49', 'Mou branques grans; costa fer servir el paraigua.'], ['Molt fort', '50 a 74', 'Trenca branques; costa caminar.'], ['Temporal', '75 o més', 'Pot fer caure arbres i causar danys.']].map(r => '<tr><td><b>' + r[0] + '</b></td><td>' + r[1] + '</td><td>' + r[2] + '</td></tr>').join('') +
    '</tbody></table></div><p class="m">Els noms són els de la rosa dels vents catalana: tramuntana (nord), gregal (nord-est), llevant (est), xaloc (sud-est), migjorn (sud), garbí o llebeig (sud-oest), ponent (oest) i mestral (nord-oest). El vent es diu pel lloc d\'on ve.</p></div>';
  return h + '</section>';
}
function postVent() {
  const k = E.muni, V = ventAra(k), P = previsio(k), hs = horesPrev(P, 72);
  const el = $('#gVentObs');
  if (el && V) { const lim = Date.now() - 24 * 36e5, u = V.est.vent.filter(x => dataUTC(x[0]).getTime() >= lim), ts = u.map(x => dataUTC(x[0]));
    graficHores(el, { n: u.length, un: 'km/h', min: 10, etiqueta: 'Vent observat les últimes 24 hores', series: [{ nom: 'vent mitjà', color: 'var(--c-vent)', v: u.map(x => ms2kmh(x[1])) }, { nom: 'ratxa', color: 'var(--t2)', puntejat: true, v: u.map(x => ms2kmh(x[3])) }],
      marques: ts.map((t, i) => [i, t]).filter(([i, t]) => i === 0 || (t.getHours() % 6 === 0 && t.getMinutes() === 0)).map(([i, t]) => [i, t.getHours() + ' h']), titol: i => nomDia(isoLocal(ts[i])) + ', ' + horaHM(ts[i]), extra: i => u[i][1] !== null && ms2kmh(u[i][1]) >= 2 ? 'Ve ' + delRumb(rumb(u[i][2])[1]) + ' (' + rumb(u[i][2])[0] + ')' : 'calma' }); }
  const ep = $('#gVentPrev');
  if (ep && hs.length) { const ts = hs.map(x => x.t), b = trams(hs, x => ventDelPoligon(k, x.dv, x.v).length > 0).map(([a, , hh]) => [hs.indexOf(hh[0]), hs.indexOf(hh[hh.length - 1]), 'var(--c-petro)']);
    graficHores(ep, { n: hs.length, un: 'km/h', min: 10, etiqueta: 'Previsió de vent per a les properes 72 hores', bandes: b, fletxes: hs.map(x => x.v >= 2 ? x.dv : null), series: [{ nom: 'vent', color: 'var(--c-vent)', v: hs.map(x => x.v) }, { nom: 'ratxes', color: 'var(--t2)', puntejat: true, v: hs.map(x => x.r) }],
      marques: marquesDia(ts), titol: i => nomDia(isoLocal(ts[i])) + ', ' + horaH(ts[i]), extra: i => (hs[i].v >= 2 ? 'Ve ' + delRumb(rumb(hs[i].dv)[1]) + ' (' + rumb(hs[i].dv)[0] + ')' : 'calma') + (ventDelPoligon(k, hs[i].dv, hs[i].v).length ? ' · des d\'un polígon' : '') }); }
}
const fontPrev = P => font('Previsió d\'Open-Meteo amb models meteorològics oberts (' + (P && P.font === 'viu' ? 'consultada ara' : 'còpia de ' + (P && P.gerado ? horaCurta(new Date(P.gerado)) : '')) + '). Per a avisos oficials, consulta el Meteocat', 'https://www.meteo.cat/');

// ------------------------------------------------------------------ Pàgina: Al camp
function balancAigua(k) {
  // Observat: estació XEMA més propera amb evapotranspiració (Meteocat); si no n'hi ha, Open-Meteo
  const m = perK.get(k), c = E.zona ? E.zona.xema.map(e => [distKm(m.lat, m.lng, e.lat, e.lng), e]).filter(([, e]) => e.dias.some(x => x[5] !== null && x[5] !== undefined)).sort((a, b) => a[0] - b[0])[0] : null;
  if (c) { const ds = c[1].dias.filter(x => x[4] !== null && x[4] !== undefined && x[5] !== null && x[5] !== undefined).slice(-30);
    if (ds.length >= 10) return { font: 'xema', est: c[1], dist: c[0], dies: ds.map(x => [x[0], x[4], x[5]]) }; }
  const P = previsio(k); if (!P || !P.pa) return null;
  return { font: 'om', dies: P.pa.map((p, i) => [afegirDies(P.pa0, i), p, P.ea[i]]).filter(x => x[1] !== null && x[2] !== null) };
}
function pgCamp() {
  const k = E.muni, m = perK.get(k), I = E.ind[k] || {}, P = previsio(k), ds = diesPrev(P), hs = horesPrev(P, 72), C = resumCamp(k);
  if (!P) return '<section class="pg detall"><a class="enrere" href="#/avui">' + ico('enrere') + 'Avui</a><h1>Sense previsió</h1><p>Aquest fitxer no porta la previsió per al camp.</p></section>';
  let h = '<section class="pg detall">' + capEina('camp', 'Al camp', esc(C ? C.text : 'Previsió per al camp'), 'Previsió per ' + esc(aMuni(m.n)) + ' i dades de les estacions del Meteocat. Orientatiu: el teu tècnic i les etiquetes dels productes manen.', '<div class="cap-ico">' + ico('camp') + '</div>');
  // 7 dies
  h += '<div class="bloc"><h2>Els propers ' + ds.length + ' dies</h2><div class="dies7">' + ds.map(d => { const cel = celDe(d), g = d.tn !== null && d.tn <= 0, gb = !g && d.tn !== null && d.tn <= 2;
    return '<div class="dia' + (g ? ' gel' : '') + '" data-tip="' + esc(majus(nomDia(d.d)) + ' ' + fmtDM(d.d) + ': ' + CEL_TXT[cel] + '; màxima ' + nf(d.tx, 1) + ' °C, mínima ' + nf(d.tn, 1) + ' °C; pluja ' + nf(d.p, 1) + ' l/m² (probabilitat ' + d.pp + '%); ratxes fins a ' + nf(d.r) + ' km/h; evapotranspiració ' + nf(d.et0, 1) + ' mm') + '">' +
      '<b class="dn">' + esc(nomDia(d.d, true)) + '</b>' + ico(cel, 'cel') + '<span class="tt"><b>' + nf(d.tx) + '°</b> ' + nf(d.tn) + '°</span>' +
      '<span class="pp' + (d.pp >= 50 ? ' on' : '') + '">' + ico('gota') + (d.p >= 0.1 ? nf(d.p, d.p < 10 ? 1 : 0) : '0') + '\u00a0mm</span><small class="ppp">' + d.pp + '% de pluja</small><span class="rx">' + ico('vent') + nf(d.r) + '\u00a0km/h</span>' +
      (g ? '<span class="et gel">glaçada</span>' : gb ? '<span class="et">gebrada?</span>' : '<span class="et buit"></span>') + '</div>'; }).join('') + '</div>' +
    '<p class="m">Temperatura màxima i mínima, pluja prevista i probabilitat, i ratxes màximes en km/h. Amb mínimes de 2 °C o menys hi pot haver gebrada a les zones baixes.</p>' + fontPrev(P) + '</div>';
  // Finestres per tractar
  if (hs.length) {
    const fin = finestres(hs);
    h += '<div class="bloc"><h2>Quan pots tractar?</h2><p>' + (fin.length ? 'Properes bones finestres de dia: <b>' + esc(fin.slice(0, 3).map(fmtTram).join(', ')) + '</b>.' : 'En les properes 72 hores no hi ha cap finestra bona de dia.') + '</p>' +
      '<div class="franja f72" role="img" aria-label="Condicions per tractar hora a hora les properes 72 hores">' + hs.map((x, i) => { const [c, t] = condTractar(x, hs.slice(i + 1, i + 3)); return '<i class="' + (x.t.getHours() < 7 || x.t.getHours() >= 20 ? 'nit' : '') + '" style="background-color:' + COND[c][1] + '" data-tip="' + esc(nomDia(isoLocal(x.t)) + ', ' + horaH(x.t) + ': ' + t + ' · vent ' + nf(x.v) + ' km/h, ratxes ' + nf(x.r) + ', ' + nf(x.temp) + ' °C, humitat ' + x.hr + '%, pluja ' + x.pp + '%') + '"></i>'; }).join('') + '</div>' +
      '<div class="franja-d">' + marquesDia(hs.map(x => x.t)).map(([i, t]) => '<span style="left:' + (i / hs.length * 100).toFixed(1) + '%">' + esc(t) + '</span>').join('') + '</div>' +
      '<p class="llegenda-g">' + Object.values(COND).map(([t, c]) => '<span><i class="lg" style="background:' + c + '"></i>' + t + '</span>').join('') + '<span><i class="lg nitlg"></i>de nit</span></p>' +
      '<details><summary>Quins criteris fa servir Aura</summary><ul class="llista"><li><b>Bones</b>: vent entre 2 i 11 km/h, ratxes de menys de 25 km/h, sense pluja prevista en aquella hora ni les 2 següents, entre 4 i 25 °C i humitat del 40% o més.</li>' +
      '<li><b>Justes</b>: vent d\'11 a 15 km/h, o calma (pot haver-hi inversió tèrmica i la deriva es queda a prop), o aire sec.</li><li><b>No recomanable</b>: més de 15 km/h o ratxes de més de 25, pluja prevista, calor de més de 25 °C o fred de menys de 4 °C.</li></ul>' +
      '<p class="m">Són criteris generals de bones pràctiques per reduir la deriva. Segueix sempre l\'etiqueta del producte i els avisos de Sanitat Vegetal.</p></details></div>';
  }
  // Aigua al sòl
  const B = balancAigua(k);
  if (B && B.dies.length) {
    const sp = B.dies.reduce((a, x) => a + x[1], 0), se = B.dies.reduce((a, x) => a + x[2], 0), bal = sp - se, f7 = ds.reduce((a, d) => a + (d.et0 || 0), 0), p7 = ds.reduce((a, d) => a + (d.p || 0), 0);
    h += '<div class="bloc"><h2>Pluja i evapotranspiració</h2><div class="quatre">' +
      [['gota', nf(sp, 0) + ' l/m²', 'pluja en ' + B.dies.length + ' dies'], ['sol', nf(se, 0) + ' mm', 'evapotranspiració de referència'], [bal < 0 ? 'calor' : 'aigua', signe(bal, 0) + ' mm', bal < 0 ? 'balanç: el sòl perd aigua' : 'balanç: n\'ha guanyat'], ['camp', nf(f7, 0) + ' mm', 'evapotranspiració prevista en ' + ds.length + ' dies (pluja: ' + nf(p7, 0) + ' l/m²)']].map(([ic, v, t]) => '<div class="q">' + ico(ic) + '<b>' + esc(v) + '</b><span>' + esc(t) + '</span></div>').join('') + '</div>' +
      '<div class="graf" id="gBalanc"></div>' + llegendaS([{ nom: 'pluja acumulada', color: 'var(--c-aigua)' }, { nom: 'evapotranspiració acumulada', color: 'var(--c-calor)' }]) +
      '<p class="m">L\'evapotranspiració de referència (ET0) és l\'aigua que perdria una gespa ben regada. Cada cultiu en gasta una part (ET0 × coeficient de cultiu): per decidir quant regar, mira les recomanacions de reg de l\'Oficina del Regant.</p>' +
      (B.font === 'xema' ? font('Meteocat, estació de ' + nomEst(B.est.nome) + (B.dist >= 1 ? ' (a ' + nf(B.dist) + ' km)' : '') + ', del ' + fmtData(B.dies[0][0]) + ' al ' + fmtData(B.dies[B.dies.length - 1][0]), 'https://analisi.transparenciacatalunya.cat/d/7bvh-jvq2') : fontPrev(P)) + '</div>';
  }
  // Hores de fred
  if (P.fred !== undefined && P.fred_des) h += '<div class="bloc"><h2>Hores de fred</h2><div class="xifra"><b data-compte="' + P.fred + '">0</b><span>hores per sota de 7 °C des del ' + esc(fmtData(P.fred_des)) + '</span></div>' +
    '<p class="m">L\'avellaner, l\'ametller i molts fruiters necessiten acumular fred a l\'hivern per brotar i florir bé; cada varietat en demana una quantitat diferent. Càlcul d\'Aura amb dades horàries del model, orientatiu.</p>' + font('Open-Meteo, temperatura horària', 'https://open-meteo.com/') + '</div>';
  // Normes i eines
  const nitr = I.nitr, mes = new Date().getMonth() + 1, dia = new Date().getDate(), focProhibit = (mes > 3 || (mes === 3 && dia >= 15)) && (mes < 10 || (mes === 10 && dia <= 15));
  h += '<div class="bloc"><h2>Normes i eines</h2><ul class="com-llista">' +
    '<li>' + ico('aigua') + '<div><b>Nitrats</b>: ' + (nitr ? esc(m.n) + ' és zona vulnerable per nitrats d\'origen agrari (' + esc(nitr) + '). Hi ha límits per als adobs i els fems i calendaris d\'aplicació. <a href="#/fons">Més informació</a>.' : esc(m.n) + ' no és zona vulnerable per nitrats, però les bones pràctiques d\'adobat també hi compten.') + '</div></li>' +
    '<li>' + ico('foc') + '<div><b>Cremes</b>: ' + (focProhibit ? 'del 15 de març al 15 d\'octubre no es pot encendre foc als terrenys forestals ni a la franja que els envolta.' : 'ara som fora del període del 15 de març al 15 d\'octubre en què no es pot encendre foc als terrenys forestals ni a la franja que els envolta.') + ' Abans de cremar restes de poda, informa\'t a l\'ajuntament o als Agents Rurals, i no cremis mai amb vent.</div></li>' +
    '<li>' + ico('camp') + '<div><b>Plagues i malalties</b>: ' + enllac('https://ruralcat.gencat.cat/web/guest/sanitat_vegetal', 'avisos de Sanitat Vegetal (RuralCat)') + '.</div></li>' +
    '<li>' + ico('gota') + '<div><b>Reg</b>: ' + enllac('https://ruralcat.gencat.cat/web/guest/oficina-del-regant', 'Oficina del Regant (RuralCat)') + ' · ' + enllac('https://ruralcat.gencat.cat/agrometeo', 'Agrometeorologia (RuralCat)') + '.</div></li>' +
    '<li>' + ico('vent') + '<div><b>Avisos meteorològics oficials</b>: ' + enllac('https://www.meteo.cat/', 'Meteocat') + '.</div></li></ul></div>';
  return h + '</section>';
}
function postCamp() {
  const el = $('#gBalanc'), B = balancAigua(E.muni); if (!el || !B) return;
  let a = 0, b = 0; const cp = B.dies.map(x => (a += x[1])), ce = B.dies.map(x => (b += x[2]));
  graficHores(el, { n: B.dies.length, un: 'mm', dec: 1, alt: 140, min: 5, etiqueta: 'Pluja i evapotranspiració acumulades', series: [{ nom: 'pluja acumulada', color: 'var(--c-aigua)', v: cp }, { nom: 'evapotranspiració acumulada', color: 'var(--c-calor)', v: ce }],
    marques: B.dies.map((x, i) => [i, fmtDM(x[0])]).filter(([i]) => i % 7 === 0), titol: i => fmtData(B.dies[i][0]), extra: i => 'Aquell dia: pluja ' + nf(B.dies[i][1], 1) + ' l/m², ET0 ' + nf(B.dies[i][2], 1) + ' mm' });
}

// ------------------------------------------------------------------ Pol·len (Aire) i UV (Calor)
const POL_T = { olive: ['Olivera', 50, 200], grass: ['Gramínies', 25, 50], mugwort: ['Artemísia', 15, 50], ragweed: ['Ambròsia', 10, 50], birch: ['Bedoll', 30, 80], alder: ['Vern', 30, 80] };
const nivellPol = (v, a, b) => v < 1 ? ['gens', 'var(--suau)'] : v <= a ? ['baix', '#50CCAA'] : v <= b ? ['moderat', '#F0E641'] : ['alt', '#FF5050'];
function blocPollen(k) {
  const x = POLLEN && POLLEN.munis[k]; if (!x) return '';
  const d0 = POLLEN.d0, avui = isoLocal(new Date()), off = Math.max(0, diesEntre(d0, avui)); if (off > 2) return '';
  const tipus = Object.keys(POL_T).filter(t => x[t]), mx = tipus.map(t => Math.max(...x[t].slice(off)));
  const actius = tipus.filter((t, i) => mx[i] >= 1);
  let h = '<div class="bloc"><h2>Pol·len</h2>';
  if (!actius.length) h += '<p class="be-txt">Ara no hi ha pol·len a l\'aire en quantitats que es notin.</p><p class="m">Previsió per ' + esc(nomDia(afegirDies(d0, off))) + ' i els dies següents de les plantes que més al·lèrgies fan: olivera, gramínies, artemísia, ambròsia, bedoll i vern.</p>';
  else h += '<div class="taula"><table><thead><tr><th>Planta</th>' + x[tipus[0]].slice(off).map((_, i) => '<th>' + esc(nomDia(afegirDies(d0, off + i), true)) + '</th>').join('') + '</tr></thead><tbody>' +
    actius.map(t => '<tr><td>' + POL_T[t][0] + '</td>' + x[t].slice(off).map(v => { const [n, c] = nivellPol(v, POL_T[t][1], POL_T[t][2]); return '<td><span class="sw" style="background:' + c + '"></span> ' + n + ' <span class="m">' + nf(v) + '</span></td>'; }).join('') + '</tr>').join('') + '</tbody></table></div>' +
    '<p class="m">Grans per metre cúbic (màxim del dia). Escala orientativa d\'Aura; si tens al·lèrgia, la Xarxa Aerobiològica de Catalunya en publica els nivells mesurats.</p>';
  return h + font('Previsió de pol·len del servei europeu Copernicus (CAMS), via Open-Meteo', 'https://open-meteo.com/en/docs/air-quality-api') + '</div>';
}
const UV = [[3, 'Baix', '#50CCAA', 'No cal protecció especial.'], [6, 'Moderat', '#F0E641', 'Al migdia, busca l\'ombra i porta gorra, ulleres i crema.'], [8, 'Alt', '#f18a59', 'Evita el sol de 12 a 16 h; gorra, ulleres i crema.'], [11, 'Molt alt', '#FF5050', 'Evita el sol del migdia; protecció màxima.'], [99, 'Extrem', '#960032', 'Evita el sol del migdia; protecció màxima.']];
function blocCalorPrev(k) {
  const P = previsio(k), ds = diesPrev(P); if (!ds.length) return '';
  const m = perK.get(k), u = ds[0].uv, cat = u === null ? null : UV.find(([l]) => u < l);
  let h = '<div class="bloc"><h2>Els propers dies</h2><div class="dies7">' + ds.map(d => { const nx = normalDia(k, d.d, 'tx'), nn = normalDia(k, d.d, 'tn'), ax = nx === null ? null : d.tx - nx;
    return '<div class="dia" data-tip="' + esc(majus(nomDia(d.d)) + ': màxima ' + nf(d.tx, 1) + ' °C' + (nx !== null ? ' (normal ' + nf(nx, 1) + ')' : '') + ', mínima ' + nf(d.tn, 1) + ' °C' + (nn !== null ? ' (normal ' + nf(nn, 1) + ')' : '')) + '"><b class="dn">' + esc(nomDia(d.d, true)) + '</b>' + ico(celDe(d), 'cel') +
      '<span class="tt"><b>' + nf(d.tx) + '°</b> ' + nf(d.tn) + '°</span>' + (ax !== null ? '<span class="an ' + (ax >= 1 ? 'q' : ax <= -1 ? 'f' : '') + '">' + signe(ax, 0) + '°</span>' : '') + '</div>'; }).join('') + '</div>' +
    '<p class="m">Sota cada dia, la diferència de la màxima prevista amb la normal 1991–2020 ' + esc(deMuni(m.n)) + '.</p>';
  if (cat) h += '<div class="uv"><span class="uv-n" style="background:' + cat[2] + '">' + nf(u) + '</span><div><b>Índex UV d\'avui: ' + cat[1].toLowerCase() + '</b><p class="m" style="margin:2px 0 0">' + cat[3] + '</p></div></div>';
  return h + fontPrev(P) + '</div>';
}
// Enllaç curt a la pàgina del vent des de l'Aire
function blocVentAire(k) {
  const R = resumVent(k); if (!R) return '';
  return '<a class="bloc eina-l" href="#/vent" style="--c:' + COLORS_ANELL.vent + '">' + bruixola(R.V.dir, R.V.v, 58, true) + '<div><b>' + esc(R.pol.length ? 'Ara el vent porta aire del ' + R.pol[0].nom + ' cap aquí' : R.nota) + '</b><span class="m">' + esc(R.nom + ' · ' + R.det) + '</span></div><span class="tanell-mes">El vent ' + ico('fletxa') + '</span></a>';
}
