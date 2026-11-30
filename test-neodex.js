// lancé par le test « local » de NeoDex : l'écran titre, les menus, une partie contre l'ordinateur (et deux ordinateurs entre eux),
// les résultats et un succès, la connexion directe entre deux PC (WebRTC permis dans le bac à sable), et l'icône (avec NEO_SHOTS : des images)
module.exports = async ({ pj, sleep }) => {
  const fs = require('fs'), path = require('path');
  const FR = code => pj(`(async () => { const F = document.getElementById('frCv').__fr, A = F.A; ${code} })()`);
  const shot = async n => { if (!process.env.NEO_SHOTS) return; const d = await pj(`document.getElementById('frCv').toDataURL('image/jpeg', 0.85)`); fs.writeFileSync(path.join(process.env.NEO_SHOTS, 'fracas-' + n + '.jpg'), Buffer.from(d.split(',')[1], 'base64')); };
  // une touche : appuyée le temps que le jeu voie au moins deux images (NeoDex en arrière-plan dessine moins souvent), puis relâchée pareil
  const frames = () => FR('return A.t + (A.S ? A.S.f : 0);');
  const wait2 = async () => { const f0 = await frames(); for (let i = 0; i < 100 && (await frames()) < f0 + 2; i++) await sleep(20); };
  const ready = async () => { for (let i = 0; i < 150 && !(await FR(`return A.scr === 'play' || A.k >= 8;`)); i++) await sleep(20); };  // un écran n'écoute qu'après 8 images
  const key = async code => { await ready(); await FR(`F.IN.keys.add('${code}'); return 0;`); await wait2(); await FR(`F.IN.keys.delete('${code}'); return 0;`); await wait2(); };
  await pj(`window.__e = []; addEventListener('error', e => __e.push(e.message)); 0`);
  await sleep(1200); await shot('0-titre');
  const scr = () => FR('return A.scr;');
  await key('Enter'); if (await scr() !== 'main') throw new Error("l'écran titre devait mener au menu : " + await scr());
  await sleep(1500); await shot('1-menu');
  // contre l'ordinateur : J1 prend Kael, l'ordinateur prend Morgane au niveau 3
  await key('KeyS'); await key('Enter'); await key('KeyF');
  await FR(`A.slots[0].cur = 0; return 0;`); await key('KeyF');
  await FR(`A.slots[1].cur = 6; A.slots[1].cpu = 3; return 0;`); await key('KeyF'); await sleep(400); await shot('2-persos');
  const sl = await FR(`return JSON.stringify(A.slots.map(s => [s.dev, s.ci, s.ready, s.cpu]));`);
  if (sl !== JSON.stringify([['k0', 0, true, 0], ['cpu', 6, true, 3]])) throw new Error('choix des persos : ' + sl);
  await key('Enter'); if (await scr() !== 'stage') throw new Error("l'arène devait suivre : " + await scr());
  await key('KeyD'); await sleep(600); await shot('3-arene');
  await key('Enter'); if (await scr() !== 'play') throw new Error('la partie devait commencer : ' + await scr());
  await sleep(3500);
  // J1 avance et attaque pendant 3 secondes
  await FR(`F.IN.keys.add('KeyD'); return 0;`); await sleep(700); await FR(`F.IN.keys.delete('KeyD'); return 0;`);
  for (let i = 0; i < 8; i++) await key('KeyF');
  await shot('4-partie');
  const st = JSON.parse(await FR(`const S = A.S; return JSON.stringify({ f: S.f, go: S.go, fs: S.fs.map(F => [F.x, F.y, F.dmg, F.act]) });`));
  if (st.go > 0 || st.f < 200) throw new Error("la partie n'avance pas : " + JSON.stringify(st));
  if (st.fs.some(x => x.slice(0, 3).some(v => !Number.isFinite(v)))) throw new Error('position folle : ' + JSON.stringify(st));
  // pause, puis deux ordinateurs finissent la partie en accéléré (vérifie fin, résultats, succès)
  await key('Escape'); if (!(await FR('return A.pause;'))) throw new Error('Échap devait mettre en pause'); await shot('5-pause'); await key('Escape');
  await FR(`A.slots[0].dev = 'cpu'; A.S.fs[0].cpu = 9; A.S.fs.forEach(F => F.stocks = Math.min(F.stocks, 1)); return 0;`);
  let fin = '';
  for (let i = 0; i < 60 && !fin; i++) { fin = await FR(`F.ff(600); return A.scr === 'results' ? 'ok' : '';`); }
  if (!fin) throw new Error("la partie entre deux ordinateurs ne finit pas");
  await sleep(1500); await shot('6-resultats');
  const res = JSON.parse(await FR(`return JSON.stringify({ w: A.res.w, games: A.save.games, got: A.res.got });`));
  if (res.games < 1) throw new Error('la partie devait compter : ' + JSON.stringify(res));
  // la connexion directe entre deux PC : ici deux connexions dans la même page, comme le feraient deux NeoDex
  const rtc = await pj(`(async () => {
    const a = new RTCPeerConnection(), b = new RTCPeerConnection(); let got = '';
    a.onicecandidate = e => e.candidate && b.addIceCandidate(e.candidate); b.onicecandidate = e => e.candidate && a.addIceCandidate(e.candidate);
    const dc = a.createDataChannel('t', { ordered: false, maxRetransmits: 0 });
    b.ondatachannel = e => { e.channel.onmessage = m => { got = m.data; }; };
    await a.setLocalDescription(await a.createOffer()); await b.setRemoteDescription(a.localDescription);
    await b.setLocalDescription(await b.createAnswer()); await a.setRemoteDescription(b.localDescription);
    for (let i = 0; i < 50 && dc.readyState !== 'open'; i++) await new Promise(r => setTimeout(r, 100));
    dc.send('fracas'); for (let i = 0; i < 20 && !got; i++) await new Promise(r => setTimeout(r, 50));
    a.close(); b.close(); return got || ('canal : ' + dc.readyState);
  })()`);
  if (rtc !== 'fracas') throw new Error('connexion directe impossible dans NeoDex : ' + rtc);
  // les autres écrans
  for (const s of ['trophees', 'commandes', 'reglages']) { await FR(`F.go(A, '${s}'); return 0;`); await sleep(700); await shot('7-' + s); }
  await FR(`A.mode = 'net'; F.go(A, 'online'); A.netUI(true); return 0;`); await sleep(700); await shot('8-en-ligne');
  await FR(`A.netUI(false); F.go(A, 'main'); return 0;`);
  const errs = await pj(`window.__e.join(' | ')`); if (errs) throw new Error('erreur : ' + errs);
  // l'icône du plugin, dessinée par le jeu
  if (process.env.NEO_SHOTS) {
    const d = await FR(`const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d');
      const bg = g.createLinearGradient(0, 0, 256, 256); bg.addColorStop(0, '#ff7a1a'); bg.addColorStop(0.55, '#b3203a'); bg.addColorStop(1, '#2a0d40');
      g.beginPath(); g.roundRect(4, 4, 248, 248, 48); g.fillStyle = bg; g.fill(); g.save(); g.clip();
      g.globalCompositeOperation = 'lighter'; for (let i = 0; i < 12; i++) { g.save(); g.translate(128, 150); g.rotate(i * Math.PI / 6); g.fillStyle = 'rgba(255,220,140,0.12)'; g.beginPath(); g.moveTo(0, 0); g.lineTo(220, -24); g.lineTo(220, 24); g.fill(); g.restore(); }
      g.globalCompositeOperation = 'source-over';
      g.strokeStyle = '#fff6d0'; g.lineWidth = 10; g.lineCap = 'round'; g.beginPath(); g.moveTo(26, 214); g.quadraticCurveTo(120, 140, 232, 40); g.stroke();
      F.drawChar(g, 0, 0, F.idlePose(0, 0), 128, 262, 1.25, 1, 0);
      g.restore(); g.lineWidth = 6; g.strokeStyle = '#0a0612'; g.beginPath(); g.roundRect(4, 4, 248, 248, 48); g.stroke();
      return c.toDataURL('image/png');`);
    fs.writeFileSync(path.join(process.env.NEO_SHOTS, 'fracas-icon.png'), Buffer.from(d.split(',')[1], 'base64'));
  }
  return 'menus, partie contre CPU 3, fin entre deux ordinateurs (' + (res.w >= 0 ? 'J' + (res.w + 1) : 'égalité') + '), connexion directe OK';
};
