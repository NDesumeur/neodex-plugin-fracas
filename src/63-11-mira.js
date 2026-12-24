// Mira, pilote de mécha (silhouette comme les autres) : un gros robot à pattes de marcheur. Corps en caisse blindée avec des bandes
// de danger, des aérations et des rivets ; épaulières en plaques ; deux pots d'échappement qui fument dans le dos à côté de la
// nacelle à missiles ; une cabine ronde cerclée de boulons où l'on voit Mira (couettes, casque-micro, lunettes qui brillent).
// Les bras sont des vérins épais terminés par deux grosses pinces ; les jambes ont des vérins hydrauliques, des genouillères
// blindées et des pieds à trois griffes. Pendant les spéciaux : les chenilles (côté B), le rotor (haut B), le dôme (bas B), et la
// pince de devant disparaît quand elle part en poing-fusée (neutral B).
SKINS.mira = { pals: [
    { glow: '#ffb04a', eye: '#fff0c8' },  // ambre
    { glow: '#4af0ff', eye: '#d8fcff' },  // cyan
    { glow: '#ff4a6a', eye: '#ffd0d8' },  // alerte
    { glow: '#8aff4a', eye: '#e4ffd0' },  // vert radar
    { glow: '#c08aff', eye: '#f0e0ff' },  // violet
    { glow: '#f4f4f4', eye: '#ffffff' } ],  // chrome
  draw(g, j, R, C, D, c, V) {
    const t = D.t || 0, h = R.head, sw = R.sw, BLK = SIL.dark, mv = V && V.mv, af = V ? V.af : 0;
    const glow = (fn, blur = 8, al = 0.9) => { g.save(); g.globalCompositeOperation = 'lighter'; g.fillStyle = g.strokeStyle = c.glow; g.shadowColor = c.glow; g.shadowBlur = blur; g.globalAlpha = al; fn(); g.restore(); };
    const dot = (p, r = 1.7) => { g.fillStyle = SIL.det; g.beginPath(); g.arc(p[0], p[1], r, 0, 7); g.fill(); };
    // la pince : deux mâchoires épaisses à dents, qui s'ouvrent au début des coups ; un vérin sur le poignet
    const claw = n => { if (n === 2 && mv === 'nspec' && af >= 14) return;  // partie en poing-fusée
      const w = j['w' + n], a = rad(j['fa' + n]), L = h * 2.3, op = mv && af < 8 ? 0.55 : 0.18 + Math.sin(t * 0.05 + n) * 0.06;
      g.save(); g.translate(w[0], w[1]); g.rotate(Math.PI / 2 - a); g.fillStyle = BLK;  // dans le sens de l'avant-bras (dirv : 0° = vers le bas, 90° = devant)
      g.beginPath(); g.roundRect(-h * 0.8, -h * 0.75, h * 1.2, h * 1.5, h * 0.3); g.fill();  // le poignet
      det(g, [[-h * 0.6, -h * 0.4], [h * 0.2, -h * 0.4]], 1.1); det(g, [[-h * 0.6, h * 0.4], [h * 0.2, h * 0.4]], 1.1);
      for (const s of [-1, 1]) { g.save(); g.rotate(s * op); g.fillStyle = BLK; g.beginPath(); g.moveTo(-h * 0.2, s * h * 0.3); g.quadraticCurveTo(L * 0.45, s * h * 1.15, L, s * h * 0.2);
        g.lineTo(L * 0.78, s * h * 0.02); for (let k = 3; k >= 1; k--) { const x = L * 0.18 * k + h * 0.1; g.lineTo(x + h * 0.15, s * h * 0.06); g.lineTo(x, s * h * 0.26); }  // les dents
        g.lineTo(h * 0.1, s * h * 0.06); g.closePath(); g.fill(); det(g, [[L * 0.2, s * h * 0.62], [L * 0.62, s * h * 0.55]], 1); g.restore(); }
      dot([-h * 0.3, 0], 2.2); g.restore(); };
    // un vérin hydraulique le long d'un segment (tige brillante qui coulisse dans un fourreau)
    const piston = (a, b, o) => { const d = [b[0] - a[0], b[1] - a[1]], l = Math.hypot(d[0], d[1]) || 1, nx = -d[1] / l * o, ny = d[0] / l * o;
      det(g, [[a[0] + d[0] * 0.15 + nx, a[1] + d[1] * 0.15 + ny], [a[0] + d[0] * 0.55 + nx, a[1] + d[1] * 0.55 + ny]], 3, BLK); det(g, [[a[0] + d[0] * 0.55 + nx, a[1] + d[1] * 0.55 + ny], [a[0] + d[0] * 0.85 + nx, a[1] + d[1] * 0.85 + ny]], 1.3); };
    const ARM = { upR: 0.42, foreR: 0.46, handR: 0.3, mech: 1 }, LEG = { thighR: 0.5, shinR: 0.44, foot: 0.75, mech: 1, feet: 'mech' };
    const legDet = n => { const hp = j.hip, k = j['k' + n], f = j['f' + n]; piston(hp, k, sw * 0.32); piston(k, f, -sw * 0.3);
      g.fillStyle = BLK; g.beginPath(); g.ellipse(k[0], k[1], sw * 0.42, sw * 0.34, 0, 0, 7); g.fill(); det(g, [[k[0] - sw * 0.25, k[1]], [k[0] + sw * 0.25, k[1]]], 1.2); dot(k, 2);  // la genouillère
      const sa = j['sa' + n] || 0; for (const o of [-0.5, 0, 0.5]) { const toe = offP(f, sa + 90 + o * 40, R.thigh * 0.62); g.strokeStyle = BLK; g.lineWidth = sw * 0.16; g.lineCap = 'round'; g.beginPath(); g.moveTo(f[0], f[1]); g.lineTo(toe[0], toe[1]); g.stroke(); } };  // trois griffes
    // derrière : la nacelle à missiles, deux pots d'échappement qui fument, l'antenne
    const top = lerpJ(j.hip, j.sh, 1.0), back = dirv(j.t - 90), pod = [top[0] + back[0] * sw * 0.9, top[1] + back[1] * sw * 0.9 - h * 0.6];
    for (const s of [0, 1]) { const ex = [pod[0] + back[0] * h * (0.9 + s * 0.7), pod[1] + h * 0.6], ey = ex[1] - h * 2.2;
      g.strokeStyle = BLK; g.lineWidth = h * 0.42; g.lineCap = 'butt'; g.beginPath(); g.moveTo(ex[0], ex[1]); g.lineTo(ex[0], ey); g.stroke();
      g.save(); for (let i = 0; i < 3; i++) { const k = ((t * 0.025 + i / 3 + s * 0.5) % 1); g.globalAlpha = 0.3 * (1 - k); g.fillStyle = '#c8ccd4'; g.beginPath(); g.arc(ex[0] - k * 18, ey - k * 40, 4 + k * 10, 0, 7); g.fill(); } g.restore(); }
    at(g, pod, j.t, () => { g.fillStyle = BLK; g.beginPath(); g.roundRect(-h * 0.95, -h * 0.95, h * 1.9, h * 1.7, h * 0.2); g.fill();
      det(g, [[-h * 0.95, h * 0.05], [h * 0.95, h * 0.05]], 1.1);
      glow(() => { for (const [x, y] of [[-0.45, -0.48], [0.45, -0.48], [-0.45, 0.4], [0.45, 0.4]]) { g.globalAlpha = mv === 'nspec' ? 0.95 : 0.4; g.beginPath(); g.arc(x * h, y * h, h * 0.22, 0, 7); g.fill(); } }, 6);
      g.strokeStyle = BLK; g.lineWidth = 2.2; g.beginPath(); g.moveTo(h * 0.6, -h * 0.95); g.lineTo(h * 0.9, -h * 2.3); g.stroke();
      glow(() => { g.globalAlpha = (t >> 4) % 2 ? 0.95 : 0.3; g.beginPath(); g.arc(h * 0.9, -h * 2.35, 2.6, 0, 7); g.fill(); }, 8); });
    // le rotor du haut B : un mât sur le dos et deux pales floues qui tournent
    if (mv === 'uspec' && af >= 4 && af < 46) { const m0 = [pod[0], pod[1] - h * 0.9], m1 = [m0[0], m0[1] - h * 1.4], L = h * 5.5, k = Math.abs(Math.sin(t * 0.9));
      g.strokeStyle = BLK; g.lineWidth = h * 0.3; g.beginPath(); g.moveTo(m0[0], m0[1]); g.lineTo(m1[0], m1[1]); g.stroke();
      g.save(); g.globalAlpha = 0.35; g.fillStyle = BLK; g.beginPath(); g.ellipse(m1[0], m1[1], L, h * 0.35, 0, 0, 7); g.fill(); g.restore();
      g.fillStyle = BLK; g.fillRect(m1[0] - L * k, m1[1] - h * 0.18, L * k * 2, h * 0.36); dot(m1, 3); }
    arm(g, j, 1, R, D, ARM); piston(j.e1, j.w1, sw * 0.3); claw(1);
    leg(g, j, 1, R, D, LEG); legDet(1);
    // les chenilles du côté B : une bande arrondie sous lui, des roues, des patins qui défilent
    if (mv === 'sspec' && af >= 6 && af < 48) { const y = Math.max(j.f1[1], j.f2[1]) - sw * 0.2, x0 = j.hip[0] - sw * 1.9, x1 = j.hip[0] + sw * 1.9, rr = sw * 0.55;
      g.fillStyle = BLK; g.beginPath(); g.roundRect(x0 - rr, y - rr * 2, x1 - x0 + rr * 2, rr * 2.2, rr); g.fill();
      for (let i = 0; i < 4; i++) { const x = lerp(x0, x1, i / 3); g.strokeStyle = SIL.det; g.lineWidth = 1.4; g.beginPath(); g.arc(x, y - rr * 0.9, rr * 0.6, 0, 7); g.stroke(); dot([x, y - rr * 0.9], 2); }
      for (let i = 0; i < 12; i++) { const x = x0 - rr + ((i * 18 + t * 6) % (x1 - x0 + rr * 2)); det(g, [[x, y + rr * 0.15], [x, y - rr * 0.1]], 1.6); } }
    // le corps en caisse blindée
    const P = torsoShape(g, j, R, '#555555', D, { hip: 0.95, waist: 1.02, chest: 1.28, front: 1.22 });
    for (const k of [0.2, 0.92]) det(g, [P(k, -sw * 1.0), P(k, sw * 1.05)], 1.4);
    for (const k of [0.3, 0.55, 0.8]) for (const x of [-0.85, 0.95]) dot(P(k, sw * x));
    for (let i = 0; i < 4; i++) det(g, [P(0.02 + i * 0.045, -sw * 0.9 + i * sw * 0.5), P(0.17 + i * 0.045, -sw * 0.55 + i * sw * 0.5)], 2.2);  // les bandes de danger sur le bas
    for (const k of [0.4, 0.47, 0.54]) det(g, [P(k, -sw * 0.75), P(k, -sw * 0.4)], 1.2);  // les aérations sur le côté
    // la cabine : un hublot rond cerclé de boulons ; dedans, Mira avec son casque-micro et ses lunettes
    const cab = P(0.62, sw * 0.35), cr = sw * 0.82;
    at(g, cab, j.t, () => { g.fillStyle = BLK; g.beginPath(); g.arc(0, 0, cr + 4, 0, 7); g.fill();
      g.strokeStyle = SIL.det; g.lineWidth = 1.6; g.beginPath(); g.arc(0, 0, cr, 0, 7); g.stroke();
      for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4; dot([Math.cos(a) * (cr + 1.5), Math.sin(a) * (cr + 1.5)], 1.4); }
      const hr = cr * 0.42, hy = -cr * 0.12, hx = cr * 0.08; g.fillStyle = '#05030a'; g.beginPath(); g.arc(hx, hy, hr, 0, 7); g.fill();  // sa tête
      for (const s of [-1, 1]) { g.beginPath(); g.ellipse(hx + s * hr * 1.05, hy - hr * 0.2 + Math.sin(t * 0.1 + s) * 1.2, hr * 0.32, hr * 0.6, s * 0.5, 0, 7); g.fill(); }  // les couettes
      g.beginPath(); g.ellipse(hx, hy + hr * 1.6, hr * 1.2, hr * 0.7, 0, Math.PI, 0); g.fill();  // les épaules
      g.strokeStyle = '#05030a'; g.lineWidth = 2; g.beginPath(); g.arc(hx, hy, hr * 1.15, Math.PI * 1.1, Math.PI * 1.9); g.stroke();  // l'arceau du casque
      g.beginPath(); g.moveTo(hx + hr * 0.9, hy + hr * 0.2); g.quadraticCurveTo(hx + hr * 1.3, hy + hr * 0.9, hx + hr * 0.6, hy + hr * 0.9); g.stroke();  // le micro
      glow(() => { g.fillRect(hx - hr * 0.1, hy - hr * 0.25, hr * 1.0, hr * 0.32); }, 8, 0.95);  // les lunettes de pilote
      g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = 0.14; g.fillStyle = '#ffffff'; g.beginPath(); g.ellipse(-cr * 0.3, -cr * 0.4, cr * 0.35, cr * 0.18, -0.6, 0, 7); g.fill(); g.restore(); });
    // la tête du robot : une tourelle avec deux capteurs, des aérations et une petite antenne
    at(g, j.hd, j.ha, () => { g.fillStyle = BLK; g.beginPath(); g.roundRect(-h * 1.05, -h * 0.8, h * 2.1, h * 1.5, h * 0.35); g.fill();
      det(g, [[-h * 0.95, h * 0.28], [h * 0.95, h * 0.28]], 1.2); for (const x of [-0.7, -0.5, -0.3]) det(g, [[x * h, -h * 0.45], [x * h, h * 0.05]], 1);
      glow(() => { g.beginPath(); g.arc(h * 0.5, -h * 0.15, h * 0.24, 0, 7); g.fill(); g.globalAlpha = 0.5; g.beginPath(); g.arc(h * 0.05, -h * 0.15, h * 0.14, 0, 7); g.fill(); }, 10, 0.95);
      g.strokeStyle = BLK; g.lineWidth = 1.8; g.beginPath(); g.moveTo(-h * 0.5, -h * 0.8); g.lineTo(-h * 0.7, -h * 1.5); g.stroke(); });
    leg(g, j, 2, R, D, LEG); legDet(2);
    // les épaulières : deux plaques blindées superposées
    at(g, j.sh, j.t, () => { g.fillStyle = BLK; g.beginPath(); g.roundRect(-sw * 0.75, -sw * 0.55, sw * 1.5, sw * 0.8, sw * 0.3); g.fill(); det(g, [[-sw * 0.6, -sw * 0.05], [sw * 0.6, -sw * 0.05]], 1.1); dot([sw * 0.45, -sw * 0.3]); });
    arm(g, j, 2, R, D, ARM); piston(j.e2, j.w2, sw * 0.3); claw(2);
    // les ondes de l'électro-aimant du bas B : des arcs qui filent vers les pinces
    if (mv === 'dspec' && af >= 6 && af <= 30) { const cx = (j.w1[0] + j.w2[0]) / 2, cy = (j.w1[1] + j.w2[1]) / 2;
      glow(() => { g.lineWidth = 3; for (let i = 0; i < 3; i++) { const d = 30 + ((i * 50 + 160 - (af * 9) % 150) % 150 + 150) % 150; g.globalAlpha = 0.25 + 0.6 * (1 - d / 180); g.beginPath(); g.arc(cx, cy, d, -0.7, 0.7); g.stroke(); } }, 14); }
  } };
