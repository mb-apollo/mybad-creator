# Heliance Creator — contexte pour Claude Code

Éditeur d'affiches esport (Windows, Electron) créé pour Heliance Esport, rendu générique pour d'autres structures.
Toute l'interface et les textes sont en **français**. L'utilisateur (Axel, « Apollo ») tutoie et parle français.

## Lancer et construire
- `npm install` puis `npm start` (prépare les ressources, assemble `src/renderer/app.js` avec esbuild, lance Electron)
- `npm run dist` : installateur Windows dans `release/` (sous Linux, il faut Wine)
- Publier une version : augmenter `version` dans `package.json` et pousser sur `main`.
  Le workflow `.github/workflows/release.yml` construit et publie la release GitHub ; les logiciels installés
  la proposent dans l'onglet **Mises à jour** (electron-updater, provider GitHub `mb-apollo/mybad-creator`).
  Mettre à jour `build/release-notes.md` à chaque version.
- Installateur à tuiles (`installer-ui/`, voir son README) : fenêtre sur mesure en C# (csc.exe de Windows) qui embarque et pilote l'installateur NSIS. Le workflow le
  construit après `npm run release` et l'ajoute à la release (`Heliance-Creator-Installateur-<version>.exe`). Il se publie **à côté** de l'installateur NSIS, jamais à sa place :
  `latest.yml` (mises à jour automatiques) doit rester celui de l'installateur NSIS. Design : kit Liquid Glass (`src/renderer/kit/`), palette du logo MyBad Studio.

## Architecture
- `src/main/main.js` : fenêtre, menus, protocole `mbc://app/` (interface, `lib/` = bibliothèque utilisateur,
  `pack/` = pack 3D), fichiers `.mybad`, bibliothèque, téléchargement du pack 3D, mises à jour.
- `src/renderer/engine/` : moteur de rendu par calques sur canvas
  - `scene.js` : types de calques (bg, text, shape, emblem = logo de la structure, image, model, effect),
    effets (glow, beam, bigstar, stars, streaks, bars, smoke, floor, bloom, grade, vignette, grain…),
    fx par calque (lueur, ombre, contour, fondu, fondu pixel), modes de fusion.
  - `templates.js` : les 11 modèles (matchday, roster, resultat, gameday, annonce, nouveau, tournoi, planning,
    recrutement, carte, live). Les textes sont reliés aux champs `{p1}`, `{event}`… du contenu (`doc.T`).
  - `render.js` : formats (4:5, 1:1, 9:16), thèmes, textes par défaut neutres, `MYBAD_KIT`, `applyTemplate`.
  - `games.js` : agents Valorant (Miks inclus) et voitures Rocket League.
- `src/renderer/editor.js` : zone de travail (sélection, poignées, rotation, repères magnétiques, outils, raccourcis).
- `src/renderer/panels.js` : panneaux Propriétés, Contenu, Thème, Bibliothèque, Calques. `setHTML` garde le focus.
- `src/renderer/model3d.js` + `pose3d.js` : calques 3D three.js (.glb), éclairage key/rim/fill/ambient, exposition.
  `CAR_FRONT = 270` = rotation où une voiture fait face à la caméra.
- `src/renderer/pose3d.js` : poses par membre (bras/jambes/buste/tête, flexion des doigts, cinématique inverse), poses prédéfinies,
  nettoyage des poids de peau et garde-fou anti-triangles étirés (`recordRestShape` / `cullStretched`). Les noms d'os acceptent
  le suffixe numérique des exports Sketchfab (`L_Shoulder_021`).
  Doigts : `fingerAxis` = `dir × n` : une courbure positive va vers la paume (+n). L'ancien `n × dir` pliait les doigts vers le DOS de la main
  (cause des doigts « écartés » et des mains cassées avec une arme) ; `handFrame.n` = normale de paume = `a × d` (main droite) / `d × a` (gauche).
  Visage : `applyFace` (os de la mâchoire, paupières, sourcils, coins des lèvres ; pas de morph targets), réglages `face` {mouth, smile, eyeL, eyeR,
  brows, anger} d'un calque ou d'un acteur de scène, préréglages `FACES`. `face` doit rester dans la clé de cache du rendu (`params`).
- `src/renderer/weapons.js` : armes tenues en main (liste dans `games.js`, `frac` = longueur de l'arme en part de la taille du personnage),
  main gauche par IK (cible = centre de la PAUME sur `Left_Hand_Target`), doigts enroulés sur la poignée de tir modélisée en cylindre
  (`HANDLE`, centre = `Root` + `HOLD`) ou sur la surface de l'arme près de la main gauche (`wrapFingers`, courbure minimale 40 pistolet / 25 fusil).
  Le repère `Root` de l'arme est à hauteur de culasse : la paume se pose sur `Root + HOLD`, décalée de `PALM_GAP`/`PALM_FWD` (épaisseur de paume). Fusil : `aimHand` place la
  main droite par rapport au corps (`def.aim` = x avant, y haut, z droite, pitch, yaw) ; pistolet : bras réglés par `WEAPON_POSES`.
  `WEAPON_POSES[type][position]` (pose3d.js) : prêt, visée, détendu, présentation, bras libres. Les 5 armes sont livrées dans
  `src/renderer/assets/games/weapons/*.glb` (WebP 1024 px) ; une arme importée dans la bibliothèque (`g:weapons:<clé>`) les remplace.
- `src/renderer/poselab.js` + `posereg.js` : **Studio de poses** (bouton en haut, ou onglet 3D › Pose). `posereg.js` mémorise (localStorage `mbc.poselab`) les
  réglages de l'utilisateur par élément : `default`, `agent:<clé>`, `custom:<id>` (poses génériques créées dans le Studio, boutons du panneau 3D),
  `preset:<clé>`, `stance:<fusil|pistolet>:<position>`, `weapon:<arme>`. Valeurs d'origine = code + `src/renderer/poses-default.json` (importé par esbuild).
  **Poses automatiques** : un personnage neuf a `pose: { on, auto: true, side }` ; au rendu `resolvePose(pz, agent)` donne la pose de son agent (sinon la pose par
  défaut). Dès qu'on la règle à la main (`materialize` dans `panels.js`, poignées), elle est figée. Une pose peut porter `weapon: { key, hand, aim }` ;
  `weaponOf(owner, pose)` : le réglage du calque (même « aucune ») prime sur celui de la pose. `hand` : `R`, `L`, `RL` (droite principale), `LR` (gauche principale).
  Export / import JSON (`kind: 'poselab'`) : l'import fusionne ; un fichier `<agent>.json` qui ne contient que `default` devient la pose de cet agent.
  **Pour figer une configuration exportée pour tout le monde** : copier son contenu (`data`) dans `poses-default.json` (clés `default`, `agents`, `custom`, `presets`,
  `stances`, `weapons`). Pose étendue : `shL/shR` {up,fwd}, `footL/footR` {pitch,yaw}, `handL/handR` {…, spread, flex, side, twist, index1…pinky3}.
  Arme : `aim` {x,y,z,pitch,yaw} (corps), `lx/ly/lz/lroll` (main secondaire), `x/y/z/rx/ry/rz/scale` (main principale).
- Studio de poses, brouillon : `posereg.beginDraft / saveDraft / endDraft / undoDraft / redoDraft` (le Studio édite `REG` en mémoire ; seul « Enregistrer » écrit dans le
  localStorage ; fermer propose d'enregistrer ou d'abandonner). Orientation par défaut d'un agent : `agent:<clé>`.rotY, lue par `agentRotY()` et ajoutée à la rotation
  du personnage au rendu. Une pose peut porter le placement de l'arme (`weapon.x/y/z/rx/ry/rz/scale`, `weapon.lx/ly/lz/lroll`) ; Maj + glisser dans l'aperçu déplace la visée.
  Bouton « Pose par défaut de l'agent » (onglet 3D) : remet `pose: { on, auto: true, side }` et retire l'arme du personnage.
- Onglet **Réglages** (à côté de Propriétés ; `renderLook`/`initLook` dans panels.js) : réglages d'ambiance à 2 niveaux (`scene.js` : `LOOK_OPTS`, `finOf(doc)`) — « Toutes les affiches »
  (localStorage `mbc.look`) puis « Cette affiche » (`doc.finish`). Priorité : affiche > global > base du thème (`theme.fin`, ex. thème Azur). Multiplicateurs : effets, exposition et lumières des
  personnages 3D, saturation, contraste ; « Luminosité » (effet `lift`) est additive (l'éclaircie du modèle vaut 0). Les réglages 3D (pose, arme, visage) survivent à `applyTemplate` (render.js).
- Dégradés de formes (`paint()` dans scene.js) : la ligne du dégradé est projetée sur le rectangle (`r = (|cos|·w + |sin|·h) / 2`) ; l'ancien `max(w, h) / 2` faisait démarrer un rectangle large déjà assombri (coupure nette).
- `src/renderer/custom.js` : modèles d'affiches personnalisés (localStorage, clés `custom:<id>` ajoutées à `TEMPLATES`).
- Ambiance « nuit noire » (gabarits) : `finish()` (étalonnage 0,4, pas d'éclaircie, bloom 0,3, vignette 0,6, grain 0,22), `NIGHT_LIGHT` (lumière principale blanche et dure,
  contre-jour bleu, très peu d'ambiance), halos et étoiles réduits. Mesures de référence : noirs ≈ 1, centre ≈ 50, grain ≈ 0,9 (outil : mesurer sur un canvas).
- `src/renderer/engine/mask.js` : masques au pinceau (PNG dans `doc.assets`, clé `mask-<id calque>`).
- Calque 3D « scène » : un calque `model` avec `actors[]` (plusieurs personnages, sol, ombres, reflets) rendu par `renderStage`.
- Nombre de lignes des listes (planning, recrutement, stats, infos tournoi, joueurs) : `doc.counts`, lu dans `ctx.counts` des gabarits.
- La bibliothèque utilisateur (`library/`) prend le pas sur le pack 3D : un ancien `jett.glb` importé masque celui du pack.
- Panneaux de droite : onglet **3D** (`renderModel3d`, réglages du modèle/scène 3D) séparé de **Propriétés**. Leurs catégories sont
  repliées par défaut et celles ouvertes par l'utilisateur sont mémorisées (`SEC_OPEN` dans `panels.js`) pour survivre aux reconstructions.
- `src/renderer/app.js` : démarrage, assistant de démarrage, kit de marque, export, pack 3D, mises à jour.
- `build/` : icônes, images et habillage NSIS de l'installateur (`installer.nsh`, `nsis/assistedInstaller.nsh`
  copié par `scripts/patch-nsis.js`). Les bitmaps `build/*.bmp` sont générés en ×3 par `npx electron scripts/make-installer-art.js`
  (l'assistant NSIS les étire) ; boutons en mode sombre via `DarkMode_Explorer`, police Segoe UI, `ManifestDPIAware`.

## Points importants
- Pack 3D : branche `pack-3d` du dépôt (`index.json` + `.glb` compressés WebP 2048 px via gltf-transform).
  Il s'installe tout seul : au lancement, si le pack manque ou qu'une version plus récente est en ligne, `maybeOfferPack` (app.js) lance le
  téléchargement en arrière-plan, sans fenêtre à valider ; seuls les fichiers dont l'empreinte diffère sont retéléchargés.
  Traînée et halo du Battle Bus (`busFx`, scene.js) : jamais dessinés sans un bus visible ; supprimer le bus les retire (`dropOrphanBusFx`,
  appelé aussi par `normalize` à l'ouverture).
  Pour ajouter un modèle : compresser, l'ajouter à la branche et incrémenter `version` dans `index.json`.
- Le fondu pixel n'est pas appliqué aux modèles 3D (il découpait les jambes) : fondu doux à la place.
- Logo officiel MyBad : `src/renderer/assets/brand/mybad-logo.png` (ne pas le redessiner).
- Détourage hors ligne : @imgly/background-removal (licence AGPL, d'où la licence du projet).
- Tester le rendu sans interface : `MBC_SHOT=<dossier> MBC_STEPS='[...]' electron .` (captures automatiques,
  voir `devShot` dans `main.js`) ; `window.__creator` expose l'état pour les tests.
- **Banc de poses** (outil de développement, absent de l'interface) : régler une pose d'agent par essais successifs, d'après une image de référence, sans ouvrir le Studio.
  `node scripts/banc-poses.js lancer` ouvre Creator caché dans un profil à part (`MBC_BANC`, par défaut `<temp>/heliance-banc` ; le pack 3D et la bibliothèque y sont copiés au
  premier lancement) et le laisse tourner ; `rendre --agent jett --pose p.json [--ref image]` écrit une image par vue (face, trois-quarts, profils, dos, gros plan de chaque main)
  et une planche avec la référence à côté ; `fichier` produit le JSON à importer dans le Studio ; `arreter` ferme. Rendu : `src/renderer/banc.js` (`window.__creator.banc`),
  dialogue par fichiers `demande-*.json` / `reponse-*.json` : `devBanc` dans `main.js`. Rien n'est écrit dans le registre des poses. `rotY` > 0 = on voit le côté droit du personnage.
- **Livrées Rocket League** (`livery.js`, créateur : `liverylab.js`) : la couleur de la carrosserie est calculée par le shader (dégradé `def.grad` lu dans une rampe
  de couleurs, d'après la position du point sur la voiture vue de profil ; sans `grad`, les deux couleurs `def.base` comme avant) ; les calques sont dessinés sur trois
  textures transparentes prémultipliées : flanc droit, flanc gauche, dessus. Face d'un calque : `side` (les deux flancs ; `mirror` = même endroit de la voiture des deux
  côtés), `left`, `right`, `top`. Un flanc se lit de l'extérieur (avant à droite sur le flanc droit, à gauche sur le gauche) ; x, y, rot d'un calque `side` sont ceux du
  flanc droit. `def.fmt = 2` : dessus dessiné à l'endroit (avant, il était retourné ; les livrées sans `fmt` sont converties au vol, sans changer d'aspect).
  Le cadre et les poignées du calque sélectionné passent par `projectBody` (model3d.js) : position de texture → point de la voiture (relief relevé sur tous ses
  maillages) → écran. Essais sans interface : `node scripts/banc-poses.js js --code essai.js [--capture nom]` exécute un bout de code dans la fenêtre du banc
  (`window.__creator.labState()`, `.livery`, `.model3d`) et peut garder une image de la fenêtre ; dans le banc, `requestAnimationFrame` ne passe qu'une fois par seconde.
- **Une livrée par voiture** : `def.only` réserve une livrée à une voiture ; chaque voiture a sa livrée par défaut (`STORE.actives[voiture]`, réglée par « Enregistrer et
  appliquer aux … » dans l'onglet de la voiture). Un calque de voiture porte `livery: 'auto'` (livrée par défaut de sa voiture, résolue au rendu par `resolveLivery`),
  `''` (peinture d'origine) ou un identifiant ; une livrée faite pour une autre voiture ne s'applique pas. Le panneau 3D ne propose que les livrées qui vont à la voiture.
- **Changer de jeu** (`#gameSeg`, `tplPourJeu` dans app.js) remet l'affiche aux réglages du jeu : un modèle personnalisé est figé pour le jeu où il a été fait (`game`, noté à
  la création, deviné d'après les calques pour les anciens : `customGame`) ; on passe au modèle d'origine pour l'autre jeu et on retrouve la copie en revenant (`doc.tplBy`).
  Le nombre de joueurs est gardé par jeu (`doc.playersBy`). « Réinitialiser » remet aussi le roster d'origine (`resetRoster`) : Chamber, Astra, Omen, Jett, Sova ; Fennec,
  Octane, Dominus.
- **Fortnite** (3e jeu, `GAMES.fortnite` : skins Aura, Jonesy, Renegade Raider ; 4 joueurs maximum, 3 par défaut) : les skins sont des personnages comme les
  agents Valorant (squelette Unreal : doigts `index_01_l`, vrilles `lowerarm_twist_01_l` reconnus par pose3d.js). Textes propres au jeu : `FN_DEFAULTS` (render.js),
  regroupés avec ceux de Rocket League dans `GAME_DEFAULTS`. Chaque jeu à personnages a sa pose par défaut (`default` = Valorant, `default:fortnite` ;
  `REG.byGame` / `BUNDLED.byGame`), le Studio de poses a un onglet par jeu. Décors 3D sans squelette : `PROPS` (games.js), aujourd'hui le Battle Bus
  (`g:fortnite:battlebus`) : éclairé et cadré comme une voiture, roulis / tangage possibles. `battleBus(ctx, cadre, o)` (templates.js) l'ajoute aux affiches
  en mode Fortnite avec sa traînée (effet `trail`) et un halo ; modèles réservés à Fortnite : `drop`, `top1` (`games: ['fortnite']`, la galerie filtre).
  Modèles du pack : textures WebP 2048 px converties par Python (le WebP de gltf-transform plante sur ces fichiers), animations retirées, sphère de ciel du
  bus retirée, pistolet de Renegade retiré (lié à des os hors de la main), bus compressé en Draco.
  Squelettes mis à l'échelle sous le maillage (Jonesy) : la taille se calcule os à jour (`instance`), la forme de repos est celle de la pose du fichier (`recordRestShape`).
- Fenêtre sans barre Windows (`titleBarOverlay`) : les 3 boutons réduire/agrandir/fermer (≈ 150 × 40 px, en haut à droite) recouvrent tout ce qui est
  dessous. Tout écran plein format (studio de poses, créateur de livrées…) doit laisser cette bande libre (`padding-top: 40px`) ; sinon des boutons sont cachés.
- Les barres de choix (`#gameSeg`, `#fmtSeg`) sont reconstruites par `buildGame` / `buildFormats` : la bulle de verre doit être conservée (`refaireBarre`)
  et l'option choisie porter `actif`, sinon la bulle réapparaît d'un coup au lieu de glisser. Après toute retouche, mesurer le déplacement de la bulle sur chaque barre.
- Installateur à tuiles : le texte d'un bouton n'est pas au centre de la ligne (police Segoe) ; ne pas mettre de bordure partielle sur un bouton arrondi (décale le texte).
- Listes déroulantes : `kit/menu-select.js` remplace la liste grise de Windows par une liste en verre (le `<select>` reste en place et reçoit `input` + `change`) ;
  ne pas recréer de liste à la main, et tester l'ouverture avec un `mousedown` simulé sur le `<select>`.
- Transitions (`kit/transitions.js`, `window.Transitions`) : ouverture/fermeture des studios et des fenêtres, changement d'onglet, tout en ressorts (courbe CSS `linear()` calculée) et interruptible.
  Pour une nouvelle fenêtre plein format : appeler `Transitions.entrer(el)` après l'avoir affichée, et `Transitions.sortir(el, () => { el.hidden = true; })` pour la fermer. Mesurer l'opacité/échelle image par image (pas seulement une capture).
- Un menu placé dans une pièce de verre (`.verre`, ex. menu Exporter) ne voit pas le fond derrière lui (le flou imbriqué ne marche pas) : lui donner un fond presque plein. Ne jamais mettre `position: relative` sur `.menu` (il doit rester `absolute`).
- Les panneaux sont reconstruits à chaque réglage : un interrupteur neuf naît déjà dans son état final et ne glisse pas ; `transitions.js` rejoue la transition (état d'avant → état d'après). Même piège possible pour d'autres contrôles.
- Messages de confirmation : `kit/dialogue.js` (`window.Dialogue.confirmer / informer`) à la place de `confirm()`, `alert()` et de la boîte grise de Windows. La fermeture avec des modifications
  non enregistrées passe par là (`app:demande-fermeture` → réponse `app:fermeture-ok`) ; la boîte Windows ne reste qu'en secours si l'interface est plantée. Test : étape `{ close: true }` de `devShot`.
