# Dossier `Py_backend` & Scripts Python — `DemarrerMenu.tsx`

## 1. Submodule `py_backend`
Le sous-module Git **`py_backend/`** n'est **pas inclus** dans ce snapshot du dépôt GitHub `[AIONUI]` (il n'intervient pas directement dans `DemarrerMenu.tsx`, mais uniquement en aval via `public/scripts/menu.js` pour l'export Word sur `http://localhost:5000/api/word/export*`).

## 2. Scripts Python de maintenance du menu (à la racine de `[AIONUI]`)
Dans le dépôt `[AIONUI]`, plus de 40 scripts Python à la racine (ex. `add_e_revision_modes.py`, `add_e_data_analyst.py`, `add_e_cia_exam_part2.py`, `add_e_cia_exam_part3.py`, `add_e_syscohada_revise.py`, `add_leadsheet_e_revision.py`, `fix_methodo_variables.py`, `remove_*_tests_*_e_revision.py`, etc.) ont servi de **générateurs/patchers hors-ligne** sur le fichier `DemarrerMenu.tsx` pour ajouter, corriger ou supprimer des modes et tests comptables dans `MENU_DATA`.

Ils ne sont **pas exécutés au runtime** par l'application React/Node, mais servent uniquement à maintenir ou régénérer `MENU_DATA` si besoin.
