// Octave, pieuvre des abysses : un grand manteau mou rejeté en arrière, deux yeux ronds aux pupilles en fente, une collerette de
// six tentacules courts qui ondulent autour du faisceau (la queue hip → k1 → f1), et deux grands tentacules (les bras) effilés, avec
// des ventouses qui luisent sur le dessous.
SKINS.octave = { pals: [
    { acc: '#ff7a9a', eye: '#ffd27a' },  // pieuvre corail
    { acc: '#6ad8ff', eye: '#e0f6ff' },  // abysses
    { acc: '#c49aff', eye: '#f0e0ff' },  // nautile
    { acc: '#9aff6a', eye: '#f0ffd0' },  // phosphorescente
    { acc: '#ffb04a', eye: '#fff0c0' },  // ambre
    { acc: '#f4f4f4', eye: '#ffffff' } ],  // perle
  draw(g, j, R, C, D, c, V) {
    const t = D.t || 0, h = R.head, H = C.h;
    // un tentacule : une courbe lisse qui passe par des points, large à la base et pointue au bout, des ventouses d'un côté
    const tent = (pts, w0, cups) => { const N = 18, P2 = [], nr = [];
      const at2 = u => { const k = Math.min(pts.length - 2, Math.floor(u * (pts.length - 1))), f = u * (pts.length - 1) - k, a = pts[Math.max(0, k - 1)], b = pts[k], c2 = pts[k + 1], d = pts[Math.min(pts.length - 1, k + 2)];
        const cr = (p0, p1, p2, p3) => 0.5 * (2 * p1 + (-p0 + p2) * f + (2 * p0 - 5 * p1 + 4 * p2 - p3) * f * f + (-p0 + 3 * p1 - 3 * p2 + p3) * f * f * f); return [cr(a[0], b[0], c2[0], d[0]), cr(a[1], b[1], c2[1], d[1])]; };
      for (let i = 0; i <= N; i++) P2.push(at2(i / N));
      for (let i = 0; i <= N; i++) { const a = P2[Math.max(0, i - 1)], b = P2[Math.min(N, i + 1)], dx = b[0] - a[0], dy = b[1] - a[1], m = Math.hypot(dx, dy) || 1; nr.push([-dy / m, dx / m]); }
      g.fillStyle = SIL.dark; g.beginPath();
      for (let i = 0; i <= N; i++) { const wd = w0 * (1 - i / N * 0.88), q = [P2[i][0] + nr[i][0] * wd, P2[i][1] + nr[i][1] * wd]; i ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1]); }
      for (let i = N; i >= 0; i--) { const wd = w0 * (1 - i / N * 0.88), q = [P2[i][0] - nr[i][0] * wd, P2[i][1] - nr[i][1] * wd]; g.lineTo(q[0], q[1]); }
      g.closePath(); g.fill();
      if (cups) { g.save(); g.globalCompositeOperation = 'lighter'; g.fillStyle = c.acc; g.globalAlpha = 0.55; for (let i = 2; i < N - 1; i += 2) { const wd = w0 * (1 - i / N * 0.88), q = [P2[i][0] - nr[i][0] * wd * 0.6, P2[i][1] - nr[i][1] * wd * 0.6]; g.beginPath(); g.arc(q[0], q[1], Math.max(1, wd * 0.35), 0, 7); g.fill(); } g.restore(); } };
    const wob = (k, a) => Math.sin(t * 0.08 + k) * a;
    // le grand tentacule de derrière : épaule → coude → poignet → un bout qui prolonge
    const reachTip = (n, L) => { const d = dirv(n === 2 ? j.wa : j.fa1), w = j['w' + n]; return [w[0] + d[0] * L, w[1] + d[1] * L]; };
    tent([j.sh, j.e1, j.w1, reachTip(1, R.wpn * 0.8)], H * 0.05, 1);
    // le faisceau : six tentacules qui suivent la queue, écartés en éventail, les bouts qui s'enroulent
    const up = lerpJ(j.hip, j.sh, 0.35);  // les tentacules partent de sous le corps (cachés par lui), pas du bassin à plat
    for (const i of [0, 5, 1, 4, 2, 3]) { const s = (i - 2.5) / 2.5, off = s * H * 0.06, sp = s * H * 0.2, cs = s >= 0 ? 1 : -1;
      const a = [up[0] + off * 0.5, up[1]], m = [j.k1[0] + off * 1.4 + wob(i, 4), j.k1[1] + Math.abs(s) * 6], e = [j.f1[0] + sp + wob(i + 2, 6), j.f1[1] - Math.abs(s) * 10 - 2];
      const cu = [e[0] + cs * (8 + Math.abs(s) * 6) + wob(i + 4, 3), e[1] - 5 - Math.abs(s) * 4], cu2 = [cu[0] + cs * 2, cu[1] - 6];
      tent([a, m, e, cu, cu2], H * 0.04, i % 2); }
    // le corps : une poche ronde, du faisceau jusqu'aux yeux, d'un seul tenant
    { const c0 = lerpJ(j.hip, j.hd, 0.45), L = Math.hypot(j.hd[0] - j.hip[0], j.hd[1] - j.hip[1]); at(g, c0, Math.atan2(j.hd[0] - j.hip[0], j.hip[1] - j.hd[1]) * 180 / Math.PI, () => { g.fillStyle = SIL.dark; g.beginPath(); g.ellipse(0, 0, h * 1.05, L * 0.62, 0, 0, 7); g.fill(); }); }
    neck(g, j, R, D, '#555555');
    // le manteau : une grande poche molle au-dessus de la tête, rejetée en arrière, qui respire
    const br = 1 + Math.sin(t * 0.07) * 0.04;
    at(g, j.hd, j.ha, () => {
      g.fillStyle = SIL.dark; g.beginPath(); g.ellipse(-h * 0.9, -h * 0.9, h * 1.25 * br, h * 1.75 * br, -0.85, 0, 7); g.fill();
      g.beginPath(); g.ellipse(0, h * 0.2, h * 1.05, h * 0.95, 0, 0, 7); g.fill();  // le « visage »
      for (const k of [[-h * 1.5, -h * 1.6], [-h * 0.9, -h * 2.1], [-h * 0.4, -h * 1.0]]) { g.save(); g.globalCompositeOperation = 'lighter'; g.fillStyle = c.acc; g.globalAlpha = 0.35; g.beginPath(); g.arc(k[0], k[1], h * 0.16, 0, 7); g.fill(); g.restore(); }  // les taches qui luisent
      // les yeux : ronds, une pupille en fente
      for (const [x, s] of [[h * 0.55, 0.36], [-h * 0.05, 0.28]]) { g.fillStyle = c.eye; g.save(); g.shadowColor = c.eye; g.shadowBlur = 8; g.beginPath(); g.arc(x, 0, h * s, 0, 7); g.fill(); g.restore();
        g.fillStyle = SIL.dark; g.fillRect(x - h * s * 0.8, -h * s * 0.16, h * s * 1.6, h * s * 0.32); }
    });
    // le grand tentacule de devant (plus loin quand il est lancé)
    tent([j.sh, j.e2, j.w2, reachTip(2, R.wpn + (V.reach || 0))], H * 0.055, 1);
    // le seau d'encre, plus plein à chaque tir avalé
    if (V.mv === 'dspec' || V.mv === 'oilDump') { const w = j.w1; g.save(); g.fillStyle = SIL.dark; g.beginPath(); g.moveTo(w[0] - 16, w[1] - 6); g.lineTo(w[0] + 16, w[1] - 6); g.lineTo(w[0] + 12, w[1] + 22); g.lineTo(w[0] - 12, w[1] + 22); g.closePath(); g.fill();
      g.globalCompositeOperation = 'lighter'; g.strokeStyle = c.acc; g.lineWidth = 1.5; g.stroke(); g.restore(); }
  } };
