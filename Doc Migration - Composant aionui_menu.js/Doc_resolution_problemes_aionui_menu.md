# DOSSIER DE RÉSOLUTION DE PROBLÈMES — `aionui_menu.js` (Menu Contextuel des Tables)

> **Sources compilées** : Synthèse exhaustive des 34 documents de résolution présents dans `[AIONUI]` :
> - Dossier **`Doc_menu_contextuel/`** (13 mémos : `PROBLEMES_ET_SOLUTIONS.md`, `PROBLEMES_SOLUTIONS_EXHAUSTIF.md`, `SHADOW_DOM_FIX.md`, `ARCHITECTURE_COMPLETE.md`, `PERSISTANCE.md`, `RESOLUTION_PERSISTANCE.md`, etc.)
> - Dossier **`Migration AIONUI/`** (21 mémos : `SOLUTION_FINALE_REACT.md`, `RIGHT_CLICK_FIX_COMPLETE.md`, `ELECTRON_CONTEXT_MENU_FIX.md`, `SHADOW_DOM_FIX.md`, `ALTERNATIVE_MENU_SOLUTION.md`, `RIGHT_CLICK_DIAGNOSTIC_GUIDE.md`, etc.)

---

## 1. Synthèse Chronologique des Problèmes Résolus

| # | Problème | Symptôme | Cause racine | Solution validée |
|---|----------|----------|--------------|------------------|
| 1 | **Clic droit totalement bloqué dans Electron** | Ni le menu Windows ni le menu personnalisé ne s'affichent | `webPreferences` incomplet et absence d'écouteur `webContents.on('context-menu')` dans le Main Process (`src/index.ts`). | Activer `contextIsolation: true`, `nodeIntegration: false` et ajouter `mainWindow.webContents.on('context-menu', ...)` (`RIGHT_CLICK_FIX_COMPLETE.md`). |
| 2 | **Scripts `public/scripts/aionui_menu.js` en 404 sous `electron-vite`** | `GET http://localhost:5173/scripts/aionui_menu.js 404 (Not Found)` | `electron-vite` ne sert pas `public/` de la même manière en mode dev Electron qu'un serveur Vite/Express classique. | Soit charger en composant React natif (`TableContextMenu.tsx`), soit servir explicitement `public/` (en Express web actuel, `/scripts/aionui_menu.js` est bien servi en 200). |
| 3 | **Shadow DOM bloque `closest()` et `querySelectorAll('table')`** | Aucune table détectée (`[]`), `data-message-id` introuvable (`null`) | Les tables sont rendues dans `#shadow-root (open)` sous `.markdown-shadow-body`. `Element.closest()` s'arrête à la frontière du Shadow Root. | Traversée manuelle via `element.parentNode instanceof ShadowRoot ? element.parentNode.host : element.parentElement` et parcours récursif des `shadowRoot`. |
| 4 | **Event retargeting sur Shadow DOM au clic droit** | `e.target.closest('table')` renvoie `null` quand l'utilisateur clique dans un Shadow Root | Les événements DOM qui traversent une frontière Shadow DOM voient `e.target` réécrit vers l'élément hôte à l'extérieur. | Utiliser **`e.composedPath()`** pour récupérer le vrai `<td>`/`<table>` sous le curseur, ou attacher le listener `contextmenu` en phase de capture (`true`) directement sur `host.shadowRoot`. |
| 5 | **Événements `Ctrl+Click` interceptés par d'autres handlers** | Aucun déclenchement lors de l'approche alternative Ctrl+Click | Propagation stoppée avant d'atteindre le listener ou structure DOM imbriquée. | Revenir à `contextmenu` en phase de capture (`document.addEventListener('contextmenu', handler, true)`) + fallback bouton flottant (`aionui_menu_alternative.js`). |
| 6 | **Nouvelles tables non reconnues après réponse IA/n8n** | Le menu fonctionne sur les anciens messages, mais pas sur la réponse qui vient d'arriver | Listeners attachés uniquement au chargement initial du DOM. | Utiliser un `MutationObserver` sur `document.body` (`{ childList: true, subtree: true }`) avec debounce (100ms) pour éviter les boucles de performance. |
| 7 | **Modifications de table perdues au rechargement / re-render** | Les lignes ajoutées ou cellules éditées disparaissent après F5 ou changement de chat | `aionui_menu.js` modifie le DOM en mémoire sans sauvegarder en BDD ni dans `localStorage`. | Placer `data-message-id` à l'extérieur du Shadow DOM sur `.message-item` (`MessageList.tsx`), traverser le Shadow DOM pour retrouver l'ID, et synchroniser via `useTablePersistence` / `conso.js` (`localStorage` / API). |
| 8 | **Styles CSS globaux inactifs à l'intérieur du Shadow DOM** | La classe `.aionui-active-cell` injectée dans `<head>` ne colore pas les cellules dans le Shadow DOM | Le Shadow DOM encapsule et isole les feuilles de style du document parent. | Injecter les styles directement dans chaque `shadowRoot` ou appliquer des styles inline, ou utiliser un rendu DOM sans Shadow DOM (`.prose`). |

---

## 2. Points de Vigilance Spécifiques lors de la Migration vers `Aionui_client`

### A. Vérifier l'architecture DOM cible d'`Aionui_client`
Avant d'intégrer `aionui_menu.js` dans `G:\Aionui_client` :
1. **Shadow DOM ou DOM standard ?**
   - Si `Aionui_client` utilise `#shadow-root` (`.markdown-shadow-body`) : corriger `attachEventListeners()` de `aionui_menu.js` pour inspecter **`e.composedPath()`** au lieu du seul `e.target.closest('table')`, et injecter `.aionui-active-cell` dans le `shadowRoot` concerné.
   - Si `Aionui_client` utilise un rendu React plat (`.prose` avec `ReactMarkdown` + `rehype-raw`, comme le client web reconstruit) : `e.target.closest('table')` fonctionne directement, mais il faut ajouter des **valeurs fallback CSS** aux variables Arco Design (`var(--color-bg-1, #ffffff)`, `var(--color-primary-6, #7c1d12)`, etc.).

### B. Articulation avec les tables générées par `ClaraApiservice.tsx` (`claraApiService.ts`)
- `claraApiService.ts` produit désormais des tables HTML multi-niveaux (`<table class="eaudit-design-table" data-design-table="true">` pour le **Case 51 Modélisation design**) comportant des attributs `colspan` et `rowspan` dans `<thead>`.
- **Correctif recommandé lors de l'intégration** : dans `insertColumnRight()`, `deleteSelectedColumn()` et `pasteFromExcel()`, tenir compte des en-têtes multi-lignes (`thead tr`) et des cellules fusionnées (`colspan`/`rowspan`) afin de ne pas décaler les colonnes.

### C. Remplacer `alert()` pour compatibilité Web / iFrame
- Ligne 829 de `aionui_menu.js` : `showAlert(message) { alert(message); }`.
- Dans une WebUI embarquée en iframe (ou certains navigateurs stricts), `window.alert` et `window.confirm` (lignes 533, 596) peuvent être bloqués. Utiliser un toast/modal non bloquant (`showQuickNotification`).

### D. Outils de diagnostic conservés dans `Composants/`
- **`aionui_rightclick_test.js`** : injecte une table de test rouge en haut à droite et expose `window.aionui_rightclick_test.runAllTests()` dans DevTools.
- **`aionui_diagnostic.js`** : vérifie la présence de `window.aionui_flowise`, `window.aionui_menu`, des scripts chargés et des sélecteurs DOM actifs.
- À n'inclure **qu'en développement** (ne pas charger ces scripts de test en production).
