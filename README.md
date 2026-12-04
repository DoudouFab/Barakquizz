# ApéroQuiz — Quiz multijoueur belge en direct autour de la table

Un jeu de quiz multijoueur en temps réel façon **Kahoot**, conçu pour animer vos soirées autour de la table : culture belge, phrases de beauf et baraki, culture générale mondiale, apéro & friterie, faits insolites, cinéma/BD et sport.

## Fonctionnalités

- **+32 000 questions en mémoire** (plus de **3 600 questions dans chacune des 8 catégories**) et **zéro répétition sur les 3 000 dernières questions jouées**.
- **Écran principal en plein écran** : dès le lancement de la partie, l'écran animateur passe en mode plein écran sans distractions.
- **Révélation automatique & scores personnels** : dès que tout le monde a répondu (ou à la fin du timer), toute la table voit la bonne réponse et la répartition des votes. Par défaut, **chaque joueur ne voit que ses propres points** sur son téléphone jusqu'au podium final.
- **Mix de catégories & lecture aléatoire** : combinez librement les 8 paquets (ordre des questions et des 4 réponses mélangés à chaque partie) :
  - **Beauf & Baraki** (belgicismes, répliques crues de comptoir, dictons, septante/nonante)
  - **Culture G & Pièges** (capitales, sciences, pièges logiques, eurozone)
  - **Apéro & Friterie** (bières trappistes, friterie belge, sauces, spécialités régionales)
  - **Insolite & WTF** (vrais records belges & mondiaux vs légendes urbaines)
  - **Ciné, Séries & Tubes** (Dikkenek, Brel, Stromae, BD belges et classiques)
  - **Sport & Jeux** (Diables Rouges, Eddy Merckx, clubs belges, jeux de société)
  - **Belgique, Histoire & Géo** (provinces, communes, codes postaux, grandes dates)
  - **Répliques Cultes** (Dikkenek, Kaamelott, OSS 117, La Cité de la peur, Les Bronzés, Astérix et classiques)
  - **Questions privées de la table** : ajoutez vos propres *inside jokes* avant de lancer la partie.
- **Temps réel par WebSocket** : QR Code + code à 4 chiffres, sans téléchargement ni compte à créer.
- **Effets sonores intégrés** (Web Audio API) et podium final avec confettis.

## Installation et lancement en local

```bash
npm install
npm run dev
```

L'application démarre sur `http://localhost:3000`.

## Build et mise en production

```bash
npm run build
npm start
```

> **Note d'hébergement** : Comme le jeu repose sur un serveur Node.js + WebSockets pour synchroniser les joueurs en direct et conserver la base de questions en mémoire, il doit être hébergé sur un service Node.js (ex. **Render**, **Railway**, **Fly.io**, ou un VPS) plutôt que sur un hébergement statique comme GitHub Pages.

### Déploiement rapide depuis GitHub (Render / Railway / Fly.io)

1. Poussez ce dépôt sur votre compte GitHub.
2. Connectez le dépôt sur Render ou Railway (Web Service Node.js).
3. Commande de build : `npm install && npm run build`
4. Commande de démarrage : `npm start` (le serveur écoute automatiquement `process.env.PORT`).
