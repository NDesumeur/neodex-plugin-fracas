// Les tenues des 10 combattants. Chaque perso se dessine de l'arrière vers l'avant : tissus derrière, bras et jambe de derrière (plus
// sombres), buste, jambe de devant, tête, bras de devant et arme. Deux palettes chacun (la seconde quand deux joueurs prennent le même).
const at = (g, p, a, fn) => { g.save(); g.translate(p[0], p[1]); g.rotate(rad(a)); fn(); g.restore(); };
const backCol = c => shade(c, -0.28);
// membres en silhouette : fins et effilés comme ceux de Kael, pieds et mains dessinés selon le perso
// (rock : pierre taillée, mech : plaques de métal, sinon chair et tissu)
function limbCap(g, a, b, r1, r2, c, side = 1) {
  if (c.rock) {  // un bloc de pierre aux angles cassés
    const an = Math.atan2(b[1] - a[1], b[0] - a[0]), Q = (p, r, t) => [p[0] + Math.cos(an + t) * r, p[1] + Math.sin(an + t) * r];
    const pts = [Q(a, r1, 1.75), Q(a, r1 * 1.08, 2.6), Q(a, r1 * 0.86, 3.4), Q(a, r1 * 1.02, 4.35), Q(b, r2 * 1.06, -1.3), Q(b, r2 * 0.9, -0.45), Q(b, r2 * 1.02, 0.5), Q(b, r2 * 1.1, 1.3)];
    g.beginPath(); pts.forEach((p, i) => i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])); g.closePath();
  } else if (c.mech) {  // une plaque aux coins coupés
    const an = Math.atan2(b[1] - a[1], b[0] - a[0]), ux = Math.cos(an), uy = Math.sin(an), nx = -uy, ny = ux, ch = Math.min(r1, r2) * 0.55;
    const pts = [[a[0] + nx * r1 - ux * ch * 0.3, a[1] + ny * r1 - uy * ch * 0.3], [b[0] + nx * r2 - ux * ch, b[1] + ny * r2 - uy * ch], [b[0] + nx * r2 * 0.4 + ux * ch, b[1] + ny * r2 * 0.4 + uy * ch], [b[0] - nx * r2 * 0.4 + ux * ch, b[1] - ny * r2 * 0.4 + uy * ch], [b[0] - nx * r2 - ux * ch, b[1] - ny * r2 - uy * ch], [a[0] - nx * r1 - ux * ch * 0.3, a[1] - ny * r1 - uy * ch * 0.3], [a[0] - ux * r1 * 0.8, a[1] - uy * r1 * 0.8]];
    g.beginPath(); pts.forEach((p, i) => i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])); g.closePath();
  } else muscle(g, a, b, r1, r2, c.bulge || 1.3, side);
  g.fillStyle = SIL.dark; g.fill();
}
function silLeg(g, j, n, R, c) {
  const kn = j['k' + n], ft = j['f' + n], sa = j['sa' + n], s = R.thigh / 43 * (c.foot || 0.44) / 0.44;
  const rT = R.thigh * (c.thighR || 0.26) * 0.86, rS = R.shin * (c.shinR || 0.2) * 0.92;
  limbCap(g, j.hip, kn, rT, rT * 0.7, c, -1); limbCap(g, kn, ft, rT * 0.68, rS * 0.6, c, 1);  // la cuisse renflée devant, le mollet derrière
  const dw = Math.max(1.2, R.thigh / 30), along = (t, o) => [kn[0] + (ft[0] - kn[0]) * t + o * (ft[1] - kn[1]) / R.shin * rS, kn[1] + (ft[1] - kn[1]) * t - o * (ft[0] - kn[0]) / R.shin * rS];
  if (c.shinBand) for (const t of [0.3, 0.48, 0.66]) det(g, [along(t, -0.75), along(t + 0.1, 0.75)], dw);  // bandes enroulées
  if (c.knee) { const a = dirv(j['sa' + n] + 90); det(g, [[kn[0] + a[0] * rT * 0.4 - a[1] * rT * 0.6, kn[1] + a[1] * rT * 0.4 + a[0] * rT * 0.6], [kn[0] + a[0] * rT * 0.75, kn[1] + a[1] * rT * 0.75], [kn[0] + a[0] * rT * 0.4 + a[1] * rT * 0.6, kn[1] + a[1] * rT * 0.4 - a[0] * rT * 0.6]], dw); }
  if (!c.rock && !c.mech && c.feet !== 'claw') det(g, [along(0.8, -0.7), along(0.8, 0.7)], dw);  // le haut de la botte
  const fw = dirv(sa + 90), dn = dirv(sa), B = (f, d) => [ft[0] + (fw[0] * f + dn[0] * d) * s, ft[1] + (fw[1] * f + dn[1] * d) * s];
  const shape = c.feet === 'block' ? [B(-12, -15), B(10, -15), B(24, -4), B(25, 5), B(-13, 5)]
    : c.feet === 'mech' ? [B(-9, -13), B(9, -13), B(13, -6), B(22, -4), B(23, 5), B(-11, 5), B(-11, -4)]
    : c.feet === 'claw' ? null
    : [B(-8, -15), B(6, -15), B(6, -9), B(16, -4), B(24, -0.5), B(25, 4), B(5, 4), B(3, 1.5), B(-3, 1.5), B(-5, 4), B(-9, 4)];  // tige, cou-de-pied, pointe, cambrure et talon
  g.fillStyle = SIL.dark;
  if (shape) { g.beginPath(); shape.forEach((p, i) => i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])); g.closePath(); g.fill(); return; }
  g.strokeStyle = SIL.dark; g.lineCap = 'round'; g.lineWidth = 3.2 * s;  // pattes d'oiseau : trois doigts et un ergot
  for (const [f, d] of [[16, 3], [13, 6], [9, 7], [-8, 3]]) { const e = B(f, d); g.beginPath(); g.moveTo(ft[0], ft[1]); g.lineTo(e[0], e[1]); g.stroke(); }
}
function silArm(g, j, n, R, c) {
  const el = j['e' + n], wr = j['w' + n], rU = R.ua * (c.upR || 0.24) * 0.82, rF = R.fa * (c.foreR || 0.22) * 0.82;
  limbCap(g, j.sh, el, rU, rU * 0.78, c, -1);
  if (!c.rock && !c.mech && !c.flare) { const ul = Math.hypot(el[0] - j.sh[0], el[1] - j.sh[1]) || 1, u = [(el[0] - j.sh[0]) / ul, (el[1] - j.sh[1]) / ul], m = [j.sh[0] + u[0] * rU * 0.7, j.sh[1] + u[1] * rU * 0.7]; g.save(); g.translate(m[0], m[1]); g.rotate(Math.atan2(u[1], u[0])); g.beginPath(); g.ellipse(0, 0, rU * 1.35, rU * 1.12, 0, 0, 7); g.restore(); g.fillStyle = SIL.dark; g.fill(); }  // le deltoïde
  if (c.flare) limbCap(g, el, wr, rU * 0.75, rF * c.flare * 1.15, c);  // manche qui s'évase
  else limbCap(g, el, wr, rU * 0.74, rF * 0.66, c, -1);
  if (c.foreBand) { const dw = Math.max(1.2, R.fa / 26), q = (t, o) => [el[0] + (wr[0] - el[0]) * t + o * (wr[1] - el[1]) / R.fa * rF, el[1] + (wr[1] - el[1]) * t - o * (wr[0] - el[0]) / R.fa * rF]; for (const t of [0.55, 0.75]) det(g, [q(t, -0.7), q(t + 0.08, 0.7)], dw); }
  const hr = (c.handR || 0.3) * R.fa * 0.8, d = dirv(j['fa' + n]), m = [wr[0] + d[0] * hr * 0.45, wr[1] + d[1] * hr * 0.45];
  if (c.rock || c.mech) { limbCap(g, wr, [wr[0] + d[0] * hr * 1.5, wr[1] + d[1] * hr * 1.5], hr * 0.95, hr * 0.85, c); return; }
  // le poing : un bloc arrondi, les phalanges devant, le pouce replié dessus
  g.save(); g.translate(m[0], m[1]); g.rotate(Math.atan2(d[1], d[0])); g.beginPath();
  g.moveTo(-hr * 0.9, -hr * 0.75); g.quadraticCurveTo(hr * 0.5, -hr * 1.05, hr * 1.2, -hr * 0.55); g.quadraticCurveTo(hr * 1.45, 0, hr * 1.2, hr * 0.6); g.quadraticCurveTo(hr * 0.2, hr * 1.05, -hr * 0.9, hr * 0.7); g.quadraticCurveTo(-hr * 1.1, 0, -hr * 0.9, -hr * 0.75); g.closePath();
  g.fillStyle = SIL.dark; g.fill(); det(g, [[hr * 0.55, -hr * 0.6], [hr * 0.75, hr * 0.45]], Math.max(1, hr * 0.14)); g.restore();
}
// membres génériques
function leg(g, j, n, R, D, c) {
  if (D.sil) return silLeg(g, j, n, R, c);
  const hip = j.hip, kn = j['k' + n], ft = j['f' + n], back = n === 1, tone = back ? backCol : (x => x);
  const rT = R.thigh * (c.thighR || 0.26), rS = R.shin * (c.shinR || 0.2);
  part(g, hip, kn, rT, rT * 0.8, tone(c.pants), D);
  part(g, kn, ft, rS * 1.05, rS * 0.78, tone(c.shin || c.pants), D, c.shinBand ? { band: tone(c.shinBand), bt: 0.75 } : {});
  if (c.knee) blob(g, kn[0], kn[1], rT * 0.62, tone(c.knee), D);
  const sa = j['sa' + n], toe = offP(ft, sa + 90, R.thigh * (c.foot || 0.44));
  part(g, offP(ft, sa, -rS * 0.6), toe, rS * 0.95, rS * 0.7, tone(c.boot), D);
  if (c.cuff) part(g, offP(ft, sa, -rS * 1.6), offP(ft, sa, -rS * 0.3), rS * 1.08, rS * 1.08, tone(c.cuff), D);
}
function arm(g, j, n, R, D, c) {
  if (D.sil) return silArm(g, j, n, R, c);
  const sh = j.sh, el = j['e' + n], wr = j['w' + n], back = n === 1, tone = back ? backCol : (x => x);
  const rU = R.ua * (c.upR || 0.24), rF = R.fa * (c.foreR || 0.22);
  part(g, sh, el, rU, rU * 0.85, tone(c.sleeve), D);
  part(g, el, wr, rF * (c.flare ? 0.9 : 1), rF * (c.flare || 0.82), tone(c.fore || c.sleeve), D, c.foreBand ? { band: tone(c.foreBand), bt: 0.7 } : {});
  if (c.elbow) blob(g, el[0], el[1], rU * 0.7, tone(c.elbow), D);
  blob(g, wr[0], wr[1], (c.handR || 0.3) * R.fa, tone(c.hand), D);
}
const neck = (g, j, R, D, col) => part(g, j.sh, offP(j.sh, 180 - j.ha, R.neck + R.head * 0.4), R.head * 0.36, R.head * 0.34, col, D);

// la griffe d'ombre de Nyx : trois serres pleines et noires, une ligne de lumière au milieu de chacune ; au repos elles sont petites.
// Quand la griffe va plus loin que d'habitude (Main de la nuit), un bras d'ombre la relie à la main.
function nyxClaw(g, w, a, L, col, big, W) {
  const d = dirv(a), n = [-d[1], d[0]], C = Math.min(L, W || L), arm = L - C, h = [w[0] + d[0] * arm, w[1] + d[1] * arm], bw = Math.min(7, 2.5 + C * 0.08), spread = big ? 15 : 22;
  const tal = o => { const dd = dirv(a + o), l = C * (o ? 0.8 : 1), e = [h[0] + dd[0] * l, h[1] + dd[1] * l], m = [h[0] + dd[0] * l * 0.55 + n[0] * l * 0.12, h[1] + dd[1] * l * 0.55 + n[1] * l * 0.12]; return { e, m }; };
  g.save(); g.fillStyle = g.strokeStyle = '#0c0614'; g.lineCap = 'round';
  if (arm > 2) { g.lineWidth = 7; g.beginPath(); g.moveTo(w[0], w[1]); g.lineTo(h[0], h[1]); g.stroke(); }
  for (const o of [-spread, 0, spread]) { const { e, m } = tal(o); g.beginPath(); g.moveTo(h[0] - n[0] * bw, h[1] - n[1] * bw); g.quadraticCurveTo(m[0] - n[0] * bw * 0.5, m[1] - n[1] * bw * 0.5, e[0], e[1]); g.quadraticCurveTo(m[0] + n[0] * bw, m[1] + n[1] * bw, h[0] + n[0] * bw, h[1] + n[1] * bw); g.closePath(); g.fill(); }
  g.globalCompositeOperation = 'lighter'; g.strokeStyle = col; g.shadowColor = col; g.shadowBlur = big ? 12 : 7; g.lineWidth = big ? 2.2 : 1.4; g.globalAlpha = big ? 0.95 : 0.7;
  if (arm > 2) { g.beginPath(); g.moveTo(w[0], w[1]); g.lineTo(h[0], h[1]); g.stroke(); }
  for (const o of [-spread, 0, spread]) { const { e, m } = tal(o), s0 = [h[0] + (m[0] - h[0]) * 0.4, h[1] + (m[1] - h[1]) * 0.4]; g.beginPath(); g.moveTo(s0[0], s0[1]); g.quadraticCurveTo(m[0], m[1], e[0], e[1]); g.stroke(); }
  g.restore();
}
const SKINS = {
  kael: { pals: [
    { armor: '#e9e6df', trim: '#e0ac3c', cloth: '#2f63c4', cape: '#244fae', capeIn: '#ff6a4a', skin: '#f3cba4', hair: '#f4d36e', eye: '#ffc860', blade: '#dbe6ff', glow: '#9fe6ff', boot: '#6a4426' },
    { armor: '#3b3f4a', trim: '#e7b04a', cloth: '#7a1f2e', cape: '#5a1426', capeIn: '#c86aff', skin: '#f3cba4', hair: '#e9eef8', eye: '#ff6a7a', blade: '#ffd9e0', glow: '#ff9aa8', boot: '#2a2228' },
    { armor: '#f4efe4', trim: '#f2d36a', cloth: '#e9e2cf', cape: '#c9a24a', capeIn: '#5a8aff', skin: '#c98e62', hair: '#2a1a12', eye: '#ffe27a', blade: '#fff4d2', glow: '#ffe7a0', boot: '#7a5a34' },
    { armor: '#5e7a52', trim: '#c9b06a', cloth: '#2f5a32', cape: '#244a2a', capeIn: '#e8d07a', skin: '#f3cba4', hair: '#8a5a2a', eye: '#b8ff7a', blade: '#e2ffd2', glow: '#b8ff9a', boot: '#4a3420' },
    { armor: '#24222e', trim: '#8a7ad8', cloth: '#1a1830', cape: '#121022', capeIn: '#6a4aff', skin: '#e8c0a0', hair: '#c8c2ff', eye: '#9a8aff', blade: '#cfc8ff', glow: '#a898ff', boot: '#16141c' },
    { armor: '#d8cfc4', trim: '#ff8a3a', cloth: '#b8361e', cape: '#8a2414', capeIn: '#ffd24a', skin: '#8a5a3c', hair: '#ff7a2a', eye: '#ffb84a', blade: '#ffe2c8', glow: '#ffb06a', boot: '#3a241a' },
    null, null,  // les tenues 7 et 8 sont tirées de la première (60-draw.js)
    // les deux tenues spéciales : elles changent la forme, pas seulement les couleurs
    { nom: 'Chevalier noir', helm: 1, armor: '#2a2630', trim: '#c83a3a', cloth: '#1a1418', cape: '#140e12', capeIn: '#ff3a3a', skin: '#f3cba4', hair: '#1a1418', eye: '#ff4a3a', blade: '#ffc8c8', glow: '#ff5a4a', boot: '#140e12', main: '#ff4a3a', tint: '#2a1216' },
    { nom: "Rōnin de l'aube", ronin: 1, armor: '#e8dcc0', trim: '#ffcf5a', cloth: '#7a5a2a', cape: '#c8402a', capeIn: '#ffd27a', skin: '#e0b088', hair: '#1a1210', eye: '#ffd27a', blade: '#fff2d0', glow: '#ffe08a', boot: '#3a2a1a', main: '#ffcf5a', tint: '#2c2214' } ],
    // Kael, sur le corps de Marth (FICHE-KAEL.md) : grand V, longues jambes, cape en deux pans, crinière rabattue, diadème de l'aube.
    // Trois tons de noir pour lire la profondeur : corps, tissu (tunique, cape) et armure ; les membres de derrière un cran plus sombres.
    draw(g, j, R, C, D, c, V) {
      const h = R.head, u = h / 38, t = D.t || 0, w = V.wind || [0, 0];
      const DK = SIL.dark, BK = '#100b16', CL = '#1f1729', AR = SIL_ARM, LN = '#3d3052', GOLD = mix(c.trim, '#2c2239', 0.35);
      const fillC = col => { g.fillStyle = col; g.fill(); };
      const limb = (a, b, r1, r2, side, col) => { muscle(g, a, b, r1, r2, 1.12, side); fillC(col); };
      const shape = (pts, col, edge, ew = 1.2) => { g.beginPath(); pts.forEach((p, i) => i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])); g.closePath(); fillC(col); if (edge) { g.strokeStyle = edge; g.lineWidth = ew; g.lineJoin = 'round'; g.stroke(); } };
      const along = (a, b, tt, o) => { const L = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [a[0] + (b[0] - a[0]) * tt + o * (b[1] - a[1]) / L, a[1] + (b[1] - a[1]) * tt - o * (b[0] - a[0]) / L]; };

      // 1. la cape : longue jusqu'au mollet, fendue en deux pans, la doublure couleur d'aube luit sur le bord intérieur
      const cp = clothStep(V.cape, j.sh[0] - 7, j.sh[1] + 1, 7, R.torso * 0.38, 1.15, [w[0] - 0.35, w[1]]);  // un peu de vent vers l'arrière : la cape s'ouvre derrière lui
      const inner = c.ronin ? capeShape(g, cp, 4, 8, 1, 2.6, 0.35) : capeShape(g, cp, 9, 30, 1, 2.6, 0.35); fillC(CL);
      det(g, cp.slice(1, 5).map((p, i) => [p[0] + 3 + i, p[1]]), 1.2, LN);  // un pli
      g.save(); g.globalCompositeOperation = 'lighter'; g.strokeStyle = c.capeIn; g.globalAlpha = 0.3; g.lineWidth = 3.5; g.beginPath(); inner.forEach((p, i) => i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])); g.stroke(); g.restore();

      // 2. le bras de derrière, la main près de la hanche
      limb(j.sh, j.e1, 5.8, 4.8, -1, BK); limb(j.e1, j.w1, 4.8, 3.6, -1, BK); gauntlet(g, j.e1, j.w1, 4.4, 7, 1.1, '#221a2e');
      g.beginPath(); g.arc(j.w1[0], j.w1[1], 4.6, 0, 7); fillC(BK);

      // 3. les jambes : cuisse, genouillère, botte haute à revers, pied pointu
      const leg = (n, col, plate) => {
        const kn = j['k' + n], ft = j['f' + n], sa = j['sa' + n], fw = dirv(sa + 90), dn = dirv(sa), B = (f, d) => [ft[0] + fw[0] * f + dn[0] * d, ft[1] + fw[1] * f + dn[1] * d];
        limb(j.hip, kn, 8.4, 6, -1, col); limb(kn, ft, 5.9, 3.9, 1, col);
        // la botte : le revers évasé sous le genou, la tige jusqu'au pied
        shape([along(kn, ft, 0.3, -7.6), along(kn, ft, 0.24, 7), along(kn, ft, 0.42, 5.6), along(kn, ft, 0.95, 4.6), along(kn, ft, 0.95, -4.6), along(kn, ft, 0.42, -5.8)], col);
        det(g, [along(kn, ft, 0.4, -5.7), along(kn, ft, 0.4, 5.6)], 1.2, LN);
        shape([B(-7, -14), B(5, -14), B(7, -8), B(17, -4), B(27, 0), B(26, 3.5), B(5, 3.5), B(3, 1.5), B(-3, 1.5), B(-5, 3.5), B(-9, 3.5)], col);
        // la genouillère : une plaque pointue devant le genou
        const kd = dirv(sa + 90), up = dirv(sa + 180), K = (f, d) => [kn[0] + kd[0] * f + up[0] * d, kn[1] + kd[1] * f + up[1] * d];
        shape([K(2, 8), K(9, 3), K(8, -6), K(2, -9), K(-1, 0)], plate, LN, 1);
      };
      leg(1, BK, '#221a2e');

      // 4. le pan de tunique de derrière, qui suit la cuisse
      const sw = R.sw, flap = (kn, col, edge, k = 1) => { const d = [kn[0] - j.hip[0], kn[1] - j.hip[1]], L = Math.hypot(d[0], d[1]) || 1, ux = d[0] / L, uy = d[1] / L, nx = -uy, ny = ux, hp = j.hip, F = (a, b) => [hp[0] + ux * L * a + nx * b, hp[1] + uy * L * a + ny * b];
        shape([F(0, sw * 0.75 * k), F(0, -sw * 0.7 * k), F(0.62, -4 * k), F(0.78, 2 * k), F(0.55, 8 * k)], col, edge, 1.1);
        return [F(0.62, -4 * k), F(0.78, 2 * k), F(0.55, 8 * k)]; };  // l'ourlet
      flap(j.k1, '#17111f');

      // 5. le buste : tunique bleutée, plastron, haut col, ceinture
      const P = torsoShape(g, j, R, c.armor, D, { hip: 0.6, waist: 0.46, chest: 1, front: 1.04 });
      { const tp = [P(-0.08, -sw * 0.6), P(0.35, -sw * 0.46), P(0.8, -sw), P(1.05, -sw * 0.75), P(1.08, sw * 0.6), P(0.82, sw * 1.04), P(0.4, sw * 0.48), P(-0.08, sw * 0.6)];  // le même tracé, rempli du ton de la tunique
        g.beginPath(); g.moveTo(tp[0][0], tp[0][1]); for (let i = 1; i <= tp.length; i++) { const p = tp[i % tp.length], q = tp[(i + 1) % tp.length]; g.quadraticCurveTo(p[0], p[1], (p[0] + q[0]) / 2, (p[1] + q[1]) / 2); } g.closePath(); fillC(CL); }
      shape([P(0.98, -sw * 0.45), P(1.03, sw * 0.5), P(0.86, sw * 1.02), P(0.6, sw * 0.8), P(0.48, sw * 0.15), P(0.55, -sw * 0.5)], AR, LN, 1.1);
      det(g, [P(0.98, sw * 0.12), P(0.58, sw * 0.42)], 1.1, LN); detQ(g, P(0.82, -sw * 0.4), P(0.74, sw * 0.4), P(0.8, sw * 0.95), 1, LN);
      shape([P(1.12, -sw * 0.38), P(1.2, -sw * 0.05), P(1.12, sw * 0.32), P(0.98, sw * 0.3), P(0.98, -sw * 0.35)], AR, LN, 1);  // le haut col
      det(g, [P(0.15, -sw * 0.6), P(0.17, sw * 0.65)], 2.6, LN);
      shape([P(0.1, sw * 0.3), P(0.21, sw * 0.32), P(0.21, sw * 0.58), P(0.1, sw * 0.56)], AR, GOLD, 1.1);  // la boucle

      // 6. la jambe de devant, puis le pan de tunique de devant (ourlet doré)
      leg(2, DK, AR);
      det(g, flap(j.k2, CL, LN, 0.62), 1.3, GOLD);  // un pan étroit, seul l'ourlet est doré

      // 7. le cou, la tête de profil, la crinière rabattue, le diadème de l'aube
      limb(j.sh, offP(j.sh, 180 - j.ha, R.neck + h * 0.42), 4.6, 4.1, -1, DK);
      at(g, j.hd, j.ha, () => {
        const Q = pts => pts.map(q => [q[0] * u, q[1] * u]), sx = clamp(-w[0] * 10, -8, 10) + Math.sin(t * 0.07) * 2, sy = clamp(-w[1] * 6, -6, 6);
        // le visage : front, nez, lèvres, menton
        const FACE = Q([[-23, -4], [-19, -25], [-3, -33], [14, -30], [23, -19], [26, -6], [31, 2], [27, 6], [27, 11], [24, 13], [25, 18], [19, 26], [7, 30], [-7, 28], [-18, 18]]);
        smoothPath(g, FACE, 0.38); fillC(DK);
        // la crinière : trois longues mèches qui partent en arrière et flottent, une mèche sur le front
        // une calotte lisse sur le crâne, puis des mèches en goutte, pointe recourbée vers le bas, qui flottent au vent
        if (c.helm) {  // le heaume : un casque fermé, une fente qui luit, un plumet qui flotte
          smoothPath(g, Q([[30, -4], [28, -26], [13, -43], [-8, -47], [-27, -37], [-33, -16], [-29, 8], [-17, 25], [6, 31], [23, 25], [31, 10]]), 0.35); fillC(AR);
          det(g, Q([[-3, -46], [3, -26], [5, 24]]), 1.3, LN); det(g, Q([[-27, 8], [-4, 12], [24, 13]]), 1.3, GOLD);
          g.save(); g.globalCompositeOperation = 'lighter'; g.strokeStyle = c.eye; g.lineWidth = 2.4 * u; g.beginPath(); g.moveTo(9 * u, -9 * u); g.lineTo(29 * u, -7 * u); g.stroke(); g.restore();
          const pl = (a, b, wd, bend) => { const m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2 + bend];
            g.beginPath(); g.moveTo(a[0] * u, (a[1] - wd) * u); g.quadraticCurveTo(m[0] * u, (m[1] - wd * 0.7) * u, b[0] * u, b[1] * u); g.quadraticCurveTo(m[0] * u, (m[1] + wd * 0.5) * u, a[0] * u, (a[1] + wd) * u); g.closePath(); fillC(DK); };
          pl([-4, -46], [-62 - sx, -36 + sy], 9, -7); pl([-12, -42], [-58 - sx, -20 + sy], 7, -3);
          return;
        }
        smoothPath(g, Q([[23, -20], [15, -36], [-4, -43], [-23, -37], [-31, -20], [-29, -2], [-21, 7], [-15, -10], [-3, -22], [12, -25]]), 0.4); fillC(DK);
        const lock = (a, b, wd, bend) => { const m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2 + bend];
          g.beginPath(); g.moveTo(a[0] * u, (a[1] - wd) * u); g.quadraticCurveTo(m[0] * u, (m[1] - wd * 0.7) * u, b[0] * u, b[1] * u); g.quadraticCurveTo(m[0] * u, (m[1] + wd * 0.5) * u, a[0] * u, (a[1] + wd) * u); g.closePath(); fillC(DK);
          detQ(g, Q([a])[0], Q([m])[0], Q([[b[0] + (a[0] - b[0]) * 0.15, b[1] + (a[1] - b[1]) * 0.15]])[0], 1, LN); };
        if (c.ronin) {  // le rōnin : les cheveux noués en une queue, un large chapeau de paille
          lock([-20, -24], [-56 - sx, -8 + sy], 6, 5); lock([6, -33], [29, -11], 4.5, 3);
          eye(g, 19 * u, -7 * u, 5.5 * u, c.eye, D, { lid: V.angry ? 3 : 0 });
          shape(Q([[-50, -28], [48, -28], [34, -35], [2, -60], [-34, -35]]), '#241b2e', GOLD, 1);
          det(g, Q([[-30, -34], [30, -34]]), 1.1, LN); det(g, Q([[-16, -44], [16, -44]]), 1.1, LN);
          det(g, Q([[22, -28], [25, -6]]), 1, LN);  // la cordelette
          return;
        }
        lock([-8, -36], [-52 - sx, -24 + sy], 7, 5); lock([-18, -27], [-58 - sx, -4 + sy], 8, 6);
        lock([-22, -12], [-50 - sx * 0.8, 16 + sy], 7, 5); lock([-21, 2], [-37 - sx * 0.6, 27 + sy * 0.7], 5, 3);
        lock([6, -33], [29, -11], 4.5, 3);  // la mèche du front
        // le diadème : un bandeau sur le front, trois rayons qui montent, une pierre qui luit
        det(g, Q([[25, -20], [14, -24], [0, -26]]), 2.2, GOLD);
        for (const [x, y, a] of [[21, -22, 0.25], [13, -25, 0], [5, -26, -0.25]]) { g.save(); g.translate(x * u, y * u); g.rotate(a); shape(Q([[-3, 0], [0, -10], [3, 0]]), AR, GOLD, 1); g.restore(); }
        // la pierre, au pied du rayon du milieu : loin de l'œil, sinon sa lueur se lit comme un œil qui brille
        const gp = [13 * u, -25 * u]; g.save(); g.globalCompositeOperation = 'lighter'; const gr = g.createRadialGradient(gp[0], gp[1], 0, gp[0], gp[1], 3); gr.addColorStop(0, mix(c.trim, '#ffffff', 0.35) + 'cc'); gr.addColorStop(1, c.trim + '00'); g.fillStyle = gr; g.beginPath(); g.arc(gp[0], gp[1], 3, 0, 7); g.fill(); g.restore();
        eye(g, 19 * u, -7 * u, 5.5 * u, c.eye, D, { lid: V.angry ? 3 : 0 });
      });

      // 8. l'épaulière : un dôme et deux lames, l'arête dorée ; elle suit un peu le bras
      const up = Math.atan2(j.e2[1] - j.sh[1], j.e2[0] - j.sh[0]) - Math.PI / 2;
      g.save(); g.translate(j.sh[0] + 1, j.sh[1] + 2); g.rotate(rad(j.t) * 0.6 + up * 0.45); g.scale(0.74, 0.74);
      const L = [[[-17, 3], [-15, -9], [-4, -16], [9, -14], [17, -5], [18, 3], [5, 6], [-8, 6]], [[-18, 5], [18, 4], [16, 12], [-15, 13]], [[-15, 12], [15, 11], [12, 18], [-12, 19]]];
      for (let i = L.length - 1; i >= 0; i--) shape(L[i], AR, LN, 1.3);
      shape([[-12, -11], [-22, -18], [-7, -15]], AR);
      det(g, [[-9, -10], [3, -13], [12, -7]], 1.6, GOLD); det(g, [[-16, 4], [0, 6], [17, 3.5]], 1.4, LN); det(g, [[-14, 12], [0, 13], [15, 11]], 1.3, LN);
      g.restore();

      // 9. le bras de devant, le gantelet, la main serrée sur la poignée
      limb(j.sh, j.e2, 6, 5, -1, DK); limb(j.e2, j.w2, 5, 3.8, -1, DK); gauntlet(g, j.e2, j.w2, 5, 9, 1.3, AR);

      // 10. l'épée : pommeau rond, garde en ailes recourbées vers la lame, lame longue et fine au fil qui brille
      const d = dirv(j.wa), n = [d[1], -d[0]], hw = j.w2, Pt = (a, b) => [hw[0] + d[0] * a + n[0] * b, hw[1] + d[1] * a + n[1] * b], len = R.wpn;
      g.strokeStyle = DK; g.lineWidth = 4.6; g.lineCap = 'round'; g.beginPath(); g.moveTo(...Pt(-10, 0)); g.lineTo(...Pt(4, 0)); g.stroke();
      g.beginPath(); g.arc(...Pt(-12, 0), 3.8, 0, 7); fillC(AR); g.strokeStyle = GOLD; g.lineWidth = 1; g.stroke();
      shape([Pt(len * 0.06, 4.6), Pt(len * 0.06 + len * 0.84, 2.4), Pt(len, 0), Pt(len * 0.06 + len * 0.84, -2.4), Pt(len * 0.06, -4.6)], '#251d33', DK, 1.4);
      det(g, [Pt(len * 0.1, 0.3), Pt(len * 0.66, 0.2)], 1.1, '#4a3d63');
      edgeGlow(g, c.glow, () => { g.moveTo(...Pt(len * 0.08, -3.4)); g.lineTo(...Pt(len * 0.9, -1.8)); g.lineTo(...Pt(len, 0)); }, 1.8);
      for (const s of [-1, 1]) { g.beginPath(); g.moveTo(...Pt(4, 0)); g.quadraticCurveTo(...Pt(3, s * 10), ...Pt(10, s * 12)); g.lineTo(...Pt(7.5, s * 8.5)); g.quadraticCurveTo(...Pt(6, s * 5), ...Pt(7, 0)); g.closePath(); fillC(AR); g.strokeStyle = GOLD; g.lineWidth = 1; g.stroke(); }
      const gm = Pt(5.5, 0); g.save(); g.globalCompositeOperation = 'lighter'; g.fillStyle = mix(c.glow, '#ffffff', 0.4); g.globalAlpha = 0.85; g.beginPath(); g.arc(gm[0], gm[1], 2, 0, 7); g.fill(); g.restore();
    } },
  lyse: { pals: [
    { suit: '#1d6f7a', wrap: '#ece6f4', scarf: '#8a4bd6', skin: '#ebbd98', hair: '#231633', mask: '#2a2338', eye: '#b98cff', blade: '#d2ecf6', belt: '#e0b84a' },
    { suit: '#7a2a3a', wrap: '#f4e2c8', scarf: '#f0b23a', skin: '#ebbd98', hair: '#f4f0ff', mask: '#2a1a22', eye: '#ffb84a', blade: '#ffe9d2', belt: '#2a2a33' },
    { suit: '#2a2a33', wrap: '#d8d8e2', scarf: '#d22a3a', skin: '#c69070', hair: '#101014', mask: '#14141a', eye: '#ff5a6a', blade: '#f2f2f8', belt: '#d22a3a' },
    { suit: '#e8e4f0', wrap: '#9ab8d8', scarf: '#4a7ad8', skin: '#f3d2b8', hair: '#7aa8e8', mask: '#3a4a6a', eye: '#7ac8ff', blade: '#dcefff', belt: '#4a7ad8' },
    { suit: '#3a5a2a', wrap: '#e8e0c0', scarf: '#c8a23a', skin: '#a8724c', hair: '#3a2414', mask: '#22301a', eye: '#d8f06a', blade: '#f0f6d8', belt: '#6a4a2a' },
    { suit: '#ff8ab8', wrap: '#fff0f6', scarf: '#ffffff', skin: '#ebbd98', hair: '#ff5a9a', mask: '#5a2a40', eye: '#ffd2e8', blade: '#fff0f8', belt: '#b83a6a' } ],
    draw(g, j, R, C, D, c, V) {
      const hd = j.hd;
      if (D.sil) {  // en silhouette : le foulard et la queue de cheval, fins et effilés, flottent derrière elle même à l'arrêt
        const w = V.wind || [0, 0], t = (D.t || 0) * 0.15, n = lerpJ(j.sh, hd, 0.25);
        strip(g, clothStep(V.cape, n[0] - 5, n[1], 8, R.torso * 0.24, 0.4, [w[0] - 0.3, w[1] - 0.05 + Math.sin(t) * 0.14]), 6.5, 2.4, 0.7);
        strip(g, clothStep(V.cape2, n[0] - 4, n[1] + 4, 6, R.torso * 0.22, 0.5, [w[0] - 0.24, w[1] + Math.sin(t + 2) * 0.14]), 5.5, 2, 0.6);
        // les cheveux : une queue haute nouée sur l'arrière du crâne, puis une longue tresse en maillons qui s'affinent, finie par une mèche
        const b = headPt(j, R, -0.7, -0.85), tr = clothStep(V.hair, b[0], b[1], 9, R.head * 0.5, 0.7, [w[0] - 0.24, w[1] + Math.sin(t + 1) * 0.08]);
        g.fillStyle = SIL.dark; g.beginPath(); g.arc(b[0], b[1], R.head * 0.3, 0, 7); g.fill();  // le nœud
        for (let i = 0; i < tr.length - 2; i++) { const p = tr[i], q = tr[i + 1], k = 1 - i / (tr.length - 1), an = Math.atan2(q[1] - p[1], q[0] - p[0]);
          g.save(); g.translate((p[0] + q[0]) / 2, (p[1] + q[1]) / 2); g.rotate(an + (i % 2 ? 0.28 : -0.28)); g.beginPath(); g.ellipse(0, 0, R.head * 0.36, R.head * (0.12 + 0.13 * k), 0, 0, 7); g.fill(); g.restore(); }
        strip(g, tr.slice(-3), R.head * 0.1, 0.8, 0.6);  // la mèche du bout
      } else {
        const sc = clothStep(V.cape, j.sh[0] - 6, j.sh[1] - 2, 8, R.torso * 0.32, 0.7, V.wind);
        ribbon(g, sc, 7, 4, c.scarf, D);
        const sc2 = clothStep(V.cape2, j.sh[0] - 2, j.sh[1] + 2, 6, R.torso * 0.3, 0.8, V.wind);
        ribbon(g, sc2, 6, 3, shade(c.scarf, -0.2), D);
        const pt = clothStep(V.hair, hd[0] - R.head * 0.9, hd[1] - R.head * 0.6, 6, R.head * 0.45, 0.9, V.wind);
        ribbon(g, pt, R.head * 0.32, 3, c.hair, D);
      }
      arm(g, j, 1, R, D, { sleeve: c.suit, fore: c.wrap, hand: c.mask, upR: 0.2, foreR: 0.2 });
      if (V.dagger2) { const d = dirv(j.fa1 + 70), w = j.w1; part(g, w, [w[0] + d[0] * 38, w[1] + d[1] * 38], 3.5, 1, c.blade, D); }
      leg(g, j, 1, R, D, { pants: c.suit, shin: c.suit, shinBand: c.wrap, boot: c.mask, thighR: 0.22, shinR: 0.18 });
      const P = torsoShape(g, j, R, c.suit, D, { hip: 0.72, waist: 0.6, chest: 0.85, det: 'suit' });
      part(g, P(0.08, -R.sw * 0.7), P(0.08, R.sw * 0.72), 4.5, 4.5, c.belt, D);
      part(g, P(0.95, R.sw * 0.4), P(0.3, -R.sw * 0.55), 3, 3, shade(c.suit, 0.25), D);
      leg(g, j, 2, R, D, { pants: c.suit, shin: c.suit, shinBand: c.wrap, boot: c.mask, thighR: 0.22, shinR: 0.18 });
      neck(g, j, R, D, c.mask);
      at(g, hd, j.ha, () => {
        const h = R.head;
        blob(g, 0, 0, h, c.skin, D, 0.3);
        poly(g, [[-h * 1.1, h * 0.3], [-h * 1.15, -h * 0.7], [-h * 0.3, -h * 1.15], [h * 0.6, -h * 0.95], [h * 1.05, -h * 0.35], [h * 0.4, -h * 0.55], [h * 0.1, -h * 0.25], [-h * 0.4, -h * 0.1]], c.hair, D, 1);
        poly(g, [[h * 1.02, h * 0.08], [h * 0.98, h * 0.75], [-h * 0.2, h * 0.95], [-h * 0.6, h * 0.2]], c.mask, D);
        part(g, [-h * 1.0, -h * 0.4], [h * 0.95, -h * 0.4], 3.2, 3.2, c.scarf, D);
        eye(g, h * 0.48, -h * 0.12, h * 0.2, c.eye, D, { lid: 3 });
      });
      arm(g, j, 2, R, D, { sleeve: c.suit, fore: c.wrap, hand: c.mask, upR: 0.2, foreR: 0.2 });
      blade(g, j, R.wpn, 5, D, c.blade, { handle: c.mask, guard: c.belt });
    } },
  gorrok: { pals: [
    { stone: '#8d929c', dark: '#5f6470', moss: '#5f9a3c', rune: '#59f0ff', eye: '#7dfcff' },
    { stone: '#a7684a', dark: '#6e3f2c', moss: '#d8b64a', rune: '#ff8a3a', eye: '#ffd27a' },
    { stone: '#d8dce4', dark: '#9aa0ac', moss: '#7ad0ff', rune: '#8ad8ff', eye: '#c8f0ff' },
    { stone: '#3a3a42', dark: '#22222a', moss: '#8a3ad8', rune: '#c46bff', eye: '#e2a8ff' },
    { stone: '#6a8a5a', dark: '#4a6240', moss: '#c8e86a', rune: '#9aff6a', eye: '#d8ff9a' },
    { stone: '#c8a05a', dark: '#8a6a3a', moss: '#e8e0b0', rune: '#ffe27a', eye: '#fff2b8' } ],
    draw(g, j, R, C, D, c, V) {
      const rk = { sleeve: c.dark, fore: c.stone, hand: c.stone, upR: 0.34, foreR: 0.4, handR: 0.5, elbow: c.dark, rock: 1 };
      arm(g, j, 1, R, D, rk);
      leg(g, j, 1, R, D, { pants: c.dark, shin: c.stone, boot: c.dark, thighR: 0.36, shinR: 0.36, foot: 0.5, rock: 1, feet: 'block' });
      const P = torsoShape(g, j, R, c.stone, D, { hip: 1.1, waist: 1.2, chest: 1.6, front: 1.35, det: 'rock' });
      if (D.sil) {  // des rochers taillés sur le dos et les épaules
        g.fillStyle = SIL.dark;
        for (const [t, w, r] of [[0.95, -1.25, 0.55], [0.7, -1.35, 0.45], [0.45, -1.15, 0.38]]) { slab(g, P(t, R.sw * w), R.sw * r, R.sw * r * 0.85, t * 3, t * 10); }
      }
      // fissures et runes qui brillent
      g.save(); g.lineCap = 'round';
      g.strokeStyle = D.sil ? SIL.det : shade(c.stone, -0.45); g.lineWidth = D.sil ? 2 : 3; g.beginPath(); const a = P(0.75, R.sw * 0.6), b = P(0.5, R.sw * 1.1), d = P(0.35, R.sw * 0.4); g.moveTo(a[0], a[1]); g.lineTo(b[0], b[1]); g.lineTo(d[0], d[1]); g.stroke();
      g.globalCompositeOperation = 'lighter'; g.strokeStyle = c.rune; g.shadowColor = c.rune; g.shadowBlur = 14; g.lineWidth = 4; const pul = 0.6 + Math.sin(D.t * 0.08) * 0.4; g.globalAlpha = pul;
      const r1 = P(0.85, -R.sw * 0.1), r2 = P(0.62, R.sw * 0.25), r3 = P(0.85, R.sw * 0.55); g.beginPath(); g.moveTo(r1[0], r1[1]); g.lineTo(r2[0], r2[1]); g.lineTo(r3[0], r3[1]); g.stroke();
      g.restore();
      blob(g, P(1.0, -R.sw * 0.6)[0], P(1.0, -R.sw * 0.6)[1], R.sw * 0.4, c.moss, D, 0.4);
      leg(g, j, 2, R, D, { pants: c.dark, shin: c.stone, boot: c.dark, thighR: 0.36, shinR: 0.36, foot: 0.5, rock: 1, feet: 'block' });
      at(g, j.hd, j.ha, () => {
        const h = R.head;
        poly(g, [[-h * 1.2, h * 0.9], [-h * 1.3, -h * 0.6], [-h * 0.4, -h * 1.25], [h * 0.9, -h * 1.0], [h * 1.35, h * 0.1], [h * 1.0, h * 0.95]], c.stone, D, 1);
        poly(g, [[-h * 0.6, -h * 1.1], [-h * 0.1, -h * 1.5], [h * 0.5, -h * 1.15]], c.moss, D);
        poly(g, [[h * 0.25, h * 0.5], [h * 1.45, h * 0.42], [h * 1.38, h * 1.0], [h * 0.15, h * 1.05]], c.dark, D, 1);  // une mâchoire carrée qui avance
        eye(g, h * 0.65, -h * 0.05, h * 0.3, c.eye, D, { glow: 1 });
        poly(g, [[h * 0.1, -h * 0.52], [h * 1.55, -h * 0.44], [h * 1.45, -h * 0.26], [h * 0.25, -h * 0.3]], c.dark, D, 1);  // l'arcade de pierre au-dessus de l'œil
      });
      if (D.sil) limbCap(g, [j.sh[0] - 10, j.sh[1] - 2], [j.sh[0] + 12, j.sh[1] + 10], R.sw * 0.62, R.sw * 0.5, { rock: 1 });
      else { blob(g, j.sh[0] + 4, j.sh[1] + 6, R.sw * 0.72, c.dark, D, 0.3); blob(g, j.sh[0] - 4, j.sh[1] - 4, R.sw * 0.35, c.moss, D, 0.4); }
      arm(g, j, 2, R, D, rk);
      if (D.sil) {  // des pierres sur les phalanges des deux poings, et une fissure de rune qui court le long de l'avant-bras de devant
        g.fillStyle = SIL.dark;
        for (const [e, w, sd] of [[j.e1, j.w1, 61], [j.e2, j.w2, 67]]) slab(g, lerpJ(e, w, 1.05), R.sw * 0.3, R.sw * 0.22, Math.atan2(w[1] - e[1], w[0] - e[0]), sd);
        const e = j.e2, w = j.w2, n = [-(w[1] - e[1]) * 0.08, (w[0] - e[0]) * 0.08];
        g.save(); g.globalCompositeOperation = 'lighter'; g.strokeStyle = c.rune; g.shadowColor = c.rune; g.shadowBlur = 8; g.lineWidth = 1.8; g.lineCap = 'round'; g.globalAlpha = 0.35 + Math.sin(D.t * 0.08) * 0.2;
        g.beginPath(); g.moveTo(...lerpJ(e, w, 0.15)); const m1 = lerpJ(e, w, 0.4), m2 = lerpJ(e, w, 0.65); g.lineTo(m1[0] + n[0], m1[1] + n[1]); g.lineTo(m2[0] - n[0], m2[1] - n[1]); g.lineTo(...lerpJ(e, w, 0.85)); g.stroke(); g.restore();
      }
      g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = 0.5 + Math.sin(D.t * 0.08) * 0.3; g.fillStyle = c.rune; g.shadowColor = c.rune; g.shadowBlur = 12; g.beginPath(); g.arc(j.e2[0], j.e2[1], 4, 0, 7); g.fill(); g.restore();
      // le poing du titan qui se charge : le poing rougeoie de plus en plus, des fissures brûlantes montent le long du bras, des pierres
      // arrachées au sol tournent autour du poing et s'en rapprochent
      const pw = V.mv === 'nspec' && V.af >= 4 && V.af <= 30, ck = clamp((V.charge || 0) / 60, 0, 1);
      if (pw || V.charge > 0) {
        const w = j.w2, e = j.e2, k = pw ? 0.45 + ck * 0.55 : 0.3 + ck * 0.4, fl = 0.85 + Math.sin(D.t * 0.5) * 0.15;
        g.save(); g.globalCompositeOperation = 'lighter';
        const gr = g.createRadialGradient(w[0], w[1], 2, w[0], w[1], (18 + 30 * k) * fl); gr.addColorStop(0, '#ffffff'); gr.addColorStop(0.25, c.rune); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.beginPath(); g.arc(w[0], w[1], (18 + 30 * k) * fl, 0, 7); g.fill();
        g.strokeStyle = c.rune; g.shadowColor = c.rune; g.shadowBlur = 10; g.lineWidth = 2.4; g.globalAlpha = k; g.lineCap = 'round';
        for (const o of [-0.35, 0.3]) { const n = [-(w[1] - e[1]) * o * 0.25, (w[0] - e[0]) * o * 0.25]; g.beginPath(); g.moveTo(w[0], w[1]); g.lineTo(lerpJ(e, w, 0.6)[0] + n[0], lerpJ(e, w, 0.6)[1] + n[1]); g.lineTo(lerpJ(e, w, 0.25)[0] - n[0], lerpJ(e, w, 0.25)[1] - n[1]); g.lineTo(e[0], e[1]); g.stroke(); }
        g.restore();
        if (pw && V.af <= 26) for (let i = 0; i < 6; i++) { const a = D.t * (0.09 + i * 0.01) + i * 1.05, rr = (70 - 40 * ck) + i * 4, q = [w[0] + Math.cos(a) * rr, w[1] + Math.sin(a) * rr * 0.7];
          g.fillStyle = SIL.dark; slab(g, q, 5 + (i % 3) * 2.5, 4 + (i % 2) * 2, a, i * 7); }
        if (pw) { g.save(); g.globalCompositeOperation = 'lighter'; g.fillStyle = c.eye; g.shadowColor = c.eye; g.shadowBlur = 16; g.globalAlpha = 0.5 + ck * 0.5; const ep = headPt(j, R, 0.65, -0.05); g.beginPath(); g.arc(ep[0], ep[1], R.head * (0.28 + ck * 0.2), 0, 7); g.fill(); g.restore(); }  // les yeux s'embrasent
      }
    } },
  astra: { pals: [
    { robe: '#1d2b6e', robe2: '#3346a6', trim: '#f2c75c', skin: '#f3d6c4', hair: '#e2e8ff', eye: '#6ab4ff', glow: '#a8c8ff', gem: '#ffe27a' },
    { robe: '#5a1d5e', robe2: '#8a3a8e', trim: '#9ff0e0', skin: '#f3d6c4', hair: '#ffd2e6', eye: '#ff7ad0', glow: '#ffb8f0', gem: '#b8fff0' },
    { robe: '#e8e4f4', robe2: '#c8c0e8', trim: '#8a6ad8', skin: '#8a5a3c', hair: '#f4f0ff', eye: '#8a6aff', glow: '#c8b8ff', gem: '#8ad8ff' },
    { robe: '#0e2a2a', robe2: '#1e4a4a', trim: '#ffd24a', skin: '#f3d6c4', hair: '#2a1a12', eye: '#4affd8', glow: '#8affe8', gem: '#ffd24a' },
    { robe: '#6a1a1a', robe2: '#9a2e22', trim: '#ffb84a', skin: '#e8b890', hair: '#ffe2a0', eye: '#ffb84a', glow: '#ffd08a', gem: '#ff6a3a' },
    { robe: '#101018', robe2: '#22222e', trim: '#e8e8f0', skin: '#c8a088', hair: '#e8e8f0', eye: '#ffffff', glow: '#e8ecff', gem: '#ffffff' } ],
    draw(g, j, R, C, D, c, V) {
      // les cheveux longs : une grande mèche qui tombe jusqu'aux reins et flotte derrière elle
      const hd = j.hd, hb = headPt(j, R, -0.7, -0.35), hr = clothStep(V.hair, hb[0], hb[1], 9, R.head * 0.62, 0.85, V.wind);
      ribbon(g, hr, R.head * 0.6, R.head * 0.08, c.hair, D);
      arm(g, j, 1, R, D, { sleeve: c.robe, fore: c.robe2, hand: c.skin, flare: 1.45 });
      leg(g, j, 1, R, D, { pants: c.robe, shin: c.robe, boot: c.trim, thighR: 0.24 });
      leg(g, j, 2, R, D, { pants: c.robe, shin: c.robe, boot: c.trim, thighR: 0.24 });
      // la robe : du bassin aux chevilles, elle s'ouvre avec les jambes
      const f1 = j.f1, f2 = j.f2, hip = j.hip, k1 = j.k1, k2 = j.k2;
      const hem1 = lerpP(k1, f1, 0.75), hem2 = lerpP(k2, f2, 0.75), sway = Math.sin(D.t * 0.05) * 4;
      poly(g, [[hip[0] - R.sw * 0.8, hip[1] - 10], [hip[0] + R.sw * 0.9, hip[1] - 10], [hem2[0] + 18, hem2[1] + sway], [(hem1[0] + hem2[0]) / 2, Math.max(hem1[1], hem2[1]) + 8], [hem1[0] - 18, hem1[1] - sway]], c.robe, D, 1);
      part(g, [hem1[0] - 16, hem1[1] - sway], [hem2[0] + 16, hem2[1] + sway], 3, 3, c.trim, D);
      const P = torsoShape(g, j, R, c.robe2, D, { hip: 0.8, waist: 0.66, chest: 0.92, det: 'robe' });
      part(g, P(0.1, -R.sw * 0.7), P(0.1, R.sw * 0.75), 3, 3, c.trim, D);
      neck(g, j, R, D, c.skin);
      at(g, hd, j.ha, () => {
        const h = R.head;
        blob(g, 0, 0, h, c.skin, D, 0.3);
        // la chevelure : le dessus arrondi, une frange qui balaie le front, une longue mèche devant l'oreille
        poly(g, [[-h * 1.1, h * 0.7], [-h * 1.18, -h * 0.35], [-h * 0.75, -h * 1.0], [0, -h * 1.17], [h * 0.7, -h * 0.95], [h * 1.08, -h * 0.35], [h * 0.95, -h * 0.05], [h * 0.62, -h * 0.42], [h * 0.3, -h * 0.5], [-h * 0.05, -h * 0.25], [-h * 0.2, h * 0.3], [-h * 0.42, h * 1.3], [-h * 0.75, h * 1.5]], c.hair, D, 1);
        // le diadème : un fin bandeau doré et une pierre au milieu du front
        part(g, [-h * 0.95, -h * 0.7], [h * 0.85, -h * 0.72], 1.6, 1.6, c.trim, D); blob(g, h * 0.62, -h * 0.74, 3.2, c.gem, D, 0.5);
        eye(g, h * 0.45, -h * 0.02, h * 0.21, c.eye, D);
      });
      arm(g, j, 2, R, D, { sleeve: c.robe, fore: c.robe2, hand: c.skin, flare: 1.45 });
      blade(g, j, R.wpn, 0, D, c.trim, { staff: 1, handle: '#3a2a5a', glow: c.glow, gem: c.gem });
    } },
  volt: { pals: [
    { chrome: '#c9d0da', dark: '#363d4c', plate: '#ffd23a', visor: '#55e6ff', core: '#7ff6ff' },
    { chrome: '#2c2f38', dark: '#14161c', plate: '#ff3a6a', visor: '#ff9a3a', core: '#ffd0a0' },
    { chrome: '#e8eef4', dark: '#4a5a6a', plate: '#3ad87a', visor: '#9aff6a', core: '#d8ffb8' },
    { chrome: '#c8a24a', dark: '#4a3a1a', plate: '#8a2a1a', visor: '#ffd24a', core: '#fff0b8' },
    { chrome: '#8a94a4', dark: '#2a2e38', plate: '#8a4aff', visor: '#d08aff', core: '#f0d8ff' },
    { chrome: '#f4f4f4', dark: '#3a3a44', plate: '#ff7ab8', visor: '#7af0ff', core: '#ffffff' } ],
    draw(g, j, R, C, D, c, V) {
      const mech = { sleeve: c.chrome, fore: c.plate, hand: c.dark, elbow: c.dark, upR: 0.3, foreR: 0.38, mech: 1 };
      arm(g, j, 1, R, D, mech);
      leg(g, j, 1, R, D, { pants: c.chrome, shin: c.plate, boot: c.dark, knee: c.dark, thighR: 0.33, shinR: 0.38, foot: 0.62, mech: 1, feet: 'mech' });
      const P = torsoShape(g, j, R, c.chrome, D, { hip: 0.7, waist: 0.7, chest: 1.15, det: 'mech' });
      poly(g, [P(0.95, -R.sw * 0.6), P(0.95, R.sw * 1.0), P(0.5, R.sw * 0.85), P(0.45, -R.sw * 0.5)], c.plate, D, 1);
      const co = P(0.72, R.sw * 0.25);
      g.save(); g.globalCompositeOperation = 'lighter'; const gr = g.createRadialGradient(co[0], co[1], 1, co[0], co[1], 14); gr.addColorStop(0, '#ffffff'); gr.addColorStop(0.35, c.core); gr.addColorStop(1, c.core + '00'); g.fillStyle = gr; g.beginPath(); g.arc(co[0], co[1], 14, 0, 7); g.fill(); g.restore();
      leg(g, j, 2, R, D, { pants: c.chrome, shin: c.plate, boot: c.dark, knee: c.dark, thighR: 0.33, shinR: 0.38, foot: 0.62, mech: 1, feet: 'mech' });
      part(g, j.sh, offP(j.sh, 180 - j.ha, R.neck + R.head * 0.4), 8, 8, c.dark, D);
      at(g, j.hd, j.ha, () => {
        const h = R.head;
        poly(g, [[-h * 1.0, h * 0.9], [-h * 1.1, -h * 0.75], [-h * 0.4, -h * 1.1], [h * 0.8, -h * 1.0], [h * 1.1, -h * 0.2], [h * 1.0, h * 0.9]], c.chrome, D, 1);
        part(g, [-h * 0.2, -h * 1.05], [-h * 0.5, -h * 1.7], 2.5, 2.5, c.dark, D);
        g.save(); g.globalCompositeOperation = 'lighter'; g.fillStyle = (D.t >> 4) % 2 ? c.visor : '#ffffff'; g.shadowColor = c.visor; g.shadowBlur = 10; g.beginPath(); g.arc(-h * 0.5, -h * 1.75, 4, 0, 7); g.fill(); g.restore();
        g.fillStyle = D.ink; g.beginPath(); g.roundRect(-h * 0.1, -h * 0.45, h * 1.2, h * 0.5, 6); g.fill();
        g.save(); g.globalCompositeOperation = 'lighter'; g.fillStyle = c.visor; g.shadowColor = c.visor; g.shadowBlur = 16; g.beginPath(); g.roundRect(h * 0.05, -h * 0.35, h * 0.95, h * 0.28, 4); g.fill(); g.restore();
      });
      blob(g, j.sh[0], j.sh[1] + 3, R.sw * 0.55, c.plate, D, 0.5);
      arm(g, j, 2, R, D, Object.assign({}, mech, { hand: c.plate }));
      // le canon au bout du bras
      const fd = dirv(j.fa2), w = j.w2, m = [w[0] + fd[0] * 22, w[1] + fd[1] * 22], b0 = [w[0] - fd[0] * 14, w[1] - fd[1] * 14];
      part(g, b0, m, 12, 10, c.dark, D); for (const t of [0.25, 0.6]) part(g, lerpJ(b0, m, t - 0.06), lerpJ(b0, m, t + 0.06), 13.5, 13.5, c.plate, D);
      g.fillStyle = D.ink; g.beginPath(); g.arc(m[0], m[1], 6.5, 0, 7); g.fill();
      g.save(); g.globalCompositeOperation = 'lighter'; const gl = g.createRadialGradient(m[0], m[1], 1, m[0], m[1], 9 + Math.min(1, (V.charge || 0) / 125) * 26); gl.addColorStop(0, '#ffffff'); gl.addColorStop(0.4, c.visor); gl.addColorStop(1, c.visor + '00'); g.fillStyle = gl; g.beginPath(); g.arc(m[0], m[1], 9 + Math.min(1, (V.charge || 0) / 125) * 26, 0, 7); g.fill(); g.restore();
      // la charge pleine : tout le corps brille et des arcs électriques courent dessus
      if ((V.charge || 0) >= 125) { const c0 = [(j.hip[0] + j.sh[0]) / 2, (j.hip[1] + j.sh[1]) / 2], pu = 0.55 + 0.45 * Math.sin(D.t * 0.3), rr = R.torso * 1.9;
        g.save(); g.globalCompositeOperation = 'lighter'; const ga = g.createRadialGradient(c0[0], c0[1], rr * 0.2, c0[0], c0[1], rr); ga.addColorStop(0, c.visor + '00'); ga.addColorStop(0.6, c.visor + Math.round(60 + pu * 80).toString(16)); ga.addColorStop(1, c.visor + '00');
        g.fillStyle = ga; g.beginPath(); g.arc(c0[0], c0[1], rr, 0, 7); g.fill(); g.strokeStyle = '#e8fdff'; g.lineWidth = 1.6; g.globalAlpha = 0.5 + pu * 0.5;
        for (let k = 0; k < 2; k++) { let x = m[0], y = m[1]; g.beginPath(); g.moveTo(x, y); const tx = [j.hd, j.f1, j.f2, j.sh][(Math.floor(D.t / 3) + k * 2) % 4]; for (let i = 1; i <= 5; i++) { x = m[0] + (tx[0] - m[0]) * i / 5 + Math.sin(D.t * 11 + i * 5 + k) * 7; y = m[1] + (tx[1] - m[1]) * i / 5 + Math.cos(D.t * 9 + i * 3 + k) * 7; g.lineTo(x, y); } g.stroke(); }
        g.restore(); }
      if ((D.t * 7 + V.seed) % 97 < 6) { g.save(); g.globalCompositeOperation = 'lighter'; g.strokeStyle = c.visor; g.lineWidth = 2; g.beginPath(); let x = j.sh[0], y = j.sh[1]; g.moveTo(x, y); for (let i = 0; i < 5; i++) { x += (Math.sin(D.t * 13 + i * 7) * 14); y += 10; g.lineTo(x, y); } g.stroke(); g.restore(); }
    } },
  brasa: { pals: [
    { gi: '#f08a2a', sash: '#c42a2a', wrap: '#f3e8d2', skin: '#c88a5c', hair: '#d93a1e', eye: '#ffb347', flame: '#ffb347' },
    { gi: '#2a7ac4', sash: '#f2f2f2', wrap: '#e8f4ff', skin: '#e9c0a0', hair: '#1a1a2a', eye: '#7ad8ff', flame: '#7ad8ff' },
    { gi: '#2a2a2e', sash: '#e8b03a', wrap: '#d8d0c0', skin: '#6a4430', hair: '#e8e8e8', eye: '#ffd24a', flame: '#ffd24a' },
    { gi: '#3a8a4a', sash: '#f2e8c8', wrap: '#e8f4e0', skin: '#e8c0a0', hair: '#2a1a12', eye: '#9aff8a', flame: '#9aff8a' },
    { gi: '#f4f0e8', sash: '#c42a2a', wrap: '#f4f0e8', skin: '#c88a5c', hair: '#1a1210', eye: '#ff6a4a', flame: '#ff8a5a' },
    { gi: '#6a2a8a', sash: '#ffb8f0', wrap: '#f0e2ff', skin: '#f0d0b8', hair: '#ff8ad8', eye: '#ff9ae8', flame: '#ff9ae8' } ],
    draw(g, j, R, C, D, c, V) {
      const P0 = j.hip, st = clothStep(V.cape, P0[0] - R.sw * 0.6, P0[1] - 6, 6, R.torso * 0.26, 0.9, V.wind);
      ribbon(g, st, 6, 3, c.sash, D);
      const hd = j.hd;
      arm(g, j, 1, R, D, { sleeve: c.skin, fore: c.wrap, hand: c.wrap, foreBand: c.sash });
      leg(g, j, 1, R, D, { pants: c.gi, shin: c.gi, shinBand: c.wrap, boot: c.wrap, thighR: 0.27 });
      const P = torsoShape(g, j, R, c.gi, D, { hip: 0.82, waist: 0.68, chest: 0.95, det: 'gi' });
      poly(g, [P(1.02, R.sw * 0.5), P(0.55, R.sw * 0.45), P(1.02, -R.sw * 0.2)], c.skin, D);
      part(g, P(0.08, -R.sw * 0.8), P(0.08, R.sw * 0.82), 6, 6, c.sash, D);
      leg(g, j, 2, R, D, { pants: c.gi, shin: c.gi, shinBand: c.wrap, boot: c.wrap, thighR: 0.27 });
      neck(g, j, R, D, c.skin);
      at(g, hd, j.ha, () => {
        const h = R.head;
        blob(g, -h * 0.9, -h * 0.8, h * 0.5, c.hair, D, 0.4);  // chignon
        if (D.sil) {  // une flamme sort du chignon et danse
          const fl = k => [[-h * 0.75, -h * 1.05], [-h * (1.1 + 0.25 * Math.sin(D.t * 0.21 + k)), -h * (1.7 + 0.2 * Math.sin(D.t * 0.17))], [-h * 1.25, -h * 1.35], [-h * (1.7 + 0.3 * Math.sin(D.t * 0.25 + 1)), -h * (1.5 + 0.15 * Math.sin(D.t * 0.3))], [-h * 1.4, -h * 0.95], [-h * (2.2 + 0.3 * Math.sin(D.t * 0.19 + 2)), -h * 0.9], [-h * 1.3, -h * 0.55]];
          g.beginPath(); fl(0).forEach((p, i) => i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])); g.closePath(); g.fillStyle = SIL.dark; g.fill();
          g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = 0.55; g.strokeStyle = c.flame; g.lineWidth = 2.4; g.lineJoin = 'round'; g.beginPath(); fl(0).slice(1, 6).forEach((p, i) => i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])); g.stroke(); g.restore();
        }
        blob(g, 0, 0, h, c.skin, D, 0.3);
        poly(g, [[-h * 1.1, h * 0.2], [-h * 1.15, -h * 0.6], [-h * 0.3, -h * 1.12], [h * 0.75, -h * 0.85], [h * 1.05, -h * 0.25], [h * 0.6, -h * 0.4], [h * 0.45, -h * 0.05], [h * 0.2, -h * 0.4], [-h * 0.45, -h * 0.25]], c.hair, D, 1);
        part(g, [-h * 1.0, -h * 0.45], [h * 0.95, -h * 0.55], 3, 3, c.sash, D);
        eye(g, h * 0.45, -h * 0.02, h * 0.2, c.eye, D, { lid: 2 });
      });
      arm(g, j, 2, R, D, { sleeve: c.skin, fore: c.wrap, hand: c.wrap, foreBand: c.sash });
      if (D.sil && !V.att) for (const p of [j.w1, j.w2]) { g.save(); g.globalCompositeOperation = 'lighter'; const gr = g.createRadialGradient(p[0], p[1], 1, p[0], p[1], 12); gr.addColorStop(0, c.flame + 'cc'); gr.addColorStop(1, c.flame + '00'); g.fillStyle = gr; g.globalAlpha = 0.6 + Math.sin(D.t * 0.2 + p[0]) * 0.25; g.beginPath(); g.arc(p[0], p[1], 12, 0, 7); g.fill(); g.restore(); }
      if (V.att) for (const p of [j.w2, j.f2]) { g.save(); g.globalCompositeOperation = 'lighter'; const gr = g.createRadialGradient(p[0], p[1], 1, p[0], p[1], 26); gr.addColorStop(0, '#ffffff'); gr.addColorStop(0.35, c.flame); gr.addColorStop(1, c.flame + '00'); g.fillStyle = gr; g.beginPath(); g.arc(p[0], p[1], 26, 0, 7); g.fill(); g.restore(); }
    } },
  morgane: { pals: [
    { coat: '#7c1f30', trim: '#e2b64c', shirt: '#efe6d2', pants: '#2b2232', skin: '#f2c8aa', hair: '#1e1426', hat: '#2a1a20', feather: '#ea4a7c', anchor: '#5c6876', eye: '#3ad0b8' },
    { coat: '#1d4a5c', trim: '#d9dde4', shirt: '#f4efe6', pants: '#3a2a1e', skin: '#d8a27a', hair: '#e8d6b0', hat: '#1a2228', feather: '#7ae0ff', anchor: '#8a6a3a', eye: '#e8a23a' },
    { coat: '#2a2a30', trim: '#c8c8d0', shirt: '#e8e0d0', pants: '#1a1a20', skin: '#8a5a3c', hair: '#e8e8f0', hat: '#121216', feather: '#e8e8f0', anchor: '#3a3e48', eye: '#ff4a4a' },
    { coat: '#e8dcc0', trim: '#2a5a8a', shirt: '#ffffff', pants: '#2a3a5a', skin: '#f2c8aa', hair: '#c8742a', hat: '#2a3a5a', feather: '#4a8ae8', anchor: '#8a8e98', eye: '#4a8ae8' },
    { coat: '#2a5a2a', trim: '#e8c84a', shirt: '#efe6d2', pants: '#3a2a1a', skin: '#d8a27a', hair: '#1e1426', hat: '#1a2a1a', feather: '#e8c84a', anchor: '#6a5a3a', eye: '#9aff6a' },
    { coat: '#5a2a7a', trim: '#e2b64c', shirt: '#f4ecf8', pants: '#2b2232', skin: '#f2c8aa', hair: '#a86ad8', hat: '#2a1a30', feather: '#ffd24a', anchor: '#5c6876', eye: '#ffd24a' } ],
    draw(g, j, R, C, D, c, V) {
      const hip = j.hip, ct = clothStep(V.cape, hip[0] - R.sw * 0.5, hip[1] - 14, 6, R.torso * 0.3, 1.0, V.wind);
      if (D.sil) { capeShape(g, ct, 14, 22, 2, 1.6, 0.45); g.fillStyle = SIL.dark; g.fill(); } else ribbon(g, ct, 20, 24, c.coat, D);  // les pans du manteau
      const hd = j.hd, hr = clothStep(V.hair, hd[0] - R.head * 0.8, hd[1], 6, R.head * 0.45, 0.9, V.wind);
      ribbon(g, hr, R.head * 0.45, R.head * 0.2, c.hair, D);
      arm(g, j, 1, R, D, { sleeve: c.coat, fore: c.coat, hand: c.skin, foreBand: c.trim });
      leg(g, j, 1, R, D, { pants: c.pants, shin: c.hat, boot: c.hat, cuff: c.trim });
      const P = torsoShape(g, j, R, c.coat, D, { hip: 0.9, waist: 0.75, chest: 1.0, det: 'coat' });
      poly(g, [P(1.0, R.sw * 0.6), P(0.45, R.sw * 0.6), P(0.4, R.sw * 0.1), P(1.0, R.sw * 0.0)], c.shirt, D);
      part(g, P(0.12, -R.sw * 0.85), P(0.12, R.sw * 0.95), 5.5, 5.5, '#3a2418', D);
      blob(g, P(0.12, R.sw * 0.4)[0], P(0.12, R.sw * 0.4)[1], 6, c.trim, D, 0.6);
      part(g, P(0.95, R.sw * 0.6), P(0.2, R.sw * 0.95), 3, 3, c.trim, D);
      leg(g, j, 2, R, D, { pants: c.pants, shin: c.hat, boot: c.hat, cuff: c.trim });
      neck(g, j, R, D, c.skin);
      at(g, hd, j.ha, () => {
        const h = R.head;
        // un visage de profil comme celui de Kael (front, petit nez, lèvres, menton) : l'œil s'y pose au bon endroit
        const u = h / 38, FACE = [[-23, -4], [-19, -25], [-3, -33], [14, -30], [22, -19], [24, -7], [28, 0], [25, 4], [25, 9], [23, 11], [23, 16], [18, 23], [7, 27], [-7, 26], [-18, 17]].map(q => [q[0] * u, q[1] * u]);
        smoothPath(g, FACE, 0.38); g.lineWidth = D.ow * 2; g.lineJoin = 'round'; g.strokeStyle = D.ink; g.stroke(); g.fillStyle = D.sil ? SIL.dark : c.skin; g.fill();
        poly(g, [[-h * 1.1, h * 0.5], [-h * 1.15, -h * 0.6], [h * 0.2, -h * 0.95], [h * 0.95, -h * 0.4], [h * 0.4, -h * 0.5], [-h * 0.3, -h * 0.3]], c.hair, D, 1);
        // le tricorne et sa plume
        poly(g, [[-h * 1.7, -h * 0.55], [-h * 0.9, -h * 1.0], [-h * 0.6, -h * 1.75], [h * 0.6, -h * 1.75], [h * 0.95, -h * 1.0], [h * 1.6, -h * 0.65], [h * 0.4, -h * 0.85], [-h * 0.6, -h * 0.85]], c.hat, D, 1);
        part(g, [-h * 1.55, -h * 0.62], [h * 1.5, -h * 0.72], 2.5, 2.5, c.trim, D);
        g.save(); g.lineCap = 'round'; g.strokeStyle = D.ink; g.lineWidth = 9; g.beginPath(); g.moveTo(-h * 0.3, -h * 1.6); g.quadraticCurveTo(-h * 1.6, -h * 2.3, -h * 2.4, -h * 1.5 + Math.sin(D.t * 0.1) * 3); g.stroke(); g.strokeStyle = c.feather; g.lineWidth = 6; g.stroke(); g.restore();
        eye(g, 19 * u, -7 * u, 5.5 * u, c.eye, D, { lid: V.angry ? 2 : 0 });
      });
      arm(g, j, 2, R, D, { sleeve: c.coat, fore: c.coat, hand: c.skin, foreBand: c.trim });
      if (V.reach) { const d = dirv(j.wa), h0 = j.w2, n = V.reach; g.save(); g.strokeStyle = '#8a8f99'; g.lineWidth = 5; g.setLineDash([9, 5]); g.beginPath(); g.moveTo(h0[0], h0[1]); g.lineTo(h0[0] + d[0] * (R.wpn + n), h0[1] + d[1] * (R.wpn + n)); g.stroke(); g.restore(); const jj = Object.assign({}, j, { w2: [h0[0] + d[0] * n, h0[1] + d[1] * n] }); blade(g, jj, R.wpn, 0, D, c.anchor, { anchor: 1, ring: c.trim }); }
      else blade(g, j, R.wpn, 0, D, c.anchor, { anchor: 1, ring: c.trim });
    } },
  nyx: { pals: [
    { dress: '#2c1642', dress2: '#4c2672', glow: '#c46bff', skin: '#ddd0ee', hair: '#140a1e', hat: '#1e0f2e', band: '#c46bff', eye: '#e2a8ff' },
    { dress: '#0f3a2e', dress2: '#1e6a4e', glow: '#6bffb8', skin: '#e8f0e0', hair: '#f0f0f4', hat: '#0a1e18', band: '#6bffb8', eye: '#b8ffd8' },
    { dress: '#5a1018', dress2: '#8a1e2a', glow: '#ff4a5a', skin: '#f0e0e0', hair: '#1a0a0e', hat: '#2a0a10', band: '#ff4a5a', eye: '#ffa8b0' },
    { dress: '#e8e4f0', dress2: '#c8c0dc', glow: '#6ab4ff', skin: '#8a5a48', hair: '#f4f0ff', hat: '#a8a0c0', band: '#6ab4ff', eye: '#c8e4ff' },
    { dress: '#1a2a4a', dress2: '#2a4a7a', glow: '#ffd24a', skin: '#ddd0ee', hair: '#e8c060', hat: '#101a30', band: '#ffd24a', eye: '#ffe8a0' },
    { dress: '#141414', dress2: '#2a2a2a', glow: '#9aff4a', skin: '#c8d8b8', hair: '#2a3a1a', hat: '#0a0a0a', band: '#9aff4a', eye: '#d8ff9a' } ],
    draw(g, j, R, C, D, c, V) {
      const hd = j.hd, hr = clothStep(V.hair, hd[0] - R.head * 0.7, hd[1] - R.head * 0.2, 8, R.head * 0.55, 0.6, V.wind);
      // la queue d'ombre (le corps de Mewtwo) : épaisse à la base, fine au bout, derrière tout le reste ; un fil de lueur quand elle frappe
      if (j.tt) { part(g, j.tb, j.tm, R.head * 0.62, R.head * 0.44, c.hair, D); part(g, j.tm, j.tt, R.head * 0.44, R.head * 0.16, c.hair, D);
        if (V.att) { g.save(); g.globalCompositeOperation = 'lighter'; g.strokeStyle = c.glow; g.globalAlpha = 0.7; g.lineWidth = 2; g.lineCap = 'round'; g.beginPath(); g.moveTo(j.tm[0], j.tm[1]); g.lineTo(j.tt[0], j.tt[1]); g.stroke(); g.restore(); }
        // queue de dragon : des piques le long du dos de la queue et un bout en fer de lance
        const spk = (a, b, k, sz) => { const q = lerpP(a, b, k), dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy) || 1, nx = -dy / L, ny = dx / L, ux = dx / L, uy = dy / L;
          poly(g, [[q[0] - ux * sz, q[1] - uy * sz], [q[0] + nx * sz * 1.6 + ux * sz * 0.6, q[1] + ny * sz * 1.6 + uy * sz * 0.6], [q[0] + ux * sz, q[1] + uy * sz]], c.hat, D, 1); };
        spk(j.tb, j.tm, 0.45, R.head * 0.28); spk(j.tm, j.tt, 0.15, R.head * 0.24); spk(j.tm, j.tt, 0.55, R.head * 0.18);
        { const dx = j.tt[0] - j.tm[0], dy = j.tt[1] - j.tm[1], L = Math.hypot(dx, dy) || 1, ux = dx / L, uy = dy / L, nx = -uy, ny = ux, z = R.head * 0.42, t0 = j.tt;
          poly(g, [[t0[0] - ux * z * 0.3, t0[1] - uy * z * 0.3], [t0[0] + nx * z - ux * z * 0.4, t0[1] + ny * z - uy * z * 0.4], [t0[0] + ux * z * 1.5, t0[1] + uy * z * 1.5], [t0[0] - nx * z - ux * z * 0.4, t0[1] - ny * z - uy * z * 0.4]], c.hat, D, 1); } }
      ribbon(g, hr, R.head * 0.55, R.head * 0.12, c.hair, D);
      arm(g, j, 1, R, D, { sleeve: c.dress, fore: c.dress2, hand: c.skin, flare: 1.35 });
      nyxClaw(g, j.w1, j.fa1, R.wpn * (V.att ? 0.55 : 0.3), c.glow, V.att);
      leg(g, j, 1, R, D, { pants: c.hair, shin: c.hair, boot: c.hat, thighR: 0.2, shinR: 0.17 });
      leg(g, j, 2, R, D, { pants: c.hair, shin: c.hair, boot: c.hat, thighR: 0.2, shinR: 0.17 });
      // robe déchirée en bas
      const hip = j.hip, k1 = j.k1, k2 = j.k2, b1 = lerpP(k1, j.f1, 0.4), b2 = lerpP(k2, j.f2, 0.4), w = Math.sin(D.t * 0.07) * 6;
      const hem = []; for (let i = 0; i <= 6; i++) { const p = lerpP([b1[0] - 26, b1[1] + w], [b2[0] + 26, b2[1] - w], i / 6); hem.push([p[0], p[1] + (i % 2 ? 22 : 0)]); }
      poly(g, [[hip[0] - R.sw * 0.8, hip[1] - 12], [hip[0] + R.sw * 0.9, hip[1] - 12], ...hem.reverse()], c.dress, D, 1);
      const P = torsoShape(g, j, R, c.dress2, D, { hip: 0.75, waist: 0.58, chest: 0.85, det: 'dress' });
      part(g, P(0.1, -R.sw * 0.6), P(0.1, R.sw * 0.65), 3.5, 3.5, c.band, D);
      neck(g, j, R, D, c.skin);
      at(g, hd, j.ha, () => {
        const h = R.head;
        // fille dragon : visage de profil (comme Kael), cheveux longs, deux cornes qui partent du haut du front et se recourbent en arrière
        const u = h / 38, FACE = [[-23, -4], [-19, -25], [-3, -33], [14, -30], [22, -19], [24, -7], [28, 0], [25, 4], [25, 9], [23, 11], [23, 16], [18, 23], [7, 27], [-7, 26], [-18, 17]].map(q => [q[0] * u, q[1] * u]);
        smoothPath(g, FACE, 0.38); g.lineWidth = D.ow * 2; g.lineJoin = 'round'; g.strokeStyle = D.ink; g.stroke(); g.fillStyle = D.sil ? SIL.dark : c.skin; g.fill();
        poly(g, [[-h * 1.1, h * 0.8], [-h * 1.2, -h * 0.5], [h * 0.3, -h * 1.0], [h * 0.75, -h * 0.55], [h * 0.4, -h * 0.5], [h * 0.1, -h * 0.2], [-h * 0.3, -h * 0.2]], c.hair, D, 1);
        const horn = (bx, by, w, tx, ty, cx, cy, col) => { g.beginPath(); g.moveTo(bx - w, by); g.quadraticCurveTo(cx, cy, tx, ty); g.quadraticCurveTo(cx + w * 0.8, cy + w * 1.4, bx + w, by); g.closePath();
          g.lineWidth = D.ow * 2; g.strokeStyle = D.ink; g.stroke(); g.fillStyle = D.sil ? SIL.dark : col; g.fill();
          if (D.sil) { g.save(); g.globalCompositeOperation = 'lighter'; g.strokeStyle = c.glow; g.globalAlpha = 0.55; g.lineWidth = 1.3; g.beginPath(); g.moveTo(bx - w * 0.6, by - 1); g.quadraticCurveTo(cx, cy, tx, ty); g.stroke(); g.restore(); } };
        horn(-h * 0.35, -h * 0.82, h * 0.2, -h * 1.9, -h * 1.45, -h * 0.9, -h * 2.0, shade(c.hat, -0.2));  // la corne de derrière
        horn(h * 0.1, -h * 0.9, h * 0.24, -h * 1.55, -h * 1.85, -h * 0.4, -h * 2.2, c.hat);
        eye(g, h * 0.45, -h * 0.05, h * 0.26, c.eye, D, { glow: 1 });
      });
      arm(g, j, 2, R, D, { sleeve: c.dress, fore: c.dress2, hand: c.skin, flare: 1.35 });
      nyxClaw(g, j.w2, j.wa, V.att ? R.wpn + (V.reach || 0) : R.wpn * 0.34, c.glow, V.att, R.wpn);
    } },
  pip: { pals: [
    { fea: '#f39a3a', belly: '#ffe3b2', gog: '#6ad1ff', strap: '#6b4a2a', bag: '#8b5a2b', beak: '#ffcf3a', scarf: '#4aa3ff', leg: '#f0b23a', eye: '#2a1a10' },
    { fea: '#5aa0e8', belly: '#e8f4ff', gog: '#ffd04a', strap: '#3a3a4a', bag: '#c43a4a', beak: '#ffb84a', scarf: '#ff6a8a', leg: '#ffb84a', eye: '#1a1a2a' },
    { fea: '#f4f0e8', belly: '#ffffff', gog: '#ff6a8a', strap: '#5a3a4a', bag: '#4a8ae8', beak: '#ff9a3a', scarf: '#ff4a6a', leg: '#ff9a3a', eye: '#2a1a1a' },
    { fea: '#3a3a44', belly: '#8a8a98', gog: '#7af0ff', strap: '#1a1a22', bag: '#e8b03a', beak: '#ffd24a', scarf: '#7af0ff', leg: '#ffd24a', eye: '#0a0a10' },
    { fea: '#7ac84a', belly: '#e8f8c8', gog: '#ffd24a', strap: '#4a3a1a', bag: '#c86a2a', beak: '#ffb84a', scarf: '#c84ad8', leg: '#ffb84a', eye: '#1a2a10' },
    { fea: '#d84a3a', belly: '#ffe0c8', gog: '#8ae8ff', strap: '#3a2010', bag: '#e8d0a0', beak: '#ffd24a', scarf: '#ffd24a', leg: '#ffc84a', eye: '#2a1008' } ],
    draw(g, j, R, C, D, c, V) {
      const sc = clothStep(V.cape, j.sh[0] - 4, j.sh[1] + 2, 5, R.torso * 0.3, 0.6, V.wind);
      ribbon(g, sc, 6, 3, c.scarf, D);
      const wing = (n) => { const tone = n === 1 ? backCol : (x => x); arm(g, j, n, R, D, { sleeve: tone(c.fea), fore: tone(c.fea), hand: tone(c.fea), upR: 0.26, foreR: 0.26 }); const w = j['w' + n], a = j['fa' + n];
        for (const o of [-35, -10, 15]) { const d = dirv(a + o), tip = [w[0] + d[0] * R.fa * 0.75, w[1] + d[1] * R.fa * 0.75]; part(g, w, tip, 6, 2, tone(shade(c.fea, -0.12)), D); } };
      wing(1);
      leg(g, j, 1, R, D, { pants: c.fea, shin: c.leg, boot: c.leg, thighR: 0.28, shinR: 0.12, foot: 0.5, feet: 'claw' });
      const P = torsoShape(g, j, R, c.fea, D, { hip: 1.1, waist: 1.1, chest: 1.1, front: 1.25, det: 'feather' });
      poly(g, [P(0.85, R.sw * 0.9), P(0.2, R.sw * 1.0), P(0.1, R.sw * 0.3), P(0.8, R.sw * 0.2)], c.belly, D, 1);
      part(g, P(0.95, -R.sw * 0.6), P(0.15, R.sw * 0.8), 3, 3, c.strap, D);
      const bg = P(0.05, R.sw * 0.85); poly(g, [[bg[0] - 3, bg[1] - 7], [bg[0] + 11, bg[1] - 6], [bg[0] + 10, bg[1] + 7], [bg[0] - 3, bg[1] + 7]], c.bag, D, 1);  // la sacoche de courrier sur la hanche
      leg(g, j, 2, R, D, { pants: c.fea, shin: c.leg, boot: c.leg, thighR: 0.28, shinR: 0.12, foot: 0.5, feet: 'claw' });
      at(g, j.hd, j.ha, () => {
        const h = R.head;
        // la crête : trois longues plumes rabattues vers l'arrière (comme Falco)
        for (const [o, L] of [[-0.45, 1.0], [-0.1, 1.3], [0.25, 0.9]]) poly(g, [[o * h, -h * 0.7], [(o - 0.9 * L) * h, -h * (1.25 + 0.3 * L)], [(o + 0.35) * h, -h * 0.85]], c.fea, D, 1);
        blob(g, 0, 0, h, c.fea, D, 0.35);
        poly(g, [[h * 0.15, h * 0.75], [h * 0.95, h * 0.05], [h * 0.9, h * 0.65]], c.belly, D);
        // le bec : le haut long, pointu et un peu crochu, le bas plus court
        poly(g, [[h * 0.8, h * 0.3], [h * 1.4, h * 0.42], [h * 0.82, h * 0.52]], shade(c.beak, -0.18), D, 1);
        poly(g, [[h * 0.78, -h * 0.22], [h * 1.35, -h * 0.04], [h * 1.75, h * 0.22], [h * 1.5, h * 0.32], [h * 0.8, h * 0.32]], c.beak, D, 1);
        // l'œil, avec un sourcil décidé
        eye(g, h * 0.45, -h * 0.1, h * 0.22, c.eye, D);
        part(g, [h * 0.18, -h * 0.4], [h * 0.78, -h * 0.28], 3, 2, shade(c.fea, -0.35), D);
        // les lunettes d'aviateur relevées sur le front : la sangle, deux verres cerclés
        part(g, [-h * 0.95, -h * 0.52], [h * 0.75, -h * 0.74], 3.5, 3.5, c.strap, D);
        for (const [x, r] of [[h * 0.02, h * 0.25], [h * 0.52, h * 0.27]]) { blob(g, x, -h * 0.74, r, c.strap, D, 0); blob(g, x, -h * 0.74, r * 0.7, c.gog, D, 0.6); }
      });
      wing(2);
    } },
  sable: { pals: [
    { suit: '#2a5ad8', suit2: '#1a3a8a', hair: '#f0d070', skin: '#f0c8a8', boot: '#2a2a33', eye: '#7ac8ff', gun: '#c8d0dc', glow: '#4af0ff' },
    { suit: '#d83a5a', suit2: '#8a1a30', hair: '#3a2010', skin: '#c8906a', boot: '#2a1a1a', eye: '#ffb84a', gun: '#e8d0c0', glow: '#ff7a4a' },
    { suit: '#2a2a33', suit2: '#14141a', hair: '#f4f0ff', skin: '#f0d0b8', boot: '#101014', eye: '#ff5a6a', gun: '#d0d0d8', glow: '#ff4a6a' },
    { suit: '#3aa06a', suit2: '#1a5a3a', hair: '#e8a040', skin: '#a8724c', boot: '#22301a', eye: '#d8f06a', gun: '#dce8d0', glow: '#8aff4a' },
    { suit: '#8a4bd6', suit2: '#4a2a7a', hair: '#ff8ab8', skin: '#ebbd98', boot: '#2a1a3a', eye: '#ffd2e8', gun: '#e8dcf4', glow: '#d07aff' },
    { suit: '#e8e4f0', suit2: '#9ab8d8', hair: '#4a3020', skin: '#f3d2b8', boot: '#3a4a6a', eye: '#7ac8ff', gun: '#ffffff', glow: '#7af0ff' } ],
    // en silhouette comme les autres : la combinaison moulante (traits du costume), la queue de cheval, les bottes à réacteurs
    draw(g, j, R, C, D, c, V) {
      const hd = j.hd, w = V.wind || [0, 0], t = (D.t || 0) * 0.15;
      const line = (pts, wd) => det(g, pts, wd || 1.3);
      // la queue de cheval : nouée haut à l'arrière du crâne, longue, épaisse et souple, effilée au bout
      const b = headPt(j, R, -0.75, -0.7), tr = clothStep(V.hair, b[0], b[1], 9, R.head * 0.62, 0.65, [w[0] - 0.26, w[1] + 0.1 + Math.sin(t + 1) * 0.08]);
      g.fillStyle = SIL.dark; g.beginPath(); g.arc(b[0], b[1], R.head * 0.3, 0, 7); g.fill(); strip(g, tr, R.head * 0.42, 1.4, 0.8);
      arm(g, j, 1, R, D, { sleeve: c.suit2, fore: c.suit2, hand: shade(c.skin, -0.15), upR: 0.2, foreR: 0.17 });
      const BOOT = { pants: c.suit, shin: c.suit, boot: c.boot, thighR: 0.27, shinR: 0.2 }, BOOTB = Object.assign({}, BOOT, { pants: c.suit2, shin: c.suit2 });
      leg(g, j, 1, R, D, BOOTB); sableBoot(g, j, 1, R, D, c, V);
      const P = torsoShape(g, j, R, c.suit, D, { hip: 0.92, waist: 0.62, chest: 0.92 });
      line([P(0.05, R.sw * 0.55), P(0.5, R.sw * 0.35), P(0.95, R.sw * 0.6)], 2);  // la ligne lumineuse le long du flanc
      line([P(0.72, -R.sw * 0.5), P(0.82, R.sw * 0.1), P(0.72, R.sw * 0.7)], 1.4);  // le col en V de la combinaison
      part(g, P(0.1, -R.sw * 0.75), P(0.1, R.sw * 0.78), 3.5, 3.5, c.boot, D);  // la ceinture et son holster
      leg(g, j, 2, R, D, BOOT); sableBoot(g, j, 2, R, D, c, V);
      line([lerpJ(j.hip, j.k2, 0.15), lerpJ(j.hip, j.k2, 0.95), lerpJ(j.k2, j.f2, 0.85)], 1.6);  // la ligne lumineuse le long de la jambe
      neck(g, j, R, D, c.skin);
      at(g, hd, j.ha, () => {
        const h = R.head;
        blob(g, 0, 0, h, c.skin, D, 0.3);
        // les cheveux : une frange qui tombe sur le front, une mèche le long de la joue
        poly(g, [[-h * 1.12, h * 0.6], [-h * 1.2, -h * 0.6], [-h * 0.4, -h * 1.18], [h * 0.6, -h * 1.05], [h * 1.12, -h * 0.4], [h * 0.8, -h * 0.22], [h * 0.48, -h * 0.55], [h * 0.05, -h * 0.2], [-h * 0.45, h * 0.1], [-h * 0.55, h * 0.9]], c.hair, D, 1);
        eye(g, h * 0.52, -h * 0.06, h * 0.2, c.eye, D, { lid: 3 });
        part(g, [h * 0.62, h * 0.45], [h * 0.85, h * 0.42], 1.2, 1.2, shade(c.skin, -0.35), D);  // la bouche
      });
      arm(g, j, 2, R, D, { sleeve: c.suit, fore: c.suit, hand: c.skin, upR: 0.2, foreR: 0.17 });
      line([lerpJ(j.sh, j.e2, 0.2), j.e2, lerpJ(j.e2, j.w2, 0.85)], 1.4);
      sableGun(g, j, R, D, c, V);
    } },

};

/// Sable : le pistolet paralysant dans la main de devant (le canon dans le prolongement du bras, la crosse vers le bas) ; le bout
// brille quand elle charge ou tire
function sableGun(g, j, R, D, c, V) {
  const d = dirv(j.wa), n = [d[1], -d[0]], w = j.w2, L = R.head * 1.5, tip = [w[0] + d[0] * L, w[1] + d[1] * L];
  part(g, [w[0] - d[0] * 4, w[1] - d[1] * 4], tip, 6, 4.5, D.sil ? SIL_ARM : c.gun, D);  // le canon
  part(g, w, [w[0] - n[0] * 11 - d[0] * 3, w[1] - n[1] * 11 - d[1] * 3], 4.5, 4, D.sil ? SIL_ARM : c.gun, D);  // la crosse
  const hot = V.att && /spec|dsmash|grab/.test(V.mv || ''), k = hot ? 1 : 0.45 + Math.sin((D.t || 0) * 0.08) * 0.15;
  g.save(); g.globalCompositeOperation = 'lighter'; const r = hot ? 13 : 7, gr = g.createRadialGradient(tip[0], tip[1], 0, tip[0], tip[1], r);
  gr.addColorStop(0, '#ffffff'); gr.addColorStop(0.3, c.glow); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.globalAlpha = k; g.fillStyle = gr; g.beginPath(); g.arc(tip[0], tip[1], r, 0, 7); g.fill(); g.restore();
}
// Sable : la botte à réacteur (un talon épais sous le pied, une flamme bleue qui sort pendant ses coups de pied et ses sauts)
function sableBoot(g, j, n, R, D, c, V) {
  const k = j['k' + n], f = j['f' + n], d = [f[0] - k[0], f[1] - k[1]], m = Math.hypot(d[0], d[1]) || 1, u = [d[0] / m, d[1] / m];
  const heel = [f[0] - u[1] * 3 + u[0] * 4, f[1] + u[0] * 3 + u[1] * 4];
  blob(g, heel[0], heel[1], R.head * 0.28, D.sil ? SIL.dark : c.boot, D, 0);
  if (!(V.att && /air|tilt|smash|dash|spec/.test(V.mv || ''))) return;
  g.save(); g.globalCompositeOperation = 'lighter'; const L = 14 + Math.sin((D.t || 0) * 0.9 + n) * 4, e = [heel[0] + u[0] * L, heel[1] + u[1] * L];
  const gr = g.createLinearGradient(heel[0], heel[1], e[0], e[1]); gr.addColorStop(0, '#ffffff'); gr.addColorStop(0.35, c.glow); gr.addColorStop(1, 'rgba(0,0,0,0)');
  g.strokeStyle = gr; g.lineCap = 'round'; g.lineWidth = 6; g.beginPath(); g.moveTo(heel[0], heel[1]); g.lineTo(e[0], e[1]); g.stroke(); g.restore();
}
// ---------- les pièces en plus de chaque perso (dessinées derrière ou devant le corps) ----------
const ch = (V, k) => V[k] || (V[k] = {});
const lerpJ = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
// un ruban de tissu qui suit une chaîne de points, large à l'attache, fin (ou en pointe) au bout
function strip(g, pts, w0, w1, notch = 0) {
  const L = [], Rt = [], n = pts.length;
  for (let i = 0; i < n; i++) { const a = pts[Math.max(0, i - 1)], b = pts[Math.min(n - 1, i + 1)], dx = b[0] - a[0], dy = b[1] - a[1], m = Math.hypot(dx, dy) || 1, w = w0 + (w1 - w0) * i / (n - 1);
    L.push([pts[i][0] - dy / m * w, pts[i][1] + dx / m * w]); Rt.push([pts[i][0] + dy / m * w, pts[i][1] - dx / m * w]); }
  g.beginPath(); L.forEach((q, i) => i ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1]));
  if (notch) { const e = pts[n - 1], q = pts[n - 2]; g.lineTo(e[0] - (e[0] - q[0]) * notch, e[1] - (e[1] - q[1]) * notch); }
  for (let i = n - 1; i >= 0; i--) g.lineTo(Rt[i][0], Rt[i][1]); g.closePath(); g.fillStyle = SIL.dark; g.fill();
  det(g, pts.slice(0, n - 1), Math.max(1, w0 * 0.25));
}
// des plaques d'armure empilées le long d'un os (épaulière)
function plates(g, a, b, n, rx, ry, w) {
  const an = Math.atan2(b[1] - a[1], b[0] - a[0]);
  for (let i = n - 1; i >= 0; i--) { const c = lerpJ(a, b, 0.04 + i * 0.17), k = 1 - i * 0.14;
    g.save(); g.translate(c[0], c[1]); g.rotate(an); g.beginPath(); g.ellipse(0, 0, ry * k, rx * k, 0, Math.PI * 0.5, Math.PI * 1.5, true); g.closePath(); g.fillStyle = SIL.dark; g.fill();
    g.strokeStyle = SIL.det; g.lineWidth = w; g.beginPath(); g.ellipse(0, 0, ry * k * 0.82, rx * k * 0.82, 0, Math.PI * 0.55, Math.PI * 1.45, true); g.stroke(); g.restore(); }
}
const SIL_ARM = '#2c2239';  // l'armure, un ton au-dessus du noir du corps
// un gantelet : le poignet s'évase, deux bandes claires
function gauntlet(g, el, wr, r0, r1, w, fill = SIL.dark) {
  const a = lerpJ(el, wr, 0.45), an = Math.atan2(wr[1] - a[1], wr[0] - a[0]), L = Math.hypot(wr[0] - a[0], wr[1] - a[1]);
  g.save(); g.translate(a[0], a[1]); g.rotate(an); g.beginPath(); g.moveTo(0, -r0); g.lineTo(L * 1.05, -r1); g.lineTo(L * 1.05, r1); g.lineTo(0, r0); g.closePath(); g.fillStyle = fill; g.fill(); if (fill !== SIL.dark) { g.strokeStyle = SIL.det; g.lineWidth = w * 0.8; g.stroke(); }
  g.strokeStyle = SIL.det; g.lineWidth = w; g.beginPath(); g.moveTo(L * 0.35, -r0 * 1.05); g.lineTo(L * 0.35, r0 * 1.05); g.moveTo(L * 0.95, -r1 * 0.9); g.lineTo(L * 0.95, r1 * 0.9); g.stroke(); g.restore();
}
// des touffes (mousse, plumes, franges) : petites pointes qui dépassent d'un bord
function tufts(g, a, b, n, len, ang, seed, col) {
  for (let i = 0; i < n; i++) { const c = lerpJ(a, b, (i + 0.5) / n), l = len * (0.6 + hash(seed + i) * 0.6), d = rad(ang + (hash(seed + i * 3) - 0.5) * 40);
    g.beginPath(); g.moveTo(c[0] - 2.5, c[1]); g.lineTo(c[0] + Math.sin(d) * l, c[1] - Math.cos(d) * l); g.lineTo(c[0] + 2.5, c[1]); g.closePath(); g.fillStyle = SIL.dark; g.fill();
    if (col) { g.strokeStyle = col; g.lineWidth = 1.3; g.beginPath(); g.moveTo(c[0], c[1]); g.lineTo(c[0] + Math.sin(d) * l * 0.7, c[1] - Math.cos(d) * l * 0.7); g.stroke(); } }
}
// un câble qui pend entre deux points
function cable(g, a, b, sag, w) { g.strokeStyle = SIL.dark; g.lineWidth = w; g.lineCap = 'round'; g.beginPath(); g.moveTo(a[0], a[1]); g.quadraticCurveTo((a[0] + b[0]) / 2, Math.max(a[1], b[1]) + sag, b[0], b[1]); g.stroke(); }
// une dalle de pierre irrégulière, un ton au-dessus du noir, bord clair et une fissure
function slab(g, q, rx, ry, ang, seed) {
  const n = 7; g.save(); g.translate(q[0], q[1]); g.rotate(ang); g.beginPath();
  for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2, k = 0.78 + hash(seed + i * 7) * 0.32; g.lineTo(Math.cos(a) * rx * k, Math.sin(a) * ry * k); }
  g.closePath(); g.fillStyle = SIL_ARM; g.fill(); g.strokeStyle = SIL.det; g.lineWidth = 1.5; g.lineJoin = 'round'; g.stroke();
  det(g, [[-rx * 0.35, -ry * 0.5], [rx * 0.05, -ry * 0.05], [-rx * 0.1, ry * 0.45]], 1.2); g.restore();
}
// un coussin de mousse : des bosses rondes posées sur un bord, le dessus vert
function moss(g, a, b, n, r, seed, col) {
  const pts = []; for (let i = 0; i < n; i++) { const c = lerpJ(a, b, n > 1 ? i / (n - 1) : 0.5); pts.push([c[0], c[1], r * (0.7 + hash(seed + i) * 0.5)]); }
  g.fillStyle = SIL.dark; for (const [x, y, rr] of pts) { g.beginPath(); g.arc(x, y, rr, 0, 7); g.fill(); }
  g.strokeStyle = col; g.lineWidth = 2; g.lineCap = 'round'; for (const [x, y, rr] of pts) { g.beginPath(); g.arc(x, y, rr * 0.8, Math.PI * 1.15, Math.PI * 1.85); g.stroke(); }
}
// une plaque de métal aux coins coupés, un ton au-dessus du noir, bord clair
function plateR(g, q, w, h, ang, k = 0.3) {
  const x = w / 2, y = h / 2, c = Math.min(x, y) * k;
  g.save(); g.translate(q[0], q[1]); g.rotate(ang); g.beginPath();
  [[-x + c, -y], [x - c, -y], [x, -y + c], [x, y - c], [x - c, y], [-x + c, y], [-x, y - c], [-x, -y + c]].forEach((p, i) => i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]));
  g.closePath(); g.fillStyle = SIL_ARM; g.fill(); g.strokeStyle = SIL.det; g.lineWidth = 1.4; g.lineJoin = 'round'; g.stroke(); g.restore();
}
// un câble épais qui sort en boucle par l'arrière (bulge : décalage du point de contrôle)
function hose(g, a, b, bx, by, w) { g.save(); g.strokeStyle = SIL.dark; g.lineWidth = w; g.lineCap = 'round'; g.beginPath(); g.moveTo(a[0], a[1]); g.quadraticCurveTo((a[0] + b[0]) / 2 + bx, (a[1] + b[1]) / 2 + by, b[0], b[1]); g.stroke();
  g.strokeStyle = SIL.det; g.lineWidth = 1; g.setLineDash([2, 4]); g.stroke(); g.restore(); }
// un polygone dans un repère posé en q et tourné de ang (plein, bord clair)
function shapeAt(g, q, ang, pts, fill = SIL_ARM, edge = SIL.det, k = 1) {
  g.save(); g.translate(q[0], q[1]); g.rotate(ang); g.scale(k, k); g.beginPath(); pts.forEach((p, i) => i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])); g.closePath();
  g.fillStyle = fill; g.fill(); if (edge) { g.strokeStyle = edge; g.lineWidth = 1.3; g.lineJoin = 'round'; g.stroke(); } g.restore();
}
const angOf = (a, b) => Math.atan2(b[1] - a[1], b[0] - a[0]);
const headPt = (j, R, fx, fy) => { const a = rad(j.ha), c = Math.cos(a), s = Math.sin(a), x = fx * R.head, y = fy * R.head; return [j.hd[0] + x * c - y * s, j.hd[1] + x * s + y * c]; };

const EXTRA = {
  lyse: {  // poignard au côté, sacoche, bandeau de la queue de cheval
    front(g, j, R, C, D, c, V) { const h = j.hip, a = rad(j.t); g.save(); g.translate(h[0] - 6, h[1] - 4); g.rotate(a + 2.3); g.fillStyle = SIL.dark; g.beginPath(); g.moveTo(-3, 0); g.lineTo(3, 0); g.lineTo(2, R.thigh * 0.8); g.lineTo(0, R.thigh * 0.95); g.lineTo(-2, R.thigh * 0.8); g.closePath(); g.fill(); g.fillRect(-6, -2, 12, 4); g.restore();
      g.save(); g.translate(h[0] + 8, h[1] - 2); g.rotate(a); g.fillStyle = SIL.dark; g.beginPath(); g.roundRect ? g.roundRect(-5, -4, 11, 10, 3) : g.rect(-5, -4, 11, 10); g.fill(); g.strokeStyle = SIL.det; g.lineWidth = 1.2; g.beginPath(); g.moveTo(-5, 0); g.lineTo(6, 0); g.stroke(); g.restore();
      const b = headPt(j, R, -0.85, -0.55); g.fillStyle = SIL.det; g.beginPath(); g.arc(b[0], b[1], 2.4, 0, 7); g.fill(); }
  },
  gorrok: {  // dalles de pierre sur la poitrine, le ventre et l'avant-bras, mousse sur la tête et l'épaule, éclats au genou
    front(g, j, R, C, D, c, V) { const mo = c.moss, sw = R.sw, up = Math.atan2(j.sh[1] - j.hip[1], j.sh[0] - j.hip[0]) + Math.PI / 2;
      const ch2 = lerpJ(j.hip, j.sh, 0.62), bel = lerpJ(j.hip, j.sh, 0.28);
      slab(g, [ch2[0] + sw * 0.45, ch2[1]], sw * 0.62, sw * 0.5, up + 0.2, 11);
      slab(g, [bel[0] + sw * 0.4, bel[1]], sw * 0.5, sw * 0.4, up - 0.15, 23);
      const fa = lerpJ(j.e2, j.w2, 0.4); slab(g, fa, sw * 0.42, sw * 0.3, Math.atan2(j.w2[1] - j.e2[1], j.w2[0] - j.e2[0]), 31);
      slab(g, j.k2, sw * 0.34, sw * 0.3, rad(j.sa2 || 0), 47);
      moss(g, headPt(j, R, -0.85, -0.95), headPt(j, R, 0.35, -1.12), 5, R.head * 0.2, 3, mo);
      moss(g, [j.sh[0] - sw * 0.55, j.sh[1] - sw * 0.35], [j.sh[0] + sw * 0.25, j.sh[1] - sw * 0.45], 4, sw * 0.16, 9, mo);
      for (const [a, b] of [[j.k2, j.f2]]) { const m = lerpJ(a, b, 0.45), an = Math.atan2(b[1] - a[1], b[0] - a[0]) - Math.PI / 2; g.beginPath(); g.moveTo(m[0] - 6, m[1]); g.lineTo(m[0] + Math.cos(an) * 14, m[1] + Math.sin(an) * 14 - 3); g.lineTo(m[0] + 7, m[1] + 3); g.closePath(); g.fillStyle = SIL.dark; g.fill(); } }
  },
  astra: {  // un croissant de lune derrière la tête, col haut en deux plaques, mantelet d'épaule en pointes d'étoile, breloques à la ceinture
    // une longue étole qui part des épaules et flotte derrière elle
    back(g, j, R, C, D, c, V) { const w = V.wind || [0, 0], s0 = [j.sh[0] - 5, j.sh[1] + 3];
      strip(g, clothStep(ch(V, 'stole'), s0[0], s0[1], 7, R.torso * 0.24, 0.5, [w[0] - 0.25, w[1] + 0.05]), 7, 2.5, 0.6); },
    // un collier doré et sa pierre, un liseré d'or sur l'épaule, la ceinture nouée dont les deux pans pendent
    front(g, j, R, C, D, c, V) { const n = lerpJ(j.sh, j.hd, 0.1), t = rad(j.t), w = V.wind || [0, 0];
      g.save(); g.translate(n[0], n[1]); g.rotate(t); g.strokeStyle = c.trim; g.lineWidth = 1.5; g.beginPath(); g.arc(1, -2, 8, 0.35, Math.PI - 0.35); g.stroke(); g.fillStyle = c.gem; g.beginPath(); g.arc(1, 6, 2.4, 0, 7); g.fill(); g.restore();
      const ua = angOf(j.sh, j.e2) - Math.PI / 2, sq = [j.sh[0] + 1, j.sh[1] + 1], ra = t * 0.4 + ua * 0.6;
      g.save(); g.translate(sq[0], sq[1]); g.rotate(ra); g.strokeStyle = c.trim; g.lineWidth = 1.5; g.beginPath(); g.ellipse(0, 2, 12, 9, 0, Math.PI * 0.15, Math.PI * 0.85); g.stroke(); g.restore();
      const k = lerpJ(j.hip, j.sh, 0.2), kq = [k[0] + R.sw * 0.5, k[1]];
      for (const [nm, dx, ln] of [['sash', 0, 6], ['sash2', 3, 5]]) strip(g, clothStep(ch(V, nm), kq[0] + dx, kq[1] + 2, ln, R.thigh * 0.17, 0.8, [w[0] * 0.5, 0.3]), 3, 1.2, 0.6);
      g.fillStyle = SIL.dark; g.beginPath(); g.arc(kq[0], kq[1], 3.8, 0, 7); g.fill(); g.strokeStyle = c.trim; g.lineWidth = 1.2; g.stroke();
      // smash haut : le rayon de lumière montre exactement la colonne qui frappe (90 px devant, du sol à 290 px de haut, 64 px de large) ;
      // un mince trait pendant la charge, plein de 18 à 29, il pâlit de 30 à 35
      if (V.mv === 'usmash' && V.af >= 8 && V.af <= 38) { const f = V.af, x = 90, top = -292, on = f >= 18 && f <= 35, k = f < 18 ? 0.25 + (f - 8) * 0.03 : f <= 29 ? 1 : f <= 35 ? 1 - (f - 29) * 0.1 : (38 - f) * 0.12;
        const hw = on ? 32 * (f <= 29 ? 1 : 0.85) : 3 + (f < 18 ? (f - 8) * 0.25 : 0), fl = 1 + Math.sin(f * 1.7) * 0.06;
        g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = Math.max(0, Math.min(1, k));
        const gr = g.createLinearGradient(x - hw * 1.6, 0, x + hw * 1.6, 0); gr.addColorStop(0, c.glow + '00'); gr.addColorStop(0.3, c.glow + '88'); gr.addColorStop(0.5, '#ffffffee'); gr.addColorStop(0.7, c.glow + '88'); gr.addColorStop(1, c.glow + '00');
        g.fillStyle = gr; g.fillRect(x - hw * 1.6 * fl, top, hw * 3.2 * fl, -top);
        if (on) { g.fillStyle = '#ffffff'; g.globalAlpha *= 0.85; g.fillRect(x - hw * 0.22, top, hw * 0.44, -top);  // le cœur blanc du rayon
          g.globalAlpha = Math.max(0, k) * 0.7; g.fillStyle = c.glow; g.beginPath(); g.ellipse(x, 0, hw * 1.7, 7, 0, 0, 7); g.fill(); }  // la tache au sol
        g.restore(); } }
  },
  volt: {  // deux antennes, une batterie dans le dos d'où sortent des câbles en boucle, plaques de métal sur l'épaule et le tibia
    back(g, j, R, C, D, c, V) { const sw = R.sw, up = Math.atan2(j.sh[1] - j.hip[1], j.sh[0] - j.hip[0]) + Math.PI / 2, ux = Math.cos(up), uy = Math.sin(up);
      const pk = lerpJ(j.hip, j.sh, 0.62), bp = [pk[0] - ux * sw * 1.15, pk[1] - uy * sw * 1.15], th = Math.hypot(j.sh[0] - j.hip[0], j.sh[1] - j.hip[1]);
      const top = [bp[0] + uy * th * 0.25, bp[1] - ux * th * 0.25], bot = [bp[0] - uy * th * 0.25, bp[1] + ux * th * 0.25];
      hose(g, top, headPt(j, R, -0.85, 0.35), -14, -6, 4.5);  // de la batterie à l'arrière du casque
      hose(g, bot, lerpJ(j.hip, j.k1, 0.25), -12, 6, 4);      // de la batterie à la hanche
      plateR(g, bp, sw * 0.95, th * 0.62, up, 0.35);
      { const k = 1 - Math.min(1, (V.fuel || 0) / 143), hh = th * 0.46, a = [bp[0] - uy * hh * 0.5, bp[1] + ux * hh * 0.5], z = [a[0] + uy * hh * k, a[1] - ux * hh * k];
        if (k > 0.01) { g.save(); g.globalCompositeOperation = 'lighter'; g.strokeStyle = k < 0.25 ? '#ff4a3a' : c.visor; g.lineWidth = 4; g.lineCap = 'round'; g.globalAlpha = 0.85; g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(z[0], z[1]); g.stroke(); g.restore(); } }
      det(g, [[bp[0] - sw * 0.2, bp[1] - th * 0.12], [bp[0] - sw * 0.2, bp[1] + th * 0.12]], 1.2); det(g, [[bp[0] + sw * 0.05, bp[1] - th * 0.12], [bp[0] + sw * 0.05, bp[1] + th * 0.12]], 1.2);
      g.save(); g.globalCompositeOperation = 'lighter'; g.fillStyle = c.visor; g.shadowColor = c.visor; g.shadowBlur = 8; g.globalAlpha = 0.6 + Math.sin((D.t || 0) * 0.12) * 0.35; g.beginPath(); g.arc(top[0], top[1] + 5, 2.6, 0, 7); g.fill(); g.restore(); },
    front(g, j, R, C, D, c, V) { for (const [fx, ln, an] of [[-0.4, 1.0, -28], [0.15, 0.7, 18]]) { const b = headPt(j, R, fx, -0.95), a = rad(j.ha + an), e = [b[0] + Math.sin(a) * R.head * ln, b[1] - Math.cos(a) * R.head * ln];
        g.strokeStyle = SIL.dark; g.lineWidth = 2.6; g.beginPath(); g.moveTo(b[0], b[1]); g.lineTo(e[0], e[1]); g.stroke(); g.fillStyle = SIL.dark; g.beginPath(); g.arc(e[0], e[1], 3.2, 0, 7); g.fill(); }
      const ea = headPt(j, R, -0.45, 0.1); plateR(g, ea, R.head * 0.5, R.head * 0.62, rad(j.ha), 0.4);  // l'oreillette du casque
      const sh = [j.sh[0] + 1, j.sh[1] + 2], ua = Math.atan2(j.e2[1] - j.sh[1], j.e2[0] - j.sh[0]); plateR(g, sh, R.sw * 1.0, R.sw * 0.75, ua - Math.PI / 2, 0.35);
      const sn = lerpJ(j.k2, j.f2, 0.42); plateR(g, sn, R.sw * 0.42, Math.hypot(j.f2[0] - j.k2[0], j.f2[1] - j.k2[1]) * 0.55, Math.atan2(j.f2[1] - j.k2[1], j.f2[0] - j.k2[0]) - Math.PI / 2, 0.3); }
  },
  brasa: {  // bandeau dont les deux pans flottent, nœud de ceinture, bandes de cuir au poing et au tibia, collier de grains
    back(g, j, R, C, D, c, V) { const b = headPt(j, R, -0.92, -0.62); strip(g, clothStep(ch(V, 'band'), b[0], b[1], 6, R.head * 0.42, 0.5, V.wind), 3.5, 1.5, 0.6); strip(g, clothStep(ch(V, 'band2'), b[0], b[1] + 3, 5, R.head * 0.4, 0.6, V.wind), 3, 1.2); },
    front(g, j, R, C, D, c, V) { const a = headPt(j, R, -0.95, -0.62), b = headPt(j, R, 0.9, -0.7); det(g, [a, b], 2.6, '#c0442c');
      // le nœud de la ceinture et son pan qui pend
      const t = rad(j.t), kn = lerpJ(j.hip, j.sh, 0.08), kq = [kn[0] + R.sw * 0.75, kn[1]];
      g.fillStyle = SIL.dark; g.beginPath(); g.arc(kq[0], kq[1], 4.5, 0, 7); g.fill();
      strip(g, clothStep(ch(V, 'knot'), kq[0], kq[1] + 2, 4, R.thigh * 0.18, 0.8, [(V.wind || [0, 0])[0] * 0.5, 0.3]), 3.5, 1.5, 0.6);
      gauntlet(g, j.e2, j.w2, 6, 9, 1.5, SIL_ARM);  // le cuir enroulé au poing
      const sn = lerpJ(j.k2, j.f2, 0.45); plateR(g, sn, R.sw * 0.36, Math.hypot(j.f2[0] - j.k2[0], j.f2[1] - j.k2[1]) * 0.5, angOf(j.k2, j.f2) - Math.PI / 2, 0.45);
      // le collier : des grains autour du cou qui tombent sur la poitrine
      const n0 = lerpJ(j.sh, j.hd, 0.12); for (let i = 0; i < 7; i++) { const u = i / 6, q = [n0[0] - 10 + u * 22, n0[1] + 2 + Math.sin(u * Math.PI) * 13]; g.fillStyle = SIL.dark; g.beginPath(); g.arc(q[0], q[1], i === 3 ? 3.6 : 2.4, 0, 7); g.fill(); g.strokeStyle = i === 3 ? c.flame : SIL.det; g.lineWidth = 1; g.stroke(); } }
  },
  morgane: {  // col du manteau relevé, épaulette dorée à franges, bandoulière et boucle, pistolet à la hanche
    back(g, j, R, C, D, c, V) { const n = lerpJ(j.sh, j.hd, 0.3), t = rad(j.t);
      shapeAt(g, n, t, [[-6, 6], [-17, -20], [-3, -8], [2, -22], [6, 4]], SIL.dark, null); },
    front(g, j, R, C, D, c, V) { const t = rad(j.t), ua = angOf(j.sh, j.e2) - Math.PI / 2, sq = [j.sh[0] + 1, j.sh[1] - 3], r = t * 0.6 + ua * 0.4;
      // les franges d'abord (sous l'épaulette), elles balancent un peu
      g.save(); g.translate(sq[0], sq[1]); g.rotate(r); g.scale(0.72, 0.72); for (let i = 0; i < 7; i++) { const x = -14 + i * 4.6, sw = Math.sin((D.t || 0) * 0.1 + i) * 1.5; g.strokeStyle = SIL.dark; g.lineWidth = 2; g.lineCap = 'round'; g.beginPath(); g.moveTo(x, 4); g.lineTo(x + sw, 17); g.stroke(); g.fillStyle = c.trim; g.beginPath(); g.arc(x + sw, 17.5, 1.3, 0, 7); g.fill(); }
      g.beginPath(); g.ellipse(0, 0, 18, 8, 0, Math.PI, 0); g.lineTo(18, 4); g.lineTo(-18, 4); g.closePath(); g.fillStyle = SIL_ARM; g.fill(); g.strokeStyle = c.trim; g.lineWidth = 1.5; g.stroke(); g.restore();
      // la bandoulière, de l'épaule à la hanche, et sa boucle
      const b0 = [j.sh[0] - R.sw * 0.3, j.sh[1] + 3], b1 = lerpJ(j.hip, [j.hip[0] + R.sw * 0.7, j.hip[1]], 1); det(g, [b0, lerpJ(b0, b1, 0.5), b1], 2.2, SIL.det);
      const bk = lerpJ(j.hip, j.sh, 0.12); plateR(g, [bk[0] + R.sw * 0.4, bk[1]], 9, 8, t, 0.3); det(g, [[bk[0] + R.sw * 0.4 - 2, bk[1] - 2], [bk[0] + R.sw * 0.4 + 2, bk[1] + 2]], 1.4, c.trim);
      // le pistolet glissé à la ceinture : la crosse dépasse vers l'arrière
      const pq = lerpJ(j.hip, j.sh, 0.05); shapeAt(g, [pq[0] - R.sw * 0.7, pq[1] - 2], t, [[8, -4], [-6, -5], [-12, -3], [-22, 12], [-17, 16], [-7, 4], [8, 4]], SIL_ARM, SIL.det); }
  },
  nyx: {  // ailes de dragon, châle déchiré qui flotte, col en pointes (des écailles), lune pendue à la ceinture
    back(g, j, R, C, D, c, V) {
      // deux petites ailes de dragon qui partent des épaules et battent doucement : un os qui monte en arrière, une membrane festonnée
      const fl = Math.sin((D.t || 0) * 0.09) * 0.18, wb = [j.sh[0] - R.sw * 0.5, j.sh[1] + 6];
      for (const [k, sc] of [[0.35, 0.85], [0, 1]]) { const a = rad(j.t) - 0.8 - fl - k, L = R.torso * 1.6 * sc, tip = [wb[0] + Math.sin(a) * L, wb[1] - Math.cos(a) * L], el = lerpP(wb, tip, 0.45);
        const m1 = [wb[0] - L * 0.55, wb[1] + L * 0.25], m2 = [wb[0] - L * 0.25, wb[1] + L * 0.42];
        g.beginPath(); g.moveTo(wb[0], wb[1]); g.lineTo(el[0], el[1] - 4); g.lineTo(tip[0], tip[1]); g.quadraticCurveTo(lerpP(tip, m1, 0.5)[0] + 6, lerpP(tip, m1, 0.5)[1] - 2, m1[0], m1[1]); g.quadraticCurveTo(lerpP(m1, m2, 0.5)[0] + 4, lerpP(m1, m2, 0.5)[1] - 8, m2[0], m2[1]); g.quadraticCurveTo(wb[0] - 4, wb[1] + 10, wb[0], wb[1]); g.closePath();
        g.fillStyle = k ? '#0c0714' : SIL.dark; g.fill(); g.save(); g.globalCompositeOperation = 'lighter'; g.strokeStyle = c.glow; g.globalAlpha = k ? 0.3 : 0.55; g.lineWidth = 1.4; g.beginPath(); g.moveTo(wb[0], wb[1]); g.lineTo(el[0], el[1] - 4); g.lineTo(tip[0], tip[1]); g.stroke(); g.restore(); }
      const w = V.wind || [0, 0], s0 = [j.sh[0] - 6, j.sh[1] + 2];
      strip(g, clothStep(ch(V, 'shawl'), s0[0], s0[1], 6, R.torso * 0.2, 0.55, [w[0] - 0.2, w[1] + 0.1]), 8, 2, 0.8);
      strip(g, clothStep(ch(V, 'shawl2'), s0[0] + 4, s0[1] + 6, 5, R.torso * 0.17, 0.65, [w[0] - 0.15, w[1] + 0.2]), 6, 1.5, 0.8); },
    front(g, j, R, C, D, c, V) { const n = lerpJ(j.sh, j.hd, 0.2), t = rad(j.t);
      shapeAt(g, n, t, [[-13, 6], [-17, -10], [-8, -2], [-5, -14], [1, -3], [6, -13], [8, -1], [16, -8], [13, 6]], SIL_ARM, c.glow, 0.75);
      // la lune pendue à la ceinture, qui balance
      const bl = lerpJ(j.hip, j.sh, 0.12), sw = Math.sin((D.t || 0) * 0.07) * 0.25, e = [bl[0] + R.sw * 0.3 + Math.sin(sw) * 14, bl[1] + Math.cos(sw) * 14];
      g.strokeStyle = SIL.dark; g.lineWidth = 1.5; g.beginPath(); g.moveTo(bl[0] + R.sw * 0.3, bl[1]); g.lineTo(e[0], e[1]); g.stroke();
      g.save(); g.translate(e[0], e[1] + 4); g.beginPath(); g.arc(0, 0, 5.5, 0, 7); g.arc(2.5, -1.5, 4.5, 7, 0, true); g.fillStyle = SIL.dark; g.fill(); g.globalCompositeOperation = 'lighter'; g.strokeStyle = c.glow; g.lineWidth = 1.2; g.beginPath(); g.arc(0, 0, 5.5, Math.PI * 0.4, Math.PI * 1.4); g.stroke(); g.restore(); }
  },
  pip: {  // plumes de la queue, sac à dos d'aviateur avec sa couverture roulée, aigrette, boucle de sangle, plumes au poignet
    back(g, j, R, C, D, c, V) { const h = j.hip; for (let i = 0; i < 3; i++) { const a = rad(-62 - i * 16 + Math.sin((D.t || 0) * 0.1 + i) * 6), L = R.torso * (1.05 - i * 0.15), e = [h[0] + Math.sin(a) * L, h[1] - Math.cos(a) * L], m = lerpJ(h, e, 0.5), nx = -(e[1] - h[1]) / L, ny = (e[0] - h[0]) / L;
        g.beginPath(); g.moveTo(h[0], h[1]); g.quadraticCurveTo(m[0] + nx * 6, m[1] + ny * 6, e[0], e[1]); g.quadraticCurveTo(m[0] - nx * 6, m[1] - ny * 6, h[0], h[1]); g.fillStyle = SIL.dark; g.fill(); det(g, [h, lerpJ(h, e, 0.85)], 1.1); }
      const sw = R.sw, up = angOf(j.hip, j.sh) + Math.PI / 2, ux = Math.cos(up), uy = Math.sin(up), pk = lerpJ(j.hip, j.sh, 0.6), bp = [pk[0] - ux * sw * 1.2, pk[1] - uy * sw * 1.2], th = Math.hypot(j.sh[0] - j.hip[0], j.sh[1] - j.hip[1]);
      plateR(g, bp, sw * 0.9, th * 0.55, up, 0.5);
      const top = [bp[0] + uy * th * 0.3, bp[1] - ux * th * 0.3]; g.save(); g.translate(top[0], top[1]); g.rotate(up); g.beginPath(); g.ellipse(0, 0, sw * 0.62, 6.5, 0, 0, 7); g.fillStyle = SIL_ARM; g.fill(); g.strokeStyle = SIL.det; g.lineWidth = 1.2; g.stroke();
      g.beginPath(); g.moveTo(-sw * 0.2, -6); g.lineTo(-sw * 0.2, 6); g.moveTo(sw * 0.25, -6); g.lineTo(sw * 0.25, 6); g.stroke(); g.restore();
      det(g, [[bp[0] - uy * th * 0.05 - ux * 3, bp[1] + ux * th * 0.05 - uy * 3], [bp[0] - uy * th * 0.05 + ux * 6, bp[1] + ux * th * 0.05 + uy * 6]], 1.3); },
    front(g, j, R, C, D, c, V) { tufts(g, headPt(j, R, -0.6, -0.95), headPt(j, R, 0.15, -1.0), 4, 15, -28, 5);
      const ch0 = lerpJ(j.hip, j.sh, 0.55); plateR(g, [ch0[0] + R.sw * 0.2, ch0[1]], 8, 8, rad(j.t) + 0.6, 0.25);
      tufts(g, lerpJ(j.e2, j.w2, 0.35), lerpJ(j.e2, j.w2, 0.8), 3, 11, (angOf(j.e2, j.w2) * 180 / Math.PI) - 90 + 180, 13); }
  },

};
for (const id in EXTRA) { const E = EXTRA[id], d0 = SKINS[id].draw;
  SKINS[id].draw = function (g, j, R, C, D, c, V) { if (D.sil && E.back) E.back(g, j, R, C, D, c, V); d0.call(this, g, j, R, C, D, c, V); if (D.sil && E.front) E.front(g, j, R, C, D, c, V); }; }
