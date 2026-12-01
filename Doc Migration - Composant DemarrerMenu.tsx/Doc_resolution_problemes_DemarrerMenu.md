# DOSSIER DE RÉSOLUTION DE PROBLÈMES — `DemarrerMenu.tsx`

> **Sources compilées** : Ce document synthétise les enseignements critiques du dossier **`Doc menu demarrer/`** (`Architecture/PROBLEMES_ET_SOLUTIONS.md`, `Architecture/BONNES_PRATIQUES.md`, et les notes de `Documentation/` : `CHANGELOG_MODIFICATIONS.md`, `CORRECTION_VARIABLES_METHODO_28_MARS_2026.md`, `CORRECTION_E_REVISION_MODES_15_AVRIL_2026.md`, `CORRECTION_POSITION_DEMO_FEUILLE_COUVERTURE_05_MAI_2026.md`, `CORRECTION_STRUCTURE_E_SYSCOHADA_FINALE_10_AVRIL_2026.md`, `00_RENOMMAGE_METHODO_REVISION_27_MARS_2026.md`, `SUPPRESSION_*`).

---

## 1. Synthèse des Problèmes Historiques & Règles Établies

| # | Problème rencontré | Cause racine | Règle / Solution validée |
|---|--------------------|--------------|--------------------------|
| 1 | **Modes "Avancé" absents sur certaines étapes (ex. E-revision)** | `E-revision` utilisait un mode `demo` au lieu de `avance`, et certaines étapes de synthèse n'avaient que `normal`. | Dupliquer le mode existant (`demo` ou `normal`) pour dériver `methodo` et `guide-commandes`, puis vérifier la présence de `[Etape de mission]` dans chaque étape modifiée. |
| 2 | **Position erronée des variables de mode (`[Guide Methodo]`, `[Guide des commandes]`)** | Insertion après `[Nb de lignes]` qui brisait la structure attendue par les workflows n8n. | **Règle stricte** : toujours insérer les variables spécifiques (`[Variable 1]`, `[Router]`, `[Guide Methodo]`, `[Guide des commandes]`, `[Demo]`) **avant** `[Nb de lignes]`. |
| 3 | **Variables Methodo incorrectes (`[Guide Methodo]` vs `[Methodo audit]` / `[Methodo revision]`)** | Confusion entre les clés attendues par le routeur `claraApiService.ts` selon le logiciel (`E-audit pro` vs `E-revision`). | Aligner les libellés de variables avec `claraApiService.ts` (`[Methodo audit] : Activate`, `Methodo revision` / `Methodologie revision`, `Guide des commandes`). |
| 4 | **Position du mode `Demo` dans `Feuille de couverture`** | Le mode `Demo` était mal ordonné ou incluait une instruction de template parasite (`SUPPRESSION_INSTRUCTION_TEMPLATE_FEUILLE_COUVERTURE`). | Replacer `Demo` en tête/position cohérente et supprimer l'instruction template superflue. |
| 5 | **Structure `E-Syscohada révisé` et section `Template` (Bibliothèque)** | Arborescence initiale non conforme aux 9 templates de tables (`Cases 35–43` de `claraApiService.ts`). | Restructurer sous le logiciel dédié `E-Syscohada révisé` (Liasses fiscales) et la suite `Bibliothèque` → `Template` (`Template_table_*`). |
| 6 | **Tests obsolètes dans `E-revision` (`AA02-AA04`, `BB02-BB04`, `CC02-CC04`, `DD02-DD04`, `FE02-FE04`, `FF02-FF04`, `FQ02-FQ04`, `MM02-MM04`, `NN02-NN04`, `Analyse variations`)** | Doublons et anciens tests comptables non alignés avec le plan de contrôle final. | Nettoyés via les scripts `remove_*` documentés dans `Doc menu demarrer/Documentation/SUPPRESSION_*` (déjà appliqués dans `Composants/DemarrerMenu.tsx`). |
| 7 | **Formatage JSON / Puces incompatibles avec le chat** | Certains workflows attendent `- [Clé] = Valeur` mais pas sur les blocs JSON multi-lignes. | `formatCommandWithBullets()` préfixe uniquement les lignes commençant par `[` et laisse intactes les lignes JSON/libres. |
| 8 | **Conflit de fermeture prématurée sur le portail `SubMenuPortal`** | Cliquer sur un mode dans le portail déclenchait le `mousedown` outside du menu principal. | Conserver `data-submenu-portal` sur le portail + `e.stopPropagation()` sur `onMouseDown`. |
| 9 | **Taille & maintenabilité du fichier (~11 411 lignes)** | Duplication volontaire des commandes dans `MENU_DATA` pour éviter les erreurs de génération dynamique. | Conserver la structure explicite lors de l'intégration directe, ou externaliser `MENU_DATA` en JSON/module séparé dans un second temps après validation fonctionnelle. |

---

## 2. Vérifications Critiques avant Mise en Production dans `Aionui_client`

1. **Test de bout-en-bout Menu → Chat → `claraApiService.ts`** :
   - Tester 1 commande **E-audit pro** (`Case 1` / `Case 9 Document` / `Case 10 Database`),
   - Tester 1 test **E-revision** (`Case 45 Leadsheet` / `Case 46 Revue analytique` / `Case 49 Programme de travail`),
   - Tester 1 commande **E-Data analyst** (`Case 50 SENTINEL_DATA_ANALYST`),
   - Tester 1 commande **E-CIA exam** (`Cours CIA` vs `QCM CIA` → `Case 11` / `Case 12`),
   - Tester 1 template **Bibliothèque** (`Template_table_frap` → `Case 39 SENTINEL_TEMPLATE_TABLE`).
2. **Ne pas utiliser d'anciens snapshots** : vérifier que `DemarrerMenu.tsx` dans `Aionui_client` fait bien ~11 411 lignes et contient les 11 suites logicielles.
