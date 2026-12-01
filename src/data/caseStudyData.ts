export type CaseStudySpeakerRole =
  | 'senior'
  | 'dai'
  | 'junior'
  | 'rci'
  | 'dg'
  | 'comite';

export interface CaseStudyLine {
  kind: 'narration' | 'dialogue';
  speaker?: string;
  role?: CaseStudySpeakerRole;
  text: string;
}

export interface CaseStudyScene {
  id: string;
  moment: string;
  lieu: string;
  lines: CaseStudyLine[];
}

export interface CaseStudyData {
  id: string;
  title: string;
  subtitle: string;
  sourceMode: 'static' | 'dynamic';
  scenes: CaseStudyScene[];
}

export const STATIC_CASE_STUDY: CaseStudyData = {
  id: 'afb-plateau-caisses',
  title: 'Étude de cas · Africa Financial Bank (Plateau)',
  subtitle:
    'Pourquoi la note de cadrage et la cartographie des risques sont indispensables avant d’auditer les caisses.',
  sourceMode: 'static',
  scenes: [
    {
      id: 'scene-1',
      moment: 'Lundi, 08h15',
      lieu: '5ème étage du siège Africa Financial Bank, Plateau',
      lines: [
        {
          kind: 'narration',
          text: 'Lundi, 08h15. Au 5ème étage du siège Africa Financial Bank au Plateau, Kouamé Innocent, auditeur senior, aborde le DAI avec ses dossiers sous le bras.',
        },
        {
          kind: 'dialogue',
          speaker: 'Auditeur Senior',
          role: 'senior',
          text: '« Bonjour patron ! On descend à l\'agence du Plateau ce matin. Avez-vous validé la note de cadrage et la cartographie pour cibler nos tests sur les caisses ? »',
        },
        {
          kind: 'narration',
          text: 'Martial confiant balaie la question d\'un geste de la main.',
        },
        {
          kind: 'dialogue',
          speaker: 'DAI',
          role: 'dai',
          text: '« Pas de temps à perdre avec du cadrage théorique, Innocent ! Reprenez le programme général de l\'an dernier et pointez tous les bordereaux un par un du début à la fin. »',
        },
        {
          kind: 'narration',
          text: 'Innocent repart étonné … l\'équipe va devoir tout vérifier à l\'aveugle ?',
        },
      ],
    },
    {
      id: 'scene-2',
      moment: 'Abidjan, 21h00',
      lieu: 'Bureau du DAI',
      lines: [
        {
          kind: 'narration',
          text: 'Abidjan, 21h00. Épuisé après douze heures d\'analyse, Gnahoré Martial, nouveau DAI en période d\'essai, se prend la tête entre les mains.',
        },
        {
          kind: 'dialogue',
          speaker: 'DAI',
          role: 'dai',
          text: '« Rédiger un cadrage sur les caisses ? Trop d\'efforts ! Mes auditeurs vont pointer directement sur le tas sans perdre de temps. »',
        },
        {
          kind: 'dialogue',
          speaker: 'DAI',
          role: 'dai',
          text: '« Modéliser les flux me donne des migraines. Pourquoi s\'encombrer de théorie quand le comité d\'audit exige des résultats immédiats ? »',
        },
        {
          kind: 'narration',
          text: 'Martial ferme son écran d\'un geste sec, ignorant que ce refus de cadrer le travail allait précipiter sa perte.',
        },
      ],
    },
    {
      id: 'scene-3',
      moment: 'Phase terrain',
      lieu: 'Agence du Plateau',
      lines: [
        {
          kind: 'narration',
          text: 'Agence du Plateau. Sans fil conducteur ni cartographie des risques, l\'équipe commence les travaux.',
        },
        {
          kind: 'dialogue',
          speaker: 'Auditeur Senior',
          role: 'senior',
          text: '« Nous sommes fatigués ! Sans note de cadrage, on pointe à la main 500 bordereaux sans savoir où chercher. Nous avons trois semaines de retard et un épuisement total ! »',
        },
        {
          kind: 'dialogue',
          speaker: 'Auditeur Junior',
          role: 'junior',
          text: '« Faute de cadrage, le programme nous impose d\'auditer toute l\'agence sans distinction. C\'est interminable et pénible ! »',
        },
        {
          kind: 'narration',
          text: 'Épuisée par ces contrôles manuels sans fin, l\'équipe passe à côté des anomalies critiques.',
        },
      ],
    },
    {
      id: 'scene-4',
      moment: '+4 semaines après la date butoir',
      lieu: 'Bureau du Directeur Général',
      lines: [
        {
          kind: 'narration',
          text: 'Quatre semaines après la date butoir, le DAI dépose son rapport sur le bureau du DG.',
        },
        {
          kind: 'dialogue',
          speaker: 'DAI',
          role: 'dai',
          text: '« Mission terminée avec succès. Nous avons juste décelé un tampon dateur manquant sur trois bordereaux sans gravité. Le dispositif des caisses est sous contrôle. »',
        },
        {
          kind: 'narration',
          text: 'Persuadé d\'avoir validé sa période d\'essai, le DAI ignore qu\'il vient de livrer une coquille vide après avoir consommé un mois de per diem supplémentaire pour un résultat dérisoire.',
        },
      ],
    },
    {
      id: 'scene-5',
      moment: '+15 jours plus tard',
      lieu: 'Coffre-fort de l’agence',
      lines: [
        {
          kind: 'narration',
          text: 'Quinze jours plus tard, le Responsable du Contrôle Permanent débarque au coffre-fort de l\'agence.',
        },
        {
          kind: 'dialogue',
          speaker: 'Responsable RCI',
          role: 'rci',
          text: '« En croisant les clôtures informatiques et les suspens, je découvre un trou de 48 000 000 FCFA! »',
        },
        {
          kind: 'dialogue',
          speaker: 'Responsable RCI',
          role: 'rci',
          text: '« Le chef de caisse camoufle ce vol depuis six mois par des versements différés fictifs ! Comment l\'audit interne a-t-il pu passer un mois ici sans voir un tel gouffre ? »',
        },
        {
          kind: 'narration',
          text: 'L\'alerte est immédiatement transmise à la Direction Générale.',
        },
      ],
    },
    {
      id: 'scene-6',
      moment: '11h00',
      lieu: 'Direction Générale',
      lines: [
        {
          kind: 'narration',
          text: '11h00. Le Directeur Général convoque le DAI d\'urgence et jette violemment le rapport d\'audit sur la table.',
        },
        {
          kind: 'dialogue',
          speaker: 'DG',
          role: 'dg',
          text: '« Quarante-huit millions envolés sous votre nez ! Vous avez passé un mois entier à compter des agrafes pendant qu\'on pillait nos coffres ? Votre rapport est une honte professionnelle ! »',
        },
        {
          kind: 'dialogue',
          speaker: 'DAI',
          role: 'dai',
          text: '« Monsieur le DG, mes auditeurs ont contrôlé plus de deux mille pièces... »',
        },
        {
          kind: 'dialogue',
          speaker: 'DG',
          role: 'dg',
          text: '« Taisez-vous ! Vous avez coûté une fortune en frais de mission pour ne rien voir. En tant que DAI, vous jouez votre place dans cette banque ! »',
        },
      ],
    },
    {
      id: 'scene-7',
      moment: '15h00',
      lieu: 'Salle du Conseil · Comité d’Audit',
      lines: [
        {
          kind: 'narration',
          text: 'Salle du Conseil, 15h00. Le Président du Comité d\'Audit fixe le DAI d\'un air énervé.',
        },
        {
          kind: 'dialogue',
          speaker: 'Président du Comité',
          role: 'comite',
          text: '« M. Gnahoré, la Commission Bancaire exige des comptes. Comment avez-vous pu lancer un audit sans cadrage ni évaluation des risques de détournement ? C\'est une faute lourde ! »',
        },
        {
          kind: 'dialogue',
          speaker: 'Président du Comité',
          role: 'comite',
          text: '« Votre période d\'essai de DAI s\'arrête net si vous ne prouvez pas une maîtrise rigoureuse de nos processus d\'ici 48 heures. Nous ne financerons pas un service aveugle. »',
        },
      ],
    },
    {
      id: 'scene-8',
      moment: 'Retour au département d’audit',
      lieu: 'Département Audit Interne',
      lines: [
        {
          kind: 'narration',
          text: 'De retour au département d\'audit, le DAI tente de reporter la responsabilité sur ses collaborateurs.',
        },
        {
          kind: 'dialogue',
          speaker: 'DAI',
          role: 'dai',
          text: '« Vous étiez sur le terrain ! Comment avez-vous pu manquer ce déficit de 48 millions ? »',
        },
        {
          kind: 'dialogue',
          speaker: 'Auditeur Senior',
          role: 'senior',
          text: '« Vous avez refusé d\'élaborer une note de cadrage et vous nous avez envoyés au massacre ! »',
        },
      ],
    },
  ],
};
