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
  /** Blocs de tables pour les logiciels et étapes de mission */
  softwareName?: string;
  missionTables?: DemoMissionTableSpec[];
}

export const DEMO_CATEGORY_LABELS: Record<DemoCategoryId | 'all', string> = {
  all: 'Tout',
  pages: 'Écrans & Boutons',
  special: 'Outils clés',
  workflow: 'Automatisations',
  logiciels: 'Suite E-audit',
};

/**
 * Sommaire organisé avec les vrais noms visibles dans l'application,
 * rédigé pour les utilisateurs métier (auditeurs, contrôleurs, réviseurs, candidats CIA)
 * dans l'ordre exact : Page -> Composants principaux -> Éléments de chaque composant.
 */
export const PRODUCT_DEMO_ITEMS: DemoTourItem[] = [
  // =========================================================================
  // PAGE 01 · PRÉSENTATION
  // =========================================================================
  {
    id: 'page-welcome',
    category: 'pages',
    kind: 'page',
    kindLabel: 'Page principale',
    hierarchyLevel: 'page',
    title: 'Présentation',
    breadcrumb: '01 · Présentation',
    pageId: 'welcome',
    targetSelector: '[data-demo-id="page-welcome"]',
    groupId: 'grp-pages-welcome',
    groupTitle: '01 · Présentation',
    nom: 'Page « Présentation » — Accueil de l’assistant E-audit',
    description:
      'Écran d’accueil de la suite E-audit. Il présente en un coup d’œil comment l’assistant conversationnel automatise vos missions d’audit, de contrôle interne, de révision comptable et de gestion des risques.',
    pourquoi:
      'Permet à chaque utilisateur — directeur d’audit, auditeur interne, contrôleur ou commissaire aux comptes — de comprendre le fonctionnement en 4 étapes et d’identifier son espace avant de démarrer.',
    fonctionnement:
      'Vous consultez les 4 engagements de l’assistant, renseignez si besoin votre nom et votre e-mail professionnel, puis cliquez sur « Commencer » pour lancer votre parcours personnalisé.',
    correlations: [
      { id: 'header-bar', label: 'En-tête « E-audit » & Navigation' },
      { id: 'welcome-value-points', label: 'Les 4 étapes clés de l’assistant' },
      { id: 'welcome-client-form', label: 'Identification client & Lancement' },
      { id: 'page-onboarding', label: 'Page « Parcours Onboarding »' },
    ],
    extraSections: [
      {
        id: 'hierarchie-page-welcome',
        title: 'Ce que vous trouvez sur cette page',
        content: 'La page Présentation est organisée en trois blocs successifs :',
        bullets: [
          'En-tête « E-audit » : barre de progression, thèmes visuels, boutons d’action et menu Navigation',
          'Les 4 points d’engagement : comment l’assistant choisit vos commandes et respecte votre méthodologie',
          'Identification client (optionnelle) et bouton « Commencer »',
        ],
      },
    ],
  },

  // --- Page 01 · Composant principal 1 : En-tête « E-audit » ---
  {
    id: 'header-bar',
    category: 'pages',
    kind: 'component',
    kindLabel: 'Composant principal',
    hierarchyLevel: 'component',
    title: 'En-tête « E-audit » & Barre de navigation',
    breadcrumb: '01 · Présentation · En-tête « E-audit »',
    pageId: 'welcome',
    targetSelector: '[data-demo-id="header-bar"]',
    groupId: 'grp-pages-welcome',
    groupTitle: '01 · Présentation',
    nom: 'En-tête permanent « E-audit » et barre de navigation',
    description:
      'Bandeau supérieur présent sur tous les écrans de la plateforme. Il rassemble la marque E-audit, le fil des 6 étapes de votre session, le choix du thème, le bouton Démarrer/Recommencer, le mode Plein écran et la barre de navigation.',
    pourquoi:
      'Vous garde toujours orienté : à tout moment, vous savez à quelle étape vous êtes et vous accédez en un clic au thème ou à la page souhaitée.',
    fonctionnement:
      'Un clic sur le logo « E-audit » vous ramène à l’accueil. Les commandes situées à droite restent accessibles quelle que soit la page ouverte.',
    correlations: [
      { id: 'header-phases', label: 'Progression des 6 étapes' },
      { id: 'theme-picker', label: 'Bouton « Thèmes »' },
      { id: 'btn-start-reset', label: 'Bouton « Démarrer / Recommencer »' },
      { id: 'btn-fullscreen', label: 'Icône « Plein écran »' },
      { id: 'nav-segmented-bar', label: 'Onglet actif & Menu « Navigation »' },
    ],
  },
  {
    id: 'header-phases',
    category: 'pages',
    kind: 'subcomponent',
    kindLabel: 'Élément d’en-tête',
    hierarchyLevel: 'element',
    parentComponentId: 'header-bar',
    title: 'Progression « 01. Profil → 06. Exécution »',
    breadcrumb: '01 · Présentation · En-tête · Progression',
    pageId: 'welcome',
    targetSelector: '[data-demo-id="header-phases"]',
    groupId: 'grp-pages-welcome',
    groupTitle: '01 · Présentation',
    nom: 'Indicateur des 6 étapes du parcours client',
    description:
      'Affiche clairement les 6 grandes étapes de votre prise en main : 01. Profil, 02. Besoins, 03. Étude de cas, 04. Documents, 05. Commandes et 06. Exécution.',
    pourquoi:
      'Permet de suivre votre avancement en temps réel du cadrage initial jusqu’à l’exécution concrète de vos travaux d’audit dans le chat.',
    fonctionnement:
      'L’étape en cours est mise en évidence et soulignée automatiquement au fil de vos réponses jusqu’à l’Atelier pratique (« 06. Exécution »).',
    correlations: [
      { id: 'header-bar', label: 'En-tête « E-audit »' },
      { id: 'page-onboarding', label: 'Page « Parcours Onboarding »' },
      { id: 'page-execution', label: 'Page « Atelier pratique »' },
    ],
  },
  {
    id: 'theme-picker',
    category: 'pages',
    kind: 'subcomponent',
    kindLabel: 'Élément d’en-tête',
    hierarchyLevel: 'element',
    parentComponentId: 'header-bar',
    title: 'Bouton « Thèmes » (10 ambiances visuelles)',
    breadcrumb: '01 · Présentation · En-tête · Bouton « Thèmes »',
    pageId: 'welcome',
    targetSelector: '[data-demo-id="theme-picker"]',
    groupId: 'grp-pages-welcome',
    groupTitle: '01 · Présentation',
    nom: 'Sélecteur rapide « Thèmes »',
    description:
      'Menu déroulant permettant de choisir instantanément parmi 10 thèmes d’affichage (Bordeaux, Clair, Claire, Gris clair, Gris moyen, Marron, Gris foncé, Noir, Noir foncé et Sombre).',
    pourquoi:
      'Offre un confort de lecture optimal selon votre environnement de travail (écran clair de bureau ou mode sombre prolongé) et s’adapte à la charte de votre cabinet.',
    fonctionnement:
      'Cliquez sur « Thèmes », sélectionnez la couleur de votre choix : toute l’interface s’adapte immédiatement et retient votre préférence.',
    correlations: [
      { id: 'header-bar', label: 'En-tête « E-audit »' },
      { id: 'settings-themes-grid', label: 'Bloc « Thèmes d’interface E-audit »' },
    ],
  },
  {
    id: 'btn-start-reset',
    category: 'pages',
    kind: 'button',
    kindLabel: 'Bouton',
    hierarchyLevel: 'element',
    parentComponentId: 'header-bar',
    title: 'Bouton « Démarrer / Recommencer »',
    breadcrumb: '01 · Présentation · En-tête · Bouton principal',
    pageId: 'welcome',
    targetSelector: '[data-demo-id="btn-start-reset"]',
    groupId: 'grp-pages-welcome',
    groupTitle: '01 · Présentation',
    nom: 'Bouton « Démarrer » / « Recommencer »',
    description:
      'Bouton d’action permanent en haut à droite permettant de lancer immédiatement un nouveau parcours de configuration ou de repartir à zéro.',
    pourquoi:
      'Vous permet de démarrer une nouvelle mission ou de réinitialiser une démonstration client en un seul clic, depuis n’importe quelle page.',
    fonctionnement:
      'Avant démarrage, il affiche « Démarrer » et ouvre le questionnaire. Pendant un parcours ou dans l’Atelier pratique, il affiche « Recommencer » pour ouvrir une nouvelle session propre.',
    correlations: [
      { id: 'header-bar', label: 'En-tête « E-audit »' },
      { id: 'welcome-btn-start', label: 'Bouton « Commencer »' },
    ],
  },
  {
    id: 'btn-fullscreen',
    category: 'pages',
    kind: 'button',
    kindLabel: 'Bouton icône',
    hierarchyLevel: 'element',
    parentComponentId: 'header-bar',
    title: 'Icône « Plein écran / Écran normal »',
    breadcrumb: '01 · Présentation · En-tête · Affichage',
    pageId: 'welcome',
    targetSelector: '[data-demo-id="btn-fullscreen"]',
    groupId: 'grp-pages-welcome',
    groupTitle: '01 · Présentation',
    nom: 'Bouton Plein écran',
    description:
      'Icône discrète placée juste à droite du bouton Démarrer pour basculer l’application en affichage plein écran ou revenir à la taille normale.',
    pourquoi:
      'Indispensable pour travailler confortablement sur les grands tableaux d’audit (programmes de travail, cartographies de risques, feuilles de révision comptable) comportant de nombreuses colonnes.',
    fonctionnement:
      'Un clic étend l’interface sur tout votre écran et masque les marges latérales dans l’Atelier pratique. Un nouveau clic (ou la touche Échap) rétablit la vue standard.',
    correlations: [
      { id: 'header-bar', label: 'En-tête « E-audit »' },
      { id: 'page-execution', label: 'Page « Atelier pratique »' },
    ],
  },
  {
    id: 'nav-segmented-bar',
    category: 'pages',
    kind: 'subcomponent',
    kindLabel: 'Barre de navigation',
    hierarchyLevel: 'element',
    parentComponentId: 'header-bar',
    title: 'Onglet actif & Menu « Navigation »',
    breadcrumb: '01 · Présentation · Barre « Navigation »',
    pageId: 'welcome',
    targetSelector: '[data-demo-id="nav-segmented-bar"]',
    groupId: 'grp-pages-welcome',
    groupTitle: '01 · Présentation',
    nom: 'Barre de changement de page (Page active + « Navigation »)',
    description:
      'Contrôle épuré indiquant la page actuellement ouverte (par exemple « Présentation ») suivi du bouton « Navigation » pour accéder aux autres espaces de la suite.',
    pourquoi:
      'Évite d’encombrer votre écran avec de multiples onglets tout en vous donnant un accès direct aux 5 pages clés de la plateforme.',
    fonctionnement:
      'Cliquez sur « Navigation » pour ouvrir la liste des autres pages : Présentation, Parcours Onboarding, Atelier pratique, Workflow n8n & Export et Paramètres.',
    correlations: [
      { id: 'page-welcome', label: 'Page « Présentation »' },
      { id: 'page-onboarding', label: 'Page « Parcours Onboarding »' },
      { id: 'page-execution', label: 'Page « Atelier pratique »' },
      { id: 'page-n8n', label: 'Page « Workflow n8n & Export »' },
      { id: 'page-settings', label: 'Page « Paramètres »' },
    ],
  },

  // --- Page 01 · Composant principal 2 : Les 4 points clés d'accueil ---
  {
    id: 'welcome-value-points',
    category: 'pages',
    kind: 'component',
    kindLabel: 'Composant principal',
    hierarchyLevel: 'component',
    title: 'Les 4 points clés de l’assistant E-audit',
    breadcrumb: '01 · Présentation · Promesse produit',
    pageId: 'welcome',
    targetSelector: '[data-demo-id="welcome-value-points"]',
    groupId: 'grp-pages-welcome',
    groupTitle: '01 · Présentation',
    nom: 'Présentation en 4 points : de vos besoins à l’exécution',
    description:
      'Liste numérotée de 01 à 04 résumant les atouts de l’assistant : choix automatique des commandes, enchaînement méthodologique des étapes, réutilisation de vos documents et contrôle total à chaque étape.',
    pourquoi:
      'Explique concrètement comment un auditeur ou contrôleur passe d’un simple échange guidé à des livrables prêts à l’emploi (cartographie, programme de travail, FRAP, rapports).',
    fonctionnement:
      'Lisez ces 4 repères avant de lancer votre premier parcours ; ils correspondent exactement aux phases que vous allez traverser.',
    correlations: [
      { id: 'page-welcome', label: 'Page « Présentation »' },
      { id: 'welcome-client-form', label: 'Identification client' },
    ],
  },

  // --- Page 01 · Composant principal 3 : Identification client & Bouton Commencer ---
  {
    id: 'welcome-client-form',
    category: 'pages',
    kind: 'component',
    kindLabel: 'Composant principal',
    hierarchyLevel: 'component',
    title: 'Champs « Nom / Organisation » & « Email professionnel »',
    breadcrumb: '01 · Présentation · Identification client',
    pageId: 'welcome',
    targetSelector: '[data-demo-id="welcome-client-form"]',
    groupId: 'grp-pages-welcome',
    groupTitle: '01 · Présentation',
    nom: 'Bloc d’identification client (optionnel)',
    description:
      'Deux champs simples permettant d’indiquer le nom de votre organisation (ou direction d’audit) ainsi que votre adresse e-mail professionnelle.',
    pourquoi:
      'Permet de personnaliser votre dossier de session et de retrouver facilement vos travaux archivés dans votre espace Google Sheets / Drive.',
    fonctionnement:
      'Ces champs sont facultatifs : remplissez-les si vous souhaitez associer votre nom à la session, puis cliquez directement sur « Commencer ».',
    correlations: [
      { id: 'welcome-btn-start', label: 'Bouton « Commencer »' },
      { id: 'wf-n8n-onboarding', label: 'Archivage automatique Sheets & Drive' },
    ],
  },
  {
    id: 'welcome-btn-start',
    category: 'pages',
    kind: 'button',
    kindLabel: 'Bouton',
    hierarchyLevel: 'element',
    parentComponentId: 'welcome-client-form',
    title: 'Bouton « Commencer »',
    breadcrumb: '01 · Présentation · Bouton « Commencer »',
    pageId: 'welcome',
    targetSelector: '[data-demo-id="welcome-btn-start"]',
    groupId: 'grp-pages-welcome',
    groupTitle: '01 · Présentation',
    nom: 'Bouton d’entrée « Commencer »',
    description:
      'Bouton principal rose poudré au bas de l’écran d’accueil qui ouvre immédiatement votre parcours guidé.',
    pourquoi:
      'Démarre votre accompagnement personnalisé en un clic, en tenant déjà compte de vos préférences enregistrées si vous avez déjà utilisé l’outil.',
    fonctionnement:
      'En cliquant sur « Commencer », l’application crée votre nouvelle session et vous conduit directement à l’étape 01 du Parcours Onboarding.',
    correlations: [
      { id: 'welcome-client-form', label: 'Identification client' },
      { id: 'page-onboarding', label: 'Page « Parcours Onboarding »' },
    ],
  },

  // =========================================================================
  // PAGE 02 · PARCOURS ONBOARDING
  // =========================================================================
  {
    id: 'page-onboarding',
    category: 'pages',
    kind: 'page',
    kindLabel: 'Page principale',
    hierarchyLevel: 'page',
    title: 'Parcours Onboarding',
    breadcrumb: '02 · Parcours Onboarding',
    pageId: 'onboarding',
    targetSelector: '[data-demo-id="page-onboarding"]',
    groupId: 'grp-pages-onboarding',
    groupTitle: '02 · Parcours Onboarding',
    nom: 'Page « Parcours Onboarding » — Configuration guidée de votre mission',
    description:
      'Questionnaire conversationnel en 7 étapes qui traduit votre profil, vos besoins, vos processus et vos documents disponibles en commandes prêtes à exécuter.',
    pourquoi:
      'Vous évite d’avoir à connaître la syntaxe des commandes : en répondant comme dans une conversation, vous obtenez une feuille de route sur mesure.',
    fonctionnement:
      'Avancez question par question (Profil, Secteur, Points de friction, Étapes ciblées, Processus, Étude de cas, Documents, Mode Démo) jusqu’au récapitulatif des commandes générées.',
    correlations: [
      { id: 'onboarding-thread', label: 'Fil du questionnaire guidé' },
      { id: 'onboarding-case-study', label: 'Étude de cas « Banque Atlantique »' },
      { id: 'onboarding-action-bar', label: 'Boutons « Retour / Pas maintenant / Continuer »' },
      { id: 'page-execution', label: 'Page « Atelier pratique »' },
    ],
  },

  // --- Page 02 · Composant principal 1 : Fil du questionnaire guidé ---
  {
    id: 'onboarding-thread',
    category: 'pages',
    kind: 'component',
    kindLabel: 'Composant principal',
    hierarchyLevel: 'component',
    title: 'Fil du questionnaire guidé & Réponses',
    breadcrumb: '02 · Parcours Onboarding · Questionnaire',
    pageId: 'onboarding',
    targetSelector: '[data-demo-id="onboarding-thread"]',
    groupId: 'grp-pages-onboarding',
    groupTitle: '02 · Parcours Onboarding',
    nom: 'Dialogue interactif d’onboarding client',
    description:
      'Espace central affichant vos questions successives, vos réponses validées (modifiables à tout moment) et la liste finale des commandes adaptées à votre besoin.',
    pourquoi:
      'Offre une prise en main naturelle proche d’un échange avec un consultant senior : vous voyez l’historique de vos choix et pouvez ajuster n’importe quelle réponse.',
    fonctionnement:
      'Pour les choix simples, un clic passe automatiquement à l’étape suivante. Pour les choix multiples, cochez les éléments souhaités (ou précisez via « Autre ») puis validez avec « Continuer ».',
    correlations: [
      { id: 'onboarding-case-study', label: 'Étude de cas « Banque Atlantique »' },
      { id: 'onboarding-action-bar', label: 'Barre de contrôle basse' },
      { id: 'settings-context-card', label: 'Carte « Contexte de mission »' },
    ],
  },
  {
    id: 'onboarding-case-study',
    category: 'pages',
    kind: 'subcomponent',
    kindLabel: 'Étape dédiée',
    hierarchyLevel: 'element',
    parentComponentId: 'onboarding-thread',
    title: 'Étude de cas « Banque Atlantique »',
    breadcrumb: '02 · Parcours Onboarding · Étude de cas',
    pageId: 'onboarding',
    targetSelector: '[data-demo-id="onboarding-case-study"]',
    groupId: 'grp-pages-onboarding',
    groupTitle: '02 · Parcours Onboarding',
    nom: 'Mise en situation métier « Banque Atlantique »',
    description:
      'Scénario illustré entre un Directeur de l’audit, un Auditeur senior, un Junior et la Direction Générale, présenté avant la sélection de vos documents sources.',
    pourquoi:
      'Montre par un cas concret comment E-audit relie la cartographie des risques, le programme de travail et les pièces justificatives avant d’entrer dans l’atelier.',
    fonctionnement:
      'Apparaît automatiquement à l’étape 03 du parcours ; cliquez sur « Continuer » en bas de l’écran après lecture pour passer au choix de vos documents.',
    correlations: [
      { id: 'onboarding-thread', label: 'Fil du questionnaire guidé' },
      { id: 'onboarding-action-bar', label: 'Bouton « Continuer »' },
    ],
  },
  {
    id: 'onboarding-action-bar',
    category: 'pages',
    kind: 'button',
    kindLabel: 'Barre de boutons',
    hierarchyLevel: 'element',
    parentComponentId: 'onboarding-thread',
    title: 'Boutons « Retour », « Pas maintenant » & « Continuer »',
    breadcrumb: '02 · Parcours Onboarding · Boutons de contrôle',
    pageId: 'onboarding',
    targetSelector: '[data-demo-id="onboarding-action-bar"]',
    groupId: 'grp-pages-onboarding',
    groupTitle: '02 · Parcours Onboarding',
    nom: 'Boutons de pilotage en bas du questionnaire',
    description:
      'Regroupe les boutons « Retour », « Pas maintenant » (pour passer une question), « Continuer » et, en fin de parcours, « Exécuter les commandes dans le chat ».',
    pourquoi:
      'Vous laisse libre à chaque étape de revenir en arrière, d’ignorer une question facultative ou de basculer directement vers l’exécution de vos travaux.',
    fonctionnement:
      'À la fin du questionnaire, le bouton principal vous transfère vers la page « Atelier pratique » avec toutes vos commandes prêtes dans la colonne de gauche.',
    correlations: [
      { id: 'onboarding-thread', label: 'Fil du questionnaire guidé' },
      { id: 'page-execution', label: 'Page « Atelier pratique »' },
    ],
  },

  // =========================================================================
  // PAGE 03 · ATELIER PRATIQUE
  // =========================================================================
  {
    id: 'page-execution',
    category: 'pages',
    kind: 'page',
    kindLabel: 'Page principale',
    hierarchyLevel: 'page',
    title: 'Atelier pratique',
    breadcrumb: '03 · Atelier pratique',
    pageId: 'execution',
    targetSelector: '[data-demo-id="page-execution"]',
    groupId: 'grp-pages-execution',
    groupTitle: '03 · Atelier pratique',
    nom: 'Page « Atelier pratique » — Espace complet de travail Chat & Tableaux',
    description:
      'Cœur opérationnel de la suite E-audit. Il réunit vos commandes préparées à gauche, le fil de conversation et les tableaux d’audit interactifs au centre, ainsi que le bouton « Démarrer » et la zone de saisie en bas.',
    pourquoi:
      'C’est ici que vous pilotez vos missions d’audit, vos contrôles permanents, vos cartographies de risques, vos révisions comptables, votre plan annuel ou vos révisions CIA.',
    fonctionnement:
      'Sélectionnez une commande préparée à gauche ou choisissez directement un logiciel dans « Démarrer » en bas, envoyez-la et exploitez vos tableaux générés avec le Menu Table.',
    correlations: [
      { id: 'exec-commands-sidebar', label: 'Panneau « Commandes à exécuter »' },
      { id: 'exec-chat-feed', label: 'Fenêtre « Simulation du chat & Tables »' },
      { id: 'special-zone-saisie', label: 'Zone de saisie du chat' },
    ],
    extraSections: [
      {
        id: 'hierarchie-page-execution',
        title: 'Les 3 zones de l’Atelier pratique',
        content: 'Cet espace de travail se divise en trois zones complémentaires :',
        bullets: [
          'À gauche : « Commandes à exécuter » (copier/coller en un clic vos commandes d’onboarding)',
          'Au centre : « Simulation du chat E-Audit & Tables générées » (vos livrables, tableaux interactifs, Menu Table, cours et QCM)',
          'En bas : Zone de saisie, bouton « Démarrer » (catalogue des 10 logiciels) et bouton « Envoyer »',
        ],
      },
    ],
  },

  // --- Page 03 · Composant principal 1 : Commandes à exécuter ---
  {
    id: 'exec-commands-sidebar',
    category: 'pages',
    kind: 'component',
    kindLabel: 'Composant principal',
    hierarchyLevel: 'component',
    title: 'Panneau « Commandes à exécuter »',
    breadcrumb: '03 · Atelier pratique · Commandes à exécuter',
    pageId: 'execution',
    targetSelector: '[data-demo-id="exec-commands-sidebar"]',
    groupId: 'grp-pages-execution',
    groupTitle: '03 · Atelier pratique',
    nom: 'Colonne gauche « Commandes à exécuter »',
    description:
      'Regroupe étape par étape les commandes préparées à l’issue de votre Parcours Onboarding, prêtes à être injectées dans le chat.',
    pourquoi:
      'Supprime toute saisie manuelle : il vous suffit de suivre la séquence proposée et de coller chaque étape dans la zone de saisie.',
    fonctionnement:
      'Restez en mode normal pour garder cette liste sous les yeux, ou activez l’icône Plein écran dans l’en-tête pour masquer temporairement ce panneau et agrandir vos tableaux.',
    correlations: [
      { id: 'exec-cmd-back-btn', label: 'Bouton « Retour »' },
      { id: 'exec-cmd-copy-paste', label: 'Boutons « Copier » & « Coller »' },
      { id: 'special-zone-saisie', label: 'Zone de saisie du chat' },
    ],
  },
  {
    id: 'exec-cmd-back-btn',
    category: 'pages',
    kind: 'button',
    kindLabel: 'Bouton',
    hierarchyLevel: 'element',
    parentComponentId: 'exec-commands-sidebar',
    title: 'Bouton « Retour » (Commandes à exécuter)',
    breadcrumb: '03 · Atelier pratique · Commandes · Bouton « Retour »',
    pageId: 'execution',
    targetSelector: '[data-demo-id="exec-cmd-back-btn"]',
    groupId: 'grp-pages-execution',
    groupTitle: '03 · Atelier pratique',
    nom: 'Bouton « Retour »',
    description:
      'Bouton placé en haut à droite du panneau « Commandes à exécuter » pour revenir à votre questionnaire d’onboarding ou à l’accueil.',
    pourquoi:
      'Permet de modifier rapidement un critère (processus, document, étape de mission) et de régénérer de nouvelles commandes en quelques secondes.',
    fonctionnement:
      'Cliquez sur « Retour » pour retrouver immédiatement l’écran précédent avec vos réponses conservées.',
    correlations: [
      { id: 'exec-commands-sidebar', label: 'Panneau « Commandes à exécuter »' },
      { id: 'page-onboarding', label: 'Page « Parcours Onboarding »' },
    ],
  },
  {
    id: 'exec-cmd-copy-paste',
    category: 'pages',
    kind: 'button',
    kindLabel: 'Boutons d’action',
    hierarchyLevel: 'element',
    parentComponentId: 'exec-commands-sidebar',
    title: 'Boutons « Copier » & « Coller »',
    breadcrumb: '03 · Atelier pratique · Commandes · Copier & Coller',
    pageId: 'execution',
    targetSelector: '[data-demo-id="exec-cmd-copy-paste"]',
    groupId: 'grp-pages-execution',
    groupTitle: '03 · Atelier pratique',
    nom: 'Actions « Copier » et « Coller » de chaque commande',
    description:
      'Deux boutons placés en haut de chaque carte d’étape dans la colonne « Commandes à exécuter ».',
    pourquoi:
      'Accélère le lancement des étapes d’audit : vous transférez une commande complète sans risque d’erreur de frappe.',
    fonctionnement:
      '« Copier » enregistre le texte dans votre presse-papiers ; « Coller » l’insère directement dans la zone de saisie du chat prêt à être envoyé.',
    correlations: [
      { id: 'exec-commands-sidebar', label: 'Panneau « Commandes à exécuter »' },
      { id: 'special-zone-saisie', label: 'Zone de saisie du chat' },
    ],
  },

  // --- Page 03 · Composant principal 2 : Simulation du chat & Tables générées ---
  {
    id: 'exec-chat-feed',
    category: 'pages',
    kind: 'component',
    kindLabel: 'Composant principal',
    hierarchyLevel: 'component',
    title: 'Simulation du chat E-Audit & Tables générées',
    breadcrumb: '03 · Atelier pratique · Fenêtre de chat & Tableaux',
    pageId: 'execution',
    targetSelector: '[data-demo-id="exec-chat-feed"]',
    groupId: 'grp-pages-execution',
    groupTitle: '03 · Atelier pratique',
    nom: 'Fenêtre « Simulation du chat E-Audit & Tables générées »',
    description:
      'Zone d’affichage principale où apparaissent vos échanges avec l’assistant, les tableaux de travail générés, les fiches de cours, les QCM CIA et la barre d’actions « Menu Table ».',
    pourquoi:
      'Centralise l’ensemble des livrables produits par les logiciels de la suite E-audit dans un format structuré, modifiable et exportable vers Excel ou Word.',
    fonctionnement:
      'Dès qu’une commande est exécutée, les tableaux et synthèses s’affichent ici. Un clic droit sur un tableau (ou sur « Menu Table ») donne accès à tous les outils métier d’audit et d’export.',
    correlations: [
      { id: 'exec-chat-toolbar', label: 'Barre d’outils (Largeur & Effacer)' },
      { id: 'special-menu-contextuel-unifie', label: 'Bouton « Menu Table » & Menu contextuel' },
      { id: 'wf-router-cases', label: 'Exécution automatisée des commandes' },
      { id: 'sw-eauditpro-prep', label: 'Suite E-audit · Logiciels métier' },
    ],
  },
  {
    id: 'exec-chat-toolbar',
    category: 'pages',
    kind: 'subcomponent',
    kindLabel: 'Barre d’outils',
    hierarchyLevel: 'element',
    parentComponentId: 'exec-chat-feed',
    title: 'Largeur d’affichage & Bouton « Effacer »',
    breadcrumb: '03 · Atelier pratique · Chat · Barre d’outils',
    pageId: 'execution',
    targetSelector: '[data-demo-id="exec-chat-toolbar"]',
    groupId: 'grp-pages-execution',
    groupTitle: '03 · Atelier pratique',
    nom: 'Contrôles d’affichage du chat et bouton « Effacer »',
    description:
      'Boutons placés en haut à droite de la fenêtre du chat pour ajuster la largeur de lecture des tableaux et vider la conversation en cours.',
    pourquoi:
      'Permet d’élargir confortablement les tableaux comportant plusieurs colonnes et de démarrer une nouvelle série de travaux sur une page propre.',
    fonctionnement:
      'Cliquez sur l’icône d’écran pour adapter la largeur des bulles et tableaux, et sur « Effacer » lorsque vous souhaitez nettoyer l’historique affiché.',
    correlations: [
      { id: 'exec-chat-feed', label: 'Simulation du chat E-Audit' },
      { id: 'btn-fullscreen', label: 'Icône « Plein écran » (En-tête)' },
    ],
  },
  {
    id: 'special-menu-contextuel-unifie',
    category: 'special',
    kind: 'special',
    kindLabel: 'Outil clé',
    hierarchyLevel: 'element',
    parentComponentId: 'exec-chat-feed',
    title: 'Bouton « Menu Table » & Menu contextuel unifié',
    breadcrumb: '03 · Atelier pratique · Chat · Menu Table',
    pageId: 'execution',
    targetSelector: '[data-demo-id="exec-chat-feed"]',
    groupId: 'grp-pages-execution',
    groupTitle: '03 · Atelier pratique',
    nom: '« Menu Table » — Menu contextuel des tableaux d’audit',
    description:
      'Menu complet intégré à chaque tableau généré dans le chat, accessible par un clic sur le bouton « Menu Table » au-dessus du tableau ou par un clic droit dans n’importe quelle cellule.',
    pourquoi:
      'Transforme instantanément un tableau généré par l’IA en véritable feuille de travail d’audit : vous modifiez les cellules, ajoutez des contrôles, calculez la criticité des risques et exportez en Excel ou Word.',
    fonctionnement:
      'Faites un clic droit sur une case du tableau (ou cliquez sur « Menu Table »), puis choisissez l’action souhaitée dans les rubriques proposées.',
    correlations: [
      { id: 'special-menu-contextuel-sous-menus', label: 'Sous-menus métier du Menu Table' },
      { id: 'exec-chat-feed', label: 'Simulation du chat E-Audit' },
    ],
    extraSections: [
      {
        id: 'special-menu-triggers',
        title: 'Accès rapides au-dessus de chaque tableau',
        content: 'Chaque tableau généré dans le chat dispose d’une barre pratique :',
        bullets: [
          'Bouton « Menu Table » (ou clic droit sur une cellule) pour ouvrir toutes les fonctions métier',
          'Bouton « Copier » pour copier le tableau prêt à coller dans Excel',
          'Bouton « CSV » pour télécharger les données brutes',
          'Bouton « Excel » pour exporter directement un classeur .xlsx mis en forme',
        ],
      },
    ],
  },
  {
    id: 'special-menu-contextuel-sous-menus',
    category: 'special',
    kind: 'special',
    kindLabel: 'Outil clé',
    hierarchyLevel: 'element',
    parentComponentId: 'exec-chat-feed',
    title: 'Sous-menus métier du « Menu Table »',
    breadcrumb: '03 · Atelier pratique · Chat · Sous-menus Table',
    pageId: 'execution',
    targetSelector: '[data-demo-id="exec-chat-feed"]',
    groupId: 'grp-pages-execution',
    groupTitle: '03 · Atelier pratique',
    nom: 'Rubriques spécialisées du Menu Table (Édition, Calculs, Risques, Exports)',
    description:
      'Ensemble des sous-menus disponibles dans le Menu Table : Édition des cellules, Lignes, Colonnes, Arithmétique d’audit, Évaluation des risques, Tables, Excel et Word.',
    pourquoi:
      'Regroupe au même endroit les outils quotidiens des auditeurs et réviseurs comptables sans avoir à quitter l’interface pour effectuer vos calculs ou cotations de risques.',
    fonctionnement:
      'Dépliez la rubrique correspondant à votre tâche (par exemple « Évaluation des risques » ou « Arithmétique ») et appliquez l’action directement sur le tableau actif.',
    correlations: [
      { id: 'special-menu-contextuel-unifie', label: 'Bouton « Menu Table »' },
      { id: 'sw-ecarto-risques', label: 'E-cartographie · Matrices de risques' },
    ],
    extraSections: [
      {
        id: 'submenus-list',
        title: 'Fonctions disponibles dans les sous-menus',
        content: 'Principales capacités offertes sur vos tableaux d’audit :',
        bullets: [
          'Édition des cellules : modifier directement n’importe quel libellé ou chiffre du tableau',
          'Lignes & Colonnes : insérer, dupliquer, supprimer, coller depuis Excel, ajouter des colonnes de pointage / contrôle (CTR)',
          'Arithmétique d’audit : contrôles de validation, mouvement, rapprochement, séparation des exercices, estimation et confirmation bancaire',
          'Évaluation des risques : calcul automatique de criticité, coloration des niveaux de risque et matrices 3, 4 ou 5 niveaux',
          'Exports : exportation immédiate des tableaux modifiés vers Excel ou Word',
        ],
      },
    ],
  },
  {
    id: 'wf-router-cases',
    category: 'workflow',
    kind: 'workflow',
    kindLabel: 'Automatisation',
    hierarchyLevel: 'element',
    parentComponentId: 'exec-chat-feed',
    title: 'Moteur d’exécution des commandes E-audit',
    breadcrumb: '03 · Atelier pratique · Automatisation · Exécution',
    pageId: 'execution',
    targetSelector: '[data-demo-id="exec-chat-feed"]',
    groupId: 'grp-pages-execution',
    groupTitle: '03 · Atelier pratique',
    nom: 'Traitement intelligent de vos commandes d’audit et de révision',
    description:
      'Service d’automatisation qui reçoit votre commande envoyée dans le chat, identifie le logiciel et l’étape demandés (audit interne, contrôle permanent, cartographie, révision comptable, plan d’audit ou CIA), puis restitue le résultat mis en forme.',
    pourquoi:
      'Vous utilisez un seul espace de conversation unifié pour piloter l’ensemble des logiciels de la suite E-audit, avec des livrables toujours homogènes et conformes aux normes.',
    fonctionnement:
      'Dès que vous cliquez sur « Envoyer », votre commande est acheminée vers le traitement métier adapté et la réponse s’affiche en tableaux interactifs, synthèses ou fiches de cours/QCM.',
    correlations: [
      { id: 'exec-chat-feed', label: 'Simulation du chat E-Audit' },
      { id: 'wf-database-router', label: 'Option « Mode Database »' },
      { id: 'wf-n8n-onboarding', label: 'Sauvegarde Google Sheets & Drive' },
    ],
    extraSections: [
      {
        id: 'wf-cases-natures',
        title: 'Domaines métier pris en charge',
        content: 'L’assistant couvre automatiquement quatre grands domaines :',
        bullets: [
          'Missions d’audit interne (E-audit pro) : prise de connaissance, cartographie, programme de travail, couverture, FRAP, synthèse et rapport',
          'Plan annuel d’audit (E-audit Manager) : univers d’audit, cotation, hiérarchisation et priorisation par risques critiques',
          'Surveillance permanente & Suivi des recommandations (E-contrôle) : contrôles niveaux 1 & 2, anomalies et plans d’action',
          'Management des risques & Révision comptable (E-cartographie, E-audit Revision) : matrices de criticité, feuilles maîtresses et cycles comptables',
        ],
      },
    ],
  },
  {
    id: 'sw-eauditpro-prep',
    category: 'logiciels',
    kind: 'mission_step',
    kindLabel: 'E-audit pro · 5 tableaux',
    hierarchyLevel: 'element',
    parentComponentId: 'exec-chat-feed',
    title: 'E-audit pro · Phase de préparation (5 tableaux)',
    breadcrumb: '03 · Atelier pratique · E-audit pro · Préparation',
    pageId: 'execution',
    targetSelector: '[data-demo-id="exec-chat-feed"]',
    groupId: 'grp-pages-execution',
    groupTitle: '03 · Atelier pratique',
    softwareName: 'E-audit pro',
    nom: 'Logiciel E-audit pro — Phase de préparation de mission (normes IIA)',
    description:
      'Logiciel d’exécution des missions d’audit ou de contrôle interne s’appuyant sur une base de 1 000 contrôles répartis par cycles, objectifs et risques, selon la méthodologie IIA (préparation, réalisation, conclusion) en 15 étapes.',
    pourquoi:
      'Réduit la durée d’une mission d’audit de deux semaines à 3 jours, augmente de 40 % le nombre de missions réalisées sur le plan annuel et facilite la formation des auditeurs juniors.',
    fonctionnement:
      'Lors des étapes de préparation (collecte, cartographie des processus, référentiel, programme de travail), l’assistant génère un bloc structuré de 5 tableaux conformes aux normes du CRIPP, avec possibilité d’intégrer vos propres programmes de travail.',
    correlations: [
      { id: 'sw-eauditpro-real', label: 'E-audit pro · Réalisation (4 tableaux)' },
      { id: 'sw-eauditpro-concl', label: 'E-audit pro · Conclusion (6 tableaux)' },
      { id: 'special-menu-demarrer', label: 'Bouton « Démarrer »' },
    ],
    extraSections: [
      {
        id: 'eauditpro-benefices',
        title: 'Bénéfices clés de E-audit pro',
        content: 'Résultats mesurés pour les directions d’audit interne :',
        bullets: [
          '1 000 contrôles pré-structurés, y compris sur des thématiques complexes (fraude, environnement de contrôle, management des risques)',
          'Exécution ramenée de 2 semaines à 3 jours (+40 % de missions sur le plan annuel)',
          'Tableau de bord intégré pour suivre l’avancement et la performance par mission et par auditeur',
        ],
      },
    ],
    missionTables: [
      {
        tableNumber: 1,
        name: 'Tableau 1 · Cadrage méthodologique & Normes IIA',
        purpose: 'Précise l’étape de la mission, la norme CRIPP applicable, la référence dossier et la méthode.',
        columns: ['Étape', 'Normes', 'Référence', 'Méthode'],
      },
      {
        tableNumber: 2,
        name: 'Tableau 2 · Collecte documentaire & Prise de connaissance',
        purpose: 'Recense les pièces à demander par processus, direction émettrice et statut opérationnel.',
        columns: ['Processus', 'Document demandé', 'Direction', 'Statut / Opérationnel'],
      },
      {
        tableNumber: 3,
        name: 'Tableau 3 · Cartographie des processus & Tâches clés',
        purpose: 'Décompose le périmètre audité en cycles, processus, sous-processus et opérations.',
        columns: ['Cycle', 'Processus', 'Sous-processus', 'Opérations / Tâche clé'],
      },
      {
        tableNumber: 4,
        name: 'Tableau 4 · Référentiel d’audit & Maîtrise des risques',
        purpose: 'Relie chaque objectif de contrôle aux risques majeurs et contrôles clés attendus.',
        columns: ['Tâche clé', 'Objectif de contrôle', 'Risque', 'Contrôle clé attendu'],
      },
      {
        tableNumber: 5,
        name: 'Tableau 5 · Programme de travail de la mission',
        purpose: 'Définit les points de contrôle à vérifier, assertions, anomalies courantes et preuves attendues.',
        columns: ['Point de contrôle', 'Risque', 'Assertion', 'Anomalies courantes', 'Document'],
      },
    ],
  },
  {
    id: 'sw-eauditpro-real',
    category: 'logiciels',
    kind: 'mission_step',
    kindLabel: 'E-audit pro · 4 tableaux',
    hierarchyLevel: 'element',
    parentComponentId: 'exec-chat-feed',
    title: 'E-audit pro · Phase de réalisation / Couverture (4 tableaux)',
    breadcrumb: '03 · Atelier pratique · E-audit pro · Réalisation',
    pageId: 'execution',
    targetSelector: '[data-demo-id="exec-chat-feed"]',
    groupId: 'grp-pages-execution',
    groupTitle: '03 · Atelier pratique',
    softwareName: 'E-audit pro',
    nom: 'Logiciel E-audit pro — Phase de réalisation & Feuilles de couverture',
    description:
      'Bloc de 4 tableaux guidant les vérifications sur le terrain : cadrage du contrôle testé, échantillonnage, feuille de couverture avec rapprochements chiffrés et synthèse des constats.',
    pourquoi:
      'Permet de documenter rapidement les preuves d’audit selon les normes IIA et d’offrir une visibilité instantanée au responsable de mission sur les travaux en cours.',
    fonctionnement:
      'Sélectionnez « Couverture » dans le menu Démarrer (sous E-audit pro) : l’assistant génère les 4 tableaux de test prêts à être complétés et vérifiés avec le Menu Table.',
    correlations: [
      { id: 'sw-eauditpro-prep', label: 'E-audit pro · Préparation (5 tableaux)' },
      { id: 'sw-eauditpro-concl', label: 'E-audit pro · Conclusion (6 tableaux)' },
      { id: 'special-menu-contextuel-sous-menus', label: 'Sous-menus « Menu Table »' },
    ],
    missionTables: [
      {
        tableNumber: 1,
        name: 'Tableau 1 · Fiche de cadrage du contrôle',
        purpose: 'Rappelle l’objet audité, le contrôle réalisé et l’objectif d’audit visé.',
        columns: ['Réf contrôle', 'Objet audité', 'Contrôle audit', 'Objectif audit'],
      },
      {
        tableNumber: 2,
        name: 'Tableau 2 · Périmètre & Échantillon retenu',
        purpose: 'Liste les entités, comptes ou pièces sélectionnés pour les tests terrain.',
        columns: ['N°', 'Compte / Site', 'Référence pièce', 'Montant / Base'],
      },
      {
        tableNumber: 3,
        name: 'Tableau 3 · Feuille de couverture & Rapprochement',
        purpose: 'Compare les données comptables aux pièces justificatives et met en évidence les écarts.',
        columns: ['Libellé', 'Solde comptable', 'Solde pièce', 'Écart', 'Statut'],
      },
      {
        tableNumber: 4,
        name: 'Tableau 4 · Synthèse des résultats & Remontée en FRAP',
        purpose: 'Qualifie les anomalies constatées et prépare la rédaction des FRAP.',
        columns: ['Test', 'Nb anomalies', 'Impact', 'Conclusion', 'Renvoi FRAP'],
      },
    ],
  },
  {
    id: 'sw-eauditpro-concl',
    category: 'logiciels',
    kind: 'mission_step',
    kindLabel: 'E-audit pro · 6 tableaux',
    hierarchyLevel: 'element',
    parentComponentId: 'exec-chat-feed',
    title: 'E-audit pro · Phase de conclusion & Rapports (6 tableaux)',
    breadcrumb: '03 · Atelier pratique · E-audit pro · Conclusion',
    pageId: 'execution',
    targetSelector: '[data-demo-id="exec-chat-feed"]',
    groupId: 'grp-pages-execution',
    groupTitle: '03 · Atelier pratique',
    softwareName: 'E-audit pro',
    nom: 'Logiciel E-audit pro — Phase de conclusion (FRAP, Rapports & Suivi des recos)',
    description:
      'Bloc consolidé de 6 tableaux automatisant toute la phase de conclusion : rédaction intégrale des FRAP, synthèse des FRAP, rapport provisoire, relevé de clôture, rapport final exportable en Word ou PDF et tableau de suivi des recommandations.',
    pourquoi:
      'Élimine les longues heures de rédaction et de mise en forme des rapports tout en assurant une traçabilité parfaite entre chaque constat terrain et son plan d’action.',
    fonctionnement:
      'Les constats issus de vos tests alimentent automatiquement les FRAP, le projet de rapport modifiable en Word/PDF et le tableau automatisé de suivi des recommandations.',
    correlations: [
      { id: 'sw-eauditpro-real', label: 'E-audit pro · Réalisation (4 tableaux)' },
      { id: 'wf-database-router', label: 'Option « Mode Database »' },
    ],
    missionTables: [
      {
        tableNumber: 1,
        name: 'Tableau 1 · Fiche FRAP (Faits, Causes, Conséquences)',
        purpose: 'Structure automatiquement chaque dysfonctionnement identifié et sa recommandation.',
        columns: ['N° FRAP', 'Constat / Fait', 'Causes', 'Conséquences', 'Recommandation'],
      },
      {
        tableNumber: 2,
        name: 'Tableau 2 · Synthèse globale des FRAP',
        purpose: 'Consolide toutes les FRAP de la mission par criticité et par processus.',
        columns: ['Réf FRAP', 'Processus', 'Anomalie clé', 'Criticité', 'Priorité'],
      },
      {
        tableNumber: 3,
        name: 'Tableau 3 · Matrice du Rapport provisoire',
        purpose: 'Prépare les constats soumis aux audités avec espace pour leurs commentaires.',
        columns: ['Domaine', 'Constat', 'Risque', 'Recommandation', 'Réponse audité'],
      },
      {
        tableNumber: 4,
        name: 'Tableau 4 · Relevé de Réunion de clôture',
        purpose: 'Trace les décisions actées, les responsables désignés et les échéances validées.',
        columns: ['Point discuté', 'Décision', 'Responsable', 'Échéance retenue'],
      },
      {
        tableNumber: 5,
        name: 'Tableau 5 · Synthèse du Rapport final (Word / PDF)',
        purpose: 'Formule les conclusions définitives destinées à la Direction et au Comité d’audit.',
        columns: ['Réf', 'Conclusion', 'Niveau d’assurance', 'Recommandation finale'],
      },
      {
        tableNumber: 6,
        name: 'Tableau 6 · Suivi automatisé des recommandations',
        purpose: 'Permet de suivre l’avancement des actions correctives et indicateurs de performance.',
        columns: ['N° Reco', 'Action corrective', 'Responsable', 'Délai', 'Statut'],
      },
    ],
  },
  {
    id: 'sw-ecarto-risques',
    category: 'logiciels',
    kind: 'mission_step',
    kindLabel: 'E-cartographie · 6 tableaux',
    hierarchyLevel: 'element',
    parentComponentId: 'exec-chat-feed',
    title: 'E-cartographie · Cartographie des risques (6 tableaux)',
    breadcrumb: '03 · Atelier pratique · E-cartographie',
    pageId: 'execution',
    targetSelector: '[data-demo-id="exec-chat-feed"]',
    groupId: 'grp-pages-execution',
    groupTitle: '03 · Atelier pratique',
    softwareName: 'E-cartographie',
    nom: 'Logiciel E-cartographie — Cartographie des risques & Programmes de travail en 1 minute',
    description:
      'Solution permettant d’élaborer automatiquement la cartographie des risques et les programmes de travail en 1 minute à partir d’une évaluation du dispositif de maîtrise des risques, avec une capacité d’identification de 1 000 risques par cycles opérationnels et processus.',
    pourquoi:
      'Fait gagner un temps considérable dans la construction de la cartographie, oriente les contrôles vers les zones vraiment risquées et permet d’identifier immédiatement les anomalies majeures ou critiques.',
    fonctionnement:
      'Évaluez le dispositif de maîtrise, cotez la probabilité de survenance et l’impact : le logiciel génère en 1 minute la cartographie complète avec son plan d’action et le programme de travail des contrôles à effectuer.',
    correlations: [
      { id: 'special-menu-contextuel-sous-menus', label: 'Sous-menu « Évaluation des risques »' },
      { id: 'sw-eauditplan-annuel', label: 'E-audit Manager (Plan annuel)' },
    ],
    missionTables: [
      {
        tableNumber: 1,
        name: 'Tableau 1 · Cadrage & Échelle de cotation des risques',
        purpose: 'Fixe le périmètre et le modèle d’évaluation (matrices 3, 4 ou 5 niveaux).',
        columns: ['Domaine', 'Référentiel', 'Échelle criticité', 'Période'],
      },
      {
        tableNumber: 2,
        name: 'Tableau 2 · Décomposition par cycles et processus',
        purpose: 'Structure l’entité jusqu’aux opérations élémentaires (jusqu’à 1 000 risques couverts).',
        columns: ['Cycle', 'Processus', 'Sous-processus', 'Opération élémentaire'],
      },
      {
        tableNumber: 3,
        name: 'Tableau 3 · Identification des vulnérabilités',
        purpose: 'Recense les facteurs de risque opérationnels sur chaque processus.',
        columns: ['Processus', 'Question d’identification', 'Facteur de risque', 'Source'],
      },
      {
        tableNumber: 4,
        name: 'Tableau 4 · Cotation Probabilité × Impact & Maîtrise',
        purpose: 'Évalue le dispositif de maîtrise et calcule la criticité brute et résiduelle.',
        columns: ['Risque', 'Probabilité', 'Impact', 'Criticité brute', 'Maîtrise', 'Risque net'],
      },
      {
        tableNumber: 5,
        name: 'Tableau 5 · Carte thermique (Heatmap) des risques',
        purpose: 'Classe les risques par niveau critique afin de prioriser les contrôles.',
        columns: ['Niveau', 'Seuil score', 'Nb risques', 'Orientation contrôle'],
      },
      {
        tableNumber: 6,
        name: 'Tableau 6 · Plan d’action & Programme de travail généré',
        purpose: 'Assigne les mesures de couverture et prépare le programme de travail associé.',
        columns: ['Risque résiduel', 'Action de couverture', 'Responsable', 'Échéance', 'Contrôle associé'],
      },
    ],
  },
  {
    id: 'sw-econtrole-matrice',
    category: 'logiciels',
    kind: 'mission_step',
    kindLabel: 'E-contrôle · 5 tableaux',
    hierarchyLevel: 'element',
    parentComponentId: 'exec-chat-feed',
    title: 'E-contrôle · Surveillance permanente N1 & N2 (5 tableaux)',
    breadcrumb: '03 · Atelier pratique · E-contrôle',
    pageId: 'execution',
    targetSelector: '[data-demo-id="exec-chat-feed"]',
    groupId: 'grp-pages-execution',
    groupTitle: '03 · Atelier pratique',
    softwareName: 'E-contrôle',
    nom: 'Logiciel E-surveillance permanente (E-contrôle) — Contrôles niveaux 1 & 2',
    description:
      'Outil dédié aux missions de surveillance permanente (contrôles niveaux 1 & 2) et d’évaluation thématique du contrôle interne, doté d’une base de 1 200 contrôles répartis par cycles, objectifs et risques (version standard ou personnalisée).',
    pourquoi:
      'Permet d’exécuter facilement et rapidement les contrôles permanents récurrents, d’importer vos programmes existants, de suivre les indicateurs de performance et d’automatiser les rapports Word ou PDF.',
    fonctionnement:
      'Choisissez une étape dans « E-contrôle » via le bouton Démarrer : l’assistant génère la matrice de surveillance permanente, les tests périodiques, les rapports automatisés et le tableau de suivi des recommandations.',
    correlations: [
      { id: 'sw-ecarto-risques', label: 'E-cartographie' },
      { id: 'wf-database-router', label: 'Option « Mode Database »' },
    ],
    missionTables: [
      {
        tableNumber: 1,
        name: 'Tableau 1 · Cadrage de la surveillance permanente (N1 & N2)',
        purpose: 'Définit les processus surveillés, les acteurs de 1er et 2e niveaux et la fréquence.',
        columns: ['Processus', 'Niveau contrôle (1/2)', 'Périodicité', 'Référentiel'],
      },
      {
        tableNumber: 2,
        name: 'Tableau 2 · Risques clés couverts (base de 1 200 contrôles)',
        purpose: 'Associe chaque cycle et objectif de contrôle aux risques ciblés.',
        columns: ['Code risque', 'Description risque', 'Impact potentiel', 'Criticité'],
      },
      {
        tableNumber: 3,
        name: 'Tableau 3 · Matrice de surveillance permanente',
        purpose: 'Détaille les contrôles périodiques, modes opératoires, preuves et seuils d’alerte.',
        columns: ['Contrôle clé', 'Fréquence', 'Mode opératoire', 'Preuve', 'Indicateur / Seuil'],
      },
      {
        tableNumber: 4,
        name: 'Tableau 4 · Résultats des tests & Constats d’anomalies',
        purpose: 'Enregistre les vérifications effectuées et automatise la rédaction des constats.',
        columns: ['Période', 'Échantillon', 'Résultat', 'Anomalie détectée'],
      },
      {
        tableNumber: 5,
        name: 'Tableau 5 · Suivi des recommandations & Tableau de bord',
        purpose: 'Suit les plans de remédiation et les indicateurs de performance par mission et contrôleur.',
        columns: ['Action', 'Responsable', 'Échéance', 'Statut validation'],
      },
    ],
  },
  {
    id: 'sw-ecia-cours',
    category: 'logiciels',
    kind: 'mission_step',
    kindLabel: 'E-CIA EXAM · Cours',
    hierarchyLevel: 'element',
    parentComponentId: 'exec-chat-feed',
    title: 'E-CIA EXAM · Cours synthétisés en français (Parties 1, 2 & 3)',
    breadcrumb: '03 · Atelier pratique · E-CIA EXAM · Cours',
    pageId: 'execution',
    targetSelector: '[data-demo-id="exec-chat-feed"]',
    groupId: 'grp-pages-execution',
    groupTitle: '03 · Atelier pratique',
    softwareName: 'E-CIA EXAM',
    nom: 'Logiciel E-CIA EXAM — Cours synthétisés en français (Parties 1, 2 et 3)',
    description:
      'Module de préparation à la certification internationale CIA (Certified Internal Auditor) proposant des cours synthétisés en français pour chacune des parties 1, 2 et 3 de l’examen.',
    pourquoi:
      'Permet aux auditeurs de préparer facilement et rapidement l’examen CIA grâce à des fiches structurées orientées examen et d’augmenter leurs chances de réussite dès le premier essai.',
    fonctionnement:
      'Dans le menu « Démarrer », sélectionnez « E-CIA exam part 1 », « part 2 » ou « part 3 », choisissez un objectif puis « Cours » : des panneaux dépliables clairs s’ouvrent dans le chat.',
    correlations: [
      { id: 'sw-ecia-qcm', label: 'E-CIA EXAM · Simulateur QCM (1 000 questions)' },
      { id: 'special-menu-demarrer', label: 'Bouton « Démarrer »' },
      { id: 'exec-chat-feed', label: 'Simulation du chat E-Audit' },
    ],
    extraSections: [
      {
        id: 'ecia-cours-rubriques',
        title: 'Contenu des fiches de cours en français',
        content: 'Chaque chapitre CIA est structuré pour une mémorisation rapide :',
        bullets: [
          'Définitions essentielles et cadre des normes internationales IIA',
          'Rôles des acteurs clés (Conseil, Direction générale, Audit interne)',
          'Points essentiels à retenir et erreurs fréquentes à éviter le jour J',
          'Astuces pratiques pour répondre aux questions pièges de l’examen',
        ],
      },
    ],
  },
  {
    id: 'sw-ecia-qcm',
    category: 'logiciels',
    kind: 'mission_step',
    kindLabel: 'E-CIA EXAM · QCM',
    hierarchyLevel: 'element',
    parentComponentId: 'exec-chat-feed',
    title: 'E-CIA EXAM · Simulateur QCM (1 000 questions/partie)',
    breadcrumb: '03 · Atelier pratique · E-CIA EXAM · Simulateur QCM',
    pageId: 'execution',
    targetSelector: '[data-demo-id="exec-chat-feed"]',
    groupId: 'grp-pages-execution',
    groupTitle: '03 · Atelier pratique',
    softwareName: 'E-CIA EXAM',
    nom: 'Logiciel E-CIA EXAM — Simulateur pratique de 1 000 questions-réponses par partie',
    description:
      'Simulateur d’entraînement officiel à l’examen CIA intégrant une banque de 1 000 questions-réponses pour chacune des parties 1, 2 et 3.',
    pourquoi:
      'Vous met en conditions réelles d’examen, explique immédiatement pourquoi une réponse est juste ou fausse et vous prépare à réussir l’examen CIA au premier essai.',
    fonctionnement:
      'Depuis le bouton « Démarrer », sélectionnez une partie CIA, un objectif et « Question Qcm » : cliquez sur votre choix (A, B, C ou D) pour afficher instantanément la correction commentée et votre score.',
    correlations: [
      { id: 'sw-ecia-cours', label: 'E-CIA EXAM · Cours en français' },
      { id: 'special-menu-demarrer', label: 'Bouton « Démarrer »' },
      { id: 'exec-chat-feed', label: 'Simulation du chat E-Audit' },
    ],
    extraSections: [
      {
        id: 'ecia-qcm-features',
        title: 'Atouts du simulateur d’examen CIA',
        content: 'Conçu pour une préparation efficace des professionnels :',
        bullets: [
          '1 000 questions-réponses pour la Partie 1, 1 000 pour la Partie 2 et 1 000 pour la Partie 3',
          'Correction immédiate et justification méthodologique détaillée',
          'Suivi instantané du taux de réussite par thème du programme',
        ],
      },
    ],
  },
  {
    id: 'sw-erevision-cycles',
    category: 'logiciels',
    kind: 'mission_step',
    kindLabel: 'E-audit Revision · 8 tableaux',
    hierarchyLevel: 'element',
    parentComponentId: 'exec-chat-feed',
    title: 'E-audit Revision · Révision des comptes & CAC (8 tableaux)',
    breadcrumb: '03 · Atelier pratique · E-audit Revision',
    pageId: 'execution',
    targetSelector: '[data-demo-id="exec-chat-feed"]',
    groupId: 'grp-pages-execution',
    groupTitle: '03 · Atelier pratique',
    softwareName: 'E-audit Revision',
    nom: 'Logiciel E-audit Revision (E-revision) — Révision des comptes & Audit comptable',
    description:
      'Logiciel d’audit comptable et de révision légale couvrant 25 cycles comptables et 3 secteurs : 123 feuilles de test (480 contrôles) tous secteurs, 64 feuilles banque (260 contrôles) et 66 feuilles assurance (226 contrôles), avec dossier permanent, dossier de mission, revue manager en temps réel et export Word/PDF modifiable.',
    pourquoi:
      'Permet aux financiers d’identifier et de corriger les anomalies avant le passage du commissaire aux comptes, et dote les cabinets CAC d’une méthodologie de niveau « Big Four » réduisant fortement les délais de révision et de formation des juniors.',
    fonctionnement:
      'Importez vos balances pour générer les feuilles maîtresses (lead), utilisez les feuilles de test préétablies sur chaque cycle (Trésorerie, Ventes, Stocks, Clients, Immobilisations…), évaluez le contrôle interne comptable et produisez automatiquement conclusions, suivi des recommandations et rapports Word/PDF.',
    correlations: [
      { id: 'special-menu-demarrer', label: 'Bouton « Démarrer »' },
      { id: 'special-menu-contextuel-sous-menus', label: 'Sous-menus « Menu Table »' },
      { id: 'wf-router-cases', label: 'Exécution automatisée des commandes' },
    ],
    extraSections: [
      {
        id: 'erevision-couverture',
        title: 'Couverture sectorielle et bénéfices cabinet',
        content: 'Une bibliothèque prête à l’emploi conforme aux pratiques des grands cabinets :',
        bullets: [
          'Tous secteurs (industrie & services) : 123 feuilles de test prêtes à l’emploi et 480 contrôles',
          'Secteur bancaire : 64 feuilles de test spécifiques et 260 contrôles (crédit, interbancaire, engagements, trésorerie bancaire)',
          'Secteur assurance : 66 feuilles de test spécifiques et 226 contrôles (sinistres, productions, provisions techniques)',
          'Revue manager instantanée en temps réel, dossier permanent + dossier de mission et rapports Word/PDF modifiables',
        ],
      },
    ],
    missionTables: [
      {
        tableNumber: 1,
        name: 'Tableau 1 · Cadrage du dossier & Cycle comptable',
        purpose: 'Identifie le cycle révisé parmi les 25 cycles couverts et le référentiel applicable.',
        columns: ['Étape', 'Cycle / Réf test', 'Normes', 'Méthode'],
      },
      {
        tableNumber: 2,
        name: 'Tableau 2 · Évaluation du contrôle interne comptable (Design)',
        purpose: 'Analyse la séparation des tâches et les dispositifs de contrôle interne comptable.',
        columns: ['Sous-processus', 'Objectif', 'Questionnaire', 'Dispositif client', 'Conclusion'],
      },
      {
        tableNumber: 3,
        name: 'Tableau 3 · Tests de conformité (Implementation)',
        purpose: 'Vérifie l’application réelle des contrôles comptables sur les opérations.',
        columns: ['Objectif contrôle', 'Travaux à effectuer', 'Document test', 'Échantillon', 'Conclusion'],
      },
      {
        tableNumber: 4,
        name: 'Tableau 4 · Feuille maîtresse (Lead Balance N / N-1)',
        purpose: 'Génère automatiquement les soldes comparés N/N-1 et facilite la revue analytique.',
        columns: ['Compte', 'Libellé', 'Solde N-1', 'Solde N', 'Variation', '%'],
      },
      {
        tableNumber: 5,
        name: 'Tableau 5 · Leadsheet & Conformité des règles comptables',
        purpose: 'Vérifie les méthodes d’évaluation et d’imputation applicables à la rubrique.',
        columns: ['Poste', 'Règle applicable', 'Traitement entité', 'Validation'],
      },
      {
        tableNumber: 6,
        name: 'Tableau 6 · Feuille de test du cycle (480 / 260 / 226 contrôles)',
        purpose: 'Fournit les contrôles préétablis adaptés au secteur (général, banque ou assurance).',
        columns: ['Réf test', 'Assertion', 'Procédure de contrôle', 'Pièce justificative', 'Résultat'],
      },
      {
        tableNumber: 7,
        name: 'Tableau 7 · Ajustements comptables & Recommandations',
        purpose: 'Recense les anomalies à corriger avant arrêté des comptes ou certification.',
        columns: ['Compte', 'Anomalie', 'Impact résultat', 'Écriture proposée'],
      },
      {
        tableNumber: 8,
        name: 'Tableau 8 · Synthèse de mission & Suivi automatisé des recos',
        purpose: 'Consolide les conclusions pour la revue manager temps réel et le rapport Word/PDF.',
        columns: ['Cycle', 'Synthèse travaux', 'Risque résiduel', 'Recommandation'],
      },
    ],
  },
  {
    id: 'sw-eauditplan-annuel',
    category: 'logiciels',
    kind: 'mission_step',
    kindLabel: 'E-audit Manager · 4 tableaux',
    hierarchyLevel: 'element',
    parentComponentId: 'exec-chat-feed',
    title: 'E-audit Manager (E-audit plan) · Plan annuel d’audit (4 tableaux)',
    breadcrumb: '03 · Atelier pratique · E-audit Manager',
    pageId: 'execution',
    targetSelector: '[data-demo-id="exec-chat-feed"]',
    groupId: 'grp-pages-execution',
    groupTitle: '03 · Atelier pratique',
    softwareName: 'E-audit Manager',
    nom: 'Logiciel E-audit Manager (E-audit plan) — Plan annuel d’audit en 1 minute',
    description:
      'Solution d’élaboration automatique du plan annuel d’audit interne à partir de la cartographie des risques en 1 minute au lieu d’un à deux mois, conformément aux normes d’audit (norme 2010 et MPA 2010-1).',
    pourquoi:
      'Transforme une activité stratégique complexe prenant souvent plusieurs semaines en un processus rapide, objectif et justifié, générant directement le référentiel d’audit et les programmes de travail sur les zones les plus critiques.',
    fonctionnement:
      'Importez votre cartographie Excel (ou utilisez E-cartographie) : le logiciel réalise la cotation, la priorisation, la hiérarchisation par risques critiques et formule automatiquement le plan annuel d’audit complet.',
    correlations: [
      { id: 'sw-ecarto-risques', label: 'E-cartographie (Cartographie des risques)' },
      { id: 'wf-router-cases', label: 'Exécution automatisée des commandes' },
      { id: 'sw-eauditpro-prep', label: 'E-audit pro · Préparation' },
    ],
    missionTables: [
      {
        tableNumber: 1,
        name: 'Tableau 1 · Univers d’audit & Importation cartographie Excel',
        purpose: 'Rassemble les domaines auditables et leurs niveaux de risque issus de la cartographie.',
        columns: ['Domaine / Entité', 'Processus', 'Dernier audit', 'Criticité globale'],
      },
      {
        tableNumber: 2,
        name: 'Tableau 2 · Cotation & Hiérarchisation des risques critiques',
        purpose: 'Établit un classement objectif et justifié conforme aux normes 2010 / MPA 2010-1.',
        columns: ['Entité', 'Risque inhérent', 'Maîtrise', 'Score pondéré', 'Rang'],
      },
      {
        tableNumber: 3,
        name: 'Tableau 3 · Priorisation & Arbitrage des missions',
        purpose: 'Sélectionne les missions prioritaires là où les anomalies sont les plus probables.',
        columns: ['Mission proposée', 'Priorité', 'Budget jours/homme', 'Décision Comité'],
      },
      {
        tableNumber: 4,
        name: 'Tableau 4 · Plan annuel d’audit interne & Référentiel généré',
        purpose: 'Planifie les missions par trimestre et prépare les programmes de travail associés.',
        columns: ['Mission', 'Trimestre', 'Responsable', 'Équipe', 'Livrable attendu'],
      },
    ],
  },

  // --- Page 03 · Composant principal 3 : Zone de saisie du chat ---
  {
    id: 'special-zone-saisie',
    category: 'special',
    kind: 'component',
    kindLabel: 'Composant principal',
    hierarchyLevel: 'component',
    title: 'Zone de saisie du chat',
    breadcrumb: '03 · Atelier pratique · Zone de saisie',
    pageId: 'execution',
    targetSelector: '[data-demo-id="exec-input-zone"]',
    groupId: 'grp-pages-execution',
    groupTitle: '03 · Atelier pratique',
    nom: 'Zone de saisie des commandes & Boutons « Démarrer » / « Envoyer »',
    description:
      'Barre de dialogue située en bas de l’Atelier pratique. Elle combine le champ de texte libre, le menu catalogue « Démarrer », le routage base de travail et le bouton « Envoyer ».',
    pourquoi:
      'Offre la simplicité d’un chatbot conversationnel (comme ChatGPT ou Claude) tout en garantissant la rigueur des commandes d’audit et de révision.',
    fonctionnement:
      'Collez une commande depuis le panneau de gauche, composez-la automatiquement via « Démarrer » ou écrivez directement votre demande puis appuyez sur Entrée (ou cliquez sur « Envoyer »).',
    correlations: [
      { id: 'special-menu-demarrer', label: 'Bouton « Démarrer » (10 logiciels)' },
      { id: 'wf-database-router', label: 'Option « Mode Database »' },
      { id: 'exec-send-btn', label: 'Bouton « Envoyer »' },
    ],
  },
  {
    id: 'special-menu-demarrer',
    category: 'special',
    kind: 'special',
    kindLabel: 'Outil clé',
    hierarchyLevel: 'element',
    parentComponentId: 'special-zone-saisie',
    title: 'Bouton « Démarrer » (Catalogue des 10 logiciels)',
    breadcrumb: '03 · Atelier pratique · Zone de saisie · Bouton « Démarrer »',
    pageId: 'execution',
    targetSelector: '[data-demo-id="exec-demarrer-btn"]',
    groupId: 'grp-pages-execution',
    groupTitle: '03 · Atelier pratique',
    nom: 'Menu « Démarrer » — Accès guidé aux 10 logiciels E-audit',
    description:
      'Menu déroulant hiérarchique ouvrant l’ensemble de la suite E-audit : E-audit pro, E-revision, E-audit plan, E-cartographie, E-contrôle, E-Data analyst, E-CIA exam part 1 à 3 et E-Syscohada révisé.',
    pourquoi:
      'Vous n’avez aucune commande à apprendre par cœur : en 3 clics, vous choisissez votre logiciel, votre phase ou cycle comptable et le mode souhaité.',
    fonctionnement:
      'Cliquez sur « Démarrer », parcourez le logiciel et l’étape voulue, puis sélectionnez un mode (Normal, Avancé, Mode Document, Mode Database, Méthodologie ou Guide) pour insérer la commande prête à l’envoi.',
    correlations: [
      { id: 'special-zone-saisie', label: 'Zone de saisie du chat' },
      { id: 'wf-database-router', label: 'Option « Mode Database »' },
      { id: 'sw-eauditpro-prep', label: 'E-audit pro' },
    ],
    extraSections: [
      {
        id: 'demarrer-modes',
        title: 'Les modes proposés pour chaque étape',
        content: 'Selon votre besoin, le sous-menu propose plusieurs options :',
        bullets: [
          'Mode Normal / Démo : lance directement la production des tableaux standards',
          'Mode Avancé : permet de préciser un modèle de colonnes ou une directive particulière',
          'Mode Document : exploite vos propres documents sources (procédures, balances, PV)',
          'Mode Database : lit et enregistre les résultats dans votre base de mission partagée',
          'Méthodo & Guide : affiche les explications pédagogiques et exemples prêts à l’emploi',
        ],
      },
    ],
  },
  {
    id: 'wf-database-router',
    category: 'workflow',
    kind: 'workflow',
    kindLabel: 'Automatisation',
    hierarchyLevel: 'element',
    parentComponentId: 'special-zone-saisie',
    title: 'Option « Mode Database » (Base de mission)',
    breadcrumb: '03 · Atelier pratique · Zone de saisie · Mode Database',
    pageId: 'execution',
    targetSelector: '[data-demo-id="exec-demarrer-btn"]',
    groupId: 'grp-pages-execution',
    groupTitle: '03 · Atelier pratique',
    nom: 'Mode Database — Continuité entre les étapes d’une mission',
    description:
      'Option intégrée au menu « Démarrer » permettant de connecter les commandes exécutées dans le chat à votre espace de travail persistant.',
    pourquoi:
      'Assure la continuité entre toutes les étapes d’un dossier (par exemple de la cartographie des risques jusqu’au programme de travail, puis aux FRAP et au suivi des recommandations).',
    fonctionnement:
      'Dans le menu « Démarrer », sélectionnez « Mode Database » sur l’étape souhaitée (E-audit pro, E-cartographie, E-contrôle) avant d’envoyer votre commande.',
    correlations: [
      { id: 'special-menu-demarrer', label: 'Bouton « Démarrer »' },
      { id: 'wf-router-cases', label: 'Moteur d’exécution des commandes' },
      { id: 'exec-send-btn', label: 'Bouton « Envoyer »' },
    ],
    extraSections: [
      {
        id: 'wf-db-cat-nature',
        title: 'Travaux compatibles avec le Mode Database',
        content: 'Idéal pour les missions menées en continu :',
        bullets: [
          'Missions d’audit interne complètes (E-audit pro)',
          'Construction et mise à jour du plan annuel (E-audit Manager)',
          'Suivi des recommandations et surveillance permanente (E-contrôle)',
          'Cartographie et mise à jour des risques critiques (E-cartographie)',
        ],
      },
    ],
  },
  {
    id: 'exec-send-btn',
    category: 'pages',
    kind: 'button',
    kindLabel: 'Bouton',
    hierarchyLevel: 'element',
    parentComponentId: 'special-zone-saisie',
    title: 'Bouton « Envoyer »',
    breadcrumb: '03 · Atelier pratique · Zone de saisie · Bouton « Envoyer »',
    pageId: 'execution',
    targetSelector: '[data-demo-id="exec-send-btn"]',
    groupId: 'grp-pages-execution',
    groupTitle: '03 · Atelier pratique',
    nom: 'Bouton d’envoi « Envoyer »',
    description:
      'Bouton bordeaux situé en bas à droite de la zone de saisie qui lance l’exécution de votre commande auprès de l’assistant E-audit.',
    pourquoi:
      'Déclenche la génération immédiate de vos tableaux, synthèses, fiches de cours ou QCM dans la fenêtre centrale.',
    fonctionnement:
      'Dès qu’une commande est saisie ou sélectionnée via « Démarrer », le bouton devient actif : cliquez dessus (ou appuyez sur Entrée) pour lancer le traitement.',
    correlations: [
      { id: 'special-zone-saisie', label: 'Zone de saisie du chat' },
      { id: 'wf-router-cases', label: 'Moteur d’exécution des commandes' },
      { id: 'exec-chat-feed', label: 'Simulation du chat E-Audit' },
    ],
  },

  // =========================================================================
  // PAGE 04 · WORKFLOW N8N & EXPORT
  // =========================================================================
  {
    id: 'page-n8n',
    category: 'pages',
    kind: 'page',
    kindLabel: 'Page principale',
    hierarchyLevel: 'page',
    title: 'Workflow n8n & Export',
    breadcrumb: '04 · Workflow n8n & Export',
    pageId: 'n8n',
    targetSelector: '[data-demo-id="page-n8n"]',
    groupId: 'grp-pages-n8n',
    groupTitle: '04 · Workflow n8n & Export',
    nom: 'Page « Workflow n8n & Export » — Raccordement Google Sheets, Drive & Export autonome',
    description:
      'Espace dédié aux responsables ou administrateurs souhaitant relier les sessions d’onboarding à un classeur Google Sheets et un dossier Google Drive, tester la liaison et exporter une version HTML autonome.',
    pourquoi:
      'Garantit la sauvegarde centralisée de chaque session client et permet de partager l’outil d’onboarding en un simple fichier prêt à ouvrir.',
    fonctionnement:
      'Configurez votre adresse de connexion en haut, vérifiez-la avec « Tester le Webhook », puis copiez ou téléchargez vos fichiers d’export dans les onglets ci-dessous.',
    correlations: [
      { id: 'n8n-webhook-config', label: 'Panneau « Intégration n8n & Google Sheets / Drive »' },
      { id: 'n8n-artifacts-tabs', label: 'Onglets d’export (.json / .html / Architecture)' },
    ],
  },

  // --- Page 04 · Composant principal 1 : Intégration n8n & Google Sheets / Drive ---
  {
    id: 'n8n-webhook-config',
    category: 'pages',
    kind: 'component',
    kindLabel: 'Composant principal',
    hierarchyLevel: 'component',
    title: 'Panneau « Intégration n8n & Google Sheets / Drive »',
    breadcrumb: '04 · Workflow n8n & Export · Configuration',
    pageId: 'n8n',
    targetSelector: '[data-demo-id="n8n-webhook-config"]',
    groupId: 'grp-pages-n8n',
    groupTitle: '04 · Workflow n8n & Export',
    nom: 'Paramétrage de l’automatisation et du stockage Google',
    description:
      'Regroupe les champs d’adresse serveur, le choix d’environnement (Production ou Test), les identifiants Google Sheet / Google Drive et le bouton de vérification « Tester le Webhook ».',
    pourquoi:
      'Permet de raccorder l’assistant à votre propre espace Google Workspace (feuille de suivi et dossier Drive du cabinet) en quelques clics.',
    fonctionnement:
      'Renseignez ou ajustez vos coordonnées de connexion : elles sont automatiquement appliquées à toutes les sessions et aux exports téléchargés.',
    correlations: [
      { id: 'n8n-env-fields', label: 'Champs de connexion & Cibles Google' },
      { id: 'n8n-test-btn', label: 'Bouton « Tester le Webhook »' },
    ],
  },
  {
    id: 'n8n-env-fields',
    category: 'pages',
    kind: 'subcomponent',
    kindLabel: 'Champs de réglage',
    hierarchyLevel: 'element',
    parentComponentId: 'n8n-webhook-config',
    title: 'Champs Serveur, « Prod / Test », Google Sheet & Drive',
    breadcrumb: '04 · Workflow n8n & Export · Configuration · Champs',
    pageId: 'n8n',
    targetSelector: '[data-demo-id="n8n-env-fields"]',
    groupId: 'grp-pages-n8n',
    groupTitle: '04 · Workflow n8n & Export',
    nom: 'Coordonnées du serveur d’automatisation et du stockage Google',
    description:
      'Champs permettant de définir l’adresse de votre serveur n8n, le mode Prod ou Test, le lien direct vers votre Google Sheet, le nom de l’onglet et le dossier Google Drive de destination.',
    pourquoi:
      'Permet à chaque cabinet ou entreprise de diriger les comptes rendus d’onboarding vers sa propre feuille de suivi et son propre espace Drive sécurisé.',
    fonctionnement:
      'Saisissez les informations de votre espace : un lien « Ouvrir la feuille » vous permet d’accéder directement à votre tableau Google Sheets.',
    correlations: [
      { id: 'n8n-webhook-config', label: 'Panneau « Intégration n8n & Google Sheets / Drive »' },
      { id: 'n8n-test-btn', label: 'Bouton « Tester le Webhook »' },
    ],
  },
  {
    id: 'n8n-test-btn',
    category: 'pages',
    kind: 'button',
    kindLabel: 'Bouton',
    hierarchyLevel: 'element',
    parentComponentId: 'n8n-webhook-config',
    title: 'Bouton « Tester le Webhook »',
    breadcrumb: '04 · Workflow n8n & Export · Configuration · Test',
    pageId: 'n8n',
    targetSelector: '[data-demo-id="n8n-test-btn"]',
    groupId: 'grp-pages-n8n',
    groupTitle: '04 · Workflow n8n & Export',
    nom: 'Bouton de vérification « Tester le Webhook »',
    description:
      'Bouton situé en haut à droite du panneau de configuration permettant de vérifier immédiatement que la liaison avec votre serveur d’automatisation fonctionne.',
    pourquoi:
      'Évite toute mauvaise surprise avant une session client en confirmant en 2 secondes que l’enregistrement vers Google Sheets est opérationnel.',
    fonctionnement:
      'Cliquez sur « Tester le Webhook » : un message vert confirme la bonne connexion, ou indique clairement la vérification à effectuer si le service est en veille.',
    correlations: [
      { id: 'n8n-webhook-config', label: 'Panneau « Intégration n8n & Google Sheets / Drive »' },
      { id: 'wf-n8n-onboarding', label: 'Automatisation Sheets & Drive' },
    ],
  },

  // --- Page 04 · Composant principal 2 : Onglets Workflow / HTML / Architecture ---
  {
    id: 'n8n-artifacts-tabs',
    category: 'pages',
    kind: 'component',
    kindLabel: 'Composant principal',
    hierarchyLevel: 'component',
    title: 'Onglets « Workflow n8n (.json) », « HTML » & « Architecture »',
    breadcrumb: '04 · Workflow n8n & Export · Onglets d’export',
    pageId: 'n8n',
    targetSelector: '[data-demo-id="n8n-artifacts-tabs"]',
    groupId: 'grp-pages-n8n',
    groupTitle: '04 · Workflow n8n & Export',
    nom: 'Espace de consultation et d’export des modèles prêts à l’emploi',
    description:
      'Bloc à 3 onglets donnant accès au scénario d’automatisation prêt à importer, au fichier HTML autonome de l’assistant d’onboarding et au guide détaillé des colonnes Google Sheets.',
    pourquoi:
      'Met à disposition clé en main tout le nécessaire pour déployer ou partager l’expérience d’onboarding auprès de vos équipes ou clients.',
    fonctionnement:
      'Choisissez l’onglet correspondant à votre besoin puis utilisez les boutons « Copier » ou « Télécharger » en haut à droite.',
    correlations: [
      { id: 'wf-n8n-onboarding', label: 'Automatisation des sessions Sheets & Drive' },
      { id: 'n8n-export-actions', label: 'Boutons « Copier » & « Télécharger »' },
    ],
  },
  {
    id: 'wf-n8n-onboarding',
    category: 'workflow',
    kind: 'workflow',
    kindLabel: 'Automatisation',
    hierarchyLevel: 'element',
    parentComponentId: 'n8n-artifacts-tabs',
    title: 'Automatisation des sessions vers Google Sheets & Drive',
    breadcrumb: '04 · Workflow n8n & Export · Automatisation',
    pageId: 'n8n',
    targetSelector: '[data-demo-id="n8n-artifacts-tabs"]',
    groupId: 'grp-pages-n8n',
    groupTitle: '04 · Workflow n8n & Export',
    nom: 'Enregistrement continu de l’onboarding (Démarrage, Étapes & Archivage Drive)',
    description:
      'Flux automatisé complet qui crée une ligne dédiée dans votre Google Sheet dès le démarrage, enregistre chaque réponse étape par étape, modélise les commandes finales et archive le dossier complet dans Google Drive.',
    pourquoi:
      'Assure un suivi fiable de tous les clients accompagnés sans aucune saisie manuelle de compte rendu.',
    fonctionnement:
      'Trois actions s’enchaînent automatiquement en arrière-plan : création de la fiche client au clic sur « Commencer », mise à jour à chaque réponse, puis génération des commandes et dépôt du dossier sur Drive.',
    correlations: [
      { id: 'n8n-artifacts-tabs', label: 'Onglets d’export' },
      { id: 'wf-router-cases', label: 'Moteur d’exécution des commandes' },
      { id: 'wf-database-router', label: 'Option « Mode Database »' },
    ],
    extraSections: [
      {
        id: 'wf-onboarding-cat-nature',
        title: 'Ce qui est archivé automatiquement',
        content: 'À chaque session client complétée, vous retrouvez :',
        bullets: [
          'Une ligne complète dans l’onglet « scenario_n8n » (colonnes A à J : client, session, réponses aux 7 étapes)',
          'La chaîne de commandes personnalisée adaptée aux besoins du client',
          'Un fichier récapitulatif sauvegardé dans votre dossier Google Drive',
        ],
      },
    ],
  },
  {
    id: 'n8n-export-actions',
    category: 'pages',
    kind: 'button',
    kindLabel: 'Boutons d’export',
    hierarchyLevel: 'element',
    parentComponentId: 'n8n-artifacts-tabs',
    title: 'Boutons « Copier » & « Télécharger (.json / .html) »',
    breadcrumb: '04 · Workflow n8n & Export · Boutons « Copier / Télécharger »',
    pageId: 'n8n',
    targetSelector: '[data-demo-id="n8n-export-actions"]',
    groupId: 'grp-pages-n8n',
    groupTitle: '04 · Workflow n8n & Export',
    nom: 'Actions rapides d’exportation',
    description:
      'Boutons situés en haut à droite des onglets d’export pour copier le contenu ou télécharger directement le fichier prêt à l’emploi sur votre ordinateur.',
    pourquoi:
      'Permet d’obtenir en un clic un modèle prêt à importer ou une page autonome à envoyer par e-mail à un client.',
    fonctionnement:
      'Selon l’onglet ouvert, « Télécharger » génère soit le fichier d’automatisation (.json), soit l’assistant autonome (.html) configuré avec vos propres paramètres.',
    correlations: [
      { id: 'n8n-artifacts-tabs', label: 'Onglets d’export' },
      { id: 'wf-n8n-onboarding', label: 'Automatisation Sheets & Drive' },
    ],
  },

  // =========================================================================
  // PAGE 05 · PARAMÈTRES
  // =========================================================================
  {
    id: 'page-settings',
    category: 'pages',
    kind: 'page',
    kindLabel: 'Page principale',
    hierarchyLevel: 'page',
    title: 'Paramètres',
    breadcrumb: '05 · Paramètres',
    pageId: 'settings',
    targetSelector: '[data-demo-id="page-settings"]',
    groupId: 'grp-pages-settings',
    groupTitle: '05 · Paramètres',
    nom: 'Page « Paramètres & suivi de mission »',
    description:
      'Tableau de bord de vos préférences personnelles : choix parmi les 10 thèmes visuels, synthèse en direct du contexte de votre mission, journal de synchronisation et gestion de la mémoire.',
    pourquoi:
      'Regroupe vos réglages et informations de suivi dans un espace clair afin de préserver la sobriété de l’assistant pendant votre travail.',
    fonctionnement:
      'Personnalisez votre thème en haut de la page et consultez ou ajustez à tout moment les 3 cartes de suivi situées dessous.',
    correlations: [
      { id: 'settings-themes-grid', label: 'Bloc « Thèmes d’interface E-audit »' },
      { id: 'settings-mission-context', label: 'Suivi de mission, Sync & Mémoire' },
    ],
  },

  // --- Page 05 · Composant principal 1 : Thèmes d'interface E-audit ---
  {
    id: 'settings-themes-grid',
    category: 'pages',
    kind: 'component',
    kindLabel: 'Composant principal',
    hierarchyLevel: 'component',
    title: 'Bloc « Thèmes d’interface E-audit » (10 thèmes)',
    breadcrumb: '05 · Paramètres · Thèmes d’interface',
    pageId: 'settings',
    targetSelector: '[data-demo-id="settings-themes-grid"]',
    groupId: 'grp-pages-settings',
    groupTitle: '05 · Paramètres',
    nom: 'Palette des 10 thèmes visuels E-audit',
    description:
      'Grille présentant les 10 ambiances disponibles : Bordeaux, Clair, Claire, Gris clair, Gris moyen, Marron, Gris foncé, Noir, Noir foncé et Sombre.',
    pourquoi:
      'Permet de choisir le thème le plus agréable pour vos yeux ou le plus fidèle à l’identité visuelle de votre cabinet lors des présentations.',
    fonctionnement:
      'Cliquez sur n’importe quelle pastille : toute la plateforme adopte immédiatement cette palette et la mémorise pour vos prochaines visites.',
    correlations: [
      { id: 'theme-picker', label: 'Bouton « Thèmes » (En-tête)' },
      { id: 'settings-mission-context', label: 'Suivi de mission, Sync & Mémoire' },
    ],
  },

  // --- Page 05 · Composant principal 2 : Contexte de mission, Sync & Mémoire ---
  {
    id: 'settings-mission-context',
    category: 'pages',
    kind: 'component',
    kindLabel: 'Composant principal',
    hierarchyLevel: 'component',
    title: 'Suivi « Contexte de mission », « Sync n8n » & « Mémoire »',
    breadcrumb: '05 · Paramètres · Suivi & Mémoire',
    pageId: 'settings',
    targetSelector: '[data-demo-id="settings-mission-context"]',
    groupId: 'grp-pages-settings',
    groupTitle: '05 · Paramètres',
    nom: 'Panneau à 3 cartes : Contexte, Synchronisation et Mémoire',
    description:
      'Réunit côte à côte le récapitulatif de votre mission en cours, l’état de synchronisation avec Google Sheets / Drive et vos préférences de mémoire automatique.',
    pourquoi:
      'Offre une vue transparente sur ce que l’assistant a retenu pour votre mission et évite aux auditeurs réguliers de ressaisir leur fonction ou secteur.',
    fonctionnement:
      'Chaque carte se met à jour en direct pendant votre parcours et vous permet d’éditer une étape, de contrôler les enregistrements ou d’effacer votre profil.',
    correlations: [
      { id: 'settings-context-card', label: 'Carte « Contexte de mission »' },
      { id: 'settings-sync-card', label: 'Carte « Synchronisation n8n »' },
      { id: 'settings-memory-card', label: 'Carte « Mémoire utilisateur »' },
    ],
  },
  {
    id: 'settings-context-card',
    category: 'pages',
    kind: 'subcomponent',
    kindLabel: 'Carte de suivi',
    hierarchyLevel: 'element',
    parentComponentId: 'settings-mission-context',
    title: 'Carte « Contexte de mission »',
    breadcrumb: '05 · Paramètres · Suivi · Contexte de mission',
    pageId: 'settings',
    targetSelector: '[data-demo-id="settings-context-card"]',
    groupId: 'grp-pages-settings',
    groupTitle: '05 · Paramètres',
    nom: 'Carte « Contexte de mission » (les 7 scènes)',
    description:
      'Affiche vos choix déjà renseignés : Fonction, Secteur, Points de friction, Étapes ciblées, Processus, Documents sources et Mode Démo.',
    pourquoi:
      'Vous permet de vérifier en un clin d’œil l’ensemble du cadrage de votre mission et de corriger directement une information déjà saisie.',
    fonctionnement:
      'Cliquez sur « Éditer » à droite d’un élément déjà rempli pour revenir immédiatement sur la question correspondante dans le Parcours Onboarding.',
    correlations: [
      { id: 'settings-mission-context', label: 'Suivi & Mémoire' },
      { id: 'page-onboarding', label: 'Page « Parcours Onboarding »' },
    ],
  },
  {
    id: 'settings-sync-card',
    category: 'pages',
    kind: 'subcomponent',
    kindLabel: 'Carte de suivi',
    hierarchyLevel: 'element',
    parentComponentId: 'settings-mission-context',
    title: 'Carte « Synchronisation n8n »',
    breadcrumb: '05 · Paramètres · Suivi · Synchronisation n8n',
    pageId: 'settings',
    targetSelector: '[data-demo-id="settings-sync-card"]',
    groupId: 'grp-pages-settings',
    groupTitle: '05 · Paramètres',
    nom: 'Carte « Synchronisation n8n » — Suivi des enregistrements',
    description:
      'Indique le serveur connecté, le lien direct vers la feuille Google Sheet associée, le numéro de session et l’historique horodaté des sauvegardes effectuées.',
    pourquoi:
      'Vous confirme à tout moment que vos réponses de mission ont bien été enregistrées dans votre tableau de suivi.',
    fonctionnement:
      'Chaque étape validée ajoute une ligne horodatée de confirmation. Un clic sur « Configurer » ouvre la page Workflow n8n & Export.',
    correlations: [
      { id: 'settings-mission-context', label: 'Suivi & Mémoire' },
      { id: 'page-n8n', label: 'Page « Workflow n8n & Export »' },
    ],
  },
  {
    id: 'settings-memory-card',
    category: 'pages',
    kind: 'subcomponent',
    kindLabel: 'Carte de suivi',
    hierarchyLevel: 'element',
    parentComponentId: 'settings-mission-context',
    title: 'Carte « Mémoire utilisateur »',
    breadcrumb: '05 · Paramètres · Suivi · Mémoire utilisateur',
    pageId: 'settings',
    targetSelector: '[data-demo-id="settings-memory-card"]',
    groupId: 'grp-pages-settings',
    groupTitle: '05 · Paramètres',
    nom: 'Carte « Mémoire utilisateur » — Pré-remplissage intelligent',
    description:
      'Gère les informations récurrentes mémorisées sur votre navigateur (comme votre fonction ou votre secteur d’activité) afin de vous faire gagner du temps aux lancements suivants.',
    pourquoi:
      'Évite aux auditeurs et contrôleurs réguliers de répondre plusieurs fois aux mêmes questions de profil.',
    fonctionnement:
      'Activez ou désactivez l’utilisation automatique de la mémoire, ou cliquez sur l’icône de suppression si vous souhaitez tout effacer pour un nouvel utilisateur.',
    correlations: [
      { id: 'settings-mission-context', label: 'Suivi & Mémoire' },
      { id: 'welcome-btn-start', label: 'Bouton « Commencer »' },
    ],
  },
];
