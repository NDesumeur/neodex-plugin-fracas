// La vie des décors : ce qui bouge au loin, derrière les combattants (dessiné à la fin de drawBackdrop, donc en pixel art).
// Rien ici ne touche à la partie : seulement t (l'horloge du rendu) et la caméra.
const AMBI_PX = (cam, f) => -cam.x * cam.s * f;  // le décalage de parallaxe pour un plan à la profondeur f
// un oiseau en V qui bat des ailes
function ambBird(g, x, y, s, ph) { const a = Math.sin(ph) * s * 0.7; g.beginPath(); g.moveTo(x - s, y - a); g.quadraticCurveTo(x - s * 0.4, y - a * 0.2 - s * 0.2, x, y); g.quadraticCurveTo(x + s * 0.4, y - a * 0.2 - s * 0.2, x + s, y - a); g.stroke(); }
// une étoile filante toutes les per images (chacune à sa place, tirée de son numéro)
function ambShoot(g, W, H, t, per, seed, col) {
  const n = Math.floor(t / per), k = (t % per) / 40; if (k > 1) return;
  const x0 = W * (0.15 + hash(n + seed) * 0.7), y0 = H * (0.05 + hash(n * 3 + seed) * 0.25), dx = W * 0.22 * (hash(n * 7) < 0.5 ? -1 : 1), dy = H * 0.12;
  const x = x0 + dx * k, y = y0 + dy * k, a = Math.sin(k * Math.PI);
  g.strokeStyle = `rgba(${col},${0.9 * a})`; g.lineWidth = Math.max(1, H / 360); g.beginPath(); g.moveTo(x, y); g.lineTo(x - dx * 0.25, y - dy * 0.25); g.stroke();
  g.fillStyle = `rgba(255,255,255,${a})`; g.fillRect(x - 1, y - 1, 2, 2);
}
const AMBI = {
  // le sanctuaire : des vols d'oiseaux, deux rochers qui flottent en se balançant, des éclats de lumière
  sanctuaire(g, W, H, cam, t) {
    g.strokeStyle = 'rgba(60,50,80,0.75)'; g.lineWidth = Math.max(1, H / 300);
    for (let f = 0; f < 2; f++) { const per = 1500 + f * 700, k = ((t + f * 900) % per) / per, x0 = -W * 0.2 + k * W * 1.4, y0 = H * (0.25 + f * 0.12) + Math.sin(k * 6) * H * 0.02;
      for (let i = 0; i < 7; i++) { const row = Math.ceil(i / 2), side = i % 2 ? 1 : -1; ambBird(g, x0 - row * H * 0.025, y0 + side * row * H * 0.018, H * 0.009, t * 0.25 + i); } }
    const ox = AMBI_PX(cam, 0.09);
    for (const [kx, ky, kw, ph] of [[0.2, 0.52, 0.05, 0], [0.84, 0.46, 0.035, 2]]) { const x = W * kx + ox, y = H * ky + Math.sin(t * 0.015 + ph) * H * 0.012, w = H * kw;
      g.fillStyle = '#4a5574'; g.beginPath(); g.moveTo(x - w, y); g.lineTo(x + w, y); g.lineTo(x + w * 0.4, y + w * 0.7); g.lineTo(x, y + w * 1.2); g.lineTo(x - w * 0.5, y + w * 0.6); g.fill();
      g.fillStyle = '#e8d2a8'; g.fillRect(x - w, y - Math.max(1, H / 360), w * 2, Math.max(1, H / 360)); }
    g.globalCompositeOperation = 'lighter';
    for (let i = 0; i < 18; i++) { const a = 0.5 + Math.sin(t * 0.04 + i * 2.1) * 0.5; if (a < 0.6) continue; g.fillStyle = `rgba(255,236,190,${(a - 0.6) * 1.5})`; const x = W * hash(i * 13), y = H * (0.3 + hash(i * 7) * 0.4); g.fillRect(x, y, 1.5, 1.5); }
    g.globalCompositeOperation = 'source-over';
  },
  // le récif : le phare qui balaie la mer, des étoiles filantes, le reflet de la lune qui scintille, un poisson qui saute
  recif(g, W, H, cam, t) {
    ambShoot(g, W, H, t, 420, 3, '220,240,255'); ambShoot(g, W, H, t + 200, 610, 9, '200,230,255');
    const ox = AMBI_PX(cam, 0.03);
    g.globalCompositeOperation = 'lighter';
    const lx = W * 0.92 + ox, ly = H * 0.42, a = t * 0.012, L = W * 0.6;
    for (const d of [0, Math.PI]) { const an = a + d, dir = Math.cos(an); if (dir < 0.05) continue; const sw = Math.sin(an) * 0.25;
      g.fillStyle = `rgba(255,240,190,${0.12 * dir})`; g.beginPath(); g.moveTo(lx, ly); g.lineTo(lx - L * dir, ly - L * (sw + 0.06)); g.lineTo(lx - L * dir, ly - L * (sw - 0.06)); g.closePath(); g.fill(); }
    glow(g, lx, ly, H * 0.03, 'rgba(255,240,190,0.8)');
    for (let i = 0; i < 26; i++) { const y = H * (0.6 + hash(i) * 0.12), x = W * 0.3 + ox * 0.5 + (hash(i * 3) - 0.5) * H * 0.08 * (1 + (y / H - 0.6) * 6), on = Math.sin(t * 0.08 + i * 3) > 0.4; if (on) { g.fillStyle = 'rgba(230,245,255,0.7)'; g.fillRect(x, y, H * 0.012, 1); } }
    g.globalCompositeOperation = 'source-over';
    const per = 700, n = Math.floor(t / per), k = (t % per) / 50; if (k < 1) { const x = W * (0.2 + hash(n) * 0.6) + ox, y = H * 0.66 - Math.sin(k * Math.PI) * H * 0.07; g.fillStyle = '#9fc8e8'; g.beginPath(); g.ellipse(x + k * H * 0.08, y, H * 0.01, H * 0.004, -0.6 + k * 1.2, 0, 7); g.fill(); }
  },
  // les toits : des voitures volantes et leurs traînées, des projecteurs qui fouillent le ciel, les lumières rouges des tours
  toits(g, W, H, cam, t) {
    g.globalCompositeOperation = 'lighter';
    for (let i = 0; i < 3; i++) { const bx = W * (0.15 + i * 0.35) + AMBI_PX(cam, 0.05), an = -Math.PI / 2 + Math.sin(t * 0.008 + i * 2) * 0.5, L = H * 0.9;
      g.fillStyle = 'rgba(180,200,255,0.06)'; g.beginPath(); g.moveTo(bx, H * 0.8); g.lineTo(bx + Math.cos(an - 0.05) * L, H * 0.8 + Math.sin(an - 0.05) * L); g.lineTo(bx + Math.cos(an + 0.05) * L, H * 0.8 + Math.sin(an + 0.05) * L); g.fill(); }
    for (let i = 0; i < 7; i++) { const sp = 0.5 + hash(i) * 1.2, dir = hash(i * 3) < 0.5 ? 1 : -1, x = ((t * sp * (W / 600) + hash(i * 5) * W * 2) % (W * 1.6)) - W * 0.3, y = H * (0.2 + hash(i * 7) * 0.35), X = dir > 0 ? x : W - x;
      const col = i % 3 === 0 ? '255,80,200' : i % 3 === 1 ? '80,230,255' : '255,220,120';
      g.fillStyle = vgrad(g, y - 1, y + 1, [[0, `rgba(${col},0.5)`], [1, `rgba(${col},0.5)`]]); const tl = H * (0.06 + sp * 0.04);
      g.fillStyle = `rgba(${col},0.35)`; g.fillRect(dir > 0 ? X - tl : X, y, tl, 1); g.fillStyle = `rgba(${col},0.95)`; g.fillRect(X - 1, y - 1, 2, 2); }
    g.globalCompositeOperation = 'source-over';
    for (let i = 0; i < 6; i++) if ((t + i * 23) % 90 < 45) { g.fillStyle = '#ff3a4a'; g.fillRect(W * (0.1 + hash(i * 11) * 0.8) + AMBI_PX(cam, 0.06), H * (0.28 + hash(i * 17) * 0.2), 2, 2); }
  },
  // le jardin : des nuages qui passent et des oiseaux au loin
  jardin(g, W, H, cam, t) {
    for (let i = 0; i < 4; i++) { const sp = 0.08 + hash(i) * 0.1, x = ((t * sp + hash(i * 3) * W * 1.6) % (W * 1.6)) - W * 0.3, y = H * (0.1 + hash(i * 5) * 0.25), w = H * (0.12 + hash(i * 7) * 0.12);
      g.fillStyle = 'rgba(255,255,255,0.35)'; for (let k = 0; k < 4; k++) { g.beginPath(); g.ellipse(x + (k - 1.5) * w * 0.35, y - Math.sin(k * 1.3) * w * 0.12, w * 0.3, w * 0.14, 0, 0, 7); g.fill(); } }
    g.strokeStyle = 'rgba(40,60,50,0.6)'; g.lineWidth = Math.max(1, H / 360);
    const k = (t % 1100) / 1100; for (let i = 0; i < 4; i++) ambBird(g, W * (1.1 - k * 1.3) + i * H * 0.03, H * (0.3 + Math.sin(i * 2) * 0.03), H * 0.007, t * 0.3 + i);
  },
  // le train : de grandes montagnes enneigées qui défilent lentement, des étoiles filantes
  train(g, W, H, cam, t) {
    ambShoot(g, W, H, t, 380, 5, '220,225,255');
  },
  // le glacier : des rafales de neige qui filent au ras du sol
  glacier(g, W, H, cam, t) {
    g.strokeStyle = 'rgba(240,248,255,0.25)'; g.lineWidth = 1;
    const gust = Math.max(0, Math.sin(t * 0.004)); if (gust < 0.2) return;
    g.beginPath(); for (let i = 0; i < 24; i++) { const x = ((hash(i) * W + t * (3 + hash(i * 3) * 3)) % (W * 1.2)) - W * 0.1, y = H * (0.6 + hash(i * 5) * 0.25), L = H * 0.05 * gust; g.moveTo(x, y); g.lineTo(x + L, y - L * 0.08); } g.stroke();
  },
  // l'horloge : des rais de lumière à travers le cadran, qui battent à chaque seconde, et de la poussière dedans
  horloge(g, W, H, cam, t) {
    g.globalCompositeOperation = 'lighter';
    const tick = Math.exp(-((t % 60) / 12)), cx = W / 2, cy = H * 0.42;
    for (let i = 0; i < 5; i++) { const an = Math.PI * 0.35 + i * 0.075 + Math.sin(t * 0.003) * 0.02, L = H * 1.2;
      g.fillStyle = `rgba(255,200,120,${0.04 + tick * 0.03})`; g.beginPath(); g.moveTo(cx, cy); g.lineTo(cx + Math.cos(an - 0.02) * L, cy + Math.sin(an - 0.02) * L); g.lineTo(cx + Math.cos(an + 0.02) * L, cy + Math.sin(an + 0.02) * L); g.fill();
      g.beginPath(); g.moveTo(cx, cy); g.lineTo(cx - Math.cos(an - 0.02) * L, cy + Math.sin(an - 0.02) * L); g.lineTo(cx - Math.cos(an + 0.02) * L, cy + Math.sin(an + 0.02) * L); g.fill(); }
    g.globalCompositeOperation = 'source-over';
  },
  // la grotte : des lucioles qui clignotent, des lianes lumineuses qui pendent du plafond, les chapeaux qui respirent
  champignons(g, W, H, cam, t) {
    const ox = AMBI_PX(cam, 0.05);
    for (let i = 0; i < 9; i++) { const x = W * (0.04 + i * 0.115 + hash(i) * 0.04) + ox, L = H * (0.12 + hash(i * 3) * 0.2), sw = Math.sin(t * 0.01 + i) * H * 0.01;
      g.strokeStyle = '#2a1846'; g.lineWidth = Math.max(1, H / 300); g.beginPath(); g.moveTo(x, 0); g.quadraticCurveTo(x + sw, L * 0.6, x + sw * 1.4, L); g.stroke();
      g.globalCompositeOperation = 'lighter'; for (let k = 1; k <= 3; k++) { const y = L * k / 3.2, p = 0.5 + Math.sin(t * 0.05 + i + k) * 0.4; glow(g, x + sw * (k / 3), y, H * 0.012, `rgba(140,255,220,${0.5 * p})`); } g.globalCompositeOperation = 'source-over'; }
    g.globalCompositeOperation = 'lighter';
    for (let i = 0; i < 7; i++) { const p = 0.5 + Math.sin(t * 0.02 + i * 1.7) * 0.5; glow(g, W * (0.08 + hash(i * 19) * 0.84) + ox, H * (0.45 + hash(i * 23) * 0.15), H * 0.16, `rgba(${i % 2 ? '255,120,220' : '120,230,255'},${0.2 * p})`); }
    for (let i = 0; i < 40; i++) { const bl = Math.sin(t * 0.07 + i * 2.3); if (bl < 0.1) continue; const x = W * hash(i * 7) + Math.sin(t * 0.01 + i) * H * 0.05 + ox * 0.6, y = H * (0.3 + hash(i * 3) * 0.45) + Math.cos(t * 0.013 + i) * H * 0.03;
      g.fillStyle = `rgba(230,255,160,${bl})`; g.fillRect(x - 1, y - 1, 2, 2); glow(g, x, y, H * 0.018, `rgba(200,255,120,${0.6 * bl})`); }
    g.globalCompositeOperation = 'source-over';
  }
};
