# bg-memory

Projet React Native du jeu **Memory Voyage**, hors ligne pour enfant et pensé pour les trajets en voiture.

## Fonctionnalités

- Trois niveaux : Facile, Moyen et Difficile
- De grandes cartes tactiles avec des emoji
- Compteur de paires et de coups
- Écran de victoire avec score et bouton pour rejouer
- Fonctionne sans connexion Internet

## Lancer le projet

```sh
npm install
npm start
```

Pour lancer sur Android avec un appareil ou émulateur connecté :

```sh
npm run android
```

## Vérifications

```sh
npm test
npm run lint
npm run typecheck
```

## Construire l’APK Android

```sh
cd android
./gradlew assembleRelease -PreactNativeArchitectures=arm64-v8a
```

L’APK release est généré dans `android/app/build/outputs/apk/release/`. Il embarque le bundle JavaScript et fonctionne sans serveur Metro.

Sur cette branche, l’APK compilé est aussi disponible dans `apk/Memory-Voyage.apk`.
