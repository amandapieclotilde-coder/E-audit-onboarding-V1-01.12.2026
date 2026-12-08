import { RotateCcw } from 'lucide-react';
import { ONBOARDING_SCENARIO, PhaseId } from '../data/onboardingScenario';
import { ThemeId } from '../data/themes';
import { BrandMark } from './BrandMark';
import { ScreenModeSwitch } from './ScreenModeSwitch';
import { ThemePicker } from './ThemePicker';

interface HeaderProps {
  inFlow: boolean;
  currentPhase: PhaseId | null;
  isComplete: boolean;
  themeId: ThemeId;
  isFullscreen: boolean;
  onSelectTheme: (id: ThemeId) => void;
  onToggleFullscreen: () => void;
  onGoHome: () => void;
  onStartOrReset: () => void;
}

export function Header({
  inFlow,
  currentPhase,
  isComplete,
  themeId,
  isFullscreen,
  onSelectTheme,
  onToggleFullscreen,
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
    <header data-demo-id="header-bar" className="sticky top-0 z-20 border-b border-[var(--ea-border)] bg-[var(--ea-bg)]/95 backdrop-blur-sm text-[var(--ea-fg)]">
      <div
        className={`mx-auto flex items-center justify-between gap-6 transition-all ${
          isFullscreen
            ? 'max-w-full px-3 py-2.5 sm:px-5'
            : 'max-w-6xl px-4 py-3.5 sm:px-6'
        }`}
      >
        {/* Zone 1: Single-line Brand wordmark */}
        <button
          type="button"
          onClick={onGoHome}
          className="inline-flex items-center gap-2.5 font-display text-base font-bold tracking-tight text-[var(--ea-fg)] transition-opacity hover:opacity-80 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#7B1E3A] whitespace-nowrap shrink-0 cursor-pointer"
        >
          <BrandMark size="sm" />
          <span>E-audit</span>
        </button>

        {/* Zone 2: Clean typographic phase progression */}
        <nav
          data-demo-id="header-phases"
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
                    ? 'font-semibold text-[var(--ea-fg)]'
                    : isDone
                      ? 'font-medium text-[var(--ea-prose-accent)]'
                      : 'text-[var(--ea-fg-muted)]'
                }`}
              >
                <span className="mr-1.5 font-mono text-xs opacity-75">
                  0{index + 1}.
                </span>
                {phase.label}
                {isActive && (
                  <span
                    aria-hidden="true"
                    className="absolute inset-x-0 -bottom-3.5 h-0.5 bg-[var(--ea-prose-accent)]"
                  />
                )}
              </span>
            );
          })}
        </nav>

        {/* Zone 3: Theme picker + primary action + fullscreen icon */}
        <div className="flex items-center gap-2.5 shrink-0">
          <div data-demo-id="theme-picker">
            <ThemePicker themeId={themeId} onSelectTheme={onSelectTheme} />
          </div>

          <button
            type="button"
            data-demo-id="btn-start-reset"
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

          <div data-demo-id="btn-fullscreen">
            <ScreenModeSwitch
              isFullscreen={isFullscreen}
              onToggle={onToggleFullscreen}
            />
          </div>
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
