# APK Android — bg-memory

`Memory-Voyage.apk` est l’APK release du projet bg-memory, compilé pour Android arm64. Il embarque le bundle JavaScript et fonctionne sans Metro ni connexion Internet.

## Installer sur un téléphone Android

1. Transférer `Memory-Voyage.apk` sur le téléphone.
2. Ouvrir le fichier depuis le gestionnaire de fichiers Android.
3. Autoriser l’installation depuis cette source si Android le demande.
4. Installer puis ouvrir **Memory Voyage**.

Si l’ancienne version est déjà installée et refuse la mise à jour, la désinstaller puis installer ce nouveau APK.

## Empreinte SHA-256

```text
a35afdc2352eeb486ae84efb7bd00637af5c671e84526dcecb7a04e44638959d
```

Le workflow GitHub Actions `.github/workflows/build-apk.yml` reconstruit l’APK release et vérifie que le bundle JavaScript est embarqué.
