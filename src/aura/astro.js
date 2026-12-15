// ================================================================== Sol i lluna (càlcul astronòmic al navegador, sense dades externes)
// Posicions de baixa precisió (Paul Schlyter) i fases de la lluna (Meeus, cap. 49). Precisió: uns minuts.
const ASTRO = (() => {
  const R = Math.PI / 180, rev = x => ((x % 360) + 360) % 360, sin = x => Math.sin(x * R), cos = x => Math.cos(x * R);
  const jd = d => d.getTime() / 864e5 + 2440587.5;
  const deJD = j => new Date((j - 2440587.5) * 864e5);
  function sol(d) {
    const n = jd(d) - 2451543.5, w = 282.9404 + 4.70935e-5 * n, e = 0.016709 - 1.151e-9 * n, M = rev(356.0470 + 0.9856002585 * n), ecl = 23.4393 - 3.563e-7 * n;
    const E = M + e / R * sin(M) * (1 + e * cos(M)), xv = cos(E) - e, yv = Math.sqrt(1 - e * e) * sin(E);
    const v = Math.atan2(yv, xv) / R, r = Math.hypot(xv, yv), lon = rev(v + w);
    const x = r * cos(lon), y = r * sin(lon), ye = y * cos(ecl), ze = y * sin(ecl);
    return { ra: rev(Math.atan2(ye, x) / R), dec: Math.atan2(ze, Math.hypot(x, ye)) / R, lon, r, M, L: rev(M + w) };
  }
  function lluna(d) {
    const n = jd(d) - 2451543.5, S = sol(d), ecl = 23.4393 - 3.563e-7 * n;
    const N = rev(125.1228 - 0.0529538083 * n), i = 5.1454, w = rev(318.0634 + 0.1643573223 * n), a = 60.2666, e = 0.0549, M = rev(115.3654 + 13.0649929509 * n);
    let E = M + e / R * sin(M) * (1 + e * cos(M)); for (let k = 0; k < 5; k++) E = E - (E - e / R * sin(E) - M) / (1 - e * cos(E));
    const xv = a * (cos(E) - e), yv = a * Math.sqrt(1 - e * e) * sin(E), v = Math.atan2(yv, xv) / R; let r = Math.hypot(xv, yv);
    const xh = r * (cos(N) * cos(v + w) - sin(N) * sin(v + w) * cos(i)), yh = r * (sin(N) * cos(v + w) + cos(N) * sin(v + w) * cos(i)), zh = r * sin(v + w) * sin(i);
    let lon = Math.atan2(yh, xh) / R, lat = Math.atan2(zh, Math.hypot(xh, yh)) / R;
    const Ms = S.M, Mm = M, Ls = S.L, Lm = rev(M + w + N), D = Lm - Ls, F = Lm - N;
    lon += -1.274 * sin(Mm - 2 * D) + 0.658 * sin(2 * D) - 0.186 * sin(Ms) - 0.059 * sin(2 * Mm - 2 * D) - 0.057 * sin(Mm - 2 * D + Ms) + 0.053 * sin(Mm + 2 * D)
      + 0.046 * sin(2 * D - Ms) + 0.041 * sin(Mm - Ms) - 0.035 * sin(D) - 0.031 * sin(Mm + Ms) - 0.015 * sin(2 * F - 2 * D) + 0.011 * sin(Mm - 4 * D);
    lat += -0.173 * sin(F - 2 * D) - 0.055 * sin(Mm - F - 2 * D) - 0.046 * sin(Mm + F - 2 * D) + 0.033 * sin(F + 2 * D) + 0.017 * sin(2 * Mm + F);
    r += -0.58 * cos(Mm - 2 * D) - 0.46 * cos(2 * D);
    lon = rev(lon);
    const x = cos(lon) * cos(lat), y = sin(lon) * cos(lat), z = sin(lat), ye = y * cos(ecl) - z * sin(ecl), ze = y * sin(ecl) + z * cos(ecl);
    // Fracció il·luminada i si creix (elongació respecte al sol)
    const elong = Math.acos(cos(lat) * cos(lon - S.lon)) / R, fase = 180 - elong, frac = (1 + cos(fase)) / 2, creix = rev(lon - S.lon) < 180;
    return { ra: rev(Math.atan2(ye, x) / R), dec: Math.atan2(ze, Math.hypot(x, ye)) / R, lon, lat, r, frac, creix, edat: rev(lon - S.lon) / 360 * 29.530589 };
  }
  // Alçada sobre l'horitzó (graus) d'un astre per a un lloc
  function altura(pos, d, lat, lng) {
    const gmst = rev(280.46061837 + 360.98564736629 * (jd(d) - 2451545)), ha = rev(gmst + lng - pos.ra);
    return Math.asin(sin(lat) * sin(pos.dec) + cos(lat) * cos(pos.dec) * cos(ha)) / R;
  }
  // Sortides i postes d'un dia local (es busca cada 10 minuts i s'interpola)
  function sortidaPosta(qui, dia, lat, lng) {
    const h0 = qui === 'sol' ? -0.833 : 0.125, f = qui === 'sol' ? sol : lluna, ini = new Date(dia.getFullYear(), dia.getMonth(), dia.getDate()).getTime();
    let ant = altura(f(new Date(ini)), new Date(ini), lat, lng) - h0, surt = null, pon = null;
    for (let m = 10; m <= 1440; m += 10) {
      const t = new Date(ini + m * 6e4), a = altura(f(t), t, lat, lng) - h0;
      if (ant < 0 && a >= 0 && !surt) surt = new Date(ini + (m - 10 + 10 * ant / (ant - a)) * 6e4);
      if (ant >= 0 && a < 0 && !pon) pon = new Date(ini + (m - 10 + 10 * ant / (ant - a)) * 6e4);
      ant = a;
    }
    return { surt, pon };
  }
  // Fases principals de la lluna (Meeus): 0 nova, 1 quart creixent, 2 plena, 3 quart minvant
  function fase(k, q) {
    k = k + q / 4; const T = k / 1236.85;
    let J = 2451550.09766 + 29.530588861 * k + 0.00015437 * T * T - 0.00000015 * T ** 3 + 0.00000000073 * T ** 4;
    const E = 1 - 0.002516 * T - 0.0000074 * T * T, M = rev(2.5534 + 29.1053567 * k - 0.0000014 * T * T), Mp = rev(201.5643 + 385.81693528 * k + 0.0107582 * T * T + 0.00001238 * T ** 3),
      F = rev(160.7108 + 390.67050284 * k - 0.0016118 * T * T), O = rev(124.7746 - 1.56375588 * k + 0.0020672 * T * T);
    if (q === 0 || q === 2) {
      const a = q === 0 ? [-0.4072, 0.17241, 0.01608, 0.01039, 0.00739, -0.00514, 0.00208] : [-0.40614, 0.17302, 0.01614, 0.01043, 0.00734, -0.00515, 0.00209];
      J += a[0] * sin(Mp) + a[1] * E * sin(M) + a[2] * sin(2 * Mp) + a[3] * sin(2 * F) + a[4] * E * sin(Mp - M) + a[5] * E * sin(Mp + M) + a[6] * E * E * sin(2 * M)
        - 0.00111 * sin(Mp - 2 * F) - 0.00057 * sin(Mp + 2 * F) + 0.00056 * E * sin(2 * Mp + M) - 0.00042 * sin(3 * Mp) + 0.00042 * E * sin(M + 2 * F) + 0.00038 * E * sin(M - 2 * F)
        - 0.00024 * E * sin(2 * Mp - M) - 0.00017 * sin(O);
    } else {
      J += -0.62801 * sin(Mp) + 0.17172 * E * sin(M) - 0.01183 * E * sin(Mp + M) + 0.00862 * sin(2 * Mp) + 0.00804 * sin(2 * F) + 0.00454 * E * sin(Mp - M) + 0.00204 * E * E * sin(2 * M)
        - 0.0018 * sin(Mp - 2 * F) - 0.0007 * sin(Mp + 2 * F) - 0.0004 * sin(3 * Mp) - 0.00034 * E * sin(2 * Mp - M) + 0.00032 * E * sin(M + 2 * F) + 0.00032 * E * sin(M - 2 * F)
        - 0.00028 * E * E * sin(Mp + 2 * M) + 0.00027 * E * sin(2 * Mp);
      const W = 0.00306 - 0.00038 * E * cos(M) + 0.00026 * cos(Mp) - 0.00002 * cos(Mp - M) + 0.00002 * cos(Mp + M) + 0.00002 * cos(2 * F);
      J += q === 1 ? W : -W;
    }
    return deJD(J - 69 / 86400);   // temps terrestre -> temps universal (ΔT ≈ 69 s)
  }
  function fases(des, n) {
    const out = [], k0 = Math.floor((des.getFullYear() + des.getMonth() / 12 - 2000) * 12.3685) - 1;
    for (let k = k0; out.length < n && k < k0 + 30; k++) for (let q = 0; q < 4; q++) { const d = fase(k, q); if (d >= des && out.length < n) out.push({ q, d }); }
    return out.sort((a, b) => a.d - b.d).slice(0, n);
  }
  return { sol, lluna, altura, sortidaPosta, fases };
})();
const NOM_FASE = ['Lluna nova', 'Quart creixent', 'Lluna plena', 'Quart minvant'];
// Nom de la fase d'un moment: si és a menys d'un dia d'una fase principal, el seu nom
function faseLluna(d) {
  const L = ASTRO.lluna(d), p = ASTRO.fases(new Date(d.getTime() - 1.2 * 864e5), 2).find(x => Math.abs(x.d - d) < 864e5);
  const nom = p ? NOM_FASE[p.q] : L.frac < 0.5 ? (L.creix ? 'Lluna creixent' : 'Lluna minvant') : (L.creix ? 'Gibosa creixent' : 'Gibosa minvant');
  return { nom, frac: L.frac, creix: L.creix, edat: L.edat };
}
// Dibuix de la lluna (hemisferi nord: creix per la dreta)
function llunaSVG(frac, creix, mida, cls) {
  const c = mida / 2, r = c - 1.5, k = 1 - 2 * frac, rx = Math.abs(k) * r;
  const s1 = creix ? 1 : 0, s2 = creix ? (k > 0 ? 0 : 1) : (k > 0 ? 1 : 0);
  const llum = frac < 0.01 ? '' : frac > 0.99 ? '<circle cx="' + c + '" cy="' + c + '" r="' + r + '" class="ll-llum"/>' :
    '<path class="ll-llum" d="M' + c + ' ' + (c - r) + 'A' + r + ' ' + r + ' 0 0 ' + s1 + ' ' + c + ' ' + (c + r) + 'A' + rx.toFixed(2) + ' ' + r + ' 0 0 ' + s2 + ' ' + c + ' ' + (c - r) + 'Z"/>';
  return '<svg class="lluna-svg ' + (cls || '') + '" viewBox="0 0 ' + mida + ' ' + mida + '" width="' + mida + '" height="' + mida + '" aria-hidden="true"><circle cx="' + c + '" cy="' + c + '" r="' + r + '" class="ll-fosc"/>' + llum + '</svg>';
}
