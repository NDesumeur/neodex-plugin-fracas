// La bande son : 25 morceaux de styles différents, joués par le séquenceur ci-dessous avec les instruments de 72-audio.
// Chaque morceau : deux parties (A et B) de 8 mesures (12 pour le blues), souvent un pont C de 4 mesures, écrits à la main
// comme de vraies phrases (une question, une réponse, une fin qui retombe sur l'accord).
// Le morceau se joue ainsi : introduction (4 mesures de A sans mélodie), puis en boucle A, A doublée, B, B doublée avec roulement,
// C s'il existe, et un passage calme (4 mesures de A en sourdine).
// Accords : « 0:m » = accord mineur sur la note de base, « 5:7 » = septième sur la quarte… (une mesure par accord, « a,b » = deux par mesure).
// Mélodies : un nombre = une note (demi-tons au-dessus de la base), « - » = on tient, « . » = silence ; mu pas de grille par signe.
// Motifs (une mesure, un signe par pas) : X fort, x normal, o doux, - tenu, . rien ; chiffres = notes de l'accord (arpège) ;
// basse : R fondamentale, r octave, 3 tierce, 5 quinte, 6 sixte, 7 septième, a approche, w basse marchante.
// Le jeu est « humain » : chaque note tombe un poil avant ou après la grille, les temps forts sont appuyés, rien n'est deux fois pareil.
const NOTE = n => 440 * 2 ** ((n - 69) / 12);
const CHQ = { '': [0, 4, 7], m: [0, 3, 7], 7: [0, 4, 7, 10], M7: [0, 4, 7, 11], m7: [0, 3, 7, 10], dim: [0, 3, 6], dim7: [0, 3, 6, 9], m7b5: [0, 3, 6, 10], sus: [0, 5, 7], '7sus': [0, 5, 7, 10],
  9: [0, 4, 7, 10, 14], m9: [0, 3, 7, 10, 14], M9: [0, 4, 7, 11, 14], 6: [0, 4, 7, 9], m6: [0, 3, 7, 9], 5: [0, 7] };
const fold = (x, lo) => ((x - lo) % 12 + 12) % 12 + lo;
const SONGS = {
  menu: { titre: 'Fracas !', genre: 'Rock orchestral', g: 1.05, bpm: 140, root: 50,
    ch: { A: '0:m 8 3 10 0:m 8 5:m 7', B: '5:m 10 3 8 5:m 1 7 7', C: '8 10 0:m 7' },
    mel: { A: '0 - 3 - 7 - - 5  8 - 7 - 3 - - -  3 - 5 - 7 - 10 -  12 - 10 - 14 - - -  15 - 14 - 12 - 10 -  12 - - 8 7 - 8 -  5 - 8 - 12 - 10 8  7 - - - 11 - - -',
      B: '17 - 15 - 12 - 15 -  14 - 10 - 14 - 17 -  19 - - 17 15 - 14 -  15 - 12 - 8 - - -  12 - 15 - 17 - 20 -  20 - 17 - 13 - - -  19 - 17 - 14 - 11 -  14 - - - - - . .',
      C: '15 - - - 12 - - -  14 - - - 10 - - -  12 - 15 - 19 - - -  19 - - - 23 - - -' },
    lead: { i: 'brass', v: 0.17, o: 0, rv: 0.3 }, l2: { i: 'strings', v: 0.1, o: -1, rv: 0.3 },
    parts: [{ i: 'bsaw', k: 'b', p: 'R.R.R.R.R.R.5.r.', v: 0.3 }, { i: 'dist', p: 'X-.xX-.xX-.xX-x.', v: 0.09, pw: 1, o: -1, pan: -0.3 }, { i: 'strings', p: 'X---------------', v: 0.06, rv: 0.4, pan: 0.3 },
      { i: 'brass', p: 'x.......x.....x.', v: 0.08, sec: 'B', o: -1 }, { i: 'stac', p: '1.3.1.3.2.3.2.3.', v: 0.05, sec: 'IK', pan: 0.4 }],
    dr: { kit: 'rock', k: 'x.....x.x.......', s: '....x.......x...', h: 'x.x.x.x.x.x.x.x.' }, drB: { k: 'x.....x.x.x...x.', r: 'x.x.x.x.x.x.x.x.', h: '' }, rv: 0.2 },
  sanctuaire: { titre: 'Au-delà des nuages', genre: 'Orchestre héroïque', g: 0.9, bpm: 128, root: 52,
    ch: { A: '0 7 9:m 5 0 4:m 5 7', B: '5 0 7 9:m 5 0 2:m 7', C: '9:m 5 2:m 7' },
    mel: { A: '7 - - 4 7 - 12 -  11 - 9 - 7 - - -  9 - 12 - 16 - 14 12  12 - - - 9 - - -  7 - 12 - 16 - - 14  16 - 19 - 16 - 14 -  12 - 14 - 17 - 16 14  14 - - - - - . .',
      B: '17 - - 16 17 - 21 -  19 - - - 16 - - -  14 - 19 - 17 - 14 -  16 - - - 12 - - -  12 - 14 - 17 - 21 -  19 - 16 - 12 - 16 -  17 - 14 - 21 - 19 17  19 - - - - - - -',
      C: '12 - 16 - 21 - - -  21 - 19 - 17 - - -  17 - 14 - 17 - 21 -  23 - - - 19 - - -' },
    lead: { i: 'brass', v: 0.15, o: 0, rv: 0.45 }, l2: { i: 'flute', v: 0.1, o: 1, rv: 0.45 },
    parts: [{ i: 'upright', k: 'b', p: 'R.......5.......', v: 0.35, o: 1 }, { i: 'stac', p: '1.3.2.3.1.3.2.3.', v: 0.06, pan: -0.35 }, { i: 'strings', p: 'X---------------', v: 0.07, rv: 0.5, pan: 0.3 },
      { i: 'harp', p: '1234567812345678', v: 0.05, sec: 'BK', o: 1, rv: 0.4, pan: 0.5 }],
    dr: { kit: 'rock', k: 'x.......x.....x.', s: '....x.......x.oo', perc: 'timp', p: 'X.......x.......', v: 0.55 }, rv: 0.35 },
  forge: { titre: 'Cœur de magma', genre: 'Métal', g: 0.6, bpm: 168, root: 52,
    ch: { A: '0:5 1:5 0:5 -2:5 0:5 1:5 3:5 -2:5', B: '3:5 1:5 0:5 0:5 8:5 7:5 1:5 0:5', C: '0:5 3:5 1:5 -1:5' },
    mel: { A: '0 0 12 0 0 10 0 8  1 - 13 - 12 - 8 7  0 0 12 0 0 10 0 7  10 - 8 - 7 - 5 -  0 0 12 0 0 15 0 13  13 - 12 - 8 - 13 -  15 - 13 - 12 - 10 -  10 - - - 7 - 8 -',
      B: '15 - 15 17 19 - 17 15  13 - - - 20 - 17 -  12 - 15 - 19 - 24 -  22 - 19 - 15 - - -  20 - 19 - 20 - 24 -  23 - - - 19 - - -  25 - 24 - 20 - 17 -  12 - - - - - . .',
      C: '12 - - - - - 15 -  15 - - - 13 - 12 -  13 - - - 17 - - -  11 - - - 14 - - -' },
    lead: { i: 'dist', v: 0.11, o: 0, rv: 0.2, dl: 0.2 }, l2: { i: 'dist', v: 0.07, o: -1 },
    parts: [{ i: 'bsaw', k: 'b', p: 'R.RRR.RRR.RRR.RR', v: 0.28 }, { i: 'dist', p: 'x.xxx.xxx.xxX---', v: 0.08, pw: 1, o: -1, pan: -0.4 }, { i: 'dist', p: 'x.xxx.xxx.xxX---', v: 0.07, pw: 1, o: -1, pan: 0.4 },
      { i: 'choir', p: 'X---------------', v: 0.05, sec: 'BK', rv: 0.5 }],
    dr: { kit: 'rock', k: 'x.x.x.x.x.x.x.x.', s: '....x.......x...', r: 'x...x...x...x...' }, drB: { k: 'xxxxxxxxxxxxxxxx', s: '....x.......x...', h: 'x.x.x.x.x.x.x.x.' },
    fill: { s: '....x...xxxxXXXX', t: '........11223333' }, rv: 0.15 },
  recif: { titre: 'Lune sur le récif', genre: 'Tropical rêveur', g: 1, bpm: 100, root: 51,
    ch: { A: '0:M7 5:M7 9:m7 7:7 0:M7 4:m7 5:M7 7:7sus', B: '5:M7 7:7 4:m7 9:m7 2:m7 7:7 0:M7 0:M7', C: '9:m7 2:m7 5:M7 7:7' },
    mel: { A: '7 . 11 . 12 - . 14  12 - 9 . 16 - . .  12 . 11 9 . 7 . 4  5 - - . 11 - . .  7 . 11 . 12 - 14 16  19 - . 16 14 . 11 .  12 - 9 . 16 . 14 12  14 - - - 12 - . .',
      B: '16 . 17 . 21 - . 19  17 - 14 . 11 - . .  14 . 11 . 7 . 11 14  16 - - - 12 - . .  17 . 14 . 12 - 9 .  11 - 14 - 17 - 16 14  16 - - - 11 . 12 .  7 - - - . . . .',
      C: '12 - - 9 . 7 . 4  5 - 9 - 12 - . .  16 - 14 - 12 - 9 .  11 - - - 14 - . .' },
    lead: { i: 'steel', v: 0.18, o: 0, rv: 0.35, dl: 0.25 }, l2: { i: 'marimba', v: 0.12, o: -1 },
    parts: [{ i: 'sub', k: 'b', p: 'R.....R...5.R...', v: 0.38 }, { i: 'marimba', p: '1.3.2.3.1.3.4.3.', v: 0.08, pan: -0.4 }, { i: 'epiano', p: 'X-------....x---', v: 0.06, pan: 0.3, rv: 0.4 },
      { i: 'glass', p: 'X---------------', v: 0.04, sec: 'BK', rv: 0.6 }],
    dr: { kit: 'lofi', k: 'x.........x.....', perc: 'shaker', p: 'oxoxoxoxoxoxoxox', h: '', s: '', c: '', v: 0.5 }, drB: { k: 'x.........x.....', perc: 'shaker', p: 'oxoxoxoxoxoxoxox', s: '....o.......o..o' }, rv: 0.4, dly: 0.75 },
  toits: { titre: 'Néons de minuit', genre: 'Synthwave', g: 1.55, bpm: 108, root: 47,
    ch: { A: '0:m 8 3 10 0:m 8 5:m 7', B: '8 3 10 5:m 8 3 7 7', C: '5:m 10 0:m 7' },
    mel: { A: '12 - - - 10 12 - 15  15 - 12 - 8 - - -  10 - - 12 10 - 7 -  5 - - - 2 - - -  12 - - - 10 12 - 15  19 - 17 - 15 - 12 -  17 - 15 - 12 - 8 -  11 - - - 14 - - -',
      B: '15 - - 12 15 - 20 -  19 - - - 15 - - -  17 - - 14 17 - 22 -  20 - - - 17 - - -  20 - 19 - 15 - 12 -  15 - 14 - 10 - 7 -  11 - 14 - 19 - 17 -  19 - - - - - . .',
      C: '12 - - - 8 - - -  10 - - - 14 - - -  15 - - - 12 - - -  11 - - - - - - -' },
    lead: { i: 'ssaw', v: 0.11, o: 1, rv: 0.3, dl: 0.35 }, l2: { i: 'sq', v: 0.07, o: 0, dl: 0.3 },
    parts: [{ i: 'bsaw', k: 'b', p: 'R.R.R.R.R.R.R.R.', v: 0.3 }, { i: 'pluck', p: '1235123512351235', v: 0.06, o: 1, pan: 0.35, dl: 0.3 }, { i: 'ssaw', p: 'X---------------', v: 0.05, rv: 0.5, pan: -0.3 }],
    dr: { kit: 'elec', k: 'x.......x.......', s: '....X.......X...', h: 'oxoxoxoxoxoxoxox', rv: 0.5 }, drB: { k: 'x.......x.x.....', s: '....X.......X...', h: 'oxoxoxoxoxoxoxox', rv: 0.5 }, rv: 0.3, dly: 0.75 },
  jardin: { titre: 'La gigue des îles', genre: 'Celtique', g: 0.9, bpm: 112, root: 55, S: 12, spb: 6,
    ch: { A: '0 5 0 7 0 5 7 0', B: '9:m 5 0 7 9:m 5 7 0', C: '2:m 7 9:m 7' },
    mel: { A: '7 4 7 12 7 4  5 9 12 9 5 9  7 4 7 12 14 16  14 11 7 11 14 11  7 4 7 12 7 4  5 9 12 17 16 14  12 11 9 7 11 14  12 - - 12 - -',
      B: '16 14 12 16 14 12  17 16 14 12 9 12  16 14 12 7 12 16  14 - 11 7 - 11  16 17 19 16 14 12  17 16 14 12 14 17  14 12 11 7 9 11  12 - - . . .',
      C: '14 17 21 17 14 17  14 11 7 11 14 19  16 12 9 12 16 21  19 - 14 - 11 -' },
    lead: { i: 'flute', v: 0.16, o: 0, rv: 0.3 }, l2: { i: 'fiddle', v: 0.09, o: 0, rv: 0.3 },
    parts: [{ i: 'upright', k: 'b', p: 'R.....5.....', v: 0.35, o: 1 }, { i: 'nylon', p: '1.2.3.1.2.3.', v: 0.08, pan: -0.35 }, { i: 'harp', p: 'x.....x.....', v: 0.06, sec: 'BK', pan: 0.4, rv: 0.4 }],
    dr: { kit: 'none', perc: 'bodhran', p: 'X.o.o.x.o.o.', v: 0.7 }, drB: { perc: 'bodhran', p: 'X.oxo.x.oxoo', y: '' }, rv: 0.3 },
  train: { titre: 'Express de nuit', genre: 'Drum and bass', g: 0.95, bpm: 172, root: 57,
    ch: { A: '0:m 8:M7 3 10 0:m 8:M7 5:m 7', B: '5:m 10 3 8 5:m 10 7 7', C: '8:M7 3 10 7' },
    mel: { A: '12 - - - 10 - 7 -  7 - - - 8 - 7 5  3 - 7 - 10 - 14 -  14 - 12 - 10 - - -  12 - - - 15 - 14 12  12 - - - 7 - 8 -  8 - 12 - 15 - 17 -  14 - - - 11 - . .',
      B: '17 - - - 15 - 12 -  14 - - - 17 - 14 -  15 - - - 19 - 22 -  20 - - - 15 - - -  17 - 20 - 24 - 20 -  22 - 19 - 17 - 14 -  14 - 19 - 23 - 19 -  19 - - - - - . .',
      C: '15 - - - - - 12 -  14 - - - 10 - - -  12 - - - 14 - 17 -  19 - - - - - - -' },
    lead: { i: 'glass', v: 0.17, o: 0, rv: 0.4, dl: 0.3 }, l2: { i: 'strings', v: 0.08, o: 0, rv: 0.4 },
    parts: [{ i: 'reese', k: 'b', p: 'R-------R---5---', v: 0.32 }, { i: 'pluck', p: '1.3.5.3.1.3.5.3.', v: 0.05, pan: 0.4, dl: 0.3 }, { i: 'strings', p: 'X---------------', v: 0.05, rv: 0.6, pan: -0.3 }],
    dr: { kit: 'rock', k: 'x.........x.....', s: '....x..o.o..x..o', h: 'oxoxoxoxoxoxoxox', v: 0.65 }, drB: { k: 'x.x.......x.....', s: '....x..o.o..x.oo', h: 'oxoxoxoxoxoxoxox', r: 'x...x...x...x...', v: 0.65 }, rv: 0.25, dly: 0.75 },
  glacier: { titre: 'Valse de givre', genre: 'Valse', g: 1.35, bpm: 156, root: 50, S: 12,
    ch: { A: '0:m 5:m 7:7 0:m 0:m 8 2:m7b5 7:7', B: '3 10 5:m 0:m 8 5:m 7:7 0:m', C: '8 3 7:7 7:7' },
    mel: { A: '7 - - - 5 7  8 - - - 5 8  11 - - - 7 11  12 - - - 10 8  7 - 12 - 15 -  15 - 12 - 8 -  14 - 12 - 8 -  11 - - - - -',
      B: '15 - - - 14 15  17 - - - 14 10  12 - - - 15 17  19 - - - 15 12  20 - 19 - 15 -  17 - 15 - 12 -  14 - 11 - 7 -  12 - - - - -',
      C: '12 - 15 - 20 -  19 - 15 - 10 -  11 - 14 - 17 -  19 - - - - -' },
    lead: { i: 'celesta', v: 0.18, o: 1, rv: 0.5 }, l2: { i: 'strings', v: 0.08, o: 0, rv: 0.5 },
    parts: [{ i: 'upright', k: 'b', p: 'R...........', v: 0.35, o: 1 }, { i: 'piano', p: '....x...x...', v: 0.08, pan: -0.25, rv: 0.4 }, { i: 'strings', p: 'X-----------', v: 0.05, rv: 0.6, pan: 0.3 }],
    dr: { kit: 'none', perc: 'triangle', p: 'x...........', v: 0.5 }, rv: 0.5 },
  horloge: { titre: 'Le mécanisme', genre: 'Baroque', g: 3, bpm: 112, root: 52, mu: 1,
    ch: { A: '0:m 5:m 7:7 0:m', B: '8 2:m7b5 7:7 0:m', C: '3 10 8 7:7' },
    mel: { A: '12 11 12 7 3 7 0 3 7 3 0 3 7 12 15 12  17 15 17 12 8 12 5 8 12 8 5 8 12 17 20 17  14 12 14 11 7 11 2 7 11 7 2 7 11 14 17 14  15 14 12 11 12 7 3 7 0 - - - . . . .',
      B: '20 19 20 15 12 15 8 12 15 12 8 12 15 20 24 20  17 15 14 17 14 12 8 12 14 17 20 17 14 12 11 14  11 14 17 14 11 7 11 14 17 19 17 14 11 7 5 2  3 7 12 15 12 7 3 7 0 - - - - - . .',
      C: '15 14 15 10 7 10 3 7 10 7 3 7 10 15 19 15  14 12 14 10 5 10 2 5 10 5 2 5 10 14 17 14  12 10 12 8 3 8 0 3 8 3 0 3 8 12 15 12  11 14 17 19 17 14 11 7 11 - - - 7 - - -' },
    lead: { i: 'harpsi', v: 0.2, o: 0, rv: 0.3 }, l2: { i: 'organ', v: 0.05, o: 1, rv: 0.4 },
    parts: [{ i: 'harpsi', k: 'b', p: 'R.r.R.r.R.r.R.r.', v: 0.22, o: 1 }, { i: 'strings', p: 'X---------------', v: 0.04, rv: 0.5, sec: 'BK' }],
    dr: { kit: 'none', perc: 'tick', p: 'X...x...X...x...', v: 0.8 }, rv: 0.3 },
  champignons: { titre: 'Spores funky', genre: 'Funk', g: 1.07, bpm: 104, root: 53, sw: 0.12,
    ch: { A: '0:m7 5:9 0:m7 5:9 0:m7 5:9 8:M7 7:7', B: '8:M7 10:6 0:m7 7:7 8:M7 10:6 0:m7 0:m7', C: '5:9 5:9 3 7:7' },
    mel: { A: '12 . 10 12 . 15 . 12  . 9 . 10 9 . 7 .  3 . 5 7 . 10 . 12  . 14 12 . 10 - - .  15 . 15 . 12 15 . 17  . 15 . 12 10 . 9 .  7 . 10 . 12 . 15 .  14 - - . 11 - - .',
      B: '19 . 19 . 15 . 12 .  17 . 14 17 . 19 . 17  15 - 12 . 10 . 7 .  11 . 14 . 17 . 14 .  19 . 20 19 . 15 . 12  14 . 17 . 19 . 22 .  24 - - . 22 . 19 .  15 - - - . . . .',
      C: '9 . 12 . 15 . 16 .  15 . 12 . 9 . . .  10 . 12 . 15 . 19 .  19 - 17 - 14 - 11 -' },
    lead: { i: 'brass', v: 0.15, o: 0, rv: 0.25 }, l2: { i: 'reed', v: 0.08, o: -1 },
    parts: [{ i: 'slap', k: 'b', p: 'R..r..R.5.R..rR.', v: 0.3 }, { i: 'pluck', p: '.x.x..x..x.x..x.', v: 0.06, pan: -0.4 }, { i: 'epiano', p: 'X-------....x---', v: 0.05, pan: 0.35, sec: 'IAK' },
      { i: 'brass', p: 'x.......x..x....', v: 0.08, sec: 'B', pan: 0.35 }],
    dr: { kit: 'rock', k: 'x..x..x...x..x..', s: '....x..o.o..x..o', h: 'x.x.x.x.x.x.x.O.' }, rv: 0.2 },
  pixel: { titre: 'Pixel en fusion', genre: 'Chiptune', g: 1.3, bpm: 150, root: 48,
    ch: { A: '0 9:m 5 7 0 9:m 2:m 7', B: '5 7 4:m 9:m 5 7 0 0', C: '9:m 5 2:m 7' },
    mel: { A: '12 . 16 . 19 . 24 .  21 . 19 . 16 . 12 .  17 . 21 . 24 - 21 .  19 - - . 14 . 11 .  12 . 16 . 19 . 24 .  24 . 23 . 21 . 16 .  17 . 14 . 17 . 21 .  19 - - - - . . .',
      B: '17 17 . 21 . 24 . 21  19 19 . 23 . 26 . 23  23 - 19 - 16 - 19 -  21 - - . 16 . 12 .  17 . 21 . 24 . 29 .  26 . 23 . 19 . 14 .  16 . 19 . 24 . 28 .  24 - - - . . . .',
      C: '21 . . 19 21 . 24 .  24 . . 21 17 . . .  17 . . 14 17 . 21 .  23 - - - 19 - - -' },
    lead: { i: 'pulse', v: 0.12, o: 0 }, l2: { i: 'sq', v: 0.06, o: -1 },
    parts: [{ i: 'chipb', k: 'b', p: 'R.r.R.r.R.r.R.r.', v: 0.3, o: 1 }, { i: 'pulse', p: '1351351313513513', v: 0.04, o: 1, pan: 0.3 }],
    dr: { kit: 'chip', k: 'x.......x.x.....', s: '....x.......x...', h: 'x.x.x.x.x.x.x.x.' }, rv: 0.05 },
  flamenco: { titre: 'Sable et castagnettes', genre: 'Rumba flamenca', g: 1.1, bpm: 118, root: 57,
    ch: { A: '5:m 3 1 0 5:m 3 1 0', B: '3 1 0 0 5:m 3 1 0', C: '1 1 0 0' },
    mel: { A: '12 . 10 8 . 5 . 8  7 - 3 . 7 . 10 .  8 . 5 . 1 . 5 8  4 - - - 1 - 0 .  12 . 13 12 . 10 . 8  10 - 7 . 3 . 7 .  13 . 10 8 5 . 1 .  4 - - - - - . .',
      B: '15 - 12 - 10 . 7 .  13 - 10 - 8 . 5 .  12 - 13 - 16 - 13 12  13 - 12 - 10 - 8 7  8 . 12 . 17 - 15 13  15 . 12 . 10 - 7 .  8 . 10 . 13 - 10 8  4 - 1 - 0 - - -',
      C: '13 - 17 - 20 - 17 -  13 - - - 10 - 8 -  7 - 8 - 7 - 4 -  1 - - - 0 - - -' },
    lead: { i: 'nylon', v: 0.2, o: 0, rv: 0.3 }, l2: { i: 'brass', v: 0.08, o: 0, rv: 0.3 },
    parts: [{ i: 'upright', k: 'b', p: 'R.....5.R.....5.', v: 0.35, o: 1 }, { i: 'nylon', p: 'x.xx.xx.x.xx.xx.', v: 0.06, pan: -0.4, strum: 1 }, { i: 'strings', p: 'X---------------', v: 0.04, sec: 'BK', rv: 0.5 }],
    dr: { kit: 'none', perc: 'cajon', p: 'X..o..x...X..o..', c: '....x..x....x..x', v: 0.7 }, drB: { perc: 'cajon', p: 'X..o..x...X..o.o', c: '..x.x..x..x.x..x' }, rv: 0.3 },
  cerisier: { titre: 'Fleur de cerisier', genre: 'Japon traditionnel', g: 0.55, bpm: 92, root: 50,
    ch: { A: '0:5 0:5 8:5 7:5 5:5 8:5 1:5 0:5', B: '5:5 8:5 1:5 0:5 5:5 1:5 7:5 0:5', C: '8:5 7:5 5:5 0:5' },
    mel: { A: '12 - - - 13 12 8 -  7 - - - 5 - 7 -  8 - 12 - 13 - 17 -  19 - 17 - 13 - 12 -  17 - - - 13 - 12 -  8 - - - 12 - 13 -  13 - 12 - 8 - 7 -  12 - - - - - . .',
      B: '17 - 19 - 20 - - -  20 - 19 17 13 - - -  13 - 17 - 20 - 25 -  24 - - - 19 - - -  17 - 20 - 24 - 20 -  25 - 24 - 20 - 17 -  19 - - - 13 - 12 -  12 - - - - - - -',
      C: '20 - - - 19 - 17 -  19 - - - 13 - 12 -  17 - - - 13 - 12 -  12 - - - - - . .' },
    lead: { i: 'shaku', v: 0.18, o: 0, rv: 0.55 }, l2: { i: 'koto', v: 0.1, o: 0, rv: 0.4 },
    parts: [{ i: 'sub', k: 'b', p: 'R---------------', v: 0.25 }, { i: 'koto', p: '1.2.3.5.3.2.1...', v: 0.08, pan: -0.35, rv: 0.4 }, { i: 'koto', p: '........5.3.2...', v: 0.05, pan: 0.4, sec: 'BK', o: 1 }],
    dr: { kit: 'none', perc: 'taiko', p: 'X.......x...x.x.', v: 0.7 }, drB: { perc: 'taiko', p: 'X...x...X.x.x.xx' }, rv: 0.45 },
  swing: { titre: 'Swing du ring', genre: 'Big band', g: 1.2, bpm: 176, root: 58, sw8: 0.66,
    ch: { A: '2:m7 7:7 0:M7 9:7 2:m7 7:7 0:M7 0:M7', B: '5:M7 6:dim7 0:M7 9:7 2:m7 7:7 0:M7,9:7 2:m7,7:7', C: '4:m7 9:7 2:m7 7:7' },
    mel: { A: '14 . 12 . 9 . 5 .  4 . 5 . 7 . 11 .  12 - 11 - 7 - 4 -  7 . 8 . 13 . 16 .  17 . 14 . 12 . 9 .  11 . 14 . 17 . 19 .  16 - - - 14 . 12 .  11 - 12 - - - . .',
      B: '17 . 16 . 12 . 9 .  18 . 15 . 12 . 9 .  16 - 19 - 23 - 19 -  21 . 19 . 16 . 13 .  14 . 17 . 21 . 24 .  23 - 19 - 17 - 14 -  16 . 12 . 13 . 16 .  17 . 14 . 11 . 7 .',
      C: '19 . 16 . 14 . 11 .  13 . 16 . 19 . 21 .  21 - 17 - 14 - 12 -  11 . 14 . 17 . 19 .' },
    lead: { i: 'brass', v: 0.15, o: 0, rv: 0.3 }, l2: { i: 'reed', v: 0.09, o: -1, rv: 0.3 },
    parts: [{ i: 'upright', k: 'b', p: 'w...w...w...w...', v: 0.4, o: 1 }, { i: 'piano', p: 'x.....x.........', v: 0.07, pan: -0.3 }, { i: 'brass', p: '......x.......x.', v: 0.07, sec: 'B', pan: 0.35, o: -1 }],
    dr: { kit: 'jazz', k: 'o...o...o...o...', r: 'x...x.x.x...x.x.', h: '....x.......x...', s: '..........o....o' }, rv: 0.25 },
  lofi: { titre: 'Pluie sur la vitre', genre: 'Lo-fi', g: 1.3, bpm: 78, root: 53, sw: 0.22, lp: 3800, vin: 1,
    ch: { A: '5:M7 4:m7 2:m7 7:9 5:M7 4:m7 2:m9 7:7sus', B: '0:M9 9:m7 2:m9 7:7sus 0:M9 9:m7 5:M7 7:9', C: '9:m7 2:m7 5:M7 7:7sus' },
    mel: { A: '12 - 9 . 7 - - .  7 . 11 . 14 - 12 .  9 - - . 5 - 12 .  11 - - - - - . .  12 - 16 . 14 - 12 .  11 . 14 . 19 - 16 .  17 - 14 - 12 . 9 .  12 - - - . . . .',
      B: '16 - 14 . 11 - - .  12 . 16 . 19 - - .  17 - 16 - 14 . 12 .  12 - - - . . . .  14 - 16 . 19 - 23 .  21 - 19 . 16 - 12 .  16 - 12 - 9 . 7 .  9 - - - - - . .',
      C: '12 . 16 . 19 - - .  17 . 14 . 12 - - .  16 - - . 12 . 9 .  12 - - - . . . .' },
    lead: { i: 'epiano', v: 0.14, o: 1, rv: 0.4, dl: 0.3 }, l2: { i: 'glass', v: 0.06, o: 1, rv: 0.5 },
    parts: [{ i: 'upright', k: 'b', p: 'R.....R.....5...', v: 0.4, o: 1 }, { i: 'epiano', p: 'X-------......x-', v: 0.07, pan: -0.25, rv: 0.4 }],
    dr: { kit: 'lofi', k: 'x.......x.x.....', s: '....x.......x...', h: 'x.x.x.x.x.x.x.xo', v: 0.6 }, rv: 0.35, dly: 0.75 },
  trap: { titre: '808 royal', genre: 'Trap', g: 0.65, bpm: 140, root: 49,
    ch: { A: '0:m 0:m 8 7 0:m 0:m 5:m 7', B: '5:m 5:m 8 7 5:m 3 1 7', C: '8 10 0:m 7' },
    mel: { A: '7 . 3 . 7 . 12 .  10 . 7 . 3 - 2 0  8 . 12 . 15 . 12 .  11 . 7 . 2 . -1 .  7 . 3 . 7 . 12 .  15 . 14 . 12 - 10 7  8 . 12 . 17 . 15 .  14 - - - 11 - - -',
      B: '17 . 15 . 12 . 8 .  12 - 10 8 5 . 8 .  12 . 15 . 20 . 15 .  14 - - - 11 - - -  17 . 20 . 17 . 12 .  15 - 14 12 10 . 7 .  13 . 12 . 8 . 5 .  7 - - - - - . .',
      C: '15 . . . 12 . 8 .  14 . . . 10 . 5 .  12 . 15 . 19 . 15 .  14 - - - 11 - - -' },
    lead: { i: 'bell', v: 0.12, o: 1, rv: 0.4, dl: 0.3 }, l2: { i: 'choir', v: 0.05, o: 0, rv: 0.5 },
    parts: [{ i: 'b808', k: 'b', p: 'R-----.R--R-----', v: 0.42 }, { i: 'strings', p: 'X---------------', v: 0.04, rv: 0.6, sec: 'BK' }],
    dr: { kit: '808', k: 'x......x..x.....', c: '........x.......', h: 'x.xxx.x.x.x.xxxx', v: 0.7 }, rv: 0.3, dly: 0.75 },
  ska: { titre: 'Soleil skank', genre: 'Ska', g: 1.1, bpm: 152, root: 55,
    ch: { A: '0 9:m 2:m 7 0 9:m 5 7', B: '5 0 5 7 5 0 7 0', C: '2:m 7 4:m 9:m' },
    mel: { A: '7 . 7 9 12 . 7 .  9 . 12 . 16 . 12 .  14 . 12 . 9 . 5 .  7 - - . 11 . 14 .  16 . 16 14 12 . 7 .  9 . 12 . 16 . 19 .  17 . 16 . 14 . 12 .  14 - - - . . . .',
      B: '17 . 17 . 21 . 17 .  16 . 12 . 7 . 12 .  17 . 21 . 24 . 21 .  19 - - . 14 . 11 .  17 . 16 . 17 . 21 .  19 . 16 . 12 . 16 .  14 . 17 . 19 . 23 .  24 - - - . . . .',
      C: '14 - 17 - 21 - 17 -  19 - - - 14 - . .  16 - 19 - 23 - 19 -  21 - - - 16 - . .' },
    lead: { i: 'brass', v: 0.15, o: 0, rv: 0.25 }, l2: { i: 'brass', v: 0.08, o: -1 },
    parts: [{ i: 'fing', k: 'b', p: 'R.3.5.3.R.3.5.6.', v: 0.32 }, { i: 'pluck', p: '..x...x...x...x.', v: 0.07, pan: -0.4 }, { i: 'organ', p: '..x...x...x...x.', v: 0.04, pan: 0.4 }],
    dr: { kit: 'rock', k: 'x.......x.......', s: '....x.......x...', h: 'x.x.x.x.x.x.x.x.' }, rv: 0.2 },
  tango: { titre: 'Tango des lames', genre: 'Tango', g: 1.4, bpm: 116, root: 50,
    ch: { A: '0:m 7:7 7:7 0:m 5:m 0:m 7:7 0:m', B: '5:m 5:m 0:m 0:m 8 2:m7b5 7:7 0:m', C: '3 10 8 7:7' },
    mel: { A: '12 . . 11 12 . 15 .  14 - 11 - 7 - 5 -  8 . 7 . 5 . 2 .  3 - - - 0 - - .  8 . . 7 8 . 12 .  15 - 12 - 7 - 3 -  5 . 7 . 11 . 14 .  12 - - - - - . .',
      B: '17 . . 15 17 . 20 .  20 - 17 - 12 - 8 -  15 . . 14 15 . 19 .  19 - 15 - 12 - 7 -  15 . 12 . 8 . 12 .  14 . 17 . 20 . 17 .  19 - 17 - 14 - 11 -  12 - - - - - . .',
      C: '15 . 19 . 22 - 19 .  17 . 14 . 10 - - .  12 . 15 . 20 - 17 .  19 - - - 11 - - -' },
    lead: { i: 'accord', v: 0.13, o: 0, rv: 0.3 }, l2: { i: 'fiddle', v: 0.08, o: 0, rv: 0.3 },
    parts: [{ i: 'upright', k: 'b', p: 'R..5..R.R...5...', v: 0.38, o: 1 }, { i: 'pizz', p: 'X...x...X...x.x.', v: 0.08, pan: -0.35 }, { i: 'piano', p: 'x..x..x.........', v: 0.05, sec: 'BK', pan: 0.3 }],
    dr: { kit: 'none', perc: 'castanet', p: '........x.x.x...', v: 0.6 }, rv: 0.3 },
  surf: { titre: 'Vague de surf', genre: 'Surf rock', g: 0.85, bpm: 168, root: 52,
    ch: { A: '0:m 3 8 7 0:m 3 5:m 7', B: '5:m 0:m 5:m 7 8 3 1 7', C: '0:m 10 8 7' },
    mel: { A: '7 - 7 - 10 - 12 -  10 - 7 - 3 - - -  8 - 12 - 15 - 12 -  14 - - - 11 - - -  7 - 7 - 10 - 12 -  15 - 14 - 10 - 7 -  8 - 12 - 17 - 15 -  14 - - - - - - -',
      B: '17 - 17 - 20 - 17 -  15 - 12 - 7 - - -  17 - 15 - 12 - 8 -  11 - - - 14 - - -  15 - 12 - 8 - 12 -  15 - 19 - 22 - 19 -  20 - 17 - 13 - 17 -  19 - - - - - . .',
      C: '12 - - - 15 - 19 -  17 - - - 14 - 10 -  12 - - - 15 - 20 -  19 - - - 23 - - -' },
    lead: { i: 'surf', v: 0.14, o: 0, rv: 0.6, trem: 1 }, l2: { i: 'organ', v: 0.05, o: 0 },
    parts: [{ i: 'fing', k: 'b', p: 'R.R.5.5.R.R.5.6.', v: 0.32 }, { i: 'surf', p: 'x...x.x.x...x.x.', v: 0.06, pan: -0.4, rv: 0.5 }],
    dr: { kit: 'rock', k: 'x.....x.x.....x.', s: '....x.......x...', h: 'x.x.x.x.x.x.x.x.' }, fill: { s: '........', t: '........11223333' }, rv: 0.4 },
  mirage: { titre: 'Mirage', genre: 'Oriental', g: 1.25, bpm: 108, root: 50,
    ch: { A: '0 0 1 0 5:m 1 0 0', B: '5:m 10:m 1 0 5:m 10:m 1 0', C: '1 1 0 0' },
    mel: { A: '0 1 4 5 7 - 5 4  5 4 1 0 1 - - .  5 - 8 - 13 - 12 10  8 - 7 - 4 - 1 -  5 - 8 - 12 - 10 8  10 - 8 - 5 - 1 -  4 - 5 - 7 - 8 7  4 - 1 - 0 - - -',
      B: '12 - 13 12 10 - 8 -  10 - - 8 5 - 1 -  8 - 13 - 17 - 13 -  16 - - - 12 - - -  17 - 16 13 12 - 10 8  10 - 13 - 17 - 13 10  13 - 12 10 8 - 5 -  4 - 1 - 0 - - -',
      C: '13 - 17 - 20 - 17 13  17 - 13 - 10 - 8 -  7 - 8 - 7 - 5 4  0 - - - - - . .' },
    lead: { i: 'oud', v: 0.2, o: 0, rv: 0.35, trem: 0 }, l2: { i: 'reed', v: 0.07, o: 0, rv: 0.4 },
    parts: [{ i: 'sub', k: 'b', p: 'R.......R...R...', v: 0.3 }, { i: 'strings', p: 'X---------------', v: 0.04, rv: 0.5, pw: 1 }, { i: 'oud', p: '1...1.5.1...3...', v: 0.06, pan: -0.4, sec: 'BK' }],
    dr: { kit: 'none', perc: 'darbuka', p: 'X.x...x.X...x...', v: 0.75 }, drB: { perc: 'darbuka', p: 'X.x.x.x.X.xxx.x.' }, rv: 0.35 },
  bossa: { titre: 'Bossa du soir', genre: 'Bossa nova', g: 1.15, bpm: 128, root: 55,
    ch: { A: '0:M7 1:dim7 2:m7 7:7 0:M7 1:dim7 2:m7 7:7', B: '5:M7 5:m6 4:m7 9:7 2:m7 7:7 0:M7 0:M7', C: '4:m7 9:7 2:m7 7:7' },
    mel: { A: '11 - 12 11 7 - 4 -  10 - 7 - 4 - 1 -  12 - 9 - 5 - 2 -  5 - 7 - 11 - - -  11 - 12 14 16 - 12 -  13 - 10 - 7 - 4 -  12 - 14 - 17 - 16 14  12 - - - - - . .',
      B: '16 - 14 12 9 - - -  14 - 12 - 8 - - -  11 - 14 - 19 - 16 -  13 - 16 - 19 - - -  17 - 16 14 12 - 9 -  11 - 14 - 17 - 14 -  16 - - - 11 - 12 -  7 - - - - - . .',
      C: '14 - 11 - 7 - 11 -  13 - 16 - 19 - - -  17 - 14 - 12 - 9 -  11 - - - 14 - - -' },
    lead: { i: 'flute', v: 0.14, o: 0, rv: 0.35 }, l2: { i: 'epiano', v: 0.06, o: 0 },
    parts: [{ i: 'upright', k: 'b', p: 'R.....5.R.....5.', v: 0.38, o: 1 }, { i: 'nylon', p: 'x..x..x...x..x..', v: 0.07, pan: -0.35 }],
    dr: { kit: 'none', perc: 'rim', p: 'x..x..x...x..x..', h: '', v: 0.6 }, drB: { perc: 'shaker', p: 'oxoxoxoxoxoxoxox' }, rv: 0.3 },
  club: { titre: 'Club Fracas', genre: 'Électro house', g: 1.2, bpm: 126, root: 53, pump: 1,
    ch: { A: '0:m7 5:m7 8:M7 7:7sus 0:m7 5:m7 3 7:7', B: '8:M7 10 0:m7 0:m7 8:M7 10 5:m7 7:7', C: '8:M7 10 0:m7 7:7sus' },
    mel: { A: '12 . 15 . 12 . 10 7  8 - - - 12 . 8 .  7 . 10 . 12 . 15 .  14 - - - 10 - - -  12 . 15 . 19 . 17 15  17 - - - 15 . 12 .  10 . 15 . 19 . 22 .  19 - - - 17 - . .',
      B: '19 . 20 . 19 . 15 .  17 - - - 14 . 10 .  15 . 19 . 22 . 19 .  15 - - - 12 - - -  20 . 19 . 15 . 12 .  22 - - - 17 . 14 .  20 . 17 . 15 . 12 .  11 - - - 14 - 19 -',
      C: '24 - - - . . . .  22 - - - . . . .  19 - - - 15 - - -  17 - - - . . . .' },
    lead: { i: 'pluck', v: 0.15, o: 1, rv: 0.3, dl: 0.35 }, l2: { i: 'ssaw', v: 0.06, o: 0, pump: 1 },
    parts: [{ i: 'bsaw', k: 'b', p: '..R...R...R...R.', v: 0.3 }, { i: 'ssaw', p: '..X-..X-..X-..X-', v: 0.06, pump: 1, rv: 0.3 }, { i: 'ssaw', p: 'X---------------', v: 0.04, pump: 1, sec: 'BK', o: 1 }],
    dr: { kit: 'house', k: 'x...x...x...x...', c: '....x.......x...', h: 'o.O.o.O.o.O.o.O.' }, rv: 0.25, dly: 0.75 },
  blues: { titre: 'Blues du perdant', genre: 'Blues', g: 1.05, bpm: 112, root: 52, sw8: 0.6,
    ch: { A: '0:7 5:7 0:7 0:7 5:7 5:7 0:7 0:7 7:7 5:7 0:7 7:7', B: '0:7 5:7 0:7 0:7 5:7 5:7 0:7 0:7 7:7 5:7 0:7 7:7' },
    mel: { A: '12 - 10 - 7 . 10 12  15 - 12 - 10 - 9 -  7 . 10 . 12 - 10 7  10 - 7 - 3 4 0 .  17 - 15 - 12 . 9 .  15 - 12 - 10 9 5 .  7 . 10 . 12 . 15 .  16 - - - 12 - . .  14 - 11 - 7 . 11 .  12 - 9 - 5 . 3 .  4 . 7 . 10 12 - .  11 - - - 14 - . .',
      B: '19 - - 15 16 - 12 -  17 - 15 - 12 . 9 .  12 . 15 . 16 . 19 .  22 - 19 - 16 - 12 -  21 - - 17 15 - 12 -  17 - 15 - 12 - 9 -  12 . 15 . 16 . 12 .  10 - 7 - 4 - 0 -  19 - 18 - 17 - 14 -  17 - 15 - 12 - 9 -  7 . 10 . 12 . 16 .  14 - - - 11 - - -' },
    lead: { i: 'dist', v: 0.08, o: 0, rv: 0.35 }, l2: { i: 'organ', v: 0.05, o: 0 },
    parts: [{ i: 'fing', k: 'b', p: 'R.3.5.6.7.6.5.3.', v: 0.32 }, { i: 'organ', p: 'X-------....x---', v: 0.05, pan: 0.35 }, { i: 'piano', p: '....x.......x...', v: 0.06, pan: -0.35 }],
    dr: { kit: 'rock', k: 'x.......x.......', s: '....x.......x...', h: 'x.x.x.x.x.x.x.x.' }, rv: 0.25 },
  dubstep: { titre: 'Basse lourde', genre: 'Dubstep', g: 0.65, bpm: 140, root: 53,
    ch: { A: '0:m 1 0:m 10 0:m 1 8 7', B: '8 10 1 0:m 8 10 1 7', C: '0:m 0:m 1 7' },
    mel: { A: '12 . . . 13 . 12 .  13 - - - 17 - 15 13  12 . . . 10 . 8 7  10 - - - 14 . . .  12 . . . 15 . 12 .  17 - - - 20 - 17 13  15 . . . 12 . 8 .  11 - - - 14 - - -',
      B: '20 - 19 - 15 - 12 -  22 - 19 - 17 - 14 -  20 - 17 - 13 - 8 -  12 - - - 15 - - -  24 - 22 - 20 - 15 -  22 - 19 - 17 - 22 -  25 - 24 - 20 - 17 -  19 - - - . . . .',
      C: '12 - - - - - - -  15 - - - 14 - 12 -  13 - - - 17 - - -  19 - - - - - - -' },
    lead: { i: 'saw', v: 0.1, o: 0, rv: 0.4, dl: 0.3 }, l2: { i: 'choir', v: 0.05, o: 0, rv: 0.5 },
    parts: [{ i: 'wob', k: 'b', p: 'R-------R---R-R-', v: 0.24 }, { i: 'sub', k: 'b', p: 'R---------------', v: 0.25 }, { i: 'strings', p: 'X---------------', v: 0.04, rv: 0.6, sec: 'IK' }],
    dr: { kit: '808', k: 'x.........x.....', s: '........X.......', h: 'x.x.x.x.x.x.x.x.', v: 0.75 }, rv: 0.3, dly: 0.75 },
  souffle: { titre: 'Dernier souffle', genre: 'Épique sombre', g: 0.6, bpm: 150, root: 48,
    ch: { A: '0:m 8 5:m 7 0:m 8 3 7', B: '8 10 3 0:m 8 10 7 7', C: '5:m 3 1 7' },
    mel: { A: '12 - - - 11 12 15 -  15 - 12 - 8 - 7 -  8 - 12 - 17 - 15 12  14 - - - 11 - - -  12 - 15 - 19 - 17 15  20 - 19 - 15 - 12 -  15 - 19 - 22 - 19 15  19 - - - - - . .',
      B: '20 - 19 - 15 - 12 -  17 - 14 - 10 - 14 -  15 - 19 - 22 - 19 -  19 - - - 15 - - -  20 - 24 - 27 - 24 -  26 - 22 - 19 - 17 -  19 - 23 - 26 - 23 -  19 - - - - - - -',
      C: '17 - - - 20 - - -  19 - - - 15 - - -  17 - - - 13 - - -  14 - - - 11 - - -' },
    lead: { i: 'brass', v: 0.16, o: 0, rv: 0.4 }, l2: { i: 'choir', v: 0.08, o: 0, rv: 0.5 },
    parts: [{ i: 'bsaw', k: 'b', p: 'R.R.R.R.R.R.R.R.', v: 0.28, o: 1 }, { i: 'stac', p: '1111111111111111', v: 0.05, pan: -0.35 }, { i: 'choir', p: 'X---------------', v: 0.05, rv: 0.6, pan: 0.3 }],
    dr: { kit: 'rock', k: 'x.......x.x.....', s: '....x.......x...', perc: 'taiko', p: 'X.......X...x...', v: 0.65 }, drB: { k: 'x.x.x.x.x.x.x.x.', s: '....x.......x...', perc: 'taiko', p: 'X...X...X.x.X.x.', v: 0.65 }, rv: 0.35 }
};
// la musique de chaque arène, puis l'ordre des morceaux dans le menu
const STAGE_SONG = { sanctuaire: 'sanctuaire', forge: 'forge', recif: 'recif', toits: 'toits', jardin: 'jardin', train: 'train', glacier: 'glacier', horloge: 'horloge', champignons: 'champignons' };
const TRACKS = Object.keys(SONGS);
// prépare un morceau : accords voisés, mélodies découpées, sorties des pistes, plan des mesures
function songPrep(S) {
  if (S.C) return S;
  S.S = S.S || 16; S.spb = S.spb || 4; S.mu = S.mu || 2; S.bass = S.root - 24 + (S.root < 54 ? 12 : 0);
  const lo = -3;
  S.C = {}; for (const k of ['A', 'B', 'C'].filter(k => S.ch[k])) S.C[k] = S.ch[k].trim().split(/\s+/).map(bar => bar.split(',').map(tok => {
    const [r0, q = ''] = tok.split(':'), r = +r0, iv = CHQ[q];
    return { r: fold(r, -5), iv, tones: [...new Set(iv.map(i => fold(r + i, lo)))].sort((a, b) => a - b) };
  }));
  S.M = {}; for (const k in S.mel) S.M[k] = S.mel[k].trim().split(/\s+/);
  for (const P of S.parts) { P.sec = P.sec || 'IABCK'; if (P.sec.includes('B') && !P.sec.includes('C')) P.sec += 'C'; }
  const sec = (name, ch, lead, l2, crash, fill) => S.C[ch].map((_, k, a) => ({ name, ch, k, lead, l2, crash: crash && !k, fill: fill && k === a.length - 1 }));
  S.intro = sec('I', 'A', null, 0, 0, 0).slice(0, 4);
  S.cycle = [...sec('A', 'A', 'A', 0, 1, 0), ...sec('A', 'A', 'A', 1, 0, 0), ...sec('B', 'B', 'B', 0, 1, 0), ...sec('B', 'B', 'B', 1, 1, 1), ...(S.C.C ? sec('C', 'C', 'C', 1, 1, 1) : []), ...sec('K', 'A', 'K', 0, 0, 0).slice(0, 4)];
  return S;
}
// les sorties d'une piste : volume → panoramique → mélangeur (ou pompe), avec envois vers la réverbération et l'écho
function trackOut(o, S) {
  const ac = AU.ac, g = ac.createGain(), p = ac.createStereoPanner(); g.gain.value = S.g || 1; p.pan.value = o.pan || 0; g.connect(p).connect(o.pump ? AU.pump : AU.mb);
  if (o.rv ?? S.rv) { const r = ac.createGain(); r.gain.value = o.rv ?? S.rv; g.connect(r).connect(AU.mRv); }
  if (o.dl) { const r = ac.createGain(); r.gain.value = o.dl; g.connect(r).connect(AU.dlIn); }
  return g;
}
function musicPlay(id) {
  if (!auInit()) return; if (AU.song === id) return; const S = SONGS[id]; if (!S) return;
  for (const n of AU.outs || []) setTimeout(() => n.disconnect(), 4000);  // laisser sonner la fin de l'ancien morceau
  songPrep(S); AU.song = id; AU.S = S; AU.step = 0; AU.int = 0; AU.nextT = AU.ac.currentTime + 0.12;
  const T = AU.ac.currentTime;
  AU.musLP.frequency.setTargetAtTime(S.lp || 20000, T, 0.05);
  AU.dl.delayTime.setValueAtTime(60 / S.bpm * (S.dly || 0.75), T); AU.dlFb.gain.value = S.fb ?? 0.3; AU.pump.gain.cancelScheduledValues(T); AU.pump.gain.setValueAtTime(1, T);
  AU.outs = [];
  for (const P of [S.lead, S.l2, ...S.parts]) if (P) AU.outs.push(P.out = trackOut(P, S));
  if (S.dr) AU.outs.push(S.drOut = trackOut({ rv: S.dr.rv ?? 0.12 }, S));
  clearInterval(AU.timer); AU.timer = setInterval(musicTick, 40);
}
function musicStop() { AU.song = null; AU.S = null; clearInterval(AU.timer); AU.timer = 0; }
// 0 : normal ; 1 : dernière vie (la musique s'emballe : plus vite, charleston en doubles croches, mélodie doublée à l'octave)
function musicIntensity(k) { AU.int = k; }
function musicTick() {
  const S = AU.S, ac = AU.ac; if (!S || !ac) return;
  const sp = 60 / (S.bpm * (AU.int > 0 ? 1.06 : 1)) / S.spb;
  if (AU.nextT < ac.currentTime - 0.5) AU.nextT = ac.currentTime + 0.05;  // l'onglet a dormi : on reprend sans rattraper
  while (AU.nextT < ac.currentTime + 0.15) { musicStep(S, AU.step, AU.nextT, sp, AU.int > 0); AU.step++; AU.nextT += sp; }
}
const barAt = (S, b) => b < S.intro.length ? S.intro[b] : S.cycle[(b - S.intro.length) % S.cycle.length];
function bassNote(S, C, nC, ch, s, b) {
  const r = C.r, iv = C.iv;
  switch (ch) {
    case 'R': case 'x': case 'X': case 'o': return r; case 'r': case '8': return r + 12; case '3': return r + (iv[1] ?? 4); case '5': return r + (iv[2] ?? 7);
    case '6': return r + 9; case '7': return r + (iv[3] ?? 10); case 'a': return nC.r - 1;
    case 'w': { const q = Math.floor(s / S.spb) % 4; return q === 0 ? r : q === 1 ? r + (iv[1] ?? 4) : q === 2 ? r + (iv[2] ?? 7) : nC.r + (b % 2 ? 1 : -1); }
  }
  return null;
}
function musicStep(S, i, T, sp, hot) {
  const N = S.S, b = Math.floor(i / N), s = i % N, B = barAt(S, b), chs = S.C[B.ch][B.k], C = chs.length > 1 && s >= N / 2 ? chs[1] : chs[0];
  const nB = barAt(S, b + 1), nC = S.C[nB.ch][nB.k][0], L = B.name, bpm = S.bpm;
  const t = T + sp * ((s % 2 ? S.sw || 0 : 0) + (s % 4 === 2 ? S.sw8 || 0 : 0));
  const acc = s === 0 ? 1.12 : s % S.spb === 0 ? 1.04 : s % 2 ? 0.88 : 0.95, hum = () => acc * (0.9 + Math.random() * 0.18), jt = () => t + (Math.random() - 0.5) * 0.014;
  // les pistes d'accompagnement
  for (const P of S.parts) {
    if (!P.sec.includes(L)) continue;
    const pat = P.p, at = (b * N + s) % pat.length, ch = pat[at]; if (ch === '.' || ch === '-') continue;
    let n = 1; while (n < pat.length && pat[(at + n) % pat.length] === '-') n++;
    const d = n * sp * 0.92, v = P.v * (ch === 'X' ? 1 : ch === 'o' ? 0.55 : 0.82) * hum(), I = INS[P.i];
    if (P.k === 'b') { const m = bassNote(S, C, nC, ch, s, b); if (m != null) voice(I, NOTE(S.bass + m + 12 * (P.o || 0)), jt(), d, v, P.out, bpm); continue; }
    let ns;
    if (ch === 'x' || ch === 'X' || ch === 'o') ns = P.pw ? [C.r, C.r + 7, C.r + 12] : C.tones;
    else if (ch >= '1' && ch <= '9') { const k = +ch - 1, Tn = C.tones; ns = [Tn[k % Tn.length] + 12 * Math.floor(k / Tn.length)]; }
    else continue;
    const base = S.root + 12 * (P.o || 0) - (P.pw ? 12 : 0), vv = v / Math.sqrt(ns.length);
    const t0 = jt(); ns.forEach((m, j) => voice(I, NOTE(base + m), t0 + (P.strum ? j * 0.012 : j * 0.003), d * (0.9 + Math.random() * 0.1), vv * (0.92 + Math.random() * 0.16), P.out, bpm));
  }
  // la mélodie (et son double), le pont la joue doucement
  if (B.lead && s % S.mu === 0) {
    const mel = S.M[B.lead === 'K' ? 'A' : B.lead], per = N / S.mu, idx = B.k * per + s / S.mu, tk = mel[idx];
    if (tk !== undefined && tk !== '.' && tk !== '-') {
      let n = 1; while (mel[idx + n] === '-') n++;
      const d = n * S.mu * sp * (n > 1 ? 0.97 : 0.8 + Math.random() * 0.15), m = S.root + 12 + +tk, tl = jt() + 0.004;
      const play = (P, k) => { const f = NOTE(m + 12 * (P.o || 0)), I = INS[P.i];
        if (P.trem) for (let j = 0, nn = Math.max(1, Math.round(d / sp)); j < nn; j++) voice(I, f, tl + j * sp, sp * 0.9, P.v * k * (j ? 0.7 : 1), P.out, bpm);
        else voice(I, f, tl, d, P.v * k * hum(), P.out, bpm); };
      if (B.lead !== 'K') play(S.lead, 1);
      if (S.l2 && (B.l2 || B.lead === 'K')) play(S.l2, B.lead === 'K' ? 1.2 : 1); else if (B.lead === 'K') play(S.lead, 0.55);
      if (hot && B.lead !== 'K') voice(INS[S.lead.i], NOTE(m + 12 * ((S.lead.o || 0) + 1)), tl, d, S.lead.v * 0.35, S.lead.out, bpm);
    }
  }
  // la batterie : l'intro et le pont n'ont que les cymbales et les percussions
  const D0 = S.dr; if (!D0) return;
  const D = L === 'B' && S.drB ? Object.assign({}, D0, S.drB) : D0, lanes = L === 'I' ? 'hrp' : L === 'K' ? 'hp' : 'kschrpty', o = S.drOut, kit = D0.kit, dv = D.v || 0.7;
  const F = B.fill && kit !== 'none' ? Object.assign({ s: '........x.x.xXxX' }, S.fill) : null;
  const t0d = t; for (const ln of lanes) {
    const pat = F && F[ln] !== undefined ? F[ln] : D[ln]; if (!pat) continue;
    const ch = pat[s % pat.length]; if (!ch || ch === '.' || ch === '-') continue;
    const v = dv * (ch === 'X' ? 1 : ch === 'o' ? 0.45 : 0.78) * hum();
    const t = t0d + (Math.random() - 0.5) * 0.007; if (ln === 'p') { const f = PERC[D.perc]; if (f) f(t, v, o, ch === 'X'); continue; }
    if (ln === 't') { DRUM.t(t, v, o, kit, +ch); continue; }
    if (ln === 'h') { DRUM.h(t, ch === 'O' ? v * 1.2 : v, o, kit, ch === 'O'); continue; }
    if (ln === 'k' && S.pump) { AU.pump.gain.setValueAtTime(0.3, t); AU.pump.gain.setTargetAtTime(1, t + 0.02, 0.09); }
    DRUM[ln](t, v, o, kit);
  }
  if (B.crash && s === 0 && kit !== 'chip' && kit !== 'none') DRUM.y(t, dv, o);
  if (hot && kit !== 'none' && s % 2) DRUM.h(t, dv * 0.5, o, kit);
  if (S.vin && Math.random() < 0.35) PERC.crackle(t + Math.random() * sp, 0.6, o);
}
