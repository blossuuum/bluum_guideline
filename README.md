# Bluum Guideline

Site statique (HTML/CSS/JS, sans build). Ouvrir `index.html` ou utiliser Live Server.

```
index.html · guideline.html · story.html   → une page = un fichier (le texte se modifie directement dedans)
css/  base.css (couleurs, polices) · layout.css (structure) · components.css (boutons, onglets, hover…) · petals.css · motion.css (fond animé, accessibilité)
js/   config.js (liens, menu, réglages des pétales) · header.js · tabs.js · petals.js · transitions.js (transition de la carte entre les pages)
assets/images/  logo.png · bluum-sketch.png · sheikah-eye.png      → remplacer par vos fichiers (même nom)
assets/petals/  petal-1.png · petal-2.png · petal-3.png            → remplacer par vos 3 pétales
assets/icons/   sakura-pink.png · sakura-white.png                 → vos 2 fleurs de cerisier (rose = fond blanc, blanche = fond rose) ; mêmes noms, ou changer --icon-pink / --icon-white dans base.css
```
- Couleurs / polices : variables en haut de `css/base.css`.
- Menu, lien LINKS, lien SEE MORE, nombre/taille/vitesse des pétales : `js/config.js`.
- Refsheet : décommenter la balise `<img>` dans `guideline.html`.

- Transition entre les pages : la carte, le menu et les pétales restent en place ; le contenu s'efface en fondu, la carte s'ajuste à la hauteur du nouveau contenu, puis le nouveau contenu apparaît en fondu. Durées (`FADE_OUT`, `RESIZE`, `FADE_IN`) en haut de `js/transitions.js`.
- Cette navigation sans rechargement demande un serveur (Live Server, hébergement…) : en ouvrant les fichiers directement (`file://`), le site retombe sur un changement de page classique.
- Les animations sont coupées automatiquement si le visiteur a activé « réduire les animations » dans son système.

- Grands titres : une fleur (`--icon-pink`) de chaque côté, via `.title::before/::after` dans `css/layout.css` (taille : `width/height`).
- Boutons I AGREE / SEE MORE : au survol, ils grossissent simplement (`.btn-outline:hover` dans `css/components.css`).
- Logo et illustration : zoom seul au survol, sans rotation.
- Téléphone (≤ 640px) : menu sandwich généré par `js/header.js`, style dans le bloc « Téléphone » de `css/layout.css`. Il se ferme au clic sur un lien, en dehors, ou avec Échap.
- Icônes des titres : `assets/images/5.png` (Story), `6.png` (Mandatory asking), `2.png` (Refsheet). Le titre de l'accueil n'en a pas (classe `title--plain`). Classe `title--tight` = icônes proches du titre.

## Refsheets (visionneuse)
- La section Refsheet a deux onglets (Turn around / Alt outfits). Chaque onglet affiche un aperçu léger ; un clic ouvre la visionneuse plein écran (`js/viewer.js`, style dans `css/components.css`, section « Visionneuse »).
- Dans la visionneuse : molette / pincement / boutons + − pour zoomer, glisser pour se déplacer, double clic ou double tap pour zoomer, ← → pour passer à l'autre refsheet, Échap ou clic sur le fond pour fermer, bouton Download pour l'original PNG.
- Fichiers dans `assets/images/web/` : `refsheet-N-preview.webp` (1800 px, affichée dans la carte) et `refsheet-N-zoom.webp` (7000 px, chargée à l'ouverture). Les originaux `refsheet.png` et `refsheet2.png` ne servent qu'au téléchargement.
- Pour remplacer une refsheet : régénérer ses deux versions web (mêmes noms) et mettre à jour `data-w` / `data-h` (dimensions de la version zoom) et `data-size` dans `guideline.html`.
