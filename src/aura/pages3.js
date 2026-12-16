// ================================================================== Vent, camp, pol·len i UV (V2.1)
Object.assign(ICO, {
  vent: '<circle cx="12" cy="12" r="9"/><path d="M15.5 8.5l-2 5-5 2 2-5z"/>',
  camp: '<path d="M12 21v-8"/><path d="M12 13c0-4 3-7 8-7 0 4-3 7-8 7z"/><path d="M12 15.5c0-3-2.5-5.5-7-5.5 0 3 2.5 5.5 7 5.5z"/>',
  sol: '<circle cx="12" cy="12" r="4"/><path d="M12 2.5v2M12 19.5v2M2.5 12h2M19.5 12h2M5.3 5.3l1.4 1.4M17.3 17.3l1.4 1.4M5.3 18.7l1.4-1.4M17.3 6.7l1.4-1.4"/>',
  solnu: '<circle cx="9" cy="9" r="3.2"/><path d="M9 3v1.3M3 9h1.3M4.8 4.8l.9.9M13.2 4.8l-.9.9"/><path d="M9.5 19.5h7.5a3.5 3.5 0 0 0 .4-6.97A5 5 0 0 0 8.4 13.4a3 3 0 0 0 1.1 6.1z"/>',
  nuvol: '<path d="M7 18.5h10a4 4 0 0 0 .5-7.97A6 6 0 0 0 6.1 11.4 3.5 3.5 0 0 0 7 18.5z"/>',
  pluja: '<path d="M7 14.5h10a4 4 0 0 0 .5-7.97A6 6 0 0 0 6.1 7.4 3.5 3.5 0 0 0 7 14.5z"/><path d="M9 17.5l-1 2.5M13 17.5l-1 2.5M17 17.5l-1 2.5"/>',
  gel: '<path d="M12 3v18M4.2 7.5l15.6 9M4.2 16.5l15.6-9"/><path d="M9.8 4.8l2.2 2 2.2-2M9.8 19.2l2.2-2 2.2 2"/>',
  gota: '<path d="M12 3c4 5 6 8.2 6 11a6 6 0 0 1-12 0c0-2.8 2-6 6-11z"/>',
  lluna: '<path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5z"/>',
  diari: '<path d="M5 5h11v14H6.5A1.5 1.5 0 0 1 5 17.5z"/><path d="M16 9h3v8.5a1.5 1.5 0 0 1-3 0"/><path d="M8 9h5M8 12h5M8 15h3"/>',
  ona: '<path d="M2 15c2.5 0 2.5-2 5-2s2.5 2 5 2 2.5-2 5-2 2.5 2 5 2"/><path d="M2 19c2.5 0 2.5-2 5-2s2.5 2 5 2 2.5-2 5-2 2.5 2 5 2"/><path d="M7 10c0-3 2-5 5-5 2 0 3.5 1 4 3-1.5-.5-3 0-3.5 1.5"/>',
  punts: '<circle cx="5" cy="12" r="1.4"/><circle cx="12" cy="12" r="1.4"/><circle cx="19" cy="12" r="1.4"/>'
});
Object.assign(COLORS_ANELL, { vent: '#8b7cf6', camp: '#7ea32f', temps: '#f2b51b', diari: '#8a6df0' });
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
function escalaLliure(min, max) {
  for (const st of [1, 2, 5, 10]) { const lo = Math.floor((min - 0.5) / st) * st, hi = Math.ceil((max + 0.5) / st) * st; if ((hi - lo) / st <= 5) return { lo, ym: hi, ticks: Array.from({ length: (hi - lo) / st + 1 }, (_, i) => lo + i * st) }; }
  return { lo: Math.floor(min), ym: Math.ceil(max), ticks: [Math.floor(min), Math.ceil(max)] };
}
function escala(max) {
  const e = Math.pow(10, Math.floor(Math.log10(Math.max(max, 1e-9)))) / 10;
  for (const f of [1, 2, 5, 10, 20, 50, 100]) { const st = f * e; if (Math.ceil(max * 1.02 / st) <= 4) { const ym = Math.max(st, Math.ceil(max * 1.02 / st) * st); return { ym, ticks: Array.from({ length: Math.round(ym / st) + 1 }, (_, i) => +(i * st).toFixed(6)) }; } }
  return { ym: max, ticks: [0, max] };
}
function graficHores(el, o) {
  const W = Math.max(300, Math.round(el.clientWidth || 400)), fl = !!o.fletxes, H = (o.alt || 160) + (fl ? 18 : 0), L = 32, R = 10, T = 10, B = fl ? 40 : 22, n = o.n, iw = W - L - R, ih = H - T - B;
  const tots = o.series.flatMap(s => s.v).filter(v => v !== null && isFinite(v)), E_ = o.lliure ? escalaLliure(Math.min(...tots), Math.max(...tots)) : escala(Math.max(o.min || 1, ...tots));
  const lo = E_.lo || 0, ym = E_.ym, pas = iw / Math.max(1, n - 1), x = i => L + i * pas, y = v => T + ih - (v - lo) / (ym - lo) * ih;
  let s = '<svg viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="' + esc(o.etiqueta) + '">';
  (o.bandes || []).forEach(([a, b, col]) => { s += '<rect x="' + Math.max(L, x(a) - pas / 2).toFixed(1) + '" y="' + T + '" width="' + Math.max(2, Math.min(W - R, x(b) + pas / 2) - Math.max(L, x(a) - pas / 2)).toFixed(1) + '" height="' + ih + '" fill="' + col + '" opacity=".16" rx="3"/>'; });
  E_.ticks.forEach((v, j) => { const yy = y(v); s += '<line class="' + (j ? 'grid' : 'base') + '" x1="' + L + '" x2="' + (W - R) + '" y1="' + yy + '" y2="' + yy + '"/><text x="' + (L - 6) + '" y="' + (yy + 3.5) + '" text-anchor="end">' + esc(nf(v, Number.isInteger(v) ? 0 : 1)) + '</text>'; });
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
  const m = perK.get(k), BB = bbMuni(k, 22), P = projectar(W, H, BB);
  let s = minimapa(W, H, { k, bb: BB, etiqueta: 'Direcció del vent' + (poligonsProp(k) ? ' i polígons petroquímics' : '') }).replace('</svg>', '');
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
// Vent observat (Meteocat) o, si no n'hi ha, el previst per a aquesta hora
function ventPrevist(k) { const h = horesPrev(previsio(k), 1)[0]; return h && h.v !== null ? { v: h.v, dir: h.dv, r: h.r, hora: h.t, prev: true, est: null } : null; }
function resumVent(k) {
  const V = ventAra(k) || ventPrevist(k); if (!V) return null;
  const nom = V.v < 2 ? 'Calma' : majus(rumb(V.dir)[0]) + ' ' + forca(V.v), pol = V.v >= 3 ? ventDelPoligon(k, V.dir, V.v) : [], prop = poligonsProp(k);
  return { V, nom, det: (V.v < 2 ? 'Vent de menys de 2 km/h' : nf(V.v) + ' km/h' + (V.r ? ' · ratxes de ' + nf(V.r) : '')) + (V.prev ? ' (previst)' : ''), pol,
    nota: pol.length ? 'Ara bufa des del ' + pol[0].nom : poligonsVeins(k).length ? 'El ' + poligonsVeins(k)[0].nom + ' és aquí mateix' : V.v < 3 ? 'Amb poc vent l\'aire es renova poc' : prop ? 'No ve dels polígons petroquímics' : 'Ve ' + delRumb(rumb(V.dir)[1]) + (V.prev ? ', segons la previsió' : '') };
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
function resumTemps(k) {
  const P = previsio(k), ds = diesPrev(P), C = indDe(k).calor; if (!ds.length) return null;
  const h = horesPrev(P, 1)[0], ara = C && C.ara && Date.now() - C.ara.hora < 3 * 36e5 ? C.ara.t : h ? h.temp : null;
  return { ara, d0: ds[0], ds, P };
}
function avisosCamp(ds) {
  const out = [];
  ds.forEach(d => { if (d.tn !== null && d.tn <= 0) out.push(['gel', 'Glaçada ' + nomDia(d.d) + ': mínima de ' + nf(d.tn, 1) + ' °C', 'alerta']); else if (d.tn !== null && d.tn <= 2) out.push(['gel', 'Possible gebrada ' + nomDia(d.d) + ': mínima de ' + nf(d.tn, 1) + ' °C', 'atencio']);
    if (d.r >= 50) out.push(['vent', 'Ratxes fortes ' + nomDia(d.d) + ': fins a ' + nf(d.r) + ' km/h', d.r >= 70 ? 'alerta' : 'atencio']);
    if (d.p >= 10) out.push(['pluja', 'Pluja ' + nomDia(d.d) + ': uns ' + nf(d.p) + ' l/m² (' + d.pp + '%)', d.p >= 30 ? 'alerta' : 'atencio']); });
  return out;
}
// El vent dins l'anell de l'aire: d'on ve l'aire que respires
function ventAnell(k) {
  const R = resumVent(k); if (!R) return '';
  return '<div class="tanell-vent' + (R.pol.length ? ' av' : '') + '">' + bruixola(R.V.dir, R.V.v, 30, true) + '<span><b>Vent: ' + esc(R.nom.toLowerCase()) + '</b>' + esc(R.nota) + '</span></div>';
}
function einesAvui(k) {
  const T = resumTemps(k), C = resumCamp(k);
  if (!T && !C) return '';
  let h = '<div class="eines">';
  if (T) { const d = T.d0; h += '<a class="bloc eina" href="#/temps" style="--c:' + COLORS_ANELL.temps + '"><div class="eina-ico">' + ico(celDe(d)) + '</div><div><p class="eyebrow">' + ico('sol') + 'El temps</p><b class="eina-gran">' + (T.ara !== null ? nf(T.ara) + ' °C · ' : '') + esc(CEL_TXT[celDe(d)]) + '</b>' +
    '<span class="m">Avui ' + nf(d.tx) + '° / ' + nf(d.tn) + '°' + (d.pp >= 30 ? ' · ' + d.pp + '% de pluja' : '') + '</span><span class="mini3">' + T.ds.slice(1, 4).map(x => '<span>' + ico(celDe(x)) + '<small>' + esc(nomDia(x.d, true)) + '</small>' + nf(x.tx) + '°/' + nf(x.tn) + '°</span>').join('') + '</span></div><span class="tanell-mes">' + ico('fletxa') + '</span></a>'; }
  if (C) { const av = avisosCamp(C.ds); h += '<a class="bloc eina" href="#/camp" style="--c:' + COLORS_ANELL.camp + '"><div class="eina-ico">' + ico('camp') + '</div><div><p class="eyebrow">' + ico('camp') + 'Al camp</p><b class="eina-gran">' + esc(C.text) + '</b>' +
    '<span class="m">' + esc(av.length ? av.length + ' ' + pl(av.length, 'avís', 'avisos') + ' en 7 dies: ' + av[0][1].toLowerCase() : 'Sense gelades, ratxes fortes ni pluja forta en 7 dies') + '</span></div><span class="tanell-mes">' + ico('fletxa') + '</span></a>'; }
  return h + '</div>';
}

// ------------------------------------------------------------------ Pàgina: Vent
function capEina(id, pregunta, resposta, sub, visual) {
  return '<a class="enrere" href="#/avui">' + ico('enrere') + 'Avui</a><div class="cap-detall" style="--c:' + COLORS_ANELL[id] + '">' + visual +
    '<div><p class="eyebrow">' + ico(id) + esc(pregunta) + '</p><h1>' + resposta + '</h1>' + (sub ? '<p class="sub">' + sub + '</p>' : '') + '</div></div>';
}
function pgVent() {
  const k = E.muni, m = perK.get(k), V = ventAra(k), P = previsio(k), hs = horesPrev(P, 72), prop = poligonsProp(k);
  const h0 = hs[0], dir = V ? V.dir : h0 ? h0.dv : null, vel = V ? V.v : h0 ? h0.v : null;
  let resp = 'Sense dades de vent', sub = '';
  if (V) { resp = V.v < 2 ? 'Ara hi ha <b style="color:var(--tinta)">calma</b>' : 'Bufa <b style="color:var(--tinta)">' + esc(rumb(V.dir)[0]) + '</b> ' + esc(forca(V.v));
    sub = (V.v >= 2 ? 'Ve ' + esc(delRumb(rumb(V.dir)[1])) + ' a ' + nf(V.v) + ' km/h' + (V.r ? ', amb ratxes de ' + nf(V.r) + ' km/h' : '') + '. ' : '') + 'Estació del Meteocat de ' + esc(nomEst(V.est.nome)) + (V.dist >= 1 ? ', a ' + nf(V.dist) + ' km' : '') + ', a les ' + esc(horaHM(V.hora)) + (V.alt === 2 ? ' (anemòmetre a 2 m d\'alçada, mesura menys vent que a 10 m)' : '') + '.' + (V.vell ? ' <b>Atenció: és una lectura de fa més de 3 hores.</b>' : ''); }
  else if (h0) { resp = 'Previst: <b style="color:var(--tinta)">' + esc(rumb(h0.dv)[0]) + '</b> ' + esc(forca(h0.v)); sub = (esCat(k) ? 'No hi ha cap estació amb anemòmetre a prop' : 'Fora de Catalunya, Aura encara no té les estacions de l\'AEMET') + '; és la previsió per a les ' + esc(horaH(h0.t)) + ' (' + nf(h0.v) + ' km/h' + (h0.r ? ', ratxes de ' + nf(h0.r) : '') + ').'; }
  let h = '<section class="pg detall">' + capEina('vent', 'El vent', resp, sub, bruixola(dir, vel, 112));
  // D'on ve l'aire
  const veins = poligonsVeins(k), ara = V && V.v >= 3 ? ventDelPoligon(k, V.dir, V.v) : [];
  const prox = trams(hs, x => ventDelPoligon(k, x.dv, x.v).length > 0);
  if (prop) { h += '<div class="bloc' + (ara.length ? ' avis-bloc' : '') + '"><h2>D\'on ve l\'aire que respires?</h2>';
  if (veins.length) h += '<p>El <b>' + esc(veins[0].nom) + '</b> és dins o tocant ' + esc(m.n) + '. Sigui quin sigui el vent, la indústria és a prop: mira sobretot <a href="#/aire">l\'aire que respires</a>.</p>';
  if (ara.length) h += '<p class="alerta-txt">Ara mateix el vent porta aire del ' + esc(ara.map(p => p.nom).join(' i del ')) + ' cap ' + esc(aMuni(m.n)) + '.</p><p>Quan passa això és més fàcil notar olors i que pugin alguns contaminants. No vol dir que hi hagi un episodi: <a href="#/aire">mira com està l\'aire</a>.</p>';
  else if (V && V.v < 3) h += '<p>Ara hi ha molt poc vent. Amb calma l\'aire es renova poc i el que s\'emet es queda més a prop d\'on surt.</p>';
  else if (V) h += '<p class="be-txt">Ara el vent no porta aire dels polígons petroquímics cap ' + esc(aMuni(m.n)) + '.</p>';
  h += prox.length ? '<p>Previsió: el vent bufarà des d\'un polígon cap aquí <b>' + esc(prox.slice(0, 4).map(fmtTram).join(', ')) + '</b>' + (prox.length > 4 ? ' i ' + (prox.length - 4) + ' ' + pl(prox.length - 4, 'estona', 'estones') + ' més' : '') + '.</p>' : hs.length ? '<p class="m">Segons la previsió, en les properes 72 hores el vent no bufarà dels polígons cap ' + esc(aMuni(m.n)) + '.</p>' : '';
  h += '<div class="mm-gran">' + mapaVent(k, dir, vel || 0, 520, 340) + '</div><div class="llegenda-g"><span><i class="lg" style="background:var(--c-petro)"></i>polígons petroquímics</span><span><i class="lg" style="background:var(--c-vent)"></i>d\'on ve el vent ara</span></div>' +
    '<p class="m">Aura considera que l\'aire ve d\'un polígon quan el vent bufa en la seva direcció (±30° a menys de 12 km, ±22,5° més lluny), a menys de 25 km i a més de 3 km/h. És una orientació, no una mesura de contaminació.</p></div>'; }
  else h += '<div class="bloc"><h2>D\'on bufa</h2><div class="mm-gran">' + mapaVent(k, dir, vel || 0, 520, 340) + '</div><div class="llegenda-g"><span><i class="lg" style="background:var(--c-vent)"></i>d\'on ve el vent ' + (V ? 'ara' : 'segons la previsió') + '</span></div></div>';
  // Últimes 24 hores
  if (V && V.est && V.est.vent.length > 6) {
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
  if (el && V && V.est) { const lim = Date.now() - 24 * 36e5, u = V.est.vent.filter(x => dataUTC(x[0]).getTime() >= lim), ts = u.map(x => dataUTC(x[0]));
    graficHores(el, { n: u.length, un: 'km/h', min: 10, etiqueta: 'Vent observat les últimes 24 hores', series: [{ nom: 'vent mitjà', color: 'var(--c-vent)', v: u.map(x => ms2kmh(x[1])) }, { nom: 'ratxa', color: 'var(--t2)', puntejat: true, v: u.map(x => ms2kmh(x[3])) }],
      marques: ts.map((t, i) => [i, t]).filter(([i, t]) => i === 0 || (t.getHours() % 6 === 0 && t.getMinutes() === 0)).map(([i, t]) => [i, t.getHours() + ' h']), titol: i => nomDia(isoLocal(ts[i])) + ', ' + horaHM(ts[i]), extra: i => u[i][1] !== null && ms2kmh(u[i][1]) >= 2 ? 'Ve ' + delRumb(rumb(u[i][2])[1]) + ' (' + rumb(u[i][2])[0] + ')' : 'calma' }); }
  const ep = $('#gVentPrev');
  if (ep && hs.length) { const ts = hs.map(x => x.t), b = !poligonsProp(k) ? [] : trams(hs, x => ventDelPoligon(k, x.dv, x.v).length > 0).map(([a, , hh]) => [hs.indexOf(hh[0]), hs.indexOf(hh[hh.length - 1]), 'var(--c-petro)']);
    graficHores(ep, { n: hs.length, un: 'km/h', min: 10, etiqueta: 'Previsió de vent per a les properes 72 hores', bandes: b, fletxes: hs.map(x => x.v >= 2 ? x.dv : null), series: [{ nom: 'vent', color: 'var(--c-vent)', v: hs.map(x => x.v) }, { nom: 'ratxes', color: 'var(--t2)', puntejat: true, v: hs.map(x => x.r) }],
      marques: marquesDia(ts), titol: i => nomDia(isoLocal(ts[i])) + ', ' + horaH(ts[i]), extra: i => (hs[i].v >= 2 ? 'Ve ' + delRumb(rumb(hs[i].dv)[1]) + ' (' + rumb(hs[i].dv)[0] + ')' : 'calma') + (ventDelPoligon(k, hs[i].dv, hs[i].v).length ? ' · des d\'un polígon' : '') }); }
}
const fontPrev = P => font('Weather data by Open-Meteo.com (CC BY 4.0), amb models meteorològics oberts (' + (P && P.font === 'viu' ? 'consultada ara' : 'còpia de ' + (P && P.gerado ? horaCurta(new Date(P.gerado)) : '')) + '). Per a avisos oficials, consulta ' + (esCat(E.muni) ? 'el Meteocat' : 'l\'AEMET'), esCat(E.muni) ? 'https://www.meteo.cat/' : 'https://www.aemet.es/');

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
  const k = E.muni, m = perK.get(k), I = indDe(k), P = previsio(k), ds = diesPrev(P), hs = horesPrev(P, 72), C = resumCamp(k);
  if (!P) return '<section class="pg detall"><a class="enrere" href="#/avui">' + ico('enrere') + 'Avui</a><h1>Sense previsió</h1><p>Aquest fitxer no porta la previsió per al camp.</p></section>';
  let h = '<section class="pg detall">' + capEina('camp', 'Al camp', esc(C ? C.text : 'Previsió per al camp'), 'Eines per a la pagesia ' + esc(aMuni(m.n)) + ': quan tractar, gelades, aigua del sòl i hores de fred. Orientatiu: el teu tècnic i les etiquetes dels productes manen.', '<div class="cap-ico">' + ico('camp') + '</div>');
  // Avisos per al camp (la previsió completa és a El temps)
  const av = avisosCamp(ds);
  h += '<div class="bloc"><h2>Avisos per al camp, propers ' + ds.length + ' dies</h2>' + (av.length ? '<ul class="avisos">' + av.map(([ic, t, e]) => '<li class="' + e + '">' + ico(ic) + '<span>' + esc(t) + '</span></li>').join('') + '</ul>' : '<p class="be-txt">Cap glaçada, ratxa forta ni pluja forta prevista.</p>') +
    '<p class="m">Glaçada amb mínimes de 0 °C o menys; possible gebrada a les zones baixes fins a 2 °C; ratxes de 50 km/h o més; pluja de 10 l/m² o més.</p><a class="enllac-f" href="#/temps">' + ico('sol') + 'Previsió completa a El temps ' + ico('fletxa') + '</a>' + fontPrev(P) + '</div>';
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
  h += blocPlagues(k);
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
  h += blocLlunaCamp(k);
  // Normes i eines
  const nitr = I.nitr, cat = esCat(k), mes = new Date().getMonth() + 1, dia = new Date().getDate(), focProhibit = (mes > 3 || (mes === 3 && dia >= 15)) && (mes < 10 || (mes === 10 && dia <= 15));
  h += '<div class="bloc"><h2>Normes i eines</h2><ul class="com-llista">' +
    '<li>' + ico('aigua') + '<div><b>Nitrats</b>: ' + (!cat ? 'cada comunitat autònoma designa les seves zones vulnerables a nitrats i el seu programa d\'actuació: consulta-ho a la conselleria d\'agricultura.' : nitr ? esc(m.n) + ' és zona vulnerable per nitrats d\'origen agrari (' + esc(nitr) + '). Hi ha límits per als adobs i els fems i calendaris d\'aplicació. <a href="#/fons">Més informació</a>.' : esc(m.n) + ' no és zona vulnerable per nitrats, però les bones pràctiques d\'adobat també hi compten.') + '</div></li>' +
    '<li>' + ico('foc') + '<div><b>Cremes</b>: ' + (!cat ? 'cada comunitat fixa l\'època de perill d\'incendi i com es comuniquen les cremes de restes agrícoles.' : focProhibit ? 'del 15 de març al 15 d\'octubre no es pot encendre foc als terrenys forestals ni a la franja que els envolta.' : 'ara som fora del període del 15 de març al 15 d\'octubre en què no es pot encendre foc als terrenys forestals ni a la franja que els envolta.') + ' Abans de cremar restes de poda, informa\'t a l\'ajuntament, i no cremis mai amb vent.</div></li>' +
    '<li>' + ico('camp') + '<div><b>Plagues i malalties</b>: ' + (cat ? enllac('https://ruralcat.gencat.cat/web/guest/sanitat_vegetal', 'avisos de Sanitat Vegetal (RuralCat)') : 'els avisos fitosanitaris de la teva comunitat autònoma') + '.</div></li>' +
    '<li>' + ico('gota') + '<div><b>Reg</b>: ' + (cat ? enllac('https://ruralcat.gencat.cat/web/guest/oficina-del-regant', 'Oficina del Regant (RuralCat)') + ' · ' + enllac('https://ruralcat.gencat.cat/agrometeo', 'Agrometeorologia (RuralCat)') : enllac('https://servicio.mapa.gob.es/websiar/', 'SiAR, Sistema d\'Informació Agroclimàtica per al Regadiu (Ministeri d\'Agricultura)')) + '.</div></li>' +
    '<li>' + ico('vent') + '<div><b>Avisos meteorològics oficials</b>: ' + (cat ? enllac('https://www.meteo.cat/', 'Meteocat') : enllac('https://www.aemet.es/', 'AEMET')) + '.</div></li></ul></div>';
  return h + '</section>';
}
function postCamp() {
  postPlagues();
  const el = $('#gBalanc'), B = balancAigua(E.muni); if (!el || !B) return;
  let a = 0, b = 0; const cp = B.dies.map(x => (a += x[1])), ce = B.dies.map(x => (b += x[2]));
  graficHores(el, { n: B.dies.length, un: 'mm', dec: 1, alt: 140, min: 5, etiqueta: 'Pluja i evapotranspiració acumulades', series: [{ nom: 'pluja acumulada', color: 'var(--c-aigua)', v: cp }, { nom: 'evapotranspiració acumulada', color: 'var(--c-calor)', v: ce }],
    marques: B.dies.map((x, i) => [i, fmtDM(x[0])]).filter(([i]) => i % 7 === 0), titol: i => fmtData(B.dies[i][0]), extra: i => 'Aquell dia: pluja ' + nf(B.dies[i][1], 1) + ' l/m², ET0 ' + nf(B.dies[i][2], 1) + ' mm' });
}

// ------------------------------------------------------------------ Pol·len (Aire) i UV (Calor)
const POL_T = { olive: ['Olivera', 50, 200], grass: ['Gramínies', 25, 50], mugwort: ['Artemísia', 15, 50], ragweed: ['Ambròsia', 10, 50], birch: ['Bedoll', 30, 80], alder: ['Vern', 30, 80] };
const nivellPol = (v, a, b) => v < 1 ? ['gens', 'var(--suau)'] : v <= a ? ['baix', '#50CCAA'] : v <= b ? ['moderat', '#F0E641'] : ['alt', '#FF5050'];
function blocPollen(k) {
  const PL = pollenDe(k), x = PL && PL.x; if (!x) return '';
  const d0 = PL.d0, avui = isoLocal(new Date()), off = Math.max(0, diesEntre(d0, avui)); if (off > 2) return '';
  const tipus = Object.keys(POL_T).filter(t => x[t]), mx = tipus.map(t => Math.max(...x[t].slice(off)));
  const actius = tipus.filter((t, i) => mx[i] >= 1);
  let h = '<div class="bloc"><h2>Pol·len</h2>';
  if (!actius.length) h += '<p class="be-txt">Ara no hi ha pol·len a l\'aire en quantitats que es notin.</p><p class="m">Previsió per ' + esc(nomDia(afegirDies(d0, off))) + ' i els dies següents de les plantes que més al·lèrgies fan: olivera, gramínies, artemísia, ambròsia, bedoll i vern.</p>';
  else h += '<div class="taula"><table><thead><tr><th>Planta</th>' + x[tipus[0]].slice(off).map((_, i) => '<th>' + esc(nomDia(afegirDies(d0, off + i), true)) + '</th>').join('') + '</tr></thead><tbody>' +
    actius.map(t => '<tr><td>' + POL_T[t][0] + '</td>' + x[t].slice(off).map(v => { const [n, c] = nivellPol(v, POL_T[t][1], POL_T[t][2]); return '<td><span class="sw" style="background:' + c + '"></span> ' + n + ' <span class="m">' + nf(v) + '</span></td>'; }).join('') + '</tr>').join('') + '</tbody></table></div>' +
    '<p class="m">Grans per metre cúbic (màxim del dia). Escala orientativa d\'Aura; si tens al·lèrgia, consulta els nivells mesurats de la xarxa aerobiològica de la teva comunitat.</p>';
  return h + font('Previsió de pol·len del servei europeu Copernicus (CAMS), via Open-Meteo. ' + ATRIB_CAMS((PL.gerado || '').slice(0, 4)), 'https://atmosphere.copernicus.eu/') + '</div>';
}
const UV = [[3, 'Baix', '#50CCAA', 'No cal protecció especial.'], [6, 'Moderat', '#F0E641', 'Al migdia, busca l\'ombra i porta gorra, ulleres i crema.'], [8, 'Alt', '#f18a59', 'Evita el sol de 12 a 16 h; gorra, ulleres i crema.'], [11, 'Molt alt', '#FF5050', 'Evita el sol del migdia; protecció màxima.'], [99, 'Extrem', '#960032', 'Evita el sol del migdia; protecció màxima.']];
// Enllaç curt a la pàgina del vent des de l'Aire
function blocVentAire(k) {
  const R = resumVent(k); if (!R) return '';
  return '<a class="bloc eina-l" href="#/vent" style="--c:' + COLORS_ANELL.vent + '">' + bruixola(R.V.dir, R.V.v, 58, true) + '<div><b>' + esc(R.pol.length ? 'Ara el vent porta aire del ' + R.pol[0].nom + ' cap aquí' : R.nota) + '</b><span class="m">' + esc(R.nom + ' · ' + R.det) + '</span></div><span class="tanell-mes">El vent ' + ico('fletxa') + '</span></a>';
}

// ------------------------------------------------------------------ Pàgina: El temps
function blocCalorPrev(k) {
  const T = resumTemps(k); if (!T) return '';
  return '<a class="bloc eina-l" href="#/temps" style="--c:' + COLORS_ANELL.temps + '"><div class="eina-ico petit">' + ico(celDe(T.d0)) + '</div><div><b>Previsió dels propers 7 dies</b><span class="m">Màximes i mínimes comparades amb el normal, pluja i índex UV.</span></div><span class="tanell-mes">El temps ' + ico('fletxa') + '</span></a>';
}
function pgTemps() {
  const k = E.muni, m = perK.get(k), T = resumTemps(k), I = indDe(k), C = I.calor;
  if (!T) return '<section class="pg detall"><a class="enrere" href="#/avui">' + ico('enrere') + 'Avui</a><h1>Sense previsió</h1><p>Aquest fitxer no porta la previsió del temps.</p></section>';
  const d = T.d0, cel = celDe(d), u = d.uv, cat = u === null ? null : UV.find(([l]) => u < l);
  let h = '<section class="pg detall">' + capEina('temps', 'El temps ' + aMuni(m.n), (T.ara !== null ? '<b style="color:var(--tinta)">' + nf(T.ara) + ' °C</b> ara, ' : '') + esc(CEL_TXT[cel]),
    'Avui, màxima de ' + nf(d.tx) + ' °C i mínima de ' + nf(d.tn) + ' °C' + (d.pp >= 20 ? '; ' + d.pp + '% de probabilitat de pluja' + (d.p >= 0.5 ? ' (uns ' + nf(d.p) + ' l/m²)' : '') : '; no s\'espera pluja') + '.' + (C && C.ara ? ' Temperatura mesurada a l\'estació del Meteocat de ' + esc(nomEst(C.est.nome)) + ' a les ' + esc(horaHM(C.ara.hora)) + '.' : ''),
    '<div class="cap-ico">' + ico(cel) + '</div>');
  const hs = horesPrev(T.P, 48);
  if (hs.length) h += '<div class="bloc"><h2>Les properes 48 hores</h2><div class="graf" id="gTemp"></div>' +
    '<div class="franja f48" role="img" aria-label="Probabilitat de pluja hora a hora">' + hs.map(x => '<i style="background-color:color-mix(in srgb,var(--c-aigua) ' + Math.round(Math.max(6, x.pp)) + '%,var(--suau))" data-tip="' + esc(nomDia(isoLocal(x.t)) + ', ' + horaH(x.t) + ': ' + x.pp + '% de pluja' + (x.p >= 0.1 ? ', ' + nf(x.p, 1) + ' l/m²' : '')) + '"></i>').join('') + '</div>' +
    '<div class="franja-d">' + marquesDia(hs.map(x => x.t)).map(([i, t]) => '<span style="left:' + (i / hs.length * 100).toFixed(1) + '%">' + esc(t) + '</span>').join('') + '</div>' +
    '<p class="llegenda-g"><span><i class="lg" style="background:var(--c-calor)"></i>temperatura</span><span><i class="lg" style="background:var(--c-aigua)"></i>probabilitat de pluja (com més blau, més probable)</span></p></div>';
  h += '<div class="bloc"><h2>Els propers ' + T.ds.length + ' dies</h2><div class="dies7">' + T.ds.map(x => { const nx = normalDia(k, x.d, 'tx'), ax = nx === null ? null : x.tx - nx, g = x.tn !== null && x.tn <= 0;
    return '<div class="dia' + (g ? ' gel' : '') + '" data-tip="' + esc(majus(nomDia(x.d)) + ' ' + fmtDM(x.d) + ': ' + CEL_TXT[celDe(x)] + '; màxima ' + nf(x.tx, 1) + ' °C' + (nx !== null ? ' (normal ' + nf(nx, 1) + ')' : '') + ', mínima ' + nf(x.tn, 1) + ' °C; pluja ' + nf(x.p, 1) + ' l/m² (' + x.pp + '%); ratxes fins a ' + nf(x.r) + ' km/h; UV ' + nf(x.uv || 0)) + '">' +
      '<b class="dn">' + esc(nomDia(x.d, true)) + '</b>' + ico(celDe(x), 'cel') + '<span class="tt"><b>' + nf(x.tx) + '°</b> ' + nf(x.tn) + '°</span>' + (ax !== null ? '<span class="an ' + (ax >= 1 ? 'q' : ax <= -1 ? 'f' : '') + '">' + signe(ax, 0) + '°</span>' : '') +
      '<span class="pp' + (x.pp >= 50 ? ' on' : '') + '">' + ico('gota') + (x.p >= 0.1 ? nf(x.p, x.p < 10 ? 1 : 0) : '0') + ' mm</span><small class="ppp">' + x.pp + '% de pluja</small><span class="rx">' + ico('vent') + nf(x.r) + ' km/h</span></div>'; }).join('') + '</div>' +
    '<p class="m">Sota la temperatura, la diferència de la màxima prevista amb la normal 1991–2020 ' + esc(deMuni(m.n)) + '. Ratxes màximes de vent en km/h.</p></div>';
  if (cat) h += '<div class="bloc"><h2>Índex UV d\'avui</h2><div class="uv"><span class="uv-n" style="background:' + cat[2] + '">' + nf(u) + '</span><div><b>' + cat[1] + '</b><p class="m" style="margin:2px 0 0">' + cat[3] + '</p></div></div></div>';
  h += blocLluna(k) + blocMar(k) + blocVentAire(k);
  return h + '<div class="peu-font">' + fontPrev(T.P) + '</div></section>';
}
function postTemps() {
  postMar();
  const el = $('#gTemp'), T = resumTemps(E.muni); if (!el || !T) return;
  const hs = horesPrev(T.P, 48), ts = hs.map(x => x.t);
  graficHores(el, { n: hs.length, un: '°C', lliure: true, alt: 150, etiqueta: 'Temperatura prevista les properes 48 hores', series: [{ nom: 'temperatura', color: 'var(--c-calor)', v: hs.map(x => x.temp) }],
    marques: marquesDia(ts), titol: i => nomDia(isoLocal(ts[i])) + ', ' + horaH(ts[i]), extra: i => hs[i].pp + '% de pluja · vent ' + nf(hs[i].v) + ' km/h' + (hs[i].v >= 2 ? ' ' + delRumb(rumb(hs[i].dv)[1]) : '') });
}

// ------------------------------------------------------------------ Notícies
function blocNoticiesAvui(k) {
  const m = perK.get(k), ll = noticiesPerAvui(k, 3); if (!ll.length) return '';
  const n = noticiesDe(k).length;
  return '<div class="bloc nots-avui"><div class="bloc-cap">' + ico('diari') + '<h2>Notícies</h2><a class="mes-l" href="#/noticies">Totes ' + ico('fletxa') + '</a></div>' +
    '<p class="m">' + (n ? n + ' ' + pl(n, 'notícia', 'notícies') + ' ' + esc(deMuni(m.n)) + ' i les més recents de la província.' : 'Les més recents de la província de ' + esc(nomProv(m.p)) + '.') + '</p><div class="nots3">' + ll.map(x => targetaNoticia(x, true)).join('') + '</div></div>';
}
function pgNoticies() {
  const m = perK.get(E.muni);
  if (m && !esCat(m.k)) return '<section class="pg"><p class="eyebrow">' + ico('diari') + 'Notícies</p><h1>De moment, només a Catalunya</h1><p class="sub">Aura recull cada hora els titulars ambientals de la premsa local catalana. Per a ' + esc(m.n) + ' encara no tenim fonts locals.</p>' +
    '<p><a class="btn" href="' + esc(cercaNoticies(m.n)) + '" target="_blank" rel="noopener">Busca notícies ambientals ' + esc(deMuni(m.n)) + ' ↗</a></p></section>';
  if (!E.fn) E.fn = { tot: !m || !noticiesDe(E.muni).length, tema: '' };
  const F = E.fn, tot = F.tot || !m, base = noticiesDe(E.muni, tot), temes = Object.keys(TEMES_NOT).map(t => [t, base.filter(n => n.tema === t).length]).filter(x => x[1]);
  if (F.tema && !temes.some(x => x[0] === F.tema)) F.tema = '';
  const ll = base.filter(n => !F.tema || n.tema === F.tema);
  let h = '<section class="pg"><p class="eyebrow">' + ico('diari') + 'Notícies</p><h1>Què en diu la premsa' + (!tot ? ' ' + esc(deMuni(m.n)) : '') + '</h1>' +
    '<p class="sub">Notícies sobre l\'entorn de la premsa local, recollides automàticament cada hora, i una selecció que Aura ha resumit a mà.</p>';
  if (m) h += '<div class="abast"><button class="chip" aria-pressed="' + !tot + '" data-ntot="0">' + ico('pin') + esc(m.n) + ' <small>' + noticiesDe(E.muni).length + '</small></button><button class="chip" aria-pressed="' + tot + '" data-ntot="1">Tota la província <small>' + noticiesDe(E.muni, true).length + '</small></button></div>';
  h += '<div class="chips"><button class="chip" data-ntema="" aria-pressed="' + !F.tema + '">Tots els temes <small>' + base.length + '</small></button>' + temes.map(([t, c]) => '<button class="chip" data-ntema="' + t + '" aria-pressed="' + (F.tema === t) + '">' + esc(TEMES_NOT[t]) + ' <small>' + c + '</small></button>').join('') + '</div>';
  h += ll.length ? '<div class="llista-c">' + ll.map(n => targetaNoticia(n)).join('') + '</div>' : '<div class="buit-bloc"><p>No hi ha cap notícia ' + (!tot ? esc(deMuni(m.n)) + ' ' : '') + 'en els últims mesos.</p><p class="m">Mira les de tota la província o busca-les a la premsa.</p></div>';
  return h + '<p><a class="btn" href="' + esc(cercaNoticies(!tot ? m.n : '')) + '" target="_blank" rel="noopener">Busca més notícies' + (!tot ? ' ' + esc(deMuni(m.n)) : '') + ' ↗</a></p>' +
    '<p class="m">Titulars del Diari de Tarragona, Tarragona Digital, Canal Reus, Ebredigital, La Manyana, La Vanguardia, l\'Ara, NacióDigital i VilaWeb que parlen de temes ambientals' + (SNAP.noticiasAutoData ? ' (última recollida: ' + esc(horaCurta(new Date(SNAP.noticiasAutoData))) + ')' : '') + '. Aura no en copia el text: cada notícia s\'obre a la seva font. El tema i el municipi els assigna un filtre de paraules i pot equivocar-se.</p></section>';
}
function postNoticies() {
  document.querySelectorAll('[data-ntot]').forEach(b => b.addEventListener('click', () => { E.fn.tot = b.dataset.ntot === '1'; renderitzar(true); }));
  document.querySelectorAll('[data-ntema]').forEach(b => b.addEventListener('click', () => { E.fn.tema = b.dataset.ntema; renderitzar(true); }));
}

// ------------------------------------------------------------------ Qui som, condicions i privacitat
// Repositori del projecte: es dedueix de l'adreça de GitHub Pages (així segueix bé si es canvia el nom del repositori)
const REPO = (() => { const h = location.hostname, p = location.pathname.split('/').filter(Boolean)[0]; return /\.github\.io$/.test(h) && p ? 'https://github.com/' + h.split('.')[0] + '/' + p : 'https://github.com/nahderosa-ui/aura-entorn'; })();
const ATRIB_CAMS = any => 'Generated using Copernicus Atmosphere Monitoring Service information ' + any + '. Neither the European Commission nor ECMWF is responsible for any use that may be made of the Copernicus information or data it contains.';
function pgLegal() {
  const any = new Date().toISOString().slice(0, 4);
  const FONTS_L = [
    ['Generalitat de Catalunya (dades obertes)', 'Catalunya: aire hora a hora, contractes públics, embassaments, rius, sequera, incendis, Bombers, residus, inspeccions, nitrats i normals climàtiques', 'Llicència oberta d\'ús d\'informació – Catalunya o CC0, citant la font', 'https://administraciodigital.gencat.cat/ca/dades/dades-obertes/informacio-practica/llicencies/'],
    ['Servei Meteorològic de Catalunya (Meteocat)', 'Catalunya: estacions XEMA (temperatura, pluja, vent i evapotranspiració)', 'Dades del Meteocat, mostrades citant-ne la font', 'https://www.meteo.cat/'],
    ['Ministeri per a la Transició Ecològica', 'Índex de qualitat de l\'aire i previsió de tot Espanya', 'Reutilització d\'informació del sector públic, citant la font', 'https://ica.miteco.es/'],
    ['Instituto Geográfico Nacional', 'Límits municipals (via es-atlas) i mapa de fons', 'CC BY 4.0, «© Instituto Geográfico Nacional»', 'https://www.ign.es/'],
    ['Instituto Nacional de Estadística', 'Població de cada municipi (1 de gener de 2026)', 'Reutilització citant la font', 'https://www.ine.es/'],
    ['WorldClim 2.1', 'Normals climàtiques 1970–2000 fora de Catalunya', 'Ús lliure citant Fick i Hijmans (2017)', 'https://www.worldclim.org/'],
    ['NASA FIRMS', 'Focus de calor detectats per satèl·lit', 'Dades obertes de la NASA, citant la font', 'https://firms.modaps.eosdis.nasa.gov/'],
    ['Open-Meteo', 'Previsió del temps, evapotranspiració prevista i hores de fred', 'Weather data by Open-Meteo.com, CC BY 4.0; ús no comercial', 'https://open-meteo.com/'],
    ['Copernicus (CAMS), via Open-Meteo', 'Previsió de pol·len', ATRIB_CAMS(any), 'https://atmosphere.copernicus.eu/'],
    ['Open-Meteo Marine', 'Onades i temperatura del mar', 'CC BY 4.0; ús no comercial', 'https://open-meteo.com/en/docs/marine-weather-api'],
    ['Càlcul propi d\'Aura', 'Fases, sortides i postes de la lluna i el sol; riscos de plagues a partir de la previsió', 'Lliure, com el codi', ''],
    ['Institut Cartogràfic i Geològic de Catalunya', 'Límits municipals i capitals de Catalunya', '© ICGC, citant la font', 'https://www.icgc.cat/'],
    ['Premsa local i catalana', 'Titulars de notícies ambientals de Catalunya', 'Només el titular i l\'enllaç; el contingut és de cada mitjà', ''],
    ['Leaflet', 'Biblioteca del mapa', 'Llicència BSD-2-Clause', 'https://leafletjs.com/']];
  return '<section class="pg detall legal"><a class="enrere" href="#/info">' + ico('enrere') + 'Info</a><p class="eyebrow">' + ico('info') + 'Qui som i avís legal</p><h1>Qui som, condicions i privacitat</h1>' +
    '<p class="sub">Aura és un projecte cívic personal, sense ànim de lucre i sense publicitat. Reuneix dades públiques obertes per explicar com està l\'entorn dels municipis d\'Espanya.</p>' +
    '<div class="bloc"><h2>Responsable i contacte</h2><p>Aura no té activitat econòmica: no ven res, no té publicitat ni patrocinis i no recull dades personals.</p>' +
    '<p>Per a qualsevol consulta, error en les dades o petició de retirada d\'un contingut, escriu a les ' + enllac(REPO + '/issues', 'incidències del repositori del projecte') + '. Si és un problema de seguretat, fes servir la notificació privada de la pestanya ' + enllac(REPO + '/security', 'Security') + ' del mateix repositori.</p></div>' +
    '<div class="bloc"><h2>No és un servei oficial</h2><p>Les dades provenen de fonts oficials i obertes, però poden tenir errors, retards o interrupcions. Els anells, els avisos per al camp i la relació entre el vent i els polígons petroquímics són lectures orientatives d\'Aura, no índexs oficials.</p>' +
    '<p><b>Per a avisos i emergències, segueix sempre l\'AEMET o el Meteocat, Protecció Civil i el 112.</b> Aura no es fa responsable de les decisions preses a partir d\'aquesta informació.</p></div>' +
    '<div class="bloc"><h2>Privacitat</h2><ul class="llista">' +
    '<li>No fem servir galetes (cookies) ni eines d\'analítica, i no hi ha comptes d\'usuari.</li>' +
    '<li>El municipi triat, el mode clar o fosc i els reports que escriguis es guarden només al teu navegador. No ens arriben mai. Els pots esborrar esborrant les dades d\'aquest lloc al navegador.</li>' +
    '<li>Si toques «Fes servir la meva ubicació», el navegador calcula el municipi al teu dispositiu; la posició no s\'envia enlloc.</li>' +
    '<li>Per mostrar la pàgina, el navegador es connecta a GitHub Pages (allotjament), jsDelivr (biblioteca del mapa), l\'Instituto Geográfico Nacional (mapa de fons), el portal de dades obertes de la Generalitat i Open-Meteo (dades en directe). Com en qualsevol web, aquests serveis reben la teva adreça IP i tenen la seva pròpia política de privacitat.</li></ul></div>' +
    '<div class="bloc"><h2>Fonts i llicències</h2><div class="taula"><table><thead><tr><th>Font</th><th>Què en fem servir</th><th>Condicions</th></tr></thead><tbody>' +
    FONTS_L.map(([f, d, c, u]) => '<tr><td>' + (u ? enllac(u, esc(f)) : esc(f)) + '</td><td>' + esc(d) + '</td><td>' + esc(c) + '</td></tr>').join('') + '</tbody></table></div>' +
    '<p class="m">Si ets titular d\'un contingut i vols que el retirem, escriu-nos i ho farem.</p></div>' +
    '<div class="bloc"><h2>El codi i els textos</h2><p>El codi d\'Aura és lliure, amb llicència MIT, al ' + enllac(REPO, 'repositori del projecte') + '. Els textos propis (resums de notícies, explicacions i fitxes) es poden reutilitzar amb llicència CC BY 4.0, citant Aura.</p></div>' +
    '<p class="peu-pg">Última actualització d\'aquest text: 16/12/2026.</p></section>';
}

// ------------------------------------------------------------------ La lluna i el sol (El temps i Al camp)
const hm = d => d ? d.getHours() + ':' + pad(d.getMinutes()) : '–';
const dataCurta = d => DIES_C[d.getDay()] + ' ' + d.getDate() + ' ' + MESOS_DE[d.getMonth()].replace(/^de /, '').replace(/^d'/, '');
function astresDe(k, dia) {
  const m = perK.get(k), d = dia || new Date();
  return { sol: ASTRO.sortidaPosta('sol', d, m.lat, m.lng), lluna: ASTRO.sortidaPosta('lluna', d, m.lat, m.lng), fase: faseLluna(d) };
}
function blocLluna(k) {
  const A = astresDe(k), F = A.fase, dur = A.sol.surt && A.sol.pon ? (A.sol.pon - A.sol.surt) / 6e4 : null;
  const prox = ASTRO.fases(new Date(), 4), avui = new Date();
  let tira = '';
  for (let i = 0; i < 15; i++) { const d = new Date(avui.getFullYear(), avui.getMonth(), avui.getDate() + i, 22), f = faseLluna(d);
    tira += '<span data-tip="' + esc(dataCurta(d) + ': ' + f.nom.toLowerCase() + ', ' + nf(f.frac * 100) + '% il·luminada') + '">' + llunaSVG(f.frac, f.creix, 22) + '<small>' + (i === 0 ? 'avui' : d.getDate()) + '</small></span>'; }
  return '<div class="bloc"><h2>La lluna i el sol</h2><div class="lluna-cap">' + llunaSVG(F.frac, F.creix, 84, 'gran') + '<div><b class="lluna-nom">' + esc(F.nom) + '</b><span class="m">' + nf(F.frac * 100) + '% il·luminada · ' + (F.creix ? 'creix' : 'minva') + ' · ' + nf(F.edat, 0) + ' dies des de la lluna nova</span></div></div>' +
    '<div class="quatre astres">' + [['sol', 'Surt el sol', hm(A.sol.surt)], ['lluna', 'Es pon el sol', hm(A.sol.pon) + (dur ? '<small>' + Math.floor(dur / 60) + ' h ' + pad(Math.round(dur % 60)) + ' min de llum</small>' : '')],
      ['lluna', 'Surt la lluna', A.lluna.surt ? hm(A.lluna.surt) : '<small>avui no surt</small>'], ['lluna', 'Es pon la lluna', A.lluna.pon ? hm(A.lluna.pon) : '<small>avui no es pon</small>']].map(([ic, t, v]) => '<div class="q"><span>' + t + '</span><b>' + v + '</b></div>').join('') + '</div>' +
    '<div class="tira-lluna" role="img" aria-label="La lluna els propers 15 dies">' + tira + '</div>' +
    '<ul class="fases">' + prox.map(x => '<li>' + llunaSVG([0, 0.5, 1, 0.5][x.q], x.q < 2, 18) + '<b>' + NOM_FASE[x.q] + '</b><span>' + esc(dataCurta(x.d)) + ', ' + hm(x.d) + '</span></li>').join('') + '</ul>' +
    font('Càlcul astronòmic d\'Aura per a ' + perK.get(k).n + ' (precisió d\'uns minuts)', '') + '</div>';
}
function blocLlunaCamp(k) {
  const F = faseLluna(new Date()), prox = ASTRO.fases(new Date(), 4), seg = prox.find(x => x.q === (F.creix ? 2 : 0));
  return '<div class="bloc"><h2>Calendari lunar pagès</h2><div class="lluna-cap">' + llunaSVG(F.frac, F.creix, 64, 'gran') + '<div><b class="lluna-nom">' + esc(F.nom) + '</b><span class="m">' + (F.creix ? 'Lluna creixent' : 'Lluna minvant') + (seg ? ' fins ' + (F.creix ? 'a la lluna plena' : 'a la lluna nova') + ', ' + esc(dataCurta(seg.d)) : '') + '</span></div></div>' +
    '<p>' + (F.creix ? 'Segons la tradició pagesa, en lluna creixent és temps de sembrar el que creix per sobre de terra (enciams, cols, espinacs, cereals) i d\'empeltar.' : 'Segons la tradició pagesa, en lluna minvant és temps de sembrar arrels i bulbs (pastanagues, cebes, alls), podar, tallar llenya i collir el que s\'ha de conservar.') + '</p>' +
    '<p class="m">És saviesa popular: els estudis no hi han trobat un efecte clar, però molts pagesos s\'hi guien. La fase exacta i les sortides de la lluna són a <a href="#/temps">El temps</a>.</p></div>';
}

// ------------------------------------------------------------------ Al mar (per a qui navega)

const DOUGLAS = [[0.05, 'Calma'], [0.1, 'Mar arrissada'], [0.5, 'Marejol'], [1.25, 'Maror'], [2.5, 'Forta maror'], [4, 'Maregassa'], [6, 'Mar brava'], [9, 'Mar molt brava'], [99, 'Mar desfeta']];
const estatMar = a => (DOUGLAS.find(([l]) => a < l) || DOUGLAS[DOUGLAS.length - 1])[1];
function marProper(k) {
  const MAR = Z.mar, m = perK.get(k); if (!MAR || !MAR.punts || !MAR.punts.length || !m) return null;
  const c = mesProper(m, MAR.punts);
  if (!c || c[0] > 30) return null;
  const h0 = new Date(MAR.h0z), ara = Date.now(), idx = []; c[1].h.a.forEach((v, i) => { if (h0.getTime() + (i + 1) * 36e5 > ara) idx.push(i); });
  return idx.length ? { p: c[1], dist: c[0], idx, t: idx.map(i => new Date(h0.getTime() + i * 36e5)) } : null;
}
function blocMar(k) {
  const M = marProper(k); if (!M) return '';
  const P = M.p, i0 = M.idx[0], a = P.h.a[i0], d = P.h.d[i0], per = P.h.p[i0], mx24 = Math.max(...M.idx.slice(0, 24).map(i => P.h.a[i] || 0)), mx72 = Math.max(...M.idx.map(i => P.h.a[i] || 0));
  const A = astresDe(k), F = A.fase, nit = A.lluna.surt || A.lluna.pon;
  return '<div class="bloc"><h2>Al mar</h2><p class="m">Davant de ' + esc(P.nom) + (M.dist >= 3 ? ', a ' + nf(M.dist) + ' km ' + esc(deMuni(perK.get(k).n)) : '') + '. Per a qui navega, pesca o es banya.</p>' +
    '<div class="quatre">' + [['ona', esc(estatMar(a)), nf(a, 1) + ' m d\'onada ara' + (d !== null && a >= 0.1 ? ', ve ' + delRumb(rumb(d)[1]) : '')], ['ona', nf(mx24, 1) + ' m', 'onada màxima en 24 h (' + estatMar(mx24).toLowerCase() + ')'],
      ['ona', nf(mx72, 1) + ' m', 'onada màxima en 3 dies'], ['gota', P.sst !== null ? nf(P.sst, 1) + ' °C' : '–', 'temperatura de l\'aigua']].map(([ic, v, t]) => '<div class="q">' + ico(ic) + '<b>' + v + '</b><span>' + t + '</span></div>').join('') + '</div>' +
    '<div class="graf" id="gMar"></div>' + llegendaS([{ nom: 'alçada de l\'onada', color: 'var(--c-aigua)' }]) +
    '<p>' + llunaSVG(F.frac, F.creix, 16) + ' <b>Aquesta nit:</b> ' + esc(F.nom.toLowerCase()) + ', ' + nf(F.frac * 100) + '% il·luminada' + (nit ? ' (surt ' + hm(A.lluna.surt) + ', es pon ' + hm(A.lluna.pon) + ')' : '') + '. El sol es pon a les ' + hm(A.sol.pon) + '.' + (per ? ' Període de l\'onada: ' + nf(per, 0) + ' s.' : '') + '</p>' +
    '<p class="m">Al Mediterrani la marea és de pocs centímetres; el que mana és el vent i l\'onada. Per sortir a navegar, consulta sempre el butlletí marítim oficial.</p>' +
    font('Open-Meteo Marine (CC BY 4.0); estat de la mar segons l\'escala Douglas', 'https://open-meteo.com/en/docs/marine-weather-api') + '</div>';
}
function postMar() {
  const el = $('#gMar'), M = marProper(E.muni); if (!el || !M) return;
  graficHores(el, { n: M.idx.length, un: 'm', dec: 1, min: 0.5, alt: 120, etiqueta: 'Alçada de l\'onada les properes hores', fletxes: M.idx.map(i => M.p.h.a[i] >= 0.1 ? M.p.h.d[i] : null), cadaFletxa: 4,
    series: [{ nom: 'onada', color: 'var(--c-aigua)', v: M.idx.map(i => M.p.h.a[i]) }], marques: marquesDia(M.t), titol: i => nomDia(isoLocal(M.t[i])) + ', ' + horaH(M.t[i]),
    extra: i => estatMar(M.p.h.a[M.idx[i]]) + (M.p.h.d[M.idx[i]] !== null ? ', ve ' + delRumb(rumb(M.p.h.d[M.idx[i]])[1]) : '') });
}

// ------------------------------------------------------------------ Plagues i malalties de l'època (Al camp)
const tmD = d => (d.tx + d.tn) / 2;
const CULTIUS = [['', 'Tots'], ['olivera', 'Olivera'], ['avellaner', 'Avellaner'], ['vinya', 'Vinya'], ['fruiters', 'Ametller i fruiters'], ['pomera', 'Pomera i perera'], ['citrics', 'Cítrics'], ['cereals', 'Cereals'], ['horta', 'Horta'], ['bosc', 'Bosc, jardí i casa']];
const PLAGUES = [
  { c: 'olivera', n: 'Ull de gall (repilo)', s: 'Fusicladium oleagineum', m: [10, 11, 12, 1, 2, 3, 4, 5], q: 'Taques rodones fosques a les fulles i caiguda de fulla. Infecta amb la fulla mullada i entre 8 i 24 °C (millor, uns 15 °C).',
    r: ds => { const d = ds.find(x => x.p >= 2 && tmD(x) >= 8 && tmD(x) <= 24); return d ? ['alt', 'Pluja prevista ' + nomDia(d.d) + ' amb ' + nf(tmD(d)) + ' °C de mitjana: condicions d\'infecció.'] : ['baix', 'No es preveu pluja amb temperatures d\'infecció en 7 dies.']; } },
  { c: 'olivera', n: 'Mosca de l\'oliva', s: 'Bactrocera oleae', m: [7, 8, 9, 10, 11, 12], q: 'Pica l\'oliva i la larva la buida. Collir a temps i no deixar olives a terra en redueix la població.' },
  { c: 'olivera', n: 'Tuberculosi', s: 'Pseudomonas savastanoi', m: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12], q: 'Berrugues a les branques. Entra per les ferides de calamarsa, gelada o poda.',
    r: ds => { const d = ds.find(x => x.tn !== null && x.tn <= 0); return d ? ['mitja', 'Gelada prevista ' + nomDia(d.d) + ': les ferides que deixa poden obrir pas a la tuberculosi.'] : null; } },
  { c: 'avellaner', n: 'Bacteriosi', s: 'Xanthomonas arboricola pv. corylina', m: [2, 3, 4, 5, 10, 11, 12], q: 'Taques i assecament de brots. Els tractaments preventius amb coure es fan a l\'obertura de borrons, a l\'inici de la floració femenina i a la caiguda de la fulla.',
    r: ds => { const d = ds.find(x => x.p >= 5); return d ? ['mitja', 'Pluja prevista ' + nomDia(d.d) + ' (' + nf(d.p) + ' l/m²): la pluja i la humitat escampen la bacteriosi.'] : ['baix', 'Sense pluges importants en 7 dies.']; } },
  { c: 'avellaner', n: 'Borratxó (àcar de les gemmes)', s: 'Phytoptus avellanae', m: [2, 3, 4, 5], q: 'Gemmes inflades que no brotaran. El moment clau és quan els àcars migren cap a les gemmes noves, a la primavera.' },
  { c: 'avellaner', n: 'Diabló o balaní', s: 'Curculio nucum', m: [4, 5, 6, 7], q: 'Corc que pon a l\'avellana tendra. Sanitat Vegetal avisa del moment de tractar contra la picada de posta.' },
  { c: 'avellaner', n: 'Xinxes (bernat pudent)', s: 'Palomena prasina, Nezara viridula', m: [5, 6, 7, 8, 9, 10], q: 'Piquen el gra i fan caure l\'avellana abans d\'hora; poden fer perdre fins al 30% de la collita.' },
  { c: 'avellaner', n: 'Barrinador de la fusta', s: 'Zeuzera pyrina', m: [5, 6, 7, 8, 9], q: 'Les larves fan galeries dins de les branques. També ataca fruiters i garrofers.' },
  { c: 'vinya', n: 'Míldiu', s: 'Plasmopara viticola', m: [4, 5, 6, 7], q: 'Taques d\'oli a les fulles i floridura blanca al revés. Regla dels tres deus: brots de 10 cm, 10 l/m² de pluja en 1 o 2 dies i 10 °C de mitjana.',
    r: ds => { for (let i = 0; i < ds.length; i++) { const p2 = (ds[i].p || 0) + ((ds[i + 1] || {}).p || 0); if (p2 >= 10 && tmD(ds[i]) >= 10) return ['alt', 'Es compleix la regla dels tres deus ' + nomDia(ds[i].d) + ': ' + nf(p2) + ' l/m² i ' + nf(tmD(ds[i])) + ' °C de mitjana. Si els brots fan més de 10 cm, hi pot haver infecció.']; } return ['baix', 'No es compleix la regla dels tres deus en 7 dies.']; } },
  { c: 'vinya', n: 'Oïdi', s: 'Erysiphe necator', m: [5, 6, 7, 8], q: 'Pols blanca a fulles i raïms. No necessita pluja: li agraden els dies suaus, entre 20 i 27 °C.',
    r: ds => { const n = ds.filter(x => tmD(x) >= 20 && tmD(x) <= 27).length; return n >= 3 ? ['mitja', n + ' dies amb temperatures suaus que afavoreixen l\'oïdi.'] : ['baix', 'Pocs dies amb temperatures favorables.']; } },
  { c: 'vinya', n: 'Cuc del raïm', s: 'Lobesia botrana', m: [4, 5, 6, 7, 8, 9], q: 'Fa tres generacions l\'any. Sanitat Vegetal avisa del moment de màxima eclosió dels ous.' },
  { c: 'vinya', n: 'Malalties de la fusta', s: 'Esca i altres fongs', m: [12, 1, 2], q: 'Entren pels talls de poda. Poda en dies secs i protegeix els talls grossos.',
    r: ds => { const d = ds.find(x => x.p >= 1); return d ? ['mitja', 'Pluja prevista ' + nomDia(d.d) + ': evita podar just abans de la pluja.'] : ['baix', 'Setmana seca: bons dies per podar.']; } },
  { c: 'fruiters', n: 'Gelada en floració', s: 'Ametller, presseguer, cirerer', m: [2, 3, 4], q: 'La flor i el fruit petit es perden amb temperatures sota zero.',
    r: ds => { const d = ds.find(x => x.tn !== null && x.tn <= 0); if (d) return ['alt', 'Gelada prevista ' + nomDia(d.d) + ' (' + nf(d.tn, 1) + ' °C).']; const g = ds.find(x => x.tn !== null && x.tn <= 2); return g ? ['mitja', 'Mínimes de ' + nf(g.tn, 1) + ' °C ' + nomDia(g.d) + ': possible gebrada a les zones baixes.'] : ['baix', 'Sense risc de gelada en 7 dies.']; } },
  { c: 'fruiters', n: 'Monília', s: 'Monilinia spp.', m: [2, 3, 4, 5, 6], q: 'Podreix flors i fruits quan plou o la humitat és alta, sobretot en floració.',
    r: ds => { const d = ds.find(x => x.p >= 2); return d ? ['alt', 'Pluja prevista ' + nomDia(d.d) + ': condicions favorables a la monília.'] : ['baix', 'Sense pluja en 7 dies.']; } },
  { c: 'fruiters', n: 'Tractaments d\'hivern', s: 'Fongs i plagues que hivernen', m: [11, 12, 1, 2], q: 'Amb la caiguda de la fulla i abans de brotar és l\'època dels tractaments d\'hivern. Busca dies secs i sense vent.',
    r: ds => { const d = ds.filter(x => x.p < 1 && x.r < 30).length; return ['info', d + ' dels propers ' + ds.length + ' dies seran secs i sense ratxes fortes.']; } },
  { c: 'fruiters', n: 'Mosca de la fruita', s: 'Ceratitis capitata', m: [6, 7, 8, 9, 10, 11], q: 'Pica la fruita madura: préssec, figa, caqui i cítrics. Recull la fruita caiguda.' },
  { c: 'pomera', n: 'Motejat (taca)', s: 'Venturia inaequalis i V. pirina', m: [3, 4, 5, 6], q: 'Taques fosques a fulles i fruits. Infecta amb la fulla mullada unes hores i temperatures suaus, sobretot a la primavera.',
    r: ds => { const d = ds.find(x => x.p >= 2 && tmD(x) >= 6 && tmD(x) <= 24); return d ? ['alt', 'Pluja prevista ' + nomDia(d.d) + ' amb ' + nf(tmD(d)) + ' °C de mitjana: condicions d\'infecció.'] : ['baix', 'Sense pluja amb temperatures d\'infecció en 7 dies.']; } },
  { c: 'pomera', n: 'Foc bacterià', s: 'Erwinia amylovora', m: [3, 4, 5, 6], q: 'Brots i flors que es tornen negres com cremats. S\'escampa en floració amb calor i pluja; és una plaga de declaració obligatòria.',
    r: ds => { const d = ds.find(x => x.tx >= 24 && x.p >= 1); return d ? ['alt', 'Calor i pluja ' + nomDia(d.d) + ': condicions favorables en floració.'] : ['baix', 'Sense dies calorosos amb pluja en 7 dies.']; } },
  { c: 'pomera', n: 'Carpocapsa (cuc de la poma)', s: 'Cydia pomonella', m: [4, 5, 6, 7, 8, 9], q: 'La larva entra al fruit. Fa dues o tres generacions; Sanitat Vegetal avisa dels vols.' },
  { c: 'citrics', n: 'Cotonet de les Valls', s: 'Delottococcus aberiae', m: [4, 5, 6, 7, 8, 9, 10], q: 'Deforma els fruits petits. Vigila la primavera i l\'inici de l\'estiu.' },
  { c: 'citrics', n: 'Aranyeta roja', s: 'Tetranychus urticae', m: [6, 7, 8, 9], q: 'Taques groguenques a les fulles amb calor seca.',
    r: ds => { const n = ds.filter(x => x.tx >= 30 && x.p < 1).length; return n >= 3 ? ['mitja', n + ' dies calorosos i secs: afavoreixen l\'aranyeta.'] : ['baix', 'Pocs dies calorosos i secs.']; } },
  { c: 'cereals', n: 'Rovell groc', s: 'Puccinia striiformis', m: [2, 3, 4, 5], q: 'Ratlles de pústules grogues a les fulles. Li agraden les primaveres fresques i humides (10–15 °C).',
    r: ds => { const n = ds.filter(x => tmD(x) >= 7 && tmD(x) <= 16 && x.pp >= 40).length; return n >= 3 ? ['mitja', n + ' dies frescos i humits: vigila les varietats sensibles.'] : ['baix', 'Pocs dies favorables.']; } },
  { c: 'cereals', n: 'Septòria', s: 'Zymoseptoria tritici', m: [3, 4, 5], q: 'Taques allargades amb punts negres. La pluja l\'escampa de les fulles de baix cap amunt.',
    r: ds => { const d = ds.find(x => x.p >= 5); return d ? ['mitja', 'Pluja prevista ' + nomDia(d.d) + ' (' + nf(d.p) + ' l/m²): afavoreix la septòria.'] : ['baix', 'Sense pluges importants en 7 dies.']; } },
  { c: 'horta', n: 'Caragols i llimacs', s: '', m: [10, 11, 12, 1, 2, 3, 4, 5], q: 'Surten amb la humitat i es mengen el planter.',
    r: ds => { const d = ds.find(x => x.p >= 2); return d ? ['mitja', 'Amb la pluja ' + (nomDia(d.d) === 'avui' ? 'd\'avui' : 'de ' + nomDia(d.d)) + ' sortiran: protegeix el planter.'] : ['baix', 'Setmana seca.']; } },
  { c: 'horta', n: 'Míldiu de la tomaquera i la patata', s: 'Phytophthora infestans', m: [4, 5, 6, 9, 10], q: 'Taques fosques a fulles i fruits amb temps humit i suau.',
    r: ds => { const d = ds.find(x => x.p >= 2 && tmD(x) >= 10 && tmD(x) <= 25); return d ? ['mitja', 'Pluja i temperatures suaus ' + nomDia(d.d) + '.'] : ['baix', 'Sense condicions favorables en 7 dies.']; } },
  { c: 'horta', n: 'Pugó', s: 'Àfids', m: [3, 4, 5, 6], q: 'Colònies als brots tendres; la calor suau de primavera el fa créixer de pressa.' },
  { c: 'horta', n: 'Tuta del tomàquet', s: 'Tuta absoluta', m: [5, 6, 7, 8, 9, 10], q: 'Galeries a les fulles i els fruits de la tomaquera.' },
  { c: 'bosc', n: 'Processionària del pi', s: 'Thaumetopoea pityocampa', m: [12, 1, 2, 3, 4], q: 'Bosses blanques als pins; a final d\'hivern les erugues baixen en filera. Els pèls piquen: compte amb els gossos i la canalla.' },
  { c: 'bosc', n: 'Mosquit tigre', s: 'Aedes albopictus', m: [5, 6, 7, 8, 9, 10], q: 'Cria en aigua estancada: buida plats de testos, cubells i joguines cada setmana.' }];
const NIV = { alt: ['Risc alt', 'alerta'], mitja: ['Atenció', 'atencio'], baix: ['Risc baix', 'be'], info: ['Ara', 'info'] };
function blocPlagues(k) {
  const ds = diesPrev(previsio(k)).slice(0, 7), mes = new Date().getMonth() + 1, seg = mes % 12 + 1, cf = E.fc || '';
  const actius = PLAGUES.filter(p => (p.m.includes(mes) || p.m.includes(seg)) && (!cf || p.c === cf)).map(p => { const r = p.m.includes(mes) && p.r && ds.length ? p.r(ds) : null; return { p, r, ara: p.m.includes(mes) }; });
  const ordre = { alt: 0, mitja: 1, info: 2, baix: 3 };
  actius.sort((a, b) => (a.ara ? 0 : 1) - (b.ara ? 0 : 1) || (a.r ? ordre[a.r[0]] : 2.5) - (b.r ? ordre[b.r[0]] : 2.5));
  const n = { tot: PLAGUES.filter(p => p.m.includes(mes) || p.m.includes(seg)).length };
  return '<div class="bloc"><h2>Plagues i malalties d\'aquesta època</h2><p class="m">El que toca vigilar ' + esc(MESOS_DE[mes - 1]) + ' i ' + esc(MESOS_DE[seg - 1]) + ' als conreus més comuns. Quan el risc depèn del temps, Aura el calcula amb la previsió de 7 dies.</p>' +
    '<div class="chips">' + CULTIUS.map(([c, t]) => { const q = PLAGUES.filter(p => (p.m.includes(mes) || p.m.includes(seg)) && (!c || p.c === c)).length; return q ? '<button class="chip" data-fc="' + c + '" aria-pressed="' + (cf === c) + '">' + t + ' <small>' + q + '</small></button>' : ''; }).join('') + '</div>' +
    '<div class="plagues">' + actius.map(({ p, r, ara }) => '<div class="plaga' + (r ? ' ' + NIV[r[0]][1] : '') + '"><div class="plaga-cap"><span class="tag">' + esc((CULTIUS.find(c => c[0] === p.c) || ['', ''])[1]) + '</span>' + (r ? '<span class="niv ' + NIV[r[0]][1] + '">' + NIV[r[0]][0] + '</span>' : ara ? '' : '<span class="niv info">El mes que ve</span>') + '</div>' +
      '<b>' + esc(p.n) + '</b>' + (p.s ? ' <i class="m">' + esc(p.s) + '</i>' : '') + (r ? '<p class="per">' + esc(r[1]) + '</p>' : '') + '<p class="m">' + esc(p.q) + '</p>' +
      '<div class="mesos" aria-label="Mesos de risc">' + MESOS.map((x, i) => '<i class="' + (p.m.includes(i + 1) ? 'on' : '') + (i + 1 === mes ? ' ara' : '') + '" title="' + esc(x) + '"></i>').join('') + '</div></div>').join('') + '</div>' +
    '<p class="m">Orientatiu: els riscos surten de regles generals de sanitat vegetal aplicades a la previsió, no de l\'observació del teu camp. Abans de tractar, consulta els ' + enllac('https://ruralcat.gencat.cat/web/guest/sanitat_vegetal', 'avisos oficials de Sanitat Vegetal') + ' i segueix l\'etiqueta del producte.</p></div>';
}
function postPlagues() { document.querySelectorAll('[data-fc]').forEach(b => b.addEventListener('click', () => { E.fc = b.dataset.fc; renderitzar(true); })); }
