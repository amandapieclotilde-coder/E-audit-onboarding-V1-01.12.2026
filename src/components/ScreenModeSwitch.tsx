import { Maximize2, Minimize2 } from 'lucide-react';

interface ScreenModeSwitchProps {
  isFullscreen: boolean;
  onChange: (fullscreen: boolean) => void;
  compact?: boolean;
}

export function ScreenModeSwitch({
  isFullscreen,
  onChange,
  compact = false,
}: ScreenModeSwitchProps) {
  return (
    <div
      role="group"
      aria-label="Mode d'affichage écran"
      className="inline-flex items-center gap-0.5 rounded-lg border border-[var(--ea-border)] bg-[var(--ea-surface-muted)] p-0.5 shrink-0"
    >
      <button
        type="button"
        aria-pressed={!isFullscreen}
        onClick={() => onChange(false)}
        title="Affichage normal (largeur standard)"
        className={`inline-flex items-center gap-1.5 rounded-md font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
          compact ? 'px-2 py-1 text-[11px]' : 'px-2.5 py-1 text-xs'
        } ${
          !isFullscreen
            ? 'bg-[var(--ea-surface)] text-[var(--ea-fg)] shadow-xs'
            : 'text-[var(--ea-fg-muted)] hover:text-[var(--ea-fg)]'
        }`}
      >
        <Minimize2 className="h-3 w-3 shrink-0" />
        <span>Normal screen</span>
      </button>

      <button
        type="button"
        aria-pressed={isFullscreen}
        onClick={() => onChange(true)}
        title="Affichage plein écran (toute la largeur)"
        className={`inline-flex items-center gap-1.5 rounded-md font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
          compact ? 'px-2 py-1 text-[11px]' : 'px-2.5 py-1 text-xs'
        } ${
          isFullscreen
            ? 'bg-[#7B1E3A] text-white shadow-xs'
            : 'text-[var(--ea-fg-muted)] hover:text-[var(--ea-fg)]'
        }`}
      >
        <Maximize2 className="h-3 w-3 shrink-0" />
        <span>Full screen</span>
      </button>
    </div>
  );
}
