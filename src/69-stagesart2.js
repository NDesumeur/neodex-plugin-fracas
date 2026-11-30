// Les cinq arènes ajoutées : jardin suspendu, train de nuit, glacier, tour de l'horloge, grotte aux champignons. Même manière que les
// quatre premières (68-stagesart.js) : un ciel lumineux, des plans de silhouettes de plus en plus sombres, un sol sombre au bord éclairé.
// Chaque arène donne : back (le fond), body (le sol, peint une fois), extra (ce qui bouge sur le sol), plat (une plateforme), front.

// --- des silhouettes de plus ---
function canopy(c, x, y, hh, seed) {  // un arbre rond : un tronc qui se divise, un feuillage en boules
  c.lineCap = 'round'; c.strokeStyle = c.fillStyle;
  c.lineWidth = Math.max(1.5, hh * 0.07); c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + (hash(seed) - 0.5) * hh * 0.2, y - hh * 0.35, x + (hash(seed + 1) - 0.5) * hh * 0.15, y - hh * 0.55); c.stroke();
  c.beginPath();
  for (let i = 0; i < 9; i++) { const a = Math.PI * (0.1 + 0.8 * i / 8), r = hh * (0.2 + hash(seed + i * 3) * 0.12), cx = x + (i / 8 - 0.5) * hh * 0.7, cy = y - hh * 0.62 - Math.sin(a) * hh * 0.25;
    c.moveTo(cx + r, cy); c.arc(cx, cy, r, 0, 7); }
  c.fill();
}
function pine(c, x, y, hh) {  // un sapin : trois étages de pointes
  c.beginPath();
  for (let k = 0; k < 3; k++) { const top = y - hh + k * hh * 0.24, bw = hh * (0.17 + k * 0.08); c.moveTo(x, top); c.lineTo(x + bw, top + hh * 0.4); c.lineTo(x - bw, top + hh * 0.4); c.closePath(); }
  c.rect(x - hh * 0.03, y - hh * 0.12, hh * 0.06, hh * 0.12); c.fill();
}
function shroom(c, x, y, hh, cw, seed) {  // un champignon : un pied courbé, un chapeau bombé
  const lean = (hash(seed) - 0.5) * cw * 0.3;
  c.beginPath(); c.moveTo(x - cw * 0.1, y); c.quadraticCurveTo(x - cw * 0.04 + lean, y - hh * 0.5, x - cw * 0.07 + lean, y - hh); c.lineTo(x + cw * 0.07 + lean, y - hh); c.quadraticCurveTo(x + cw * 0.06 + lean, y - hh * 0.5, x + cw * 0.12, y); c.closePath(); c.fill();
  const cx = x + lean, cy = y - hh;
  c.beginPath(); c.moveTo(cx - cw / 2, cy + cw * 0.06); c.bezierCurveTo(cx - cw * 0.5, cy - cw * 0.38, cx + cw * 0.5, cy - cw * 0.38, cx + cw / 2, cy + cw * 0.06); c.quadraticCurveTo(cx, cy - cw * 0.04, cx - cw / 2, cy + cw * 0.06); c.fill();
  return [cx, cy];
}
function gear(g, x, y, r, n, rot) {  // une roue dentée, évidée, avec ses rayons
  g.beginPath();
  for (let i = 0; i < n * 2; i++) { const a0 = rot + i * Math.PI / n, a1 = a0 + Math.PI / n, R = i % 2 ? r * 0.84 : r; g.arc(x, y, R, a0 + (i % 2 ? 0 : 0.06), a1 - (i % 2 ? 0 : 0.06)); }
  g.closePath(); g.moveTo(x + r * 0.62, y); g.arc(x, y, r * 0.62, 0, Math.PI * 2, true); g.fill('evenodd');
  g.beginPath(); for (let k = 0; k < 5; k++) { const a = rot + k * Math.PI * 0.4; g.moveTo(x + Math.cos(a - 0.12) * r * 0.15, y + Math.sin(a - 0.12) * r * 0.15); g.lineTo(x + Math.cos(a - 0.05) * r * 0.64, y + Math.sin(a - 0.05) * r * 0.64); g.lineTo(x + Math.cos(a + 0.05) * r * 0.64, y + Math.sin(a + 0.05) * r * 0.64); g.lineTo(x + Math.cos(a + 0.12) * r * 0.15, y + Math.sin(a + 0.12) * r * 0.15); }
  g.fill(); g.beginPath(); g.arc(x, y, r * 0.2, 0, 7); g.fill();
}
// une crête qui se raccorde d'un bord à l'autre (pour les plans qui défilent derrière le train)
function tridge(c, w, h, y0, amp, seed, col) {
  c.beginPath(); c.moveTo(0, h);
  for (let x = 0; x <= w; x += 4) { let y = y0; for (let n = 1; n <= 7; n++) y -= Math.sin(2 * Math.PI * n * x / w + hash(seed + n) * 6.28) * amp / n; c.lineTo(x, y); }
  c.lineTo(w, h); c.closePath(); c.fillStyle = col; c.fill();
}
// un plan qui défile tout seul (sp : vitesse), en plus de la parallaxe de la caméra
function scrollPar(g, W, H, cam, f, key, sp, t, paint) {
  const w = Math.ceil(W * 1.3), img = cached(key, w, H, paint);
  const ox = Math.round((W - w) / 2 - cam.x * cam.s * f), oy = Math.round(-(cam.y + 200) * cam.s * f * 0.6), d = ((t * sp * H / 1080) % w + w) % w;
  g.drawImage(img, ox - d, oy); g.drawImage(img, ox - d + w, oy);
}
// une chaîne de montagnes irrégulière : des sommets plus ou moins hauts, plus ou moins serrés, la neige sur les plus hauts
function massif(c, w, h, y0, amp, seed, col, snow, sh) {
  const pts = []; let x = -w * 0.02, i = 0;
  while (x < w * 1.02) { i++; const k = hash(seed + i * 3.7); pts.push([x, y0 - amp * (k < 0.25 ? 0.15 + k : 0.4 + k * 0.6)]); x += w * (0.014 + hash(seed + i * 5.1) * 0.04); }
  c.fillStyle = col; c.beginPath(); c.moveTo(0, h); for (const p of pts) c.lineTo(p[0], p[1]); c.lineTo(w, h); c.closePath(); c.fill();
  // la face qui descend vers la droite est à l'ombre (la lumière vient de gauche)
  const faces = col2 => { c.fillStyle = col2; c.beginPath(); pts.forEach((p, j) => { const q = pts[j + 1]; if (!q || q[1] <= p[1]) return; const lo = Math.min(h, q[1] + (q[1] - p[1]) * 1.5); c.moveTo(p[0], p[1]); c.lineTo(q[0], q[1]); c.lineTo(q[0] - (q[0] - p[0]) * 0.3, lo); c.lineTo(p[0] + (q[0] - p[0]) * 0.15, lo + amp * 0.1); }); c.fill(); };
  if (sh) faces(sh[0]);
  if (!snow) return;
  c.fillStyle = snow; const line = y0 - amp * 0.62;
  pts.forEach((p, j) => { if (p[1] > line) return; const a = pts[j - 1] || p, b = pts[j + 1] || p, d = (line - p[1]) / amp * 0.9 + 0.12;
    c.beginPath(); c.moveTo(p[0], p[1]); c.lineTo(p[0] + (b[0] - p[0]) * d, p[1] + (b[1] - p[1]) * d); c.lineTo(p[0] + (b[0] - p[0]) * d * 0.4, p[1] + (b[1] - p[1]) * d * 0.4 + amp * 0.05); c.lineTo(p[0] + (a[0] - p[0]) * d * 0.55, p[1] + (a[1] - p[1]) * d * 0.55 + amp * 0.03); c.lineTo(p[0] + (a[0] - p[0]) * d, p[1] + (a[1] - p[1]) * d); c.fill(); });
  if (!sh) return;
  // la neige à l'ombre : seulement là où il y a de la neige
  c.save(); c.beginPath(); pts.forEach((p, j) => { if (p[1] > line) return; const a = pts[j - 1] || p, b = pts[j + 1] || p, d = (line - p[1]) / amp * 0.9 + 0.12; c.moveTo(p[0], p[1]); c.lineTo(p[0] + (b[0] - p[0]) * d, p[1] + (b[1] - p[1]) * d); c.lineTo(p[0] + (b[0] - p[0]) * d * 0.4, p[1] + (b[1] - p[1]) * d * 0.4 + amp * 0.05); c.lineTo(p[0] + (a[0] - p[0]) * d * 0.55, p[1] + (a[1] - p[1]) * d * 0.55 + amp * 0.03); c.lineTo(p[0] + (a[0] - p[0]) * d, p[1] + (a[1] - p[1]) * d); c.closePath(); }); c.clip(); faces(sh[1]); c.restore();
}
const icicle = (c, x, y, w, hh) => { c.moveTo(x - w / 2, y); c.lineTo(x, y + hh); c.lineTo(x + w / 2, y); };

const STAGE_ART = {
  // ---------- le jardin suspendu : un matin clair au-dessus des nuages, des îles fleuries, des cascades ----------
  jardin: {
    back(g, W, H, cam, t) {
      g.drawImage(cached('sky-jardin', W, H, (c, w, h) => {
        c.fillStyle = vgrad(c, 0, h, [[0, '#2f6fae'], [0.3, '#6faad2'], [0.55, '#bfe0e4'], [0.72, '#fff0d0'], [0.86, '#ffd6b0'], [1, '#f0b0a8']]); c.fillRect(0, 0, w, h);
        const sx0 = w * 0.74, sy0 = h * 0.2;
        glow(c, sx0, sy0, h * 0.8, 'rgba(255,246,210,0.45)'); rays(c, sx0, sy0, h * 1.3, 'rgba(255,250,220,0.1)', 14, Math.PI * 0.45, Math.PI * 0.95, 21, h * 0.06);
        c.fillStyle = '#fffbea'; c.beginPath(); c.arc(sx0, sy0, h * 0.06, 0, 7); c.fill(); glow(c, sx0, sy0, h * 0.16, 'rgba(255,255,240,0.9)');
        for (let i = 0; i < 6; i++) { const y = h * (0.1 + i * 0.05), x = w * hash(i * 3.1), L = w * (0.2 + hash(i) * 0.25); c.fillStyle = `rgba(255,255,255,${0.14 + i * 0.03})`; c.beginPath(); c.ellipse(x, y, L / 2, h * 0.01, 0, 0, 7); c.fill(); }
        for (let i = 0; i < 9; i++) cloudBank(c, w * (i / 8) + (hash(i + 7) - 0.5) * w * 0.08, h * (0.76 + hash(i + 2) * 0.05), w * 0.3, h * 0.07, 'rgba(255,255,250,0.97)', 'rgba(240,190,180,0.85)', i * 13 + 1);
        for (let i = 0; i < 8; i++) cloudBank(c, w * (i / 7) + (hash(i + 40) - 0.5) * w * 0.1, h * (0.88 + hash(i + 9) * 0.04), w * 0.34, h * 0.07, 'rgba(255,236,226,0.97)', 'rgba(210,150,160,0.95)', i * 19 + 4);
      }), 0, 0);
      parLayer(g, W, H, cam, 0.025, 'far-jardin', (c, w, h) => {
        for (let i = 0; i < 7; i++) { const x = w * (0.04 + i * 0.15 + hash(i + 3) * 0.05), y = h * (0.42 + hash(i + 11) * 0.18), s = h * (0.04 + hash(i + 6) * 0.03);
          c.fillStyle = 'rgba(255,255,255,0.35)'; c.fillRect(x - s * 0.15, y + s * 0.5, s * 0.12, h * 0.3 * (0.5 + hash(i))); // une cascade qui tombe dans les nuages
          c.fillStyle = '#8fb4c4'; isle(c, x, y, s * 2.4, i * 7 + 2, 3); canopy(c, x - s * 0.3, y, s * 1.1, i * 5); if (i % 2) canopy(c, x + s * 0.5, y, s * 0.8, i * 9); }
        haze(c, w, h * 0.66, h * 0.08, 'rgba(255,240,220,0.4)');
      });
      parLayer(g, W, H, cam, 0.06, 'mid-jardin', (c, w, h) => {
        const L = [[0.1, 0.4, 0.15, 1], [0.38, 0.3, 0.09, 2], [0.66, 0.36, 0.13, 3], [0.93, 0.28, 0.1, 4]];
        for (const [kx, ky, kw, sd] of L) { const x = w * kx, y = h * ky, s = h * kw;
          c.fillStyle = 'rgba(255,255,255,0.4)'; c.fillRect(x + s * 0.3, y + s * 0.3, s * 0.08, h * 0.5);
          c.fillStyle = '#5a8486'; isle(c, x, y, s * 2, sd * 17, 7); canopy(c, x - s * 0.4, y, s * 1.2, sd * 3); canopy(c, x + s * 0.35, y, s * 0.9, sd * 7);
          c.strokeStyle = '#5a8486'; c.lineWidth = 1.5; for (let k = 0; k < 6; k++) { const vx = x - s * 0.8 + k * s * 0.32; c.beginPath(); c.moveTo(vx, y + s * 0.1); c.quadraticCurveTo(vx + 6, y + s * 0.6, vx - 2, y + s * (0.7 + hash(sd + k) * 0.6)); c.stroke(); } }
        c.strokeStyle = '#5a8486'; c.lineWidth = 2; c.beginPath(); c.moveTo(w * 0.1 + h * 0.15, h * 0.4); c.quadraticCurveTo(w * 0.24, h * 0.42, w * 0.38 - h * 0.09, h * 0.3); c.stroke();  // un pont de corde entre deux îles
        haze(c, w, h * 0.58, h * 0.06, 'rgba(255,240,220,0.25)');
      });
      parLayer(g, W, H, cam, 0.11, 'near-jardin', (c, w, h) => {
        c.fillStyle = '#21423c';
        const branch = (x0, y0, x1, y1, th) => { c.lineCap = 'round'; c.strokeStyle = c.fillStyle; c.lineWidth = th; c.beginPath(); c.moveTo(x0, y0); c.quadraticCurveTo((x0 + x1) / 2, y0 + (y1 - y0) * 0.2, x1, y1); c.stroke();
          for (let i = 0; i < 14; i++) { const k = i / 13, lx = x0 + (x1 - x0) * k, ly = y0 + (y1 - y0) * k * k + (hash(i + x0) - 0.5) * th * 3; c.beginPath(); c.ellipse(lx, ly, th * 1.6, th * 0.7, (hash(i) - 0.5) * 2, 0, 7); c.fill(); }
          for (let i = 0; i < 5; i++) { const k = 0.2 + i * 0.17, vx = x0 + (x1 - x0) * k, vy = y0 + (y1 - y0) * k * k; c.lineWidth = 1.5; c.beginPath(); c.moveTo(vx, vy); c.quadraticCurveTo(vx + 8, vy + h * 0.12, vx - 4, vy + h * (0.15 + hash(i * 3 + x0) * 0.2)); c.stroke(); } };
        branch(-h * 0.05, h * 0.02, w * 0.16, h * 0.16, h * 0.022); branch(w + h * 0.05, -h * 0.01, w * 0.86, h * 0.12, h * 0.02);
      });
      for (let i = 0; i < 3; i++) { const x = ((i * 1000 + t * (0.3 + i * 0.12)) % 3000) - 1500, y = 80 + i * 60, px = W / 2 + (x - cam.x * 0.15) * cam.s * 0.7, py = H * 0.6 + (y - (cam.y + 200) * 0.1) * cam.s * 0.7;
        cloudBank(g, px, py, W * 0.3, H * 0.03, 'rgba(255,255,255,0.5)', 'rgba(255,220,210,0.2)', i * 31, 10); }
    },
    body(c, st) {
      st.sol.forEach((so, n) => { const x1 = so.x1, x2 = so.x2, w = x2 - x1;
        c.beginPath(); rough(c, [[x1, 0], [x2, 0], [x2 - 6, 24], [x2 - 40, 140], [x2 - w * 0.3, 330], [x1 + w * (n ? 0.45 : 0.55), 460], [x1 + w * 0.28, 300], [x1 + 30, 110], [x1 + 6, 20]], 20, 11 + n * 7); c.closePath();
        c.fillStyle = vgrad(c, 0, 460, [[0, '#2a3b30'], [0.12, '#1d2a22'], [1, '#0f1712']]); c.fill();
        c.fillStyle = '#2f4a30'; c.beginPath(); c.moveTo(x1 - 4, -2); for (let x = x1; x <= x2; x += 18) c.lineTo(x, 10 + hash(x * 0.1) * 12); c.lineTo(x2 + 4, -2); c.closePath(); c.fill();  // l'herbe épaisse du bord
        c.strokeStyle = 'rgba(160,140,110,0.2)'; c.lineWidth = 2; for (let k = 0; k < 3; k++) { c.beginPath(); c.moveTo(x1 + 30, 60 + k * 50); c.lineTo(x2 - 30, 64 + k * 50); c.stroke(); }  // les couches de terre
        c.strokeStyle = '#0f1712'; for (let i = 0; i < 9; i++) { const x = x1 + w * (0.1 + hash(i * 5 + n) * 0.8), y0 = 150 + hash(i) * 200, L = 50 + hash(i * 3) * 150; c.lineWidth = 2 + hash(i * 7) * 4; c.beginPath(); c.moveTo(x, y0 - 30); c.bezierCurveTo(x + 20, y0 + L * 0.3, x - 25, y0 + L * 0.7, x + 8, y0 + L); c.stroke(); }
        // derrière les combattants : un arbre sur l'île de gauche, une arche de pierre fleurie sur celle de droite
        c.fillStyle = '#22352b';
        if (!n) { c.lineWidth = 16; c.strokeStyle = c.fillStyle; c.beginPath(); c.moveTo(x1 + 110, 4); c.quadraticCurveTo(x1 + 90, -90, x1 + 130, -170); c.stroke(); canopy(c, x1 + 125, -60, 240, 3); }
        else { c.fillRect(x2 - 190, -150, 26, 150); c.fillRect(x2 - 70, -150, 26, 150); c.beginPath(); c.moveTo(x2 - 196, -150); c.quadraticCurveTo(x2 - 117, -230, x2 - 38, -150); c.lineTo(x2 - 50, -140); c.quadraticCurveTo(x2 - 117, -205, x2 - 184, -140); c.closePath(); c.fill();
          for (let i = 0; i < 12; i++) { const a = Math.PI * (1 + i / 11), r = 82; c.beginPath(); c.arc(x2 - 117 + Math.cos(a) * r, -150 + Math.sin(a) * r * 0.9 + 10, 9 + hash(i) * 6, 0, 7); c.fill(); } }
      });
    },
    extra(g, st, P, s, t) {
      // la cascade qui tombe du bord intérieur de l'île de gauche, et les fleurs qui luisent dans l'herbe
      const [wx, wy] = P(st.sol[0].x2 - 30, 60), [, wb] = P(0, 900); g.save();
      g.fillStyle = vgrad(g, wy, wb, [[0, 'rgba(230,250,255,0.75)'], [1, 'rgba(230,250,255,0)']]); g.fillRect(wx - 9 * s, wy, 18 * s, wb - wy);
      g.fillStyle = 'rgba(255,255,255,0.55)'; for (let i = 0; i < 6; i++) { const y = wy + (((t * 6 + i * 70) % 420) * s); g.fillRect(wx - 7 * s + (i % 3) * 5 * s, y, 3 * s, 26 * s); }
      for (const so of st.sol) for (let i = 0; i < 9; i++) { const [x, y] = P(so.x1 + 20 + hash(i * 7 + so.x1) * (so.x2 - so.x1 - 40), -2), col = i % 3 ? '255,200,230' : '255,250,190', k = 0.6 + Math.sin(t * 0.05 + i) * 0.25;
        glow(g, x, y, 14 * s, `rgba(${col},${k * 0.6})`); g.fillStyle = `rgba(${col},0.95)`; g.beginPath(); g.arc(x, y, 3 * s, 0, 7); g.fill(); }
      // des brins d'herbe qui bougent avec le vent
      g.strokeStyle = '#2f4a30'; g.lineWidth = 2 * s; g.beginPath();
      for (const so of st.sol) for (let i = 0; i < 36; i++) { const x = so.x1 + (so.x2 - so.x1) * hash(i * 3.7 + so.x1), [px, py] = P(x, 2), hh = (8 + hash(i) * 10) * s, sw = Math.sin(t * 0.04 + x * 0.02) * 4 * s; g.moveTo(px, py); g.quadraticCurveTo(px + sw * 0.4, py - hh * 0.6, px + sw, py - hh); }
      g.stroke(); g.restore();
    },
    plat(g, p, l, r, s, t) {
      const ww = r[0] - l[0], cx = (l[0] + r[0]) / 2, th = 16 * s;
      // les cordes qui montent hors de l'écran
      g.strokeStyle = '#3a2c20'; g.lineWidth = 2.5 * s; g.beginPath(); for (const x of [l[0] + 8 * s, r[0] - 8 * s]) { g.moveTo(x, l[1]); g.lineTo(cx + (x - cx) * 0.4, l[1] - 1400 * s); } g.stroke();
      if (p.mv) {  // une nacelle en osier
        g.fillStyle = '#2e2318'; g.beginPath(); g.moveTo(l[0], l[1]); g.lineTo(r[0], r[1]); g.lineTo(r[0] - ww * 0.1, l[1] + th * 3); g.lineTo(l[0] + ww * 0.1, l[1] + th * 3); g.closePath(); g.fill();
        g.strokeStyle = 'rgba(200,160,110,0.25)'; g.lineWidth = 1.5 * s; g.beginPath(); for (let k = 1; k < 4; k++) { g.moveTo(l[0] + ww * 0.03 * k, l[1] + th * 0.75 * k); g.lineTo(r[0] - ww * 0.03 * k, l[1] + th * 0.75 * k); } for (let x = l[0] + 14 * s; x < r[0] - 8 * s; x += 16 * s) { g.moveTo(x, l[1]); g.lineTo(x + (cx - x) * 0.2, l[1] + th * 3); } g.stroke();
        g.fillStyle = '#3c5a34'; for (let k = 0; k < 7; k++) { g.beginPath(); g.arc(l[0] + ww * (0.08 + k * 0.14), l[1] - 2 * s, (6 + hash(k) * 4) * s, Math.PI, 0); g.fill(); }  // des fleurs qui débordent
        return; }
      // le ponton du milieu : des planches et deux bacs de fleurs
      g.fillStyle = '#33271c'; g.fillRect(l[0], l[1], ww, th); g.strokeStyle = 'rgba(0,0,0,0.35)'; g.lineWidth = 1.5 * s; g.beginPath(); for (let x = l[0] + 20 * s; x < r[0]; x += 20 * s) { g.moveTo(x, l[1]); g.lineTo(x, l[1] + th); } g.stroke();
      g.fillStyle = '#2a3a2a'; for (const x of [l[0] + 4 * s, r[0] - 30 * s]) { g.fillRect(x, l[1] + th, 26 * s, 14 * s); g.beginPath(); g.arc(x + 13 * s, l[1] + th + 22 * s, 12 * s, 0, Math.PI); g.fill(); }
    },
    front(g, W, H, cam, t) {
      for (let i = 0; i < 24; i++) { const sp = 0.5 + hash(i) * 0.7, x = ((hash(i * 2) * W * 1.2 + t * sp * 1.1 + Math.sin(t * 0.02 + i) * 50) % (W * 1.2)) - W * 0.1, y = (hash(i * 3) * H + t * sp * 0.5) % H, a = t * 0.04 + i;
        g.fillStyle = i % 2 ? 'rgba(255,190,220,0.75)' : 'rgba(170,230,150,0.7)'; g.beginPath(); g.ellipse(x, y, 4.5, 2, a, 0, 7); g.fill(); }
    } },

  // ---------- le train de nuit : un ciel étoilé, des montagnes, une forêt et des poteaux qui défilent ----------
  train: {
    back(g, W, H, cam, t) {
      g.drawImage(cached('sky-train', W, H, (c, w, h) => {
        c.fillStyle = vgrad(c, 0, h, [[0, '#050818'], [0.4, '#141c48'], [0.7, '#2e2a62'], [0.86, '#5a3a72'], [1, '#8a4a70']]); c.fillRect(0, 0, w, h);
        for (let i = 0; i < 220; i++) { c.fillStyle = `rgba(230,235,255,${0.15 + hash(i) * 0.7})`; const r = hash(i * 5) < 0.07 ? 1.7 : 0.9; c.beginPath(); c.arc(hash(i * 2) * w, hash(i * 3) * h * 0.62, r, 0, 7); c.fill(); }
        const mx = w * 0.24, my = h * 0.2, mr = h * 0.06;
        glow(c, mx, my, h * 0.6, 'rgba(160,180,255,0.25)'); c.fillStyle = '#f2f2ff'; c.beginPath(); c.arc(mx, my, mr, 0, 7); c.fill();
        c.fillStyle = '#121a44'; c.beginPath(); c.arc(mx + mr * 0.45, my - mr * 0.15, mr * 0.9, 0, 7); c.fill();  // un croissant
        for (let i = 0; i < 4; i++) cloudBank(c, w * (0.15 + i * 0.25), h * (0.42 + hash(i + 3) * 0.12), w * 0.24, h * 0.025, 'rgba(150,140,210,0.3)', 'rgba(40,30,80,0.3)', i * 7);
      }), 0, 0);
      // les grandes montagnes : roche bleue, neige sur les sommets, glaciers dans les combes
      scrollPar(g, W, H, cam, 0.015, 'alps-train', 0.12, t, (c, w, h) => {
        const rid = (y0, amp, seed) => { c.beginPath(); c.moveTo(0, h); for (let x = 0; x <= w; x += 3) { let y = y0; for (let n = 1; n <= 9; n++) y -= Math.abs(Math.sin(Math.PI * n * x / w * 2 + hash(seed + n) * 6.28)) * amp / n; c.lineTo(x, y); } c.lineTo(w, h); c.closePath(); };
        rid(h * 0.66, h * 0.16, 4); c.fillStyle = '#34356e'; c.fill();
        c.save(); rid(h * 0.66, h * 0.16, 4); c.clip();
        c.fillStyle = vgrad(c, h * 0.36, h * 0.66, [[0, '#262760'], [1, '#3e3a78']]); for (let x = 0; x < w; x += 6) c.fillRect(x, h * 0.36, 3, h * 0.3 * hash(x * 0.3));  // les ombres des ravines
        c.fillStyle = '#a8acdc'; c.beginPath(); c.moveTo(0, 0); for (let x = 0; x <= w; x += 6) c.lineTo(x, h * (0.43 + Math.sin(x * 0.05) * 0.015 + hash(x) * 0.04)); c.lineTo(w, 0); c.fill();
        c.restore();
        rid(h * 0.7, h * 0.08, 13); c.fillStyle = '#2a2a60'; c.fill();
        haze(c, w, h * 0.62, h * 0.08, 'rgba(120,110,190,0.35)');
      });
      scrollPar(g, W, H, cam, 0.025, 'far-train', 0.35, t, (c, w, h) => {
        tridge(c, w, h, h * 0.66, h * 0.1, 3, '#2c2c62');
        c.fillStyle = '#2c2c62'; const cx0 = w * 0.62, cy0 = h * 0.64; c.fillRect(cx0 - h * 0.04, cy0 - h * 0.05, h * 0.08, h * 0.08); for (const [dx, tw, th] of [[-0.05, 0.014, 0.09], [0.04, 0.012, 0.075], [0, 0.018, 0.11]]) { c.fillRect(cx0 + dx * h - tw * h / 2, cy0 - th * h, tw * h, th * h); c.beginPath(); c.moveTo(cx0 + dx * h - tw * h * 0.8, cy0 - th * h); c.lineTo(cx0 + dx * h, cy0 - th * h - h * 0.025); c.lineTo(cx0 + dx * h + tw * h * 0.8, cy0 - th * h); c.fill(); }  // un château
        c.fillStyle = 'rgba(255,210,140,0.9)'; c.fillRect(cx0 - h * 0.002, cy0 - h * 0.085, h * 0.004, h * 0.006); c.fillRect(cx0 - h * 0.022, cy0 - h * 0.03, h * 0.004, h * 0.006);
        c.fillStyle = vgrad(c, h * 0.7, h * 0.76, [[0, '#3a3c7a'], [1, '#1c1c48']]); c.fillRect(0, h * 0.7, w, h * 0.05);  // le lac
        for (let y = h * 0.702; y < h * 0.75; y += 2) { const ww = h * (0.02 + hash(y) * 0.05); c.fillStyle = 'rgba(220,225,255,0.35)'; c.fillRect(w * 0.24 - ww / 2 + (hash(y * 3) - 0.5) * h * 0.02, y, ww, 1); }
        tridge(c, w, h, h * 0.75, h * 0.03, 9, '#232252');
        c.strokeStyle = '#232252'; c.fillStyle = '#232252'; c.lineWidth = Math.max(1, h * 0.002); for (const mx of [0.15, 0.82]) { const x = w * mx, y = h * 0.735; c.beginPath(); c.moveTo(x - h * 0.006, y); c.lineTo(x - h * 0.003, y - h * 0.035); c.lineTo(x + h * 0.003, y - h * 0.035); c.lineTo(x + h * 0.006, y); c.fill(); c.beginPath(); for (let k = 0; k < 4; k++) { const a = k * Math.PI / 2 + 0.4; c.moveTo(x, y - h * 0.035); c.lineTo(x + Math.cos(a) * h * 0.022, y - h * 0.035 + Math.sin(a) * h * 0.022); } c.stroke(); }  // des moulins
        for (let i = 0; i < 40; i++) { const x = hash(i * 7) * w, y = h * (0.73 + hash(i * 3) * 0.05); c.fillStyle = `rgba(255,210,140,${0.4 + hash(i) * 0.5})`; c.fillRect(x, y, 2, 2); }  // un village au loin
        haze(c, w, h * 0.74, h * 0.06, 'rgba(140,110,180,0.3)');
      });
      scrollPar(g, W, H, cam, 0.045, 'hill-train', 1.1, t, (c, w, h) => {
        tridge(c, w, h, h * 0.66, h * 0.035, 21, '#1e1d48');
        c.fillStyle = '#1e1d48'; for (let i = 0; i < 40; i++) { const x = hash(i * 9) * w, y = h * (0.64 + hash(i * 4) * 0.03); for (const o of [-w, 0, w]) pine(c, x + o, y + h * 0.02, h * (0.04 + hash(i) * 0.03)); }
        c.fillStyle = 'rgba(210,215,255,0.5)'; for (let x = 0; x < w; x += 3) { const y = h * 0.66 - Math.sin(x / w * Math.PI * 6 + 1) * h * 0.012; if (hash(x) < 0.5) c.fillRect(x, y, 3, 1); }  // la neige sur la crête
        for (const fx of [0.3, 0.71]) { const x = w * fx, y = h * 0.665; c.fillStyle = '#16153a'; c.fillRect(x - h * 0.012, y - h * 0.014, h * 0.024, h * 0.016); c.beginPath(); c.moveTo(x - h * 0.016, y - h * 0.014); c.lineTo(x, y - h * 0.028); c.lineTo(x + h * 0.016, y - h * 0.014); c.fill(); c.fillStyle = 'rgba(255,200,120,0.9)'; c.fillRect(x - h * 0.006, y - h * 0.008, h * 0.005, h * 0.005); }  // des chalets
      });
      scrollPar(g, W, H, cam, 0.06, 'mid-train', 2.2, t, (c, w, h) => {
        c.fillStyle = '#141334'; c.fillRect(0, h * 0.74, w, h * 0.26);
        const n = 30; for (let i = 0; i < n; i++) { const x = (i + hash(i) * 0.6) * w / n, hh = h * (0.1 + hash(i + 5) * 0.12); for (const o of [-w, 0, w]) { c.fillStyle = '#141334'; pine(c, x + o, h * 0.76, hh); c.fillStyle = 'rgba(200,205,250,0.55)'; for (let q = 0; q < 3; q++) { const ty = h * 0.76 - hh + q * hh * 0.24 + hh * 0.36, bw = hh * (0.17 + q * 0.08); c.fillRect(x + o - bw * 0.9, ty, bw * 0.8, Math.max(1, hh * 0.03)); } } }  // des sapins poudrés de neige
        c.fillStyle = '#0e0d28'; const np = 5; for (let i = 0; i < np; i++) { const x = i * w / np; c.fillRect(x - 3, h * 0.46, 6, h * 0.3); c.fillRect(x - 22, h * 0.48, 44, 4); c.fillStyle = 'rgba(180,190,255,0.5)'; c.fillRect(x - 20, h * 0.475, 4, 3); c.fillRect(x + 16, h * 0.475, 4, 3); c.fillStyle = '#0e0d28'; }  // les poteaux, leurs isolateurs
        c.strokeStyle = '#0e0d28'; c.lineWidth = 1.4; for (let i = 0; i < np; i++) { const x0 = i * w / np, x1 = x0 + w / np; for (const dy of [0, 10]) { c.beginPath(); c.moveTo(x0 - 18, h * 0.48 + dy); c.quadraticCurveTo((x0 + x1) / 2, h * 0.52 + dy, x1 - 18, h * 0.48 + dy); c.stroke(); } }
      });
      // tout près : des poteaux qui passent très vite, flous
      const sp = 22 * H / 1080; g.save(); g.fillStyle = 'rgba(8,6,20,0.85)';
      for (let i = 0; i < 2; i++) { const x = W - ((t * sp + i * W * 0.8) % (W * 1.6)); g.fillRect(x, 0, 26 * H / 1080, H); g.globalAlpha = 0.3; g.fillRect(x + 26 * H / 1080, 0, 40 * H / 1080, H); g.globalAlpha = 1; }
      g.restore();
    },
    body(c, st, m) {
      const x1 = m.x1, x2 = m.x2, n = 3, gap = 34, ww = (x2 - x1 - gap * (n - 1)) / n, gold = '#c8a052', goldD = '#7a5a2a';
      for (let k = 0; k < n; k++) { const a = x1 + k * (ww + gap), b = a + ww;
        // la caisse : bleu nuit verni, toit bombé avec son lanterneau
        c.fillStyle = vgrad(c, 0, 214, [[0, '#2c2a52'], [0.08, '#20203e'], [0.6, '#181732'], [1, '#0e0d1e']]);
        c.beginPath(); c.moveTo(a, 14); c.quadraticCurveTo(a, 0, a + 22, 0); c.lineTo(b - 22, 0); c.quadraticCurveTo(b, 0, b, 14); c.lineTo(b, 206); c.lineTo(a, 206); c.closePath(); c.fill();
        c.fillStyle = '#3a3662'; c.fillRect(a + 6, 0, ww - 12, 5); c.fillStyle = '#121024'; c.fillRect(a + 4, 22, ww - 8, 4);  // l'arête du toit et la gouttière
        c.fillStyle = '#1a1830'; c.fillRect(a + 60, -14, ww - 120, 14); c.fillStyle = '#2e2a50'; c.fillRect(a + 56, -16, ww - 112, 4);  // le lanterneau
        for (let x = a + 74; x < b - 80; x += 46) { c.fillStyle = 'rgba(255,200,120,0.55)'; c.fillRect(x, -10, 26, 6); }
        // les filets dorés
        c.fillStyle = gold; c.fillRect(a + 2, 36, ww - 4, 2); c.fillRect(a + 2, 136, ww - 4, 3); c.fillStyle = goldD; c.fillRect(a + 2, 142, ww - 4, 1); c.fillRect(a + 2, 196, ww - 4, 2);
        // les portes aux deux bouts, avec leur hublot, leur poignée et leur marchepied
        for (const dx of [a + 10, b - 48]) { c.fillStyle = '#0e0c1c'; c.fillRect(dx - 2, 44, 42, 154); c.fillStyle = '#1c1a36'; c.fillRect(dx, 46, 38, 150);
          c.fillStyle = '#0a0814'; c.beginPath(); c.arc(dx + 19, 78, 12, 0, 7); c.fill(); c.fillStyle = 'rgba(255,200,120,0.7)'; c.beginPath(); c.arc(dx + 19, 78, 9, 0, 7); c.fill();
          c.fillStyle = gold; c.fillRect(dx + (dx < a + ww / 2 ? 32 : 3), 110, 3, 26); c.fillStyle = '#0a0814'; c.fillRect(dx - 4, 206, 46, 6); }
        // les fenêtres : cadre arrondi, rideaux, lampe, voyageurs et bagages
        for (let x = a + 66; x < b - 100; x += 70) { const r = hash(x * 0.13 + k), lit = r < 0.7;
          c.fillStyle = '#0a0814'; c.beginPath(); c.moveTo(x - 4, 126); c.lineTo(x - 4, 58); c.quadraticCurveTo(x - 4, 50, x + 6, 50); c.lineTo(x + 46, 50); c.quadraticCurveTo(x + 56, 50, x + 56, 58); c.lineTo(x + 56, 126); c.fill();
          c.fillStyle = lit ? vgrad(c, 54, 122, [[0, '#ffd890'], [1, '#d88a4a']]) : '#1c1834'; c.fillRect(x, 55, 52, 68);
          if (lit) { c.fillStyle = 'rgba(60,20,30,0.75)'; c.fillRect(x + 2, 60, 46, 4);  // le porte-bagages
            if (hash(x * 7) < 0.5) c.fillRect(x + 8 + hash(x) * 20, 52 + 4, 14, 6);  // une valise
            if (hash(x) < 0.65) { const px = x + 14 + hash(x * 3) * 22; c.fillStyle = 'rgba(40,16,26,0.85)'; c.beginPath(); c.arc(px, 86, 7, 0, 7); c.fill(); c.fillRect(px - 10, 94, 20, 29); if (hash(x * 5) < 0.4) c.fillRect(px - 15, 74, 30, 4); }  // un voyageur, parfois avec un chapeau
            c.fillStyle = 'rgba(255,240,200,0.9)'; c.fillRect(x + 23, 55, 6, 4); }
          c.fillStyle = lit ? '#8a2a3a' : '#3a1a2a'; c.beginPath(); c.moveTo(x, 55); c.lineTo(x + 12, 55); c.quadraticCurveTo(x + 6, 86, x + 10, 123); c.lineTo(x, 123); c.fill(); c.beginPath(); c.moveTo(x + 52, 55); c.lineTo(x + 40, 55); c.quadraticCurveTo(x + 46, 86, x + 42, 123); c.lineTo(x + 52, 123); c.fill();  // les rideaux
          c.fillStyle = 'rgba(255,255,255,0.12)'; c.beginPath(); c.moveTo(x + 14, 55); c.lineTo(x + 24, 55); c.lineTo(x + 14, 75); c.fill();  // un reflet
          c.fillStyle = gold; c.fillRect(x - 4, 125, 60, 2); }
        // les panneaux du bas, rivetés, et l'emblème au milieu
        for (let x = a + 60; x < b - 60; x += 52) { c.fillStyle = 'rgba(0,0,0,0.3)'; c.fillRect(x, 150, 46, 40); c.fillStyle = 'rgba(150,130,210,0.12)'; c.fillRect(x, 150, 46, 2); c.fillStyle = 'rgba(200,180,255,0.25)'; for (const [rx, ry] of [[3, 4], [43, 4], [3, 36], [43, 36]]) c.fillRect(x + rx - 1, 150 + ry - 1, 2, 2); }
        const ex = (a + b) / 2; c.fillStyle = '#16142a'; c.beginPath(); c.arc(ex, 170, 20, 0, 7); c.fill(); c.strokeStyle = gold; c.lineWidth = 3; c.beginPath(); c.arc(ex, 170, 17, 0, 7); c.stroke();
        c.fillStyle = gold; c.beginPath(); c.moveTo(ex, 158); c.lineTo(ex + 6, 168); c.lineTo(ex + 2, 168); c.lineTo(ex + 7, 182); c.lineTo(ex - 6, 166); c.lineTo(ex - 2, 166); c.closePath(); c.fill();  // un éclair : l'express Fracas
        // le châssis : longerons, réservoirs, tuyaux
        c.fillStyle = '#0a0814'; c.fillRect(a + 6, 206, ww - 12, 10); c.fillStyle = '#121026'; c.fillRect(a + ww * 0.36, 214, ww * 0.28, 18); c.fillStyle = 'rgba(150,130,210,0.2)'; c.fillRect(a + ww * 0.36, 216, ww * 0.28, 2);
        c.strokeStyle = '#1a1630'; c.lineWidth = 3; c.beginPath(); c.moveTo(a + ww * 0.3, 222); c.lineTo(a + ww * 0.7, 222); c.stroke();
        for (const bx of [a + ww * 0.2, b - ww * 0.2]) { c.fillStyle = '#0e0b18'; c.fillRect(bx - 72, 214, 144, 22); c.fillStyle = '#1e1a34'; c.fillRect(bx - 66, 218, 132, 4); c.fillRect(bx - 6, 222, 12, 12); }  // les bogies et leurs ressorts
      }
      for (let k = 1; k < n; k++) { const gx = x1 + k * (ww + gap) - gap; c.fillStyle = '#121022'; c.fillRect(gx - 2, 10, gap + 4, 188); c.fillStyle = 'rgba(120,100,170,0.22)'; for (let y = 18; y < 196; y += 10) c.fillRect(gx, y, gap, 3); c.fillStyle = '#0a0814'; c.fillRect(gx - 4, 200, gap + 8, 10); }  // les soufflets et l'attelage
      // les deux bouts : une échelle
      c.fillStyle = '#100d1c'; for (const [ex, d] of [[x1, -1], [x2, 1]]) { c.fillRect(ex + d * 2 - 4, 20, 8, 180); for (let y = 30; y < 200; y += 22) c.fillRect(ex + d * 10 - 8, y, 16, 4); }
    },
    extra(g, st, P, s, t, m) {
      g.save();
      // les roues qui tournent et les étincelles sur les rails
      const n = 3, gap = 34, ww = (m.x2 - m.x1 - gap * (n - 1)) / n;
      for (let k = 0; k < n; k++) { const a = m.x1 + k * (ww + gap); for (const bx of [a + ww * 0.2, a + ww * 0.8]) for (const o of [-40, 40]) { const [x, y] = P(bx + o, 248), r = 22 * s, rot = -t * 0.5;
        g.fillStyle = '#0c0916'; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); g.strokeStyle = 'rgba(150,130,200,0.45)'; g.lineWidth = 2 * s; g.beginPath(); for (let i = 0; i < 4; i++) { const an = rot + i * Math.PI / 4; g.moveTo(x - Math.cos(an) * r * 0.8, y - Math.sin(an) * r * 0.8); g.lineTo(x + Math.cos(an) * r * 0.8, y + Math.sin(an) * r * 0.8); } g.stroke();
        if (hash(Math.floor(t / 3) + bx + o) < 0.25) { g.globalCompositeOperation = 'lighter'; g.strokeStyle = '#ffd27a'; g.lineWidth = 1.5 * s; g.beginPath(); for (let i = 0; i < 4; i++) { g.moveTo(x, y + r); g.lineTo(x + (8 + hash(i + t) * 30) * s, y + r - hash(i * 3 + t) * 10 * s); } g.stroke(); g.globalCompositeOperation = 'source-over'; } } }
      // les lumières des lampadaires qui balaient le flanc du train
      const sw = (t * 30) % 2600 - 1300; if (Math.abs(sw) < 900) { const [lx, ly] = P(-sw, 40), [, ly2] = P(0, 214); g.globalCompositeOperation = 'lighter'; g.fillStyle = 'rgba(255,220,160,0.08)'; g.fillRect(lx - 60 * s, ly, 120 * s, ly2 - ly); }
      // la lanterne rouge du dernier wagon
      const [tx, ty] = P(m.x1 - 8, 40); g.globalCompositeOperation = 'source-over'; g.fillStyle = '#ff4a3a'; g.beginPath(); g.arc(tx, ty, 6 * s, 0, 7); g.fill(); glow(g, tx, ty, 40 * s, 'rgba(255,70,50,0.6)');
      g.restore();
    },
    plat(g, p, l, r, s, t) {
      // un porte-bagages en métal : un plateau à rivets sur deux pieds croisés, posés sur le toit
      const ww = r[0] - l[0], th = 12 * s, gy = l[1] - p.y * s;
      g.strokeStyle = '#191428'; g.lineWidth = 5 * s; g.beginPath(); g.moveTo(l[0] + 10 * s, l[1] + th); g.lineTo(l[0] + 10 * s, gy); g.moveTo(r[0] - 10 * s, l[1] + th); g.lineTo(r[0] - 10 * s, gy); g.stroke();
      g.lineWidth = 2.5 * s; g.beginPath(); g.moveTo(l[0] + 10 * s, l[1] + th); g.lineTo(r[0] - 10 * s, gy); g.moveTo(r[0] - 10 * s, l[1] + th); g.lineTo(l[0] + 10 * s, gy); g.stroke();
      g.fillStyle = '#231d36'; g.fillRect(l[0], l[1], ww, th); g.fillStyle = 'rgba(170,150,220,0.3)'; for (let x = l[0] + 10 * s; x < r[0] - 4 * s; x += 22 * s) { g.beginPath(); g.arc(x, l[1] + th / 2, 2 * s, 0, 7); g.fill(); }
    },
    front(g, W, H, cam, t) {
      // le vent de la vitesse : des traits qui filent vers l'arrière, et la fumée de la locomotive
      g.strokeStyle = 'rgba(200,200,255,0.18)'; g.lineWidth = 1.2; g.beginPath();
      for (let i = 0; i < 40; i++) { const L = 60 + hash(i) * 140, x = W + 200 - ((hash(i * 3) * W + t * (30 + hash(i * 5) * 30)) % (W + 400)), y = hash(i * 7) * H; g.moveTo(x, y); g.lineTo(x + L, y); }
      g.stroke();
      for (let i = 0; i < 10; i++) { const k = ((t * 0.006 + i / 10) % 1), x = W * (1.05 - k * 1.3), y = H * (0.08 + k * 0.08 + hash(i) * 0.05), r = H * (0.03 + k * 0.08), gr = g.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, `rgba(110,100,140,${0.2 * (1 - k)})`); gr.addColorStop(1, 'rgba(110,100,140,0)'); g.fillStyle = gr; g.fillRect(x - r, y - r, r * 2, r * 2); }
    } },

  // ---------- le glacier : l'aube polaire, une aurore, des sommets blancs, des séracs bleus ----------
  glacier: {
    back(g, W, H, cam, t) {
      g.drawImage(cached('sky-glacier', W, H, (c, w, h) => {
        c.fillStyle = vgrad(c, 0, h, [[0, '#0c1636'], [0.3, '#24467a'], [0.55, '#7aa6cc'], [0.72, '#e8c8cc'], [0.86, '#ffd8bc'], [1, '#ffe8d0']]); c.fillRect(0, 0, w, h);
        for (let i = 0; i < 120; i++) { c.fillStyle = `rgba(230,240,255,${0.1 + hash(i) * 0.6})`; c.fillRect(hash(i * 2) * w, hash(i * 3) * h * 0.35, 1.3, 1.3); }
        glow(c, w * 0.5, h * 0.8, h * 0.6, 'rgba(255,220,190,0.4)');
      }), 0, 0);
      // l'aurore : trois voiles qui ondulent lentement
      g.save(); g.globalCompositeOperation = 'lighter';
      for (let b = 0; b < 3; b++) { const y0 = H * (0.12 + b * 0.07), col = b === 1 ? '190,120,255' : '110,255,190';
        for (let i = 0; i < 36; i++) { const x = W * i / 35, y = y0 + Math.sin(i * 0.4 + t * 0.01 + b * 2) * H * 0.04 + Math.sin(i * 0.13 - t * 0.006) * H * 0.03, hh = H * (0.08 + Math.sin(i * 0.7 + t * 0.02 + b) * 0.03);
          g.fillStyle = vgrad(g, y - hh, y + hh * 0.3, [[0, `rgba(${col},0)`], [0.7, `rgba(${col},0.16)`], [1, `rgba(${col},0)`]]); g.fillRect(x - W / 70, y - hh, W / 34, hh * 1.3); } }
      g.restore();
      parLayer(g, W, H, cam, 0.025, 'far-glacier', (c, w, h) => {
        massif(c, w, h, h * 0.6, h * 0.22, 21, '#8aa2c8', '#d8e6f6', ['#6a84ae', '#a8bcdc']);
        haze(c, w, h * 0.58, h * 0.06, 'rgba(200,215,240,0.4)');
        massif(c, w, h, h * 0.68, h * 0.24, 4, '#6f8cb8', '#eef6ff', ['#4c6a98', '#b4c8e4']);
        massif(c, w, h, h * 0.74, h * 0.12, 13, '#5a78a6', null, ['#3e5a88']);
        // une cascade gelée qui tombe d'une falaise
        const cx = w * 0.42; c.fillStyle = '#4a6896'; c.beginPath(); c.moveTo(cx - h * 0.09, h * 0.74); c.lineTo(cx - h * 0.06, h * 0.52); c.lineTo(cx + h * 0.05, h * 0.5); c.lineTo(cx + h * 0.1, h * 0.74); c.fill();
        c.fillStyle = vgrad(c, h * 0.52, h * 0.74, [[0, '#c8e8ff'], [1, '#7ab0e0']]); c.beginPath(); c.moveTo(cx - h * 0.025, h * 0.515); c.lineTo(cx + h * 0.02, h * 0.512); c.lineTo(cx + h * 0.035, h * 0.74); c.lineTo(cx - h * 0.04, h * 0.74); c.fill();
        c.fillStyle = 'rgba(255,255,255,0.6)'; for (let k = 0; k < 5; k++) c.fillRect(cx - h * 0.02 + k * h * 0.009, h * 0.53, 1, h * (0.12 + hash(k) * 0.08));
        haze(c, w, h * 0.72, h * 0.07, 'rgba(255,225,215,0.35)');
      });
      parLayer(g, W, H, cam, 0.06, 'mid-glacier', (c, w, h) => {
        c.fillStyle = '#4f72a0'; const base = h * 0.8; c.fillRect(0, base, w, h - base);
        c.fillStyle = vgrad(c, base - h * 0.012, base + h * 0.05, [[0, '#9cc0e0'], [1, '#5a80ac']]); c.fillRect(0, base - h * 0.012, w, h * 0.06);  // le lac gelé
        c.fillStyle = 'rgba(255,255,255,0.35)'; for (let i = 0; i < 18; i++) c.fillRect(w * hash(i * 13), base + h * (0.005 + hash(i * 7) * 0.03), h * (0.02 + hash(i) * 0.06), 1);
        for (const [kx, kw, kh] of [[0.07, 0.07, 0.3], [0.19, 0.035, 0.12], [0.36, 0.09, 0.22], [0.55, 0.045, 0.34], [0.66, 0.03, 0.1], [0.83, 0.1, 0.26], [0.97, 0.05, 0.16]]) { const i = Math.round(kx * 100), x = w * kx, bw = h * kw, bh = h * kh;
          c.fillStyle = '#4f72a0'; c.beginPath(); c.moveTo(x - bw, base); c.lineTo(x - bw * 0.8, base - bh * 0.8); c.lineTo(x - bw * 0.2, base - bh); c.lineTo(x + bw * 0.5, base - bh * 0.9); c.lineTo(x + bw, base - bh * 0.4); c.lineTo(x + bw * 1.1, base); c.fill();
          c.strokeStyle = 'rgba(220,240,255,0.25)'; c.lineWidth = 1.5; c.beginPath(); c.moveTo(x - bw * 0.2, base - bh); c.lineTo(x - bw * 0.1, base); c.moveTo(x + bw * 0.5, base - bh * 0.9); c.lineTo(x + bw * 0.45, base); c.stroke();
          c.fillStyle = 'rgba(200,232,255,0.5)'; c.beginPath(); c.moveTo(x - bw * 0.2, base - bh); c.lineTo(x + bw * 0.5, base - bh * 0.9); c.lineTo(x + bw * 0.2, base - bh * 0.62); c.lineTo(x - bw * 0.35, base - bh * 0.7); c.fill();  // la face éclairée
          c.strokeStyle = 'rgba(16,30,60,0.6)'; c.lineWidth = 1.2; c.beginPath(); let zx = x - bw * 0.5, zy = base - bh * 0.5; c.moveTo(zx, zy); for (let k = 0; k < 4; k++) { zx += bw * 0.18; zy += bh * (k % 2 ? -0.05 : 0.12); c.lineTo(zx, zy); } c.stroke(); }  // une crevasse
        for (const [tx, tc] of [[0.27, '#c8584a'], [0.3, '#e0a040'], [0.71, '#c8584a']]) { const x = w * tx, y = base - h * 0.002, tw = h * 0.03, th = h * 0.026;
          c.fillStyle = tc; c.beginPath(); c.moveTo(x - tw, y); c.lineTo(x, y - th); c.lineTo(x + tw, y); c.fill(); c.fillStyle = 'rgba(40,20,30,0.45)'; c.beginPath(); c.moveTo(x, y - th); c.lineTo(x + tw, y); c.lineTo(x + tw * 0.2, y); c.fill();
          c.fillStyle = '#ffd890'; c.beginPath(); c.moveTo(x - tw * 0.18, y); c.lineTo(x, y - th * 0.5); c.lineTo(x + tw * 0.18, y); c.fill(); }  // des tentes éclairées
        glow(c, w * 0.285, base - h * 0.01, h * 0.05, 'rgba(255,190,110,0.5)'); c.fillStyle = '#ffb060'; c.fillRect(w * 0.285 - 1, base - h * 0.012, 3, 3);  // le feu de camp
        c.fillStyle = '#3a4a6a'; for (let i = 0; i < 6; i++) c.fillRect(w * (0.33 + i * 0.012), base - h * 0.012, 2, h * 0.012);  // des piquets
        haze(c, w, h * 0.8, h * 0.05, 'rgba(230,240,255,0.3)');
      });
      parLayer(g, W, H, cam, 0.11, 'near-glacier', (c, w, h) => {
        c.fillStyle = '#1b2e4c';
        const spike = (x, bw, hh) => { c.beginPath(); c.moveTo(x - bw, h); c.lineTo(x - bw * 0.3, h - hh * 0.6); c.lineTo(x, h - hh); c.lineTo(x + bw * 0.35, h - hh * 0.55); c.lineTo(x + bw, h); c.fill(); };
        spike(w * 0.02, h * 0.1, h * 0.5); spike(w * 0.07, h * 0.06, h * 0.32); spike(w * 0.97, h * 0.12, h * 0.56); spike(w * 0.92, h * 0.05, h * 0.28);
        for (const x of [w * 0.12, w * 0.85]) pine(c, x, h * 0.95, h * 0.3);
      });
    },
    body(c, st, m) {
      const x1 = m.x1, x2 = m.x2, w = x2 - x1;
      c.beginPath(); rough(c, [[x1 - 6, 4], [x2 + 6, 4], [x2 - 10, 60], [x2 - 40, 200], [x2 - w * 0.22, 320], [x1 + w * 0.22, 330], [x1 + 40, 200], [x1 + 10, 60]], 14, 17); c.closePath();
      c.fillStyle = vgrad(c, 0, 330, [[0, '#4a7cae'], [0.18, '#2c5686'], [1, '#0d1e38']]); c.fill();
      // les fissures et les bulles dans la glace
      c.strokeStyle = 'rgba(200,235,255,0.25)'; c.lineWidth = 1.5; c.beginPath(); for (let i = 0; i < 9; i++) { let x = x1 + w * (0.08 + hash(i * 3) * 0.84), y = 20; c.moveTo(x, y); for (let k = 0; k < 4; k++) { x += (hash(i * 7 + k) - 0.5) * 60; y += 30 + hash(i + k) * 30; c.lineTo(x, y); } } c.stroke();
      c.fillStyle = 'rgba(220,245,255,0.18)'; for (let i = 0; i < 30; i++) { c.beginPath(); c.arc(x1 + w * hash(i * 9), 40 + hash(i * 4) * 230, 2 + hash(i) * 4, 0, 7); c.fill(); }
      for (const [y, col] of [[40, '#3e6e9e'], [92, '#24507e'], [150, '#1a3e68'], [214, '#122e52']]) { c.fillStyle = col; c.beginPath(); c.moveTo(x1, y); for (let x = x1; x <= x2; x += 20) c.lineTo(x, y + Math.sin(x * 0.02 + y) * 6 + hash(x + y) * 5); c.lineTo(x2, y + 10); for (let x = x2; x >= x1; x -= 20) c.lineTo(x, y + 10 + Math.sin(x * 0.03 + y) * 4); c.fill(); }  // les strates de la glace
      c.fillStyle = 'rgba(16,30,58,0.55)'; const fish = (x, y, k) => { c.beginPath(); c.ellipse(x, y, 16 * k, 6 * k, 0.2, 0, 7); c.moveTo(x - 14 * k, y); c.lineTo(x - 26 * k, y - 8 * k); c.lineTo(x - 26 * k, y + 8 * k); c.fill(); }; fish(x1 + w * 0.3, 120, 1); fish(x1 + w * 0.36, 136, 0.7); fish(x1 + w * 0.68, 180, 0.9);  // des poissons pris dans la glace
      c.save(); c.translate(x1 + w * 0.52, 90); c.rotate(0.5); c.fillRect(-3, -40, 6, 70); c.fillRect(-14, 24, 28, 5); c.fillRect(-3, 28, 6, 16); c.restore();  // une vieille épée
      c.fillStyle = 'rgba(30,60,100,0.6)'; c.beginPath(); c.ellipse(x1 + w * 0.82, 110, 26, 18, 0, 0, 7); c.fill(); c.fillStyle = 'rgba(200,230,255,0.25)'; c.beginPath(); c.ellipse(x1 + w * 0.82 - 8, 104, 8, 5, 0, 0, 7); c.fill();  // une pierre ronde
      // la neige du dessus, en bourrelets, et les glaçons dessous
      c.fillStyle = '#dceaf6'; c.beginPath(); c.moveTo(x1 - 12, 8); for (let x = x1 - 12; x <= x2 + 12; x += 30) c.quadraticCurveTo(x + 15, -6 - hash(x) * 6, x + 30, 6 + hash(x * 3) * 6); c.lineTo(x2 + 12, 16); c.lineTo(x1 - 12, 16); c.closePath(); c.fill();
      c.fillStyle = '#2c5686'; c.beginPath(); for (let i = 0; i < 14; i++) { const k = hash(i * 5.3), x = x1 + 20 + k * (w - 40), y = 60 + (1 - Math.abs(k - 0.5) * 2) * 250; icicle(c, x, y - 10, 14 + hash(i) * 12, 40 + hash(i * 3) * 70); } c.fill();
      // derrière : un rocher qui dépasse à gauche, un drapeau à droite
      c.fillStyle = '#243a5a'; c.beginPath(); c.moveTo(x1 + 30, 4); c.lineTo(x1 + 52, -70); c.lineTo(x1 + 90, -96); c.lineTo(x1 + 130, -50); c.lineTo(x1 + 150, 4); c.fill();
      c.fillStyle = '#dceaf6'; c.beginPath(); c.moveTo(x1 + 52, -70); c.lineTo(x1 + 90, -96); c.lineTo(x1 + 110, -74); c.lineTo(x1 + 80, -78); c.fill();
      c.fillStyle = '#1a2a44'; c.fillRect(x2 - 80, -170, 5, 172);
      // des cristaux de glace sur les bords et une congère contre le rocher
      for (const [cx, d] of [[x1 + 170, 1], [x2 - 130, -1], [x2 - 30, -1]]) for (let k = 0; k < 4; k++) { const hh = 26 + hash(cx + k) * 40, bw = 8 + hash(cx * 3 + k) * 6, xx = cx + d * k * 14, lean = d * (k - 1.5) * 0.18;
        c.fillStyle = k % 2 ? '#7ab8e8' : '#a8d8ff'; c.beginPath(); c.moveTo(xx - bw, 6); c.lineTo(xx - bw * 0.6 + lean * hh, 6 - hh * 0.85); c.lineTo(xx + lean * hh, 6 - hh); c.lineTo(xx + bw * 0.6 + lean * hh, 6 - hh * 0.85); c.lineTo(xx + bw, 6); c.fill();
        c.fillStyle = 'rgba(255,255,255,0.55)'; c.beginPath(); c.moveTo(xx - bw * 0.6 + lean * hh, 6 - hh * 0.85); c.lineTo(xx + lean * hh, 6 - hh); c.lineTo(xx - bw * 0.2, 6); c.lineTo(xx - bw * 0.6, 6); c.fill(); }
      c.fillStyle = '#dceaf6'; c.beginPath(); c.moveTo(x1 + 20, 8); c.quadraticCurveTo(x1 + 90, -40, x1 + 160, 8); c.fill(); c.fillStyle = '#b8cee6'; c.beginPath(); c.moveTo(x1 + 100, 8); c.quadraticCurveTo(x1 + 130, -18, x1 + 160, 8); c.fill();
    },
    extra(g, st, P, s, t, m) {
      g.save();
      const [fx, fy] = P(m.x2 - 75, -170); g.fillStyle = '#c8384a'; g.beginPath(); g.moveTo(fx, fy); for (let i = 0; i <= 6; i++) g.lineTo(fx + i * 9 * s, fy + Math.sin(t * 0.12 + i * 0.9) * 4 * s * i / 6); g.lineTo(fx + 54 * s, fy + 30 * s + Math.sin(t * 0.12 + 6) * 4 * s); for (let i = 6; i >= 0; i--) g.lineTo(fx + i * 9 * s, fy + 30 * s + Math.sin(t * 0.12 + i * 0.9) * 4 * s * i / 6); g.fill();  // le drapeau qui claque
      // des reflets qui courent sur la glace
      g.globalCompositeOperation = 'lighter';
      for (let i = 0; i < 6; i++) { const k = ((t * 0.003 + i / 6) % 1), [x, y] = P(m.x1 + (m.x2 - m.x1) * k, 30 + hash(i) * 200), a = Math.sin(k * Math.PI) * 0.5; g.fillStyle = `rgba(220,245,255,${a})`; g.beginPath(); g.moveTo(x, y - 8 * s); g.lineTo(x + 2 * s, y); g.lineTo(x, y + 8 * s); g.lineTo(x - 2 * s, y); g.fill(); g.fillRect(x - 8 * s, y - 0.7 * s, 16 * s, 1.4 * s); }
      g.restore();
    },
    plat(g, p, l, r, s, t) {
      const ww = r[0] - l[0], th = 20 * s;
      g.fillStyle = 'rgba(70,120,170,0.92)'; g.beginPath(); g.moveTo(l[0], l[1]); g.lineTo(r[0], r[1]); g.lineTo(r[0] - 12 * s, l[1] + th); g.lineTo(l[0] + 12 * s, l[1] + th); g.closePath(); g.fill();
      g.fillStyle = 'rgba(200,235,255,0.25)'; g.fillRect(l[0] + 8 * s, l[1] + 5 * s, ww - 16 * s, 3 * s);
      g.fillStyle = '#3a6a9c'; g.beginPath(); for (let i = 0; i < 6; i++) icicle(g, l[0] + ww * (0.1 + i * 0.16), l[1] + th - 2 * s, 10 * s, (14 + hash(i + p.bx1) * 22) * s); g.fill();
      g.fillStyle = '#dceaf6'; g.beginPath(); g.moveTo(l[0] - 2 * s, l[1] + 3 * s); for (let x = l[0]; x < r[0]; x += 24 * s) g.quadraticCurveTo(x + 12 * s, l[1] - 7 * s, x + 24 * s, l[1] + 2 * s); g.lineTo(r[0] + 2 * s, l[1] + 4 * s); g.closePath(); g.fill();
    },
    front(g, W, H, cam, t) {
      for (let i = 0; i < 70; i++) { const sp = 0.6 + hash(i) * 1.4, x = ((hash(i * 2) * W * 1.2 + t * sp * 0.6 + Math.sin(t * 0.02 + i) * 30) % (W * 1.2)) - W * 0.1, y = (hash(i * 3) * H + t * sp) % H, r = 1 + hash(i * 7) * 2.2;
        g.fillStyle = `rgba(240,248,255,${0.4 + hash(i * 5) * 0.5})`; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); }
    } },

  // ---------- la tour de l'horloge : un grand cadran de verre éclairé par derrière, des engrenages, un balancier ----------
  horloge: {
    back(g, W, H, cam, t) {
      const R = H * 0.42;
      g.drawImage(cached('sky-horloge', W, H, (c, w, h) => {
        c.fillStyle = vgrad(c, 0, h, [[0, '#120a08'], [0.5, '#2a160c'], [1, '#160c08']]); c.fillRect(0, 0, w, h);
        const cx = w / 2, cy = h * 0.42;
        glow(c, cx, cy, R * 2.4, 'rgba(255,170,80,0.35)');
        c.fillStyle = (() => { const gr = c.createRadialGradient(cx, cy, 0, cx, cy, R); gr.addColorStop(0, '#fff0c8'); gr.addColorStop(0.6, '#ffcf80'); gr.addColorStop(1, '#d88a3a'); return gr; })(); c.beginPath(); c.arc(cx, cy, R, 0, 7); c.fill();
        for (let i = 0; i < 12; i++) { const a0 = i * Math.PI / 6, a1 = a0 + Math.PI / 6; c.fillStyle = ['rgba(255,150,60,0.28)', 'rgba(255,230,160,0.2)', 'rgba(220,110,50,0.25)'][i % 3]; c.beginPath(); c.arc(cx, cy, R * 0.72, a0, a1); c.arc(cx, cy, R * 0.25, a1, a0, true); c.fill();
          c.fillStyle = 'rgba(255,250,220,0.25)'; c.beginPath(); c.arc(cx, cy, R * 0.5, a0 + 0.08, a0 + 0.2); c.arc(cx, cy, R * 0.32, a0 + 0.2, a0 + 0.08, true); c.fill(); }  // les vitraux
        c.fillStyle = 'rgba(255,240,200,0.35)'; c.beginPath(); c.arc(cx, cy, R * 0.25, 0, 7); c.fill();
        c.strokeStyle = 'rgba(30,16,10,0.5)'; c.lineWidth = R * 0.006; c.beginPath(); c.arc(cx, cy, R * 0.48, 0, 7); c.stroke();  // les plombs
        // le cadre du cadran, les vitres, les chiffres romains en ombre
        c.strokeStyle = '#1e100a'; c.lineWidth = R * 0.06; c.beginPath(); c.arc(cx, cy, R, 0, 7); c.stroke(); c.lineWidth = R * 0.02; c.beginPath(); c.arc(cx, cy, R * 0.72, 0, 7); c.stroke(); c.beginPath(); c.arc(cx, cy, R * 0.25, 0, 7); c.stroke();
        c.lineWidth = R * 0.012; c.beginPath(); for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6; c.moveTo(cx + Math.cos(a) * R * 0.25, cy + Math.sin(a) * R * 0.25); c.lineTo(cx + Math.cos(a) * R * 0.72, cy + Math.sin(a) * R * 0.72); } c.stroke();
        c.fillStyle = '#1e100a'; c.font = `700 ${Math.round(R * 0.13)}px Georgia, serif`; c.textAlign = 'center'; c.textBaseline = 'middle';
        ['XII', 'I', 'II', 'III', 'IIII', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI'].forEach((n, i) => { const a = -Math.PI / 2 + i * Math.PI / 6; c.save(); c.translate(cx + Math.cos(a) * R * 0.86, cy + Math.sin(a) * R * 0.86); c.rotate(a + Math.PI / 2); c.fillText(n, 0, 0); c.restore(); });
        for (let i = 0; i < 60; i++) { const a = i * Math.PI / 30; c.fillRect(cx + Math.cos(a) * R * 0.95 - 2, cy + Math.sin(a) * R * 0.95 - 2, i % 5 ? 3 : 6, i % 5 ? 3 : 6); }
        rays(c, cx, cy + R * 0.3, h * 1.1, 'rgba(255,200,120,0.07)', 10, Math.PI * 0.25, Math.PI * 0.75, 5, h * 0.08);
        // les poutres et les murs de briques de la tour
        const bw = w * 0.22, bh = Math.max(8, h * 0.022);
        for (const side of [0, 1]) { const x0 = side ? w - bw : 0;
          c.fillStyle = '#1e100a'; c.fillRect(x0, 0, bw, h);
          for (let y = 0, r = 0; y < h; y += bh, r++) for (let x = x0 - (r % 2) * bh, k = 0; x < x0 + bw; x += bh * 2, k++) { const v = hash(r * 31 + k + side * 7); c.fillStyle = `rgb(${48 + v * 22 | 0},${26 + v * 10 | 0},${16 + v * 6 | 0})`; c.fillRect(Math.max(x0, x) + 1, y + 1, bh * 2 - 2, bh - 2); }  // les briques et leurs joints
          // une fenêtre en arc sur la nuit : étoiles, lune, toits de la ville
          const wx = x0 + bw * 0.25, ww = bw * 0.5, wy = h * 0.22, wh = h * 0.42;
          c.fillStyle = '#4a3a30'; c.beginPath(); c.moveTo(wx - 6, wy + wh + 6); c.lineTo(wx - 6, wy); c.arc(wx + ww / 2, wy, ww / 2 + 6, Math.PI, 0); c.lineTo(wx + ww + 6, wy + wh + 6); c.fill();
          c.save(); c.beginPath(); c.moveTo(wx, wy + wh); c.lineTo(wx, wy); c.arc(wx + ww / 2, wy, ww / 2, Math.PI, 0); c.lineTo(wx + ww, wy + wh); c.clip();
          c.fillStyle = vgrad(c, wy - ww / 2, wy + wh, [[0, '#0e1430'], [0.7, '#2a2a5a'], [1, '#5a3a5a']]); c.fillRect(wx, wy - ww / 2, ww, wh + ww / 2);
          for (let i = 0; i < 18; i++) { c.fillStyle = 'rgba(230,230,255,0.7)'; c.fillRect(wx + hash(i * 3 + side) * ww, wy - ww / 2 + hash(i * 5 + side) * wh * 0.6, 1.5, 1.5); }
          if (side) { c.fillStyle = '#f0ecd8'; c.beginPath(); c.arc(wx + ww * 0.6, wy, ww * 0.12, 0, 7); c.fill(); }
          c.fillStyle = '#140e20'; for (let x = wx, k = 0; x < wx + ww; k++) { const rw = ww * (0.15 + hash(k + side * 9) * 0.2), rh = wh * (0.12 + hash(k * 3 + side) * 0.18); c.fillRect(x, wy + wh - rh, rw, rh); c.fillStyle = 'rgba(255,200,120,0.8)'; if (hash(k * 7) < 0.6) c.fillRect(x + rw * 0.3, wy + wh - rh * 0.6, 2, 2); c.fillStyle = '#140e20'; x += rw; }
          c.restore();
          c.fillStyle = '#2a1a10'; c.fillRect(wx + ww / 2 - 2, wy - ww / 2, 4, wh + ww / 2); c.fillRect(wx, wy + wh * 0.35, ww, 4);  // le meneau
          c.fillStyle = '#5a4a3a'; c.fillRect(wx - 10, wy + wh + 4, ww + 20, 8);  // l'appui
          // le pilier de pierre au bord du cadran, avec son chapiteau
          const pw = w * 0.035, px = side ? x0 - pw : x0 + bw;
          c.fillStyle = vgrad(c, 0, h, [[0, '#4a3a2c'], [1, '#2a1e16']]); c.fillRect(px, 0, pw, h);
          c.fillStyle = 'rgba(255,200,140,0.15)'; c.fillRect(px + (side ? 0 : pw - 3), 0, 3, h); c.fillStyle = 'rgba(0,0,0,0.3)'; for (let y = 0; y < h; y += h * 0.08) c.fillRect(px, y, pw, 2);
          c.fillStyle = '#5a4836'; c.fillRect(px - 6, h * 0.08, pw + 12, h * 0.025); c.fillRect(px - 6, h * 0.86, pw + 12, h * 0.03); }
        c.fillStyle = '#1a0e08'; c.fillRect(0, 0, w, h * 0.05); c.fillStyle = '#3a2618'; c.fillRect(0, h * 0.05, w, h * 0.012);  // la grande poutre du haut
        // des chaînes et des contrepoids qui pendent
        for (const [fx, L] of [[0.3, 0.5], [0.33, 0.36], [0.68, 0.44]]) { const x = w * fx; c.fillStyle = '#2a1a10'; for (let y = h * 0.06; y < h * L; y += 7) c.fillRect(x - 2, y, 4, 5); c.fillStyle = vgrad(c, h * L, h * L + h * 0.07, [[0, '#6a4626'], [1, '#2a180c']]); c.fillRect(x - h * 0.016, h * L, h * 0.032, h * 0.07); }
      }), 0, 0);
      // les aiguilles (elles tournent vraiment) et la trotteuse qui avance d'un cran par seconde
      const cx = W / 2, cy = H * 0.42, sec = Math.floor(t / 60), hand = (a, L, wd) => { g.save(); g.translate(cx, cy); g.rotate(a); g.fillStyle = '#1e100a'; g.beginPath(); g.moveTo(-wd, R * 0.08); g.lineTo(-wd * 0.6, -L); g.lineTo(0, -L - wd * 2); g.lineTo(wd * 0.6, -L); g.lineTo(wd, R * 0.08); g.fill(); g.restore(); };
      hand(t / 7200 * Math.PI * 2 / 12 + 1.2, R * 0.48, R * 0.03); hand(t / 7200 * Math.PI * 2, R * 0.7, R * 0.02); hand(sec * Math.PI / 30, R * 0.8, R * 0.007);
      g.fillStyle = '#1e100a'; g.beginPath(); g.arc(cx, cy, R * 0.05, 0, 7); g.fill();
      // les engrenages qui tournent, à deux profondeurs
      const gx = (x, f) => W / 2 + (x - cam.x * f) * cam.s * 0.6, gy = (y, f) => H / 2 + (y - (cam.y + 200) * f) * cam.s * 0.6;
      const brass = (x, y, r, a, b) => { const gr = g.createRadialGradient(x - r * 0.3, y - r * 0.3, r * 0.1, x, y, r); gr.addColorStop(0, a); gr.addColorStop(1, b); return gr; };
      for (const [x, y, r, n, sp] of [[-1500, -500, 220, 18, 1], [-1150, -150, 130, 12, -1.7], [1450, -400, 250, 20, -0.9], [1180, -40, 120, 11, 1.9], [-1350, 280, 160, 14, 1.3], [1350, 300, 150, 13, -1.4]]) { const X = gx(x, 0.1), Y = gy(y, 0.1), Rr = r * cam.s * 0.6; g.fillStyle = brass(X, Y, Rr, '#8a5a2a', '#3a2010'); gear(g, X, Y, Rr, n, t * 0.004 * sp); }
      // le balancier, sous le cadran
      const pa = Math.sin(t * Math.PI / 60) * 0.32, px = W / 2 + (0 - cam.x * 0.14) * cam.s * 0.7, py = cy + R * 1.05;
      g.save(); g.translate(px, py); g.rotate(pa); g.fillStyle = '#26160c'; g.fillRect(-4, 0, 8, H * 0.38); g.fillStyle = brass(0, H * 0.4, H * 0.05, '#c89048', '#4a2a10'); g.beginPath(); g.arc(0, H * 0.4, H * 0.05, 0, 7); g.fill(); g.restore();
      for (const [x, y, r, n, sp] of [[-1650, 650, 300, 22, -0.7], [1700, -760, 330, 24, 0.6]]) { const X = gx(x, 0.18), Y = gy(y, 0.18), Rr = r * cam.s * 0.7; g.fillStyle = brass(X, Y, Rr, '#5a3a1c', '#1e100a'); gear(g, X, Y, Rr, n, t * 0.004 * sp); }
    },
    body(c, st, m) {
      const x1 = m.x1, x2 = m.x2, w = x2 - x1;
      c.fillStyle = vgrad(c, 0, 420, [[0, '#2c1c12'], [0.15, '#1c120c'], [1, '#0e0806']]);
      c.beginPath(); c.moveTo(x1, 0); c.lineTo(x2, 0); c.lineTo(x2, 46); c.lineTo(x2 - 60, 60); c.lineTo(x2 - 120, 300); c.lineTo(x2 - w * 0.3, 420); c.lineTo(x1 + w * 0.3, 420); c.lineTo(x1 + 120, 300); c.lineTo(x1 + 60, 60); c.lineTo(x1, 46); c.closePath(); c.fill();
      c.fillStyle = '#3a2618'; c.fillRect(x1 - 8, 0, w + 16, 16); c.fillStyle = 'rgba(0,0,0,0.35)'; for (let x = x1 + 30; x < x2; x += 60 + hash(x) * 40) c.fillRect(x, 0, 2, 16); c.fillStyle = 'rgba(255,200,140,0.12)'; c.fillRect(x1 - 8, 0, w + 16, 2);  // les lattes
      for (const px of [x1 + w * 0.25, x1 + w * 0.75]) { c.fillStyle = '#7a5428'; c.fillRect(px - 40, 80, 80, 36); c.fillStyle = '#2a1a0c'; c.fillRect(px - 34, 86, 68, 24); c.fillStyle = '#c89048'; for (let k = 0; k < 3; k++) c.fillRect(px - 26 + k * 20, 96, 12, 4); }  // des plaques de laiton
      c.fillStyle = 'rgba(255,200,120,0.25)'; for (let x = x1 + 14; x < x2; x += 46) { c.beginPath(); c.arc(x, 8, 3, 0, 7); c.fill(); }  // la poutre et ses rivets de laiton
      c.fillStyle = 'rgba(255,190,110,0.12)'; c.fillRect(x1 + 60, 60, w - 120, 4); c.fillRect(x1 + 100, 200, w - 200, 4);
      c.strokeStyle = '#0e0806'; c.lineWidth = 10; c.beginPath(); for (let k = 0; k < 4; k++) { const a = x1 + 80 + k * (w - 160) / 3; c.moveTo(a, 60); c.lineTo(a + (k < 2 ? 1 : -1) * 120, 300); } c.stroke();  // les poutres en croix
      c.fillStyle = '#140c08'; gear(c, x1 + w * 0.5, 330, 120, 16, 0.1);
      // derrière : un grand ressort et un marteau de cloche au repos
      c.fillStyle = '#24160e'; c.fillRect(x1 + 40, -120, 14, 120); c.beginPath(); c.arc(x1 + 47, -130, 22, 0, 7); c.fill();
      c.strokeStyle = '#24160e'; c.lineWidth = 6; c.beginPath(); for (let k = 0; k < 7; k++) { c.moveTo(x2 - 90, -10 - k * 18); c.lineTo(x2 - 40, -19 - k * 18); } c.stroke(); c.fillRect(x2 - 92, -140, 54, 8);
    },
    extra(g, st, P, s, t, m) {
      // de petites roues qui tournent dans la machinerie sous le sol
      g.save(); g.fillStyle = '#1e140c';
      for (const [x, y, r, n, d] of [[m.x1 + 180, 140, 46, 10, 1], [m.x2 - 190, 150, 52, 11, -1], [m.x1 + 330, 250, 34, 8, -1], [m.x2 - 330, 240, 30, 8, 1]]) { const [px, py] = P(x, y); gear(g, px, py, r * s, n, t * 0.02 * d); }
      g.restore();
    },
    plat(g, p, l, r, s, t) {
      const ww = r[0] - l[0], cx = (l[0] + r[0]) / 2, th = 16 * s;
      g.fillStyle = '#2a1a10';
      if (p.tx) { g.fillRect(l[0] + 14 * s, l[1] - 700 * s, 6 * s, 700 * s); g.fillRect(r[0] - 20 * s, l[1] - 700 * s, 6 * s, 700 * s); }  // suspendue à un rail
      else { const L = -p.y * s - th; g.fillRect(cx - 9 * s, l[1] + th, 18 * s, L); g.fillStyle = 'rgba(255,190,110,0.12)'; g.fillRect(cx - 3 * s, l[1] + th, 3 * s, L); }  // portée par un piston
      g.fillStyle = '#3a2818'; g.fillRect(l[0], l[1], ww, th);
      g.fillStyle = '#2a1a10'; for (let x = l[0] + 6 * s; x < r[0] - 6 * s; x += 14 * s) g.fillRect(x, l[1] + th, 7 * s, 6 * s);  // les dents dessous
      g.fillStyle = 'rgba(255,210,140,0.3)'; for (const x of [l[0] + 10 * s, r[0] - 10 * s]) { g.beginPath(); g.arc(x, l[1] + th / 2, 2.5 * s, 0, 7); g.fill(); }
    },
    front(g, W, H, cam, t) {
      g.globalCompositeOperation = 'lighter';
      for (let i = 0; i < 40; i++) { const x = (hash(i) * W + Math.sin(t * 0.006 + i) * 60), y = (hash(i * 3) * H + t * (0.15 + hash(i) * 0.3)) % H, a = 0.2 + Math.sin(t * 0.03 + i * 2) * 0.15; g.fillStyle = `rgba(255,210,150,${a})`; g.beginPath(); g.arc(x, y, 1.2 + hash(i * 5) * 1.8, 0, 7); g.fill(); }
    } },

  // ---------- la grotte aux champignons : la nuit sous la terre, des lueurs bleues et roses, un lac qui les reflète ----------
  champignons: {
    back(g, W, H, cam, t) {
      g.drawImage(cached('sky-champ', W, H, (c, w, h) => {
        c.fillStyle = vgrad(c, 0, h, [[0, '#05030c'], [0.4, '#130a26'], [0.7, '#1a1440'], [1, '#081420']]); c.fillRect(0, 0, w, h);
        for (let i = 0; i < 8; i++) glow(c, w * hash(i * 3), h * (0.4 + hash(i * 5) * 0.35), h * (0.15 + hash(i) * 0.2), i % 2 ? 'rgba(255,90,200,0.18)' : 'rgba(80,220,255,0.2)');
        // le plafond de la grotte et ses stalactites
        c.fillStyle = '#0a0614'; c.beginPath(); c.moveTo(0, 0); for (let i = 0; i <= 30; i++) { const x = w * i / 30, d = h * (0.04 + hash(i * 7) * 0.05); c.lineTo(x - w / 60, d * 0.5); c.lineTo(x, d + (hash(i * 3) < 0.4 ? h * 0.1 * hash(i) : 0)); } c.lineTo(w, 0); c.fill();
        // le lac sous la grotte qui reflète les lueurs
        const hz = h * 0.78; c.fillStyle = vgrad(c, hz, h, [[0, '#122a40'], [1, '#04080e']]); c.fillRect(0, hz, w, h - hz);
        for (let y = hz + 3; y < h; y += 5) { const k = (y - hz) / (h - hz); for (let i = 0; i < 3; i++) { c.fillStyle = `rgba(${i % 2 ? '255,120,220' : '120,240,255'},${0.18 * (1 - k)})`; c.fillRect(w * hash(i * 9 + 2) + (hash(y + i) - 0.5) * 30, y, 30 + k * 60, 1.5); } }
      }), 0, 0);
      parLayer(g, W, H, cam, 0.025, 'far-champ', (c, w, h) => {
        c.fillStyle = '#2a1e4a'; ridge(c, w, h, h * 0.76, h * 0.04, 6, '#2a1e4a', 5);
        for (let i = 0; i < 16; i++) { const x = w * (i + hash(i) * 0.7) / 16, hh = h * (0.08 + hash(i + 3) * 0.12), cw = hh * (0.6 + hash(i * 3) * 0.5); c.fillStyle = '#2a1e4a'; const [cx, cy] = shroom(c, x, h * 0.78, hh, cw, i);
          glow(c, cx, cy, cw * 0.7, i % 3 ? 'rgba(90,230,255,0.35)' : 'rgba(255,110,210,0.35)'); }
        haze(c, w, h * 0.74, h * 0.06, 'rgba(110,90,200,0.25)');
      });
      parLayer(g, W, H, cam, 0.06, 'mid-champ', (c, w, h) => {
        const base = h * 0.86; c.fillStyle = '#18122e'; c.fillRect(0, base, w, h - base);
        for (let i = 0; i < 7; i++) { const x = w * (0.04 + i * 0.15 + hash(i + 9) * 0.04), hh = h * (0.2 + hash(i + 2) * 0.22), cw = hh * (0.7 + hash(i * 5) * 0.4); c.fillStyle = '#18122e'; const [cx, cy] = shroom(c, x, base + 4, hh, cw, i + 20);
          const col = i % 2 ? '255,110,210' : '90,230,255'; c.save(); c.globalCompositeOperation = 'lighter'; c.strokeStyle = `rgba(${col},0.45)`; c.lineWidth = 2; c.beginPath(); c.moveTo(cx - cw * 0.46, cy + cw * 0.05); c.quadraticCurveTo(cx, cy - cw * 0.02, cx + cw * 0.46, cy + cw * 0.05); c.stroke();  // les lamelles qui luisent
          c.fillStyle = `rgba(${col},0.4)`; for (let k = 0; k < 3; k++) { c.beginPath(); c.ellipse(cx + (hash(i * 3 + k) - 0.5) * cw * 0.6, cy - cw * (0.12 + hash(i + k * 5) * 0.14), cw * (0.03 + hash(k + i) * 0.03), cw * 0.022, 0, 0, 7); c.fill(); }
          c.fillStyle = `rgba(${col},0.7)`; for (let k = 0; k < 6; k++) { const a = Math.PI * (1.12 + hash(i * 7 + k) * 0.76), rr = cw * (0.2 + hash(i + k * 3) * 0.24); c.beginPath(); c.arc(cx + Math.cos(a) * rr, cy - cw * 0.06 + Math.sin(a) * rr * 0.55, cw * (0.018 + hash(k * 9 + i) * 0.02), 0, 7); c.fill(); }  // les taches
          c.restore(); }
        c.fillStyle = '#18122e'; for (let i = 0; i < 8; i++) { const x = w * hash(i * 13 + 1), bw = h * 0.02, hh = h * (0.05 + hash(i) * 0.08); c.beginPath(); c.moveTo(x - bw, base + 2); c.lineTo(x, base - hh); c.lineTo(x + bw, base + 2); c.fill(); }
      });
      parLayer(g, W, H, cam, 0.11, 'near-champ', (c, w, h) => {
        c.fillStyle = '#0c0818';
        const col = (x, bw) => { c.beginPath(); c.moveTo(x - bw, 0); c.quadraticCurveTo(x - bw * 0.4, h * 0.5, x - bw * 1.1, h); c.lineTo(x + bw * 1.1, h); c.quadraticCurveTo(x + bw * 0.5, h * 0.5, x + bw, 0); c.fill(); };
        col(w * 0.015, h * 0.07); col(w * 0.985, h * 0.08);
        c.strokeStyle = '#0c0818'; c.lineWidth = 2; for (let i = 0; i < 10; i++) { const x = w * (0.05 + hash(i * 3) * 0.9); c.beginPath(); c.moveTo(x, 0); c.quadraticCurveTo(x + 10, h * 0.08, x - 4, h * (0.08 + hash(i) * 0.12)); c.stroke(); }  // des racines qui pendent du plafond
      });
      // des lueurs qui flottent loin derrière
      g.save(); g.globalCompositeOperation = 'lighter';
      for (let i = 0; i < 14; i++) { const x = W * hash(i * 7) + Math.sin(t * 0.01 + i) * 40, y = H * (0.3 + hash(i * 3) * 0.4) + Math.sin(t * 0.02 + i * 2) * 20, a = 0.3 + Math.sin(t * 0.04 + i) * 0.2; glow(g, x, y, 10 * H / 1080, i % 2 ? `rgba(255,140,220,${a})` : `rgba(140,240,255,${a})`); }
      g.restore();
    },
    body(c, st, m) {
      const x1 = m.x1, x2 = m.x2, w = x2 - x1;
      c.beginPath(); rough(c, [[x1 - 8, 6], [x2 + 8, 6], [x2 - 14, 70], [x2 - 60, 230], [x2 - w * 0.25, 380], [x1 + w * 0.3, 390], [x1 + 60, 230], [x1 + 14, 70]], 22, 23); c.closePath();
      c.fillStyle = vgrad(c, 0, 390, [[0, '#211a32'], [0.14, '#171224'], [1, '#09070f']]); c.fill();
      c.fillStyle = '#1e3a3a'; c.beginPath(); c.moveTo(x1 - 10, 2); for (let x = x1 - 10; x <= x2 + 10; x += 16) c.lineTo(x, 8 + hash(x * 0.7) * 14); c.lineTo(x2 + 10, 2); c.closePath(); c.fill();  // la mousse
      // les cristaux qui poussent dans la roche
      for (let i = 0; i < 7; i++) { const k = hash(i * 4.1), x = x1 + 40 + k * (w - 80), y = 70 + hash(i * 9) * 240, col = i % 2 ? '#ff8ad8' : '#7af0ff';
        c.fillStyle = col; c.globalAlpha = 0.55; for (let j = 0; j < 3; j++) { const a = -0.6 + j * 0.6 + (hash(i + j) - 0.5) * 0.3, L = 18 + hash(i * 3 + j) * 22; c.beginPath(); c.moveTo(x - 5, y); c.lineTo(x + Math.sin(a) * L - 3, y - Math.cos(a) * L); c.lineTo(x + Math.sin(a) * L + 3, y - Math.cos(a) * L - 2); c.lineTo(x + 5, y); c.fill(); } c.globalAlpha = 1; }
      c.strokeStyle = '#09070f'; for (let i = 0; i < 10; i++) { const x = x1 + w * (0.15 + hash(i * 3) * 0.7), y0 = 200 + hash(i) * 150, L = 60 + hash(i * 5) * 140; c.lineWidth = 2 + hash(i * 7) * 4; c.beginPath(); c.moveTo(x, y0 - 20); c.bezierCurveTo(x + 20, y0 + L * 0.4, x - 20, y0 + L * 0.7, x + 6, y0 + L); c.stroke(); }
      // derrière : de petits champignons sur le bord, une grosse pierre
      c.fillStyle = '#1a142c'; for (let i = 0; i < 6; i++) shroom(c, x1 + 40 + hash(i * 11) * (w - 80), 4, 20 + hash(i) * 30, 30 + hash(i * 3) * 24, i + 40);
      c.beginPath(); c.ellipse(x2 - 90, 4, 70, 46, 0, Math.PI, 0); c.fill();
    },
    extra(g, st, P, s, t, m) {
      g.save(); g.globalCompositeOperation = 'lighter';
      for (let i = 0; i < 7; i++) { const k = hash(i * 4.1), [x, y] = P(m.x1 + 40 + k * (m.x2 - m.x1 - 80), 70 + hash(i * 9) * 240 - 18), a = 0.35 + Math.sin(t * 0.05 + i * 1.7) * 0.25; glow(g, x, y, 40 * s, i % 2 ? `rgba(255,130,220,${a})` : `rgba(120,240,255,${a})`); }
      for (let i = 0; i < 6; i++) { const w = m.x2 - m.x1 - 80, [x, y] = P(m.x1 + 40 + hash(i * 11) * w, -10 - (20 + hash(i) * 30)), a = 0.3 + Math.sin(t * 0.06 + i) * 0.2; glow(g, x, y, 22 * s, `rgba(150,255,220,${a})`); }
      g.restore();
    },
    plat(g, p, l, r, s, t) {
      // un chapeau de champignon géant sur son pied (le pied descend jusqu'au sol, derrière les combattants)
      const ww = r[0] - l[0], cx = (l[0] + r[0]) / 2, th = 34 * s, col = p.bx1 < -200 ? '255,120,220' : p.bx1 > 200 ? '120,240,255' : '200,150,255';
      g.fillStyle = '#1e1630'; g.beginPath(); g.moveTo(cx - 20 * s, l[1] + th); g.quadraticCurveTo(cx - 10 * s, l[1] + th + 80 * s, cx - 28 * s, l[1] - p.y * s + 4 * s); g.lineTo(cx + 28 * s, l[1] - p.y * s + 4 * s); g.quadraticCurveTo(cx + 12 * s, l[1] + th + 80 * s, cx + 20 * s, l[1] + th); g.fill();
      g.fillStyle = '#2a1e42'; g.beginPath(); g.moveTo(l[0] - 10 * s, l[1] + th); g.bezierCurveTo(l[0] - 6 * s, l[1] - 6 * s, r[0] + 6 * s, l[1] - 6 * s, r[0] + 10 * s, l[1] + th); g.quadraticCurveTo(cx, l[1] + th * 0.6, l[0] - 10 * s, l[1] + th); g.fill();
      const pul = 0.45 + Math.sin(t * 0.05 + p.bx1) * 0.2;
      g.save(); g.globalCompositeOperation = 'lighter'; g.strokeStyle = `rgba(${col},${pul})`; g.lineWidth = 2.5 * s; g.beginPath(); g.moveTo(l[0] - 6 * s, l[1] + th - 2 * s); g.quadraticCurveTo(cx, l[1] + th * 0.55, r[0] + 6 * s, l[1] + th - 2 * s); g.stroke();
      g.fillStyle = `rgba(${col},${pul + 0.2})`; for (let k = 0; k < 5; k++) { g.beginPath(); g.arc(l[0] + ww * (0.12 + k * 0.19), l[1] + (8 + (k % 2) * 7) * s, (4 + (k % 3)) * s, 0, 7); g.fill(); }
      glow(g, cx, l[1] + th, ww * 0.5, `rgba(${col},0.25)`); g.restore();
    },
    front(g, W, H, cam, t) {
      g.globalCompositeOperation = 'lighter';
      for (let i = 0; i < 34; i++) { const x = (hash(i) * W + Math.sin(t * 0.01 + i) * 70), y = H - ((hash(i * 3) * H + t * (0.3 + hash(i) * 0.5)) % H), a = 0.3 + Math.sin(t * 0.05 + i * 3) * 0.25; g.fillStyle = i % 3 ? `rgba(150,255,230,${a})` : `rgba(255,160,230,${a})`; g.beginPath(); g.arc(x, y, 1.5 + hash(i * 5) * 2, 0, 7); g.fill(); }
    } },
};
Object.assign(STAGE_LIGHT, {
  jardin: (x, y, t) => ({ d: [0.7, -0.7], c: '#fff2c8', k: 0.7 }),  // le soleil du matin, en haut à droite
  train: (x, y, t) => ({ d: [-0.7, -0.6], c: '#c8d0ff', k: 0.55 + (Math.abs(((t * 30) % 2600) - 1300 - x) < 140 ? 0.25 : 0) }),  // la lune, et les lampadaires qui passent
  glacier: (x, y, t) => ({ d: [0, -1], c: '#d8f0ff', k: 0.7 }),  // l'aurore au-dessus
  horloge: (x, y, t) => ({ d: [x < 0 ? 0.6 : -0.6, -0.7], c: '#ffc878', k: 0.8 }),  // le cadran éclairé derrière
  champignons: (x, y, t) => x < 0 ? { d: [-0.7, -0.3], c: '#ff8ad8', k: 0.55 } : { d: [0.7, -0.3], c: '#7af0ff', k: 0.55 },  // les lueurs roses à gauche, bleues à droite
});
Object.assign(STAGE_LOOK, {
  jardin: { rim: '#f4ffd0', ink: '#17111f', shadow: 'rgba(20,30,20,0.4)', grade: '#ffe0b0', gk: 0.14 },
  train: { rim: '#c8b8ff', ink: '#17111f', shadow: 'rgba(5,0,20,0.5)', grade: '#6a5ad0', gk: 0.16 },
  glacier: { rim: '#e8f8ff', ink: '#17111f', shadow: 'rgba(10,20,50,0.45)', grade: '#9ac8f0', gk: 0.15 },
  horloge: { rim: '#ffcf8a', ink: '#17111f', shadow: 'rgba(20,8,0,0.5)', grade: '#ff9a40', gk: 0.15 },
  champignons: { rim: '#a8ffe8', ink: '#17111f', shadow: 'rgba(5,0,20,0.55)', grade: '#9a5ad0', gk: 0.17 },
});
