import {
  AlertCircle,
  CheckCircle2,
  Database,
  ExternalLink,
  Loader2,
  RotateCcw,
  Trash2,
  Workflow,
} from 'lucide-react';
import { ONBOARDING_SCENARIO } from '../data/onboardingScenario';
import {
  AnswersMap,
  MemoryStore,
  formatAnswerDisplay,
  hasAnswerValue,
} from '../utils/commandGenerator';
import {
  DEFAULT_GOOGLE_SHEET_GID,
  DEFAULT_GOOGLE_SHEET_ID,
  N8nConfig,
  N8nSyncEvent,
} from '../utils/n8nClient';

interface ContextSidebarProps {
  inFlow: boolean;
  currentIndex: number;
  answers: AnswersMap;
  memory: MemoryStore;
  autoUseMemory: boolean;
  n8nConfig: N8nConfig;
  sessionId: string;
  syncEvents: N8nSyncEvent[];
  onToggleAutoMemory: () => void;
  onClearMemory: () => void;
  onJumpToQuestion: (index: number) => void;
  onStart: () => void;
  onOpenN8nTab: () => void;
}

const SHORT_LABELS: Record<string, string> = {
  fonction: 'Fonction',
  secteur: 'Secteur',
  pain_points: 'Points de friction',
  etapes: 'Étapes ciblées',
  processus: 'Processus',
  documents: 'Documents sources',
  demo: 'Mode Démo',
};

export function ContextSidebar({
  inFlow,
  currentIndex,
  answers,
  memory,
  autoUseMemory,
  n8nConfig,
  sessionId,
  syncEvents,
  onToggleAutoMemory,
  onClearMemory,
  onJumpToQuestion,
  onStart,
  onOpenN8nTab,
}: ContextSidebarProps) {
  const { questions } = ONBOARDING_SCENARIO;
  const memoryEntries = Object.entries(memory).filter(([, val]) =>
    hasAnswerValue(val),
  );
  const recentEvents = syncEvents.slice(-10).reverse();

  return (
    <div data-demo-id="settings-mission-context" className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3 lg:items-start">
      {/* Live Mission Context */}
      <div data-demo-id="settings-context-card" className="rounded-xl border border-[var(--ea-border)] bg-[var(--ea-surface)] p-5">
        <div className="flex items-center justify-between gap-2 pb-3 border-b border-[var(--ea-border)]">
          <h2 className="font-display text-sm font-semibold text-[var(--ea-fg)]">
            Contexte de mission
          </h2>
          <span className="font-mono text-xs text-[var(--ea-fg-muted)] tabular-nums">
            {inFlow
              ? `${Math.min(currentIndex, questions.length)}/${questions.length}`
              : 'Prêt'}
          </span>
        </div>

        <dl className="divide-y divide-zinc-200/80 dark:divide-zinc-800/80">
          {questions.map((q, idx) => {
            const ans = answers[q.id];
            const display = formatAnswerDisplay(ans);
            const isCurrent = inFlow && idx === currentIndex;
            const isAnswered = idx < currentIndex || hasAnswerValue(ans);

            return (
              <div key={q.id} className="py-3 first:pt-3.5 last:pb-0">
                <dt className="flex items-center justify-between gap-2 text-xs text-zinc-500 dark:text-zinc-400">
                  <span
                    className={
                      isCurrent
                        ? 'font-semibold text-[#7B1E3A] dark:text-[#ff8fa8]'
                        : ''
                    }
                  >
                    {SHORT_LABELS[q.id] ?? q.id}
                  </span>
                  {inFlow && isAnswered && !isCurrent && (
                    <button
                      type="button"
                      onClick={() => onJumpToQuestion(idx)}
                      className="text-[11px] font-medium text-zinc-500 underline decoration-zinc-300 underline-offset-2 hover:text-zinc-900 dark:text-zinc-400 dark:decoration-zinc-700 dark:hover:text-zinc-100 cursor-pointer"
                    >
                      Éditer
                    </button>
                  )}
                </dt>
                <dd className="mt-1 text-sm text-zinc-900 dark:text-zinc-100">
                  {display ? (
                    <span className="font-medium leading-snug">{display}</span>
                  ) : ans?.skipped ? (
                    <span className="text-xs italic text-zinc-400 dark:text-zinc-500">
                      Ignoré
                    </span>
                  ) : isCurrent ? (
                    <span className="text-xs text-[#7B1E3A] dark:text-[#ff8fa8]">
                      En cours de saisie…
                    </span>
                  ) : (
                    <span className="text-xs text-zinc-400 dark:text-zinc-600">
                      —
                    </span>
                  )}
                </dd>
              </div>
            );
          })}
        </dl>

        {!inFlow && (
          <div className="mt-4 border-t border-zinc-200 pt-4 dark:border-zinc-800">
            <button
              type="button"
              onClick={onStart}
              className="w-full rounded-lg border border-zinc-300 bg-zinc-50 px-3 py-2 text-xs font-semibold text-zinc-800 transition-colors hover:bg-zinc-100 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-200 dark:hover:bg-zinc-700 cursor-pointer"
            >
              Lancer le questionnaire
            </button>
          </div>
        )}
      </div>

      {/* n8n Sync Status Panel */}
      <div data-demo-id="settings-sync-card" className="rounded-xl border border-[var(--ea-border)] bg-[var(--ea-surface)] p-5">
        <div className="flex items-center justify-between gap-2 pb-3 border-b border-[var(--ea-border)]">
          <div className="flex items-center gap-2">
            <Workflow className="h-4 w-4 text-[var(--ea-prose-accent)]" />
            <h2 className="font-display text-sm font-semibold text-[var(--ea-fg)]">
              Synchronisation n8n
            </h2>
          </div>
          <button
            type="button"
            onClick={onOpenN8nTab}
            className="text-xs font-medium text-[#7B1E3A] hover:underline dark:text-[#ff8fa8] cursor-pointer"
          >
            Configurer
          </button>
        </div>

        <div className="mt-3 space-y-2 text-xs">
          <div className="flex items-center justify-between gap-2">
            <span className="text-zinc-500 dark:text-zinc-400">Serveur</span>
            <span className="font-mono text-[11px] text-zinc-800 dark:text-zinc-200 truncate max-w-[190px]">
              {n8nConfig.baseUrl.replace(/^https?:\/\//, '')}
            </span>
          </div>
          <div className="flex items-center justify-between gap-2">
            <span className="text-zinc-500 dark:text-zinc-400">Google Sheet</span>
            <a
              href={`https://docs.google.com/spreadsheets/d/${n8nConfig.spreadsheetId || DEFAULT_GOOGLE_SHEET_ID}/edit?gid=${DEFAULT_GOOGLE_SHEET_GID}#gid=${DEFAULT_GOOGLE_SHEET_GID}`}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1 font-mono text-[11px] text-[#7B1E3A] hover:underline dark:text-[#ff8fa8]"
            >
              <span>{n8nConfig.sheetTabName || 'scenario_n8n'}</span>
              <ExternalLink className="h-3 w-3" />
            </a>
          </div>
          {sessionId && (
            <div className="flex items-center justify-between gap-2">
              <span className="text-zinc-500 dark:text-zinc-400">Session</span>
              <span className="font-mono text-[11px] text-zinc-800 dark:text-zinc-200 tabular-nums">
                {sessionId}
              </span>
            </div>
          )}
        </div>

        {recentEvents.length > 0 ? (
          <ul className="mt-3 divide-y divide-zinc-200/80 border-t border-zinc-200 pt-2 dark:divide-zinc-800/80 dark:border-zinc-800">
            {recentEvents.map((ev) => (
              <li key={ev.id} className="flex items-start gap-2 py-2 text-xs">
                {ev.status === 'pending' ? (
                  <Loader2 className="mt-0.5 h-3.5 w-3.5 shrink-0 animate-spin text-zinc-500" />
                ) : ev.status === 'success' ? (
                  <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-600 dark:text-emerald-400" />
                ) : (
                  <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-600 dark:text-amber-400" />
                )}
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-medium text-zinc-800 dark:text-zinc-200">
                      {ev.label}
                    </span>
                    <span className="font-mono text-[10px] text-zinc-400 tabular-nums">
                      {ev.timestamp}
                    </span>
                  </div>
                  <p className="mt-0.5 text-[11px] text-zinc-500 dark:text-zinc-400 truncate">
                    {ev.message}
                  </p>
                </div>
              </li>
            ))}
          </ul>
        ) : (
          <p className="mt-3 border-t border-zinc-200 pt-3 text-xs leading-relaxed text-zinc-500 dark:border-zinc-800 dark:text-zinc-400">
            {n8nConfig.enabled
              ? 'Les appels Webhook (start, step, complete) se déclencheront automatiquement pendant le parcours.'
              : 'Synchronisation automatique désactivée dans la configuration n8n.'}
          </p>
        )}
      </div>

      {/* Memory / Injection Rules Panel */}
      <div data-demo-id="settings-memory-card" className="rounded-xl border border-[var(--ea-border)] bg-[var(--ea-surface)] p-5">
        <div className="flex items-center justify-between gap-2 pb-3 border-b border-[var(--ea-border)]">
          <div className="flex items-center gap-2">
            <Database className="h-4 w-4 text-[var(--ea-prose-accent)]" />
            <h2 className="font-display text-sm font-semibold text-[var(--ea-fg)]">
              Mémoire utilisateur
            </h2>
          </div>
          {memoryEntries.length > 0 && (
            <button
              type="button"
              onClick={onClearMemory}
              title="Effacer la mémoire enregistrée"
              className="inline-flex items-center gap-1 text-xs font-medium text-zinc-500 hover:text-red-600 dark:text-zinc-400 dark:hover:text-red-400 cursor-pointer"
            >
              <Trash2 className="h-3.5 w-3.5" />
              <span>Effacer</span>
            </button>
          )}
        </div>

        <div className="mt-3.5 flex items-center justify-between gap-3">
          <div className="text-xs leading-relaxed text-zinc-600 dark:text-zinc-400">
            Pré-remplir et sauter les questions déjà connues
          </div>
          <button
            type="button"
            role="switch"
            aria-checked={autoUseMemory}
            onClick={onToggleAutoMemory}
            className={`relative inline-flex h-5 w-9 shrink-0 items-center rounded-full transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#7B1E3A] cursor-pointer ${
              autoUseMemory
                ? 'bg-[#7B1E3A]'
                : 'bg-zinc-300 dark:bg-zinc-700'
            }`}
          >
            <span
              className={`inline-block h-3.5 w-3.5 transform rounded-full bg-white transition-transform ${
                autoUseMemory ? 'translate-x-4.5' : 'translate-x-1'
              }`}
            />
          </button>
        </div>

        {memoryEntries.length > 0 ? (
          <dl className="mt-4 divide-y divide-zinc-200/80 border-t border-zinc-200 pt-2 dark:divide-zinc-800/80 dark:border-zinc-800">
            {memoryEntries.map(([key, val]) => (
              <div key={key} className="py-2">
                <dt className="font-mono text-[11px] text-zinc-500 dark:text-zinc-400">
                  {key}
                </dt>
                <dd className="mt-0.5 text-xs font-medium text-zinc-800 dark:text-zinc-200">
                  {formatAnswerDisplay(val)}
                </dd>
              </div>
            ))}
          </dl>
        ) : (
          <p className="mt-3 border-t border-zinc-200 pt-3 text-xs leading-relaxed text-zinc-500 dark:border-zinc-800 dark:text-zinc-400">
            Aucune donnée mémorisée. Vos réponses clés (fonction, secteur,
            processus) seront enregistrées localement au fil du parcours.
          </p>
        )}

        {inFlow && memoryEntries.length > 0 && (
          <button
            type="button"
            onClick={() => {
              onClearMemory();
              onJumpToQuestion(0);
            }}
            className="mt-3 inline-flex items-center gap-1.5 text-xs font-medium text-zinc-600 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100 cursor-pointer"
          >
            <RotateCcw className="h-3 w-3" />
            <span>Reprendre tout depuis zéro</span>
          </button>
        )}
      </div>
    </div>
  );
}
