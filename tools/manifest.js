// écrit plugin.json à partir de la liste des succès du jeu (src/80-menu.js) : une seule liste à tenir à jour
//   node tools/manifest.js
const fs = require('fs'), path = require('path'), vm = require('vm');
const src = fs.readFileSync(path.join(__dirname, '..', 'src', '80-menu.js'), 'utf8');
const m = src.match(/const SUCCES = (\[[\s\S]*?\n\]);/); if (!m) throw new Error('liste SUCCES introuvable');
const SUCCES = vm.runInNewContext(m[1]);
const P = path.join(__dirname, '..', 'plugin.json'), old = fs.existsSync(P) ? JSON.parse(fs.readFileSync(P, 'utf8')) : {};
const man = {
  id: 'neodex.fracas', name: 'Fracas', version: old.version || '1.0.0', author: 'NDesumeur',
  description: "Jeu de combat à plateformes : 10 combattants dessinés et animés à la main, chacun avec ses 26 coups (attaques, smashs chargés, coups en l'air, 4 spéciaux, prises et projections). Plus on a de pourcentage, plus on vole loin : on gagne en éjectant l'autre de l'arène. Boucliers, esquives, roulades, rebords, chutes amorties, 4 arènes animées avec musique. À deux sur le même PC (manettes ou clavier), contre l'ordinateur du niveau 1 au niveau 9, ou en ligne avec un ami (connexion directe, sans attente grâce au retour en arrière). 28 succès et des records.",
  icon: 'icon.png', entry: 'index.js', view: 'fracas', neobase: '>=4.4.0', type: 'app', category: 'Jeux', compatibility: ['windows', 'linux'],
  syncMode: 'aucune', syncInfo: "Rien n'est synchronisé : tes succès, records et réglages restent sur cet appareil.",
  mobile: false, gamepad: true, system: false, dependencies: {}, sdk: '2.1.0', permissions: ['storage', 'rooms'],
  succes: SUCCES.map(([id, nom, texte, cache]) => cache ? { id, nom, texte, cache: true } : { id, nom, texte }),
  records: [
    { id: 'victoires', nom: "Victoires contre l'ordinateur", sens: 'haut', format: 'nombre' },
    { id: 'niveau', nom: "Plus haut niveau de l'ordinateur battu", sens: 'haut', format: 'nombre' },
    { id: 'combo', nom: 'Meilleur combo', sens: 'haut', format: 'nombre' }
  ]
};
fs.writeFileSync(P, JSON.stringify(man, null, 2) + '\n');
console.log('plugin.json : ' + man.succes.length + ' succès, ' + man.records.length + ' records');
