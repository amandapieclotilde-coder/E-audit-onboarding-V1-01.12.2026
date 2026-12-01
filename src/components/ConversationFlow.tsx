import { useEffect, useRef, useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Check,
  Copy,
  Edit3,
  ExternalLink,
  HardDrive,
  Loader2,
  RefreshCw,
  RotateCcw,
  Sparkles,
} from 'lucide-react';
import {
  ONBOARDING_SCENARIO,
  QuestionOption,
  ScenarioQuestion,
} from '../data/onboardingScenario';
import { CaseStudyData, STATIC_CASE_STUDY } from '../data/caseStudyData';
import { CaseStudyStep } from './CaseStudyStep';
import {
  AnswersMap,
  GeneratedCommand,
  QuestionAnswer,
  buildSummaryIntro,
  formatAnswerDisplay,
  generateCommandChain,
  hasAnswerValue,
} from '../utils/commandGenerator';

interface DraftState {
  selectedIds: string[];
  selectedLabels: string[];
  otherOpen: boolean;
  otherText: string;
}

interface DriveResultInfo {
  fileName?: string;
  webLink?: string;
}

export interface LlmModelingState {
  status: 'idle' | 'loading' | 'success' | 'error';
  source?: 'n8n-gemini' | 'server-gemini';
  model?: string;
  resumeIntro?: string;
  directivesAudit?: string;
  commands?: GeneratedCommand[];
  error?: string;
}

interface ConversationFlowProps {
  currentIndex: number;
  answers: AnswersMap;
  contextualInsights: Record<string, string>;
  driveResult: DriveResultInfo | null;
  llmModeling: LlmModelingState;
  isCaseStudy?: boolean;
  caseStudyData?: CaseStudyData;
  onCompleteCaseStudy?: () => void;
  onRegenerateWithGemini: () => void;
  onSubmitAnswer: (question: ScenarioQuestion, answer: QuestionAnswer) => void;
  onSkipQuestion: (question: ScenarioQuestion) => void;
  onBack: () => void;
  onJumpToQuestion: (index: number) => void;
  onReset: () => void;
  onGoToExecution?: () => void;
}

function emptyDraftFromAnswer(
  question: ScenarioQuestion,
  existing?: QuestionAnswer,
): DraftState {
  if (!existing || existing.skipped) {
    return {
      selectedIds: [],
      selectedLabels: [],
      otherOpen: false,
      otherText: '',
    };
  }
  return {
    selectedIds: [...existing.selectedIds],
    selectedLabels: [...existing.selectedLabels],
    otherOpen: Boolean(existing.otherText.trim()),
    otherText: existing.otherText,
  };
}

export function ConversationFlow({
  currentIndex,
  answers,
  contextualInsights,
  driveResult,
  llmModeling,
  isCaseStudy = false,
  caseStudyData = STATIC_CASE_STUDY,
  onCompleteCaseStudy,
  onRegenerateWithGemini,
  onSubmitAnswer,
  onSkipQuestion,
  onBack,
  onJumpToQuestion,
  onReset,
  onGoToExecution,
}: ConversationFlowProps) {
  const { questions, libelles } = ONBOARDING_SCENARIO;
  const isComplete = !isCaseStudy && currentIndex >= questions.length;
  const activeQuestion =
    !isCaseStudy && !isComplete ? questions[currentIndex] : null;

  const [draft, setDraft] = useState<DraftState>(() =>
    activeQuestion
      ? emptyDraftFromAnswer(activeQuestion, answers[activeQuestion.id])
      : { selectedIds: [], selectedLabels: [], otherOpen: false, otherText: '' },
  );

  const [copiedIndex, setCopiedIndex] = useState<number | 'all' | null>(null);
  const bottomRef = useRef<HTMLDivElement>(null);
  const caseStudyTopRef = useRef<HTMLDivElement>(null);
  const textInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (activeQuestion) {
      setDraft(emptyDraftFromAnswer(activeQuestion, answers[activeQuestion.id]));
    }
  }, [currentIndex, activeQuestion?.id]);

  useEffect(() => {
    if (isCaseStudy) {
      caseStudyTopRef.current?.scrollIntoView({
        behavior: 'smooth',
        block: 'start',
      });
      return;
    }
    bottomRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
  }, [currentIndex, isCaseStudy, draft.otherOpen, driveResult]);

  useEffect(() => {
    if (
      activeQuestion &&
      (activeQuestion.type === 'text' || draft.otherOpen)
    ) {
      const timer = setTimeout(() => {
        textInputRef.current?.focus();
      }, 40);
      return () => clearTimeout(timer);
    }
  }, [activeQuestion?.id, draft.otherOpen]);

  const draftHasValue =
    activeQuestion?.type === 'text'
      ? draft.otherText.trim().length > 0
      : draft.selectedIds.length > 0 ||
        (draft.otherOpen && draft.otherText.trim().length > 0);

  const handleOptionClick = (
    question: ScenarioQuestion,
    option: QuestionOption,
  ) => {
    if (question.type === 'single') {
      onSubmitAnswer(question, {
        selectedIds: [option.id],
        selectedLabels: [option.label],
        otherText: '',
      });
      return;
    }

    const isAlreadySelected = draft.selectedIds.includes(option.id);

    if (option.exclusif) {
      if (isAlreadySelected) {
        setDraft((prev) => ({
          ...prev,
          selectedIds: [],
          selectedLabels: [],
        }));
      } else {
        setDraft({
          selectedIds: [option.id],
          selectedLabels: [option.label],
          otherOpen: false,
          otherText: '',
        });
      }
      return;
    }

    const exclusiveIds = new Set(
      (question.options ?? []).filter((o) => o.exclusif).map((o) => o.id),
    );

    const filteredIds: string[] = [];
    const filteredLabels: string[] = [];
    draft.selectedIds.forEach((id, idx) => {
      if (!exclusiveIds.has(id)) {
        filteredIds.push(id);
        filteredLabels.push(draft.selectedLabels[idx]);
      }
    });

    if (isAlreadySelected) {
      const removeIdx = filteredIds.indexOf(option.id);
      if (removeIdx !== -1) {
        filteredIds.splice(removeIdx, 1);
        filteredLabels.splice(removeIdx, 1);
      }
    } else {
      filteredIds.push(option.id);
      filteredLabels.push(option.label);
    }

    setDraft((prev) => ({
      ...prev,
      selectedIds: filteredIds,
      selectedLabels: filteredLabels,
    }));
  };

  const handleToggleOther = (question: ScenarioQuestion) => {
    setDraft((prev) => {
      const nextOpen = !prev.otherOpen;
      if (question.type === 'single') {
        return {
          selectedIds: [],
          selectedLabels: [],
          otherOpen: nextOpen,
          otherText: nextOpen ? prev.otherText : '',
        };
      }
      const exclusiveIds = new Set(
        (question.options ?? []).filter((o) => o.exclusif).map((o) => o.id),
      );
      const filteredIds: string[] = [];
      const filteredLabels: string[] = [];
      prev.selectedIds.forEach((id, idx) => {
        if (!exclusiveIds.has(id)) {
          filteredIds.push(id);
          filteredLabels.push(prev.selectedLabels[idx]);
        }
      });

      return {
        selectedIds: filteredIds,
        selectedLabels: filteredLabels,
        otherOpen: nextOpen,
        otherText: nextOpen ? prev.otherText : '',
      };
    });
  };

  const handleContinue = () => {
    if (!activeQuestion || !draftHasValue) return;
    onSubmitAnswer(activeQuestion, {
      selectedIds: activeQuestion.type === 'text' ? [] : draft.selectedIds,
      selectedLabels:
        activeQuestion.type === 'text' ? [] : draft.selectedLabels,
      otherText:
        activeQuestion.type === 'text' || draft.otherOpen
          ? draft.otherText.trim()
          : '',
    });
  };

  const copyToClipboard = async (text: string, target: number | 'all') => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedIndex(target);
      setTimeout(() => {
        setCopiedIndex((curr) => (curr === target ? null : curr));
      }, 2000);
    } catch {
      const textarea = document.createElement('textarea');
      textarea.value = text;
      textarea.style.position = 'fixed';
      textarea.style.opacity = '0';
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand('copy');
      document.body.removeChild(textarea);
      setCopiedIndex(target);
      setTimeout(() => {
        setCopiedIndex((curr) => (curr === target ? null : curr));
      }, 2000);
    }
  };

  const baseChain = isComplete ? generateCommandChain(answers) : null;
  const activeSteps: GeneratedCommand[] =
    isComplete && llmModeling.status === 'success' && llmModeling.commands?.length
      ? llmModeling.commands
      : baseChain?.steps ?? [];
  const commandChain = isComplete ? { steps: activeSteps } : null;

  return (
    <div className="flex flex-col">
      {/* Message thread */}
      <div className="space-y-4 pb-6">
        {questions.slice(0, currentIndex).map((q, qIdx) => {
          const ans = answers[q.id];
          const display = formatAnswerDisplay(ans);
          const insight = contextualInsights[q.id];

          return (
            <div key={q.id} className="space-y-2.5">
              {/* Bot Question */}
              <div className="flex items-start gap-3">
                <div
                  aria-hidden="true"
                  className="mt-1 h-6 w-6 shrink-0 rounded-full border-[3px] border-zinc-900 dark:border-zinc-100"
                />
                <div className="max-w-[85%] rounded-2xl rounded-tl-sm bg-zinc-200/75 px-4 py-2.5 text-sm leading-relaxed text-zinc-900 dark:bg-zinc-800 dark:text-zinc-100">
                  {q.texte}
                </div>
              </div>

              {/* User Answer or Skipped indicator */}
              <div className="flex flex-col items-end gap-1">
                {hasAnswerValue(ans) ? (
                  <div className="group flex max-w-[85%] items-center gap-2">
                    <button
                      type="button"
                      onClick={() => onJumpToQuestion(qIdx)}
                      title="Modifier cette réponse"
                      className="opacity-0 transition-opacity group-hover:opacity-100 focus-visible:opacity-100 text-xs text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100 inline-flex items-center gap-1 cursor-pointer"
                    >
                      <Edit3 className="h-3 w-3" />
                      <span>Modifier</span>
                    </button>
                    <div className="rounded-2xl rounded-tr-sm bg-[#f7d3db] px-4 py-2.5 text-sm font-medium text-[#1a1a1a] dark:bg-[#5a2030] dark:text-[#f9eaee]">
                      {display}
                    </div>
                  </div>
                ) : (
                  <div className="flex items-center gap-2 text-xs text-zinc-500 dark:text-zinc-400">
                    <span>Étape ignorée</span>
                    <span aria-hidden="true">·</span>
                    <button
                      type="button"
                      onClick={() => onJumpToQuestion(qIdx)}
                      className="underline decoration-zinc-300 underline-offset-2 hover:text-zinc-900 dark:decoration-zinc-700 dark:hover:text-zinc-100 cursor-pointer"
                    >
                      Répondre
                    </button>
                  </div>
                )}

                {ans?.fromMemory && hasAnswerValue(ans) && (
                  <span className="text-[11px] text-zinc-500 dark:text-zinc-400">
                    Pré-rempli depuis la mémoire ·{' '}
                    <button
                      type="button"
                      onClick={() => onJumpToQuestion(qIdx)}
                      className="underline decoration-zinc-300 underline-offset-2 hover:text-zinc-900 dark:decoration-zinc-700 dark:hover:text-zinc-100 cursor-pointer"
                    >
                      Modifier
                    </button>
                  </span>
                )}
              </div>

              {/* Contextual n8n intermediate insight */}
              {insight && (
                <div className="pl-9">
                  <div className="rounded-xl border border-zinc-200 bg-white px-3.5 py-2 text-xs leading-relaxed text-zinc-700 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300">
                    {insight}
                  </div>
                </div>
              )}
            </div>
          );
        })}

        {/* Étude de cas (entre Besoins et Documents) */}
        {isCaseStudy && (
          <div ref={caseStudyTopRef} className="scroll-mt-20">
            <CaseStudyStep caseStudy={caseStudyData} />
          </div>
        )}

        {/* Active Question */}
        {activeQuestion && (
          <div className="space-y-3 pt-1">
            <div className="flex items-start gap-3">
              <div
                aria-hidden="true"
                className="mt-1 h-6 w-6 shrink-0 rounded-full border-[3px] border-zinc-900 dark:border-zinc-100"
              />
              <div className="max-w-[85%] rounded-2xl rounded-tl-sm bg-zinc-200/75 px-4 py-2.5 text-sm leading-relaxed text-zinc-900 dark:bg-zinc-800 dark:text-zinc-100">
                <span>{activeQuestion.texte}</span>
                {activeQuestion.type === 'multi' && (
                  <span className="ml-1.5 text-zinc-600 dark:text-zinc-400">
                    {libelles.multi_indice}
                  </span>
                )}
              </div>
            </div>

            {/* Choices or Text Input */}
            <div className="pl-9">
              {activeQuestion.type === 'text' ? (
                <div className="max-w-md">
                  <input
                    ref={textInputRef}
                    type="text"
                    value={draft.otherText}
                    onChange={(e) =>
                      setDraft((prev) => ({ ...prev, otherText: e.target.value }))
                    }
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' && draftHasValue) {
                        e.preventDefault();
                        handleContinue();
                      }
                    }}
                    placeholder={activeQuestion.placeholder}
                    className="w-full rounded-xl border border-[#ff8fa8] bg-white px-4 py-2.5 text-sm text-zinc-900 placeholder:text-zinc-400 focus:border-[#7B1E3A] focus:outline-none focus:ring-2 focus:ring-[#7B1E3A]/15 dark:border-[#ff8fa8]/70 dark:bg-zinc-900 dark:text-zinc-100 dark:placeholder:text-zinc-500"
                  />
                </div>
              ) : (
                <div className="flex flex-wrap gap-2">
                  {(activeQuestion.options ?? []).map((opt) => {
                    const isSelected = draft.selectedIds.includes(opt.id);
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => handleOptionClick(activeQuestion, opt)}
                        className={`inline-flex min-h-[40px] items-center gap-2 rounded-full border px-4 py-2 text-sm transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#7B1E3A] cursor-pointer ${
                          isSelected
                            ? 'border-2 border-zinc-900 bg-white font-medium text-zinc-900 dark:border-zinc-100 dark:bg-zinc-800 dark:text-zinc-100'
                            : 'border-zinc-300 bg-white text-zinc-800 hover:border-zinc-400 hover:bg-zinc-50 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200 dark:hover:border-zinc-600 dark:hover:bg-zinc-800/80'
                        }`}
                      >
                        {activeQuestion.type === 'multi' && (
                          <span
                            aria-hidden="true"
                            className={`inline-flex h-4 w-4 items-center justify-center rounded border text-[11px] leading-none transition-colors ${
                              isSelected
                                ? 'border-[#7B1E3A] bg-[#7B1E3A] text-white'
                                : 'border-zinc-400 dark:border-zinc-600'
                            }`}
                          >
                            {isSelected ? <Check className="h-3 w-3" /> : null}
                          </span>
                        )}
                        <span>{opt.label}</span>
                      </button>
                    );
                  })}

                  {activeQuestion.autre && (
                    <button
                      type="button"
                      onClick={() => handleToggleOther(activeQuestion)}
                      className={`inline-flex min-h-[40px] items-center gap-1.5 rounded-full border px-4 py-2 text-sm transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#7B1E3A] cursor-pointer ${
                        draft.otherOpen
                          ? 'border-2 border-zinc-900 bg-white font-medium text-zinc-900 dark:border-zinc-100 dark:bg-zinc-800 dark:text-zinc-100'
                          : 'border-zinc-300 bg-white text-zinc-800 hover:border-zinc-400 hover:bg-zinc-50 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200 dark:hover:border-zinc-600 dark:hover:bg-zinc-800/80'
                      }`}
                    >
                      <Edit3 className="h-3.5 w-3.5" />
                      <span>{libelles.autre}</span>
                    </button>
                  )}

                  {draft.otherOpen && (
                    <div className="mt-1 w-full max-w-md">
                      <input
                        ref={textInputRef}
                        type="text"
                        value={draft.otherText}
                        onChange={(e) =>
                          setDraft((prev) => ({
                            ...prev,
                            otherText: e.target.value,
                          }))
                        }
                        onKeyDown={(e) => {
                          if (e.key === 'Enter' && draftHasValue) {
                            e.preventDefault();
                            handleContinue();
                          }
                        }}
                        placeholder={libelles.autre_placeholder}
                        className="w-full rounded-xl border border-[#ff8fa8] bg-white px-4 py-2 text-sm text-zinc-900 placeholder:text-zinc-400 focus:border-[#7B1E3A] focus:outline-none focus:ring-2 focus:ring-[#7B1E3A]/15 dark:border-[#ff8fa8]/70 dark:bg-zinc-900 dark:text-zinc-100 dark:placeholder:text-zinc-500"
                      />
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        )}

        {/* Final Commands Summary */}
        {isComplete && commandChain && (
          <div className="space-y-4 pt-2">
            {/* Summary Intro */}
            <div className="flex items-start gap-3">
              <div
                aria-hidden="true"
                className="mt-1 h-6 w-6 shrink-0 rounded-full border-[3px] border-zinc-900 dark:border-zinc-100"
              />
              <div className="max-w-[90%] rounded-2xl rounded-tl-sm bg-zinc-200/75 px-4 py-2.5 text-sm leading-relaxed text-zinc-900 dark:bg-zinc-800 dark:text-zinc-100">
                {llmModeling.status === 'success' && llmModeling.resumeIntro
                  ? llmModeling.resumeIntro
                  : buildSummaryIntro(answers)}
              </div>
            </div>

            {/* Ordered Mission Flow */}
            <div className="flex flex-wrap items-center gap-2 pl-9 text-xs">
              {commandChain.steps.map((step, idx) => (
                <div key={`${step.stepId}-${idx}`} className="inline-flex items-center gap-2">
                  {idx > 0 && (
                    <ArrowRight
                      aria-hidden="true"
                      className="h-3.5 w-3.5 text-zinc-400"
                    />
                  )}
                  <span className="rounded-md bg-[#7B1E3A] px-2.5 py-1 font-medium text-white">
                    {step.title}
                  </span>
                </div>
              ))}
            </div>

            {/* Guidance bubble */}
            <div className="flex items-start gap-3">
              <div
                aria-hidden="true"
                className="mt-1 h-6 w-6 shrink-0 rounded-full border-[3px] border-zinc-900 dark:border-zinc-100"
              />
              <div className="max-w-[90%] rounded-2xl rounded-tl-sm bg-zinc-200/75 px-4 py-2.5 text-sm leading-relaxed text-zinc-900 dark:bg-zinc-800 dark:text-zinc-100">
                <p>{libelles.resume_aide}</p>
                {llmModeling.status === 'success' && llmModeling.directivesAudit && (
                  <p className="mt-2 border-t border-zinc-300/70 pt-2 text-xs text-zinc-700 dark:border-zinc-700 dark:text-zinc-300">
                    <strong className="font-semibold">Directive CRIPP :</strong>{' '}
                    {llmModeling.directivesAudit}
                  </p>
                )}
              </div>
            </div>

            {/* LLM Modeling Status Bar */}
            <div className="pl-9">
              {llmModeling.status === 'loading' ? (
                <div className="flex items-center gap-2.5 rounded-xl border border-zinc-200 bg-white px-4 py-2.5 text-xs text-zinc-700 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300">
                  <Loader2 className="h-4 w-4 shrink-0 animate-spin text-[#7B1E3A] dark:text-[#ff8fa8]" />
                  <span>
                    Modélisation des commandes par Gemini Flash Lite à partir du JSON intégral des scènes précédentes…
                  </span>
                </div>
              ) : llmModeling.status === 'success' ? (
                <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-zinc-200 bg-white px-4 py-2.5 text-xs text-zinc-700 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300">
                  <div className="flex items-center gap-2">
                    <Sparkles className="h-4 w-4 shrink-0 text-[#7B1E3A] dark:text-[#ff8fa8]" />
                    <span>
                      Commandes modélisées par{' '}
                      <strong className="font-medium text-zinc-900 dark:text-zinc-100">
                        {llmModeling.model || 'gemini-3.1-flash-lite'}
                      </strong>{' '}
                      ({llmModeling.source === 'n8n-gemini' ? 'nœud Gemini n8n' : 'API serveur'})
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={onRegenerateWithGemini}
                    className="inline-flex items-center gap-1 text-xs font-medium text-[#7B1E3A] hover:underline dark:text-[#ff8fa8] cursor-pointer"
                  >
                    <RefreshCw className="h-3 w-3" />
                    <span>Recalculer</span>
                  </button>
                </div>
              ) : llmModeling.status === 'error' ? (
                <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-amber-200 bg-amber-50 px-4 py-2.5 text-xs text-amber-900 dark:border-amber-900/50 dark:bg-amber-950/30 dark:text-amber-200">
                  <div className="flex items-center gap-2">
                    <AlertCircle className="h-4 w-4 shrink-0 text-amber-600 dark:text-amber-400" />
                    <span>
                      Modélisation Gemini indisponible ({llmModeling.error}) — affichage des modèles de base.
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={onRegenerateWithGemini}
                    className="inline-flex items-center gap-1 font-medium underline underline-offset-2 cursor-pointer"
                  >
                    <RefreshCw className="h-3 w-3" />
                    <span>Réessayer</span>
                  </button>
                </div>
              ) : null}
            </div>

            {/* Google Drive upload confirmation if n8n returned one */}
            {driveResult?.fileName && (
              <div className="pl-9">
                <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-xs text-emerald-900 dark:border-emerald-900/50 dark:bg-emerald-950/30 dark:text-emerald-200">
                  <div className="flex items-center gap-2">
                    <HardDrive className="h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400" />
                    <span>
                      Dossier enregistré dans Google Drive :{' '}
                      <strong className="font-mono">{driveResult.fileName}</strong>
                    </span>
                  </div>
                  {driveResult.webLink && (
                    <a
                      href={driveResult.webLink}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 font-medium underline underline-offset-2"
                    >
                      <span>Ouvrir</span>
                      <ExternalLink className="h-3 w-3" />
                    </a>
                  )}
                </div>
              </div>
            )}

            {/* Copy-all toolbar */}
            {commandChain.steps.length > 1 && (
              <div className="flex items-center justify-between pl-9 pt-1">
                <span className="text-xs font-medium text-zinc-500 dark:text-zinc-400 tabular-nums">
                  {commandChain.steps.length} commandes générées dans l’ordre
                </span>
                <button
                  type="button"
                  onClick={() =>
                    copyToClipboard(
                      commandChain.steps
                        .map((s) => s.commandText)
                        .join('\n\n'),
                      'all',
                    )
                  }
                  className="inline-flex items-center gap-1.5 text-xs font-medium text-[#7B1E3A] hover:underline dark:text-[#ff8fa8] cursor-pointer"
                >
                  {copiedIndex === 'all' ? (
                    <>
                      <Check className="h-3.5 w-3.5" />
                      <span>Toute la chaîne copiée</span>
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5" />
                      <span>Tout copier</span>
                    </>
                  )}
                </button>
              </div>
            )}

            {/* Command Cards */}
            <div className="space-y-3 pl-9">
              {commandChain.steps.map((step, idx) => (
                <div
                  key={`${step.stepId}-${idx}`}
                  className="overflow-hidden rounded-xl border border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-900"
                >
                  <div className="flex items-center justify-between gap-3 border-b border-zinc-200 bg-zinc-50 px-4 py-2.5 dark:border-zinc-800 dark:bg-zinc-800/60">
                    <h3 className="text-xs font-semibold text-zinc-800 dark:text-zinc-200 tabular-nums">
                      Étape {idx + 1} · {step.title}
                    </h3>
                    <button
                      type="button"
                      onClick={() => copyToClipboard(step.commandText, idx)}
                      className="inline-flex items-center gap-1.5 rounded-md bg-[#7B1E3A] px-3 py-1 text-xs font-medium text-white transition-colors hover:bg-[#64162e] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#7B1E3A] whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      {copiedIndex === idx ? (
                        <>
                          <Check className="h-3 w-3" />
                          <span>{libelles.copie}</span>
                        </>
                      ) : (
                        <>
                          <Copy className="h-3 w-3" />
                          <span>{libelles.copier}</span>
                        </>
                      )}
                    </button>
                  </div>
                  <pre className="overflow-x-auto px-4 py-3 font-mono text-[13px] leading-relaxed text-zinc-800 whitespace-pre-wrap dark:text-zinc-200">
                    {step.commandText}
                  </pre>
                  {step.rationale && (
                    <p className="border-t border-zinc-100 bg-zinc-50/70 px-4 py-2 text-xs text-zinc-600 dark:border-zinc-800/70 dark:bg-zinc-950/40 dark:text-zinc-400">
                      {step.rationale}
                    </p>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}
        <div ref={bottomRef} />
      </div>

      {/* Bottom Action Bar */}
      <div className="sticky bottom-0 flex items-center justify-between gap-4 border-t border-zinc-200 bg-[#fafafa]/95 py-3.5 backdrop-blur-sm dark:border-zinc-800 dark:bg-[#141416]/95">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-1.5 px-2 py-1.5 text-sm font-medium text-zinc-600 transition-colors hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100 cursor-pointer"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>{libelles.retour}</span>
        </button>

        {isCaseStudy ? (
          <button
            type="button"
            onClick={onCompleteCaseStudy}
            className="inline-flex items-center gap-2 rounded-full bg-[#7B1E3A] px-6 py-2 text-sm font-semibold text-white transition-colors hover:bg-[#64162e] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#7B1E3A] whitespace-nowrap cursor-pointer"
          >
            <span>{libelles.continuer}</span>
            <ArrowRight className="h-4 w-4" />
          </button>
        ) : activeQuestion ? (
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => onSkipQuestion(activeQuestion)}
              className="px-3 py-2 text-sm font-medium text-zinc-600 transition-colors hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100 whitespace-nowrap cursor-pointer"
            >
              {libelles.passer}
            </button>

            {(activeQuestion.type === 'multi' ||
              activeQuestion.type === 'text' ||
              draft.otherOpen) && (
              <button
                type="button"
                disabled={!draftHasValue}
                onClick={handleContinue}
                className="inline-flex items-center gap-2 rounded-full bg-[#ff8fa8] px-6 py-2 text-sm font-semibold text-[#1a1a1a] transition-colors hover:bg-[#ff7a98] disabled:cursor-not-allowed disabled:opacity-45 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#7B1E3A] whitespace-nowrap cursor-pointer"
              >
                <span>{libelles.continuer}</span>
                <ArrowRight className="h-4 w-4" />
              </button>
            )}
          </div>
        ) : (
          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={onReset}
              className="inline-flex items-center gap-2 rounded-full border border-zinc-300 bg-white px-4 py-2 text-sm font-medium text-zinc-700 transition-colors hover:bg-zinc-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#7B1E3A] dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200 dark:hover:bg-zinc-800 whitespace-nowrap cursor-pointer"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>{libelles.recommencer}</span>
            </button>
            {onGoToExecution && (
              <button
                type="button"
                onClick={onGoToExecution}
                className="inline-flex items-center gap-2 rounded-full bg-[#7B1E3A] px-5 py-2 text-sm font-semibold text-white transition-colors hover:bg-[#64162e] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#7B1E3A] whitespace-nowrap cursor-pointer"
              >
                <span>Exécuter les commandes dans le chat</span>
                <ArrowRight className="h-4 w-4" />
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
