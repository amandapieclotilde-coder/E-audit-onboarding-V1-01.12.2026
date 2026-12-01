# DOSSIER DE RÉSOLUTION DE PROBLÈMES — `ClaraApiservice.tsx` & Écosystème n8n

> **Sources compilées** : Ce document synthétise les dossiers de résolution présents dans le projet `[AIONUI]` :
> - `Doc_rebranding_n8n/PROBLEMES_RENCONTRES.md`
> - `Doc_activation_workflow_n8n_chat/00_SYNTHESE_RAPIDE.md` & `10_MEMO_RESOLUTION_COMPLETE.md`
> - `Migration micro service n8n/POINTS_ATTENTION.md`
> - `DIAGNOSTIC_N8N_REGRESSION.md`, `PROBLEME_N8N_TIMEOUT.md`, `N8N_MIGRATION_COMPLETE_CLOUD.md`

---

## 1. Synthèse des Incidents Majeurs & Correctifs

| # | Problème | Symptôme observé | Cause racine | Solution retenue |
|---|----------|------------------|--------------|------------------|
| 1 | **`ECONNREFUSED localhost:3458` ou `localhost:5678`** | Échec immédiat de toute exécution n8n (`connect ECONNREFUSED`) | URLs locales hardcodées (`http://localhost:3458/api/n8n/execute` ou `localhost:5678`) alors que le microservice local n'est pas lancé. | Migrer vers les endpoints cloud directs (`https://2dl3ntnj.rpcld.co/webhook/*` dans la dernière version de `claraApiService.ts`) ou proxifier côté serveur (`server/n8nService.ts`). |
| 2 | **Timeouts sur workflows LLM longs (`HeadersTimeoutError` / `AbortError`)** | Requête coupée avant la réponse du workflow n8n | Timeout HTTP trop court (30s–2min) face à des workflows LLM d'audit complexes. | Configurer un `AbortController` à **5–10 minutes** (`n8nTimeout = 5 * 60 * 1000` à `10 * 60 * 1000`), exposer `setN8nTimeout()`, et afficher une notification technique structurée en cas d'`AbortError`. |
| 3 | **Réponses n8n non affichées dans le chat (Electron / IPC)** | Le spinner reste bloqué alors que le backend a bien sauvegardé la réponse | Événements IPC `chat.response.stream` perdus ou hook `useMessageLstCache` qui ne recharge qu'au mount. | Dans un client web/SPA (`App.tsx` / `N8nSendBox.tsx`), privilégier la réponse HTTP directe du endpoint `/api/.../messages` ou un rechargement/polling fiable depuis la base de données après exécution. |
| 4 | **Race condition sélection agent & régression clé `n8n`** | Le bouton Envoyer ne déclenche rien ou demande une sélection manuelle (ou clic Admin requis) | Ancienne clé `custom:builtin-n8n-workflow` conservée dans `config.json` / `localStorage`, ou `useEffect` retournant trop tôt quand `availableAgents.length === 0`. | Migrer explicitement `custom:builtin-n8n-workflow` → `n8n`, attendre que la liste d'agents soit chargée (`availableAgents !== undefined`), et prévoir un fallback `'n8n'`. |
| 5 | **Formats JSON n8n hétérogènes & backtick unique `` `json ``** | Affichage brut JSON ou `TypeError` lors du parsing | Chaque workflow n8n renvoie une enveloppe différente (`response.body[0].data`, `[{ output: "\`json\n{...}" }]`, `{ tables: [...] }`, `[{ markdown }]`, `Etape mission - CIA`, `Sous-section` / `Sub-items`, `[Modélisation design]`). | Passer systématiquement par `normalizeN8nResponse()` qui détecte et nettoie `` `json `` / ```` ```json ```` avant `JSON.parse()` et route vers `convertStructuredDataToMarkdown()` ou `convertDesignTableToHtml()`. |
| 6 | **Tableaux `[Modélisation design]` (Case 51) cassés en Markdown** | En-têtes fusionnés (`colspan` / `rowspan`) non rendus | Le Markdown GFM standard ne supporte pas les en-têtes multi-niveaux fusionnés. | `convertDesignTableToHtml()` génère directement un `<table class="eaudit-design-table" data-design-table="true">` HTML avec `colspan`/`rowspan` et classes de criticité (`eaudit-cell-risk-*`). **Prérequis critique** : `react-markdown` doit activer `rehype-raw` ! |
| 7 | **Encodage UTF-8 corrompu (`M├®thode`, `t├óches`)** | Caractères accentués dégradés dans certaines réponses | Décodage non UTF-8 côté serveur ou flux réponse. | Décoder explicitement en UTF-8 (`TextDecoder('utf-8')` sur `arrayBuffer()` si nécessaire) et vérifier les en-têtes `Content-Type: application/json; charset=utf-8` côté n8n. |
| 8 | **Blocage CORS / `Origin` dans un navigateur ou iframe** | `Failed to fetch` / `NetworkError` en appel direct depuis le navigateur | `claraApiService.ts` côté client envoie `Origin: window.location.origin` vers `*.rpcld.co` qui peut rejeter certains domaines/iframes. | Exécuter les appels n8n côté serveur backend (`POST /api/conversations/:id/messages` ou `POST /api/n8n/execute` via `server/n8nService.ts`), ce qui supprime tout problème CORS en production web. |

---

## 2. Points d'Attention Spécifiques au Couple `claraApiService.ts` ↔ `Public/scripts/`

### A. Dépendance à `rehype-raw` et aux sélecteurs DOM
- `claraApiService.ts` retourne soit du **Markdown GFM** (`| Col | ... |`), soit du **HTML brut** (`<table class="eaudit-design-table">`), soit des **marqueurs préfixés** (`__CIA_ACCORDION__...`, `__CIA_QCM_ACCORDION__...`, `__CIA_METHODO_ACCORDION__...`, `__GUIDE_COMMANDES_ACCORDION__...`, `__HEATMAP_RISQUE_ACCORDION__...`, `__METHODO_REVISION_ACCORDION__...`).
- Si le composant de rendu React (`MarkdownMessage.tsx`) n'intercepte pas ces marqueurs ni n'active `remarkGfm` + `rehypeRaw`, les accordéons s'affichent comme texte JSON brut et les tables `[Modélisation design]` s'affichent comme balises HTML échappées.

### B. Compatibilité `conso.js` / `menu.js` vs `aionui_flowise.js`
- `conso.js` et `menu.js` recherchent les tables dans `.prose table` ou `table.min-w-full`.
- `aionui_flowise.js` cible l'ancien DOM Electron avec Shadow DOM (`.markdown-shadow` et `.message-item`).
- **Erreur à éviter** : si `Aionui_client` n'utilise plus de Shadow DOM (rendu React normal avec `.prose`), c'est `conso.js` + `menu.js` qu'il faut raccorder (et non les sélecteurs Shadow DOM de `aionui_flowise.js`).

### C. Sentinelles locales & scripts `*AutoTrigger.js`
- Les Cases **21** (`Lead_balance`), **24** (`Etat_fin`), **44** (`Editeur`), **50** (`Data analyst`) ne font pas d'appel HTTP n8n : `claraApiService.ts` renvoie une petite table Markdown unicolonne (`| Lead_balance |`, `| Etat_fin |`, `| Editeur |`, `| Data analyst |`).
- Dans l'architecture Claraverse d'origine, des scripts externes (`LeadBalanceAutoTrigger.js`, `EtatFinAutoTrigger.js`, `EditeurAutoTrigger.js`) surveillaient le DOM pour ouvrir automatiquement la fenêtre d'upload Excel/Balance. **Ces scripts `*AutoTrigger.js` ne sont pas présents dans ce dépôt** : lors de l'intégration dans `Aionui_client`, il faut soit les récupérer depuis `H:\`, soit implémenter ces déclencheurs directement en React lorsqu'une table sentinelle est détectée.
