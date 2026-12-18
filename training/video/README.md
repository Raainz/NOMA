# Vidéos de présentation

Deux versions de 15 secondes, 1280×720, avec musique et voix off, sans mélange des langues. Affichées sur l'accueil (section « Découvrir WikiRun »), sans lecture automatique. La version est choisie selon la langue du site (FR ou EN).

- `noma-wikirun-fr.mp4` : textes, voix et captures du site en français. Aperçu : `../img/promo-poster-fr.jpg`.
- `noma-wikirun-en.mp4` : textes, voix et captures du site en anglais. Aperçu : `../img/promo-poster-en.jpg`.
- Deux plans animés générés par IA (Higgsfield) à partir des photos de l'accueil ; textes, téléphone, transitions et montage ajoutés hors IA.
- Voix off : voix synthétiques ElevenLabs (modèle eleven_v4), une voix française énergique (Arthur - Energique) et une voix anglaise grave (Graham - Deep Commercial Narrator), sous licence commerciale de l'abonnement Starter. La musique baisse automatiquement sous la voix.
- Musique : morceau instrumental généré avec ElevenLabs Music (modèle eleven_music_v2_5, pop électronique rythmée à 120 BPM), sous licence commerciale de l'abonnement Starter.
- Pour les retirer : supprimer `promoVideo()` dans `app.js` (et son appel dans `viewHome`), puis ce dossier et les deux images d'aperçu.
