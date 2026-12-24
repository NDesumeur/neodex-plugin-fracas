// Le jeu en ligne à deux. Le serveur de parties de NeoDex (ctx.room) sert seulement à se trouver : un code, puis deux messages
// (l'offre et la réponse de connexion). Ensuite les deux PC se parlent en direct (WebRTC), sans passer par le serveur.
// Pendant la partie, chaque PC envoie ses touches à chaque image, avec 2 images d'avance (« délai d'entrée »). Si les touches de l'autre
// arrivent en retard, on devine qu'il garde les mêmes, et si on s'est trompé, on revient en arrière et on recalcule (« rollback ») :
// pas d'attente, pas de saccade, la partie reste la même sur les deux écrans.
// Calage : chaque paquet dit où en est l'autre ; celui qui a de l'avance attend une image de temps en temps (jamais deux de suite),
// pour que personne n'ait à s'arrêter net. Coupure : les deux PC se retrouvent sur le serveur de parties avec un code tiré de la graine
// de la partie (seuls eux la connaissent), refont la connexion directe et se renvoient les touches manquées ; la partie reprend.
const NET_DELAY = 2, NET_MAXAHEAD = 9, ICE = [{ urls: 'stun:stun.l.google.com:19302' }, { urls: 'stun:stun.cloudflare.com:3478' }];
function newNet() { return { pname: '', me: 0, host: false, sig: false, code: '', rcode: '', pc: null, dc: null, open: false, peer: '', state: 'off', msg: '', again: false, themAgain: false, lastRx: 0, rtt: 0, play: null, reAt: 0 }; }
// le code de reconnexion : tiré de la graine de la partie, le même sur les deux PC
function netReCode(seed) { const L = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789'; let s = ((seed | 0) ^ 0x2545f491) >>> 0, c = ''; for (let i = 0; i < 7; i++) { c += L[s % 31]; s = Math.floor(s / 31) + i * 7919; } return c; }
function waitIce(pc) { return new Promise(r => { if (pc.iceGatheringState === 'complete') return r(); const f = () => { if (pc.iceGatheringState === 'complete') { pc.removeEventListener('icegatheringstatechange', f); r(); } }; pc.addEventListener('icegatheringstatechange', f); setTimeout(r, 4000); }); }
// la partie en ligne : les entrées des deux joueurs image par image, les sauvegardes pour revenir en arrière
function netPlayNew(S, me) { return { S, me, f: 0, inL: [], inR: [], used: [], lastR: -1, rb: Infinity, saves: new Map(), hashes: new Map(), theirH: new Map(), desync: false, stall: 0, sentAt: 0, rf: -1, rfAge: 0, skip: 0, skipF: -99 }; }
function netInputs(N, f) {
  const loc = f < NET_DELAY ? NOIN : (N.inL[f] || NOIN);
  let rem = N.inR[f]; if (!rem) { for (let k = Math.min(f, N.lastR); k >= 0; k--) if (N.inR[k]) { rem = N.inR[k]; break; } rem = rem || NOIN; N.used[f] = rem; } else N.used[f] = rem;
  return N.me === 0 ? [loc, rem] : [rem, loc];
}
// une image : retour en arrière si besoin, puis on avance d'une image (sauf si on est trop en avance sur l'autre)
// lat : le temps d'un paquet d'un PC à l'autre, en images (la moitié de l'aller-retour)
function netPlayTick(N, local, send, lat = 0) {
  // si les touches reçues ne sont pas celles qu'on avait devinées : on reprend à la première image fausse
  if (N.rb < N.f) {
    const from = N.rb, sv = N.saves.get(from);
    if (sv) { const S = clone(sv); for (let k = from; k < N.f; k++) { N.saves.set(k, clone(S)); step(S, netInputs(N, k)); } N.S = S; }
    N.rb = Infinity;
  }
  if (N.f - N.lastR > NET_MAXAHEAD) { N.stall++; N.rfAge++; send(); return false; }  // l'autre a pris du retard : on l'attend un peu
  N.rfAge++;
  if (N.rf >= 0 && N.f - N.skipF > 20 && N.f - (N.rf + N.rfAge + lat) > 1.5) { N.skip++; N.skipF = N.f; send(); return false; }  // le calage
  N.inL[N.f + NET_DELAY] = local;
  N.saves.set(N.f, clone(N.S));
  step(N.S, netInputs(N, N.f));
  N.f++;
  // on oublie ce qui est sûr (les deux joueurs ont confirmé), en gardant une empreinte de temps en temps pour vérifier
  for (const k of N.saves.keys()) { if (k < Math.min(N.lastR, N.f - 2)) { if (k % 120 === 0) N.hashes.set(k, stateHash(N.saves.get(k))); N.saves.delete(k); } }
  send();
  return true;
}
function netPlayRecv(N, m) {
  // m : { f: dernière image, a: [touches des images f-n+1..f] }
  const n = m.a.length;
  for (let i = 0; i < n; i++) {
    const f = m.f - n + 1 + i, inp = m.a[i]; if (f < 0 || N.inR[f]) continue;
    N.inR[f] = inp;
    if (f < N.f && N.used[f] && !inEq(N.used[f], inp)) N.rb = Math.min(N.rb, f);
    if (f === N.lastR + 1) { N.lastR = f; while (N.inR[N.lastR + 1]) N.lastR++; }
  }
  if (m.g > N.rf) { N.rf = m.g; N.rfAge = 0; }
  if (m.h) { N.theirH.set(m.h[0], m.h[1]); }
  for (const [k, h] of N.theirH) if (N.hashes.has(k)) { if (N.hashes.get(k) !== h) N.desync = true; N.theirH.delete(k); }
}
// le paquet envoyé à chaque image : les 8 dernières touches (si un paquet se perd, le suivant les redonne) ;
// from : après une coupure, toutes les touches depuis cette image (600 au plus par paquet)
function netPacket(N, from) {
  const last0 = N.f - 1 + NET_DELAY, a = [], f0 = from == null ? Math.max(0, last0 - 7) : clamp(from, 0, last0), last = from == null ? last0 : Math.min(last0, f0 + 599);
  for (let f = f0; f <= last; f++) a.push(N.inL[f] || NOIN);
  const o = { t: 'in', f: last, a, g: N.f }; const hk = [...N.hashes.keys()].pop(); if (hk !== undefined && hk !== N.sentH) { o.h = [hk, N.hashes.get(hk)]; N.sentH = hk; }
  return o;
}

// la partie de l'appli qui parle au serveur de parties et à l'autre PC
function netAttach(A, ctx) {
  const N = A.net = newNet(), room = ctx.room, say = s => { N.msg = s; A.netUIUpdate?.(); };
  // la version : les deux PC doivent avoir exactement le même jeu (sinon la partie ne serait pas la même sur les deux écrans)
  const VER = String(ctx.version || '?') + '/' + CHARS.length + '/' + STAGES.length;
  const myName = () => { const P = profOf(A, A.slots[N.me]); return P ? P.n : ''; };
  const tx = o => { if (N.dc && N.dc.readyState === 'open') try { N.dc.send(JSON.stringify(o)); } catch {} };
  const close = why => {
    try { N.dc && N.dc.close(); } catch {} try { N.pc && N.pc.close(); } catch {}
    N.dc = N.pc = null; N.open = false; N.play = null; N.peer = '';  // sinon une ancienne partie garde son ami et répond « pleine » à la suivante
    if (N.code) { room && room.leave().catch(() => {}); N.code = ''; }
    if (why && A.mode === 'net' && A.scr !== 'main' && A.scr !== 'title') { A.toasts.push({ s: A.tr('En ligne'), d: why, t: 0 }); go(A, 'main'); }
    N.state = 'off';
  };
  const setupDC = dc => {
    N.dc = dc; dc.onopen = () => {
      if (N.play && N.state === 're') {  // reconnecté au milieu d'une partie : on reprend où on en était
        N.open = true; N.state = 'on'; N.lastRx = performance.now(); if (N.code) { room.leave().catch(() => {}); N.code = ''; }
        A.toasts.push({ s: A.tr('En ligne'), d: A.tr('Reconnecté !'), t: 0 }); tx({ t: 'rs', from: N.play.lastR + 1 }); tx({ t: 'ping', at: performance.now() }); return; }
      N.open = true; N.state = 'on'; N.lastRx = performance.now(); if (N.code) { room.leave().catch(() => {}); N.code = ''; } say(A.tr('Connecté !')); A.netUI(false); A.mode = 'net'; resetSlots(A); go(A, 'select'); tx({ t: 'hello', v: VER, n: myName() }); A.netPick(); tx({ t: 'ping', at: performance.now() }); };
    dc.onclose = () => { if (N.dc !== dc || !N.open) return; if (N.play && A.scr === 'play') lost(); else close(A.tr('La connexion avec ton ami est coupée.')); };
    dc.onmessage = e => { let m; try { m = JSON.parse(e.data); } catch { return; } N.lastRx = performance.now(); onMsg(m); };
  };
  const newPC = () => { const pc = N.pc = new RTCPeerConnection({ iceServers: ICE }); pc.onconnectionstatechange = () => { if (pc.connectionState === 'failed') { say(A.tr("Connexion directe impossible entre vos deux réseaux (pare-feu ou box trop fermés).")); close(); } }; return pc; };
  // la connexion directe est coupée en pleine partie : on se retrouve sur le serveur de parties avec le code de reconnexion
  async function lost() {
    if (N.state === 're') return;
    N.state = 're'; N.open = false; N.reAt = performance.now(); N.peer = '';
    const dc = N.dc, pc = N.pc; N.dc = N.pc = null; try { dc && dc.close(); } catch {} try { pc && pc.close(); } catch {}
    if (!room) return;
    try { const r = await room.join(N.rcode, A.tr('Joueur')); if (N.state !== 're') { room.leave().catch(() => {}); return; }
      N.code = r.code; N.sig = !!r.host; const h = r.joueurs.find(j => j.host && j.id !== r.id); if (!N.sig && h) N.peer = h.id;
    } catch { }
  }
  function onMsg(m) {
    if (m.t === 'ping') tx({ t: 'pong', at: m.at });
    else if (m.t === 'hello') { if (String(m.v) !== VER) close(A.tr('Vous n\'avez pas la même version de Fracas') + ' (' + A.tr('toi') + ' ' + VER.split('/')[0] + ', ' + A.tr('ton ami') + ' ' + String(m.v).split('/')[0] + '). ' + A.tr('Mettez-le à jour tous les deux.')); else N.pname = String(m.n || '').slice(0, 16); }
    else if (m.t === 'salon') toLobby();
    else if (m.t === 'pong') N.rtt = performance.now() - m.at;
    else if (m.t === 'pick' && A.scr === 'select') { const s = A.slots[1 - N.me]; s.cur = clamp(m.cur | 0, 0, CHARS.length - 1); s.ci = clamp(m.ci | 0, 0, CHARS.length - 1); s.pal = clamp(m.pal | 0, 0, npal(s.ci) - 1); s.ready = !!m.ready; if (typeof m.pn === 'string') N.pname = m.pn.slice(0, 16); }
    else if (m.t === 'go' && !N.host) { if (N.play && N.play.seed === (m.cfg.seed | 0)) return; A.stg = m.cfg.st; A.stocks = m.cfg.stocks; A.slots.forEach((s, i) => { s.ci = m.cfg.ps[i].ci; s.ready = true; }); A.slots.forEach((s, i) => s.pal = clamp(m.pal[i] | 0, 0, npal(s.ci) - 1)); startNet(m.cfg, m.pal); }
    else if (m.t === 'stg' && !N.host && !N.play && (A.scr === 'select' || A.scr === 'stage')) {  // l'invité voit l'hôte choisir l'arène, le mode et le nombre
      const st = clamp(m.st | 0, 0, STAGES.length - 1); if (st !== A.stg && A.scr === 'stage') sfx('move');
      A.stg = st; A.gm = clamp(m.gm | 0, 0, 3); A.stocks = clamp(m.stocks | 0, 1, 5); A.mins = clamp(m.mins | 0, 1, 5); A.evt = m.evt ? 1 : 0;
      if (m.s === 'stage' && A.scr === 'select') go(A, 'stage'); else if (m.s === 'select' && A.scr === 'stage') go(A, 'select'); }
    else if (m.t === 'pret' && N.host && N.play) { if (N.play.wait) { if (!N.play.startAt) N.play.startAt = performance.now() + N.rtt / 2; } tx({ t: 'top', seed: N.play.seed }); }
    else if (m.t === 'top' && !N.host && N.play && N.play.wait && (m.seed | 0) === N.play.seed) N.play.wait = false;
    else if (m.t === 'in' && N.play) netPlayRecv(N.play, m);
    else if (m.t === 'rs' && N.play) tx(netPacket(N.play, m.from | 0));
    else if (m.t === 'again') { N.themAgain = true; if (N.host && N.again) hostGo(); }
    else if (m.t === 'bye') close(A.tr('Ton ami a quitté le salon.'));
  }
  // le perso choisi part à l'autre à chaque changement
  A.netPick = () => { if (A.mode !== 'net' || !N.open) return; const s = A.slots[N.me]; tx({ t: 'pick', cur: s.cur, ci: s.ci, pal: s.pal, ready: s.ready, pn: myName() }); };
  // le salon : après une partie, les deux reviennent au choix des persos sans se déconnecter (changer de perso, relancer) ; on part avec « Quitter le salon »
  function toLobby() { N.play = null; N.again = N.themAgain = false; A.pause = false; A.slots.forEach(s => s.ready = false); musicPlay('menu'); go(A, 'select'); A.netPick(); }
  A.netLobby = () => { tx({ t: 'salon' }); toLobby(); };
  const cfgSafe = c => ({ st: clamp(c.st | 0, 0, STAGES.length - 1), stocks: clamp(c.stocks | 0, 1, 5), mode: MODES.includes(c.mode) ? c.mode : 'vies', min: clamp(c.min | 0, 1, 5), evt: c.evt ? 1 : 0, seed: c.seed | 0, ps: [0, 1].map(i => ({ ci: clamp(c.ps[i].ci | 0, 0, CHARS.length - 1), cpu: 0 })) });
  function startNet(cfg, pal) {
    cfg = cfgSafe(cfg); A.pal = pal.map((x, i) => clamp(x | 0, 0, npal(cfg.ps[i].ci) - 1));
    startMatch(A, cfg); A.S = newMatch(cfg); A.cfg = cfg; N.play = netPlayNew(A.S, N.me); N.again = N.themAgain = false; N.rcode = netReCode(cfg.seed);
    // le départ ensemble : chaque PC prépare la partie (le plus long), l'invité dit « prêt », l'hôte répond « top » et part une demi-latence plus
    // tard, l'invité part en recevant « top » : le « 3, 2, 1 » commence au même moment sur les deux écrans (avant, l'invité partait en retard)
    N.play.wait = true; N.play.seed = cfg.seed | 0; N.play.startAt = 0; N.play.waitN = 0; N.lastRx = performance.now();
  }
  function hostGo() { const cfg = cfgSafe({ st: A.stg, stocks: A.stocks, mode: MODES[A.gm], min: A.mins, evt: A.evt, seed: (Math.random() * 1e9) | 0, ps: A.slots.map(s => ({ ci: s.ci })) }); const pal = A.slots.map(s => s.pal); tx({ t: 'go', cfg, pal }); startNet(cfg, pal); }
  A.netGo = () => { if (N.host) hostGo(); };
  // l'hôte envoie l'écran (choix des persos ou de l'arène) et ses réglages à chaque changement, et toutes les demi-secondes (un message peut se perdre)
  A.netSync = () => {
    if (A.mode !== 'net' || !N.open || !N.host || N.play || (A.scr !== 'select' && A.scr !== 'stage')) return;
    const o = { t: 'stg', s: A.scr, st: A.stg, gm: A.gm, stocks: A.stocks, mins: A.mins, evt: A.evt }, k = JSON.stringify(o);
    if (k !== N.stgK || ++N.stgN % 30 === 0) { N.stgK = k; N.stgN = 0; tx(o); }
  };
  A.netAgain = () => { if (N.again) return; N.again = true; sfx('ok'); tx({ t: 'again' }); if (N.host && N.themAgain) hostGo(); };
  A.netLeave = () => { tx({ t: 'bye' }); close(); };
  // à chaque image de la partie
  A.netTick = local => {
    const P = N.play; if (!P) return;
    const now = performance.now();
    if (N.state === 're') { if (now - N.reAt > 25000) close(A.tr('Ton ami ne répond plus.')); return; }  // la partie attend la reconnexion
    if (now - N.lastRx > (P.wait ? 8000 : 2500)) { lost(); return; }  // au départ, l'autre PC peut mettre un moment à préparer la partie
    if (P.wait) {  // le départ ensemble (voir startNet) ; les messages peuvent se perdre : on les redit toutes les 6 images
      if (N.host) { if (P.startAt && now >= P.startAt) P.wait = false; else if (P.waitN++ % 6 === 0) tx({ t: 'go', cfg: A.cfg, pal: A.pal }); }
      else if (P.waitN++ % 6 === 0) tx({ t: 'pret' });
      if (P.wait) { if (P.waitN % 30 === 0) tx({ t: 'ping', at: now }); return; }
    }
    netPlayTick(P, local, () => tx(netPacket(P)), N.rtt / 2 / (1000 / 60));
    if (P.f - P.lastR > NET_MAXAHEAD && P.stall % 30 === 1) tx({ t: 'rs', from: P.lastR + 1 });  // des touches manquent depuis longtemps : on les redemande
    A.S = P.S;
    if (P.f % 120 === 0) tx({ t: 'ping', at: performance.now() });
  };
  A.netStat = () => { const P = N.play; if (!P) return null; if (P.desync) return { txt: A.tr('Les deux parties ne sont plus identiques'), col: '#ff6a6a' };
    if (N.state === 're') return { txt: A.tr('Connexion perdue, reconnexion…') + ' ' + Math.max(0, Math.ceil((25000 - (performance.now() - N.reAt)) / 1000)) + ' s', col: '#ffd34a' };
    const q = N.rtt < 60 ? 'Connexion excellente' : N.rtt < 120 ? 'Connexion bonne' : N.rtt < 200 ? 'Connexion moyenne' : 'Connexion faible';
    return { txt: A.tr(q) + ' · ' + Math.round(N.rtt) + ' ms' + (P.f - P.lastR > 4 ? ' · ' + A.tr('connexion lente') : ''), col: N.rtt < 120 ? '#9fe8ff' : N.rtt < 200 ? '#ffd34a' : '#ff8a5a' }; };
  // créer ou rejoindre
  A.netHost = async () => {
    if (!room) return say(A.tr("Le jeu en ligne demande une version récente de NeoDex."));
    close(); N.host = N.sig = true; N.me = 0; say(A.tr('Création de la partie…'));
    try {
      const r = await room.create('hôte'); N.code = r.code; N.state = 'wait';
      say(A.tr('Code de la partie : ') + r.code + ' · ' + A.tr('donne-le à ton ami. En attente…'));
    } catch (e) { say(A.tr('Impossible de créer la partie : ') + (e.message || e)); }
  };
  // une invitation d'un ami (bouton « Inviter » de NeoDex) : on va sur l'écran En ligne et on rejoint tout seul
  A.netInvite = async () => {
    let c = null; try { c = room && room.invitation ? await room.invitation() : null; } catch {}
    if (!c || N.open) return;
    A.mode = 'net'; A.pause = false; go(A, 'online'); A.netUI(true); A.netJoin(c);
  };
  A.netJoin = async code => {
    if (!room) return say(A.tr("Le jeu en ligne demande une version récente de NeoDex."));
    close(); N.host = N.sig = false; N.me = 1; say(A.tr('Connexion…'));
    try {
      const r = await room.join(String(code || '').trim().toUpperCase(), 'invité'), h = r.joueurs.find(j => j.host);
      if (!h || r.joueurs.length > 1) { await room.leave(); return say(h ? A.tr('Cette partie a déjà deux joueurs.') : A.tr('Aucune partie avec ce code.')); }
      N.code = r.code; N.peer = h.id; N.state = 'wait'; say(A.tr("Connexion directe à l'hôte…"));
      setTimeout(() => { if (!N.open && N.peer === h.id && N.state === 'wait') { say(A.tr("Connexion directe impossible entre vos deux réseaux (pare-feu ou box trop fermés).")); close(); } }, 20000);
    } catch (e) { say(A.tr('Impossible de rejoindre : ') + (e.message || e)); }
  };
  room && room.on(async ev => {
    if (!N.code) return;
    try {
      if (ev.t === 'arrive' && N.sig) {
        if (N.peer) return void room.send({ t: 'pleine' }, ev.id).catch(() => {});
        N.peer = ev.id; say(A.tr('Ton ami arrive, connexion directe…'));
        const pc = newPC(); setupDC(pc.createDataChannel('fracas', { ordered: false, maxRetransmits: 0 }));
        await pc.setLocalDescription(await pc.createOffer()); await waitIce(pc);
        room.send({ t: 'offre', sdp: pc.localDescription.sdp }, ev.id).catch(() => {});
      } else if (ev.t === 'part' && ev.id === N.peer && !N.open) { N.peer = ''; say(A.tr('Ton ami est parti. Le code reste valable.')); try { N.pc && N.pc.close(); } catch {} N.pc = null; }
      else if (ev.t === 'fin') { if (!N.open) { say(A.tr('Connexion perdue avec le serveur de parties.')); N.code = ''; } }
      else if (ev.t === 'msg' && ev.from === N.peer) {
        const m = ev.data || {};
        if (m.t === 'offre' && !N.sig && typeof m.sdp === 'string') {
          const pc = newPC(); pc.ondatachannel = e => setupDC(e.channel);
          await pc.setRemoteDescription({ type: 'offer', sdp: m.sdp }); await pc.setLocalDescription(await pc.createAnswer()); await waitIce(pc);
          room.send({ t: 'reponse', sdp: pc.localDescription.sdp }, N.peer).catch(() => {});
        } else if (m.t === 'reponse' && N.sig && N.pc && typeof m.sdp === 'string') await N.pc.setRemoteDescription({ type: 'answer', sdp: m.sdp });
        else if (m.t === 'pleine') { say(A.tr('Cette partie a déjà deux joueurs.')); close(); }
      }
    } catch (e) { say(A.tr('Connexion impossible : ') + (e.message || e)); }
  });
  return close;
}
