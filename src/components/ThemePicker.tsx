import { useEffect, useRef, useState } from 'react';
import { Check, ChevronDown, Palette } from 'lucide-react';
import { APP_THEMES, ThemeId, getThemeById } from '../data/themes';

interface ThemePickerProps {
  themeId: ThemeId;
  onSelectTheme: (id: ThemeId) => void;
}

export function ThemePicker({ themeId, onSelectTheme }: ThemePickerProps) {
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const current = getThemeById(themeId);

  useEffect(() => {
    if (!open) return;
    const handlePointerDown = (e: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(e.target as Node)
      ) {
        setOpen(false);
      }
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    document.addEventListener('mousedown', handlePointerDown);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [open]);

  const lightThemes = APP_THEMES.filter((t) => t.group === 'clair');
  const darkThemes = APP_THEMES.filter((t) => t.group === 'sombre');

  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-label={`Thème actuel : ${current.label}. Changer de thème`}
        title={`Thème : ${current.label}`}
        className="inline-flex h-9 items-center gap-2 rounded-lg border border-[var(--ea-border)] bg-[var(--ea-surface)] px-2.5 text-xs font-medium text-[var(--ea-fg)] transition-colors hover:bg-[var(--ea-surface-muted)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#7B1E3A] whitespace-nowrap shrink-0 cursor-pointer"
      >
        <Palette className="h-3.5 w-3.5 text-[var(--ea-fg-muted)]" />
        <span className="hidden sm:inline">{current.label}</span>
        <span
          aria-hidden="true"
          className="h-2.5 w-2.5 rounded-full border border-black/15 dark:border-white/25"
          style={{ backgroundColor: current.swatch }}
        />
        <ChevronDown
          className={`h-3.5 w-3.5 text-[var(--ea-fg-muted)] transition-transform ${
            open ? 'rotate-180' : ''
          }`}
        />
      </button>

      {open && (
        <div
          role="listbox"
          aria-label="Sélectionner un thème"
          className="absolute right-0 mt-2 w-64 rounded-xl border border-[var(--ea-border)] bg-[var(--ea-surface)] p-2 shadow-xl z-50"
        >
          <div className="px-2 py-1 text-[11px] font-semibold text-[var(--ea-fg-muted)]">
            Thèmes clairs
          </div>
          <div className="space-y-0.5">
            {lightThemes.map((t) => {
              const selected = t.id === themeId;
              return (
                <button
                  key={t.id}
                  type="button"
                  role="option"
                  aria-selected={selected}
                  onClick={() => {
                    onSelectTheme(t.id);
                    setOpen(false);
                  }}
                  className={`flex w-full items-center justify-between gap-2 rounded-lg px-2.5 py-1.5 text-left text-xs transition-colors cursor-pointer ${
                    selected
                      ? 'bg-[var(--ea-active-bg)] font-semibold text-[var(--ea-fg)]'
                      : 'text-[var(--ea-fg)] hover:bg-[var(--ea-surface-muted)]'
                  }`}
                >
                  <span className="flex items-center gap-2.5">
                    <span
                      aria-hidden="true"
                      className="h-3.5 w-3.5 rounded-full border border-black/15 shrink-0"
                      style={{ backgroundColor: t.swatch }}
                    />
                    <span>{t.label}</span>
                  </span>
                  {selected && (
                    <Check className="h-3.5 w-3.5 text-[var(--ea-accent)] shrink-0" />
                  )}
                </button>
              );
            })}
          </div>

          <div className="my-1.5 border-t border-[var(--ea-border)]" />

          <div className="px-2 py-1 text-[11px] font-semibold text-[var(--ea-fg-muted)]">
            Thèmes sombres
          </div>
          <div className="space-y-0.5">
            {darkThemes.map((t) => {
              const selected = t.id === themeId;
              return (
                <button
                  key={t.id}
                  type="button"
                  role="option"
                  aria-selected={selected}
                  onClick={() => {
                    onSelectTheme(t.id);
                    setOpen(false);
                  }}
                  className={`flex w-full items-center justify-between gap-2 rounded-lg px-2.5 py-1.5 text-left text-xs transition-colors cursor-pointer ${
                    selected
                      ? 'bg-[var(--ea-active-bg)] font-semibold text-[var(--ea-fg)]'
                      : 'text-[var(--ea-fg)] hover:bg-[var(--ea-surface-muted)]'
                  }`}
                >
                  <span className="flex items-center gap-2.5">
                    <span
                      aria-hidden="true"
                      className="h-3.5 w-3.5 rounded-full border border-white/25 shrink-0"
                      style={{ backgroundColor: t.swatch }}
                    />
                    <span>{t.label}</span>
                  </span>
                  {selected && (
                    <Check className="h-3.5 w-3.5 text-[var(--ea-accent)] shrink-0" />
                  )}
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
