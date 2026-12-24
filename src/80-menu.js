// Les menus, dessinés dans la même toile que les parties, sur un écran virtuel de 1920 × 1080 mis à l'échelle de la fenêtre.
// Ils se pilotent à la manette, au clavier ou à la souris. Écrans : titre, menu, persos, arène, partie, résultats, en ligne, succès,
// commandes, réglages.
const UI_W = 1920, UI_H = 1080;
const FONT = (sz, w = 900, it = '') => `${it} ${w} ${Math.round(sz)}px "Segoe UI Black", "Arial Black", Impact, sans-serif`;
const ELCOL = { l: '#ffd76a', n: '#ffffff', f: '#ff7a2a', e: '#4af0ff', w: '#3aa0ff', d: '#b45cff', a: '#ffe27a', v: '#3ae0b0', s: '#e0a040', p: '#8aff4a' };
// la couleur d'un perso : celle de son élément, sinon la couleur la plus vive de sa tenue de base (pour les spéciaux en couleur, etc.)
const CCOL = {};
function charCol(C) {
  if (C.kitEl !== 'n') return ELCOL[C.kitEl] || '#ffffff';
  if (CCOL[C.id]) return CCOL[C.id];
  let best = '#ffffff', bs = 0;
  for (const c of Object.values((SKINS[C.id] || { pals: [{}] }).pals[0])) { if (!/^#[0-9a-f]{6}$/i.test(c)) continue;
    const n = parseInt(c.slice(1), 16), r = n >> 16, g = n >> 8 & 255, b = n & 255, mx = Math.max(r, g, b), mn = Math.min(r, g, b), sc = (mx - mn) * (mx > 90 ? 1 : 0.3);
    if (sc > bs) { bs = sc; best = c; } }
  return CCOL[C.id] = shade(best, 0.25);
}
const SUCCES = [
  ['premiere', 'Premier fracas', 'Gagner une partie'],
  ['cpu3', 'Échauffement', "Battre l'ordinateur de niveau 3"],
  ['cpu5', 'Bagarreur', "Battre l'ordinateur de niveau 5"],
  ['cpu7', 'Champion', "Battre l'ordinateur de niveau 7"],
  ['cpu9', 'Légende', "Battre l'ordinateur de niveau 9"],
  ['cpu9net', 'Intouchable', "Battre l'ordinateur de niveau 9 sans perdre une vie", 1],
  ['local', 'Face à face', 'Jouer une partie à deux sur le même PC'],
  ['enligne', 'Par-delà les écrans', 'Gagner une partie en ligne'],
  ['enligne10', 'Terreur du réseau', 'Gagner 10 parties en ligne'],
  ['combo5', 'Enchaînement', 'Réussir un combo de 5 coups'],
  ['combo10', 'Virtuose', 'Réussir un combo de 10 coups', 1],
  ['meteore', 'Météore', "Frapper un adversaire en l'air vers le bas d'un grand coup"],
  ['remontada', 'Remontada', "Gagner après avoir été à une vie contre trois", 1],
  ['tech', 'Réception parfaite', 'Amortir une chute en roulant au moment du choc'],
  ['rebords', 'Accroché', 'Attraper 100 fois un rebord'],
  ['arenes', 'Globe-trotteur', 'Gagner dans toutes les arènes'],
  ['tous', 'Maître du roster', 'Gagner avec tous les combattants'],
  ['parties50', 'Vétéran', 'Jouer 50 parties'],
  ['kael', "Lame de l'aube", 'Gagner avec Kael'], ['lyse', 'Vent du soir', 'Gagner avec Lyse'], ['gorrok', 'Montagne en marche', 'Gagner avec Gorrok'],
  ['astra', 'Pluie d\'étoiles', 'Gagner avec Astra'], ['volt', 'Haute tension', 'Gagner avec Volt'], ['brasa', 'Cœur de braise', 'Gagner avec Brasa'],
  ['morgane', 'Reine des abysses', 'Gagner avec Morgane'], ['nyx', 'Nuit sans fin', 'Gagner avec Nyx'], ['pip', 'Plume rapide', 'Gagner avec Pip'],
  ['sable', 'Prime encaissée', 'Gagner avec Sable'], ['bastion', 'Rempart vivant', 'Gagner avec Bastion'],
  ['fenra', 'Cinq runes', 'Gagner avec Runa'], ['zephine', 'Danse du vent', 'Gagner avec Zéphine'],
  ['ophis', 'Venin des marais', 'Gagner avec Ophis'], ['mastoc', 'Tombé du ciel', 'Gagner avec Mastoc'], ['rouage', 'Pleine vapeur', 'Gagner avec Rouage'], ['kiri', 'Prière exaucée', 'Gagner avec Kiri'], ['ysolde', 'En plein cœur', 'Gagner avec Ysolde'], ['ombrelierre', 'Tous les fils en main', 'Gagner avec Ombre-Lierre'], ['octave', 'Huit bras valent mieux que deux', 'Gagner avec Octave'], ['mira', "Pilote d'élite", 'Gagner avec Mira'], ['neome', 'Bis !', 'Gagner avec NeoMe'],
  ['m_kael', 'Maîtrise : Kael', 'Gagner 10 parties avec Kael'],
  ['m_lyse', 'Maîtrise : Lyse', 'Gagner 10 parties avec Lyse'],
  ['m_gorrok', 'Maîtrise : Gorrok', 'Gagner 10 parties avec Gorrok'],
  ['m_astra', 'Maîtrise : Astra', 'Gagner 10 parties avec Astra'],
  ['m_volt', 'Maîtrise : Volt', 'Gagner 10 parties avec Volt'],
  ['m_brasa', 'Maîtrise : Brasa', 'Gagner 10 parties avec Brasa'],
  ['m_morgane', 'Maîtrise : Morgane', 'Gagner 10 parties avec Morgane'],
  ['m_nyx', 'Maîtrise : Nyx', 'Gagner 10 parties avec Nyx'],
  ['m_pip', 'Maîtrise : Pip', 'Gagner 10 parties avec Pip'],
  ['m_sable', 'Maîtrise : Sable', 'Gagner 10 parties avec Sable'],
  ['m_bastion', 'Maîtrise : Bastion', 'Gagner 10 parties avec Bastion'],
  ['m_fenra', 'Maîtrise : Runa', 'Gagner 10 parties avec Runa'],
  ['m_zephine', 'Maîtrise : Zéphine', 'Gagner 10 parties avec Zéphine'],
  ['m_ophis', 'Maîtrise : Ophis', 'Gagner 10 parties avec Ophis'],
  ['m_mastoc', 'Maîtrise : Mastoc', 'Gagner 10 parties avec Mastoc'],
  ['m_rouage', 'Maîtrise : Rouage', 'Gagner 10 parties avec Rouage'],
  ['m_kiri', 'Maîtrise : Kiri', 'Gagner 10 parties avec Kiri'],
  ['m_ysolde', 'Maîtrise : Ysolde', 'Gagner 10 parties avec Ysolde'],
  ['m_ombrelierre', 'Maîtrise : Ombre-Lierre', 'Gagner 10 parties avec Ombre-Lierre'],
  ['m_octave', 'Maîtrise : Octave', 'Gagner 10 parties avec Octave'],
  ['m_mira', 'Maîtrise : Mira', 'Gagner 10 parties avec Mira'],
  ['m_neome', 'Maîtrise : NeoMe', 'Gagner 10 parties avec NeoMe'],
  ['st_sanctuaire', 'Conquête : Sanctuaire céleste', 'Gagner une partie dans cette arène : Sanctuaire céleste'],
  ['st_forge', 'Conquête : Forge du volcan', 'Gagner une partie dans cette arène : Forge du volcan'],
  ['st_recif', 'Conquête : Récif de lune', 'Gagner une partie dans cette arène : Récif de lune'],
  ['st_toits', 'Conquête : Toits de Néo', 'Gagner une partie dans cette arène : Toits de Néo'],
  ['st_jardin', 'Conquête : Jardin suspendu', 'Gagner une partie dans cette arène : Jardin suspendu'],
  ['st_train', 'Conquête : Train de nuit', 'Gagner une partie dans cette arène : Train de nuit'],
  ['st_glacier', 'Conquête : Glacier', 'Gagner une partie dans cette arène : Glacier'],
  ['st_horloge', 'Conquête : Tour de l\'horloge', 'Gagner une partie dans cette arène : Tour de l\'horloge'],
  ['st_champignons', 'Conquête : Grotte aux champignons', 'Gagner une partie dans cette arène : Grotte aux champignons'],
  ['cpu1', 'Premiers pas', 'Battre l\'ordinateur de niveau 1'],
  ['cpu2', 'Mise en jambes', 'Battre l\'ordinateur de niveau 2'],
  ['cpu4', 'Ça chauffe', 'Battre l\'ordinateur de niveau 4'],
  ['cpu6', 'Coriace', 'Battre l\'ordinateur de niveau 6'],
  ['cpu8', 'Presque parfait', 'Battre l\'ordinateur de niveau 8'],
  ['parties10', 'Habitué', 'Jouer 10 parties'],
  ['parties25', 'Assidu', 'Jouer 25 parties'],
  ['parties100', 'Centurion', 'Jouer 100 parties'],
  ['parties250', 'Infatigable', 'Jouer 250 parties'],
  ['parties500', 'Pilier de l’arène', 'Jouer 500 parties'],
  ['victoires10', 'Gagnant', 'Gagner 10 parties'],
  ['victoires25', 'Conquérant', 'Gagner 25 parties'],
  ['victoires50', 'Dominateur', 'Gagner 50 parties'],
  ['victoires100', 'Invaincu', 'Gagner 100 parties'],
  ['victoires250', 'Légende vivante', 'Gagner 250 parties'],
  ['ko10', 'Videur', 'Éjecter 10 adversaires'],
  ['ko50', 'Déménageur', 'Éjecter 50 adversaires'],
  ['ko100', 'Canonnier', 'Éjecter 100 adversaires'],
  ['ko250', 'Orbite basse', 'Éjecter 250 adversaires'],
  ['ko500', 'Aller simple', 'Éjecter 500 adversaires'],
  ['combo3', 'Un, deux, trois', 'Réussir un combo de 3 coups'],
  ['combo7', 'Septième ciel', 'Réussir un combo de 7 coups'],
  ['combo15', 'Partition infinie', 'Réussir un combo de 15 coups', 1],
  ['degats150', 'Rouleau compresseur', 'Infliger 150 % de dégâts en une partie'],
  ['degats250', 'Démolisseur', 'Infliger 250 % de dégâts en une partie'],
  ['degats1k', 'Mille coups', 'Infliger 1000 % de dégâts en tout'],
  ['degats10k', 'Force de la nature', 'Infliger 10 000 % de dégâts en tout'],
  ['sansfaute', 'Sans faute', 'Gagner sans perdre une vie'],
  ['intact', 'Pas une égratignure', 'Gagner sans prendre un seul coup', 1],
  ['eclair', 'Éclair', 'Gagner une partie en moins d’une minute'],
  ['survivant', 'Survivant', 'Gagner à plus de 150 % sur sa dernière vie'],
  ['meteore10', 'Pluie de météores', 'Réussir 10 météores'],
  ['tech25', 'Chat retombe sur ses pattes', 'Amortir 25 chutes au moment du choc'],
  ['parade', 'Parade parfaite', 'Lever le bouclier juste au moment du coup'],
  ['parade25', 'Mur de verre', 'Réussir 25 parades parfaites'],
  ['rebords500', 'Funambule', 'Attraper 500 fois un rebord'],
  ['mode_temps', 'Contre la montre', 'Gagner une partie au temps'],
  ['mode_endu', 'Endurant', 'Gagner une partie en endurance'],
  ['mode_ms', 'Coup de grâce', 'Gagner une partie en mort subite'],
  ['modes', 'Toutes les règles', 'Gagner une partie dans chaque mode'],
  ['enligne_p5', 'Connecté', 'Jouer 5 parties en ligne'],
  ['enligne_p25', 'Fibre optique', 'Jouer 25 parties en ligne'],
  ['enligne25', 'Champion du réseau', 'Gagner 25 parties en ligne'],
  ['salon3', 'Habitué du salon', 'Enchaîner 3 parties dans le même salon en ligne'],
  ['tuto1', 'Leçon 1 : Bouger', 'Réussir la leçon 1 du tutoriel'],
  ['tuto2', 'Leçon 2 : Sauter', 'Réussir la leçon 2 du tutoriel'],
  ['tuto3', 'Leçon 3 : Attaquer', 'Réussir la leçon 3 du tutoriel'],
  ['tuto4', 'Leçon 4 : Les smashs', 'Réussir la leçon 4 du tutoriel'],
  ['tuto5', 'Leçon 5 : Les spéciaux', 'Réussir la leçon 5 du tutoriel'],
  ['tuto6', 'Leçon 6 : Le bouclier', 'Réussir la leçon 6 du tutoriel'],
  ['tuto7', 'Leçon 7 : Les esquives', 'Réussir la leçon 7 du tutoriel'],
  ['tuto8', 'Leçon 8 : Les prises', 'Réussir la leçon 8 du tutoriel'],
  ['tuto9', 'Leçon 9 : Les rebords', 'Réussir la leçon 9 du tutoriel'],
  ['tuto10', 'Leçon 10 : La DI', 'Réussir la leçon 10 du tutoriel'],
  ['tuto', 'Diplômé', 'Réussir les dix leçons du tutoriel'],
  ['train1', 'Salle d’entraînement', 'Ouvrir l’entraînement'],
  ['mannequin', 'Souffre-douleur', 'Frapper 500 fois le mannequin'],
  ['local10', 'Soirée canapé', 'Jouer 10 parties à deux sur le même PC'],
  ['profil', 'Carte de visite', 'Créer un profil'],
  ['garde', 'Garde-robe', 'Jouer avec 8 couleurs différentes'],
  ['chevalier', 'Chevalier noir', 'Gagner avec la tenue Chevalier noir de Kael'],
  ['ronin', 'Rōnin de l’aube', 'Gagner avec la tenue Rōnin de l’aube de Kael'],
  ['evenements', 'Imprévu', 'Gagner avec les événements des arènes'],
  ['smash100', 'Frappe lourde', 'Toucher avec 100 smashs'],
  ['spec500', 'Spécialiste', 'Toucher avec 500 coups spéciaux'],
  ['cpu9x5', 'Collectionneur de légendes', 'Battre l\'ordinateur de niveau 9 avec 5 combattants différents', 1],
  ['serie3', 'Série de trois', 'Gagner 3 parties d’affilée'],
  ['serie5', 'Inarrêtable', 'Gagner 5 parties d’affilée'],
  ['serie10', 'Dix à la suite', 'Gagner 10 parties d’affilée'],
  ['curieux', 'Curieux', 'Jouer avec tous les combattants'],
  ['touriste', 'Touriste', 'Jouer dans toutes les arènes'],
  ['miroir', 'Miroir, miroir', 'Gagner un duel entre deux mêmes combattants'],
  ['david', 'David contre Goliath', 'Gagner avec un poids léger contre un poids lourd'],
  ['marathon', 'Marathon', 'Jouer une heure en tout'],
  ['noctambule', 'Noctambule', 'Jouer une partie après minuit', 1],
  ['premierko', 'Premier envol', 'Éjecter un adversaire pour la première fois'],
  ['triple', 'Coup du chapeau', 'Éjecter 3 fois en une partie'],
  ['quintuple', 'Razzia', 'Éjecter 5 fois en une partie', 1],
  ['revanche', 'Prendre sa revanche', 'Gagner la revanche juste après avoir perdu'],
  ['l_kael', 'Légende : Kael', 'Gagner 50 parties avec Kael'],
  ['l_lyse', 'Légende : Lyse', 'Gagner 50 parties avec Lyse'],
  ['l_gorrok', 'Légende : Gorrok', 'Gagner 50 parties avec Gorrok'],
  ['l_astra', 'Légende : Astra', 'Gagner 50 parties avec Astra'],
  ['l_volt', 'Légende : Volt', 'Gagner 50 parties avec Volt'],
  ['l_brasa', 'Légende : Brasa', 'Gagner 50 parties avec Brasa'],
  ['l_morgane', 'Légende : Morgane', 'Gagner 50 parties avec Morgane'],
  ['l_nyx', 'Légende : Nyx', 'Gagner 50 parties avec Nyx'],
  ['l_pip', 'Légende : Pip', 'Gagner 50 parties avec Pip'],
  ['l_sable', 'Légende : Sable', 'Gagner 50 parties avec Sable'],
  ['l_bastion', 'Légende : Bastion', 'Gagner 50 parties avec Bastion'],
  ['l_fenra', 'Légende : Runa', 'Gagner 50 parties avec Runa'],
  ['l_zephine', 'Légende : Zéphine', 'Gagner 50 parties avec Zéphine'],
  ['l_ophis', 'Légende : Ophis', 'Gagner 50 parties avec Ophis'],
  ['l_mastoc', 'Légende : Mastoc', 'Gagner 50 parties avec Mastoc'],
  ['l_rouage', 'Légende : Rouage', 'Gagner 50 parties avec Rouage'],
  ['l_kiri', 'Légende : Kiri', 'Gagner 50 parties avec Kiri'],
  ['l_ysolde', 'Légende : Ysolde', 'Gagner 50 parties avec Ysolde'],
  ['l_ombrelierre', 'Légende : Ombre-Lierre', 'Gagner 50 parties avec Ombre-Lierre'],
  ['l_octave', 'Légende : Octave', 'Gagner 50 parties avec Octave'],
  ['l_mira', 'Légende : Mira', 'Gagner 50 parties avec Mira'],
  ['l_neome', 'Légende : NeoMe', 'Gagner 50 parties avec NeoMe'],
  ['pf_kael', 'Sans une égratignure : Kael', 'Battre l\'ordinateur de niveau 9 avec Kael sans perdre une vie'],
  ['pf_lyse', 'Sans une égratignure : Lyse', 'Battre l\'ordinateur de niveau 9 avec Lyse sans perdre une vie'],
  ['pf_gorrok', 'Sans une égratignure : Gorrok', 'Battre l\'ordinateur de niveau 9 avec Gorrok sans perdre une vie'],
  ['pf_astra', 'Sans une égratignure : Astra', 'Battre l\'ordinateur de niveau 9 avec Astra sans perdre une vie'],
  ['pf_volt', 'Sans une égratignure : Volt', 'Battre l\'ordinateur de niveau 9 avec Volt sans perdre une vie'],
  ['pf_brasa', 'Sans une égratignure : Brasa', 'Battre l\'ordinateur de niveau 9 avec Brasa sans perdre une vie'],
  ['pf_morgane', 'Sans une égratignure : Morgane', 'Battre l\'ordinateur de niveau 9 avec Morgane sans perdre une vie'],
  ['pf_nyx', 'Sans une égratignure : Nyx', 'Battre l\'ordinateur de niveau 9 avec Nyx sans perdre une vie'],
  ['pf_pip', 'Sans une égratignure : Pip', 'Battre l\'ordinateur de niveau 9 avec Pip sans perdre une vie'],
  ['pf_sable', 'Sans une égratignure : Sable', 'Battre l\'ordinateur de niveau 9 avec Sable sans perdre une vie'],
  ['pf_bastion', 'Sans une égratignure : Bastion', 'Battre l\'ordinateur de niveau 9 avec Bastion sans perdre une vie'],
  ['pf_fenra', 'Sans une égratignure : Runa', 'Battre l\'ordinateur de niveau 9 avec Runa sans perdre une vie'],
  ['pf_zephine', 'Sans une égratignure : Zéphine', 'Battre l\'ordinateur de niveau 9 avec Zéphine sans perdre une vie'],
  ['pf_ophis', 'Sans une égratignure : Ophis', 'Battre l\'ordinateur de niveau 9 avec Ophis sans perdre une vie'],
  ['pf_mastoc', 'Sans une égratignure : Mastoc', 'Battre l\'ordinateur de niveau 9 avec Mastoc sans perdre une vie'],
  ['pf_rouage', 'Sans une égratignure : Rouage', 'Battre l\'ordinateur de niveau 9 avec Rouage sans perdre une vie'],
  ['pf_kiri', 'Sans une égratignure : Kiri', 'Battre l\'ordinateur de niveau 9 avec Kiri sans perdre une vie'],
  ['pf_ysolde', 'Sans une égratignure : Ysolde', 'Battre l\'ordinateur de niveau 9 avec Ysolde sans perdre une vie'],
  ['pf_ombrelierre', 'Sans une égratignure : Ombre-Lierre', 'Battre l\'ordinateur de niveau 9 avec Ombre-Lierre sans perdre une vie'],
  ['pf_octave', 'Sans une égratignure : Octave', 'Battre l\'ordinateur de niveau 9 avec Octave sans perdre une vie'],
  ['pf_mira', 'Sans une égratignure : Mira', 'Battre l\'ordinateur de niveau 9 avec Mira sans perdre une vie'],
  ['pf_neome', 'Sans une égratignure : NeoMe', 'Battre l\'ordinateur de niveau 9 avec NeoMe sans perdre une vie'],
  ['sl_sanctuaire', 'Seigneur : Sanctuaire céleste', 'Gagner 30 parties dans cette arène : Sanctuaire céleste'],
  ['sl_forge', 'Seigneur : Forge du volcan', 'Gagner 30 parties dans cette arène : Forge du volcan'],
  ['sl_recif', 'Seigneur : Récif de lune', 'Gagner 30 parties dans cette arène : Récif de lune'],
  ['sl_toits', 'Seigneur : Toits de Néo', 'Gagner 30 parties dans cette arène : Toits de Néo'],
  ['sl_jardin', 'Seigneur : Jardin suspendu', 'Gagner 30 parties dans cette arène : Jardin suspendu'],
  ['sl_train', 'Seigneur : Train de nuit', 'Gagner 30 parties dans cette arène : Train de nuit'],
  ['sl_glacier', 'Seigneur : Glacier', 'Gagner 30 parties dans cette arène : Glacier'],
  ['sl_horloge', 'Seigneur : Tour de l\'horloge', 'Gagner 30 parties dans cette arène : Tour de l\'horloge'],
  ['sl_champignons', 'Seigneur : Grotte aux champignons', 'Gagner 30 parties dans cette arène : Grotte aux champignons'],
  ['parties1000', 'Vétéran', 'Jouer 1000 parties'],
  ['parties2500', 'Une vie de combats', 'Jouer 2500 parties'],
  ['victoires500', 'Cinq cents couronnes', 'Gagner 500 parties'],
  ['victoires1000', 'Millénaire', 'Gagner 1000 parties'],
  ['ko1000', 'Mille envols', 'Éjecter 1000 adversaires'],
  ['ko2500', 'Catapulte', 'Éjecter 2500 adversaires'],
  ['ko5000', 'Orbite basse', 'Éjecter 5000 adversaires'],
  ['degats50k', 'Démolisseur', 'Infliger 50 000 % de dégâts en tout'],
  ['degats100k', 'Cataclysme', 'Infliger 100 000 % de dégâts en tout'],
  ['combo20', 'Chorégraphe', 'Réussir un combo de 20 coups'],
  ['combo25', 'Partition parfaite', 'Réussir un combo de 25 coups'],
  ['combo30', 'Sans retomber', 'Réussir un combo de 30 coups'],
  ['serie20', 'Vingt à la suite', 'Gagner 20 parties d’affilée'],
  ['serie30', 'Invaincu', 'Gagner 30 parties d’affilée'],
  ['cpu9x10', 'Panthéon', 'Battre l\'ordinateur de niveau 9 avec 10 combattants différents'],
  ['cpu9x22', 'Maître de tous les styles', 'Battre l\'ordinateur de niveau 9 avec tous les combattants'],
  ['cpu9x100', 'Tueur de machines', 'Battre 100 fois l\'ordinateur de niveau 9'],
  ['cpu9pf10', 'Dix fois intouchable', 'Battre 10 fois l\'ordinateur de niveau 9 sans perdre une vie'],
  ['cpu9intact', 'Fantôme', 'Battre l\'ordinateur de niveau 9 sans prendre un seul dégât'],
  ['cpu9eclair', 'Exécution', 'Battre l\'ordinateur de niveau 9 en moins d\'une minute'],
  ['cpu9serie10', 'Implacable', 'Battre l\'ordinateur de niveau 9 dix fois d\'affilée'],
  ['enligne50', 'Star du réseau', 'Gagner 50 parties en ligne'],
  ['enligne100', 'Légende en ligne', 'Gagner 100 parties en ligne'],
  ['enligne_p100', 'Habitué des salons', 'Jouer 100 parties en ligne'],
  ['salon10', 'Nuit blanche', 'Jouer 10 parties de suite dans le même salon'],
  ['meteore100', 'Pluie de météores', 'Frapper 100 fois un adversaire en l\'air vers le bas d\'un grand coup'],
  ['tech250', 'Chat retombe sur ses pattes', 'Amortir 250 chutes'],
  ['parade250', 'Mur infranchissable', 'Réussir 250 parades'],
  ['rebords2500', 'Funambule', 'Attraper 2500 rebords'],
  ['smash1000', 'Marteau-pilon', 'Toucher avec 1000 smashs'],
  ['spec5000', 'Arsenal', 'Toucher avec 5000 coups spéciaux'],
  ['mannequin5000', 'Le mannequin demande grâce', 'Frapper 5000 fois le mannequin'],
  ['intact10', 'Insaisissable', 'Gagner 10 parties sans prendre un seul dégât'],
  ['degats400', 'Rouleau compresseur', 'Infliger 400 % de dégâts en une partie'],
  ['marathon10', 'Dix heures de fracas', 'Jouer dix heures en tout'],
  ['marathon50', 'Une vie à Fracas', 'Jouer cinquante heures en tout'],
  ['garde100', 'Défilé de mode', 'Jouer avec 100 couleurs différentes'],
  ['couturier', 'Grand couturier', 'Gagner avec 20 tenues spéciales différentes'],
  ['tous5', 'Touche-à-tout', 'Gagner 5 parties avec chaque combattant'],
  ['tous10', 'Maître d’armes', 'Gagner 10 parties avec chaque combattant'],
  ['modes10', 'Polyvalent', 'Gagner 10 parties dans chaque mode'],
  ['revanche10', 'Rancunier', 'Gagner 10 revanches juste après avoir perdu'],
  ['remontada10', 'Roi du retour', 'Gagner 10 parties en étant revenu de loin'],
  ['survivant10', 'Increvable', 'Gagner 10 parties avec une seule vie et plus de 150 %'],
  ['miroir10', 'Galerie des glaces', 'Gagner 10 duels entre deux mêmes combattants'],
  ['david10', 'Fronde légendaire', 'Gagner 10 fois avec un poids léger contre un poids lourd'],
  ['local100', 'Canapé usé', 'Jouer 100 parties à deux sur le même PC']
];
// le menu principal : des tuiles [id, titre, texte, x, y, l, h, couleur]
const MAIN = [
  ['fight', 'COMBAT', "Contre l'ordinateur, ou à deux sur ce PC : un deuxième joueur appuie sur A pour prendre la place de l'ordinateur.", 80, 190, 820, 560, '#ff4d2e'],
  ['train', 'ENTRAÎNEMENT', 'Contre un mannequin : les zones des coups, leurs dégâts, leur vitesse et la démo de chaque coup.', 930, 190, 440, 270, '#2e8bff'],
  ['net', 'EN LIGNE', "Un salon avec un ami sur un autre PC : on change de perso, on relance, on part quand on veut.", 1400, 190, 440, 270, '#2ee08a'],
  ['tuto', 'TUTORIEL', 'Dix petites leçons pour apprendre à se battre : bouger, bouclier, prises, rebords, DI…', 930, 480, 440, 270, '#ffd23a'],
  ['coups', 'LISTE DES COUPS', 'Tous les coups de chaque combattant : comment les sortir, leurs dégâts et leur vitesse.', 1400, 480, 440, 270, '#a35cff'],
  ['trophees', 'SUCCÈS', 'Tes trophées, tes victoires et tes meilleurs combos.', 80, 775, 425, 200, '#ffc22e'],
  ['profils', 'PROFILS', 'Un profil par joueur : son nom, ses touches, son perso préféré et ses statistiques.', 520, 775, 425, 200, '#ff5cb8'],
  ['commandes', 'COMMANDES', 'Les touches de la manette et du clavier : choisis-les toi-même.', 960, 775, 425, 200, '#2ed3e0'],
  ['reglages', 'RÉGLAGES', "Volume, plein écran, qualité de l'image, tremblement de l'écran, vibration et zone morte des manettes.", 1400, 775, 440, 200, '#9aa3b5']
];
// dessiner un perso hors d'une partie (menus, résultats)
let charCv = null;
function drawChar(g, ci, pal, pose, x, y, sc, face, t, vis, rim = '#ffb46e') {
  const C = CHARS[ci], R = rigOf(C), j = fk(R, pose), sk = SKINS[C.id], m = g.getTransform(), k = Math.hypot(m.a, m.b) || 1;  // dessiné à la taille réelle à l'écran
  const box = Math.ceil(Math.max(C.h * 2.6, 2 * (C.h * 0.6 + (C.wpn || 0) + (vis && vis.reach || 0))) * sc * k), cv = charCv || (charCv = document.createElement('canvas'));
  const pc = skinPal(C.id, pal); silPaint(cv, box, sc * k, face, rim, (o, D) => { D.t = t; sk.draw(o, j, R, C, D, pc, vis || { cape: {}, cape2: {}, hair: {}, wind: [-0.25, 0] }); }, 1, palTint(pc, pal));
  g.drawImage(cv, 0, 0, box, box, x - box / 2 / k, y - box * 0.72 / k, box / k, box / k);
  return j;
}
const idlePose = (ci, t, port = 0) => poseFor({ act: 'idle', af: 0, port, x: 0, m: {}, vy: 0 }, CHARS[ci], t);
// une suite de coups pour montrer un perso dans les menus
const SHOW = ['fsmash', 'nspec', 'usmash', 'sspec', 'jab', 'dsmash', 'fair', 'uspec', 'ftilt', 'dspec'];
function showPose(ci, k) {
  const C = CHARS[ci], cyc = k % 420, mi = Math.floor(k / 420) % SHOW.length, M = C.moves[SHOW[mi]];
  if (cyc < 300 || !M) return idlePose(ci, k);
  const f = cyc - 300; return f < M.f ? poseAt(M.pose, f) : idlePose(ci, k);
}
function txt(g, s, x, y, sz, col = '#fff', al = 'left', o = {}) {
  g.font = FONT(sz, o.w || 900, o.it || ''); g.textAlign = al; g.textBaseline = o.bl || 'alphabetic';
  if (o.mw) { const w = g.measureText(s).width; if (w > o.mw) { sz *= o.mw / w; g.font = FONT(sz, o.w || 900, o.it || ''); } }  // trop long : un peu plus petit
  if (o.st !== false) { g.lineJoin = 'round'; g.lineWidth = o.lw || Math.max(3, sz * 0.14); g.strokeStyle = o.sc || '#0a0612'; g.strokeText(s, x, y); }
  g.fillStyle = col; g.fillText(s, x, y);
}
// ---------- le style des menus (refait le 30/11) : des tuiles franches en biais, du blanc, du noir et une couleur par écran ----------
const ACC = { title: '#ff4d2e', main: '#ff4d2e', select: '#ff4d2e', stage: '#ff4d2e', train: '#2e8bff', online: '#2ee08a', coups: '#a35cff', trophees: '#ffc22e',
  profils: '#ff5cb8', commandes: '#2ed3e0', reglages: '#9aa3b5', tuto: '#ffd23a', results: '#ff4d2e', salon: '#2ee08a' };
const accOf = A => ACC[A.scr === 'select' && A.train ? 'train' : A.scr === 'select' && A.mode === 'net' ? 'online' : A.scr] || '#ff4d2e';
function header(A, g, title, sub) {
  const c = accOf(A); g.save();
  g.fillStyle = 'rgba(0,0,0,0.45)'; g.beginPath(); g.moveTo(0, 46); g.lineTo(980, 46); g.lineTo(940, 150); g.lineTo(0, 150); g.fill();
  g.fillStyle = c; g.beginPath(); g.moveTo(0, 38); g.lineTo(970, 38); g.lineTo(932, 138); g.lineTo(0, 138); g.fill();
  g.fillStyle = '#ffffff'; g.beginPath(); g.moveTo(0, 30); g.lineTo(950, 30); g.lineTo(914, 128); g.lineTo(0, 128); g.fill();
  txt(g, title, 80, 102, 58, '#0b0b14', 'left', { st: false, mw: 820 });
  if (sub) { g.fillStyle = '#0b0b14'; g.beginPath(); g.moveTo(1010, 52); g.lineTo(1860, 52); g.lineTo(1846, 106); g.lineTo(996, 106); g.fill();
    txt(g, sub.toUpperCase(), 1830, 90, 28, c, 'right', { st: false, w: 900, mw: 800 }); }
  g.restore();
}
// la barre du bas : les touches utiles sur cet écran (A.hint, sinon Valider / Retour), en lettres de manette et touches du clavier
const HINT0 = [['A', 'Valider', 'Entrée'], ['B', 'Retour', 'Échap']];
function drawHints(A, g) {
  if (A.scr === 'play' || A.scr === 'title') return;
  const items = A.hint || HINT0; A.hint = null; g.save();
  g.fillStyle = 'rgba(0,0,0,0.72)'; g.fillRect(0, 1018, UI_W, 62);
  let x = UI_W - 60; const col = { A: '#2ee08a', B: '#ff4d2e', X: '#2e8bff', Y: '#ffc22e', L: '#c8c8d8', R: '#c8c8d8', '+': '#ffffff', '◀▶': '#ffffff', '▲▼': '#ffffff', N: '#ffffff' };
  for (let i = items.length - 1; i >= 0; i--) { const [b, lab, key] = items[i], t1 = A.tr(lab), t2 = key ? '  ' + A.tr(key) : '';
    g.font = FONT(26, 800); const w1 = g.measureText(t1).width; g.font = FONT(20, 700); const w2 = g.measureText(t2).width;
    x -= w1 + w2; txt(g, t1, x, 1058, 26, '#ffffff', 'left', { st: false, w: 800 }); txt(g, t2, x + w1, 1058, 20, '#9a9ab0', 'left', { st: false, w: 700 });
    x -= 46; g.fillStyle = col[b] || '#ffffff'; g.beginPath(); g.arc(x + 18, 1049, 18, 0, 7); g.fill();
    txt(g, b, x + 18, 1057, b.length > 1 ? 15 : 22, '#0b0b14', 'center', { st: false, w: 900 }); x -= 48; }
  g.restore();
}
// un panneau sombre, la couleur de l'écran en haut
function panel(A, g, x, y, w, h) {
  g.save(); g.fillStyle = 'rgba(0,0,0,0.4)'; g.fillRect(x + 10, y + 12, w, h);
  g.fillStyle = 'rgba(12,12,22,0.9)'; g.fillRect(x, y, w, h); g.fillStyle = accOf(A); g.fillRect(x, y, w, 6); g.restore();
}
// une ligne de menu : sombre, ou blanche avec un bloc de la couleur de l'écran quand elle est choisie ; renvoie la couleur du texte
function row(A, g, x, y, w, h, on) {
  g.save(); const k = h * 0.25;
  g.beginPath(); g.moveTo(x + k, y); g.lineTo(x + w, y); g.lineTo(x + w - k, y + h); g.lineTo(x, y + h); g.closePath();
  g.fillStyle = on ? '#ffffff' : 'rgba(12,12,22,0.82)'; g.fill();
  if (on) { g.fillStyle = accOf(A); g.beginPath(); g.moveTo(x + k, y); g.lineTo(x + k + 22, y); g.lineTo(x + 22, y + h); g.lineTo(x, y + h); g.fill(); }
  g.restore(); return on ? '#0b0b14' : '#ffffff';
}
function slant(g, x, y, w, h, fill, stroke, k = 0.3) {
  g.beginPath(); g.moveTo(x + h * k, y); g.lineTo(x + w, y); g.lineTo(x + w - h * k, y + h); g.lineTo(x, y + h); g.closePath();
  g.fillStyle = fill; g.fill(); if (stroke) { g.strokeStyle = stroke; g.lineWidth = 3; g.stroke(); }
}
function wrapTxt(g, s, x, y, maxW, lh, sz, col, w = 600) {
  g.font = FONT(sz, w); const words = s.split(' '); let line = '', yy = y;
  for (const wd of words) { const tt = line ? line + ' ' + wd : wd; if (g.measureText(tt).width > maxW && line) { txt(g, line, x, yy, sz, col, 'left', { w, lw: 4 }); line = wd; yy += lh; } else line = tt; }
  if (line) txt(g, line, x, yy, sz, col, 'left', { w, lw: 4 }); return yy;
}
// le grand titre « FRACAS » : des lettres claires et droites, une lueur chaude derrière, un trait de lumière dessous
function drawLogo(g, x, y, sz, t, word, al = 'center') {
  g.save(); g.font = FONT(sz, 900, 'italic'); g.textAlign = al; g.textBaseline = 'middle';
  if ('letterSpacing' in g) g.letterSpacing = Math.round(sz * 0.06) + 'px';
  const w = g.measureText(word).width, x0 = al === 'center' ? x - w / 2 : x;
  glowAt(g, x0 + w / 2, y, w * 0.7, 'rgba(255,140,60,0.22)');
  g.shadowColor = 'rgba(0,0,0,0.6)'; g.shadowBlur = sz * 0.12; g.shadowOffsetY = sz * 0.04;
  const gr = g.createLinearGradient(0, y - sz * 0.45, 0, y + sz * 0.45); gr.addColorStop(0, '#fff6e6'); gr.addColorStop(0.55, '#ffe2bf'); gr.addColorStop(1, '#f0a46a');
  g.fillStyle = gr; g.fillText(word, x, y); g.shadowColor = 'transparent';
  const lw = w * (0.92 + Math.sin(t * 0.02) * 0.02), ly = y + sz * 0.56, lg = g.createLinearGradient(x0, 0, x0 + lw, 0);
  lg.addColorStop(0, 'rgba(255,150,70,0)'); lg.addColorStop(0.2, 'rgba(255,150,70,0.95)'); lg.addColorStop(0.8, 'rgba(255,210,140,0.95)'); lg.addColorStop(1, 'rgba(255,210,140,0)');
  g.fillStyle = lg; g.fillRect(x0, ly, lw, Math.max(2, sz * 0.025));
  g.restore();
}
function glowAt(g, x, y, r, col) { const gr = g.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, col); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.fillRect(x - r, y - r, r * 2, r * 2); }
// un fond de menu : l'arène qui défile doucement, assombrie, avec des braises
function menuBack(A, g, W, H, si = 0, dark = 0.45) {
  if (A.scr === 'stage' || A.scr === 'results') return stageBack(A, g, W, H, si, dark);
  const c = accOf(A), t = A.t;
  const bg = g.createLinearGradient(0, 0, W, H); bg.addColorStop(0, '#14121f'); bg.addColorStop(1, '#07060d'); g.fillStyle = bg; g.fillRect(0, 0, W, H);
  g.save(); g.globalAlpha = 0.16; g.fillStyle = c;
  for (let i = 0; i < 5; i++) { const w = W * (0.08 + hash(i + 3) * 0.12), x = ((hash(i) * 1.6 - 0.3) * W + t * (0.6 + i * 0.25)) % (W * 1.6) - W * 0.3;
    g.beginPath(); g.moveTo(x, 0); g.lineTo(x + w, 0); g.lineTo(x + w - H * 0.45, H); g.lineTo(x - H * 0.45, H); g.fill(); }
  g.globalAlpha = 0.07; g.fillStyle = '#ffffff'; const d = Math.max(14, W / 90);
  for (let y = 0; y < H; y += d) for (let x = ((y / d) % 2) * d / 2; x < W; x += d) { const r = d * 0.22 * (1 - y / H); if (r > 0.4) { g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); } }
  g.restore();
}
// le fond d'arène (choix d'arène, résultats) : l'arène qui défile doucement, assombrie
function stageBack(A, g, W, H, si, dark) {
  const st = STAGES[si], cam = { x: Math.sin(A.t * 0.002) * 300, y: -260 + Math.cos(A.t * 0.0017) * 40, s: H / 1080 * 0.8 };
  drawBackdrop(g, W, H, st, cam, A.t);
  drawStageBody(g, st, (x, y) => [W / 2 + (x - cam.x) * cam.s, H / 2 + (y - cam.y) * cam.s], cam.s, A.t);
  drawGrade(g, W, H, st.id, 0.7);
  g.fillStyle = `rgba(8,6,14,${dark})`; g.fillRect(0, 0, W, H);
}
// un bouton cliquable : la zone est retenue pour la souris
function hot(A, x, y, w, h, fn, hov) { A.hits.push({ x, y, w, h, fn, hov }); }

function newApp(env) {
  const A = Object.assign({ scr: 'title', t: 0, k: 0, mi: 0, hits: [], slots: [], mode: 'cpu', stg: 0, stocks: 3, gm: 0, mins: 2, cpuLv: 5, evt: 1, S: null, V: null, pause: false,
    res: null, toasts: [], cloth: {}, fade: 0, si: 0, setI: 0, trI: 0, netMsg: '', prev: null }, env);
  return A;
}
function go(A, scr) { A.prev = A.scr; A.scr = scr; A.k = 0; A.fade = 1; if (scr === 'main') musicPlay('menu'); }
const clothOf = (A, key) => A.cloth[key] || (A.cloth[key] = { cape: {}, cape2: {}, hair: {}, wind: [-0.3, 0] });

// ---------- les écrans ----------
function scrTitle(A, g, ev) {
  for (const e of ev) if (e.k === 'ok' || e.k === 'start') { sfx('ok'); go(A, 'main'); return; }
  menuBack(A, g, A.W, A.H, 0, 0.25);
  A.ui(g);
  // un face-à-face : deux combattants en grand, chacun dans sa lumière, qui changent toutes les 5 secondes ; un éclair entre eux
  const n = CHARS.length, pr = Math.floor(A.t / 300), ph = A.t % 300, L = (pr * 7) % n, Rr = (pr * 7 + 11) % n === L ? (L + 1) % n : (pr * 7 + 11) % n;
  const kin = Math.min(1, ph / 22), kout = Math.max(0, (ph - 280) / 20), ease = v => 1 - (1 - v) ** 3, off = (1 - ease(kin)) * 900 + ease(kout) * 900;
  g.save(); g.globalCompositeOperation = 'lighter';
  for (const [c, side] of [['#ff4d2e', -1], ['#2e8bff', 1]]) { const cx = UI_W / 2 + side * 500, gr = g.createRadialGradient(cx, 760, 40, cx, 760, 620); gr.addColorStop(0, c + '66'); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.fillRect(cx - 700, 100, 1400, 980); }
  for (let i = 0; i < 26; i++) { const side = i % 2 ? 1 : -1, y = 380 + ((i * 97 + A.t * (6 + i % 5)) % 700), len = 120 + (i * 53) % 260, x = side < 0 ? ((i * 131 + A.t * 9) % 900) : UI_W - ((i * 131 + A.t * 9) % 900);
    g.strokeStyle = side < 0 ? 'rgba(255,120,80,0.18)' : 'rgba(90,160,255,0.18)'; g.lineWidth = 3; g.beginPath(); g.moveTo(x, y); g.lineTo(x - side * len, y); g.stroke(); }
  g.restore();
  // la diagonale qui sépare les deux camps
  g.save(); g.fillStyle = 'rgba(0,0,0,0.35)'; g.beginPath(); g.moveTo(UI_W / 2 + 120, 640); g.lineTo(UI_W / 2 + 150, 640); g.lineTo(UI_W / 2 - 110, 1080); g.lineTo(UI_W / 2 - 140, 1080); g.fill();
  g.globalCompositeOperation = 'lighter'; g.strokeStyle = 'rgba(255,255,255,0.85)'; g.lineWidth = 5; g.beginPath(); g.moveTo(UI_W / 2 + 135, 640); g.lineTo(UI_W / 2 - 125, 1080); g.stroke(); g.restore();
  for (const [ci, side] of [[L, -1], [Rr, 1]]) { const C = CHARS[ci], sc = 2.6 * (172 / C.h) ** 0.55;
    drawChar(g, ci, (pr + side + 2) % 8, showPose(ci, ph * 1.4 + (side > 0 ? 210 : 0)), UI_W / 2 + side * (470 + off), 1040, sc, -side, A.t, clothOf(A, 't' + side));
    g.save(); g.globalAlpha = 0.9 * (1 - kout) * kin; txt(g, C.nom.toUpperCase(), UI_W / 2 + side * (470 + off), 1060, 54, '#ffffff', 'center', { it: 'italic', lw: 8 }); g.restore(); }
  { const k = ph < 22 ? 0 : Math.max(0, 1 - (ph - 22) / 26); if (k > 0) { g.save(); g.globalCompositeOperation = 'lighter'; glowAt(g, UI_W / 2 + 10, 850, 260 * k + 40, `rgba(255,240,220,${0.9 * k})`); g.restore(); } }
  txt(g, 'VS', UI_W / 2 + 10, 900, 120, '#ffffff', 'center', { it: 'italic', lw: 12, sc: '#0b0b14' });
  drawLogo(g, UI_W / 2, 300, 250, A.t, A.tr('FRACAS'));
  txt(g, A.tr('combats de plateformes').toUpperCase(), UI_W / 2, 470, 36, '#ffffff', 'center', { w: 800, st: false });
  if ((A.t >> 5) % 2) { g.fillStyle = '#ffffff'; g.beginPath(); g.moveTo(700, 545); g.lineTo(1240, 545); g.lineTo(1220, 605); g.lineTo(680, 605); g.fill();
    txt(g, A.tr('Appuie sur un bouton').toUpperCase(), UI_W / 2, 588, 34, '#0b0b14', 'center', { st: false }); }
  hot(A, 0, 0, UI_W, UI_H, () => { sfx('ok'); go(A, 'main'); });
}
// une tuile en biais : ombre noire, couleur, cadre blanc si elle est choisie
function tile(g, x, y, w, h, c, on, k = 0.12) {
  const sk = h * k; g.save();
  g.fillStyle = 'rgba(0,0,0,0.5)'; g.beginPath(); g.moveTo(x + sk + 10, y + 12); g.lineTo(x + w + 10, y + 12); g.lineTo(x + w - sk + 10, y + h + 12); g.lineTo(x + 10, y + h + 12); g.fill();
  g.beginPath(); g.moveTo(x + sk, y); g.lineTo(x + w, y); g.lineTo(x + w - sk, y + h); g.lineTo(x, y + h); g.closePath();
  const gr = g.createLinearGradient(x, y, x + w, y + h); gr.addColorStop(0, c); gr.addColorStop(1, shade(c, -0.35)); g.fillStyle = gr; g.fill();
  if (on) { g.lineWidth = 8; g.strokeStyle = '#ffffff'; g.stroke(); }
  g.restore();
}
// la tuile voisine dans une direction (la plus proche dont le centre est de ce côté) ; T : lignes [.., .., .., x, y, l, h]
function tileNext(T, i, dx, dy) {
  const c = r => [r[3] + r[5] / 2, r[4] + r[6] / 2], [cx, cy] = c(T[i]); let best = i, bd = 1e9;
  T.forEach((r, j) => { if (j === i) return; const [x, y] = c(r), vx = x - cx, vy = y - cy, along = vx * dx + vy * dy; if (along <= 20) return; const d = along + Math.abs(vx * dy + vy * dx) * 2.2; if (d < bd) { bd = d; best = j; } });
  return best;
}
function scrMain(A, g, ev) {
  for (const e of ev) {
    const mv = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] }[e.k];
    if (mv) { const n = tileNext(MAIN, A.mi, ...mv); if (n !== A.mi) { A.mi = n; sfx('move'); } }
    if (e.k === 'ok' || e.k === 'start') { pickMain(A, MAIN[A.mi][0]); return; }
    if (e.k === 'back') { sfx('back'); go(A, 'title'); return; }
  }
  menuBack(A, g, A.W, A.H, A.si, 0.55);
  A.ui(g);
  drawLogo(g, 84, 100, 86, A.t, A.tr('FRACAS'), 'left');
  MAIN.forEach(([id, lab, , x, y, w, h, c], i) => {
    const on = i === A.mi, p = on ? Math.sin(A.t * 0.15) * 2 : 0;
    tile(g, x - p, y - p, w + p * 2, h + p * 2, c, on);
    if (id === 'fight') {  // le perso mis en avant dans la grande tuile
      const ci = Math.floor(A.t / 840) % CHARS.length, C = CHARS[ci];
      g.save(); g.beginPath(); g.moveTo(x + h * 0.12, y); g.lineTo(x + w, y); g.lineTo(x + w - h * 0.12, y + h); g.lineTo(x, y + h); g.clip();
      g.globalAlpha = 0.25; txt(g, C.nom.toUpperCase(), x + w - 30, y + h - 30, 170, '#000000', 'right', { st: false }); g.globalAlpha = 1;
      drawChar(g, ci, 0, showPose(ci, A.t % 840 + (Math.floor(A.t / 840) % 5) * 420), x + w * 0.66, y + h - 40, 2.2 * (172 / C.h) ** 0.5, -1, A.t, clothOf(A, 'm' + ci));
      g.restore();
    }
    txt(g, A.tr(lab), x + h * 0.12 + 34, y + (id === 'fight' ? 110 : h < 220 ? h / 2 + 18 : 76), id === 'fight' ? 96 : h < 220 ? 40 : 46, '#ffffff', 'left', { lw: 6, mw: w - 90 });
    hot(A, x, y, w, h, () => pickMain(A, id), () => { if (A.mi !== i) { A.mi = i; sfx('move'); } });
  });
  // le texte du choix, au-dessus de la barre des touches
  txt(g, A.tr(MAIN[A.mi][2]), 84, 1000, 26, '#e8e6f0', 'left', { w: 600, st: false, mw: 1750 });
  A.hint = [['A', 'Valider', 'Entrée'], ['B', 'Écran titre', 'Échap']];
}
function pickMain(A, id) {
  sfx('ok'); A.train = id === 'train';
  if (id === 'fight' || id === 'train') { A.mode = 'cpu'; resetSlots(A); go(A, 'select'); }  // l'ordinateur au départ ; un deuxième joueur prend sa place
  else if (id === 'coups') { A.mlT = A.t; go(A, 'coups'); }
  else if (id === 'net') { A.mode = 'net'; go(A, 'online'); A.netUI(true); }
  else if (id === 'tuto') { tutoStart(A); }
  else go(A, id);
}
// ---------- le choix des persos ----------
function resetSlots(A) {
  const keep = A.slots.map(s => s && s.dev);
  A.slots = [0, 1].map(i => ({ dev: null, ci: A.save.last[i] ?? (i ? 2 : 0), pal: 0, ready: false, cpu: 0, cur: A.save.last[i] ?? (i ? 2 : 0) }));
  if (A.mode === 'cpu') { A.slots[1].cpu = A.cpuLv; A.slots[1].dev = 'cpu'; A.cpuSel = false; }
  if (A.mode === 'net') { A.slots[A.net.me].dev = 'net-me'; A.slots[A.net.me].prof = (A.profDev || {})['net-me'] ?? -1; A.slots[1 - A.net.me].dev = 'net-them'; }
  else if (A.mode === 'local' && keep[0] && keep[1] && keep[0] !== 'cpu' && keep[1] !== 'cpu') { A.slots[0].dev = keep[0]; A.slots[1].dev = keep[1]; }
  else if (A.mode === 'cpu' && keep[0] && keep[0] !== 'cpu' && keep[0][0] !== 'n') A.slots[0].dev = keep[0];
  A.slots.forEach(s => { s.prof = s.dev ? (A.profDev || {})[s.dev] ?? -1 : -1; });  // chacun retrouve son profil
}
// la grille des cartes : deux rangées, autant de colonnes qu'il faut (de 5 à 10), centrée
const GRID = { y0: 170, ch: 250, get cols() { return Math.ceil(CHARS.length / 2); }, get cw() { return Math.min(280, 1640 / this.cols); }, get x0() { return (UI_W - this.cols * this.cw) / 2 + 10; } };
function cardPos(i) { return [GRID.x0 + (i % GRID.cols) * GRID.cw, GRID.y0 + Math.floor(i / GRID.cols) * GRID.ch]; }
function slotFor(A, dev) {
  if (A.mode === 'cpu') { if (A.slots[0].dev === dev) return A.cpuSel ? 1 : 0; return -1; }
  return A.slots.findIndex(s => s.dev === dev);
}
function selectInput(A, e) {
  const S = A.slots;
  let si = slotFor(A, e.d);
  if (A.mode === 'net') { if (e.d === 'net-them') si = 1 - A.net.me; else si = A.net.me; }
  if (si < 0) {  // un appareil qui n'a pas encore de place la prend en appuyant sur A
    if (e.k === 'ok' || e.k === 'start') { const free = S.findIndex(s => !s.dev); if (free >= 0) { S[free].dev = e.d; S[free].prof = (A.profDev || {})[e.d] ?? -1; sfx('ok'); } else if (A.mode === 'cpu' && S[0].dev && S[1].dev === 'cpu') toHuman(A, e.d); }
    else if (e.k === 'back' && !S.some(s => s.dev && s.dev !== 'cpu')) { sfx('back'); go(A, 'main'); }
    return;
  }
  const s = S[si];
  if (A.mode === 'net' && si !== A.net.me) return;
  if (e.k === 'mus' || e.k === 'musL') { if (!s.ready) profCycle(A, s, e.k === 'mus' ? 1 : -1); return; }
  if (e.k === 'start' && allReady(A)) { sfx('ok'); if (A.mode === 'net') { if (A.net.host) go(A, 'stage'); } else go(A, 'stage'); return; }
  if (s.ready) {
    if (e.k === 'back') { s.ready = false; sfx('back'); if (A.mode === 'cpu' && si === 0) A.cpuSel = false; A.netPick?.(); }
    else if (si === 1 && A.mode === 'cpu' && (e.k === 'left' || e.k === 'right')) { s.cpu = clamp(s.cpu + (e.k === 'left' ? -1 : 1), 1, 9); A.cpuLv = s.cpu; sfx('move'); }
    else if (e.k === 'ok' && allReady(A)) { sfx('ok'); if (A.mode !== 'net' || A.net.host) go(A, 'stage'); }
    return;
  }
  const mv = { left: [-1, 0], right: [1, 0], up: [0, -1], down: [0, 1] }[e.k];
  if (mv) { const n = GRID.cols, c = s.cur, x = (c % n + mv[0] + n) % n, y = (Math.floor(c / n) + mv[1] + 2) % 2; s.cur = Math.min(CHARS.length - 1, y * n + x); sfx('move'); A.netPick?.(); return; }
  if (e.k === 'alt') { s.cur = Math.floor(Math.random() * CHARS.length); sfx('move'); }
  if (e.k === 'l' || e.k === 'r') { { const n = npal(s.cur); s.pal = (s.pal + (e.k === 'l' ? -1 : 1) + n) % n; } sfx('move'); A.netPick?.(); return; }
  if (e.k === 'ok') {
    s.ci = s.cur; s.ready = true; sfx('pick');
    const o = S[1 - si]; if (o.ready && o.ci === s.ci && o.pal === s.pal) s.pal = (o.pal + 1) % npal(s.ci);
    if (A.mode === 'cpu' && si === 0) A.cpuSel = true;
    A.netPick?.();
  }
  if (e.k === 'back') {
    if (A.mode === 'cpu' && si === 1) { A.cpuSel = false; S[0].ready = false; sfx('back'); }
    else if (A.mode === 'net') { if (A.t - (A.leaveArm || -999) < 150) { sfx('back'); A.leaveArm = 0; A.netLeave(); go(A, 'main'); } else { A.leaveArm = A.t; sfx('move'); } }
    else if (si === 1 && S[0].dev) { toCpu(A); sfx('back'); }
    else { s.dev = null; sfx('back'); if (!S.some(x => x.dev && x.dev !== 'cpu')) go(A, 'main'); }
  }
}
function toHuman(A, dev) { const s = A.slots[1]; A.mode = 'local'; s.dev = dev; s.prof = (A.profDev || {})[dev] ?? -1; s.ready = false; s.cpu = 0; A.cpuSel = false; sfx('ok'); }
function toCpu(A) { const s = A.slots[1]; A.mode = 'cpu'; s.dev = 'cpu'; s.cpu = A.cpuLv; s.ready = false; A.cpuSel = !!A.slots[0].ready; }
const allReady = A => A.slots.every(s => s.dev && s.ready);
function scrSelect(A, g, ev) {
  for (const e of ev) { selectInput(A, e); if (A.scr !== 'select') return; }
  menuBack(A, g, A.W, A.H, 1, 0.55);
  A.ui(g);
  const modeLab = A.train ? A.tr('Entraînement') : A.mode === 'cpu' ? A.tr("Contre l'ordinateur") : A.mode === 'net' ? A.tr('Salon en ligne') + (A.net.pname ? ' · ' + A.net.pname : '') : A.tr('Combat à deux');
  header(A, g, A.tr('CHOISIS TON COMBATTANT'), modeLab);
  // les cartes
  for (let i = 0; i < CHARS.length; i++) {
    const [x, y] = cardPos(i), C = CHARS[i], el = charCol(C), cw = GRID.cw - 20, ch = GRID.ch - 20;
    const hov = A.slots.filter(s => s.dev && !s.ready && s.cur === i).length || (A.mode === 'cpu' && A.cpuSel && !A.slots[1].ready && A.slots[1].cur === i);
    g.save(); g.beginPath(); g.rect(x, y, cw, ch); g.clip();
    g.fillStyle = 'rgba(16,10,28,0.9)'; g.fillRect(x, y, cw, ch);
    const gl = g.createRadialGradient(x + cw / 2, y + ch * 0.75, 4, x + cw / 2, y + ch * 0.75, cw * 0.7); gl.addColorStop(0, el + (hov ? '70' : '38')); gl.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gl; g.fillRect(x, y, cw, ch);
    const R = rigOf(C), sc = 1.55 * 172 / C.h * Math.min(1, cw / 260), j = fk(R, idlePose(i, A.t, i));
    drawChar(g, i, 0, idlePose(i, hov ? A.t : 0, i), x + cw / 2, y + ch * 0.5 - (j.hd[1]) * sc + 30, sc, 1, A.t, clothOf(A, 'c' + i));
    const bg = g.createLinearGradient(0, y + ch - 70, 0, y + ch); bg.addColorStop(0, 'rgba(10,6,20,0)'); bg.addColorStop(1, 'rgba(10,6,20,0.95)'); g.fillStyle = bg; g.fillRect(x, y + ch - 70, cw, 70);
    g.restore();
    txt(g, C.nom.toUpperCase(), x + cw / 2, y + ch - 18, 30, hov ? '#ffffff' : 'rgba(232,224,248,0.85)', 'center', { it: 'italic', st: false, mw: cw - 16 });
    g.lineWidth = hov ? 3 : 1.5; g.strokeStyle = hov ? '#ffffff' : 'rgba(255,255,255,0.14)'; g.strokeRect(x + 0.5, y + 0.5, cw - 1, ch - 1);
    g.fillStyle = hov ? '#ff8a3a' : el + '66'; g.fillRect(x, y + ch - 4, cw, 4);
    hot(A, x, y, cw, ch, () => { const s = A.mode === 'cpu' && A.cpuSel ? A.slots[1] : A.slots[A.mode === 'net' ? A.net.me : 0]; if (!s.dev) s.dev = 'k0'; if (s.ready) return; s.cur = i; selectInput(A, { d: A.mode === 'net' ? 'net-me' : A.slots[0].dev || 'k0', k: 'ok' }); },
      () => { const s = A.mode === 'cpu' && A.cpuSel ? A.slots[1] : A.slots[A.mode === 'net' ? A.net.me : 0]; if (s.dev && !s.ready && s.cur !== i) { s.cur = i; sfx('move'); A.netPick?.(); } });
  }
  // les curseurs des joueurs
  A.slots.forEach((s, si) => {
    if (!s.dev || s.ready) return; if (A.mode === 'cpu' && si === 1 && !A.cpuSel) return;
    const [x, y] = cardPos(s.cur), bob = Math.sin(A.t * 0.15 + si) * 6, cx = x + 40 + si * 150, cy = y + 30 + bob;
    g.fillStyle = PCOL[si]; g.strokeStyle = '#fff'; g.lineWidth = 4; g.beginPath(); g.arc(cx, cy, 30, 0, 7); g.fill(); g.stroke();
    txt(g, s.dev === 'cpu' ? 'CPU' : 'J' + (si + 1), cx, cy + 11, s.dev === 'cpu' ? 22 : 30, '#fff', 'center', { lw: 4 });
  });
  // les deux panneaux du bas
  A.slots.forEach((s, si) => {
    const x = si ? 1000 : 120, y = 700, w = 800, h = 340, C = CHARS[s.ready ? s.ci : s.cur], col = PCOL[si];
    const gr = g.createLinearGradient(x, y, x + w, y); gr.addColorStop(0, shade(col, -0.55)); gr.addColorStop(0.5, 'rgba(14,8,26,0.92)'); gr.addColorStop(1, 'rgba(14,8,26,0.8)');
    g.fillStyle = gr; g.fillRect(x, y, w, h); g.fillStyle = col; g.fillRect(x, y, 6, h); g.strokeStyle = 'rgba(255,255,255,0.1)'; g.lineWidth = 1.5; g.strokeRect(x + 0.5, y + 0.5, w - 1, h - 1);
    if (!s.dev) { const gi = Math.floor(A.t / 90) % CHARS.length; g.save(); g.beginPath(); g.rect(x, y - 50, w, h + 50); g.clip(); g.globalAlpha = 0.22 + 0.08 * Math.sin(A.t * 0.07); drawChar(g, gi, 0, idlePose(gi, A.t, si), x + 170, y + h - 30, 240 / CHARS[gi].h * (CHARS[gi].h / 172) ** 0.4, 1, A.t, clothOf(A, 'e' + si + '-' + gi)); g.restore();
      txt(g, A.tr('Appuie sur A ou F pour rejoindre'), x + w / 2, y + h / 2 + 14, 40, '#ffffff', 'center', { it: 'italic' }); if ((A.t >> 5) % 2) txt(g, 'J' + (si + 1), x + w / 2, y + 90, 60, col, 'center'); return; }
    const sc = 300 / C.h * (C.h / 172) ** 0.4;
    g.save(); g.beginPath(); g.rect(x, y - 50, w, h + 50); g.clip();
    drawChar(g, s.ready ? s.ci : s.cur, s.pal, s.ready ? showPose(s.ci, 300 + (A.t % 120)) : idlePose(CHARS.indexOf(C), A.t, si), x + 200, y + h - 30, sc, 1, A.t, clothOf(A, 'p' + si));
    g.restore();
    txt(g, (s.dev === 'cpu' ? (A.train ? '' : 'CPU  ') : s.dev === 'net-them' ? (A.net.pname || A.tr('AMI')).toUpperCase() + '  ' : 'J' + (si + 1) + '  ') + C.nom.toUpperCase(), x + 380, y + 84, 54, '#ffffff', 'left', { it: 'italic', st: false });
    txt(g, A.tr(C.titre), x + 384, y + 128, 30, charCol(C), 'left', { w: 700 });
    // les caractéristiques
    const stat = [['Puissance', C.statP], ['Vitesse', C.statV], ['Poids', C.statW], ['Saut', C.statJ]];
    stat.forEach(([n, v], k) => { const yy = y + 168 + k * 34; txt(g, A.tr(n), x + 384, yy + 10, 22, '#d8ccf0', 'left', { w: 700, lw: 3 }); for (let b = 0; b < 5; b++) { g.fillStyle = b < v ? (charCol(C)) : 'rgba(255,255,255,0.15)'; g.fillRect(x + 530 + b * 44, yy - 8, 38, 16); } });
    const np = npal(C.idx), sp = Math.min(36, 280 / np);
    for (let k = 0; k < np; k++) { const pc = skinPal(C.id, k), cx = x + 40, cy = y + 56 + k * sp, on = k === s.pal, r = on ? 13 : 10;
      if (on && pc.nom) txt(g, A.tr(pc.nom), cx + 22, cy + 8, 22, '#ffd23a', 'left', { w: 800, lw: 3 });
      g.beginPath(); g.arc(cx, cy, r, Math.PI / 2, Math.PI * 1.5); g.fillStyle = mix(palTint(pc, k) || SIL.dark, '#ffffff', 0.12); g.fill();
      g.beginPath(); g.arc(cx, cy, r, -Math.PI / 2, Math.PI / 2); g.fillStyle = palMain(pc); g.fill();
      g.beginPath(); g.arc(cx, cy, r, 0, 7); g.lineWidth = on ? 3 : 1.5; g.strokeStyle = on ? '#ffffff' : 'rgba(255,255,255,0.35)'; g.stroke();
      hot(A, cx - 17, cy - sp / 2, 34, sp, () => { const o = A.slots[1 - si]; if (!(o.ready && o.ci === C.idx && o.pal === k)) { s.pal = k; sfx('move'); A.netPick?.(); } }); }
    if (s.dev === 'cpu' && A.train) txt(g, A.tr('Mannequin'), x + w - 60, y + 316, 40, '#ffd34a', 'right', { it: 'italic' });
    else if (s.dev === 'cpu') { const adj = s.ready || A.cpuSel; txt(g, (adj ? '◀  ' : '') + A.tr('Niveau') + ' ' + s.cpu + (adj ? '  ▶' : ''), x + w - 60, y + 316, 40, '#ffd34a', 'right', { it: 'italic' }); }
    else txt(g, s.dev === 'net-them' || s.dev === 'net-me' ? '' : devName(s.dev, A.tr), x + w - 60, y + 316, 24, '#c8bcd8', 'right', { w: 700, lw: 3 });
    if (s.dev && s.dev !== 'cpu' && s.dev[0] !== 'n') { const has = (A.save.profs || []).length, Q = profOf(A, s), lab = has ? '◀ ' + (Q ? Q.n : A.tr('Sans profil')) + ' ▶' : '+ ' + A.tr('Créer un profil');
      txt(g, lab, x + 384, y + 316, 28, Q ? '#ffd34a' : '#c8bcd8', 'left', { it: 'italic', lw: 3, mw: 360 }); hot(A, x + 380, y + 284, 380, 44, () => { if (!has) { sfx('ok'); go(A, 'profils'); } else if (!s.ready) profCycle(A, s, 1); });
      if (has && !s.ready) txt(g, A.tr('Profil : stick droit ou N / M'), x + 384, y + 336, 17, '#c8bcd8', 'left', { w: 700, lw: 3, mw: 360 }); }
    if (s.ready) { g.save(); g.translate(x + 200, y + h - 40); g.rotate(-0.15); slant(g, -120, -40, 240, 70, '#ffd34a', '#fff'); txt(g, A.tr('PRÊT !'), 0, 14, 42, '#2a0e04', 'center', { st: false }); g.restore(); }
  });
  if (A.mode === 'cpu' || A.mode === 'local') {
    const s = A.slots[1], cpu = s.dev === 'cpu', x = 1530, y = 660;
    slant(g, x, y, 270, 44, cpu ? 'rgba(255,211,74,0.95)' : 'rgba(20,12,34,0.9)', '#fff', 0.15);
    txt(g, A.tr(cpu ? (A.train ? 'MANNEQUIN' : 'ORDINATEUR') : 'JOUEUR 2'), x + 135, y + 32, 26, cpu ? '#2a0e04' : '#ffffff', 'center', { st: false });
    hot(A, x, y, 270, 44, () => { if (cpu) { A.mode = 'local'; s.dev = null; s.ready = false; A.cpuSel = false; } else toCpu(A); sfx('move'); });
    if (cpu && !s.ready && !A.cpuSel && !allReady(A)) txt(g, A.tr('Un deuxième joueur ? Appuie sur A avec sa manette ou son clavier'), 1510, 692, 22, '#ffd34a', 'right', { w: 700, lw: 3 });
  }
  if (allReady(A)) {
    const k = 0.5 + Math.sin(A.t * 0.15) * 0.5; g.save(); g.globalAlpha = 0.85 + k * 0.15;
    slant(g, 0, 560, UI_W, 110, 'rgba(200,30,40,0.92)', '#ffd34a', 0.1);
    txt(g, A.mode === 'net' && !A.net.host ? A.tr("L'hôte choisit l'arène…") : A.tr('PRÊTS AU COMBAT ! Appuie sur Start ou Entrée'), UI_W / 2, 632, 50, '#ffffff', 'center', { it: 'italic' });
    g.restore(); hot(A, 0, 560, UI_W, 110, () => { if (A.mode !== 'net' || A.net.host) { sfx('ok'); go(A, 'stage'); } });
  } else A.hint = [['A', 'Choisir', 'Entrée'], ['Y', 'Au hasard'], ['L', 'Couleur', keyName((IN.devMap.k0 || KEYMAP[0]).g[0])], ['R', 'Profil', 'N / M'], ['B', A.mode === 'net' ? 'Quitter le salon' : 'Retour', 'Échap']];
  if (A.mode === 'net' && A.t - (A.leaveArm || -999) < 150) { g.fillStyle = 'rgba(200,30,40,0.92)'; g.fillRect(0, 960, UI_W, 58); txt(g, A.tr('Appuie encore sur B pour quitter le salon'), UI_W / 2, 1000, 30, '#ffffff', 'center', { st: false, w: 800 }); }
}
// ---------- l'arène ----------
const thumbs = {};
function stageThumb(i, t) {
  let c = thumbs[i]; if (!c) { c = thumbs[i] = document.createElement('canvas'); c.width = 640; c.height = 360; c.tt = -99; }
  if (t - c.tt > 3) { c.tt = t; const g = c.getContext('2d'), st = STAGES[i], cam = { x: 0, y: -240, s: 360 / 1080 * 0.85 }; drawBackdrop(g, 640, 360, st, cam, t); drawStageBody(g, st, (x, y) => [320 + (x - cam.x) * cam.s, 180 + (y - cam.y) * cam.s], cam.s, t); }
  return c;
}
function scrStage(A, g, ev) {
  const h0 = A.hits.length, guest = A.mode === 'net' && !A.net.host;  // l'invité regarde seulement : ses clics ne changent rien (l'hôte décide)
  for (const e of ev) {
    if (A.mode === 'net' && (e.d === 'net-them' || !A.net.host)) continue;
    if (e.k === 'left' || e.k === 'right') { A.stg = (A.stg + (e.k === 'left' ? STAGES.length - 1 : 1)) % STAGES.length; sfx('move'); }
    if (e.k === 'alt') { A.evt = A.evt ? 0 : 1; sfx('move'); }
    if (e.k === 'up' || e.k === 'down') { stageNum(A, e.k === 'up' ? 1 : -1); }
    if (e.k === 'l' || e.k === 'r') { A.gm = (A.gm + (e.k === 'l' ? 3 : 1)) % 4; sfx('move'); }
    if (e.k === 'mus' || e.k === 'musL') trackPick(A, e.k === 'mus' ? 1 : -1);
    if (e.k === 'ok' || e.k === 'start') { startMatch(A); return; }
    if (e.k === 'back') { sfx('back'); A.slots.forEach(s => s.ready = A.mode === 'cpu' ? false : s.ready); if (A.mode === 'cpu') A.cpuSel = false; musicPlay('menu'); go(A, 'select'); return; }
  }
  menuBack(A, g, A.W, A.H, A.stg, 0.5);
  A.ui(g);
  header(A, g, A.tr("CHOISIS L'ARÈNE"));
  // les vignettes sur deux rangées (5 puis 4)
  const NS = STAGES.length, row1 = Math.ceil(NS / 2);
  for (let i = 0; i < NS; i++) {
    const r = i < row1 ? 0 : 1, n = r ? NS - row1 : row1, k = r ? i - row1 : i, w = 304, h = 171, gap = 26;
    const on = i === A.stg, x = (UI_W - n * w - (n - 1) * gap) / 2 + k * (w + gap), y = 140 + r * 232 - (on ? 8 : 0);
    g.save(); g.globalAlpha = on ? 1 : 0.62; g.drawImage(stageThumb(i, on ? A.t : 0), x, y, w, h); g.restore();
    g.lineWidth = on ? 3 : 1.5; g.strokeStyle = on ? '#ffffff' : 'rgba(255,255,255,0.16)'; g.strokeRect(x + 0.5, y + 0.5, w - 1, h - 1);
    if (on) { g.fillStyle = '#ff8a3a'; g.fillRect(x, y + h - 5, w, 5); }
    txt(g, A.tr(STAGES[i].nom), x + w / 2, y + h + 36, on ? 27 : 23, on ? '#ffffff' : 'rgba(224,216,240,0.7)', 'center', { it: 'italic', st: false, mw: w });
    hot(A, x, y, w, h, () => { if (A.stg === i) startMatch(A); else { A.stg = i; sfx('move'); } }, null);
  }
  // le grand aperçu
  g.save(); const big = stageThumb(A.stg, A.t); g.drawImage(big, 640, 618, 640, 360); g.strokeStyle = 'rgba(255,255,255,0.5)'; g.lineWidth = 2; g.strokeRect(641, 619, 638, 358); g.restore();
  // la musique du combat (essai dès qu'on la change)
  const tk = A.save.set.trk || 'auto', tid = tk === 'auto' ? STAGE_SONG[STAGES[A.stg].id] : tk, so = SONGS[tid] || SONGS.menu;
  const tl = tk === 'rand' ? A.tr('Au hasard') : (tk === 'auto' ? A.tr("Celle de l'arène") + ' : ' : '') + A.tr(so.titre) + ' · ' + A.tr(so.genre);
  txt(g, '♪ ' + tl, 960, 1022, 26, '#ffe9a0', 'center', { it: 'italic', mw: 560 });
  txt(g, '◀', 640, 1022, 28, '#ffd34a', 'center'); txt(g, '▶', 1280, 1022, 28, '#ffd34a', 'center');
  hot(A, 610, 990, 60, 48, () => trackPick(A, -1)); hot(A, 1250, 990, 60, 48, () => trackPick(A, 1)); hot(A, 680, 990, 560, 48, () => trackPick(A, 1));
  // le mode (L / R) puis le nombre (haut / bas) : vies, minutes ; rien en mort subite
  const gm = MODES[A.gm];
  txt(g, A.tr('Mode'), 330, 660, 30, '#c8bcd8', 'center', { it: 'italic' });
  txt(g, '◀', 150, 718, 30, '#ffd34a', 'center'); txt(g, '▶', 510, 718, 30, '#ffd34a', 'center');
  txt(g, A.tr(MODE_NAME[gm]), 330, 720, 38, '#ffffff', 'center', { it: 'italic', mw: 300 });
  hot(A, 120, 680, 60, 60, () => { A.gm = (A.gm + 3) % 4; sfx('move'); }); hot(A, 480, 680, 60, 60, () => { A.gm = (A.gm + 1) % 4; sfx('move'); });
  if (gm !== 'ms') {
    txt(g, A.tr(gm === 'temps' ? 'Minutes' : 'Vies'), 330, 820, 34, '#fff', 'center', { it: 'italic' });
    txt(g, '▲', 330, 866, 34, '#ffd34a', 'center'); txt(g, String(gm === 'temps' ? A.mins : A.stocks), 330, 956, 96, '#ffffff', 'center', { it: 'italic' }); txt(g, '▼', 330, 1010, 34, '#ffd34a', 'center');
    hot(A, 280, 830, 100, 50, () => stageNum(A, 1)); hot(A, 280, 980, 100, 50, () => stageNum(A, -1)); }
  // les événements de l'arène : oui / non (X / Y), et ce qui se passe
  const sid = STAGES[A.stg].id;
  txt(g, A.tr('Événements') + ' : ' + A.tr(A.evt ? 'Oui' : 'Non'), 1370, 790, 30, A.evt ? '#7aff8a' : '#ff8a8a', 'left', { it: 'italic' });
  hot(A, 1360, 758, 460, 44, () => { A.evt = A.evt ? 0 : 1; sfx('move'); });
  if (A.evt && STAGE_EVENT[sid]) wrapTxt(g, A.tr(STAGE_EVENT[sid]), 1370, 828, 470, 29, 22, '#d8cdea');
  const ln = STAGE_INFO[sid]; if (ln) wrapTxt(g, A.tr(ln), 1370, 640, 470, 34, 26, '#e8e0f8');
  txt(g, A.tr(MODE_NAME[gm]), 1370, 962, 28, '#ffd34a', 'left', { it: 'italic' }); wrapTxt(g, A.tr(MODE_INFO[gm]), 1370, 996, 470, 30, 22, '#d8cdea');
  if (guest) { txt(g, A.tr("L'hôte choisit l'arène…"), 60, 1058, 26, '#ffffff', 'left', { st: false, w: 800 }); A.hits.length = h0; }
  A.hint = [['A', 'Combattre', 'Entrée'], ['◀▶', 'Arène'], ['L', 'Mode'], ['▲▼', 'Nombre'], ['Y', 'Événements'], ['R', 'Musique', 'N / M'], ['B', 'Retour', 'Échap']];
}
const MODE_NAME = { vies: 'Aux vies', temps: 'Au temps', endu: 'Endurance', ms: 'Mort subite' };
const MODE_INFO = { vies: 'Le dernier qui a encore des vies gagne.', temps: "Le plus d'éjections avant la fin du chrono. Une chute, c'est un point de moins.", endu: '150 points de vie : à zéro, on tombe.', ms: 'Une seule vie et tout le monde à 300 %. Le premier coup fort gagne.' };
// le choix de la musique : celle de l'arène, au hasard, ou l'un des morceaux (on l'entend tout de suite)
function trackPick(A, d) {
  const L = ['auto', 'rand', ...TRACKS], sv = A.save.set; sv.trk = L[(L.indexOf(sv.trk || 'auto') + d + L.length) % L.length]; sfx('move'); A.persist();
  musicPlay(sv.trk === 'auto' ? STAGE_SONG[STAGES[A.stg].id] : sv.trk === 'rand' ? 'menu' : sv.trk);
}
const trackFor = (A, sid) => { const k = A.save.set.trk || 'auto'; return k === 'auto' ? STAGE_SONG[sid] : k === 'rand' ? TRACKS[Math.floor(Math.random() * TRACKS.length)] : SONGS[k] ? k : STAGE_SONG[sid]; };
function stageNum(A, d) { if (MODES[A.gm] === 'temps') A.mins = clamp(A.mins + d, 1, 5); else if (MODES[A.gm] !== 'ms') A.stocks = clamp(A.stocks + d, 1, 5); else return; sfx('move'); }
// ce que fait l'événement de chaque arène (on peut le couper)
const STAGE_EVENT = { sanctuaire: 'Les plateformes montent, descendent et glissent doucement.',
  forge: 'Toutes les 30 secondes, le sol rougeoie puis la lave monte par-dessus : file sur les plateformes !',
  recif: 'Toutes les 25 secondes, une grande vague traverse le récif et emporte ceux qui sont en bas.',
  toits: 'De temps en temps, un dirigeable passe au-dessus des toits : on peut monter dessus.',
  jardin: 'Toutes les 20 secondes, une rafale de vent pousse tout le monde ; les nacelles se balancent.',
  train: 'Le feu clignote : un pont arrive ! Reste en bas, sur le toit du train, pour ne pas le prendre.',
  glacier: 'Toutes les 15 secondes, trois stalactites tremblent puis tombent. Regarde leur ombre au sol.',
  horloge: 'Les plateformes avancent à chaque seconde. Toutes les 30 secondes, la cloche sonne et repousse tout le monde.',
  champignons: 'Les chapeaux des champignons font rebondir. Coupé : ce sont des plateformes normales.' };
const STAGE_INFO = { sanctuaire: 'Un temple flottant au coucher du soleil. Trois plateformes : idéal pour apprendre.', forge: "Au cœur d'un volcan, au-dessus de la lave. Grand et plat, deux plateformes.", recif: 'Un récif sous la lune, au milieu de la mer. Petit : on sort vite !', toits: 'Les toits d\'une ville la nuit. Très large, sans plateforme : du combat pur.' ,
  jardin: 'Deux îles fleuries suspendues dans le ciel, un ravin au milieu. Attention à ne pas y tomber.',
  train: "Sur le toit d'un train lancé dans la nuit. Très long, deux caisses où monter.",
  glacier: 'Une langue de glace dans la montagne. Le sol glisse : on freine mal.',
  horloge: "Dans la tour de l'horloge. Les plateformes avancent d'un cran à chaque seconde.",
  champignons: 'Une grotte de champignons qui luisent. Leurs chapeaux font rebondir très haut.' };
function startMatch(A, net) {
  sfx('pick');
  const ps = A.slots.map(s => ({ ci: s.ci, cpu: s.dev === 'cpu' ? s.cpu : 0 }));
  A.cfg = { st: A.stg, ps, stocks: A.stocks, mode: MODES[A.gm], min: A.mins, evt: net ? net.evt : A.evt, seed: net ? net.seed : (Math.random() * 1e9) | 0 };
  A.pal = A.slots.map(s => s.pal);
  A.save.last = A.slots.map(s => s.ci);
  if (A.mode === 'net' && !net) { A.netGo(A.cfg, A.pal); return; }
  profApply(A);  // les touches du profil de chaque joueur
  A.names = A.slots.map(s => s.dev === 'net-them' ? A.net.pname || null : s.dev === 'net-me' || (s.dev && s.dev !== 'cpu') ? (profOf(A, s) || {}).n || null : null);
  A.S = newMatch(A.cfg); A.V = newView(); A.pause = false; A.res = null; A.track = { low: [false, false] };
  if (A.train) { trainNew(A); A.S.go = 0; if (!A.tuto) achieve(A, 'train1'); }
  A.intro = A.train || A.mode === 'net' ? 0 : INTRO_T;  // l'écran d'avant-match (jamais en ligne : les deux PC doivent rester ensemble)
  musicPlay(trackFor(A, STAGES[A.stg].id)); go(A, 'play'); A.fade = 0;
}
// ---------- la partie ----------
// la logique d'une image (appelée 60 fois par seconde, même si l'écran va plus vite ou moins vite) ; le dessin est à part
function playInput(A, ev) {
  const S = A.S; if (A.mode === 'net') return;
  if (A.intro > 0) { if (ev.some(e => e.k === 'ok' || e.k === 'start')) A.intro = Math.min(A.intro, 12); return; }  // A ou Start : on passe
  const started = new Set(ev.filter(e => e.k === 'start').map(e => e.d));  // Échap fait « pause » et « retour » à la fois : la pause l'emporte
  for (const e of ev) {
    if (e.k === 'start' && A.train && A.pause && ev.some(x => x.k === 'ok' && x.d === e.d)) continue;  // Entrée valide dans le menu de l'entraînement
    const esc = e.k === 'back' && e.d[0] === 'k' && IN.keys.has('Escape');  // Échap met en pause et reprend ; B (ou la touche du spécial) ne le fait pas
    if ((e.k === 'start' || esc) && S.over === -1) { A.pause = !A.pause; sfx(A.pause ? 'back' : 'ok'); if (A.train) A.trn.mi = 0; if (A.tuto) A.tuto.mi = 0; }
    else if (A.pause && e.k === 'back' && A.train) { A.pause = false; sfx('ok'); }
    else if (A.pause && e.k === 'back' && !started.has(e.d)) { A.pause = false; musicPlay('menu'); A.slots.forEach(s => s.ready = false); A.cpuSel = false; go(A, 'select'); return; }
  }
  if (A.train && A.pause) (A.tuto ? tutoPause : trainPause)(A, ev.filter(e => e.k !== 'start' && e.k !== 'back'));
}
function playLogic(A) {
  if (A.scr !== 'play') return;
  if (A.intro > 0) { A.intro--; return; }
  if (A.mode === 'net') A.netTick(simIn(readAny()));
  else if (!A.pause) { if (A.V.slow > 0 && A.V.slow-- % 2) { stepFx(A.V); return; }  // ralenti des gros coups : une image sur deux (jamais en ligne)
    step(A.S, A.slots.map((s, i) => s.dev === 'cpu' ? (A.train ? trainDummyIn(A, i) : cpuInput(A.S, i)) : A.train && i === 0 ? trainDemoIn(A, simIn(readDev(s.dev))) : simIn(readDev(s.dev))));
    if (A.train) { trainAfter(A); if (A.tuto) tutoAfter(A); } }
  else return;
  const S = A.S; if (!S) return;
  afterStep(A);
  if (S.go === 149 || S.go === 110 || S.go === 70) sfx('count');
  if (S.go === 30) sfx('go');
  // l'annonceur (en anglais) : « Three, two, one, GO! » puis « GAME! » ou « TIME! »
  if (!A.train && A.save.set.ann !== false) { const n = { 149: '3', 110: '2', 70: '1', 30: 'go' }[S.go]; if (n) announce(n);
    if (S.over !== -1 && S.endT === 2) announce(S.mode === 'temps' ? 'time' : 'game'); }
  padRumble(A, S); readEvents(S, A.V, sfx); stepFx(A.V);
  if (!A.train) musicIntensity(A.cfg.stocks > 1 && S.fs.some(F => F.stocks === 1) ? 1 : 0);  // dernière vie : la musique s'emballe
  if (S.over !== -1 && S.endT > 170) endMatch(A);
}
function playDraw(A, g) {
  g.setTransform(1, 0, 0, 1, 0, 0);
  if (A.intro > 0) { drawIntro(A, g); return; }
  renderMatch(g, A.S, A.V, A.W, A.H, { pal: A.pal, names: A.names, t: A.tr, pause: A.pause && !A.train, net: A.netStat?.(), boxes: A.train && A.trn.boxes, train: A.train });
  if (A.train) drawTrain(A, g);
  if (A.pause && A.padPause) { A.ui(g); const lost = A.slots.some(s => s.padLost); g.fillStyle = 'rgba(0,0,0,0.75)'; g.fillRect(0, 150, UI_W, 110);
    txt(g, A.tr(lost ? 'Manette déconnectée : rebranche-la pour continuer' : 'Manette revenue : appuie sur Start pour reprendre'), UI_W / 2, 222, 44, lost ? '#ff7a5a' : '#7aff9a', 'center', { it: 'italic' }); }
}
// ---------- l'écran d'avant-match : les deux persos face à face, leur nom et une phrase, pendant 2 secondes ----------
const INTRO_T = 120;
const INTRO_LINES = {
  kael: "L'aube se lève toujours.",
  lyse: 'Tu ne me verras pas venir.',
  gorrok: 'La montagne ne recule pas.',
  astra: 'Les étoiles ont déjà choisi.',
  volt: 'Charge à cent pour cent.',
  brasa: 'Que la braise guide mes poings.',
  morgane: "Jetez l'ancre !",
  nyx: "L'ombre a faim ce soir.",
  pip: 'Livraison express !',
  sable: 'Une prime de plus sur mon tableau.',
  bastion: 'Rien ne passe.',
  fenra: 'Chaque rune a son heure.',
  zephine: 'Suis le ruban, si tu peux.',
  ophis: "Le marais garde ce qu'il avale.",
  mastoc: "Le ring, c'est chez moi.",
  rouage: 'Pression au maximum. En avant !',
  kiri: 'Je prie… pour toi.',
  ysolde: 'Reste où tu es. Je ne rate jamais.',
  ombrelierre: 'Danse pour moi, petit pantin.',
  octave: 'Huit bras… et aucun pour te laisser filer.',
  mira: 'Accroche-toi, Colosse : on y va !',
  neome: 'Monte le son, la fête ne fait que commencer !'
};
function drawIntro(A, g) {
  const t = INTRO_T - A.intro, k = 1 - (1 - Math.min(1, t / 16)) ** 3;  // les deux moitiés arrivent des bords
  menuBack(A, g, A.W, A.H, A.stg, 0.55);
  A.ui(g);
  A.S.fs.slice(0, 2).forEach((F, i) => {
    const C = CHARS[F.ci], sd = i ? 1 : -1, el = charCol(C), col = PCOL[i], off = (1 - k) * 1100 * sd;
    // la moitié de l'écran du joueur, coupée en biais au milieu
    g.save(); g.translate(off, 0); g.beginPath();
    if (i) { g.moveTo(1040, 0); g.lineTo(UI_W, 0); g.lineTo(UI_W, UI_H); g.lineTo(880, UI_H); } else { g.moveTo(0, 0); g.lineTo(1040, 0); g.lineTo(880, UI_H); g.lineTo(0, UI_H); }
    g.closePath(); const gr = g.createLinearGradient(i ? UI_W : 0, 0, 960, 0); gr.addColorStop(0, col + 'aa'); gr.addColorStop(1, 'rgba(10,6,20,0.25)'); g.fillStyle = gr; g.fill(); g.clip();
    const gx = i ? 1480 : 440, gy = 900;
    glowAt(g, gx, gy - 280, 520, el + '55');
    g.fillStyle = 'rgba(6,3,14,0.55)'; g.beginPath(); g.ellipse(gx, gy, 170, 20, 0, 0, 7); g.fill();
    drawChar(g, F.ci, A.pal[i] || 0, showPose(F.ci, 300 + t), gx, gy, 2.8 * (172 / C.h) ** 0.5, -sd, A.t, clothOf(A, 'v' + i), RIMC[i]);
    g.restore();
    // le nom, le titre et la phrase (ils glissent un peu après le perso)
    const tk = Math.min(1, Math.max(0, (t - 10) / 14)), tx = i ? 1820 : 100, al = i ? 'right' : 'left', tOff = (1 - tk) * 140 * sd;
    g.save(); g.globalAlpha = tk;
    txt(g, C.nom.toUpperCase(), tx + tOff, 170, 96, '#ffffff', al, { it: 'italic', mw: 760 });
    txt(g, A.tr(C.titre).toUpperCase(), tx + tOff, 222, 28, el, al, { w: 800, lw: 3, mw: 760 });
    txt(g, '« ' + A.tr(INTRO_LINES[C.id] || '') + ' »', tx + tOff, 1000, 34, '#fff3dc', al, { it: 'italic', w: 700, lw: 4, mw: 820 });
    txt(g, F.cpu ? 'CPU ' + F.cpu : 'J' + (i + 1), tx + tOff, 82, 30, col, al, { it: 'italic' });
    g.restore();
  });
  // « VS » au milieu, qui claque à l'arrivée
  const vk = Math.min(1, Math.max(0, (t - 12) / 8)), vs = 1 + (1 - vk) * 1.6;
  if (vk > 0) { g.save(); g.globalAlpha = vk; g.translate(960, 560); g.scale(vs, vs); g.rotate(-0.08);
    g.font = 'italic 900 170px Arial Black, Impact, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round';
    g.lineWidth = 16; g.strokeStyle = '#0a0612'; g.strokeText('VS', 0, 0);
    const vg = g.createLinearGradient(0, -80, 0, 80); vg.addColorStop(0, '#ffffff'); vg.addColorStop(0.5, '#ffe27a'); vg.addColorStop(1, '#ff7a2a'); g.fillStyle = vg; g.fillText('VS', 0, 0); g.restore(); }
  txt(g, A.tr(STAGES[A.stg].nom).toUpperCase(), 960, 1060, 24, '#d8cdea', 'center', { w: 800, lw: 3 });
  if (A.intro < 12) { g.fillStyle = `rgba(6,3,14,${1 - A.intro / 12})`; g.fillRect(0, 0, UI_W, UI_H); }  // fondu vers la partie
}
// ce qui compte pour les succès pendant la partie
function afterStep(A) {
  const S = A.S; S.fs.forEach((F, i) => { const o = S.fs[1 - i]; if (o && F.stocks === 1 && o.stocks >= 3) A.track.low[i] = true; });
}
function achieve(A, id) {
  const sv = A.save; if (sv.ach.includes(id)) return; sv.ach.push(id); A.unlock(id); A.persist();
  const s = SUCCES.find(x => x[0] === id); if (s) A.toasts.push({ s: s[1], d: s[2], t: 0 });
}
function endMatch(A) {
  const S = A.S, w = S.over, sv = A.save;
  const me = A.mode === 'net' ? [A.net.me] : A.slots.map((s, i) => s.dev !== 'cpu' ? i : -1).filter(i => i >= 0);
  sv.games++; const got = [];
  const un = id => { if (!sv.ach.includes(id)) { sv.ach.push(id); got.push(id); } A.unlock(id); };
  for (const i of me) {
    const F = S.fs[i]; sv.kos += F.st.kos; sv.ledges += F.st.ledge; sv.bestCombo = Math.max(sv.bestCombo, F.st.best);
    if (F.st.best >= 5) un('combo5'); if (F.st.best >= 10) un('combo10'); if (F.st.meteor) un('meteore'); if (F.st.perfect) un('tech');
    if (sv.ledges >= 100) un('rebords');
    A.record('combo', sv.bestCombo);
    // les compteurs de toutes les parties
    sv.dealt = (sv.dealt || 0) + F.st.dealt; sv.smash = (sv.smash || 0) + F.st.smash; sv.spec = (sv.spec || 0) + F.st.spec;
    sv.meteors = (sv.meteors || 0) + (F.st.meteor || 0); sv.techs = (sv.techs || 0) + (F.st.perfect || 0); sv.psh = (sv.psh || 0) + (F.st.psh || 0);
    sv.played = sv.played || {}; sv.played[CHARS[F.ci].id] = 1; sv.pals = sv.pals || {}; sv.pals[CHARS[F.ci].id + ':' + (A.pal[i] || 0)] = 1;
    for (const n of [3, 7, 15]) if (F.st.best >= n) un('combo' + n);
    if (F.st.dealt >= 150) un('degats150'); if (F.st.dealt >= 250) un('degats250');
    if (F.st.kos >= 1) un('premierko'); if (F.st.kos >= 3) un('triple'); if (F.st.kos >= 5) un('quintuple');
    if (F.st.psh) un('parade');
    for (const n of [20, 25, 30]) if (F.st.best >= n) un('combo' + n); if (F.st.dealt >= 400) un('degats400');
  }
  sv.played = sv.played || {}; sv.pals = sv.pals || {}; sv.stPlayed = sv.stPlayed || []; if (!sv.stPlayed.includes(S.st)) sv.stPlayed.push(S.st);
  sv.frames = (sv.frames || 0) + S.f;
  for (const n of [10, 25, 50, 100, 250, 500]) if (sv.games >= n) un('parties' + n);
  for (const n of [10, 50, 100, 250, 500]) if (sv.kos >= n) un('ko' + n);
  if (sv.dealt >= 1000) un('degats1k'); if (sv.dealt >= 10000) un('degats10k');
  if (sv.meteors >= 10) un('meteore10'); if (sv.techs >= 25) un('tech25'); if (sv.psh >= 25) un('parade25'); if (sv.ledges >= 500) un('rebords500');
  if (sv.smash >= 100) un('smash100'); if (sv.spec >= 500) un('spec500');
  // les succès très durs
  for (const n of [1000, 2500]) if (sv.games >= n) un('parties' + n); for (const n of [1000, 2500, 5000]) if (sv.kos >= n) un('ko' + n);
  if (sv.dealt >= 50000) un('degats50k'); if (sv.dealt >= 100000) un('degats100k'); if (sv.meteors >= 100) un('meteore100'); if (sv.techs >= 250) un('tech250');
  if (sv.psh >= 250) un('parade250'); if (sv.ledges >= 2500) un('rebords2500'); if (sv.smash >= 1000) un('smash1000'); if (sv.spec >= 5000) un('spec5000');
  if (sv.frames >= 2160000) un('marathon10'); if (sv.frames >= 10800000) un('marathon50'); if (Object.keys(sv.pals).length >= 100) un('garde100');
  if (CHARS.every(C => sv.played[C.id])) un('curieux'); if (sv.stPlayed.length >= STAGES.length) un('touriste');
  if (Object.keys(sv.pals).length >= 8) un('garde'); if (sv.frames >= 216000) un('marathon');
  { const h = new Date().getHours(); if (h < 5) un('noctambule'); }
  if (A.mode === 'local') { un('local'); sv.localGames = (sv.localGames || 0) + 1; if (sv.localGames >= 10) un('local10'); if (sv.localGames >= 100) un('local100'); }
  if (A.mode === 'net') { sv.netGames = (sv.netGames || 0) + 1; if (sv.netGames >= 5) un('enligne_p5'); if (sv.netGames >= 25) un('enligne_p25'); if (sv.netGames >= 100) un('enligne_p100');
    A.net.lobbyN = (A.net.lobbyN || 0) + 1; if (A.net.lobbyN >= 3) un('salon3'); if (A.net.lobbyN >= 10) un('salon10'); }
  if (w >= 0 && me.includes(w)) {
    const F = S.fs[w], C = CHARS[F.ci], o = S.fs[1 - w];
    un('premiere'); un(C.id);
    sv.wins++; sv.byChar[C.id] = (sv.byChar[C.id] || 0) + 1; if (!sv.stages.includes(S.st)) sv.stages.push(S.st);
    if (sv.stages.length >= STAGES.length) un('arenes'); if (CHARS.every(C => sv.byChar[C.id])) un('tous');
    if (A.track.low[w]) un('remontada');
    if (o && o.cpu) { sv.cpuWins++; sv.cpuBest = Math.max(sv.cpuBest, o.cpu); for (const l of [3, 5, 7, 9]) if (o.cpu >= l) un('cpu' + l); if (o.cpu >= 9 && !F.st.falls) un('cpu9net'); A.record('victoires', sv.cpuWins); A.record('niveau', sv.cpuBest); }
    if (A.mode === 'net') { sv.netWins++; un('enligne'); if (sv.netWins >= 10) un('enligne10'); if (sv.netWins >= 25) un('enligne25'); }
    if ((sv.byChar[C.id] || 0) >= 10) un('m_' + C.id);
    un('st_' + STAGES[S.st].id);
    for (const n of [10, 25, 50, 100, 250]) if (sv.wins >= n) un('victoires' + n);
    if (o && o.cpu) { for (const l of [1, 2, 4, 6, 8]) if (o.cpu >= l) un('cpu' + l);
      if (o.cpu >= 9) { sv.cpu9 = sv.cpu9 || []; if (!sv.cpu9.includes(C.id)) sv.cpu9.push(C.id); if (sv.cpu9.length >= 5) un('cpu9x5'); } }
    if (!F.st.falls) un('sansfaute'); if (!F.st.taken) un('intact'); if (S.f < 3600 + 150) un('eclair');
    if (F.stocks <= 1 && F.dmg >= 150) un('survivant');
    if (S.mode !== 'vies') { un('mode_' + S.mode); } sv.modesWon = sv.modesWon || []; if (!sv.modesWon.includes(S.mode)) sv.modesWon.push(S.mode); if (sv.modesWon.length >= 4) un('modes');
    if (A.cfg.evt) un('evenements');
    if (o && o.ci === F.ci) un('miroir');
    if (o && C.w <= 80 && CHARS[o.ci].w >= 114) un('david');
    const pc = C.id === 'kael' ? skinPal('kael', A.pal[w] || 0) : null; if (pc && pc.helm) un('chevalier'); if (pc && pc.ronin) un('ronin');
    sv.streak = (sv.streak || 0) + 1; for (const n of [3, 5, 10]) if (sv.streak >= n) un('serie' + n);
    if (sv.lostLast) un('revanche');
    const cnt = (k, n, id) => { sv[k] = (sv[k] || 0) + 1; if (sv[k] >= n) un(id); };
    if ((sv.byChar[C.id] || 0) >= 50) un('l_' + C.id);
    if (CHARS.every(C => (sv.byChar[C.id] || 0) >= 5)) un('tous5'); if (CHARS.every(C => (sv.byChar[C.id] || 0) >= 10)) un('tous10');
    sv.stWins = sv.stWins || {}; const sid = STAGES[S.st].id; sv.stWins[sid] = (sv.stWins[sid] || 0) + 1; if (sv.stWins[sid] >= 30) un('sl_' + sid);
    for (const n of [500, 1000]) if (sv.wins >= n) un('victoires' + n); for (const n of [20, 30]) if (sv.streak >= n) un('serie' + n);
    if (A.mode === 'net') { if (sv.netWins >= 50) un('enligne50'); if (sv.netWins >= 100) un('enligne100'); }
    if (!F.st.taken) cnt('intactN', 10, 'intact10');
    sv.modeW = sv.modeW || {}; sv.modeW[S.mode] = (sv.modeW[S.mode] || 0) + 1; if (Object.keys(sv.modeW).length >= 4 && Object.values(sv.modeW).every(v => v >= 10)) un('modes10');
    if (sv.lostLast) cnt('revN', 10, 'revanche10'); if (A.track.low[w]) cnt('remN', 10, 'remontada10');
    if (F.stocks <= 1 && F.dmg >= 150) cnt('survN', 10, 'survivant10'); if (o && o.ci === F.ci) cnt('mirN', 10, 'miroir10');
    if (o && C.w <= 80 && CHARS[o.ci].w >= 114) cnt('davN', 10, 'david10');
    if ((A.pal[w] || 0) >= 8) { sv.spWon = sv.spWon || []; const k = C.id + ':' + A.pal[w]; if (!sv.spWon.includes(k)) sv.spWon.push(k); if (sv.spWon.length >= 20) un('couturier'); }
    if (o && o.cpu >= 9) {
      cnt('cpu9N', 100, 'cpu9x100'); sv.cpu9s = (sv.cpu9s || 0) + 1; if (sv.cpu9s >= 10) un('cpu9serie10');
      if (sv.cpu9.length >= 10) un('cpu9x10'); if (CHARS.every(C => sv.cpu9.includes(C.id))) un('cpu9x22');
      if (!F.st.falls) { un('pf_' + C.id); cnt('cpu9pfN', 10, 'cpu9pf10'); }
      if (!F.st.taken) un('cpu9intact'); if (S.f < 3600 + 150) un('cpu9eclair');
    }
  }
  if (w >= 0 && !me.includes(w) && S.fs.some(F => F.cpu >= 9)) sv.cpu9s = 0;
  if (w >= 0) { const won = me.includes(w); if (!won) sv.streak = 0; sv.lostLast = !won && me.length === 1; }
  if (A.mode !== 'net') profStats(A, S, w);
  A.persist();
  A.res = { w, got, S, t: 0 };
  // le thème du gagnant, son cri, et l'annonceur qui dit son nom ; la musique du menu revient après
  const wid = w >= 0 ? CHARS[S.fs[w].ci].id : null;
  A.res.mus = wid ? victoryTheme(wid) : 0; if (!A.res.mus) musicPlay('menu');
  if (A.save.set.ann !== false) setTimeout(() => announce(wid ? 'win:' + wid : 'tie'), 300);
  for (const id of got) { const s = SUCCES.find(x => x[0] === id); if (s) A.toasts.push({ s: s[1], d: s[2], t: 0 }); }
  go(A, 'results');
}
// ---------- les résultats ----------
function scrResults(A, g, ev) {
  const R = A.res, S = R.S;
  if (R.mus && A.k === R.mus) musicPlay('menu');
  for (const e of ev) {
    if (A.mode === 'net') { if (e.d !== 'net-them' && (e.k === 'ok' || e.k === 'start')) { A.netAgain(); } if (e.k === 'back' && e.d !== 'net-them') { sfx('back'); A.netLobby(); return; } continue; }
    if (A.k < 40) continue;
    if (e.k === 'ok' || e.k === 'start') { startMatch(A); return; }
    if (e.k === 'back') { sfx('back'); A.slots.forEach(s => s.ready = false); A.cpuSel = false; go(A, 'select'); return; }
  }
  menuBack(A, g, A.W, A.H, S.st, 0.4);
  A.ui(g);
  const w = R.w, W = w >= 0 ? S.fs[w] : null;
  if (W) {
    const C = CHARS[W.ci], el = charCol(C);
    const rays = g.createRadialGradient(0, 0, 30, 0, 0, 900); rays.addColorStop(0, el + 'cc'); rays.addColorStop(1, 'rgba(0,0,0,0)');
    g.save(); g.translate(560, 560); g.rotate(A.t * 0.003); for (let i = 0; i < 14; i++) { g.rotate(Math.PI / 7); g.fillStyle = rays; g.beginPath(); g.moveTo(0, 0); g.lineTo(900, -60 - Math.sin(A.t * 0.03 + i) * 20); g.lineTo(900, 60); g.fill(); } g.restore();
    const k = Math.min(1, A.k / 30), sc = 500 / C.h * (C.h / 172) ** 0.4;
    drawChar(g, W.ci, A.pal[w], A.k < 50 ? showPose(W.ci, 300 + A.k) : mixPose(showPose(W.ci, 349), winPose(W.ci, A.t), Math.min(1, (A.k - 50) / 14)), 560, 950 + (1 - k) * 300, sc, 1, A.t, clothOf(A, 'win'));
    txt(g, C.nom.toUpperCase() + ' ' + A.tr('GAGNE !'), 560, 170, 96, '#ffffff', 'center', { it: 'italic', st: false }); g.fillStyle = el; g.fillRect(500, 194, 120, 5);
    txt(g, (W.cpu ? 'CPU ' + W.cpu : A.mode === 'net' ? (w === A.net.me ? A.tr('Toi') : A.tr('Ton ami')) : profOf(A, A.slots[w]) ? profOf(A, A.slots[w]).n : 'J' + (w + 1)), 560, 246, 34, PCOL[w], 'center', { it: 'italic', st: false });
  } else txt(g, A.tr('ÉGALITÉ'), 560, 200, 96, '#ffffff', 'center', { it: 'italic' });
  // le tableau des chiffres
  const rows = [['Éjections', F => F.st.kos], ['Chutes', F => F.st.falls], ['Autodestructions', F => F.st.sd], ['Dégâts infligés', F => Math.round(F.st.dealt) + ' %'], ['Dégâts reçus', F => Math.round(F.st.taken) + ' %'], ['Meilleur combo', F => F.st.best], ['Coups smash', F => F.st.smash], ['Coups spéciaux', F => F.st.spec], ['Rebords attrapés', F => F.st.ledge]];
  const x0 = 1100, y0 = 300;
  g.fillStyle = 'rgba(10,6,20,0.82)'; g.fillRect(x0 - 40, y0 - 90, 800, 120 + rows.length * 58); g.fillStyle = '#ff8a3a'; g.fillRect(x0 - 40, y0 - 90, 6, 120 + rows.length * 58);
  S.fs.forEach((F, i) => txt(g, CHARS[F.ci].nom.toUpperCase(), x0 + 470 + i * 200, y0 - 20, 32, PCOL[i], 'center', { it: 'italic', st: false }));
  rows.forEach(([n, f], r) => { const y = y0 + 40 + r * 58; if (r % 2 === 0) { g.fillStyle = 'rgba(255,255,255,0.05)'; g.fillRect(x0 - 20, y - 38, 760, 56); }
    txt(g, A.tr(n), x0, y, 28, '#d8cdea', 'left', { w: 700, st: false }); S.fs.forEach((F, i) => txt(g, String(f(F)), x0 + 470 + i * 200, y, 32, '#ffffff', 'center', { st: false })); });
  if (R.got.length) txt(g, A.tr('Nouveaux succès : ') + R.got.length, x0 + 360, y0 + 80 + rows.length * 58, 30, '#ffd34a', 'center', { it: 'italic' });
  A.hint = A.mode === 'net' ? (A.net.again ? [['N', 'En attente de ton ami…']] : [['A', 'Revanche', 'Entrée'], ['B', 'Retour au salon', 'Échap']]) : [['A', 'Revanche', 'Entrée'], ['B', 'Changer de perso', 'Échap']];
  hot(A, 0, 990, UI_W / 2, 80, () => { if (A.mode === 'net') A.netAgain(); else startMatch(A); });
  hot(A, UI_W / 2, 990, UI_W / 2, 80, () => { if (A.mode === 'net') { A.netLobby(); } else { A.slots.forEach(s => s.ready = false); A.cpuSel = false; go(A, 'select'); } });
}
// ---------- succès et records ----------
function scrTrophees(A, g, ev) {
  const per = 14, pages = Math.ceil(SUCCES.length / per);
  for (const e of ev) { if (e.k === 'back' || e.k === 'ok') { sfx('back'); go(A, 'main'); return; } if (e.k === 'right' || e.k === 'down') { A.trI = (A.trI + 1) % pages; sfx('move'); } if (e.k === 'left' || e.k === 'up') { A.trI = (A.trI + pages - 1) % pages; sfx('move'); } }
  menuBack(A, g, A.W, A.H, 3, 0.6);
  A.ui(g);
  const sv = A.save;
  header(A, g, A.tr('SUCCÈS ET RECORDS'), sv.ach.length + ' / ' + SUCCES.length);
  SUCCES.slice(A.trI * per, A.trI * per + per).forEach(([id, nom, txtS, hid], i) => {
    const on = sv.ach.includes(id), x = 90 + (i % 2) * 620, y = 170 + Math.floor(i / 2) * 112;
    row(A, g, x, y, 590, 96, on);
    star(g, x + 62, y + 48, 30, 13, on ? '#ffd34a' : '#3a3050', { ow: 2.5, ink: '#0a0612', L: LIGHT });
    txt(g, on || !hid ? A.tr(nom) : '???', x + 110, y + 44, 30, on ? '#0b0b14' : '#ffffff', 'left', { st: !on, mw: 440 });
    txt(g, on || !hid ? A.tr(txtS) : A.tr('Succès caché'), x + 110, y + 78, 22, on ? '#4a4a5c' : '#8a80a0', 'left', { w: 600, lw: on ? 0 : 3, st: !on, mw: 450 });
  });
  if (pages > 1) txt(g, (A.trI + 1) + ' / ' + pages + '  ◀ ▶', 690, 990, 30, '#fff', 'center');
  hot(A, 90, 950, 1200, 60, () => { A.trI = (A.trI + 1) % pages; sfx('move'); });
  // les chiffres
  const x = 1380; panel(A, g, x - 30, 170, 520, 820);
  txt(g, A.tr('RECORDS'), x + 220, 230, 44, '#ffd34a', 'center', { it: 'italic' });
  [['Parties jouées', sv.games], ['Victoires', sv.wins], ["Victoires contre l'ordinateur", sv.cpuWins], ['Plus haut niveau battu', sv.cpuBest || '-'], ['Victoires en ligne', sv.netWins], ['Éjections', sv.kos], ['Meilleur combo', sv.bestCombo]]
    .forEach(([n, v], i) => { txt(g, A.tr(n), x, 290 + i * 38, 24, '#d8ccf0', 'left', { w: 700, lw: 3, mw: 380 }); txt(g, String(v), x + 460, 290 + i * 38, 30, '#fff', 'right'); });
  txt(g, A.tr('Victoires par combattant'), x + 220, 584, 30, '#ffd34a', 'center', { it: 'italic' });
  const mx = Math.max(1, ...Object.values(sv.byChar));
  // deux colonnes de 10 : le nom, la barre, le nombre
  const half = Math.ceil(CHARS.length / 2);
  CHARS.forEach((C, i) => { const v = sv.byChar[C.id] || 0, cx = x - 10 + Math.floor(i / half) * 250, y = 604 + (i % half) * 31;
    txt(g, C.nom, cx, y + 21, 20, '#e0d8f0', 'left', { w: 700, lw: 3, mw: 112 }); g.fillStyle = 'rgba(255,255,255,0.08)'; g.fillRect(cx + 118, y + 6, 80, 18); g.fillStyle = charCol(C); g.fillRect(cx + 118, y + 6, 80 * v / mx, 18); txt(g, String(v), cx + 236, y + 22, 22, '#fff', 'right', { lw: 3 }); });
  hot(A, 0, 0, 80, 80, () => go(A, 'main'));
}
// ---------- les commandes ----------
// les touches qu'on peut changer, par appareil
const CTRL_ROWS = {
  pad: [['a', 'Attaque'], ['b', 'Spécial'], ['j', 'Saut'], ['s', 'Bouclier'], ['g', 'Prise'], ['pause', 'Pause']],
  key: [['up', 'Haut'], ['down', 'Bas'], ['left', 'Gauche'], ['right', 'Droite'], ['a', 'Attaque'], ['b', 'Spécial'], ['j', 'Saut'], ['sm', 'Smash'], ['s', 'Bouclier'], ['g', 'Prise'], ['walk', 'Marcher'], ['pause', 'Pause']]
};
const CTRL_COLS = [['pad', 'MANETTE'], [0, 'CLAVIER 1'], [1, 'CLAVIER 2']];
const keyArr = v => [].concat(v || []).filter(Boolean);
function applyControls(save) {
  KEYMAP.forEach((m, i) => { const sv = (save.keys && save.keys[i]) || {}; for (const k in KEYMAP0[i]) m[k] = sv[k] ? keyArr(sv[k]) : KEYMAP0[i][k].slice(); });
  IN.pad = save.pad || null; IN.tapj = save.set.tapj !== false; IN.dz = save.set.dz ?? 0.22; FX.shake = save.set.shake === false ? 0 : 1;
}
const padDown = () => { const o = []; for (const p of padsNow()) p.buttons.forEach((b, i) => { if (b.pressed || b.value > 0.5) o.push(p.index + ':' + i); }); return o; };
const ctrlMap = dev => CTP ? (dev === 'pad' ? CTP.pad || IN.pad || PAD0 : (CTP.kb && CTP.kb[dev]) || KEYMAP[dev]) : dev === 'pad' ? (IN.pad || PAD0) : KEYMAP[dev];
function ctrlVal(A, dev, k, slot) { const v = ctrlMap(dev)[k][slot]; return v == null ? '—' : dev === 'pad' ? padName(v) : keyName(v); }
// une touche pour cette action, à la place 1 ou 2 ; si elle servait déjà à une autre action du même appareil, elle la quitte
// (et cette action reprend l'ancienne touche s'il ne lui en restait plus)
function ctrlSet(A, dev, k, slot, v) {
  const m = JSON.parse(JSON.stringify(ctrlMap(dev))), old = m[k][slot];
  for (const x in m) if (x !== k && m[x].includes(v)) { m[x] = m[x].filter(b => b !== v); if (!m[x].length) { if (old == null) return false; m[x] = [old]; } }
  const cur = m[k].filter(b => b !== v); cur.splice(Math.min(slot, cur.length), slot < cur.length ? 1 : 0, v); m[k] = cur.slice(0, 2);
  ctrlStore(A, dev, m); return true;
}
// effacer la deuxième touche (une action en garde toujours au moins une)
function ctrlClear(A, dev, k, slot) { const m = JSON.parse(JSON.stringify(ctrlMap(dev))); if (m[k].length < 2 || m[k][slot] == null) return false; m[k].splice(slot, 1); ctrlStore(A, dev, m); return true; }
function ctrlStore(A, dev, m) { if (CTP) { if (dev === 'pad') CTP.pad = m; else { CTP.kb = CTP.kb || KEYMAP.map(o => JSON.parse(JSON.stringify(o))); CTP.kb[dev] = Object.assign({}, CTP.kb[dev], m); } A.persist(); return; }
  if (dev === 'pad') { IN.pad = m; A.save.pad = m; } else { Object.assign(KEYMAP[dev], m); A.save.keys = KEYMAP.map(o => JSON.parse(JSON.stringify(o))); } A.persist(); }
// le bouton « retour » en haut à droite, à la souris ; il rappelle aussi les touches
function backBtn(A, g, fn = () => go(A, 'main')) {
  const x = 1640, y = 1022, w = 240, h = 54; hot(A, x, y, w, h, () => { sfx('back'); fn(); });
}
function scrCommandes(A, g, ev) {
  const cols = CTRL_COLS.map(([dev, ti]) => [dev, ti, CTRL_ROWS[dev === 'pad' ? 'pad' : 'key']]);
  A.ctC = A.ctC | 0; A.ctR = A.ctR | 0; A.ctS = A.ctS | 0; loadLayout();
  if (A.capQuiet) { if (!IN.keys.size && !padDown().length) A.capQuiet = false; ev = []; }  // la touche qu'on vient de choisir ne doit pas relancer le menu
  const nRows = c => cols[c][2].length + 1;  // + la ligne « touches de base »
  const reset = () => { if (CTP) { CTP.kb = null; CTP.pad = null; A.persist(); sfx('ok'); return; } KEYMAP.forEach((m, i) => { for (const k in KEYMAP0[i]) m[k] = KEYMAP0[i][k].slice(); }); IN.pad = null; A.save.keys = null; A.save.pad = null; A.persist(); sfx('ok'); };
  const capture = (c, r, sl) => { A.ctC = c; A.ctR = r; A.ctS = sl; A.cap = { c, r, sl, t: A.t, keys: new Set(IN.keys), pads: padDown() }; sfx('ok'); };
  if (A.cap) {  // on attend la nouvelle touche : les touches ne servent pas au menu pendant ce temps
    const c = A.cap, [dev, , rows] = cols[c.c], k = rows[c.r][0];
    if (dev === 'pad') { const nw = padDown().find(x => !c.pads.includes(x)); if (nw) { ctrlSet(A, dev, k, c.sl, +nw.split(':')[1]); A.cap = null; A.capQuiet = true; sfx('ok'); } else c.pads = c.pads.filter(x => padDown().includes(x)); }
    else { const nw = [...IN.keys].find(x => !c.keys.has(x)); if (nw) { ctrlSet(A, dev, k, c.sl, nw); A.cap = null; A.capQuiet = true; sfx('ok'); } else c.keys = new Set([...c.keys].filter(x => IN.keys.has(x))); }
    if (A.cap && A.t - c.t > 360) { A.cap = null; sfx('back'); }
  } else for (const e of ev) {
    if (e.k === 'back') { sfx('back'); const p = CTP; CTP = null; go(A, p ? 'profils' : 'main'); return; }
    // gauche / droite : la première puis la deuxième touche, puis l'appareil suivant
    if (e.k === 'left' || e.k === 'right') { const p = (A.ctC * 2 + A.ctS + (e.k === 'left' ? 5 : 1)) % 6; A.ctC = p >> 1; A.ctS = p & 1; A.ctR = Math.min(A.ctR, nRows(A.ctC) - 1); sfx('move'); }
    if (e.k === 'up') { A.ctR = (A.ctR + nRows(A.ctC) - 1) % nRows(A.ctC); sfx('move'); }
    if (e.k === 'down') { A.ctR = (A.ctR + 1) % nRows(A.ctC); sfx('move'); }
    if (e.k === 'ok') { if (A.ctR === cols[A.ctC][2].length) reset(); else capture(A.ctC, A.ctR, A.ctS); }
    if (e.k === 'alt' && A.ctR < cols[A.ctC][2].length) sfx(ctrlClear(A, cols[A.ctC][0], cols[A.ctC][2][A.ctR][0], A.ctS) ? 'back' : 'move');
  }
  menuBack(A, g, A.W, A.H, 2, 0.62);
  A.ui(g);
  header(A, g, A.tr('COMMANDES'), CTP ? A.tr('Profil') + ' : ' + CTP.n : '');
  A.hint = [['A', 'Changer la touche', 'Entrée'], ['X', 'Effacer la 2e touche', 'Espace'], ['◀▶', '1re ou 2e touche'], ['B', 'Retour', 'Échap']];
  cols.forEach(([dev, ti, rows], c) => {
    const x = 90 + c * 600; panel(A, g, x - 20, 170, 570, 640); txt(g, A.tr(ti).toUpperCase(), x + 260, 222, 34, '#ffffff', 'center', { st: false });
    rows.concat([['', 'Remettre les touches de base']]).forEach(([k, lab], r) => {
      const y = 280 + r * 42 + (k ? 0 : 14), row = A.ctC === c && A.ctR === r;
      if (!k) { if (row) { g.fillStyle = accOf(A); g.fillRect(x - 6, y - 30, 532, 40); } txt(g, A.tr(lab), x + 260, y, 24, '#ffffff', 'center', { w: 800, lw: 3 }); hot(A, x - 6, y - 30, 532, 40, () => { A.ctC = c; A.ctR = r; reset(); }); return; }
      txt(g, A.tr(lab), x + 6, y, 24, row ? '#ffffff' : '#d8ccf0', 'left', { w: 700, lw: 3, mw: 190 });
      for (const sl of [0, 1]) {
        const cx = x + 200 + sl * 165, on = row && A.ctS === sl, cap = A.cap && A.cap.c === c && A.cap.r === r && A.cap.sl === sl;
        g.fillStyle = cap ? '#ffd23a' : on ? '#ffffff' : 'rgba(255,255,255,0.08)'; g.fillRect(cx, y - 30, 155, 40);
        const v = cap ? A.tr('Appuie…') : A.tr(ctrlVal(A, dev, k, sl));
        txt(g, v, cx + 78, y, 22, cap || on ? '#0b0b14' : v === '—' ? '#7a7090' : '#ffffff', 'center', { w: 800, lw: cap || on ? 0 : 3, st: !(cap || on), mw: 145 });
        hot(A, cx, y - 30, 155, 40, () => capture(c, r, sl));
      }
    });
  });
  const tips = ['Coup sec du stick + Attaque (ou touche smash) : smash à charger. Saut + Attaque ensemble : petit saut et coup aérien.',
    'Deux touches de saut en même temps : petit saut. Bouclier + direction : roulade. Lâché juste avant un coup : parade.',
    'Bas en l\'air : chute rapide. Bas sur une plateforme : la traverser. Le rebord s\'attrape tout seul en revenant.',
    'Pendant qu\'on est éjecté, pencher le stick change un peu la trajectoire : de quoi survivre plus longtemps.'];
  tips.forEach((t, i) => wrapTxt(g, '• ' + A.tr(t), 90, 860 + i * 40, 1740, 30, 24, '#f0e8ff'));
  backBtn(A, g, () => { const p = CTP; CTP = null; go(A, p ? 'profils' : 'main'); });
}
// ---------- les réglages ----------
function scrReglages(A, g, ev) {
  const sv = A.save.set, items = [
    ['Musique', () => Math.round(sv.mus * 10) + ' / 10', d => { sv.mus = clamp(Math.round(sv.mus * 10 + d) / 10, 0, 1); }],
    ['Effets sonores', () => Math.round(sv.sfx * 10) + ' / 10', d => { sv.sfx = clamp(Math.round(sv.sfx * 10 + d) / 10, 0, 1); }],
    // automatique → haute → normale
    ["Qualité de l'image", () => A.tr(sv.auto !== false ? 'Automatique' : sv.hq ? 'Haute' : 'Normale'), d => { const L = ['a', 'h', 'n'], i = (L.indexOf(sv.auto !== false ? 'a' : sv.hq ? 'h' : 'n') + (d < 0 ? 2 : 1)) % 3; sv.auto = i === 0; sv.hq = i === 1; A.autoK = 1; A.resize(); }],
    ['Plein écran', () => A.tr(document.fullscreenElement ? 'Oui' : 'Non'), () => A.fullscreen()],
    ['Saut avec le stick vers le haut', () => A.tr(sv.tapj !== false ? 'Oui' : 'Non'), () => { sv.tapj = sv.tapj === false; IN.tapj = sv.tapj; }],
    ["Tremblement de l'écran", () => A.tr(sv.shake !== false ? 'Oui' : 'Non'), () => { sv.shake = sv.shake === false; FX.shake = sv.shake ? 1 : 0; }],
    ['Vibration de la manette', () => A.tr(sv.rumble !== false ? 'Oui' : 'Non'), () => { sv.rumble = sv.rumble === false; }],
    ['Zone morte des sticks', () => Math.round((sv.dz ?? 0.22) * 100) + ' %', d => { sv.dz = clamp(Math.round(((sv.dz ?? 0.22) + d * 0.04) * 100) / 100, 0.06, 0.42); IN.dz = sv.dz; }],
    ['Retour', () => '', null]
  ];
  for (const e of ev) {
    if (e.k === 'up') { A.setI = (A.setI + items.length - 1) % items.length; sfx('move'); }
    if (e.k === 'down') { A.setI = (A.setI + 1) % items.length; sfx('move'); }
    const it = items[A.setI];
    if ((e.k === 'left' || e.k === 'right') && it[2]) { it[2](e.k === 'left' ? -1 : 1); sfx('move'); }
    if (e.k === 'ok') { if (!it[2]) { sfx('back'); A.persist(); go(A, 'main'); return; } it[2](1); sfx('ok'); }
    if (e.k === 'back') { sfx('back'); A.persist(); go(A, 'main'); return; }
  }
  AU.vol.mus = sv.mus; AU.vol.sfx = sv.sfx; auVol();
  menuBack(A, g, A.W, A.H, 0, 0.6);
  A.ui(g);
  header(A, g, A.tr('RÉGLAGES'));
  A.hint = [['A', 'Changer', 'Entrée'], ['◀▶', 'Moins / plus'], ['B', 'Retour', 'Échap']];
  const sp = Math.min(112, 840 / items.length), bh = sp - 18;  // tous les réglages tiennent sur l'écran
  items.forEach(([n, v, f], i) => { const on = i === A.setI, y = 190 + i * sp;
    const tc = row(A, g, 160 + (on ? 20 : 0), y, 1100, bh, on);
    txt(g, A.tr(n), 230 + (on ? 20 : 0), y + bh * 0.67, 40 * Math.min(1, bh / 92), tc, 'left', { st: !on }); txt(g, (f && on ? '◀  ' : '') + v() + (f && on ? '  ▶' : ''), 1200, y + bh * 0.67, 36 * Math.min(1, bh / 92), on ? tc : '#ffd23a', 'right', { st: !on });
    hot(A, 160, y, 1100, bh, () => { A.setI = i; if (!f) { A.persist(); go(A, 'main'); } else { f(1); sfx('ok'); } }, () => { A.setI = i; }); });
}
// le message des succès débloqués, en haut à droite
function drawToasts(A, g) {
  A.toasts = A.toasts.filter(x => x.t < 300);
  A.toasts.slice(0, 3).forEach((x, i) => {
    if (x.t === 0) sfx('unlock'); x.t++;
    const k = Math.min(1, x.t / 20, (300 - x.t) / 20), res = A.scr === 'results', X = res ? -600 + 640 * k : UI_W - 620 * k, Y = res ? UI_H - 250 - i * 115 : 30 + i * 120;
    slant(g, X, Y, 600, 100, 'rgba(60,30,6,0.94)', '#ffd34a', 0.15);
    star(g, X + 60, Y + 50, 30, 13, '#ffd34a', { ow: 2.5, ink: '#0a0612', L: LIGHT });
    txt(g, A.tr('Succès débloqué : ') + A.tr(x.s), X + 110, Y + 44, 28, '#fff', 'left', { it: 'italic', mw: 460 });
    txt(g, A.tr(x.d), X + 110, Y + 80, 21, '#ffe9c0', 'left', { w: 600, lw: 3, mw: 460 });
  });
}
