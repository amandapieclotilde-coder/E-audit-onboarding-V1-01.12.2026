import { useEffect, useRef, useState } from 'react';
import {
  Check,
  ChevronDown,
  Compass,
  LayoutGrid,
  Presentation,
  Settings,
  Terminal,
  Workflow,
} from 'lucide-react';

export type MainPageId =
  | 'welcome'
  | 'onboarding'
  | 'execution'
  | 'n8n'
  | 'settings';

interface MainPageItem {
  id: MainPageId;
  label: string;
  description: string;
  icon: typeof Presentation;
}

const MAIN_PAGES: MainPageItem[] = [
  {
    id: 'welcome',
    label: 'Présentation',
    description: 'Accueil et identification client',
    icon: Presentation,
  },
  {
    id: 'onboarding',
    label: 'Parcours Onboarding',
    description: 'Profil, besoins, étude de cas et commandes',
    icon: Compass,
  },
  {
    id: 'execution',
    label: 'Atelier pratique',
    description: 'Exécution des commandes, chat et tables',
    icon: Terminal,
  },
  {
    id: 'n8n',
    label: 'Workflow n8n & Export',
    description: 'Architecture webhook et export HTML',
    icon: Workflow,
  },
  {
    id: 'settings',
    label: 'Paramètres',
    description: 'Thèmes, contexte de mission et mémoire',
    icon: Settings,
  },
];

interface PageNavigationBarProps {
  activePageId: MainPageId;
  onSelectPage: (pageId: MainPageId) => void;
}

export function PageNavigationBar({
  activePageId,
  onSelectPage,
}: PageNavigationBarProps) {
  const [navOpen, setNavOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement | null>(null);

  const activePage =
    MAIN_PAGES.find((p) => p.id === activePageId) ?? MAIN_PAGES[0];
  const otherPages = MAIN_PAGES.filter((p) => p.id !== activePage.id);
  const ActiveIcon = activePage.icon;

  useEffect(() => {
    if (!navOpen) return;
    const handlePointerDown = (e: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(e.target as Node)
      ) {
        setNavOpen(false);
      }
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setNavOpen(false);
    };
    document.addEventListener('mousedown', handlePointerDown);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [navOpen]);

  return (
    <div ref={containerRef} data-demo-id="nav-segmented-bar" className="relative inline-flex">
      <div
        role="navigation"
        aria-label="Navigation entre les pages principales"
        className="inline-flex items-center gap-1 rounded-xl border border-[var(--ea-border-strong)] bg-[var(--ea-surface-muted)] p-1"
      >
        {/* Page active */}
        <button
          type="button"
          onClick={() => setNavOpen(false)}
          aria-current="page"
          className="inline-flex items-center gap-2 rounded-lg bg-[var(--ea-active-bg)] px-3.5 py-1.5 text-xs font-semibold text-[var(--ea-fg)] shadow-xs whitespace-nowrap shrink-0 cursor-default"
        >
          <ActiveIcon className="h-3.5 w-3.5 text-[var(--ea-fg)] shrink-0" />
          <span>{activePage.label}</span>
        </button>

        {/* Tab Navigation après la page active */}
        <button
          type="button"
          onClick={() => setNavOpen((prev) => !prev)}
          aria-haspopup="menu"
          aria-expanded={navOpen}
          className={`inline-flex items-center gap-2 rounded-lg px-3.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
            navOpen
              ? 'bg-[var(--ea-surface)] text-[var(--ea-fg)] shadow-xs'
              : 'text-[var(--ea-fg-muted)] hover:bg-[var(--ea-surface)]/60 hover:text-[var(--ea-fg)]'
          }`}
        >
          <LayoutGrid className="h-3.5 w-3.5 shrink-0" />
          <span>Navigation</span>
          <ChevronDown
            className={`h-3.5 w-3.5 transition-transform shrink-0 ${
              navOpen ? 'rotate-180' : ''
            }`}
          />
        </button>
      </div>

      {/* Menu déroulant des autres pages principales */}
      {navOpen && (
        <div
          role="menu"
          aria-label="Autres pages principales"
          className="absolute left-0 top-full mt-2 w-72 sm:w-80 rounded-xl border border-[var(--ea-border)] bg-[var(--ea-surface)] p-1.5 shadow-xl z-50"
        >
          <div className="px-2.5 py-1.5 text-[11px] font-semibold text-[var(--ea-fg-muted)]">
            Pages principales de l’application
          </div>
          <div className="space-y-0.5">
            {otherPages.map((page) => {
              const Icon = page.icon;
              return (
                <button
                  key={page.id}
                  type="button"
                  role="menuitem"
                  onClick={() => {
                    onSelectPage(page.id);
                    setNavOpen(false);
                  }}
                  className="flex w-full items-start gap-3 rounded-lg px-2.5 py-2 text-left transition-colors hover:bg-[var(--ea-surface-muted)] cursor-pointer"
                >
                  <span className="mt-0.5 inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-[var(--ea-border)] bg-[var(--ea-bg)] text-[var(--ea-prose-accent)]">
                    <Icon className="h-3.5 w-3.5" />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block text-xs font-semibold text-[var(--ea-fg)]">
                      {page.label}
                    </span>
                    <span className="block text-[11px] text-[var(--ea-fg-muted)] truncate">
                      {page.description}
                    </span>
                  </span>
                </button>
              );
            })}
          </div>

          <div className="mt-1 border-t border-[var(--ea-border)] pt-1">
            <div className="flex items-center justify-between px-2.5 py-1.5 text-[11px] text-[var(--ea-fg-muted)]">
              <span className="inline-flex items-center gap-1.5">
                <Check className="h-3 w-3 text-[var(--ea-prose-accent)]" />
                <span>Page active : {activePage.label}</span>
              </span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
