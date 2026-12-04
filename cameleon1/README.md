# Produit Caméléon : Musée 2046 (Nuit de l'Info 2026)

Défi Decathlon « Description Produit Caméléon (Smart description) ».
Une fiche produit qui change de mise en page, de discours et de fonctions selon l'article : des chaussettes de sport (produit du quotidien) ou un vélo gravel Van Rysel (équipement technique). Le tout est présenté comme une salle du sport d'un « Musée 2046 ».

## Liens
- **Page déployée : `À COMPLÉTER : https://<compte>.github.io/<depot>/`**
- **Code source : `À COMPLÉTER : https://github.com/<compte>/<depot>`**
- Démo vidéo (optionnelle) : `À COMPLÉTER ou supprimer cette ligne`

## Lancer le projet
Aucune installation. Le site est en HTML, CSS et JavaScript, sans serveur ni dépendance.
1. Télécharger ou cloner le dépôt.
2. Ouvrir `index.html` dans un navigateur (double-clic), ou aller sur la page déployée.
3. Les photos des produits viennent du site Decathlon : il faut une connexion Internet. Sans elle, un message « Photo produit non chargée » s'affiche à la place.

Pour régénérer `data.js` après une modification des JSON : `python build.py`.

## Fichiers
- `index.html` : salle du sport du musée (accueil, visite guidée)
- `produit.html` : fiche adaptative, choisie par `?p=chaussettes` ou `?p=velo`
- `app.js`, `style.css` : affichage, blocs de la fiche, accessibilité
- `engine.js`, `avis.js` : moteur de règles (niveau 4) et avis
- `data.js` : données des deux produits, générées par `build.py`
- `data/` : les deux JSON du défi
- `assets/` : logo et icône de l'équipe

## Niveaux visés
- **Niveau 1, interface à géométrie variable.** Chaussettes : achat dès la bannière, choix du lot de 3 paires, résistance, composition. Vélo : grande mise en scène, composants, montage par taille, pression selon le terrain, atelier. L'ordre des blocs change selon le produit.
- **Niveau 2, créativité et écosystème.** Guide des tailles avec choix de la taille conseillée en un clic, schéma interactif du vélo, accessoires selon le terrain, bloc « Faire durer » (entretien, garantie, Seconde Vie), thème musée.
- **Niveau 3, accessibilité.** Lien d'évitement, navigation au clavier, focus visible, titres et zones annoncées par `aria-live`, contrastes vérifiés (texte de 6,8 à 15,2 pour 4,5 requis). Modes : lecture épurée, synthèse vocale de la fiche, grand texte, contraste élevé, texte aéré. Les préférences d'affichage sont mémorisées sur l'appareil.
- **Niveau 4, personnalisation.** Moteur de règles local : l'objectif (débuter, confort, performance) et la fréquence de pratique changent les conseils, l'ordre des blocs et le tri des avis. Chaque conseil indique pourquoi il s'affiche. Un mode débutant / expert change le texte de la fiche.

## Commentaires sur la réalisation

### Choix techniques
- Site statique sans framework : il s'ouvre par double-clic et se déploie sur n'importe quel hébergement de fichiers.
- Une seule page produit (`produit.html`) pilotée par les données : ajouter un produit revient à ajouter un JSON et ses textes, pas une nouvelle page.
- `build.py` transforme les JSON bruts du défi en `data.js` pour que les prix, tailles, stocks, couleurs et notes viennent bien des fichiers fournis.
- Charte graphique tirée du logo de l'équipe (vert profond, turquoise, or pâle).

### Usage de l'IA
- **Dans le produit :** pas d'appel à un LLM. Le niveau 4 est un moteur de règles local (`engine.js`), choisi pour fonctionner hors ligne et sans clé d'API, avec des conseils explicables.
- **Dans le développement :** `À COMPLÉTER par l'équipe : outils d'IA utilisés (par exemple Claude, ChatGPT, Gemini) et pour quoi faire.`

### Difficultés rencontrées
- Les JSON ne contiennent pas le texte des avis, seulement la note et le nombre. Le tri des avis s'applique donc à huit exemples fictifs, signalés comme tels sur la page.
- Les JSON ne donnent ni la géométrie complète du vélo ni la disponibilité en atelier. L'atelier est une simulation, signalée sur la page.
- Les préférences d'accessibilité étaient mémorisées sous des noms génériques. En ouvrant le site depuis un fichier local, d'anciennes valeurs d'un autre projet pouvaient activer le contraste élevé. Les clés sont maintenant préfixées par `cameleon2046.`.

## Origine des informations
- JSON, via `build.py` : noms, prix, tailles, stocks, couleurs, photos, bénéfices, note et nombre d'avis.
- JSON, recopié dans `app.js` : guide des tailles, montage par taille, pressions, accessoires référencés, garantie du vélo.
- Rédigé par l'équipe : textes débutant / expert / épuré, conseils de terrain, suggestions pour les chaussettes.
- Fictif et signalé : exemples d'avis, panier, scénario du musée, idées Seconde Vie.

## Limites
- Pas de géométrie détaillée ni de disponibilité atelier dans les JSON.
- Niveau 4 : moteur de règles local, sans LLM.
- Accessibilité : lecteur d'écran à tester.
- Thème musée : à rapprocher du thème national de l'édition, à confirmer par l'équipe.
