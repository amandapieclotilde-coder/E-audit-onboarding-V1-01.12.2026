# MÉMO D'ARCHITECTURE & GUIDE DE MIGRATION — COMPOSANT `ClaraApiservice.tsx` (`claraApiService.ts`)

> **Nom du composant demandé** : `ClaraApiservice.tsx` (nom réel du fichier source : `claraApiService.ts`)  
> **Source** : Dépôt `[AIONUI]` (`Migration micro service n8n/claraApiService.ts` — version la plus complète, 3031 lignes, Cases 1–51)  
> **Cible prévue** : Projet `Aionui_client` (`G:\Aionui_client`)  
> **Date** : 01 Décembre 2026

---

## 1. Description & Rôle Central du Composant

**`claraApiService.ts`** est le **service orchestrateur n8n multi-workflows** de l'application E-audit / AionUi. Son rôle dans la chaîne conversationnelle est complet :

1. **Réception du `user_message`** : reçoit les commandes structurées générées par `DemarrerMenu` ou saisies par l'utilisateur (ex. paires `[Clé] = Valeur` : `[Command]`, `[Etape]`, `[Modele]`, `[Modélisation design]`, `[Nb lignes]`, `[Colonne cible]`, `[Intervalle]`, `[Enregistrements fixes]`, etc.).
2. **Routing intelligent (Cases 1 à 51)** : `getN8nEndpointWithInfo(userMessage)` analyse la commande par ordre de priorité et sélectionne :
   - soit un **endpoint webhook n8n Cloud** (`https://2dl3ntnj.rpcld.co/webhook/*`),
   - soit une **sentinelle interne** (`__INTERNAL__*__`) traitée localement sans appel HTTP.
3. **Construction & envoi du payload** : formate la requête HTTP `POST` (`{ question }`, `{ output }` pour `methodo_audit`, ou `{ data: structuredData }` avec pièces jointes) avec gestion de timeout par `AbortController` (5 à 10 minutes).
4. **Normalisation & Parsing multi-formats** : `normalizeN8nResponse(result)` unifie plus de **10 formats JSON hétérogènes** renvoyés par les workflows n8n en Markdown GFM, en tableaux HTML multi-niveaux (`Modélisation design`, Case 51), ou en payloads JSON préfixés pour composants accordéons React.
5. **Restitution Front-End dans le chat** : renvoie un `ClaraMessage` prêt à être affiché dans le fil de discussion (`N8nSendBox.tsx` / `MarkdownMessage.tsx`) et pris en charge par les scripts DOM `conso.js` et `menu.js`.

---

## 2. Langage, Librairies & Dépendances

### Langage
- **TypeScript** (`.ts` pour la logique/routing/normalisation, `.tsx` pour les composants UI consommateurs).

### Librairies & APIs utilisées
| Couche | Librairies / Modules | Rôle |
|--------|----------------------|------|
| **Réseau & Runtime** | `fetch` natif (Browser ou Node.js 18+), `AbortController`, `Express` (`^5.1.0`), `cors` | Appels HTTP POST vers n8n avec timeout configurable et proxy backend |
| **UI Chat (Front-End)** | `react` (`^19.1.0`), `@arco-design/web-react` (`Message`), `lucide-react` | Boîte d'envoi (`N8nSendBox.tsx`), fil de chat (`N8nChat.tsx`), notifications |
| **Rendu Markdown & HTML** | `react-markdown` (`^10.1.0`), `remark-gfm`, `remark-breaks`, `rehype-raw` | Rendu des tables Markdown GFM et des tables HTML `colspan`/`rowspan` (`convertDesignTableToHtml`) |
| **Styling** | Tailwind CSS + classes CSS custom (`eaudit-design-table`, `eaudit-cell-risk-high/med/low`) | Mise en forme des tables modélisées et niveaux de criticité |
| **Scripts Public DOM** | JS Vanilla (`conso.js`, `menu.js`, `aionui_flowise.js`) + `XLSX` / `JSZip` | Consolidation, persistance `localStorage`, menu contextuel clic-droit sur tables, exports Excel/Word |

---

## 3. Contenu du Dossier `Doc Migration - Composant ClaraApiservice.tsx`

```text
Doc Migration - Composant ClaraApiservice.tsx/
├── Composants/
│   ├── claraApiService.ts                 # Composant principal (v. complète 3031 lignes, Cases 1-51)
│   ├── n8nService.ts                      # Top 1 lié : adaptation serveur Node/Express (proxy + router + normaliseur)
│   ├── n8nResponseParser.ts               # Top 1b lié : extracteur/parser n8n -> Markdown pour frontend
│   ├── N8nSendBox.tsx                     # Top 2 lié : composant React d'envoi user_message + injection chat
│   ├── N8nChat.tsx                        # Top 2b lié : conteneur chat React (AionUi)
│   ├── CiaAccordionRenderer.tsx           # Top 3 lié : rendu accordéon __CIA_ACCORDION__
│   ├── CiaMethodoAccordionRenderer.tsx    # Top 3b lié : rendu accordéon __CIA_METHODO_ACCORDION__
│   └── CiaQcmAccordionRenderer.tsx        # Top 3c lié : rendu accordéon __CIA_QCM_ACCORDION__
├── Public/
│   └── scripts/
│       ├── conso.js                       # Détection, consolidation et sauvegarde localStorage des tables du chat
│       ├── menu.js                        # Menu contextuel complet Claraverse V9.3 (n8n htlm_processor, Word/Excel)
│       ├── aionui_menu.js                 # Menu contextuel clic-droit AIONUI (Shadow DOM + variables CSS --color-*)
│       ├── aionui_menu_alternative.js     # Menu alternatif (Ctrl+Click + bouton flottant)
│       └── aionui_flowise.js              # Enhancer de tables pour l'ancien DOM Electron Shadow DOM
├── Py_backend/
│   └── README_PY_BACKEND.md               # Documentation d'absence du submodule py_backend & API :5000 attendue
├── Memo_architecture_composant_ClaraApiservice.md  # Le présent mémo d'architecture
└── Doc_resolution_problemes_ClaraApiservice.md     # Synthèse des bugs historiques & correctifs
```

> **Note complémentaire (Menu contextuel clic-droit)** : Pour l'analyse complète et les dossiers de résolution dédiés au menu contextuel sur les tables (`aionui_menu.js`), voir également le dossier frère **`Doc Migration - Composant aionui_menu.js/`**.

> **Note sur les versions présentes dans `[AIONUI]`** : Trois variantes de `claraApiService.ts` existent dans le dépôt :
> 1. `n8n-server-multi-workflow/n8n_script/claraApiService.ts` (985 lignes, ancienne version `5ociivmf.rpcl.app`, Cases 1–15).
> 2. `public/assets/aistudio/claraApiService.ts_254843c6.txt` (2657 lignes, `2dl3ntnj.rpcld.co`, Cases 1–50).
> 3. **`Migration micro service n8n/claraApiService.ts` (3031 lignes, `2dl3ntnj.rpcld.co`, Cases 1–51)** → C'est la version retenue et copiée ici car elle intègre en plus le **Case 51 (`Modélisation design`)** avec `convertDesignTableToHtml()` et la détection `FORMAT 4C`/`4D`.

---

## 4. Fonctionnement Détaillé dans l'Environnement Source `[AIONUI]`

### 4.1. Phase 1 — Routing (`getN8nEndpointWithInfo`)

Le routeur inspecte `userMessage` dans un ordre strict (**Priorité 1 : cases spécifiques**, puis **Priorité 2 : cas par défaut**) :

1. **CIA (`Cases 11–13`)** : `CIA` + `Cours` → `cia_cours_gemini` ; `CIA` + `Qcm`/`Question` → `qcm_cia_gemini` ; `CIA` + `Synthèse` → `synthese_cia_gemini`.
2. **Méthodologies & Guides (`Cases 28–34`)** : `Methodo audit`, `Methodo revision`, `Guide des commandes`, `Guide intelligent`, `Guide menu contextuel`, `Guide produit`, `Heatmap`.
3. **Recommandations & Rapports (`Cases 23, 25–27`)** : `Recos contrôle interne comptable`, `Recos revision des comptes`, `Recos_revision`, `Rapport de synthèse CAC`.
4. **Implémentations, Programmes & Finance (`Cases 16–22, 24`)** : `Implementation_modelisation`, `Implementation_programme_controle`, `Implementation_cartographie`, `Programme_controle_comptes`, `Revue manager`, `Règles et méthodes comptables`, plus les sentinelles locales `Lead_balance` (Case 21) et `Etat fin` (Case 24).
5. **Modules récents (`Cases 44–51`)** :
   - `Case 44` (`Editeur`) → `SENTINEL_EDITEUR`
   - `Case 45` (`Leadsheet`) → `/webhook/leadsheet`
   - `Case 46` (`Revue analytique`) → `/webhook/revue_analytique`
   - `Case 48` (`Plan_audit`) → `/webhook/plan_audit`
   - `Case 49` (`Programme de travail`) → `/webhook/template`
   - `Case 50` (`Data analyst`) → `SENTINEL_DATA_ANALYST` (parse `[Nb lignes]`, `[Colonne cible]`, `[Intervalle]`, `[Enregistrements fixes]`, méthode d'échantillonnage)
   - `Case 51` (`Modélisation design`) → `/webhook/modelisation_designer`
6. **Templates locaux (`Cases 35–43`)** : `Template_table_unicolonne`, `simple`, `etape_de_mission`, `feuille_couverture_test_audit`, `frap`, `synthèses_frap`, `rapport_provisoire`, `rapport_final`, `suivi_recos` → `SENTINEL_TEMPLATE_TABLE` (`generateTemplateTable()`).
7. **Autres (`Cases 2–10`)** : `Design`, `n8n_doc`, `Htlm_processor`, `Algorithme`, `Visualisation`, `Document`, `Database`.
8. **Priorité 2 (Défaut)** :
   - `Case 8` (`SENTINEL_NOTIFICATION`) si le message **ne contient ni** `Command`, `command`, ni `/`.
   - `Case 1` (`template` par défaut) sinon.

### 4.2. Phase 2 — Envoi HTTP (`sendChatMessage`)

- Si `attachments?.length > 0` → `claraAttachmentService.formatDataForN8nStructured(message, attachments)` → `{ data: structuredData }`.
- Si endpoint contient `methodo_audit` → `{ output: message }`.
- Sinon → `{ question: message }`.
- Appel `POST` avec `AbortController` (`this.n8nTimeout`, 5 ou 10 minutes).

### 4.3. Phase 3 — Normalisation (`normalizeN8nResponse`)

Chaîne de détection exécutée dans l'ordre :
1. **Unwrapping `response.body[0].data`** (enveloppe webhook n8n) → transformé en `[{ data }]`.
2. **Décodage `output` contenant `` `json `` ou ```` ```json ````** (Case 49 / Format 9) → nettoyage des backticks simples/triples + `JSON.parse()` → réinjecté comme `[{ data: parsedData }]` (ou accordéon CIA si clé `Sous-section`).
3. **Clé `markdown` directe** (array ou objet) → passe par `claraPapierTravailService.detectPapierTravail/process`.
4. **Formats Accordéons** (préfixe chaîne retourné au front-end) :
   - `__METHODO_REVISION_ACCORDION__` (Format 7 : `[CADRAGE PEDAGOGIQUE]` ou `Sous-section`)
   - `__CIA_QCM_ACCORDION__` (Format 6 : `Etape mission - CIA`)
   - `__GUIDE_COMMANDES_ACCORDION__` (Format 7 : `data` avec `Sous-section`/`Sub-items`)
   - `__HEATMAP_RISQUE_ACCORDION__` (Format 8 : `Etape mission - Cartographie`)
   - `__CIA_METHODO_ACCORDION__` / `__CIA_ACCORDION__` (Formats 5 & 9 : `Sous-section`/`Sub-items`)
5. **Formats structurés `data` (`FORMAT 4A / 4B / 4C / 4D`)** → appel à `convertStructuredDataToMarkdown()` :
   - Détecte `[Modélisation design]` (`isModelisationDesignKey`) et convertit la table de données via `convertDesignTableToHtml(tableData, designSpec)` (calcul dynamique de `colspan`, `rowspan`, colonnes de criticité `eaudit-cell-risk-*`).
   - Sinon classe chaque sous-table via `detectTableType()` (`header`, `data_array`, `download`, `unknown`) et convertit en Markdown GFM.
6. **Formats legacy (`FORMAT 1` `[{ output }]`, `FORMAT 2` `{ tables }`, `FORMAT 3` `{ output }`)** + **Fallback JSON brut**.

### 4.4. Phase 4 — Interaction avec `Public/` et `Py_backend/`

- Une fois le message inséré dans le DOM du chat (via `MarkdownMessage` / `ReactMarkdown`), `public/scripts/conso.js` et `public/scripts/menu.js` observent les balises `<table>` (via `MutationObserver` / intervalle).
- `conso.js` applique la consolidation et persiste l'état des tables éditées dans `localStorage` (`claraverse_tables_data`).
- `menu.js` attache un menu contextuel (clic-droit / survol) permettant notamment :
  - l'action **`Modélisation table n8n`** (`executeModelisationN8n()`) vers `/webhook/htlm_processor`,
  - l'export Excel (`XLSX`),
  - l'export Word vers `Py_backend` (`http://localhost:5000/api/word/export*`) avec fallback JavaScript (`JSZip`).

---

## 5. Dépendances Internes à Adapter lors de l'Intégration dans `Aionui_client`

Le fichier `claraApiService.ts` d'origine provient de l'architecture **Claraverse** et importe 9 services locaux qui **n'existent pas** en tant que fichiers autonomes dans `[AIONUI]`/`Aionui_client` :

1. `../utils/APIClient` (`ChatMessage`)
2. `../types/clara_assistant_types` (`ClaraMessage`, `ClaraFileAttachment`, `ClaraProvider`, `ClaraModel`, `ClaraAIConfig`)
3. `./tokenLimitRecoveryService` (`TokenLimitRecoveryService`)
4. `./toastNotificationService` (`addInfoNotification`)
5. `./claraProviderService`, `./claraToolService`, `./claraAgentService`, `./claraChatService`, `./claraModelService` (utilisés uniquement pour les méthodes LLM locales/déléguées, **non nécessaires** pour le flux pur n8n)
6. `./claraAttachmentService` (utilisé uniquement pour `formatDataForN8nStructured` quand il y a des pièces jointes)
7. `./claraPapierTravailService` (détection/transformation papier de travail Markdown)

**Recommandation d'architecture pour `Aionui_client`** :
- Utiliser **`Composants/n8nService.ts`** (adapté côté serveur Express sans dépendance Claraverse, voir `server/n8nService.ts`) comme modèle propre pour le **routing + normalisation + `convertDesignTableToHtml`**, tout en conservant **`claraApiService.ts`** comme référence complète des 51 cases, des 9 templates locaux (`Cases 35–43`), et des formats accordéons CIA/Heatmap/Guide.
- Vérifier si les scripts DOM `LeadBalanceAutoTrigger.js`, `EtatFinAutoTrigger.js`, `EditeurAutoTrigger.js` (référencés dans les Cases 21, 24, 44) sont présents dans `G:\Aionui_client` ou `H:\`, ou les remplacer par des composants React natifs.

---

## 6. Erreurs Critiques à Éviter lors de l'Intégration

1. **Appeler n8n directement depuis le navigateur avec `Origin`** : provoque des blocages CORS ou fuites d'URLs. Préférer un proxy backend (`/api/n8n/execute` ou `/api/conversations/:id/messages`) comme dans `server/n8nService.ts`.
2. **Oublier `rehype-raw` dans le renderer Markdown** : les tableaux générés par Case 51 (`convertDesignTableToHtml`) et certains tableaux 1-colonne (`<br><br>`) s'affichent cassés ou en texte brut sans `rehype-raw`.
3. **Oublier la gestion des préfixes `__*_ACCORDION__`** : si l'UI n'intercepte pas `__CIA_ACCORDION__`, `__CIA_QCM_ACCORDION__`, `__CIA_METHODO_ACCORDION__`, etc. avant `ReactMarkdown`, l'utilisateur verra un énorme bloc JSON brut.
4. **Laisser des URLs `localhost:3458` ou `localhost:5678`** (comme dans `N8nSendBox.tsx` ligne 17 `http://localhost:3458/api/n8n/execute`) : en environnement web ou déploiement cloud, utiliser des routes relatives (`/api/...`) et des variables d'environnement (`N8N_BASE_URL`).
5. **Couper les requêtes n8n avec un timeout court** : toujours maintenir un timeout minimum de 5 à 10 minutes pour les workflows LLM d'audit.
6. **Ignorer le problème de rechargement de messages (IPC vs HTTP)** : dans `Aionui_client`, s'assurer que le front-end met à jour l'état React immédiatement avec la réponse retournée par l'API (ou recharge la conversation depuis la base) sans dépendre uniquement d'un événement IPC asynchrone.
7. **Casser l'ordre de priorité du switch-case dans `getN8nEndpointWithInfo()`** : les cases spécifiques (CIA, Methodo, Guide, Case 51 Modélisation design, Templates 35–43) doivent **toujours** être évaluées **avant** `Case 8` (notification si absence de `Command`/`/`) et `Case 1` (défaut).

---

## 7. Checklist d'Intégration dans `Aionui_client` (`G:\Aionui_client`)

1. Copier le dossier `Doc Migration - Composant ClaraApiservice.tsx` vers `G:\Aionui_client\`.
2. Adapter le routeur/normaliseur (soit en découpant `claraApiService.ts` sans les dépendances Claraverse inutilisées, soit en partant de `Composants/n8nService.ts`).
3. Vérifier dans `Aionui_client` que le composant de rendu Markdown active `remark-gfm` + `rehype-raw` et route les préfixes `__CIA_*_ACCORDION__` vers `CiaAccordionRenderer.tsx`, `CiaMethodoAccordionRenderer.tsx`, `CiaQcmAccordionRenderer.tsx`.
4. Raccorder `Public/scripts/conso.js` et `Public/scripts/menu.js` (et les CSS `.eaudit-design-table`, `.eaudit-cell-risk-*`) dans l'index HTML et le global CSS d'`Aionui_client`.
5. Tester au minimum : un message libre (Case 8), un template local (Cases 35–43), un programme de travail (Case 49), une modélisation design (Case 51), et un cours/QCM CIA.
