export type ThemeId =
  | 'bordeaux'
  | 'clair'
  | 'claire'
  | 'gris-clair'
  | 'gris-moyen'
  | 'marron'
  | 'gris-fonce'
  | 'noir'
  | 'noir-fonce'
  | 'sombre';

export interface AppTheme {
  id: ThemeId;
  label: string;
  group: 'clair' | 'sombre';
  isDark: boolean;
  swatch: string;
  description: string;
}

export const THEME_STORAGE_KEY = 'e_audit_theme_v2';
export const LEGACY_THEME_STORAGE_KEY = 'e_audit_theme_v1';

export const APP_THEMES: AppTheme[] = [
  {
    id: 'bordeaux',
    label: 'Bordeaux',
    group: 'clair',
    isDark: false,
    swatch: '#7B1E3A',
    description: 'Fond rose poudré chaud et accents bordeaux E-audit',
  },
  {
    id: 'clair',
    label: 'Clair',
    group: 'clair',
    isDark: false,
    swatch: '#e2e8f0',
    description: 'Blanc pur et volet gris bleuté doux',
  },
  {
    id: 'claire',
    label: 'Claire',
    group: 'clair',
    isDark: false,
    swatch: '#ffffff',
    description: 'Blanc neutre haute lisibilité',
  },
  {
    id: 'gris-clair',
    label: 'Gris clair',
    group: 'clair',
    isDark: false,
    swatch: '#e2e2dc',
    description: 'Pierre minérale claire anti-éblouissement',
  },
  {
    id: 'gris-moyen',
    label: 'Gris moyen',
    group: 'clair',
    isDark: false,
    swatch: '#b8b4ac',
    description: 'Gris sable équilibré pour lecture prolongée',
  },
  {
    id: 'marron',
    label: 'Marron',
    group: 'clair',
    isDark: false,
    swatch: '#6b3e26',
    description: 'Parchemin chaud et accents cacao',
  },
  {
    id: 'gris-fonce',
    label: 'Gris foncé',
    group: 'sombre',
    isDark: true,
    swatch: '#4b5058',
    description: 'Ardoise sombre contrastée',
  },
  {
    id: 'noir',
    label: 'Noir',
    group: 'sombre',
    isDark: true,
    swatch: '#2c2c30',
    description: 'Graphite mat équilibré',
  },
  {
    id: 'noir-fonce',
    label: 'Noir foncé',
    group: 'sombre',
    isDark: true,
    swatch: '#111113',
    description: 'Carbone profond haute précision',
  },
  {
    id: 'sombre',
    label: 'Sombre',
    group: 'sombre',
    isDark: true,
    swatch: '#e11d74',
    description: 'Obsidienne nocturne et accent magenta',
  },
];

export function isValidThemeId(value: string | null | undefined): value is ThemeId {
  return APP_THEMES.some((t) => t.id === value);
}

export function getThemeById(id: ThemeId): AppTheme {
  return APP_THEMES.find((t) => t.id === id) ?? APP_THEMES[2];
}

export function loadInitialThemeId(): ThemeId {
  try {
    const savedV2 = localStorage.getItem(THEME_STORAGE_KEY);
    if (isValidThemeId(savedV2)) return savedV2;

    const savedV1 = localStorage.getItem(LEGACY_THEME_STORAGE_KEY);
    if (savedV1 === 'dark') return 'noir-fonce';
    if (savedV1 === 'light') return 'claire';
  } catch {
    // Ignore storage error
  }
  if (
    typeof window !== 'undefined' &&
    window.matchMedia?.('(prefers-color-scheme: dark)').matches
  ) {
    return 'noir-fonce';
  }
  return 'claire';
}

export function applyThemeToDocument(theme: AppTheme): void {
  if (typeof document === 'undefined') return;
  const root = document.documentElement;
  root.setAttribute('data-theme', theme.id);
  root.style.colorScheme = theme.isDark ? 'dark' : 'light';
  if (theme.isDark) {
    root.classList.add('dark');
  } else {
    root.classList.remove('dark');
  }
  try {
    localStorage.setItem(THEME_STORAGE_KEY, theme.id);
  } catch {
    // Ignore storage error
  }
}
