import { MainPageId } from '../components/PageNavigationBar';

export type DemoCategoryId = 'pages' | 'special' | 'workflow' | 'logiciels';

export type DemoItemKind =
  | 'page'
  | 'component'
  | 'subcomponent'
  | 'button'
  | 'special'
  | 'workflow'
  | 'mission_step';

export type DemoHierarchyLevel = 'page' | 'component' | 'element';

export interface DemoAccordionSection {
  id: string;
  title: string;
  content: string;
  bullets?: string[];
  defaultOpen?: boolean;
}

export interface DemoMissionTableSpec {
  tableNumber: number;
  name: string;
  purpose: string;
  columns: string[];
}

export interface DemoTourItem {
  id: string;
  category: DemoCategoryId;
  kind: DemoItemKind;
  kindLabel: string;
  /** Niveau hiérarchique dans le sommaire : Page -> Composant principal -> Élément du composant */
  hierarchyLevel: DemoHierarchyLevel;
  /** ID du composant principal parent lorsque hierarchyLevel === 'element' */
  parentComponentId?: string;
  title: string;
  breadcrumb: string;
  pageId: MainPageId;
  targetSelector?: string;
  groupId: string;
  groupTitle: string;
  /** Minimum obligatoire : Nom, Description, Pourquoi, Fonctionnement, Composants en corrélation */
  nom: string;
  description: string;
  pourquoi: string;
  fonctionnement: string;
  correlations: Array<{ id: string; label: string }>;
  /** Sections accordéon additionnelles variables par composant */
  extraSections?: DemoAccordionSection[];
  /** Blocs de 2 à 9 tables pour les étapes de mission par logiciel */
  softwareName?: string;
  missionTables?: DemoMissionTableSpec[];
}

export const DEMO_CATEGORY_LABELS: Record<DemoCategoryId | 'all', string> = {
  all: 'Tout',
  pages: 'Pages & UI',
  special: 'Spéciaux',
  workflow: 'Workflow',
  logiciels: 'Logiciels',
};

/**
 * Ordre strict du sommaire et du parcours Précédent / Suivant :
 * Pour chaque Page -> chaque Composant principal de la page -> tous les éléments du composant dans l'ordre,
 * avant de passer au composant principal suivant, puis à la page suivante.
 */
export const PRODUCT_DEMO_ITEMS: DemoTourItem[] = [
  // =========================================================================
  // PAGE 01 · PAGE PRÉSENTATION (ACCUEIL)
  // =========================================================================
  {
    id: 'page-welcome',
    category: 'pages',
    kind: 'page',
    kindLabel: 'Page principale',
    hierarchyLevel: 'page',
    title: 'Page Présentation',
    breadcrumb: '01 · Page Présentation',
    pageId: 'welcome',
    targetSelector: '[data-demo-id="page-welcome"]',
    groupId: 'grp-pages-welcome',
    groupTitle: '01 · Page Présentation',
    nom: 'WelcomeView — Page Présentation (écran d’accueil)',
    description:
      'Écran d’ouverture de l’application E-audit présentant l’en-tête global, la proposition de valeur en 4 points numérotés, l’identification optionnelle du client et le point d’entrée vers le parcours guidé.',
    pourquoi:
      'Permet à l’auditeur ou au cabinet de comprendre immédiatement la chaîne d’automatisation avant de lancer une mission et d’associer son nom/organisation à la session Google Sheets / Drive.',
    fonctionnement:
      'Regroupe 3 composants principaux parcourus dans l’ordre : l’En-tête global & Barre de navigation, le Bloc Proposition de valeur (4 étapes), puis le Formulaire d’identification client & bouton Commencer. Aucun flou arrière n’est appliqué sur une page complète.',
    correlations: [
      { id: 'header-bar', label: 'C1 · En-tête global & Navigation' },
      { id: 'welcome-value-points', label: 'C2 · Proposition de valeur (4 points)' },
      { id: 'welcome-client-form', label: 'C3 · Formulaire client' },
      { id: 'page-onboarding', label: 'Page 02 · Parcours Onboarding' },
    ],
    extraSections: [
      {
        id: 'hierarchie-page-welcome',
        title: 'Ordre des composants de la page',
        content:
          'Le sommaire parcourt successivement les 3 composants principaux de la page et l’ensemble de leurs éléments :',
        bullets: [
          'Composant 1 : En-tête global Header (Phases → Thèmes → Démarrer → Plein écran → Navigation)',
          'Composant 2 : Liste des 4 étapes de valeur E-audit',
          'Composant 3 : Formulaire d’identification client et bouton Commencer',
        ],
      },
    ],
  },

  // --- Page 01 · Composant principal 1 : En-tête global & Navigation ---
  {
    id: 'header-bar',
    category: 'pages',
    kind: 'component',
    kindLabel: 'Composant principal',
    hierarchyLevel: 'component',
    title: 'En-tête global & Barre de navigation',
    breadcrumb: '01 · Page Présentation · Composant 1',
    pageId: 'welcome',
    targetSelector: '[data-demo-id="header-bar"]',
    groupId: 'grp-pages-welcome',
    groupTitle: '01 · Page Présentation',
    nom: 'Header — Barre supérieure persistante & Navigation',
    description:
      'Bandeau supérieur fixe contenant de gauche à droite : le logo circulaire E-audit, la barre des 6 phases (01 à 06), le sélecteur rapide de thèmes, le bouton Démarrer/Recommencer, l’icône Plein écran et la barre de navigation segmentée.',
    pourquoi:
      'Offre un repère constant sur l’avancement de la mission et rassemble tous les contrôles transverses sans quitter la page courante.',
    fonctionnement:
      'Reste ancré en haut du viewport. Ses 5 éléments enfants sont traités de gauche à droite avant de passer au composant principal suivant de la page.',
    correlations: [
      { id: 'header-phases', label: '1. Barre des 6 phases' },
      { id: 'theme-picker', label: '2. Sélecteur rapide de thèmes' },
      { id: 'btn-start-reset', label: '3. Bouton Démarrer / Recommencer' },
      { id: 'btn-fullscreen', label: '4. Icône Plein écran' },
      { id: 'nav-segmented-bar', label: '5. Barre Navigation segmentée' },
    ],
  },
  {
    id: 'header-phases',
    category: 'pages',
    kind: 'subcomponent',
    kindLabel: 'Élément 1.1',
    hierarchyLevel: 'element',
    parentComponentId: 'header-bar',
    title: 'Barre des 6 phases (01. Profil → 06. Exécution)',
    breadcrumb: '01 · Page Présentation · En-tête · Élément 1',
    pageId: 'welcome',
    targetSelector: '[data-demo-id="header-phases"]',
    groupId: 'grp-pages-welcome',
    groupTitle: '01 · Page Présentation',
    nom: 'Progression typographique des 6 phases de configuration',
    description:
      'Indicateur linéaire affichant les 6 phases du scénario E-audit : 01. Profil, 02. Besoins, 03. Étude de cas, 04. Documents, 05. Commandes, 06. Exécution.',
    pourquoi:
      'Situe immédiatement l’utilisateur dans le cycle d’onboarding et souligne la phase active ou déjà complétée.',
    fonctionnement:
      'Met en surbrillance et souligne l’étape en cours pendant le Parcours Onboarding ; passe automatiquement à « 06. Exécution » dans l’Atelier pratique.',
    correlations: [
      { id: 'header-bar', label: 'En-tête global' },
      { id: 'page-onboarding', label: 'Page Parcours Onboarding' },
      { id: 'page-execution', label: 'Page Atelier pratique' },
    ],
  },
  {
    id: 'theme-picker',
    category: 'pages',
    kind: 'subcomponent',
    kindLabel: 'Élément 1.2',
    hierarchyLevel: 'element',
    parentComponentId: 'header-bar',
    title: 'Sélecteur rapide de thème (10 thèmes)',
    breadcrumb: '01 · Page Présentation · En-tête · Élément 2',
    pageId: 'welcome',
    targetSelector: '[data-demo-id="theme-picker"]',
    groupId: 'grp-pages-welcome',
    groupTitle: '01 · Page Présentation',
    nom: 'ThemePicker — Menu déroulant des 10 thèmes E-audit',
    description:
      'Bouton compact dans l’en-tête ouvrant la liste des 10 thèmes officiels (Bordeaux, Clair, Claire, Gris clair, Gris moyen, Marron, Gris foncé, Noir, Noir foncé, Sombre) avec pastille couleur.',
    pourquoi:
      'Permet de changer instantanément de thème visuel durant une démonstration client sans quitter la vue active.',
    fonctionnement:
      'Synchronisé avec l’attribut `data-theme` du document, les variables CSS `--ea-*` et la grille complète de la page Paramètres.',
    correlations: [
      { id: 'header-bar', label: 'En-tête global' },
      { id: 'settings-themes-grid', label: 'Grille des 10 thèmes (Paramètres)' },
    ],
  },
  {
    id: 'btn-start-reset',
    category: 'pages',
    kind: 'button',
    kindLabel: 'Élément 1.3 · Bouton',
    hierarchyLevel: 'element',
    parentComponentId: 'header-bar',
    title: 'Bouton « Démarrer / Recommencer »',
    breadcrumb: '01 · Page Présentation · En-tête · Élément 3',
    pageId: 'welcome',
    targetSelector: '[data-demo-id="btn-start-reset"]',
    groupId: 'grp-pages-welcome',
    groupTitle: '01 · Page Présentation',
    nom: 'Bouton principal En-tête (Démarrer / Recommencer)',
    description:
      'Bouton bordeaux permanent à droite de l’en-tête permettant de lancer le questionnaire depuis n’importe quelle page ou de réinitialiser la session en cours.',
    pourquoi:
      'Garantit qu’un nouvel utilisateur ou démonstrateur peut démarrer ou remettre à zéro une démonstration en un clic.',
    fonctionnement:
      'Affiche « Démarrer » hors parcours et lance une session ; affiche « Recommencer » pendant le parcours ou l’atelier et réinitialise réponses et session.',
    correlations: [
      { id: 'header-bar', label: 'En-tête global' },
      { id: 'welcome-btn-start', label: 'Bouton Commencer' },
    ],
  },
  {
    id: 'btn-fullscreen',
    category: 'pages',
    kind: 'button',
    kindLabel: 'Élément 1.4 · Bouton',
    hierarchyLevel: 'element',
    parentComponentId: 'header-bar',
    title: 'Icône Switch « Plein écran / Normal »',
    breadcrumb: '01 · Page Présentation · En-tête · Élément 4',
    pageId: 'welcome',
    targetSelector: '[data-demo-id="btn-fullscreen"]',
    groupId: 'grp-pages-welcome',
    groupTitle: '01 · Page Présentation',
    nom: 'ScreenModeSwitch — Bascule plein écran sans étiquette',
    description:
      'Bouton icône situé immédiatement à droite du bouton Démarrer dans l’en-tête, basculant entre le mode écran normal et le mode plein écran élargi.',
    pourquoi:
      'Libère un maximum d’espace horizontal pour la lecture des grands tableaux d’audit (Programme de travail, Design, Cartographie).',
    fonctionnement:
      'Appelle l’API native `requestFullscreen()` avec repli CSS pleine fenêtre (`fixed inset-0`) et met à jour `screenManager` (`wide` / `normal`). La touche Échap quitte le mode.',
    correlations: [
      { id: 'header-bar', label: 'En-tête global' },
      { id: 'page-execution', label: 'Page Atelier pratique' },
    ],
  },
  {
    id: 'nav-segmented-bar',
    category: 'pages',
    kind: 'subcomponent',
    kindLabel: 'Élément 1.5',
    hierarchyLevel: 'element',
    parentComponentId: 'header-bar',
    title: 'Barre de navigation segmentée',
    breadcrumb: '01 · Page Présentation · Navigation · Élément 5',
    pageId: 'welcome',
    targetSelector: '[data-demo-id="nav-segmented-bar"]',
    groupId: 'grp-pages-welcome',
    groupTitle: '01 · Page Présentation',
    nom: 'PageNavigationBar — Onglet actif & Menu Navigation',
    description:
      'Composant segmenté affichant uniquement la page active suivie du bouton Navigation, dont le menu déroulant liste les 4 autres pages principales de l’application.',
    pourquoi:
      'Allège l’interface en évitant une longue rangée d’onglets tout en gardant un accès rapide à toutes les vues majeures.',
    fonctionnement:
      'Le premier segment indique la page courante ; le second (« Navigation ») ouvre le menu des autres vues avec description courte.',
    correlations: [
      { id: 'page-welcome', label: 'Page Présentation' },
      { id: 'page-onboarding', label: 'Page Parcours Onboarding' },
      { id: 'page-execution', label: 'Page Atelier pratique' },
      { id: 'page-n8n', label: 'Page Workflow n8n' },
      { id: 'page-settings', label: 'Page Paramètres' },
    ],
  },

  // --- Page 01 · Composant principal 2 : Proposition de valeur ---
  {
    id: 'welcome-value-points',
    category: 'pages',
    kind: 'component',
    kindLabel: 'Composant principal',
    hierarchyLevel: 'component',
    title: 'Bloc 4 étapes d’automatisation E-audit',
    breadcrumb: '01 · Page Présentation · Composant 2',
    pageId: 'welcome',
    targetSelector: '[data-demo-id="welcome-value-points"]',
    groupId: 'grp-pages-welcome',
    groupTitle: '01 · Page Présentation',
    nom: 'Liste structurée des 4 piliers du scénario',
    description:
      'Section centrale en 4 points numérotés (01 à 04) présentant la prise en main rapide, la génération intelligente de commandes, la mise en situation métier et l’exécution interactive.',
    pourquoi:
      'Donne aux auditeurs et clients une vue synthétique du déroulement de la session avant même de commencer la saisie.',
    fonctionnement:
      'Chaque point est lu directement depuis `ONBOARDING_SCENARIO.accueil.points` et s’adapte automatiquement au thème actif.',
    correlations: [
      { id: 'page-welcome', label: 'Page Présentation' },
      { id: 'welcome-client-form', label: 'C3 · Formulaire client' },
    ],
  },

  // --- Page 01 · Composant principal 3 : Formulaire client & Lancement ---
  {
    id: 'welcome-client-form',
    category: 'pages',
    kind: 'component',
    kindLabel: 'Composant principal',
    hierarchyLevel: 'component',
    title: 'Formulaire d’identification client',
    breadcrumb: '01 · Page Présentation · Composant 3',
    pageId: 'welcome',
    targetSelector: '[data-demo-id="welcome-client-form"]',
    groupId: 'grp-pages-welcome',
    groupTitle: '01 · Page Présentation',
    nom: 'Bloc Identification Client (Nom / Organisation & Email)',
    description:
      'Grille à deux champs optionnels permettant de renseigner le nom/organisation et l’adresse e-mail professionnelle du participant avant de cliquer sur Commencer.',
    pourquoi:
      'Identifie la ligne créée dans Google Sheets (colonne B « client ») et personnalise les exports JSON vers Google Drive via n8n.',
    fonctionnement:
      'Chaque saisie met immédiatement à jour la configuration persistée localement (`N8nConfig`). Aucune validation bloquante n’est imposée.',
    correlations: [
      { id: 'welcome-btn-start', label: 'Bouton Commencer' },
      { id: 'wf-n8n-onboarding', label: 'Workflow Onboarding n8n' },
    ],
  },
  {
    id: 'welcome-btn-start',
    category: 'pages',
    kind: 'button',
    kindLabel: 'Élément 3.1 · Bouton',
    hierarchyLevel: 'element',
    parentComponentId: 'welcome-client-form',
    title: 'Bouton « Commencer »',
    breadcrumb: '01 · Page Présentation · Formulaire · Élément 1',
    pageId: 'welcome',
    targetSelector: '[data-demo-id="welcome-btn-start"]',
    groupId: 'grp-pages-welcome',
    groupTitle: '01 · Page Présentation',
    nom: 'Bouton CTA Commencer',
    description:
      'Bouton d’action principal de la page Présentation qui démarre une nouvelle session d’onboarding après saisie éventuelle du profil client.',
    pourquoi:
      'Déclenche en un clic la création de l’identifiant de session, l’application des préférences mémorisées et l’appel initial `start` vers n8n.',
    fonctionnement:
      'Génère un `sessionId`, pré-remplit les questions mémorisées, bascule vers la Page 02 (Parcours Onboarding) et ouvre la première scène.',
    correlations: [
      { id: 'welcome-client-form', label: 'Formulaire client' },
      { id: 'page-onboarding', label: 'Page 02 · Parcours Onboarding' },
    ],
  },

  // =========================================================================
  // PAGE 02 · PAGE PARCOURS ONBOARDING
  // =========================================================================
  {
    id: 'page-onboarding',
    category: 'pages',
    kind: 'page',
    kindLabel: 'Page principale',
    hierarchyLevel: 'page',
    title: 'Page Parcours Onboarding',
    breadcrumb: '02 · Page Parcours Onboarding',
    pageId: 'onboarding',
    targetSelector: '[data-demo-id="page-onboarding"]',
    groupId: 'grp-pages-onboarding',
    groupTitle: '02 · Page Parcours Onboarding',
    nom: 'ConversationFlow — Page Parcours Onboarding',
    description:
      'Interface conversationnelle guidée en 7 scènes (Profil, Besoins, Étude de cas, Documents, Mode Démo) aboutissant à la chaîne de commandes E-audit personnalisée.',
    pourquoi:
      'Transforme des choix métier simples en commandes prêtes à l’emploi, tout en synchronisant chaque scène avec Google Sheets et Gemini Flash Lite.',
    fonctionnement:
      'Affiche tour à tour les questions à choix unique, multiple ou texte libre, insère l’étude de cas concrète avant la collecte documentaire, puis génère les commandes finales. Aucun flou arrière sur une page complète.',
    correlations: [
      { id: 'onboarding-thread', label: 'C1 · Fil de dialogue & Réponses' },
      { id: 'onboarding-case-study', label: 'Étude de cas Banque Atlantique' },
      { id: 'onboarding-action-bar', label: 'Barre de contrôle basse' },
      { id: 'page-execution', label: 'Page 03 · Atelier pratique' },
    ],
  },

  // --- Page 02 · Composant principal 1 : Fil de dialogue ---
  {
    id: 'onboarding-thread',
    category: 'pages',
    kind: 'component',
    kindLabel: 'Composant principal',
    hierarchyLevel: 'component',
    title: 'Fil de dialogue & Cartes de réponse',
    breadcrumb: '02 · Page Parcours Onboarding · Composant 1',
    pageId: 'onboarding',
    targetSelector: '[data-demo-id="onboarding-thread"]',
    groupId: 'grp-pages-onboarding',
    groupTitle: '02 · Page Parcours Onboarding',
    nom: 'Fil conversationnel & Sélecteur d’options',
    description:
      'Zone centrale affichant l’historique des questions posées, les réponses sélectionnées (avec bouton Modifier au survol) et les choix interactifs de la scène active.',
    pourquoi:
      'Offre une prise en main naturelle de type assistant conversationnel, avec retour ou saut arrière sur n’importe quelle étape déjà répondue.',
    fonctionnement:
      'Les questions `single` avancent automatiquement au clic ; les questions `multi` et `text` permettent de cocher plusieurs options ou de préciser via « Autre », puis de valider avec Continuer.',
    correlations: [
      { id: 'onboarding-case-study', label: '1. Étude de cas' },
      { id: 'onboarding-action-bar', label: '2. Barre de contrôle basse' },
      { id: 'settings-context-card', label: 'Contexte de mission (Paramètres)' },
    ],
  },
  {
    id: 'onboarding-case-study',
    category: 'pages',
    kind: 'subcomponent',
    kindLabel: 'Élément 1.1',
    hierarchyLevel: 'element',
    parentComponentId: 'onboarding-thread',
    title: 'Étude de cas « Banque Atlantique »',
    breadcrumb: '02 · Page Parcours Onboarding · Fil · Élément 1',
    pageId: 'onboarding',
    targetSelector: '[data-demo-id="onboarding-case-study"]',
    groupId: 'grp-pages-onboarding',
    groupTitle: '02 · Page Parcours Onboarding',
    nom: 'CaseStudyStep — Mise en situation métier',
    description:
      'Carte narrative insérée entre l’étape Besoins et l’étape Documents, illustrant un dialogue entre Directeur de l’audit, Auditeur senior, Junior et Direction Générale.',
    pourquoi:
      'Ancre concrètement l’intérêt de la cartographie des risques et du programme de travail avant la sélection des documents sources.',
    fonctionnement:
      'S’affiche automatiquement lorsque le flux atteint la phase Étude de cas ; le bouton « Continuer » de la barre inférieure valide la lecture et poursuit vers les documents.',
    correlations: [
      { id: 'onboarding-thread', label: 'Fil de dialogue' },
      { id: 'onboarding-action-bar', label: 'Barre de contrôle basse' },
    ],
  },
  {
    id: 'onboarding-action-bar',
    category: 'pages',
    kind: 'button',
    kindLabel: 'Élément 1.2 · Boutons',
    hierarchyLevel: 'element',
    parentComponentId: 'onboarding-thread',
    title: 'Barre de contrôle basse (Retour / Passer / Continuer)',
    breadcrumb: '02 · Page Parcours Onboarding · Fil · Élément 2',
    pageId: 'onboarding',
    targetSelector: '[data-demo-id="onboarding-action-bar"]',
    groupId: 'grp-pages-onboarding',
    groupTitle: '02 · Page Parcours Onboarding',
    nom: 'Barre d’actions collante du parcours',
    description:
      'Barre inférieure contenant les boutons Retour, Pas maintenant (ignorer), Continuer, Recommencer et « Exécuter les commandes dans le chat » en fin de parcours.',
    pourquoi:
      'Garantit que l’utilisateur garde le contrôle à chaque question et bascule immédiatement vers l’Atelier pratique dès que les commandes sont prêtes.',
    fonctionnement:
      'Adapte dynamiquement ses boutons selon l’état : navigation pas à pas pendant les questions, validation de l’étude de cas, puis transfert vers l’Atelier pratique.',
    correlations: [
      { id: 'onboarding-thread', label: 'Fil de dialogue' },
      { id: 'page-execution', label: 'Page 03 · Atelier pratique' },
    ],
  },

  // =========================================================================
  // PAGE 03 · PAGE ATELIER PRATIQUE (CHAT & TABLES)
  // =========================================================================
  {
    id: 'page-execution',
    category: 'pages',
    kind: 'page',
    kindLabel: 'Page principale',
    hierarchyLevel: 'page',
    title: 'Page Atelier pratique (Chat & Tables)',
    breadcrumb: '03 · Page Atelier pratique',
    pageId: 'execution',
    targetSelector: '[data-demo-id="page-execution"]',
    groupId: 'grp-pages-execution',
    groupTitle: '03 · Page Atelier pratique',
    nom: 'CommandExecutionView — Page intégrale Chat & Tables',
    description:
      'Espace de travail complet structuré en 3 composants principaux : Panneau Commandes à exécuter (gauche), Fil de discussion & Rendu des tables (centre/haut) et Zone de saisie + Menu Démarrer (bas).',
    pourquoi:
      'Permet de tester et d’exécuter en conditions réelles toutes les commandes E-audit contre le routeur n8n (Cases 1 à 51) et de manipuler les tableaux générés.',
    fonctionnement:
      'En mode normal, affiche la colonne Commandes (25%) et le chat (75%). En mode Plein écran, masque la colonne gauche pour offrir 100% de la largeur aux tables. Aucun flou arrière sur une page complète.',
    correlations: [
      { id: 'exec-commands-sidebar', label: 'C1 · Commandes à exécuter' },
      { id: 'exec-chat-feed', label: 'C2 · Fil du chat & Tables' },
      { id: 'special-zone-saisie', label: 'C3 · Zone de saisie du chat' },
    ],
    extraSections: [
      {
        id: 'hierarchie-page-execution',
        title: 'Ordre de parcours des 3 composants principaux',
        content:
          'Le sommaire traite successivement chaque composant et l’intégralité de ses sous-éléments :',
        bullets: [
          'C1 · Panneau Commandes à exécuter → Bouton Retour → Boutons Copier & Coller',
          'C2 · Fil de discussion → Barre d’outils → Menu contextuel (`menu.js`) → Routeur Cases 1–51 → Logiciels (E-audit pro, E-cartographie, E-contrôle, E-CIA EXAM, E-revision, E-audit plan)',
          'C3 · Zone de saisie → Menu Démarrer → Mode Database → Bouton Envoyer',
        ],
      },
    ],
  },

  // --- Page 03 · Composant principal 1 : Panneau Commandes à exécuter ---
  {
    id: 'exec-commands-sidebar',
    category: 'pages',
    kind: 'component',
    kindLabel: 'Composant principal',
    hierarchyLevel: 'component',
    title: 'Panneau « Commandes à exécuter »',
    breadcrumb: '03 · Page Atelier pratique · Composant 1',
    pageId: 'execution',
    targetSelector: '[data-demo-id="exec-commands-sidebar"]',
    groupId: 'grp-pages-execution',
    groupTitle: '03 · Page Atelier pratique',
    nom: 'Colonne Commandes à exécuter (1/4 gauche)',
    description:
      'Panneau latéral gauche affichant les commandes générées ou modélisées par Gemini lors du parcours d’onboarding, avec bouton Retour et boutons Copier / Coller par étape.',
    pourquoi:
      'Évite toute ressaisie manuelle : l’utilisateur transfère sa chaîne de commandes en un clic dans la zone de saisie du chat.',
    fonctionnement:
      'Reste visible en mode normal et s’efface automatiquement lorsque le bouton Plein écran est activé pour maximiser l’affichage des tables.',
    correlations: [
      { id: 'exec-cmd-back-btn', label: '1. Bouton Retour' },
      { id: 'exec-cmd-copy-paste', label: '2. Boutons Copier & Coller' },
      { id: 'special-zone-saisie', label: 'C3 · Zone de saisie' },
    ],
  },
  {
    id: 'exec-cmd-back-btn',
    category: 'pages',
    kind: 'button',
    kindLabel: 'Élément 1.1 · Bouton',
    hierarchyLevel: 'element',
    parentComponentId: 'exec-commands-sidebar',
    title: 'Bouton « Retour » (Commandes à exécuter)',
    breadcrumb: '03 · Page Atelier pratique · Commandes · Élément 1',
    pageId: 'execution',
    targetSelector: '[data-demo-id="exec-cmd-back-btn"]',
    groupId: 'grp-pages-execution',
    groupTitle: '03 · Page Atelier pratique',
    nom: 'Bouton Retour vers le parcours ou l’accueil',
    description:
      'Bouton situé en haut à droite du panneau Commandes à exécuter pour revenir immédiatement à la vue Parcours Onboarding (ou Présentation).',
    pourquoi:
      'Permet d’ajuster rapidement les réponses du questionnaire si l’utilisateur souhaite régénérer de nouvelles commandes.',
    fonctionnement:
      'Appelle `onBackToCommands`, basculant sur l’onglet `onboarding` si une session est active ou sur `welcome` sinon.',
    correlations: [
      { id: 'exec-commands-sidebar', label: 'Panneau Commandes à exécuter' },
      { id: 'page-onboarding', label: 'Page Parcours Onboarding' },
    ],
  },
  {
    id: 'exec-cmd-copy-paste',
    category: 'pages',
    kind: 'button',
    kindLabel: 'Élément 1.2 · Boutons',
    hierarchyLevel: 'element',
    parentComponentId: 'exec-commands-sidebar',
    title: 'Boutons « Copier » & « Coller » par étape',
    breadcrumb: '03 · Page Atelier pratique · Commandes · Élément 2',
    pageId: 'execution',
    targetSelector: '[data-demo-id="exec-cmd-copy-paste"]',
    groupId: 'grp-pages-execution',
    groupTitle: '03 · Page Atelier pratique',
    nom: 'Actions Copier / Coller des cartes de commande',
    description:
      'Paire de boutons présente sur l’en-tête de chaque bloc d’étape dans le panneau Commandes à exécuter.',
    pourquoi:
      'Offre au choix la copie dans le presse-papiers (« Copier ») ou l’injection directe dans le champ de saisie du chat (« Coller »).',
    fonctionnement:
      '« Copier » écrit dans `navigator.clipboard` avec confirmation visuelle « Copié » ; « Coller » ajoute le script dans le textarea et y place le focus.',
    correlations: [
      { id: 'exec-commands-sidebar', label: 'Panneau Commandes à exécuter' },
      { id: 'special-zone-saisie', label: 'Zone de saisie du chat' },
    ],
  },

  // --- Page 03 · Composant principal 2 : Fil de discussion & Tables ---
  {
    id: 'exec-chat-feed',
    category: 'pages',
    kind: 'component',
    kindLabel: 'Composant principal',
    hierarchyLevel: 'component',
    title: 'Fil de discussion & Rendu des tables',
    breadcrumb: '03 · Page Atelier pratique · Composant 2',
    pageId: 'execution',
    targetSelector: '[data-demo-id="exec-chat-feed"]',
    groupId: 'grp-pages-execution',
    groupTitle: '03 · Page Atelier pratique',
    nom: 'Zone Simulation du chat E-Audit & Tables générées',
    description:
      'Fenêtre principale restituant les messages utilisateur, les réponses n8n formatées en Markdown/HTML, les tableaux interactifs (Menu Table `menu.js`) et les accordéons CIA / Méthodo.',
    pourquoi:
      'Centralise tous les livrables produits par les workflows et logiciels E-audit avec outils d’édition, calcul de risques et exports Excel/Word.',
    fonctionnement:
      'Détecte automatiquement les payloads spéciaux (`__CIA_ACCORDION__`, `__CIA_QCM_ACCORDION__`, `__CIA_METHODO_ACCORDION__`, tableaux Markdown) et encapsule chaque table avec sa barre d’outils.',
    correlations: [
      { id: 'exec-chat-toolbar', label: '1. Barre d’outils du fil' },
      { id: 'special-menu-contextuel-unifie', label: '2. Menu contextuel unifié' },
      { id: 'wf-router-cases', label: '4. Routeur Cases 1–51' },
      { id: 'sw-eauditpro-prep', label: '5. E-audit pro · Préparation' },
    ],
  },
  {
    id: 'exec-chat-toolbar',
    category: 'pages',
    kind: 'subcomponent',
    kindLabel: 'Élément 2.1',
    hierarchyLevel: 'element',
    parentComponentId: 'exec-chat-feed',
    title: 'Barre d’outils du fil (Largeur & Effacer)',
    breadcrumb: '03 · Page Atelier pratique · Fil · Élément 1',
    pageId: 'execution',
    targetSelector: '[data-demo-id="exec-chat-toolbar"]',
    groupId: 'grp-pages-execution',
    groupTitle: '03 · Page Atelier pratique',
    nom: 'ScreenSelector & Bouton Effacer le fil',
    description:
      'Contrôles situés en haut à droite du fil de discussion : sélecteur de largeur d’affichage des bulles/tables et bouton « Effacer » (visible dès qu’un message est présent).',
    pourquoi:
      'Adapte la largeur des tableaux larges directement dans le flux et permet de nettoyer la conversation entre deux tests.',
    fonctionnement:
      '`ScreenSelector` ajuste la largeur des cibles `data-widescreen-target` ; « Effacer » vide la liste des messages locaux du chat.',
    correlations: [
      { id: 'exec-chat-feed', label: 'Fil de discussion' },
      { id: 'btn-fullscreen', label: 'Icône Plein écran (En-tête)' },
    ],
  },
  {
    id: 'special-menu-contextuel-unifie',
    category: 'special',
    kind: 'special',
    kindLabel: 'Élément 2.2 · Spécial',
    hierarchyLevel: 'element',
    parentComponentId: 'exec-chat-feed',
    title: 'Menu contextuel unifié (`menu.js` / Menu Table)',
    breadcrumb: '03 · Page Atelier pratique · Fil · Spécial 1',
    pageId: 'execution',
    targetSelector: '[data-demo-id="exec-chat-feed"]',
    groupId: 'grp-pages-execution',
    groupTitle: '03 · Page Atelier pratique',
    nom: 'ContextualMenuManager (`public/menu.js`) & Barre Menu Table',
    description:
      'Menu contextuel accordéon unifié attaché à toutes les tables générées dans le chat, accessible par clic droit sur une cellule ou via le bouton « Menu Table ».',
    pourquoi:
      'Transforme chaque tableau Markdown généré en véritable feuille de travail d’audit interactive (édition, formules, criticité des risques, imports/exports).',
    fonctionnement:
      'Lors du clic droit ou clic sur « Menu Table », `menu.js` inspecte la table cible, mémorise la cellule active et ouvre un panneau accordéon flottant regroupant toutes les opérations sur les données.',
    correlations: [
      { id: 'special-menu-contextuel-sous-menus', label: 'Menu contextuel par sous-menu' },
      { id: 'exec-chat-feed', label: 'Fil de discussion' },
    ],
    extraSections: [
      {
        id: 'special-menu-triggers',
        title: 'Déclencheurs & Portée',
        content:
          'Disponible dans l’Atelier pratique dès qu’un tableau est rendu dans la conversation.',
        bullets: [
          'Clic droit sur n’importe quelle cellule <td> ou <th> d’une table générée',
          'Clic sur le bouton « Menu Table » dans la barre supérieure de chaque tableau',
          'Boutons rapides complémentaires : Copier (TSV), CSV et Excel (.xlsx)',
        ],
      },
    ],
  },
  {
    id: 'special-menu-contextuel-sous-menus',
    category: 'special',
    kind: 'special',
    kindLabel: 'Élément 2.3 · Spécial',
    hierarchyLevel: 'element',
    parentComponentId: 'exec-chat-feed',
    title: 'Menu contextuel par sous-menu (Accordéons `menu.js`)',
    breadcrumb: '03 · Page Atelier pratique · Fil · Spécial 2',
    pageId: 'execution',
    targetSelector: '[data-demo-id="exec-chat-feed"]',
    groupId: 'grp-pages-execution',
    groupTitle: '03 · Page Atelier pratique',
    nom: 'Sections spécialisées du Menu contextuel',
    description:
      'Organisation par sous-menus dédiés : Édition des cellules, Lignes, Colonnes, Arithmétique d’audit, Évaluation des risques, Tables, Excel et Word.',
    pourquoi:
      'Regroupe des dizaines de fonctions métier complexes sans encombrer l’écran, chaque section ne se dépliant qu’au besoin.',
    fonctionnement:
      'Chaque sous-menu expose ses actions et raccourcis clavier dédiés, appliqués directement sur les colonnes/lignes de la table active dans le DOM.',
    correlations: [
      { id: 'special-menu-contextuel-unifie', label: 'Menu contextuel unifié' },
      { id: 'sw-ecarto-risques', label: 'E-cartographie (Matrices de risques)' },
    ],
    extraSections: [
      {
        id: 'submenus-list',
        title: 'Inventaire des sous-menus existants',
        content: 'Sous-menus déclarés dans `ContextualMenuManager.getMenuSections()` :',
        bullets: [
          'Édition des cellules : Activer / Désactiver l’édition directe (Ctrl+E)',
          'Lignes : Insérer, Dupliquer (Ctrl+D), Supprimer, Coller/Remplacer depuis Excel (Ctrl+V)',
          'Colonnes : Insérer, Dupliquer, Ajouter colonne CTR / Pointage, Figer colonne',
          'Arithmétique : Validation, Mouvement, Rapprochement, Séparation, Estimation, Confirmation bancaire (Ctrl+1..6)',
          'Évaluation des risques : Calcul criticité (Ctrl+R), Couleurs risques, Matrices Alpha/Num 3, 4 et 5 niveaux',
          'Tables & Exports : Copier/Coller table, Export Excel (.xlsx) et Export Word',
        ],
      },
    ],
  },
  {
    id: 'wf-router-cases',
    category: 'workflow',
    kind: 'workflow',
    kindLabel: 'Élément 2.4 · Workflow',
    hierarchyLevel: 'element',
    parentComponentId: 'exec-chat-feed',
    title: 'Workflow Routeur d’exécution (Cases 1–51)',
    breadcrumb: '03 · Page Atelier pratique · Fil · Workflow',
    pageId: 'execution',
    targetSelector: '[data-demo-id="exec-chat-feed"]',
    groupId: 'grp-pages-execution',
    groupTitle: '03 · Page Atelier pratique',
    nom: 'n8nExecutionService (`Cases 1–51`) & Normalisateur Formatage Data',
    description:
      'Moteur de routage côté serveur analysant les commandes saisies dans l’Atelier pratique pour les diriger vers le webhook n8n spécialisé (Case 1 à Case 51) et normaliser la réponse dans le fil.',
    pourquoi:
      'Permet à un seul chat unifié d’exécuter des workflows distincts selon l’étape ou le logiciel demandé tout en garantissant un format d’affichage homogène.',
    fonctionnement:
      'Analyse les clés (`[Command]`, `[Etape de mission]`, `[Processus]`, `[Demo]`, etc.), détermine `routeKey` et `caseName`, appelle l’endpoint n8n correspondant puis convertit les réponses JSON/Markdown en tableaux ou accordéons interactifs.',
    correlations: [
      { id: 'exec-chat-feed', label: 'Fil de discussion' },
      { id: 'wf-database-router', label: 'Workflow Database' },
      { id: 'wf-n8n-onboarding', label: 'Workflow Onboarding n8n' },
    ],
    extraSections: [
      {
        id: 'wf-cases-natures',
        title: 'Catégories & Natures couvertes',
        content: 'Couverture multi-natures des routes présentes dans `n8nExecutionService` :',
        bullets: [
          'Catégorie : workflow (routage synchrone chat -> n8n)',
          'Nature · mission audit : Collecte, Cartographie, Programme de travail (Case 49), Couverture, FRAP, Synthèse, Rapport',
          'Nature · plan audit : Plan annuel d’audit interne & Hiérarchisation (Case 48)',
          'Nature · suivi des recos : Recos contrôle interne (Case 25), Recos révision (Case 23/26), Suivi des recommandations',
          'Nature · Risk management : Cartographie & Heatmap des risques (Case 34), Évaluation matricielle',
        ],
      },
    ],
  },
  {
    id: 'sw-eauditpro-prep',
    category: 'logiciels',
    kind: 'mission_step',
    kindLabel: 'Élément 2.5 · Bloc 5 tables',
    hierarchyLevel: 'element',
    parentComponentId: 'exec-chat-feed',
    title: 'E-audit pro · Préparation (5 tables)',
    breadcrumb: '03 · Page Atelier pratique · Fil · Logiciel E-audit pro',
    pageId: 'execution',
    targetSelector: '[data-demo-id="exec-chat-feed"]',
    groupId: 'grp-pages-execution',
    groupTitle: '03 · Page Atelier pratique',
    softwareName: 'E-audit pro',
    nom: 'Bloc Étape Préparation E-audit pro (Collecte, Risques, Programme de travail)',
    description:
      'Suite coordonnée de 5 tables générées en bloc dans le fil pour cadrer une mission d’audit interne selon les normes CRIPP : en-tête méthodologique, collecte documentaire, processus, risques et programme de travail.',
    pourquoi:
      'Garantit la traçabilité complète entre les processus audités, les risques identifiés et les points de contrôle à tester sur le terrain.',
    fonctionnement:
      'Chaque étape de préparation génère un bloc structuré de 5 tables liées manipulables avec `menu.js` et exportables vers Excel ou Word.',
    correlations: [
      { id: 'sw-eauditpro-real', label: 'E-audit pro · Réalisation (4 tables)' },
      { id: 'sw-eauditpro-concl', label: 'E-audit pro · Conclusion (6 tables)' },
      { id: 'special-menu-demarrer', label: 'Menu Démarrer' },
    ],
    missionTables: [
      {
        tableNumber: 1,
        name: 'Table 1 · En-tête méthodologique & Norme CRIPP',
        purpose: 'Identifie l’étape, la norme IIA/CRIPP de référence, le code dossier et la méthode appliquée.',
        columns: ['Étape', 'Normes', 'Référence', 'Méthode'],
      },
      {
        tableNumber: 2,
        name: 'Table 2 · Collecte documentaire & Prise de connaissance',
        purpose: 'Recense les pièces attendues par processus, direction émettrice et statut opérationnel.',
        columns: ['Processus', 'Document demandé', 'Direction', 'Statut / Opérationnel'],
      },
      {
        tableNumber: 3,
        name: 'Table 3 · Cartographie des processus & Objectifs',
        purpose: 'Décompose le domaine audité en cycles, sous-processus et tâches clés.',
        columns: ['Cycle', 'Processus', 'Sous-processus', 'Opérations / Tâche clé'],
      },
      {
        tableNumber: 4,
        name: 'Table 4 · Référentiel de contrôle interne & Risques',
        purpose: 'Relie chaque objectif de contrôle aux risques majeurs et dispositifs de maîtrise attendus.',
        columns: ['Tâche clé', 'Objectif de contrôle', 'Risque', 'Contrôle clé attendu'],
      },
      {
        tableNumber: 5,
        name: 'Table 5 · Programme de travail de la mission',
        purpose: 'Définit les points de contrôle à vérifier, assertions, anomalies courantes et preuves requises.',
        columns: ['Point de contrôle', 'Risque', 'Assertion', 'Anomalies courantes', 'Document'],
      },
    ],
  },
  {
    id: 'sw-eauditpro-real',
    category: 'logiciels',
    kind: 'mission_step',
    kindLabel: 'Élément 2.6 · Bloc 4 tables',
    hierarchyLevel: 'element',
    parentComponentId: 'exec-chat-feed',
    title: 'E-audit pro · Réalisation / Couverture (4 tables)',
    breadcrumb: '03 · Page Atelier pratique · Fil · Logiciel E-audit pro',
    pageId: 'execution',
    targetSelector: '[data-demo-id="exec-chat-feed"]',
    groupId: 'grp-pages-execution',
    groupTitle: '03 · Page Atelier pratique',
    softwareName: 'E-audit pro',
    nom: 'Bloc Feuille de couverture E-audit pro (Tests terrain)',
    description:
      'Bloc de 4 tables structurant l’exécution des tests d’audit sur le terrain : cadrage du contrôle, échantillonnage, tableau de test/rapprochement et conclusion.',
    pourquoi:
      'Documente rigoureusement la preuve d’audit conformément à la norme 14.6 et automatise les écarts arithmétiques via `menu.js`.',
    fonctionnement:
      'Déclenché par `[Command] = Couverture`, le bloc restitue en séquence l’en-tête du contrôle, la population testée, les écarts chiffrés et la synthèse d’anomalies.',
    correlations: [
      { id: 'sw-eauditpro-prep', label: 'E-audit pro · Préparation (5 tables)' },
      { id: 'sw-eauditpro-concl', label: 'E-audit pro · Conclusion (6 tables)' },
      { id: 'special-menu-contextuel-sous-menus', label: 'Sous-menu Arithmétique' },
    ],
    missionTables: [
      {
        tableNumber: 1,
        name: 'Table 1 · Fiche de cadrage du contrôle (CTR)',
        purpose: 'Rappelle le contrôle testé, l’objectif d’audit et la norme 14.6.',
        columns: ['Réf CTR', 'Objet audité', 'Contrôle audit', 'Objectif audit'],
      },
      {
        tableNumber: 2,
        name: 'Table 2 · Périmètre & Échantillon sélectionné',
        purpose: 'Liste les unités, sites ou pièces retenus pour le test de terrain.',
        columns: ['N°', 'Compte / Site', 'Référence pièce', 'Montant / Base'],
      },
      {
        tableNumber: 3,
        name: 'Table 3 · Feuille de couverture & Rapprochement',
        purpose: 'Compare les valeurs comptables (BG) aux pièces justificatives et calcule les écarts.',
        columns: ['Libellé', 'Solde BG', 'Solde PV / Pièce', 'Écart', 'Statut'],
      },
      {
        tableNumber: 4,
        name: 'Table 4 · Synthèse des résultats & Points à remonter en FRAP',
        purpose: 'Qualifie les exceptions constatées et prépare les constats de conclusion.',
        columns: ['Test', 'Nb anomalies', 'Impact', 'Conclusion', 'Renvoi FRAP'],
      },
    ],
  },
  {
    id: 'sw-eauditpro-concl',
    category: 'logiciels',
    kind: 'mission_step',
    kindLabel: 'Élément 2.7 · Bloc 6 tables',
    hierarchyLevel: 'element',
    parentComponentId: 'exec-chat-feed',
    title: 'E-audit pro · Conclusion & Recos (6 tables)',
    breadcrumb: '03 · Page Atelier pratique · Fil · Logiciel E-audit pro',
    pageId: 'execution',
    targetSelector: '[data-demo-id="exec-chat-feed"]',
    groupId: 'grp-pages-execution',
    groupTitle: '03 · Page Atelier pratique',
    softwareName: 'E-audit pro',
    nom: 'Bloc Conclusion E-audit pro (FRAP, Synthèse, Rapport & Suivi des recos)',
    description:
      'Bloc consolidé de 6 tables couvrant toute la phase de conclusion : FRAP détaillée, synthèse des FRAP, rapport provisoire, points de clôture, rapport final et matrice de suivi des recommandations.',
    pourquoi:
      'Assure une continuité sans rupture entre les constats terrain, la validation en réunion de clôture et le suivi des plans d’action.',
    fonctionnement:
      'Chaîne les étapes via `[Command] = /Frap` et `Table_Template` / `Table synthese` / `rapport_provisoire` / `rapport_final` / `suivi_recos`.',
    correlations: [
      { id: 'sw-eauditpro-real', label: 'E-audit pro · Réalisation (4 tables)' },
      { id: 'wf-database-router', label: 'Workflow Database' },
    ],
    missionTables: [
      {
        tableNumber: 1,
        name: 'Table 1 · Fiche FRAP (Faits, Causes, Conséquences)',
        purpose: 'Structure chaque dysfonctionnement identifié et ses causes racines.',
        columns: ['N° FRAP', 'Constat / Fait', 'Causes', 'Conséquences', 'Recommandation'],
      },
      {
        tableNumber: 2,
        name: 'Table 2 · Synthèse globale des FRAP',
        purpose: 'Consolide toutes les FRAP par criticité et processus.',
        columns: ['Réf FRAP', 'Processus', 'Anomalie clé', 'Criticité', 'Priorité'],
      },
      {
        tableNumber: 3,
        name: 'Table 3 · Matrice du Rapport provisoire',
        purpose: 'Prépare les constats, observations de l’audité et engagements proposés.',
        columns: ['Domaine', 'Constat', 'Risque', 'Recommandation', 'Commentaire audité'],
      },
      {
        tableNumber: 4,
        name: 'Table 4 · Relevé de Réunion de clôture',
        purpose: 'Trace les validations, réserves éventuelles et délais actés avec la Direction.',
        columns: ['Point discuté', 'Décision', 'Responsable', 'Échéance retenue'],
      },
      {
        tableNumber: 5,
        name: 'Table 5 · Tableau exécutif du Rapport final',
        purpose: 'Présente les conclusions définitives destinées au Comité d’audit (Norme 15.1).',
        columns: ['Réf', 'Conclusion', 'Niveau d’assurance', 'Recommandation finale'],
      },
      {
        tableNumber: 6,
        name: 'Table 6 · Suivi des recommandations (Norme 15.2)',
        purpose: 'Suit l’avancement des plans d’action, responsables et statuts de clôture.',
        columns: ['N° Reco', 'Action corrective', 'Responsable', 'Délai', 'Statut'],
      },
    ],
  },
  {
    id: 'sw-ecarto-risques',
    category: 'logiciels',
    kind: 'mission_step',
    kindLabel: 'Élément 2.8 · Bloc 6 tables',
    hierarchyLevel: 'element',
    parentComponentId: 'exec-chat-feed',
    title: 'E-cartographie · Risques & Criticité (6 tables)',
    breadcrumb: '03 · Page Atelier pratique · Fil · Logiciel E-cartographie',
    pageId: 'execution',
    targetSelector: '[data-demo-id="exec-chat-feed"]',
    groupId: 'grp-pages-execution',
    groupTitle: '03 · Page Atelier pratique',
    softwareName: 'E-cartographie',
    nom: 'Bloc Cartographie des risques E-cartographie (6 tables)',
    description:
      'Bloc complet de 6 tables dédiées au Risk Management : cartographie des processus, questionnaire d’identification, registre des risques, matrice de criticité brute/nette, heatmap et plan d’action.',
    pourquoi:
      'Permet de passer d’un inventaire descriptif des opérations à une cartographie chiffrée et priorisée exploitable directement par le menu Risques de `menu.js`.',
    fonctionnement:
      'Chaque commande de `E-cartographie` génère les tables correspondantes et s’enrichit avec les calculs automatiques de criticité (matrices 3, 4 ou 5 niveaux).',
    correlations: [
      { id: 'special-menu-contextuel-sous-menus', label: 'Sous-menu Évaluation des risques' },
      { id: 'sw-eauditplan-annuel', label: 'E-audit plan (Plan annuel)' },
    ],
    missionTables: [
      {
        tableNumber: 1,
        name: 'Table 1 · Cadrage & Référentiel de cartographie',
        purpose: 'Fixe le périmètre, la norme et l’échelle de cotation (3, 4 ou 5 niveaux).',
        columns: ['Domaine', 'Référentiel', 'Échelle criticité', 'Période'],
      },
      {
        tableNumber: 2,
        name: 'Table 2 · Décomposition des processus',
        purpose: 'Cartographie les cycles, processus et opérations critiques.',
        columns: ['Cycle', 'Processus', 'Sous-processus', 'Opération élémentaire'],
      },
      {
        tableNumber: 3,
        name: 'Table 3 · Questionnaire d’identification des risques',
        purpose: 'Fournit les questions clés permettant de détecter les vulnérabilités.',
        columns: ['Processus', 'Question d’identification', 'Facteur de risque', 'Source'],
      },
      {
        tableNumber: 4,
        name: 'Table 4 · Évaluation brute & nette (Probabilité × Impact)',
        purpose: 'Cote les risques inhérents, l’efficacité des contrôles et le risque résiduel.',
        columns: ['Risque', 'Probabilité', 'Impact', 'Criticité brute', 'Maîtrise', 'Risque net'],
      },
      {
        tableNumber: 5,
        name: 'Table 5 · Matrice / Heatmap de criticité',
        purpose: 'Répartit les risques par zone de criticité (Faible, Moyen, Élevé, Critique).',
        columns: ['Niveau', 'Seuil score', 'Nb risques', 'Orientation contrôle'],
      },
      {
        tableNumber: 6,
        name: 'Table 6 · Plan d’action de couverture & Mise à jour N-1',
        purpose: 'Assigne les mesures de mitigation et suit l’évolution depuis l’exercice N-1.',
        columns: ['Risque résiduel', 'Action de couverture', 'Propriétaire', 'Échéance', 'Évolution N-1'],
      },
    ],
  },
  {
    id: 'sw-econtrole-matrice',
    category: 'logiciels',
    kind: 'mission_step',
    kindLabel: 'Élément 2.9 · Bloc 5 tables',
    hierarchyLevel: 'element',
    parentComponentId: 'exec-chat-feed',
    title: 'E-contrôle · Surveillance permanente (5 tables)',
    breadcrumb: '03 · Page Atelier pratique · Fil · Logiciel E-contrôle',
    pageId: 'execution',
    targetSelector: '[data-demo-id="exec-chat-feed"]',
    groupId: 'grp-pages-execution',
    groupTitle: '03 · Page Atelier pratique',
    softwareName: 'E-contrôle',
    nom: 'Bloc Matrice de surveillance permanente E-contrôle (5 tables)',
    description:
      'Bloc de 5 tables pour les équipes de contrôle interne et 2e ligne : risques clés, matrice de surveillance permanente, fiches de tests périodiques, anomalies FRAP et suivi des actions correctives.',
    pourquoi:
      'Structure la fréquence des contrôles (quotidien, mensuel, trimestriel), la responsabilité de premier niveau et la consolidation des écarts.',
    fonctionnement:
      'Utilise les commandes `Matrice de surveillance permanente`, `Couverture` et `Frap` du menu E-contrôle, compatibles avec les modes Document et Database.',
    correlations: [
      { id: 'sw-ecarto-risques', label: 'E-cartographie' },
      { id: 'wf-database-router', label: 'Workflow Database' },
    ],
    missionTables: [
      {
        tableNumber: 1,
        name: 'Table 1 · Cadrage du dispositif de contrôle permanent',
        purpose: 'Définit le processus couvert, les acteurs de 1re/2e ligne et la périodicité.',
        columns: ['Processus', 'Référent', 'Périodicité', 'Norme / Directive'],
      },
      {
        tableNumber: 2,
        name: 'Table 2 · Cartographie des risques opérationnels ciblés',
        purpose: 'Identifie les risques nécessitant un point de contrôle récurrent.',
        columns: ['Code risque', 'Description risque', 'Impact potentiel', 'Criticité'],
      },
      {
        tableNumber: 3,
        name: 'Table 3 · Matrice de surveillance permanente',
        purpose: 'Spécifie chaque contrôle clé, fréquence, preuve attendue et indicateur (KRI).',
        columns: ['Contrôle clé', 'Fréquence', 'Mode opératoire', 'Preuve', 'KRI / Seuil'],
      },
      {
        tableNumber: 4,
        name: 'Table 4 · Feuille de test & Constats d’anomalies',
        purpose: 'Consigne l’exécution mensuelle des contrôles et les écarts relevés.',
        columns: ['Période', 'Échantillon', 'Résultat', 'Anomalie détectée'],
      },
      {
        tableNumber: 5,
        name: 'Table 5 · Plan de remédiation & Suivi des recos',
        purpose: 'Suit la levée des non-conformités issues de la surveillance permanente.',
        columns: ['Action', 'Responsable', 'Date cible', 'Statut validation'],
      },
    ],
  },
  {
    id: 'sw-ecia-cours',
    category: 'logiciels',
    kind: 'mission_step',
    kindLabel: 'Élément 2.10 · Zone de cours',
    hierarchyLevel: 'element',
    parentComponentId: 'exec-chat-feed',
    title: 'E-CIA EXAM · Zone de cours (Accordéon interactif)',
    breadcrumb: '03 · Page Atelier pratique · Fil · Logiciel E-CIA EXAM',
    pageId: 'execution',
    targetSelector: '[data-demo-id="exec-chat-feed"]',
    groupId: 'grp-pages-execution',
    groupTitle: '03 · Page Atelier pratique',
    softwareName: 'E-CIA EXAM',
    nom: 'Zone de cours E-CIA EXAM (`CiaAccordionRenderer` & `CiaMethodoAccordionRenderer`)',
    description:
      'Zone d’apprentissage structurée restituant les chapitres CIA (Part 1, Part 2, Part 3) sous forme de panneaux accordéons dépliables et de rubriques pédagogiques colorées.',
    pourquoi:
      'Permet de réviser efficacement le syllabus officiel IIA grâce à un découpage clair par sous-sections, fiches thématiques et rubriques d’examen.',
    fonctionnement:
      'Depuis le Menu Démarrer (`E-CIA exam part 1..3` → Objectif → `Cours`), le routeur renvoie un payload `__CIA_ACCORDION__` ou `__CIA_METHODO_ACCORDION__` rendu en panneaux accordéons interactifs dans le fil du chat.',
    correlations: [
      { id: 'sw-ecia-qcm', label: 'E-CIA EXAM · Zones de QCM' },
      { id: 'special-menu-demarrer', label: 'Menu Démarrer' },
      { id: 'exec-chat-feed', label: 'Fil de discussion' },
    ],
    extraSections: [
      {
        id: 'ecia-cours-rubriques',
        title: 'Rubriques pédagogiques de la Zone de cours',
        content: 'Chaque fiche CIA s’articule autour de rubriques normalisées :',
        bullets: [
          'Définition & Cadre conceptuel IIA / Normes 2025',
          'Acteurs clés (Conseil, Direction, Audit interne)',
          'À retenir & Points essentiels d’examen',
          'Erreur fréquente & Pièges QCM à éviter',
          'Astuces pour l’examen & Exemples pratiques',
        ],
      },
    ],
  },
  {
    id: 'sw-ecia-qcm',
    category: 'logiciels',
    kind: 'mission_step',
    kindLabel: 'Élément 2.11 · Zones de QCM',
    hierarchyLevel: 'element',
    parentComponentId: 'exec-chat-feed',
    title: 'E-CIA EXAM · Zones de QCM interactives',
    breadcrumb: '03 · Page Atelier pratique · Fil · Logiciel E-CIA EXAM',
    pageId: 'execution',
    targetSelector: '[data-demo-id="exec-chat-feed"]',
    groupId: 'grp-pages-execution',
    groupTitle: '03 · Page Atelier pratique',
    softwareName: 'E-CIA EXAM',
    nom: 'Zones de QCM E-CIA EXAM (`CiaQcmAccordionRenderer`)',
    description:
      'Module d’entraînement QCM intégré directement dans le fil du chat pour les 3 parties du CIA (Fondements, Pratique de l’audit, Connaissances business/IT).',
    pourquoi:
      'Offre une auto-évaluation immédiate avec correction argumentée et suivi du score sur chaque objectif du programme.',
    fonctionnement:
      'Sélectionnez « Question Qcm » sous n’importe quel objectif dans Menu Démarrer (`E-CIA exam part 1..3`) : la réponse `__CIA_QCM_ACCORDION__` affiche des cartes QCM cliquables avec justification instantanée.',
    correlations: [
      { id: 'sw-ecia-cours', label: 'E-CIA EXAM · Zone de cours' },
      { id: 'special-menu-demarrer', label: 'Menu Démarrer' },
      { id: 'exec-chat-feed', label: 'Fil de discussion' },
    ],
    extraSections: [
      {
        id: 'ecia-qcm-features',
        title: 'Fonctionnalités des Zones de QCM',
        content: 'Composants intégrés dans `CiaQcmAccordionRenderer` :',
        bullets: [
          'Regroupement par section/objectif CIA en panneaux accordéons',
          'Choix interactif des propositions A / B / C / D',
          'Affichage immédiat de la justification CRIPP après validation',
          'Compteur de bonnes réponses et navigation fluide entre questions',
        ],
      },
    ],
  },
  {
    id: 'sw-erevision-cycles',
    category: 'logiciels',
    kind: 'mission_step',
    kindLabel: 'Élément 2.12 · Bloc 8 tables',
    hierarchyLevel: 'element',
    parentComponentId: 'exec-chat-feed',
    title: 'E-revision · Révision comptable & CAC (8 tables)',
    breadcrumb: '03 · Page Atelier pratique · Fil · Logiciel E-revision',
    pageId: 'execution',
    targetSelector: '[data-demo-id="exec-chat-feed"]',
    groupId: 'grp-pages-execution',
    groupTitle: '03 · Page Atelier pratique',
    softwareName: 'E-revision',
    nom: 'Bloc Étape de mission E-revision (Planification, Revue analytique, Contrôle des cycles, Synthèse)',
    description:
      'Bloc complet de 8 tables couvrant la méthodologie d’audit légal / révision des comptes : Design & Implementation du contrôle interne, Lead balance, Leadsheet, Revue analytique, Tests par cycles et Synthèse CAC.',
    pourquoi:
      'Relie directement les balances comptables N/N-1 aux programmes de contrôle par cycle et aux recommandations de révision.',
    fonctionnement:
      'Accessible via `E-revision` dans le Menu Démarrer (4 phases : Planification, Revue analytique, Programme de contrôle sur 10 cycles comptables, Synthèse de mission).',
    correlations: [
      { id: 'special-menu-demarrer', label: 'Menu Démarrer' },
      { id: 'special-menu-contextuel-sous-menus', label: 'Sous-menu Arithmétique' },
      { id: 'wf-router-cases', label: 'Routeur n8n Cases 1–51' },
    ],
    missionTables: [
      {
        tableNumber: 1,
        name: 'Table 1 · Cadrage mission & Normes de révision (NEP / ISA)',
        purpose: 'Identifie le cycle comptable, la référence de test (ex. DD155) et la norme.',
        columns: ['Étape', 'Cycle / Test', 'Normes', 'Méthode'],
      },
      {
        tableNumber: 2,
        name: 'Table 2 · Design du contrôle interne comptable',
        purpose: 'Évalue la séparation des tâches, les assertions et les contrôles clés attendus.',
        columns: ['Sous-processus', 'Objectif', 'Questionnaire', 'Dispositif client', 'Conclusion'],
      },
      {
        tableNumber: 3,
        name: 'Table 3 · Implementation & Tests de conformité',
        purpose: 'Vérifie l’application réelle des contrôles clés sur un échantillon.',
        columns: ['Objectif contrôle', 'Travaux à effectuer', 'Document test', 'Échantillon', 'Conclusion'],
      },
      {
        tableNumber: 4,
        name: 'Table 4 · Lead Balance (Feuille maîtresse N / N-1)',
        purpose: 'Agrège les soldes comptables par rubrique et calcule les variations absolues et %.',
        columns: ['Compte', 'Libellé', 'Solde N-1', 'Solde N', 'Variation', '%'],
      },
      {
        tableNumber: 5,
        name: 'Table 5 · Leadsheet & Règles comptables SYSCOHADA',
        purpose: 'Vérifie la conformité des méthodes d’évaluation et d’imputation.',
        columns: ['Poste', 'Règle applicable', 'Traitement entité', 'Écart / Validation'],
      },
      {
        tableNumber: 6,
        name: 'Table 6 · Programme de contrôle substantif du cycle',
        purpose: 'Détaille les diligences sur Trésorerie, Ventes, Stocks, Immobilisations, Clients, etc.',
        columns: ['Réf test', 'Assertion', 'Procédure de contrôle', 'Pièce justificative', 'Résultat'],
      },
      {
        tableNumber: 7,
        name: 'Table 7 · Feuille d’ajustements & Recommandations comptes',
        purpose: 'Recense les reclassements, provisions manquantes et corrections proposées.',
        columns: ['Compte', 'Anomalie', 'Impact résultat', 'Écriture proposée'],
      },
      {
        tableNumber: 8,
        name: 'Table 8 · Rapport de synthèse CAC & Recos CI comptable',
        purpose: 'Synthétise l’opinion de révision et les recommandations prioritaires.',
        columns: ['Cycle', 'Synthèse travaux', 'Risque résiduel', 'Recommandation CAC'],
      },
    ],
  },
  {
    id: 'sw-eauditplan-annuel',
    category: 'logiciels',
    kind: 'mission_step',
    kindLabel: 'Élément 2.13 · Bloc 4 tables',
    hierarchyLevel: 'element',
    parentComponentId: 'exec-chat-feed',
    title: 'E-audit plan · Plan annuel d’audit (4 tables)',
    breadcrumb: '03 · Page Atelier pratique · Fil · Logiciel E-audit plan',
    pageId: 'execution',
    targetSelector: '[data-demo-id="exec-chat-feed"]',
    groupId: 'grp-pages-execution',
    groupTitle: '03 · Page Atelier pratique',
    softwareName: 'E-audit plan',
    nom: 'Bloc Plan annuel d’audit interne E-audit plan (4 tables)',
    description:
      'Bloc de 4 tables permettant d’élaborer le plan annuel d’audit interne fondé sur les risques : univers d’audit, hiérarchisation des risques, priorisation et calendrier des missions.',
    pourquoi:
      'Relie objectivement la cartographie des risques de l’entreprise à l’allocation des ressources et jours-hommes de la direction de l’audit.',
    fonctionnement:
      'Regroupe les étapes d’analyse, hiérarchisation, priorisation et génération du « Plan annuel d’audit interne » (routé vers Case 48 côté n8n).',
    correlations: [
      { id: 'sw-ecarto-risques', label: 'E-cartographie (Risques)' },
      { id: 'wf-router-cases', label: 'Routeur n8n Cases 1–51' },
      { id: 'sw-eauditpro-prep', label: 'E-audit pro · Préparation' },
    ],
    missionTables: [
      {
        tableNumber: 1,
        name: 'Table 1 · Univers d’audit & Cartographie des entités/processus',
        purpose: 'Recense l’ensemble des domaines auditables et la date du dernier audit.',
        columns: ['Domaine / Entité', 'Processus', 'Dernier audit', 'Criticité globale'],
      },
      {
        tableNumber: 2,
        name: 'Table 2 · Hiérarchisation & Scoring multi-critères',
        purpose: 'Calcule le score combiné (enjeux financiers, complexité SI, changements, fraude).',
        columns: ['Entité', 'Risque inhérent', 'Contrôle', 'Score pondéré', 'Rang'],
      },
      {
        tableNumber: 3,
        name: 'Table 3 · Priorisation & Arbitrage des missions retenues',
        purpose: 'Sélectionne les missions obligatoires, urgentes et reportées selon la capacité.',
        columns: ['Mission proposée', 'Priorité', 'Budget jours/homme', 'Décision Comité'],
      },
      {
        tableNumber: 4,
        name: 'Table 4 · Calendrier annuel d’audit interne (T1–T4)',
        purpose: 'Planifie les trimestres d’exécution, équipes assignées et livrables attendus.',
        columns: ['Mission', 'Trimestre', 'Chef de mission', 'Équipe', 'Livrable'],
      },
    ],
  },

  // --- Page 03 · Composant principal 3 : Zone de saisie du chat ---
  {
    id: 'special-zone-saisie',
    category: 'special',
    kind: 'component',
    kindLabel: 'Composant principal · Spécial',
    hierarchyLevel: 'component',
    title: 'Zone de saisie du chat & Pilotage',
    breadcrumb: '03 · Page Atelier pratique · Composant 3',
    pageId: 'execution',
    targetSelector: '[data-demo-id="exec-input-zone"]',
    groupId: 'grp-pages-execution',
    groupTitle: '03 · Page Atelier pratique',
    nom: 'Zone de saisie multi-ligne des commandes E-audit',
    description:
      'Troisième composant principal de l’Atelier pratique intégrant le champ texte multi-ligne, le déclencheur Menu Démarrer (et son mode Database) et le bouton Envoyer.',
    pourquoi:
      'Permet à la fois la saisie libre de commandes structurées `[Command] = ...`, l’insertion depuis la colonne Commandes à exécuter et le pilotage via le Menu Démarrer.',
    fonctionnement:
      'Supporte `Entrée` pour exécuter immédiatement, `Maj+Entrée` pour un saut de ligne, et concatène proprement les commandes injectées.',
    correlations: [
      { id: 'special-menu-demarrer', label: '1. Menu Démarrer' },
      { id: 'wf-database-router', label: '2. Mode Workflow Database' },
      { id: 'exec-send-btn', label: '3. Bouton Envoyer' },
    ],
  },
  {
    id: 'special-menu-demarrer',
    category: 'special',
    kind: 'special',
    kindLabel: 'Élément 3.1 · Spécial',
    hierarchyLevel: 'element',
    parentComponentId: 'special-zone-saisie',
    title: 'Menu Démarrer hiérarchique (10 logiciels)',
    breadcrumb: '03 · Page Atelier pratique · Zone de saisie · Élément 1',
    pageId: 'execution',
    targetSelector: '[data-demo-id="exec-demarrer-btn"]',
    groupId: 'grp-pages-execution',
    groupTitle: '03 · Page Atelier pratique',
    nom: 'DemarrerMenu — Sélecteur multi-niveaux (10 logiciels)',
    description:
      'Menu contextuel à deux panneaux côte à côte structurant les 10 logiciels de la suite E-audit par Phases, Étapes ou Cycles comptables et Modes d’exécution.',
    pourquoi:
      'Élimine le besoin de mémoriser la syntaxe exacte des dizaines de commandes d’audit, de révision ou de préparation à l’examen CIA.',
    fonctionnement:
      'Un clic ouvre la liste des 10 logiciels ; la sélection d’une étape ouvre le panneau latéral des modes (`Normal`, `Avancé`, `Mode Document`, `Mode Database`, `Methodo`, `Guide`) qui insère la commande dans la zone de saisie.',
    correlations: [
      { id: 'special-zone-saisie', label: 'Zone de saisie du chat' },
      { id: 'wf-database-router', label: 'Workflow Database' },
      { id: 'sw-eauditpro-prep', label: 'E-audit pro' },
    ],
    extraSections: [
      {
        id: 'demarrer-modes',
        title: 'Modes d’exécution proposés',
        content: 'Selon l’étape choisie, le sous-menu latéral propose jusqu’à 6 modes :',
        bullets: [
          'Normal / Demo : syntaxe standard avec ou sans `[Demo] = Activate`',
          'Avancé : ajoute `[Modele]`, `[Directive]` et variables de cadrage',
          'Mode Document (`[Router] = Document`) : exploitation des pièces jointes documentaires',
          'Mode Database (`[Router] = Database`) : lecture/écriture sur base workspace',
          'Methodo & Guide des commandes : restitution pédagogique en accordéon structuré',
        ],
      },
    ],
  },
  {
    id: 'wf-database-router',
    category: 'workflow',
    kind: 'workflow',
    kindLabel: 'Élément 3.2 · Workflow Database',
    hierarchyLevel: 'element',
    parentComponentId: 'special-zone-saisie',
    title: 'Workflow Database (`[Router] = Database`)',
    breadcrumb: '03 · Page Atelier pratique · Zone de saisie · Élément 2',
    pageId: 'execution',
    targetSelector: '[data-demo-id="exec-demarrer-btn"]',
    groupId: 'grp-pages-execution',
    groupTitle: '03 · Page Atelier pratique',
    nom: 'Routeur Base de Données (`[Router] = Database` · `workspace_02`)',
    description:
      'Mode de routage des commandes injectant `[Router] = Database`, `[User_id]` et `[Database]` afin d’alimenter et d’interroger la base persistante des tables de mission.',
    pourquoi:
      'Relie les étapes successives d’une mission d’audit, d’un suivi de recommandations ou d’une cartographie des risques à une base structurée partagée.',
    fonctionnement:
      'Disponible dans le Menu Démarrer via l’option « Mode Database » de chaque étape (E-audit pro, E-cartographie, E-contrôle). Le routeur oriente la charge utile vers le flux base de données n8n.',
    correlations: [
      { id: 'special-menu-demarrer', label: 'Menu Démarrer' },
      { id: 'wf-router-cases', label: 'Routeur n8n Cases 1–51' },
      { id: 'exec-send-btn', label: 'Bouton Envoyer' },
    ],
    extraSections: [
      {
        id: 'wf-db-cat-nature',
        title: 'Catégorie & Natures Workflow Database',
        content: 'Spécifications du mode base de données dans la suite E-audit :',
        bullets: [
          'Catégorie : workflow database',
          'Paramètres injectés : `[Router] = Database`, `[User_id] = ohada`, `[Database] = workspace_02`',
          'Natures supportées : mission audit, plan audit, suivi des recos, Risk management',
        ],
      },
    ],
  },
  {
    id: 'exec-send-btn',
    category: 'pages',
    kind: 'button',
    kindLabel: 'Élément 3.3 · Bouton',
    hierarchyLevel: 'element',
    parentComponentId: 'special-zone-saisie',
    title: 'Bouton « Envoyer »',
    breadcrumb: '03 · Page Atelier pratique · Zone de saisie · Élément 3',
    pageId: 'execution',
    targetSelector: '[data-demo-id="exec-send-btn"]',
    groupId: 'grp-pages-execution',
    groupTitle: '03 · Page Atelier pratique',
    nom: 'Bouton principal d’envoi de commande (`Envoyer`)',
    description:
      'Bouton d’exécution situé à droite de la barre inférieure de la Zone de saisie, actif dès qu’une commande est saisie ou collée.',
    pourquoi:
      'Déclenche l’appel POST `/api/n8n/execute` vers le routeur Cases 1–51 et restitue le résultat dans le fil de discussion.',
    fonctionnement:
      'Désactivé quand le champ est vide ou qu’une requête est en cours ; équivalent à la touche `Entrée` sans Majuscule.',
    correlations: [
      { id: 'special-zone-saisie', label: 'Zone de saisie' },
      { id: 'wf-router-cases', label: 'Routeur n8n Cases 1–51' },
      { id: 'exec-chat-feed', label: 'Fil de discussion' },
    ],
  },

  // =========================================================================
  // PAGE 04 · PAGE WORKFLOW N8N & EXPORT HTML
  // =========================================================================
  {
    id: 'page-n8n',
    category: 'pages',
    kind: 'page',
    kindLabel: 'Page principale',
    hierarchyLevel: 'page',
    title: 'Page Workflow n8n & Export HTML',
    breadcrumb: '04 · Page Workflow n8n & Export',
    pageId: 'n8n',
    targetSelector: '[data-demo-id="page-n8n"]',
    groupId: 'grp-pages-n8n',
    groupTitle: '04 · Page Workflow n8n & Export',
    nom: 'N8nWorkflowView — Page Intégration n8n, Sheets & Drive',
    description:
      'Console de configuration des webhooks n8n, de test de connectivité, d’inspection des 6 nœuds HTTP et d’export des artefacts (.json n8n et .html autonome).',
    pourquoi:
      'Permet de déployer le backend d’automatisation complet dans n8n et d’exporter une version HTML autonome embarquant les scripts d’envoi.',
    fonctionnement:
      'Structurée en 2 composants principaux : Formulaire Endpoint n8n / Google Sheet / Drive en haut, puis Onglets Artefacts & Export en bas. Aucun flou arrière sur une page complète.',
    correlations: [
      { id: 'n8n-webhook-config', label: 'C1 · Formulaire Endpoint & Sheets' },
      { id: 'n8n-artifacts-tabs', label: 'C2 · Onglets Artefacts & Export' },
    ],
  },

  // --- Page 04 · Composant principal 1 : Formulaire Endpoint n8n ---
  {
    id: 'n8n-webhook-config',
    category: 'pages',
    kind: 'component',
    kindLabel: 'Composant principal',
    hierarchyLevel: 'component',
    title: 'Formulaire Endpoint n8n, Google Sheet & Drive',
    breadcrumb: '04 · Page Workflow n8n · Composant 1',
    pageId: 'n8n',
    targetSelector: '[data-demo-id="n8n-webhook-config"]',
    groupId: 'grp-pages-n8n',
    groupTitle: '04 · Page Workflow n8n & Export',
    nom: 'Panneau Paramétrage Webhook & Stockage Google',
    description:
      'Premier bloc principal regroupant les champs de configuration n8n / Google Sheets / Drive, la case d’activation automatique et le bouton « Tester le Webhook ».',
    pourquoi:
      'Évite de modifier le code source lors d’un changement d’instance n8n ou de feuille Google Sheets cible.',
    fonctionnement:
      'Chaque modification est enregistrée dans `localStorage` et immédiatement répercutée sur l’endpoint actif affiché et dans les exports JSON/HTML générés.',
    correlations: [
      { id: 'n8n-env-fields', label: '1. Champs URL, Prod/Test & Google' },
      { id: 'n8n-test-btn', label: '2. Bouton Tester le Webhook' },
    ],
  },
  {
    id: 'n8n-env-fields',
    category: 'pages',
    kind: 'subcomponent',
    kindLabel: 'Élément 1.1',
    hierarchyLevel: 'element',
    parentComponentId: 'n8n-webhook-config',
    title: 'Champs URL n8n, Prod/Test, Sheet ID & Drive',
    breadcrumb: '04 · Page Workflow n8n · Endpoint · Élément 1',
    pageId: 'n8n',
    targetSelector: '[data-demo-id="n8n-env-fields"]',
    groupId: 'grp-pages-n8n',
    groupTitle: '04 · Page Workflow n8n & Export',
    nom: 'Grille des paramètres serveur et cibles Google',
    description:
      'Grille de saisie regroupant : URL de base n8n, bascule Prod / Test + chemin Webhook, Spreadsheet ID (avec lien Ouvrir la feuille), nom d’onglet (`scenario_n8n`), ID Dossier Drive et URL personnalisée.',
    pourquoi:
      'Centralise toutes les clés de raccordement n8n et Google Workspace en un seul endroit.',
    fonctionnement:
      'Met à jour l’état `n8nConfig` en temps réel et recalcule instantanément les fichiers JSON et HTML générés dans le composant suivant.',
    correlations: [
      { id: 'n8n-webhook-config', label: 'Panneau Endpoint n8n' },
      { id: 'n8n-test-btn', label: 'Bouton Tester le Webhook' },
    ],
  },
  {
    id: 'n8n-test-btn',
    category: 'pages',
    kind: 'button',
    kindLabel: 'Élément 1.2 · Bouton',
    hierarchyLevel: 'element',
    parentComponentId: 'n8n-webhook-config',
    title: 'Bouton « Tester le Webhook »',
    breadcrumb: '04 · Page Workflow n8n · Endpoint · Élément 2',
    pageId: 'n8n',
    targetSelector: '[data-demo-id="n8n-test-btn"]',
    groupId: 'grp-pages-n8n',
    groupTitle: '04 · Page Workflow n8n & Export',
    nom: 'Bouton de diagnostic Webhook n8n',
    description:
      'Bouton d’action situé en haut à droite du panneau Endpoint déclenchant un appel `start` de test vers l’URL n8n configurée.',
    pourquoi:
      'Vérifie en quelques secondes que le workflow n8n est bien activé et accessible avant de lancer une session client.',
    fonctionnement:
      'Envoie un identifiant de session généré à la volée via `sendStartToN8n` et affiche un bandeau détaillé succès ou diagnostic HTTP.',
    correlations: [
      { id: 'n8n-webhook-config', label: 'Panneau Endpoint n8n' },
      { id: 'wf-n8n-onboarding', label: 'Workflow Onboarding n8n' },
    ],
  },

  // --- Page 04 · Composant principal 2 : Onglets Artefacts & Workflow ---
  {
    id: 'n8n-artifacts-tabs',
    category: 'pages',
    kind: 'component',
    kindLabel: 'Composant principal',
    hierarchyLevel: 'component',
    title: 'Onglets Artefacts (.json / .html / 6 Nœuds)',
    breadcrumb: '04 · Page Workflow n8n · Composant 2',
    pageId: 'n8n',
    targetSelector: '[data-demo-id="n8n-artifacts-tabs"]',
    groupId: 'grp-pages-n8n',
    groupTitle: '04 · Page Workflow n8n & Export',
    nom: 'Visualiseur & Exportateur Workflow / HTML / Architecture',
    description:
      'Second composant principal de la page à 3 onglets donnant accès au code JSON importable dans n8n, au fichier HTML autonome prêt à partager et au guide des 6 nœuds HTTP + colonnes A:J.',
    pourquoi:
      'Réunit la documentation technique et les fichiers téléchargeables directement dans l’outil sans dépendance externe.',
    fonctionnement:
      'Calcule à la volée le JSON et le HTML via `useMemo` à partir des paramètres du Composant 1.',
    correlations: [
      { id: 'wf-n8n-onboarding', label: '1. Workflow Onboarding n8n' },
      { id: 'n8n-export-actions', label: '2. Boutons Copier & Télécharger' },
    ],
  },
  {
    id: 'wf-n8n-onboarding',
    category: 'workflow',
    kind: 'workflow',
    kindLabel: 'Élément 2.1 · Workflow',
    hierarchyLevel: 'element',
    parentComponentId: 'n8n-artifacts-tabs',
    title: 'Workflow Onboarding n8n (Sheets, Drive & Gemini)',
    breadcrumb: '04 · Page Workflow n8n · Artefacts · Workflow',
    pageId: 'n8n',
    targetSelector: '[data-demo-id="n8n-artifacts-tabs"]',
    groupId: 'grp-pages-n8n',
    groupTitle: '04 · Page Workflow n8n & Export',
    nom: 'buildN8nOnboardingWorkflow — Orchestration `start` / `step` / `complete`',
    description:
      'Workflow n8n à 3 branches piloté par webhook et 6 nœuds HTTP OAuth2, assurant la création de session Google Sheets, l’enregistrement scène par scène, la modélisation Gemini Flash Lite et l’archivage Google Drive.',
    pourquoi:
      'Centralise et pérennise automatiquement chaque session d’onboarding client sans intervention manuelle dans Google Drive ou Sheets.',
    fonctionnement:
      'Reçoit les appels `start` (création ligne A:J), `step` (mise à jour colonne D..J + insight contextuel) et `complete` (modélisation LLM finale + upload multipart Drive).',
    correlations: [
      { id: 'n8n-artifacts-tabs', label: 'Onglets Artefacts' },
      { id: 'wf-router-cases', label: 'Routeur d’exécution Cases 1–51' },
      { id: 'wf-database-router', label: 'Workflow Database' },
    ],
    extraSections: [
      {
        id: 'wf-onboarding-cat-nature',
        title: 'Catégorie & Nature métier',
        content: 'Classification selon l’architecture des workflows du projet :',
        bullets: [
          'Catégorie : workflow',
          'Nature : mission audit (cadrage initial) · suivi client · archivage Drive',
          'Sorties : Ligne Google Sheets `scenario_n8n!A:J` + Dossier JSON Google Drive + Chaîne de commandes Gemini',
        ],
      },
    ],
  },
  {
    id: 'n8n-export-actions',
    category: 'pages',
    kind: 'button',
    kindLabel: 'Élément 2.2 · Boutons',
    hierarchyLevel: 'element',
    parentComponentId: 'n8n-artifacts-tabs',
    title: 'Boutons « Copier » & « Télécharger (.json / .html) »',
    breadcrumb: '04 · Page Workflow n8n · Artefacts · Boutons',
    pageId: 'n8n',
    targetSelector: '[data-demo-id="n8n-export-actions"]',
    groupId: 'grp-pages-n8n',
    groupTitle: '04 · Page Workflow n8n & Export',
    nom: 'Actions d’export des artefacts n8n et HTML',
    description:
      'Boutons situés en haut à droite des onglets Workflow et HTML permettant de copier le code généré ou de télécharger directement le fichier prêt à importer.',
    pourquoi:
      'Simplifie le déploiement : import direct de `workflow-e-audit-onboarding-n8n.json` dans n8n ou partage de `E-Audit_Onboarding_n8n.html`.',
    fonctionnement:
      'Copie le texte dans le presse-papiers ou génère un téléchargement Blob navigateur selon l’onglet actif.',
    correlations: [
      { id: 'n8n-artifacts-tabs', label: 'Onglets Artefacts' },
      { id: 'wf-n8n-onboarding', label: 'Workflow Onboarding n8n' },
    ],
  },

  // =========================================================================
  // PAGE 05 · PAGE PARAMÈTRES & SUIVI DE MISSION
  // =========================================================================
  {
    id: 'page-settings',
    category: 'pages',
    kind: 'page',
    kindLabel: 'Page principale',
    hierarchyLevel: 'page',
    title: 'Page Paramètres & Suivi de mission',
    breadcrumb: '05 · Page Paramètres & Thèmes',
    pageId: 'settings',
    targetSelector: '[data-demo-id="page-settings"]',
    groupId: 'grp-pages-settings',
    groupTitle: '05 · Page Paramètres & Thèmes',
    nom: 'Vue Paramètres, Thèmes & Contexte de mission',
    description:
      'Espace dédié à la personnalisation visuelle des 10 thèmes E-audit, au suivi temps réel du contexte de mission, au journal de synchronisation n8n et à la mémoire utilisateur.',
    pourquoi:
      'Regroupe tous les réglages transverses hors du flux principal afin de garder l’onboarding et le chat épurés.',
    fonctionnement:
      'Affiche dans l’ordre : la Grille des 10 thèmes, puis les 3 cartes de `ContextSidebar` (Contexte de mission, Synchronisation n8n, Mémoire utilisateur). Aucun flou arrière sur une page complète.',
    correlations: [
      { id: 'settings-themes-grid', label: 'C1 · Grille des 10 thèmes' },
      { id: 'settings-mission-context', label: 'C2 · Suivi Contexte, n8n & Mémoire' },
    ],
  },

  // --- Page 05 · Composant principal 1 : Grille des 10 Thèmes ---
  {
    id: 'settings-themes-grid',
    category: 'pages',
    kind: 'component',
    kindLabel: 'Composant principal',
    hierarchyLevel: 'component',
    title: 'Grille des 10 Thèmes E-audit',
    breadcrumb: '05 · Page Paramètres · Composant 1',
    pageId: 'settings',
    targetSelector: '[data-demo-id="settings-themes-grid"]',
    groupId: 'grp-pages-settings',
    groupTitle: '05 · Page Paramètres & Thèmes',
    nom: 'Sélecteur visuel 10 Thèmes (Bordeaux, Clair, Sombre, etc.)',
    description:
      'Palette interactive regroupant les 10 thèmes officiels : Bordeaux, Clair, Claire, Gris clair, Gris moyen, Marron, Gris foncé, Noir, Noir foncé et Sombre.',
    pourquoi:
      'Adapte instantanément les contrastes, surfaces, bordures et couleurs d’accentuation aux préférences de lecture ou à l’identité du cabinet.',
    fonctionnement:
      'Un clic applique l’attribut `data-theme` sur `<html>`, bascule les variables CSS `--ea-*` et la classe `.dark`, et sauvegarde le choix dans `localStorage`.',
    correlations: [
      { id: 'theme-picker', label: 'Menu rapide Thèmes (En-tête)' },
      { id: 'settings-mission-context', label: 'C2 · Suivi Contexte, n8n & Mémoire' },
    ],
  },

  // --- Page 05 · Composant principal 2 : Contexte, Sync n8n & Mémoire ---
  {
    id: 'settings-mission-context',
    category: 'pages',
    kind: 'component',
    kindLabel: 'Composant principal',
    hierarchyLevel: 'component',
    title: 'Contexte de mission, Sync n8n & Mémoire',
    breadcrumb: '05 · Page Paramètres · Composant 2',
    pageId: 'settings',
    targetSelector: '[data-demo-id="settings-mission-context"]',
    groupId: 'grp-pages-settings',
    groupTitle: '05 · Page Paramètres & Thèmes',
    nom: 'ContextSidebar — Suivi live et Mémoire locale',
    description:
      'Grille à 3 cartes présentant successivement : le Contexte de mission (7 scènes), la Synchronisation n8n en temps réel et la Mémoire utilisateur.',
    pourquoi:
      'Offre une traçabilité transparente des données collectées et évite aux auditeurs récurrents de ressaisir leur fonction ou secteur.',
    fonctionnement:
      'Chacune des 3 cartes se met à jour en direct pendant le parcours et est expliquée individuellement dans l’ordre ci-dessous.',
    correlations: [
      { id: 'settings-context-card', label: '1. Carte Contexte de mission' },
      { id: 'settings-sync-card', label: '2. Carte Synchronisation n8n' },
      { id: 'settings-memory-card', label: '3. Carte Mémoire utilisateur' },
    ],
  },
  {
    id: 'settings-context-card',
    category: 'pages',
    kind: 'subcomponent',
    kindLabel: 'Élément 2.1',
    hierarchyLevel: 'element',
    parentComponentId: 'settings-mission-context',
    title: 'Carte « Contexte de mission » (7 scènes)',
    breadcrumb: '05 · Page Paramètres · Suivi · Élément 1',
    pageId: 'settings',
    targetSelector: '[data-demo-id="settings-context-card"]',
    groupId: 'grp-pages-settings',
    groupTitle: '05 · Page Paramètres & Thèmes',
    nom: 'Récapitulatif structuré des 7 scènes d’onboarding',
    description:
      'Première carte de `ContextSidebar` listant Fonction, Secteur, Points de friction, Étapes ciblées, Processus, Documents sources et Mode Démo.',
    pourquoi:
      'Permet de vérifier d’un coup d’œil l’état d’avancement du questionnaire et de revenir éditer n’importe quelle scène déjà remplie.',
    fonctionnement:
      'Affiche un lien « Éditer » sur chaque scène répondue pour sauter directement à la question correspondante dans le Parcours Onboarding.',
    correlations: [
      { id: 'settings-mission-context', label: 'Grille Suivi & Mémoire' },
      { id: 'page-onboarding', label: 'Page Parcours Onboarding' },
    ],
  },
  {
    id: 'settings-sync-card',
    category: 'pages',
    kind: 'subcomponent',
    kindLabel: 'Élément 2.2',
    hierarchyLevel: 'element',
    parentComponentId: 'settings-mission-context',
    title: 'Carte « Synchronisation n8n »',
    breadcrumb: '05 · Page Paramètres · Suivi · Élément 2',
    pageId: 'settings',
    targetSelector: '[data-demo-id="settings-sync-card"]',
    groupId: 'grp-pages-settings',
    groupTitle: '05 · Page Paramètres & Thèmes',
    nom: 'Journal en direct des appels Webhook (`start`, `step`, `complete`)',
    description:
      'Deuxième carte de `ContextSidebar` indiquant le serveur actif, le lien direct vers la feuille Google Sheet `scenario_n8n`, le `sessionId` et l’historique horodaté des appels.',
    pourquoi:
      'Assure un contrôle immédiat de la bonne écriture des lignes et colonnes dans Google Sheets et Drive.',
    fonctionnement:
      'Affiche chaque événement (`pending`, `success`, `error`) avec raccourci « Configurer » vers la Page 04 Workflow n8n.',
    correlations: [
      { id: 'settings-mission-context', label: 'Grille Suivi & Mémoire' },
      { id: 'page-n8n', label: 'Page Workflow n8n' },
    ],
  },
  {
    id: 'settings-memory-card',
    category: 'pages',
    kind: 'subcomponent',
    kindLabel: 'Élément 2.3',
    hierarchyLevel: 'element',
    parentComponentId: 'settings-mission-context',
    title: 'Carte « Mémoire utilisateur »',
    breadcrumb: '05 · Page Paramètres · Suivi · Élément 3',
    pageId: 'settings',
    targetSelector: '[data-demo-id="settings-memory-card"]',
    groupId: 'grp-pages-settings',
    groupTitle: '05 · Page Paramètres & Thèmes',
    nom: 'Gestionnaire de pré-remplissage automatique (`localStorage`)',
    description:
      'Troisième carte de `ContextSidebar` permettant d’activer/désactiver le pré-remplissage automatique du profil et d’effacer les préférences mémorisées.',
    pourquoi:
      'Accélère les lancements répétés pour un auditeur régulier tout en offrant une remise à zéro propre en un clic.',
    fonctionnement:
      'Mémorise les clés marquées `memoire_cle` dans `localStorage` et saute les scènes déjà connues au démarrage lorsque l’option est activée.',
    correlations: [
      { id: 'settings-mission-context', label: 'Grille Suivi & Mémoire' },
      { id: 'welcome-btn-start', label: 'Bouton Commencer' },
    ],
  },
];
