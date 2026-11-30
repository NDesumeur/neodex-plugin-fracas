// 11. Bastion, la tortue-forteresse : à quatre pattes (body 'quad'), le plus lourd de tous. Un gros bulbe de fleur pousse sur sa carapace :
// il se bat avec les deux lianes qui en sortent (fouets, balayages, grappin), crache des graines, lance des feuilles et des spores.
// Repères des poses à quatre pattes (fkQuad, 40-rig.js) : t = 8 le buste à l'horizontale (t < 0 : il se cabre), h tourne la tête
// (h > 0 : vers l'avant et le bas), a = 30 une patte avant droite sous l'épaule (plus : vers l'avant), l et k les pattes arrière.
const Q4 = o => P(Object.assign({ t: 8, h: 0, x: 0, y: 0, a1: 30, e1: 0, a2: 30, e2: 0, l1: 0, k1: 0, l2: 0, k2: 0, w: 0 }, o));
const BAS = (() => {
  const B = Q4(), H = 112;
  // rentré dans la carapace : le corps posé au sol, la tête et les pattes rentrées sous le bord
  // (pl : déjà posé, on ne replie pas les pattes vers le sol)
  const SHELL = Q4({ y: 20, h: -72, a1: -60, e1: 560, a2: -56, e2: 560, l1: 90, k1: 172, l2: 86, k2: 168, pl: 1 });
  const TUCK = Q4({ h: -72, a1: -60, e1: 560, a2: -56, e2: 560, l1: 90, k1: 172, l2: 86, k2: 168 });
  const GP = Q4({ t: 16, h: 42, x: 10 });
  return { B, H, SHELL, TUCK, GP };
})();
// les lianes : un coup à lianes dit, image par image, où est le bout de chaque liane (x vers l'avant, y négatif vers le haut).
// Elles partent du bulbe (VO). Les zones qui frappent vont du milieu de la liane jusqu'à son bout ; le dessin suit les mêmes points.
// SC : Bastion a la taille d'Herbizarre (retour de Nolan), toutes ses lianes sont à cette échelle
const SC = 1.1, VO = [-6, -140], NAIR_R = 84, UAIR_Y = -274, UAIR_R = 100;
const vineAt = (V, f) => { if (f <= V[0][0]) return [V[0][1], V[0][2]]; for (let i = 1; i < V.length; i++) if (f <= V[i][0]) { const a = V[i - 1], b = V[i], k = (f - a[0]) / (b[0] - a[0] || 1); return [a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; } const z = V[V.length - 1]; return [z[1], z[2]]; };
const vin = (...k) => [[0, VO[0], VO[1]]].concat(k.map(([f, x, y]) => [f, x * SC, y * SC]));
const vback = f => [f, VO[0], VO[1]];
// sw : un bout de liane plus fort (une pointe qui claque), testé avant le reste de la liane
function vineHB(vines, s, e, r, d, a, b, g, o = {}) { const out = [];
  for (let f = s; f <= e; f++) for (const V of vines) { const p = vineAt(V, f), m = [VO[0] + (p[0] - VO[0]) * 0.4, VO[1] + (p[1] - VO[1]) * 0.4];
    if (o.sw) out.push(Object.assign({ s: f, e: f, x: p[0], y: p[1], r: r * 1.15, t: 'n', ax: o.ax }, o.ex, o.sw, { id: o.id | 0 }));
    out.push(Object.assign({ s: f, e: f, x: m[0], y: m[1], x2: p[0], y2: p[1], r, d, a, b, g, t: 'n', id: o.id | 0, ax: o.ax }, o.ex)); }
  return out; }
// une colonne de pollen qui jaillit du bulbe, droit vers le haut
const bloomHB = (s, e, y1, y2, r, d, a, b, g, o = {}) => [{ s, e, x: VO[0] + 4, y: y1 * SC, x2: VO[0] + 4, y2: y2 * SC, r, d, a, b, g, t: 'n', id: o.id | 0 }];
function quakeAt(S, F, dx) { evt(S, { t: 'quake', x: F.x + dx * F.face, y: F.y, p: F.port }); }
// les coups de base de Bastion (à la place du kit à mains nues)
// les coups de base de Bastion : ceux d'Herbizarre (Smash Ultimate, REF-SSBU.md), image par image et à sa portée
function bastionKit(C, o) {
  const { B, H, SHELL, TUCK, GP } = BAS, D = o.dm || 1, R = k => H * k, t = { t: 'n' };
  // deux lianes qui tournoient devant lui (l'incliné avant, le neutre aérien) : leurs bouts montent et descendent à tour de rôle
  const whirl = (f0, f1, x, y, back) => { const a = [], b = []; for (let f = f0, i = 0; f <= f1; f += 2, i++) { const u = i % 2 ? 1 : -1;
    a.push([f, x, y + u * 34]); b.push([f, back ? -x : x - 14, y - u * 34]); } return [vin(...a, vback(f1 + 6)), vin(...b, vback(f1 + 6))]; };
  const K = {
    // jab 1 (7-8) et 2 (5-6) : une liane puis l'autre claquent devant lui ; le jab 2 enchaîne sur la rafale
    jab: { f: 27, nx: 'jab2', nw: 10, vines: [vin([4, 70, -110], [7, 150, -72], [10, 140, -68], vback(16))], pose: [[0, B], [7, Q4({ t: 12, h: 16, x: 4 }), 'o'], [12, Q4({ t: 11, h: 14, x: 4 })], [27, B]] },
    jab2: { f: 27, nx: 'jabr', nw: 8, vines: [vin([2, 60, -60], [5, 150, -40], [9, 140, -40], vback(16))], pose: [[0, Q4({ t: 11, h: 14, x: 4 })], [5, Q4({ t: 14, h: 22, x: 6 }), 'o'], [12, Q4({ t: 13, h: 20, x: 6 })], [27, B]] },
    // la rafale : A gardé, les lianes fouettent sans arrêt devant lui (0,5 par coup, toutes les 3 images), puis la fin (4, 2 %)
    jabr: { f: 6, vines: [vin([1, 150, -100], [3, 160, -40], [5, 150, -100]), vin([1, 140, -40], [3, 150, -100], [5, 140, -40])], pose: [[0, Q4({ t: 14, h: 22, x: 6 })], [3, Q4({ t: 15, h: 24, x: 7 })], [6, Q4({ t: 14, h: 22, x: 6 })]],
      on: (S, F, f, K) => { if (f < 5) return; if ((K.hold(B_A) || F.bb[0] > 0) && (F.m.n | 0) < 16) { F.af = 0; F.hit = []; F.m.n = (F.m.n | 0) + 1; } else startMove(S, F, 'jabf'); } },
    jabf: { f: 39, vines: [vin([2, 60, -80], [4, 180, -70], [8, 170, -66], vback(18)), vin([2, 50, -50], [4, 175, -44], [8, 168, -42], vback(18))], pose: [[0, Q4({ t: 14, h: 22, x: 6 })], [4, Q4({ t: 18, h: 30, x: 10 }), 'o'], [12, Q4({ t: 17, h: 28, x: 10 })], [39, B]] },
    // incliné avant : les deux lianes tournoient loin devant (10 à 20, 1,5 chaque), un dernier coup à 22
    ftilt: { f: 45, vines: whirl(8, 22, 175, -70), pose: [[0, B], [6, Q4({ t: 2, h: -14, x: -4 })], [10, Q4({ t: 14, h: 24, x: 8 }), 'o'], [24, Q4({ t: 13, h: 22, x: 8 })], [45, B]] },
    // incliné haut : une liane fait un grand arc au-dessus de lui, de devant vers derrière (7-13)
    utilt: { f: 32, vines: [vin([5, 120, -50], [7, 115, -120], [9, 90, -230], [11, 0, -275], [13, -90, -230], [15, -120, -150], vback(22))], pose: [[0, B], [5, Q4({ t: 4, h: -20, y: 4 })], [11, Q4({ t: 6, h: -30, y: 2 }), 'o'], [32, B]] },
    // incliné bas : tapi, la liane file au ras du sol (4-6)
    dtilt: { f: 31, vines: [vin([2, 60, -40], [4, 175, -12], [8, 168, -12], vback(16))], pose: [[0, B], [2, Q4({ y: 14, t: 16, h: 20 })], [5, Q4({ y: 16, t: 18, h: 30, x: 6 }), 'o'], [12, Q4({ y: 16, t: 18, h: 28, x: 6 })], [31, B]] },
    // en courant : la carapace lancée en avant comme un bélier, fort au début (4-11), moins ensuite (12-19)
    dashatk: { f: 43, keepv: 1, slide: 1, on: (S, F, f) => { F.vx *= f < 18 ? 0.96 : 0.84; }, pose: [[0, Q4({ t: 14 })], [4, Q4({ t: 20, h: 24, x: 18, y: 4 }), 'o'], [19, Q4({ t: 20, h: 22, x: 18, y: 4 })], [43, B]],
      hits: [hit(4, 11, ['sh', 'hd'], R(0.19), 12 * D, 74, 70, 57, Object.assign({ id: 1 }, t)), hit(12, 19, ['sh', 'hd'], R(0.17), 10 * D, 73, 60, 57, Object.assign({ id: 1 }, t))] },
    // smash avant : il recule, rentre la tête, puis la lance en avant de tout son poids (15-18, puis 19-20 plus faible)
    fsmash: { f: 59, chg: 9, pose: [[0, B], [9, Q4({ x: -14, t: 4, h: -30, y: 6 })], [15, Q4({ x: 26, t: 16, h: 46, y: 4 }), 'o'], [24, Q4({ x: 24, t: 16, h: 44, y: 4 })], [59, B]],
      hits: [hit(15, 18, ['hd', 'sh'], R(0.18), 16 * D, 361, 45, 78, Object.assign({ id: 1 }, t)), hit(19, 20, ['hd', 'sh'], R(0.16), 14 * D, 361, 40, 78, Object.assign({ id: 1 }, t))] },
    // smash haut : le bulbe gonfle longtemps, puis l'explosion de pollen part droit vers le ciel (26-29), très fort
    usmash: { f: 59, chg: 7, pose: [[0, B], [7, Q4({ y: 14, t: 8, h: -20 })], [24, Q4({ y: 18, t: 8, h: -24 })], [26, Q4({ y: -8, t: 8, h: -36 }), 'o'], [36, Q4({ y: -6, t: 8, h: -34 })], [59, B]],
      hb: bloomHB(26, 29, -50, -270, 62, 17 * D, 90, 78, 78) },
    // smash bas : les deux lianes balaient le sol devant et derrière (13-14) ; plus loin, plus fort (8 collé, 10, 12 au bout)
    dsmash: { f: 45, chg: 6, vines: [vin([10, 40, -40], [13, 178, -12], [17, 172, -12], vback(26)), vin([10, -50, -40], [13, -178, -12], [17, -172, -12], vback(26))], pose: [[0, B], [10, Q4({ y: 10, t: 8, h: -10 })], [13, Q4({ y: 14, t: 8, h: -16 }), 'o'], [45, B]],
      hits: [hit(13, 14, ['c'], R(0.3), 8 * D, 30, 30, 90, Object.assign({ id: 2 }, t))] },
    // neutre aérien : les lianes tournoient tout autour de lui (7 à 26, 1 par coup), puis le coup qui éjecte (29)
    nair: { f: 41, air: 1, ll: 16, leaves: [5, 29], pose: [[0, B], [5, Q4({ t: 8, h: 0, a1: 50, a2: 50 }), 'o'], [41, B]] },  // des feuilles tranchantes tournent autour du bulbe
    // avant aérien : les lianes tombent d'en haut devant lui (14-18)
    fair: { f: 48, box: 300, air: 1, ll: 13, vines: [vin([8, 20, -300], [12, 150, -290], [14, 250, -170], [16, 262, -50], [18, 240, 10], vback(30)), vin([8, 0, -290], [12, 130, -280], [14, 228, -160], [16, 238, -40], [18, 218, 16], vback(30))], pose: [[0, B], [8, Q4({ t: -6, h: -20 })], [16, Q4({ t: 18, h: 30 }), 'o'], [48, B]] },
    // arrière aérien : deux coups de liane derrière lui (7, puis 13 plus fort)
    bair: { f: 43, box: 300, air: 1, ll: 7, vines: [vin([3, -40, -170], [7, -215, -120], [9, -225, -80], vback(18)), vin([3, VO[0] / SC, VO[1] / SC], [9, -40, -180], [13, -225, -110], [15, -235, -70], vback(26))], pose: [[0, B], [5, Q4({ t: 12, h: 10 })], [13, Q4({ t: 0, h: -10, x: -4 }), 'o'], [43, B]] },
    // haut aérien : le bulbe souffle un jet de pollen au-dessus de lui (12-13), très fort
    uair: { f: 51, box: 260, air: 1, ll: 11, boom: [12, 14], on: (S, F, f) => { if (f === 12) { F.vx = 0; F.vy = Math.min(F.vy, -1.5); } }, pose: [[0, B], [8, Q4({ t: 10, h: -26 })], [12, Q4({ t: 8, h: -40, y: -4 }), 'o'], [51, B]] },
    // bas aérien : les deux lianes fouettent sous lui et envoient droit vers le bas (11-12)
    dair: { f: 63, box: 330, air: 1, ll: 13, blast: [11, 13], on: (S, F, f) => { if (f === 11) F.vy = Math.min(F.vy, 0); }, pose: [[0, B], [6, Q4({ t: -4, h: -24 })], [10, Q4({ r: 180, y: -20, t: 0, h: 10 }), 'o'], [30, Q4({ r: 180, y: -20, t: 0, h: 10 })], [63, B]] },  // la tête en bas, le bulbe souffle sous lui
    // la prise : une liane qui va chercher l'adversaire loin (13) ; les lancers d'Herbizarre (5 / 12 / 5 / 7)
    grab: grabMv(C, { s: 13, f: 42, dx: 100 * SC, r: 0.13, hand: 'sh', teth: 'r', pose: GP }).grab,
    dgrab: grabMv(C, { s: 13, f: 42, dx: 100 * SC, r: 0.13, hand: 'sh', teth: 'r', pose: GP }).dgrab,
    fthrow: { f: 30, thr: { f: 10, d: 5 * D, a: 40, b: 80, g: 60 }, pose: [[0, GP], [5, Q4({ t: 4, h: -20, x: -6 })], [10, Q4({ t: 22, h: 56, x: 16 }), 'o'], [30, B]] },
    bthrow: { f: 36, thr: { f: 16, d: 12 * D, a: 42, b: 62, g: 92, at: f => [Math.cos(Math.min(1, f / 16) * Math.PI) * 0.95, Math.sin(Math.min(1, f / 16) * Math.PI) * 52] },
      pose: [[0, GP], [8, Q4({ t: -24, h: -50 })], [16, Q4({ t: -34, h: -100, x: -10 }), 'o'], [36, B]] },
    uthrow: { f: 32, thr: { f: 12, d: 5 * D, a: 88, b: 75, g: 95, at: f => [0.9 - Math.min(1, f / 12) * 0.5, Math.min(1, f / 12) * 78] },
      pose: [[0, GP], [6, Q4({ y: 10, t: 22, h: 40 })], [12, Q4({ t: -50, h: -30 }), 'o'], [32, B]] },
    dthrow: { f: 36, thr: { f: 16, d: 7 * D, a: 80, b: 44, g: 122 }, on: (S, F, f) => { if (f === 16) quakeAt(S, F, 34); }, pose: [[0, GP], [9, Q4({ y: -16, t: 4, h: -10 })], [16, Q4({ y: 16, t: 10, h: 30, x: 10 }), 'o'], [36, B]] },
    getup: { f: 36, noPlant: 1, st: (S, F) => { F.inv = 12; }, pose: [[0, SHELL], [12, Object.assign({}, SHELL, { r: 180 }), 'lin'], [24, Object.assign({}, SHELL, { r: 360 }), 'lin'], [36, B]],
      hits: [hit(10, 22, ['c'], R(0.32), 7, 361, 52, 48, { ax: 1 })] },
    ledgeatk: { f: 44, noPlant: 1, st: (S, F) => { F.m.L = F.ledge; F.inv = 22; }, on: ledgeClimb, pose: [[0, Q4({ t: -110, a1: 200, a2: 196 })], [18, Q4({ y: 14, t: 20, h: 20 })], [22, Q4({ t: 10, h: 40, x: 18 }), 'o'], [30, Q4({ t: 10, h: 38, x: 18 })], [44, B]],
      hits: [hit(20, 23, ['hd', 'sh'], R(0.16), 9, 45, 68, 22)] },
  };
  const L = (k, a, b, r, d, ang, bb, g, o) => { K[k].hb = (K[k].hb || []).concat(vineHB(K[k].vines, a, b, r, d * D, ang, bb, g, o)); };
  const ln = { ex: { w: 0, ln: 1, hl: 0.5 } };
  L('jab', 7, 8, R(0.11), 2, 361, 25, 25); L('jab2', 5, 6, R(0.11), 2, 361, 25, 20);
  for (const f of [1, 4]) L('jabr', f, f, R(0.12), 0.5, 100, 6, 0, Object.assign({ id: 10 + f }, ln));
  L('jabf', 4, 5, R(0.12), 2, 361, 46, 120);
  for (let f = 10, i = 0; f <= 20; f += 2, i++) L('ftilt', f, f, R(0.11), 1.5, 100, 18, 0, Object.assign({ id: 10 + i }, ln));
  L('ftilt', 22, 22, R(0.12), 2, 361, 55, 136, { id: 30 });
  L('utilt', 5, 13, R(0.12), 7, 92, 85, 61); L('dtilt', 4, 6, R(0.1), 5.5, 30, 50, 65);
  L('dsmash', 13, 14, R(0.12), 10, 34, 50, 77, { ax: 1, sw: { d: 12 * D, a: 30, b: 45, g: 84 } });
  // le cercle de feuilles autour du bulbe (rayon NAIR_R) : petits coups qui retiennent, puis le dernier qui éjecte
  K.nair.hb = []; for (let f = 7, i = 0; f <= 26; f += 3, i++) K.nair.hb.push(Object.assign({ s: f, e: f, x: VO[0], y: VO[1] + 10, r: NAIR_R + 34, d: 1 * D, a: 100, b: 10, g: 0, t: 'n', id: 10 + i, ax: 1 }, ln.ex));
  K.nair.hb.push({ s: 28, e: 29, x: VO[0], y: VO[1] + 10, r: NAIR_R + 38, d: 2 * D, a: 43, b: 30, g: 200, t: 'n', id: 30, ax: 1 });
  L('fair', 14, 18, R(0.11), 12, 70, 46, 81);
  K.bair.hb = vineHB([K.bair.vines[0]], 7, 9, R(0.12), 3 * D, 76, 30, 27, { id: 1, ax: 1 }).concat(vineHB([K.bair.vines[1]], 13, 15, R(0.12), 6 * D, 55, 25, 118, { id: 2, ax: 1 }));
  // le souffle sous lui : le cœur au ras du bulbe envoie vers le bas (météore), le grand nuage autour éjecte un peu
  K.dair.hb = [{ s: 11, e: 12, x: 20, y: 60, r: 42, d: 10 * D, a: 270, b: 9, g: 98, t: 'n', id: 1 }, { s: 11, e: 12, x: 20, y: 100, r: 92, d: 8 * D, a: 361, b: 8, g: 62, t: 'n', id: 1 }];
  // l'explosion au-dessus : une grosse boule de pollen (rayon UAIR_R)
  K.uair.hb = [{ s: 12, e: 13, x: VO[0] + 4, y: UAIR_Y, r: UAIR_R, d: 15 * D, a: 90, b: 64, g: 72, t: 'n', id: 1 }, { s: 12, e: 13, x: VO[0] + 4, y: VO[1] - 20, r: 44, d: 15 * D, a: 90, b: 64, g: 72, t: 'n', id: 1 }];
  return K;
}
STYLE.bastion = {  // la tortue : lente, la tête qui sort et rentre en respirant, campée sur ses quatre pattes
  idle: t => { const b = Math.sin(t * 0.03), n = Math.sin(t * 0.017); return Q4({ t: 8 + b, h: n * 10 - 4, y: b * 1.5 }); },
  walk: { t: 9, rt: 12, h: 4 },
  win: t => { const b = Math.sin(t * 0.07); return Q4({ t: -70 + b * 3, h: 40 + b * 6, a1: 190 + b * 12, a2: 150 - b * 8, e1: 30, e2: 60, y: -4 }); },
};
// le grappin (liane de Bastion, flèche-grappin d'Ysolde) : à l'image « fire », en l'air, s'il y a un rebord à portée il s'y accroche
// et tire le perso jusqu'à lui jusqu'à l'image « rel » ; sinon « miss » (le saut normal). F.m.vw garde le point d'accroche pour le dessin.
function ledgeGrapple(S, F, f, K, fire, rel, miss, rg = [320, 340]) { const C = CHARS[F.ci], st = STAGES[S.st];
  if (f === fire) { let best = -1, bd = 1e9;
    if (F.gnd < 0) st.ledges.forEach((L, i) => { const dx = (F.x - L.x) * L.side, dy = F.y - C.h * 0.85 - L.y, d = Math.hypot(dx, dy); if (dx >= -30 && dx <= rg[0] && dy >= -80 && dy <= rg[1] && d < bd) { bd = d; best = i; } });
    if (best >= 0) { const L = st.ledges[best]; F.m.vw = [L.x, L.y]; F.m.vi = best; F.face = -L.side; F.m.nograv = 1; F.vx = F.vy = 0; }
    else miss(); }
  if (F.m.vw && f > fire && f < rel) { const L = st.ledges[F.m.vi], tx = L.x + L.side * (C.r * 0.5 + 10), ty = L.y + C.h * 0.85, dx = tx - F.x, dy = ty - F.y, d = Math.hypot(dx, dy) || 1, sp = Math.min(rg[0] > 320 ? 26 : 20, d); F.vx = dx / d * sp; F.vy = dy / d * sp; }
  if (f === rel && F.m.vw) { F.m.vw = null; F.m.nograv = 0; } }
MOVES.bastion = { pum: { d: 2.6, cd: 14 } };  // pas de type : ses coups gardent les images d'Herbizarre
// le temps d'attente entre deux soins (bas B) : 45 s
const HEAL_T = 2700;
// Herbizarre : poids 96, marche 1.103, course 1.595, air 0.998, chute 1.38 / 2.208, saut en 3 images (à l'échelle du jeu)
mk({ id: 'bastion', bal: 0.95, nom: 'Bastion', titre: 'Tortue-forteresse', body: 'quad', h: 168, r: 54, w: 96, walk: 5.3, run: 10.1, dash: 11, air: 7.9, aacc: 0.45, adrag: 0.1, grav: 0.72, fall: 11.4, ffall: 17.5, jv: 17, shv: 11, djv: 16, trac: 0.85, roll: 8, jsq: 3,
  hurt: { torso: 1.15, head: 1.1, arm: 0.08, leg: 0.085 },
  // la jauge du soin (bas B) : pleine quand il peut se soigner
  gauge: F => ({ k: 1 - F.hcd / HEAL_T, col: '#8aff7a', full: F.hcd === 0 }),
  bones: { torso: 0.62, thigh: 0.14, shin: 0.13, ua: 0.15, fa: 0.185, head: 0.13, neck: 0.1, sw: 0.34 },
  kitF: bastionKit, kit: { dm: 1, el: 'n', rm: 1 },
  // ses poses à lui : rentré dans sa carapace pour se protéger, rouler, esquiver ; pendu au rebord par les pattes avant
  pz: {
    shield: () => BAS.SHELL, shst: () => BAS.SHELL,
    crouch: () => Q4({ y: 20, t: 8, h: -30 }),
    roll: (F) => Object.assign({}, BAS.SHELL, { r: Math.min(1, F.af / 26) * 360 * (F.m.dir && F.m.dir !== F.face ? -1 : 1), y: 20 }),
    tech: (F) => Object.assign({}, BAS.SHELL, { r: Math.min(1, F.af / 26) * 360, y: 20 }),
    lroll: (F) => Object.assign({}, BAS.SHELL, { r: Math.min(1, F.af / 26) * 360, y: 20 }),
    spot: () => BAS.SHELL, adodge: () => BAS.TUCK,
    ledge: (F, t) => { const s = Math.sin(t * 0.07) * 3; return Q4({ t: -116, h: 30, a1: 200 + s, a2: 196 - s, l1: 10 + s, l2: -10, k1: 20, k2: 20, y: 63, x: 20 }); },
    lget: (F) => { const k = Math.min(1, F.af / 30); return mixPose(Q4({ t: -116, h: 30, a1: 200, a2: 196, y: 63, x: 20 }), BAS.B, k); },
    getupn: (F) => { const k = Math.min(1, F.af / 24); return mixPose(Object.assign({}, BAS.SHELL, { r: -180 }), BAS.B, k); },
    knock: (F) => { const bo = F.af < 16 ? Math.abs(Math.sin(F.af * Math.PI / 8)) * Math.exp(-F.af / 6) : 0; return Object.assign({}, BAS.SHELL, { r: 180 - bo * 20, y: 74 - bo * 20 }); },
    hold: (F) => { const hp = BAS.GP; if (!F.m.pum || F.af > 9) return hp; const k = F.af < 3 ? F.af / 3 : 1 - (F.af - 3) / 6; return mixPose(hp, Q4({ t: 22, h: 66, x: 16 }), k); },  // il mord
    jsq: () => Q4({ y: 12, t: 10, h: -10 }), land: (F) => Q4({ y: 14 * Math.max(0, 1 - F.af / Math.max(1, F.ll)) + 4, t: 10 }),
  },
  spec: {
    // MITRAILLE DE GRAINES (Balle graine) : le bulbe crache des graines droit vers le haut, de 7 à 37 ; la première et la dernière
    // frappent plus (3), celles du milieu peu (1,5 puis 1,3)
    nspec: { f: 44, air: 1, ll: 16, upOnly: 1, pose: [[0, BAS.B], [6, Q4({ y: 8, t: 8, h: -30 }), 'o'], [38, Q4({ y: 6, t: 8, h: -28 })], [44, BAS.B]],
      on: (S, F, f) => { if (f >= 7 && f <= 37 && (f - 7) % 3 === 0) { const i = (f - 7) / 3, end = i === 0 || f === 37, last = f === 37;
        spawnProj(S, F, Object.assign({ k: 'seed', dx: VO[0] + 4, dy: VO[1] - 20, vx: [0, 1.2, -1, 0.6, -0.4, 1, -1.2, 0.4, -0.6, 0.8, 0][i], vy: -15, g: 0.35, life: 26, r: end ? 13 : 10,
          d: end ? 3 : i < 5 ? 1.5 : 1.3, a: last ? 70 : 90, b: last ? 100 : 30, kg: last ? 46 : 0 }, last ? {} : { w: 0 })); } } },
    // TRANCH'HERBE : une feuille tranchante qui part à l'image 24 et file loin en ralentissant ; plus elle a volé, moins elle fait mal (8 → 4)
    sspec: { f: 48, air: 1, ll: 16, pose: [[0, BAS.B], [16, Q4({ t: 4, h: -20 })], [24, Q4({ t: 14, h: 26, x: 4 }), 'o'], [48, BAS.B]],
      on: (S, F, f) => { if (f === 24) spawnProj(S, F, { k: 'leaf', dx: 36, dy: -94, vx: 13, ax: -0.12, life: 50, r: 15, d: 8, dd: 0.08, dmin: 4, a: 55, b: 54, kg: 50 }); } },
    // FOUET LIANES : les lianes jaillissent vers le haut (15-17, le bout 13, le reste 11) ; dès l'image 13, près d'un rebord, elles s'y
    // accrochent et le hissent ; pas de chute sans défense après
    uspec: { f: 47, air: 1, lg: 6, lgUp: 1, vines: [vin([8, 90, -60], [15, 60, -220], [17, 120, -300], [20, 110, -290], vback(30))],
      pose: [[0, BAS.B], [12, Q4({ t: 2, h: -30, y: -4 }), 'o'], [40, Q4({ t: 2, h: -30 })], [47, BAS.B]],
      st: (S, F) => { F.m.vw = null; },
      hb: vineHB([vin([8, 90, -60], [15, 60, -220], [17, 120, -300], [20, 110, -290], vback(30))], 15, 17, 16, 11, 80, 60, 70, { sw: { d: 13, a: 80, b: 70, g: 74 } }),
      on: (S, F, f, K) => ledgeGrapple(S, F, f, K, 13, 40, () => { if (F.gnd < 0 && !F.vb) { F.vb = 1; rise(F, 13, K.sx * 3); } }, [560, 560]) },  // comme Herbizarre : la liane va très loin, le petit élan une fois par saut
    // SÈVE (à lui, pas d'Herbizarre) : il se soigne de 1 à 20 % au hasard ; ensuite il faut attendre 45 s (la jauge sous son pourcentage)
    dspec: { f: 50, air: 1, ll: 14, util: 1, pose: [[0, BAS.B], [10, Q4({ y: 10, t: 8, h: -30 })], [18, Q4({ y: 2, t: 4, h: -40 }), 'o'], [34, Q4({ y: 4, t: 4, h: -38 })], [50, BAS.B]],
      on: (S, F, f) => { if (f !== 18) return; if (F.hcd > 0) { evt(S, { t: 'pop', x: F.x, y: F.y - 90, k: 'abs', p: F.port }); return; }
        const v = 1 + Math.floor(rnd(S) * 20); F.dmg = Math.max(0, F.dmg - v); F.hcd = HEAL_T; evt(S, { t: 'heal', x: F.x, y: F.y - 90, d: v, p: F.port }); } },
  } });
