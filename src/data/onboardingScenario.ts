export type PhaseId =
  | 'profil'
  | 'besoins'
  | 'etude_cas'
  | 'documents'
  | 'commandes'
  | 'execution';

export type QuestionType = 'single' | 'multi' | 'text';

export interface QuestionOption {
  id: string;
  label: string;
  exclusif?: boolean;
}

export interface ScenarioQuestion {
  id: string;
  phase: PhaseId;
  type: QuestionType;
  texte: string;
  autre?: boolean;
  placeholder?: string;
  memoire_cle?: string;
  options?: QuestionOption[];
}

export interface CommandLineTemplate {
  txt: string;
  si?: string;
}

export interface CommandTemplate {
  titre: string;
  lignes: CommandLineTemplate[];
}

export interface OnboardingScenario {
  version: string;
  id: string;
  langue: string;
  phases: Array<{ id: PhaseId; label: string }>;
  accueil: {
    titre: string;
    points: Array<{ titre: string; texte: string }>;
    cta: string;
  };
  libelles: {
    retour: string;
    passer: string;
    continuer: string;
    autre: string;
    autre_placeholder: string;
    multi_indice: string;
    copier: string;
    copie: string;
    recommencer: string;
    resume_intro: string;
    resume_aide: string;
  };
  questions: ScenarioQuestion[];
  commandes: {
    ordre: string[];
    defaut: string[];
    ligne_demo: string;
    templates: Record<string, CommandTemplate>;
  };
  regles_injection: string[];
}

export const ONBOARDING_SCENARIO: OnboardingScenario = {
  version: '1.0',
  id: 'e-audit-onboarding-scenario-1',
  langue: 'fr',
  phases: [
    { id: 'profil', label: 'Profil' },
    { id: 'besoins', label: 'Besoins' },
    { id: 'etude_cas', label: 'Étude de cas' },
    { id: 'documents', label: 'Documents' },
    { id: 'commandes', label: 'Commandes' },
    { id: 'execution', label: 'Exécution' },
  ],
  accueil: {
    titre: 'Un assistant qui automatise vos missions d’audit.',
    points: [
      {
        titre: 'Choisit les bonnes commandes',
        texte:
          'Répondez à quelques questions, E-audit compose les commandes à envoyer dans le chat.',
      },
      {
        titre: 'Enchaîne vos étapes de mission',
        texte:
          'Cartographie, programme de travail, feuille de couverture, FRAP : dans le bon ordre.',
      },
      {
        titre: 'Réutilise vos documents',
        texte:
          'Manuel de procédures, fiches de poste, balance : injectés en contexte.',
      },
      {
        titre: 'Vous gardez le contrôle',
        texte:
          'Vous validez ou revenez en arrière à chaque étape. Mode Démo pour vous entraîner.',
      },
    ],
    cta: 'Commencer',
  },
  libelles: {
    retour: 'Retour',
    passer: 'Pas maintenant',
    continuer: 'Continuer',
    autre: 'Autre',
    autre_placeholder: 'Précisez…',
    multi_indice: 'Plusieurs choix possibles.',
    copier: 'Copier',
    copie: 'Copié',
    recommencer: 'Recommencer',
    resume_intro:
      'Vous êtes {fonction} ({secteur}). Voici la chaîne que je vous propose pour « {processus} » :',
    resume_aide:
      'Copiez chaque commande dans le chat, dans l’ordre. Vous pouvez revenir en arrière pour ajuster.',
  },
  questions: [
    {
      id: 'fonction',
      phase: 'profil',
      type: 'single',
      texte:
        'Parlez-moi de vous pour que je vous aide dès le premier jour. Quelle est votre fonction ?',
      autre: true,
      memoire_cle: 'kyc.fonction',
      options: [
        { id: 'dai', label: 'Directeur de l’audit interne' },
        { id: 'resp', label: 'Responsable audit / contrôle' },
        { id: 'senior', label: 'Auditeur senior' },
        { id: 'junior', label: 'Auditeur junior' },
        { id: 'cac', label: 'Réviseur / CAC' },
      ],
    },
    {
      id: 'secteur',
      phase: 'profil',
      type: 'single',
      texte: 'Dans quel secteur travaillez-vous ?',
      autre: true,
      memoire_cle: 'kyc.secteur',
      options: [
        { id: 'banque', label: 'Banque' },
        { id: 'assurance', label: 'Assurance' },
        { id: 'industrie', label: 'Industrie' },
        { id: 'services', label: 'Services' },
        { id: 'public', label: 'Secteur public' },
      ],
    },
    {
      id: 'pain_points',
      phase: 'besoins',
      type: 'multi',
      texte: 'Qu’aimeriez-vous retirer de votre assiette ?',
      autre: true,
      memoire_cle: 'pain_points',
      options: [
        { id: 'juniors', label: 'Mes juniors ne détectent pas d’anomalies' },
        { id: 'tests', label: 'Mes feuilles de test sont incomplètes' },
        { id: 'revue', label: 'Je perds du temps en revue' },
        { id: 'manuel', label: 'Mon manuel de procédures est obsolète' },
        { id: 'depart', label: 'Je ne sais pas par où commencer' },
      ],
    },
    {
      id: 'etapes',
      phase: 'besoins',
      type: 'multi',
      texte: 'Quelles étapes de mission voulez-vous automatiser ?',
      autre: false,
      options: [
        { id: 'cartographie', label: 'Cartographie des risques' },
        { id: 'programme', label: 'Programme de travail' },
        { id: 'couverture', label: 'Feuille de couverture' },
        { id: 'frap', label: 'FRAP' },
        { id: 'matrice', label: 'Matrice de surveillance permanente' },
      ],
    },
    {
      id: 'processus',
      phase: 'besoins',
      type: 'text',
      texte: 'Sur quel processus ?',
      placeholder: 'Ex. : inventaire de caisse',
      memoire_cle: 'processus_courant',
    },
    {
      id: 'documents',
      phase: 'documents',
      type: 'multi',
      texte: 'De quels documents disposez-vous ?',
      autre: true,
      options: [
        { id: 'manuel', label: 'Manuel de procédures' },
        { id: 'postes', label: 'Fiches de poste' },
        { id: 'carto', label: 'Cartographie des risques' },
        { id: 'balance', label: 'Balance / grand livre' },
        { id: 'aucun', label: 'Aucun pour l’instant', exclusif: true },
      ],
    },
    {
      id: 'demo',
      phase: 'commandes',
      type: 'single',
      texte: 'Souhaitez-vous vous entraîner avec des données fictives ?',
      autre: false,
      options: [
        { id: 'oui', label: 'Oui, mode Démo' },
        { id: 'non', label: 'Non, mode normal' },
      ],
    },
  ],
  commandes: {
    ordre: ['cartographie', 'programme', 'couverture', 'frap', 'matrice'],
    defaut: ['programme'],
    ligne_demo: '[Demo] = Activate',
    templates: {
      cartographie: {
        titre: 'Cartographie des risques',
        lignes: [
          { txt: '[Command] = /Cartographie des risques' },
          { txt: '[Processus] = {processus}' },
          { txt: '[Nb de lignes] = 30' },
        ],
      },
      programme: {
        titre: 'Programme de travail',
        lignes: [
          { txt: '[Command] = Programme de travail' },
          { txt: '[Processus] = {processus}' },
          { txt: '[Source] = {source}', si: 'source' },
          { txt: '[Nb de lignes] = 25' },
        ],
      },
      couverture: {
        titre: 'Feuille de couverture',
        lignes: [
          { txt: '[Command] = Couverture' },
          { txt: '[Processus] = {processus}' },
          { txt: '[CTR X] = 5' },
          { txt: '[Nb de lignes] = 15' },
        ],
      },
      frap: {
        titre: 'FRAP',
        lignes: [
          { txt: '[Command] = /Frap' },
          { txt: '[Processus] = {processus}' },
          { txt: '[Assertion] = validité, formalisation' },
        ],
      },
      matrice: {
        titre: 'Matrice de surveillance permanente',
        lignes: [
          { txt: '[Command] = Etape de mission' },
          { txt: '[Processus] = {processus}' },
          { txt: '[Etape de mission] = Matrice de surveillance permanente' },
          { txt: '[Nb de lignes] = 25' },
        ],
      },
    },
  },
  regles_injection: [
    'Les réponses de chaque scène sont injectées dans la suivante (clé = id de la question).',
    'Si une valeur existe en mémoire (memoire_cle), la question est pré-remplie et sautée.',
    '{processus} provient de la réponse « processus ».',
    '{source} regroupe les libellés de « documents », hors option exclusive « Aucun ».',
    'Si « demo » = oui, ligne_demo est ajoutée à chaque commande.',
    'Si aucune étape n’est cochée, la liste « defaut » est utilisée.',
  ],
};
