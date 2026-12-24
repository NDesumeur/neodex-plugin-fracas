// La façon de se tenir de chaque perso : sa garde au repos, sa marche et sa pose de victoire. Le reste des mouvements (course, saut,
// chute…) est commun. Rien ici ne touche à la partie : c'est seulement le dessin.
// idle(t) et win(t) donnent une pose (t en images) ; walk donne les bras, l'arme et le buste pendant la marche (s1, s2 : balancement des bras).
const STYLE = {
  kael: {  // la garde du modèle : droit, le poids sur la jambe de derrière, la lame tenue bas devant lui, pointe vers le sol en biais, la main libre près de la hanche
    idle: t => { const b = Math.sin(t * 0.045); return { t: 4, h: -3, y: 15 + b * 1.4, l1: -28, k1: 22, l2: 26, k2: 24, a1: -26, e1: 36 + b * 3, a2: 40 + b * 2, e2: 12, w: 4 - b * 2 }; },
    walk: { t: 4, h: -2, a1: -24, e1: 34, s1: 8, a2: 40, e2: 12, s2: 3, w: 4 },
    // la course du modèle : penché en avant, l'épée tenue en arrière et basse, la lame presque à l'horizontale derrière lui ; la main libre balance devant
    run: (sw, bob) => ({ t: 20 + bob * 2, h: -6 - bob, x: 6, a2: -52 + sw * 5, e2: 12, w: -42 - sw * 4, a1: 34 + sw * 34, e1: 64 - sw * 14 }),
    win: t => { const b = Math.sin(t * 0.06); return { t: -5, h: -12, y: 4, l1: -16, l2: 20, a1: -46, e1: 104, a2: 172 + b * 2, e2: 0, w: 0 }; },  // la lame levée droit vers le ciel, la main libre sur la hanche
  },
  lyse: {  // la ninja : basse, penchée, toujours prête à bondir
    idle: t => { const b = Math.sin(t * 0.14); return { t: 24, h: -14, y: 26 + b * 2.5, l1: -34, l2: 34, a1: -28, e1: 92, a2: 82 + b * 3, e2: 22, w: -6 }; },
    walk: { t: 22, h: -10, a1: -30, e1: 70, s1: 10, a2: 76, e2: 26, s2: 8, w: -6 },
    win: t => { const b = Math.sin(t * 0.08); return { t: 4, h: -6, y: 24, l1: -40, l2: 38, a1: -34, e1: 40, a2: 62 + b * 2, e2: 104, w: -12 }; },
  },
  gorrok: {  // le golem : lourd, les bras qui pendent, il respire lentement
    idle: t => { const b = Math.sin(t * 0.035); return { t: 16 + b * 1.5, h: 8, y: 14 + b * 3, l1: -22, l2: 22, a1: 12 + b * 3, e1: 20, a2: 22 + b * 3, e2: 24 }; },
    walk: { t: 18, h: 8, a1: 14, e1: 18, s1: 12, a2: 24, e2: 22, s2: 12 },
    win: t => { const b = Math.sin(t * 0.05); return { t: -4, h: -8, y: 12 + b * 3, l1: -26, l2: 26, a1: 96 + b * 4, e1: 74, a2: 102 + b * 4, e2: 70 }; },
  },
  astra: {  // la mage : droite, le bâton posé, l'autre main prête à lancer
    idle: t => { const b = Math.sin(t * 0.045); return { t: 2, h: -2, y: 5 + b * 1.5, l1: -12, l2: 16, a1: 58 + b * 4, e1: 66, a2: 30, e2: 52, w: 97 }; },
    walk: { t: 4, a1: 40, e1: 50, s1: 14, a2: 30, e2: 52, s2: 6, w: 97 },
    win: t => { const b = Math.sin(t * 0.05); return { t: -6, h: -16, y: 3, l1: -14, l2: 18, a1: 122 + b * 4, e1: 30, a2: 162 + b * 2, e2: 8, w: 0 }; },
  },
  volt: {  // l'automate : raide, il bouge par petits à-coups, les poings levés
    idle: t => { const q = Math.round(Math.sin(t * 0.05) * 2) / 2; return { t: 4, h: q * 4, y: 10 + q * 2, l1: -20, l2: 22, a1: 40, e1: 100 + q * 4, a2: 52, e2: 100 - q * 4 }; },
    walk: { t: 3, a1: 30, e1: 90, s1: 8, a2: 46, e2: 92, s2: 8 },
    win: t => { const up = Math.floor(t / 14) % 2; return { t: 0, h: up ? -8 : 0, y: 8, l1: -20, l2: 22, a1: 32, e1: 96, a2: up ? 172 : 128, e2: up ? 4 : 50 }; },
  },
  brasa: {  // le moine : bien campé, un poing devant, l'autre armé, souffle maîtrisé
    idle: t => { const b = Math.sin(t * 0.04); return { t: 6, y: 22 + b * 1.5, l1: -36, l2: 36, a1: 62 + b * 2, e1: 104, a2: 86 - b * 2, e2: 56 }; },
    walk: { t: 6, a1: 60, e1: 104, s1: 6, a2: 82, e2: 58, s2: 6 },
    // le salut : le poing dans la paume, il s'incline puis se redresse
    win: t => { const k = (1 - Math.cos(t * 0.04)) / 2; return { t: 2 + k * 22, h: k * 10, y: 10, l1: -16, l2: 18, a1: 36, e1: 58, a2: 42, e2: 52 }; },
  },
  morgane: {  // la capitaine : penchée en arrière, la main sur la hanche, l'arme sur l'épaule
    idle: t => { const b = Math.sin(t * 0.05); return { t: -2, h: b * 4, y: 6, l1: -14, l2: 22, a1: -28, e1: 112, a2: 30 + b * 2, e2: 140, w: 82 }; },
    walk: { t: -1, a1: -28, e1: 112, s1: 4, a2: 30, e2: 140, s2: 4, w: 82, sway: 3 },
    win: t => { const b = Math.sin(t * 0.3); return { t: -8, h: -14 + b * 3, y: 6, l1: -16, l2: 24, a1: -28, e1: 112, a2: 124, e2: 20, w: 0 }; },
  },
  nyx: {  // la sorcière : légère, les hanches qui ondulent, la main levée
    idle: t => { const b = Math.sin(t * 0.05); return { t: 4, h: -4 + b * 3, x: b * 3, y: 6, l1: -10, l2: 14, a1: 22 + b * 4, e1: 50, a2: 70 - b * 3, e2: 72, w: 0 }; },
    walk: { t: 3, a1: 20, e1: 46, s1: 16, a2: 70, e2: 70, s2: 6, w: 0, sway: 4 },
    win: t => { const b = Math.sin(t * 0.05); return { t: -4, h: -12, x: b * 4, y: 4, l1: -10, l2: 14, a1: 40, e1: 40, a2: 166, e2: 10, w: 0 }; },
  },
  pip: {  // le coursier : petit, il sautille sur place
    idle: t => { const b = Math.abs(Math.sin(t * 0.12)); return { t: 14, h: -6, y: 8 + b * 6, l1: -20, l2: 24, a1: 30, e1: 40, a2: 20, e2: 30 }; },
    walk: { t: 14, h: -6, a1: 30, e1: 60, s1: 30, a2: 24, e2: 60, s2: 30 },
    win: t => { const b = Math.abs(Math.sin(t * 0.12)); return { t: 0, h: -10, y: -b * 30, l1: -12, k1: 30, l2: 16, k2: 30, a1: 142, e1: 20, a2: 160 + Math.sin(t * 0.3) * 14, e2: 20, fly: 1 }; },
  },
  sable: {  // la chasseuse : de profil, en garde légère, le pistolet tenu bas devant elle
    idle: t => { const b = Math.sin(t * 0.05); return { t: 6 + b * 1.5, h: 2, y: 12 + b * 2, l1: -24, k1: 20 + b * 3, l2: 28, k2: 30 + b * 3, a1: 30, e1: 70, a2: 40, e2: 50, w: 0 }; },
    walk: { t: 8, h: 2, a1: 20, e1: 60, s1: 20, a2: 30, e2: 50, s2: 16, w: 0 },
    win: t => { const b = Math.sin(t * 0.05); return { t: -4, h: -8, y: 4, l1: -16, k1: 10, l2: 20, k2: 16, a1: -20, e1: 120, a2: 150 + b * 4, e2: 10, w: 0 }; },
  },

};
// la pose de victoire d'un perso, pieds au sol (sauf s'il saute de joie)
function winPose(ci, t) {
  const C = CHARS[ci], st = STYLE[C.id], o = st ? st.win(t) : { t: 4, a1: 168, e1: 8, a2: 30, e2: 100, w: 160 }, fly = o.fly;
  delete o.fly; const p = P(o); return fly ? p : plant(rigOf(C), p);
}
