// Kiri, mante religieuse : une tête en triangle avec deux gros yeux sur les côtés et deux longues antennes, un cou-corselet long et fin,
// un abdomen allongé en anneaux qui part en arrière sous les ailes repliées, des pattes très fines. Les avant-bras sont des faux
// dentelées dont le tranchant luit ; elles s'ouvrent en grandes ailes quand il s'envole.
SKINS.kiri = { pals: [
    { eye: '#b8ff6a', wing: '#9adf5a' },  // mante verte
    { eye: '#ff9ad8', wing: '#ffc4e6' },  // mante orchidée
    { eye: '#ffc25a', wing: '#d8a060' },  // feuille morte
    { eye: '#e8f4ff', wing: '#d0e4f4' },  // mante fantôme
    { eye: '#ff4a4a', wing: '#c03030' },  // mante sanglante
    { eye: '#fff07a', wing: '#e8d070' } ],  // mante dorée
  draw(g, j, R, C, D, c, V) {
    const t = D.t || 0, h = R.head, sw = R.sw, L = R.wpn;
        // l'abdomen : long, en anneaux, il part du bassin vers l'arrière et pend un peu
    const ab0 = j.hip, abA = j.t - 72, abd = dirv(abA), abL = R.torso * 1.05, ab1 = [ab0[0] + abd[0] * abL, ab0[1] + abd[1] * abL];
    at(g, lerpJ(ab0, ab1, 0.5), -abA, () => { g.fillStyle = SIL.dark; g.beginPath(); g.ellipse(0, 0, sw * 0.42, abL * 0.56, 0, 0, 7); g.fill();
      for (const k of [-0.3, -0.05, 0.2, 0.42]) det(g, [[-sw * 0.36, abL * k], [sw * 0.36, abL * k]], 1.1); });
    // les ailes : repliées le long du dos sur l'abdomen ; grandes ouvertes (et qui battent) quand il s'envole
    const fly = V && (V.mv === 'uspec' && V.af < 40);
    const wing = (rootT, ang, len, wid, al) => { const r = lerpJ(j.hip, j.sh, rootT), d = dirv(ang), n = [-d[1], d[0]], e = [r[0] + d[0] * len, r[1] + d[1] * len], m = lerpJ(r, e, 0.55);
      g.save(); g.globalAlpha = al; g.fillStyle = c.wing; g.beginPath(); g.moveTo(r[0], r[1]); g.quadraticCurveTo(m[0] + n[0] * wid, m[1] + n[1] * wid, e[0], e[1]); g.quadraticCurveTo(m[0] - n[0] * wid * 0.4, m[1] - n[1] * wid * 0.4, r[0], r[1]); g.fill();
      g.globalAlpha = al * 0.9; g.strokeStyle = SIL.dark; g.lineWidth = 1.2; g.beginPath(); g.moveTo(r[0], r[1]); g.lineTo(e[0], e[1]); g.stroke();
      for (const k of [0.3, 0.5, 0.7]) { const p = lerpJ(r, e, k); g.beginPath(); g.moveTo(p[0], p[1]); g.lineTo(p[0] + n[0] * wid * 0.5 + d[0] * 8, p[1] + n[1] * wid * 0.5 + d[1] * 8); g.stroke(); } g.restore(); };
    if (fly) { const fl = Math.sin(t * 0.9) * 22; wing(0.85, j.t - 150 + fl, R.torso * 1.6, 26, 0.55); wing(0.85, j.t - 115 - fl, R.torso * 1.5, 22, 0.45); }
    else wing(0.9, j.t - 42, R.torso * 1.4, 9, 0.7);
    // la faux : l'avant-bras devient une lame courbe, dentelée à l'intérieur, avec un crochet au bout ; le tranchant luit
    const scythe = (e, w, a) => { const d = dirv(a), n = [-d[1], d[0]], tip = [w[0] + d[0] * L, w[1] + d[1] * L], len = Math.hypot(tip[0] - e[0], tip[1] - e[1]), dd = [(tip[0] - e[0]) / len, (tip[1] - e[1]) / len], nn = [-dd[1], dd[0]];
      const pts = [[e[0] + nn[0] * 4, e[1] + nn[1] * 4]];
      for (let i = 1; i <= 6; i++) { const k = i / 7, p = lerpJ(e, tip, k), bow = Math.sin(k * Math.PI) * 6; pts.push([p[0] + nn[0] * (5 + bow), p[1] + nn[1] * (5 + bow)]); }
      pts.push(tip, [tip[0] - dd[0] * 6 - nn[0] * 7, tip[1] - dd[1] * 6 - nn[1] * 7]);  // le crochet
      for (let i = 6; i >= 1; i--) { const k = i / 7, p = lerpJ(e, tip, k), z = i % 2 ? 6 : 1.5; pts.push([p[0] - nn[0] * z, p[1] - nn[1] * z]); }  // les dents
      pts.push([e[0] - nn[0] * 3, e[1] - nn[1] * 3]);
      g.fillStyle = SIL.dark; g.beginPath(); pts.forEach((p, i) => i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])); g.closePath(); g.fill();
      g.save(); g.globalCompositeOperation = 'lighter'; g.strokeStyle = c.eye; g.shadowColor = c.eye; g.shadowBlur = 6; g.globalAlpha = 0.55; g.lineWidth = 1.3; g.beginPath();
      for (let i = 1; i <= 6; i++) { const p = pts[i]; i > 1 ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]); } g.lineTo(tip[0], tip[1]); g.stroke(); g.restore(); };
    const rel = j.wa - j.fa2;  // la faux de derrière suit le même pli que celle de devant
    // la faux de derrière
    arm(g, j, 1, R, D, { upR: 0.14, foreR: 0.16, handR: 0.14 }); scythe(j.e1, j.w1, j.fa1 + rel);
    // les pattes : très fines, genou pointu
    leg(g, j, 1, R, D, { thighR: 0.11, shinR: 0.1, foot: 0.3 }); leg(g, j, 2, R, D, { thighR: 0.11, shinR: 0.1, foot: 0.3 });
    // le corselet : étroit, un peu plus large aux épaules
    const P = torsoShape(g, j, R, '#555555', D, { hip: 0.46, waist: 0.34, chest: 0.56, front: 0.6 });
    det(g, [P(0.3, -sw * 0.3), P(0.3, sw * 0.3)], 1.1); det(g, [P(0.6, -sw * 0.4), P(0.6, sw * 0.4)], 1.1);
    neck(g, j, R, D, '#555555');
    // la tête en triangle : pointe vers le bas (la bouche), deux gros yeux aux coins du haut, deux antennes qui ondulent
    at(g, j.hd, j.ha, () => {
      poly(g, [[-h * 0.9, -h * 0.55], [h * 1.15, -h * 0.65], [h * 0.35, h * 1.05]], '#555555', D);
      eye(g, h * 0.95, -h * 0.45, h * 0.36, c.eye, D, { glow: 1 }); eye(g, -h * 0.55, -h * 0.4, h * 0.3, c.eye, D, { glow: 1 });
      g.strokeStyle = SIL.dark; g.lineWidth = 1.6; g.lineCap = 'round';
      for (const [x, s] of [[h * 0.3, 1], [-h * 0.05, 0.8]]) { const wv = Math.sin(t * 0.08 + s * 3) * h * 0.4; g.beginPath(); g.moveTo(x, -h * 0.6); g.quadraticCurveTo(x + h * 0.9 * s, -h * 2.2, x + h * 2.2 * s + wv, -h * 2.6 + wv * 0.5); g.stroke(); }
    });
    // la faux de devant
    arm(g, j, 2, R, D, { upR: 0.14, foreR: 0.16, handR: 0.14 }); scythe(j.e2, j.w2, j.wa);
  } };
