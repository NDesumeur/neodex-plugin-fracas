// Ombre-Lierre, marionnettiste : une longue robe évasée où grimpe un lierre, un chignon haut piqué de feuilles, une mèche qui tombe
// sur la joue. Dans la main de devant, sa croix de bois ; trois fils en partent et frappent au bout comme un fouet.
SKINS.ombrelierre = { pals: [
    { acc: '#8aff9a', str: '#e8ffe8' },  // lierre
    { acc: '#c49aff', str: '#f0e8ff' },  // glycine
    { acc: '#ff8a6a', str: '#ffe8e0' },  // vigne vierge
    { acc: '#6ad8ff', str: '#e0f6ff' },  // givre
    { acc: '#ffd25a', str: '#fff4d0' },  // lierre doré
    { acc: '#ff4a8a', str: '#ffe0ec' } ],  // rose noire
  draw(g, j, R, C, D, c, V) {
    const t = D.t || 0, h = R.head, sw = R.sw, w = V.wind || [-0.3, 0];
    const leaf = (p, a, s) => { g.save(); g.translate(p[0], p[1]); g.rotate(a); g.fillStyle = SIL.dark; g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(s * 0.7, -s * 0.5, s * 1.3, 0); g.quadraticCurveTo(s * 0.7, s * 0.5, 0, 0); g.fill();
      g.globalCompositeOperation = 'lighter'; g.strokeStyle = c.acc; g.globalAlpha = 0.45; g.lineWidth = 0.9; g.beginPath(); g.moveTo(s * 0.1, 0); g.lineTo(s * 1.1, 0); g.stroke(); g.restore(); };
    // le bras de derrière
    arm(g, j, 1, R, D, { upR: 0.17, foreR: 0.15, handR: 0.24 });
    leg(g, j, 1, R, D, { thighR: 0.2, shinR: 0.16, foot: 0.36 });
    leg(g, j, 2, R, D, { thighR: 0.2, shinR: 0.16, foot: 0.36 });
    // la robe : de la taille jusqu'aux mollets, évasée, elle suit les jambes ; l'ourlet ondule
    const wa = lerpJ(j.hip, j.sh, 0.3), k1 = lerpJ(j.k1, j.f1, 0.55), k2 = lerpJ(j.k2, j.f2, 0.55), up = dirv(j.t + 180), sd = [-up[1], up[0]];
    // l'ourlet reste sous les hanches, sa largeur bornée : la jambe qui donne un coup sort de la robe au lieu de l'étirer
    const wv = Math.sin(t * 0.1) * 3, hy = Math.max(j.hip[1] + R.thigh * 0.8, Math.min(Math.max(k1[1], k2[1]), j.hip[1] + R.thigh + R.shin * 0.6)), cx = clamp((k1[0] + k2[0]) / 2, j.hip[0] - sw * 0.6, j.hip[0] + sw * 0.6), hw = clamp(Math.abs(k1[0] - k2[0]) / 2 + 12, sw * 0.7, sw * 1.5);
    const L0 = [cx - hw + w[0] * 10, hy + 2], L1 = [cx + hw + w[0] * 6, hy + 2];
    poly(g, [[wa[0] - sd[0] * sw * 0.5, wa[1] - sd[1] * sw * 0.5], [wa[0] + sd[0] * sw * 0.5, wa[1] + sd[1] * sw * 0.5], L1, [(L0[0] + L1[0]) / 2, Math.max(L0[1], L1[1]) + wv], L0], '#555555', D);
    { const p0 = lerpJ(wa, L0, 0.15), p1 = lerpJ(wa, [(L0[0] + L1[0]) / 2, L0[1]], 0.95); det(g, [p0, lerpJ(p0, p1, 0.35), lerpJ(p0, p1, 0.65), p1], 1.1);  // la tige du lierre qui grimpe
      for (const [k, s] of [[0.25, 1], [0.45, -1], [0.65, 1], [0.85, -1]]) { const q = lerpJ(p0, p1, k); leaf(q, s > 0 ? -0.6 : Math.PI + 0.6, 7); } }
    const P = torsoShape(g, j, R, '#555555', D, { hip: 0.6, waist: 0.5, chest: 0.76, front: 0.95 });
    det(g, [P(0.32, -sw * 0.5), P(0.34, sw * 0.5)], 1.4);  // le lacet de la taille
    leaf(P(0.85, sw * 0.4), -0.3, 6); leaf(P(0.7, sw * 0.6), 0.6, 5);
    neck(g, j, R, D, '#555555');
    // la tête : un chignon haut avec deux feuilles, une longue mèche sur la joue, l'œil qui luit
    at(g, j.hd, j.ha, () => {
      g.fillStyle = SIL.dark; g.beginPath(); g.arc(0, 0, h * 0.92, 0, 7); g.fill();
      g.beginPath(); g.ellipse(-h * 0.35, -h * 1.05, h * 0.55, h * 0.48, -0.3, 0, 7); g.fill();  // le chignon
      leaf([-h * 0.5, -h * 1.1], Math.PI + 0.25, h * 0.75); leaf([-h * 0.3, -h * 1.15], -0.15, h * 0.55);
      poly(g, [[h * 0.1, -h * 0.92], [h * 0.8, -h * 0.55], [h * 0.95, h * 0.1], [h * 0.8, h * 1.1 + Math.sin(t * 0.07) * h * 0.1], [h * 0.62, h * 0.2], [h * 0.5, -h * 0.4]], '#555555', D);  // la mèche
      eye(g, h * 0.45, -h * 0.08, h * 0.15, c.acc, D, { glow: 1 });
    });
    arm(g, j, 2, R, D, { upR: 0.17, foreR: 0.15, handR: 0.24 });
    // la croix de bois dans la main, puis trois fils jusqu'au bout (plus loin pour la prise)
    const d = dirv(j.wa), n = [-d[1], d[0]], Lw = R.wpn + (V.reach || 0), cb = [j.w2[0] + d[0] * 6, j.w2[1] + d[1] * 6], tip = [j.w2[0] + d[0] * Lw, j.w2[1] + d[1] * Lw];
    g.strokeStyle = SIL.dark; g.lineCap = 'round'; g.lineWidth = 4; g.beginPath(); g.moveTo(cb[0] - n[0] * 14, cb[1] - n[1] * 14); g.lineTo(cb[0] + n[0] * 14, cb[1] + n[1] * 14); g.stroke();
    g.beginPath(); g.moveTo(j.w2[0] - d[0] * 4, j.w2[1] - d[1] * 4); g.lineTo(cb[0] + d[0] * 8, cb[1] + d[1] * 8); g.stroke();
    g.save(); g.strokeStyle = c.str; g.lineWidth = 1; g.globalAlpha = 0.9;
    for (const o of [-14, 0, 14]) { const a = [cb[0] + n[0] * o, cb[1] + n[1] * o], e = [tip[0] + n[0] * o * 0.25, tip[1] + n[1] * o * 0.25], m = lerpJ(a, e, 0.5), sag = V.att ? 0 : 5;
      g.beginPath(); g.moveTo(a[0], a[1]); g.quadraticCurveTo(m[0] + n[0] * sag, m[1] + n[1] * sag + sag, e[0], e[1]); g.stroke(); }
    g.globalCompositeOperation = 'lighter'; g.fillStyle = c.acc; g.shadowColor = c.acc; g.shadowBlur = 8; g.beginPath(); g.arc(tip[0], tip[1], 3, 0, 7); g.fill(); g.restore();
  } };
