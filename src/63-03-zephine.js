// Zéphine, danseuse du vent : longue et fine, une jupe en trois longs pans qui volent, une haute queue de cheval, un diadème en
// croissant, une baguette à chaque main. Le grand ruban (main de devant) est tendu jusqu'au bout de l'arme, là où il frappe, puis
// garde la trace des dernières images : il dessine le chemin du coup. Au repos, il flotte. Le petit ruban de derrière flotte toujours.
SKINS.zephine = { pals: [
    { rib: '#ff8ad8', eye: '#ffd2f0' },  // rose
    { rib: '#7ae8ff', eye: '#d2f6ff' },  // ciel
    { rib: '#ffd24a', eye: '#fff0b0' },  // or
    { rib: '#9aff8a', eye: '#d8ffd0' },  // printemps
    { rib: '#b88aff', eye: '#e8d8ff' },  // lilas du soir
    { rib: '#ff5a5a', eye: '#ffc0b0' } ],  // flamme
  draw(g, j, R, C, D, c, V) {
    const t = D.t || 0, w = V.wind || [0, 0], h = R.head, sw = R.sw, WL = 22, RL = 150;
    // un ruban de couleur qui se tord (sa largeur varie le long), bordé d'un fil clair
    const band = (pts, w0, w1, al) => { const n = pts.length; if (n < 2) return; const L = [], Q = [];
      for (let i = 0; i < n; i++) { const a = pts[Math.max(0, i - 1)], b = pts[Math.min(n - 1, i + 1)], dx = b[0] - a[0], dy = b[1] - a[1], m = Math.hypot(dx, dy) || 1, ww = (w0 + (w1 - w0) * i / (n - 1)) * (0.3 + 0.7 * Math.abs(Math.cos(i * 0.5 - t * 0.12)));
        L.push([pts[i][0] - dy / m * ww, pts[i][1] + dx / m * ww]); Q.push([pts[i][0] + dy / m * ww, pts[i][1] - dx / m * ww]); }
      g.save(); g.globalAlpha = al; g.fillStyle = c.rib; g.shadowColor = c.rib; g.shadowBlur = 10;
      g.beginPath(); L.forEach((q, i) => i ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1])); for (let i = n - 1; i >= 0; i--) g.lineTo(Q[i][0], Q[i][1]); g.closePath(); g.fill();
      g.shadowBlur = 0; g.globalAlpha = al * 0.7; g.strokeStyle = '#ffffff'; g.lineWidth = 1; g.lineJoin = 'round'; g.beginPath(); L.forEach((q, i) => i ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1])); g.stroke(); g.restore(); };
    const smooth = p => { if (p.length < 3) return p; const o = [p[0]]; for (let i = 0; i < p.length - 1; i++) { const a = p[i], b = p[i + 1]; o.push([a[0] * 0.75 + b[0] * 0.25, a[1] * 0.75 + b[1] * 0.25], [a[0] * 0.25 + b[0] * 0.75, a[1] * 0.25 + b[1] * 0.75]); } o.push(p[p.length - 1]); return o; };
    const wand = (wp, a) => { const d = dirv(a), e = [wp[0] + d[0] * WL, wp[1] + d[1] * WL]; g.strokeStyle = SIL.dark; g.lineWidth = 3; g.lineCap = 'round'; g.beginPath(); g.moveTo(wp[0] - d[0] * 3, wp[1] - d[1] * 3); g.lineTo(e[0], e[1]); g.stroke(); return e; };
    // le bout du fouet : une plume de lumière qui file (et, pour le ruban de derrière, un petit tourbillon de vent)
    const lashTip = (q, d, wind) => { g.save(); g.globalCompositeOperation = 'lighter'; g.translate(q[0], q[1]); g.rotate(Math.atan2(d[1], d[0])); g.fillStyle = c.rib; g.shadowColor = c.rib; g.shadowBlur = 12;
      g.beginPath(); g.moveTo(14, 0); g.quadraticCurveTo(0, -8, -16, 0); g.quadraticCurveTo(0, 8, 14, 0); g.fill(); g.fillStyle = '#ffffff'; g.beginPath(); g.arc(4, 0, 2.6, 0, 7); g.fill();
      if (wind) { g.strokeStyle = '#ffffff'; g.lineWidth = 1.6; g.globalAlpha = 0.8; for (let i = 0; i < 2; i++) { g.beginPath(); g.arc(6, 0, 9 + i * 6, t * 0.4 + i * 2, t * 0.4 + i * 2 + 3.6); g.stroke(); } }
      g.restore(); };
    const flow = (k, p, n, seg, gr) => clothStep(ch(V, k), p[0], p[1], n, seg, gr, [w[0] * 1.4 - 0.15 + Math.sin(t * 0.06 + n) * 0.2, w[1] - 0.1 + Math.sin(t * 0.09 + n) * 0.1]).map(q => [q[0], q[1]]);
    const mainRibbon = () => {
      const e = wand(j.w2, j.wa), tip = [j.tip[0], j.tip[1]], tr = ch(V, 'zt');
      if (V.att) { if (tr.t !== t) { tr.t = t; (tr.p = tr.p || []).unshift(tip); if (tr.p.length > 10) tr.p.pop(); } } else tr.p = [];
      let pts;
      if (V.att && V.reach && V.rarm === 1) pts = null;  // le fouet de derrière : celui-ci flotte
      else if (V.att && V.reach) { const d = dirv(j.wa); pts = [e, [tip[0] + d[0] * V.reach, tip[1] + d[1] * V.reach]]; lashTip(pts[1], d); }  // le lasso, le fouet : tendu tout droit
      else if (V.att) { pts = [e, tip]; let L = Math.hypot(tip[0] - e[0], tip[1] - e[1]);
        for (let i = 1; i < (tr.p || []).length && L < RL; i++) { const a = pts[pts.length - 1], b = tr.p[i], dl = Math.hypot(b[0] - a[0], b[1] - a[1]); if (dl < 2) continue; pts.push(b); L += dl; } }
      if (pts) { let L = 0; for (let i = 1; i < pts.length; i++) L += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
        const z = pts[pts.length - 1], rest = Math.max(10, RL - L); pts = smooth(smooth(pts)).concat(flow('ztail', z, 7, rest / 6, 0.35).slice(1)); }
      if (!pts) pts = [e].concat(flow('free', e, 16, RL / 15, 0.45).slice(1));
      band(pts, 4.5, 2, 0.92);
    };
    // la queue de cheval, haute, qui vole derrière la tête
    const pk = headPt(j, R, -0.45, -1.0), pony = flow('pony', pk, 9, h * 0.42, 0.55);
    strip(g, pony, h * 0.3, 1.2);
    // le bras de derrière, sa baguette et son petit ruban
    arm(g, j, 1, R, D, { upR: 0.19, foreR: 0.17, handR: 0.24 });
    { const e = wand(j.w1, j.fa1);
      if (V.att && V.reach && V.rarm) { const d = dirv(j.fa1), z = [e[0] + d[0] * (V.reach + C.wpn - WL), e[1] + d[1] * (V.reach + C.wpn - WL)]; band(smooth(smooth([e, z])).concat(flow('r1t', z, 5, 6, 0.35).slice(1)), 3.6, 1.6, 0.9); lashTip(z, d, 1); }  // le fouet de derrière, tendu
      else band([e].concat(flow('r1', e, 11, 7.5, 0.4).slice(1)), 3, 1.2, 0.75); }
    leg(g, j, 1, R, D, { thighR: 0.19, shinR: 0.15, foot: 0.42 });
    // les pans de la jupe : trois longues bandes qui partent de la taille et volent derrière elle
    const sk = (k, dx, n, wd, gr) => { const a = [j.hip[0] + dx, j.hip[1] - 4], p = flow(k, a, n, (R.thigh + R.shin) * 0.16, gr); strip(g, p, wd, wd * 0.55, 0.5); det(g, p.slice(1, -1), 1.1); };
    sk('sk1', -sw * 0.5, 6, sw * 0.42, 0.7);
    const P = torsoShape(g, j, R, '#555555', D, { hip: 0.6, waist: 0.42, chest: 0.74, front: 0.95 });
    det(g, [P(0.06, -sw * 0.55), P(0.06, sw * 0.6)], 1.6);  // la ceinture
    det(g, [P(0.9, sw * 0.4), P(0.55, -sw * 0.05), P(0.2, -sw * 0.45)], 1.1);  // le corsage croisé
    leg(g, j, 2, R, D, { thighR: 0.19, shinR: 0.15, foot: 0.42 });
    sk('sk2', 0, 6, sw * 0.46, 0.6); sk('sk3', sw * 0.45, 5, sw * 0.38, 0.65);
    neck(g, j, R, D, '#555555');
    // la tête : un profil fin, le haut de la queue de cheval, un diadème en croissant qui brille
    at(g, j.hd, j.ha, () => {
      poly(g, [[-h * 0.95, h * 0.35], [-h * 1.05, -h * 0.45], [-h * 0.55, -h * 1.0], [h * 0.25, -h * 1.05], [h * 0.85, -h * 0.55], [h * 1.0, -h * 0.05], [h * 1.18, h * 0.12], [h * 0.98, h * 0.3], [h * 0.95, h * 0.55], [h * 0.6, h * 0.95], [h * 0.05, h * 1.0], [-h * 0.5, h * 0.8]], '#555555', D);
      g.fillStyle = SIL.dark; g.beginPath(); g.ellipse(-h * 0.45, -h * 0.95, h * 0.34, h * 0.28, -0.5, 0, 7); g.fill();  // le nœud de la queue de cheval
      det(g, [[h * 0.2, -h * 0.85], [h * 0.75, -h * 0.5]], 1.1);  // la mèche sur le front
      g.save(); g.globalCompositeOperation = 'lighter'; g.strokeStyle = c.rib; g.shadowColor = c.rib; g.shadowBlur = 8; g.lineWidth = 2; g.lineCap = 'round';
      g.beginPath(); g.arc(-h * 0.1, -h * 0.25, h * 0.92, -2.3, -0.85); g.stroke();  // le diadème
      g.fillStyle = c.rib; g.beginPath(); g.arc(h * 0.45, -h * 1.0, h * 0.13, 0, 7); g.fill(); g.restore();
      eye(g, h * 0.52, -h * 0.12, h * 0.22, c.eye, D, { glow: 1, lid: V.angry ? 1 : 0 });
    });
    arm(g, j, 2, R, D, { upR: 0.19, foreR: 0.17, handR: 0.24 });
    mainRibbon();
  } };
