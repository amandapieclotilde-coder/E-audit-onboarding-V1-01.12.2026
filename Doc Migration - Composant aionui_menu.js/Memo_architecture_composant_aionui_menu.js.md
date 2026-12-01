# MÉMO D'ARCHITECTURE & GUIDE DE MIGRATION — COMPOSANT `aionui_menu.js`

> **Nom du composant** : `aionui_menu.js` (`AIONUIContextMenuManager`)  
> **Source** : Dépôt `[AIONUI]` (`public/scripts/aionui_menu.js` — 931 lignes, adapté de Claraverse `menu.js` V9.3)  
> **Cible prévue** : Projet `Aionui_client` (`G:\Aionui_client`)  
> **Lien avec `ClaraApiservice.tsx`** : Le menu contextuel `aionui_menu.js` (et son grand frère `menu.js`) s'attache dynamiquement sur toutes les tables HTML/Markdown générées dans le chat par `claraApiService.ts` (programmes de travail, cartographies, feuilles de couverture, FRAP, tables `[Modélisation design]`).  
> **Date** : 01 Décembre 2026

---

## 1. Description & Rôle Central du Composant

**`aionui_menu.js`** est le gestionnaire de **menu contextuel au clic droit (`contextmenu`)** affiché par-dessus les tableaux générés dans l'interface de chat AIONUI.

### Rôle fonctionnel
1. **Détection des tables du chat (Shadow DOM + DOM standard)** : identifie les balises `<table>` situées dans la zone de chat (`.markdown-shadow-body`, `.message-item`, `[data-message-id]`, `.prose`, `.markdown-body`, `[class*="chat"]`).
2. **Interception du clic droit (`contextmenu`)** : bloque le menu contextuel natif (`e.preventDefault()`) lorsqu'un utilisateur fait un clic droit sur une table du chat et ouvre le panneau flottant `#aionui-context-menu` à la position du curseur.
3. **Sélection active de cellule & raccourcis clavier** : met en surbrillance la cellule cliquée (`.aionui-active-cell`), mémorise ses coordonnées `{ row, col }`, et active les raccourcis clavier (`Ctrl+E`, `Ctrl+Shift+↓`, `Ctrl+Shift+→`, `Ctrl+C`, `Ctrl+Shift+P`, `Escape`).
4. **Opérations d'édition & export en direct sur les tables** :
   - **Cell Editing** : activation/désactivation de `contentEditable` sur les cellules `<td>`
   - **Rows** : insertion, duplication, suppression, nettoyage, et collage depuis Excel (`navigator.clipboard.readText()` + split `\t`)
   - **Columns** : insertion à droite, duplication, nettoyage, suppression
   - **Tables** : copie HTML en presse-papiers, collage, insertion sous la table, suppression
   - **Export** : export CSV (`Blob` téléchargeable), copie HTML (et emplacement pour export Excel)
5. **Observation dynamique (`MutationObserver`)** : détecte en continu les nouveaux tableaux injectés en streaming ou après réponse asynchrone de `claraApiService.ts` / n8n.

---

## 2. Langage, Librairies & Conventions Stylistiques

| Aspect | Détail technique |
|--------|------------------|
| **Langage** | **JavaScript ES6+ Vanilla** encapsulé dans une **IIFE** (`(function () { "use strict"; ... })()`), sans bundler ni dépendance npm directe dans `aionui_menu.js`. |
| **APIs Navigateur** | `document.addEventListener('contextmenu' / 'click' / 'keydown')`, `MutationObserver`, `ShadowRoot` (`element.parentNode instanceof ShadowRoot` → `.host`), `contentEditable`, `navigator.clipboard`, `Blob` / `URL.createObjectURL`. |
| **Design System / CSS** | **Variables CSS Arco Design / AIONUI** : `var(--color-bg-1)`, `var(--color-bg-2)`, `var(--color-border-2)`, `var(--color-primary-6)`, `var(--color-primary-light-1)`, `var(--color-fill-1..3)`, `var(--color-text-1..3)`, `var(--bg-3)`. |
| **Exposition Globale** | `window.aionui_menu = contextMenuManager;` (permet le contrôle/diagnostic depuis DevTools ou depuis React). |
| **Écosystème étendu (`menu.js` V9.3)** | Le script frère `public/scripts/menu.js` (318 Ko) ajoute en plus : intégration `window.claraverseSyncAPI` / `window.claraverseProcessor`, appel webhook n8n `executeModelisationN8n()` (`https://barow52161.app.n8n.cloud/webhook/htlm_processor`), export Excel (`XLSX`), export Word vers `py_backend` (`http://localhost:5000/api/word/export*` avec fallback `JSZip`). |

---

## 3. Contenu du Dossier `Doc Migration - Composant aionui_menu.js`

```text
Doc Migration - Composant aionui_menu.js/
├── Composants/
│   ├── aionui_menu.js                  # Composant principal (931 lignes, clic droit Shadow DOM + AIONUI vars)
│   ├── menu.js                         # Top 1 lié : version complète Claraverse V9.3 (n8n, Word, Excel, SyncAPI)
│   ├── aionui_menu_alternative.js      # Top 2 lié : fallback Ctrl+Click + bouton flottant "🗃️ Table Menu"
│   ├── conso.js                        # Top 3 lié : consolidation tables chat & persistance localStorage
│   ├── aionui_rightclick_test.js       # Utilitaire de test clic droit & table rouge de diagnostic
│   └── aionui_diagnostic.js            # Script d'audit DOM / chargement des scripts aionui_*
├── Public/
│   └── scripts/                        # Copie complète des scripts runtime de public/scripts/
│       ├── aionui_menu.js
│       ├── aionui_menu_alternative.js
│       ├── menu.js
│       ├── conso.js
│       ├── aionui_flowise.js
│       ├── aionui_rightclick_test.js
│       └── aionui_diagnostic.js
├── Py_backend/
│   └── README_PY_BACKEND.md            # Absence du submodule py_backend & routes :5000 attendues par menu.js
├── Memo_architecture_composant_aionui_menu.js.md  # Le présent mémo exhaustif
└── Doc_resolution_problemes_aionui_menu.md        # Synthèse critique de Doc_menu_contextuel/ & Migration AIONUI/
```

---

## 4. Architecture Détaillée & Fonctionnement dans `[AIONUI]`

### 4.1. Cycle d'initialisation
1. Le script est chargé dans `index.html` (`<script src="/scripts/menu.js" defer></script>` ou `/scripts/aionui_menu.js`).
2. Après `DOMContentLoaded` (+ `setTimeout(..., 1000)` pour laisser React monter le DOM), `contextMenuManager.init()` exécute :
   - `createMenuElement()` : injecte `#aionui-context-menu` (`z-index: 15000`, `position: fixed`) dans `document.body` avec 5 sections accordéon (*Cell Editing*, *Rows*, *Columns*, *Tables*, *Export*).
   - `attachEventListeners()` : écoute `contextmenu`, `click`, `keydown` sur `document`.
   - `observeNewTables()` : `MutationObserver` sur `document.body` (`{ childList: true, subtree: true }`).
   - `processExistingTables()` : recense les tables déjà montées.

### 4.2. Traversée Shadow DOM (`isTableInChat(table)`)
Dans l'architecture Electron/Arco d'AIONUI, les messages Markdown étaient encapsulés dans `<div class="markdown-shadow-body">` à l'intérieur d'un `#shadow-root (open)`.
- Un appel standard `table.closest('.message-item')` **échoue** à la frontière du Shadow DOM.
- `aionui_menu.js` remonte manuellement la chaîne DOM :
  ```js
  if (element.parentElement) {
    element = element.parentElement;
  } else if (element.parentNode instanceof ShadowRoot) {
    element = element.parentNode.host; // Traverse la frontière Shadow DOM
  }
  ```
- Si aucun ancêtre Shadow DOM n'est trouvé, un fallback vérifie `table.closest(...)` avec `.prose`, `.markdown-body`, `[class*="chat"]`, `[class*="message"]`, `[class*="conversation"]` — ce qui rend `aionui_menu.js` **compatible aussi bien avec l'architecture React web `.prose` actuelle qu'avec l'ancien Shadow DOM Electron**.

### 4.3. Articulation avec `ClaraApiservice.tsx` (`claraApiService.ts`) & `conso.js` / `menu.js`
1. **`ClaraApiservice.tsx` → DOM** :
   - `claraApiService.ts` / `n8nService.ts` convertit les JSON n8n en tableaux Markdown GFM ou en `<table class="eaudit-design-table" data-design-table="true">` (Case 51 *Modélisation design* avec `colspan`/`rowspan`).
   - Le front-end rend ces messages dans un conteneur `.prose` (ou `.markdown-shadow-body`).
2. **DOM → `aionui_menu.js` / `menu.js` / `conso.js`** :
   - Dès que la table apparaît dans le DOM, `aionui_menu.js` permet le clic droit et l'édition/export immédiat.
   - `conso.js` assure la consolidation et la sauvegarde locale dans `localStorage` (`claraverse_tables_data`).
   - `menu.js` (V9.3) ajoute en plus les actions métier avancées : *Modélisation table n8n*, *Import/Export Templates Word/Excel* (via `XLSX`, `JSZip`, ou `py_backend` sur `:5000`).

---

## 5. Comparatif Critique : `aionui_menu.js` vs `menu.js` vs `TableContextMenu.tsx`

Pour choisir la bonne stratégie lors de l'intégration dans `Aionui_client` (`G:\Aionui_client`) :

| Critère | `aionui_menu.js` (V1.0) | `menu.js` (V9.3 Claraverse) | Composant React `TableContextMenu.tsx` |
|---------|-------------------------|-----------------------------|-----------------------------------------|
| **Détection Shadow DOM** | ✅ Oui (`ShadowRoot.host`) | ❌ Non (`closest('.prose')` / `min-w-full`) | ✅ Oui si traversée ajoutée |
| **Variables CSS AIONUI (`--color-*`)** | ✅ Oui (natif Arco/AIONUI) | ⚠️ Hardcodé Tailwind / `#800020` | ✅ Oui |
| **Chargement sous `electron-vite` dev** | ⚠️ 404 si servi depuis `public/` non configuré | ⚠️ 404 si servi depuis `public/` non configuré | ✅ Bundle Vite garanti (0 erreur 404) |
| **Actions métier E-audit (n8n, Word, Excel, SyncAPI)** | ❌ Basique (CSV, HTML, éditions simples) | ✅ Complet (n8n `htlm_processor`, Word `:5000`, Excel `XLSX`, SyncAPI) | ⚠️ À porter si absent |
| **Persistance SQLite / API après édition** | ❌ Ne persiste pas en BDD (DOM volatile au re-render React) | ⚠️ Via `claraverseSyncAPI` + `conso.js` `localStorage` | ✅ Via `useTablePersistence` / IPC / API |

---

## 6. Erreurs Critiques à Éviter lors de l'Intégration dans `Aionui_client`

1. **Charger `aionui_menu.js` et `menu.js` simultanément sans arbitrage** : les deux scripts interceptent l'événement `contextmenu` sur `document` et manipulent les cellules `<td>` (`contentEditable`, styles inline). Si les deux sont chargés en même temps, deux menus ou conflits d'événements apparaissent. Il faut soit **unifier** (porter le traverser Shadow DOM + variables `--color-*` dans `menu.js` ou porter les actions métier E-audit dans `aionui_menu.js`), soit en désactiver un.
2. **Ignorer le problème de scripts 404 en dev (`electron-vite`)** : si `Aionui_client` tourne sous `electron-vite`, `<script src="/scripts/aionui_menu.js">` peut renvoyer `404` en dev. Solutions : configurer `publicDir` / copier dans le renderer, ou encapsuler/importer la logique depuis un composant React (`TableContextMenu.tsx`).
3. **Oublier la traversée `ShadowRoot.host` ou les sélecteurs `.prose`** : vérifier d'abord dans `Aionui_client` si le rendu Markdown utilise un `#shadow-root` (`.markdown-shadow-body`) ou un DOM plat (`.prose`). Dans `aionui_menu.js`, `attachEventListeners()` utilise `e.target.closest("table")`. **Piège subtil** : lorsque l'événement `contextmenu` est écouté sur `document` en phase de bubbling (sans `true` capture) et traverse un Shadow DOM *open*, `e.target` côté `document` est **retargeting** sur le *host* (`<div class="markdown-shadow-body">`) et **non** sur le `<td>`/`<table>` interne ! Pour capter le vrai `<table>` à l'intérieur d'un Shadow DOM, il faut utiliser **`e.composedPath()`** (ex. `e.composedPath().find(el => el.tagName === 'TABLE')`) ou attacher le listener directement sur `host.shadowRoot` !
4. **Ne pas persister les éditions DOM lors d'un re-render React** : modifier `cell.textContent` ou ajouter un `<tr>` directement dans le DOM peut être écrasé dès que React re-rend le composant `MarkdownMessage`. Il faut coupler les modifications avec `conso.js` (`claraverseSyncAPI`) ou une synchronisation API/BDD (`data-message-id` / `useTablePersistence`).
5. **Conflit avec les tables `[Modélisation design]` (`colspan` / `rowspan` de `claraApiService.ts` Case 51)** : les fonctions `insertColumnRight()` et `deleteSelectedColumn()` supposent un nombre uniforme de cellules par `<tr>`. Sur une table à en-têtes fusionnés (`colspan > 1`, `rowspan > 1`), insérer ou supprimer une colonne naïvement décale la grille visuelle. Il faut vérifier `thead` et ajuster le `colspan` ou restreindre l'opération au `tbody`.
6. **Appeler `window.alert()` dans une iframe (AI Studio / WebUI)** : ligne 829 (`showAlert(message) { alert(message); }`) — dans un environnement iframe sandboxé, `alert()` peut être bloqué silencieusement. Remplacer `showAlert` par `showQuickNotification` (toast non bloquant).
7. **Laisser deux variables CSS différentes non définies** : `aionui_menu.js` mélange `var(--color-bg-1)` (Arco Design) et `var(--bg-3)` (lignes 512, 564, 731). Si `Aionui_client` utilise Tailwind pur sans Arco Design, il faut fournir des valeurs fallback (`var(--color-bg-1, #ffffff)`) comme dans `aionui_menu_alternative.js`.
