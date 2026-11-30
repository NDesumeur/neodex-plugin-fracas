# Fracas

Un jeu de combat à plateformes pour NeoDex. Dix combattants dessinés et animés à la main se battent sur des arènes flottantes : plus un combattant a de pourcentage, plus il vole loin quand on le frappe, et on gagne en l'éjectant hors de l'écran.

*English version: [README.en.md](README.en.md)*

## Les modes

- **Combat à deux** : deux joueurs sur le même PC, manette contre manette, manette contre clavier, ou deux joueurs sur un seul clavier.
- **Contre l'ordinateur** : un adversaire du niveau 1 (tranquille) au niveau 9 (sans pitié). Il se protège, esquive, revient sur l'arène, attrape les rebords et choisit ses coups selon la distance.
- **En ligne** : un ami crée une partie et te donne son code. Les deux PC se connectent ensuite **en direct**, sans passer par le serveur. Chaque PC envoie ses touches à chaque image ; si celles de l'autre arrivent en retard, le jeu continue et **revient en arrière** pour corriger dès qu'elles arrivent (« rollback »). Il n'y a donc ni attente ni saccade, et la partie reste identique sur les deux écrans.
- **Succès et records** : 28 succès (dont 3 cachés), tes victoires, tes éjections, ton meilleur combo, et tes victoires par combattant.

## Les combattants

| | Combattant | Style |
|---|---|---|
| 1 | **Kael**, chevalier de l'aube | Épée longue, équilibré. Vague de lumière, estoc, taille montante, contre. |
| 2 | **Lyse**, ninja du vent | Très rapide. Trois kunaïs, course du vent, tornade, substitution (contre qui passe dans le dos). |
| 3 | **Gorrok**, golem des cimes | Très lourd. Poing chargé qui ne recule pas, rocher, pilier de pierre, séisme. |
| 4 | **Astra**, mage des étoiles | Flotte longtemps. Étoile à tête chercheuse, météore, téléportation, puits de gravité. |
| 5 | **Volt**, automate éclair | Plasma à charger, disque boomerang, réacteurs, décharge. |
| 6 | **Brasa**, moine de braise | Arts martiaux. Boule de feu, coup de pied du dragon, uppercut du phénix, plongeon. |
| 7 | **Morgane**, capitaine des abysses | Ancre au bout d'une chaîne (longue portée), canon, trombe d'eau, tourbillon. |
| 8 | **Nyx**, sorcière de l'ombre | Quatre sauts. Orbe d'ombre, griffe à distance, fondu, miroir qui renvoie les tirs. |
| 9 | **Pip**, coursier des nuages | Petit et léger, trois sauts et un vol plané. Plumes, bombe, triple battement, piqué. |
| 10 | **Sable**, faucheur des dunes | Faux en boomerang, chaîne qui attire, tornade de sable, sables mouvants. |

Chaque combattant a **26 coups** : trois coups de base enchaînés, trois attaques inclinées, une attaque en course, trois smashs à charger, cinq coups en l'air, quatre spéciaux, une prise avec coups et quatre projections, et ses attaques en se relevant ou depuis un rebord. Chacun a deux tenues : la seconde est prise automatiquement quand les deux joueurs choisissent le même.

## Les règles du combat

- Les coups ont un **pourcentage**, une **direction** et une **force** ; l'éjection suit la formule classique du genre (pourcentage, dégâts, poids du combattant). Un combattant lourd part moins loin.
- **Arrêt sur coup** : à chaque coup, les deux combattants se figent un instant, plus longtemps pour un gros coup.
- **Influence** : pendant qu'on est éjecté, pencher le stick change un peu la trajectoire.
- **Bouclier** (qui rétrécit et peut se briser), **roulades**, **esquive sur place**, **esquive en l'air**.
- **Prises** : on attrape, on frappe pendant la prise, puis on projette devant, derrière, en haut ou en bas.
- **Rebords** : attrapés tout seuls en revenant, avec un temps d'invincibilité. On en repart en montant, en roulant, en sautant ou en attaquant. Un seul combattant à la fois par rebord.
- **Chute amortie** : bouclier juste avant de toucher le sol après un coup, sur place ou en roulant.
- **Plateformes** traversables par en dessous, et en tenant bas. **Chute rapide** en l'air.
- **Smashs** : direction et attaque d'un coup sec, ou le stick droit ; on les charge en gardant appuyé.
- **Touches gardées en mémoire** quelques images, comme dans Smash : un coup appuyé un peu trop tôt (pendant une retombée, un arrêt sur coup, la fin d'un autre coup) sort dès que le combattant peut agir.
- **Petit saut** : saut et attaque ensemble, le coup aérien sort tout de suite. Au clavier, le haut ne fait pas sauter : il sert aux coups vers le haut.
- **Bouclier parfait** : lever le bouclier moins de 5 images avant le coup ; il ne s'use pas, ne recule pas, et on agit tout de suite pendant que l'attaquant reste figé.
- **Comme dans Smash** : un coup répété s'use (moins de dégâts, un coup neuf en fait un peu plus), la rage (plus on a de pourcentage, plus on éjecte fort), le SDI (coups de stick pendant l'arrêt sur coup pour se décaler), accroupi on recule moins, deux coups au sol qui se croisent s'entrechoquent, et on peut couper une grosse éjection au bout de 40 images.
- **Saut sur la tête** : sauter juste au-dessus d'un adversaire rebondit sur lui sans user le double saut ; il reste plié (au sol) ou plaqué vers le bas (en l'air).
- **Demi-tour en courant** : sauter pendant le demi-tour part dos au sens de la course (pour un coup arrière) ; aller-retour rapide en début de course.
- **Bouclier incliné** : la bulle suit le stick et rétrécit en s'usant ; un coup qui passe hors de la bulle touche le corps.
- **Rebord** : de moins en moins invincible à chaque reprise sans toucher le sol ; celui qui l'attrape éjecte celui qui y était.
- **Images des coups** d'après Smash Ultimate selon le type de perso (épée, combattant, léger, lourd).
- **Parade** : lâcher le bouclier juste avant un coup ; aucun dégât, et l'attaquant reste figé plus longtemps. On sort aussi du bouclier par un saut, une prise, le spécial ou le smash vers le haut.
- **On ne se traverse pas** : au sol, deux combattants se repoussent (les roulades passent derrière).
- **Chaque combattant a son rythme** (un lourd frappe plus tard et plus fort), sa prise (Morgane attrape de loin avec sa chaîne, Astra et Nyx avec leur magie, Volt avec sa pince), ses coups pendant la prise et ses lancers, et quelques coups à lui : enchaînement rapide de Lyse et Volt, pointe de l'épée de Kael plus forte, Gorrok qui encaisse pendant l'élan de ses smashs, double coup de pied de Brasa.

## Les arènes

- **Sanctuaire céleste** : un temple flottant au coucher du soleil, trois plateformes.
- **Forge du volcan** : grand et plat, deux plateformes, au-dessus de la lave.
- **Récif de lune** : petit, une plateforme, au milieu de la mer sous la lune.
- **Toits de Néo** : très large, sans plateforme, sur les toits d'une ville de nuit.

Chaque arène a son décor animé en plusieurs plans et sa musique.

## Les commandes

| | Manette | Clavier 1 | Clavier 2 |
|---|---|---|---|
| Bouger | Stick gauche / croix | Z Q S D (W A S D en QWERTY) | Flèches |
| Attaque | A | F | K |
| Spécial | B | G | L |
| Saut | X, Y ou stick vers le haut | Espace | O |
| Smash | Stick droit | H + direction | J + direction |
| Bouclier | LT / RT | Maj gauche | P |
| Prise | LB / RB | E | U |
| Marcher | stick à moitié | C | M |
| Pause | Start | Échap | Retour arrière |

Les menus se pilotent aussi à la souris.

## Ce qui est gardé

Tes succès, records et réglages restent sur ce PC (rien n'est synchronisé). Les succès et records remontent aussi dans la page Trophées de NeoDex.
