// Rouage, machine à vapeur : une grande roue à rayons, une tige à piston, une chaudière ronde avec la porte du foyer où brille le feu,
// une cheminée dans le dos qui fume, un casque rond à visière, deux gros bras à pistons et des poings carrés.
SKINS.rouage = { pals: [
    { fl: '#ff9a3a', eye: '#ffd27a' },  // foyer
    { fl: '#4af0ff', eye: '#c8faff' },  // électrique
    { fl: '#9aff4a', eye: '#e0ffb0' },  // vert-de-gris
    { fl: '#ff4a5a', eye: '#ffb8c0' },  // rouge alerte
    { fl: '#c88aff', eye: '#ecd8ff' },  // néon
    { fl: '#fff2b8', eye: '#ffffff' } ],  // laiton poli
  draw(g, j, R, C, D, c, V) {
    const t = D.t || 0, h = R.head, sw = R.sw, rw = R.shin * 0.95, wc = [j.f1[0], j.f1[1] - rw];
    const lit = (fn, blur = 10, al = 0.85) => { g.save(); g.globalCompositeOperation = 'lighter'; g.fillStyle = g.strokeStyle = c.fl; g.shadowColor = c.fl; g.shadowBlur = blur; g.globalAlpha = al; fn(); g.restore(); };
    // la fumée de la cheminée : des bouffées qui montent et grossissent (plus fortes pendant les pleins gaz et le jet de vapeur)
    const top = lerpJ(j.hip, j.sh, 1.05), back = dirv(j.t - 90), ch0 = [top[0] + back[0] * sw * 1.0, top[1] + back[1] * sw * 1.0], ch1 = [ch0[0] - 6, ch0[1] - h * 2.4];
    const puff = V && (V.mv === 'sspec' || V.mv === 'nspec' || V.mv === 'fsmash') ? 2 : 1;
    g.save(); for (let i = 0; i < 4 * puff; i++) { const k = ((t * 0.02 * puff + i / (4 * puff)) % 1), x = ch1[0] - k * 30 * puff + Math.sin(i * 2 + t * 0.05) * 4, y = ch1[1] - k * 60; g.globalAlpha = 0.35 * (1 - k); g.fillStyle = '#d8dce4'; g.beginPath(); g.arc(x, y, 6 + k * 14, 0, 7); g.fill(); } g.restore();
    // la cheminée
    g.strokeStyle = SIL.dark; g.lineCap = 'butt'; g.lineWidth = h * 0.5; g.beginPath(); g.moveTo(ch0[0], ch0[1] + h * 0.4); g.lineTo(ch1[0], ch1[1]); g.stroke();
    g.fillStyle = SIL.dark; g.fillRect(ch1[0] - h * 0.38, ch1[1] - h * 0.15, h * 0.76, h * 0.3);
    // le bras de derrière
    const fist = (n) => { const w = j['w' + n], a = rad(j['fa' + n]); g.save(); g.translate(w[0], w[1]); g.rotate(-a); g.fillStyle = SIL.dark; const s = h * 0.62; g.fillRect(-s * 0.55, -s * 0.2, s * 1.1, s * 0.95); det(g, [[-s * 0.45, s * 0.25], [s * 0.45, s * 0.25]], 1.2); det(g, [[-s * 0.15, s * 0.25], [-s * 0.15, s * 0.7]], 1); det(g, [[s * 0.2, s * 0.25], [s * 0.2, s * 0.7]], 1); g.restore(); };
    const piston = (n) => { const e = j['e' + n], w = j['w' + n]; det(g, [lerpJ(e, w, 0.15), lerpJ(e, w, 0.75)], 2); g.fillStyle = SIL.dark; g.beginPath(); g.arc(e[0], e[1], h * 0.32, 0, 7); g.fill(); det(g, [[e[0] - 2, e[1]], [e[0] + 2, e[1]]], 1.4); };
    arm(g, j, 1, R, D, { upR: 0.27, foreR: 0.3, handR: 0.2 }); piston(1); fist(1);
    // la roue : jante épaisse, moyeu, rayons qui tournent
    const spin = t * 0.25;
    g.fillStyle = SIL.dark; g.beginPath(); g.arc(wc[0], wc[1], rw, 0, 7); g.fill();
    det(g, [], 1); g.save(); g.strokeStyle = SIL.det; g.lineWidth = 1.4; g.beginPath(); g.arc(wc[0], wc[1], rw * 0.72, 0, 7); g.stroke();
    for (let i = 0; i < 6; i++) { const a = spin + i * Math.PI / 3; g.beginPath(); g.moveTo(wc[0] + Math.cos(a) * rw * 0.2, wc[1] + Math.sin(a) * rw * 0.2); g.lineTo(wc[0] + Math.cos(a) * rw * 0.7, wc[1] + Math.sin(a) * rw * 0.7); g.stroke(); }
    g.restore(); for (let i = 0; i < 12; i++) { const a = spin + i * Math.PI / 6; g.fillStyle = SIL.dark; g.beginPath(); g.arc(wc[0] + Math.cos(a) * rw, wc[1] + Math.sin(a) * rw, 2.6, 0, 7); g.fill(); }  // les crampons
    // la tige à piston : un fourreau épais et la tige qui coulisse dedans
    g.strokeStyle = SIL.dark; g.lineCap = 'round'; g.lineWidth = sw * 0.34; g.beginPath(); g.moveTo(j.hip[0], j.hip[1]); g.lineTo(lerpJ(j.hip, wc, 0.55)[0], lerpJ(j.hip, wc, 0.55)[1]); g.stroke();
    g.lineWidth = sw * 0.16; g.beginPath(); g.moveTo(j.hip[0], j.hip[1]); g.lineTo(wc[0], wc[1]); g.stroke();
    det(g, [lerpJ(j.hip, wc, 0.5), lerpJ(j.hip, wc, 0.55)], sw * 0.36);
    // la chaudière : ronde et large, des rivets, la porte du foyer qui brille
    const P = torsoShape(g, j, R, '#555555', D, { hip: 0.85, waist: 1.05, chest: 1.18, front: 1.12 });
    for (const k of [0.2, 0.85]) det(g, [P(k, -sw * 0.9), P(k, sw * 0.9)], 1.4);
    for (const k of [0.3, 0.5, 0.7]) for (const x of [-0.75, 0.75]) { const p = P(k, sw * x); g.fillStyle = SIL.det; g.beginPath(); g.arc(p[0], p[1], 1.6, 0, 7); g.fill(); }
    { const p = P(0.48, sw * 0.15), fl = 0.65 + Math.sin(t * 0.3) * 0.15 + Math.sin(t * 0.71) * 0.1; at(g, p, j.t, () => { g.fillStyle = SIL.dark; g.fillRect(-sw * 0.46, -sw * 0.36, sw * 0.92, sw * 0.72);
      lit(() => { g.globalAlpha = fl; g.fillRect(-sw * 0.36, -sw * 0.26, sw * 0.72, sw * 0.52); }, 14); for (const y of [-0.09, 0.09]) det(g, [[-sw * 0.36, sw * y], [sw * 0.36, sw * y]], 1.2); }); }
    // le casque : rond, une visière en fente qui brille, une petite antenne
    neck(g, j, R, D, '#555555');
    at(g, j.hd, j.ha, () => {
      g.fillStyle = SIL.dark; g.beginPath(); g.arc(0, 0, h * 1.05, 0, 7); g.fill();
      det(g, [[-h * 1.0, h * 0.35], [h * 1.0, h * 0.35]], 1.3);
      lit(() => { g.fillRect(h * 0.05, -h * 0.25, h * 0.95, h * 0.24); }, 10, 0.95);
      g.strokeStyle = SIL.dark; g.lineWidth = 2; g.beginPath(); g.moveTo(-h * 0.3, -h * 1.0); g.lineTo(-h * 0.5, -h * 1.7); g.stroke();
      lit(() => { g.beginPath(); g.arc(-h * 0.5, -h * 1.75, 2.5, 0, 7); g.fill(); }, 8, (Math.floor(t / 20) % 2) ? 0.95 : 0.3);
    });
    arm(g, j, 2, R, D, { upR: 0.27, foreR: 0.3, handR: 0.2 }); piston(2); fist(2);
  } };
