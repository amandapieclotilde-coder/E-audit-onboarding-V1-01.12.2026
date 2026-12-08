import { useMemo, useState } from 'react';
import {
  AlertCircle,
  Check,
  CheckCircle2,
  Code2,
  Copy,
  Download,
  ExternalLink,
  FileCode2,
  Loader2,
  Play,
  Workflow,
} from 'lucide-react';
import {
  DEFAULT_GOOGLE_SHEET_GID,
  DEFAULT_GOOGLE_SHEET_ID,
  N8nConfig,
  buildWebhookUrl,
  generateSessionId,
  sendStartToN8n,
} from '../utils/n8nClient';
import { buildN8nOnboardingWorkflow } from '../utils/n8nWorkflowGenerator';
import { buildStandaloneHtmlWithN8n } from '../utils/standaloneHtmlGenerator';

interface N8nWorkflowViewProps {
  config: N8nConfig;
  onUpdateConfig: (next: N8nConfig) => void;
}

type ArtifactTab = 'workflow' | 'html' | 'guide';

const SHEET_COLUMNS = [
  { col: 'A', name: 'no', role: 'Index incrémental de session' },
  { col: 'B', name: 'client', role: 'Nom / organisation (et email)' },
  { col: 'C', name: 'session', role: 'Clé unique session_id (EA-...)' },
  { col: 'D', name: 'Scene 1', role: 'Réponse Q1 (fonction)' },
  { col: 'E', name: 'Scene 2', role: 'Réponse Q2 (secteur)' },
  { col: 'F', name: 'Scene 3', role: 'Réponse Q3 (pain_points)' },
  { col: 'G', name: 'Scene 4', role: 'Réponse Q4 (etapes)' },
  { col: 'H', name: 'Scene 5', role: 'Réponse Q5 (processus)' },
  { col: 'I', name: 'Scene 6', role: 'Réponse Q6 (documents)' },
  { col: 'J', name: 'Scene 7', role: 'Réponse Q7 (demo) + Commandes finales' },
];

const HTTP_NODES_LIST = [
  {
    id: 'HTTP Request 1',
    branch: 'Start (Init)',
    method: 'GET',
    endpoint: 'sheets.googleapis.com/v4/spreadsheets/{id}/values/scenario_n8n!A:J',
    purpose: 'Lire les lignes existantes de scenario_n8n et vérifier les en-têtes',
  },
  {
    id: 'HTTP Request 2',
    branch: 'Start (Init)',
    method: 'POST',
    endpoint: 'sheets.googleapis.com/v4/spreadsheets/{id}/values:batchUpdate',
    purpose: 'Créer la ligne initiale (no, client, session, Scene 1..7)',
  },
  {
    id: 'HTTP Request 3',
    branch: 'Step (Intermédiaire)',
    method: 'GET',
    endpoint: 'sheets.googleapis.com/v4/spreadsheets/{id}/values/scenario_n8n!A:C',
    purpose: 'Localiser la ligne correspondant à session (colonne C)',
  },
  {
    id: 'HTTP Request 4',
    branch: 'Step (Intermédiaire)',
    method: 'POST',
    endpoint: 'sheets.googleapis.com/v4/spreadsheets/{id}/values:batchUpdate',
    purpose: 'Enregistrer la réponse structurée dans scenario_n8n!D..J',
  },
  {
    id: 'HTTP Request 5',
    branch: 'Complete (Finale)',
    method: 'POST',
    endpoint: 'sheets.googleapis.com/v4/spreadsheets/{id}/values:batchUpdate',
    purpose: 'Finaliser Scene 7 (colonne J) avec les commandes générées',
  },
  {
    id: 'HTTP Request 6',
    branch: 'Complete (Finale)',
    method: 'POST',
    endpoint: 'www.googleapis.com/upload/drive/v3/files?uploadType=multipart',
    purpose: 'Sauvegarder le dossier JSON complet dans Google Drive',
  },
];

export function N8nWorkflowView({ config, onUpdateConfig }: N8nWorkflowViewProps) {
  const [activeTab, setActiveTab] = useState<ArtifactTab>('workflow');
  const [copiedType, setCopiedType] = useState<'workflow' | 'html' | null>(null);
  const [testState, setTestState] = useState<{
    status: 'idle' | 'loading' | 'success' | 'error';
    message: string;
  }>({ status: 'idle', message: '' });

  const webhookUrl = buildWebhookUrl(config);
  const sheetUrl = `https://docs.google.com/spreadsheets/d/${config.spreadsheetId || DEFAULT_GOOGLE_SHEET_ID}/edit?gid=${DEFAULT_GOOGLE_SHEET_GID}#gid=${DEFAULT_GOOGLE_SHEET_GID}`;

  const workflowJsonString = useMemo(() => {
    const wf = buildN8nOnboardingWorkflow({
      baseUrl: config.baseUrl,
      webhookSlug: config.webhookSlug,
      spreadsheetId: config.spreadsheetId,
      sheetTabName: config.sheetTabName,
      driveFolderId: config.driveFolderId,
    });
    return JSON.stringify(wf, null, 2);
  }, [
    config.baseUrl,
    config.webhookSlug,
    config.spreadsheetId,
    config.sheetTabName,
    config.driveFolderId,
  ]);

  const standaloneHtmlString = useMemo(
    () => buildStandaloneHtmlWithN8n(config),
    [config],
  );

  const handleCopy = async (content: string, kind: 'workflow' | 'html') => {
    try {
      await navigator.clipboard.writeText(content);
      setCopiedType(kind);
      setTimeout(() => {
        setCopiedType((c) => (c === kind ? null : c));
      }, 2000);
    } catch {
      const ta = document.createElement('textarea');
      ta.value = content;
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      document.body.removeChild(ta);
      setCopiedType(kind);
      setTimeout(() => {
        setCopiedType((c) => (c === kind ? null : c));
      }, 2000);
    }
  };

  const handleDownload = (content: string, filename: string, mime: string) => {
    const blob = new Blob([content], { type: mime });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handleTestWebhook = async () => {
    setTestState({ status: 'loading', message: 'Envoi de la requête test...' });
    const res = await sendStartToN8n(config, generateSessionId(), {});
    if (res.ok) {
      setTestState({
        status: 'success',
        message:
          res.data?.message ||
          `Webhook actif (HTTP ${res.status ?? 200}) — session initialisée.`,
      });
    } else {
      setTestState({
        status: 'error',
        message: `${res.error || 'Webhook inactif'}. Vérifiez que le workflow JSON est importé dans n8n et que l’interrupteur Active (en haut à droite) est activé.`,
      });
    }
  };

  return (
    <div data-demo-id="page-n8n" className="space-y-6">
      {/* Header & Webhook Settings */}
      <section data-demo-id="n8n-webhook-config" className="rounded-xl border border-zinc-200 bg-white p-5 sm:p-6 dark:border-zinc-800 dark:bg-zinc-900">
        <div className="flex flex-wrap items-start justify-between gap-4 border-b border-zinc-200 pb-4 dark:border-zinc-800">
          <div>
            <h1 className="font-display text-lg font-semibold text-zinc-900 dark:text-zinc-100">
              Intégration n8n & Google Sheets / Drive
            </h1>
            <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
              Modélisation Scene 14 : initialisation, automatisation intermédiaire par scène et export final dans Google Drive.
            </p>
          </div>

          <button
            type="button"
            data-demo-id="n8n-test-btn"
            onClick={handleTestWebhook}
            disabled={testState.status === 'loading'}
            className="inline-flex items-center gap-2 rounded-lg bg-[#7B1E3A] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#64162e] disabled:opacity-50 whitespace-nowrap shrink-0 cursor-pointer"
          >
            {testState.status === 'loading' ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            ) : (
              <Play className="h-3.5 w-3.5" />
            )}
            <span>Tester le Webhook</span>
          </button>
        </div>

        <div data-demo-id="n8n-env-fields" className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label
              htmlFor="n8n-base-url"
              className="block text-xs font-medium text-zinc-700 dark:text-zinc-300"
            >
              URL de base n8n
            </label>
            <input
              id="n8n-base-url"
              type="url"
              value={config.baseUrl}
              onChange={(e) =>
                onUpdateConfig({ ...config, baseUrl: e.target.value })
              }
              placeholder="https://2dl3ntnj.rpcld.co"
              className="mt-1.5 w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 font-mono text-xs text-zinc-900 focus:border-[#7B1E3A] focus:outline-none dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100"
            />
          </div>

          <div>
            <label
              htmlFor="n8n-webhook-slug"
              className="block text-xs font-medium text-zinc-700 dark:text-zinc-300"
            >
              Chemin Webhook
            </label>
            <div className="mt-1.5 flex items-center gap-2">
              <div className="flex rounded-lg border border-zinc-300 bg-zinc-50 p-0.5 dark:border-zinc-700 dark:bg-zinc-950">
                <button
                  type="button"
                  onClick={() => onUpdateConfig({ ...config, mode: 'prod' })}
                  className={`rounded-md px-2.5 py-1 text-xs font-medium transition-colors cursor-pointer ${
                    config.mode === 'prod'
                      ? 'bg-white text-zinc-900 shadow-xs dark:bg-zinc-800 dark:text-zinc-100'
                      : 'text-zinc-500 dark:text-zinc-400'
                  }`}
                >
                  Prod
                </button>
                <button
                  type="button"
                  onClick={() => onUpdateConfig({ ...config, mode: 'test' })}
                  className={`rounded-md px-2.5 py-1 text-xs font-medium transition-colors cursor-pointer ${
                    config.mode === 'test'
                      ? 'bg-white text-zinc-900 shadow-xs dark:bg-zinc-800 dark:text-zinc-100'
                      : 'text-zinc-500 dark:text-zinc-400'
                  }`}
                >
                  Test
                </button>
              </div>
              <input
                id="n8n-webhook-slug"
                type="text"
                value={config.webhookSlug}
                onChange={(e) =>
                  onUpdateConfig({ ...config, webhookSlug: e.target.value })
                }
                placeholder="e-audit-onboarding"
                className="min-w-0 flex-1 rounded-lg border border-zinc-300 bg-white px-3 py-2 font-mono text-xs text-zinc-900 focus:border-[#7B1E3A] focus:outline-none dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100"
              />
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between gap-2">
              <label
                htmlFor="gsheet-id"
                className="block text-xs font-medium text-zinc-700 dark:text-zinc-300"
              >
                ID Google Sheet (Spreadsheet ID)
              </label>
              <a
                href={sheetUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1 text-[11px] font-medium text-[#7B1E3A] hover:underline dark:text-[#ff8fa8]"
              >
                <span>Ouvrir la feuille</span>
                <ExternalLink className="h-3 w-3" />
              </a>
            </div>
            <input
              id="gsheet-id"
              type="text"
              value={config.spreadsheetId}
              onChange={(e) =>
                onUpdateConfig({ ...config, spreadsheetId: e.target.value })
              }
              placeholder={DEFAULT_GOOGLE_SHEET_ID}
              className="mt-1.5 w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 font-mono text-xs text-zinc-900 focus:border-[#7B1E3A] focus:outline-none dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100"
            />
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label
                htmlFor="gsheet-tab"
                className="block text-xs font-medium text-zinc-700 dark:text-zinc-300"
              >
                Onglet Google Sheet
              </label>
              <input
                id="gsheet-tab"
                type="text"
                value={config.sheetTabName}
                onChange={(e) =>
                  onUpdateConfig({ ...config, sheetTabName: e.target.value })
                }
                placeholder="scenario_n8n"
                className="mt-1.5 w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 font-mono text-xs text-zinc-900 focus:border-[#7B1E3A] focus:outline-none dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100"
              />
            </div>

            <div>
              <label
                htmlFor="gdrive-folder-id"
                className="block text-xs font-medium text-zinc-700 dark:text-zinc-300"
              >
                ID Dossier Drive (optionnel)
              </label>
              <input
                id="gdrive-folder-id"
                type="text"
                value={config.driveFolderId}
                onChange={(e) =>
                  onUpdateConfig({ ...config, driveFolderId: e.target.value })
                }
                placeholder="Racine Drive"
                className="mt-1.5 w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 font-mono text-xs text-zinc-900 focus:border-[#7B1E3A] focus:outline-none dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100"
              />
            </div>
          </div>

          <div className="sm:col-span-2">
            <label
              htmlFor="n8n-custom-url"
              className="block text-xs font-medium text-zinc-700 dark:text-zinc-300"
            >
              URL Webhook complète (optionnel — remplace Base URL + Chemin si renseignée)
            </label>
            <input
              id="n8n-custom-url"
              type="url"
              value={config.customWebhookUrl}
              onChange={(e) =>
                onUpdateConfig({ ...config, customWebhookUrl: e.target.value })
              }
              placeholder="Ex. : https://2dl3ntnj.rpcld.co/webhook/..."
              className="mt-1.5 w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 font-mono text-xs text-zinc-900 focus:border-[#7B1E3A] focus:outline-none dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100"
            />
          </div>
        </div>

        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-zinc-200 pt-4 dark:border-zinc-800">
          <div className="text-xs text-zinc-600 dark:text-zinc-400">
            Endpoint actif :{' '}
            <code className="rounded bg-zinc-100 px-1.5 py-0.5 font-mono text-[11px] text-zinc-900 dark:bg-zinc-800 dark:text-zinc-100">
              {webhookUrl}
            </code>
          </div>

          <label className="inline-flex items-center gap-2 text-xs font-medium text-zinc-700 dark:text-zinc-300 cursor-pointer">
            <input
              type="checkbox"
              checked={config.enabled}
              onChange={(e) =>
                onUpdateConfig({ ...config, enabled: e.target.checked })
              }
              className="h-4 w-4 accent-[#7B1E3A] rounded"
            />
            <span>Appels API automatiques pendant l’onboarding</span>
          </label>
        </div>

        {testState.status !== 'idle' && (
          <div
            className={`mt-4 flex items-start gap-2.5 rounded-lg border px-3.5 py-2.5 text-xs ${
              testState.status === 'success'
                ? 'border-emerald-200 bg-emerald-50 text-emerald-900 dark:border-emerald-900/50 dark:bg-emerald-950/30 dark:text-emerald-200'
                : testState.status === 'error'
                  ? 'border-amber-200 bg-amber-50 text-amber-900 dark:border-amber-900/50 dark:bg-amber-950/30 dark:text-amber-200'
                  : 'border-zinc-200 bg-zinc-50 text-zinc-700 dark:border-zinc-800 dark:bg-zinc-800/50 dark:text-zinc-300'
            }`}
          >
            {testState.status === 'success' ? (
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400" />
            ) : testState.status === 'error' ? (
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600 dark:text-amber-400" />
            ) : (
              <Loader2 className="mt-0.5 h-4 w-4 shrink-0 animate-spin" />
            )}
            <span>{testState.message}</span>
          </div>
        )}
      </section>

      {/* Artifacts & Code Section */}
      <section data-demo-id="n8n-artifacts-tabs" className="rounded-xl border border-zinc-200 bg-white overflow-hidden dark:border-zinc-800 dark:bg-zinc-900">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-zinc-200 px-5 py-3.5 dark:border-zinc-800">
          <div className="flex items-center gap-1 rounded-lg bg-zinc-100 p-1 dark:bg-zinc-800">
            <button
              type="button"
              onClick={() => setActiveTab('workflow')}
              className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
                activeTab === 'workflow'
                  ? 'bg-white text-zinc-900 shadow-xs dark:bg-zinc-900 dark:text-zinc-100'
                  : 'text-zinc-600 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100'
              }`}
            >
              <Workflow className="h-3.5 w-3.5" />
              <span>Workflow n8n (.json)</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('html')}
              className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
                activeTab === 'html'
                  ? 'bg-white text-zinc-900 shadow-xs dark:bg-zinc-900 dark:text-zinc-100'
                  : 'text-zinc-600 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100'
              }`}
            >
              <FileCode2 className="h-3.5 w-3.5" />
              <span>HTML + Scripts n8n (.html)</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('guide')}
              className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
                activeTab === 'guide'
                  ? 'bg-white text-zinc-900 shadow-xs dark:bg-zinc-900 dark:text-zinc-100'
                  : 'text-zinc-600 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100'
              }`}
            >
              <Code2 className="h-3.5 w-3.5" />
              <span>Architecture & 6 Nœuds HTTP</span>
            </button>
          </div>

          {activeTab !== 'guide' && (
            <div data-demo-id="n8n-export-actions" className="flex items-center gap-2">
              <button
                type="button"
                onClick={() =>
                  handleCopy(
                    activeTab === 'workflow'
                      ? workflowJsonString
                      : standaloneHtmlString,
                    activeTab,
                  )
                }
                className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-300 bg-white px-3 py-1.5 text-xs font-medium text-zinc-800 transition-colors hover:bg-zinc-50 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-200 dark:hover:bg-zinc-700 whitespace-nowrap cursor-pointer"
              >
                {copiedType === activeTab ? (
                  <>
                    <Check className="h-3.5 w-3.5 text-emerald-600" />
                    <span>Copié</span>
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5" />
                    <span>Copier</span>
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={() =>
                  activeTab === 'workflow'
                    ? handleDownload(
                        workflowJsonString,
                        'workflow-e-audit-onboarding-n8n.json',
                        'application/json',
                      )
                    : handleDownload(
                        standaloneHtmlString,
                        'E-Audit_Onboarding_n8n.html',
                        'text/html',
                      )
                }
                className="inline-flex items-center gap-1.5 rounded-lg bg-[#ff8fa8] px-3.5 py-1.5 text-xs font-semibold text-[#1a1a1a] transition-colors hover:bg-[#ff7a98] whitespace-nowrap cursor-pointer"
              >
                <Download className="h-3.5 w-3.5" />
                <span>
                  {activeTab === 'workflow'
                    ? 'Télécharger .json'
                    : 'Télécharger .html'}
                </span>
              </button>
            </div>
          )}
        </div>

        {activeTab === 'workflow' && (
          <div className="p-5">
            <p className="mb-3 text-xs text-zinc-600 dark:text-zinc-400">
              Importez ce fichier JSON directement dans n8n (<em>Workflows → Import from File</em>), liez les 6 nœuds HTTP Request à votre credential{' '}
              <strong className="text-zinc-900 dark:text-zinc-100">
                Google Drive Custom OAuth
              </strong>{' '}
              et sélectionnez votre clé API dans le nœud{' '}
              <strong className="text-zinc-900 dark:text-zinc-100">
                Google Gemini (Flash Lite) - Modéliser Commandes
              </strong>.
            </p>
            <pre className="max-h-[460px] overflow-auto rounded-lg border border-zinc-200 bg-zinc-50 p-4 font-mono text-xs leading-relaxed text-zinc-800 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-200">
              {workflowJsonString}
            </pre>
          </div>
        )}

        {activeTab === 'html' && (
          <div className="p-5">
            <p className="mb-3 text-xs text-zinc-600 dark:text-zinc-400">
              Code HTML autonome complet reprenant le prototype conversationnel et intégrant les appels API <code className="font-mono">fetch</code> vers{' '}
              <code className="font-mono">{webhookUrl}</code> pour les actions <code className="font-mono">start</code>, <code className="font-mono">step</code> et <code className="font-mono">complete</code>.
            </p>
            <pre className="max-h-[460px] overflow-auto rounded-lg border border-zinc-200 bg-zinc-50 p-4 font-mono text-xs leading-relaxed text-zinc-800 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-200">
              {standaloneHtmlString}
            </pre>
          </div>
        )}

        {activeTab === 'guide' && (
          <div className="divide-y divide-zinc-200 p-5 dark:divide-zinc-800">
            <div className="pb-5">
              <h3 className="font-display text-sm font-semibold text-zinc-900 dark:text-zinc-100">
                Les 6 nœuds HTTP Request (Generic Credential Type → OAuth2 API)
              </h3>
              <p className="mt-1 text-xs text-zinc-600 dark:text-zinc-400">
                Tous les nœuds HTTP utilisent le scope <code className="font-mono">https://www.googleapis.com/auth/drive</code> via le credential « Google Drive Custom OAuth ».
              </p>

              <div className="mt-3 overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="border-b border-zinc-200 text-zinc-500 dark:border-zinc-800 dark:text-zinc-400">
                      <th className="py-2 pr-3 font-medium">Nœud</th>
                      <th className="py-2 pr-3 font-medium">Branche Scene 14</th>
                      <th className="py-2 pr-3 font-medium">Méthode</th>
                      <th className="py-2 font-medium">Rôle</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-zinc-200/70 dark:divide-zinc-800/70">
                    {HTTP_NODES_LIST.map((node) => (
                      <tr key={node.id}>
                        <td className="py-2.5 pr-3 font-mono font-medium text-zinc-900 dark:text-zinc-100 whitespace-nowrap">
                          {node.id}
                        </td>
                        <td className="py-2.5 pr-3 text-zinc-700 dark:text-zinc-300 whitespace-nowrap">
                          {node.branch}
                        </td>
                        <td className="py-2.5 pr-3 font-mono text-[#7B1E3A] dark:text-[#ff8fa8]">
                          {node.method}
                        </td>
                        <td className="py-2.5 text-zinc-600 dark:text-zinc-400">
                          {node.purpose}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <p className="mt-3 rounded-lg border border-zinc-200 bg-zinc-50 px-3 py-2 text-[11px] text-zinc-600 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-400">
                <strong className="text-zinc-900 dark:text-zinc-100">Scène finale LLM (Gemini Flash Lite) :</strong>{' '}
                le nœud <code className="font-mono">Google Gemini (Flash Lite) - Modéliser Commandes</code> reçoit le JSON intégral de toutes les scènes précédentes (<code className="font-mono">scenario_n8n!A:J</code> + état de session) et modélise les commandes finales enregistrées en colonne <code className="font-mono">J</code> et sur Google Drive.
              </p>
              <p className="mt-2 rounded-lg border border-zinc-200 bg-zinc-50 px-3 py-2 text-[11px] text-zinc-600 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-400">
                <strong className="text-zinc-900 dark:text-zinc-100">HTTP Request 6 (Raw Content-Type) :</strong>{' '}
                laissez <code className="font-mono">Send Headers</code> désactivé et renseignez{' '}
                <code className="font-mono text-[#7B1E3A] dark:text-[#ff8fa8]">
                  =multipart/related; boundary=&#123;&#123; $(&quot;Code - Préparer Finalisation Scene 7 &amp; Drive&quot;).first().json.boundary &#125;&#125;
                </code>{' '}
                dans le champ <code className="font-mono">Content Type</code> (mode <code className="font-mono">Raw</code>).
              </p>
            </div>

            <div className="pt-5">
              <h3 className="font-display text-sm font-semibold text-zinc-900 dark:text-zinc-100">
                Structure des colonnes Google Sheet (Onglet « {config.sheetTabName || 'scenario_n8n'} » · A:J)
              </h3>
              <div className="mt-3 grid grid-cols-1 gap-x-6 gap-y-2 sm:grid-cols-2">
                {SHEET_COLUMNS.map((item) => (
                  <div
                    key={item.col}
                    className="flex items-baseline justify-between gap-3 border-b border-zinc-100 py-1.5 text-xs dark:border-zinc-800/60"
                  >
                    <span className="font-mono font-medium text-zinc-900 dark:text-zinc-100">
                      <span className="mr-2 text-[#7B1E3A] dark:text-[#ff8fa8]">
                        {item.col}
                      </span>
                      {item.name}
                    </span>
                    <span className="text-right text-zinc-500 dark:text-zinc-400">
                      {item.role}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </section>
    </div>
  );
}
