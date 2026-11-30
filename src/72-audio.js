// Les sons et la musique, fabriqués à la volée (aucun fichier son).
// Ici : le mélangeur (réverbération, écho, pompe), les instruments, la batterie et les bruitages. Les morceaux sont dans 73-musique.
const AU = { ac: null, master: null, sfxG: null, musG: null, vol: { sfx: 0.8, mus: 0.5 }, mute: false, song: null, nextT: 0, step: 0, timer: 0, last: {}, int: 0, pv: 1 };
// une réverbération : du bruit qui s'éteint, un peu différent à gauche et à droite
function auVerb(ac, sec, dk) {
  const n = (ac.sampleRate * sec) | 0, b = ac.createBuffer(2, n, ac.sampleRate);
  for (let ch = 0; ch < 2; ch++) { const d = b.getChannelData(ch); let s = 7 + ch * 31, y = 0; const sr = ac.sampleRate;
    for (let i = 0; i < n; i++) { s = (s * 16807) % 2147483647; const x = s / 1073741823.5 - 1, a = 0.9 - 0.82 * (i / n) ** 0.6; y += a * (x - y); d[i] = y * Math.pow(1 - i / n, dk) * (i < 0.012 * sr ? 0 : i < 0.02 * sr ? (i - 0.012 * sr) / (0.008 * sr) : 1); }
    for (const [ms, g] of [[7, 0.5], [13, 0.38], [19, 0.3], [29, 0.24], [41, 0.18]]) { const k = (ms * (ch ? 1.09 : 1) * sr / 1000) | 0; if (k < n) d[k] += g * (ch ? -1 : 1); } }
  const c = ac.createConvolver(); c.buffer = b; return c;
}
function auInit() {
  if (AU.ac) return AU.ac;
  try {
    const ac = AU.ac = new AudioContext(); AU.master = ac.createGain(); AU.master.connect(ac.destination);
    const comp = ac.createDynamicsCompressor(); comp.threshold.value = -12; comp.ratio.value = 4; comp.attack.value = 0.004; comp.release.value = 0.18; comp.connect(AU.master);
    AU.sfxG = ac.createGain(); AU.sfxG.connect(comp); AU.musG = ac.createGain(); AU.musG.connect(comp);
    // la musique : entrée sèche → filtre (pour les morceaux étouffés) → volume ; une réverbération, un écho et une « pompe » (house)
    AU.musLP = ac.createBiquadFilter(); AU.musLP.type = 'lowpass'; AU.musLP.frequency.value = 20000; AU.musLP.connect(AU.musG);
    AU.mb = ac.createGain(); AU.mb.connect(AU.musLP);
    AU.pump = ac.createGain(); AU.pump.connect(AU.mb);
    AU.mRv = ac.createGain(); const cv = auVerb(ac, 2.6, 3); AU.mRv.connect(cv); cv.connect(AU.musLP);
    AU.dlIn = ac.createGain(); AU.dl = ac.createDelay(2); const fb = ac.createGain(), wet = ac.createGain(); AU.dl.delayTime.value = 0.33; fb.gain.value = 0.3; wet.gain.value = 0.5;
    AU.dlIn.connect(AU.dl); AU.dl.connect(fb); fb.connect(AU.dl); AU.dl.connect(wet); wet.connect(AU.musLP); AU.dlFb = fb;
    // les bruitages ont leur propre salle, plus courte
    AU.sRv = ac.createGain(); const sv = auVerb(ac, 1.6, 2.5); AU.sRv.connect(sv); sv.connect(AU.sfxG);
    auVol();
    const nb = ac.createBuffer(1, ac.sampleRate, ac.sampleRate), d = nb.getChannelData(0); let s = 1; for (let i = 0; i < d.length; i++) { s = (s * 16807) % 2147483647; d[i] = s / 1073741823.5 - 1; } AU.noise = nb;
    // l'onde des consoles 8 bits (créneau à 25 %) et la distorsion des guitares
    const re = new Float32Array(32), im = new Float32Array(32); for (let k = 1; k < 32; k++) im[k] = 2 / (k * Math.PI) * Math.sin(k * Math.PI * 0.25); AU.pw = ac.createPeriodicWave(re, im);
    const cu = new Float32Array(1024); for (let i = 0; i < 1024; i++) { const x = i / 511.5 - 1; cu[i] = Math.tanh(x * 6); } AU.curve = cu;
  } catch { AU.ac = null; }
  return AU.ac;
}
function auVol() { if (!AU.ac) return; AU.sfxG.gain.value = AU.mute ? 0 : AU.vol.sfx * 0.9; AU.musG.gain.value = AU.mute ? 0 : AU.vol.mus * 0.6; }
// ---------- les bruitages : notes et bruits filtrés (AU.pv fait varier un peu la hauteur à chaque fois) ----------
function tone(f, d, o = {}) {
  const ac = AU.ac; if (!ac) return; const t = (o.at || 0) + ac.currentTime, os = ac.createOscillator(), g = ac.createGain(), p = AU.pv;
  os.type = o.type || 'triangle'; os.frequency.setValueAtTime(f * p, t); if (o.to) os.frequency.exponentialRampToValueAtTime(o.to * p, t + d);
  g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(o.v || 0.2, t + (o.a || 0.004)); g.gain.exponentialRampToValueAtTime(0.0001, t + d);
  let n = os; if (o.lp) { const fl = ac.createBiquadFilter(); fl.type = 'lowpass'; fl.frequency.value = o.lp; os.connect(fl); n = fl; }
  if (o.dist) { const w = ac.createWaveShaper(); w.curve = AU.curve; n.connect(w); n = w; }
  n.connect(g).connect(o.bus || AU.sfxG); if (o.rv) { const r = ac.createGain(); r.gain.value = o.rv; g.connect(r).connect(AU.sRv); }
  os.start(t); os.stop(t + d + 0.02);
}
function hiss(d, f, o = {}) {
  const ac = AU.ac; if (!ac) return; const t = (o.at || 0) + ac.currentTime, src = ac.createBufferSource(), fl = ac.createBiquadFilter(), g = ac.createGain(), p = AU.pv;
  src.buffer = AU.noise; src.playbackRate.value = o.rate || 1; fl.type = o.type || 'bandpass'; fl.frequency.setValueAtTime(f * p, t); if (o.to) fl.frequency.exponentialRampToValueAtTime(o.to * p, t + d); fl.Q.value = o.q || 1.2;
  g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(o.v || 0.3, t + (o.a || 0.003)); g.gain.exponentialRampToValueAtTime(0.0001, t + d);
  src.connect(fl).connect(g).connect(o.bus || AU.sfxG); if (o.rv) { const r = ac.createGain(); r.gain.value = o.rv; g.connect(r).connect(AU.sRv); }
  src.start(t, Math.random() * 0.5); src.stop(t + d + 0.02);
}
// la foule qui réagit : des voyelles de bruit (« ooh » puis « ah ») qui gonflent puis retombent
function crowd(v, d, at = 0) { for (const [f, q, k] of [[420, 3, 1], [800, 4, 0.7], [1250, 5, 0.45], [2600, 6, 0.2]]) hiss(d, f * (0.95 + Math.random() * 0.1), { v: v * k, a: d * 0.3, q, to: f * 1.15, at, rv: 0.5 }); }
// le bruit de l'arme de chaque perso, ajouté au choc du coup
const WSND = { kael: 'lame', lyse: 'lame', sable: 'poing', neome: 'poing', astra: 'baton', morgane: 'ancre', gorrok: 'roc', volt: 'metal', brasa: 'poing', pip: 'poing', nyx: 'griffe', bastion: 'roc', fenra: 'lame', zephine: 'baton', ophis: 'griffe', mastoc: 'poing', rouage: 'metal', kiri: 'lame', ysolde: 'baton', ombrelierre: 'baton', octave: 'griffe', mira: 'metal' };
function sfx(k, ty, who) {
  if (!auInit() || AU.mute) return;
  voxLoad();  // les voix se décodent dès le premier son des menus
  const now = AU.ac.currentTime; if (AU.last[k] && now - AU.last[k] < 0.03) return; AU.last[k] = now;  // pas dix fois le même son à la même image
  AU.pv = 0.94 + Math.random() * 0.12;  // jamais deux fois exactement le même son
  switch (k) {
    // les coups : un claquement sec, un corps sourd, et un grain qui dépend de la force
    case 'hit': hiss(0.025, 4200, { v: 0.4, type: 'highpass', q: 0.7 }); tone(170, 0.09, { type: 'sine', to: 70, v: 0.35 }); hiss(0.08, 1500, { v: 0.3, to: 500, q: 0.9 }); break;
    case 'hitH': hiss(0.03, 3600, { v: 0.5, type: 'highpass', q: 0.7 }); tone(140, 0.16, { type: 'sine', to: 48, v: 0.5 }); hiss(0.15, 1100, { v: 0.45, to: 260, q: 0.8 }); tone(90, 0.12, { type: 'square', to: 40, v: 0.08, lp: 600, dist: 1 }); break;
    case 'smash': hiss(0.04, 3000, { v: 0.65, type: 'highpass', q: 0.6 }); tone(110, 0.5, { type: 'sine', to: 32, v: 0.6, rv: 0.25 }); hiss(0.4, 1800, { v: 0.6, to: 160, q: 0.6, rv: 0.35 }); tone(70, 0.3, { type: 'sawtooth', to: 30, v: 0.18, lp: 500, dist: 1 }); break;
    case 'shield': tone(620, 0.16, { type: 'sine', to: 540, v: 0.1 }); tone(1240, 0.12, { type: 'sine', to: 1100, v: 0.05 }); hiss(0.09, 5200, { v: 0.12, q: 2 }); break;
    case 'break': for (let i = 0; i < 6; i++) tone(2200 - i * 260, 0.3, { type: 'sine', v: 0.07, at: i * 0.035, rv: 0.4 }); hiss(0.6, 4200, { v: 0.4, to: 500, q: 0.7, rv: 0.5 }); tone(80, 0.5, { type: 'sine', to: 35, v: 0.4 }); break;
    // l'éjection : une explosion qui s'éloigne, un éclat d'étoile, et la foule
    case 'ko': hiss(1.4, 2600, { v: 0.6, to: 90, q: 0.45, rv: 0.6 }); tone(75, 1.2, { type: 'sine', to: 24, v: 0.65 }); tone(60, 0.5, { type: 'sawtooth', to: 28, v: 0.2, lp: 400, dist: 1 }); tone(2100, 0.8, { type: 'sine', to: 600, v: 0.08, at: 0.06, rv: 0.6 }); crowd(0.14, 1.8, 0.1); break;
    case 'jump': hiss(0.13, 700, { v: 0.16, to: 2400, q: 1.6 }); tone(380, 0.07, { type: 'sine', to: 560, v: 0.035 }); break;
    case 'thud': tone(95, 0.16, { type: 'sine', to: 45, v: 0.34 }); hiss(0.11, 420, { v: 0.24, to: 180, type: 'lowpass' }); break;
    case 'tech': tone(990, 0.08, { type: 'sine', v: 0.1 }); tone(1480, 0.14, { type: 'sine', v: 0.09, at: 0.05, rv: 0.3 }); tone(1980, 0.2, { type: 'sine', v: 0.07, at: 0.1, rv: 0.4 }); hiss(0.06, 6000, { v: 0.12 }); break;
    // deux coups qui se cognent : un tintement métallique qui résonne
    case 'clank': tone(1850, 0.35, { type: 'triangle', to: 1700, v: 0.12, rv: 0.4 }); tone(2770, 0.25, { type: 'sine', to: 2600, v: 0.07, rv: 0.4 }); hiss(0.05, 5000, { v: 0.35, type: 'highpass', q: 0.8 }); tone(240, 0.08, { type: 'sine', to: 120, v: 0.2 }); break;
    // la pointe de l'épée : un « tching » clair par-dessus le coup
    case 'sweet': tone(2600, 0.18, { type: 'sine', to: 2450, v: 0.1, rv: 0.35 }); tone(3900, 0.12, { type: 'sine', v: 0.05, rv: 0.3 }); hiss(0.03, 7000, { v: 0.25, type: 'highpass', q: 0.8 }); break;
    case 'swing': hiss(0.13, 700, { v: 0.14, to: 3000, q: 2.4 }); break;
    case 'grab': hiss(0.05, 900, { v: 0.2, q: 1.5 }); tone(200, 0.07, { type: 'sine', to: 120, v: 0.18 }); break;
    case 'counter': tone(1175, 0.5, { type: 'sine', v: 0.16, rv: 0.5 }); tone(1760, 0.5, { type: 'sine', v: 0.1, at: 0.05, rv: 0.5 }); hiss(0.2, 6000, { v: 0.15 }); tone(140, 0.15, { type: 'sine', to: 60, v: 0.3 }); break;
    case 'refl': tone(700, 0.22, { type: 'sawtooth', to: 1500, v: 0.07, lp: 2600, rv: 0.3 }); tone(1400, 0.15, { type: 'sine', to: 2800, v: 0.05 }); break;
    case 'boom': hiss(0.7, 900, { v: 0.65, to: 70, q: 0.4, rv: 0.5 }); tone(60, 0.7, { type: 'sine', to: 24, v: 0.55 }); tone(50, 0.3, { type: 'square', to: 25, v: 0.12, lp: 300, dist: 1 }); break;
    case 'quake': hiss(0.8, 220, { v: 0.6, to: 60, type: 'lowpass', rv: 0.3 }); tone(45, 0.8, { type: 'sine', to: 25, v: 0.5 }); for (let i = 0; i < 4; i++) hiss(0.08, 1800, { v: 0.12, at: 0.1 + i * 0.09 }); break;
    case 'whoosh': hiss(0.45, 380, { v: 0.32, to: 2200, q: 0.9 }); break;
    case 'flap': hiss(0.1, 550, { v: 0.16, to: 1300 }); break;
    case 'tele': tone(400, 0.3, { type: 'sine', to: 1600, v: 0.09, rv: 0.4 }); tone(600, 0.3, { type: 'sine', to: 2400, v: 0.05, at: 0.03 }); hiss(0.25, 3000, { v: 0.08, to: 8000, q: 3 }); break;
    case 'charge': tone(300 + Math.random() * 30, 0.12, { type: 'sawtooth', to: 600, v: 0.035, lp: 1500 }); break;
    case 'ledge': hiss(0.04, 1400, { v: 0.15, q: 2 }); tone(240, 0.05, { type: 'sine', to: 180, v: 0.12 }); break;
    // la fin de la partie : un accord d'orchestre avec timbale
    case 'game': [261.6, 329.6, 392, 523.3, 659.3].forEach((f, i) => { tone(f, 1.4, { type: 'sawtooth', v: 0.05, lp: 2400, a: 0.02, rv: 0.6 }); tone(f * 2, 1.2, { type: 'sine', v: 0.03, at: 0.01 * i }); }); tone(65, 1.3, { type: 'sine', to: 60, v: 0.5, rv: 0.4 }); hiss(1.2, 6000, { v: 0.12, type: 'highpass', rv: 0.5 }); crowd(0.16, 2.4, 0.2); break;
    // les menus : de petits coups de marimba
    case 'move': tone(880, 0.06, { type: 'sine', v: 0.07 }); tone(3520, 0.03, { type: 'sine', v: 0.015 }); break;
    case 'ok': tone(784, 0.12, { type: 'sine', v: 0.09 }); tone(1175, 0.18, { type: 'sine', v: 0.08, at: 0.06, rv: 0.25 }); tone(4700, 0.04, { type: 'sine', v: 0.015, at: 0.06 }); break;
    case 'back': tone(659, 0.1, { type: 'sine', v: 0.08 }); tone(440, 0.14, { type: 'sine', v: 0.07, at: 0.06 }); break;
    case 'pick': hiss(0.3, 1400, { v: 0.32, to: 260, rv: 0.3 }); tone(98, 0.4, { type: 'sine', to: 70, v: 0.4 }); [392, 587, 784].forEach((f, i) => tone(f, 0.5, { type: 'sawtooth', v: 0.04, lp: 2200, at: 0.03 + i * 0.03, rv: 0.4 })); break;
    case 'count': tone(110, 0.3, { type: 'sine', to: 70, v: 0.45 }); hiss(0.2, 2400, { v: 0.2, to: 800, rv: 0.4 }); tone(440, 0.25, { type: 'sawtooth', v: 0.05, lp: 1800, rv: 0.3 }); break;
    case 'go': tone(80, 0.6, { type: 'sine', to: 40, v: 0.55 }); hiss(0.6, 3000, { v: 0.35, to: 400, q: 0.6, rv: 0.6 }); [440, 554, 659, 880].forEach(f => tone(f, 0.8, { type: 'sawtooth', v: 0.05, lp: 3000, a: 0.01, rv: 0.6 })); crowd(0.12, 1.5, 0.1); break;
    // les événements des arènes
    case 'boing': tone(220, 0.25, { type: 'sine', to: 660, v: 0.16 }); tone(330, 0.2, { type: 'triangle', to: 990, v: 0.05, at: 0.02 }); break;
    case 'bell': for (const [f, v] of [[196, 0.3], [392, 0.14], [466, 0.06], [587, 0.08], [933, 0.05], [1245, 0.03]]) tone(f, 3.2, { type: 'sine', v, a: 0.005, rv: 0.6 }); hiss(0.15, 3000, { v: 0.1 }); break;
    case 'horn': tone(330, 0.9, { type: 'sawtooth', v: 0.07, lp: 1200, rv: 0.4 }); tone(415, 0.9, { type: 'sawtooth', v: 0.06, lp: 1200 }); break;
    case 'rumble': hiss(1.6, 160, { v: 0.5, to: 60, type: 'lowpass' }); tone(42, 1.6, { type: 'sine', to: 30, v: 0.35 }); break;
    case 'wave': hiss(2.2, 700, { v: 0.4, to: 2400, q: 0.5, rv: 0.4 }); hiss(1.6, 300, { v: 0.3, to: 120, type: 'lowpass', at: 0.6 }); break;
    case 'shatter': for (let i = 0; i < 5; i++) tone(2400 + i * 520, 0.2, { type: 'sine', v: 0.05, at: i * 0.03, rv: 0.4 }); hiss(0.25, 5000, { v: 0.25, to: 1500 }); break;
    case 'wind': hiss(3, 500, { v: 0.25, to: 1400, q: 0.6 }); break;
    case 'unlock': [784, 988, 1175, 1568].forEach((f, i) => tone(f, 0.45, { type: 'sine', v: 0.1, at: i * 0.07, rv: 0.4 })); break;
  }
  // le coup qui finit la partie : un grand coup sourd, un souffle qui monte, et la foule
  if (k === 'fin') { tone(48, 1.4, { type: 'sine', to: 26, v: 0.6 }); hiss(1.2, 300, { v: 0.4, to: 3000, q: 0.6, rv: 0.6 }); tone(880, 1.6, { type: 'sine', to: 440, v: 0.05, rv: 1 }); crowd(0.5, 1.6, 0.15); }
  if (who && (k === 'hit' || k === 'hitH' || k === 'smash')) {
    const hv = k === 'hit' ? 1 : k === 'hitH' ? 1.4 : 1.8;
    switch (WSND[who]) {
      case 'lame': tone(2600, 0.16 * hv, { type: 'sine', to: 2100, v: 0.05 * hv }); tone(3900, 0.1 * hv, { type: 'sine', to: 3300, v: 0.03 * hv }); hiss(0.07, 6500, { v: 0.22, q: 2.5 }); break;
      case 'faux': hiss(0.14 * hv, 4200, { v: 0.25, to: 1800, q: 2 }); tone(1700, 0.2 * hv, { type: 'sine', to: 1200, v: 0.04 * hv }); break;
      case 'baton': tone(560, 0.07, { type: 'triangle', to: 320, v: 0.2 * hv, lp: 2000 }); hiss(0.05, 1600, { v: 0.25, q: 5 }); break;
      case 'ancre': tone(70, 0.3 * hv, { type: 'sine', to: 34, v: 0.3 * hv }); tone(820, 0.25 * hv, { type: 'square', to: 760, v: 0.025 * hv, lp: 2400 }); break;
      case 'roc': tone(55, 0.28 * hv, { type: 'sine', to: 28, v: 0.38 * hv }); hiss(0.2 * hv, 260, { v: 0.35, type: 'lowpass' }); break;
      case 'metal': tone(1320, 0.14 * hv, { type: 'square', v: 0.035 * hv, lp: 3200 }); tone(1980, 0.12 * hv, { type: 'sine', v: 0.04 * hv }); break;
      case 'poing': tone(150, 0.09, { type: 'sine', to: 60, v: 0.32 * hv }); hiss(0.04, 1000, { v: 0.25 }); break;
      case 'griffe': hiss(0.06, 3800, { v: 0.22, to: 1600, q: 3 }); hiss(0.06, 3400, { v: 0.18, to: 1400, q: 3, at: 0.035 }); break;
    }
  }
  if (ty === 'e' && k.startsWith('hit')) { hiss(0.18, 5000, { v: 0.2, q: 3 }); tone(2400, 0.1, { type: 'square', to: 1800, v: 0.02, lp: 5000 }); }
  if (ty === 'f' && k.startsWith('hit')) hiss(0.3, 700, { v: 0.24, to: 2000, q: 0.6 });
  if (ty === 'w' && k.startsWith('hit')) hiss(0.22, 500, { v: 0.22, to: 1400, q: 0.9 });
  AU.pv = 1;
}
// ---------- les instruments de la musique ----------
// o : oscillateurs [onde, rapport de fréquence, désaccord en cents, volume] ; e : enveloppe [attaque, déclin, maintien, relâche]
// lp : filtre [départ, résonance, arrivée, durée] (en Hz) ; lk : la même chose en multiples de la note ; vib : [vitesse, profondeur, délai]
// fm : [rapport, indice, déclin de l'indice] ; br : souffle ; bend : la note part de plus bas ; ds : distorsion ; fo : voyelle (chœur)
const INS = {
  sine: { o: [['sine', 1, 0, 1]], e: [0.005, 0.3, 0.7, 0.12] },
  tri: { o: [['triangle', 1, 0, 1]], e: [0.005, 0.2, 0.8, 0.08] },
  sq: { o: [['square', 1, 0, 0.45]], e: [0.003, 0.1, 0.7, 0.05], lp: [4500, 0.7] },
  pulse: { o: [['pulse', 1, 0, 0.5]], e: [0.002, 0.08, 0.65, 0.03] },
  chipb: { o: [['triangle', 1, 0, 1]], e: [0.002, 0.05, 0.95, 0.02] },
  saw: { o: [['sawtooth', 1, -7, 0.4], ['sawtooth', 1, 7, 0.4]], e: [0.006, 0.25, 0.6, 0.12], lp: [3200, 1] },
  ssaw: { o: [['sawtooth', 1, -22, 0.22], ['sawtooth', 1, -9, 0.22], ['sawtooth', 1, 0, 0.22], ['sawtooth', 1, 9, 0.22], ['sawtooth', 1, 22, 0.22]], e: [0.02, 0.3, 0.75, 0.3], lp: [5200, 0.8] },
  pluck: { o: [['sawtooth', 1, 0, 0.6]], e: [0.002, 0.3, 0, 0.1], lp: [7000, 2, 500, 0.18] },
  nylon: { o: [['triangle', 1, 0, 0.75], ['sawtooth', 1, 0, 0.14]], e: [0.002, 0.9, 0, 0.2], lp: [4200, 0.7, 700, 0.5] },
  harp: { o: [['triangle', 1, 0, 0.7], ['sine', 2, 0, 0.2]], e: [0.002, 1.4, 0, 0.4], lp: [5000, 0.5] },
  koto: { o: [['sawtooth', 1, 0, 0.4], ['triangle', 2, 0, 0.2]], e: [0.001, 0.7, 0, 0.2], lp: [7500, 3, 1100, 0.25], bend: [1.015, 0.05] },
  oud: { o: [['sawtooth', 1, 0, 0.45], ['square', 1, 4, 0.12]], e: [0.001, 0.6, 0, 0.15], lp: [4500, 4, 700, 0.2] },
  harpsi: { o: [['sawtooth', 1, 0, 0.35], ['square', 2, 0, 0.1]], e: [0.001, 0.45, 0.04, 0.12], lp: [9000, 1, 2600, 0.25], hp: 260 },
  piano: { o: [['triangle', 1, 0, 0.6], ['sine', 2, 0, 0.26], ['sine', 3, 2, 0.1], ['sine', 4, -2, 0.05]], e: [0.002, 1.6, 0.05, 0.35], lp: [6000, 0.5, 1800, 0.8] },
  epiano: { o: [['sine', 1, 0, 0.8], ['sine', 4, 0, 0.06]], e: [0.002, 1.8, 0.2, 0.35], fm: [1, 1.4, 0.5] },
  bell: { o: [['sine', 1, 0, 0.7]], e: [0.001, 1.8, 0, 0.6], fm: [3.5, 3, 1] },
  mbox: { o: [['sine', 1, 0, 0.7], ['sine', 5.4, 0, 0.12]], e: [0.001, 1.1, 0, 0.3] },
  celesta: { o: [['sine', 1, 0, 0.7], ['sine', 4, 0, 0.18]], e: [0.001, 1.5, 0, 0.4] },
  marimba: { o: [['sine', 1, 0, 0.8], ['sine', 4, 0, 0.25]], e: [0.001, 0.5, 0, 0.12] },
  steel: { o: [['sine', 1, 0, 0.6], ['sine', 2, 0, 0.35], ['sine', 3.01, 0, 0.2]], e: [0.002, 0.7, 0, 0.2], bend: [1.01, 0.04] },
  flute: { o: [['sine', 1, 0, 0.8], ['triangle', 2, 0, 0.08]], e: [0.05, 0.2, 0.85, 0.12], vib: [5, 0.012, 0.25], br: 0.07 },
  shaku: { o: [['sine', 1, 0, 0.8], ['triangle', 2, 0, 0.1]], e: [0.08, 0.3, 0.8, 0.25], vib: [4.5, 0.02, 0.35], br: 0.16, bend: [0.94, 0.14] },
  brass: { o: [['sawtooth', 1, -5, 0.35], ['sawtooth', 1, 5, 0.35]], e: [0.035, 0.3, 0.8, 0.12], lk: [1.5, 1, 6, 0.08], vib: [5.5, 0.006, 0.3] },
  reed: { o: [['square', 1, 0, 0.3], ['sawtooth', 1, 4, 0.2]], e: [0.03, 0.2, 0.85, 0.1], lk: [2, 2, 5, 0.06], vib: [5, 0.008, 0.25] },
  strings: { o: [['sawtooth', 1, -9, 0.25], ['sawtooth', 1, 0, 0.25], ['sawtooth', 1, 9, 0.25]], e: [0.22, 0.3, 0.85, 0.45], lp: [2600, 0.6], vib: [5.5, 0.006, 0.3] },
  fiddle: { o: [['sawtooth', 1, -4, 0.3], ['sawtooth', 1, 4, 0.3]], e: [0.04, 0.2, 0.8, 0.12], lp: [3400, 1.2], vib: [6, 0.01, 0.15] },
  stac: { o: [['sawtooth', 1, -8, 0.25], ['sawtooth', 1, 8, 0.25]], e: [0.008, 0.16, 0.25, 0.08], lp: [3000, 0.7] },
  pizz: { o: [['triangle', 1, 0, 0.7], ['sawtooth', 1, 0, 0.12]], e: [0.002, 0.3, 0, 0.08], lp: [2400, 0.8, 600, 0.2] },
  organ: { o: [['sine', 1, 0, 0.5], ['sine', 2, 0, 0.35], ['sine', 3, 0, 0.18], ['sine', 4, 0, 0.12], ['sine', 8, 0, 0.05]], e: [0.006, 0.1, 0.9, 0.06] },
  accord: { o: [['sawtooth', 1, -9, 0.25], ['sawtooth', 1, 9, 0.25], ['square', 2, 0, 0.06]], e: [0.03, 0.2, 0.85, 0.08], lp: [3200, 1.4], vib: [6.5, 0.004, 0] },
  choir: { o: [['sawtooth', 1, -10, 0.3], ['sawtooth', 1, 0, 0.3], ['sawtooth', 1, 10, 0.3]], e: [0.35, 0.3, 0.9, 0.6], fo: [700, 1150, 2600], vib: [5, 0.008, 0.4] },
  dist: { o: [['sawtooth', 1, -8, 0.4], ['sawtooth', 1, 8, 0.4]], e: [0.003, 0.2, 0.8, 0.08], ds: 1, lp: [3200, 1] },
  surf: { o: [['sawtooth', 1, 0, 0.35], ['triangle', 1, 0, 0.4]], e: [0.002, 0.18, 0.25, 0.1], lp: [3000, 2] },
  glass: { o: [['sine', 1, 0, 0.7], ['sine', 2.01, 0, 0.25]], e: [0.03, 0.5, 0.6, 0.6] },
  acid: { o: [['sawtooth', 1, 0, 0.5]], e: [0.003, 0.2, 0.6, 0.06], lp: [4500, 12, 300, 0.18] },
  wob: { o: [['sawtooth', 1, -6, 0.4], ['square', 1, 6, 0.3]], e: [0.01, 0.2, 0.9, 0.08], ds: 1, wob: 1 },
  // les basses
  sub: { o: [['sine', 1, 0, 1]], e: [0.006, 0.3, 0.9, 0.08] },
  bsaw: { o: [['sawtooth', 1, 0, 0.6]], e: [0.003, 0.2, 0.7, 0.06], lp: [700, 2] },
  fing: { o: [['triangle', 1, 0, 0.8], ['sawtooth', 1, 0, 0.25]], e: [0.003, 0.4, 0.5, 0.08], lp: [1800, 1, 500, 0.15] },
  slap: { o: [['triangle', 1, 0, 0.8], ['sawtooth', 1, 0, 0.35]], e: [0.002, 0.3, 0.4, 0.06], lp: [4500, 2, 600, 0.12], click: 1 },
  upright: { o: [['sine', 1, 0, 0.9], ['triangle', 2, 0, 0.18]], e: [0.004, 0.5, 0.15, 0.1], lp: [1000, 0.7] },
  b808: { o: [['sine', 1, 0, 1]], e: [0.002, 1.2, 0.6, 0.2], bend: [1.6, 0.04], ds: 0.5 },
  reese: { o: [['sawtooth', 1, -16, 0.45], ['sawtooth', 1, 16, 0.45]], e: [0.02, 0.3, 0.9, 0.15], lp: [420, 1.5] }
};
// une note de l'instrument P, à la fréquence f, au temps t (secondes, horloge audio), tenue d secondes, de force v, vers la sortie out
function voice(P, f, t, d, v, out, bpm) {
  const ac = AU.ac, g = ac.createGain(), [a, dc, su, r] = P.e, hold = su ? t + Math.max(d, a) : t + Math.max(dc, a), end = hold + r * 1.6 + 0.05;
  g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + a); g.gain.setTargetAtTime(v * su, t + a, dc / 3); g.gain.setTargetAtTime(0, hold, r / 3);
  const mix = ac.createGain(), oscs = [];
  for (const [ty, mul, det, gg] of P.o) {
    const os = ac.createOscillator(); if (ty === 'pulse') os.setPeriodicWave(AU.pw); else os.type = ty;
    const fr = f * mul; if (P.bend) { os.frequency.setValueAtTime(fr * P.bend[0], t); os.frequency.exponentialRampToValueAtTime(fr, t + P.bend[1]); } else os.frequency.setValueAtTime(fr, t);
    os.detune.value = det + (Math.random() - 0.5) * 7; const og = ac.createGain(); og.gain.value = gg; os.connect(og).connect(mix); oscs.push(os);
  }
  if (P.vib) { const l = ac.createOscillator(), lg = ac.createGain(); l.frequency.value = P.vib[0] * (0.9 + Math.random() * 0.2); lg.gain.setValueAtTime(0, t); lg.gain.linearRampToValueAtTime(f * P.vib[1], t + P.vib[2] + 0.05); l.connect(lg); for (const os of oscs) lg.connect(os.frequency); l.start(t); l.stop(end); }
  if (P.fm) { const m = ac.createOscillator(), mg = ac.createGain(); m.frequency.value = f * P.fm[0]; mg.gain.setValueAtTime(f * P.fm[0] * P.fm[1], t); mg.gain.setTargetAtTime(f * P.fm[0] * P.fm[1] * 0.15, t, P.fm[2] / 3); m.connect(mg); for (const os of oscs) mg.connect(os.frequency); m.start(t); m.stop(end); }
  let n = mix;
  if (P.ds) { const w = ac.createWaveShaper(); w.curve = AU.curve; const pre = ac.createGain(); pre.gain.value = P.ds; n.connect(pre).connect(w); n = w; }
  if (P.lp || P.lk) {
    const fl = ac.createBiquadFilter(); fl.type = 'lowpass'; const L = P.lp || [f * P.lk[0], P.lk[1], f * P.lk[2], P.lk[3]];
    fl.Q.value = L[1]; fl.frequency.setValueAtTime(Math.min(L[0], 18000), t);
    if (P.lk) fl.frequency.linearRampToValueAtTime(Math.min(L[2], 18000), t + L[3]);  // le cuivre s'ouvre
    else if (L[2]) fl.frequency.setTargetAtTime(L[2], t + 0.003, L[3] / 2);  // la corde pincée s'assourdit
    n.connect(fl); n = fl;
  }
  if (P.wob) {  // le filtre qui ouvre et ferme en rythme (dubstep)
    const fl = ac.createBiquadFilter(), l = ac.createOscillator(), lg = ac.createGain(); fl.type = 'lowpass'; fl.Q.value = 6; fl.frequency.value = 700;
    l.type = 'sine'; l.frequency.value = (bpm || 140) / 60 * 2; lg.gain.value = 600; l.connect(lg).connect(fl.frequency); l.start(t); l.stop(end); n.connect(fl); n = fl;
  }
  if (P.hp) { const fl = ac.createBiquadFilter(); fl.type = 'highpass'; fl.frequency.value = P.hp; n.connect(fl); n = fl; }
  if (P.fo) { const sum = ac.createGain(); for (const ff of P.fo) { const b = ac.createBiquadFilter(); b.type = 'bandpass'; b.frequency.value = ff; b.Q.value = 6; n.connect(b).connect(sum); } n = sum; }
  n.connect(g);
  if (P.br) { const s = ac.createBufferSource(), b = ac.createBiquadFilter(), bg = ac.createGain(); s.buffer = AU.noise; b.type = 'bandpass'; b.frequency.value = Math.min(f * 2, 9000); b.Q.value = 1.5; bg.gain.value = P.br; s.connect(b).connect(bg).connect(g); s.start(t, Math.random() * 0.5); s.stop(end); }
  if (P.click) { const s = ac.createBufferSource(), b = ac.createBiquadFilter(), bg = ac.createGain(); s.buffer = AU.noise; b.type = 'highpass'; b.frequency.value = 2500; bg.gain.setValueAtTime(0.5, t); bg.gain.exponentialRampToValueAtTime(0.001, t + 0.03); s.connect(b).connect(bg).connect(g); s.start(t); s.stop(t + 0.05); }
  g.connect(out);
  for (const os of oscs) { os.start(t); os.stop(end); }
}
// ---------- la batterie et les percussions ----------
function dOsc(ty, f0, f1, dd, t, v, out, pw) {
  const ac = AU.ac, o = ac.createOscillator(), g = ac.createGain(); o.type = ty; o.frequency.setValueAtTime(f0, t); if (f1 !== f0) o.frequency.exponentialRampToValueAtTime(f1, t + dd * (pw || 0.5));
  g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(0.001, t + dd); o.connect(g).connect(out); o.start(t); o.stop(t + dd + 0.02);
}
function dNoise(ty, f, q, dd, t, v, out, a, f1) {
  const ac = AU.ac, s = ac.createBufferSource(), b = ac.createBiquadFilter(), g = ac.createGain(); s.buffer = AU.noise; b.type = ty; b.frequency.setValueAtTime(f, t); if (f1) b.frequency.exponentialRampToValueAtTime(f1, t + dd); b.Q.value = q;
  g.gain.setValueAtTime(a ? 0.001 : v, t); if (a) g.gain.exponentialRampToValueAtTime(v, t + a); g.gain.exponentialRampToValueAtTime(0.001, t + dd); s.connect(b).connect(g).connect(out); s.start(t, Math.random() * 0.6); s.stop(t + dd + 0.02);
}
// le métal (cymbales, cloche) : six créneaux à des fréquences qui ne s'accordent pas, puis un passe-haut
function dMetal(t, v, dd, hp, out, k = 1) {
  const ac = AU.ac, b = ac.createBiquadFilter(), g = ac.createGain(); b.type = 'highpass'; b.frequency.value = hp; g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(0.001, t + dd); b.connect(g).connect(out);
  for (const f of [205.3, 304.4, 369.6, 522.7, 540, 800]) { const o = ac.createOscillator(); o.type = 'square'; o.frequency.value = f * k; o.connect(b); o.start(t); o.stop(t + dd + 0.02); }
}
const DRUM = {
  k: (t, v, o, kit) => {
    if (kit === '808') { dOsc('sine', 100, 38, 0.7, t, v * 1.1, o, 0.25); }
    else if (kit === 'chip') { dOsc('square', 180, 40, 0.12, t, v * 0.5, o, 0.6); }
    else if (kit === 'house') { dOsc('sine', 150, 45, 0.38, t, v * 1.1, o, 0.2); dNoise('highpass', 3000, 0.7, 0.015, t, v * 0.3, o); }
    else if (kit === 'lofi') { dOsc('sine', 110, 45, 0.3, t, v * 0.9, o, 0.3); }
    else if (kit === 'jazz') { dOsc('sine', 90, 55, 0.25, t, v * 0.6, o); }
    else { dOsc('sine', 130, 46, 0.32, t, v, o, 0.3); dNoise('highpass', 2500, 0.7, 0.02, t, v * 0.35, o); }
  },
  s: (t, v, o, kit) => {
    if (kit === 'chip') { dNoise('highpass', 2000, 0.7, 0.1, t, v * 0.45, o); return; }
    if (kit === 'jazz') { dNoise('bandpass', 3200, 0.6, 0.16, t, v * 0.35, o, 0.02); return; }  // balai
    if (kit === 'lofi') { dNoise('bandpass', 1700, 0.7, 0.16, t, v * 0.45, o); dOsc('triangle', 200, 170, 0.08, t, v * 0.3, o); return; }
    dNoise('bandpass', kit === 'elec' ? 1400 : 1900, 0.8, kit === 'elec' ? 0.28 : 0.18, t, v * 0.6, o); dOsc('triangle', 210, 165, 0.1, t, v * 0.45, o); dNoise('highpass', 5000, 0.7, 0.08, t, v * 0.25, o);
  },
  c: (t, v, o) => { for (const dt of [0, 0.011, 0.022]) dNoise('bandpass', 1150, 1.2, dt ? 0.03 : 0.025, t + dt, v * 0.5, o); dNoise('bandpass', 1150, 1, 0.18, t + 0.03, v * 0.4, o); },
  h: (t, v, o, kit, open) => kit === 'chip' ? dNoise('highpass', 9000, 0.7, open ? 0.16 : 0.03, t, v * 0.25, o) : dMetal(t, v * 0.16, open ? 0.32 : 0.045, 7500, o),
  r: (t, v, o) => { dMetal(t, v * 0.09, 0.7, 5500, o, 1.3); dOsc('sine', 3200, 3200, 0.25, t, v * 0.02, o); },
  y: (t, v, o) => { dMetal(t, v * 0.12, 1.6, 4500, o, 1.1); dNoise('highpass', 4000, 0.5, 1.6, t, v * 0.18, o); },
  t: (t, v, o, kit, n) => dOsc('sine', [0, 180, 140, 105][n] || 140, ([0, 180, 140, 105][n] || 140) * 0.6, 0.3, t, v * 0.7, o)
};
const PERC = {
  conga: (t, v, o, hi) => dOsc('sine', hi ? 330 : 220, hi ? 300 : 200, 0.22, t, v * 0.5, o),
  taiko: (t, v, o) => { dOsc('sine', 75, 48, 0.9, t, v * 1.1, o, 0.3); dNoise('lowpass', 320, 0.7, 0.3, t, v * 0.5, o); },
  darbuka: (t, v, o, hi) => hi ? dOsc('sine', 115, 72, 0.32, t, v * 0.8, o) : (dNoise('highpass', 3200, 1, 0.05, t, v * 0.35, o), dOsc('sine', 620, 560, 0.05, t, v * 0.2, o)),
  bodhran: (t, v, o) => { dOsc('sine', 92, 62, 0.22, t, v * 0.7, o); dNoise('lowpass', 700, 0.7, 0.08, t, v * 0.25, o); },
  cajon: (t, v, o, hi) => hi ? (dOsc('sine', 95, 60, 0.2, t, v * 0.9, o), dNoise('lowpass', 900, 0.7, 0.06, t, v * 0.3, o)) : dNoise('bandpass', 2200, 0.8, 0.1, t, v * 0.45, o),
  tamb: (t, v, o) => { dMetal(t, v * 0.1, 0.18, 8000, o, 1.6); dNoise('highpass', 7000, 0.7, 0.12, t, v * 0.15, o); },
  cowbell: (t, v, o) => { dOsc('square', 540, 540, 0.22, t, v * 0.08, o); dOsc('square', 800, 800, 0.22, t, v * 0.08, o); },
  triangle: (t, v, o) => { dOsc('sine', 4200, 4200, 1.2, t, v * 0.05, o); dOsc('sine', 6150, 6150, 0.9, t, v * 0.025, o); },
  shaker: (t, v, o) => dNoise('bandpass', 6500, 1, 0.07, t, v * 0.18, o, 0.02),
  rim: (t, v, o) => { dOsc('triangle', 1700, 1700, 0.03, t, v * 0.25, o); dNoise('bandpass', 2500, 2, 0.02, t, v * 0.2, o); },
  castanet: (t, v, o) => { dNoise('bandpass', 3600, 3, 0.03, t, v * 0.35, o); dNoise('bandpass', 3600, 3, 0.03, t + 0.025, v * 0.25, o); },
  tick: (t, v, o, hi) => dOsc('square', hi ? 1500 : 1100, hi ? 1500 : 1100, 0.035, t, v * 0.05, o),
  timp: (t, v, o) => { dOsc('sine', 72, 66, 1.3, t, v * 0.9, o); dNoise('lowpass', 220, 0.7, 0.3, t, v * 0.3, o); },
  palmas: (t, v, o) => { for (const dt of [0, 0.008]) dNoise('bandpass', 1800, 1.4, 0.05, t + dt, v * 0.45, o); },
  crackle: (t, v, o) => dNoise('highpass', 2500 + Math.random() * 4000, 2, 0.006 + Math.random() * 0.01, t, v * 0.25, o)
};
