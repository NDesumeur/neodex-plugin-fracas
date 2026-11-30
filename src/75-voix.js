// les voix : l'annonceur (en anglais), des sons fabriqués par un modèle de voix IA (Kokoro, 76-voixdata.js) ; les persos ne parlent pas,
// et le thème de victoire de chaque perso. Rien de tout ça ne touche à la partie : c'est du son, joué quand le dessin lit les événements.

// ---------- les sons de voix ----------
// décodés une seule fois, dès le premier son du jeu (le décodage prend un instant : il est fini bien avant le premier combat)
const VOXB = {}, VOXC = {}; let voxLoading = false;
function voxLoad() {
  if (voxLoading || !AU.ac || typeof VOX === 'undefined') return; voxLoading = true;
  for (const k in VOX) { const bin = atob(VOX[k]), u = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) u[i] = bin.charCodeAt(i);
    AU.ac.decodeAudioData(u.buffer).then(b => { VOXB[k] = b; }).catch(() => {}); }
}
// chan : une voix ne parle pas par-dessus elle-même (un nouveau cri coupe le précédent du même perso)
function voxPlay(k, o = {}) {
  if (!auInit() || AU.mute) return false; voxLoad(); const b = VOXB[k]; if (!b) return false;
  const ac = AU.ac, src = ac.createBufferSource(), g = ac.createGain(); src.buffer = b; src.playbackRate.value = o.rate || 1; g.gain.value = o.v ?? 1;
  src.connect(g).connect(AU.sfxG); if (o.rv) { const r = ac.createGain(); r.gain.value = o.rv; g.connect(r).connect(AU.sRv); }
  if (o.chan) { const old = VOXC[o.chan]; if (old) try { old.stop(); } catch {} VOXC[o.chan] = src; }
  src.start(); return true;
}

// ---------- le thème de victoire de chaque perso ----------
// [instrument, accompagnement, tempo, note de départ (MIDI), mélodie en demi-tons (une croche par signe, « . » = silence, « - » = tenue), percussion]
const VICT = {
  kael: ['brass', 'strings', 132, 60, '0 . 0 4 7 - 4 7 12 - - - 11 12 14 - 12 - - -', 'timp'],
  lyse: ['koto', 'pizz', 150, 62, '7 3 0 3 7 10 12 - 10 7 3 7 12 - - -', 'tick'],
  gorrok: ['brass', 'strings', 96, 43, '0 - 3 - 5 - 7 - 10 - 7 - 12 - - -', 'taiko'],
  astra: ['celesta', 'harp', 120, 72, '0 4 7 11 12 11 7 4 14 12 11 7 12 - - -', 'triangle'],
  volt: ['sq', 'bsaw', 160, 60, '0 0 12 0 10 0 7 . 3 5 7 10 12 - 12 -', 'k'],
  brasa: ['shaku', 'strings', 112, 62, '0 - 3 5 7 - 10 7 5 - 3 5 0 - - -', 'taiko'],
  morgane: ['accord', 'pizz', 168, 62, '0 4 7 4 0 4 7 12 11 7 4 7 12 - 12 -', 'tamb'],
  nyx: ['choir', 'organ', 100, 57, '0 - 3 - 7 - 6 - 3 - 2 - 0 - - -', 'timp'],
  pip: ['marimba', 'pizz', 170, 67, '0 4 7 12 7 4 9 12 14 12 9 7 12 . 12 .', 'cowbell'],
  sable: ['brass', 'strings', 140, 57, '0 . 0 7 5 . 3 5 7 - 10 12 - - - -', 'timp'],
  bastion: ['organ', 'brass', 92, 48, '0 - 7 - 5 - 4 - 5 - 7 - 12 - - -', 'timp'],
  fenra: ['fiddle', 'harp', 144, 62, '0 2 4 7 9 7 4 2 4 7 9 12 14 - 12 -', 'bodhran'],
  zephine: ['flute', 'harp', 138, 72, '0 - 4 7 - 12 11 - 7 9 - 4 7 - - -', 'triangle'],
  ophis: ['reed', 'upright', 104, 50, '0 3 5 6 7 . 10 7 6 5 3 0 3 - 0 -', 'rim'],
  mastoc: ['brass', 'organ', 132, 48, '0 . 0 . 7 5 3 . 0 . 0 3 5 7 12 -', 'timp'],
  rouage: ['harpsi', 'brass', 140, 60, '0 0 7 7 9 9 7 . 5 5 4 4 2 2 0 -', 'tick'],
  kiri: ['koto', 'strings', 108, 62, '0 - 2 - 5 7 - 9 7 - 5 2 0 - - -', 'rim'],
  ysolde: ['strings', 'brass', 126, 62, '0 . 7 . 12 - 10 12 14 - 12 10 12 - - -', 'timp'],
  ombrelierre: ['mbox', 'celesta', 132, 69, '0 3 7 6 3 0 -1 0 3 7 12 11 12 - - -', 'tick'],
  octave: ['steel', 'fing', 150, 60, '0 4 7 4 9 7 4 0 2 4 7 9 12 - - -', 'conga'],
  mira: ['bsaw', 'brass', 120, 50, '0 . 0 3 5 . 7 . 5 3 0 . 10 - 12 -', 'k'],
  neome: ['sq', 'bsaw', 150, 64, '0 7 12 7 3 7 12 15 14 12 7 10 12 - 12 -', 'k']
};
// joué sur le bus de la musique (le volume de la musique le règle) ; la musique du menu ne repart qu'après
function victoryTheme(id) {
  if (!auInit() || AU.mute) return 0; const V = VICT[id]; if (!V) return 0;
  musicStop(); const ac = AU.ac, [ins, acc, bpm, root, mel, perc] = V, e8 = 30 / bpm, t0 = ac.currentTime + 0.08, out = AU.mb, rv = AU.mRv, N = m => 440 * Math.pow(2, (m - 69) / 12);
  const toks = mel.trim().split(/\s+/); let i = 0;
  while (i < toks.length) { const tk = toks[i]; let n = 1; while (toks[i + n] === '-') n++;
    if (tk !== '.' && tk !== '-') { const t = t0 + i * e8, f = N(root + +tk); voice(INS[ins], f, t, n * e8 * 0.95, 0.22, out, bpm); voice(INS[ins], f, t, n * e8 * 0.95, 0.08, rv, bpm); }
    i += n; }
  // l'accompagnement : l'accord du début, celui du milieu, et le dernier qu'on laisse sonner
  const L = toks.length * e8, ch = (t, d, m) => [0, 4, 7].forEach(k => voice(INS[acc], N(root - 12 + m + k), t, d, 0.09, out, bpm));
  ch(t0, L * 0.5, 0); ch(t0 + L * 0.5, L * 0.25, 5); ch(t0 + L * 0.75, L * 0.5, 0);
  voice(INS.sub || INS.sine, N(root - 24), t0 + L * 0.75, L * 0.5, 0.2, out, bpm);
  const P = PERC[perc] || null, D = DRUM[perc] || null, hit = (t, v) => P ? P(t, v, out, 1) : D ? D(t, v, out, 'rock') : 0;
  for (let k = 0; k < toks.length; k += 4) hit(t0 + k * e8, k ? 0.6 : 0.9);
  hit(t0 + L * 0.75, 1); DRUM.y(t0 + L * 0.75, 0.8, out);
  return Math.ceil((L * 1.25 + 0.4) * 60);  // sa durée, en images
}

// ---------- l'annonceur ----------
// « 3 », « 2 », « 1 », « go », « game », « time », « sd », « tie », « win:<perso> »
function announce(k) { if (AU.vol.sfx) voxPlay('ann:' + k, { chan: 'ann', v: 1.1 }); }
