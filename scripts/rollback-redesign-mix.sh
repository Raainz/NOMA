#!/usr/bin/env bash
# Retour arrière de la refonte « Mix » (v1.1) : remet l'application, le site d'entraînement,
# les dépendances et la documentation dans l'état du commit 8ba20c0 (dernier commit avant la refonte).
# Voir docs/REDESIGN_MIX.md, section « Retour arrière ».
#
# Utilisation :
#   scripts/rollback-redesign-mix.sh            # affiche ce qui serait restauré, sans rien modifier
#   scripts/rollback-redesign-mix.sh --apply    # restaure les fichiers, puis npm install, tsc et jest
#
# Le script ne crée aucun commit : vérifiez avec `git status` et `git diff --cached`, puis commitez.
set -euo pipefail
cd "$(dirname "$0")/.."

BASE=8ba20c08955c008b8d2656bc9c813ad7adf12c83

# Fichiers modifiés par la refonte, restaurés dans leur version d'avant.
RESTORE=(
  app.json
  package.json
  package-lock.json
  app/App.tsx
  app/analytics/personalRecords.ts
  app/i18n/fr.ts
  app/theme/tokens.ts
  app/components/ActivityRow.tsx
  app/components/Blocks.tsx
  app/components/Charts.tsx
  app/components/Icons.tsx
  app/components/Insights.tsx
  app/components/RouteMap.native.tsx
  app/components/RouteMap.tsx
  app/components/StartPointMap.native.tsx
  app/components/StartPointMap.tsx
  app/components/SyncBadge.tsx
  app/components/System.tsx
  app/components/UIComponents.tsx
  app/screens/ActivityDetailsScreen.tsx
  app/screens/ActivityHistoryScreen.tsx
  app/screens/ActivitySummaryScreen.tsx
  app/screens/AuthScreen.tsx
  app/screens/ExplorerScreen.tsx
  app/screens/HomeScreen.tsx
  app/screens/LiveTrackingScreen.tsx
  app/screens/OnboardingScreen.tsx
  app/screens/PerformanceScreen.tsx
  app/screens/PlanEditScreen.tsx
  app/screens/PlanScreen.tsx
  app/screens/ProfileScreen.tsx
  app/screens/RacesScreen.tsx
  app/screens/RecordsScreen.tsx
  app/screens/SegmentsScreen.tsx
  README.md
  IMPLEMENTATION_NOTES.md
  PROJECT_SUMMARY.md
  DELIVERY_SUMMARY.md
  QUICKSTART.md
  TESTING.md
  ANALYTICS.md
  FILE_INDEX.md
  backend_dev.txt
  guide_de_marque_design_ui_ux.txt
  NOMA_UI_UX_Design_System_et_Prompt_Implementation.docx
  docs/MVP_SOCIAL_SPEC.md
  docs/P4_ADVANCED_INSIGHTS_SPEC.md
  training/styles.css
  training/app.js
  training/index.html
  training/README.md
  training/promo/record.js
)

# Fichiers créés par la refonte, supprimés. docs/REDESIGN_MIX.md et ce script sont conservés
# pour garder la trace de la refonte et de son retrait.
REMOVE=(
  app/components/TabBar.tsx
  app/components/TopoHero.tsx
)

if ! git cat-file -e "${BASE}^{commit}" 2>/dev/null; then
  echo "Commit de base ${BASE} introuvable : lancez d'abord « git fetch origin main »." >&2
  exit 1
fi

echo "Base : $(git log -1 --format='%h %ad %s' --date=short "$BASE")"
echo
echo "Changements par rapport à la base sur ces fichiers (y compris ceux faits après la refonte) :"
git diff --stat "$BASE" -- "${RESTORE[@]}" "${REMOVE[@]}" | cat

if [[ "${1:-}" != "--apply" ]]; then
  echo
  echo "Aperçu seulement. Relancez avec --apply pour restaurer."
  echo "Attention : toute modification faite après la refonte sur ces fichiers sera aussi annulée."
  exit 0
fi

if ! git diff --quiet || ! git diff --cached --quiet; then
  echo "Des modifications non commitées existent : commitez-les ou mettez-les de côté (git stash) avant le retour arrière." >&2
  exit 1
fi

git checkout "$BASE" -- "${RESTORE[@]}"
for f in "${REMOVE[@]}"; do
  if [[ -e "$f" ]]; then git rm -q "$f"; fi
done

echo
echo "Fichiers restaurés. Réinstallation des dépendances (retour de Manrope, retrait de JetBrains Mono)..."
npm install
echo
echo "Vérifications :"
# La version d'avant la refonte comportait déjà une erreur TypeScript connue
# (RacesScreen.tsx : NOMA_COLORS.border n'existait pas) : elle est signalée sans arrêter le script.
npx tsc --noEmit -p . || echo "tsc : erreur(s) ci-dessus (l'erreur RacesScreen / NOMA_COLORS.border existait avant la refonte)."
npx jest
echo
echo "Retour arrière terminé. Vérifiez « git status », puis commitez, par exemple :"
echo "  git commit -m \"Retour arrière de la refonte Mix (retour à 8ba20c0)\""
