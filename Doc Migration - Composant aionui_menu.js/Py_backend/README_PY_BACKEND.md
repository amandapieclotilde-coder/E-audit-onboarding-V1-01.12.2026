# Dossier `Py_backend` — État dans le dépôt source & Dépendances

## Constat dans ce dépôt GitHub (`AIONUI`)
Le sous-module Git **`py_backend/`** n'est **pas inclus** dans ce snapshot du dépôt (voir les traces documentaires dans `Doc push to github/ANALYSE_TECHNIQUE_PROBLEMES.md` et `Doc push to github/MEMO_COMPLET_PUSH_GITHUB.md` qui mentionnent le submodule `py_backend` non tracké lors du push GitHub).

## Rôle de `py_backend` vis-à-vis de `ClaraApiservice.tsx` et `Public/scripts/`
1. **`claraApiService.ts`** n'appelle **pas** directement `py_backend` en HTTP : il communique avec les webhooks n8n Cloud (`https://2dl3ntnj.rpcld.co/webhook/*`) ou génère des sentinelles/templates locaux.
2. **Interaction indirecte via `Public/scripts/menu.js`** : lorsque `claraApiService.ts` retourne les tableaux Markdown/HTML dans le chat, le menu contextuel `public/scripts/menu.js` (Version 9.3) propose des actions d'export Word qui tentent d'appeler un serveur Python local sur le port `5000` :
   - `POST http://localhost:5000/api/word/export`
   - `POST http://localhost:5000/api/word/export-rapport`
   - `POST http://localhost:5000/api/word/export-frap`
3. **Fallback JS intégré** : `menu.js` intègre un fallback JavaScript pur (`docx` / `JSZip` / `xlsx`) lorsque le backend Python `http://localhost:5000` ne répond pas.
4. **Scripts Python présents à la racine du dépôt** : les fichiers `*.py` à la racine du projet (`add_e_revision_modes.py`, `add_e_data_analyst.py`, etc.) sont des scripts utilitaires de génération/maintenance du menu `DemarrerMenu` et ne sont pas un serveur runtime.

## Action requise lors de la copie vers `G:\Aionui_client`
Si vous souhaitez conserver l'export Word haute fidélité via Python sur votre poste local Windows :
- Copier manuellement le contenu du dossier local `H:\...\py_backend` vers `G:\Aionui_client\py_backend` (ou vérifier si `Aionui_client` possède déjà un service d'export Word côté Node.js/Python sur le port `5000`).
