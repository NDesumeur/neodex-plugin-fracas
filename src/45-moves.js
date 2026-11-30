// Ce qui rend chaque perso unique en dehors de ses spéciaux : son rythme (un lourd frappe plus tard, un léger plus vite), sa prise
// (portée, vitesse, chaîne ou ombre qui attrape de loin), ses coups de genou, ses lancers et quelques coups à lui (enchaînement rapide,
// pointe de l'épée plus forte, armure sur le smash…). Repères : les valeurs de Smash Ultimate, à l'échelle de ce jeu.
const NORMALS = ['jab', 'jab2', 'jab3', 'jabr', 'jabf', 'ftilt', 'utilt', 'dtilt', 'dashatk', 'fsmash', 'usmash', 'dsmash', 'nair', 'fair', 'bair', 'uair', 'dair'];
// le même coup, plus lent (k > 1) ou plus rapide (k < 1)
function retime(M, k) {
  if (k === 1) return M;
  const r = v => Math.max(1, Math.round(v * k)), o = Object.assign({}, M);
  o.f = r(M.f); if (M.ia) o.ia = r(M.ia); if (M.nw) o.nw = r(M.nw); if (M.chg) o.chg = r(M.chg); if (M.ll) o.ll = Math.round(M.ll * (0.5 + k / 2));
  if (M.arm) o.arm = M.arm.map(r);
  o.pose = M.pose.map(q => [Math.round(q[0] * k), q[1], q[2]]);
  if (M.hits) o.hits = M.hits.map(h => Object.assign({}, h, { s: r(h.s), e: Math.max(r(h.s), r(h.e)) }));
  return o;
}
// Les images des coups, par type de perso, d'après Smash Ultimate : [premier coup actif, images actives, première image où l'on peut agir,
// retombée pour les aériens]. épée : Marth, Ike ; combattant : Mario, Ryu ; léger : Sheik, Pikachu ; lourd : Bowser, Ganondorf.
const FRAMES = {
  sword: { jab: [5, 2, 20], jab2: [5, 2, 24], jab3: [6, 3, 34], ftilt: [7, 3, 30], utilt: [6, 6, 34], dtilt: [7, 2, 24], dashatk: [10, 4, 40],
    fsmash: [10, 4, 49], usmash: [13, 4, 50], dsmash: [6, 10, 52], nair: [6, 11, 39, 7], fair: [4, 4, 27, 7], bair: [7, 4, 33, 9], uair: [5, 5, 36, 8], dair: [7, 4, 49, 14] },
  fighter: { jab: [2, 2, 17], jab2: [3, 2, 20], jab3: [5, 3, 32], ftilt: [5, 3, 26], utilt: [5, 6, 30], dtilt: [5, 3, 21], dashatk: [6, 4, 39],
    fsmash: [14, 3, 49], usmash: [9, 5, 40], dsmash: [5, 10, 47], nair: [3, 20, 35, 6], fair: [9, 4, 40, 10], bair: [6, 4, 33, 7], uair: [4, 4, 30, 6], dair: [8, 6, 38, 12] },
  light: { jab: [2, 1, 14], jab2: [3, 1, 17], jab3: [4, 2, 26], ftilt: [5, 2, 22], utilt: [5, 5, 28], dtilt: [5, 2, 18], dashatk: [5, 4, 34],
    fsmash: [12, 3, 44], usmash: [10, 5, 40], dsmash: [6, 8, 40], nair: [3, 14, 30, 5], fair: [5, 3, 26, 6], bair: [5, 3, 28, 6], uair: [4, 4, 28, 5], dair: [12, 6, 40, 12] },
  heavy: { jab: [4, 3, 24], jab2: [5, 2, 26], jab3: [7, 4, 40], ftilt: [9, 3, 34], utilt: [9, 8, 40], dtilt: [8, 3, 28], dashatk: [10, 6, 44],
    fsmash: [19, 4, 60], usmash: [15, 6, 56], dsmash: [12, 10, 58], nair: [6, 18, 46, 9], fair: [13, 5, 50, 12], bair: [9, 4, 40, 10], uair: [8, 6, 40, 9], dair: [16, 6, 50, 15] }
};
// remet un coup sur ces images : le temps est étiré par morceaux (élan, coup, fin), les poses et les boîtes suivent
function reframe(M, fr) {
  const hs = M.hits || []; if (!fr || !hs.length) return M;
  const s0 = Math.min(...hs.map(h => h.s)), e0 = Math.max(...hs.map(h => h.e)), f0 = Math.max(M.f, e0 + 1), [s, a, f, ll] = fr, e = s + a - 1;
  const map = v => Math.round(v <= s0 ? v * s / Math.max(1, s0) : v <= e0 ? s + (v - s0) * (e - s) / Math.max(1, e0 - s0) : e + (v - e0) * (f - e) / Math.max(1, f0 - e0));
  const o = Object.assign({}, M, { f });
  delete o.ia; if (M.nw) o.nw = Math.min(f - 1, map(M.nw)); if (M.chg) o.chg = Math.max(1, Math.min(s - 1, map(M.chg))); if (M.arm) o.arm = M.arm.map(map);
  if (ll != null) o.ll = ll;
  o.pose = M.pose.map(q => [Math.min(f, map(q[0])), q[1], q[2]]);
  o.hits = hs.map(h => Object.assign({}, h, { s: map(h.s), e: Math.max(map(h.s), map(h.e)) }));
  return o;
}
// le coup incliné de côté, orienté vers le haut (u = 1) ou le bas (u = -1) comme dans Smash : le membre qui frappe monte ou descend,
// le buste suit un peu, l'éjection part plus haut ou plus à plat
function angleTilt(M, u) {
  const kick = M.hits.some(h => [].concat(h.at).some(a => a === 'f2' || a === 'k2')), d = 24 * u, s0 = Math.min(...M.hits.map(h => h.s));
  const o = Object.assign({}, M);
  o.pose = M.pose.map((q, i) => { if (!i || i === M.pose.length - 1 || q[0] < s0 - 3) return q; const p = Object.assign({}, q[1]);
    if (kick) { p.l2 += d; p.t -= d * 0.3; } else { p.a2 += d; p.t -= d * 0.15; } return [q[0], p, q[2]]; });
  o.hits = M.hits.map(h => Object.assign({}, h, { a: u > 0 ? (h.a === 361 ? 48 : h.a + 15) : (h.a === 361 ? 18 : Math.max(0, h.a - 15)), d: h.d * (u > 0 ? 1.05 : 1) }));
  delete o.hb; return o;
}
// la prise et la prise en courant : démarrage s, portée en plus dx (devant la main), rayon r (part de la taille), durée f ;
// teth : on attrape de loin avec une chaîne ('c') ou une magie ('m') qu'on voit partir de la main
// La zone de prise est exactement sur la main qu'on voit (ou au bout de la chaîne / de la magie qu'on voit partir).
// On attrape bras tendu, le buste en avant, un pas devant ; un perso armé attrape avec la main libre, l'arme baissée.
function grabMv(C, o = {}) {
  const s = o.s || 7, a = o.act || 3, f = o.f || 34, R = C.h * (o.r || 0.1), dx = o.dx || 0, armed = C.wpn > 40 && !o.pose, hand = o.hand || (armed ? 'w1' : 'w2');
  const gp = o.pose || (armed ? P({ t: 28, x: 14, a1: 64, e1: 6, a2: 18, e2: 26, w: -70, l1: -32, k1: 18, l2: 36, k2: 24 })
    : P({ t: 28, x: 14, a1: 50, e1: 40, a2: 64, e2: 6, w: 90, l1: -32, k1: 18, l2: 36, k2: 24 }));
  const box = (s0, d) => [hit(s0, s0 + a, [hand], R, 0, 0, 0, 0, { t: 'g', dx: d })].concat(d > 30 ? [hit(s0, s0 + a, [hand], R, 0, 0, 0, 0, { t: 'g', dx: d * 0.5 })] : []);
  const grab = { f, hold: gp, pose: [[0, P()], [s - 1, gp, 'o'], [s + a + 6 + (dx > 30 ? 8 : 0), gp], [f, P()]], hits: box(s, dx) };
  // en courant : il glisse en avant, bras plus loin (la main va vraiment plus loin, la zone la suit)
  const dg = Object.assign({}, gp, { t: gp.t + 8, x: gp.x + 22, l2: 55, k2: 40, l1: -40, k1: 30 });
  const dgrab = { f: f + 8, keepv: 1, slide: 1, hold: gp, on: (S, F) => { F.vx *= 0.88; },
    pose: [[0, P({ t: 20 })], [s + 1, dg, 'o'], [s + a + 10 + (dx > 30 ? 8 : 0), gp], [f + 8, P()]], hits: box(s + 2, dx ? dx + 20 : 0) };
  if (o.teth) { grab.teth = { s, e: s + a, dx, k: o.teth, hand }; dgrab.teth = { s: s + 2, e: s + 2 + a, dx: dx + 20, k: o.teth, hand }; }
  return { grab, dgrab };
}
// un lancer avec d'autres valeurs (dégâts d, angle a, recul de base b, croissance g, élément t, petits coups pre: [[image, dégâts]])
const thrw = (b, key, o) => Object.assign({}, b[key], { thr: Object.assign({}, b[key].thr, o) });
// copie d'un coup avec d'autres boîtes ou d'autres valeurs
const tune = (M, o, hits) => Object.assign({}, M, o, hits ? { hits } : {});
// l'enchaînement rapide : on garde l'attaque appuyée (ou on la tapote) et les coups pleuvent, puis un dernier coup qui éjecte
function rapidJab(C, b, dm, el) {
  const blade = C.wpn > 0, A = blade ? ['tip', 'mid'] : ['w2'], A2 = blade ? ['tip', 'mid'] : ['w1'], R = C.h * 0.095, t = { t: el };
  const s1 = blade ? P({ t: 16, x: 8, a2: 92, e2: 0, a1: 10, e1: 90, l2: 26, k2: 18, w: -4 }) : P({ t: 14, x: 8, a2: 92, e2: 0, a1: 20, e1: 95, l2: 26, k2: 18, w: 0 });
  const s2 = blade ? P({ t: 18, x: 10, a2: 62, e2: 24, a1: 30, e1: 80, l2: 26, k2: 18, w: 10 }) : P({ t: 18, x: 10, a1: 92, e1: 0, a2: 35, e2: 100, l2: 26, k2: 18, l1: -20 });
  const fin = blade ? P({ t: 30, x: 18, a2: 92, e2: 0, w: 0, l2: 50, k2: 30, l1: -40, k1: 0, a1: -30 }) : P({ t: -22, x: 10, l2: 96, k2: 0, l1: -6, k1: 12, a1: 70, e1: 30, a2: -25, e2: 30 });
  const small = (s, at, id) => hit(s, s, at, R, 0.6 * dm, 100, 6, 0, Object.assign({ id, w: 0, hl: 0.4 }, t));
  return {
    jab2: Object.assign({}, b.jab2, { nx: 'jabr' }),
    jabr: { f: 8, pose: [[0, s2], [2, s1, 'o'], [4, s1], [6, s2, 'o'], [8, s2]], hits: [small(2, A, 1), small(6, A2, 2)],
      on: (S, F, f, K) => { if (f < 7) return; if ((K.hold(B_A) || F.bb[0] > 0) && (F.m.n | 0) < 16) { F.af = 0; F.hit = []; F.m.n = (F.m.n | 0) + 1; } else startMove(S, F, 'jabf'); } },
    jabf: { f: 30, pose: [[0, s2], [4, fin, 'o'], [12, fin], [30, P()]], hits: [hit(4, 6, blade ? ['tip', 'mid'] : ['f2', 'k2'], R * 1.1, 2.5 * dm, 361, 42, 110, t)] }
  };
}
// Kael : une pose d'épée (bras tendu, lame dans le prolongement, bras libre en arrière) et une frappe où la pointe compte plus
const KAEL_SW = (a2, o) => P(Object.assign({ a1: -30, e1: 40 }, o, { a2: a2 - 10, e2: 16, w: -6 }));  // la lame dans l'axe a2, le coude un peu plié
// la lame tenue à l'angle S (0 en bas, 90 devant, 180 en haut) ; A : l'angle du bras, E : le coude ; le poignet fait le reste
const KAEL_K = (S, o = {}) => { const t = o.t ?? NEUTRAL.t, Ar = o.A ?? S - 12, E = o.E ?? 16, q = Object.assign({ a1: -46, e1: 34 }, o, { a2: Ar - t * 0.6, e2: E, w: S - Ar - E }); delete q.A; delete q.E; return P(q); };
const KAEL_TP = (s, e, r, dt, ds, a, b, g, o) => [hit(s, e, ['tip'], r, dt, a, b + 4, g + 2, Object.assign({ t: 'l', ts: 1 }, o)), hit(s, e, ['mid', 'w2'], r * 1.05, ds, a, b - 2, g - 6, Object.assign({ t: 'l' }, o))];
// Nyx : le bras de devant tendu, la griffe dans son prolongement ; le bras libre en arrière
const NYX_P = (a2, o) => P(Object.assign({ e2: 0, w: 0, a1: -40, e1: 60 }, o, { a2 }));
const TUCK_N = { l1: -20, k1: 80, l2: 30, k2: 90 };
// la pointe de l'arme frappe plus fort, le reste moins (comme une épée qu'on tient au bout des doigts)
const tipper = (M, s, e, r, tip, sour, a, b, g, el) => tune(M, {}, [hit(s, e, ['tip'], r, tip, a, b + 4, g + 2, { t: el }), hit(s, e, ['mid', 'w2'], r * 1.05, sour, a, b - 2, g - 6, { t: el })]);

const MOVES = {
  // Kael : tous ses coups sont des arcs d'épée amples ; la pointe (tip) frappe plus fort que le milieu de la lame
  // Kael : la prise et les lancers de Marth (prise 6, en courant 8 ; lancers 4 / 4 / 5 / 4) ; ses coups sont dans 45-signes.js
  kael: { arch: 'sword', tempo: 1, pum: { d: 1.6, cd: 10, t: 'l' }, mv: (C, b, dm) => Object.assign(grabMv(C, { s: 6 }), {
    fthrow: thrw(b, 'fthrow', { d: 4, a: 45, b: 65, g: 62, t: 'l' }), bthrow: thrw(b, 'bthrow', { d: 4, a: 45, b: 60, g: 80 }),
    uthrow: thrw(b, 'uthrow', { d: 5, a: 90, b: 70, g: 72 }), dthrow: thrw(b, 'dthrow', { d: 4, a: 75, b: 55, g: 40 }) }) },
  // Lyse : la prise et les lancers de Sheik (prise 6-7, finie à 36 ; en courant 8, finie à 44 ; chaque lancer : un coup puis le lancer,
  // avant 20 / 22, arrière 15 / 17, haut 19 / 21, bas 26 / 30) ; ses autres coups sont dans 45-signes.js
  lyse: { arch: 'light', tempo: 0.85, pum: { d: 1, cd: 6, t: 'v' }, mv: (C, b, dm) => { const GD = P(STYLE.lyse.idle(0)), G = P({ t: 28, x: 14, a1: 64, e1: 6, a2: 18, e2: 26, w: -70, l1: -32, k1: 18, l2: 36, k2: 24 });
    const KS = { y: 6, l1: -8, k1: 6 }, A = (...a) => P(Object.assign({}, ...a)), D = { a1: 40, e1: 10, a2: 10, e2: 30, w: -70 };
    const gm = grabMv(C, { s: 6, act: 1, f: 36, r: 0.085 });  // en courant : la pose qui se tend descend un peu, les pieds touchent le sol
    gm.dgrab = Object.assign({}, gm.dgrab, { pose: gm.dgrab.pose.map(([f, q, e], i) => [f, i === 1 ? Object.assign({}, q, { y: q.y + 6 }) : q, e]) });
    return Object.assign(gm, rapidJab(C, b, dm, 'v'), {
    // avant : le genou armé, un coup de pied qui le cueille (20) puis le repousse (22)
    fthrow: { f: 39, thr: { f: 22, d: 2, a: 45, b: 60, g: 55, t: 'v', pre: [[20, 5]] }, pose: [[0, G], [12, A(D, KS, { t: -6, x: 6, a1: 60, e1: 20, l2: 70, k2: 110 })],
      [20, A(D, KS, { t: -20, x: 6, l2: 100, k2: 0 }), 'o'], [26, A(D, KS, { t: -20, x: 6, l2: 98, k2: 4 })], [39, GD]] },
    // arrière : elle le fait passer derrière elle (12), puis un coup de pied arrière (15) qui l'envoie (17)
    bthrow: { f: 35, thr: { f: 17, d: 2, a: 45, b: 58, g: 70, t: 'v', pre: [[15, 5]], at: f => [Math.cos(Math.min(1, f / 12) * Math.PI) * 0.95, Math.sin(Math.min(1, f / 12) * Math.PI) * 40] },
      pose: [[0, G], [8, A({ t: -10, a1: 160, e1: 0, a2: 150, e2: 10, w: -40 })], [12, A({ t: 20, a1: -40, e1: 20, a2: 40, e2: 40, w: -6 })],
        [15, A({ t: 40, h: 10, a1: -20, e1: 30, a2: 60, e2: 30, w: 0, y: 8, l2: 10, k2: 8, l1: -100, k1: 0 }), 'o'], [22, A({ t: 38, h: 10, a1: -20, e1: 30, a2: 60, e2: 30, w: 0, y: 8, l2: 10, k2: 8, l1: -96, k1: 4 })], [35, GD]] },
    // haut : ramassée, elle le soulève puis le jette au-dessus d'elle, bras tendus (19, 21)
    uthrow: { f: 49, thr: { f: 21, d: 3, a: 90, b: 70, g: 50, t: 'v', pre: [[19, 3]], at: f => [0.9 - Math.min(1, f / 19) * 0.6, Math.min(1, f / 19) * 110] },
      pose: [[0, G], [10, A({ t: 20, y: 34, a1: 20, e1: 40, a2: 10, e2: 40, w: -40, l1: -30, k1: 60, l2: 40, k2: 70 })], [19, A({ t: -10, y: 4, a1: 176, e1: 0, a2: 168, e2: 10, w: 0, l1: -12, k1: 4, l2: 12, k2: 4 }), 'o'],
        [26, A({ t: -10, y: 4, a1: 178, e1: 2, a2: 170, e2: 12, w: 0, l1: -12, k1: 4, l2: 12, k2: 4 })], [49, GD]] },
    // bas : elle le plaque au sol (10), le piétine (26) puis le relève d'un coup de pied (30)
    dthrow: { f: 53, thr: { f: 30, d: 3, a: 80, b: 60, g: 45, t: 'v', pre: [[26, 3]] },
      pose: [[0, G], [10, A({ t: 50, y: 30, a1: 40, e1: 20, a2: 30, e2: 30, w: -40, l1: -40, k1: 40, l2: 50, k2: 70 })], [20, A({ t: 50, y: 30, a1: 40, e1: 20, a2: 30, e2: 30, w: -40, l1: -40, k1: 40, l2: 50, k2: 70 })],
        [26, A(KS, { t: 0, a1: -40, e1: 40, a2: 40, e2: 40, w: -6, l2: 70, k2: 30 }), 'o'], [30, A(KS, { t: -16, a1: -50, e1: 30, a2: 30, e2: 40, w: -6, l2: 120, k2: 0 }), 'o'],
        [38, A(KS, { t: -14, a1: -50, e1: 30, a2: 30, e2: 40, w: -6, l2: 116, k2: 4 })], [53, GD]] } }); } },
  // Gorrok : la prise et les lancers de Ganondorf (prise 8-10, finie à 38 ; en courant 10, finie à 46 ; avant : un coup de poing puis le
  // lancer à 11 ; arrière : un coup de coude derrière, lancé à 12 ; haut : un coup qui le soulève à 11 ; bas : plaqué au sol à 23) ;
  // ses autres coups sont dans 45-signes.js
  gorrok: { arch: 'heavy', tempo: 1.22, pum: { d: 1.6, cd: 14 }, mv: (C, b, dm) => { const G = P({ t: 30, x: 12, a1: 40, e1: 30, a2: 46, e2: 6, w: 90, l1: -26, k1: 16, l2: 34, k2: 24 }), GD = P(STYLE.gorrok.idle(0));
    const A = (...a) => P(Object.assign({}, ...a)), WD = { y: 30, l1: -40, k1: 10, l2: 46, k2: 50 }, LG = { y: 36, l1: -52, k1: 4, l2: 60, k2: 70 };
    const gm = grabMv(C, { s: 8, act: 2, f: 38, r: 0.12, pose: G });  // en courant : la pose qui se tend descend un peu, les pieds touchent le sol
    gm.dgrab = Object.assign({}, gm.dgrab, { pose: gm.dgrab.pose.map(([f, q, e], i) => [f, i === 1 ? Object.assign({}, q, { y: q.y + 7 }) : q, e]) });
    return Object.assign(gm, {
      fthrow: { f: 39, thr: { f: 11, d: 8, a: 45, b: 60, g: 70, pre: [[9, 5]] }, pose: [[0, G], [6, A({ t: 10, a1: 40, e1: 30, a2: -20, e2: 100 }, WD)], [9, A({ t: 36, x: 14, a1: -40, e1: 20, a2: 84, e2: 0 }, LG), 'o'], [16, A({ t: 34, x: 14, a1: -40, e1: 20, a2: 86, e2: 4 }, LG)], [39, GD]] },
      bthrow: { f: 49, thr: { f: 12, d: 5, a: 45, b: 65, g: 80, pre: [[10, 5]], at: f => [Math.cos(Math.min(1, f / 9) * Math.PI) * 0.95, Math.sin(Math.min(1, f / 9) * Math.PI) * 50] },
        pose: [[0, G], [6, A({ t: 0, a1: 140, e1: 30, a2: 120, e2: 40 }, WD)], [10, A({ t: -20, a1: -60, e1: 60, a2: -80, e2: 20 }, WD, { x: -8 }), 'o'], [20, A({ t: -18, a1: -60, e1: 60, a2: -80, e2: 24 }, WD, { x: -8 })], [49, GD]] },
      uthrow: { f: 43, thr: { f: 11, d: 3, a: 90, b: 70, g: 60, pre: [[9, 10]], at: f => [0.9 - Math.min(1, f / 9) * 0.4, Math.min(1, f / 9) * 100] },
        pose: [[0, G], [5, A({ t: 30, a1: 20, e1: 40, a2: 10, e2: 50 }, WD, { y: 40 })], [9, A({ t: -8, a1: 170, e1: 10, a2: 176, e2: 10 }, { y: 8, l1: -16, k1: 6, l2: 18, k2: 6 }), 'o'], [18, A({ t: -8, a1: 172, e1: 12, a2: 178, e2: 12 }, { y: 8, l1: -16, k1: 6, l2: 18, k2: 6 })], [43, GD]] },
      dthrow: { f: 39, thr: { f: 23, d: 7, a: 80, b: 60, g: 40 }, pose: [[0, G], [10, A({ t: -10, a1: 170, e1: 10, a2: 170, e2: 10 }, WD, { y: 20 })], [23, A({ t: 50, a1: 70, e1: 10, a2: 76, e2: 10 }, LG, { y: 44 }), 'o'], [30, A({ t: 48, a1: 70, e1: 10, a2: 76, e2: 10 }, LG, { y: 44 })], [39, GD]] } }); } },
  // Astra : tout passe par le bâton, tenu à deux mains ; il balaie, tournoie et frappe de sa pointe, où l'étoile éclate
  astra: { arch: 'fighter', tempo: 1, pum: { d: 1.3, cd: 9, t: 'a' }, mv: (C, b, dm) => { const GD = P(STYLE.astra.idle(0)), A = (...a) => Object.assign({}, ...a);
    // le bâton reste dressé dans la main de derrière : w calculé pour que le bâton garde l'angle sa (180 = droit vers le ciel)
    const S = (...a) => { const q = A({ a2: 30, e2: 52, sa: 180 }, ...a); q.w = q.sa - (q.a2 + q.e2 + (q.t || 0) * 0.6); delete q.sa; return P(q); };
    const ST = { l1: -30, k1: 16, l2: 34, k2: 24 }, LG = { y: 20, l1: -44, k1: 6, l2: 50, k2: 50 };
    const G = S({ t: 24, x: 16, a1: 76, e1: 6 }, ST);
    const gm = grabMv(C, { s: 7, act: 1, f: 38, r: 0.1, hand: 'w1', pose: G });  // Palutena : la prise sort à 7, en courant à 10
    gm.dgrab = Object.assign({}, gm.dgrab, { pose: gm.dgrab.pose.map(([f, q, e], i) => [f, i === 1 ? Object.assign({}, q, { y: q.y + 5 }) : q, e]) });
    return Object.assign(gm, rapidJab(C, b, dm, 'a'), {
      // les lancers de Palutena, raccourcis (retour de Nolan : ceux de Palutena, lâchés à 17-25 images, semblaient figer le jeu) et donnés au bâton
      // avant : elle arme le bâton puis le balaie devant elle, l'éclat le repousse (12)
      fthrow: { f: 36, thr: { f: 12, d: 9, a: 45, b: 60, g: 60, t: 'a' }, pose: [[0, G], [6, S({ t: -10, x: -4, a1: 60, e1: 60, a2: 150, e2: 30, sa: 200 }, ST)], [12, S({ t: 22, x: 12, a1: 70, e1: 40, a2: 96, e2: 0, sa: 90 }, LG), 'o'],
        [18, S({ t: 20, x: 12, a1: 70, e1: 40, a2: 90, e2: 4, sa: 84 }, LG)], [36, GD]] },
      // arrière : elle pivote, le fait passer derrière elle et le chasse d'un revers du bâton (14)
      bthrow: { f: 40, thr: { f: 14, d: 10, a: 45, b: 65, g: 70, t: 'a', at: f => [Math.cos(Math.min(1, f / 12) * Math.PI) * 0.95, Math.sin(Math.min(1, f / 12) * Math.PI) * 40] },
        pose: [[0, G], [7, S({ t: 4, h: -10, a1: 140, e1: 20, a2: 160, e2: 10, sa: 180 }, ST)], [14, S({ t: -20, x: -10, h: -6, a1: -60, e1: 30, a2: -96, e2: 0, sa: -96 }, ST, { l1: -50, k1: 40 }), 'o'],
          [20, S({ t: -18, x: -10, h: -6, a1: -60, e1: 30, a2: -92, e2: 4, sa: -92 }, ST, { l1: -50, k1: 40 })], [40, GD]] },
      // haut : accroupie, elle le soulève au bout du bâton et le lance au-dessus d'elle (12)
      uthrow: { f: 40, thr: { f: 12, d: 8, a: 90, b: 62, g: 80, t: 'a', at: f => [0.9 - Math.min(1, f / 10) * 0.4, Math.min(1, f / 10) * 90] },
        pose: [[0, G], [5, S({ t: 18, a1: 40, e1: 60, a2: 60, e2: 30, sa: 70 }, ST, { y: 18 })], [12, S({ t: -8, h: -14, a1: 160, e1: 10, a2: 174, e2: 0, sa: 180 }, ST), 'o'], [18, S({ t: -8, h: -14, a1: 160, e1: 10, a2: 172, e2: 4, sa: 178 }, ST)], [40, GD]] },
      // bas : elle le plaque au sol et frappe du bout du bâton (16)
      dthrow: { f: 38, thr: { f: 16, d: 5, a: 75, b: 60, g: 40, t: 'a' },
        pose: [[0, G], [8, S({ t: -6, h: -8, a1: 120, e1: 30, a2: 160, e2: 10, sa: 190 }, ST)], [16, S({ t: 34, a1: 60, e1: 20, a2: 60, e2: 0, sa: 20 }, LG, { y: 34 }), 'o'], [22, S({ t: 32, a1: 62, e1: 20, a2: 62, e2: 4, sa: 22 }, LG, { y: 34 })], [38, GD]] } }); } },
  volt: { arch: 'fighter', tempo: 1.05, pum: { d: 1.3, cd: 12, t: 'e' }, mv: (C, b, dm) => { const GD = P(STYLE.volt.idle(0)), A = (...a) => P(Object.assign({}, ...a));
    const ST = { l1: -24, k1: 14, l2: 28, k2: 18 }, LG = { y: 22, l1: -46, k1: 6, l2: 52, k2: 50 }, G = A({ t: 26, x: 18, a1: 30, e1: 70, a2: 72, e2: 6 }, ST);
    const gm = grabMv(C, { s: 6, act: 1, f: 36, r: 0.12, pose: G });  // la prise de Mega Man : elle sort à 6, en courant à 9
    gm.dgrab = Object.assign({}, gm.dgrab, { pose: gm.dgrab.pose.map(([f, q, e], i) => [f, i === 1 ? Object.assign({}, q, { y: q.y + 6 }) : q, e]) });
    return Object.assign(gm, {
      // les lancers de Mega Man ; avant : un direct du poing qui le repousse (10)
      fthrow: { f: 31, thr: { f: 10, d: 8, a: 45, b: 60, g: 66, t: 'e' }, pose: [[0, G], [6, A({ t: -6, x: -4, a1: 40, e1: 90, a2: 30, e2: 120 }, ST)], [10, A({ t: 26, x: 16, a1: -30, e1: 40, a2: 88, e2: 0 }, LG), 'o'], [16, A({ t: 24, x: 16, a1: -30, e1: 40, a2: 86, e2: 4 }, LG)], [31, GD]] },
      // arrière : il le fait passer par-dessus sa tête et le plaque derrière lui (18)
      bthrow: { f: 42, thr: { f: 18, d: 11, a: 45, b: 60, g: 78, t: 'e', at: f => [Math.cos(Math.min(1, f / 16) * Math.PI) * 0.95, Math.sin(Math.min(1, f / 16) * Math.PI) * 90] },
        pose: [[0, G], [8, A({ t: 0, h: -10, a1: 170, e1: 10, a2: 176, e2: 10 }, ST)], [18, A({ t: -30, x: -10, a1: -110, e1: 20, a2: -100, e2: 20 }, ST, { l1: -50, k1: 30, y: 16 }), 'o'], [24, A({ t: -28, x: -10, a1: -108, e1: 24, a2: -98, e2: 24 }, ST, { l1: -50, k1: 30, y: 16 })], [42, GD]] },
      // haut : il le soulève et le lance au-dessus de lui, les deux poings au ciel (12)
      uthrow: { f: 38, thr: { f: 12, d: 7, a: 90, b: 70, g: 62, t: 'e', at: f => [0.9 - Math.min(1, f / 10) * 0.5, Math.min(1, f / 10) * 100] },
        pose: [[0, G], [5, A({ t: 20, a1: 30, e1: 80, a2: 40, e2: 80 }, ST, { y: 20 })], [12, A({ t: -6, h: -12, a1: 172, e1: 4, a2: 176, e2: 4 }, ST), 'o'], [18, A({ t: -6, h: -12, a1: 170, e1: 8, a2: 174, e2: 8 }, ST)], [38, GD]] },
      // bas : il le plaque au sol puis l'écrase d'un coup de poing électrique (17)
      dthrow: { f: 38, thr: { f: 17, d: 4.5, a: 70, b: 60, g: 40, t: 'e' },
        pose: [[0, G], [8, A({ t: -4, a1: 150, e1: 30, a2: 160, e2: 30 }, ST)], [17, A({ t: 40, a1: 20, e1: 30, a2: 60, e2: 0 }, LG, { y: 40 }), 'o'], [24, A({ t: 38, a1: 22, e1: 30, a2: 62, e2: 4 }, LG, { y: 40 })], [38, GD]] } }); } },
  brasa: { arch: 'fighter', tempo: 0.9, pum: { d: 1.2, cd: 7, t: 'f' }, mv: (C, b, dm) => Object.assign(grabMv(C, { s: 6, f: 30, r: 0.095 }), {
    // deux coups de pied de suite
    ftilt: { f: 30, pose: [[0, P()], [3, P({ t: -4, l2: 50, k2: 90, a1: 40, a2: 20 })], [5, P({ t: -16, l2: 84, k2: 0, l1: -4, k1: 6, a1: 60, e1: 20, a2: -20, e2: 40 }), 'o'], [8, P({ t: -6, l2: 44, k2: 90, a1: 40, a2: 20 })], [11, P({ t: -22, l2: 96, k2: -2, l1: -4, k1: 6, a1: 74, e1: 20, a2: -24, e2: 40 }), 'o'], [16, P({ t: -22, l2: 94, k2: 2, l1: -4, k1: 6, a1: 74, e1: 20, a2: -24, e2: 40 })], [30, P()]],
      hits: [hit(5, 6, ['f2', 'k2'], C.h * 0.1, 4 * dm, 361, 10, 25, { id: 1, t: 'f' }), hit(11, 13, ['f2', 'k2'], C.h * 0.1, 6 * dm, 361, 30, 92, { id: 2, t: 'f' })] },
    jab3: tune(b.jab3, {}, [hit(6, 8, ['f2', 'k2'], C.h * 0.1, 5 * dm, 45, 58, 95, { t: 'f' })]),
    fthrow: thrw(b, 'fthrow', { d: 9, a: 40, b: 65, g: 60, t: 'f' }), bthrow: thrw(b, 'bthrow', { d: 9, a: 45, b: 58, g: 76, t: 'f' }),
    uthrow: thrw(b, 'uthrow', { d: 7, a: 90, b: 65, g: 55 }), dthrow: thrw(b, 'dthrow', { d: 6, a: 85, b: 45, g: 35, t: 'f' }) }) },
  morgane: { arch: 'heavy', tempo: 1.1, pum: { d: 2.2, cd: 12, t: 'w' }, mv: (C, b) => Object.assign(grabMv(C, { s: 9, act: 1, f: 36, r: 0.11 }), {  // prise et lancers de Cloud (ultimateframedata) : prise 9-10, finie à 36
    fsmash: tune(b.fsmash, {}, b.fsmash.hits.map(h => Object.assign({}, h, { d: h.d * 1.1, b: h.b + 4 }))),  // l'ancre : lente et très lourde
    dair: tune(b.dair, {}, b.dair.hits.map((h, i) => Object.assign({}, h, i ? {} : { b: h.b + 8, d: h.d + 2 }))),
    fthrow: Object.assign(thrw(b, 'fthrow', { f: 9, d: 3, a: 45, b: 62, g: 70, pre: [[7, 4]] }), { f: 35 }), bthrow: Object.assign(thrw(b, 'bthrow', { f: 15, d: 3, a: 45, b: 60, g: 84, pre: [[13, 3]] }), { f: 31 }),
    uthrow: Object.assign(thrw(b, 'uthrow', { f: 15, d: 4, a: 90, b: 66, g: 66, pre: [[8, 2], [13, 2.5]] }), { f: 50 }), dthrow: Object.assign(thrw(b, 'dthrow', { f: 18, d: 7, a: 70, b: 60, g: 50, t: 'w' }), { f: 43 }) }) },
  // Nyx : ses mains deviennent de grandes griffes d'ombre quand elle frappe ; les coups touchent sur toute la griffe
  // Nyx (Mewtwo) : prise 7-8 (finie à 39), en courant 10 ; lancers de Mewtwo : avant = elle le jette puis tire cinq petites boules d'ombre,
  // arrière 30, haut 43 (le lancer qui éjecte), bas 16 puis 18. Les coups normaux sont dans 45-signes.js (SIG.nyx).
  nyx: { arch: 'fighter', tempo: 1, pum: { d: 1.3, cd: 6, t: 'd' }, mv: (C, b, dm) => Object.assign(grabMv(C, { s: 7, f: 39, r: 0.11 }), rapidJab(C, b, dm, 'd'), {
    fthrow: Object.assign(thrw(b, 'fthrow', { f: 19, d: 3, a: 45, b: 50, g: 40, t: 'd' }), { f: 81,
      on: (S, F, f) => { if ([33, 40, 47, 54, 61].includes(f)) spawnProj(S, F, { k: 'sball', dx: 60, dy: -100, vx: 17, life: 30, r: 14, d: 2, a: 40, b: 40, kg: 20, t: 'd' }); } }),
    bthrow: Object.assign(thrw(b, 'bthrow', { f: 30, d: 10, a: 45, b: 60, g: 74, t: 'd' }), { f: 54 }),
    uthrow: Object.assign(thrw(b, 'uthrow', { f: 43, d: 12, a: 90, b: 70, g: 92, t: 'd' }), { f: 79 }),
    dthrow: Object.assign(thrw(b, 'dthrow', { f: 18, d: 5, a: 75, b: 60, g: 45, pre: [[16, 4]], t: 'd' }), { f: 41 }) }) },
  // Pip : la prise et les lancers de Falco (prise 6, finie à 34 ; lancers : un coup puis le lancer)
  pip: { arch: 'light', tempo: 0.85, pum: { d: 1.3, cd: 5 }, mv: (C, b, dm) => Object.assign(grabMv(C, { s: 6, f: 34, r: 0.13 }), rapidJab(C, b, dm, 'v'), {
    fthrow: Object.assign(thrw(b, 'fthrow', { f: 12, d: 3, a: 45, b: 60, g: 60, pre: [[10, 4]] }), { f: 33 }),
    bthrow: Object.assign(thrw(b, 'bthrow', { f: 11, d: 3, a: 45, b: 60, g: 75, pre: [[9, 6]] }), { f: 41 }),
    uthrow: Object.assign(thrw(b, 'uthrow', { f: 9, d: 4, a: 90, b: 70, g: 70, pre: [[7, 4]] }), { f: 38 }),
    dthrow: Object.assign(thrw(b, 'dthrow', { f: 33, d: 3, a: 80, b: 60, g: 45, pre: [[26, 2]] }), { f: 43 }) }) },
  // Sable : la prise au fouet plasma de ZSS (longue, 15-25) et ses lancers
  sable: { arch: 'light', tempo: 1, pum: { d: 1.3, cd: 5 }, mv: (C, b) => Object.assign(grabMv(C, { s: 15, act: 10, f: 58, dx: 110, r: 0.12, teth: 'm' }), {
    fthrow: Object.assign(thrw(b, 'fthrow', { f: 9, d: 4, a: 33, b: 58, g: 75, pre: [[8, 5]], t: 'e' }), { f: 39 }),
    bthrow: Object.assign(thrw(b, 'bthrow', { f: 11, d: 6, a: 45, b: 72, g: 45, pre: [[9, 2]], t: 'e' }), { f: 47 }),
    uthrow: Object.assign(thrw(b, 'uthrow', { f: 5, d: 8, a: 73, b: 65, g: 93, pre: [[3, 2]], t: 'e' }), { f: 55 }),
    dthrow: Object.assign(thrw(b, 'dthrow', { f: 22, d: 4, a: 75, b: 90, g: 60, pre: [[20, 4]] }), { f: 59 }) }) },

};
