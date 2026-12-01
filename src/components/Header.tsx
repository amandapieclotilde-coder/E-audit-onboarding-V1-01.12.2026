import { Moon, RotateCcw, Sun } from 'lucide-react';
import { ONBOARDING_SCENARIO, PhaseId } from '../data/onboardingScenario';
import { BrandMark } from './BrandMark';

interface HeaderProps {
  inFlow: boolean;
  currentPhase: PhaseId | null;
  isComplete: boolean;
  isDark: boolean;
  onToggleTheme: () => void;
  onGoHome: () => void;
  onStartOrReset: () => void;
}

export function Header({
  inFlow,
  currentPhase,
  isComplete,
  isDark,
  onToggleTheme,
  onGoHome,
  onStartOrReset,
}: HeaderProps) {
  const { phases } = ONBOARDING_SCENARIO;
  const activePhaseIndex = currentPhase
    ? phases.findIndex((p) => p.id === currentPhase)
    : isComplete
      ? phases.findIndex((p) => p.id === 'commandes')
      : -1;

  return (
    <header className="sticky top-0 z-20 border-b border-zinc-200 bg-[#fafafa]/95 backdrop-blur-sm dark:border-zinc-800 dark:bg-[#141416]/95">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-8 px-4 py-3.5 sm:px-6">
        {/* Zone 1: Single-line Brand wordmark */}
        <button
          type="button"
          onClick={onGoHome}
          className="inline-flex items-center gap-2.5 font-display text-base font-bold tracking-tight text-zinc-900 transition-opacity hover:opacity-80 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#7B1E3A] dark:text-zinc-100 whitespace-nowrap shrink-0 cursor-pointer"
        >
          <BrandMark size="sm" />
          <span>E-audit</span>
        </button>

        {/* Zone 2: Clean typographic phase progression */}
        <nav
          aria-label="Phases de configuration"
          className="hidden md:flex items-center gap-3.5 lg:gap-5 text-[13px] lg:text-sm"
        >
          {phases.map((phase, index) => {
            const isActive = inFlow && index === activePhaseIndex;
            const isDone = inFlow && index < activePhaseIndex;

            return (
              <span
                key={phase.id}
                aria-current={isActive ? 'step' : undefined}
                className={`relative py-1 whitespace-nowrap shrink-0 transition-colors tabular-nums ${
                  isActive
                    ? 'font-semibold text-zinc-900 dark:text-zinc-100'
                    : isDone
                      ? 'font-medium text-[#7B1E3A] dark:text-[#ff8fa8]'
                      : 'text-zinc-500 dark:text-zinc-400'
                }`}
              >
                <span className="mr-1.5 font-mono text-xs opacity-75">
                  0{index + 1}.
                </span>
                {phase.label}
                {isActive && (
                  <span
                    aria-hidden="true"
                    className="absolute inset-x-0 -bottom-3.5 h-0.5 bg-[#7B1E3A] dark:bg-[#ff8fa8]"
                  />
                )}
              </span>
            );
          })}
        </nav>

        {/* Zone 3: Theme toggle + primary action */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={onToggleTheme}
            aria-label={isDark ? 'Passer en mode clair' : 'Passer en mode sombre'}
            title={isDark ? 'Mode clair' : 'Mode sombre'}
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-zinc-200 bg-white text-zinc-700 transition-colors hover:bg-zinc-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#7B1E3A] dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300 dark:hover:bg-zinc-800 cursor-pointer"
          >
            {isDark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          </button>

          <button
            type="button"
            onClick={onStartOrReset}
            className="inline-flex items-center gap-2 rounded-full bg-[#7B1E3A] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#64162e] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#7B1E3A] whitespace-nowrap shrink-0 cursor-pointer"
          >
            {inFlow ? (
              <>
                <RotateCcw className="h-3.5 w-3.5" />
                <span>Recommencer</span>
              </>
            ) : (
              <span>Démarrer</span>
            )}
          </button>
        </div>
      </div>

      {/* Mobile compact phase progress bar */}
      {inFlow && (
        <div className="flex items-center justify-between border-t border-zinc-200/70 px-4 py-2 text-xs md:hidden dark:border-zinc-800/70">
          <span className="font-medium text-zinc-700 dark:text-zinc-300">
            Phase {Math.max(activePhaseIndex, 0) + 1}/{phases.length} ·{' '}
            {phases[Math.max(activePhaseIndex, 0)]?.label}
          </span>
          <div className="flex items-center gap-1.5" aria-hidden="true">
            {phases.map((p, idx) => (
              <span
                key={p.id}
                className={`h-1.5 rounded-full transition-all ${
                  idx === activePhaseIndex
                    ? 'w-6 bg-[#7B1E3A] dark:bg-[#ff8fa8]'
                    : idx < activePhaseIndex
                      ? 'w-2 bg-[#ff8fa8]'
                      : 'w-2 bg-zinc-300 dark:bg-zinc-700'
                }`}
              />
            ))}
          </div>
        </div>
      )}
    </header>
  );
}
