// Bastion, la tortue-forteresse : une carapace en dôme où pousse un gros bulbe de fleur entouré de feuilles, des fenêtres où brille
// une lueur, quatre pattes en piliers, une tête au bec crochu. Ses deux lianes sortent du bulbe. En silhouette comme les autres.
SKINS.bastion = { pals: [
    { win: '#ffb84a', eye: '#ffd27a' },  // feu de veille
    { win: '#7ad8ff', eye: '#c8f4ff' },  // glace
    { win: '#9aff6a', eye: '#d8ff9a' },  // mousse
    { win: '#ff5a4a', eye: '#ffb0a0' },  // braise
    { win: '#c88aff', eye: '#ecd8ff' },  // nuit
    { win: '#fff2b8', eye: '#ffffff' } ],  // lune
  draw(g, j, R, C, D, c, V) {
    const L = R.torso, sw = R.sw, qa = rad(j.t), u = [Math.sin(qa), -Math.cos(qa)], n = [u[1], -u[0]];
    const Pt = (t, h) => [j.hip[0] + u[0] * L * t + n[0] * h * sw, j.hip[1] + u[1] * L * t + n[1] * h * sw];
    const ang = deg(Math.atan2(n[0], -n[1]));  // le « haut » de la carapace, en degrés depuis la verticale
    g.fillStyle = SIL.dark;
    // une patte en pilier : cuisse et jambe épaisses, un pied rond aux trois griffes, posé à plat
    const pillar = (a, b, f, r) => {
      limbCap(g, a, b, r, r * 0.86, { bulge: 1.12 }, -1); limbCap(g, b, f, r * 0.84, r * 0.78, { bulge: 1.08 }, 1);
      g.fillStyle = SIL.dark; g.beginPath(); g.ellipse(f[0] + r * 0.2, f[1] - r * 0.32, r * 1.05, r * 0.5, 0, 0, 7); g.fill();
      for (let i = 0; i < 3; i++) { const x = f[0] + r * (0.75 + i * 0.22), y = f[1] - r * (0.12 + i * 0.1); g.beginPath(); g.moveTo(x - r * 0.18, y - r * 0.2); g.lineTo(x + r * 0.32, y + r * 0.08); g.lineTo(x - r * 0.12, y + r * 0.12); g.closePath(); g.fill(); }
      det(g, [lerpP(b, f, 0.35), lerpP(b, f, 0.42)], Math.max(1.2, r * 0.09));  // des plis d'écailles
      det(g, [[b[0] - r * 0.4, b[1] + r * 0.2], [b[0] + r * 0.35, b[1] + r * 0.32]], Math.max(1.2, r * 0.09));
    };
    const rl = R.thigh * 0.84, ra = R.ua * 0.8;
    // la tête : rentrée dans la carapace, elle se dessine derrière ; sortie, devant
    const tuck = j.ha - j.t + 55 < -40;
    const head = () => {
      limbCap(g, Pt(1.0, 0.22), j.hd, R.head * 0.62, R.head * 0.52, { bulge: 1.05 }, 1);
      det(g, [lerpP(Pt(1.0, 0.22), j.hd, 0.35), lerpP(Pt(1.0, 0.5), j.hd, 0.45)], 1.4); det(g, [lerpP(Pt(1.0, 0.1), j.hd, 0.6), lerpP(Pt(1.0, 0.45), j.hd, 0.66)], 1.4);
      at(g, j.hd, j.ha, () => {
        const h = R.head;
        poly(g, [[-h * 0.8, h * 0.6], [-h * 0.95, -h * 0.35], [-h * 0.25, -h * 0.92], [h * 0.75, -h * 0.85], [h * 1.35, -h * 0.45], [h * 1.62, h * 0.05], [h * 1.5, h * 0.42], [h * 1.18, h * 0.62], [h * 0.95, h * 0.52], [h * 0.75, h * 0.8], [h * 0.1, h * 0.88]], '#4a4a4a', D);
        det(g, [[h * 1.5, h * 0.36], [h * 1.05, h * 0.42], [h * 0.55, h * 0.3]], 1.4);  // la bouche
        det(g, [[h * 0.1, -h * 0.55], [h * 0.65, -h * 0.62], [h * 1.05, -h * 0.4]], 1.3);  // l'arcade
        if (!tuck) eye(g, h * 0.62, -h * 0.28, h * 0.27, c.eye, D, { glow: 1 });
      });
    };
    pillar(j.hip, j.k1, j.f1, rl * 0.92);
    pillar(j.sh, j.e1, j.w1, ra * 0.92);
    // la petite queue pointue
    g.fillStyle = SIL.dark; g.beginPath(); const t0 = Pt(-0.2, 0.25), t1 = Pt(-0.2, -0.12), t2 = Pt(-0.42, -0.22); g.moveTo(t0[0], t0[1]); g.quadraticCurveTo(Pt(-0.36, 0.05)[0], Pt(-0.36, 0.05)[1], t2[0], t2[1]); g.lineTo(t1[0], t1[1]); g.closePath(); g.fill();
    if (tuck) head();
    // la carapace : un dôme bombé, plus haut à l'arrière, le bord qui déborde au-dessus des pattes
    const sh = [[-0.3, -0.18], [-0.34, 0.3], [-0.16, 0.92], [0.22, 1.24], [0.66, 1.2], [0.98, 0.86], [1.16, 0.32], [1.14, -0.16], [0.5, -0.34]].map(([t, h]) => Pt(t, h));
    g.beginPath(); g.moveTo((sh[0][0] + sh[1][0]) / 2, (sh[0][1] + sh[1][1]) / 2);
    for (let i = 1; i <= sh.length; i++) { const p = sh[i % sh.length], q = sh[(i + 1) % sh.length]; g.quadraticCurveTo(p[0], p[1], (p[0] + q[0]) / 2, (p[1] + q[1]) / 2); }
    g.closePath(); g.fillStyle = SIL.dark; g.fill();
    // les écailles : le bord en plaques, un rang d'écailles et les grandes plaques du dos
    const w = Math.max(1.4, sw / 20);
    det(g, [Pt(-0.24, 0.08), Pt(0.1, -0.02), Pt(0.5, -0.06), Pt(0.9, -0.02), Pt(1.1, 0.1)], w);
    for (const t of [-0.12, 0.12, 0.38, 0.62, 0.86, 1.04]) det(g, [Pt(t, 0.02 - Math.abs(t - 0.45) * 0.08), Pt(t + 0.02, -0.2)], w * 0.8);
    detQ(g, Pt(-0.18, 0.42), Pt(0.4, 1.25), Pt(1.04, 0.42), w);
    for (const [a, b] of [[[0.08, 0.5], [0.16, 0.95]], [[0.42, 0.58], [0.44, 1.08]], [[0.78, 0.5], [0.72, 0.96]]]) det(g, [Pt(a[0], a[1]), Pt(b[0], b[1])], w);
    // deux meurtrières sur le flanc, où brille le feu de la forteresse
    const glowWin = (p, s) => { g.save(); g.globalCompositeOperation = 'lighter'; g.fillStyle = c.win; g.shadowColor = c.win; g.shadowBlur = 10; g.globalAlpha = 0.75 + Math.sin(D.t * 0.11 + p[0]) * 0.2;
      at(g, p, ang, () => { g.beginPath(); g.moveTo(-s * 0.35, s); g.lineTo(-s * 0.35, -s * 0.4); g.arc(0, -s * 0.4, s * 0.35, Math.PI, 0); g.lineTo(s * 0.35, s); g.closePath(); g.fill(); }); g.restore(); };
    glowWin(Pt(0.1, 0.48), sw * 0.13); glowWin(Pt(0.74, 0.5), sw * 0.13);
    // le bulbe : un gros bouton de fleur fermé, penché vers l'arrière, entouré de grandes feuilles ; ses nervures brillent.
    // Pendant la gerbe, le jet de pollen, les graines et la poudre, il s'ouvre et brille fort.
    const open = V && ['usmash', 'uair', 'dair', 'nspec', 'dspec'].includes(V.mv) && V.af > 6 ? 1 : 0, bs = sw * 0.5, sway = Math.sin(D.t * 0.05) * 0.08;
    at(g, Pt(0.45, 1.12), ang, () => {
      g.fillStyle = SIL.dark;
      for (const [k, l, up] of [[-1, 2.3, 0.35], [1, 2.1, 0.5], [-1, 1.5, 0.95], [1, 1.4, 1.05]]) {  // les feuilles, deux grandes et deux petites
        g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(k * bs * l * 0.5, -bs * (up + 0.6), k * bs * l, -bs * up); g.quadraticCurveTo(k * bs * l * 0.55, bs * 0.15, 0, 0); g.fill();
        det(g, [[k * bs * 0.2, -bs * 0.1], [k * bs * l * 0.8, -bs * up * 0.9]], w * 0.8); }
      g.save(); g.rotate(-0.25 + sway);
      g.beginPath(); g.moveTo(-bs * 1.05, 0); g.bezierCurveTo(-bs * 1.4, -bs * 1.3, -bs * 0.45, -bs * 2.2, bs * 0.05, -bs * (2.65 - open * 0.4));
      g.bezierCurveTo(bs * 0.55, -bs * 2.1, bs * 1.4, -bs * 1.3, bs * 1.05, 0); g.closePath(); g.fillStyle = SIL.dark; g.fill();
      for (const x of [-0.55, 0, 0.55]) detQ(g, [bs * x * 1.3, -bs * 0.1], [bs * x * 1.1, -bs * 1.4], [bs * 0.05, -bs * 2.4], w * 0.8);
      g.globalCompositeOperation = 'lighter'; g.strokeStyle = c.win; g.shadowColor = c.win; g.shadowBlur = 8 + open * 10; g.lineWidth = 1.4; g.globalAlpha = 0.45 + Math.sin(D.t * 0.08) * 0.15 + open * 0.4;
      for (const x of [-0.5, 0.5]) { g.beginPath(); g.moveTo(bs * x * 1.2, -bs * 0.3); g.quadraticCurveTo(bs * x * 1.0, -bs * 1.4, bs * 0.05, -bs * 2.3); g.stroke(); }
      if (open) { g.fillStyle = c.win; g.globalAlpha = 0.85; g.beginPath(); g.arc(bs * 0.05, -bs * 2.3, bs * 0.32, 0, 7); g.fill(); }
      g.restore(); });
    // de l'herbe et un peu de mousse qui ont poussé sur la carapace
    tufts(g, Pt(-0.1, 0.96), Pt(0.12, 1.16), 3, sw * 0.2, ang - 20, 11, null);
    pillar(j.hip, j.k2, j.f2, rl);
    pillar(j.sh, j.e2, j.w2, ra);
    if (!tuck) head();
    // les lianes : du bulbe jusqu'au bout donné par le coup (vineAt, 48-01-bastion.js) ; le grappin va jusqu'au rebord
    const M = V && V.mv && C.moves[V.mv], o = Pt(0.45, 1.3);
    if (M && M.vines) for (const VN of M.vines) { const tp = V.mv === 'uspec' && V.vt ? V.vt : vineAt(VN, V.af), dx = tp[0] - o[0], dy = tp[1] - o[1], len = Math.hypot(dx, dy);
      if (len > 8) bastionVine(g, o, tp, len, c.win, D.t); }
    // la gerbe et le jet de pollen : une colonne de lumière et de pétales au-dessus du bulbe
    const bl = V && (V.mv === 'usmash' ? [26, 30] : null);
    if (bl && V.af >= bl[0] - 1 && V.af <= bl[1] + 3) { const k = clamp((V.af - bl[0] + 1) / 3, 0, 1) * clamp((bl[1] + 3 - V.af) / 4, 0, 1), top = Pt(0.42, 2.2);
      g.save(); g.globalCompositeOperation = 'lighter'; const gr = g.createLinearGradient(top[0], top[1], top[0], top[1] - 150); gr.addColorStop(0, c.win); gr.addColorStop(1, 'rgba(0,0,0,0)');
      g.fillStyle = gr; g.globalAlpha = 0.75 * k; g.beginPath(); g.moveTo(top[0] - 10, top[1]); g.lineTo(top[0] - 34, top[1] - 150); g.lineTo(top[0] + 34, top[1] - 150); g.lineTo(top[0] + 10, top[1]); g.closePath(); g.fill();
      g.globalAlpha = k; g.fillStyle = c.win; g.shadowColor = c.win; g.shadowBlur = 8;
      for (let i = 0; i < 9; i++) { const y = top[1] - ((V.af * 14 + i * 37) % 150), x = top[0] + Math.sin(i * 2.3 + V.af * 0.4) * (8 + (top[1] - y) * 0.18); g.save(); g.translate(x, y); g.rotate(i + V.af * 0.3); g.beginPath(); g.ellipse(0, 0, 5, 2.4, 0, 0, 7); g.fill(); g.restore(); }
      g.restore(); }
    // le neutre aérien : cinq feuilles tranchantes qui tournent autour du bulbe, avec leur traînée
    if (M && M.leaves && V.af >= M.leaves[0] - 1 && V.af <= M.leaves[1] + 2) { const cx = VO[0], cy = VO[1] + 10, k = clamp((V.af - M.leaves[0] + 2) / 3, 0, 1) * clamp((M.leaves[1] + 3 - V.af) / 3, 0, 1);
      g.save(); for (let i = 0; i < 5; i++) { const a = V.af * 0.42 + i * 1.2566, rr = NAIR_R * (0.6 + 0.4 * k);
        g.globalCompositeOperation = 'lighter'; g.strokeStyle = c.win; g.globalAlpha = 0.35 * k; g.lineWidth = 5; g.beginPath(); g.arc(cx, cy, rr, a - 0.7, a); g.stroke();
        g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1; g.save(); g.translate(cx + Math.cos(a) * rr, cy + Math.sin(a) * rr); g.rotate(a + Math.PI / 2);
        g.fillStyle = SIL.dark; g.beginPath(); g.moveTo(-15, 0); g.quadraticCurveTo(0, -9, 15, 0); g.quadraticCurveTo(0, 9, -15, 0); g.fill();
        g.globalCompositeOperation = 'lighter'; g.strokeStyle = c.win; g.lineWidth = 1.3; g.beginPath(); g.moveTo(-12, 0); g.lineTo(12, 0); g.stroke(); g.restore(); }
      g.restore(); }
    // le haut aérien : une grosse boule de pollen éclate au-dessus de lui
    if (M && M.boom && V.af >= M.boom[0] - 1 && V.af <= M.boom[1] + 6) { const t = (V.af - M.boom[0] + 1) / (M.boom[1] - M.boom[0] + 7), r = UAIR_R * (0.45 + 0.65 * Math.min(1, t * 2)), cx = VO[0] + 4, cy = UAIR_Y, a = clamp(1.4 - t * 1.4, 0, 1);
      g.save(); g.globalCompositeOperation = 'lighter'; const gr = g.createRadialGradient(cx, cy, 0, cx, cy, r); gr.addColorStop(0, c.eye); gr.addColorStop(0.5, c.win); gr.addColorStop(1, 'rgba(0,0,0,0)');
      g.globalAlpha = 0.8 * a; g.fillStyle = gr; g.beginPath(); g.arc(cx, cy, r, 0, 7); g.fill();
      g.fillStyle = c.win; for (let i = 0; i < 14; i++) { const q = i * 2.4, d = r * (0.5 + 0.5 * ((i * 37) % 10) / 10); g.save(); g.translate(cx + Math.cos(q) * d, cy + Math.sin(q) * d); g.rotate(q + V.af * 0.3); g.beginPath(); g.ellipse(0, 0, 6, 2.6, 0, 0, 7); g.fill(); g.restore(); }
      g.globalAlpha = 0.6 * a; g.strokeStyle = c.win; g.lineWidth = 3; g.beginPath(); g.moveTo(Pt(0.42, 2.2)[0], Pt(0.42, 2.2)[1]); g.lineTo(cx, cy + r * 0.6); g.stroke(); g.restore(); }
    // le bas aérien : la tête en bas, le bulbe souffle un cône de pollen sous lui
    if (M && M.blast && V.af >= M.blast[0] - 1 && V.af <= M.blast[1] + 6) { const t = (V.af - M.blast[0] + 1) / (M.blast[1] - M.blast[0] + 7), a = clamp(1.4 - t * 1.4, 0, 1), b0 = Pt(0.42, 2.2), L2 = 70 + 80 * Math.min(1, t * 2);
      g.save(); g.globalCompositeOperation = 'lighter'; const e = [b0[0] + n[0] * L2, b0[1] + n[1] * L2], gr = g.createLinearGradient(b0[0], b0[1], e[0], e[1]); gr.addColorStop(0, c.eye); gr.addColorStop(1, 'rgba(0,0,0,0)');
      g.globalAlpha = 0.85 * a; g.fillStyle = gr; g.beginPath(); g.moveTo(b0[0] + u[0] * 10, b0[1] + u[1] * 10); g.lineTo(e[0] + u[0] * 70, e[1] + u[1] * 70); g.lineTo(e[0] - u[0] * 70, e[1] - u[1] * 70); g.lineTo(b0[0] - u[0] * 10, b0[1] - u[1] * 10); g.closePath(); g.fill();
      g.fillStyle = c.win; for (let i = 0; i < 12; i++) { const d = L2 * ((i * 0.37 + t) % 1), w2 = (i % 2 ? 1 : -1) * d * 0.45 * ((i * 13) % 7) / 7; g.beginPath(); g.ellipse(b0[0] + n[0] * d + u[0] * w2, b0[1] + n[1] * d + u[1] * w2, 5, 2.4, i, 0, 7); g.fill(); }
      g.restore(); }
  } };
// une liane : un peu courbée, épaisse au bulbe et fine au bout, deux petites feuilles le long et une feuille au bout
function bastionVine(g, o, tp, len, col, t) {
  const dx = tp[0] - o[0], dy = tp[1] - o[1], nx = -dy / len, ny = dx / len, bend = Math.min(30, len * 0.18) * (dx >= 0 ? -1 : 1), c = [o[0] + dx * 0.5 + nx * bend, o[1] + dy * 0.5 + ny * bend];
  const at = u => [(1 - u) * (1 - u) * o[0] + 2 * u * (1 - u) * c[0] + u * u * tp[0], (1 - u) * (1 - u) * o[1] + 2 * u * (1 - u) * c[1] + u * u * tp[1]];
  const N = 14, pts = []; for (let i = 0; i <= N; i++) pts.push(at(i / N));
  g.save(); g.lineCap = 'round'; g.strokeStyle = SIL.dark;
  for (let i = 0; i < N; i++) { g.lineWidth = 7 - 4.5 * i / N; g.beginPath(); g.moveTo(pts[i][0], pts[i][1]); g.lineTo(pts[i + 1][0], pts[i + 1][1]); g.stroke(); }
  g.fillStyle = SIL.dark;
  const leaf = (u, sz, side) => { const p = at(u), q = at(Math.min(1, u + 0.02)), a = Math.atan2(q[1] - p[1], q[0] - p[0]) + side * 0.9; g.save(); g.translate(p[0], p[1]); g.rotate(a); g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(sz * 0.5, -sz * 0.38, sz, 0); g.quadraticCurveTo(sz * 0.5, sz * 0.38, 0, 0); g.fill(); g.restore(); };
  leaf(0.35, 13, 1); leaf(0.62, 11, -1);
  { const p = tp, q = at(0.92), a = Math.atan2(p[1] - q[1], p[0] - q[0]); g.save(); g.translate(p[0], p[1]); g.rotate(a); g.beginPath(); g.moveTo(-4, 0); g.quadraticCurveTo(6, -9, 18, 0); g.quadraticCurveTo(6, 9, -4, 0); g.fill(); g.restore(); }
  g.globalCompositeOperation = 'lighter'; g.strokeStyle = col; g.shadowColor = col; g.shadowBlur = 8; g.globalAlpha = 0.6; g.lineWidth = 1.3;
  g.beginPath(); pts.forEach((p, i) => i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])); g.stroke();
  g.restore();
}
