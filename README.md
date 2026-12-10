# laref

Un jeu d’observation Labz. Explore une scène, touche un détail puis retrouve le film, la série ou le jeu qu’il évoque.

## Jouer localement

Depuis la racine du dépôt, lance `python3 -m http.server 8000 --directory docs`, puis ouvre `http://localhost:8000`.

## GitHub Pages

Dans Settings → Pages, choisis **Deploy from a branch**, puis **main /docs**. Le jeu est statique : pas d’installation, de clé API ni de serveur applicatif. La progression est sauvegardée dans le navigateur, sur l’adresse du jeu. Les illustrations et le code des réponses sont publics dans ce dépôt.

## Vérifier les tableaux

- `node tests/verify.mjs` contrôle les coordonnées, le catalogue, les réponses et la sauvegarde.
- Lance `python3 -m http.server 8147` depuis la racine, puis ouvre `http://localhost:8147/tests/hotspots.html` dans un navigateur. Le test vérifie chaque zone à 320, 390 et 1 100 px, avec et sans zoom sur mobile. Les touchers y sont simulés, pas testés sur un iPhone physique.
- `tests/touch.mjs` permet aussi une recette Playwright avec Chromium installé et le jeu servi (par défaut : `http://localhost:8147/docs/`).
