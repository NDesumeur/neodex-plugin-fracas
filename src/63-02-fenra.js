// Runa, la lame aux cinq runes (l'identifiant reste « fenra ») : cheveux courts en mèches sous un bandeau dont les deux pans flottent,
// une épaulière en écailles sur l'épaule de devant, un tabard fendu qui tombe entre les jambes, des jambières lacées. La grande épée,
// large et longue, porte cinq runes le long de la lame : celle de la posture en cours brille de sa couleur (STANCES, 30-sim.js).
SKINS.fenra = { pals: [
    { acc: '#9fe0ff' },  // givre
    { acc: '#ffd27a' },  // or
    { acc: '#ff8a6a' },  // braise
    { acc: '#9affb8' },  // jade
    { acc: '#d8a8ff' },  // améthyste
    { acc: '#f4f4f4' } ],  // argent
  draw(g, j, R, C, D, c, V) {
    const t = D.t || 0, h = R.head, sw = R.sw, w = V.wind || [-0.3, 0], st = V.stc ? STANCES[V.stc] : null, glow = st ? st.col : c.acc;
    const flow = (k, p, n, seg, gr) => clothStep(ch(V, k), p[0], p[1], n, seg, gr, [w[0] * 1.4 - 0.15 + Math.sin(t * 0.06 + n) * 0.2, w[1] - 0.1 + Math.sin(t * 0.09 + n) * 0.1]).map(q => [q[0], q[1]]);
    // les deux pans du bandeau, noués derrière la tête
    const knot = headPt(j, R, -0.8, -0.45);
    strip(g, flow('band', knot, 6, h * 0.42, 0.7), h * 0.17, 0.5); strip(g, flow('band2', [knot[0], knot[1] + 3], 5, h * 0.36, 0.78), h * 0.13, 0.4);
    arm(g, j, 1, R, D, { upR: 0.22, foreR: 0.2, handR: 0.26 });
    leg(g, j, 1, R, D, { thighR: 0.25, shinR: 0.2, foot: 0.42, shinBand: 1 });
    // le pan de derrière du tabard
    const hb = lerpJ(j.hip, j.sh, 0.06); strip(g, flow('tab2', [hb[0] - sw * 0.35, hb[1]], 4, R.thigh * 0.34, 0.92), sw * 0.55, sw * 0.4, 0.5);
    const P = torsoShape(g, j, R, '#555555', D, { hip: 0.78, waist: 0.64, chest: 0.94, front: 1.0 });
    det(g, [P(0.14, -sw * 0.66), P(0.16, sw * 0.66)], 1.5);  // la ceinture
    det(g, [P(0.92, -sw * 0.55), P(0.3, sw * 0.62)], 1.3);  // le baudrier
    leg(g, j, 2, R, D, { thighR: 0.25, shinR: 0.2, foot: 0.42, shinBand: 1, cuff: '#555555' });
    // le pan de devant du tabard, qui suit la jambe de devant ; une rune pâle brodée dessus
    { const a = lerpJ(j.hip, j.sh, 0.08), k2 = j.k2, e = lerpJ(j.k2, j.f2, 0.18), pts = [[a[0] + sw * 0.2, a[1]], lerpJ([a[0] + sw * 0.2, a[1]], k2, 0.55), e];
      strip(g, pts, sw * 0.62, sw * 0.5, 0.6); const m = lerpJ(pts[0], pts[1], 0.7); det(g, [[m[0] - 3, m[1] - 4], [m[0] + 3, m[1]], [m[0] - 3, m[1] + 4]], 1.1, '#6d5a88'); }
    neck(g, j, R, D, '#555555');
    // la tête : des mèches courtes en pointes vers l'arrière, le bandeau sur le front, l'œil vif
    at(g, j.hd, j.ha, () => {
      g.fillStyle = SIL.dark; g.beginPath(); g.arc(0, 0, h * 0.95, 0, 7); g.fill();
      poly(g, [[-h * 0.2, -h * 0.95], [-h * 1.1, -h * 1.05], [-h * 0.75, -h * 0.55], [-h * 1.55, -h * 0.55], [-h * 0.9, -h * 0.1], [-h * 1.4, h * 0.25], [-h * 0.8, h * 0.4], [-h * 0.6, h * 0.1], [h * 0.2, -h * 0.6]], '#555555', D);
      poly(g, [[h * 0.1, -h * 1.0], [h * 0.95, -h * 0.55], [h * 0.65, -h * 0.35], [h * 0.25, -h * 0.55]], '#555555', D);  // la mèche du front
      g.save(); g.strokeStyle = SIL.det; g.lineWidth = 2; g.beginPath(); g.arc(0, 0, h * 0.96, -2.6, -0.55); g.stroke(); g.restore();  // le bandeau
      eye(g, h * 0.55, -h * 0.04, h * 0.16, glow, D, { glow: 1 });
    });
    arm(g, j, 2, R, D, { upR: 0.22, foreR: 0.2, handR: 0.26 });
    // l'épaulière en trois écailles sur l'épaule de devant
    { const ua = angOf(j.sh, j.e2) - Math.PI / 2, r = rad(j.t) * 0.5 + ua * 0.5;
      for (const [y, s] of [[-2, 1], [5, 0.86], [11, 0.72]]) shapeAt(g, [j.sh[0] + Math.sin(r) * -y, j.sh[1] + Math.cos(r) * y], r, [[-13 * s, 0], [-9 * s, -8 * s], [0, -10 * s], [10 * s, -7 * s], [14 * s, 1], [0, 5 * s]], SIL_ARM, SIL.det, 0.9); }
    // la grande lame, puis ses cinq runes
    blade(g, j, R.wpn, 8, D, '#cfd8e6', { guard: '#555555', glow });
    const d = dirv(j.wa);
    for (let i = 0; i < 5; i++) { const q = [j.w2[0] + d[0] * R.wpn * (0.22 + i * 0.13), j.w2[1] + d[1] * R.wpn * (0.22 + i * 0.13)], on = V.stc === i + 1;
      g.save(); g.globalCompositeOperation = on ? 'lighter' : 'source-over'; g.fillStyle = on ? STANCES[i + 1].col : '#3a3150'; g.globalAlpha = on ? 0.85 + Math.sin(t * 0.3) * 0.15 : 1;
      g.beginPath(); g.arc(q[0], q[1], on ? 3.4 : 2.2, 0, 7); g.fill();
      if (on) { const gr = g.createRadialGradient(q[0], q[1], 0, q[0], q[1], 14); gr.addColorStop(0, STANCES[i + 1].col); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.globalAlpha = 0.6; g.fillStyle = gr; g.beginPath(); g.arc(q[0], q[1], 14, 0, 7); g.fill(); }
      g.restore(); }
  } };
