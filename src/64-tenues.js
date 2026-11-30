// Les tenues spéciales (couleurs 9 et 10) : toutes les couleurs de la tenue de base repassées dans un thème (or, givre, braise…),
// une teinte sombre sur la silhouette et un accessoire sur la tête. Kael a les siennes, dessinées à part ; NeoMe change la forme de sa coquille (63-12-neome.js).
const THEMES = {
  or: ['#3a2406', '#ffd76a', '#2a1c08'], givre: ['#0e2a44', '#bff4ff', '#0e2030'], braise: ['#3a0a04', '#ff8a3a', '#2a0c08'],
  spectre: ['#1c0a33', '#d9b0ff', '#1a0f2a'], jade: ['#06301e', '#7dffc0', '#0a2418'], sakura: ['#3a0a22', '#ffb8d8', '#2a1020'],
  abysse: ['#04163a', '#5ad8ff', '#081830'], sang: ['#2a0008', '#ff3a4a', '#260810'],
  flamme: ['#061a3a', '#7ad8ff', '#081a30'], cendre: ['#1a1614', '#ffb070', '#1c1614'], solaire: ['#3a1a00', '#ffe24a', '#2c1606'], opale: ['#1a2a3a', '#c8fff0', '#16222c'],
  cosmos: ['#0a0a2a', '#a8b8ff', '#0e0e26'], cuivre: ['#2a1408', '#ffa86a', '#24140c'], menthe: ['#0a2a22', '#a8ffd8', '#0c241e'], tempete: ['#141a2a', '#c8e0ff', '#141a26'],
  lune: ['#181a2a', '#f0f0ff', '#1a1c28'], lanterne: ['#3a0a06', '#ffc070', '#2c0e08'], emeraude: ['#002a14', '#40ff9a', '#062414'], desert: ['#2a1e08', '#ffe0a0', '#261c0c'],
  aurore: ['#2a0a2a', '#ff9af0', '#260c24'], ardoise: ['#1a1e24', '#e0e8f0', '#1c2026'], charbon: ['#140e0a', '#ff7a3a', '#18120e'], orchidee: ['#2a0a30', '#f0a0ff', '#240c28'],
  automne: ['#2a1204', '#ffb040', '#24140a'], mousse: ['#142408', '#b8ff7a', '#16220c'], nuit: ['#06081a', '#8ab0ff', '#0a0c1c'], arlequin: ['#2a0610', '#ff6a9a', '#260a12'],
  velours: ['#1a0612', '#ff7ab0', '#1c0a14'], laiton: ['#2a2008', '#ffd890', '#24200c'], grandfond: ['#00121a', '#40ffe0', '#041418'], radar: ['#0a1a0a', '#7aff7a', '#0c1a0c'],
  course: ['#2a0606', '#ffffff', '#260a0a'], bulle: ['#0a1a2a', '#9af0ff', '#0c1a26'],
};
const TENUES = {
  lyse: [['Kunoichi de jade', 'jade', 'foulard'], ['Lame de sang', 'sang', 'visiere']],
  gorrok: [['Golem de lave', 'braise', 'cornes'], ['Colosse de givre', 'givre', 'couronne']],
  astra: [["Archimage d'or", 'or', 'chapeau'], ['Nébuleuse', 'spectre', 'aureole']],
  volt: [['Prototype doré', 'or', 'visiere'], ['Unité abyssale', 'abysse', 'cornes']],
  brasa: [['Flamme bleue', 'flamme', 'flammebleue', { flame: '#3ab0ff', eye: '#bfeaff' }], ['Esprit des cendres', 'cendre', 'braises']],
  morgane: [['Corsaire de corail', 'sakura', 'plumet'], ['Vaisseau fantôme', 'spectre', 'foulard']],
  nyx: [['Wyverne solaire', 'solaire', 'crinflamme'], ["Dragonne d'opale", 'opale', 'cristaux']],
  pip: [['As du ciel doré', 'or', 'plumet'], ['Pilote de nuit', 'abysse', 'foulard']],
  sable: [['Chasseuse stellaire', 'cosmos', 'bulle'], ['Desperada', 'cuivre', 'stetson']],
  bastion: [['Temple de mousse', 'menthe', 'pagode'], ['Carapace glaciaire', 'givre', 'cornes']],
  fenra: [['Runes de braise', 'braise', 'cornes'], ['Valkyrie', 'tempete', 'ailes']],
  zephine: [['Danseuse lunaire', 'lune', 'croissant'], ['Fête des lanternes', 'lanterne', 'lanternes']],
  ophis: [['Gorgone', 'emeraude', 'serpents'], ['Pharaonne', 'desert', 'nemes']],
  mastoc: [['Luchador solaire', 'aurore', 'soleil'], ['Sumo des montagnes', 'ardoise', 'chignon']],
  rouage: [['Locomotive', 'charbon', 'cheminee'], ['Vapeur glacée', 'givre', 'visiere']],
  kiri: [['Mante orchidée', 'orchidee', 'corolle'], ['Mante feuille morte', 'automne', 'feuilles']],
  ysolde: [['Druidesse des cerfs', 'mousse', 'bois'], ['Archère des étoiles', 'nuit', 'constellation']],
  ombrelierre: [['Arlequin', 'arlequin', 'bouffon'], ['Maître de cirque', 'velours', 'hautdeforme']],
  octave: [['Scaphandrier', 'laiton', 'scaphandre'], ['Pieuvre des grands fonds', 'grandfond', 'leurre']],
  mira: [['Pilote radar', 'radar', 'radar'], ['Mécha de course', 'course', 'aileron']],
  neome: [['NeoMe étoilé', 'cosmos', null, { shell: 'etoile' }], ['NeoMe bulle', 'bulle', null, { shell: 'cercle' }]],
};
// une couleur repassée dans le thème : sa clarté choisit entre le sombre et le clair du thème
const themeCol = (v, T) => { const n = parseInt(v.slice(1), 16), l = ((n >> 16) * 0.3 + ((n >> 8) & 255) * 0.59 + (n & 255) * 0.11) / 255; return mix(T[0], T[1], Math.pow(l, 0.8)); };
// les accessoires, dans le repère de la tête (x vers l'avant, y vers le bas, h = rayon de la tête)
const TACC = {
  couronne(g, h, c) { const p = [[-0.75, -0.8], [-0.8, -1.55], [-0.45, -1.15], [-0.15, -1.7], [0.15, -1.15], [0.45, -1.6], [0.7, -1.1], [0.75, -0.8]].map(([x, y]) => [x * h, y * h]);
    g.beginPath(); p.forEach((q, i) => i ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1])); g.closePath(); g.fillStyle = SIL.dark; g.fill(); glowLine(g, c.main, p.concat([p[0]]), 1.2);
    for (const x of [-0.8, -0.15, 0.45]) glow(g, x * h, (x === -0.15 ? -1.7 : -1.58) * h, 5, c.main); },
  cornes(g, h, c) { for (const [b, s] of [[-0.2, 1], [0.35, 0.85]]) { g.beginPath(); g.moveTo((b - 0.18) * h, -0.85 * h); g.quadraticCurveTo((b - 0.9 * s) * h, -1.5 * h, (b - 1.15 * s) * h, -1.95 * h * s);
    g.quadraticCurveTo((b - 0.55 * s) * h, -1.35 * h, (b + 0.18) * h, -0.8 * h); g.closePath(); g.fillStyle = SIL.dark; g.fill(); glowLine(g, c.main, [[(b - 0.6 * s) * h, -1.38 * h], [(b - 1.1 * s) * h, -1.9 * h * s]], 1); } },
  aureole(g, h, c, t) { g.save(); g.translate(-0.1 * h, -1.55 * h + Math.sin(t * 0.06) * 2); g.scale(1, 0.32);
    edgeGlow(g, c.main, () => g.arc(0, 0, h * 0.85, 0, 7), 2); g.restore(); },
  chapeau(g, h, c) { g.beginPath(); g.moveTo(-1.6 * h, -0.75 * h); g.quadraticCurveTo(0, -1.05 * h, 1.6 * h, -0.75 * h); g.quadraticCurveTo(0.5 * h, -0.95 * h, 0.55 * h, -1.1 * h);
    g.quadraticCurveTo(-0.1 * h, -2.2 * h, -1.2 * h, -2.6 * h); g.quadraticCurveTo(-0.6 * h, -1.9 * h, -0.6 * h, -1.1 * h); g.quadraticCurveTo(-1.1 * h, -0.9 * h, -1.6 * h, -0.75 * h); g.fillStyle = SIL.dark; g.fill();
    glowLine(g, c.main, [[-0.62 * h, -1.12 * h], [0.55 * h, -1.12 * h]], 1.4); glow(g, -1.2 * h, -2.6 * h, 6, c.main); },
  visiere(g, h, c) { glowLine(g, c.main, [[-0.1 * h, -0.28 * h], [0.6 * h, -0.3 * h], [1.08 * h, -0.12 * h]], 2.6); },
  foulard(g, h, c, t) { for (const [k, a] of [[0, 0], [1, 1.7]]) { const pts = []; for (let i = 0; i <= 6; i++) pts.push([(-0.9 - i * 0.42) * h, (-0.35 + k * 0.25 + i * 0.12 + Math.sin(t * 0.12 + i * 0.9 + a) * 0.16 * i / 6) * h]);
    g.fillStyle = SIL.dark; strip(g, pts, h * (0.2 - k * 0.04), 0.5, 0.7); glowLine(g, c.main, pts.slice(1), 0.9); }
    glowLine(g, c.main, [[-0.95 * h, -0.45 * h], [0.98 * h, -0.45 * h]], 1.6); },
  plumet(g, h, c, t) { for (let i = 0; i < 3; i++) { const a = -2.2 + i * 0.32 + Math.sin(t * 0.08 + i) * 0.05, L = h * (1.5 - i * 0.2), b = [-0.1 * h, -0.95 * h], e = [b[0] + Math.cos(a) * L, b[1] + Math.sin(a) * L];
    g.beginPath(); g.moveTo(b[0], b[1]); g.quadraticCurveTo((b[0] + e[0]) / 2 + 6, (b[1] + e[1]) / 2 - 4, e[0], e[1]); g.quadraticCurveTo((b[0] + e[0]) / 2 - 3, (b[1] + e[1]) / 2 + 5, b[0] + 4, b[1]); g.fillStyle = SIL.dark; g.fill();
    if (!i) glowLine(g, c.main, [b, e], 1); } },
  // ---- les tenues de chacun, toutes différentes ----
  flammebleue(g, h, c, t) {  // une haute flamme bleue qui danse sur la tête, comme une crête ; ses poings brûlent déjà de la couleur de la tenue
    g.save(); g.globalCompositeOperation = 'lighter';
    for (let i = 0; i < 6; i++) { const bx = (-0.75 + i * 0.28) * h, f = Math.sin(t * 0.31 + i * 1.7) * 0.5 + Math.sin(t * 0.17 + i) * 0.5, H = (2.6 - Math.abs(i - 2.3) * 0.45 + f * 0.4) * h, sw = Math.sin(t * 0.13 + i * 0.9) * 0.3 * h - 0.25 * h;
      const gr = g.createLinearGradient(0, -0.75 * h, 0, -0.75 * h - H); gr.addColorStop(0, '#ffffff'); gr.addColorStop(0.3, c.main); gr.addColorStop(1, 'rgba(40,120,255,0)'); g.fillStyle = gr;
      g.beginPath(); g.moveTo(bx - 0.2 * h, -0.7 * h); g.quadraticCurveTo(bx - 0.3 * h + sw * 0.3, -0.75 * h - H * 0.55, bx + sw, -0.75 * h - H); g.quadraticCurveTo(bx + 0.25 * h + sw * 0.4, -0.75 * h - H * 0.45, bx + 0.2 * h, -0.7 * h); g.closePath(); g.fill(); }
    g.restore();
    for (let i = 0; i < 4; i++) { const k = ((t * 0.02 + i / 4) % 1); glow(g, (Math.sin(i * 2.3 + t * 0.05) * 0.6 - k * 0.6) * h, (-2.2 - k * 2.2) * h, 0.22 * h * (1 - k), '#bfeaff', 1 - k); } },
  braises(g, h, c, t) { for (let i = 0; i < 3; i++) { const a = t * 0.05 + i * 2.1, x = Math.cos(a) * 1.7 * h, y = (-0.5 + Math.sin(a * 1.3) * 0.5) * h;
    glow(g, x, y, 0.75 * h, c.main, 0.9); glow(g, x, y, 0.25 * h, '#ffffff', 0.8); for (let k = 1; k < 4; k++) glow(g, x - Math.cos(a) * k * 6, y + k * 5, (0.35 - k * 0.07) * h, c.main, 0.4); } },
  crinflamme(g, h, c, t) { for (let i = 0; i < 6; i++) { const a = -1.7 - i * 0.32, b = [Math.cos(a) * 0.9 * h, Math.sin(a) * 0.9 * h], L = (1.3 - Math.abs(i - 1.5) * 0.15) * h, sw = Math.sin(t * 0.2 + i) * 0.25,
    e = [b[0] + Math.cos(a - 0.5 + sw) * L, b[1] + Math.sin(a - 0.5 + sw) * L], n = [-Math.sin(a) * 0.22 * h, Math.cos(a) * 0.22 * h];
    g.beginPath(); g.moveTo(b[0] - n[0], b[1] - n[1]); g.quadraticCurveTo((b[0] + e[0]) / 2 + n[0] * 1.6, (b[1] + e[1]) / 2 + n[1] * 1.6, e[0], e[1]); g.quadraticCurveTo((b[0] + e[0]) / 2 - n[0] * 0.4, (b[1] + e[1]) / 2 - n[1] * 0.4, b[0] + n[0], b[1] + n[1]); g.closePath(); g.fillStyle = SIL.dark; g.fill();
    glowLine(g, c.main, [b, e], 1.1); } },
  cristaux(g, h, c) { for (const [x, a, L, w] of [[-0.55, -0.5, 1.5, 0.28], [-0.1, -0.15, 1.9, 0.32], [0.35, 0.2, 1.3, 0.24], [-0.95, -0.85, 1.1, 0.22]]) {
    g.save(); g.translate(x * h, -0.75 * h); g.rotate(a); const p = [[-w, 0], [-w, -L * 0.7], [0, -L], [w, -L * 0.7], [w, 0]].map(([u, v]) => [u * h, v * h]);
    g.beginPath(); p.forEach((q, i) => i ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1])); g.closePath(); g.fillStyle = SIL.dark; g.fill(); glowLine(g, c.main, [p[1], p[2], p[3]], 1.1); glowLine(g, c.main, [[0, -0.1 * h], [0, -L * 0.85 * h]], 0.7); g.restore(); } },
  bulle(g, h, c) { g.save(); g.fillStyle = 'rgba(160,190,255,0.10)'; g.beginPath(); g.arc(0.05 * h, -0.05 * h, 1.5 * h, 0, 7); g.fill(); g.restore();
    edgeGlow(g, c.main, () => g.arc(0.05 * h, -0.05 * h, 1.5 * h, 0, 7), 1.4); edgeGlow(g, '#ffffff', () => g.arc(0.05 * h, -0.05 * h, 1.2 * h, -2.4, -1.6), 1.6);
    g.fillStyle = SIL.dark; g.beginPath(); g.ellipse(0, 1.35 * h, 1.1 * h, 0.3 * h, 0, 0, 7); g.fill(); glowLine(g, c.main, [[-1.0 * h, 1.35 * h], [1.0 * h, 1.35 * h]], 1); },
  stetson(g, h, c) { g.beginPath(); g.moveTo(-2.0 * h, -1.05 * h); g.quadraticCurveTo(-1.6 * h, -0.6 * h, 0, -0.68 * h); g.quadraticCurveTo(1.6 * h, -0.6 * h, 2.0 * h, -1.05 * h); g.quadraticCurveTo(1.4 * h, -0.8 * h, 0, -0.86 * h); g.quadraticCurveTo(-1.4 * h, -0.8 * h, -2.0 * h, -1.05 * h); g.fillStyle = SIL.dark; g.fill();
    g.beginPath(); g.moveTo(-0.8 * h, -0.8 * h); g.lineTo(-0.72 * h, -1.65 * h); g.quadraticCurveTo(0, -1.35 * h, 0.72 * h, -1.65 * h); g.lineTo(0.8 * h, -0.8 * h); g.closePath(); g.fill();
    glowLine(g, c.main, [[-0.78 * h, -0.98 * h], [0.78 * h, -0.98 * h]], 1.4); glowLine(g, c.main, [[-2.0 * h, -1.05 * h], [-1.4 * h, -0.8 * h]], 0.8); },
  pagode(g, h, c) { const roof = (y, w, d) => { g.beginPath(); g.moveTo(-w * h, (y + 0.05) * h); g.quadraticCurveTo(-w * 0.5 * h, (y + 0.1) * h, -w * 0.35 * h, (y - d) * h); g.lineTo(w * 0.35 * h, (y - d) * h); g.quadraticCurveTo(w * 0.5 * h, (y + 0.1) * h, w * h, (y + 0.05) * h); g.quadraticCurveTo(0, (y + 0.15) * h, -w * h, (y + 0.05) * h); g.fillStyle = SIL.dark; g.fill(); glowLine(g, c.main, [[-w * h, (y + 0.05) * h], [-w * 0.5 * h, (y + 0.1) * h], [w * 0.5 * h, (y + 0.1) * h], [w * h, (y + 0.05) * h]], 1); };
    g.fillStyle = SIL.dark; g.fillRect(-0.35 * h, -1.45 * h, 0.7 * h, 0.6 * h); roof(-0.85, 1.7, 0.35); roof(-1.45, 1.1, 0.3); g.fillStyle = SIL.dark; g.fillRect(-0.06 * h, -2.3 * h, 0.12 * h, 0.6 * h); glow(g, 0, -2.3 * h, 0.3 * h, c.main); },
  ailes(g, h, c, t) { g.beginPath(); g.ellipse(0, -0.35 * h, 1.08 * h, 0.85 * h, 0, Math.PI, 0); g.fillStyle = SIL.dark; g.fill(); glowLine(g, c.main, [[-1.0 * h, -0.4 * h], [1.0 * h, -0.4 * h]], 1.2);
    for (const [x, s] of [[-0.35, 1], [0.35, 0.75]]) { const f = Math.sin(t * 0.1) * 0.05; g.beginPath(); g.moveTo(x * h, -0.7 * h);
      for (let i = 0; i <= 3; i++) { const k = i / 3; g.quadraticCurveTo((x - (0.4 + k * 1.1) * s) * h, (-1.3 - k * 0.5 - f) * h * s, (x - (0.6 + k * 1.2) * s) * h, (-1.0 - k * 0.7 - f) * h * s); }
      g.quadraticCurveTo((x - 0.6 * s) * h, -0.9 * h, x * h, -0.5 * h); g.fillStyle = SIL.dark; g.fill(); glowLine(g, c.main, [[x * h, -0.72 * h], [(x - 1.8 * s) * h, (-1.7 - f) * h * s]], 0.9); } },
  croissant(g, h, c) { const cx = -0.7 * h, cy = -1.0 * h, R = 0.95 * h; g.beginPath(); g.arc(cx, cy, R, 0, 7); g.moveTo(cx + 0.18 * h + 0.76 * h, cy - 0.08 * h); g.arc(cx + 0.18 * h, cy - 0.08 * h, 0.76 * h, 0, 7, true); g.fillStyle = SIL.dark; g.fill('evenodd');
    edgeGlow(g, c.main, () => g.arc(cx, cy, R, 1.2, 5.2), 1.3); glow(g, cx - 0.6 * h, cy, 0.6 * h, c.main, 0.5); },
  lanternes(g, h, c, t) { for (const [bx, by, s] of [[-0.6, -0.95, 1], [0.25, -1.05, 0.8]]) { g.fillStyle = SIL.dark; g.beginPath(); g.arc(bx * h, by * h, 0.36 * h * s, 0, 7); g.fill();
    const sw = Math.sin(t * 0.07 + bx * 3) * 0.25, lx = (bx - 0.5 - sw) * h, ly = (by + 0.9) * h; g.strokeStyle = SIL.det; g.lineWidth = 1; g.beginPath(); g.moveTo(bx * h, by * h); g.lineTo(lx, ly - 0.4 * h * s); g.stroke();
    glow(g, lx, ly, 0.9 * h * s, c.main, 0.7); g.fillStyle = SIL.dark; g.beginPath(); g.ellipse(lx, ly, 0.32 * h * s, 0.42 * h * s, 0, 0, 7); g.fill(); edgeGlow(g, c.main, () => g.ellipse(lx, ly, 0.32 * h * s, 0.42 * h * s, 0, 0, 7), 1);
    glowLine(g, c.main, [[lx, ly - 0.38 * h * s], [lx, ly + 0.38 * h * s]], 0.7); } },
  serpents(g, h, c, t) { for (let i = 0; i < 5; i++) { const a = -1.4 - i * 0.42, b = [Math.cos(a) * 0.85 * h, Math.sin(a) * 0.85 * h], pts = [];
    for (let k = 0; k <= 6; k++) { const d = k / 6 * 1.3 * h, w = Math.sin(t * 0.15 + i + k * 1.2) * 0.18 * h * k / 6; pts.push([b[0] + Math.cos(a) * d - Math.sin(a) * w, b[1] + Math.sin(a) * d + Math.cos(a) * w]); }
    strip(g, pts, 0.14 * h, 0.08 * h); const e = pts[6]; g.fillStyle = SIL.dark; g.beginPath(); g.ellipse(e[0], e[1], 0.2 * h, 0.13 * h, a, 0, 7); g.fill(); glow(g, e[0] + Math.cos(a) * 0.08 * h, e[1] + Math.sin(a) * 0.08 * h, 0.12 * h, c.main); } },
  nemes(g, h, c) { const P = [[-0.1, -1.08], [0.75, -0.95], [0.95, -0.4], [0.55, -0.4], [0.3, 0.5], [-0.2, 1.6], [-1.5, 1.5], [-1.2, -0.4]].map(([x, y]) => [x * h, y * h]);
    g.beginPath(); P.forEach((q, i) => i ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1])); g.closePath(); g.fillStyle = SIL.dark; g.fill();
    for (let i = 0; i < 5; i++) { const y = (-0.6 + i * 0.45) * h; glowLine(g, c.main, [[-1.25 * h + i * 0.02 * h, y], [(0.4 - i * 0.12) * h, y]], 0.8); }
    g.beginPath(); g.moveTo(0.7 * h, -0.95 * h); g.quadraticCurveTo(0.95 * h, -1.45 * h, 0.75 * h, -1.5 * h); g.quadraticCurveTo(0.55 * h, -1.3 * h, 0.6 * h, -0.95 * h); g.fillStyle = SIL.dark; g.fill(); glow(g, 0.8 * h, -1.42 * h, 0.2 * h, c.main); },
  soleil(g, h, c, t) { g.save(); g.rotate(t * 0.004); for (let i = 0; i < 14; i++) { const a = i / 14 * 7, L = (i % 2 ? 1.5 : 1.85) * h, w = 0.14;
    g.beginPath(); g.moveTo(Math.cos(a - w) * 1.05 * h, Math.sin(a - w) * 1.05 * h); g.lineTo(Math.cos(a) * L, Math.sin(a) * L); g.lineTo(Math.cos(a + w) * 1.05 * h, Math.sin(a + w) * 1.05 * h); g.closePath(); g.fillStyle = SIL.dark; g.fill();
    if (i % 2 === 0) glowLine(g, c.main, [[Math.cos(a) * 1.15 * h, Math.sin(a) * 1.15 * h], [Math.cos(a) * L * 0.95, Math.sin(a) * L * 0.95]], 0.8); } g.restore();
    edgeGlow(g, c.main, () => g.arc(0, 0, 1.05 * h, 0, 7), 1); },
  chignon(g, h, c) { g.fillStyle = SIL.dark; g.beginPath(); g.ellipse(0.15 * h, -1.12 * h, 0.55 * h, 0.2 * h, -0.15, 0, 7); g.fill(); g.beginPath(); g.ellipse(-0.25 * h, -1.0 * h, 0.22 * h, 0.2 * h, 0, 0, 7); g.fill();
    glowLine(g, c.main, [[-0.1 * h, -1.25 * h], [-0.12 * h, -0.95 * h]], 1.2);
    const pts = []; for (let i = 0; i <= 10; i++) { const a = Math.PI * (0.05 + i * 0.09); pts.push([Math.cos(a) * 1.15 * h, 1.05 * h + Math.sin(a) * 0.3 * h]); }
    g.lineCap = 'round'; g.strokeStyle = SIL.dark; g.lineWidth = 0.32 * h; g.beginPath(); pts.forEach((q, i) => i ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1])); g.stroke();
    glowLine(g, c.main, pts.map((q, i) => [q[0], q[1] + (i % 2 ? -0.1 : 0.1) * h]), 0.8); },
  cheminee(g, h, c, t) { g.beginPath(); g.moveTo(-0.3 * h, -0.85 * h); g.lineTo(-0.38 * h, -1.7 * h); g.lineTo(-0.55 * h, -1.95 * h); g.lineTo(0.45 * h, -1.95 * h); g.lineTo(0.28 * h, -1.7 * h); g.lineTo(0.3 * h, -0.85 * h); g.closePath(); g.fillStyle = SIL.dark; g.fill();
    glowLine(g, c.main, [[-0.55 * h, -1.95 * h], [0.45 * h, -1.95 * h]], 1.3); glowLine(g, c.main, [[-0.33 * h, -1.4 * h], [0.29 * h, -1.4 * h]], 0.8);
    for (let i = 0; i < 5; i++) { const k = ((t * 0.012 + i / 5) % 1); g.fillStyle = `rgba(40,34,44,${0.7 * (1 - k)})`; g.beginPath(); g.arc((-0.05 - k * 1.6) * h, (-2.1 - k * 1.3) * h, (0.25 + k * 0.6) * h, 0, 7); g.fill(); } },
  corolle(g, h, c, t) { for (let i = 0; i < 9; i++) { const a = i / 9 * 7 + Math.sin(t * 0.03) * 0.05; g.save(); g.rotate(a); g.beginPath(); g.ellipse(1.45 * h, 0, 0.6 * h, 0.28 * h, 0, 0, 7); g.fillStyle = SIL.dark; g.fill();
    if (i % 3 === 0) edgeGlow(g, c.main, () => g.ellipse(1.45 * h, 0, 0.6 * h, 0.28 * h, 0, 0, 7), 0.8); else glowLine(g, c.main, [[1.0 * h, 0], [1.85 * h, 0]], 0.6); g.restore(); } },
  feuilles(g, h, c, t) { for (const [x, y, a, s] of [[-0.9, -0.9, -2.2, 1], [-0.2, -1.15, -1.4, 0.85], [-1.25, -0.1, -2.8, 0.9], [0.5, -0.95, -0.9, 0.7], [-1.0, 0.7, 2.6, 0.8]]) {
    g.save(); g.translate(x * h, y * h); g.rotate(a + Math.sin(t * 0.05 + x) * 0.08); const L = 0.9 * h * s; g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(L * 0.5, -L * 0.42, L, 0); g.quadraticCurveTo(L * 0.5, L * 0.42, 0, 0); g.fillStyle = SIL.dark; g.fill();
    glowLine(g, c.main, [[0, 0], [L * 0.95, 0]], 0.8); for (const k of [0.35, 0.6]) glowLine(g, c.main, [[L * k, 0], [L * (k + 0.15), -L * 0.18]], 0.5); g.restore(); } },
  bois(g, h, c) { const beam = (x0, s) => { const P = k => [(x0 - k * 1.1 * s) * h, (-0.85 - k * 1.4 * s) * h]; g.lineCap = 'round'; g.strokeStyle = SIL.dark;
      g.lineWidth = 0.16 * h * s; g.beginPath(); for (let i = 0; i <= 10; i++) { const p = P(i / 10); i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]); } g.stroke();
      for (const k of [0.35, 0.6, 0.85]) { const p = P(k), e = [p[0] + 0.45 * h * s, p[1] - 0.55 * h * s]; g.lineWidth = 0.11 * h * s; g.beginPath(); g.moveTo(p[0], p[1]); g.quadraticCurveTo(p[0] + 0.1 * h, e[1] + 0.2 * h, e[0], e[1]); g.stroke(); glow(g, e[0], e[1], 0.16 * h, c.main); }
      const tp = P(1); glow(g, tp[0], tp[1], 0.18 * h, c.main); };
    beam(-0.1, 1); beam(0.35, 0.75); },
  constellation(g, h, c, t) { const S = [[-1.3, -1.3], [-0.6, -1.9], [0.1, -1.6], [0.8, -2.0], [0.5, -1.2], [-0.2, -1.05]].map(([x, y]) => [x * h, y * h]);
    glowLine(g, c.main, S.slice(0, 4), 0.6); glowLine(g, c.main, [S[2], S[4], S[5]], 0.6);
    S.forEach(([x, y], i) => { const k = 0.6 + 0.4 * Math.sin(t * 0.1 + i * 1.7); glow(g, x, y, 0.35 * h * k, c.main); glowLine(g, '#ffffff', [[x - 0.18 * h * k, y], [x + 0.18 * h * k, y]], 0.6); glowLine(g, '#ffffff', [[x, y - 0.18 * h * k], [x, y + 0.18 * h * k]], 0.6); }); },
  bouffon(g, h, c, t) { for (const [a, L] of [[-2.5, 1.7], [-1.6, 1.5], [-0.6, 1.4]]) { const sw = Math.sin(t * 0.1 + a) * 0.15, b = [Math.cos(a) * 0.8 * h, Math.sin(a) * 0.8 * h], e = [b[0] + Math.cos(a + 0.6 + sw) * L * h, b[1] + Math.sin(a + 0.6 + sw) * L * h + 0.4 * h];
    const n = [-Math.sin(a) * 0.45 * h, Math.cos(a) * 0.45 * h]; g.beginPath(); g.moveTo(b[0] - n[0], b[1] - n[1]); g.quadraticCurveTo(b[0] + Math.cos(a) * L * 0.9 * h, b[1] + Math.sin(a) * L * 0.9 * h, e[0], e[1]); g.quadraticCurveTo(b[0] + Math.cos(a) * L * 0.5 * h, b[1] + Math.sin(a) * L * 0.5 * h, b[0] + n[0], b[1] + n[1]); g.fillStyle = SIL.dark; g.fill();
    g.beginPath(); g.arc(e[0], e[1], 0.2 * h, 0, 7); g.fill(); glow(g, e[0], e[1], 0.3 * h, c.main); }
    glowLine(g, c.main, [[-0.95 * h, -0.45 * h], [0.95 * h, -0.45 * h]], 1.4); },
  hautdeforme(g, h, c) { g.save(); g.rotate(-0.12); g.fillStyle = SIL.dark; g.beginPath(); g.ellipse(0, -0.82 * h, 1.3 * h, 0.16 * h, 0, 0, 7); g.fill();
    g.beginPath(); g.moveTo(-0.72 * h, -0.85 * h); g.lineTo(-0.66 * h, -2.1 * h); g.lineTo(0.66 * h, -2.1 * h); g.lineTo(0.72 * h, -0.85 * h); g.closePath(); g.fill();
    glowLine(g, c.main, [[-0.7 * h, -1.05 * h], [0.7 * h, -1.05 * h]], 1.6); glowLine(g, c.main, [[-1.3 * h, -0.82 * h], [1.3 * h, -0.82 * h]], 0.7); g.restore(); },
  scaphandre(g, h, c) { g.fillStyle = SIL.dark; g.beginPath(); g.arc(0, -0.05 * h, 1.4 * h, 0, 7); g.fill(); g.fillRect(-1.1 * h, 1.1 * h, 2.2 * h, 0.35 * h);
    edgeGlow(g, c.main, () => g.arc(0.55 * h, 0.05 * h, 0.5 * h, 0, 7), 1.4); glow(g, 0.55 * h, 0.05 * h, 0.5 * h, c.main, 0.35); edgeGlow(g, c.main, () => g.arc(-0.1 * h, -0.95 * h, 0.25 * h, 0, 7), 1);
    for (let i = 0; i < 6; i++) { const a = i / 6 * 7; glow(g, 0.55 * h + Math.cos(a) * 0.65 * h, 0.05 * h + Math.sin(a) * 0.65 * h, 0.08 * h, c.main); }
    glowLine(g, c.main, [[-1.1 * h, 1.1 * h], [1.1 * h, 1.1 * h]], 1); },
  leurre(g, h, c, t) { const e = [1.55 * h + Math.sin(t * 0.06) * 0.1 * h, -1.25 * h]; g.strokeStyle = SIL.dark; g.lineWidth = 0.12 * h; g.lineCap = 'round';
    g.beginPath(); g.moveTo(0, -0.95 * h); g.bezierCurveTo(0.2 * h, -2.2 * h, 1.4 * h, -2.2 * h, e[0], e[1] - 0.25 * h); g.stroke();
    const k = 0.75 + 0.25 * Math.sin(t * 0.15); glow(g, e[0], e[1], 1.0 * h * k, c.main, 0.8); g.fillStyle = SIL.dark; g.beginPath(); g.arc(e[0], e[1], 0.24 * h, 0, 7); g.fill(); glow(g, e[0], e[1], 0.22 * h, '#ffffff', k); },
  radar(g, h, c, t) { g.fillStyle = SIL.dark; g.fillRect(-0.45 * h, -1.9 * h, 0.1 * h, 1.1 * h); g.save(); g.translate(-0.4 * h, -1.95 * h); g.scale(Math.cos(t * 0.06), 1);
    g.beginPath(); g.ellipse(0, 0, 0.6 * h, 0.22 * h, 0, Math.PI, 0); g.closePath(); g.fillStyle = SIL.dark; g.fill(); glowLine(g, c.main, [[-0.6 * h, 0], [0.6 * h, 0]], 1); g.restore();
    if ((t >> 4) % 2) glow(g, -0.4 * h, -2.1 * h, 0.3 * h, c.main); edgeGlow(g, c.main, () => g.arc(-0.15 * h, 0.05 * h, 0.4 * h, 0, 7), 1.1); glowLine(g, c.main, [[0.2 * h, 0.3 * h], [0.85 * h, 0.55 * h]], 0.9); },
  aileron(g, h, c) { g.fillStyle = SIL.dark; for (const x of [-0.95, -0.6]) g.fillRect(x * h, -1.15 * h, 0.12 * h, 0.4 * h);
    g.beginPath(); g.moveTo(-1.75 * h, -1.15 * h); g.lineTo(-0.35 * h, -1.25 * h); g.lineTo(-0.3 * h, -1.05 * h); g.lineTo(-1.8 * h, -0.98 * h); g.closePath(); g.fill(); glowLine(g, c.main, [[-1.75 * h, -1.15 * h], [-0.35 * h, -1.25 * h]], 1.1);
    for (const o of [0, 0.22]) glowLine(g, c.main, [[0.9 * h, (-0.55 - o) * h], [0.3 * h, (-1.0 - o * 0.6) * h], [-0.6 * h, (-1.0 - o * 0.6) * h], [-1.05 * h, (-0.55 - o) * h]], 1.2); },
};
for (const id in TENUES) { const sk = SKINS[id], P0 = sk.pals[0];
  TENUES[id].forEach(([nom, th, acc, more], i) => { const T = THEMES[th], o = { nom, tenue: acc, main: T[1], tint: T[2] };
    for (const [n, v] of Object.entries(P0)) if (typeof v === 'string' && /^#[0-9a-f]{6}$/i.test(v)) o[n] = themeCol(v, T); else o[n] = v;
    o.main = T[1]; Object.assign(o, more); sk.pals[8 + i] = o; });
  const d0 = sk.draw;
  sk.draw = function (g, j, R, C, D, c, V) { d0.call(this, g, j, R, C, D, c, V);
    if (D.sil && c.tenue && TACC[c.tenue]) { g.save(); g.translate(j.hd[0], j.hd[1]); g.rotate(rad(j.ha)); TACC[c.tenue](g, R.head, c, D.t || 0); g.restore(); } }; }
