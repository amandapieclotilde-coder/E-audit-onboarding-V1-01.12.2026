# MÉMO D'ARCHITECTURE & GUIDE DE MIGRATION — COMPOSANT `DemarrerMenu.tsx`

> **Nom du composant** : `DemarrerMenu.tsx` (incluant le sous-composant `SubMenuPortal`)  
> **Source** : Dépôt `[AIONUI]` (`src/client/components/DemarrerMenu.tsx` — version complète à jour, 11 411 lignes, issue de `public/assets/aistudio/DemarrerMenu_45edc65d.tsx`)  
> **Cible prévue** : Projet `Aionui_client` (`G:\Aionui_client`)  
> **Relation avec `ClaraApiservice.tsx`** : `DemarrerMenu.tsx` est le **producteur de commandes structurées** en amont du chat ; `claraApiService.ts` (et `server/n8nService.ts`) est le **consommateur/routeur n8n** qui lit les mots-clés et variables de ces commandes (`[Command]`, `[Etape de mission]`, `[Router]`, `[Modélisation design]`, `[Modele]`, etc.) pour router vers le bon workflow n8n et formater la réponse.  
> **Date** : 01 Décembre 2026

---

## 1. Description & Rôle Central du Composant

**`DemarrerMenu.tsx`** affiche le bouton **« Démarrer »** dans la barre de composition du chat et déploie un **menu hiérarchique multi-niveaux** (Logiciel → Phase/Section → Étape ou Cycle/Test → Mode d'exécution) afin d'injecter automatiquement des prompts/commandes structurées prêtes à être envoyées à `claraApiService.ts`.

### Couverture métier (11 suites logicielles dans `MENU_DATA`)
1. **E-audit pro** (*Phase de préparation*, *Phase de réalisation*, *Phase de conclusion*)
2. **E-revision** (*Planification*, *Revue analytique*, *Programme de contrôle* par cycles comptables avec références `AA`–`QQ`, *Synthèse de mission*)
3. **E-audit plan** (*Analyse des risques*)
4. **E-cartographie** (*Analyse des risques*)
5. **E-contrôle** (*Phase de préparation*, *Phase de réalisation*, *Phase de conclusion*)
6. **E-Data analyst** (*Echantillonnage*, *Détection fraude* → génère `[Nb lignes]`, `[Colonne cible]`, `[Intervalle]`, `[Enregistrements fixes]`)
7. **E-CIA exam part 1** (*Sections A, B, C, D*)
8. **E-CIA exam part 2** (*Sections A, B, C*)
9. **E-CIA exam part 3** (*Sections A, B, C, D*)
10. **E-Syscohada révisé** (*Liasses fiscales*)
11. **Bibliothèque** (*Template*, *Guides*, *Commandes complémentaires*)

> **Attention version** : Le dossier `Doc_integration_Bouton demarrer/DemarrerMenu.tsx` contient une version plus ancienne/partielle (4 504 lignes). C'est bien la version de **`src/client/components/DemarrerMenu.tsx` (11 411 lignes)** qui est la plus exhaustive et doit être migrée.

---

## 2. Langage, Librairies & Dépendances

| Couche | Technologies / Librairies | Rôle |
|--------|---------------------------|------|
| **Langage** | **TypeScript** (`.tsx`) | Interfaces strictes (`DemarrerMenuProps`, `LogicielItem`, `PhaseItem`, `CycleComptable`, `TestItem`, `EtapeItem`, `ModeItem`, `SubMenuPortalProps`). |
| **Framework UI** | **React 19** (`useState`, `useRef`, `useEffect`, `useCallback`) + **`react-dom` (`ReactDOM.createPortal`)** | Le sous-menu des modes (`SubMenuPortal`) est rendu via un **Portail React** directement dans `document.body` (`position: fixed`, `zIndex: 9999`) pour éviter tout découpage par `overflow: hidden` du composer. |
| **Icônes** | **`lucide-react`** | `Play`, `ChevronRight`, `FileText`, `Shield`, `ClipboardList`, `FileCheck`, `AlertTriangle`, `Map`, `BarChart3`, `Calculator`, `Briefcase`, `X`, `Zap`, `TrendingUp`, `User`, `Package`, `Building`, `Users`, `Truck`, `UserCheck`, `PiggyBank`, `Receipt`, `Target`, `FileSearch`, `CheckSquare`, `BookOpen`, `HelpCircle`, `Settings`, `GraduationCap`, `Cog`. |
| **Styling** | **Tailwind CSS** (couleurs bordeaux `#6b1102` / `#8b2112` et support mode sombre `dark:`) + optionnel `demarrer-menu.css` si Tailwind n'est pas configuré à l'identique. |

---

## 3. Contenu du Dossier `Doc Migration - Composant DemarrerMenu.tsx`

```text
Doc Migration - Composant DemarrerMenu.tsx/
├── Composants/
│   ├── DemarrerMenu.tsx              # Composant principal complet (11 411 lignes, 11 suites)
│   ├── demarrer-menu.css             # CSS autonome alternatif (issue de Doc_integration_Bouton demarrer)
│   ├── claraApiService.ts            # Top 1 lié : routeur/normaliseur n8n (Cases 1-51)
│   ├── n8nService.ts                 # Top 1b lié : version serveur Express du routeur n8n
│   ├── App.tsx                       # Top 2 lié : intégration actuelle avec onInsertCommand
│   └── N8nSendBox.tsx                # Top 3 lié : SendBox AionUi d'origine (DemarrerMenuButton)
├── Public/
│   └── scripts/
│       ├── conso.js                  # Consolidation & persistance localStorage des tables retournées
│       ├── menu.js                   # Menu contextuel complet Claraverse sur les tables retournées
│       └── aionui_menu.js            # Menu contextuel clic droit AIONUI (Shadow DOM)
├── Py_backend/
│   └── README_PY_BACKEND.md          # Absence de py_backend & rôle des scripts *.py de maintenance
├── Memo_architecture_composant_DemarrerMenu.tsx.md  # Le présent mémo exhaustif
└── Doc_resolution_problemes_DemarrerMenu.md          # Synthèse de Doc menu demarrer/
```

---

## 4. Fonctionnement Détaillé & Contrat avec `ClaraApiservice.tsx`

### 4.1. Interface React (`DemarrerMenuProps`)
```tsx
interface DemarrerMenuProps {
  onInsertCommand: (command: string) => void;
  disabled?: boolean;
}
```
- **Intégration dans le composer** (`App.tsx` ou `N8nSendBox.tsx`) :
  ```tsx
  <DemarrerMenu onInsertCommand={handleInsertCommand} disabled={sending} />
  ```
- Le composant parent reçoit la chaîne formatée via `onInsertCommand(finalCommand)` et l'insère dans le `<textarea>` / `SendBox` (sans auto-envoi forcé, afin que l'utilisateur puisse compléter `[Variable 1]`, `[Processus]`, `[Nb lignes]`, etc. avant d'appuyer sur Envoyer).

### 4.2. Pipeline interne de génération de commande
1. **Clic sur « Démarrer »** : `toggleMenu()` ouvre le panneau principal en `position: absolute; bottom: 100%; left: 0; z-index: 50` (vers le haut depuis la barre de saisie en bas d'écran).
2. **Sélection Logiciel → Phase → Étape (ou Cycle → Test)** :
   - `handleEtapeClick(etape, event)` ou `handleTestClick(test, event)` capture `event.currentTarget.getBoundingClientRect()` dans `etapeAnchorRect` et ouvre **`SubMenuPortal`** via `ReactDOM.createPortal(..., document.body)` à droite du panneau (`left: anchorRect.right + 4`, ou basculé à gauche si `anchorRect.right + 200 > window.innerWidth`).
3. **Sélection du Mode (`handleModeClick`)** :
   - Résout `rawCommand` : `mode.command` prioritaire, sinon `mode.prefix + activeEtape.command`.
   - Cas spécifique **E-CIA QCM** : remplace `[Command] = Cours CIA` par `[Command] = QCM CIA` lorsque `mode.id === 'qcm'`.
   - Passe par `formatCommandWithBullets(finalRawCommand)` qui préfixe chaque ligne commençant par `[` par `- ` (ex. `- [Command] = Etape de mission`), tout en laissant intactes les lignes JSON éventuelles.
   - Appelle `onInsertCommand(finalCommand)` puis ferme le menu après `100ms`.

### 4.3. Contrat critique entre `DemarrerMenu.tsx` et `claraApiService.ts`
Le routeur `getN8nEndpointWithInfo(userMessage)` de `claraApiService.ts` s'appuie sur la **présence exacte** des mots-clés générés par `DemarrerMenu.tsx` :

| Mot-clé généré dans `DemarrerMenu.tsx` | Route détectée dans `claraApiService.ts` |
|----------------------------------------|------------------------------------------|
| `[Router] = Document` / `Document` | Case 9 (`integration_document`) |
| `[Router] = Database` / `Database` | Case 10 (`integration_database`) |
| `CIA` + `Cours` / `QCM` / `Synthèse` | Cases 11, 12, 13 (`cia_cours_gemini`, `qcm_cia_gemini`, `synthese_cia_gemini`) |
| `Methodo audit` / `Methodo revision` | Cases 28 & 33 (`methodo_audit`, `methodo_revision`) |
| `Guide des commandes` / `Guide intelligent` / `Guide menu contextuel` / `Guide produit` | Cases 29–32 |
| `Template_table_*` | Cases 35–43 (`SENTINEL_TEMPLATE_TABLE` local) |
| `Lead_balance` / `Etat fin` / `Editeur` / `Data analyst` | Cases 21, 24, 44, 50 (sentinelles locales) |
| `Leadsheet` / `Revue analytique` / `Plan_audit` / `Heatmap` | Cases 45, 46, 48, 34 |
| `Modélisation design` / `Modelisation design` | Case 51 (`modelisation_designer` + `convertDesignTableToHtml`) |
| Absence de `Command`/`command`/`/` | Case 8 (`SENTINEL_NOTIFICATION`) — évitée car `DemarrerMenu` génère `[Command] = ...` |

---

## 5. Erreurs Critiques à Éviter lors de l'Intégration dans `Aionui_client`

1. **Prendre le mauvais fichier `DemarrerMenu.tsx`** : ne pas utiliser l'ancien snapshot de `Doc_integration_Bouton demarrer/DemarrerMenu.tsx` (4 504 lignes), mais bien **`Composants/DemarrerMenu.tsx` (11 411 lignes)** qui contient E-Syscohada révisé, E-CIA Part 1/2/3, E-Data analyst, Bibliothèque Templates, Leadsheet, Revue analytique, etc.
2. **Oublier la gestion du click-outside sur `SubMenuPortal`** : `DemarrerMenu` vérifie `if (!target.closest('[data-submenu-portal]'))` dans son `mousedown` handler global. Si vous refactorisez `SubMenuPortal`, **conserver impérativement `data-submenu-portal`** et `e.stopPropagation()` sur `onMouseDown`, sinon cliquer sur un mode fermera le menu parent avant de déclencher `onClick`.
3. **Conteneur parent avec `overflow: hidden` sur le menu principal** : le menu principal est en `absolute bottom-full` dans un `div.relative`. Si un parent proche de la zone de saisie a `overflow: hidden`, le panneau principal sera tronqué (seul `SubMenuPortal` utilise `createPortal`).
4. **Modifier les libellés de `[Command]` / `[Etape de mission]` / `[Router]` sans synchroniser `claraApiService.ts`** : tout changement de casse ou de mot-clé dans `DemarrerMenu.tsx` (ex. `Cours CIA` vs `QCM CIA`, `Data analyst`, `Leadsheet`, `Revue analytique`) peut faire basculer la requête dans `Case 1` (défaut `template`) ou `Case 8` (`notification`) côté `claraApiService.ts`.
5. **Insérer `[Guide Methodo]` ou `[Mode]` après `[Nb de lignes]`** : d'après les règles de `Doc menu demarrer/Architecture/PROBLEMES_ET_SOLUTIONS.md`, les variables spécifiques de mode doivent être placées **avant** `[Nb de lignes]`.
6. **Dépendance au nom `DemarrerMenuButton` dans `Aionui_client`** : dans l'ancien `N8nSendBox.tsx` d'AionUi, le composant était importé sous le nom `@/renderer/components/DemarrerMenuButton` alors qu'ici il s'appelle `DemarrerMenu.tsx` (`DemarrerMenuProps`). Aligner l'import ou exporter un alias.
7. **Couleurs Tailwind / Dark mode** : le composant repose sur `@custom-variant dark (&:where(.dark, .dark *));` (Tailwind v4) ou `darkMode: 'class'` (Tailwind v3). Si `Aionui_client` utilise Arco Design sans Tailwind `dark:` configuré, importer `demarrer-menu.css` ou adapter le sélecteur dark mode.
