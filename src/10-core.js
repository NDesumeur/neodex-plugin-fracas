// Noyau : constantes, hasard reproductible, outils de maths.
// Toute la partie (S) avance image par image à 60 par seconde à partir des seules touches : deux PC qui reçoivent les mêmes touches
// calculent exactement la même partie (c'est ce qui permet le jeu en ligne avec retour en arrière, « rollback »). Donc dans la simulation :
// jamais Math.random ni l'heure, seulement rnd(S).
const FPS = 60;
const rad = d => d * Math.PI / 180, deg = r => r * 180 / Math.PI;
const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
const lerp = (a, b, t) => a + (b - a) * t;
const sgn = v => v < 0 ? -1 : 1;
const EASE = { lin: t => t, io: t => t < .5 ? 2 * t * t : 1 - (-2 * t + 2) ** 2 / 2, o: t => 1 - (1 - t) ** 3, i: t => t * t * t, back: t => 1 + 2.70158 * (t - 1) ** 3 + 1.70158 * (t - 1) ** 2 };
const rnd = S => { let t = (S.rng = (S.rng + 0x6D2B79F5) | 0); t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
// les boutons d'une image de touches : { x, y } le stick (-1 à 1, au centième), { cx, cy } le second stick (-1, 0 ou 1), b les boutons
const B_A = 1, B_B = 2, B_J = 4, B_S = 8, B_G = 16, B_T = 32, B_NJ = 64, B_SH = 128;  // B_T : clavier ; B_NJ : le haut du stick ne fait pas sauter ; B_SH : deux touches de saut ensemble
const NOIN = Object.freeze({ x: 0, y: 0, cx: 0, cy: 0, b: 0 });
const inEq = (a, b) => a.x === b.x && a.y === b.y && a.cx === b.cx && a.cy === b.cy && a.b === b.b;
// une copie profonde rapide de l'état (objets et tableaux simples) : sauvegardes du rollback
const clone = o => { if (o === null || typeof o !== 'object') return o; if (Array.isArray(o)) { const r = new Array(o.length); for (let i = 0; i < o.length; i++) r[i] = clone(o[i]); return r; } const r = {}; for (const k in o) r[k] = clone(o[k]); return r; };
// une empreinte de l'état (positions, pourcentages) : les deux PC la comparent de temps en temps
const stateHash = S => { let h = 2166136261; const add = v => { h = Math.imul(h ^ (Math.round(v * 100) | 0), 16777619); }; add(S.f); for (const F of S.fs) { add(F.x); add(F.y); add(F.dmg); add(F.stocks); add(F.af); } return h >>> 0; };
