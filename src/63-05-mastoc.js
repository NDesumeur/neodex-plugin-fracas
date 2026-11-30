// Mastoc, le catcheur masqué (silhouette comme les autres) : un colosse au torse énorme, une cape courte qui flotte derrière lui,
// un masque de lutteur (flammes autour des yeux qui brillent, une crête sur le crâne), une ceinture de champion dont la plaque brille,
// des bandes aux poignets. Quand sa Revanche est chargée (V.rv), ses poings flambent.
SKINS.mastoc = { pals: [
    { glow: '#ff6a3a', eye: '#ffd08a' },  // braise
    { glow: '#ffd23a', eye: '#fff4c0' },  // or
    { glow: '#3ac8ff', eye: '#c8f0ff' },  // azur
    { glow: '#ff3a8a', eye: '#ffc8e0' },  // rose
    { glow: '#8aff4a', eye: '#e0ffc8' },  // néon
    { glow: '#f4f4f4', eye: '#ffffff' } ],  // argent
  draw(g, j, R, C, D, c, V) {
    const t = D.t || 0, h = R.head, sw = R.sw, w = V.wind || [-0.3, 0];
    const glow = (fn, blur = 8, al = 0.85) => { g.save(); g.globalCompositeOperation = 'lighter'; g.fillStyle = g.strokeStyle = c.glow; g.shadowColor = c.glow; g.shadowBlur = blur; g.globalAlpha = al; g.lineCap = 'round'; fn(); g.restore(); };
    // la cape : accrochée aux épaules, courte et lourde, elle flotte derrière lui
    const nk = lerpJ(j.sh, j.hip, 0.06), cape = clothStep(ch(V, 'cape'), nk[0] - sw * 0.4, nk[1], 7, C.h * 0.085, 0.7, [w[0] * 1.3 - 0.3, w[1] + Math.sin(t * 0.07) * 0.08]);
    strip(g, cape, sw * 0.95, sw * 0.7, 0.4);
    { const e = cape[3]; glow(() => { g.lineWidth = 1.6; g.globalAlpha = 0.55; g.beginPath(); g.moveTo(e[0], e[1] + sw * 0.15); g.quadraticCurveTo(e[0] - sw * 0.25, e[1] + sw * 0.55, e[0], e[1] + sw * 0.85); g.quadraticCurveTo(e[0] + sw * 0.25, e[1] + sw * 0.55, e[0], e[1] + sw * 0.15); g.stroke(); }, 6); }  // la flamme brodée sur la cape
    glow(() => { g.lineWidth = 1.4; g.globalAlpha = 0.45; g.beginPath(); cape.forEach((p, i) => i ? g.lineTo(p[0], p[1] + sw * 0.5) : g.moveTo(p[0], p[1] + sw * 0.5)); g.stroke(); }, 5);  // le liseré de la cape
    // genouillères et lacets des bottes, coudières : le matériel du catcheur
    const pads = n => { const k = j['k' + n], f = j['f' + n]; g.fillStyle = SIL.dark; g.beginPath(); g.ellipse(k[0], k[1], sw * 0.32, sw * 0.26, 0, 0, 7); g.fill(); det(g, [[k[0] - sw * 0.2, k[1]], [k[0] + sw * 0.2, k[1]]], 1.3);
      for (const u of [0.55, 0.66, 0.77]) { const a = lerpJ(k, f, u); det(g, [[a[0] - sw * 0.12, a[1] - 3], [a[0] + sw * 0.12, a[1] + 3]], 1.1); det(g, [[a[0] - sw * 0.12, a[1] + 3], [a[0] + sw * 0.12, a[1] - 3]], 1.1); } };
    const LEG = { thighR: 0.5, shinR: 0.4, foot: 0.55, feet: 'block' }, ARM = { upR: 0.5, foreR: 0.44, handR: 0.5 };  // des membres de colosse
    arm(g, j, 1, R, D, ARM);
    leg(g, j, 1, R, D, LEG); pads(1);
    const P = torsoShape(g, j, R, '#555555', D, { hip: 1.0, waist: 0.92, chest: 1.3, front: 1.1 });
    det(g, [P(0.62, -sw * 0.1), P(0.78, sw * 0.5), P(0.95, sw * 0.7)], 1.3);  // le pectoral
    det(g, [P(0.86, -sw * 0.7), P(0.98, -sw * 0.2), P(1.0, sw * 0.3)], 1.2);  // le trapèze
    det(g, [P(0.18, sw * 0.15), P(0.3, sw * 0.45), P(0.44, sw * 0.55)], 1.0);  // la ligne du ventre
    det(g, [P(0.32, -sw * 0.2), P(0.36, sw * 0.6)], 1.1); det(g, [P(0.46, -sw * 0.2), P(0.5, sw * 0.6)], 1.1);  // les abdos
    // la ceinture de champion : large, la plaque ronde devant brille
    part(g, P(0.1, -sw * 0.95), P(0.1, sw * 1.0), 5.5, 5.5, '#444444', D);
    { const pl = P(0.1, sw * 0.62); g.fillStyle = SIL.dark; g.beginPath(); g.ellipse(pl[0], pl[1], h * 0.42, h * 0.3, 0, 0, 7); g.fill();
      glow(() => { g.lineWidth = 1.8; g.beginPath(); g.ellipse(pl[0], pl[1], h * 0.36, h * 0.25, 0, 0, 7); g.stroke(); g.globalAlpha = 0.6 + Math.sin(t * 0.08) * 0.25; g.beginPath(); g.arc(pl[0], pl[1], h * 0.1, 0, 7); g.fill(); }, 8); }
    leg(g, j, 2, R, D, LEG); pads(2);
    det(g, [lerpJ(j.k2, j.f2, 0.62), lerpJ(j.k2, j.f2, 0.68)], 2.2);  // le haut de la botte
    neck(g, j, R, D, '#555555');
    // la tête masquée : une crête sur le crâne, des flammes autour des yeux, la bouche découverte
    at(g, j.hd, j.ha, () => {
      g.fillStyle = SIL.dark; g.beginPath(); g.ellipse(0, 0, h * 1.02, h * 0.98, 0, 0, 7); g.fill();
      poly(g, [[-h * 0.9, -h * 0.55], [-h * 0.3, -h * 1.45], [h * 0.25, -h * 1.0], [-h * 0.1, -h * 0.7]], '#555555', D);  // la crête
      det(g, [[-h * 0.95, h * 0.2], [-h * 0.2, -h * 0.05], [h * 0.4, -h * 0.55], [h * 0.9, -h * 0.6]], 1.4);  // la couture du masque
      glow(() => { g.lineWidth = 1.5; g.globalAlpha = 0.7;  // les flammes peintes autour de l'œil
        g.beginPath(); g.moveTo(h * 0.15, -h * 0.05); g.quadraticCurveTo(h * 0.2, -h * 0.55, h * 0.55, -h * 0.75); g.quadraticCurveTo(h * 0.5, -h * 0.45, h * 0.75, -h * 0.5); g.quadraticCurveTo(h * 0.95, -h * 0.2, h * 0.9, h * 0.1); g.stroke(); }, 6);
      eye(g, h * 0.58, -h * 0.2, h * 0.21, c.eye, D, { glow: 1, lid: 2 });
      det(g, [[h * 0.55, h * 0.48], [h * 0.88, h * 0.42]], 1.4);  // la bouche
      for (let i = 0; i < 3; i++) det(g, [[-h * 0.9, -h * 0.15 + i * h * 0.22], [-h * 0.62, -h * 0.05 + i * h * 0.22]], 1.2);  // les lacets du masque, derrière
      g.fillStyle = SIL.dark; for (const s2 of [-1, 1]) { g.beginPath(); g.moveTo(-h * 0.95, h * 0.25); g.quadraticCurveTo(-h * 1.4, h * (0.4 + s2 * 0.1) + Math.sin(t * 0.1 + s2) * 3, -h * 1.6, h * (0.7 + s2 * 0.15)); g.lineTo(-h * 1.5, h * (0.75 + s2 * 0.15)); g.quadraticCurveTo(-h * 1.3, h * 0.5, -h * 0.9, h * 0.38); g.fill(); }  // les bouts des lacets qui pendent
      glow(() => { g.lineWidth = 1.2; g.globalAlpha = 0.5; g.beginPath(); g.moveTo(-h * 0.25, -h * 0.4); g.quadraticCurveTo(h * 0.05, -h * 0.6, h * 0.12, -h * 0.25); g.stroke(); }, 4);  // l'autre flamme, sur le front
    });
    arm(g, j, 2, R, D, ARM);
    for (const n of [1, 2]) { const e = j['e' + n], wr = j['w' + n], sh = j.sh; det(g, [lerpJ(e, wr, 0.62), lerpJ(e, wr, 0.7)], 3); det(g, [lerpJ(e, wr, 0.74), lerpJ(e, wr, 0.8)], 2);  // les bandes des poignets
      det(g, [lerpJ(sh, e, 0.35), lerpJ(sh, e, 0.62)], 1.1); g.fillStyle = SIL.dark; g.beginPath(); g.arc(e[0], e[1], sw * 0.22, 0, 7); g.fill(); }  // le biceps, la coudière
    // la corde à linge tournante : un anneau de souffle à hauteur des bras
    if (V.mv === 'nspec' && V.af >= 5 && V.af <= 58) { const cy = (j.sh[1] + j.e1[1]) / 2, rr = R.ua + R.fa + sw * 0.6; glow(() => { g.lineWidth = 3; for (let i = 0; i < 3; i++) { const a = V.af * 0.8 + i * 2.1; g.globalAlpha = 0.5 - i * 0.12; g.beginPath(); g.ellipse(j.sh[0], cy, rr, rr * 0.22, 0, a, a + 1.6); g.stroke(); } }, 10); }
    // le côté B : les cordes du ring apparaissent là où il envoie l'adversaire, et plient quand il rebondit dessus (MST_BACK)
    if (V.mv === 'whip' || (V.mv === 'sspec' && V.af >= 20)) { const f = V.mv === 'whip' ? V.af : 0, x = (C.r + 26) * 4.8 + 40, a = V.mv === 'whip' ? clamp(Math.min(f / 5, (44 - f) / 6), 0, 1) : clamp((V.af - 20) / 10, 0, 0.5), bend = Math.max(0, 1 - Math.abs(f - 20) / 5) * 34;
      g.save(); g.globalAlpha = a; g.fillStyle = SIL.dark; g.fillRect(x + 6, -150, 10, 150); g.fillRect(x + 2, -158, 18, 10);  // le poteau
      g.strokeStyle = SIL.dark; g.lineWidth = 4; for (const y of [-128, -92, -56]) { g.beginPath(); g.moveTo(x - 70, y); g.quadraticCurveTo(x - 10 + bend, y, x + 11, y); g.stroke(); }
      glow(() => { g.lineWidth = 1.5; g.globalAlpha = 0.8 * a; for (const y of [-128, -92, -56]) { g.beginPath(); g.moveTo(x - 70, y - 2); g.quadraticCurveTo(x - 10 + bend, y - 2, x + 11, y - 2); g.stroke(); } g.globalAlpha = 0.6 * a; g.beginPath(); g.arc(x + 11, -153, 4, 0, 7); g.fill(); }, 8);
      g.restore(); }
    // la Revanche chargée : des flammes qui montent des deux poings
    if (V.rv > 0) glow(() => { for (const n of [1, 2]) { const wr = j['w' + n]; for (let i = 0; i < 4; i++) { const ph = t * 0.3 + i * 1.7 + n, up = (ph % 3) / 3;
      g.globalAlpha = 0.8 * (1 - up); g.beginPath(); g.arc(wr[0] + Math.sin(ph * 2) * 5, wr[1] - up * 26, (1 - up) * 7 + 2, 0, 7); g.fill(); } } }, 12, 0.9);
  } };
