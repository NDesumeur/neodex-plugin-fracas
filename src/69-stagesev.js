// Le dessin des événements des arènes (22-events.js) : back passe derrière les combattants, front devant eux.
// Tout se lit dans S.f, comme la simulation : ce qu'on voit est exactement ce qui touche.
function drawStageEvent(g, S, st, P, s, t, W, H, front) {
  const id = st.id, on = !!S.eon, f = S.f;
  g.save();
  if (!front) {
    if (id === 'toits') { const p = st.plats.find(q => q.ship); if (p && !p.hide) drawShip(g, p, P, s, t, cyc(f, 2400).n % 2 ? -1 : 1); }
    if (id === 'horloge') drawBell(g, P, s, on ? bellAt(f) : null);
    if (on && id === 'forge') { const L = lavaAt(f); if (L && L.warn != null) {  // le sol rougeoie, la lave bouillonne en bas
      const m = st.sol[0], a = P(m.x1, 0), b = P(m.x2, 0), k = L.warn, fl = 0.5 + Math.sin(t * 0.5) * 0.5;
      g.globalCompositeOperation = 'lighter'; g.strokeStyle = `rgba(255,120,40,${0.3 + k * 0.5 * fl})`; g.shadowColor = '#ff5a10'; g.shadowBlur = 20 * s; g.lineWidth = 6 * s; g.beginPath(); g.moveTo(a[0], a[1] + 3 * s); g.lineTo(b[0], b[1] + 3 * s); g.stroke(); g.shadowBlur = 0;
      for (let i = 0; i < 10; i++) { const [x, y] = P(-900 + hash(i * 3) * 1800, 520), r = (6 + ((t * 0.8 + i * 9) % 20)) * s; g.strokeStyle = `rgba(255,200,90,${0.6 * (1 - ((t * 0.8 + i * 9) % 20) / 20)})`; g.lineWidth = 2 * s; g.beginPath(); g.arc(x, y - 4 * s, r, Math.PI, 0); g.stroke(); } } }
    if (on && id === 'glacier') for (const I of iciclesAt(f)) { if (I.broke != null) continue; const k = I.warn != null ? I.warn : 1, [x, y] = P(I.x, 2);  // l'ombre au sol, de plus en plus nette
      g.fillStyle = `rgba(10,20,50,${0.2 + k * 0.4})`; g.beginPath(); g.ellipse(x, y, (16 + k * 26) * s, (4 + k * 3) * s, 0, 0, 7); g.fill(); }
    if (on && id === 'train') { const B = bridgeAt(f); if (B && B.warn != null) {  // le feu du signal qui clignote, au bout du train
      const [x, y] = P(st.sol[0].x2 - 30, -300), lit = Math.floor(t / 10) % 2 === 0;
      g.fillStyle = '#100d1c'; g.fillRect(x - 3 * s, y, 6 * s, 300 * s); g.fillRect(x - 14 * s, y - 34 * s, 28 * s, 38 * s);
      g.fillStyle = lit ? '#ff3a2a' : '#401010'; g.beginPath(); g.arc(x, y - 15 * s, 9 * s, 0, 7); g.fill(); if (lit) glow(g, x, y - 15 * s, 70 * s, 'rgba(255,60,40,0.7)'); } }
  } else if (on) {
    if (id === 'forge') { const L = lavaAt(f); if (L && L.warn == null) {
      const [, ly] = P(0, L.y), Hh = g.canvas.height; if (ly < Hh) {
        g.globalAlpha = 0.93; g.fillStyle = vgrad(g, ly, ly + 500 * s, [[0, '#ffe08a'], [0.04, '#ff8a2a'], [0.35, '#d03a14'], [1, '#5a1006']]); g.beginPath(); g.moveTo(0, Hh);
        for (let x = 0; x <= W + 16; x += 16) g.lineTo(x, ly + Math.sin(x * 0.012 + t * 0.09) * 7 * s + Math.sin(x * 0.031 - t * 0.05) * 3 * s); g.lineTo(W, Hh); g.fill(); g.globalAlpha = 1;
        glow(g, W / 2, ly, W * 0.7, 'rgba(255,120,40,0.4)');
        g.globalCompositeOperation = 'lighter'; for (let i = 0; i < 16; i++) { const x = (hash(i) * W + t * 2 * (i % 2 ? 1 : -1)) % W, y = ly - ((t * 1.5 + i * 23) % 60) * s; g.fillStyle = `rgba(255,${150 + (i % 3) * 30},60,0.6)`; g.beginPath(); g.arc(x, y, (2 + i % 3) * s, 0, 7); g.fill(); } } } }
    if (id === 'recif') { const Wv = waveAt(f); if (Wv) {
      if (Wv.warn != null) { const [x, y] = P(Wv.x * 0.62, 0); g.globalCompositeOperation = 'lighter'; for (let i = 0; i < 12; i++) { const k = (t * 0.05 + i / 12) % 1; g.fillStyle = `rgba(220,245,255,${0.5 * (1 - k)})`; g.beginPath(); g.arc(x + (hash(i) - 0.5) * 120 * s, y - k * 160 * s, (4 + hash(i * 3) * 8) * s, 0, 7); g.fill(); } }
      else drawWave(g, P, s, t, Wv); } }
    if (id === 'train') { const B = bridgeAt(f); if (B && B.warn == null) drawBridge(g, P, s, B.x); }
    if (id === 'glacier') for (const I of iciclesAt(f)) {
      if (I.broke != null) {  // le glaçon éclate au sol : des éclats qui sautent et retombent, un petit nuage de givre
        const [x, y] = P(I.x, 0), k = I.broke; g.save();
        for (let i = 0; i < 9; i++) { const vx = (hash(i * 3 + I.x) - 0.5) * 220, vy = 120 + hash(i * 7 + I.x) * 160, px = x + vx * k * s, py = y - (vy * k - 260 * k * k) * s; if (py > y + 2 * s) continue;
          g.fillStyle = `rgba(220,245,255,${1 - k})`; g.beginPath(); g.moveTo(px, py - 6 * s); g.lineTo(px + 4 * s, py); g.lineTo(px, py + 5 * s); g.lineTo(px - 3 * s, py); g.closePath(); g.fill(); }
        g.globalCompositeOperation = 'lighter'; g.fillStyle = `rgba(200,235,255,${0.4 * (1 - k)})`; g.beginPath(); g.ellipse(x, y - 10 * s, (20 + k * 50) * s, (8 + k * 14) * s, 0, 0, 7); g.fill(); g.restore();
        continue; }
      let [x, y] = P(I.x, I.y); if (I.warn != null) { y = Math.max(y, 70); x += Math.sin(t * 1.3 + I.x) * 3 * I.warn * s; }
      // en chute : une traîne de givre qui se disperse au-dessus
      if (I.warn == null) { g.save(); g.globalCompositeOperation = 'lighter';
        for (let i = 0; i < 14; i++) { const k = i / 14, px = x + Math.sin(i * 2.3 + t * 0.2) * (4 + k * 14) * s, py = y - (100 + k * 200) * s; g.fillStyle = `rgba(210,240,255,${0.45 * (1 - k)})`; g.beginPath(); g.arc(px, py, (2 + k * 5) * s, 0, 7); g.fill(); }
        g.restore(); }
      // le glaçon : des facettes, plus clair d'un côté, une pointe fine, un éclat qui passe
      g.fillStyle = vgrad(g, y - 100 * s, y, [[0, '#eaf8ff'], [0.5, '#a8d8f4'], [1, '#6fb0e0']]);
      g.beginPath(); g.moveTo(x - 15 * s, y - 100 * s); g.lineTo(x + 15 * s, y - 100 * s); g.lineTo(x + 9 * s, y - 62 * s); g.lineTo(x + 4 * s, y - 28 * s); g.lineTo(x, y); g.lineTo(x - 5 * s, y - 34 * s); g.lineTo(x - 10 * s, y - 70 * s); g.closePath(); g.fill();
      g.strokeStyle = 'rgba(40,90,150,0.5)'; g.lineWidth = 1.2 * s; g.stroke();
      g.fillStyle = 'rgba(70,130,190,0.35)'; g.beginPath(); g.moveTo(x + 2 * s, y - 100 * s); g.lineTo(x + 15 * s, y - 100 * s); g.lineTo(x + 9 * s, y - 62 * s); g.lineTo(x + 4 * s, y - 28 * s); g.lineTo(x, y); g.closePath(); g.fill();  // le côté à l'ombre
      g.fillStyle = 'rgba(255,255,255,0.85)'; g.beginPath(); g.moveTo(x - 9 * s, y - 96 * s); g.lineTo(x - 5 * s, y - 96 * s); g.lineTo(x - 3 * s, y - 40 * s); g.closePath(); g.fill();
      const gl = (t * 0.03 + I.x * 0.01) % 1; if (gl < 0.25) { const gy = y - 96 * s + gl / 0.25 * 70 * s; g.save(); g.globalCompositeOperation = 'lighter'; glow(g, x - 2 * s, gy, 16 * s, 'rgba(255,255,255,0.8)'); g.restore(); } }
    if (id === 'jardin') { const w = windAt(f); if (w) { const k = w.k || w.warn * 0.15;  // la rafale : des traits et des feuilles qui filent
      g.strokeStyle = `rgba(255,255,255,${0.35 * k})`; g.lineWidth = 2; g.beginPath();
      for (let i = 0; i < 46; i++) { const L = 80 + hash(i) * 160, x = ((hash(i * 3) * W + t * 26 * w.d) % (W + 400) + W + 400) % (W + 400) - 200, y = hash(i * 7) * H + Math.sin(t * 0.05 + i) * 10; g.moveTo(x, y); g.quadraticCurveTo(x - w.d * L * 0.5, y - 6, x - w.d * L, y); }
      g.stroke();
      for (let i = 0; i < 20; i++) { const x = ((hash(i * 5) * W + t * 18 * w.d * (0.7 + hash(i))) % W + W) % W, y = (hash(i * 9) * H + Math.sin(t * 0.1 + i) * 30), a = t * 0.2 + i; g.fillStyle = `rgba(${i % 2 ? '170,230,150' : '255,200,225'},${0.8 * k})`; g.beginPath(); g.ellipse(x, y, 5, 2.2, a, 0, 7); g.fill(); } } }
    if (id === 'horloge') { const k = bellAt(f); if (k != null && k >= 0.5) { const [x, y] = P(0, -540), q = (k - 0.5) * 2;  // le souffle de la cloche
      g.globalCompositeOperation = 'lighter'; for (let i = 0; i < 3; i++) { const r = (q * 1400 - i * 160) * s; if (r > 0) { g.strokeStyle = `rgba(255,210,140,${0.45 * (1 - q)})`; g.lineWidth = (10 - i * 3) * s; g.beginPath(); g.arc(x, y, r, 0, 7); g.stroke(); } } } }
  }
  g.restore();
}
// le dirigeable : une grande enveloppe, une nacelle dont le pont est la plateforme, une hélice, des feux
function drawShip(g, p, P, s, t, d) {
  const l = P(p.x1, p.y), r = P(p.x2, p.y), cx = (l[0] + r[0]) / 2, ww = r[0] - l[0], ey = l[1] - 190 * s;
  g.strokeStyle = '#140a22'; g.lineWidth = 2 * s; g.beginPath(); for (let k = 0; k < 5; k++) { const x = l[0] + ww * (0.1 + k * 0.2); g.moveTo(x, l[1]); g.lineTo(cx + (x - cx) * 1.4, ey + 60 * s); } g.stroke();
  g.fillStyle = '#1c1030'; g.beginPath(); g.ellipse(cx, ey, 300 * s, 92 * s, 0, 0, 7); g.fill();
  g.beginPath(); g.moveTo(cx - d * 250 * s, ey - 20 * s); g.lineTo(cx - d * 340 * s, ey - 110 * s); g.lineTo(cx - d * 330 * s, ey + 10 * s); g.fill();  // les ailerons
  g.beginPath(); g.moveTo(cx - d * 250 * s, ey + 20 * s); g.lineTo(cx - d * 340 * s, ey + 100 * s); g.lineTo(cx - d * 320 * s, ey + 10 * s); g.fill();
  g.strokeStyle = 'rgba(255,140,220,0.35)'; g.lineWidth = 2 * s; g.beginPath(); g.ellipse(cx, ey - 6 * s, 290 * s, 80 * s, 0, Math.PI * 1.15, Math.PI * 1.85); g.stroke();
  g.fillStyle = 'rgba(255,110,210,0.7)'; g.font = `700 ${Math.round(34 * s)}px "Segoe UI", Arial, sans-serif`; g.textAlign = 'center'; g.fillText('NÉO', cx, ey + 12 * s);
  g.fillStyle = '#231438'; g.fillRect(l[0], l[1], ww, 24 * s); g.fillRect(l[0] + 20 * s, l[1] + 24 * s, ww - 40 * s, 18 * s);  // la nacelle
  g.fillStyle = 'rgba(255,200,140,0.8)'; for (let x = l[0] + 30 * s; x < r[0] - 30 * s; x += 32 * s) g.fillRect(x, l[1] + 28 * s, 14 * s, 8 * s);
  g.strokeStyle = '#140a22'; g.lineWidth = 2 * s; g.beginPath(); g.moveTo(l[0], l[1] - 22 * s); g.lineTo(r[0], r[1] - 22 * s); for (let x = l[0]; x <= r[0] + 1; x += ww / 8) { g.moveTo(x, l[1]); g.lineTo(x, l[1] - 22 * s); } g.stroke();  // le garde-corps
  const hx = cx - d * 320 * s, hy = ey, a = t * 0.6; g.fillStyle = '#140a22'; g.beginPath(); g.ellipse(hx, hy, 6 * s, 60 * s * Math.abs(Math.cos(a)), 0, 0, 7); g.fill();  // l'hélice
  const lit = Math.floor(t / 20) % 2; g.fillStyle = lit ? '#ff4a4a' : '#4aff8a'; g.beginPath(); g.arc(cx + d * 290 * s, ey, 5 * s, 0, 7); g.fill(); glow(g, cx + d * 290 * s, ey, 40 * s, lit ? 'rgba(255,70,70,0.6)' : 'rgba(70,255,140,0.6)');
}
// la cloche de l'horloge, tout en haut ; elle se balance quand elle sonne
function drawBell(g, P, s, k) {
  const [x, y] = P(0, -540), sw = k != null ? Math.sin(k * Math.PI * 6) * 0.35 * (1 - k) : 0;
  g.fillStyle = '#26160c'; g.fillRect(x - 160 * s, y - 120 * s, 320 * s, 16 * s);
  g.save(); g.translate(x, y - 104 * s); g.rotate(sw);
  g.fillStyle = '#3a2614'; g.beginPath(); g.moveTo(-26 * s, 0); g.bezierCurveTo(-36 * s, 40 * s, -40 * s, 90 * s, -78 * s, 130 * s); g.lineTo(78 * s, 130 * s); g.bezierCurveTo(40 * s, 90 * s, 36 * s, 40 * s, 26 * s, 0); g.closePath(); g.fill();
  g.fillRect(-84 * s, 126 * s, 168 * s, 12 * s); g.beginPath(); g.arc(Math.sin(-sw * 2) * 20 * s, 146 * s, 13 * s, 0, 7); g.fill();
  g.strokeStyle = 'rgba(255,200,120,0.35)'; g.lineWidth = 2 * s; g.beginPath(); g.moveTo(-30 * s, 20 * s); g.bezierCurveTo(-38 * s, 60 * s, -44 * s, 96 * s, -70 * s, 124 * s); g.stroke();
  g.restore();
}
// la vague : un grand rouleau qui s'enroule vers l'avant. Derrière, une nappe d'écume au ras du sol ; le dos sombre, la face claire
// et transparente, une crête d'écume qui ondule, des embruns projetés devant et une gerbe au pied. Seulement du dessin :
// la zone qui touche reste celle de 22-events.js (70 de chaque côté du centre, 170 de haut).
function drawWave(g, P, s, t, Wv) {
  const d = Wv.d, [x0, y0] = P(Wv.x, 4), h = 230 * s, w = 150 * s;
  const Q = (u, v) => [x0 + d * u * w, y0 - v * h];  // u : le long du trajet (vers l'avant), v : la hauteur
  const wob = (u, k = 1) => Math.sin(u * 3.1 + t * 0.21) * 0.025 * k + Math.sin(u * 7.3 - t * 0.33) * 0.012 * k;
  // un tracé lissé : chaque point sert de point de contrôle, la courbe passe par les milieux (pas d'angles)
  const path = pts => { const q = pts.map(([u, v]) => Q(u, v)); g.beginPath(); g.moveTo(q[0][0], q[0][1]); for (let i = 1; i < q.length - 1; i++) g.quadraticCurveTo(q[i][0], q[i][1], (q[i][0] + q[i + 1][0]) / 2, (q[i][1] + q[i + 1][1]) / 2); g.lineTo(q[q.length - 1][0], q[q.length - 1][1]); };
  g.save();
  // 1. la nappe d'écume qui traîne derrière, au ras du sol
  const sheet = []; for (let u = -7; u <= 0.2; u += 0.25) sheet.push([u, 0.07 + 0.05 * Math.max(0, 1 + u / 7) + wob(u, 1.4)]); sheet.push([0.2, 0], [-7, 0]);
  path(sheet); g.fillStyle = vgrad(g, y0 - h * 0.16, y0, [[0, 'rgba(120,210,235,0.55)'], [1, 'rgba(20,80,130,0.75)']]); g.fill();
  g.globalCompositeOperation = 'lighter'; g.strokeStyle = 'rgba(220,250,255,0.5)'; g.lineWidth = 2.5 * s; path(sheet.slice(0, -2)); g.stroke(); g.globalCompositeOperation = 'source-over';
  // 2. le corps : le dos qui monte en pente douce, la crête, la lèvre qui s'avance puis retombe, la face creuse
  const back = []; for (let k = 0; k <= 1.0001; k += 0.05) { const u = -3.4 + 3.1 * k, e = k * k * (3 - 2 * k); back.push([u, 0.1 + 0.85 * e + wob(u)]); }
  const lip = [[-0.15, 1.0], [0.25, 1.12], [0.62, 1.07], [0.9, 0.88], [0.92, 0.66], [0.78, 0.56], [0.62, 0.58]];  // le haut qui s'enroule
  const face = [[0.46, 0.6], [0.36, 0.44], [0.38, 0.22], [0.52, 0.07], [0.66, 0]];  // la face creuse sous la lèvre
  const body = back.concat(lip, face, [[-3.4, 0]]);
  path(body); g.closePath(); g.fillStyle = vgrad(g, y0 - h * 1.05, y0, [[0, '#2a8fc0'], [0.45, '#13608f'], [1, '#0a3a62']]); g.fill();
  // 3. la face : plus claire et transparente, la lumière passe à travers la lèvre
  path(lip.slice(2).concat(face)); g.closePath();
  g.fillStyle = vgrad(g, y0 - h, y0, [[0, 'rgba(150,240,240,0.75)'], [0.6, 'rgba(60,180,200,0.55)'], [1, 'rgba(30,120,160,0.2)']]); g.fill();
  // l'intérieur du rouleau, dans l'ombre de la lèvre
  path([[0.86, 0.66], [0.74, 0.58], [0.56, 0.58], [0.44, 0.5], [0.42, 0.36], [0.56, 0.42], [0.72, 0.5]]); g.closePath(); g.fillStyle = 'rgba(4,28,58,0.55)'; g.fill();
  // des filets d'eau qui montent le long de la face, et des reflets sur le dos
  g.globalCompositeOperation = 'lighter'; g.lineCap = 'round';
  for (let i = 0; i < 7; i++) { const k = (t * 0.02 + i / 7) % 1, u = 0.32 + 0.2 * hash(i * 13), a = Q(u + 0.12 * (1 - k), k * 0.6), b = Q(u + 0.05, Math.min(0.62, k * 0.6 + 0.18));
    g.strokeStyle = `rgba(220,255,255,${0.35 * Math.sin(k * Math.PI)})`; g.lineWidth = (1.5 + hash(i) * 2) * s; g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(b[0], b[1]); g.stroke(); }
  for (let i = 0; i < 6; i++) { const u0 = -3 + i * 0.5 + ((t * 0.01) % 0.5), k = (u0 + 3.4) / 3.1, v = 0.1 + 0.85 * k * k * (3 - 2 * k) - 0.08;
    if (u0 > -0.3) continue; const a = Q(u0, v), b = Q(u0 + 0.35, v + 0.12);
    g.strokeStyle = 'rgba(160,230,255,0.22)'; g.lineWidth = 3 * s; g.beginPath(); g.moveTo(a[0], a[1]); g.quadraticCurveTo((a[0] + b[0]) / 2, Math.min(a[1], b[1]) - 6 * s, b[0], b[1]); g.stroke(); }
  // 4. la crête d'écume : une bande blanche qui ondule du dos jusqu'au bout de la lèvre, une lueur douce autour
  const crest = []; for (let k = 0; k <= 1.0001; k += 0.04) { const u = -1.1 + 2.0 * k, v = k < 0.6 ? 0.76 + 0.36 * Math.sin(k / 0.6 * Math.PI / 2) : 1.12 - 0.42 * (1 - Math.cos((k - 0.6) / 0.4 * Math.PI / 2)); crest.push([u, v + wob(u, 1.6)]); }
  glow(g, ...Q(0.3, 1.0), 120 * s, 'rgba(200,250,255,0.35)');
  g.strokeStyle = 'rgba(235,252,255,0.85)'; g.lineJoin = 'round'; g.lineWidth = 10 * s; path(crest); g.stroke();
  g.strokeStyle = 'rgba(255,255,255,0.95)'; g.lineWidth = 4 * s; path(crest); g.stroke();
  for (let i = 0; i < 22; i++) { const k = i / 21, [u, v] = crest[Math.round(k * (crest.length - 1))], [x, y] = Q(u, v), r = (3 + hash(i * 7) * 7) * s * (0.6 + 0.4 * Math.sin(t * 0.2 + i));
    g.fillStyle = 'rgba(240,253,255,0.8)'; g.beginPath(); g.arc(x + Math.sin(t * 0.3 + i) * 3 * s, y - r * 0.4, r, 0, 7); g.fill(); }
  // 5. les embruns : des gouttes projetées devant la lèvre, qui retombent
  for (let i = 0; i < 26; i++) { const k = ((t * 0.018 + hash(i * 3)) % 1), vx = 0.5 + hash(i) * 1.1, vy = 0.5 + hash(i * 5) * 0.7;
    const u = 0.85 + vx * k, v = 0.95 + vy * k - 1.9 * k * k, [x, y] = Q(u, v); if (v < 0) continue;
    g.fillStyle = `rgba(225,250,255,${0.75 * (1 - k)})`; g.beginPath(); g.arc(x, y, (1.5 + hash(i * 11) * 3.5) * s * (1 - k * 0.5), 0, 7); g.fill(); }
  // 6. la gerbe au pied : des bouffées d'écume qui jaillissent devant la vague
  for (let i = 0; i < 10; i++) { const k = ((t * 0.035 + i / 10) % 1), [x, y] = Q(0.55 + hash(i) * 0.5 + k * 0.3, k * 0.35 * (0.6 + hash(i * 9) * 0.6));
    g.fillStyle = `rgba(230,250,255,${0.55 * (1 - k)})`; g.beginPath(); g.arc(x, y, (8 + k * 16) * s, 0, 7); g.fill(); }
  g.restore();
}
// le pont : une poutre d'acier en treillis qui passe très vite au-dessus du train, avec son flou de vitesse
function drawBridge(g, P, s, bx) {
  const [x0, yb] = P(bx, BRIDGE_Y + 20), [x1] = P(bx + 280, 0), [, yt] = P(0, -1300);
  for (let k = 2; k >= 0; k--) { g.globalAlpha = k ? 0.18 / k : 1; const o = k * 90 * s;
    g.fillStyle = '#0c0a18'; g.fillRect(x0 + o, yt, x1 - x0, yb - yt);
    if (!k) { g.strokeStyle = '#1e1a34'; g.lineWidth = 6 * s; g.beginPath(); for (let y = yb; y > yt; y -= 90 * s) { g.moveTo(x0 + 10 * s, y - 10 * s); g.lineTo(x1 - 10 * s, y - 80 * s); g.moveTo(x1 - 10 * s, y - 10 * s); g.lineTo(x0 + 10 * s, y - 80 * s); } g.stroke();
      g.fillStyle = '#2a2444'; g.fillRect(x0, yb - 14 * s, x1 - x0, 14 * s); g.fillStyle = 'rgba(255,200,120,0.6)'; g.fillRect(x0 + 20 * s, yb - 9 * s, 10 * s, 4 * s); g.fillRect(x1 - 30 * s, yb - 9 * s, 10 * s, 4 * s); } }
  g.globalAlpha = 1;
}
