import { Maximize2, Minimize2 } from 'lucide-react';

interface ScreenModeSwitchProps {
  isFullscreen: boolean;
  onToggle: () => void;
}

export function ScreenModeSwitch({
  isFullscreen,
  onToggle,
}: ScreenModeSwitchProps) {
  return (
    <button
      type="button"
      onClick={onToggle}
      aria-pressed={isFullscreen}
      aria-label={isFullscreen ? 'Normal screen' : 'Full screen'}
      title={isFullscreen ? 'Normal screen' : 'Full screen'}
      className={`inline-flex h-9 w-9 items-center justify-center rounded-lg border transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#7B1E3A] shrink-0 cursor-pointer ${
        isFullscreen
          ? 'border-[#7B1E3A] bg-[#7B1E3A] text-white hover:bg-[#64162e]'
          : 'border-[var(--ea-border)] bg-[var(--ea-surface)] text-[var(--ea-fg)] hover:bg-[var(--ea-surface-muted)]'
      }`}
    >
      {isFullscreen ? (
        <Minimize2 className="h-4 w-4" aria-hidden="true" />
      ) : (
        <Maximize2 className="h-4 w-4" aria-hidden="true" />
      )}
    </button>
  );
}
