# Mémo d'Architecture & Guide de Reprise — Intégration « Exécution des Commandes » & Parcours E-Audit

> **Application** : E-Audit – Onboarding (`b1f8e3e2-44b8-4dec-a5b3-a71aa8d78a6f`)  
> **Stack** : React 19 + TypeScript + Vite 8 + Tailwind CSS v4 + Express (`tsx server.ts` sur port `3000`)  
> **Dernière mise à jour vérifiée** : 01 Décembre 2026 (`vite build` + `tsc --noEmit` validés sans erreur)

---

## 1. Synthèse de ce qui a été réalisé

L'application est passée d'un simple questionnaire d'onboarding vers un **poste de travail complet de préparation et d'exécution de missions d'audit**, articulé autour de 4 onglets supérieurs et de 6 phases de progression.

### A. Parcours Onboarding enrichi (6 phases sans casser Google Sheets)
- **Phases affichées dans `Header.tsx`** (`ONBOARDING_SCENARIO.phases`) :
  1. `01. Profil` (`profil` : `fonction`, `secteur`)
  2. `02. Besoins` (`besoins` : `pain_points`, `etapes`, `processus`)
  3. `03. Étude de cas` (`etude_cas` : étape narrative statique insérée entre *Besoins* et *Documents*, préparée pour devenir dynamique)
  4. `04. Documents` (`documents` : pièces probantes / sources)
  5. `05. Commandes` (`commandes` : `demo` + chaîne de commandes générée/modélisée par Gemini)
  6. `06. Exécution` (`execution` : espace interactif d'exécution des commandes dans le chat)
- **Intégrité Google Sheets (`scenario_n8n`)** : `ONBOARDING_SCENARIO.questions` conserve exactement les **7 questions** d'origine (`Scene 1` à `Scene 7`, colonnes `D` à `J`). L'étape *Étude de cas* s'insère comme une **scène interstitielle contrôlée par état React (`isCaseStudyActive`)** lors de la transition `index < 5 -> nextIndex >= 5`, ce qui évite tout décalage des colonnes Google Sheets ni des règles `n8nWorkflowGenerator.ts`.

### B. Réorganisation de l'espace (Onglet `Paramètres`)
- Les panneaux **Contexte de mission**, **Synchronisation n8n** et **Mémoire utilisateur** (`ContextSidebar.tsx`) ont été déplacés hors de la barre latérale droite du questionnaire vers l'onglet dédié **`Paramètres`**.
- Le parcours conversationnel (`WelcomeView` / `ConversationFlow`) est centré (`mx-auto max-w-3xl`) pour une meilleure lisibilité.

### C. Modélisation des commandes par LLM (`Gemini 3.1 Flash Lite`)
- En fin de questionnaire (`action: 'complete'`), le workflow n8n ou le fallback serveur (`POST /api/gemini/model-commands` dans `server.ts`) reçoit le JSON intégral des scènes précédentes et retourne une chaîne de commandes structurées (`resume_intro`, `directives_audit`, `commands[]`).
- Le bouton **`Exécuter les commandes dans le chat →`** à la fin de `ConversationFlow.tsx` bascule directement vers l'onglet **Exécution de la commande**.

### D. Fenêtre « Exécution de la commande » en 3 parties (`CommandExecutionView.tsx`)
Layout desktop en 3 zones (`max-w-[1440px]`) :
1. **Partie 1 (`1/4` gauche — Commandes à exécuter)** : liste ordonnée des commandes issues du parcours (modélisées par Gemini ou générées par `commandGenerator.ts`), avec boutons **Copier** et **Coller** (injection directe dans la zone de saisie du chat).
2. **Partie 2 (`1/4` bas droite — Zone de saisie & Menu `Démarrer`)** : `<textarea>` (`Entrée` envoie, `Shift+Enter` retour à la ligne) + composant `DemarrerMenu.tsx` (11 suites logicielles E-Audit, phases, normes, modes et sous-menus via `ReactDOM.createPortal`) + bouton **Envoyer**.
3. **Partie 3 (`2/4` haut droite — Fil de discussion & Tables modélisées)** :
   - Envoie les commandes vers `POST /api/n8n/execute` (proxy Express vers les webhooks n8n `https://2dl3ntnj.rpcld.co/webhook/*`, évitant tout blocage CORS navigateur).
   - Normalise et affiche les réponses via `MarkdownMessage.tsx` :
     - Tables Markdown GFM (`Formatage data` Types 1, 2, 3) et barre d'actions `Menu Table` (**Menu Table**, **Copier**, **CSV**, **Excel** via `xlsx`).
     - Tables HTML multi-niveaux `[Modélisation design]` avec `colspan`/`rowspan` et classes de criticité `.eaudit-cell-risk-high/med/low` (Type 4).
     - Documents multi-pages structurés (Type 5).
     - Accordéons spécialisés : `CiaAccordionRenderer.tsx`, `CiaMethodoAccordionRenderer.tsx`, `CiaQcmAccordionRenderer.tsx`.
   - Intègre `ScreenSelector.tsx` + `screenManager.ts` (`Wide screen`, `Middle screen`, `Normal screen`) via les attributs `data-widescreen-target="container|bubble|bubble-inner"`.

### E. Menu contextuel clic droit sur les tables (`public/menu.js`)
- Le script complet **`/public/menu.js`** (`ContextualMenuManager` V9.3, 12 317 lignes) est chargé directement via `<script src="/menu.js" defer></script>` dans `index.html`.
- `window.XLSX` est exposé dès le démarrage dans `src/main.tsx` afin que toutes les opérations d'import/export Excel de `menu.js` fonctionnent localement sans dépendre d'un CDN externe.
- Aucun gestionnaire `contextmenu` React concurrent n'est monté (pour éviter les conflits d'événements).
- Le bouton **Menu Table** de la barre `InteractiveTable` (`MarkdownMessage.tsx`) déclenche un `MouseEvent('contextmenu')` synthétique sur la table afin d'ouvrir le même menu que le clic droit natif.
- `CommandExecutionView` reste monté dans `App.tsx` via `className={activeTab === 'execution' ? '' : 'hidden'}` et `MarkdownMessage` est protégé par `React.memo`, préservant ainsi toutes les modifications DOM effectuées par `menu.js` (cellules `contentEditable`, ajout/suppression de lignes/colonnes, import Excel) lors des changements d'onglets ou de la saisie de nouvelles commandes.

---

## 2. Nouvelle architecture globale

```text
+-----------------------------------------------------------------------------------+
|                                 NAVIGATEUR (React 19)                             |
|                                                                                   |
|  [index.html] ---> /src/main.tsx (expose window.XLSX)                             |
|               ---> /public/menu.js (ContextualMenuManager V9.3 sur .prose table)  |
|                                                                                   |
|  [App.tsx] (WorkspaceTab: 'onboarding' | 'execution' | 'n8n' | 'settings')        |
|   ├── Header.tsx (01.Profil > 02.Besoins > 03.Étude de cas > 04.Docs > 05.Cmd > 06.Exec)
|   ├── WelcomeView / ConversationFlow.tsx + CaseStudyStep.tsx (isCaseStudyActive)  |
|   ├── CommandExecutionView.tsx (toujours monté, masqué via CSS `hidden` si inactif)|
|   │    ├── Partie 1 (1/4): Cartes de commandes (Copier / Coller)                  |
|   │    ├── Partie 2 (1/4): Textarea + DemarrerMenu.tsx + Envoyer                  |
|   │    └── Partie 3 (2/4): Fil chat + ScreenSelector + MarkdownMessage (memo)     |
|   │                        └── Cia*AccordionRenderer / InteractiveTable (.prose)  |
|   ├── N8nWorkflowView.tsx (Export JSON workflow n8n & HTML autonome)              |
|   └── ContextSidebar.tsx (Onglet Paramètres : Contexte, Sync n8n, Mémoire)        |
+-----------------------------------------+-----------------------------------------+
                                          | fetch('/api/...')
                                          v
+-----------------------------------------------------------------------------------+
|                        SERVEUR EXPRESS + VITE (server.ts :3000)                   |
|                                                                                   |
|  ├── POST /api/n8n/execute       --> server/n8nExecutionService.ts                |
|  │                                   (Routeur Cases 1..51 + Normaliseur Types 1..5|
|  │                                    + Sentinelles locales Template_table_*)     |
|  ├── POST /api/n8n/webhook       --> Proxy CORS vers webhook onboarding n8n       |
|  └── POST /api/gemini/model-commands --> @google/genai (gemini-3.1-flash-lite)    |
+-----------------------------------------+-----------------------------------------+
                                          | HTTPS
                                          v
+-----------------------------------------------------------------------------------+
|                         SERVICES EXTERNES (n8n Cloud & Google)                    |
|                                                                                   |
|  ├── https://2dl3ntnj.rpcld.co/webhook/e-audit-onboarding (Sheet scenario_n8n + Drive)
|  ├── https://2dl3ntnj.rpcld.co/webhook/* (Cases 1..51 exécution tables E-Audit)   |
|  └── Google Gemini API (GEMINI_API_KEY côté serveur uniquement)                   |
+-----------------------------------------------------------------------------------+
```

---

## 3. Cartographie des fichiers du projet

### Frontend (`/src`)
| Fichier | Rôle | Notes pour reprise |
| :--- | :--- | :--- |
| `src/main.tsx` | Point d'entrée React | Expose `window.XLSX = XLSX` pour `public/menu.js`. |
| `src/App.tsx` | Orchestrateur d'état global | Gère `activeTab`, `currentIndex`, `isCaseStudyActive`, `answers`, `memory`, `n8nConfig`, `llmModeling`. Maintient `CommandExecutionView` monté via `hidden`. |
| `src/data/onboardingScenario.ts` | Définition du scénario | Contient `phases` (6 étapes) et `questions` (7 questions fixes `Scene 1..7`). **Ne pas ajouter de questions sans adapter `n8nWorkflowGenerator.ts`.** |
| `src/data/caseStudyData.ts` | Données de l'étape *Étude de cas* | Schéma typé `CaseStudyData` + `STATIC_CASE_STUDY` (`sourceMode: 'static'`). Prêt à recevoir une source API/n8n dynamique. |
| `src/components/CaseStudyStep.tsx` | Rendu UI de l'étude de cas | Affiche les scènes chronologiques et badges d'intervenants entre *Besoins* et *Documents*. |
| `src/components/Header.tsx` | Barre supérieure & progression | Calcule `activePhaseIndex` avec gestion spécifique de `etude_cas`, `isComplete` (`commandes`) et `execution`. |
| `src/components/ConversationFlow.tsx` | Moteur du fil d'onboarding | Gère saisie, saut, mémoire, `CaseStudyStep` (scroll automatique en haut de la carte) et synthèse finale avec bouton vers `Exécution`. |
| `src/components/CommandExecutionView.tsx` | Espace 3 parties d'exécution | Appelle `POST /api/n8n/execute` avec `n8nConfig.baseUrl`, initialise `screenManager`. |
| `src/components/DemarrerMenu.tsx` | Menu hiérarchique des commandes | 11 suites logicielles E-Audit. Ouvre `SubMenuPortal` dans `document.body`. |
| `src/components/MarkdownMessage.tsx` | Parseur/afficheur des réponses | Gère les 5 préfixes accordéons (`__CIA_*`, `__METHODO_*`, `__GUIDE_*`), `ReactMarkdown` + `InteractiveTable` (`eaudit-table-card`). Mémoïsé via `React.memo`. |
| `src/components/CiaAccordionRenderer.tsx` | Rendu accordéon CIA / Guide | Accordéons interactifs pour cours et guides de commandes. |
| `src/components/CiaMethodoAccordionRenderer.tsx` | Rendu accordéon Méthodologie | Accordéons pour méthodologie et révision. |
| `src/components/CiaQcmAccordionRenderer.tsx` | Rendu QCM interactifs CIA | Regroupe les questions et corrections interactives. |
| `src/components/ScreenSelector.tsx` | Sélecteur de largeur d'écran | Pilote `wide` / `middle` / `normal` via `src/utils/screenManager.ts`. |
| `src/utils/screenManager.ts` | Gestionnaire CSS largeur tables | Modifie les cibles `[data-widescreen-target="..."]` dans le DOM. |
| `src/utils/commandGenerator.ts` | Générateur de base & mémoire | Clé `localStorage`: `e_audit_onboarding_memory_v1`. |
| `src/utils/n8nClient.ts` | Client API onboarding & Gemini | Appels `/api/n8n/webhook` et `/api/gemini/model-commands`. Config stockée sous `e_audit_n8n_config_v1`. |
| `src/utils/n8nWorkflowGenerator.ts` | Générateur JSON du workflow n8n | Construit le workflow Scene 14 (`scenario_n8n` `A:J` + Gemini + Drive OAuth2). |
| `src/utils/standaloneHtmlGenerator.ts` | Export HTML autonome | Génère le fichier HTML standalone de l'onboarding. |
| `src/index.css` | Styles globaux Tailwind v4 | Contient les règles `.prose`, `.prose table`, `.eaudit-design-table`, `.eaudit-cell-risk-*` et `.dark .contextual-active-cell`. |

### Backend (`/server`, `/server.ts`) & Assets publics (`/public`)
| Fichier | Rôle | Notes pour reprise |
| :--- | :--- | :--- |
| `server.ts` | Serveur HTTP Express + Vite | Sert `dist/` en prod, `vite.middlewares` en dev. Porte les 3 routes `/api/*`. |
| `server/n8nExecutionService.ts` | Routeur Cases 1–51 & normaliseur | Contient `getN8nEndpointWithInfo`, `executeN8nCommand`, `normalizeN8nResponse`, `convertDesignTableToHtml`, `convertDocumentType5ToMarkdown`. |
| `public/menu.js` | Script natif ClaraVerse V9.3 | Chargé dans `index.html`. Détecte `.prose` et `#contextual-table-menu-advanced`. |
| `public/workflow-e-audit-onboarding-n8n.json` | Export JSON prêt pour n8n | Workflow pré-généré de référence. |
| `tsconfig.json` | Configuration TypeScript | `"include": ["src", "server", "server.ts", "vite.config.ts"]` — **indispensable** pour ne pas analyser les dossiers `Doc Migration - *`. |

> **Note sur les dossiers `Doc Migration - *`** : Ce sont des dossiers d'archives/références copiés depuis le projet source (contenant parfois des imports Electron ou Claraverse). Ils ne sont pas compilés dans le build actif.

---

## 4. Détails des routes Backend & du routeur `n8nExecutionService.ts`

### Routes API Express (`server.ts`)
1. **`POST /api/n8n/execute`**
   - **Body** : `{ message: string, baseUrl?: string }`
   - **Comportement** :
     - Résout la route via `getN8nEndpointWithInfo(message, baseUrl)` (parmi 51 cas : E-audit pro, E-revision, E-carto, E-controls, E-document, Data analyst, E-CIA, E-audit advanced, E-audit database, E-audit document, Notification, Template tables, etc.).
     - Timeout réseau étendu via `AbortController` à **5 minutes (300 000 ms)** pour supporter les générations LLM lourdes côté n8n.
     - Décode la réponse binaire (`arrayBuffer` UTF-8) puis applique `normalizeN8nResponse()`.
   - **Réponse** : `{ ok: true, content: string, metadata: { format, endpoint, caseName, routeKey } }`

2. **`POST /api/n8n/webhook`**
   - **Body** : `{ targetUrl: string, payload: unknown }`
   - **Sécurité** : Bloque `localhost`, `127.0.0.1`, `169.254.169.254`. Timeout `15s`. Sert de proxy CORS pour les actions `start`, `step`, `complete` de l'onboarding.

3. **`POST /api/gemini/model-commands`**
   - **Body** : `{ integralJson: Record<string, unknown> }`
   - **Modèle** : `gemini-3.1-flash-lite` avec `responseMimeType: 'application/json'` et `responseSchema` strict.
   - **Variable requise** : `process.env.GEMINI_API_KEY` (jamais exposée au front-end).

### Formats de sortie supportés par `normalizeN8nResponse`
- **Type 1 & Type 2** : Tableaux Markdown GFM multi-tables (ex. Programme de travail : table méta `Rubrique / Description` + table de contrôles).
- **Type 3** : Format FRAP / Recommandations (6 tables Markdown séquentielles).
- **Type 4 (`[Modélisation design]`)** : Tables HTML `<table class="eaudit-design-table" data-design-table="true">` avec en-têtes `colspan` / `rowspan` multi-niveaux et coloration conditionnelle des risques.
- **Type 5** : Documents multi-pages structurés (ex. Lettre de mission) convertis en Markdown hiérarchisé.
- **Sentinelles spéciales** : `__CIA_ACCORDION__`, `__CIA_METHODO_ACCORDION__`, `__CIA_QCM_ACCORDION__`, `__METHODO_REVISION_ACCORDION__`, `__GUIDE_COMMANDES_ACCORDION__`, ainsi que les templates locaux `SENTINEL_TEMPLATE_TABLE`.

---

## 5. Pièges connus & Règles critiques à respecter

1. **Ne jamais inclure `Doc Migration - *` dans `tsconfig.json`** : Cela ferait échouer `npm run lint` (`tsc --noEmit`) sur des modules Electron inexistants ici.
2. **Ne jamais mettre `overflow-hidden` sur la `<section>` du compositeur (Partie 2)** dans `CommandExecutionView.tsx` : Le menu `DemarrerMenu.tsx` s'ouvre vers le haut (`bottom-full mb-2`) et serait tronqué.
3. **Conserver l'unicité du listener `contextmenu` sur `public/menu.js`** : Ne pas réintroduire de composant React écoutant `contextmenu` sur `document` tant que `<script src="/menu.js" defer></script>` est présent dans `index.html`.
4. **Exposition de `window.XLSX`** : Maintenir `(window as any).XLSX = XLSX` dans `src/main.tsx` pour éviter que `menu.js` ne tente de télécharger SheetJS depuis un CDN ou échoue sur l'export/import Excel.
5. **Ne pas casser le mapping `Scene 1..7` de `scenario_n8n`** : Si une nouvelle question devant écrire dans Google Sheets est ajoutée dans `onboardingScenario.ts`, il faudra mettre à jour `sceneColumnMap` et le gabarit `n8nWorkflowGenerator.ts` (ainsi que `public/workflow-e-audit-onboarding-n8n.json`). Les étapes purement informatives comme `etude_cas` doivent rester en dehors de `questions` (ou être explicitement filtrées).
6. **Dépendance optionnelle de `public/menu.js` sur un backend Python `:5000` et un webhook externe** :
   - Certaines fonctions avancées de `menu.js` (ex. export Word backend `:5000`, `executeModelisationN8n()` vers `barow52161.app.n8n.cloud`, X-Ref `n8nsqlite.zeabur.app`, Pandas) pointent vers des services historiques ClaraVerse codés en dur dans `public/menu.js` (avec fallback JS intégré pour l'export Word et XLSX local).
   - En environnement iframe AI Studio, certains `alert()` / `confirm()` / `prompt()` natifs présents dans `public/menu.js` peuvent être restreints selon la politique du navigateur hôte.

---

## 6. Commandes de vérification & Pistes d'évolution recommandées

### Commandes locales
- **Démarrer le serveur dev (Express + Vite sur port `3000`)** : `npm run dev`
- **Vérifier le typage TypeScript** : `npm run lint` (`tsc --noEmit`)
- **Compiler le bundle client** : `npm run build` (`vite build`)
- **Démarrer en production** : `NODE_ENV=production npm start`

### Pistes d'évolution immédiates pour le prochain agent
1. **Rendre l'étape `03. Étude de cas` dynamique** :
   - Brancher un endpoint (ex. `/api/n8n/case-study` ou un nœud Gemini dans `/api/gemini/case-study`) prenant `{ fonction, secteur, pain_points, processus }` (réponses collectées aux étapes `01` et `02`) pour retourner un objet conforme à `CaseStudyData` (`sourceMode: 'dynamic'`), avec `STATIC_CASE_STUDY` en fallback instantané.
2. **Persister les éditions DOM effectuées via `public/menu.js`** :
   - `public/menu.js` émet les événements personnalisés `claraverse:table:updated` et `claraverse:table:structure:changed` dans `syncWithDev()`.
   - Un listener dans `CommandExecutionView.tsx` peut capturer `event.detail.table.outerHTML` et le sauvegarder dans `localStorage` par `messageId + tableIndex` afin de survivre même à un rechargement complet de page (`F5`).
3. **Mettre à jour `standaloneHtmlGenerator.ts`** :
   - Si l'export HTML autonome (onglet *Workflow n8n & Export HTML*) doit également embarquer l'étape statique *Étude de cas* entre *Besoins* et *Documents*, reporter `STATIC_CASE_STUDY` dans le script embarqué généré par `src/utils/standaloneHtmlGenerator.ts`.
4. **Adapter les URLs externes dans `public/menu.js` si besoin** :
   - Rediriger `executeModelisationN8n()` ou les appels `/api/word/export` / Analyse Pandas de `public/menu.js` vers les routes de `server.ts` ou le serveur n8n `2dl3ntnj.rpcld.co` si ces actions avancées sont activées en production.
