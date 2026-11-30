// Ophis, la dresseuse de vipères : mince, un capuchon évasé en cobra (deux ocelles qui brillent), un masque à la pointe de crocs, une
// longue écharpe nouée à la taille qui traîne derrière elle comme une queue. Une vipère s'enroule autour de son bras de devant, la tête
// au poing : quand un coup la lance (V.reach), son cou s'allonge en ondulant jusqu'à la gueule ouverte. Dans l'autre main, un croc blanc.
SKINS.ophis = { pals: [
    { mark: '#8aff4a', eye: '#d8ff6a' },  // venin
    { mark: '#ffb43a', eye: '#ffe08a' },  // ambre
    { mark: '#4ad8ff', eye: '#b8f4ff' },  // lagon
    { mark: '#ff4a6a', eye: '#ffb0c0' },  // corail
    { mark: '#c08aff', eye: '#ead8ff' },  // orchidée
    { mark: '#f4f4f4', eye: '#ffffff' } ],  // os
  draw(g, j, R, C, D, c, V) {
    const t = D.t || 0, h = R.head, sw = R.sw, w = V.wind || [-0.3, 0];
    const glow = (fn, blur = 8, al = 0.85) => { g.save(); g.globalCompositeOperation = 'lighter'; g.fillStyle = g.strokeStyle = c.mark; g.shadowColor = c.mark; g.shadowBlur = blur; g.globalAlpha = al; g.lineCap = 'round'; fn(); g.restore(); };
    const flow = (k, p, n, seg, gr) => clothStep(ch(V, k), p[0], p[1], n, seg, gr, [w[0] * 1.4 - 0.15 + Math.sin(t * 0.06 + n) * 0.2, w[1] - 0.1 + Math.sin(t * 0.09 + n) * 0.1]).map(q => [q[0], q[1]]);
    // l'écharpe de la taille : longue, elle traîne derrière et ondule comme une queue ; quelques taches de venin dessus
    const hb = lerpJ(j.hip, j.sh, 0.12), tl = V.mv === 'bair' && V.af >= 5 && V.af <= 18 ? Math.sin(Math.min(1, (V.af - 5) / 13) * Math.PI) : 0;
    // le coup de queue (bair) : l'écharpe se raidit en une longue queue de serpent qui balaie derrière elle
    const sash = tl > 0 ? Array.from({ length: 9 }, (_, i) => { const u = i / 8, L = 160 * tl * u; return [hb[0] - sw * 0.3 - L, hb[1] + Math.sin(u * 5 + t * 0.5) * 6 * u + u * u * 14 * (1 - tl)]; })
      : flow('sash', [hb[0] - sw * 0.3, hb[1]], 8, R.thigh * 0.34, 0.8);
    strip(g, sash, sw * 0.42, sw * 0.1, 0.5);
    glow(() => { for (const i of [2, 4, 6]) { const p = sash[i]; g.globalAlpha = 0.5 + Math.sin(t * 0.08 + i) * 0.25; g.beginPath(); g.arc(p[0], p[1], 2.2, 0, 7); g.fill(); } }, 6);
    // le bras de derrière et son croc (une dague blanche et courbe)
    arm(g, j, 1, R, D, { upR: 0.2, foreR: 0.18, handR: 0.24 });
    { const w1 = j.w1, d = dirv(j.fa1), n = [d[1], -d[0]], L = R.fa * 0.75, tip = [w1[0] + d[0] * L + n[0] * L * 0.25, w1[1] + d[1] * L + n[1] * L * 0.25], m = [w1[0] + d[0] * L * 0.5 + n[0] * L * 0.2, w1[1] + d[1] * L * 0.5 + n[1] * L * 0.2];
      g.fillStyle = D.sil ? SIL_ARM : '#e8e4d8'; g.strokeStyle = SIL.dark; g.lineWidth = 1.4; g.beginPath(); g.moveTo(w1[0] - n[0] * 3.5, w1[1] - n[1] * 3.5); g.quadraticCurveTo(m[0] - n[0] * 2, m[1] - n[1] * 2, tip[0], tip[1]); g.quadraticCurveTo(m[0] + n[0] * 5, m[1] + n[1] * 5, w1[0] + n[0] * 3.5, w1[1] + n[1] * 3.5); g.closePath(); g.fill(); g.stroke();
      if (D.sil) edgeGlow(g, '#f4f0e4', () => { g.moveTo(m[0] - n[0] * 2, m[1] - n[1] * 2); g.lineTo(tip[0], tip[1]); }, 1.2); }
    leg(g, j, 1, R, D, { thighR: 0.23, shinR: 0.19, foot: 0.4 });
    const P = torsoShape(g, j, R, '#555555', D, { hip: 0.74, waist: 0.6, chest: 0.9, front: 0.96 });
    // les écailles du justaucorps (chevrons qui descendent vers la taille) et la ceinture nouée
    for (const k of [0.36, 0.52, 0.68]) det(g, [P(k + 0.04, -sw * 0.5), P(k, 0), P(k + 0.04, sw * 0.5)], 1.1);
    det(g, [P(0.16, -sw * 0.64), P(0.18, sw * 0.64)], 1.6);
    leg(g, j, 2, R, D, { thighR: 0.23, shinR: 0.19, foot: 0.4, cuff: '#555555' });
    // le capuchon de cobra, évasé derrière la tête, ses deux ocelles qui brillent
    const nk = lerpJ(j.sh, j.hd, 0.5);
    at(g, nk, j.ha, () => { g.fillStyle = SIL.dark; g.beginPath(); g.moveTo(-h * 0.1, h * 0.9); g.quadraticCurveTo(-h * 1.75, h * 0.3, -h * 1.2, -h * 1.5); g.quadraticCurveTo(-h * 0.5, -h * 2.2, h * 0.5, -h * 1.7); g.quadraticCurveTo(h * 0.4, -h * 0.4, h * 0.6, h * 0.8); g.closePath(); g.fill();
      det(g, [[-h * 1.2, -h * 1.3], [-h * 0.95, h * 0.2]], 1.1); det(g, [[-h * 0.6, -h * 1.8], [-h * 0.4, h * 0.4]], 1.1);
      glow(() => { for (const [x, y] of [[-h * 1.0, -h * 0.6], [-h * 0.3, -h * 1.2]]) { g.lineWidth = 1.6; g.beginPath(); g.arc(x, y, h * 0.2, 0, 7); g.stroke(); g.beginPath(); g.arc(x, y, h * 0.07, 0, 7); g.fill(); } }, 8, 0.75); });
    neck(g, j, R, D, '#555555');
    // la tête sous le capuchon : un masque qui finit en deux crocs sous le menton, l'œil fendu qui brille
    at(g, j.hd, j.ha, () => {
      g.fillStyle = SIL.dark; g.beginPath(); g.arc(0, 0, h * 0.92, 0, 7); g.fill();
      poly(g, [[-h * 0.3, -h * 1.05], [h * 0.7, -h * 0.85], [h * 1.15, -h * 0.2], [h * 1.0, h * 0.35], [h * 0.75, h * 0.95], [h * 0.55, h * 0.45], [h * 0.35, h * 1.0], [h * 0.15, h * 0.5], [-h * 0.4, h * 0.6]], '#555555', D);
      det(g, [[-h * 0.35, -h * 1.0], [h * 0.75, -h * 0.82], [h * 1.12, -h * 0.25]], 1.6);  // le bord du capuchon sur le front
      eye(g, h * 0.62, -h * 0.18, h * 0.2, c.eye, D, { glow: 1, lid: 1 });
    });
    arm(g, j, 2, R, D, { upR: 0.21, foreR: 0.19, handR: 0.26 });
    ophisViper(g, j, R, D, c, V, t, glow);
    if (V.mv === 'uspec' && V.af >= 5 && V.af <= 58) ophisRotor(g, j, R, D, c, V, t, glow);
  } };
// la toupie de vipères (up B) : trois vipères qui partent des mains levées et tournent comme les pales d'une hélice, vues de côté
// (la pale qui passe derrière est plus fine et plus sombre) ; elles s'ouvrent au départ et se replient à la fin
function ophisRotor(g, j, R, D, c, V, t, glow) {
  const o = [(j.w1[0] + j.w2[0]) / 2, Math.min(j.w1[1], j.w2[1]) - 6], op = Math.min(1, (V.af - 5) / 5) * Math.min(1, (58 - V.af) / 6), L = R.fa * 3.4 * op, sp = V.af * 0.55, thick = R.fa * 0.15;
  const blades = [0, 1, 2].map(i => { const a = sp + i * Math.PI * 2 / 3; return { a, z: Math.sin(a) }; }).sort((p, q) => p.z - q.z);  // derrière d'abord
  for (const { a, z } of blades) { const pts = [], N = 8, cx = Math.cos(a);
    for (let k = 0; k <= N; k++) { const u = k / N, wv = Math.sin(u * Math.PI * 2 - t * 0.6) * 5 * u; pts.push([o[0] + cx * L * u, o[1] - z * L * 0.22 * u + wv - u * u * 8]); }
    g.save(); if (z < 0) g.globalAlpha = 0.6; strip(g, pts, thick * (z < 0 ? 0.8 : 1.1), thick * 0.7); g.restore();
    const hd = pts[N], d = Math.atan2(hd[1] - pts[N - 1][1], hd[0] - pts[N - 1][0]);  // la tête, gueule ouverte, qui mord dans le vide
    g.save(); g.translate(hd[0], hd[1]); g.rotate(d); g.fillStyle = SIL.dark; const Lh = R.fa * 0.42, W = R.fa * 0.2;
    g.beginPath(); g.moveTo(-Lh * 0.4, -W * 0.5); g.lineTo(Lh * 0.6, -W * 0.7); g.lineTo(Lh * 0.1, 0); g.lineTo(Lh * 0.6, W * 0.7); g.lineTo(-Lh * 0.4, W * 0.5); g.closePath(); g.fill();
    if (z >= 0) glow(() => { g.beginPath(); g.arc(Lh * 0.05, -W * 0.35, 1.8, 0, 7); g.fill(); }, 6, 0.95); g.restore(); }
  // le souffle de l'hélice : deux arcs lumineux qui tournent
  glow(() => { g.lineWidth = 1.4; g.globalAlpha = 0.35 * op; for (const k of [0.75, 1]) { g.beginPath(); g.ellipse(o[0], o[1], L * k, L * 0.22 * k, 0, sp % (Math.PI * 2), sp % (Math.PI * 2) + 2.2); g.stroke(); } }, 6);
}
// la vipère : enroulée en spirale sur le bras de devant (de l'épaule au poignet), la tête au poing qui regarde devant ; lancée, son cou
// s'allonge en S jusqu'à la gueule ouverte, crocs dehors
function ophisViper(g, j, R, D, c, V, t, glow) {
  const sh = j.sh, el = j.e2, wr = j.w2, rch = V.reach || 0, d = dirv(j.wa), n = [d[1], -d[0]], thick = R.fa * 0.11;
  const tube = (pts, w0, w1) => { strip(g, pts, w0, w1); };
  // les tours autour du bras : une suite de petits arcs de part et d'autre de l'os
  const coil = [], N = 14;
  for (let i = 0; i <= N; i++) { const u = i / N, a = u < 0.5 ? lerpJ(sh, el, u * 2) : lerpJ(el, wr, u * 2 - 1), b = u < 0.5 ? angOf(sh, el) : angOf(el, wr), s = Math.sin(u * Math.PI * 5) * R.fa * 0.16;
    coil.push([a[0] - Math.sin(b) * s, a[1] + Math.cos(b) * s]); }
  tube(coil, thick * 1.1, thick);
  // le cou lancé : de la main jusqu'à la gueule, en S qui se tend avec la portée
  const head = [wr[0] + d[0] * (rch + R.fa * 0.28), wr[1] + d[1] * (rch + R.fa * 0.28)];
  if (rch > 2) { const pts = [], M = Math.max(4, Math.round(rch / 14)), amp = Math.min(14, rch * 0.12) * (1 - Math.min(1, rch / 170) * 0.5);
    for (let i = 0; i <= M; i++) { const u = i / M, s = Math.sin(u * Math.PI * 2 + t * 0.4) * amp * Math.sin(u * Math.PI); pts.push([wr[0] + d[0] * rch * u + n[0] * s, wr[1] + d[1] * rch * u + n[1] * s]); }
    tube(pts, thick, thick * 1.15);
    glow(() => { g.globalAlpha = 0.5; for (let i = 1; i < pts.length - 1; i += 2) { g.beginPath(); g.arc(pts[i][0], pts[i][1], 1.6, 0, 7); g.fill(); } }, 5); }
  // la tête : en losange, la gueule s'ouvre quand elle mord
  const ang = Math.atan2(d[1], d[0]), open = rch > 2 ? Math.min(1, rch / 60) : (t % 140 < 10 ? 0.25 : 0), L = R.fa * 0.36, W = R.fa * 0.17;
  g.save(); g.translate(head[0], head[1]); g.rotate(ang);
  g.fillStyle = SIL.dark;
  g.save(); g.rotate(-open * 0.5); g.beginPath(); g.moveTo(-L * 0.6, -W * 0.2); g.quadraticCurveTo(-L * 0.1, -W * 1.3, L * 0.55, -W * 0.25); g.lineTo(L * 0.6, 0); g.lineTo(-L * 0.6, W * 0.3); g.closePath(); g.fill();
  if (open > 0.2) { g.fillStyle = D.sil ? '#e8e4d8' : '#ffffff'; g.beginPath(); g.moveTo(L * 0.38, -W * 0.05); g.lineTo(L * 0.3, W * 0.45); g.lineTo(L * 0.22, -W * 0.05); g.fill(); g.fillStyle = SIL.dark; }
  g.restore();
  g.save(); g.rotate(open * 0.5); g.beginPath(); g.moveTo(-L * 0.6, W * 0.3); g.lineTo(L * 0.5, W * 0.05); g.quadraticCurveTo(L * 0.1, W * 0.9, -L * 0.6, W * 0.5); g.closePath(); g.fill();
  if (open > 0.2) { g.fillStyle = D.sil ? '#e8e4d8' : '#ffffff'; g.beginPath(); g.moveTo(L * 0.34, W * 0.05); g.lineTo(L * 0.27, -W * 0.38); g.lineTo(L * 0.2, W * 0.05); g.fill(); }
  g.restore();
  glow(() => { g.beginPath(); g.ellipse(L * 0.05, -W * 0.45 - open * 3, 2.4, 1.3, 0, 0, 7); g.fill(); }, 6, 0.95);  // son œil
  g.restore();
}
