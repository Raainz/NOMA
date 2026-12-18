# Vidéo de présentation

`noma-wikirun.mp4` : 15 secondes, 1280×720, avec musique. Affichée sur l'accueil (section « Découvrir WikiRun »), sans lecture automatique.

- Deux plans animés générés par IA (Higgsfield) à partir des photos de l'accueil ; textes, téléphone, transitions et montage ajoutés hors IA.
- Voix off : deux voix synthétiques (modèle Kokoro, licence Apache 2.0, génération locale) : une voix française (« Courir avec intention », « Un guide clair… ») et une voix anglaise (« Available in French and English », « WikiRun. The runner's guide. »). La musique baisse automatiquement sous les voix.
- Musique : morceau synthétisé pour l'occasion (ambiance légère et rythmée, piano électrique et cloches), original et libre de droits.
- Poster : `../img/promo-poster.jpg`.
- Pour la retirer : supprimer `promoVideo()` dans `app.js` (et son appel dans `viewHome`), puis ce dossier et le poster.
