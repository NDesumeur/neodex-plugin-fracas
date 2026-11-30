// Ysolde, archère des cimes : une capuche rabattue sur les épaules, une longue tresse qui vole derrière elle, un carquois plein de
// flèches dans le dos, une courte cape, des jambières et des bottes souples. L'arc a des branches en lames : la corde se tend
// jusqu'à sa joue quand elle tire.
SKINS.ysolde = { pals: [
    { acc: '#9adf6a', str: '#f4f0d8' },  // forêt
    { acc: '#6ac8ff', str: '#e8f6ff' },  // glacier
    { acc: '#ffb04a', str: '#fff0d0' },  // automne
    { acc: '#ff6a8a', str: '#ffe0e8' },  // églantine
    { acc: '#c49aff', str: '#f0e8ff' },  // crépuscule
    { acc: '#f4f4f4', str: '#ffffff' } ],  // neige
  draw(g, j, R, C, D, c, V) {
    const t = D.t || 0, h = R.head, sw = R.sw, w = V.wind || [-0.3, 0];
    const flow = (k, p, n, seg, gr) => clothStep(ch(V, k), p[0], p[1], n, seg, gr, [w[0] * 1.4 - 0.15 + Math.sin(t * 0.06 + n) * 0.2, w[1] - 0.1 + Math.sin(t * 0.09 + n) * 0.1]).map(q => [q[0], q[1]]);
    // la tresse : part de la nuque et vole derrière elle, un petit anneau au bout
    const nape = headPt(j, R, -0.6, -0.2), br = flow('braid', nape, 9, h * 0.38, 0.75);
    strip(g, br, h * 0.26, 0.7); for (let i = 1; i < br.length - 1; i += 2) det(g, [br[i], br[i + 1]], 1);
    { const e = br[br.length - 1]; g.save(); g.globalCompositeOperation = 'lighter'; g.fillStyle = c.acc; g.globalAlpha = 0.85; g.beginPath(); g.arc(e[0], e[1], 2.6, 0, 7); g.fill(); g.restore(); }
    // le carquois dans le dos, en biais, les empennages qui dépassent
    const qb = lerpJ(j.hip, j.sh, 0.25), qt = lerpJ(j.hip, j.sh, 1.1), bk = dirv(j.t - 90), q0 = [qb[0] + bk[0] * sw * 0.7, qb[1] + bk[1] * sw * 0.7], q1 = [qt[0] + bk[0] * sw * 1.1, qt[1] + bk[1] * sw * 1.1];
    g.strokeStyle = SIL.dark; g.lineCap = 'round'; g.lineWidth = sw * 0.5; g.beginPath(); g.moveTo(q0[0], q0[1]); g.lineTo(q1[0], q1[1]); g.stroke();
    { const d = [(q1[0] - q0[0]), (q1[1] - q0[1])], m = Math.hypot(d[0], d[1]) || 1, u = [d[0] / m, d[1] / m];
      for (const o of [-4, 0, 4]) { const b = [q1[0] + u[1] * o, q1[1] - u[0] * o], e = [b[0] + u[0] * 12, b[1] + u[1] * 12]; g.lineWidth = 1.5; g.beginPath(); g.moveTo(b[0], b[1]); g.lineTo(e[0], e[1]); g.stroke(); g.fillStyle = SIL.dark; g.beginPath(); g.moveTo(e[0], e[1]); g.lineTo(e[0] - u[0] * 7 + u[1] * 3, e[1] - u[1] * 7 - u[0] * 3); g.lineTo(e[0] - u[0] * 7 - u[1] * 3, e[1] - u[1] * 7 + u[0] * 3); g.fill(); } }
    // la courte cape qui flotte derrière les épaules
    const cp = flow('cape', lerpJ(j.hip, j.sh, 0.95), 6, R.torso * 0.16, 0.5); strip(g, cp, sw * 0.55, sw * 0.3, 0.6);
    // le bras de derrière (c'est lui qui tire la corde)
    arm(g, j, 1, R, D, { upR: 0.2, foreR: 0.18, handR: 0.26 });
    leg(g, j, 1, R, D, { thighR: 0.24, shinR: 0.19, foot: 0.4 });
    const P = torsoShape(g, j, R, '#555555', D, { hip: 0.72, waist: 0.6, chest: 0.84, front: 1.0 });
    det(g, [P(0.15, -sw * 0.7), P(0.17, sw * 0.68)], 1.4);  // la ceinture
    det(g, [P(0.9, -sw * 0.5), P(0.25, sw * 0.6)], 1.3);  // la bandoulière du carquois
    leg(g, j, 2, R, D, { thighR: 0.24, shinR: 0.19, foot: 0.4, cuff: '#555555' });
    neck(g, j, R, D, '#555555');
    // la tête : la capuche rabattue forme un col épais derrière, une mèche sur le front, l'œil vif
    at(g, j.hd, j.ha, () => {
      g.fillStyle = SIL.dark; g.beginPath(); g.arc(0, 0, h * 0.95, 0, 7); g.fill();
      poly(g, [[-h * 1.3, h * 0.4], [-h * 1.0, -h * 0.4], [-h * 0.4, h * 0.2], [-h * 0.2, h * 1.1], [-h * 1.0, h * 1.3]], '#555555', D);  // la capuche rabattue
      poly(g, [[-h * 0.2, -h * 0.95], [h * 0.9, -h * 0.55], [h * 0.75, -h * 0.15], [h * 0.3, -h * 0.5]], '#555555', D);  // la mèche
      eye(g, h * 0.55, -h * 0.05, h * 0.16, c.acc, D, { glow: 1 });
    });
    arm(g, j, 2, R, D, { upR: 0.2, foreR: 0.18, handR: 0.26 });
    // l'arc : deux branches courbes en lames, la poignée dans la main de devant ; la corde va d'un bout à l'autre (ou jusqu'à la main qui tire)
    const L = R.wpn, d = dirv(j.wa), fw = [-d[1], d[0]], top = [j.w2[0] + d[0] * L, j.w2[1] + d[1] * L], bot = [j.w2[0] - d[0] * L * 0.92, j.w2[1] - d[1] * L * 0.92];
    const limb = (e, s) => { const m = lerpJ(j.w2, e, 0.5), cp = [m[0] + fw[0] * 12, m[1] + fw[1] * 12], tp = [e[0] + fw[0] * 6, e[1] + fw[1] * 6];
      g.fillStyle = SIL.dark; g.beginPath(); g.moveTo(j.w2[0] - fw[0] * 3, j.w2[1] - fw[1] * 3); g.quadraticCurveTo(cp[0] - fw[0] * 4, cp[1] - fw[1] * 4, e[0], e[1]); g.lineTo(tp[0], tp[1]); g.quadraticCurveTo(cp[0] + fw[0] * 4, cp[1] + fw[1] * 4, j.w2[0] + fw[0] * 3, j.w2[1] + fw[1] * 3); g.closePath(); g.fill();
      g.save(); g.globalCompositeOperation = 'lighter'; g.strokeStyle = c.acc; g.globalAlpha = 0.5; g.lineWidth = 1.2; g.beginPath(); g.moveTo(m[0] + fw[0] * 8, m[1] + fw[1] * 8); g.quadraticCurveTo(cp[0] + fw[0] * 4, cp[1] + fw[1] * 4, tp[0], tp[1]); g.stroke(); g.restore(); };
    limb(top); limb(bot);
    const drawn = V.att && (V.mv === 'nspec' && V.af >= 8 && V.af <= 11 || V.mv === 'sspec' && V.af >= 9 && V.af <= 13);
    g.strokeStyle = c.str; g.lineWidth = 1; g.beginPath(); g.moveTo(top[0], top[1]); if (drawn) g.lineTo(j.w1[0], j.w1[1]); g.lineTo(bot[0], bot[1]); g.stroke();
    if (drawn) { const a = [j.w1[0], j.w1[1]], e = [j.w2[0] + (j.w2[0] - j.w1[0]) * 0.35, j.w2[1] + (j.w2[1] - j.w1[1]) * 0.35]; g.strokeStyle = SIL.dark; g.lineWidth = 2.2; g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(e[0], e[1]); g.stroke(); }  // la flèche encochée
    // la flèche-grappin : une corde de sa main jusqu'au rebord
    if (V.vt) { const tx = V.vt[0], ty = V.vt[1]; g.strokeStyle = c.str; g.lineWidth = 1.6; g.beginPath(); g.moveTo(j.w2[0], j.w2[1]); g.lineTo(tx, ty); g.stroke(); }
  } };
