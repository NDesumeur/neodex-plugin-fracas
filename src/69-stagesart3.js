// ---------- la forge du volcan, refaite : une caldeira entre deux falaises d'orgues basaltiques, des chutes de lave,
// un volcan qui fume au loin, et une île faite de colonnes de basalte avec une enclume et un brasier ----------
// le décalage d'un plan de parallaxe (le même que parLayer), pour poser des choses animées pile sur ce plan
const parOff = (W, cam, f) => [Math.round((W - Math.ceil(W * 1.3)) / 2 - cam.x * cam.s * f), Math.round(-(cam.y + 200) * cam.s * f * 0.6)];
// une falaise d'orgues : des colonnes serrées dont le haut descend vers vers0 → vers1 ; renvoie le haut de chaque colonne
function basaltCliff(c, h, xa, xb, top0, top1, seed, cw) {
  const tops = [], n = Math.ceil((xb - xa) / cw);
  c.fillStyle = '#241010'; c.beginPath(); c.moveTo(xa, h); for (let i = 0; i <= n; i++) { const k = i / n; c.lineTo(xa + (xb - xa) * k, h * (top0 + (top1 - top0) * k) + h * 0.03); } c.lineTo(xb, h); c.closePath(); c.fill();
  for (let x = xa, i = 0; x < xb; x += cw, i++) {
    const k = (x - xa) / (xb - xa), top = h * (top0 + (top1 - top0) * k) + (hash(seed + i) - 0.5) * h * 0.08, ww = cw * (0.85 + hash(seed + i * 3) * 0.3);
    const sl = (hash(seed + i * 13) - 0.5) * h * 0.04;  // le haut cassé en biais
    c.fillStyle = vgrad(c, top, h, [[0, '#2e1614'], [0.55, '#3a1a14'], [1, '#8a3216']]); c.beginPath(); c.moveTo(x, top + sl); c.lineTo(x + ww + 1, top - sl); c.lineTo(x + ww + 1, h); c.lineTo(x, h); c.fill();
    c.fillStyle = hash(seed + i * 7) < 0.5 ? 'rgba(0,0,0,0.22)' : 'rgba(255,140,90,0.05)'; c.fillRect(x, top, ww * 0.35, h - top);  // une face à l'ombre
    c.strokeStyle = 'rgba(255,150,100,0.22)'; c.lineWidth = 1; c.beginPath(); c.moveTo(x, top + sl); c.lineTo(x + ww, top - sl); c.stroke();  // l'arête éclairée
    c.fillStyle = 'rgba(0,0,0,0.35)'; for (let y = top + h * (0.05 + hash(seed + i * 11) * 0.06); y < h; y += h * (0.07 + hash(seed + i + y) * 0.06)) c.fillRect(x, y, ww, Math.max(1, h * 0.003));  // les cassures
    tops.push([x + ww / 2, top]);
  }
  return tops;
}
// les deux chutes de lave : leur place sur le plan du milieu (en fraction de sa largeur) et le haut de la falaise d'où elles tombent
// la lave sort d'une grotte creusée dans la face de la falaise, sous son sommet (avant : elle partait au-dessus, dans le vide)
const cliffTop = fx => fx < 0.5 ? 0.1 + 0.46 * (fx / 0.36) : 0.54 - 0.46 * ((fx - 0.66) / 0.38);
const FORGE_FALLS = [0.24, 0.79].map(fx => [fx, cliffTop(fx) + 0.08]);
STAGE_ART.forge = {
  back(g, W, H, cam, t) {
    g.drawImage(cached('sky-forge2', W, H, (c, w, h) => {
      c.fillStyle = vgrad(c, 0, h, [[0, '#0a0406'], [0.25, '#230a0c'], [0.5, '#561812'], [0.7, '#a6341a'], [0.86, '#e6642a'], [1, '#ffb060']]); c.fillRect(0, 0, w, h);
      glow(c, w * 0.66, h * 0.36, h * 0.8, 'rgba(255,110,40,0.35)');
      for (let i = 0; i < 8; i++) cloudBank(c, w * (i / 7) + (hash(i + 40) - 0.5) * w * 0.1, h * (0.1 + hash(i + 41) * 0.2), w * 0.32, h * 0.07, 'rgba(26,8,10,0.96)', 'rgba(150,48,28,0.92)', i * 9 + 2);
      for (let i = 0; i < 160; i++) { c.fillStyle = `rgba(200,170,160,${0.08 + hash(i * 3) * 0.2})`; c.fillRect(hash(i * 5) * w, hash(i * 7) * h * 0.6, 1, 1); }  // la cendre qui flotte
    }), 0, 0);
    // au loin : le volcan, ses coulées et son panache
    parLayer(g, W, H, cam, 0.02, 'far-forge2', (c, w, h) => {
      ridge(c, w, h, h * 0.74, h * 0.05, 11, '#4a1814', 5);
      const vx = w * 0.64, top = h * 0.3, base = h * 0.8;
      c.fillStyle = vgrad(c, top, base, [[0, '#3a1410'], [1, '#521c14']]); c.beginPath(); c.moveTo(vx - h * 0.85, base); c.lineTo(vx - h * 0.3, h * 0.52); c.lineTo(vx - h * 0.12, top + h * 0.03); c.lineTo(vx - h * 0.06, top); c.lineTo(vx - h * 0.02, top + h * 0.015); c.lineTo(vx + h * 0.03, top - h * 0.005); c.lineTo(vx + h * 0.09, top + h * 0.02);
      c.lineTo(vx + h * 0.22, h * 0.44); c.lineTo(vx + h * 0.32, h * 0.47); c.lineTo(vx + h * 0.9, base); c.closePath(); c.fill();
      c.fillStyle = 'rgba(255,120,60,0.08)'; c.beginPath(); c.moveTo(vx - h * 0.06, top); c.lineTo(vx - h * 0.85, base); c.lineTo(vx - h * 0.4, base); c.closePath(); c.fill();  // le flanc éclairé par le cratère
      c.strokeStyle = '#2a0e0c'; c.lineWidth = Math.max(1, h * 0.004); c.beginPath(); for (let i = 0; i < 9; i++) { const a = -0.9 + i * 0.22, x0 = vx + Math.sin(a) * h * 0.1, y0 = top + h * 0.06; c.moveTo(x0, y0); c.lineTo(x0 + Math.sin(a) * h * 0.5, y0 + h * (0.35 + hash(i) * 0.1)); } c.stroke();
      c.save(); c.globalCompositeOperation = 'lighter'; c.lineCap = 'round';
      for (let i = 0; i < 4; i++) { let x = vx + (i - 1.5) * h * 0.035, y = top + h * 0.01; c.beginPath(); c.moveTo(x, y);
        for (let k = 0; k < 8; k++) { const nx = x + ((i - 1.5) * 0.5 + (hash(i * 17 + k) - 0.5)) * h * 0.035, ny = y + h * 0.055; c.lineTo(nx, ny); x = nx; y = ny; }
        c.strokeStyle = 'rgba(255,150,50,0.55)'; c.lineWidth = Math.max(1, h * 0.004); c.stroke(); c.strokeStyle = 'rgba(255,90,30,0.18)'; c.lineWidth = h * 0.014; c.stroke(); }
      c.restore();
      glow(c, vx, top, h * 0.12, 'rgba(255,190,90,0.9)');
      for (let k = 0; k < 6; k++) { const y = top - h * 0.03 - k * h * 0.03, x = vx - k * k * h * 0.003, r = h * (0.016 + k * 0.006); c.fillStyle = ['#3a1410', '#42160f', '#4a1a12', '#521e14', '#5a2216', '#622616', '#6a2a18', '#722e1a', '#7a321c'][k]; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); }  // le panache, poussé par le vent
      haze(c, w, h * 0.74, h * 0.06, 'rgba(255,110,50,0.28)');
    });
    // au milieu : les deux falaises d'orgues et leurs chutes de lave, le lac de lave entre elles
    parLayer(g, W, H, cam, 0.05, 'mid-forge2', (c, w, h) => {
      c.fillStyle = vgrad(c, h * 0.78, h, [[0, '#ffb050'], [0.15, '#e85a1e'], [1, '#6a160a']]); c.fillRect(0, h * 0.8, w, h * 0.2);
      glow(c, w * 0.5, h * 0.82, w * 0.5, 'rgba(255,120,40,0.4)');
      basaltCliff(c, h, -h * 0.02, w * 0.36, 0.1, 0.56, 3, h * 0.03); basaltCliff(c, h, w * 0.66, w + h * 0.04, 0.54, 0.08, 9, h * 0.032);
      for (const [fx, fy] of FORGE_FALLS) { const x = w * fx, y = h * fy, fw = h * 0.026;
        // la grotte : une bouche sombre, la lave qui brille au fond et déborde sur la lèvre de pierre
        glow(c, x, y - fw * 0.4, fw * 4, 'rgba(255,120,40,0.45)');
        c.fillStyle = '#140806'; c.beginPath(); c.ellipse(x, y - fw * 0.5, fw * 1.7, fw * 1.25, 0, Math.PI, 0); c.lineTo(x + fw * 1.7, y); c.lineTo(x - fw * 1.7, y); c.fill();
        c.fillStyle = vgrad(c, y - fw * 1.4, y, [[0, '#7a2a10'], [1, '#ffb050']]); c.beginPath(); c.ellipse(x, y - fw * 0.3, fw * 1.2, fw * 0.85, 0, Math.PI, 0); c.lineTo(x + fw * 1.2, y); c.lineTo(x - fw * 1.2, y); c.fill();
        c.fillStyle = '#3a1a12'; c.fillRect(x - fw * 1.9, y, fw * 3.8, fw * 0.45); c.fillStyle = '#ffcf6a'; c.beginPath(); c.moveTo(x - fw * 0.8, y); c.quadraticCurveTo(x, y - fw * 0.25, x + fw * 0.8, y); c.lineTo(x + fw * 0.55, y + fw * 0.45); c.lineTo(x - fw * 0.55, y + fw * 0.45); c.fill();  // la lèvre et la lave qui passe dessus
        c.fillStyle = vgrad(c, y, h * 0.82, [[0, '#ffd27a'], [0.3, '#ff8a2a'], [1, '#d23c14']]); c.fillRect(x - fw / 2, y, fw, h * 0.82 - y);
        c.fillStyle = 'rgba(60,20,14,0.85)'; c.beginPath(); c.ellipse(x, h * 0.81, fw * 1.6, h * 0.012, 0, 0, 7); c.fill(); }
      haze(c, w, h * 0.8, h * 0.04, 'rgba(255,170,90,0.4)');
    });
    // les chutes qui coulent, le cratère qui pulse et crache de temps en temps, la fumée qui monte
    g.save(); g.globalCompositeOperation = 'lighter';
    { const [ox, oy] = parOff(W, cam, 0.05), w = Math.ceil(W * 1.3);
      for (const [fx, fy] of FORGE_FALLS) { const x = ox + w * fx, y = oy + H * fy, fw = H * 0.026, L = H * 0.82 - H * fy;
        for (let k = 0; k < 7; k++) { const yy = y + ((t * 1.1 + k * L / 7) % L); g.fillStyle = 'rgba(255,240,180,0.55)'; g.fillRect(x - fw * 0.35, yy, fw * 0.4, H * 0.018); }
        for (let k = 0; k < 4; k++) { const a = ((t * 0.01 + k / 4) % 1), r = H * (0.015 + a * 0.05); g.fillStyle = `rgba(255,170,120,${0.18 * (1 - a)})`; g.beginPath(); g.arc(x + (hash(k) - 0.5) * fw * 2, oy + H * 0.81 - a * H * 0.12, r, 0, 7); g.fill(); } } }
    { const [ox, oy] = parOff(W, cam, 0.02), w = Math.ceil(W * 1.3), vx = ox + w * 0.64, vy = oy + H * 0.3, e = (t % 1200) / 1200, b = e < 0.12 ? Math.sin(e / 0.12 * Math.PI) : 0;
      glow(g, vx, vy, H * (0.08 + b * 0.25), `rgba(255,170,70,${0.35 + 0.15 * Math.sin(t * 0.05) + b * 0.4})`);
      if (b > 0) for (let i = 0; i < 12; i++) { const k = e / 0.12, vxs = (hash(i * 3) - 0.5) * H * 0.3, vys = H * (0.15 + hash(i * 5) * 0.15); g.fillStyle = 'rgba(255,200,100,0.9)'; g.fillRect(vx + vxs * k, vy - vys * k + H * 0.35 * k * k, 2, 2); } }
    g.restore();
    // tout près : le plafond de la caverne et ses stalactites, et des blocs de roche en bas
    parLayer(g, W, H, cam, 0.1, 'near-forge2', (c, w, h) => {
      c.fillStyle = '#140707';
      const drip = (x, wd, L) => { c.beginPath(); c.moveTo(x - wd, 0); c.lineTo(x - wd * 0.3, L * 0.7); c.lineTo(x, L); c.lineTo(x + wd * 0.25, L * 0.6); c.lineTo(x + wd, 0); c.fill(); };
      c.beginPath(); c.moveTo(0, 0); c.lineTo(w * 0.22, 0); c.quadraticCurveTo(w * 0.1, h * 0.05, 0, h * 0.14); c.fill();
      c.beginPath(); c.moveTo(w, 0); c.lineTo(w * 0.76, 0); c.quadraticCurveTo(w * 0.9, h * 0.06, w, h * 0.17); c.fill();
      for (const [k, wd, L] of [[0.03, 0.03, 0.26], [0.09, 0.018, 0.15], [0.15, 0.012, 0.09], [0.82, 0.014, 0.1], [0.89, 0.022, 0.2], [0.96, 0.03, 0.3]]) drip(w * k, h * wd, h * L);
      c.fillStyle = 'rgba(255,120,50,0.12)'; for (const [k, wd, L] of [[0.03, 0.03, 0.26], [0.96, 0.03, 0.3]]) { c.beginPath(); c.moveTo(w * k, h * L); c.lineTo(w * k + h * wd * 0.25, h * L * 0.6); c.lineTo(w * k + h * wd * 0.1, h * L * 0.62); c.fill(); }  // le dessous éclairé par la lave
    });
    // la mer de lave tout en bas, qui ondule et rougeoie
    const ly = H / 2 + (520 - cam.y) * cam.s;
    if (ly < H) { g.fillStyle = vgrad(g, ly, H, [[0, '#ffe08a'], [0.05, '#ff8a2a'], [0.4, '#c8381a'], [1, '#4a0c06']]); g.beginPath(); g.moveTo(0, H); for (let x = 0; x <= W + 16; x += 16) g.lineTo(x, ly + Math.sin(x * 0.01 + t * 0.05) * 6 * cam.s + Math.sin(x * 0.023 - t * 0.03) * 3 * cam.s); g.lineTo(W, H); g.fill();
      glow(g, W / 2, ly, W * 0.6, 'rgba(255,120,40,0.35)'); }
  },
  // l'île : une grappe de colonnes de basalte, le dessus usé, les colonnes qui pendent dessous à des longueurs différentes
  body(c, st, m) {
    const x1 = m.x1 - 10, x2 = m.x2 + 10, w = x2 - x1, cx = (x1 + x2) / 2, cw = 44;
    for (let x = x1, i = 0; x < x2; x += cw, i++) {
      const k = (x + cw / 2 - cx) / (w / 2), d = 70 + (1 - k * k) * 300 + (hash(i * 3.3) - 0.5) * 110, ww = Math.min(cw, x2 - x);
      const sh = hash(i * 7.1), base = sh < 0.33 ? ['#2c1c20', '#160d10'] : sh < 0.66 ? ['#271a1d', '#130a0d'] : ['#30201f', '#180e0f'];
      c.fillStyle = vgrad(c, 0, d, [[0, base[0]], [1, base[1]]]); c.beginPath(); c.moveTo(x, 0); c.lineTo(x + ww, 0); c.lineTo(x + ww, d - 10); c.lineTo(x + ww / 2, d + 8); c.lineTo(x, d - 10); c.closePath(); c.fill();
      c.fillStyle = 'rgba(255,255,255,0.035)'; c.fillRect(x + ww * 0.62, 20, ww * 0.3, d - 30);  // le pan éclairé de la colonne
      c.fillStyle = 'rgba(0,0,0,0.4)'; c.fillRect(x, 0, 2, d - 8);  // la jointure
      for (let y = 60 + hash(i * 5) * 50; y < d - 30; y += 70 + hash(i + y) * 60) { c.fillRect(x, y, ww, 3); c.fillStyle = 'rgba(255,255,255,0.04)'; c.fillRect(x, y + 3, ww, 2); c.fillStyle = 'rgba(0,0,0,0.4)'; }  // les cassures
    }
    // le dessus : une bande de pierre usée, un peu plus claire, avec des fissures
    c.fillStyle = vgrad(c, 0, 26, [[0, '#4a3438'], [1, '#2c1e22']]); c.fillRect(x1, 0, w, 26);
    c.fillStyle = 'rgba(255,200,170,0.12)'; c.fillRect(x1, 0, w, 3);
    c.strokeStyle = 'rgba(0,0,0,0.45)'; c.lineWidth = 2; c.beginPath(); for (let i = 0; i < 14; i++) { const x = x1 + w * hash(i * 9.7); c.moveTo(x, 2); c.lineTo(x + 6, 12); c.lineTo(x + 2, 24); } c.stroke();
    // derrière les combattants : l'enclume géante sur son socle à gauche, le brasier à droite
    const ax = m.x1 + 150; c.fillStyle = '#1e1416'; c.fillRect(ax - 60, -46, 120, 46);  // le socle
    c.fillStyle = '#2a2224'; c.beginPath(); c.moveTo(ax - 34, -46); c.lineTo(ax + 34, -46); c.lineTo(ax + 24, -70); c.lineTo(ax + 70, -78); c.lineTo(ax + 96, -96); c.lineTo(ax - 80, -96); c.lineTo(ax - 54, -76); c.lineTo(ax - 22, -70); c.closePath(); c.fill();
    c.fillStyle = 'rgba(255,190,150,0.18)'; c.fillRect(ax - 80, -96, 176, 4);  // l'arête de l'enclume
    c.fillStyle = '#1e1416'; c.save(); c.translate(ax + 80, -46); c.rotate(-0.35); c.fillRect(-4, -110, 8, 110); c.fillRect(-22, -128, 44, 26); c.restore();  // le marteau appuyé
    const bx = m.x2 - 170; c.fillStyle = '#1e1416'; c.fillRect(bx - 14, -60, 28, 60); c.fillRect(bx - 34, -8, 68, 8);
    c.beginPath(); c.moveTo(bx - 70, -96); c.lineTo(bx + 70, -96); c.lineTo(bx + 50, -60); c.lineTo(bx - 50, -60); c.closePath(); c.fill();  // la vasque du brasier
    c.fillStyle = 'rgba(255,190,150,0.15)'; c.fillRect(bx - 70, -96, 140, 3);
  },
  // ce qui brille : la lave dans les jointures, le feu du brasier, ses étincelles
  extra(g, st, P, s, t, m) {
    g.save(); g.globalCompositeOperation = 'lighter'; g.lineCap = 'round';
    const x1 = m.x1 - 10, w = m.x2 + 10 - x1, cx = x1 + w / 2;
    for (let i = 2; i < 46; i += 5) { const x = x1 + i * 44; if (x > m.x2) break; const k = (x - cx) / (w / 2), d = 70 + (1 - k * k) * 300, pul = 0.35 + Math.sin(t * 0.04 + i) * 0.2;
      const a = P(x, 34), b = P(x, d * 0.8); g.strokeStyle = `rgba(255,110,40,${pul})`; g.lineWidth = 2 * s; g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(b[0], b[1]); g.stroke(); g.strokeStyle = `rgba(255,90,30,${pul * 0.3})`; g.lineWidth = 7 * s; g.stroke(); }
    const [bx, by] = P(m.x2 - 170, -96);
    glow(g, bx, by - 20 * s, 120 * s, 'rgba(255,130,40,0.45)');
    for (let i = 0; i < 9; i++) { const ph = t * 0.15 + i * 1.7, hh = (40 + Math.sin(ph) * 14 + hash(i) * 20) * s, x = bx + (i - 4) * 13 * s;
      g.fillStyle = i % 3 ? 'rgba(255,140,40,0.75)' : 'rgba(255,220,120,0.85)'; g.beginPath(); g.moveTo(x - 10 * s, by); g.quadraticCurveTo(x - 6 * s, by - hh * 0.6, x + Math.sin(ph * 1.3) * 5 * s, by - hh); g.quadraticCurveTo(x + 6 * s, by - hh * 0.6, x + 10 * s, by); g.fill(); }
    for (let i = 0; i < 10; i++) { const k = ((t * 0.012 + hash(i)) % 1), x = bx + (hash(i * 3) - 0.5) * 120 * s + Math.sin(t * 0.05 + i) * 10 * s, y = by - 30 * s - k * 260 * s; g.fillStyle = `rgba(255,190,90,${1 - k})`; g.fillRect(x, y, 2 * s, 2 * s); }
    const [ax, ay] = P(m.x1 + 150, -96); if (t % 240 < 30) { const k = (t % 240) / 30, gx = ax - 80 * s + k * 176 * s; g.fillStyle = `rgba(255,230,200,${Math.sin(k * Math.PI) * 0.7})`; g.fillRect(gx, ay, 14 * s, 3 * s); }  // un reflet qui court sur l'enclume
    g.restore();
  },
  // les plateformes : un tronçon de colonnes de basalte qui flotte, une fissure de lave dessous
  plat(g, p, l, r, s, t) {
    const ww = r[0] - l[0], n = Math.max(3, Math.round(ww / (40 * s))), cw = ww / n, y = l[1];
    for (let i = 0; i < n; i++) { const x = l[0] + i * cw, d = (22 + hash(i + p.x1 * 0.01) * 26 + (i === 0 || i === n - 1 ? 0 : 14)) * s;
      g.fillStyle = i % 2 ? '#271a1d' : '#2e1e21'; g.beginPath(); g.moveTo(x, y); g.lineTo(x + cw, y); g.lineTo(x + cw, y + d - 6 * s); g.lineTo(x + cw / 2, y + d + 5 * s); g.lineTo(x, y + d - 6 * s); g.closePath(); g.fill();
      g.fillStyle = 'rgba(0,0,0,0.4)'; g.fillRect(x, y, 1.5 * s, d - 4 * s); }
    g.fillStyle = '#4a3438'; g.fillRect(l[0], y, ww, 6 * s);
    g.save(); g.globalCompositeOperation = 'lighter'; const pul = 0.4 + Math.sin(t * 0.05 + p.x1) * 0.2, cx = l[0] + ww * 0.5;
    g.strokeStyle = `rgba(255,120,40,${pul})`; g.lineWidth = 2 * s; g.beginPath(); g.moveTo(cx - ww * 0.2, y + 14 * s); g.lineTo(cx - ww * 0.05, y + 22 * s); g.lineTo(cx + ww * 0.12, y + 16 * s); g.lineTo(cx + ww * 0.22, y + 26 * s); g.stroke();
    const dk = (t + p.x1) % 150; if (dk < 40) { g.fillStyle = 'rgba(255,170,70,0.9)'; g.beginPath(); g.arc(cx + ww * 0.05, y + 40 * s + dk * dk * 0.06 * s, 2.5 * s, 0, 7); g.fill(); }  // une goutte de lave qui tombe
    g.restore();
  },
  // devant : des braises qui montent et de la cendre qui descend
  front(g, W, H, cam, t) {
    g.globalCompositeOperation = 'lighter';
    for (let i = 0; i < 46; i++) { const x = (hash(i) * W + Math.sin(t * 0.02 + i) * 30) % W, y = H - ((hash(i * 3) * H + t * (1 + hash(i) * 2)) % (H * 1.1)), r = 1.2 + hash(i * 7) * 2.2; g.fillStyle = `rgba(255,${120 + hash(i) * 100 | 0},40,${0.4 + hash(i * 5) * 0.5})`; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); }
    g.globalCompositeOperation = 'source-over';
    for (let i = 0; i < 24; i++) { const x = (hash(i * 11) * W + t * 0.4 + Math.sin(t * 0.01 + i) * 40) % W, y = (hash(i * 13) * H + t * (0.5 + hash(i) * 0.6)) % H; g.fillStyle = 'rgba(120,100,100,0.45)'; g.fillRect(x, y, 2, 2); }
  }
};
