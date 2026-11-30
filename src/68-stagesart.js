// Les décors des quatre arènes, en contre-jour : un ciel lumineux avec une grande source de lumière, puis des plans de silhouettes de plus en
// plus sombres et nets en se rapprochant (la brume mange les plus lointains), des rayons, des nuages, des particules. Le sol et les
// plateformes sont des masses sombres avec un bord éclairé, pour que les combattants (sombres eux aussi, avec leur liseré) ressortent.
// Les plans fixes sont dessinés une fois dans des images cachées, puis seulement déplacés (parallaxe) ; le sol est dessiné une fois à
// une échelle fixe puis agrandi ou réduit avec la caméra.
const layerCache = new Map();
function cached(key, w, h, paint) {
  const k = key + ':' + w + 'x' + h + (PIX.on ? 'px' : ''); let c = layerCache.get(k);
  if (!c) { c = document.createElement('canvas'); c.width = w; c.height = h; paint(c.getContext('2d'), w, h); if (PIX.on) pixHarden(c.getContext('2d'), w, h, PIX.rim); layerCache.set(k, c); if (layerCache.size > 48) layerCache.delete(layerCache.keys().next().value); }
  return c;
}
const hash = n => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
const vgrad = (c, y0, y1, stops) => { const g = c.createLinearGradient(0, y0, 0, y1); for (const [k, col] of stops) g.addColorStop(k, col); return g; };
function glow(c, x, y, r, col, a = 1) {
  const gr = c.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, col); gr.addColorStop(1, 'rgba(0,0,0,0)');
  c.save(); c.globalAlpha = a; c.globalCompositeOperation = 'lighter'; c.fillStyle = gr; c.fillRect(x - r, y - r, r * 2, r * 2); c.restore();
}
// des rayons qui partent d'une source, dans l'éventail a0..a1
function rays(c, x, y, len, col, n, a0, a1, seed, wmax) {
  c.save(); c.globalCompositeOperation = 'lighter'; c.translate(x, y);
  for (let i = 0; i < n; i++) {
    const a = a0 + (a1 - a0) * hash(seed + i), w = wmax * (0.25 + hash(seed + i * 3) * 0.75), L = len * (0.55 + hash(seed + i * 7) * 0.45);
    c.save(); c.rotate(a); const gr = c.createLinearGradient(0, 0, L, 0); gr.addColorStop(0, col); gr.addColorStop(1, 'rgba(0,0,0,0)');
    c.fillStyle = gr; c.beginPath(); c.moveTo(0, -w * 0.1); c.lineTo(L, -w); c.lineTo(L, w); c.lineTo(0, w * 0.1); c.closePath(); c.fill(); c.restore();
  }
  c.restore();
}
// un banc de nuages peint : dessus bombé, dessous plat, éclairé d'un côté (dégradé vertical)
function cloudBank(c, x, y, w, h, top, bot, seed, n = 14) {
  c.save(); c.beginPath(); c.rect(x - w, y - h * 3, w * 2, h * 3 + h * 0.22); c.clip();
  c.fillStyle = vgrad(c, y - h * 1.1, y + h * 0.25, [[0, top], [1, bot]]); c.beginPath();
  for (let i = 0; i < n; i++) { const k = i / (n - 1), cx = x - w / 2 + w * k + (hash(seed + i) - 0.5) * w * 0.07, r = h * (0.35 + hash(seed + i * 5) * 0.65) * (0.35 + Math.sin(Math.PI * k) * 0.65);
    c.moveTo(cx + r * 1.5, y); c.ellipse(cx, y, r * 1.5, r, 0, 0, Math.PI * 2); }
  c.fill(); c.restore();
}
// une bande de brume horizontale
function haze(c, w, y, hh, col) { c.fillStyle = vgrad(c, y - hh, y + hh, [[0, 'rgba(0,0,0,0)'], [0.5, col], [1, 'rgba(0,0,0,0)']]); c.fillRect(0, y - hh, w, hh * 2); }
function ridge(c, w, h, y0, amp, seed, col, rough = 6, step = 6) {
  c.beginPath(); c.moveTo(0, h);
  for (let x = 0; x <= w + step; x += step) { let y = y0; for (let o = 1; o <= rough; o++) y -= Math.sin(x * 0.0021 * o + seed * o) * amp / o; c.lineTo(x, y); }
  c.lineTo(w, h); c.closePath(); c.fillStyle = col; c.fill();
}
// des pics : une crête dont les sommets sont pointus
function peaks(c, w, h, y0, amp, seed, col, n) {
  c.beginPath(); c.moveTo(0, h); c.lineTo(0, y0);
  for (let i = 0; i <= n; i++) { const x = w * i / n, top = y0 - amp * (0.35 + hash(seed + i) * 0.65); c.lineTo(x - w / n * 0.5, y0 - amp * 0.15 * hash(seed + i * 9)); c.lineTo(x, top); }
  c.lineTo(w, y0); c.lineTo(w, h); c.closePath(); c.fillStyle = col; c.fill();
}
// --- les silhouettes : chaque fonction trace et remplit avec la couleur déjà choisie ---
// un îlot flottant : dessus presque plat, dessous en pointe déchiquetée, racines qui pendent
function isle(c, x, y, w, seed, roots = 7) {
  const h = w * 0.6, tip = [x + (hash(seed + 20) - 0.5) * w * 0.3, y + h], N = 9;
  c.beginPath(); c.moveTo(x - w / 2, y);
  for (let i = 1; i <= 8; i++) c.lineTo(x - w / 2 + w * i / 8, y - hash(seed + i) * w * 0.035);
  for (let i = 1; i < N; i++) { const k = i / N; c.lineTo(x + w / 2 + (tip[0] - x - w / 2) * k + (hash(seed + i * 3) - 0.3) * w * 0.07, y + (tip[1] - y) * k * k); }
  c.lineTo(tip[0], tip[1]);
  for (let i = N - 1; i >= 1; i--) { const k = i / N; c.lineTo(x - w / 2 + (tip[0] - x + w / 2) * k - (hash(seed + i * 5) - 0.3) * w * 0.07, y + (tip[1] - y) * k * k); }
  c.closePath(); c.fill();
  c.strokeStyle = c.fillStyle; c.lineCap = 'round';
  for (let i = 0; i < roots; i++) { const k = 0.12 + hash(seed + i * 11) * 0.76, rx = x - w / 2 + w * k, d = 1 - Math.abs(k - 0.5) * 1.7, L = h * (0.25 + hash(seed + i * 13) * 0.55) * Math.max(0.3, d);
    c.lineWidth = Math.max(1, w * 0.012 * (0.5 + hash(seed + i))); c.beginPath(); c.moveTo(rx, y + h * 0.1 * d); c.quadraticCurveTo(rx + (hash(seed + i * 17) - 0.5) * w * 0.1, y + h * 0.3 * d + L * 0.5, rx + (hash(seed + i * 19) - 0.5) * w * 0.06, y + h * 0.2 * d + L); c.stroke(); }
}
// un temple à colonnes, à moitié écroulé
function temple(c, x, y, s, seed) {
  const n = 5, gap = s * 0.2, cw = s * 0.07, chh = s * 0.52;
  c.fillRect(x - s * 0.55, y - s * 0.04, s * 1.1, s * 0.04); c.fillRect(x - s * 0.5, y - s * 0.08, s, s * 0.04);
  let last = -1;
  for (let i = 0; i < n; i++) { const bx = x - gap * (n - 1) / 2 + gap * i, br = i === n - 1 || hash(seed + i) < 0.18, hh = br ? chh * (0.35 + hash(seed + i * 2) * 0.35) : chh;
    c.fillRect(bx - cw / 2, y - s * 0.08 - hh, cw, hh);
    if (!br) { c.fillRect(bx - cw * 0.8, y - s * 0.08 - hh - s * 0.03, cw * 1.6, s * 0.03); last = i; }
    else { c.beginPath(); c.moveTo(bx - cw / 2, y - s * 0.08 - hh); c.lineTo(bx - cw * 0.1, y - s * 0.08 - hh - s * 0.04); c.lineTo(bx + cw / 2, y - s * 0.08 - hh + s * 0.01); c.fill(); } }
  if (last >= 1) { const x0 = x - gap * (n - 1) / 2 - cw, x1 = x - gap * (n - 1) / 2 + gap * last + cw, top = y - s * 0.08 - chh - s * 0.03;
    c.fillRect(x0, top - s * 0.06, x1 - x0, s * 0.06);
    c.beginPath(); c.moveTo(x0 - s * 0.02, top - s * 0.06); c.lineTo((x0 + x1) / 2, top - s * 0.22); c.lineTo(x1 + s * 0.02, top - s * 0.06); c.closePath(); c.fill(); }
}
// un dôme avec sa flèche
function dome(c, x, y, r) {
  c.fillRect(x - r * 1.05, y - r * 0.5, r * 2.1, r * 0.5);
  c.beginPath(); c.arc(x, y - r * 0.5, r, Math.PI, 0); c.fill();
  c.beginPath(); c.moveTo(x - r * 0.12, y - r * 1.45); c.lineTo(x, y - r * 2.4); c.lineTo(x + r * 0.12, y - r * 1.45); c.fill();
  c.beginPath(); c.arc(x, y - r * 1.5, r * 0.14, 0, 7); c.fill();
}
function cypress(c, x, y, hh) {
  c.beginPath(); c.moveTo(x, y - hh); c.bezierCurveTo(x + hh * 0.14, y - hh * 0.75, x + hh * 0.13, y - hh * 0.2, x + hh * 0.05, y);
  c.lineTo(x - hh * 0.05, y); c.bezierCurveTo(x - hh * 0.13, y - hh * 0.2, x - hh * 0.14, y - hh * 0.75, x, y - hh); c.fill();
}
function archRuin(c, x, y, w, hh, th) {  // une arche cassée sur le côté droit
  c.beginPath(); c.moveTo(x - w / 2, y); c.lineTo(x - w / 2, y - hh); c.arc(x, y - hh, w / 2, Math.PI, Math.PI * 1.72);
  c.lineTo(x + Math.cos(Math.PI * 1.72) * (w / 2 - th) + w * 0.03, y - hh + Math.sin(Math.PI * 1.72) * (w / 2 - th) + th * 0.6);
  c.arc(x, y - hh, w / 2 - th, Math.PI * 1.7, Math.PI, true); c.lineTo(x - w / 2 + th, y); c.closePath(); c.fill();
  c.fillRect(x + w / 2 - th, y - hh * 0.55, th, hh * 0.55);
}
function chain(c, x0, y0, x1, y1, sag, link) {  // une chaîne qui pend entre deux points
  c.lineWidth = link * 0.35; c.strokeStyle = c.fillStyle;
  const L = Math.hypot(x1 - x0, y1 - y0), n = Math.max(2, Math.floor(L / link));
  for (let i = 0; i < n; i++) { const k = (i + 0.5) / n, px = x0 + (x1 - x0) * k, py = y0 + (y1 - y0) * k + Math.sin(Math.PI * k) * sag;
    c.beginPath(); if (i % 2) c.ellipse(px, py, link * 0.55, link * 0.3, Math.atan2(y1 - y0, x1 - x0), 0, 7); else c.ellipse(px, py, link * 0.55, link * 0.12, Math.atan2(y1 - y0, x1 - x0), 0, 7); c.stroke(); }
}
function building(c, x, y, w, hh, seed, win, roof) {
  c.fillRect(x, y - hh, w, hh);
  if (roof === 1) { c.beginPath(); c.moveTo(x - w * 0.04, y - hh); c.lineTo(x + w / 2, y - hh - w * 0.45); c.lineTo(x + w * 1.04, y - hh); c.fill(); }
  if (roof === 2) { c.fillRect(x + w * 0.45, y - hh - w * 0.9, w * 0.06, w * 0.9); c.fillRect(x + w * 0.2, y - hh - w * 0.15, w * 0.6, w * 0.15); }
  if (roof === 3) { c.fillRect(x + w * 0.15, y - hh - w * 0.2, w * 0.35, w * 0.2); c.fillRect(x + w * 0.62, y - hh - w * 0.32, w * 0.06, w * 0.32); }
  if (!win) return;
  const fs = c.fillStyle, ws = Math.max(2, w * 0.07);
  for (let yy = y - hh + ws * 2; yy < y - ws; yy += ws * 2.2) for (let xx = x + ws; xx < x + w - ws * 1.5; xx += ws * 1.9) {
    const r = hash(xx * 0.37 + yy * 1.31 + seed); if (r < 0.32) { c.fillStyle = win[Math.floor(hash(r * 91) * win.length)]; c.fillRect(xx, yy, ws, ws * 1.2); } }
  c.fillStyle = fs;
}
function waterTower(c, x, y, s) {
  c.fillRect(x - s * 0.45, y - s * 1.05, s * 0.9, s * 0.65);
  c.beginPath(); c.moveTo(x - s * 0.52, y - s * 1.05); c.lineTo(x, y - s * 1.35); c.lineTo(x + s * 0.52, y - s * 1.05); c.fill();
  c.lineWidth = s * 0.06; c.strokeStyle = c.fillStyle; c.beginPath(); c.moveTo(x - s * 0.38, y - s * 0.4); c.lineTo(x - s * 0.45, y); c.moveTo(x + s * 0.38, y - s * 0.4); c.lineTo(x + s * 0.45, y); c.moveTo(x - s * 0.42, y - s * 0.2); c.lineTo(x + s * 0.42, y - s * 0.2); c.moveTo(x - s * 0.4, y - s * 0.38); c.lineTo(x + s * 0.43, y - s * 0.02); c.stroke();
}
function seaStack(c, x, y, w, hh, seed) {  // un rocher dans la mer, avec ou sans arche
  c.beginPath(); c.moveTo(x - w / 2, y);
  const n = 7; for (let i = 0; i <= n; i++) { const k = i / n, px = x - w / 2 + w * k, py = y - hh * (0.55 + Math.sin(Math.PI * k) * 0.45) * (0.85 + hash(seed + i) * 0.3); c.lineTo(px, py); }
  c.lineTo(x + w / 2, y); c.closePath(); c.fill();
  if (hash(seed + 40) < 0.6) { c.save(); c.globalCompositeOperation = 'destination-out'; c.beginPath(); c.ellipse(x + w * 0.05, y, w * 0.18, hh * 0.45, 0, Math.PI, 0); c.fill(); c.restore(); }
}
function kelp(c, x, y, hh, seed, sway = 0) {
  c.lineCap = 'round'; c.strokeStyle = c.fillStyle; c.lineWidth = Math.max(2, hh * 0.03);
  c.beginPath(); c.moveTo(x, y); let px = x, py = y;
  for (let i = 1; i <= 8; i++) { const k = i / 8; const nx = x + Math.sin(k * 5 + seed + sway) * hh * 0.08 * k, ny = y - hh * k; c.quadraticCurveTo(px + (hash(seed + i) - 0.5) * hh * 0.1, (py + ny) / 2, nx, ny); px = nx; py = ny;
    c.moveTo(px, py); c.ellipse(px + hh * 0.04 * (i % 2 ? 1 : -1), py, hh * 0.05, hh * 0.018, (i % 2 ? -0.6 : 0.6), 0, 7); c.moveTo(px, py); }
  c.stroke(); c.fill();
}

// la lumière générale d'une arène : l'ombre au sol sous les combattants, la teinte de l'image (grade) et sa force
// la lumière de l'arène sur les persos (P6) : d'où elle vient (vers l'écran), sa couleur, sa force, selon où est le perso
const STAGE_LIGHT = {
  sanctuaire: (x, y, t) => ({ d: [x < 0 ? 0.75 : -0.75, -0.55], c: '#ffc27a', k: 0.75 }),  // le soleil couchant au fond, au milieu
  forge: (x, y, t) => ({ d: [0, 1], c: '#ff6a1a', k: clamp(0.55 + y / 900, 0.25, 0.9) * (0.88 + Math.sin(t * 0.13) * 0.08 + Math.sin(t * 0.31) * 0.05) }),  // la lave en bas
  recif: (x, y, t) => ({ d: [-0.6, -0.8], c: '#bff6ff', k: 0.7 }),  // la lune, en haut à gauche
  toits: (x, y, t) => x < 0 ? { d: [-0.85, -0.25], c: '#4ae8ff', k: 0.6 + ((t >> 3) % 23 === 0 ? -0.3 : 0) } : { d: [0.85, -0.25], c: '#ff4ad2', k: 0.6 + ((t >> 3) % 31 === 0 ? -0.3 : 0) }  // les néons, bleus à gauche, roses à droite
};
const STAGE_LOOK = {
  sanctuaire: { rim: '#ffe2b0', ink: '#17111f', shadow: 'rgba(20,10,40,0.45)', grade: '#ffb070', gk: 0.16 },
  forge: { rim: '#ffa060', ink: '#17111f', shadow: 'rgba(20,0,0,0.5)', grade: '#ff5a20', gk: 0.14 },
  recif: { rim: '#a8f4ff', ink: '#17111f', shadow: 'rgba(0,10,30,0.5)', grade: '#3a8ad0', gk: 0.18 },
  toits: { rim: '#ff8ae0', ink: '#17111f', shadow: 'rgba(10,0,30,0.5)', grade: '#b04ad0', gk: 0.16 },
};
// la finition de l'image : une teinte douce par arène, les bords assombris (vignette), dessinés une fois
function drawGrade(g, W, H, id, k = 1) {
  const L = STAGE_LOOK[id]; if (!L) return;
  g.save(); g.globalCompositeOperation = 'soft-light'; g.globalAlpha = L.gk * 2.2 * k; g.fillStyle = L.grade; g.fillRect(0, 0, W, H); g.restore();
  g.drawImage(cached('vign', W, H, (c, w, h) => { const r = Math.hypot(w, h) / 2, gr = c.createRadialGradient(w / 2, h * 0.48, r * 0.45, w / 2, h * 0.48, r); gr.addColorStop(0, 'rgba(6,3,14,0)'); gr.addColorStop(1, 'rgba(6,3,14,0.55)'); c.fillStyle = gr; c.fillRect(0, 0, w, h); }), 0, 0);
}

// les plans lointains : une image 1,3 fois plus large que l'écran, décalée selon la caméra (f : profondeur, 0 = infini)
function parLayer(g, W, H, cam, f, key, paint) {
  const w = Math.ceil(W * 1.3), bl = PIX.on ? 0 : f < 0.04 ? 2.4 : f < 0.08 ? 1.1 : 0;
  const img = cached(key, w, H, bl ? (c, w2, h2) => { const t = document.createElement('canvas'); t.width = w2; t.height = h2; paint(t.getContext('2d'), w2, h2); c.filter = `blur(${(bl * h2 / 1080).toFixed(2)}px)`; c.drawImage(t, 0, 0); c.filter = 'none'; } : paint);
  g.drawImage(img, Math.round((W - w) / 2 - cam.x * cam.s * f), Math.round(-(cam.y + 200) * cam.s * f * 0.6));
}
// le pixel art des arènes : le fond et le sol sont peints dans une image PXS fois plus petite que l'écran (à la vraie taille des pixels
// du décor), puis agrandis sans lissage. Les images gardées en cache sont durcies (pixHarden) : bords francs, couleurs en paliers avec une
// trame de Bayer, transparences en trame, un liseré de lumière d'un pixel sur le haut des formes.
const PXS = 3, BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
// une petite palette tirée de l'image (coupe médiane) : n couleurs, comme un pixel artiste qui choisit ses teintes
function palOf(p, n) {
  const px = []; for (let i = 0; i < p.length; i += 4 * 7) if (p[i + 3] === 255) px.push([p[i], p[i + 1], p[i + 2]]);
  if (!px.length) return [[0, 0, 0]];
  let boxes = [px];
  while (boxes.length < n) { let bi = -1, bc = 0, br = 0;
    boxes.forEach((B, i) => { if (B.length < 2) return; for (let c = 0; c < 3; c++) { let lo = 255, hi = 0; for (const q of B) { if (q[c] < lo) lo = q[c]; if (q[c] > hi) hi = q[c]; } if (hi - lo > br) { br = hi - lo; bi = i; bc = c; } } });
    if (bi < 0 || br < 6) break; const B = boxes[bi].sort((u, v) => u[bc] - v[bc]), m = B.length >> 1; boxes.splice(bi, 1, B.slice(0, m), B.slice(m)); }
  return boxes.map(B => { const s2 = [0, 0, 0]; for (const q of B) for (let c = 0; c < 3; c++) s2[c] += q[c]; return s2.map(v => Math.round(v / B.length)); });
}
// le pixel art des décors : chaque image ne garde que quelques couleurs (sa palette), les dégradés deviennent des bandes d'aplats avec
// une trame régulière au passage d'une couleur à l'autre, les formes ont un contour sombre d'un pixel (côtés et dessous) et un liseré
// de lumière en haut ; les formes posées sur le vide sont éclairées en haut et s'assombrissent en descendant, par paliers.
function pixHarden(c, w, h, rim) {
  const d = c.getImageData(0, 0, w, h), p = d.data, R = rim && [parseInt(rim.slice(1, 3), 16), parseInt(rim.slice(3, 5), 16), parseInt(rim.slice(5, 7), 16)], dith = PIX.dith;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const i = (y * w + x) * 4, bt = dith ? BAYER[(y & 3) * 4 + (x & 3)] / 16 - 0.47 : 0;
    p[i + 3] = dith ? Math.max(0, Math.min(255, Math.round((p[i + 3] + bt * 85) / 85) * 85)) : p[i + 3] >= 128 ? 255 : 0; }  // une transparence devient une trame
  const top = new Int16Array(w).fill(-1);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const i = (y * w + x) * 4; if (p[i + 3] < 255) { top[x] = y; continue; } if (top[x] < 0) continue;
    const dd = y - top[x], lt = R && dd < 4 ? 0.3 : 0, dk = 1 - Math.min(0.3, Math.floor(dd / (h * 0.05)) * 0.06);
    for (let k = 0; k < 3; k++) p[i + k] = Math.min(255, (p[i + k] * (1 - lt) + (R ? R[k] : 0) * lt) * dk); }
  const sky = top.every(v => v < 0), pal = palOf(p, sky ? 18 : dith ? 11 : 8); let dark = pal[0]; for (const q of pal) if (q[0] + q[1] + q[2] < dark[0] + dark[1] + dark[2]) dark = q;
  const near = (r, g2, b) => { let best = pal[0], bd = 1e9; for (const q of pal) { const e = (q[0] - r) ** 2 * 0.3 + (q[1] - g2) ** 2 * 0.59 + (q[2] - b) ** 2 * 0.11; if (e < bd) { bd = e; best = q; } } return best; };
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const i = (y * w + x) * 4; if (!p[i + 3]) continue; const o = dith ? (BAYER[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 22 : 0, q = near(p[i] + o, p[i + 1] + o, p[i + 2] + o); p[i] = q[0]; p[i + 1] = q[1]; p[i + 2] = q[2]; }
  const op = i => p[i + 3] === 255, out = new Uint8Array(w * h);
  for (let y = 0; y < h - 1; y++) for (let x = 1; x < w - 1; x++) { const i = (y * w + x) * 4; if (op(i) && top[x] >= 0 && (!op(i - 4) || !op(i + 4) || !op(i + w * 4))) out[y * w + x] = 1; }
  for (let k = 0; k < w * h; k++) if (out[k]) { const i = k * 4; for (let c2 = 0; c2 < 3; c2++) p[i + c2] = Math.round(p[i + c2] * 0.35 + dark[c2] * 0.65); }  // le contour
  if (R) for (let y = h - 1; y > 0; y--) for (let x = 0; x < w; x++) { const i = (y * w + x) * 4; if (p[i + 3] === 255 && !p[i - w * 4 + 3]) for (let k = 0; k < 3; k++) p[i + k] = (p[i + k] + R[k] * 2) / 3; }
  c.putImageData(d, 0, 0);
}
const PIX = { on: 0, rim: null, cv: null, dith: 1 };  // dith : la trame (pas sur le sol : la caméra le réduit et la trame ferait un damier)
function pixPass(g, W, H, rim, draw, dith = 1) {
  const w = Math.ceil(W / PXS), h = Math.ceil(H / PXS), c = PIX.cv || (PIX.cv = document.createElement('canvas'));
  if (c.width !== w || c.height !== h) { c.width = w; c.height = h; }
  const x = c.getContext('2d'); x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, w, h); x.imageSmoothingEnabled = false;
  PIX.on = 1; PIX.rim = rim; PIX.dith = dith; try { draw(x, w, h); } finally { PIX.on = 0; }
  g.save(); g.imageSmoothingEnabled = false; g.drawImage(c, 0, 0, w * PXS, h * PXS); g.restore();
}
// le fond, puis la vie du décor (69-ambiance.js)
function drawBackdrop(g, W, H, st, cam, t) { drawBackdrop0(g, W, H, st, cam, t); const f = AMBI[st.id]; if (f) { g.save(); f(g, W, H, cam, t); g.restore(); } }
function drawBackdrop0(g, W, H, st, cam, t) {
  const id = st.id, sx = x => W / 2 + (x - cam.x * 0.05) * cam.s * 0.5;
  if (STAGE_ART[id]) { STAGE_ART[id].back(g, W, H, cam, t); return; }  // les arènes ajoutées ensuite (69-stagesart2.js)
  if (id === 'sanctuaire') {
    // un ciel d'or au soleil couchant, une mer de nuages, des îles et des temples en ruine qui flottent
    g.drawImage(cached('sky-sanct', W, H, (c, w, h) => {
      c.fillStyle = vgrad(c, 0, h, [[0, '#1e3463'], [0.28, '#3e6797'], [0.5, '#8eb0c6'], [0.64, '#f1d3a2'], [0.74, '#ffd28e'], [0.86, '#f4a576'], [1, '#c8708a']]); c.fillRect(0, 0, w, h);
      const sx0 = w * 0.6, sy0 = h * 0.63, sr = h * 0.085;
      glow(c, sx0, sy0, h * 0.95, 'rgba(255,214,150,0.55)'); glow(c, sx0, sy0, h * 0.35, 'rgba(255,240,200,0.7)');
      rays(c, sx0, sy0, h * 1.2, 'rgba(255,232,180,0.13)', 16, -Math.PI * 0.98, -Math.PI * 0.02, 7, h * 0.07);
      c.fillStyle = '#fff8e4'; c.beginPath(); c.arc(sx0, sy0, sr, 0, 7); c.fill(); glow(c, sx0, sy0, sr * 2.2, 'rgba(255,250,230,0.9)');
      // de longs nuages fins en hauteur, éclairés par dessous
      for (let i = 0; i < 7; i++) { const y = h * (0.12 + i * 0.06), x = w * hash(i * 4.3), L = w * (0.25 + hash(i) * 0.3);
        c.fillStyle = vgrad(c, y - 8, y + 8, [[0, 'rgba(255,255,255,0)'], [0.6, `rgba(255,${200 + i * 6},${170 + i * 8},${0.18 + i * 0.04})`], [1, 'rgba(255,255,255,0)']]);
        c.beginPath(); c.ellipse(x, y, L / 2, h * 0.012 + hash(i * 7) * h * 0.01, 0, 0, 7); c.fill(); }
      // la mer de nuages à l'horizon
      for (let i = 0; i < 9; i++) cloudBank(c, w * (i / 8) + (hash(i) - 0.5) * w * 0.08, h * (0.72 + hash(i + 3) * 0.05), w * 0.3, h * 0.06, 'rgba(255,236,206,0.95)', 'rgba(230,150,150,0.85)', i * 11);
      for (let i = 0; i < 8; i++) cloudBank(c, w * (i / 7) + (hash(i + 30) - 0.5) * w * 0.1, h * (0.84 + hash(i + 5) * 0.05), w * 0.34, h * 0.07, 'rgba(250,200,180,0.95)', 'rgba(170,100,140,0.95)', i * 17 + 3);
    }), 0, 0);
    parLayer(g, W, H, cam, 0.025, 'far-sanct', (c, w, h) => {
      ridge(c, w, h, h * 0.64, h * 0.1, 3, 'rgba(150,168,200,0.55)', 7, 4); ridge(c, w, h, h * 0.68, h * 0.07, 8, 'rgba(126,146,184,0.7)', 7, 4);
      c.fillStyle = '#93a7c2';
      for (let i = 0; i < 6; i++) { const x = w * (0.06 + i * 0.17 + hash(i) * 0.05), y = h * (0.38 + hash(i + 9) * 0.16), s = h * (0.05 + hash(i + 4) * 0.03);
        isle(c, x, y, s * 2.2, i * 5, 3); if (i % 2) temple(c, x, y - s * 0.02, s * 1.3, i); else cypress(c, x + s * 0.4, y, s * 0.9); }
      haze(c, w, h * 0.62, h * 0.08, 'rgba(255,220,190,0.35)');
    });
    parLayer(g, W, H, cam, 0.06, 'mid-sanct', (c, w, h) => {
      c.fillStyle = '#5b6a8a';
      const L = [[0.12, 0.42, 0.16, 1], [0.42, 0.3, 0.1, 2], [0.78, 0.4, 0.18, 3], [0.97, 0.26, 0.09, 4]];
      for (const [kx, ky, kw, sd] of L) { const x = w * kx, y = h * ky, s = h * kw;
        isle(c, x, y, s * 2, sd * 13, 6);
        if (sd === 1) { temple(c, x - s * 0.2, y, s * 1.2, sd); cypress(c, x + s * 0.7, y, s * 0.7); cypress(c, x + s * 0.82, y, s * 0.5); }
        if (sd === 2) dome(c, x, y, s * 0.35);
        if (sd === 3) { archRuin(c, x - s * 0.3, y, s * 0.9, s * 0.6, s * 0.12); cypress(c, x + s * 0.55, y, s * 0.85); }
        if (sd === 4) cypress(c, x, y, s * 0.8);
        if (sd !== 4) { const fx = x + s * (sd === 2 ? 0.3 : -0.55), fy = y + s * 0.05, fl = h * (0.12 + sd * 0.03), fs2 = c.fillStyle;  // la cascade, plus pâle en tombant
          for (let k = 0; k < 3; k++) { c.fillStyle = `rgba(236,244,255,${0.75 - k * 0.22})`; c.fillRect(fx + k * s * 0.025, fy + k * fl * 0.2, s * 0.03, fl * (1 - k * 0.2)); }
          c.fillStyle = 'rgba(255,255,255,0.45)'; c.beginPath(); c.ellipse(fx + s * 0.04, fy + fl, s * 0.14, s * 0.04, 0, 0, 7); c.fill(); c.fillStyle = fs2; }
        if (sd === 1 || sd === 2) { const fs2 = c.fillStyle; c.fillStyle = '#ffd890'; for (let k = 0; k < 3; k++) c.fillRect(x + s * (-0.4 + k * 0.2), y - s * 0.12, s * 0.03, s * 0.05); c.fillStyle = fs2; } }
      haze(c, w, h * 0.55, h * 0.06, 'rgba(255,226,200,0.25)');
    });
    parLayer(g, W, H, cam, 0.11, 'near-sanct', (c, w, h) => {
      c.fillStyle = '#323d5a';
      isle(c, w * 0.04, h * 0.5, h * 0.55, 71, 9); dome(c, w * 0.02, h * 0.5, h * 0.09); cypress(c, w * 0.04 + h * 0.13, h * 0.5, h * 0.2);
      isle(c, w * 0.98, h * 0.56, h * 0.5, 83, 9); archRuin(c, w * 0.97, h * 0.56, h * 0.22, h * 0.14, h * 0.03); cypress(c, w * 0.98 - h * 0.16, h * 0.56, h * 0.16);
    });
    // des voiles de nuages qui passent, et parfois des oiseaux
    for (let i = 0; i < 3; i++) { const x = ((i * 900 + t * (0.25 + i * 0.1)) % 2800) - 1400, y = 60 + i * 70; const px = W / 2 + (x - cam.x * 0.15) * cam.s * 0.7, py = H * 0.55 + (y - (cam.y + 200) * 0.1) * cam.s * 0.7;
      cloudBank(g, px, py, W * 0.32, H * 0.035, 'rgba(255,240,220,0.5)', 'rgba(255,190,190,0.2)', i * 29, 10); }
    const bt = t % 1400; if (bt < 700) { g.fillStyle = '#2a2a44'; for (let i = 0; i < 6; i++) { const bx = W * (-0.1 + bt / 700 * 1.2) + (i % 3) * 22 - i * 9, by = H * (0.24 + (i % 3) * 0.02 + i * 0.008), fl = Math.sin(t * 0.3 + i) * 4;
      g.beginPath(); g.moveTo(bx - 8, by - fl); g.quadraticCurveTo(bx - 3, by - 2, bx, by + 1); g.quadraticCurveTo(bx + 3, by - 2, bx + 8, by - fl); g.lineTo(bx, by + 3); g.closePath(); g.fill(); } }
    return;
  }
  if (id === 'recif') {
    // une nuit claire sous une lune énorme, la mer qui brille, des arches de roche et un vieux phare
    g.drawImage(cached('sky-recif', W, H, (c, w, h) => {
      const hz = h * 0.66;
      c.fillStyle = vgrad(c, 0, hz, [[0, '#07142e'], [0.4, '#133566'], [0.78, '#3a76a6'], [1, '#86c0d6']]); c.fillRect(0, 0, w, hz);
      for (let i = 0; i < 180; i++) { c.fillStyle = `rgba(220,240,255,${0.15 + hash(i) * 0.7})`; const r = hash(i * 5) < 0.08 ? 1.8 : 1; c.beginPath(); c.arc(hash(i * 2) * w, hash(i * 3) * hz * 0.7, r, 0, 7); c.fill(); }
      const mx = w * 0.3, my = h * 0.3, mr = h * 0.085;
      glow(c, mx, my, h * 0.9, 'rgba(120,180,240,0.32)'); glow(c, mx, my, mr * 3, 'rgba(210,235,255,0.45)');
      c.fillStyle = vgrad(c, my - mr, my + mr, [[0, '#f4f9ff'], [1, '#c9def0']]); c.beginPath(); c.arc(mx, my, mr, 0, 7); c.fill();
      for (let i = 0; i < 3; i++) cloudBank(c, mx + (i - 1) * mr * 3, my + mr * (0.5 + i * 0.25), mr * 4, mr * 0.35, 'rgba(160,190,225,0.35)', 'rgba(40,70,120,0.2)', i * 13 + 2);
      for (let i = 0; i < 5; i++) cloudBank(c, w * (0.1 + i * 0.22), h * (0.56 + hash(i) * 0.05), w * 0.22, h * 0.03, 'rgba(200,225,250,0.4)', 'rgba(60,90,140,0.15)', i * 9);
      c.fillStyle = vgrad(c, hz, h, [[0, '#2a6286'], [0.3, '#123656'], [1, '#04121f']]); c.fillRect(0, hz, w, h - hz);
      for (let y = hz + 2; y < h; y += 4) { const k = (y - hz) / (h - hz), ww = mr * (0.5 + k * 2.4) * (0.5 + hash(y) * 0.9); c.fillStyle = `rgba(220,240,255,${0.55 * (1 - k)})`; c.fillRect(mx - ww / 2 + (hash(y * 3) - 0.5) * mr * 0.6, y, ww, 1.6); }
      haze(c, w, hz, h * 0.03, 'rgba(180,220,240,0.35)');
    }), 0, 0);
    parLayer(g, W, H, cam, 0.025, 'far-recif', (c, w, h) => {
      c.fillStyle = '#4f7f9f'; const hz = h * 0.66;
      for (let i = 0; i < 6; i++) seaStack(c, w * (0.05 + i * 0.19 + hash(i) * 0.05), hz, h * (0.05 + hash(i + 2) * 0.06), h * (0.04 + hash(i + 5) * 0.06), i * 3);
      // le vieux phare sur son rocher
      const lx = w * 0.82, lw = h * 0.025; seaStack(c, lx, hz, h * 0.12, h * 0.06, 9);
      c.beginPath(); c.moveTo(lx - lw, hz - h * 0.05); c.lineTo(lx - lw * 0.7, hz - h * 0.2); c.lineTo(lx + lw * 0.7, hz - h * 0.2); c.lineTo(lx + lw, hz - h * 0.05); c.fill();
      c.fillRect(lx - lw, hz - h * 0.215, lw * 2, h * 0.012); c.fillRect(lx - lw * 0.55, hz - h * 0.25, lw * 1.1, h * 0.035); c.beginPath(); c.moveTo(lx - lw * 0.7, hz - h * 0.25); c.lineTo(lx, hz - h * 0.275); c.lineTo(lx + lw * 0.7, hz - h * 0.25); c.fill();
      glow(c, lx, hz - h * 0.232, h * 0.05, 'rgba(255,230,160,0.9)');
      c.fillStyle = '#4f7f9f'; for (let i = 0; i < 7; i++) { const bx = lx - h * (0.2 - i * 0.025), bw = h * (0.016 + hash(i + 70) * 0.01), bh = h * (0.018 + hash(i + 80) * 0.016);
        building(c, bx, hz - h * 0.03, bw, bh, i + 90, null, 1); if (hash(i + 99) < 0.6) { c.fillStyle = 'rgba(255,220,150,0.95)'; c.fillRect(bx + bw * 0.35, hz - h * 0.03 - bh * 0.6, bw * 0.28, bh * 0.3); c.fillStyle = '#4f7f9f'; } }
      const sx = w * 0.45, sy = hz - h * 0.004; c.beginPath(); c.moveTo(sx - h * 0.03, sy); c.lineTo(sx + h * 0.03, sy); c.lineTo(sx + h * 0.022, sy + h * 0.01); c.lineTo(sx - h * 0.022, sy + h * 0.01); c.fill();
      c.beginPath(); c.moveTo(sx, sy - h * 0.06); c.lineTo(sx + h * 0.026, sy - h * 0.004); c.lineTo(sx, sy - h * 0.004); c.fill(); c.beginPath(); c.moveTo(sx - h * 0.003, sy - h * 0.05); c.lineTo(sx - h * 0.024, sy - h * 0.004); c.lineTo(sx - h * 0.003, sy - h * 0.004); c.fill();
    });
    parLayer(g, W, H, cam, 0.06, 'mid-recif', (c, w, h) => {
      c.fillStyle = '#21486a'; const hz = h * 0.7;
      seaStack(c, w * 0.1, hz + h * 0.04, h * 0.3, h * 0.26, 21); seaStack(c, w * 0.9, hz + h * 0.05, h * 0.36, h * 0.3, 22); seaStack(c, w * 0.55, hz + h * 0.03, h * 0.14, h * 0.12, 23);
      c.save(); c.globalCompositeOperation = 'lighter'; c.strokeStyle = 'rgba(200,240,255,0.35)'; c.lineWidth = 2;
      for (const x of [0.1, 0.9, 0.55]) { c.beginPath(); c.ellipse(w * x, hz + h * 0.04, h * 0.16 * (x === 0.55 ? 0.5 : 1), h * 0.008, 0, 0, 7); c.stroke(); }
      c.restore();
    });
    parLayer(g, W, H, cam, 0.11, 'near-recif', (c, w, h) => {
      c.fillStyle = '#10263f';
      seaStack(c, w * 0.02, h * 0.95, h * 0.5, h * 0.5, 31); seaStack(c, w * 0.99, h * 0.95, h * 0.55, h * 0.42, 32);
      for (let i = 0; i < 6; i++) kelp(c, w * (i < 3 ? 0.01 + i * 0.03 : 0.93 + (i - 3) * 0.03), h * 0.58 + hash(i) * h * 0.1, h * (0.18 + hash(i + 4) * 0.12), i * 3);
    });
    for (let i = 0; i < 5; i++) {  // méduses lumineuses qui montent et descendent
      const x = ((i * 520 + Math.sin(t * 0.01 + i) * 80) % 2400) - 1200, y = -300 - i * 90 + Math.sin(t * 0.03 + i * 2) * 40, f = 0.3;
      const px = W / 2 + (x - cam.x * f) * cam.s * 0.8, py = H / 2 + (y - cam.y * f) * cam.s * 0.8, r = 22 * cam.s, col = i % 2 ? '255,140,220' : '140,240,255';
      glow(g, px, py, r * 3, `rgba(${col},0.4)`);
      g.save(); g.globalCompositeOperation = 'lighter'; g.strokeStyle = `rgba(${col},0.55)`; g.lineWidth = 2; for (let k = -2; k <= 2; k++) { g.beginPath(); g.moveTo(px + k * r * 0.3, py + r * 0.2); g.quadraticCurveTo(px + k * r * 0.3 + Math.sin(t * 0.08 + k) * 8, py + r * 1.5, px + k * r * 0.35, py + r * 2.6); g.stroke(); }
      g.fillStyle = `rgba(${col},0.7)`; g.beginPath(); g.arc(px, py, r, Math.PI, 0); g.fill(); g.restore();
    }
    return;
  }
  // toits : la ville de nuit sous une lune rose, des tours au loin, des néons, la pluie
  g.drawImage(cached('sky-toits', W, H, (c, w, h) => {
    c.fillStyle = vgrad(c, 0, h, [[0, '#090720'], [0.35, '#24104a'], [0.62, '#6a2478'], [0.8, '#e0507e'], [0.92, '#ff9a8a'], [1, '#ffc8a0']]); c.fillRect(0, 0, w, h);
    const mx = w * 0.7, my = h * 0.3, mr = h * 0.075;
    glow(c, mx, my, h * 0.7, 'rgba(255,130,180,0.26)'); glow(c, mx, my, mr * 2.6, 'rgba(255,220,235,0.4)');
    c.fillStyle = vgrad(c, my - mr, my + mr, [[0, '#fff0f4'], [1, '#ffc6d6']]); c.beginPath(); c.arc(mx, my, mr, 0, 7); c.fill();
    for (let i = 0; i < 4; i++) cloudBank(c, w * (0.15 + i * 0.25), h * (0.3 + hash(i) * 0.2), w * 0.3, h * 0.035, 'rgba(255,170,210,0.35)', 'rgba(90,30,110,0.5)', i * 5);
    for (let i = 0; i < 80; i++) { c.fillStyle = `rgba(255,230,255,${0.2 + hash(i) * 0.5})`; c.fillRect(hash(i * 2) * w, hash(i * 3) * h * 0.3, 1.4, 1.4); }
  }), 0, 0);
  parLayer(g, W, H, cam, 0.025, 'far-toits', (c, w, h) => {
    c.fillStyle = '#7a3a8c'; let x = 0, i = 1;
    while (x < w) { const bw = h * (0.04 + hash(i) * 0.05), bh = h * (0.25 + hash(i + 1) * 0.35); building(c, x, h * 0.92, bw, bh, i, ['rgba(255,190,230,0.55)'], hash(i + 2) < 0.25 ? 2 : 0); x += bw + h * 0.004; i += 3; }
    c.fillStyle = '#7a3a8c'; c.fillRect(0, h * 0.92, w, h * 0.08);
    // une très haute tour avec son antenne
    c.fillRect(w * 0.3, h * 0.12, h * 0.05, h * 0.8); c.fillRect(w * 0.3 + h * 0.02, h * 0.02, h * 0.008, h * 0.1); glow(c, w * 0.3 + h * 0.024, h * 0.02, h * 0.02, 'rgba(255,80,80,0.9)');
    haze(c, w, h * 0.8, h * 0.1, 'rgba(255,140,180,0.3)');
  });
  parLayer(g, W, H, cam, 0.06, 'mid-toits', (c, w, h) => {
    c.fillStyle = '#3a1c58'; let x = -h * 0.02, i = 40;
    while (x < w) { const bw = h * (0.07 + hash(i) * 0.08), bh = h * (0.2 + hash(i + 1) * 0.3); building(c, x, h, bw, bh, i, ['rgba(255,210,140,0.85)', 'rgba(140,240,255,0.8)', 'rgba(255,120,210,0.8)'], [0, 1, 3, 0][Math.floor(hash(i + 2) * 4)]);
      const fs2 = c.fillStyle, top = h - bh;
      for (let k = 0; k < 2; k++) if (hash(i + k * 5) < 0.6) c.fillRect(x + bw * (0.12 + k * 0.5), top - h * 0.012, bw * 0.22, h * 0.012);  // les climatiseurs
      if (hash(i + 7) < 0.5) { c.strokeStyle = fs2; c.lineWidth = Math.max(1, h * 0.002); c.beginPath(); for (let y = top + h * 0.04, k = 0; y < h - h * 0.02; y += h * 0.045, k++) { c.moveTo(x + bw * 0.6, y); c.lineTo(x + bw * 0.95, y); c.moveTo(x + bw * (k % 2 ? 0.62 : 0.93), y); c.lineTo(x + bw * (k % 2 ? 0.93 : 0.62), y + h * 0.045); } c.stroke(); }  // l'escalier de secours
      if (hash(i + 11) < 0.3) { const col = ['#ff5ad8', '#5af0ff', '#ffd25a'][Math.floor(hash(i + 13) * 3)], ex = x + bw * 0.1, ey = top + h * 0.03; c.fillStyle = col; c.fillRect(ex, ey, h * 0.012, bh * 0.4); c.fillStyle = 'rgba(0,0,0,0.5)'; for (let y = ey + h * 0.008; y < ey + bh * 0.4; y += h * 0.016) c.fillRect(ex + h * 0.003, y, h * 0.006, h * 0.006); }  // une enseigne verticale
      c.fillStyle = fs2; x += bw + h * 0.01; i += 3; }
  });
  parLayer(g, W, H, cam, 0.11, 'near-toits', (c, w, h) => {
    c.fillStyle = '#1c1030';
    building(c, -h * 0.05, h, h * 0.32, h * 0.42, 70, null, 0); waterTower(c, h * 0.1, h * 0.58, h * 0.14);
    building(c, w - h * 0.3, h, h * 0.36, h * 0.38, 71, null, 0); c.fillRect(w - h * 0.15, h * 0.42, h * 0.008, h * 0.22); c.fillRect(w - h * 0.2, h * 0.47, h * 0.1, h * 0.005);
    c.strokeStyle = c.fillStyle; c.lineWidth = 2; c.beginPath(); c.moveTo(h * 0.27, h * 0.6); c.quadraticCurveTo(w * 0.5, h * 0.72, w - h * 0.28, h * 0.63); c.stroke();
  });
  // enseignes au néon (inventées) qui grésillent parfois
  const signs = [['NÉO', '#5af0ff', -900], ['ARCADE', '#ff5ad8', -250], ['RAMEN', '#ffd25a', 500], ['FRACAS', '#7aff8a', 1150]];
  for (const [txt, col, x] of signs) {
    const f = 0.18, px = W / 2 + (x - cam.x * f) * cam.s * 0.7, py = H * 0.5 - (cam.y + 200) * cam.s * f * 0.4, on = hash(Math.floor(t / 20) + x) > 0.06;
    const fz = Math.round(27 * cam.s); g.save(); g.font = `600 ${fz}px "Segoe UI", Arial, sans-serif`; g.textAlign = 'center';
    // l'enseigne est posée sur le toit d'un immeuble : panneau, pieds, et l'immeuble jusqu'en bas
    const bw2 = g.measureText(txt).width + fz * 1.2, roof = py + fz * 1.1, bx = px - bw2 * 0.75, bww = bw2 * 1.5;
    g.fillStyle = '#140a24'; g.fillRect(bx, roof, bww, H - roof); g.fillRect(bx - fz * 0.15, roof, bww + fz * 0.3, fz * 0.25);
    for (let r = 0, yy = roof + fz * 0.8; yy < H; yy += fz * 0.9, r++) for (let k = 0; k < 4; k++) if (hash(x + r * 7 + k) < 0.4) { g.fillStyle = hash(x + r + k * 3) < 0.5 ? 'rgba(255,200,140,0.7)' : 'rgba(140,220,255,0.6)'; g.fillRect(bx + bww * (0.12 + k * 0.21), yy, bww * 0.1, fz * 0.4); }
    g.fillStyle = '#0c0618'; g.fillRect(px - bw2 * 0.35, py + fz * 0.2, fz * 0.12, roof - py - fz * 0.2); g.fillRect(px + bw2 * 0.35 - fz * 0.12, py + fz * 0.2, fz * 0.12, roof - py - fz * 0.2);
    g.fillRect(px - bw2 / 2, py - fz * 0.95, bw2, fz * 1.25); g.strokeStyle = on ? col : '#3a2a4a'; g.lineWidth = Math.max(1, fz * 0.08); g.globalAlpha = 0.7; g.strokeRect(px - bw2 / 2 + fz * 0.12, py - fz * 0.83, bw2 - fz * 0.24, fz * 1.01);
    g.globalAlpha = 0.9; g.shadowColor = col; g.shadowBlur = on ? 12 : 0; g.fillStyle = on ? col : '#3a2a4a'; g.fillText(txt, px, py); g.restore();
  }
}

// --- le sol et les plateformes ---
// le sol est peint une fois en unités de la partie (BS pixels par unité), dans une image qui déborde de PAD autour, puis posé à l'échelle
const BS = 0.34, PAD = { l: 260, r: 260, t: 160, b: 700 };
function bodyImage(st) {
  const m = st.span, w = Math.ceil((m.x2 - m.x1 + PAD.l + PAD.r) * BS), h = Math.ceil((PAD.t + PAD.b) * BS);
  return cached('body-' + st.id, w, h, (c) => { c.scale(BS, BS); c.translate(PAD.l - m.x1, PAD.t); paintBody(c, st, m); });
}
// une ligne brisée qui passe par les points, un peu cabossée
function rough(c, pts, amp, seed) { pts.forEach((p, i) => { if (!i) { c.moveTo(p[0], p[1]); return; } const q = pts[i - 1], n = Math.max(1, Math.round(Math.hypot(p[0] - q[0], p[1] - q[1]) / 24)); for (let k = 1; k <= n; k++) { const f = k / n; c.lineTo(q[0] + (p[0] - q[0]) * f + (k < n ? (hash(seed + i * 31 + k) - 0.5) * amp : 0), q[1] + (p[1] - q[1]) * f + (k < n ? (hash(seed + i * 37 + k) - 0.5) * amp : 0)); } }); }
function paintBody(c, st, m) {
  const x1 = m.x1, x2 = m.x2, w = x2 - x1, id = st.id;
  c.lineCap = 'round'; c.lineJoin = 'round';
  if (STAGE_ART[id]) { STAGE_ART[id].body(c, st, m); return; }
  if (id === 'sanctuaire') {
    c.beginPath(); rough(c, [[x1, 0], [x2, 0], [x2 - 8, 26], [x2 - 60, 120], [x2 - w * 0.28, 300], [x1 + w * 0.62, 470], [x1 + w * 0.5, 560], [x1 + w * 0.4, 430], [x1 + w * 0.2, 260], [x1 + 50, 110], [x1 + 8, 26]], 22, 3); c.closePath();
    c.fillStyle = vgrad(c, 0, 560, [[0, '#2b2339'], [0.15, '#211a2d'], [1, '#120d19']]); c.fill();
    // le dallage du temple : une bande de pierre claire, un liseré doré et une frise de grecques
    c.save(); c.clip();
    c.fillStyle = vgrad(c, 0, 40, [[0, '#6a5878'], [1, '#43374f']]); c.fillRect(x1 - 20, 0, w + 40, 40);
    c.fillStyle = 'rgba(255,230,180,0.18)'; c.fillRect(x1 - 20, 0, w + 40, 4);
    c.fillStyle = '#c8a060'; c.fillRect(x1 - 20, 40, w + 40, 4); c.fillRect(x1 - 20, 66, w + 40, 3);
    c.strokeStyle = 'rgba(200,160,96,0.55)'; c.lineWidth = 3; c.beginPath();
    for (let x = x1 + 10; x < x2 - 10; x += 28) { c.moveTo(x, 62); c.lineTo(x, 50); c.lineTo(x + 18, 50); c.lineTo(x + 18, 58); c.lineTo(x + 8, 58); }
    c.stroke(); c.restore();
    // les blocs de pierre du dessus, à peine plus clairs
    c.strokeStyle = 'rgba(120,100,150,0.22)'; c.lineWidth = 2; c.beginPath(); c.moveTo(x1 + 10, 34); c.lineTo(x2 - 10, 34); for (let x = x1 + 60; x < x2 - 20; x += 84) { c.moveTo(x, 4); c.lineTo(x, 34); c.moveTo(x + 42, 34); c.lineTo(x + 42, 62); } c.stroke();
    // racines qui pendent dessous
    c.strokeStyle = '#120d19';
    for (let i = 0; i < 16; i++) { const k = hash(i * 3.3), x = x1 + w * (0.15 + k * 0.7), d = 1 - Math.abs(k - 0.5) * 1.6, y0 = 100 + d * 280, L = 60 + hash(i) * 160;
      c.lineWidth = 3 + hash(i * 7) * 5; c.beginPath(); c.moveTo(x, y0 - 20); c.bezierCurveTo(x + (hash(i * 5) - 0.5) * 40, y0 + L * 0.4, x + (hash(i * 9) - 0.5) * 60, y0 + L * 0.7, x + (hash(i * 11) - 0.5) * 30, y0 + L); c.stroke(); }
    // deux colonnes brisées posées sur l'île, derrière les combattants
    c.fillStyle = '#251e31';
    c.fillRect(x1 + 26, -86, 34, 86); c.fillRect(x1 + 18, -10, 50, 10); c.beginPath(); c.moveTo(x1 + 26, -86); c.lineTo(x1 + 40, -100); c.lineTo(x1 + 48, -88); c.lineTo(x1 + 60, -96); c.lineTo(x1 + 60, -86); c.fill();
    c.fillRect(x2 - 64, -150, 36, 150); c.fillRect(x2 - 72, -10, 52, 10); c.fillRect(x2 - 72, -158, 52, 10); c.fillRect(x2 - 78, -166, 64, 9);
    c.fillStyle = '#110b10'; for (const k of [0.18, 0.36, 0.64, 0.82]) chain(c, x1 + w * k, 380 - Math.abs(k - 0.5) * 200, x1 + w * k + (k - 0.5) * 60, 700, 0, 22);
  } else if (id === 'recif') {
    c.beginPath(); rough(c, [[x1 - 10, 12], [x1 + 30, 0], [x2 - 30, 0], [x2 + 10, 12], [x2 - 20, 90], [x2 - w * 0.12, 330], [x2 - w * 0.25, 520], [x1 + w * 0.25, 520], [x1 + w * 0.12, 330], [x1 + 20, 90]], 26, 9); c.closePath();
    c.fillStyle = vgrad(c, 0, 520, [[0, '#1d2f4a'], [0.15, '#15243b'], [1, '#081220']]); c.fill();
    c.save(); c.clip(); c.lineWidth = 4;
    for (let i = 0; i < 9; i++) { const y = 40 + i * 52; c.strokeStyle = i % 2 ? 'rgba(120,200,230,0.07)' : 'rgba(0,0,0,0.28)'; c.beginPath(); for (let x = x1 - 40; x <= x2 + 40; x += 30) c.lineTo(x, y + Math.sin(x * 0.012 + i) * 10 + (hash(x + i) - 0.5) * 6); c.stroke(); }  // les strates
    for (let i = 0; i < 70; i++) { const x = x1 + hash(i * 3.1) * w, y = 20 + hash(i * 5.7) * 460; c.fillStyle = hash(i) < 0.5 ? 'rgba(140,210,230,0.12)' : 'rgba(255,150,200,0.1)'; c.beginPath(); c.arc(x, y, 4 + hash(i * 9) * 7, Math.PI, 0); c.fill(); }  // les coquillages
    c.restore();
    // coraux qui dépassent sur les bords et en dessous
    c.fillStyle = '#15243b';
    c.strokeStyle = c.fillStyle;
    const branch = (x, y, a, L, wd, depth, seed) => { const ex = x + Math.cos(a) * L, ey = y + Math.sin(a) * L; c.lineWidth = wd; c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + Math.cos(a + 0.3) * L * 0.5, y + Math.sin(a + 0.3) * L * 0.5, ex, ey); c.stroke();
      if (depth > 0) { const n = 2 + (hash(seed) < 0.4 ? 1 : 0); for (let k = 0; k < n; k++) branch(ex, ey, a + (k - (n - 1) / 2) * 0.55 + (hash(seed + k) - 0.5) * 0.3, L * (0.6 + hash(seed + k * 3) * 0.2), wd * 0.62, depth - 1, seed * 3 + k + 1); }
      else { c.beginPath(); c.arc(ex, ey, wd * 1.1, 0, 7); c.fill(); } };
    const coral = (x, y, s, up) => { for (let k = 0; k < 3; k++) branch(x + (k - 1) * s * 0.12, y, -Math.PI / 2 * up + (k - 1) * 0.5, s * 0.42, s * 0.11, 3, x + k * 7); };
    coral(x1 - 4, 30, 70, 1); coral(x2 + 6, 34, 80, 1); coral(x1 + w * 0.3, 470, 90, -1); coral(x1 + w * 0.62, 490, 70, -1);
  } else {
    // un toit d'immeuble : le dessus, le rebord, la façade et ses fenêtres
    c.fillStyle = vgrad(c, 0, 640, [[0, '#251c36'], [0.1, '#1b1428'], [1, '#0c0814']]); c.fillRect(x1, 0, w, 680);
    c.fillStyle = '#2e2442'; c.fillRect(x1 - 10, -10, w + 20, 18);
    c.fillStyle = 'rgba(90,70,130,0.25)'; for (let y = 50; y < 640; y += 110) c.fillRect(x1, y, w, 5);
    for (let y = 72; y < 640; y += 110) for (let x = x1 + 36; x < x2 - 40; x += 64) { const r = hash(x * 0.3 + y);
      c.fillStyle = '#120c1d'; c.fillRect(x - 3, y - 3, 26, 40);
      c.fillStyle = r < 0.16 ? 'rgba(255,196,120,0.8)' : r < 0.22 ? 'rgba(130,230,255,0.6)' : '#211934'; c.fillRect(x, y, 20, 34);
      if (r < 0.22) { c.fillStyle = 'rgba(20,12,30,0.6)'; c.fillRect(x + 9, y, 2, 34); c.fillRect(x, y + 15, 20, 2); } }
    // une bouche d'aération, une citerne et une antenne, derrière les combattants
    c.fillStyle = '#1e1730'; c.fillRect(x1 + w * 0.06, -64, 96, 54); c.fillStyle = 'rgba(120,100,160,0.25)'; for (let i = 0; i < 4; i++) c.fillRect(x1 + w * 0.06 + 10, -56 + i * 12, 76, 4);
    c.fillStyle = '#1e1730'; waterTower(c, x2 - 150, -10, 150); c.fillRect(x2 - 40, -190, 6, 180); c.fillRect(x2 - 60, -150, 46, 4);
  }
}
function drawStageBody(g, st, P, s, t) {
  const id = st.id, m = st.span, img = bodyImage(st), o = P(m.x1 - PAD.l, -PAD.t), k = s / BS;
  if (id === 'recif') {  // la mer passe devant le pied du récif
    const sea = P(0, 330)[1]; g.save(); g.fillStyle = vgrad(g, sea - 40 * s, sea + 400 * s, [[0, 'rgba(60,130,170,0)'], [0.1, 'rgba(40,100,140,0.9)'], [1, '#04121f']]); g.beginPath(); g.moveTo(0, sea); for (let x = 0; x <= g.canvas.width + 20; x += 20) g.lineTo(x, sea + Math.sin(x * 0.01 + t * 0.04) * 6 * s); g.lineTo(g.canvas.width, g.canvas.height); g.lineTo(0, g.canvas.height); g.fill(); g.restore();
  }
  g.drawImage(img, o[0], o[1], img.width * k, img.height * k);
  const a = P(m.x1, 0), b = P(m.x2, 0), L = STAGE_LOOK[id];
  g.save(); g.lineCap = 'round';
  // ce qui bouge ou brille sur le sol
  if (id === 'sanctuaire') { for (let i = 0; i < 6; i++) { const [x, y] = P(m.x1 + (m.x2 - m.x1) * (0.18 + i * 0.13), 140 + hash(i) * 260), pul = 0.55 + Math.sin(t * 0.05 + i * 1.3) * 0.3; glow(g, x, y, 34 * s, `rgba(150,220,255,${pul})`); g.fillStyle = '#c8f2ff'; g.beginPath(); g.moveTo(x, y - 12 * s); g.lineTo(x + 5 * s, y); g.lineTo(x, y + 14 * s); g.lineTo(x - 5 * s, y); g.closePath(); g.fill(); } }
  if (id === 'recif') { for (let i = 0; i < 12; i++) { const [x, y] = P(m.x1 + (m.x2 - m.x1) * (0.06 + hash(i * 3) * 0.88), 40 + hash(i * 5) * 400), pul = 0.5 + Math.sin(t * 0.05 + i) * 0.35, col = hash(i * 9) < 0.5 ? '120,240,255' : '255,120,210'; glow(g, x, y, 22 * s, `rgba(${col},${pul})`); g.fillStyle = `rgba(${col},0.9)`; g.beginPath(); g.arc(x, y, 3 * s, 0, 7); g.fill(); } }
  const X = STAGE_ART[id]; if (X && X.extra) X.extra(g, st, P, s, t, m);
  if (id === 'toits') { const [x, y] = P(m.x2 - 37, -192); g.fillStyle = (t >> 5) % 2 ? '#ff4a4a' : '#5a1a1a'; g.beginPath(); g.arc(x, y, 5 * s, 0, 7); g.fill(); if ((t >> 5) % 2) glow(g, x, y, 30 * s, 'rgba(255,60,60,0.6)'); }
  // le bord éclairé du sol
  g.strokeStyle = L.rim; g.shadowColor = L.rim; g.shadowBlur = 10 * s; g.lineWidth = 3 * s; g.beginPath(); for (const so of st.sol) { const a2 = P(so.x1, so.y1), b2 = P(so.x2, so.y1); g.moveTo(a2[0], a2[1] + 1.5 * s); g.lineTo(b2[0], b2[1] + 1.5 * s); } g.stroke(); g.shadowBlur = 0;
  if (id === 'sanctuaire') { g.fillStyle = '#211a2d'; for (let i = 0; i < 46; i++) { const x = a[0] + (b[0] - a[0]) * hash(i * 7.7), hh = (5 + hash(i) * 9) * s; g.beginPath(); g.moveTo(x - 3 * s, a[1] + 2 * s); g.lineTo(x + (hash(i * 3) - 0.5) * 4 * s, a[1] - hh); g.lineTo(x + 3 * s, a[1] + 2 * s); g.fill(); } }
  // les plateformes : une dalle sombre au bord éclairé, avec une lueur dessous
  for (const p of st.plats) {
    if (p.hide || p.ship) continue;  // le dirigeable des toits est dessiné avec son événement
    const l = P(p.x1, p.y), r = P(p.x2, p.y), th = 18 * s, cx = (l[0] + r[0]) / 2, ww = r[0] - l[0];
    g.fillStyle = '#211a2d';
    if (X && X.plat) { X.plat(g, p, l, r, s, t); g.strokeStyle = L.rim; g.shadowColor = L.rim; g.shadowBlur = 8 * s; g.lineWidth = 2.5 * s; g.beginPath(); g.moveTo(l[0] + 2 * s, l[1] + s); g.lineTo(r[0] - 2 * s, r[1] + s); g.stroke(); g.shadowBlur = 0; continue; }
    if (id === 'recif') { g.fillStyle = '#18283f'; g.beginPath(); g.moveTo(l[0], l[1]); g.lineTo(r[0], r[1]); g.quadraticCurveTo(r[0] - ww * 0.1, l[1] + th * 2.2, cx, l[1] + th * 2.6); g.quadraticCurveTo(l[0] + ww * 0.1, l[1] + th * 2.2, l[0], l[1]); g.fill(); }
    else { g.beginPath(); g.moveTo(l[0], l[1]); g.lineTo(r[0], r[1]); g.lineTo(r[0] - 10 * s, l[1] + th); g.lineTo(cx + ww * 0.12, l[1] + th * 1.8); g.lineTo(cx - ww * 0.1, l[1] + th * 2.3); g.lineTo(l[0] + 10 * s, l[1] + th); g.closePath(); g.fill();
      glow(g, cx, l[1] + th * 2.6, ww * 0.3, 'rgba(160,220,255,0.35)'); }
    g.strokeStyle = L.rim; g.shadowColor = L.rim; g.shadowBlur = 8 * s; g.lineWidth = 2.5 * s; g.beginPath(); g.moveTo(l[0] + 2 * s, l[1] + s); g.lineTo(r[0] - 2 * s, r[1] + s); g.stroke(); g.shadowBlur = 0;
  }
  g.restore();
}
// le premier plan : pluie sur les toits, braises de la forge, pétales du sanctuaire, bulles du récif
function drawForeground(g, W, H, st, cam, t) {
  const id = st.id;
  g.save();
  if (STAGE_ART[id]) STAGE_ART[id].front(g, W, H, cam, t);
  else if (id === 'toits') { g.strokeStyle = 'rgba(200,190,255,0.3)'; g.lineWidth = 1.2; g.beginPath(); for (let i = 0; i < 150; i++) { const x = (hash(i) * W + t * 3 + i * 17) % W, y = (hash(i * 2) * H + t * 22) % H; g.moveTo(x, y); g.lineTo(x - 4, y + 18); } g.stroke(); }
  else if (id === 'sanctuaire') { for (let i = 0; i < 26; i++) { const sp = 0.6 + hash(i) * 0.8, x = ((hash(i * 2) * W * 1.2 + t * sp * 1.2 + Math.sin(t * 0.02 + i) * 40) % (W * 1.2)) - W * 0.1, y = (hash(i * 3) * H + t * sp * 0.7) % H, a = t * 0.05 + i;
      g.fillStyle = i % 3 ? 'rgba(255,214,190,0.75)' : 'rgba(255,240,200,0.8)'; g.beginPath(); g.ellipse(x, y, 4, 2, a, 0, 7); g.fill(); } }
  else if (id === 'recif') { g.globalCompositeOperation = 'lighter'; for (let i = 0; i < 30; i++) { const x = (hash(i) * W + Math.sin(t * 0.01 + i) * 60), y = H - ((hash(i * 3) * H + t * (0.4 + hash(i) * 0.6)) % H), a = 0.25 + Math.sin(t * 0.05 + i * 3) * 0.2; g.strokeStyle = `rgba(160,240,255,${a})`; g.lineWidth = 1.3; g.beginPath(); g.arc(x, y, 2 + hash(i * 5) * 3, 0, 7); g.stroke(); } }
  g.restore();
}
