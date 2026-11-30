// La liste des coups : pour chaque combattant, comment sortir chaque coup, ses dégâts, l'image où il touche et sa durée,
// avec le perso qui le joue en boucle à droite. Les chiffres viennent des coups eux-mêmes (rien n'est recopié à la main).
const MOVE_ROWS = [
  ['jab', 'Enchaînement', 'A'], ['ftilt', 'Coup de côté', '→ + A'], ['ftiltU', 'Coup de côté incliné', '↗ ou ↘ + A'], ['utilt', 'Coup vers le haut', '↑ + A'],
  ['dtilt', 'Balayage', '↓ + A'], ['dashatk', 'Attaque en course', 'En courant : A'], ['fsmash', 'Smash de côté', '→ vite + A'], ['usmash', 'Smash vers le haut', '↑ vite + A'],
  ['dsmash', 'Smash vers le bas', '↓ vite + A'], ['nair', 'Aérien neutre', 'En l’air : A'], ['fair', 'Aérien avant', 'En l’air : → + A'], ['bair', 'Aérien arrière', 'En l’air : ← + A'],
  ['uair', 'Aérien vers le haut', 'En l’air : ↑ + A'], ['dair', 'Aérien vers le bas', 'En l’air : ↓ + A'], ['nspec', '', 'B'], ['sspec', '', '→ + B'], ['uspec', '', '↑ + B'],
  ['dspec', '', '↓ + B'], ['grab', 'Prise', 'Prise'], ['fthrow', 'Lancer avant', 'Prise puis →'], ['bthrow', 'Lancer arrière', 'Prise puis ←'], ['uthrow', 'Lancer vers le haut', 'Prise puis ↑'],
  ['dthrow', 'Lancer vers le bas', 'Prise puis ↓'], ['duo', 'Duo (les deux rubans)', 'A + B ensemble']
];
// les quatre spéciaux de chacun : leur nom et ce qu'ils font
const SPEC_INFO = {
  mira: { nspec: ["Poing-fusée", "Garde B pour charger : la pince part comme une fusée, ralentit et revient. Plus elle a chargé, plus elle va loin et fort."], sspec: ["Chenilles", "Les pattes se replient : le mécha passe en mode char et fonce en écrasant tout sur son passage."],
    uspec: ["Hélico", "Un rotor sort du dos et le soulève dans la direction choisie ; les pales tranchent au-dessus de lui. Ensuite il ne peut plus rien faire jusqu'au sol."], dspec: ["Électro-aimant", "Les pinces s'aimantent : l'adversaire devant le mécha est attiré vers lui, puis un double coup de pince l'éjecte."] },
  neome: { nspec: ['Note-boulet', "Garde B pour charger : une grosse note part en cloche et retombe ; elle frappe moins fort en fin de course."], sspec: ['Chariot de coquille', "La coquille file au ras du sol. Saut : elle en sort à tout moment. A, B ou stick en arrière : un dérapage qui frappe fort."],
    uspec: ['Sortie en fanfare', "La coquille éclate et la propulse très haut ; la coquille vide retombe doucement et explose. A ou B pendant la montée : le marteau de notes."], dspec: ['Métronome mécanique', "Un petit métronome qui marche devant elle, s'agrippe au premier adversaire et explose ; il saute aussi si NeoMe le frappe."] },
  octave: { nspec: ["Le chef", "Il fait sauter deux boules d'encre brûlante dans sa poêle : elles volent en cloche devant lui."], sspec: ["Rafale de tentacules", "Il fonce et ses huit tentacules fouettent devant lui à toute vitesse, puis une grande claque éjecte."],
    uspec: ["Le feu", "Un trampoline le lance très haut, puis il redescend sous un parachute."], dspec: ["Le seau", "Son seau avale les tirs et les coups. Plein au bout de trois, il le renverse : de l'encre brûlante qui fait d'autant plus mal qu'il a avalé fort."] },
  ombrelierre: { nspec: ["Tir de la marionnette", "Garde B pour charger : sa marionnette file droit devant et frappe. Si elle est loin, B la rappelle."], sspec: ["Lierre d'ombre", "Trois épines de lierre noir jaillissent du sol l'une après l'autre devant elle."],
    uspec: ["Fils célestes", "Ses fils s'accrochent au ciel et la tirent loin vers le haut, dans la direction choisie."], dspec: ["Échange d'ombre", "Elle prend la place de sa marionnette, qui prend la sienne. Une fois toutes les 20 s : la jauge se recharge."] },
  ysolde: { nspec: ["Flèche de lumière", "Une flèche part droit devant ; haut la vise vers le ciel."], sspec: ['Flèche éclatante', "Une flèche tirée en cloche qui éclate là où elle tombe."],
    uspec: ["Envol", "Ses ailes l'emportent loin dans la direction choisie, intouchable au départ. Ensuite elle ne peut plus rien faire jusqu'au sol."], dspec: ['Piège', "Elle pose un piège à mâchoires devant elle (un seul à la fois) : il se referme sur le premier qui marche dessus."] },
  kiri: { nspec: ["Pinces voraces", "Ses deux pinces claquent devant lui encore et encore. Appuie vite sur B pour faire durer, puis un claquement éjecte."], sspec: ["Ruée vorace", "Il fonce pinces ouvertes. S'il attrape quelqu'un, il le mitraille de pinçons puis le jette."],
    uspec: ["Vrille de pinces", "Il monte en tournant, pinces ouvertes, et touche plusieurs fois. Ensuite il ne peut plus rien faire jusqu'au sol."], dspec: ["Leurre", "Il laisse un leurre à sa place : frappé au bon moment, il réapparaît de l'autre côté et frappe."] },
  rouage: { nspec: ["Boule de vapeur", "Une boule de vapeur brûlante roule au sol devant lui. Sa chaudière le brûle un peu."], sspec: ["Coup de bélier", "Garde B pour faire monter la pression, puis il fonce tête la première : plus loin et plus fort s'il a chargé."],
    uspec: ["Agilité", "Deux jets de vapeur très rapides, chacun dans la direction choisie. Ensuite il ne peut plus rien faire jusqu'au sol."], dspec: ["Coup de chaudière", "Un jet de vapeur tombe du ciel sur lui et explose tout autour. Il est intouchable pendant l'explosion, mais elle le brûle."] },
  mastoc: { nspec: ['Corde à linge tournante', "Il tourne sur lui-même les bras tendus, plusieurs fois, et se dirige au stick. Intouchable au départ."], sspec: ['Lancer dans les cordes', "Il fonce et attrape, envoie l'adversaire dans les cordes ; B quand il revient : une corde à linge énorme."],
    uspec: ['Croix de feu', "Il bondit les bras croisés en frappant, puis plonge en diagonale."], dspec: ['Revanche', "Il se met en garde ; frappé, il riposte et son prochain coup frappe beaucoup plus fort."] },
  ophis: { nspec: ['Crachat de venin', "Une boule de venin en cloche. Au sol, elle reste en flaque un moment et pique ceux qui marchent dedans."], sspec: ['Morsure', "Il se jette en avant, crocs dehors. En l'air aussi."],
    uspec: ['Ressort', "Enroulé sur lui-même, il se détend d'un coup vers le haut."], dspec: ['Mue', 'Il laisse sa vieille peau sur place et file en avant sans pouvoir être touché. Il se retrouve derrière, retourné.'] },
  zephine: { nspec: ['Zéphyr', "Le ruban de derrière part droit devant, très loin. B gardé jusqu'au bout : une bourrasque file encore plus loin, mais elle reste plus longtemps sans défense."], sspec: ['Rafale haute', "Le ruban de derrière fouette en diagonale vers le haut, sans la faire avancer. B gardé : une bourrasque monte en plus."],
    uspec: ['Envolée', "Elle s'élance, le ruban en boucles au-dessus d'elle, puis redescend doucement."], dspec: ['Tourbillon', "Elle tourne sur elle-même, les deux rubans en cercle autour d'elle : plusieurs petits coups puis un dernier qui éjecte."] },
  fenra: { nspec: ["Les runes", "Une rune s'allume : la posture suivante (Vitesse, Saut, Armure, Force, Bouclier). Elle reste jusqu'à la suivante, on tourne en boucle."],
    sspec: ['Entaille dorsale', "Un bond en arc, la lame tombe de haut. Dans le dos de l'adversaire, elle fait plus mal."],
    uspec: ['Taille aérienne', 'Elle monte en taillant ; B encore : une deuxième taille plus haut qui éjecte.'],
    dspec: ["Vision", "Elle voit le coup venir : frappée au bon moment, elle s'efface et riposte en avançant, plus fort si le coup était fort."] },
  bastion: { nspec: ['Mitraille de graines', "Le bulbe crache une gerbe de graines en l'air devant lui ; la dernière, plus grosse, envoie loin."], sspec: ['Feuille-rasoir', "Une feuille tranchante lancée devant lui, qui ralentit en fin de course."],
    uspec: ['Liane-grappin', "Une liane jaillit vers le haut ; près d'un rebord, elle s'y accroche et le hisse jusqu'à lui."], dspec: ['Poudre dodo', "Un nuage de spores devant lui : l'adversaire au sol qui le touche s'endort un moment."] },
  kael: { nspec: ['Brise-garde', "Garde B pour charger, puis un estoc droit devant qui fend les boucliers. Comme tous ses coups d'épée, la pointe frappe plus fort."],
    sspec: ["Danse de l'épée", "Trois coups : appuie encore sur B. Le deuxième part vers le haut ou le bas selon le stick, le troisième est un estoc qui éjecte."],
    uspec: ['Envol tranchant', "Il s'élève en tranchant vers le haut : son retour sur l'arène."], dspec: ['Contre', 'Il pare le prochain coup et riposte aussitôt, plus fort.'] },
  lyse: { nspec: ['Kunaïs en éventail', 'Trois kunaïs lancés en éventail, très rapides.'], sspec: ['Ruée du vent', "Elle fonce et traverse l'adversaire en le tranchant."],
    uspec: ['Volute', "Une explosion de fumée frappe autour d'elle et la cache, puis elle réapparaît plus loin, dans la direction du stick."], dspec: ["Pas de l'ombre", "Elle pare, réapparaît dans le dos de l'adversaire et frappe."] },
  gorrok: { nspec: ['Poing du titan', "Garde B pour charger. Le bouclier garde la charge pour plus tard. Il encaisse sans broncher pendant l'élan."],
    sspec: ['Rocher lancé', 'Un rocher qui rebondit sur le sol.'], uspec: ['Pilier de pierre', 'Un pilier le pousse vers le haut et frappe ceux qui sont dessus.'],
    dspec: ['Séisme', 'Il retombe et deux ondes de choc partent sur le sol.'] },
  astra: { nspec: ['Étoile filante', "Une étoile lente qui suit l'adversaire."], sspec: ['Éclat stellaire', "Un coup sec du bâton : un éclat d'étoile file tout droit, très vite. En l'air, elle s'arrête un instant."],
    uspec: ['Téléportation', 'Elle disparaît et réapparaît loin, dans la direction du stick.'], dspec: ['Nova', "Une explosion d'étoiles tout autour d'elle."] },
  volt: { nspec: ['Canon à plasma', 'Garde B pour charger. Le bouclier ou un saut range la charge, qui reprend là où elle était ; pleine, le tir part tout de suite.'],
    sspec: ['Disque boomerang', 'Un disque qui part, ralentit et revient en touchant à nouveau.'], uspec: ['Réacteurs', 'Il vole un moment vers le haut ; les flammes frappent en dessous.'],
    dspec: ["Bouclier d'étincelles", '4 étincelles tournent autour de lui pendant 5 s ; A ou B les lance devant.'] },
  brasa: { nspec: ['Boule de feu', "Une boule de feu poussée à deux mains, qui file droit et loin. B gardé jusqu'au lancer : plus rapide et plus forte."], sspec: ['Coup de pied enflammé', 'Elle bondit en avant, le pied en feu.'],
    uspec: ['Uppercut de braise', "Un uppercut qui monte en avant, invincible au départ : très fort s'il touche tout de suite, de près. Ensuite, elle retombe sans défense."], dspec: ['Plongeon de feu', "En l'air, elle plonge en biais, le pied en avant : ceux qu'elle touche partent droit vers le bas."] },
  morgane: { nspec: ['Vague tranchante', "Un coup d'épée vers l'avant lance une vague d'eau qui file au ras du sol et s'affaiblit en route."], sspec: ['Abordage', 'Elle prend son élan et fonce en tranchant ; appuie encore sur B deux fois pour enchaîner, le dernier coup éjecte.'],
    uspec: ['Grand mât', "Elle monte en frappant, l'épée levée ; appuie encore sur B pour replonger et frapper vers le bas."], dspec: ['Bouclier des marées', "Un grand bouclier d'eau devant elle renvoie les projectiles ; le début repousse celui qui est collé."] },
  nyx: { nspec: ["Chaîne d'ombre", "Une chaîne d'ombre jaillit de sa main et ramène jusqu'à elle celui qu'elle attrape."], sspec: ["Confusion", "Une vague d'ombre devant elle : elle frappe, retourne l'adversaire et renvoie les projectiles."],
    uspec: ["Téléportation", "Elle disparaît et réapparaît plus loin, dans la direction du stick, sans pouvoir être touchée."], dspec: ["Entrave", "Ses yeux lancent un éclair d'ombre : l'adversaire qui la regardait reste étourdi."] },
  pip: { nspec: ["Colis piégé", "Il pose un colis devant lui : il explose quand un adversaire le touche, quand Pip le frappe, ou tout seul au bout de 10 secondes."], sspec: ["Fonceur fantôme", "Il file droit devant comme un éclair et frappe au passage : au sol il envoie en l'air, en l'air il va plus loin et envoie vers le bas."],
    uspec: ["Saut à ressort", "Un ressort jaillit sous ses pattes et le propulse très haut. Garde B appuyé pour monter encore plus haut."], dspec: ["Œuf-grenade", "Il pousse un œuf derrière lui : il rebondit et explose au contact ou au bout d'un moment."] },
  sable: { nspec: ['Pistolet paralysant', "Garde B pour charger, lâche pour tirer : le tir fige un instant celui qu'il touche."], sspec: ['Fouet plasma', "Le fouet jaillit du pistolet très loin devant : des décharges qui retiennent, puis le bout claque bien plus fort."],
    uspec: ['Coup de pied propulsé', "Un coup de pied qui emporte l'adversaire : elle monte en tournant avec lui, puis un dernier coup de pied qui éjecte."], dspec: ['Saut périlleux', "Un troisième saut en salto, sans tomber sans défense. Retomber sur quelqu'un : elle rebondit sur sa tête. A ou B : un coup de talon qui plonge."] },
};
// dégâts (les coups à plusieurs touches sont additionnés), image où il touche, durée
function moveStats(C, k) {
  const M = C.moves[k]; if (!M) return null;
  if (M.thr) return { d: M.thr.d + (M.thr.pre || []).reduce((a, p) => a + p[1], 0), s: M.thr.f, f: M.f };
  const hb = M.hb || [];
  if (hb.length) { const by = {}; for (const h of hb) by[h.id | 0] = Math.max(by[h.id | 0] || 0, h.d || 0); const ids = Object.keys(by);
    return { d: ids.length > 2 ? ids.reduce((a, i) => a + by[i], 0) : Math.max(...ids.map(i => by[i])), s: Math.min(...hb.map(h => h.s)), f: M.f }; }
  const src = M.on ? String(M.on) : '', d = src.match(/\bd: ([\d.]+)/), s = src.match(/f === (\d+)/);
  return { d: d ? +d[1] : 0, s: s ? +s[1] : 0, f: M.f };
}
function scrCoups(A, g, ev) {
  const rows = MOVE_ROWS.filter(r => CHARS[A.mlC | 0].moves[r[0]]);
  A.mlC = A.mlC | 0; A.mlI = clamp(A.mlI | 0, 0, rows.length - 1);
  const pickC = d => { A.mlC = (A.mlC + d + CHARS.length) % CHARS.length; A.mlT = A.t; sfx('move'); }, pickI = i => { if (i !== A.mlI) { A.mlI = i; A.mlT = A.t; sfx('move'); } };
  for (const e of ev) {
    if (e.k === 'back') { sfx('back'); go(A, 'main'); return; }
    if (e.k === 'up') pickI((A.mlI + rows.length - 1) % rows.length);
    if (e.k === 'down') pickI((A.mlI + 1) % rows.length);
    if (e.k === 'left' || e.k === 'l') pickC(-1);
    if (e.k === 'right' || e.k === 'r') pickC(1);
  }
  const C = CHARS[A.mlC], el = charCol(C), SI = SPEC_INFO[C.id] || {};
  menuBack(A, g, A.W, A.H, 2, 0.66);
  A.ui(g);
  header(A, g, A.tr('LISTE DES COUPS'));
  // le combattant
  // sous le bouton RETOUR (en haut à droite), pour ne pas le chevaucher
  txt(g, '◀', 1290, 232, 44, '#ffd34a', 'center'); txt(g, '▶', 1800, 232, 44, '#ffd34a', 'center');
  txt(g, C.nom.toUpperCase(), 1545, 226, 58, '#ffffff', 'center', { it: 'italic', mw: 420 }); txt(g, A.tr(C.titre), 1545, 266, 26, el, 'center', { w: 700, lw: 3, mw: 440 });
  hot(A, 1250, 180, 90, 80, () => pickC(-1)); hot(A, 1755, 180, 90, 80, () => pickC(1));
  // le tableau
  panel(A, g, 70, 170, 1130, 840);
  const hy = 200; txt(g, A.tr('Touches'), 110, hy, 22, '#ffd34a', 'left', { w: 800, lw: 3 }); txt(g, A.tr('Coup'), 420, hy, 22, '#ffd34a', 'left', { w: 800, lw: 3 });
  txt(g, A.tr('Dégâts'), 930, hy, 22, '#ffd34a', 'right', { w: 800, lw: 3 }); txt(g, A.tr('Touche à'), 1050, hy, 22, '#ffd34a', 'right', { w: 800, lw: 3 }); txt(g, A.tr('Durée'), 1170, hy, 22, '#ffd34a', 'right', { w: 800, lw: 3 });
  rows.forEach(([k, name, inp], i) => {
    const y = 230 + i * 32, on = i === A.mlI, st = moveStats(C, k), nm = name ? A.tr(name) : A.tr((SI[k] || [k])[0]);
    if (on) { g.fillStyle = '#ffffff'; g.fillRect(84, y - 24, 1100, 31); g.fillStyle = accOf(A); g.fillRect(84, y - 24, 10, 31); }
    const col = on ? '#0b0b14' : /spec$/.test(k) ? el : '#e8e0f8', o = on ? { st: false, w: 800 } : { w: 800, lw: 3 };
    txt(g, A.tr(inp), 110, y, 22, on ? '#0b0b14' : '#c8bcd8', 'left', o);
    txt(g, nm, 420, y, 24, col, 'left', o);
    if (st) { txt(g, st.d ? Math.round(st.d * 10) / 10 + ' %' : '—', 930, y, 22, col, 'right', o); txt(g, st.s ? A.tr('image') + ' ' + st.s : '—', 1050, y, 22, col, 'right', o); txt(g, String(st.f), 1170, y, 22, col, 'right', o); }
    hot(A, 84, y - 24, 1100, 31, () => pickI(i));
  });
  // le coup joué en boucle
  const [k, name] = rows[A.mlI], M = C.moves[k], len = M.f + 24, f = Math.min(M.f, (A.t - (A.mlT | 0)) % len), R = rigOf(C);
  let pose = poseAt(M.pose, f); if (groundMove(M)) pose = plantSupport(R, pose);
  const air = M.air && !/spec$/.test(k), gx = 1530, gy = air ? 700 : 760, sc = 2.1 * (172 / C.h) ** 0.5;
  const glow = g.createRadialGradient(gx, gy - 200, 20, gx, gy - 200, 420); glow.addColorStop(0, el + '55'); glow.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = glow; g.fillRect(gx - 450, gy - 600, 900, 820);
  g.fillStyle = 'rgba(8,4,16,0.5)'; g.beginPath(); g.ellipse(gx, 760, 140, 20, 0, 0, 7); g.fill();
  drawChar(g, A.mlC, 0, pose, gx, gy, sc, 1, A.t, clothOf(A, 'ml' + A.mlC));
  const st = moveStats(C, k), info = /spec$/.test(k) ? (SI[k] || [])[1] : k === 'ftiltU' ? 'Le stick en diagonale oriente le coup vers le haut ou vers le bas.' : k === 'jab' && C.moves.jabr ? "Garde A (ou tapote) pour une pluie de coups, puis un dernier coup qui éjecte." : k === 'bkF' ? "Balayage qui touche, puis chaque touche pile au bon moment, sans attendre ni appuyer trop tôt : A, ↑ + B, A, ↓ + B. Le dernier coup éjecte même à 0 %." : k === 'duo' ? "A et B en même temps (au sol ou en l'air) : ses deux rubans partent ensemble, plus loin et plus fort, mais longs à sortir." : '';
  txt(g, name ? A.tr(name) : A.tr((SI[k] || [k])[0]), gx, 830, 40, '#ffffff', 'center', { it: 'italic' });
  if (st) txt(g, (st.d ? Math.round(st.d * 10) / 10 + ' % · ' : '') + (st.s ? A.tr('touche à l’image') + ' ' + st.s + ' · ' : '') + A.tr('dure') + ' ' + st.f + ' ' + A.tr('images'), gx, 872, 24, el, 'center', { w: 700, lw: 3 });
  if (info) wrapTxt(g, A.tr(info), 1250, 920, 580, 32, 24, '#f0e8ff');
  A.hint = [['▲▼', 'Coup'], ['◀▶', 'Combattant'], ['B', 'Retour', 'Échap']];
  backBtn(A, g);
}
