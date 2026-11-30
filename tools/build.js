// assemble les fichiers de src/ (dans l'ordre de leur nom) en un seul index.js, celui que NeoDex charge
//   node tools/build.js
const fs = require('fs'), path = require('path');
const SRC = path.join(__dirname, '..', 'src'), OUT = path.join(__dirname, '..', 'index.js');
const files = fs.readdirSync(SRC).filter(f => f.endsWith('.js')).sort();
const body = files.map(f => '// ===== ' + f + ' =====\n' + fs.readFileSync(path.join(SRC, f), 'utf8').trim() + '\n').join('\n');
fs.writeFileSync(OUT, '// Fracas : jeu de combat à plateformes pour NeoDex. Fichier assemblé par tools/build.js depuis src/ : ne pas le modifier à la main.\n' + body);
console.log('index.js : ' + files.length + ' fichiers, ' + Math.round(body.length / 1024) + ' Ko');
// une faute de syntaxe empêcherait tout le jeu de se charger : on vérifie tout de suite
try { new (require('vm').Script)(fs.readFileSync(OUT, 'utf8').replace(/^export default /m, 'void '), { filename: 'index.js' }); } catch (e) { console.error('ERREUR dans index.js : ' + e.message + '\n' + (e.stack || '').split('\n').slice(0, 3).join('\n')); process.exitCode = 1; }
