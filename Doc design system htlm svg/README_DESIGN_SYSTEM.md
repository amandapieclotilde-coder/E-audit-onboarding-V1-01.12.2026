# DOC DESIGN SYSTEM — HTML & SVG (E-AUDIT / MOTION DESIGN)

> **Objectif** : Structurer l'intégralité du design pattern front-end de l'application **E-Audit** selon une arborescence Figma hiérarchique — d'abord en **HTML/CSS modulaires fidèles au rendu réel**, puis en **SVG vectoriels multi-calques (`1920x1080`)** prêts pour l'animation avec **Remotion**, **GSAP (`DrawSVG`, `MorphSVG`, `MotionPath`, `SplitText`)**, **Paper.js** et **Three.js / Drei**.

---

## 1. Arborescence du Design System

```text
Doc design system htlm svg/
├── index.html                                           # Explorateur interactif Figma-like du Design System
├── design-tokens.css                                    # Palette, typo, rayons, tables, bulles & badges
├── README_DESIGN_SYSTEM.md                              # Ce guide d'utilisation & mapping Motion Design
│
├── Les pages/
│   ├── Page_01_Accueil_Welcome.html                     # Écran d'accueil & identification
│   ├── Page_02_Parcours_Onboarding.html                 # Fil conversationnel + Étude de cas + Commandes
│   ├── Page_03_Atelier_Pratique_Chat.html               # Page intégrale 3 parties (Commandes + Chat + Saisie)
│   ├── Page_04_Workflow_n8n_Export_HTML.html            # Générateur JSON n8n & Export HTML autonome
│   ├── Page_05_Parametres_Contexte.html                 # Contexte de mission, Sync n8n & Mémoire utilisateur
│   └── Les composants principaux/
│       ├── Header.html                                  # Barre supérieure 3 zones + 6 phases
│       ├── WelcomeView.html                             # Hero + 4 propositions de valeur + Login client
│       ├── ConversationFlow.html                        # Fil questions/réponses + cartes commandes
│       ├── CaseStudyStep.html                           # Étude de cas Africa Financial Bank (scènes)
│       ├── CommandExecutionView.html                    # Poste 3 parties (1/4 Gauche + 2/4 Chat + 1/4 Saisie)
│       ├── N8nWorkflowView.html                         # Architecture Sheet A:J & 6 nœuds HTTP
│       ├── ContextSidebar.html                          # 3 cartes de suivi/mémoire
│       └── Les sous composants/
│           ├── BrandMark.html                           # Logo rond E-audit (sm/md/lg)
│           ├── ScreenSelector.html                      # Sélecteur Wide / Middle / Normal screen
│           ├── InteractiveTable_Card.html               # Carte tableau + barre Menu Table / Copier / CSV / Excel
│           ├── CommandCard.html                         # Carte commande individuelle (Copier / Coller / Rationale)
│           ├── SyncEventItem.html                       # Élément d'événement Sync n8n (Start / Step / Complete)
│           ├── CaseStudySceneCard.html                  # Carte scène chronologique + badges intervenants
│           └── Les boutons/
│               └── Boutons_Design_System.html           # Catalogue complet de tous les boutons, tabs et chips
│
├── Les composants speciaux/
│   ├── Dossier menu contextuel/
│   │   ├── menu_contextuel_unifie.html                  # Menu unifié complet (14 sections exactes de public/menu.js V9.3)
│   │   └── menu_contextuel_par_sous_menu.html           # 14 panneaux isolés par sous-menu (édition, lignes, colonnes, etc.)
│   ├── Dossier zone de saisie/
│   │   └── zone_de_saisie.html                          # Compositeur (textarea, Démarrer, Envoyer, états)
│   ├── Dossier menu demarrer/
│   │   └── menu_demarrer.html                           # Arbre complet 11 logiciels, Phases, Étapes/Cycles, SubMenuPortal Modes
│   └── Dossier login/
│       └── composant_login.html                         # Identification client, session EA-* & Workspace Database
│
├── Les composants etape de mission par logiciel/
│   ├── E-audit pro/
│   │   └── E-audit_pro_etapes_tables.html               # 14 étapes en blocs multi-tables (2 à 6 tables par étape)
│   ├── E-cartographie/
│   │   └── E-cartographie_etapes_tables.html            # 5 étapes (incl. Heatmap HTML design & matrice criticité)
│   ├── E-controle/
│   │   └── E-controle_etapes_tables.html                # 4 étapes (contrôle permanent, tests, surveillance, constats)
│   ├── E-CIA EXAM/
│   │   ├── Zone de cours/
│   │   │   └── E-CIA_Zone_de_cours.html                 # Accordéons CiaAccordionRenderer & CiaMethodoAccordionRenderer
│   │   └── Zones de QCM/
│   │       └── E-CIA_Zones_de_QCM.html                  # Accordéons QCM CiaQcmAccordionRenderer (A/B/C/D + score)
│   ├── E-REVISION/
│   │   └── E-REVISION_etapes_tables.html                # Design, Implémentation, Matrice comptes, Lead/Leadsheet, Cycles, CAC
│   └── E-audit plan/
│       └── E-audit_plan_etapes_tables.html              # Cartographie, Évaluation, Hiérarchisation, Plan annuel d'audit
│
└── Les composants en integralite/
    ├── Atlas_integral_front_end.html                    # Vue globale consolidée de l'intégralité du front-end HTML
    └── SVG_Motion_Design/                               # Phase 2 : Artboards SVG 1920x1080 calqués pour Motion Design
        ├── 01_Page_Accueil_Welcome.svg
        ├── 02_Page_Onboarding_Conversation.svg
        ├── 03_Page_Atelier_Pratique_3_Parties.svg
        ├── 04_Composants_Speciaux_Menu_Contextuel_Demarrer_Saisie_Login.svg
        ├── 05_Tables_Etapes_Mission_EAudit_Suite.svg
        └── 06_ECIA_Cours_et_QCM_Accordeons.svg
```

---

## 2. Convention des Identifiants Motion Design (`data-motion-id` & Calques SVG `<g id>`)

Chaque élément HTML et chaque groupe vectoriel SVG portent des identifiants sémantiques constants afin de piloter directement les séquences vidéo :

| Librairie Motion | Sélecteur / Calque cible | Usage recommandé |
|------------------|--------------------------|------------------|
| **Remotion + `@remotion/transitions`** | `Pages` (`Page_01` → `Page_05`) | Transitions `slide()`, `fade()` entre écrans de présentation SaaS |
| **Remotion `@remotion/paths` + GSAP `DrawSVG`** | `#stroke-header-line`, `#stroke-command-connector`, `#card-border-*` | Tracé progressif des bordures, connecteurs de flux et indicateurs d'étapes |
| **GSAP `SplitText` + `MotionPath`** | `#hero-title`, `#cmd-token-*`, `#cursor-pointer` | Révélation typographique mot par mot et trajectoire du curseur vers `Démarrer` / `Coller` / `Clic droit` |
| **GSAP `MorphSVG` / `Paper.js`** | `#brand-mark-circle`, `#menu-demarrer-portal`, `#table-cell-highlight` | Morphing d'icônes, dépliage fluide du portail `SubMenuPortal` et sélection de cellule |
| **Three.js / `@remotion/three` / Drei** | Artboards `1920x1080` de `SVG_Motion_Design/` | Import via `SVGLoader` ou textures `Html`/plan 3D incliné pour plans caméra isométriques |
