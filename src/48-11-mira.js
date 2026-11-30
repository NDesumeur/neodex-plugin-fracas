// 22. Mira, pilote de mécha (choix de Nolan, 30/11) : une enfant assise dans la cabine vitrée d'un gros robot à pattes. Le robot est
// énorme et lourd : deux pinces mécaniques au bout des bras, des jambes de marcheur, une nacelle à missiles dans le dos.
// Le corps et les coups de Bowser (Smash Ultimate, ultimateframedata) : mêmes images et mêmes dégâts. Bowser : poids 135,
// marche 0,90, course 1,97, élan 2,26, air 1,16, gravité 0,125, chute 1,77 / 2,83. Ses spéciaux sont à elle (Nolan n'aimait pas
// ceux de Bowser) : poing-fusée, chenilles, hélico, dôme répulseur.
const MI = o => P(Object.assign({ t: 6, h: 0, y: 18, l1: -16, k1: 40, l2: 18, k2: 42, a1: 30, e1: 50, a2: 44, e2: 46, w: 0 }, o));  // tassé sur ses pattes, les pinces devant
const MIA = o => MI(Object.assign({ y: 0, l1: 10, k1: 90, l2: 30, k2: 90 }, o));  // en l'air, les pattes repliées
STYLE.mira = {  // le mécha : large, il tangue d'une patte sur l'autre, les pinces qui s'ouvrent et se ferment
  idle: t => { const b = Math.sin(t * 0.05); return { t: 6 + b, h: 0, y: 18 + b * 1.5, l1: -16, k1: 40, l2: 18, k2: 42, a1: 30 + b * 3, e1: 50, a2: 44 - b * 3, e2: 46, w: 0 }; },
  walk: { t: 8, h: 0, a1: 30, e1: 50, s1: 5, a2: 44, e2: 46, s2: 5, sway: 4 },
  win: t => { const b = Math.sin(t * 0.09); return { t: -6, h: -8, y: 10, l1: -30, k1: 20, l2: 30, k2: 24, a1: 160 + b * 6, e1: 20, a2: 166 - b * 6, e2: 20, w: 0 }; },  // les deux pinces levées
};
JAB_AIM.mira = [30, 30, 30];
MOVES.mira = { arch: 'heavy', tempo: 1, pum: { d: 1.6, cd: 21, t: 'n' }, mv: (C, b, dm) => { const R = C.h * 0.1, N = { t: 'n' }, AR = ['w1', 'w2', 'e1', 'e2'], F2 = ['w2', 'e2'], LG = ['f1', 'f2', 'k1', 'k2'];
  const A = o => MI(Object.assign({ y: 0, l1: 10, k1: 90, l2: 30, k2: 90 }, o));  // en l'air, les pattes repliées
  return Object.assign(grabMv(C, { s: 8, f: 40, r: 0.13, pose: MI({ t: 22, x: 12, a1: 80, e1: 10, a2: 84, e2: 0 }) }), {
    // jab : un coup de pince (7), puis l'autre pince qui cogne fort (9)
    jab: { f: 25, exact: 1, nx: 'jab2', nw: 10, pose: [[0, P()], [4, MI({ a2: 30, e2: 110, t: 2 })], [7, MI({ a2: 90, e2: 0, t: 16, x: 10 }), 'o'], [10, MI({ a2: 88, e2: 4, t: 16, x: 10 })], [25, P()]], hits: [hit(7, 8, F2, R * 1.3, 4 * dm, 361, 30, 25, N)] },
    jab2: { f: 25, exact: 1, pose: [[0, MI({ a2: 88, e2: 4, t: 16, x: 10 })], [5, MI({ a1: 40, e1: 120, t: 4 })], [9, MI({ a1: 92, e1: 0, a2: 40, e2: 90, t: 20, x: 14 }), 'o'], [12, MI({ a1: 90, e1: 4, a2: 40, e2: 90, t: 20, x: 14 })], [25, P()]], hits: [hit(9, 11, ['w1', 'e1'], R * 1.4, 7 * dm, 361, 60, 90, N)] },
    jab3: { f: 25, exact: 1, pose: [[0, MI({ a2: 88, e2: 4, t: 16, x: 10 })], [5, MI({ a1: 40, e1: 120, t: 4 })], [9, MI({ a1: 92, e1: 0, a2: 40, e2: 90, t: 20, x: 14 }), 'o'], [12, MI({ a1: 90, e1: 4, a2: 40, e2: 90, t: 20, x: 14 })], [25, P()]], hits: [hit(9, 11, ['w1', 'e1'], R * 1.4, 7 * dm, 361, 60, 90, N)] },  // (Bowser n'a que deux coups)
    // un grand coup de pince en arc devant lui (10-12)
    ftilt: { f: 37, exact: 1, pose: [[0, P()], [7, MI({ a2: 150, e2: 30, t: -6 })], [10, MI({ a2: 80, e2: 0, t: 20, x: 14 }), 'o'], [13, MI({ a2: 60, e2: 0, t: 22, x: 14 })], [37, P()]],
      hits: [hit(10, 12, F2, R * 1.5, 13 * dm, 361, 40, 90, N), hit(10, 12, ['hip'], R * 1.6, 11 * dm, 361, 40, 85, Object.assign({ dx: 50, dy: -60 }, N))] },
    // les deux pinces balaient au-dessus de la cabine (11-16)
    utilt: { f: 40, exact: 1, pose: [[0, P()], [8, MI({ a2: 40, e2: 40, t: 10 })], [11, MI({ a2: 140, e2: 10, t: 0 }), 'o'], [16, MI({ a2: 210, e2: 10, t: -10 })], [40, P()]],
      hits: [hit(11, 16, F2.concat(['hd']), R * 1.5, 11 * dm, 90, 50, 90, N), hit(11, 12, ['hip'], R * 1.6, 11 * dm, 90, 50, 90, Object.assign({ dx: 40 }, N))] },
    // tassé, une pince fauche au ras du sol, puis l'autre (10, 15)
    dtilt: { f: 45, exact: 1, pose: [[0, P()], [7, MI({ y: 34, t: 30, a2: 30, e2: 40 })], [10, MI({ y: 34, t: 32, a2: 70, e2: 0, x: 10 }), 'o'], [13, MI({ y: 34, t: 32, a1: 30, e1: 40, a2: 60, e2: 10 })], [15, MI({ y: 34, t: 32, a1: 72, e1: 0, a2: 50, e2: 10, x: 12 }), 'o'], [18, MI({ y: 34, t: 32, a1: 70, e1: 0 })], [45, P()]],
      hits: [hit(10, 12, F2.concat(['hip']), R * 1.4, 7 * dm, 70, 50, 60, Object.assign({ dx: 20 }, N)), hit(15, 17, ['w1', 'e1', 'hip'], R * 1.4, 8 * dm, 361, 50, 70, Object.assign({ dx: 20, id: 1 }, N))] },
    // il se jette en avant, les deux pinces devant (11-14 fort, 15-20 plus faible)
    dashatk: { f: 55, exact: 1, keepv: 1, slide: 1, on: (S, F, f) => { F.vx *= f < 20 ? 0.97 : 0.84; }, pose: [[0, MI({ t: 14 })], [11, MI({ t: 36, x: 18, a1: 90, e1: 0, a2: 92, e2: 0 }), 'o'], [20, MI({ t: 36, x: 18, a1: 90, e1: 0, a2: 92, e2: 0 })], [55, P()]],
      hits: [hit(11, 14, AR.concat(['hd']), R * 1.5, 12 * dm, 50, 60, 70, N), hit(15, 20, AR.concat(['hd']), R * 1.4, 10 * dm, 50, 50, 60, Object.assign({ id: 1 }, N))] },
    // smash avant : un énorme coup de tête de la cabine, lent et terrible (22)
    fsmash: { f: 69, exact: 1, chg: 3, pose: [[0, P()], [14, MI({ t: -20, x: -14, a1: 20, e1: 90, a2: 20, e2: 90 })], [22, MI({ t: 44, x: 24, a1: 60, e1: 30, a2: 70, e2: 30 }), 'o'], [27, MI({ t: 44, x: 24, a1: 60, e1: 30, a2: 70, e2: 30 })], [69, P()]],
      hits: [hit(22, 24, ['hd', 'sh'], R * 1.6, 23 * dm, 361, 30, 98, N), hit(22, 24, ['hip'], R * 1.6, 17 * dm, 361, 30, 95, Object.assign({ dx: 50, dy: -40 }, N))] },
    // smash haut : il s'accroupit, puis bondit, les pinces levées (16, intouchable 14-27), et retombe
    usmash: { f: 57, exact: 1, chg: 9, on: (S, F, f) => { if (f >= 14 && f <= 27) F.inv = Math.max(F.inv, 1); },
      pose: [[0, P()], [11, MI({ y: 40, t: 20, a1: 40, e1: 60, a2: 40, e2: 60 })], [16, MI({ y: -30, t: -6, a1: 178, e1: 0, a2: 182, e2: 0 }), 'o'], [27, MI({ y: -30, t: -6, a1: 178, e1: 0, a2: 182, e2: 0 })], [37, MI({ y: 30, t: 10 }), 'o'], [57, P()]],
      hits: [hit(16, 18, AR.concat(['hd']), R * 1.6, 22 * dm, 90, 30, 90, N), hit(16, 17, ['hip'], R * 1.8, 16 * dm, 90, 30, 85, Object.assign({ dx: 40 }, N)), hit(37, 38, ['hip'], R * 2.4, 12 * dm, 361, 50, 80, Object.assign({ id: 1, dy: -10 }, N))] },
    // smash bas : il écrase le sol d'une pince de chaque côté, deux fois (12, 28)
    dsmash: { f: 72, exact: 1, chg: 4, pose: [[0, P()], [8, MI({ y: 20, t: 10, a1: 150, e1: 30, a2: 150, e2: 30 })], [12, MI({ y: 36, t: 20, a1: -70, e1: 0, a2: 70, e2: 0 }), 'o'], [20, MI({ y: 20, t: 10, a1: 150, e1: 30, a2: 150, e2: 30 })], [28, MI({ y: 36, t: 20, a1: -70, e1: 0, a2: 70, e2: 0 }), 'o'], [72, P()]],
      on: (S, F, f) => { if (f === 12 || f === 28) evt(S, { t: 'quake', x: F.x + F.face * 60, y: F.y }); },
      hits: [hit(12, 14, ['w1', 'w2', 'hip'], R * 2.2, 16 * dm, 40, 40, 90, Object.assign({ ax: 1, dy: -10 }, N)), hit(28, 30, ['w1', 'w2', 'hip'], R * 2.2, 15 * dm, 40, 40, 90, Object.assign({ ax: 1, dy: -10, id: 1 }, N))] },
    // en l'air : ses réacteurs crachent tout autour de lui, plusieurs coups puis le dernier
    nair: { f: 47, exact: 1, air: 1, ll: 15, pose: [[0, P()], [8, A({ a1: -90, e1: 0, a2: 90, e2: 0 }), 'o'], [14, A({ a1: -70, e1: 0, a2: 70, e2: 0 }), 'o'], [20, A({ a1: -90, e1: 0, a2: 90, e2: 0 }), 'o'], [29, A({ a1: -96, e1: 0, a2: 96, e2: 0 })], [47, P()]],
      hits: multi(8, 24, 4, ['hip'], R * 2.3, 1.5 * dm, 367, 30, 0, Object.assign({ ln: 1, dy: -60 }, N)).concat([hit(26, 28, ['hip'], R * 2.4, 6 * dm, 361, 50, 100, Object.assign({ id: 40, dy: -60 }, N))]) },
    // avant : un grand coup de pince par-dessus, devant (11-14)
    fair: { f: 41, exact: 1, air: 1, ll: 14, pose: [[0, P()], [6, A({ a2: 190, e2: 20, t: -10 })], [11, A({ a2: 80, e2: 0, t: 16 }), 'o'], [14, A({ a2: 50, e2: 0, t: 18 })], [41, P()]], hits: [hit(11, 14, F2, R * 1.5, 13 * dm, 361, 40, 92, N), hit(11, 14, ['hip'], R * 1.6, 11 * dm, 361, 40, 88, Object.assign({ dx: 40, dy: -60 }, N))] },
    // arrière : les deux pattes ruent derrière lui, très fort (9-11)
    bair: { f: 44, exact: 1, air: 1, ll: 24, pose: [[0, P()], [6, A({ t: 14, l1: 30, k1: 110, l2: 40, k2: 110 })], [9, A({ t: 26, l1: -100, k1: 4, l2: -94, k2: 6 }), 'o'], [13, A({ t: 26, l1: -98, k1: 6, l2: -92, k2: 8 })], [44, P()]],
      hits: [hit(9, 11, LG, R * 1.6, 19 * dm, 361, 30, 95, Object.assign({ ax: 1 }, N)), hit(9, 11, ['hip'], R * 1.7, 16 * dm, 361, 30, 90, Object.assign({ dx: -60, ax: 1 }, N))] },
    // haut : un coup de tête de la cabine vers le haut, la vitre protégée (9-13)
    uair: { f: 44, exact: 1, air: 1, ll: 17, pose: [[0, P()], [5, A({ t: 20, h: 20 })], [9, A({ t: -24, h: -30, a1: -40, a2: -40 }), 'o'], [13, A({ t: -24, h: -30, a1: -40, a2: -40 })], [44, P()]],
      hits: [hit(9, 13, ['hd', 'sh'], R * 1.7, 15 * dm, 80, 30, 95, Object.assign({ dy: -40 }, N))] },
    // bas : il tombe comme une enclume, les pattes en dessous, plusieurs coups puis l'atterrissage
    dair: { f: 77, exact: 1, air: 1, ll: 28, pose: [[0, P()], [12, A({ y: -14, l1: 30, k1: 120, l2: 40, k2: 120 })], [17, A({ l1: 0, k1: 0, l2: 0, k2: 0, a1: 150, a2: 160, e1: 20, e2: 20 }), 'o'], [60, A({ l1: 0, k1: 0, l2: 0, k2: 0, a1: 150, a2: 160, e1: 20, e2: 20 })], [77, P()]],
      on: (S, F, f) => { if (F.gnd >= 0) return; if (f >= 17 && f < 34) F.vy = 5; else if (f >= 34 && f <= 60) F.vy = Math.max(F.vy, 16); },  // il s'enfonce doucement pendant les coups, puis tombe comme une pierre
      hits: multi(17, 33, 4, ['hip'], R * 2, 2.5 * dm, 367, 30, 0, Object.assign({ ln: 1, dy: 50, hs: 8 }, N)).concat([hit(34, 38, ['hip'], R * 2.1, 6 * dm, 270, 40, 70, Object.assign({ id: 40, dy: 30 }, N))]) },
    // les lancers : la pince le jette devant (avant), il se retourne et le balance (arrière), il le projette en l'air (haut), il s'assoit dessus (bas)
    fthrow: thrw(b, 'fthrow', { f: 38, d: 12, a: 45, b: 60, g: 70 }), bthrow: thrw(b, 'bthrow', { f: 38, d: 12, a: 45, b: 70, g: 70 }),
    uthrow: thrw(b, 'uthrow', { f: 44, d: 6, a: 88, b: 70, g: 70, pre: [[20, 0.5], [30, 2]] }), dthrow: thrw(b, 'dthrow', { f: 50, d: 4, a: 70, b: 80, g: 50, pre: [[30, 10]] }) }); } };
mk({ id: 'mira', bal: 0.71, nom: 'Mira', titre: 'Pilote de mécha', h: 200, r: 36, w: 128, walk: 9, run: 19.7, dash: 22.5, air: 11.5, aacc: 0.5, grav: 0.96, fall: 17.7, ffall: 28.3, jv: 24.9, shv: 16.8, djv: 25.3, jsq: 4, roll: 7.6,
  hurt: { arm: 0.06, leg: 0.065 }, bones: { thigh: 0.22, shin: 0.24, torso: 0.3, head: 0.1, sw: 0.17, ua: 0.17, fa: 0.17 }, kit: { dm: 1, el: 'n' },
  spec: {
    // POING-FUSÉE : garder B charge (jusqu'à 60 images) ; la pince de devant part comme une fusée, ralentit et revient à son bras.
    // Plus elle a chargé, plus elle va loin et fort
    nspec: { f: 40, exact: 1, air: 1, ll: 14, chg: 8, chgB: 1, pose: [[0, P()], [8, MI({ a2: 10, e2: 120, t: -10, x: -8 }), 'o'], [14, MI({ a2: 90, e2: 0, t: 18, x: 12 }), 'o'], [26, MI({ a2: 88, e2: 0, t: 14, x: 10 })], [40, P()]],
      on: (S, F, f) => { if (F.gnd < 0) F.vy = Math.min(F.vy, 2.5); if (f === 14) { const c = Math.min(1, F.chg / 60), v = 15 + c * 9;
        spawnProj(S, F, { k: 'claw', dx: 90, dy: -110, vx: v, ax: -0.75, life: Math.round(2 * v / 0.75), r: 22, d: 5 + c * 11, a: 40, b: 40 + c * 20, kg: 60 + c * 20, t: 'n' }); evt(S, { t: 'jet', x: F.x + F.face * 60, y: F.y - 100, p: F.port }); } } },
    // CHENILLES : les pattes se replient, le mécha passe en mode char et fonce en écrasant tout (plusieurs coups puis un dernier qui éjecte)
    sspec: { f: 62, exact: 1, air: 1, ll: 18, keepv: 1, pose: [[0, P()], [8, MI({ y: 46, t: 18, l1: -10, k1: 140, l2: 10, k2: 140, a1: 70, e1: 20, a2: 80, e2: 10 }), 'o'], [46, MI({ y: 46, t: 18, l1: -10, k1: 140, l2: 10, k2: 140, a1: 70, e1: 20, a2: 80, e2: 10 })], [62, P()]],
      on: (S, F, f) => { if (f >= 8 && f < 40) { F.vx = F.face * 15; if (F.gnd < 0) F.vy = Math.min(F.vy, 3); if (f % 6 === 0) evt(S, { t: 'dash', x: F.x - F.face * 40, y: F.y, p: F.port }); } else if (f >= 40) F.vx *= 0.7; },
      hits: multi(8, 40, 5, ['hip'], 54, 1.5, 367, 30, 0, { dx: 50, dy: -10, ln: 1, hs: 8, t: 'n' }).concat([hit(41, 44, ['hip'], 80, 6, 45, 60, 100, { dx: 10, dy: -20, id: 40, t: 'n' })]) },
    // HÉLICO : un rotor sort du dos et le soulève (le stick le dirige) ; les pales tranchent plusieurs fois au-dessus de lui ; puis sans défense
    uspec: { f: 74, exact: 1, air: 1, help: 1, lg: 8, lgUp: 1, hll: 24, pose: [[0, MI({ y: 26 })], [6, MI({ y: 0, t: 0, a1: 20, e1: 30, a2: 20, e2: 30, l1: -6, k1: 20, l2: 8, k2: 24 }), 'o'], [44, MI({ y: 0, t: 0, a1: 20, e1: 30, a2: 20, e2: 30, l1: -6, k1: 20, l2: 8, k2: 24 })], [74, P()]],
      on: (S, F, f, K) => { if (f < 6) { if (F.gnd < 0) F.vy = Math.min(F.vy, 1); return; } if (f === 6) { toAir(F); F.ff = 0; evt(S, { t: 'gust', x: F.x, y: F.y - 200, r: 70 }); }
        if (f < 42) { F.vy = lerp(F.vy, -12, 0.25); F.vx = lerp(F.vx, K.sx * 8, 0.2); F.m.nograv = 1; } else { F.m.nograv = 0; F.vx *= 0.92; } },
      hits: multi(8, 38, 5, ['hd'], 60, 1.5, 367, 30, 0, { dy: -50, ln: 1, hs: 8, t: 'n' }).concat([hit(41, 43, ['hd'], 66, 5, 80, 60, 100, { dy: -50, id: 40, t: 'n' })]) },
    // ÉLECTRO-AIMANT : les pinces s'aimantent et attirent l'adversaire devant le mécha, puis un double coup de pince l'éjecte
    dspec: { f: 78, exact: 1, air: 1, ll: 26, pose: [[0, P()], [6, MI({ a1: 80, e1: 10, a2: 92, e2: 0, t: 6, x: 4 }), 'o'], [30, MI({ a1: 80, e1: 10, a2: 92, e2: 0, t: 4, x: 2 })], [33, MI({ a1: 100, e1: 0, a2: 96, e2: 0, t: 24, x: 18 }), 'o'], [40, MI({ a1: 98, e1: 0, a2: 94, e2: 0, t: 22, x: 16 })], [52, MI({ a1: 92, e1: 10, a2: 88, e2: 10, t: 16, x: 12 })], [78, P()]],
      on: (S, F, f) => { if (F.gnd < 0) F.vy = Math.min(F.vy, 1.5); if (f === 33) evt(S, { t: 'quake', x: F.x + F.face * 90, y: F.y }); },
      hits: multi(8, 29, 4, ['hip'], 105, 0.5, 367, 20, 0, { dx: 120, dy: -30, ln: 2, hs: 10, t: 'n' }).concat([hit(33, 36, ['w1', 'w2'], 60, 8, 40, 60, 80, { id: 40, t: 'n' })]) },
  } });
