# Mémo Architecture — Zone de chat (`N8nSendBox.tsx` & Composer `src/client/App.tsx`)

**Composant principal :** Zone de saisie de chat permettant de rédiger les messages, de collecter les commandes structurées depuis le bouton **Démarrer** (`DemarrerMenu.tsx`), et de les envoyer vers **n8n** (`claraApiService.ts` / `server/n8nService.ts`).  
**Capture de référence :** `/assets/aistudio/zone_chat_3da74dcd.png` (conteneur blanc arrondi avec placeholder `Saisissez votre commande d’audit ou sélectionnez via Démarrer... (Entrée pour envoyer)`, bouton `▷ Démarrer` à gauche et bouton `➤ Envoyer` à droite).  
**Dossiers compagnons déjà générés :**
- `Doc Migration - Composant ClaraApiservice.tsx/` (routage et parsing des réponses n8n)
- `Doc Migration - Composant DemarrerMenu.tsx/` (menu de génération des commandes structurées)
- `Doc Migration - Composant aionui_menu.js/` (menu contextuel sur les tables retournées dans le chat)

---

## 1. Double incarnation dans le projet `[AIONUI]`

Dans ce dépôt, le composant **Zone de chat** existe sous **deux formes** complémentaires correspondant aux deux architectures du projet (`AIONUI` Electron vs portage Web/SaaS Express + React) :

1. **Forme Web / AI Studio exacte visible sur la capture (`Composants/App.tsx`, lignes 158–215 & 450–484)** :
   - Intégrée directement comme section `<footer ...>` (*Bottom Composer*) dans `src/client/App.tsx`.
   - Contient :
     - Un `<textarea ref={textareaRef} rows={2} value={input} ... />` avec le placeholder exact :
       `Saisissez votre commande d’audit ou sélectionnez via Démarrer... (Entrée pour envoyer)`
     - Une barre d'actions inférieure séparée par une bordure fine (`border-t`) :
       - À gauche : `<DemarrerMenu onInsertCommand={handleInsertCommand} disabled={sending} />`
       - À droite : bouton `<button disabled={!input.trim() || sending}>Envoyer</button>` avec icône `Send`.
   - Connectée à `src/client/api.ts` (`api.createConversation`, `api.sendMessage`) qui appelle le serveur Express `server.ts` → `server/n8nService.ts`.

2. **Forme modulaire Electron AIONUI (`Composants/N8nSendBox.tsx` & `Composants/N8nChat.tsx`)** :
   - Présente dans `Migration micro service n8n/frontend/N8nSendBox.tsx` (158 lignes).
   - S'appuie sur le composant générique `<SendBox />` d'AIONUI (`@/renderer/components/sendbox`, absent de ce checkout Web mais dont le contrat de props est préservé) :
     ```tsx
     <SendBox
       value={input}
       onChange={setInput}
       onSend={handleSend}
       disabled={sending}
       placeholder="..."
       tools={<DemarrerMenuButton onInsertCommand={handleInsertCommand} disabled={sending} />}
     />
     ```
   - Destinée à être utilisée dans `G:\Aionui_client` (Electron + Arco Design + `ipcBridge`).

> **Note de disponibilité dans ce checkout :** `src/renderer/components/sendbox.tsx` (version Electron générique) n'est pas présent dans ce dépôt Web, mais `N8nSendBox.tsx` et le Bottom Composer de `App.tsx` fournissent à la fois le contrat de composant cible et le rendu visuel exact attendu.

---

## 2. Langage, runtime et librairies utilisées

| Couche | Technologies (Forme Web `App.tsx`) | Technologies (Forme Electron `N8nSendBox.tsx`) |
|---|---|---|
| **Langage** | TypeScript (strict), TSX | TypeScript (strict), TSX |
| **Framework UI** | React 19 (`useState`, `useRef`, `useEffect`, `useCallback`, `useMemo`) | React 19 (`useState`, `useCallback`) |
| **Design / Styling** | Tailwind CSS v4 (`@import 'tailwindcss';`) + variables CSS (`--eaudit-primary: #7c1d12`) | UnoCSS + `@arco-design/web-react` (`Message`) + `SendBox` partagé |
| **Icônes** | `lucide-react` (`Send`, `Loader2`, `Copy`, `Check`, etc.) | `@arco-design/web-react` / `@icon-park/react` |
| **i18n** | Libellés français directs | `react-i18next` (`useTranslation`) |
| **Rendu des réponses** | `react-markdown` + `remark-gfm` + `remark-breaks` + `rehype-raw` (`MarkdownMessage.tsx`) | `Markdown.tsx` + `MessageList.tsx` (`useMessageLstCache`) |
| **Transport API** | `fetch` REST authentifié JWT/cookie (`/api/conversations/:id/messages`) via `api.ts` | `fetch` (`http://localhost:3458/api/n8n/execute`) ou `ipcBridge.conversation.sendMessage.invoke` |

---

## 3. Fonctionnement détaillé dans l'environnement source

### 3.1 État local & références (`App.tsx`)
- `input: string` (`useState('')`) : contenu texte courant du `<textarea>`.
- `sending: boolean` (`useState(false)`) : verrouille la zone de saisie (`disabled={sending}` sur `DemarrerMenu` et sur le bouton `Envoyer`), empêche les doubles envois sur `Enter`, et déclenche la bulle de chargement (`"Exécution du workflow n8n en cours..."`).
- `textareaRef: React.RefObject<HTMLTextAreaElement | null>` : permet de redonner automatiquement le focus au champ après insertion d'une commande depuis `DemarrerMenu` ou création d'une nouvelle mission (`handleNewMission`).
- `messagesEndRef: React.RefObject<HTMLDivElement | null>` : déclenche `scrollIntoView({ behavior: 'smooth' })` à chaque mise à jour de `[messages, sending]`.

### 3.2 Collecte des commandes depuis le bouton `Démarrer` (`handleInsertCommand`)
Flux exact dans `App.tsx` (lignes 209–214) et `N8nSendBox.tsx` (lignes 55–57) :
1. L'utilisateur clique sur `▷ Démarrer` dans la barre d'outils sous le `<textarea>`.
2. `DemarrerMenu` ouvre son menu en cascade via `ReactDOM.createPortal(..., document.body)` (`data-submenu-portal`).
3. Lors du clic sur une action (ex. *Programme de travail*, *Cartographie des risques*, *QCM CIA*, etc.), `DemarrerMenu` formate la commande multi-lignes avec `formatCommandWithBullets()` (chaque ligne commençant par `[` est préfixée par `- ` pour le parser markdown/n8n) et appelle `onInsertCommand(command)`.
4. `handleInsertCommand(command)` exécute :
   ```ts
   setInput((prev) => (prev.trim() ? `${prev.trim()}\n${command}` : command));
   setTimeout(() => {
     textareaRef.current?.focus();
   }, 30);
   ```
   - **Point clé :** La commande est **concaténée sur une nouvelle ligne** si du texte existe déjà (permettant d'enchaîner/combiner des blocs), sinon elle remplace le champ vide.
   - Le `setTimeout(..., 30)` laisse le portail `DemarrerMenu` se fermer avant de rendre le focus clavier au `<textarea>` (l'utilisateur peut immédiatement compléter un paramètre ou appuyer sur `Entrée`).

### 3.3 Raccourcis clavier et validation d'envoi
- Dans `App.tsx` (lignes 458–463) :
  - `Enter` sans `Shift` (`e.key === 'Enter' && !e.shiftKey`) → `e.preventDefault(); void handleSend();` (empêche le saut de ligne et soumet le message).
  - `Shift + Enter` → insère un saut de ligne dans le `<textarea>` (indispensable pour éditer les paramètres multi-lignes `[Command]`, `[Processus]`, `[Nb de lignes]`, etc.).
- Garde d'envoi : `const text = input.trim(); if (!text || sending) return;` — bouton `Envoyer` désactivé via `disabled={!input.trim() || sending}`.

### 3.4 Cycle d'envoi et persistance (`handleSend`)
1. **Réinitialisation immédiate** : `setSending(true); setInput('');`
2. **Création paresseuse de conversation** (`App.tsx` lignes 165–171) : si `activeConvId` est `null` (aucune conversation sélectionnée), crée automatiquement une conversation `'Nouvelle mission'` de type `'n8n'` via `api.createConversation('Nouvelle mission')`.
3. **Affichage optimiste** : injecte immédiatement un `MessageItem` temporaire (`id: temp_${Date.now()}`, `role: 'user'`) dans `messages`.
4. **Appel backend** (`api.sendMessage(targetConvId, text)` → `POST /api/conversations/:id/messages`) :
   - Côté serveur (`server.ts` lignes 314–378) :
     - Sauvegarde le message utilisateur dans le store isolé par `userId`.
     - Auto-nomme la conversation si elle s'appelle `'Nouvelle mission'` ou `'New chat'` en extrayant `/\[Command\]\s*=\s*([^\n]+)/i` (ou les 60 premiers caractères).
     - Appelle `executeN8nWorkflow(cleanContent)` (`server/n8nService.ts`, issu de `claraApiService.ts`), qui route vers le bon webhook `https://2dl3ntnj.rpcld.co/webhook/*` et normalise la réponse en Markdown/HTML.
     - Persiste et renvoie `{ userMessage, assistantMessage, conversation }`.
5. **Réconciliation** : remplace `temp_*` par `res.userMessage`, ajoute `res.assistantMessage`, met à jour et trie `conversations` par `updatedAt` décroissant.
6. **Gestion d'erreur & nettoyage garanti** : le bloc `catch` insère un message d'erreur formaté dans le fil ; le bloc `finally` garantit `setSending(false)`.

### 3.5 Interaction avec les autres composants et scripts
| Composant / Script | Rôle par rapport à la zone de chat |
|---|---|
| `DemarrerMenu.tsx` | Fournit les commandes structurées `[Command] = ...` / `[Processus] = ...` injectées dans `input` via `onInsertCommand`. |
| `api.ts` (Web) / `ipcBridge` (Electron) | Transporte le message envoyé depuis la zone de chat vers le backend (`POST /api/conversations/:id/messages` ou `ipcBridge.conversation.sendMessage`). |
| `claraApiService.ts` / `n8nService.ts` | Parse les paires clé-valeur du message, choisit le endpoint n8n (Cases 1–51), et formate la réponse. |
| `MarkdownMessage.tsx` + `index.css` | Affiche les tables et contenus Markdown/HTML retournés par n8n suite à l'envoi. |
| `Public/scripts/conso.js`, `menu.js`, `aionui_menu.js` | Interviennent en aval sur les tableaux DOM générés par la réponse (calculs, sauvegarde, menu contextuel clic droit, export Word via `py_backend`). |

---

## 4. Erreurs critiques à éviter lors de l'intégration dans `Aionui_client`

1. **Ne pas dupliquer le message utilisateur entre `N8nSendBox` et le manager backend (`N8nAgentManager`)** :
   - Dans l'architecture Electron `Aionui_client`, si `N8nSendBox.tsx` appelle `addOrUpdateMessage` pour le message utilisateur **ET** appelle `ipcBridge.conversation.sendMessage.invoke(...)` alors que `N8nAgentManager.sendMessage` appelle aussi `addMessage()`, chaque message apparaît en double (cf. `N8N_PERSISTENCE_ISSUE.md`).
   - En mode Web REST (`App.tsx`), le message temporaire `temp_*` doit être filtré avant d'ajouter `res.userMessage` (`prev.filter((m) => m.id !== optimisticUserMsg.id)`).
2. **Toujours utiliser `try ... finally { setSending(false); }`** :
   - Sans `finally`, la moindre erreur réseau/n8n ou un rejet IPC bloque définitivement le bouton `Envoyer` et `DemarrerMenu` sur un spinner infini (cf. `Doc_activation_workflow_n8n_chat`).
3. **Ne jamais perdre le focus ni écraser la saisie lors de `onInsertCommand`** :
   - Utiliser la mise à jour fonctionnelle `setInput((prev) => prev.trim() ? `${prev.trim()}\n${command}` : command)` plutôt qu'un `setInput(command)` direct qui écraserait une saisie en cours ou utiliserait une closure périmée.
   - Conserver le `setTimeout(..., 30)` sur `textareaRef.current?.focus()` pour que la fermeture du portail `DemarrerMenu` ne vole pas le focus.
4. **Ne pas bloquer les sauts de ligne `Shift + Enter` dans le `<textarea>`** :
   - Les commandes E-audit transmises à `claraApiService.ts` sont multi-lignes (`- [Command] = ...`, `- [Processus] = ...`, `- [Nb de lignes] = ...`). `e.key === 'Enter' && !e.shiftKey` est impératif.
5. **Respecter la marge inférieure (`mb-60px`) dans les `SendBox` Electron (`Aionui_client`)** :
   - Dans la variante Electron Claraverse (`CHAT_UI_MODIFICATIONS.md`), les boutons d'action placés sous le champ de saisie sont masqués si le conteneur `SendBox` conserve `mb-16px` au lieu de `mb-60px`.
6. **Brancher `useMessageLstCache(conversation_id)` dans `N8nChat.tsx` (Electron)** :
   - Sans ce hook, les messages envoyés depuis `N8nSendBox.tsx` disparaissent au rafraîchissement ou changement d'onglet même s'ils sont enregistrés en SQLite.
7. **Éviter la dépendance circulaire de type sur `input` vide ou en cours d'envoi** :
   - En Web, `DemarrerMenu` doit recevoir `disabled={sending}` (et non `disabled={!!input}`) pour permettre l'ajout séquentiel de commandes, tout en désactivant l'envoi via `disabled={!input.trim() || sending}`.
8. **Ne pas conserver une URL backend hardcodée (`http://localhost:3458/...`) en Web/Cloud** :
   - La version `Migration micro service n8n/frontend/N8nSendBox.tsx` pointe en dur vers `http://localhost:3458/api/n8n/execute`. En Web (`App.tsx`/`api.ts`), toujours utiliser des routes relatives `/api/conversations/:id/messages` (ou `ipcBridge` en Electron `Aionui_client`).
