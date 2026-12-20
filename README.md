# Site vitrine BOZO KABOU

Site statique (HTML, CSS, JavaScript + Three.js pour la scène 3D). Aucune installation, aucun serveur : il suffit de l'héberger.

## Structure
- `index.html` : contenu de la page
- `css/style.css` : mise en page responsive (320 px → 4K)
- `js/scene.js` : scène 3D (qualité adaptative selon l'appareil)
- `js/main.js` : menu mobile
- `assets/vendor/three.min.js` : Three.js r128 (hébergé localement)
- `favicon.svg`, `.nojekyll`

## Mettre en ligne sur GitHub Pages
1. Créer un dépôt GitHub (ex. `bozo-kabou`) et y envoyer tous ces fichiers à la racine.
2. Dépôt > Settings > Pages > Source : « Deploy from a branch », branche `main`, dossier `/ (root)`.
3. Le site sera disponible sur `https://<utilisateur>.github.io/bozo-kabou/` après une minute.

Autres hébergeurs compatibles : Netlify, Cloudflare Pages, Vercel (glisser le dossier).

## Modifier
- Textes : `index.html`. Couleurs : variables en haut de `css/style.css`.
- Remplacer le logo : éditer le `<symbol id="lg">` dans `index.html` et `favicon.svg`.
