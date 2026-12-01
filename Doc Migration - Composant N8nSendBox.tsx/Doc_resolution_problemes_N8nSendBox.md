# Synthèse des Dossiers de Résolution de Problèmes — Zone de chat (`N8nSendBox.tsx` / Composer `App.tsx`)

Ce document synthétise les incidents et correctifs documentés dans le projet `[AIONUI]` concernant la zone de saisie du chat, l'envoi des messages, l'affichage Claraverse et l'activation du workflow n8n.

**Sources analysées dans `[AIONUI]` :**
- `Doc_systeme_sauvegarde/PROBLEMES_ET_SOLUTIONS/N8N_PERSISTENCE_ISSUE.md`
- `Doc_systeme_sauvegarde/PROBLEMES_ET_SOLUTIONS/CHAT_UI_MODIFICATIONS.md` & `MODIFICATIONS_UI_CHAT.md`
- `Doc_activation_workflow_n8n_chat/10_MEMO_RESOLUTION_COMPLETE.md`
- `Doc_probleme_admin_button/03_CORRECTIF_APPLIQUE.md`
- `SUCCES_NEW_CHAT_N8N.md`

---

## 1. Perte des messages après rafraîchissement et doublons (`N8N_PERSISTENCE_ISSUE.md`)
- **Symptômes :** Les messages envoyés depuis `N8nSendBox.tsx` et les tables retournées par n8n disparaissaient après changement de page ou redémarrage ; parfois le message utilisateur apparaissait en double.
- **Causes racines :**
  1. `N8nSendBox.tsx` utilisait un `fetch()` direct vers `localhost:3458` au lieu de passer par `ipcBridge.conversation.sendMessage` / `N8nAgentManager`.
  2. `N8nChat.tsx` n'appelait pas `useMessageLstCache(conversation_id)` pour recharger les messages depuis SQLite.
  3. Lors du passage à `N8nAgentManager`, `N8nSendBox.tsx` ajoutait encore manuellement le message utilisateur en état local alors que le manager l'ajoutait déjà en base.
- **Solutions retenues :**
  - Côté Electron : confier la sauvegarde utilisateur + assistant à `N8nAgentManager` (`addMessage()`), simplifier `N8nSendBox.tsx` (placeholder + `ipcBridge.conversation.sendMessage.invoke`), et appeler `useMessageLstCache(conversation_id)` dans `N8nChat.tsx`.
  - Côté Web (`App.tsx`) : message optimiste `temp_*` filtré dès réception de `{ userMessage, assistantMessage }` persistés côté Express (`/api/conversations/:id/messages`).

## 2. Boutons sous la zone de saisie masqués & layout Claraverse (`CHAT_UI_MODIFICATIONS.md`, `MODIFICATIONS_UI_CHAT.md`)
- **Symptôme :** Dans les composants `*SendBox.tsx` (dont `N8nSendBox.tsx`), les boutons d'action situés sous la zone de saisie (comme le bouton `Démarrer`) étaient rognés ou masqués.
- **Solution appliquée :**
  - Augmenter la marge inférieure de `mb-16px` à `mb-60px` sur les conteneurs `SendBox` Electron.
  - Centrer la zone de saisie (66% de largeur sur desktop / `max-w-4xl` en Web) avec bouton `Envoyer` aligné à droite et barre d'outils (`DemarrerMenu`) alignée sous le `<textarea>`.
  - Aligner les messages utilisateur à droite (bulle bordeaux `#7c1d12` en Web, décalage 33% / max 75% en Electron) et styliser les tableaux Markdown/HTML (`.prose table`).

## 3. Bouton « Envoyer » bloqué sur spinner infini & clé legacy (`Doc_activation_workflow_n8n_chat/`, `Doc_probleme_admin_button/`)
- **Symptômes :**
  1. Au clic sur « Envoyer », le spinner de chargement tournait indéfiniment sans créer la conversation n8n.
  2. Le problème disparaissait uniquement après avoir cliqué sur « Admin ».
- **Causes racines :**
  1. `config.json` persistait une ancienne clé `"custom:builtin-n8n-workflow"` qui écrasait la valeur par défaut `'n8n'`, faisant basculer l'envoi vers la branche ACP au lieu de n8n.
  2. Absence de bloc `finally { setLoading(false); }`.
  3. Race condition dans `useGuidAgentSelection.ts` : `if (!availableAgents || availableAgents.length === 0)` traitait `undefined` (chargement IPC en cours) comme une liste vide.
- **Solutions retenues :**
  - Type guard unifié `isN8nType()` + migration automatique des clés legacy.
  - Encapsulation systématique de l'envoi dans `try { ... } catch { ... } finally { setSending(false); }` (appliqué dans `App.tsx` et `N8nSendBox.tsx`).
  - Distinction stricte `if (availableAgents === undefined) return;`.

## 4. Flux « Nouvelle mission / New Chat » vers une conversation prête pour n8n (`SUCCES_NEW_CHAT_N8N.md`)
- **Problème résolu :** Le bouton « New Chat » redirigeait vers `/guid` au lieu d'ouvrir immédiatement une zone de chat prête à recevoir les commandes de `DemarrerMenu`.
- **Solution :** Création directe d'une conversation `type: 'n8n'` (`handleNewMission` dans `App.tsx` ou `handleCreateN8nConversation` dans `sider.tsx`), sélection active immédiate et focus automatique sur `textareaRef.current?.focus()`.
