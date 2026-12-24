// Les arènes, côté simulation : le sol (solide, on ne le traverse pas), les plateformes (on les traverse par dessous et on s'en laisse tomber
// en tenant bas), les rebords qu'on attrape, et les limites au-delà desquelles on est éjecté. y descend : le haut du sol est à 0.
const STAGES = [
  { id: 'sanctuaire', nom: 'Sanctuaire céleste', sol: [{ x1: -560, x2: 560, y1: 0, y2: 300 }],
    plats: [{ x1: -390, x2: -150, y: -215, mv: { ay: 60, per: 480 } }, { x1: 150, x2: 390, y: -215, mv: { ay: 60, per: 480, ph: Math.PI } }, { x1: -120, x2: 120, y: -420, mv: { ax: 150, per: 720 } }],
    spawn: [-300, 300, -110, 110], blast: { l: -1800, r: 1800, t: -1550, b: 1000 } },
  { id: 'forge', nom: 'Forge du volcan', sol: [{ x1: -660, x2: 660, y1: 0, y2: 340 }],
    plats: [{ x1: -500, x2: -230, y: -190 }, { x1: 230, x2: 500, y: -190 }],
    spawn: [-360, 360, -130, 130], blast: { l: -1900, r: 1900, t: -1500, b: 1000 } },
  { id: 'recif', nom: 'Récif de lune', sol: [{ x1: -500, x2: 500, y1: 0, y2: 260 }],
    plats: [{ x1: -150, x2: 150, y: -240 }],
    spawn: [-280, 280, -90, 90], blast: { l: -1700, r: 1700, t: -1500, b: 950 } },
  { id: 'toits', nom: 'Toits de Néo', sol: [{ x1: -720, x2: 720, y1: 0, y2: 360 }],
    plats: [{ x1: -150, x2: 150, y: -360, ship: 1 }],
    spawn: [-380, 380, -140, 140], blast: { l: -1900, r: 1900, t: -1550, b: 1000 } },
  // deux îles séparées par un ravin, un pont de lianes au milieu et deux nacelles qui se balancent
  { id: 'jardin', nom: 'Jardin suspendu', sol: [{ x1: -640, x2: -140, y1: 0, y2: 240 }, { x1: 140, x2: 640, y1: 0, y2: 240 }],
    plats: [{ x1: -120, x2: 120, y: -130 }, { x1: -480, x2: -300, y: -250, mv: { ax: 46, ar: -14, per: 330 } }, { x1: 300, x2: 480, y: -250, mv: { ax: 46, ar: -14, per: 330, ph: Math.PI } }],
    spawn: [-390, 390, -230, 230], blast: { l: -1900, r: 1900, t: -1550, b: 1000 } },
  // le toit d'un train lancé dans la nuit : long, deux caisses à monter
  { id: 'train', nom: 'Train de nuit', sol: [{ x1: -760, x2: 760, y1: 0, y2: 220 }],
    plats: [{ x1: -440, x2: -250, y: -150 }, { x1: 250, x2: 440, y: -150 }],
    spawn: [-400, 400, -150, 150], blast: { l: -1950, r: 1950, t: -1500, b: 1000 } },
  // une langue de glace : le sol glisse (ice), deux corniches à des hauteurs différentes
  { id: 'glacier', nom: 'Glacier', sol: [{ x1: -540, x2: 540, y1: 0, y2: 300 }], ice: 0.3,
    plats: [{ x1: -400, x2: -170, y: -175 }, { x1: 120, x2: 370, y: -290 }],
    spawn: [-300, 300, -110, 110], blast: { l: -1750, r: 1750, t: -1550, b: 1000 } },
  // dans la tour de l'horloge : les plateformes avancent d'un cran à chaque seconde
  { id: 'horloge', nom: "Tour de l'horloge", sol: [{ x1: -520, x2: 520, y1: 0, y2: 300 }],
    plats: [{ x1: -390, x2: -210, y: -170, tick: 0 }, { x1: 210, x2: 390, y: -170, tick: 4 }, { x1: -90, x2: 90, y: -340, tick: 2, tx: 1 }],
    spawn: [-300, 300, -110, 110], blast: { l: -1750, r: 1750, t: -1550, b: 1000 } },
  // une grotte de champignons géants qui luisent : leurs chapeaux font rebondir
  { id: 'champignons', nom: 'Grotte aux champignons', sol: [{ x1: -600, x2: 600, y1: 0, y2: 300 }],
    plats: [{ x1: -430, x2: -270, y: -165, bounce: 17 }, { x1: 270, x2: 430, y: -165, bounce: 17 }, { x1: -85, x2: 85, y: -320, bounce: 19 }],
    spawn: [-330, 330, -120, 120], blast: { l: -1800, r: 1800, t: -1550, b: 1000 } },
];
// à l'échelle de référence : l'arène de référence fait 160 unités, environ 9,4 fois la taille du modèle (17) ; les arènes ci-dessus faisaient
// 6,5 fois Kael. On les élargit (sol, plateformes, départs, limites) ; la hauteur des plateformes reste (déjà 1,25 fois Kael).
const STAGE_SX = 1.45;
for (const st of STAGES) {
  for (const s of st.sol) { s.x1 *= STAGE_SX; s.x2 *= STAGE_SX; }
  for (const p of st.plats) { p.x1 *= STAGE_SX; p.x2 *= STAGE_SX; if (p.mv && p.mv.ax) p.mv.ax *= STAGE_SX; }
  st.spawn = st.spawn.map(x => x * STAGE_SX); st.blast.l *= 1.3; st.blast.r *= 1.3; st.blast.t *= 1.15;
  // le bas plus loin (retour de Nolan, on mourait trop vite par le bas) : comme dans les jeux du genre, au moins 1000 px sous le dessous de l'île
  st.blast.b = Math.max(st.blast.b * 1.25, Math.max(...st.sol.map(s => s.y2)) + 1000);
}
for (const st of STAGES) st.ledges =st.sol.flatMap((s, i) => [{ x: s.x1, y: s.y1, side: -1, s: i }, { x: s.x2, y: s.y1, side: 1, s: i }]);
// le sol sous (x, y) : -1 dans le vide, i pour st.sol[i], 100 + i pour st.plats[i]
const surfAt = (st, g) => g >= 100 ? st.plats[g - 100] : st.sol[g];
const surfY = (st, g) => g >= 100 ? st.plats[g - 100].y : st.sol[g].y1;
// le morceau de sol le plus proche de x (pour l'ordinateur et la caméra, sur les arènes en plusieurs morceaux)
const solNear = (st, x) => st.sol.reduce((a, s) => Math.max(s.x1 - x, x - s.x2, 0) < Math.max(a.x1 - x, x - a.x2, 0) ? s : a);
for (const st of STAGES) st.span = { x1: Math.min(...st.sol.map(s => s.x1)), x2: Math.max(...st.sol.map(s => s.x2)) };
