# Note sur Py_backend — Zone de chat (`N8nSendBox.tsx` / Composer `App.tsx`)

## État dans ce dépôt source `[AIONUI]`

- Le répertoire `py_backend/` (et `.gitmodules`) est **absent** de ce checkout du dépôt GitHub ; les fichiers Python backend ne sont donc pas présents physiquement dans le workspace courant.
- **Dépendance directe de la zone de chat** : **aucune**. La zone de saisie de messages (`App.tsx` lignes 450–484 et `N8nSendBox.tsx`) communique uniquement en HTTP/JSON avec le backend Node/Express (`/api/conversations/:id/messages` côté Web ou `http://localhost:3458/api/n8n/execute` / `ipcBridge` côté Electron), qui délègue ensuite à `claraApiService.ts` / `server/n8nService.ts` vers les webhooks `n8n`.

## Dépendance indirecte en aval (post-réception des réponses)

- Une fois la réponse reçue via la zone de chat et rendue en tableau HTML/Markdown dans le fil de discussion (`MarkdownMessage.tsx` / `MessageList`), le script client `Public/scripts/menu.js` (et `aionui_menu.js`) permet à l'utilisateur d'exporter les résultats vers Word via l'API Flask locale de `py_backend` :
  - `POST http://localhost:5000/api/word/export`
  - `POST http://localhost:5000/api/word/export-from-html`
- Les éventuels scripts Python à la racine du dépôt (`*.py`) concernent le patching statique des menus/fichiers lors des itérations historiques et ne s'exécutent pas à l'exécution du chat.
