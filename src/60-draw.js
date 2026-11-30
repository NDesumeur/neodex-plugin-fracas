// Le dessin des persos, en « silhouette peinte » : chaque partie est une forme presque noire (de légères nuances séparent cheveux, peau,
// armure), un fin trait encore plus sombre détache les parties qui se croisent, puis silRim pose un liseré de lumière sur le contour
// extérieur du perso. Yeux, lames et runes brillent par-dessus. Capes, écharpes et cheveux flottent (à l'écran seulement).
const LIGHT = [-0.45, -0.89];
function shade(c, k) {  // assombrir (k < 0) ou éclaircir (k > 0) une couleur #rrggbb
  const n = parseInt(c.slice(1), 16), f = v => clamp(Math.round(k < 0 ? v * (1 + k) : v + (255 - v) * k), 0, 255);
  return '#' + [n >> 16, (n >> 8) & 255, n & 255].map(f).map(v => v.toString(16).padStart(2, '0')).join('');
}
const mix = (a, b, t) => { const p = parseInt(a.slice(1), 16), q = parseInt(b.slice(1), 16), f = s => Math.round(((p >> s) & 255) * (1 - t) + ((q >> s) & 255) * t); return '#' + [16, 8, 0].map(s => f(s).toString(16).padStart(2, '0')).join(''); };
const SIL = { dark: '#17111f', dark2: '#17111f', ink: '#17111f', det: '#54436b' };  // det : les traits clairs du costume (ceinture, plaques, plis)
const lum = c => { const n = parseInt(c.slice(1), 16); return (0.3 * (n >> 16) + 0.59 * ((n >> 8) & 255) + 0.11 * (n & 255)) / 255; };
const silCol = c => mix(SIL.dark, SIL.dark2, Math.min(1, lum(c) * 0.75));
const fc = (D, c) => D && D.sil ? silCol(c) : c;
// le liseré : les pixels du perso dont le voisin côté lumière est vide prennent la couleur rim
let silTmp = null;
function silRim(o, box, rim, rw, L = LIGHT, rich = false) {
  const t = silTmp || (silTmp = document.createElement('canvas'));
  if (t.width < box || t.height < box) { t.width = Math.max(t.width, box); t.height = Math.max(t.height, box); }
  const c = t.getContext('2d'), body = o.canvas, ga = o.globalAlpha;
  // un liseré de couleur col, épais de k, du côté (sx, sy) de la lumière, posé avec l'opacité a
  const pass = (col, k, sx, sy, a) => {
    c.globalCompositeOperation = 'source-over'; c.clearRect(0, 0, box, box); c.drawImage(body, 0, 0, box, box, 0, 0, box, box);
    c.globalCompositeOperation = 'source-in'; c.fillStyle = col; c.fillRect(0, 0, box, box);
    c.globalCompositeOperation = 'destination-out'; c.drawImage(body, 0, 0, box, box, -sx * k, -sy * k, box, box);
    o.globalAlpha = ga * a; o.drawImage(t, 0, 0, box, box, 0, 0, box, box); o.globalAlpha = ga;
  };
  if (!rich) return pass(rim, rw, L[0], L[1], 1);  // la lumière d'une arène sur un perso : un seul liseré
  pass(rim, rw * 3.2, L[0], L[1], 0.16);                                   // la lumière qui enveloppe le corps, douce et large
  pass(mix(rim, '#8fa2ff', 0.55), rw * 0.8, -L[0], -L[1], 0.32);          // un contre-jour froid du côté de l'ombre : le volume
  pass(rim, rw, L[0], L[1], 1);                                           // le liseré
  pass(mix(rim, '#ffffff', 0.6), rw * 0.42, L[0], L[1], 0.85);           // le bord le plus chaud, là où la lumière frappe
}
// les couleurs d'un perso : 8 au moins. Celles qui manquent viennent de la première : teinte opposée (7e), noir et blanc (8e)
const PALX = {};
function hexMap(c, f) { const n = parseInt(c.slice(1), 16), [r, g, b] = f(n >> 16, (n >> 8) & 255, n & 255); return '#' + [r, g, b].map(v => clamp(Math.round(v), 0, 255).toString(16).padStart(2, '0')).join(''); }
const hueOpp = c => hexMap(c, (r, g, b) => { const m = Math.max(r, g, b) + Math.min(r, g, b); return [m - r, m - g, m - b]; });  // la teinte opposée, même clarté
const greyOf = c => hexMap(c, (r, g, b) => { const l = r * 0.3 + g * 0.59 + b * 0.11; return [l, l, l * 1.04]; });
function skinPal(id, k) {
  const P = SKINS[id].pals; if (P[k]) return P[k];
  const key = id + ':' + k; if (PALX[key]) return PALX[key];
  const o = {}; for (const [n, v] of Object.entries(P[0])) o[n] = typeof v === 'string' && /^#[0-9a-f]{6}$/i.test(v) ? (k % 2 ? greyOf(v) : hueOpp(v)) : v;
  return PALX[key] = o;
}
const npal = ci => Math.max(8, SKINS[CHARS[ci].id].pals.length);
// la couleur vive d'une tenue, et la teinte de sa silhouette (très sombre ; la tenue 0 garde le noir d'origine)
function palMain(c) {
  if (c.main) return c.main;
  let best = '#ffffff', bs = -1;
  for (const v of Object.values(c)) { if (typeof v !== 'string' || !/^#[0-9a-f]{6}$/i.test(v)) continue;
    const n = parseInt(v.slice(1), 16), r = n >> 16, g = (n >> 8) & 255, b = n & 255, mx = Math.max(r, g, b), sc = (mx - Math.min(r, g, b)) * (mx > 90 ? 1 : 0.3) + mx * 0.05;
    if (sc > bs) { bs = sc; best = v; } }
  return best;
}
const palTint = (c, k) => (k && c.tint) || null;  // seules les tenues spéciales teintent le corps ; les couleurs normales gardent la silhouette noire
// la teinte : « éclaircir » vers la couleur sombre de la tenue, seulement sur le perso (les lueurs, plus claires, ne bougent pas)
let tintCv = null;
function silTint(o, box, tint) {
  const t = tintCv || (tintCv = document.createElement('canvas'));
  if (t.width < box || t.height < box) { t.width = Math.max(t.width, box); t.height = Math.max(t.height, box); }
  const q = t.getContext('2d'); q.setTransform(1, 0, 0, 1, 0, 0); q.globalCompositeOperation = 'source-over'; q.clearRect(0, 0, box, box);
  q.drawImage(o.canvas, 0, 0, box, box, 0, 0, box, box); q.globalCompositeOperation = 'source-in'; q.fillStyle = tint; q.fillRect(0, 0, box, box);
  o.globalCompositeOperation = 'lighten'; o.drawImage(t, 0, 0, box, box, 0, 0, box, box); o.globalCompositeOperation = 'source-over';
}
// dessine un perso en silhouette dans cv (pieds en box/2, box*0.72), à l'échelle sc ; paint(o, D) pose les formes ; tint : la teinte de la tenue
function silPaint(cv, box, sc, face, rim, paint, rimK = 1, tint = null) {
  box = Math.ceil(box);
  if (cv.width < box || cv.height < box) { cv.width = Math.max(cv.width, box); cv.height = Math.max(cv.height, box); }
  const o = cv.getContext('2d'); o.setTransform(1, 0, 0, 1, 0, 0); o.globalCompositeOperation = 'source-over'; o.globalAlpha = 1; o.clearRect(0, 0, box, box);
  o.translate(box / 2, box * 0.72); o.scale(sc * face, sc); o.lineJoin = 'round'; o.lineCap = 'round';
  paint(o, { ow: 1.4, ink: SIL.ink, L: [LIGHT[0] * face, LIGHT[1]], sil: true, s: sc });
  o.setTransform(1, 0, 0, 1, 0, 0); o.globalCompositeOperation = 'source-over'; o.globalAlpha = 1; o.shadowBlur = 0;
  if (tint) silTint(o, box, tint);
  silRim(o, box, rim, clamp(sc * 2.4, 1.4, 6) * rimK, LIGHT, true);
  return o;
}
// un membre musclé de a à b : renflé au premier tiers d'un côté (side 1 : derrière l'os, -1 : devant), fin aux attaches
function muscle(g, a, b, r1, r2, bm = 1.16, side = 1) {
  const dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy) || 1, ux = dx / L, uy = dy / L, nx = -uy, ny = ux, an = Math.atan2(dy, dx);
  const rm = Math.max(r1, r2) * bm, ro = (r1 + r2) * 0.5 * 0.98, t = 0.36, mx = a[0] + dx * t, my = a[1] + dy * t;
  const s1 = side > 0 ? rm : ro, s2 = side > 0 ? ro : rm;  // s1 : côté +n, s2 : côté -n
  g.beginPath(); g.moveTo(a[0] + nx * r1, a[1] + ny * r1);
  g.bezierCurveTo(mx + nx * s1 * 1.08 - ux * L * 0.12, my + ny * s1 * 1.08 - uy * L * 0.12, mx + nx * s1 * 1.02 + ux * L * 0.2, my + ny * s1 * 1.02 + uy * L * 0.2, b[0] + nx * r2, b[1] + ny * r2);
  g.arc(b[0], b[1], r2, an + Math.PI / 2, an - Math.PI / 2, true);
  g.bezierCurveTo(mx - nx * s2 * 1.02 + ux * L * 0.2, my - ny * s2 * 1.02 + uy * L * 0.2, mx - nx * s2 * 1.08 - ux * L * 0.12, my - ny * s2 * 1.08 - uy * L * 0.12, a[0] - nx * r1, a[1] - ny * r1);
  g.arc(a[0], a[1], r1, an - Math.PI / 2, an + Math.PI / 2, true); g.closePath();
}
// un trait clair de costume (posé sur la silhouette déjà remplie)
function det(g, pts, w = 1.6, col = SIL.det) { g.save(); g.strokeStyle = col; g.lineWidth = w; g.lineCap = 'round'; g.lineJoin = 'round'; g.beginPath(); pts.forEach((p, i) => i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])); g.stroke(); g.restore(); }
function detQ(g, a, c, b, w = 1.6, col = SIL.det) { g.save(); g.strokeStyle = col; g.lineWidth = w; g.lineCap = 'round'; g.beginPath(); g.moveTo(a[0], a[1]); g.quadraticCurveTo(c[0], c[1], b[0], b[1]); g.stroke(); g.restore(); }
// une gélule effilée de a à b (rayons r1, r2)
function capsule(g, a, b, r1, r2) {
  const dx = b[0] - a[0], dy = b[1] - a[1], an = Math.atan2(dy, dx);
  g.beginPath(); g.arc(a[0], a[1], r1, an + Math.PI / 2, an + Math.PI * 1.5); g.arc(b[0], b[1], r2, an - Math.PI / 2, an + Math.PI / 2); g.closePath();
}
// remplir avec un dégradé de lumière perpendiculaire à l'os
function litFill(g, a, b, r, base, L) {
  const dx = b[0] - a[0], dy = b[1] - a[1], m = Math.hypot(dx, dy) || 1; let nx = -dy / m, ny = dx / m;
  if (nx * L[0] + ny * L[1] < 0) { nx = -nx; ny = -ny; }
  const cx = (a[0] + b[0]) / 2, cy = (a[1] + b[1]) / 2, gr = g.createLinearGradient(cx + nx * r, cy + ny * r, cx - nx * r, cy - ny * r);
  gr.addColorStop(0, shade(base, 0.32)); gr.addColorStop(0.35, base); gr.addColorStop(1, shade(base, -0.42)); g.fillStyle = gr; g.fill();
}
function part(g, a, b, r1, r2, base, D, opt = {}) {
  capsule(g, a, b, r1 + D.ow, r2 + D.ow); g.fillStyle = D.ink; g.fill();
  capsule(g, a, b, r1, r2); if (D.sil) { g.fillStyle = silCol(base); g.fill(); } else litFill(g, a, b, Math.max(r1, r2), base, D.L);
  if (opt.band) { g.save(); capsule(g, a, b, r1, r2); g.clip(); g.fillStyle = fc(D, opt.band); const t = opt.bt || 0.5, px = a[0] + (b[0] - a[0]) * t, py = a[1] + (b[1] - a[1]) * t; g.beginPath(); g.arc(px, py, Math.max(r1, r2) * 0.55, 0, 7); g.fill(); g.restore(); }
}
function blob(g, x, y, r, base, D, hi = 0.35) {
  g.beginPath(); g.arc(x, y, r + D.ow, 0, 7); g.fillStyle = D.ink; g.fill();
  if (D.sil) { g.beginPath(); g.arc(x, y, r, 0, 7); g.fillStyle = silCol(base); g.fill(); return; }
  const gr = g.createRadialGradient(x + D.L[0] * r * 0.45, y + D.L[1] * r * 0.45, r * 0.1, x, y, r);
  gr.addColorStop(0, shade(base, hi)); gr.addColorStop(0.55, base); gr.addColorStop(1, shade(base, -0.4));
  g.beginPath(); g.arc(x, y, r, 0, 7); g.fillStyle = gr; g.fill();
}
function poly(g, pts, base, D, grad) {
  g.beginPath(); pts.forEach((p, i) => i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])); g.closePath();
  g.lineWidth = D.ow * 2; g.lineJoin = 'round'; g.strokeStyle = D.ink; g.stroke();
  if (D.sil) g.fillStyle = silCol(base);
  else if (grad) { const ys = pts.map(p => p[1]), xs = pts.map(p => p[0]); const gr = g.createLinearGradient(Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)); gr.addColorStop(0, shade(base, 0.3)); gr.addColorStop(0.45, base); gr.addColorStop(1, shade(base, -0.4)); g.fillStyle = gr; } else g.fillStyle = base;
  g.fill();
}
const lerpP = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
const offP = (p, a, d) => [p[0] + Math.sin(rad(a)) * d, p[1] + Math.cos(rad(a)) * d];
// le buste : plus large à la poitrine, pincé à la taille
function torsoShape(g, j, R, base, D, k = {}) {
  const ang = rad(j.t), ux = Math.sin(ang), uy = -Math.cos(ang), nx = -uy, ny = ux;
  const hw = R.sw * (k.hip || 0.85), ww = R.sw * (k.waist || 0.72), cw = R.sw * (k.chest || 1.05), L = R.torso;
  const P = (t, w) => [j.hip[0] + ux * L * t + nx * w, j.hip[1] + uy * L * t + ny * w];
  const pts = [P(-0.08, -hw), P(0.35, -ww), P(0.8, -cw), P(1.05, -cw * 0.75), P(1.08, cw * 0.6), P(0.82, cw * (k.front || 1.12)), P(0.4, ww * 1.05), P(-0.08, hw)];
  g.beginPath(); g.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i <= pts.length; i++) { const p = pts[i % pts.length], q = pts[(i + 1) % pts.length]; g.quadraticCurveTo(p[0], p[1], (p[0] + q[0]) / 2, (p[1] + q[1]) / 2); }
  g.closePath(); g.lineWidth = D.ow * 2; g.lineJoin = 'round'; g.strokeStyle = D.ink; g.stroke();
  if (D.sil) { g.fillStyle = silCol(base); g.fill(); if (k.det) torsoDet(g, P, k.det, hw, ww, cw, R); return P; }
  const gr = g.createLinearGradient(j.hip[0] + nx * cw - ux * 10, j.hip[1] + ny * cw, j.hip[0] - nx * cw, j.hip[1] - ny * cw);
  const lit = (nx * D.L[0] + ny * D.L[1]) > 0;
  gr.addColorStop(0, shade(base, lit ? 0.3 : -0.4)); gr.addColorStop(0.5, base); gr.addColorStop(1, shade(base, lit ? -0.4 : 0.3)); g.fillStyle = gr; g.fill();
  return P;
}
// les traits du costume sur le buste : ceinture, plastron, revers, sangle, fissures, panneaux, plumes
function torsoDet(g, P, kind, hw, ww, cw, R) {
  const w = Math.max(1.5, R.sw / 12), belt = (t0, t1, buckle = 1) => { det(g, [P(t0, -hw * 0.98), P(t0 + 0.02, hw * 0.98)], w); det(g, [P(t1, -ww * 1.02), P(t1 + 0.02, ww * 1.06)], w);
    if (buckle) det(g, [P(t0 - 0.01, hw * 0.5), P(t1 + 0.01, hw * 0.52), P(t1 + 0.01, hw * 0.82), P(t0 - 0.01, hw * 0.8), P(t0 - 0.01, hw * 0.5)], w * 0.9); };
  if (kind === 'armor') { belt(0.04, 0.14); detQ(g, P(0.64, -ww * 0.95), P(0.5, ww * 0.2), P(0.66, cw * 1.0), w); det(g, [P(0.66, cw * 0.15), P(0.97, cw * 0.25)], w); detQ(g, P(0.97, -cw * 0.6), P(0.86, 0), P(0.97, cw * 0.55), w * 0.9); }
  else if (kind === 'suit') { belt(0.05, 0.12, 0); det(g, [P(1.0, -cw * 0.7), P(0.2, ww * 0.9)], w * 1.6); det(g, [P(0.42, ww * 0.1), P(0.52, ww * 0.35)], w); }
  else if (kind === 'rock') { det(g, [P(0.95, -cw * 0.4), P(0.78, -cw * 0.1), P(0.82, cw * 0.15), P(0.62, cw * 0.4)], w * 1.3); det(g, [P(0.5, -ww * 0.9), P(0.42, -ww * 0.4), P(0.3, -ww * 0.5), P(0.18, 0)], w * 1.3); det(g, [P(0.7, cw * 0.9), P(0.55, cw * 0.6)], w); }
  else if (kind === 'robe') { belt(0.3, 0.38, 0); det(g, [P(0.36, ww * 0.6), P(0.1, ww * 1.0), P(-0.05, hw * 0.7)], w); det(g, [P(1.02, -cw * 0.3), P(0.82, 0), P(1.02, cw * 0.4)], w); }
  else if (kind === 'mech') { det(g, [P(0.48, -ww), P(0.48, ww)], w); det(g, [P(0.48, 0), P(0.98, 0.1 * cw)], w); det(g, [P(0.2, -hw * 0.8), P(0.2, hw * 0.8)], w); detQ(g, P(0.95, -cw * 0.7), P(0.75, -cw * 0.95), P(0.55, -ww * 0.9), w); }
  else if (kind === 'gi') { det(g, [P(1.03, -cw * 0.35), P(0.48, ww * 0.75)], w * 1.2); det(g, [P(1.03, cw * 0.4), P(0.62, ww * 0.05)], w * 1.2); belt(0.1, 0.2, 0); det(g, [P(0.12, ww * 0.9), P(-0.12, ww * 1.25)], w * 1.4); det(g, [P(0.12, ww * 0.9), P(-0.08, ww * 0.7)], w * 1.4); }
  else if (kind === 'coat') { detQ(g, P(1.04, -cw * 0.2), P(0.85, cw * 0.3), P(0.55, cw * 0.95), w); detQ(g, P(1.04, cw * 0.35), P(0.9, cw * 0.7), P(0.82, cw * 1.05), w); for (const t of [0.72, 0.56, 0.4]) { const p = P(t, ww * 0.6); g.fillStyle = SIL.det; g.beginPath(); g.arc(p[0], p[1], w * 1.1, 0, 7); g.fill(); } belt(0.18, 0.26, 1); }
  else if (kind === 'dress') { belt(0.36, 0.42, 0); det(g, [P(0.98, -cw * 0.5), P(0.8, cw * 0.1), P(0.98, cw * 0.6)], w); det(g, [P(0.36, -ww * 0.3), P(0.02, -hw * 0.5)], w * 0.9); }
  else if (kind === 'feather') { for (let r = 0; r < 3; r++) { const t = 0.85 - r * 0.24; for (let i = -1; i <= 1; i++) { const a = P(t, cw * 0.32 * i - cw * 0.16), b = P(t, cw * 0.32 * i + cw * 0.16), c = P(t - 0.14, cw * 0.32 * i); detQ(g, a, c, b, w); } } }
  else if (kind === 'cloak') { det(g, [P(1.0, -cw * 0.3), P(0.6, -ww * 0.2), P(0.1, -hw * 0.5)], w); det(g, [P(0.9, cw * 0.5), P(0.45, ww * 0.4)], w); belt(0.2, 0.27, 1); }
}
// les tissus qui flottent : une chaîne de points qui suit son attache, tombe et traîne derrière le mouvement
function clothStep(ch, ax, ay, n, len, grav, wind) {
  if (!ch.p || ch.p.length !== n) { ch.p = []; for (let i = 0; i < n; i++) ch.p.push([ax, ay + i * len, ax, ay + i * len]); }
  const p = ch.p; p[0][0] = p[0][2] = ax; p[0][1] = p[0][3] = ay;
  for (let i = 1; i < n; i++) { const q = p[i], vx = (q[0] - q[2]) * 0.86, vy = (q[1] - q[3]) * 0.86; q[2] = q[0]; q[3] = q[1]; q[0] += vx + wind[0]; q[1] += vy + grav + wind[1]; }
  for (let k = 0; k < 3; k++) for (let i = 1; i < n; i++) { const a = p[i - 1], b = p[i], dx = b[0] - a[0], dy = b[1] - a[1], m = Math.hypot(dx, dy) || 1, d = (m - len) / m; b[0] -= dx * d; b[1] -= dy * d; }
  return p;
}
// une courbe fermée lisse qui passe par tous les points
function smoothPath(g, pts, t = 0.5) {
  const n = pts.length; g.beginPath(); g.moveTo(pts[0][0], pts[0][1]);
  for (let i = 0; i < n; i++) { const p0 = pts[(i - 1 + n) % n], p1 = pts[i], p2 = pts[(i + 1) % n], p3 = pts[(i + 2) % n];
    g.bezierCurveTo(p1[0] + (p2[0] - p0[0]) * t / 3, p1[1] + (p2[1] - p0[1]) * t / 3, p2[0] - (p3[0] - p1[0]) * t / 3, p2[1] - (p3[1] - p1[1]) * t / 3, p2[0], p2[1]); }
  g.closePath();
}
// une cape qui suit sa chaîne de points, de plus en plus large, le bas déchiré en « teeth » pointes ; renvoie le tracé du bord intérieur
function capeShape(g, pts, w0, w1, teeth = 0, depth = 0.6, fr = 1) {  // fr : largeur côté devant (la cape tombe surtout dans le dos)
  const n = pts.length, L = [], Rr = [];
  for (let i = 0; i < n; i++) { const a = pts[Math.max(0, i - 1)], b = pts[Math.min(n - 1, i + 1)], dx = b[0] - a[0], dy = b[1] - a[1], m = Math.hypot(dx, dy) || 1, w = w0 + (w1 - w0) * i / (n - 1); L.push([pts[i][0] - dy / m * w, pts[i][1] + dx / m * w]); Rr.push([pts[i][0] + dy / m * w * fr, pts[i][1] - dx / m * w * fr]); }
  const out = L.slice(), e = n - 1, up = [pts[e - 1][0] - pts[e][0], pts[e - 1][1] - pts[e][1]];
  for (let i = 1; i < teeth * 2; i++) { const k = i / (teeth * 2), p = [L[e][0] + (Rr[e][0] - L[e][0]) * k, L[e][1] + (Rr[e][1] - L[e][1]) * k]; out.push(i % 2 ? [p[0] + up[0] * depth, p[1] + up[1] * depth] : p); }
  for (let i = e; i >= 0; i--) out.push(Rr[i]);
  g.beginPath(); out.forEach((p, i) => i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])); g.closePath();
  return L;
}
function ribbon(g, pts, w0, w1, base, D) {
  const n = pts.length; if (n < 2) return;
  const L = [], Rr = [];
  for (let i = 0; i < n; i++) { const a = pts[Math.max(0, i - 1)], b = pts[Math.min(n - 1, i + 1)], dx = b[0] - a[0], dy = b[1] - a[1], m = Math.hypot(dx, dy) || 1, w = w0 + (w1 - w0) * i / (n - 1); L.push([pts[i][0] - dy / m * w, pts[i][1] + dx / m * w]); Rr.push([pts[i][0] + dy / m * w, pts[i][1] - dx / m * w]); }
  const path = () => { g.beginPath(); g.moveTo(L[0][0], L[0][1]); for (let i = 1; i < n; i++) g.lineTo(L[i][0], L[i][1]); for (let i = n - 1; i >= 0; i--) g.lineTo(Rr[i][0], Rr[i][1]); g.closePath(); };
  path(); g.lineWidth = D.ow * 2; g.lineJoin = 'round'; g.strokeStyle = D.ink; g.stroke();
  if (D.sil) { g.fillStyle = silCol(base); g.fill(); return; }
  const gr = g.createLinearGradient(pts[0][0], pts[0][1], pts[n - 1][0], pts[n - 1][1]); gr.addColorStop(0, base); gr.addColorStop(1, shade(base, -0.35)); g.fillStyle = gr; g.fill();
}
// une lame (épée, dague, faux) : tranchant clair, reflet, garde
function blade(g, j, len, w, D, col, opt = {}) {
  const a = j.wa, h = j.w2, d = dirv(a), n = [d[1], -d[0]], tip = [h[0] + d[0] * len, h[1] + d[1] * len], base = [h[0] + d[0] * len * 0.12, h[1] + d[1] * len * 0.12];
  if (opt.handle) { part(g, offP(h, a, -len * 0.14), base, 4, 4, opt.handle, D); }
  if (opt.scythe) {  // faux : long manche, lame courbe au bout
    part(g, offP(h, a, -len * 0.2), tip, 5, 5, opt.handle || '#5a3a22', D);
    const bd = n.map(v => v * (opt.flip || 1)), c1 = [tip[0] + bd[0] * 30 - d[0] * 10, tip[1] + bd[1] * 30 - d[1] * 10], c2 = [tip[0] + bd[0] * 70 - d[0] * 60, tip[1] + bd[1] * 70 - d[1] * 60];
    g.beginPath(); g.moveTo(tip[0], tip[1]); g.quadraticCurveTo(c1[0] + d[0] * 30, c1[1] + d[1] * 30, c2[0], c2[1]); g.quadraticCurveTo(c1[0] - d[0] * 4, c1[1] - d[1] * 4, tip[0] - d[0] * 14, tip[1] - d[1] * 14); g.closePath();
    g.lineWidth = D.ow * 2; g.strokeStyle = D.ink; g.stroke();
    if (D.sil) { g.fillStyle = silCol(col); g.fill(); edgeGlow(g, opt.glow || '#e8fbff', () => { g.moveTo(tip[0], tip[1]); g.quadraticCurveTo(c1[0] + d[0] * 30, c1[1] + d[1] * 30, c2[0], c2[1]); }); return; }
    const gr = g.createLinearGradient(tip[0], tip[1], c2[0], c2[1]); gr.addColorStop(0, shade(col, 0.5)); gr.addColorStop(1, col); g.fillStyle = gr; g.fill();
    return;
  }
  if (opt.anchor && D.sil) {
    const an = Math.atan2(d[1], d[0]), top = [h[0] - d[0] * len * 0.12, h[1] - d[1] * len * 0.12];
    // l'épée-ancre de Morgane : une large lame (comme la grande épée de Cloud) qui finit en couronne d'ancre
    const bw0 = 11, bw1 = 9, b0 = [h[0] + d[0] * len * 0.14, h[1] + d[1] * len * 0.14], b1 = [tip[0] - d[0] * 6, tip[1] - d[1] * 6];
    g.fillStyle = SIL.dark; capsule(g, top, b0, 5, 5); g.fill();
    g.beginPath(); g.moveTo(b0[0] + n[0] * bw0, b0[1] + n[1] * bw0); g.lineTo(b1[0] + n[0] * bw1, b1[1] + n[1] * bw1); g.lineTo(b1[0] - n[0] * bw1, b1[1] - n[1] * bw1); g.lineTo(b0[0] - n[0] * bw0, b0[1] - n[1] * bw0); g.closePath(); g.fill();
    edgeGlow(g, opt.glow || '#bfe8ff', () => { g.moveTo(b0[0] + n[0] * bw0, b0[1] + n[1] * bw0); g.lineTo(b1[0] + n[0] * bw1, b1[1] + n[1] * bw1); }, 1.4);
    g.lineWidth = 5; g.strokeStyle = SIL.dark; g.beginPath(); g.arc(top[0] - d[0] * 9, top[1] - d[1] * 9, 9, 0, 7); g.stroke();  // l'anneau
    capsule(g, [h[0] + d[0] * len * 0.14 + n[0] * 22, h[1] + d[1] * len * 0.14 + n[1] * 22], [h[0] + d[0] * len * 0.14 - n[0] * 22, h[1] + d[1] * len * 0.14 - n[1] * 22], 4.5, 4.5); g.fill();  // la barre
    const cc = [tip[0] - d[0] * 30, tip[1] - d[1] * 30], R0 = 30;
    g.lineCap = 'round'; g.lineWidth = 11; g.beginPath(); g.arc(cc[0], cc[1], R0, an - 1.35, an + 1.35); g.stroke();
    for (const s of [-1, 1]) {  // les pointes (pattes) au bout des bras
      const e = an + 1.35 * s, q = [cc[0] + Math.cos(e) * R0, cc[1] + Math.sin(e) * R0], back = [-d[0], -d[1]], side = [Math.cos(e), Math.sin(e)];
      g.beginPath(); g.moveTo(q[0] + back[0] * 22 + side[0] * 4, q[1] + back[1] * 22 + side[1] * 4); g.lineTo(q[0] + side[0] * 13, q[1] + side[1] * 13); g.lineTo(q[0] - side[0] * 9 - back[0] * 4, q[1] - side[1] * 9 - back[1] * 4); g.closePath(); g.fill();
    }
    g.beginPath(); g.moveTo(tip[0] + d[0] * 14, tip[1] + d[1] * 14); g.lineTo(tip[0] + n[0] * 9, tip[1] + n[1] * 9); g.lineTo(tip[0] - n[0] * 9, tip[1] - n[1] * 9); g.closePath(); g.fill();  // la pointe du bas
    edgeGlow(g, opt.glow || '#bfe8ff', () => { g.arc(cc[0], cc[1], R0 + 4, an - 1.2, an + 1.2); }, 1.8);
    return;
  }
  if (opt.anchor) {  // ancre : tige, anneau, pattes
    part(g, offP(h, a, -len * 0.1), tip, 6, 6, col, D);
    const cr = [tip[0] - d[0] * 10, tip[1] - d[1] * 10];
    g.lineWidth = 9 + D.ow * 2; g.strokeStyle = D.ink; g.beginPath(); g.arc(cr[0], cr[1], 30, a > 0 ? 0 : 0, Math.PI * 2); g.stroke();
    const an = Math.atan2(d[1], d[0]);
    g.lineCap = 'round'; g.strokeStyle = D.ink; g.lineWidth = 12 + D.ow * 2; g.beginPath(); g.arc(tip[0] - d[0] * 22, tip[1] - d[1] * 22, 34, an - 1.4, an + 1.4); g.stroke();
    g.strokeStyle = fc(D, col); g.lineWidth = 12; g.beginPath(); g.arc(tip[0] - d[0] * 22, tip[1] - d[1] * 22, 34, an - 1.4, an + 1.4); g.stroke();
    for (const s of [-1, 1]) { const q = [tip[0] - d[0] * 22 + Math.cos(an + 1.4 * s) * 34, tip[1] - d[1] * 22 + Math.sin(an + 1.4 * s) * 34]; blob(g, q[0], q[1], 8, shade(col, 0.1), D); }
    blob(g, h[0] - d[0] * len * 0.12, h[1] - d[1] * len * 0.12, 9, opt.ring || '#c9a24a', D); return;
  }
  if (opt.staff) {  // le sceptre : hampe fine qui s'affine, bague sous la tête, anneau ouvert vers le haut autour d'un orbe, deux ailettes
    const butt = offP(h, a, -len * 0.3), cc = [tip[0] - d[0] * 12, tip[1] - d[1] * 12], neck = [tip[0] - d[0] * 25, tip[1] - d[1] * 25], an = Math.atan2(d[1], d[0]);
    part(g, butt, neck, 2.4, 2.9, opt.shaft || '#3a2a5a', D);
    blob(g, butt[0], butt[1], 3, col, D, 0.4);  // le talon doré
    part(g, offP(neck, a, -5), offP(neck, a, 2), 4.2, 4.2, col, D);  // la bague
    for (const s of [-1, 1]) {  // les ailettes, recourbées vers l'arrière
      const q = [neck[0] + n[0] * s * 3, neck[1] + n[1] * s * 3];
      g.beginPath(); g.moveTo(q[0], q[1]); g.quadraticCurveTo(q[0] + n[0] * s * 16 - d[0] * 2, q[1] + n[1] * s * 16 - d[1] * 2, q[0] + n[0] * s * 13 - d[0] * 12, q[1] + n[1] * s * 13 - d[1] * 12);
      g.quadraticCurveTo(q[0] + n[0] * s * 7 - d[0] * 3, q[1] + n[1] * s * 7 - d[1] * 3, q[0] - d[0] * 2, q[1] - d[1] * 2); g.closePath();
      g.lineWidth = D.ow * 2; g.strokeStyle = D.ink; g.stroke(); g.fillStyle = fc(D, col); g.fill(); }
    g.lineCap = 'round'; g.beginPath(); g.arc(cc[0], cc[1], 11, an + 0.75, an + Math.PI * 2 - 0.75); g.strokeStyle = D.ink; g.lineWidth = 5 + D.ow * 2; g.stroke(); g.strokeStyle = fc(D, col); g.lineWidth = 5; g.stroke();
    g.save(); g.globalCompositeOperation = 'lighter'; const gr = g.createRadialGradient(cc[0], cc[1], 1, cc[0], cc[1], 22); gr.addColorStop(0, opt.glow + 'cc'); gr.addColorStop(1, opt.glow + '00'); g.fillStyle = gr; g.beginPath(); g.arc(cc[0], cc[1], 22, 0, 7); g.fill(); g.restore();
    g.beginPath(); g.arc(cc[0], cc[1], 4.8, 0, 7); g.fillStyle = opt.gem || '#ffe27a'; g.fill(); g.fillStyle = '#ffffff'; g.beginPath(); g.arc(cc[0] - 1.4, cc[1] - 1.4, 1.6, 0, 7); g.fill(); return;
  }
  // une épée
  g.beginPath(); g.moveTo(base[0] + n[0] * w, base[1] + n[1] * w); g.lineTo(tip[0] - d[0] * w * 2 + n[0] * w * 0.7, tip[1] - d[1] * w * 2 + n[1] * w * 0.7); g.lineTo(tip[0], tip[1]); g.lineTo(tip[0] - d[0] * w * 2 - n[0] * w * 0.7, tip[1] - d[1] * w * 2 - n[1] * w * 0.7); g.lineTo(base[0] - n[0] * w, base[1] - n[1] * w); g.closePath();
  g.lineWidth = D.ow * 2; g.lineJoin = 'round'; g.strokeStyle = D.ink; g.stroke();
  if (D.sil) {  // lame sombre, tranchant qui brille
    g.fillStyle = silCol(col); g.fill();
    if (opt.guard) { const g1 = [base[0] + n[0] * w * 2.6, base[1] + n[1] * w * 2.6], g2 = [base[0] - n[0] * w * 2.6, base[1] - n[1] * w * 2.6]; part(g, g1, g2, 4.5, 4.5, opt.guard, D); }
    edgeGlow(g, opt.glow || '#e8fbff', () => { g.moveTo(base[0] - n[0] * w * 0.45, base[1] - n[1] * w * 0.45); g.lineTo(tip[0] - d[0] * w * 2 - n[0] * w * 0.35, tip[1] - d[1] * w * 2 - n[1] * w * 0.35); g.lineTo(tip[0], tip[1]); });
    if (opt.gem) blob(g, base[0], base[1], 4, opt.gem, D);
    return;
  }
  const gr = g.createLinearGradient(base[0] + n[0] * w, base[1] + n[1] * w, base[0] - n[0] * w, base[1] - n[1] * w); gr.addColorStop(0, '#ffffff'); gr.addColorStop(0.45, col); gr.addColorStop(0.55, shade(col, -0.25)); gr.addColorStop(1, shade(col, -0.45)); g.fillStyle = gr; g.fill();
  if (opt.glow) { g.save(); g.globalCompositeOperation = 'lighter'; g.strokeStyle = opt.glow; g.globalAlpha = 0.55; g.lineWidth = 3; g.beginPath(); g.moveTo(base[0], base[1]); g.lineTo(tip[0], tip[1]); g.stroke(); g.restore(); }
  if (opt.guard) { const g1 = [base[0] + n[0] * w * 2.6, base[1] + n[1] * w * 2.6], g2 = [base[0] - n[0] * w * 2.6, base[1] - n[1] * w * 2.6]; part(g, g1, g2, 4.5, 4.5, opt.guard, D); blob(g, base[0], base[1], 5.5, opt.gem || opt.guard, D); }
}
// un trait de lumière (tranchant, rune) : halo coloré puis cœur blanc
function edgeGlow(g, col, path, w = 2.2) {
  g.save(); g.globalCompositeOperation = 'lighter'; g.lineCap = 'round'; g.lineJoin = 'round';
  g.beginPath(); path(); g.strokeStyle = col; g.globalAlpha = 0.55; g.lineWidth = w * 3.2; g.stroke();
  g.globalAlpha = 1; g.strokeStyle = mix(col, '#ffffff', 0.7); g.lineWidth = w; g.stroke(); g.restore();
}
function star(g, x, y, r1, r2, col, D, rot = -Math.PI / 2) {
  const pth = () => { g.beginPath(); for (let i = 0; i < 10; i++) { const r = i % 2 ? r2 : r1, a = rot + i * Math.PI / 5; g.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r); } g.closePath(); };
  if (D && D.sil) { g.save(); g.shadowColor = col; g.shadowBlur = r1 * 1.2; pth(); g.fillStyle = mix(col, '#ffffff', 0.35); g.fill(); g.restore(); return; }
  pth(); if (D) { g.lineWidth = D.ow * 2; g.lineJoin = 'round'; g.strokeStyle = D.ink; g.stroke(); }
  const gr = g.createRadialGradient(x - r1 * 0.3, y - r1 * 0.3, 1, x, y, r1); gr.addColorStop(0, '#ffffff'); gr.addColorStop(0.5, col); gr.addColorStop(1, shade(col, -0.3)); g.fillStyle = gr; g.fill();
}
// un œil de profil : blanc, iris, pupille, reflet
function eye(g, x, y, s, iris, D, opt = {}) {
  if (D.sil && opt.glow) {  // créature, machine, magie : une fente qui brille, au cœur blanc, plissée quand il se fâche
    const lid = opt.lid ? 0.55 : 1;
    g.save(); g.globalCompositeOperation = 'lighter'; const gr = g.createRadialGradient(x, y, 0, x, y, s * 2);
    gr.addColorStop(0, iris + 'cc'); gr.addColorStop(0.35, iris + '55'); gr.addColorStop(1, iris + '00'); g.fillStyle = gr; g.beginPath(); g.arc(x, y, s * 2, 0, 7); g.fill(); g.restore();
    const slit = (k, col) => { g.fillStyle = col; g.beginPath(); g.moveTo(x - s * 0.9 * k, y + s * 0.1); g.quadraticCurveTo(x, y - s * 0.75 * lid * k, x + s * 1.05 * k, y - s * 0.3 * k); g.quadraticCurveTo(x + s * 0.1, y + s * 0.45 * lid * k, x - s * 0.9 * k, y + s * 0.1); g.fill(); };
    slit(1, mix(iris, '#ffffff', 0.45)); slit(0.55, '#ffffff');
    return;
  }
  if (D.sil) {  // un être vivant, comme une illustration en contre-jour : un œil petit et net, rien qui brille (pas de golem)
    // une paupière sculptée qui attrape la lumière (fine devant, plus épaisse au milieu, une pointe relevée vers l'arrière),
    // l'iris sombre à peine teinté sous la paupière, et un seul reflet blanc franc. Fâché : la paupière descend vers l'avant.
    const k = opt.lid ? 1 : 0, lit = mix(SIL.det, '#ffffff', 0.22), fy = y - s * (0.3 - k * 0.18);
    const eyeP = () => { g.beginPath(); g.moveTo(x - s * 0.95, y - s * 0.02); g.quadraticCurveTo(x - s * 0.05, y - s * 0.5, x + s * 0.9, fy); g.quadraticCurveTo(x + s * 0.55, y + s * 0.5, x - s * 0.95, y - s * 0.02); g.closePath(); };
    g.save(); eyeP(); g.clip();
    g.fillStyle = mix(iris, SIL.ink, 0.4); g.beginPath(); g.ellipse(x + s * 0.3, y + s * 0.04, s * 0.38, s * 0.5, 0, 0, 7); g.fill();
    g.fillStyle = SIL.ink; g.beginPath(); g.ellipse(x + s * 0.36, y + s * 0.06, s * 0.16, s * 0.3, 0, 0, 7); g.fill();
    g.fillStyle = 'rgba(10,6,16,0.55)'; g.fillRect(x - s, y - s * 0.6, s * 2, s * 0.32); g.restore();  // l'ombre de la paupière sur le haut de l'œil
    g.fillStyle = lit; g.beginPath(); g.moveTo(x - s * 1.25, y - s * 0.3); g.quadraticCurveTo(x - s * 0.15, y - s * 0.78, x + s * 1.0, fy - s * 0.1);
    g.lineTo(x + s * 0.9, fy + s * 0.06); g.quadraticCurveTo(x - s * 0.05, y - s * 0.46, x - s * 0.95, y - s * 0.02); g.closePath(); g.fill();  // la paupière, collée à l'œil
    g.strokeStyle = lit; g.globalAlpha = 0.45; g.lineWidth = Math.max(0.6, s * 0.09); g.beginPath(); g.moveTo(x - s * 0.5, y + s * 0.2); g.quadraticCurveTo(x + s * 0.2, y + s * 0.44, x + s * 0.7, y + s * 0.3); g.stroke(); g.globalAlpha = 1;  // le bas de l'œil, à peine
    const r = Math.max(0.8, s * 0.13); g.fillStyle = '#ffffff'; g.beginPath(); g.arc(x + s * 0.2, y - s * 0.12, r, 0, 7); g.fill();  // le reflet
    return;
  }
  if (opt.glow) { g.save(); g.globalCompositeOperation = 'lighter'; const gr = g.createRadialGradient(x, y, 0, x, y, s * 3); gr.addColorStop(0, iris + 'cc'); gr.addColorStop(1, iris + '00'); g.fillStyle = gr; g.beginPath(); g.arc(x, y, s * 3, 0, 7); g.fill(); g.restore(); g.fillStyle = '#ffffff'; g.beginPath(); g.ellipse(x, y, s * 0.9, s * 0.45, 0, 0, 7); g.fill(); return; }
  g.fillStyle = D.ink; g.beginPath(); g.ellipse(x, y, s * 0.95 + 1.2, s * 1.2 + 1.2, 0, 0, 7); g.fill();
  g.fillStyle = '#fbf8ff'; g.beginPath(); g.ellipse(x, y, s * 0.95, s * 1.2, 0, 0, 7); g.fill();
  g.fillStyle = iris; g.beginPath(); g.ellipse(x + s * 0.25, y + s * 0.1, s * 0.62, s * 0.85, 0, 0, 7); g.fill();
  g.fillStyle = '#0c0814'; g.beginPath(); g.ellipse(x + s * 0.35, y + s * 0.15, s * 0.32, s * 0.48, 0, 0, 7); g.fill();
  g.fillStyle = '#ffffff'; g.beginPath(); g.arc(x + s * 0.08, y - s * 0.35, s * 0.24, 0, 7); g.fill();
  if (opt.lid) { g.strokeStyle = D.ink; g.lineWidth = 2.5; g.beginPath(); g.moveTo(x - s * 1.1, y - s * 1.0 - opt.lid); g.lineTo(x + s * 1.2, y - s * 1.25 + opt.lid * 0.3); g.stroke(); }
}
