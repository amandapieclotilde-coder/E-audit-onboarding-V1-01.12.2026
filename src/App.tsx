import { useEffect, useRef, useState } from 'react';
import { Play, Settings } from 'lucide-react';
import { CommandExecutionView } from './components/CommandExecutionView';
import { ContextSidebar } from './components/ContextSidebar';
import { ConversationFlow } from './components/ConversationFlow';
import { Header } from './components/Header';
import { N8nWorkflowView } from './components/N8nWorkflowView';
import { WelcomeView } from './components/WelcomeView';
import {
  ONBOARDING_SCENARIO,
  PhaseId,
  ScenarioQuestion,
} from './data/onboardingScenario';
import {
  AnswersMap,
  GeneratedCommand,
  MemoryStore,
  QuestionAnswer,
  clearMemoryStore,
  findNextQuestionIndex,
  generateCommandChain,
  hasAnswerValue,
  loadMemoryStore,
  saveMemoryKey,
} from './utils/commandGenerator';
import {
  N8nActionType,
  N8nConfig,
  N8nSyncEvent,
  buildScenarioStateJson,
  generateSessionId,
  loadN8nConfig,
  requestGeminiCommandModeling,
  saveN8nConfig,
  sendCompleteToN8n,
  sendStartToN8n,
  sendStepToN8n,
} from './utils/n8nClient';

const THEME_STORAGE_KEY = 'e_audit_theme_v1';

type WorkspaceTab = 'onboarding' | 'execution' | 'n8n' | 'settings';

function formatClockTime(): string {
  return new Date().toLocaleTimeString('fr-FR', {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  });
}

export default function App() {
  const { questions } = ONBOARDING_SCENARIO;

  const [isDark, setIsDark] = useState<boolean>(() => {
    try {
      const saved = localStorage.getItem(THEME_STORAGE_KEY);
      if (saved === 'dark') return true;
      if (saved === 'light') return false;
    } catch {
      // Ignore
    }
    return (
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-color-scheme: dark)').matches
    );
  });

  const [activeTab, setActiveTab] = useState<WorkspaceTab>('onboarding');
  const [currentIndex, setCurrentIndex] = useState<number>(-1);
  const [isCaseStudyActive, setIsCaseStudyActive] = useState<boolean>(false);
  const [answers, setAnswers] = useState<AnswersMap>({});
  const [memory, setMemory] = useState<MemoryStore>(() => loadMemoryStore());
  const [autoUseMemory, setAutoUseMemory] = useState<boolean>(true);

  const [n8nConfig, setN8nConfig] = useState<N8nConfig>(() => loadN8nConfig());
  const [sessionId, setSessionId] = useState<string>('');
  const [syncEvents, setSyncEvents] = useState<N8nSyncEvent[]>([]);
  const [contextualInsights, setContextualInsights] = useState<
    Record<string, string>
  >({});
  const [driveResult, setDriveResult] = useState<{
    fileName?: string;
    webLink?: string;
  } | null>(null);
  const [llmModeling, setLlmModeling] = useState<{
    status: 'idle' | 'loading' | 'success' | 'error';
    source?: 'n8n-gemini' | 'server-gemini';
    model?: string;
    resumeIntro?: string;
    directivesAudit?: string;
    commands?: GeneratedCommand[];
    error?: string;
  }>({ status: 'idle' });
  const startPromiseRef = useRef<Promise<void> | null>(null);

  useEffect(() => {
    const root = document.documentElement;
    if (isDark) {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    try {
      localStorage.setItem(THEME_STORAGE_KEY, isDark ? 'dark' : 'light');
    } catch {
      // Ignore
    }
  }, [isDark]);

  const handleUpdateN8nConfig = (next: N8nConfig) => {
    setN8nConfig(next);
    saveN8nConfig(next);
  };

  const pushSyncEvent = (
    id: string,
    action: N8nActionType,
    label: string,
    status: 'pending' | 'success' | 'error',
    message: string,
  ) => {
    setSyncEvents((prev) => {
      const existingIdx = prev.findIndex((e) => e.id === id);
      const entry: N8nSyncEvent = {
        id,
        action,
        label,
        status,
        timestamp: formatClockTime(),
        message,
      };
      if (existingIdx !== -1) {
        const copy = [...prev];
        copy[existingIdx] = entry;
        return copy;
      }
      return [...prev, entry];
    });
  };

  const documentsIndex = questions.findIndex((q) => q.id === 'documents');
  const inFlow = currentIndex >= 0;
  const isComplete = !isCaseStudyActive && currentIndex >= questions.length;
  const currentPhase: PhaseId | null = !inFlow
    ? null
    : isCaseStudyActive
      ? 'etude_cas'
      : isComplete
        ? null
        : questions[currentIndex].phase;

  const effectiveCommands: GeneratedCommand[] =
    llmModeling.status === 'success' && llmModeling.commands?.length
      ? llmModeling.commands
      : generateCommandChain(answers).steps;

  const headerInFlow = inFlow || activeTab === 'execution';
  const headerPhase: PhaseId | null =
    activeTab === 'execution' ? 'execution' : currentPhase;
  const headerComplete = activeTab === 'execution' ? false : isComplete;

  const runServerGeminiModeling = async (
    sid: string,
    finalAnswers: AnswersMap,
  ) => {
    setLlmModeling({ status: 'loading' });
    const baseChain = generateCommandChain(finalAnswers);
    const integralJson = {
      session_id: sid || 'local',
      client: {
        nom: n8nConfig.clientName.trim() || 'Visiteur E-Audit',
        email: n8nConfig.clientEmail.trim() || '',
      },
      scenario_etat: buildScenarioStateJson(finalAnswers),
      reponses_detaillees: finalAnswers,
      commandes_base: baseChain.steps,
    };

    const gemRes = await requestGeminiCommandModeling(integralJson);
    if (gemRes.ok && gemRes.commands && gemRes.commands.length > 0) {
      setLlmModeling({
        status: 'success',
        source: 'server-gemini',
        model: gemRes.model || 'gemini-3.1-flash-lite',
        resumeIntro: gemRes.resume_intro,
        directivesAudit: gemRes.directives_audit,
        commands: gemRes.commands,
      });
    } else {
      setLlmModeling({
        status: 'error',
        error: gemRes.error || 'Modélisation Gemini indisponible.',
      });
    }
  };

  const triggerCompleteSync = async (
    sid: string,
    finalAnswers: AnswersMap,
  ) => {
    setLlmModeling({ status: 'loading' });
    if (!n8nConfig.enabled) {
      await runServerGeminiModeling(sid, finalAnswers);
      return;
    }
    if (startPromiseRef.current) {
      await startPromiseRef.current;
    }
    const evId = `complete-${Date.now()}`;
    const chain = generateCommandChain(finalAnswers);
    pushSyncEvent(
      evId,
      'complete',
      'Automatisation finale',
      'pending',
      'Modélisation Gemini & enregistrement Sheet/Drive…',
    );
    const res = await sendCompleteToN8n(n8nConfig, sid, finalAnswers, chain.steps);
    let modeledByN8n = false;
    if (res.ok) {
      const hasSheetMetrics = typeof res.data?.updated_cells === 'number';
      const isLegacyWorkflow = !hasSheetMetrics;
      const sheetNote = isLegacyWorkflow
        ? 'Ancien workflow n8n actif (réimportez le .json)'
        : res.data?.updated_cells === 0
          ? 'Sheet non mis à jour (0 cellule)'
          : res.data?.target_row
            ? `Ligne #${res.data.target_row}`
            : 'Sheet OK';
      pushSyncEvent(
        evId,
        'complete',
        'Automatisation finale',
        isLegacyWorkflow || res.data?.updated_cells === 0 ? 'error' : 'success',
        res.data?.drive_file_name
          ? `${sheetNote} · Drive : ${res.data.drive_file_name}`
          : res.data?.message || 'Données enregistrées (Sheet + Drive)',
      );
      if (res.data?.drive_file_name || res.data?.drive_web_link) {
        setDriveResult({
          fileName: res.data.drive_file_name,
          webLink: res.data.drive_web_link,
        });
      }
      if (
        res.data?.llm_modeled &&
        Array.isArray(res.data?.llm_command_chain) &&
        res.data.llm_command_chain.length > 0
      ) {
        modeledByN8n = true;
        setLlmModeling({
          status: 'success',
          source: 'n8n-gemini',
          model: res.data.llm_model || 'gemini-3.1-flash-lite',
          resumeIntro: res.data.llm_resume_intro,
          directivesAudit: res.data.llm_directives,
          commands: res.data.llm_command_chain,
        });
      }
    } else {
      pushSyncEvent(
        evId,
        'complete',
        'Automatisation finale',
        'error',
        `Hors ligne (${res.error || 'Webhook inactif'})`,
      );
    }

    if (!modeledByN8n) {
      await runServerGeminiModeling(sid, finalAnswers);
    }
  };

  const handleStart = async () => {
    setActiveTab('onboarding');
    setIsCaseStudyActive(false);
    const newSessionId = generateSessionId();
    setSessionId(newSessionId);
    setContextualInsights({});
    setDriveResult(null);
    setLlmModeling({ status: 'idle' });
    setSyncEvents([]);

    const { nextIndex, prefilled } = findNextQuestionIndex(
      0,
      questions,
      memory,
      autoUseMemory,
    );
    setAnswers(prefilled);
    setCurrentIndex(nextIndex);
    if (documentsIndex >= 0 && nextIndex === documentsIndex) {
      setIsCaseStudyActive(true);
    }

    if (n8nConfig.enabled) {
      const evId = `start-${Date.now()}`;
      pushSyncEvent(
        evId,
        'start',
        'Initialisation session',
        'pending',
        'Création de la ligne Google Sheet…',
      );
      const startPromise = (async () => {
        const res = await sendStartToN8n(n8nConfig, newSessionId, prefilled);
        if (res.ok) {
          const isLegacyWorkflow = typeof res.data?.updated_cells !== 'number';
          const noCells = res.data?.updated_cells === 0;
          pushSyncEvent(
            evId,
            'start',
            'Initialisation session',
            isLegacyWorkflow || noCells ? 'error' : 'success',
            isLegacyWorkflow
              ? 'Ancien workflow n8n actif — réimportez le JSON mis à jour'
              : noCells
                ? 'Ligne non écrite dans scenario_n8n (0 cellule)'
                : res.data?.message || `Ligne #${res.data?.row_number ?? '?'} créée`,
          );
        } else {
          pushSyncEvent(
            evId,
            'start',
            'Initialisation session',
            'error',
            `Mode local (${res.error || 'Webhook inactif'})`,
          );
        }
      })();
      startPromiseRef.current = startPromise;
      await startPromise;
      if (startPromiseRef.current === startPromise) {
        startPromiseRef.current = null;
      }
    }

    if (nextIndex >= questions.length) {
      await triggerCompleteSync(newSessionId, prefilled);
    }
  };

  const handleReset = () => {
    startPromiseRef.current = null;
    setIsCaseStudyActive(false);
    setAnswers({});
    setCurrentIndex(-1);
    setSessionId('');
    setContextualInsights({});
    setDriveResult(null);
    setLlmModeling({ status: 'idle' });
  };

  const handleStepSync = async (
    sid: string,
    question: ScenarioQuestion,
    qIndex: number,
    answer: QuestionAnswer,
    mergedAnswers: AnswersMap,
    nextIndex: number,
  ) => {
    if (!n8nConfig.enabled || !sid) return;

    if (startPromiseRef.current) {
      await startPromiseRef.current;
    }

    const evId = `step-${question.id}-${Date.now()}`;
    pushSyncEvent(
      evId,
      'step',
      `Scene ${qIndex + 1} · ${question.id}`,
      'pending',
      'Enregistrement intermédiaire…',
    );

    const res = await sendStepToN8n(
      n8nConfig,
      sid,
      question,
      qIndex,
      answer,
      mergedAnswers,
    );

    if (res.ok) {
      const isLegacyWorkflow = typeof res.data?.updated_cells !== 'number';
      const noCellsUpdated =
        typeof res.data?.updated_cells === 'number' &&
        res.data.updated_cells === 0;
      const rowPrefix = res.data?.target_row && res.data.target_row > 0
        ? `Ligne #${res.data.target_row} · `
        : '';
      pushSyncEvent(
        evId,
        'step',
        `Scene ${qIndex + 1} · ${question.id}`,
        isLegacyWorkflow || noCellsUpdated ? 'error' : 'success',
        isLegacyWorkflow
          ? `Colonne ${res.data?.saved_column ?? '?'} (ancien workflow n8n — réimportez le JSON)`
          : noCellsUpdated
            ? 'Session introuvable dans scenario_n8n (0 cellule écrite)'
            : res.data?.saved_column
              ? `${rowPrefix}Colonne ${res.data.saved_column} mise à jour`
              : 'Enregistré dans Google Sheet',
      );
      if (res.data?.contextual_insight) {
        setContextualInsights((prev) => ({
          ...prev,
          [question.id]: res.data!.contextual_insight!,
        }));
      }
    } else {
      pushSyncEvent(
        evId,
        'step',
        `Scene ${qIndex + 1} · ${question.id}`,
        'error',
        `Mode local (${res.error || 'Webhook inactif'})`,
      );
    }

    if (nextIndex >= questions.length) {
      await triggerCompleteSync(sid, mergedAnswers);
    }
  };

  const handleSubmitAnswer = (
    question: ScenarioQuestion,
    answer: QuestionAnswer,
  ) => {
    let nextMemory = memory;
    if (question.memoire_cle && hasAnswerValue(answer)) {
      nextMemory = saveMemoryKey(question.memoire_cle, answer);
      setMemory(nextMemory);
    }

    const submittedAnswer: QuestionAnswer = {
      ...answer,
      skipped: false,
      fromMemory: false,
    };

    const updatedAnswers: AnswersMap = {
      ...answers,
      [question.id]: submittedAnswer,
    };

    const { nextIndex, prefilled } = findNextQuestionIndex(
      currentIndex + 1,
      questions,
      nextMemory,
      autoUseMemory,
      updatedAnswers,
    );

    const mergedAnswers = { ...updatedAnswers, ...prefilled };
    const activeIndex = currentIndex;
    setAnswers(mergedAnswers);
    setCurrentIndex(nextIndex);
    if (documentsIndex >= 0 && activeIndex < documentsIndex && nextIndex >= documentsIndex) {
      setIsCaseStudyActive(true);
    }

    void handleStepSync(
      sessionId,
      question,
      activeIndex,
      submittedAnswer,
      mergedAnswers,
      nextIndex,
    );
  };

  const handleSkipQuestion = (question: ScenarioQuestion) => {
    const skippedAnswer: QuestionAnswer = {
      selectedIds: [],
      selectedLabels: [],
      otherText: '',
      skipped: true,
    };

    const updatedAnswers: AnswersMap = {
      ...answers,
      [question.id]: skippedAnswer,
    };

    const { nextIndex, prefilled } = findNextQuestionIndex(
      currentIndex + 1,
      questions,
      memory,
      autoUseMemory,
      updatedAnswers,
    );

    const mergedAnswers = { ...updatedAnswers, ...prefilled };
    const activeIndex = currentIndex;
    setAnswers(mergedAnswers);
    setCurrentIndex(nextIndex);
    if (documentsIndex >= 0 && activeIndex < documentsIndex && nextIndex >= documentsIndex) {
      setIsCaseStudyActive(true);
    }

    void handleStepSync(
      sessionId,
      question,
      activeIndex,
      skippedAnswer,
      mergedAnswers,
      nextIndex,
    );
  };

  const handleBack = () => {
    if (currentIndex <= 0 && !isCaseStudyActive) {
      handleReset();
      return;
    }
    if (isCaseStudyActive) {
      setIsCaseStudyActive(false);
      setCurrentIndex(Math.max(documentsIndex - 1, 0));
      return;
    }
    if (documentsIndex >= 0 && currentIndex === documentsIndex) {
      setIsCaseStudyActive(true);
      return;
    }
    setCurrentIndex((prev) => Math.max(prev - 1, 0));
  };

  const handleJumpToQuestion = (index: number) => {
    if (index < 0 || index >= questions.length) return;
    setIsCaseStudyActive(false);
    setActiveTab('onboarding');
    setCurrentIndex(index);
  };

  const handleClearMemory = () => {
    const cleared = clearMemoryStore();
    setMemory(cleared);
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#fafafa] text-zinc-900 dark:bg-[#141416] dark:text-zinc-100">
      <Header
        inFlow={headerInFlow}
        currentPhase={headerPhase}
        isComplete={headerComplete}
        isDark={isDark}
        onToggleTheme={() => setIsDark((prev) => !prev)}
        onGoHome={() => {
          setActiveTab('onboarding');
          handleReset();
        }}
        onStartOrReset={inFlow ? handleReset : handleStart}
      />

      <main
        className={`mx-auto w-full flex-1 px-4 py-6 sm:px-6 lg:py-8 ${
          activeTab === 'execution' ? 'max-w-[1440px]' : 'max-w-6xl'
        }`}
      >
        {/* Workspace Navigation Switch */}
        <div className="mb-6 flex flex-wrap items-center justify-between gap-4 border-b border-zinc-200 pb-4 dark:border-zinc-800">
          <div className="inline-flex flex-wrap items-center gap-1 rounded-lg bg-zinc-200/70 p-1 dark:bg-zinc-800/80">
            <button
              type="button"
              onClick={() => setActiveTab('onboarding')}
              className={`rounded-md px-3.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
                activeTab === 'onboarding'
                  ? 'bg-white text-zinc-900 shadow-xs dark:bg-zinc-900 dark:text-zinc-100'
                  : 'text-zinc-600 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100'
              }`}
            >
              Parcours Onboarding
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('execution')}
              className={`inline-flex items-center gap-1.5 rounded-md px-3.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
                activeTab === 'execution'
                  ? 'bg-white text-zinc-900 shadow-xs dark:bg-zinc-900 dark:text-zinc-100'
                  : 'text-zinc-600 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100'
              }`}
            >
              <Play className="h-3.5 w-3.5 text-[#7B1E3A] dark:text-[#ff8fa8]" />
              <span>Exécution de la commande</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('n8n')}
              className={`rounded-md px-3.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
                activeTab === 'n8n'
                  ? 'bg-white text-zinc-900 shadow-xs dark:bg-zinc-900 dark:text-zinc-100'
                  : 'text-zinc-600 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100'
              }`}
            >
              Workflow n8n & Export HTML
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('settings')}
              className={`inline-flex items-center gap-1.5 rounded-md px-3.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
                activeTab === 'settings'
                  ? 'bg-white text-zinc-900 shadow-xs dark:bg-zinc-900 dark:text-zinc-100'
                  : 'text-zinc-600 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100'
              }`}
            >
              <Settings className="h-3.5 w-3.5" />
              <span>Paramètres</span>
            </button>
          </div>

          <div className="text-xs text-zinc-500 dark:text-zinc-400">
            <span>Scénario E-Audit v{ONBOARDING_SCENARIO.version}</span>
            <span aria-hidden="true" className="mx-2">·</span>
            <span className="font-mono">
              {n8nConfig.baseUrl.replace(/^https?:\/\//, '')}
            </span>
          </div>
        </div>

        <div className={activeTab === 'execution' ? '' : 'hidden'}>
          <CommandExecutionView
            commands={effectiveCommands}
            n8nBaseUrl={n8nConfig.baseUrl}
            isDark={isDark}
            onBackToCommands={() => setActiveTab('onboarding')}
          />
        </div>

        {activeTab === 'execution' ? null : activeTab === 'n8n' ? (
          <N8nWorkflowView
            config={n8nConfig}
            onUpdateConfig={handleUpdateN8nConfig}
          />
        ) : activeTab === 'settings' ? (
          <section className="space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h1 className="font-display text-lg font-semibold text-zinc-900 dark:text-zinc-100">
                  Paramètres & suivi de mission
                </h1>
                <p className="text-xs text-zinc-500 dark:text-zinc-400">
                  Consultez ou modifiez le contexte de mission, la synchronisation n8n et la mémoire utilisateur.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setActiveTab('onboarding')}
                className="rounded-lg border border-zinc-300 bg-white px-3.5 py-1.5 text-xs font-medium text-zinc-700 transition-colors hover:bg-zinc-50 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200 dark:hover:bg-zinc-800 cursor-pointer"
              >
                Retour au parcours
              </button>
            </div>

            <ContextSidebar
              inFlow={inFlow}
              currentIndex={currentIndex}
              answers={answers}
              memory={memory}
              autoUseMemory={autoUseMemory}
              n8nConfig={n8nConfig}
              sessionId={sessionId}
              syncEvents={syncEvents}
              onToggleAutoMemory={() => setAutoUseMemory((prev) => !prev)}
              onClearMemory={handleClearMemory}
              onJumpToQuestion={handleJumpToQuestion}
              onStart={handleStart}
              onOpenN8nTab={() => setActiveTab('n8n')}
            />
          </section>
        ) : (
          <div className="mx-auto max-w-3xl min-w-0">
            {!inFlow ? (
              <WelcomeView
                memory={memory}
                clientName={n8nConfig.clientName}
                clientEmail={n8nConfig.clientEmail}
                onChangeClient={(clientName, clientEmail) =>
                  handleUpdateN8nConfig({
                    ...n8nConfig,
                    clientName,
                    clientEmail,
                  })
                }
                onStart={handleStart}
                onClearMemory={handleClearMemory}
              />
            ) : (
              <ConversationFlow
                currentIndex={currentIndex}
                answers={answers}
                contextualInsights={contextualInsights}
                driveResult={driveResult}
                llmModeling={llmModeling}
                isCaseStudy={isCaseStudyActive}
                onCompleteCaseStudy={() => setIsCaseStudyActive(false)}
                onRegenerateWithGemini={() =>
                  void runServerGeminiModeling(sessionId, answers)
                }
                onSubmitAnswer={handleSubmitAnswer}
                onSkipQuestion={handleSkipQuestion}
                onBack={handleBack}
                onJumpToQuestion={handleJumpToQuestion}
                onReset={handleReset}
                onGoToExecution={() => setActiveTab('execution')}
              />
            )}
          </div>
        )}
      </main>
    </div>
  );
}
