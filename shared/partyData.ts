import type {
  CodenamesCardColor,
  ImposteurRoleId,
  LgRitualBeat,
  LgRitualState,
  LoupGarouRoleId,
  LoupGarouStage,
  MoutonAnswerEntry,
  MoutonAnswerGroup,
  PartyConfig,
  PartyGameId,
} from './types';
import {
  CODENAMES_WORDS_BANK,
  IMPOSTEUR_WORDS_BANK as IMPOSTEUR_WORDS_BASE,
  LOUP_GAROU_NARRATIVE_CATALOG as LOUP_GAROU_NARRATIVE_CATALOG_BASE,
  MOUTON_PROMPTS_BANK,
  QUI_SUIS_JE_CHARACTERS_BANK as QUI_SUIS_JE_CHARACTERS_BASE,
  pickLgRandomLine,
  type ImposteurWordPairSeed,
  type MoutonPromptSeed as MoutonPromptItem,
  type QuiSuisJeCharacterItem,
} from './banks/partyCatalogs';
import {
  EXTRA_CODENAMES_WORDS,
  EXTRA_IMPOSTEUR_WORDS,
  EXTRA_LG_NARRATIVE,
  EXTRA_MOUTON_PROMPTS,
  EXTRA_QUI_SUIS_JE_CHARACTERS,
} from './banks/expandedPartyCatalogs';

export const IMPOSTEUR_WORDS_BANK: ImposteurWordPairSeed[] = [
  ...IMPOSTEUR_WORDS_BASE,
  ...EXTRA_IMPOSTEUR_WORDS,
];

export const QUI_SUIS_JE_CHARACTERS_BANK: QuiSuisJeCharacterItem[] = [
  ...QUI_SUIS_JE_CHARACTERS_BASE,
  ...EXTRA_QUI_SUIS_JE_CHARACTERS,
];

export const LOUP_GAROU_NARRATIVE_CATALOG = {
  ...LOUP_GAROU_NARRATIVE_CATALOG_BASE,
  ouftiVillageIntros: [
    ...LOUP_GAROU_NARRATIVE_CATALOG_BASE.ouftiVillageIntros,
    ...EXTRA_LG_NARRATIVE.ouftiVillageIntros,
  ],
  sleepPrompts: [
    ...LOUP_GAROU_NARRATIVE_CATALOG_BASE.sleepPrompts,
    ...EXTRA_LG_NARRATIVE.sleepPrompts,
  ],
  calmDawnLines: [
    ...LOUP_GAROU_NARRATIVE_CATALOG_BASE.calmDawnLines,
    ...EXTRA_LG_NARRATIVE.calmDawnLines,
  ],
  wolfKillCauses: [
    ...LOUP_GAROU_NARRATIVE_CATALOG_BASE.wolfKillCauses,
    ...EXTRA_LG_NARRATIVE.wolfKillCauses,
  ],
  witchPoisonCauses: [
    ...LOUP_GAROU_NARRATIVE_CATALOG_BASE.witchPoisonCauses,
    ...EXTRA_LG_NARRATIVE.witchPoisonCauses,
  ],
  dayDebateRumors: [
    ...LOUP_GAROU_NARRATIVE_CATALOG_BASE.dayDebateRumors,
    ...EXTRA_LG_NARRATIVE.dayDebateRumors,
  ],
};

export {
  pickLgRandomLine,
  type ImposteurWordPairSeed,
  type MoutonPromptItem,
  type QuiSuisJeCharacterItem,
};

export const DEFAULT_PARTY_CONFIG: PartyConfig = {
  // Mouton Mouton
  moutonRounds: 8,
  moutonTargetScore: 5,
  moutonTimerSec: 0,
  moutonBlackSheepEnabled: true,
  moutonBlackSheepPenalty: 0,
  moutonTheme: 'mix',
  moutonThemes: [],
  // Code Name
  codenamesTurnTimerSec: 0,
  codenamesAllowZeroClue: true,
  codenamesBonusGuess: true,
  codenamesAssassinMode: 'instant_loss',
  // Loup-Garou
  lgRoles: {
    voyante: true,
    sorciere: true,
    chasseur: true,
    cupidon: true,
    salvateur: true,
    corbeau: true,
    ancien: true,
    petite_fille: true,
  },
  lgWolfCount: 0,
  lgAutoBalance: true,
  lgFastWolfyMode: true,
  lgVoteSystem: 'secret_runoff',
  lgRevealRoleOnDeath: true,
  lgWitchCanSelfHeal: true,
  lgPhaseTimerSec: 0,
  lgRitualEnabled: true,
  lgCloseCountdownSec: 7,
  lgCloseWaitSec: 10,
  lgRecloseWaitSec: 5,
  lgReopenBetweenRoles: true,
  // Qui Suis-Je ?
  qsTargetScore: 5,
  qsCategory: 'mix',
  qsCategories: [],
  qsTurnTimerSec: 0,
  qsAllowSelfNextTurn: false,
  qsMaxRounds: 0,
  // L'Imposteur
  imposteurCount: 0,
  imposteurMinCount: 0,
  imposteurMaxCount: 0,
  imposteurMode: 'mix',
  imposteurMrWhite: true,
  imposteurKnowsRole: false,
  imposteurClueMode: 'written',
  imposteurTheme: 'mix',
  imposteurThemes: [],
  imposteurRoundsToWin: 1,
  imposteurVoteTimerSec: 0,
  // Time Bomb
  tbTimerSec: 0,
  tbBombCount: 1,
  tbMoriartyMin: 0,
  tbMoriartyMax: 0,
  // Gartic Phone
  gpWriteSec: 60,
  gpDrawSec: 75,
  // Fake Artist
  faRounds: 2,
  faStrokeTimerSec: 0,
  faCategory: 'mix',
  faCategories: [],
  // Jackbox
  jbRounds: 2,
  jbWriteSec: 60,
  jbVoteSec: 30,
  // Blooket
  bkDurationSec: 180,
};

export function normalizePartyConfig(raw?: Partial<PartyConfig> | null): PartyConfig {
  const r = raw ?? {};
  const clamp = (v: unknown, min: number, max: number, fallback: number): number => {
    const n = typeof v === 'number' && Number.isFinite(v) ? Math.round(v) : fallback;
    return Math.min(max, Math.max(min, n));
  };
  return {
    moutonRounds: clamp(r.moutonRounds, 3, 20, DEFAULT_PARTY_CONFIG.moutonRounds),
    moutonTargetScore: clamp(r.moutonTargetScore, 2, 15, DEFAULT_PARTY_CONFIG.moutonTargetScore),
    moutonTimerSec: clamp(r.moutonTimerSec, 0, 180, DEFAULT_PARTY_CONFIG.moutonTimerSec),
    moutonBlackSheepEnabled:
      typeof r.moutonBlackSheepEnabled === 'boolean'
        ? r.moutonBlackSheepEnabled
        : DEFAULT_PARTY_CONFIG.moutonBlackSheepEnabled,
    moutonBlackSheepPenalty: r.moutonBlackSheepPenalty === -1 ? -1 : 0,
    ...(() => {
      const rawList = Array.isArray(r.moutonThemes)
        ? r.moutonThemes
        : typeof r.moutonTheme === 'string' && r.moutonTheme.trim() && r.moutonTheme !== 'mix'
          ? r.moutonTheme.split(',')
          : [];
      const cleaned = Array.from(
        new Set(
          rawList
            .map((t) => (typeof t === 'string' ? t.trim() : ''))
            .filter((t) => t && t !== 'mix')
        )
      );
      return {
        moutonThemes: cleaned,
        moutonTheme: cleaned.length > 0 ? cleaned.join(',') : 'mix',
      };
    })(),
    codenamesTurnTimerSec: clamp(
      r.codenamesTurnTimerSec,
      0,
      180,
      DEFAULT_PARTY_CONFIG.codenamesTurnTimerSec
    ),
    codenamesAllowZeroClue:
      typeof r.codenamesAllowZeroClue === 'boolean'
        ? r.codenamesAllowZeroClue
        : DEFAULT_PARTY_CONFIG.codenamesAllowZeroClue,
    codenamesBonusGuess:
      typeof r.codenamesBonusGuess === 'boolean'
        ? r.codenamesBonusGuess
        : DEFAULT_PARTY_CONFIG.codenamesBonusGuess,
    codenamesAssassinMode: r.codenamesAssassinMode === 'penalty_2' ? 'penalty_2' : 'instant_loss',
    lgRoles: {
      voyante: r.lgRoles?.voyante ?? DEFAULT_PARTY_CONFIG.lgRoles.voyante,
      sorciere: r.lgRoles?.sorciere ?? DEFAULT_PARTY_CONFIG.lgRoles.sorciere,
      chasseur: r.lgRoles?.chasseur ?? DEFAULT_PARTY_CONFIG.lgRoles.chasseur,
      cupidon: r.lgRoles?.cupidon ?? DEFAULT_PARTY_CONFIG.lgRoles.cupidon,
      salvateur: r.lgRoles?.salvateur ?? DEFAULT_PARTY_CONFIG.lgRoles.salvateur,
      corbeau: r.lgRoles?.corbeau ?? DEFAULT_PARTY_CONFIG.lgRoles.corbeau,
      ancien: r.lgRoles?.ancien ?? DEFAULT_PARTY_CONFIG.lgRoles.ancien,
      petite_fille: r.lgRoles?.petite_fille ?? DEFAULT_PARTY_CONFIG.lgRoles.petite_fille,
    },
    lgWolfCount: clamp(r.lgWolfCount, 0, 4, DEFAULT_PARTY_CONFIG.lgWolfCount),
    lgAutoBalance:
      typeof r.lgAutoBalance === 'boolean'
        ? r.lgAutoBalance
        : DEFAULT_PARTY_CONFIG.lgAutoBalance,
    lgFastWolfyMode:
      typeof r.lgFastWolfyMode === 'boolean'
        ? r.lgFastWolfyMode
        : DEFAULT_PARTY_CONFIG.lgFastWolfyMode,
    lgVoteSystem:
      r.lgVoteSystem === 'secret_direct' || r.lgVoteSystem === 'public_live'
        ? r.lgVoteSystem
        : 'secret_runoff',
    lgRevealRoleOnDeath:
      typeof r.lgRevealRoleOnDeath === 'boolean'
        ? r.lgRevealRoleOnDeath
        : DEFAULT_PARTY_CONFIG.lgRevealRoleOnDeath,
    lgWitchCanSelfHeal:
      typeof r.lgWitchCanSelfHeal === 'boolean'
        ? r.lgWitchCanSelfHeal
        : DEFAULT_PARTY_CONFIG.lgWitchCanSelfHeal,
    lgPhaseTimerSec: clamp(r.lgPhaseTimerSec, 0, 180, DEFAULT_PARTY_CONFIG.lgPhaseTimerSec),
    lgRitualEnabled:
      typeof r.lgRitualEnabled === 'boolean'
        ? r.lgRitualEnabled
        : DEFAULT_PARTY_CONFIG.lgRitualEnabled,
    lgCloseCountdownSec: clamp(
      r.lgCloseCountdownSec,
      2,
      15,
      DEFAULT_PARTY_CONFIG.lgCloseCountdownSec ?? 7
    ),
    lgCloseWaitSec: clamp(
      r.lgCloseWaitSec,
      3,
      20,
      DEFAULT_PARTY_CONFIG.lgCloseWaitSec ?? 10
    ),
    lgRecloseWaitSec: clamp(
      r.lgRecloseWaitSec,
      2,
      15,
      DEFAULT_PARTY_CONFIG.lgRecloseWaitSec ?? 5
    ),
    lgReopenBetweenRoles:
      typeof r.lgReopenBetweenRoles === 'boolean'
        ? r.lgReopenBetweenRoles
        : DEFAULT_PARTY_CONFIG.lgReopenBetweenRoles,
    qsTargetScore: clamp(r.qsTargetScore, 1, 20, DEFAULT_PARTY_CONFIG.qsTargetScore),
    ...(() => {
      const rawList = Array.isArray(r.qsCategories)
        ? r.qsCategories
        : typeof r.qsCategory === 'string' && r.qsCategory.trim() && r.qsCategory !== 'mix'
          ? r.qsCategory.split(',')
          : [];
      const cleaned = Array.from(
        new Set(
          rawList
            .map((t) => (typeof t === 'string' ? t.trim() : ''))
            .filter((t) => t && t !== 'mix')
        )
      );
      return {
        qsCategories: cleaned,
        qsCategory: cleaned.length > 0 ? cleaned.join(',') : 'mix',
      };
    })(),
    qsTurnTimerSec: clamp(r.qsTurnTimerSec, 0, 180, DEFAULT_PARTY_CONFIG.qsTurnTimerSec),
    qsAllowSelfNextTurn:
      typeof r.qsAllowSelfNextTurn === 'boolean'
        ? r.qsAllowSelfNextTurn
        : DEFAULT_PARTY_CONFIG.qsAllowSelfNextTurn,
    qsMaxRounds: clamp(r.qsMaxRounds, 0, 40, DEFAULT_PARTY_CONFIG.qsMaxRounds),
    ...(() => {
      const legacyCount = clamp(r.imposteurCount, 0, 6, DEFAULT_PARTY_CONFIG.imposteurCount);
      const minC = clamp(r.imposteurMinCount ?? legacyCount, 0, 6, legacyCount);
      const maxC = clamp(r.imposteurMaxCount ?? legacyCount, 0, 6, legacyCount);
      const fixedMin = minC === 0 || maxC === 0 ? 0 : Math.min(minC, maxC);
      const fixedMax = minC === 0 || maxC === 0 ? 0 : Math.max(minC, maxC);
      const mode: 'impostor_only' | 'mr_white_only' | 'mix' =
        r.imposteurMode === 'impostor_only' ||
        r.imposteurMode === 'mr_white_only' ||
        r.imposteurMode === 'mix'
          ? r.imposteurMode
          : r.imposteurMrWhite === false
            ? 'impostor_only'
            : 'mix';
      const rawThemes = Array.isArray(r.imposteurThemes)
        ? r.imposteurThemes
        : typeof r.imposteurTheme === 'string' && r.imposteurTheme.trim() && r.imposteurTheme !== 'mix'
          ? r.imposteurTheme.split(',')
          : [];
      const cleanedThemes = Array.from(
        new Set(
          rawThemes
            .map((t) => (typeof t === 'string' ? t.trim() : ''))
            .filter((t) => t && t !== 'mix')
        )
      );
      return {
        imposteurCount: fixedMin,
        imposteurMinCount: fixedMin,
        imposteurMaxCount: fixedMax,
        imposteurMode: mode,
        imposteurMrWhite: mode !== 'impostor_only',
        imposteurThemes: cleanedThemes,
        imposteurTheme: cleanedThemes.length > 0 ? cleanedThemes.join(',') : 'mix',
      };
    })(),
    imposteurKnowsRole:
      typeof r.imposteurKnowsRole === 'boolean'
        ? r.imposteurKnowsRole
        : DEFAULT_PARTY_CONFIG.imposteurKnowsRole,
    imposteurClueMode: r.imposteurClueMode === 'oral' ? 'oral' : 'written',
    imposteurRoundsToWin: clamp(
      r.imposteurRoundsToWin,
      1,
      10,
      DEFAULT_PARTY_CONFIG.imposteurRoundsToWin
    ),
    imposteurVoteTimerSec: clamp(
      r.imposteurVoteTimerSec,
      0,
      180,
      DEFAULT_PARTY_CONFIG.imposteurVoteTimerSec
    ),
    tbTimerSec: clamp(r.tbTimerSec, 0, 180, DEFAULT_PARTY_CONFIG.tbTimerSec ?? 0),
    tbBombCount: r.tbBombCount === 2 ? 2 : 1,
    ...(() => {
      const minM = clamp(r.tbMoriartyMin, 0, 6, 0);
      const maxM = clamp(r.tbMoriartyMax, 0, 6, minM);
      if (minM === 0 || maxM === 0) {
        return { tbMoriartyMin: 0, tbMoriartyMax: 0 };
      }
      return {
        tbMoriartyMin: Math.min(minM, maxM),
        tbMoriartyMax: Math.max(minM, maxM),
      };
    })(),
    gpWriteSec: clamp(r.gpWriteSec, 0, 180, DEFAULT_PARTY_CONFIG.gpWriteSec ?? 60),
    gpDrawSec: clamp(r.gpDrawSec, 0, 240, DEFAULT_PARTY_CONFIG.gpDrawSec ?? 75),
    faRounds: clamp(r.faRounds, 1, 3, DEFAULT_PARTY_CONFIG.faRounds ?? 2),
    faStrokeTimerSec: clamp(
      r.faStrokeTimerSec,
      0,
      180,
      DEFAULT_PARTY_CONFIG.faStrokeTimerSec ?? 0
    ),
    ...(() => {
      const rawList = Array.isArray(r.faCategories)
        ? r.faCategories
        : typeof r.faCategory === 'string' && r.faCategory.trim() && r.faCategory !== 'mix'
          ? r.faCategory.split(',')
          : [];
      const cleaned = Array.from(
        new Set(
          rawList
            .map((t) => (typeof t === 'string' ? t.trim() : ''))
            .filter((t) => t && t !== 'mix')
        )
      );
      return {
        faCategories: cleaned,
        faCategory: cleaned.length > 0 ? cleaned.join(',') : 'mix',
      };
    })(),
    jbRounds: clamp(r.jbRounds, 1, 4, DEFAULT_PARTY_CONFIG.jbRounds ?? 2),
    jbWriteSec: clamp(r.jbWriteSec, 0, 180, DEFAULT_PARTY_CONFIG.jbWriteSec ?? 60),
    jbVoteSec: clamp(r.jbVoteSec, 0, 180, DEFAULT_PARTY_CONFIG.jbVoteSec ?? 30),
    bkDurationSec: clamp(r.bkDurationSec, 0, 600, DEFAULT_PARTY_CONFIG.bkDurationSec ?? 180),
  };
}

export interface PartyGameDetailedRules {
  overview: string;
  setup: string;
  turnSteps: string[];
  scoringOrRoles: string[];
  winCondition: string;
  tips: string;
}

export interface PartyGameThemeMeta {
  id: PartyGameId;
  tabLabel: string;
  shortTitle: string;
  title: string;
  subtitle: string;
  tagline: string;
  description: string;
  shortRule: string;
  minPlayersLabel: string;
  heroImage: string;
  heroAlt: string;
  accentHex: string;
  badgeText: string;
  primaryBtnClass: string;
  activeTabClass: string;
  cardBorderClass: string;
  highlights: Array<{ title: string; detail: string }>;
  detailedRules: PartyGameDetailedRules;
}

export const PARTY_GAMES_META: PartyGameThemeMeta[] = [
  {
    id: 'quiz',
    tabLabel: 'BarakQuiz',
    shortTitle: 'BarakQuiz',
    title: 'Oufti ! Le quiz apéro qui met le bazar et la honte autour de la table',
    subtitle: '20 paquets · Quitte ou Double · Mort Subite · Subsidiaire',
    tagline: '100 % frites, bières & carabistouilles · Sans inscription · Direct au salon',
    description:
      'Un grand écran au milieu, chaque pote dégaine son téléphone avec son selfie ridicule et ça part dans tous les sens : blagues à Tonton, Harry Potter, faits divers belges et jokers coups bas.',
    shortRule:
      'Réponds le plus vite possible sur ton téléphone. Gère les paris Quitte ou Double, les manches Mort Subite, les pots Subsidiaires et tes Jokers 50/50 & Bouclier.',
    minPlayersLabel: '1 à 24 joueurs',
    heroImage: './src/assets/images/hero_barakquiz_wtf_1796375608115.jpg',
    heroAlt: 'Cornet de frites belges avec lunettes de soleil devant un buzzer de quiz',
    accentHex: '#F59E0B',
    badgeText: 'Quiz multijoueur',
    primaryBtnClass: 'bg-amber-400 hover:bg-amber-300 text-slate-950',
    activeTabClass: 'bg-amber-400 text-slate-950 border-amber-300 shadow-lg shadow-amber-500/20',
    cardBorderClass: 'border-amber-400/35',
    highlights: [
      { title: '65 000+ questions', detail: '20 paquets dont Harry Potter, Disney, Lois belges & Humour noir.' },
      { title: '4 modes cumulables', detail: 'Quitte ou Double, Mort Subite, Pot Subsidiaire et Jokers 50/50.' },
      { title: 'Revue au Podium', detail: 'Chaque joueur retrouve toutes ses réponses et corrections à la fin.' },
    ],
    detailedRules: {
      overview:
        'Chaque joueur répond sur son téléphone aux questions affichées sur l’écran central. Selon les options activées par l’animateur, certaines manches (20 à 30 % max) basculent en mode spécial.',
      setup:
        'L’écran central choisit le nombre de questions, le chrono, les catégories (jusqu’à 20 paquets thématiques) et active ou non les équipes et modes spéciaux.',
      turnSteps: [
        'Introduction : découvre la catégorie et le thème. Si c’est une manche Quitte ou Double, parie x1 ou x2 avant que la question ne s’affiche.',
        'Question en cours : sélectionne A, B, C ou D sur ton téléphone. En manche Subsidiaire, tu peux aussi « Passer » pour -250 pts.',
        'Jokers (si activés) : utilise 1× ton 50/50 (retire 2 mauvaises réponses) ou 1× ton Bouclier (annule toute perte de points ou élimination sur la manche).',
        'Révélation : la bonne réponse, la punchline, le gage apéro éventuel et les points gagnés s’affichent avant la manche suivante.',
      ],
      scoringOrRoles: [
        'Barème Apéro : +1 000 pts (1er juste), +750 pts (2e juste), +500 pts (autres justes), 0 pt (dernier juste dès 3 bonnes), -500 pts (erreur).',
        'Mode Classique (optionnel) : 500 pts de base + jusqu’à +500 pts selon la vitesse, 0 pt si erreur (sauf Quitte ou Double / Subsidiaire).',
        'Mort Subite (optionnel) : une erreur élimine immédiatement, sauf si tout le monde rate la même question (repêchage collectif).',
        'Pot Subsidiaire (optionnel) : erreur = -2 500 pts dans le pot, Passer = -250 pts dans le pot, les bonnes réponses se partagent la cagnotte.',
      ],
      winCondition:
        'À la fin de toutes les questions (ou s’il ne reste qu’un seul survivant en Mort Subite), le podium couronne le joueur ou l’équipe avec le plus de points. Chaque joueur peut y consulter l’historique de toutes ses réponses.',
      tips: 'Garde ton Bouclier pour une manche Quitte ou Double ou une question Subsidiaire risquée !',
    },
  },
  {
    id: 'mouton',
    tabLabel: 'Mouton Mouton',
    shortTitle: 'Mouton Baraki',
    title: 'Pense comme le troupeau… sinon tu repars avec le Mouton Noir !',
    subtitle: '600+ thèmes apéro · Réponses secrètes · Fusion intelligente',
    tagline: 'Réponses secrètes · Fusion intelligente · Chasse au Mouton Noir',
    description:
      'Une question absurde s’affiche sur la télé : chaque joueur écrit en cachette la première réponse qui lui vient. Si tu penses comme la majorité, tu marques ! Si tu es le seul à avoir répondu un truc lunaire, tu chopes le Mouton Noir.',
    shortRule:
      'Écris en secret la réponse la plus évidente pour tout le monde. La réponse majoritaire donne +1 pt de troupeau ; l’unique réponse isolée récupère le Mouton Noir qui bloque la victoire.',
    minPlayersLabel: '3 à 20 joueurs',
    heroImage: './src/assets/images/hero_mouton_apero_1796473395367.jpg',
    heroAlt: 'Moutons festifs avec chopes de bière et un mouton noir autour d’une table de taverne',
    accentHex: '#10B981',
    badgeText: 'Ambiance & majorité',
    primaryBtnClass: 'bg-emerald-400 hover:bg-emerald-300 text-slate-950',
    activeTabClass: 'bg-emerald-400 text-slate-950 border-emerald-300 shadow-lg shadow-emerald-500/20',
    cardBorderClass: 'border-emerald-400/35',
    highlights: [
      { title: '600+ thèmes variés', detail: 'Friterie, apéro, Belgique, ciné, galères et questions de soirée.' },
      { title: 'Fusion intelligente', detail: 'L’appli regroupe auto fautes et variantes, avec 1 clic pour affiner.' },
      { title: 'Le Mouton Noir 🖤', detail: 'Le joueur unique isolé hérite du Mouton Noir et ne peut pas gagner la coupe !' },
    ],
    detailedRules: {
      overview:
        'Ici, pas question d’être original : il faut deviner ce que TOUTE la table va écrire en même temps ! Plus ta réponse ressemble à celle des autres, plus tu marques de points de troupeau.',
      setup:
        'L’écran central règle le nombre de manches (par défaut 8 manches, premier à 5 points de troupeau). Tout le monde garde son téléphone en main.',
      turnSteps: [
        '1. Écriture secrète : un thème s’affiche sur l’écran central (ex. « Cite une sauce de friterie »). Chaque joueur tape en secret 1 réponse sur son téléphone sans la dire à voix haute.',
        '2. Regroupement sur l’écran central : l’appli pré-regroupe automatiquement les fautes d’orthographe, accents, variantes phonétiques et pluriels proches. L’animateur peut fusionner deux groupes (« frite » et « frites maison ») ou séparer une réponse avant de valider.',
        '3. Verdict du troupeau : le ou les groupes les plus nombreux rapportent +1 point de troupeau à chacun de leurs membres (il faut être au moins 2 sur la même réponse).',
        '4. Le Mouton Noir 🖤 : s’il n’y a qu’UNE seule personne toute seule avec une réponse unique dans la manche, elle hérite du pion Mouton Noir (en remplaçant le détenteur précédent).',
      ],
      scoringOrRoles: [
        '+1 point de troupeau : attribué à chaque joueur appartenant au groupe majoritaire (2 joueurs minimum dans le groupe).',
        'Égalité en tête : si deux groupes ont le même record (ex. 3 joueurs vs 3 joueurs), les deux groupes gagnent +1 point chacun.',
        'Mouton Noir 🖤 : aucun point retiré, MAIS tant que tu portes le Mouton Noir, tu es bloqué et tu ne peux PAS remporter la coupe finale !',
      ],
      winCondition:
        'Dès qu’un joueur sans le Mouton Noir atteint 5 points de troupeau (ou à la fin des manches prévues), le meilleur score non porteur du Mouton Noir remporte la partie !',
      tips: 'Ne cherche pas la réponse la plus drôle ou la plus précise : pense au premier cliché que tout le monde connaît.',
    },
  },
  {
    id: 'codenames',
    tabLabel: 'Code Name',
    shortTitle: 'Code Barak',
    title: 'Rouge vs Bleu : un seul mot-indice pour faire deviner 25 dossiers belges',
    subtitle: '1 500+ mots · Grille 5×5 classifiée · Maîtres-Espions sur téléphone',
    tagline: '2 équipes · Clé secrète isolée par espion · Tension maximale',
    description:
      '25 mots choisis parmi plus de 1 500 dossiers s’étalent sur l’écran central. Seuls les deux Maîtres-Espions voient la carte des couleurs secrètes sur leur téléphone et balancent un indice en 1 mot + un chiffre sans faire cliquer sur l’Assassin !',
    shortRule:
      '2 équipes (Rouge vs Bleu) s’affrontent sur 25 mots. Les Maîtres-Espions donnent 1 mot-indice + 1 chiffre depuis leur téléphone ; leurs agents trouvent leurs cartes en évitant l’Assassin noir.',
    minPlayersLabel: '4 à 16 joueurs (ou dès 2)',
    heroImage: './src/assets/images/hero_codenames_barak_1796473398430.jpg',
    heroAlt: 'Plateau espionnage 5x5 avec dossiers rouges et bleus autour de pintes belges',
    accentHex: '#38BDF8',
    badgeText: 'Déduction en équipes',
    primaryBtnClass: 'bg-sky-400 hover:bg-sky-300 text-slate-950',
    activeTabClass: 'bg-sky-400 text-slate-950 border-sky-300 shadow-lg shadow-sky-500/20',
    cardBorderClass: 'border-sky-400/35',
    highlights: [
      { title: '1 500+ mots uniques', detail: 'Parties infinies entre terroir belge, pop culture, objets et double sens.' },
      { title: 'Clé 100 % privée', detail: 'La grille colorée n’apparaît jamais sur la télé : seulement chez les 2 espions.' },
      { title: 'Carte Assassin 💀', detail: 'Une mauvaise déduction sur l’Addition noire et l’équipe adverse gagne direct !' },
    ],
    detailedRules: {
      overview:
        'Deux équipes (Rouge et Bleue) s’affrontent autour d’une grille commune de 25 mots sur l’écran central. Dans chaque camp, un Maître-Espion connaît la couleur secrète de chaque mot et guide ses Agents.',
      setup:
        'Depuis l’écran central, l’animateur répartit les joueurs entre l’équipe Rouge et l’équipe Bleue et désigne 1 Maître-Espion par équipe. L’équipe qui commence a 9 agents à trouver, l’autre 8.',
      turnSteps: [
        '1. Indice du Maître-Espion : sur son téléphone, le Maître-Espion du camp actif voit la grille colorée secrète. Il envoie EXACTEMENT 1 mot-indice + 1 chiffre (ex. « FRITERIE · 2 ») sans parler ni faire de mimiques.',
        '2. Déduction des Agents : les Agents de son équipe discutent à voix haute et touchent les mots correspondants sur leur téléphone (ou via l’écran central).',
        '3. Révélation immédiate : si le mot est de votre couleur, vous continuez (jusqu’à Chiffre + 1 essais maximum). Si c’est un Civil neutre ou une carte adverse, le tour s’arrête immédiatement !',
        '4. Fin de tour volontaire : tant que votre équipe n’a pas fait d’erreur, elle peut appuyer sur « Terminer le tour » à tout moment pour sécuriser.',
      ],
      scoringOrRoles: [
        'Maître-Espion (1 par camp) : reçoit la carte clé secrète 5×5 sur son téléphone et donne l’indice.',
        'Agents de terrain : ne voient que les mots déjà retournés et déduisent les bons dossiers.',
        'Répartition des 25 cartes : 9 cartes de l’équipe qui commence, 8 de l’autre équipe, 7 Civils neutres (beiges) et 1 carte Assassin noire 💀.',
      ],
      winCondition:
        'La première équipe qui révèle tous ses agents (9 ou 8 cartes) gagne ! Attention : si une équipe clique sur la carte Assassin noire 💀, elle perd instantanément.',
      tips: 'L’indice « 0 » autorise un nombre illimité d’essais (utile pour rattraper un mot raté au tour précédent). N’utilise jamais un mot de la grille comme indice !',
    },
  },
  {
    id: 'loup_garou',
    tabLabel: 'Loup-Garou',
    shortTitle: 'Barakiville',
    title: 'La nuit tombe sur Barakiville : qui dévore les piliers de comptoir ?',
    subtitle: '10 rôles Oufti · Rituel Bips & Yeux fermés · Vote secret & Carnet anti-curieux',
    tagline: 'Barakiville-sur-Meuse · Compte à rebours + Bips sonores · Concertation secrète & 2e tour',
    description:
      'L’écran principal dirige toute la veillée à Barakiville-sur-Meuse ! Compte à rebours pour fermer les yeux, bips d’éveil ciblés, concertation silencieuse entre Baraki-Garous, carnet discret anti-curieux et tous les grands rôles du Loup-Garou revisités sauce Oufti.',
    shortRule:
      'Suivez les bips de l’écran principal (fermez les yeux, éveil de chaque rôle au bip, gros bip du réveil) ou jouez en mode discret yeux ouverts. Vote secret du village au lever du jour !',
    minPlayersLabel: '3 à 20 joueurs',
    heroImage: './src/assets/images/hero_loupgarou_village_1796473398260.jpg',
    heroAlt: 'Place de village belge au clair de lune avec taverne, loups-garous, boule de cristal et potions',
    accentHex: '#F43F5E',
    badgeText: 'Bluff & rituel Oufti',
    primaryBtnClass: 'bg-rose-500 hover:bg-rose-400 text-white',
    activeTabClass: 'bg-rose-500 text-white border-rose-400 shadow-lg shadow-rose-500/25',
    cardBorderClass: 'border-rose-400/35',
    highlights: [
      { title: 'Rituel compte à rebours + bips', detail: 'Compte à rebours, pause 10 s, bip d’éveil du rôle, validation + 5 s puis 3e bip / musique de réveil.' },
      { title: '10 rôles version Oufti', detail: 'Baraki-Garou, Irma, Tonton Pharmacien, Garde-Chasse, Cupidon, Videur, Corbeau, Doyen, Commère & Pilier.' },
      { title: 'Écran camouflé & Carnet discret', detail: 'Voile anti-curieux sur chaque téléphone + concertation chuchotée des loups sans indice visuel.' },
    ],
    detailedRules: {
      overview:
        'Bienvenue à Barakiville-sur-Meuse ! L’écran principal orchestre le rituel complet avec compte à rebours et bips sonores distincts (ou mode discret sans fermer les yeux). Sur téléphone, un voile anti-curieux protège chaque rôle et chaque note.',
      setup:
        'L’animateur choisit les rôles Oufti actifs (jusqu’à 10 rôles), le mode de rituel (bips + yeux fermés ou mode discret), le système de vote et les chronos.',
      turnSteps: [
        '1. Annonce avant 1er Bip : l’écran principal affiche clairement quel rôle sera réveillé au 2e Bip pour que toute la table le lise avant le 1er Bip (fermeture des yeux).',
        '2. Éveil ciblé au 2e Bip : seul le rôle appelé (Cupidon, Videur, Irma, Baraki-Garous, Tonton Pharmacien ou Corbeau) ouvre les yeux, agit et valide uniquement depuis son téléphone.',
        '3. 3e Bip & prochain rôle : après validation sur téléphone et courte pause yeux fermés, le 3e Bip rouvre les yeux pour lire sur la télé le prochain rôle qui agira au 2e Bip (ou annonce l’Aube).',
        '4. Aube & Vote secret : découverte de l’histoire du matin, tir réflexe si le Garde-Chasse tombe, puis scrutin secret avec ballottage en cas d’égalité.',
      ],
      scoringOrRoles: [
        'Baraki-Garou 🐺 (Loups) : se concertent en silence chaque nuit (signaux + note discrète) puis verrouillent leur victime.',
        'Madame Irma d’Outremeuse 🔮 (Voyante) : découvre chaque nuit le rôle secret d’un joueur vivant.',
        'Tonton Pharmacien du Carré 🧪 (Sorcière) : 1 Potion Chouffe-Vie (sauve la cible) et 1 Spéciale Rincette (poison).',
        'Garde-Chasse des Ardennes 🔫 (Chasseur) : dès qu’il est éliminé, abat immédiatement le joueur de son choix.',
        'Cupidon de Kermesse 💘 : unit 2 Amoureux la 1re nuit (si l’un meurt, l’autre meurt de chagrin).',
        'Le Videur du Carré 🛡️ (Salvateur) : protège 1 joueur chaque nuit contre les loups (jamais 2 fois de suite).',
        'Le Corbeau de Wallonie 🐦‍⬛ : colle +2 voix de suspicion sur un joueur pour le vote du jour.',
        'Le Doyen de la Batte 👴 (Ancien) : résiste à sa 1re attaque nocturne des loups !',
        'La Commère du Balcon 👀 (Petite Fille) : reçoit un tuyau crypté de 2 suspects (dont 1 vrai loup) pendant la nuit des loups !',
        'Pilier de Comptoir 🍺 (Villageois) : tient son carnet de soupçons et mène le vote du jour.',
      ],
      winCondition:
        'Le Village gagne dès que tous les Baraki-Garous sont éliminés. Les Loups gagnent dès qu’ils sont au moins aussi nombreux que les Villageois restants. Si 2 Amoureux de camps opposés survivent seuls ensemble, ils gagnent à deux !',
      tips: 'Gardez le volume de l’écran principal bien audible pour entendre les 3 bips et la musique du réveil Oufti !',
    },
  },
  {
    id: 'qui_suis_je',
    tabLabel: 'Qui Suis-Je ?',
    shortTitle: 'Post-It Barak',
    title: 'Tout le monde connaît ton personnage… sauf toi !',
    subtitle: '580+ personnages & personnalités · Tours de questions · Mot neuf à chaque point',
    tagline: 'Post-it virtuel sur le front · Questions Oui/Non · +1 pt & nouveau personnage dès que tu trouves',
    description:
      'Chaque joueur reçoit une célébrité ou un personnage fictif collé virtuellement sur le front. Sur ton téléphone, tu vois les personnages de TOUS les autres joueurs mais jamais le tien ! Chacun pose une question à son tour jusqu’à deviner son identité.',
    shortRule:
      'Vois les personnages de tous les autres joueurs sur ton téléphone, jamais le tien. Pose une question à ton tour : si tu trouves, tu gagnes +1 pt et un nouveau personnage pendant que les autres gardent le leur !',
    minPlayersLabel: '2 à 20 joueurs',
    heroImage: './src/assets/images/hero_quisuisje_barak_1796481680511.jpg',
    heroAlt: 'Amis autour d’une table de bistrot belge avec un post-it mystère collé sur le front',
    accentHex: '#A855F7',
    badgeText: 'Déduction & questions',
    primaryBtnClass: 'bg-violet-400 hover:bg-violet-300 text-slate-950',
    activeTabClass: 'bg-violet-400 text-slate-950 border-violet-300 shadow-lg shadow-violet-500/20',
    cardBorderClass: 'border-violet-400/35',
    highlights: [
      { title: 'Ton front reste secret', detail: 'Tu vois le personnage de chaque pote sur ton téléphone, jamais le tien (ni sur la télé).' },
      { title: 'Questions à tour de rôle', detail: 'Chacun pose 1 question Oui/Non à son tour pour remonter la piste.' },
      { title: '+1 pt & mot suivant', detail: 'Dès que tu trouves ton personnage, tu marques +1 pt et tu en tires un nouveau — les autres continuent !' },
    ],
    detailedRules: {
      overview:
        'Un grand classique du post-it sur le front adapté sans papier ni stylo ! Chaque téléphone affiche la liste des personnages secrets de toute la table… excepté le sien. L’écran central suit les tours et le score sans jamais spoiler un seul mot.',
      setup:
        'L’écran central choisit l’objectif de points (3, 5, 7 ou 10 points) et distribue automatiquement un personnage ou une personnalité différente à chaque joueur.',
      turnSteps: [
        '1. Regarde les autres, jamais toi : sur ton téléphone, consulte le personnage attribué à chacun de tes amis. Le tien reste affiché « ❓ Mystère ».',
        '2. Pose ta question à ton tour : quand c’est ton tour indiqué sur la télé et ton téléphone, pose une question fermée (Oui / Non / Peut-être) aux autres joueurs — par exemple « Suis-je un personnage réel ? » ou « Suis-je Belge ? ».',
        '3. Tentative de réponse : à ton tour, si tu penses savoir qui tu es, annonce le nom à voix haute ! Si toute la table confirme que c’est juste, l’écran central valide « A trouvé ! ».',
        '4. Relance immédiate : le joueur qui vient de trouver marque +1 point et reçoit aussitôt un TOUT NOUVEAU personnage secret. Tous les autres conservent le personnage qu’ils n’ont pas encore deviné et la partie continue !',
      ],
      scoringOrRoles: [
        '+1 point : attribué chaque fois qu’un joueur devine correctement son personnage actuel.',
        'Personnage conservé : les joueurs qui n’ont pas encore trouvé gardent exactement le même personnage jusqu’à ce qu’ils le devinent (ou demandent un changement si c’est introuvable).',
        'Écran central anti-spoil : pendant la partie, la télé n’affiche aucun personnage encore caché, seulement l’ordre des tours, les scores et les mots déjà trouvés.',
      ],
      winCondition:
        'Le premier joueur à atteindre l’objectif de points fixé (ex. 5 personnages trouvés) remporte la partie ! Au podium, tous les personnages restants sont enfin dévoilés.',
      tips: 'Commence toujours par cibler large : Réel ou Fictif ? Vivant ou Mort ? Humain ou Animal ? Ciné, Sport ou Musique ?',
    },
  },
  {
    id: 'imposteur',
    tabLabel: 'L’Imposteur',
    shortTitle: 'Imposteur Barak',
    title: 'Même mot pour presque tout le monde… qui bluffe autour de la table ?',
    subtitle: '380+ paires secrètes · Indices tour par tour · Mr. White & vote secret',
    tagline: 'Undercover belge · Mot piège discret · Indices écrits ou oraux · Dépouillement nominatif',
    description:
      'Presque toute la table reçoit le même mot secret (ex. « Fricadelle »), sauf L’Imposteur qui reçoit un mot très proche (« Cervelas ») et Mr. White qui n’a aucun mot ! Donne un indice crédible sans trop en révéler, puis démasque l’intrus.',
    shortRule:
      'Chacun reçoit un mot secret (sauf Mr. White qui improvise). Donnez 1 indice chacun votre tour puis votez à bulletin secret pour démasquer L’Imposteur.',
    minPlayersLabel: '3 à 20 joueurs',
    heroImage: './src/assets/images/hero_imposteur_barak_1796482743667.jpg',
    heroAlt: 'Table de bistrot belge avec enveloppe secrète rouge et silhouette d’imposteur',
    accentHex: '#06B6D4',
    badgeText: 'Bluff & mot secret',
    primaryBtnClass: 'bg-cyan-400 hover:bg-cyan-300 text-slate-950',
    activeTabClass: 'bg-cyan-400 text-slate-950 border-cyan-300 shadow-lg shadow-cyan-500/20',
    cardBorderClass: 'border-cyan-400/35',
    highlights: [
      { title: '380+ paires pièges', detail: 'Belgique, apéro, ciné, bouffe, quotidien et sports : mots proches garantis.' },
      { title: 'Mode Undercover pur', detail: 'Tu peux cacher aux joueurs s’ils sont Civil ou Imposteur pour un bluff total.' },
      { title: 'Dernier mot Mr. White', detail: 'Éliminé sans mot ? Mr. White peut encore voler la victoire s’il devine le mot !' },
    ],
    detailedRules: {
      overview:
        'Inspiré d’Undercover et Mr. White : les Civils ont tous le même mot, L’Imposteur a un mot cousin très proche, et Mr. White n’a rien du tout. Personne ne sait forcément dans quel camp il se trouve !',
      setup:
        'L’animateur règle le nombre d’imposteurs, la présence de Mr. White, le mode d’indices (écrit sur téléphone ou à l’oral) et la thématique.',
      turnSteps: [
        '1. Révélation secrète : maintiens ton téléphone caché pour lire ton mot secret (ou « Aucun mot — tu es Mr. White ! »).',
        '2. Tour d’indices : chacun son tour, chaque joueur vivant donne un indice (1 mot ou courte expression) en lien avec son mot — ni trop vague (suspect), ni trop évident (cadeau pour Mr. White).',
        '3. Vote à bulletin secret : toute la table vote contre le joueur le plus louche. En cas d’égalité, un 2e tour départage les ex æquo.',
        '4. Dernière chance Mr. White : si Mr. White est éliminé, il a une tentative unique pour deviner le mot des Civils et voler la manche !',
      ],
      scoringOrRoles: [
        'Civils 🍺 (minimum 2 joueurs) : éliminez tous les Imposteurs et Mr. White pour remporter +2 pts par manche.',
        'Imposteur 🕵️‍♂️ : au maximum 1 intrus de moins que de Civils au départ ; survivez jusqu’à égalité numérique avec les Civils pour marquer +3 pts.',
        'Mr. White ❓ (activé dès 5 joueurs) : n’a aucun mot ; gagne +4 pts s’il survit ou s’il devine le mot exact du village au moment d’être éliminé !',
      ],
      winCondition:
        'Les Civils gagnent dès que tous les Imposteurs et Mr. White sont démasqués. Les Imposteurs gagnent dès qu’il reste au plus 1 Civil ou égalité numérique entre intrus et Civils.',
      tips: 'Équilibre garanti : au moins 2 Civils et au maximum 1 intrus de moins que de Civils (ex. 4 joueurs = 3 Civils + 1 Imposteur, 5 joueurs = 3 Civils + 1 Imposteur + 1 Mr. White).',
    },
  },
  {
    id: 'time_bomb',
    tabLabel: 'Time Bomb',
    shortTitle: 'Barak’Boom',
    title: 'Coupe les bons fils avant que la bombe n’explose dans la friterie !',
    subtitle: 'Rôle caché · Cartes regardées puis posées · Pince coupante chez tes potes',
    tagline: 'Sherlock vs Moriarty · Tu regardes ta main, elle se recache · Bluff & désamorçage',
    description:
      'Chacun reçoit un rôle secret (Démineur ou Poseur de Bombe) toujours protégé par un voile. L’écran central distribue les fils, chacun regarde les siens sur son téléphone avant qu’ils ne se recachent face cachée, puis celui qui a la pince choisit chez quel joueur couper une carte !',
    shortRule:
      'Regarde ton rôle et tes cartes sur ton téléphone avant qu’elles se recachent, repère l’ordre de grandeur des méchants et le nombre de bombes (1 ou 2), puis clique chez un joueur pour couper un fil !',
    minPlayersLabel: '4 à 12 joueurs (dès 3)',
    heroImage: './src/assets/images/hero_timebomb_barak_1796721619245.jpg',
    heroAlt: 'Détective belge en sueur dans une friterie tenant une pince dorée au-dessus d’une bombe en pot de mayonnaise géante',
    accentHex: '#EF4444',
    badgeText: 'Bluff & déminage',
    primaryBtnClass: 'bg-red-500 hover:bg-red-400 text-white',
    activeTabClass: 'bg-red-500 text-white border-red-400 shadow-lg shadow-red-500/25',
    cardBorderClass: 'border-red-400/35',
    highlights: [
      { title: '4 à 12 joueurs · 1 ou 2 Bombes', detail: 'Adapte les équipes et ajoute une 2e bombe pour les grandes tablées !' },
      { title: 'Ballottage gentils / méchants', detail: 'Tu connais l’ordre de grandeur (ex. 2 ou 3, 3 ou 4 méchants) sans certitude totale.' },
      { title: 'Voile & mode carte à poser', detail: 'Rôle caché accessible au toucher, cartes regardées puis retournées face cachée.' },
    ],
    detailedRules: {
      overview:
        'Deux camps cachés s’affrontent en 4 manches rapides : les Démineurs doivent couper autant de Fils Verts qu’il y a de joueurs, tandis que l’équipe Moriarty cherche à faire couper la Bombe ou faire écouler les 4 manches.',
      setup:
        'Tout le monde lit son rôle secret derrière son voile. À chaque manche, l’écran central distribue les cartes sur les téléphones (5 cartes manche 1, puis 4, 3, 2).',
      turnSteps: [
        '1. Regarde puis recache : appuie pour voir quelles cartes tu as en main (ex. 2 Fils Verts, 1 Bombe). Dès que tu relâches ou après quelques secondes, tes cartes se retournent face cachée !',
        '2. Bluff à table : chacun annonce à voix haute ce qu’il prétend avoir devant lui.',
        '3. Coupe ciblée : le détenteur de la Pince ✂️ clique sur le joueur de son choix, puis choisit l’une de ses cartes face cachée.',
        '4. Passage de pince : la personne qui vient d’être coupée récupère la Pince pour le tour suivant.',
      ],
      scoringOrRoles: [
        '🕵️ Démineurs (Sherlock) : gagnent dès que tous les Fils Verts (autant que de joueurs) sont coupés.',
        '💣 Poseurs (Moriarty) : gagnent immédiatement si quelqu’un coupe la Bombe 💣 ou si la 4e manche se termine sans avoir trouvé tous les Fils Verts.',
      ],
      winCondition: 'Trouve tous les Fils Verts avant la fin de la 4e manche sans jamais toucher la Bombe !',
      tips: 'Méfie-toi de celui qui te supplie absolument de couper chez lui… ou qui crie un peu trop fort qu’il n’a que du Neutre !',
    },
  },
  {
    id: 'gartic_phone',
    tabLabel: 'Gartic Phone',
    shortTitle: 'Gartic Barak',
    title: 'Téléphone arabe dessiné au doigt : de la phrase culte au carnage !',
    subtitle: 'Phrases délirantes · Dessin au doigt · Album animé sur TV',
    tagline: 'Écris une phrase · Dessine celle du voisin · Devine son chef-d’œuvre',
    description:
      'Tout le monde écrit une phrase absurde sur son téléphone, puis dessine la phrase reçue avec le doigt, puis essaie de deviner le dessin d’un autre ! À la fin, l’écran central dévoile chaque album étape par étape devant toute la table.',
    shortRule:
      'Écris une phrase folle, dessine au doigt celle qu’on t’envoie, devine les gribouillis suivants, puis mate le désastre étape par étape sur la TV !',
    minPlayersLabel: '3 à 16 joueurs',
    heroImage: './src/assets/images/hero_gartic_barak_1796721619997.jpg',
    heroAlt: 'Gaufre belge à lunettes et pigeon en béret gribouillant des dessins fous dans un café néon',
    accentHex: '#EC4899',
    badgeText: 'Dessin & téléphone arabe',
    primaryBtnClass: 'bg-pink-500 hover:bg-pink-400 text-white',
    activeTabClass: 'bg-pink-500 text-white border-pink-400 shadow-lg shadow-pink-500/25',
    cardBorderClass: 'border-pink-400/35',
    highlights: [
      { title: 'Toile tactile fluide', detail: '6 couleurs, 3 tailles de trait, gomme et annuler sur chaque téléphone.' },
      { title: 'Chaînes automatiques', detail: 'Les carnets tournent sans prise de tête entre tous les joueurs.' },
      { title: 'Album final TV', detail: 'L’animateur fait défiler chaque chaîne étape par étape au rythme des fous rires.' },
    ],
    detailedRules: {
      overview:
        'Le célèbre téléphone arabe dessiné : chaque joueur démarre une histoire qui passe de téléphone en téléphone entre écriture, dessin et devinette.',
      setup: 'Réglez les durées d’écriture et de dessin puis lancez la partie.',
      turnSteps: [
        '1. Écriture : invente une situation improbable sur ton téléphone.',
        '2. Dessin : dessine au doigt la phrase reçue avant la fin du chrono.',
        '3. Devinette : résume en une phrase ce que représente le dessin reçu.',
        '4. Révélation TV : parcourez ensemble chaque album du début à la fin !',
      ],
      scoringOrRoles: [
        'Mode 100 % ambiance : pas d’élimination, tout le monde participe à toutes les étapes en même temps.',
      ],
      winCondition: 'Le vrai gagnant est celui qui déclenche le plus gros fou rire lors de la révélation finale !',
      tips: 'Mieux vaut un bonhomme bâton expressif avec deux détails clés qu’une œuvre d’art inachevée au bout du chrono.',
    },
  },
  {
    id: 'fake_artist',
    tabLabel: 'Faux Artiste',
    shortTitle: 'Faux Artiste',
    title: 'Un trait chacun sur la même toile… qui ne connaît pas le mot secret ?',
    subtitle: 'Toile partagée en direct · 1 seul trait par tour · Vote & dernière chance',
    tagline: 'Tout le monde dessine sur la TV · Le Faux Artiste bluffe à l’aveugle',
    description:
      'Tous les joueurs connaissent le mot secret sauf LE Faux Artiste, qui n’a que la catégorie ! Chacun ajoute à tour de rôle UN seul trait continu sur la toile commune affichée sur la TV. Trop évident, tu aides l’intrus ; trop vague, tu deviens suspect !',
    shortRule:
      'Dessine 1 seul trait continu par tour sur la toile commune sans trahir le mot secret face au Faux Artiste, puis votez pour démasquer l’imposteur !',
    minPlayersLabel: '4 à 12 joueurs (dès 3)',
    heroImage: './src/assets/images/hero_fakeartist_barak_1796721619284.jpg',
    heroAlt: 'Trois peintres en béret autour d’un chevalet pendant qu’un raton laveur à monocle louche sur leur toile',
    accentHex: '#F97316',
    badgeText: 'Dessin & bluff',
    primaryBtnClass: 'bg-orange-400 hover:bg-orange-300 text-slate-950',
    activeTabClass: 'bg-orange-400 text-slate-950 border-orange-300 shadow-lg shadow-orange-500/20',
    cardBorderClass: 'border-orange-400/35',
    highlights: [
      { title: 'Toile live partagée', detail: 'Chaque trait dessiné au doigt apparaît instantanément avec sa couleur sur la TV.' },
      { title: 'Règle du trait unique', detail: 'Impossible de lever le doigt : 1 seul geste continu par tour, en 2 tours.' },
      { title: 'Vol de victoire', detail: 'Démasqué ? Le Faux Artiste peut encore deviner le mot secret pour gagner !' },
    ],
    detailedRules: {
      overview:
        'Inspiré de A Fake Artist Goes to New York : la table coopère sur un dessin collectif en deux tours de traits pendant qu’un intrus improvise sans connaître le sujet.',
      setup: 'Lisez votre carte secrète derrière le voile (Mot ou « Tu es le Faux Artiste »).',
      turnSteps: [
        '1. Carte secrète : les Artistes voient Catégorie + Mot ; le Faux Artiste ne voit que la Catégorie.',
        '2. 2 tours de toile : à ton tour, trace UN seul trait continu dans ta couleur sur ton téléphone.',
        '3. Débat & Vote : votez contre le dessinateur au trait le plus suspect.',
        '4. Dernière chance : si le Faux Artiste est attrapé, il tente de deviner le mot !',
      ],
      scoringOrRoles: [
        '🎨 Artistes : gagnent si le Faux Artiste est démasqué et ne retrouve pas le mot.',
        '🎭 Faux Artiste : gagne s’il échappe au vote OU s’il devine le mot secret.',
      ],
      winCondition: 'Attrapez le Faux Artiste sans lui offrir le mot sur un plateau !',
      tips: 'Ne dessine jamais le détail le plus évident dès le 1er trait : laisse le Faux Artiste patiner d’abord.',
    },
  },
  {
    id: 'jackbox',
    tabLabel: 'BarakBox',
    shortTitle: 'BarakBox · Quiplash',
    title: 'Duels 1v1 de punchlines absurdes façon Jackbox Party Pack !',
    subtitle: 'Prompts belges · Duels anonymes sur TV · Votes du public & Quiplash',
    tagline: '2 phrases à compléter · Duels 1 contre 1 · Votes en direct sur téléphone',
    description:
      'Chaque joueur reçoit 2 situations loufoques à compléter sur son téléphone. Chaque prompt oppose exactement 2 joueurs : leurs réponses anonymes s’affrontent face à face sur l’écran central et toute la table vote pour la plus drôle !',
    shortRule:
      'Écris la réplique la plus drôle à tes 2 questions secrètes, puis vote autour de la table pour départager chaque duel 1v1 sur la TV !',
    minPlayersLabel: '3 à 16 joueurs',
    heroImage: './src/assets/images/hero_jackbox_barak_1796721621681.jpg',
    heroAlt: 'Chou de Bruxelles en costume pailleté animant un duel de buzzers sur scène dans un estaminet',
    accentHex: '#6366F1',
    badgeText: 'Humour & duels 1v1',
    primaryBtnClass: 'bg-indigo-400 hover:bg-indigo-300 text-slate-950',
    activeTabClass: 'bg-indigo-400 text-slate-950 border-indigo-300 shadow-lg shadow-indigo-500/20',
    cardBorderClass: 'border-indigo-400/35',
    highlights: [
      { title: 'Duels 1v1 anonymes', detail: 'Deux réponses s’affichent côte à côte sur la TV avant de révéler leurs auteurs.' },
      { title: 'Bonus Quiplash', detail: 'Fais l’unanimité des votes sur ton duel pour décrocher un gros bonus !' },
      { title: 'Manche finale ×2', detail: 'La dernière manche double tous les points pour renverser le podium.' },
    ],
    detailedRules: {
      overview:
        'Inspiré des Party Packs Jackbox (Quiplash) : aucune bonne réponse, seule la répartie la plus drôle devant tes potes rapporte des points.',
      setup: 'Choisissez le nombre de manches (1 à 4) et lancez la manche.',
      turnSteps: [
        '1. Réponses secrètes : complète tes prompts sur ton téléphone avec une vanne bien sentie.',
        '2. Duels sur TV : les deux réponses d’un même prompt s’affrontent anonymement sur l’écran principal.',
        '3. Vote du public : les autres joueurs votent sur leur téléphone pour leur favorite.',
        '4. Révélation : chaque vote rapporte +100 pts (×2 en manche finale) + bonus BarakBox si 100 % des voix !',
      ],
      scoringOrRoles: [
        '+100 pts par vote reçu (doublés lors de la dernière manche).',
        '+250 pts bonus BarakBox en cas de victoire à l’unanimité (dès 2 votants).',
      ],
      winCondition: 'Cumule le plus de points au terme des manches pour monter sur le trône du comptoir !',
      tips: 'Les vannes privées sur les potes présents autour de la table font presque toujours un carton.',
    },
  },
  {
    id: 'blooket',
    tabLabel: 'Barak’Quest',
    shortTitle: 'Barak’Quest · Blooket',
    title: 'Course aux coffres façon Blooket sur nos 65 000+ questions !',
    subtitle: 'Chacun à son rythme · 3 coffres après chaque bonne réponse · Vols & échanges',
    tagline: 'Réponds vite · Ouvre 1 coffre sur 3 · Double, vole ou échange ton or !',
    description:
      'Pendant le compte à rebours géant sur la TV, chacun enchaîne les questions non-stop sur son téléphone. Chaque bonne réponse ouvre 3 Coffres Mystères : jackpot d’or, ×2, vol de 25 % ou échange complet de score avec le leader !',
    shortRule:
      'Enchaîne les questions sur ton téléphone pour ouvrir des coffres Blooket et voler ou doubler ton score pendant que la course défile en direct sur la TV !',
    minPlayersLabel: '2 à 24 joueurs',
    heroImage: './src/assets/images/hero_blooket_barak_1796721621582.jpg',
    heroAlt: 'Pirate coiffé d’un cône de chantier et chope de bière à lunettes pillant des coffres au trésor dans une taverne',
    accentHex: '#EAB308',
    badgeText: 'Quiz turbo & coffres',
    primaryBtnClass: 'bg-yellow-400 hover:bg-yellow-300 text-slate-950',
    activeTabClass: 'bg-yellow-400 text-slate-950 border-yellow-300 shadow-lg shadow-yellow-500/20',
    cardBorderClass: 'border-yellow-400/35',
    highlights: [
      { title: '65 000+ questions réelles', detail: 'Utilise exactement les catégories sélectionnées pour BarakQuiz.' },
      { title: 'Coffres aléatoires', detail: '+150/+350 or, ×2, Vol de 25 % ou Échange de score avec un rival !' },
      { title: 'Course TV en direct', detail: 'Barres d’or animées et journal des vols en direct sur grand écran.' },
    ],
    detailedRules: {
      overview:
        'Inspiré de Blooket Gold Quest : personne n’attend les autres ! Tu réponds à ton rythme sur ton téléphone et chaque bonne réponse te donne accès à un coffre qui peut tout renverser jusqu’à la dernière seconde.',
      setup: 'Sélectionnez les catégories de questions et la durée totale de la course (1 à 5 min).',
      turnSteps: [
        '1. Question éclair : choisis la bonne réponse parmi A, B, C ou D sur ton téléphone.',
        '2. Coffre Mystère : si c’est juste, clique vite sur 1 des 3 coffres affichés.',
        '3. Coup bas : si tu tires Vol ou Échange, choisis ta victime autour de la table !',
        '4. Sprint final : dès que le chrono TV tombe à 0, le joueur le plus riche gagne !',
      ],
      scoringOrRoles: [
        '💰 Coffres Or : +150 pts, +350 pts ou ×2 sur ton total actuel.',
        '🏴‍☠️ Coffre Pirate : vole 25 % du trésor du joueur de ton choix.',
        '🔄 Coffre Échange : échange tout ton score avec n’importe quel adversaire !',
      ],
      winCondition: 'Termine avec le plus gros tas d’or à la fin du chrono !',
      tips: 'Méfie-toi d’être trop largement premier à 15 secondes de la fin : quelqu’un pourrait tirer un Échange !',
    },
  },
];

// =========================================================================
// MOUTON MOUTON — Prompts + Smart French Normalization & Grouping
// =========================================================================

export const MOUTON_PROMPTS: MoutonPromptItem[] = [
  ...MOUTON_PROMPTS_BANK,
  ...EXTRA_MOUTON_PROMPTS,
];

export const MOUTON_THEME_GROUPS: Array<{ id: string; label: string }> = [
  { id: 'mix', label: 'Tout mélangé (600+ thèmes)' },
  { id: 'apero_belgique', label: 'Friterie, Apéro & Belgique' },
  { id: 'soiree_couple', label: 'Soirée, Potos & Humour' },
  { id: 'harry_disney', label: 'Harry Potter, Disney & Magie' },
  { id: 'pop_cine', label: 'Ciné, Séries, Musique & TV' },
  { id: 'bouffe', label: 'Bouffe, Café & Resto' },
  { id: 'quotidien', label: 'Quotidien, Vacances & Boulot' },
  { id: 'sport_nature', label: 'Sport, Animaux & Nature' },
  { id: 'culture_insolite', label: 'Culture G, Fêtes & Insolite' },
];

export const MOUTON_THEME_CATEGORIES = MOUTON_THEME_GROUPS.filter((g) => g.id !== 'mix');

const MOUTON_GROUP_RULES: Record<string, RegExp> = {
  apero_belgique: /friterie|apéro|baraki|belgique|barbecue/i,
  soiree_couple: /soirée|fête|couple|humour/i,
  harry_disney: /harry potter|disney|mythologie|pop & magie/i,
  pop_cine: /ciné|musique|tv|célébrités/i,
  bouffe: /bouffe|café|restaurant/i,
  quotidien:
    /vacances|voiture|quotidien|maison|courses|tech|travail|boulot|école|vêtements|bricolage|santé|transport/i,
  sport_nature: /\bsport|animaux|nature|jeux/i,
  culture_insolite: /insolite|culture|argent|météo|noël|halloween/i,
};

export function getMoutonPromptsByTheme(themeInput: string | string[]): MoutonPromptItem[] {
  const tokens = (Array.isArray(themeInput)
    ? themeInput
    : typeof themeInput === 'string'
      ? themeInput.split(',')
      : []
  )
    .map((t) => t.trim())
    .filter(Boolean);

  if (tokens.length === 0 || tokens.includes('mix')) {
    return MOUTON_PROMPTS;
  }

  const matched = new Set<MoutonPromptItem>();
  for (const token of tokens) {
    const regex = MOUTON_GROUP_RULES[token];
    if (regex) {
      for (const p of MOUTON_PROMPTS) {
        if (regex.test(p.theme)) matched.add(p);
      }
    } else {
      for (const p of MOUTON_PROMPTS) {
        if (p.theme === token) matched.add(p);
      }
    }
  }

  return matched.size > 0 ? Array.from(matched) : MOUTON_PROMPTS;
}

const FRENCH_STOPWORDS = new Set([
  'le',
  'la',
  'les',
  'l',
  'un',
  'une',
  'des',
  'du',
  'de',
  'd',
  'au',
  'aux',
  'mon',
  'ma',
  'mes',
  'ton',
  'ta',
  'tes',
  'son',
  'sa',
  'ses',
  'chez',
  'sur',
  'dans',
  'pour',
  'en',
  'et',
  'a',
  'ou',
]);

function cleanBaseMoutonText(raw: string): string {
  return (raw || '')
    .toLowerCase()
    .replace(/œ/g, 'oe')
    .replace(/æ/g, 'ae')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/['’`\-_/.,!?"]/g, ' ')
    .replace(/[^a-z0-9\s]/g, ' ')
    .trim();
}

function singularizeFrenchToken(tok: string): string {
  if (tok.length >= 5 && tok.endsWith('eaux')) return tok.slice(0, -1);
  if (tok.length >= 5 && tok.endsWith('aux')) return `${tok.slice(0, -3)}al`;
  if (tok.length >= 4 && tok.endsWith('eux')) return tok.slice(0, -1);
  if (tok.length >= 4 && (tok.endsWith('s') || tok.endsWith('x'))) {
    return tok.slice(0, -1);
  }
  return tok;
}

export function normalizeMoutonAnswer(raw: string): string {
  const cleaned = cleanBaseMoutonText(raw);
  if (!cleaned) return '';
  const tokens = cleaned
    .split(/\s+/)
    .filter((tok) => tok && !FRENCH_STOPWORDS.has(tok))
    .map(singularizeFrenchToken);

  return tokens.join(' ') || cleaned;
}

function phoneticToken(tok: string): string {
  if (!tok) return '';
  let s = tok;
  // Common French pronunciation & spelling equivalences
  s = s.replace(/oign/g, 'oN');
  s = s.replace(/sch|sh|ch/g, 'C');
  s = s.replace(/ph/g, 'f');
  s = s.replace(/qu/g, 'k');
  s = s.replace(/gu(?=[eiy])/g, 'g');
  s = s.replace(/ge(?=[aou])/g, 'j');
  s = s.replace(/gn/g, 'N');
  s = s.replace(/([aeiouy])s([aeiouy])/g, '$1z$2');
  s = s.replace(/ss|sc(?=[eiy])|c(?=[eiy])/g, 's');
  s = s.replace(/ck|c|q/g, 'k');
  s = s.replace(/g(?=[eiy])/g, 'j');
  s = s.replace(/eau|au/g, 'o');
  s = s.replace(/ou/g, 'u');
  s = s.replace(/oi|oy/g, 'W');
  s = s.replace(/oeu|eu/g, 'E');
  s = s.replace(/ai|ei|ey|ay/g, 'e');
  if (s.length >= 4 && s.endsWith('et')) {
    s = `${s.slice(0, -2)}e`;
  }
  s = s.replace(/(ain|aim|ein|in|im|yn|ym)(?![aeiouyh])/g, 'I');
  s = s.replace(/(an|am|en|em)(?![aeiouyh])/g, 'A');
  s = s.replace(/(on|om)(?![aeiouyh])/g, 'O');
  s = s.replace(/y/g, 'i');
  s = s.replace(/h/g, '');
  s = s.replace(/w/g, 'v');
  // Collapse double consonants/vowels (fritte -> frite, mayonaise -> mayonnaise)
  s = s.replace(/(.)\1+/g, '$1');
  // Strip silent trailing 'e' on longer words
  if (s.length >= 4 && s.endsWith('e')) {
    s = s.slice(0, -1);
  }
  // Strip silent trailing consonants on longer French words (chocolat -> chokola)
  if (s.length >= 5 && /[tdpxz]$/.test(s)) {
    s = s.slice(0, -1);
  }
  return s;
}

export function toFrenchPhonetic(norm: string): string {
  if (!norm) return '';
  return norm
    .split(/\s+/)
    .filter(Boolean)
    .map(phoneticToken)
    .join(' ');
}

function damerauLevenshtein(a: string, b: string): number {
  const m = a.length;
  const n = b.length;
  if (m === 0) return n;
  if (n === 0) return m;

  const dp: number[][] = Array.from({ length: m + 1 }, () =>
    new Array<number>(n + 1).fill(0)
  );
  for (let i = 0; i <= m; i++) dp[i][0] = i;
  for (let j = 0; j <= n; j++) dp[0][j] = j;

  for (let i = 1; i <= m; i++) {
    for (let j = 1; j <= n; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      let val = Math.min(
        dp[i - 1][j] + 1,
        dp[i][j - 1] + 1,
        dp[i - 1][j - 1] + cost
      );
      if (
        i > 1 &&
        j > 1 &&
        a[i - 1] === b[j - 2] &&
        a[i - 2] === b[j - 1]
      ) {
        val = Math.min(val, dp[i - 2][j - 2] + cost);
      }
      dp[i][j] = val;
    }
  }
  return dp[m][n];
}

function isNearMatch(a: string, b: string, phonA: string, phonB: string): boolean {
  if (!a || !b) return false;
  if (a === b) return true;

  // Compound spacing & hyphen differences ("coca cola" vs "cocacola", "hot-dog" vs "hotdog")
  const compactA = a.replace(/\s+/g, '');
  const compactB = b.replace(/\s+/g, '');
  if (compactA.length >= 4 && compactA === compactB) return true;

  // Exact French phonetic match (accents, ph/f, qu/c/k, eau/au/o, double letters, silent endings)
  if (phonA.length >= 3 && phonA === phonB) return true;
  const compactPhonA = phonA.replace(/\s+/g, '');
  const compactPhonB = phonB.replace(/\s+/g, '');
  if (compactPhonA.length >= 4 && compactPhonA === compactPhonB) return true;

  // Order-insensitive multi-word match ("frite sauce" vs "sauce frite")
  const wordsA = a.split(/\s+/).filter(Boolean).sort();
  const wordsB = b.split(/\s+/).filter(Boolean).sort();
  if (wordsA.length >= 2 && wordsA.length === wordsB.length) {
    if (wordsA.every((w, i) => w === wordsB[i] || toFrenchPhonetic(w) === toFrenchPhonetic(wordsB[i]))) {
      return true;
    }
  }

  // Fuzzy spelling typos via Damerau-Levenshtein on compact normalized & phonetic forms
  const minNormLen = Math.min(compactA.length, compactB.length);
  if (minNormLen >= 4 && Math.abs(compactA.length - compactB.length) <= 2) {
    const dist = damerauLevenshtein(compactA, compactB);
    if (dist <= 1) {
      if (minNormLen >= 6 || compactPhonA[0] === compactPhonB[0]) {
        return true;
      }
    }
    if (minNormLen >= 7 && dist <= 2) {
      return true;
    }
  }

  const minPhonLen = Math.min(compactPhonA.length, compactPhonB.length);
  if (minPhonLen >= 5 && Math.abs(compactPhonA.length - compactPhonB.length) <= 1) {
    const phonDist = damerauLevenshtein(compactPhonA, compactPhonB);
    if (phonDist <= 1 && compactPhonA[0] === compactPhonB[0]) {
      return true;
    }
  }

  return false;
}

function pickCanonicalMoutonLabel(entries: MoutonAnswerEntry[]): string {
  const counts = new Map<string, { display: string; count: number; score: number }>();
  for (const entry of entries) {
    const trimmed = entry.rawAnswer.trim();
    if (!trimmed) continue;
    const key = trimmed.toLowerCase();
    const hasAccent = /[àâäéèêëîïôöùûüçœæ]/i.test(trimmed) ? 1 : 0;
    const hasMixedOrCap = /^[A-ZÀÂÄÉÈÊËÎÏÔÖÙÛÜÇ]/.test(trimmed) ? 1 : 0;
    const existing = counts.get(key);
    if (existing) {
      existing.count += 1;
    } else {
      counts.set(key, {
        display: trimmed,
        count: 1,
        score: hasAccent * 2 + hasMixedOrCap,
      });
    }
  }
  const ranked = Array.from(counts.values()).sort(
    (a, b) => b.count - a.count || b.score - a.score || b.display.length - a.display.length
  );
  return ranked[0]?.display ?? entries[0].rawAnswer.trim();
}

export function autoGroupMoutonAnswers(entries: MoutonAnswerEntry[]): MoutonAnswerGroup[] {
  const nonEmpty = entries.filter((e) => e.rawAnswer.trim().length > 0);
  const clusters: Array<{
    norms: Array<{ norm: string; phon: string }>;
    entries: MoutonAnswerEntry[];
  }> = [];

  for (const entry of nonEmpty) {
    const norm = normalizeMoutonAnswer(entry.rawAnswer);
    const phon = toFrenchPhonetic(norm);
    const match = clusters.find((c) =>
      c.norms.some((item) => isNearMatch(item.norm, norm, item.phon, phon))
    );
    if (match) {
      match.entries.push(entry);
      match.norms.push({ norm, phon });
    } else {
      clusters.push({ norms: [{ norm, phon }], entries: [entry] });
    }
  }

  return clusters
    .map((cluster, idx) => ({
      id: `grp-${idx + 1}`,
      label: pickCanonicalMoutonLabel(cluster.entries),
      entries: cluster.entries,
      isMajority: false,
      isBlackSheep: false,
    }))
    .sort((a, b) => b.entries.length - a.entries.length);
}

export interface MoutonMergeSuggestion {
  sourceGroupId: string;
  targetGroupId: string;
  sourceLabel: string;
  targetLabel: string;
}

export function findMoutonMergeSuggestions(
  groups: MoutonAnswerGroup[]
): MoutonMergeSuggestion[] {
  if (groups.length < 2) return [];
  const parsed = groups.map((g) => {
    const norm = normalizeMoutonAnswer(g.label);
    const phon = toFrenchPhonetic(norm);
    const tokens = norm.split(/\s+/).filter((t) => t.length >= 3);
    const phonTokens = phon.split(/\s+/).filter((t) => t.length >= 3);
    return { g, norm, phon, compact: norm.replace(/\s+/g, ''), tokens, phonTokens };
  });

  const suggestions: MoutonMergeSuggestion[] = [];
  const usedIds = new Set<string>();

  for (let i = 0; i < parsed.length; i++) {
    if (usedIds.has(parsed[i].g.id)) continue;
    for (let j = i + 1; j < parsed.length; j++) {
      if (usedIds.has(parsed[j].g.id)) continue;
      const a = parsed[i];
      const b = parsed[j];
      if (!a.norm || !b.norm) continue;

      const sharedToken = a.tokens.some((ta) =>
        b.tokens.some(
          (tb) =>
            ta === tb ||
            (ta.length >= 4 && tb.length >= 4 && (ta.startsWith(tb) || tb.startsWith(ta)))
        )
      );
      const sharedPhonToken = a.phonTokens.some((pa) =>
        b.phonTokens.some((pb) => pa.length >= 4 && pb.length >= 4 && pa === pb)
      );
      const closeSpelling =
        Math.min(a.compact.length, b.compact.length) >= 4 &&
        damerauLevenshtein(a.compact, b.compact) <= 2;

      if (sharedToken || sharedPhonToken || closeSpelling) {
        suggestions.push({
          sourceGroupId: b.g.id,
          targetGroupId: a.g.id,
          sourceLabel: b.g.label,
          targetLabel: a.g.label,
        });
        usedIds.add(a.g.id);
        usedIds.add(b.g.id);
        break;
      }
    }
  }
  return suggestions;
}

export function evaluateMoutonGroups(groups: MoutonAnswerGroup[]): {
  evaluatedGroups: MoutonAnswerGroup[];
  roundWinnersIds: string[];
  blackSheepPlayerId: string | null;
} {
  if (groups.length === 0) {
    return { evaluatedGroups: [], roundWinnersIds: [], blackSheepPlayerId: null };
  }

  const maxSize = Math.max(...groups.map((g) => g.entries.length));
  const roundWinnersIds: string[] = [];
  const singletonGroups = groups.filter((g) => g.entries.length === 1);
  // Black sheep only strikes if there is strictly ONE isolated outlier (classic fun tension)
  // AND at least one group formed a herd of >= 2 (or 2+ answers total)
  const blackSheepPlayerId =
    singletonGroups.length === 1 && groups.length >= 2
      ? singletonGroups[0].entries[0].playerId
      : null;

  const evaluatedGroups = groups.map((g) => {
    const isMajority = maxSize >= 2 && g.entries.length === maxSize;
    const isBlackSheep =
      blackSheepPlayerId !== null &&
      g.entries.length === 1 &&
      g.entries[0].playerId === blackSheepPlayerId;

    if (isMajority) {
      g.entries.forEach((e) => roundWinnersIds.push(e.playerId));
    }

    return {
      ...g,
      isMajority,
      isBlackSheep,
    };
  });

  return { evaluatedGroups, roundWinnersIds, blackSheepPlayerId };
}

// =========================================================================
// CODE NAME (CODE BARAK) — 25-Card Grid & Rich French/Belgian Word Pool
// =========================================================================

export const CODENAMES_WORDS: string[] = Array.from(
  new Set([...CODENAMES_WORDS_BANK, ...EXTRA_CODENAMES_WORDS])
);

function shufflePick<T>(arr: T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export const QS_CATEGORY_GROUPS: Array<{ id: string; label: string }> = [
  { id: 'mix', label: 'Tout mélangé (580+ personnages)' },
  { id: 'belgique', label: 'Belgique, BD & Humour' },
  { id: 'cine', label: 'Cinéma, Séries & SF' },
  { id: 'disney', label: 'Disney, Pixar & Animation' },
  { id: 'hp', label: 'Harry Potter & Fantasy' },
  { id: 'musique', label: 'Musique & Chanteurs' },
  { id: 'sport', label: 'Sport & Champions' },
  { id: 'histoire', label: 'Histoire, Science & Web' },
];

export function shuffleQuiSuisJeDeck(
  excludeNames: Set<string> = new Set(),
  categoryInput: string | string[] = 'mix'
): QuiSuisJeCharacterItem[] {
  const catRules: Record<string, RegExp> = {
    belgique: /belgique|bd|dikkenek|ciné culte|humour/i,
    cine: /ciné|star|série|fantasy|littérature|monstres|fiction|humour/i,
    disney: /disney|pixar|animation|animé/i,
    hp: /harry potter|animaux fantastiques|fantasy/i,
    musique: /musique/i,
    sport: /sport/i,
    histoire: /histoire|art|science|espace|folklore|légende|jeux vidéo|cuisine|youtube/i,
  };
  const tokens = (Array.isArray(categoryInput)
    ? categoryInput
    : typeof categoryInput === 'string'
      ? categoryInput.split(',')
      : []
  )
    .map((t) => t.trim())
    .filter(Boolean);
  const useAll = tokens.length === 0 || tokens.includes('mix');
  const activeRegexes = useAll
    ? []
    : tokens.map((t) => catRules[t]).filter((r): r is RegExp => Boolean(r));
  const seen = new Set<string>();
  const pool = QUI_SUIS_JE_CHARACTERS_BANK.filter((item) => {
    const key = item.name.toLowerCase();
    if (seen.has(key) || excludeNames.has(item.name)) return false;
    if (!useAll && activeRegexes.length > 0 && !activeRegexes.some((rx) => rx.test(item.category))) {
      return false;
    }
    seen.add(key);
    return true;
  });
  if (pool.length === 0 && !useAll) {
    return shuffleQuiSuisJeDeck(excludeNames, 'mix');
  }
  return shufflePick(pool);
}

export function generateCodenamesBoard(): {
  boardId: string;
  startingTeam: 'red' | 'blue';
  words: string[];
  colors: CodenamesCardColor[];
} {
  const uniqueWords = Array.from(new Set(CODENAMES_WORDS));
  const pickedWords = shufflePick(uniqueWords).slice(0, 25);
  const startingTeam: 'red' | 'blue' = Math.random() < 0.5 ? 'red' : 'blue';
  const secondTeam: 'red' | 'blue' = startingTeam === 'red' ? 'blue' : 'red';

  const rawColors: CodenamesCardColor[] = [
    ...Array<CodenamesCardColor>(9).fill(startingTeam),
    ...Array<CodenamesCardColor>(8).fill(secondTeam),
    ...Array<CodenamesCardColor>(7).fill('neutral'),
    'assassin',
  ];

  return {
    boardId: `cn-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`,
    startingTeam,
    words: pickedWords,
    colors: shufflePick(rawColors),
  };
}

// =========================================================================
// LOUP-GAROU DE BARAKIVILLE — Roles, Deck Builder & Win Conditions
// =========================================================================

export interface LoupGarouRoleMeta {
  id: LoupGarouRoleId;
  name: string;
  classicName: string;
  emoji: string;
  camp: 'village' | 'loups';
  campLabel: string;
  whenActive: string;
  phoneAction: string;
  winTip: string;
  accentClass: string;
  description: string;
}

export const LOUP_GAROU_ROLES_META: Record<LoupGarouRoleId, LoupGarouRoleMeta> = {
  loup: {
    id: 'loup',
    name: 'Baraki-Garou',
    classicName: 'Loup-Garou',
    emoji: '🐺',
    camp: 'loups',
    campLabel: 'Camp des Loups (Meute)',
    whenActive: 'Chaque nuit · Au 2e Bip des Baraki-Garous',
    phoneAction:
      'Tu ouvres les yeux, repères tes compères affichés sur ton téléphone, envoies si besoin un signal discret (Cible / Danger), puis valides une victime pour la nuit.',
    winTip:
      'Gagne quand le nombre de Baraki-Garous vivants devient supérieur ou égal au nombre de villageois restants. Le jour, ne sur-défends jamais un complice trop grillé.',
    accentClass: 'text-rose-300 border-rose-500/60 bg-rose-950/50',
    description:
      'Chaque nuit, tu te concertes en silence avec ta meute pour croquer un habitué de Barakiville. Le jour, bluffe devant ton verre comme si de rien n’était !',
  },
  voyante: {
    id: 'voyante',
    name: 'Madame Irma d’Outremeuse',
    classicName: 'Voyante',
    emoji: '🔮',
    camp: 'village',
    campLabel: 'Camp du Village',
    whenActive: 'Chaque nuit · Au 2e Bip de la Voyante',
    phoneAction:
      'Tu touches le nom d’un joueur, appuies sur « Consulter son vrai rôle », lis le résultat en secret sur ton écran, puis appuies sur « J’ai vu — Refermer les yeux ».',
    winTip:
      'Oriente le débat du jour grâce aux rôles découverts sans te dévoiler trop tôt, sinon les Baraki-Garous te viseront la nuit suivante.',
    accentClass: 'text-violet-300 border-violet-500/60 bg-violet-950/50',
    description:
      'Chaque nuit, tu consultes ta tasse de café liégeois pour découvrir le vrai rôle secret d’un joueur autour de la table.',
  },
  sorciere: {
    id: 'sorciere',
    name: 'Tonton Pharmacien du Carré',
    classicName: 'Sorcière',
    emoji: '🧪',
    camp: 'village',
    campLabel: 'Camp du Village',
    whenActive: 'Chaque nuit · Au 2e Bip du Pharmacien (après les Loups)',
    phoneAction:
      'Ton téléphone te montre qui les Loups viennent d’attaquer. Tu peux soit « Sauver » la victime (1 fois par partie), soit « Empoisonner » un suspect (1 fois par partie), soit « Ne rien faire ».',
    winTip:
      'Tu n’as qu’une seule potion de vie et une seule potion de poison pour toute la partie : garde-les pour sauver un rôle précieux ou éliminer un loup presque certain.',
    accentClass: 'text-emerald-300 border-emerald-500/60 bg-emerald-950/50',
    description:
      'Tu possèdes 1 Potion Chouffe-Vie (pour réanimer la cible des loups) et 1 Spéciale Rincette empoisonnée pour éliminer un suspect la nuit.',
  },
  chasseur: {
    id: 'chasseur',
    name: 'Garde-Chasse des Ardennes',
    classicName: 'Chasseur',
    emoji: '🔫',
    camp: 'village',
    campLabel: 'Camp du Village',
    whenActive: 'À ta mort uniquement (Nuit ou Vote du jour)',
    phoneAction:
      'Dès que tu es éliminé, la partie marque une pause et ton téléphone te propose de désigner un joueur vivant à abattre immédiatement dans ton dernier souffle.',
    winTip:
      'Observe bien les votes et les regards : même si on t’élimine, ton dernier tir peut renverser la partie en supprimant un Baraki-Garou.',
    accentClass: 'text-amber-300 border-amber-500/60 bg-amber-950/50',
    description:
      'Si les loups ou le tribunal du village te suppriment, tu dégaines dans ton dernier souffle pour emporter un joueur de ton choix !',
  },
  cupidon: {
    id: 'cupidon',
    name: 'Cupidon de Kermesse',
    classicName: 'Cupidon',
    emoji: '💘',
    camp: 'village',
    campLabel: 'Camp du Village',
    whenActive: 'Nuit 1 uniquement · Au 2e Bip de Cupidon',
    phoneAction:
      'La 1re nuit, tu sélectionnes 2 joueurs différents (tu peux t’inclure) puis tu valides le couple. Les 2 amoureux reçoivent ensuite leur lien secret dans leur carte.',
    winTip:
      'Si un des deux amoureux meurt (de nuit ou au vote), l’autre meurt aussitôt de chagrin. Si tu unis un Loup et un Villageois, ils devront se protéger mutuellement !',
    accentClass: 'text-pink-300 border-pink-500/60 bg-pink-950/50',
    description:
      'La 1re nuit, tu unis 2 joueurs par un coup de foudre de la Foire d’Octobre : si l’un tombe, l’autre meurt de chagrin.',
  },
  salvateur: {
    id: 'salvateur',
    name: 'Le Videur du Carré',
    classicName: 'Salvateur',
    emoji: '🛡️',
    camp: 'village',
    campLabel: 'Camp du Village',
    whenActive: 'Chaque nuit · Au 2e Bip du Videur (avant les Loups)',
    phoneAction:
      'Tu choisis un joueur vivant (ou toi-même) à protéger contre les Baraki-Garous pour cette nuit. La personne protégée la nuit précédente apparaît grisée et bloquée.',
    winTip:
      'Si tu devines qui la meute va cibler, son attaque échoue sans que le Pharmacien ait besoin de dépenser sa potion de vie.',
    accentClass: 'text-cyan-300 border-cyan-500/60 bg-cyan-950/50',
    description:
      'Chaque nuit avant les loups, tu places un joueur (même toi-même) sous ta protection contre la meute — mais jamais la même personne deux nuits de suite.',
  },
  corbeau: {
    id: 'corbeau',
    name: 'Le Corbeau de Wallonie',
    classicName: 'Corbeau',
    emoji: '🐦‍⬛',
    camp: 'village',
    campLabel: 'Camp du Village',
    whenActive: 'Chaque nuit · Au 2e Bip du Corbeau (facultatif)',
    phoneAction:
      'Tu choisis un suspect à pénaliser pour le tribunal du matin (+2 voix contre lui dès l’ouverture du vote), ou tu appuies sur « Ne marquer personne » si tu veux passer.',
    winTip:
      'Pratique pour faire pencher la balance contre un suspect qui esquive les débats ou briser une égalité en faveur du village.',
    accentClass: 'text-indigo-300 border-indigo-500/60 bg-indigo-950/50',
    description:
      'Chaque nuit, tu désignes un joueur suspect qui débutera le vote du village avec +2 voix de pénalité contre lui !',
  },
  ancien: {
    id: 'ancien',
    name: 'Le Doyen de la Batte',
    classicName: 'Ancien',
    emoji: '👴',
    camp: 'village',
    campLabel: 'Camp du Village',
    whenActive: 'Pouvoir passif · Aucun réveil nocturne',
    phoneAction:
      'Rien à valider la nuit : si les Baraki-Garous t’attaquent pour la 1re fois, tu survis automatiquement au réveil sans utiliser de potion !',
    winTip:
      'Ton bouclier de vie ne protège qu’une seule fois contre les Loups : il ne te sauve ni du poison du Pharmacien, ni du vote du village, ni d’une 2e attaque.',
    accentClass: 'text-orange-300 border-orange-500/60 bg-orange-950/50',
    description:
      'Ta carcasse légendaire encaisse automatiquement la 1re attaque nocturne des Baraki-Garous sans mourir ! Mais attention au vote du jour ou au poison.',
  },
  petite_fille: {
    id: 'petite_fille',
    name: 'La Commère du Balcon',
    classicName: 'Petite Fille',
    emoji: '👀',
    camp: 'village',
    campLabel: 'Camp du Village',
    whenActive: 'Automatique pendant la nuit · À lire en secret dans ta carte',
    phoneAction:
      'Tu gardes les yeux fermés comme les villageois, puis au matin (ou en ouvrant discrètement ton voile secret) tu retrouves un tuyau citant 2 prénoms dont 1 vrai Baraki-Garou.',
    winTip:
      'Croise tes tuyaux nuit après nuit : si un prénom revient deux nuits de suite dans tes indices, tu tiens probablement un vrai Baraki-Garou !',
    accentClass: 'text-teal-300 border-teal-500/60 bg-teal-950/50',
    description:
      'Chaque nuit pendant le tour des Baraki-Garous, tu épies discrètement par la fenêtre et reçois un tuyau avec 2 suspects dont 1 vrai Loup !',
  },
  villageois: {
    id: 'villageois',
    name: 'Pilier de Comptoir',
    classicName: 'Simple Villageois',
    emoji: '🍺',
    camp: 'village',
    campLabel: 'Camp du Village',
    whenActive: 'Jour uniquement · Débat et vote au bûcher',
    phoneAction:
      'La nuit, tu gardes les yeux fermés. Le jour, tu utilises ton carnet de soupçons privé sur ton téléphone si tu veux, puis tu votes au bûcher.',
    winTip:
      'Pas besoin de pouvoir spécial pour gagner : repère les silences gênés, les votes coordonnés et protège les rôles clés lors des débats.',
    accentClass: 'text-sky-300 border-sky-500/60 bg-sky-950/50',
    description:
      'Aucun pouvoir nocturne, juste ton flair légendaire de comptoir, ton sens de l’observation et ton vote de jour pour débusquer les Baraki-Garous !',
  },
};

export type LgSpecialRoleKey = keyof PartyConfig['lgRoles'];

export const LG_ROLE_PRIORITY_ORDER: Array<{
  key: LgSpecialRoleKey;
  priority: number;
  label: string;
  minPlayersRecommended: number;
  reason: string;
}> = [
  {
    key: 'voyante',
    priority: 1,
    label: '🔮 Madame Irma (Voyante)',
    minPlayersRecommended: 4,
    reason: 'Indispensable dès 4 joueurs : donne de vraies infos au village sans ralentir.',
  },
  {
    key: 'sorciere',
    priority: 2,
    label: '🧪 Tonton Pharmacien (Sorcière)',
    minPlayersRecommended: 5,
    reason: 'Crée les meilleurs rebondissements avec ses 2 potions (sauver / empoisonner).',
  },
  {
    key: 'chasseur',
    priority: 3,
    label: '🔫 Garde-Chasse (Chasseur)',
    minPlayersRecommended: 6,
    reason: 'Zéro temps de nuit ajouté et un dernier tir décisif à sa mort.',
  },
  {
    key: 'salvateur',
    priority: 4,
    label: '🛡️ Le Videur du Carré (Salvateur)',
    minPlayersRecommended: 7,
    reason: 'Protège les rôles clés la nuit et économise la potion de soin.',
  },
  {
    key: 'cupidon',
    priority: 5,
    label: '💘 Cupidon de Kermesse',
    minPlayersRecommended: 8,
    reason: 'N’agit que la 1re nuit et crée des alliances secrètes entre amoureux.',
  },
  {
    key: 'corbeau',
    priority: 6,
    label: '🐦‍⬛ Le Corbeau de Wallonie',
    minPlayersRecommended: 9,
    reason: 'Brise les votes indécis à grande table avec +2 voix de suspicion.',
  },
  {
    key: 'petite_fille',
    priority: 7,
    label: '👀 La Commère du Balcon (Petite Fille)',
    minPlayersRecommended: 10,
    reason: 'Reçoit automatiquement un tuyau à 2 prénoms dont 1 vrai Loup.',
  },
  {
    key: 'ancien',
    priority: 8,
    label: '👴 Le Doyen de la Batte (Ancien)',
    minPlayersRecommended: 11,
    reason: 'Encaisse 1 attaque de Loups : idéal uniquement à partir de 10-11 joueurs.',
  },
];

export function getRecommendedLgComposition(playerCount: number): {
  playerCount: number;
  wolfCount: number;
  specialCount: number;
  villagerCount: number;
  roles: PartyConfig['lgRoles'];
  summary: string;
} {
  const n = Math.max(3, Math.floor(playerCount));
  const wolfCount = n >= 15 ? 4 : n >= 11 ? 3 : n >= 6 ? 2 : 1;
  const specialCount =
    n <= 3
      ? 1
      : n === 4
        ? 1
        : n === 5
          ? 2
          : n <= 7
            ? 3
            : n <= 9
              ? 4
              : n <= 11
                ? 5
                : n <= 13
                  ? 6
                  : n === 14
                    ? 7
                    : 8;

  const roles: PartyConfig['lgRoles'] = {
    voyante: false,
    sorciere: false,
    chasseur: false,
    cupidon: false,
    salvateur: false,
    corbeau: false,
    ancien: false,
    petite_fille: false,
  };
  for (let i = 0; i < Math.min(specialCount, LG_ROLE_PRIORITY_ORDER.length); i++) {
    roles[LG_ROLE_PRIORITY_ORDER[i].key] = true;
  }
  const actualSpecials = Math.min(specialCount, Math.max(0, n - wolfCount));
  const villagerCount = Math.max(0, n - wolfCount - actualSpecials);
  return {
    playerCount: n,
    wolfCount,
    specialCount: actualSpecials,
    villagerCount,
    roles,
    summary: `${wolfCount} Loup${wolfCount > 1 ? 's' : ''} · ${actualSpecials} rôle${actualSpecials > 1 ? 's' : ''} spécial${actualSpecials > 1 ? 'aux' : ''} · ${villagerCount} Villageois`,
  };
}

export function assignLoupGarouRoles(
  playerIds: string[],
  enabled: {
    voyante: boolean;
    sorciere: boolean;
    chasseur: boolean;
    cupidon: boolean;
    salvateur?: boolean;
    corbeau?: boolean;
    ancien?: boolean;
    petite_fille?: boolean;
  },
  forcedWolfCount = 0
): Record<string, LoupGarouRoleId> {
  const n = playerIds.length;
  const defaultWolves = n >= 15 ? 4 : n >= 11 ? 3 : n >= 6 ? 2 : 1;
  const maxAllowedWolves = Math.max(1, n - 1);
  const wolfCount =
    forcedWolfCount > 0 ? Math.min(maxAllowedWolves, forcedWolfCount) : defaultWolves;
  const deck: LoupGarouRoleId[] = Array<LoupGarouRoleId>(wolfCount).fill('loup');

  if (enabled.voyante && deck.length < n) deck.push('voyante');
  if (enabled.sorciere && deck.length < n) deck.push('sorciere');
  if (enabled.chasseur && deck.length < n) deck.push('chasseur');
  if (enabled.salvateur && deck.length < n) deck.push('salvateur');
  if (enabled.cupidon && deck.length < n) deck.push('cupidon');
  if (enabled.corbeau && deck.length < n) deck.push('corbeau');
  if (enabled.petite_fille && deck.length < n) deck.push('petite_fille');
  if (enabled.ancien && deck.length < n) deck.push('ancien');

  while (deck.length < n) {
    deck.push('villageois');
  }

  const shuffledRoles = shufflePick(deck);
  const result: Record<string, LoupGarouRoleId> = {};
  playerIds.forEach((pid, idx) => {
    result[pid] = shuffledRoles[idx];
  });
  return result;
}

export function buildLgPetiteFilleClue(
  players: Array<{ id: string; name: string; alive: boolean }>,
  roles: Record<string, LoupGarouRoleId>,
  petiteFilleId: string
): string | null {
  const aliveWolves = players.filter((p) => p.alive && roles[p.id] === 'loup');
  const aliveVillagers = players.filter(
    (p) => p.alive && p.id !== petiteFilleId && roles[p.id] !== 'loup'
  );
  if (aliveWolves.length === 0) return null;
  const wolf = aliveWolves[Math.floor(Math.random() * aliveWolves.length)];
  if (aliveVillagers.length === 0) {
    return `👀 Tuyau du Balcon : tu as entendu ${wolf.name} rôder près des poubelles !`;
  }
  const decoy = aliveVillagers[Math.floor(Math.random() * aliveVillagers.length)];
  const pair = Math.random() < 0.5 ? [wolf.name, decoy.name] : [decoy.name, wolf.name];
  return `👀 Tuyau du Balcon : tu as entendu craquer des griffes du côté de ${pair[0]} ou ${pair[1]} (l’un des deux est Baraki-Garou) !`;
}

export function lgStageRequiredRole(stage: LoupGarouStage): LoupGarouRoleId | null {
  switch (stage) {
    case 'NIGHT_CUPIDON':
      return 'cupidon';
    case 'NIGHT_SALVATEUR':
      return 'salvateur';
    case 'NIGHT_VOYANTE':
      return 'voyante';
    case 'NIGHT_LOUPS':
      return 'loup';
    case 'NIGHT_SORCIERE':
      return 'sorciere';
    case 'NIGHT_CORBEAU':
      return 'corbeau';
    case 'NIGHT_WOLFY':
      return null;
    default:
      return null;
  }
}

export function buildLgRitualState(
  beat: LgRitualBeat,
  targetStage: LoupGarouStage | 'RESOLVE_DAWN',
  cfg: PartyConfig,
  prevSeq = 0,
  nightNumber = 1,
  fromReopenMusic = false
): LgRitualState {
  const now = Date.now();
  const stories = LOUP_GAROU_NARRATIVE_CATALOG.roleWakeStories;
  const roleCopy =
    targetStage !== 'RESOLVE_DAWN' && targetStage in stories
      ? stories[targetStage as keyof typeof stories]
      : {
          roleLabel: 'Le village de Barakiville',
          wakeTitle: '👁️ Ouverture des yeux',
          wakeBody: 'Effectue ton choix sur ton téléphone puis valide pour refermer les yeux.',
          ouftiStory:
            'Dans le brouillard de la Meuse, un bruit feutré annonce qu’il se passe quelque chose à Barakiville…',
        };

  const closeCountdownMs = (cfg.lgCloseCountdownSec ?? 7) * 1000;
  const closeWaitMs = (cfg.lgCloseWaitSec ?? 10) * 1000;
  const recloseWaitMs = (cfg.lgRecloseWaitSec ?? 5) * 1000;
  const seq = prevSeq + 1;

  switch (beat) {
    case 'PREP_CLOSE':
      return {
        beat: 'PREP_CLOSE',
        endsAt: now + closeCountdownMs,
        pendingTargetStage: targetStage,
        announcementTitle: `🌙 Nuit ${nightNumber} · À 0 (1er Bip), fermez tous les yeux !`,
        announcementBody: `👀 Lisez bien avant le 1er Bip : au 2e Bip, seul(e) ${roleCopy.roleLabel} ouvrira les yeux et validera sur son téléphone.`,
        ouftiStoryLine: pickLgRandomLine(
          LOUP_GAROU_NARRATIVE_CATALOG.sleepPrompts,
          'Tout Barakiville ferme les yeux…'
        ),
        audioCue: 'none',
        cueSeq: seq,
      };
    case 'EYES_CLOSED':
      return {
        beat: 'EYES_CLOSED',
        endsAt: now + closeWaitMs,
        pendingTargetStage: targetStage,
        announcementTitle: '🙈 1er Bip ! Tout le monde ferme les yeux !',
        announcementBody: `Chut… Silence total (${cfg.lgCloseWaitSec ?? 10} s). Au 2e Bip, seul(e) ${roleCopy.roleLabel} ouvre les yeux et agit sur son téléphone.`,
        ouftiStoryLine: roleCopy.ouftiStory,
        audioCue: 'bip_close',
        cueSeq: seq,
      };
    case 'ROLE_ACTIVE':
      return {
        beat: 'ROLE_ACTIVE',
        endsAt: cfg.lgPhaseTimerSec > 0 ? now + cfg.lgPhaseTimerSec * 1000 : null,
        pendingTargetStage: targetStage,
        announcementTitle: roleCopy.wakeTitle,
        announcementBody: `${roleCopy.wakeBody} (Validation depuis le téléphone du rôle appelé.)`,
        ouftiStoryLine: roleCopy.ouftiStory,
        audioCue: 'bip_wake',
        cueSeq: seq,
      };
    case 'RECLOSING_WAIT':
      return {
        beat: 'RECLOSING_WAIT',
        endsAt: now + recloseWaitMs,
        pendingTargetStage: targetStage,
        announcementTitle: `🙈 Validé sur téléphone ! ${roleCopy.roleLabel} referme les yeux…`,
        announcementBody: `Gardez tous les yeux fermés : 3e Bip dans ${cfg.lgRecloseWaitSec ?? 5} secondes.`,
        ouftiStoryLine:
          'Des pas silencieux s’éloignent sur les pavés humides de Barakiville… Plus personne ne bouge.',
        audioCue: 'none',
        cueSeq: seq,
      };
    case 'INTERMISSION_REOPEN':
      return {
        beat: 'INTERMISSION_REOPEN',
        endsAt: now + closeCountdownMs,
        pendingTargetStage: targetStage,
        announcementTitle: `👀 3e Bip ! Rouvrez les yeux · Prochain rôle au 2e Bip : ${roleCopy.roleLabel}`,
        announcementBody: `Tout le monde regarde l’écran et lit le prochain rôle qui agira au 2e Bip : ${roleCopy.roleLabel}. Compte à rebours avant le 1er Bip !`,
        ouftiStoryLine: `Tout le village cligne des yeux pour lire la suite… Prochain réveil au 2e Bip : ${roleCopy.roleLabel} !`,
        audioCue: 'bip_reclose',
        cueSeq: seq,
      };
    case 'DAWN_COUNTDOWN':
      return {
        beat: 'DAWN_COUNTDOWN',
        endsAt: now + 4000,
        pendingTargetStage: 'RESOLVE_DAWN',
        announcementTitle: '🌅 3e Bip ! La nuit touche à sa fin…',
        announcementBody:
          'Préparez-vous à rouvrir les yeux au chant du coq wallon pour découvrir les nouvelles du matin !',
        ouftiStoryLine:
          'Les premières lueurs de l’aube pointent sur la Meuse… Le café et les boulets vont réchauffer les survivants !',
        audioCue: 'bip_reclose',
        cueSeq: seq,
      };
    case 'DAWN_AWAKE':
    default:
      return {
        beat: 'DAWN_AWAKE',
        endsAt: null,
        pendingTargetStage: 'RESOLVE_DAWN',
        announcementTitle: '🐓 Cocorico Oufti ! Tout le monde rouvre les yeux !',
        announcementBody: 'Voici ce qu’il s’est passé cette nuit à Barakiville-sur-Meuse…',
        ouftiStoryLine:
          'Le jour se lève enfin sur la taverne ! Regardez qui a survécu autour de la table.',
        audioCue: 'heavy_music',
        cueSeq: seq,
      };
  }
}

export function evaluateLoupGarouVictory(
  players: Array<{ id: string; alive: boolean; role: LoupGarouRoleId }>,
  lovers: [string, string] | null
): { winnerSide: 'village' | 'loups' | 'amoureux' | 'egalite'; winReason: string } | null {
  const alive = players.filter((p) => p.alive);
  if (alive.length === 0) {
    return {
      winnerSide: 'egalite',
      winReason: 'Tout le village de Barakiville a péri ! Match nul tragique.',
    };
  }

  if (
    lovers &&
    alive.length === 2 &&
    alive.some((p) => p.id === lovers[0]) &&
    alive.some((p) => p.id === lovers[1])
  ) {
    return {
      winnerSide: 'amoureux',
      winReason: 'Seuls les deux Amoureux ont survécu à la nuit et au village !',
    };
  }

  const aliveWolves = alive.filter((p) => p.role === 'loup').length;
  const aliveVillagers = alive.length - aliveWolves;

  if (aliveWolves === 0) {
    return {
      winnerSide: 'village',
      winReason: 'Tous les Baraki-Garous ont été démasqués : la taverne est sauvée !',
    };
  }

  if (aliveWolves >= aliveVillagers) {
    return {
      winnerSide: 'loups',
      winReason: 'Les Baraki-Garous sont désormais en majorité dans Barakiville !',
    };
  }

  return null;
}

// =========================================================================
// L'IMPOSTEUR (Undercover / Mr. White) — Word Pairs, Roles & Victory
// =========================================================================

export const IMPOSTEUR_THEMES: Array<{ id: string; label: string }> = [
  { id: 'mix', label: 'Tout mélangé (380+ paires)' },
  { id: 'Belgique, Friterie & Apéro', label: 'Belgique, Friterie & Apéro' },
  { id: 'Ciné, Séries & Pop', label: 'Ciné, Séries & Pop' },
  { id: 'Bouffe & Boissons', label: 'Bouffe & Boissons' },
  { id: 'Vie Quotidienne & Objets', label: 'Vie Quotidienne & Objets' },
  { id: 'Sports, Lieux & Animaux', label: 'Sports, Lieux & Animaux' },
];

export const IMPOSTEUR_ROLES_META: Record<
  ImposteurRoleId,
  { id: ImposteurRoleId; name: string; emoji: string; badgeClass: string; description: string }
> = {
  civil: {
    id: 'civil',
    name: 'Civil',
    emoji: '🍺',
    badgeClass: 'text-emerald-300 border-emerald-500/60 bg-emerald-950/50',
    description:
      'Tu possèdes le vrai mot du village ! Donne un indice assez clair pour tes alliés, mais pas trop évident pour éviter d’aider Mr. White.',
  },
  imposteur: {
    id: 'imposteur',
    name: 'L’Imposteur',
    emoji: '🕵️‍♂️',
    badgeClass: 'text-cyan-300 border-cyan-500/60 bg-cyan-950/50',
    description:
      'Ton mot est très proche de celui des Civils mais différent ! Écoute les indices autour de la table et fonds-toi dans le décor.',
  },
  mr_white: {
    id: 'mr_white',
    name: 'Mr. White',
    emoji: '❓',
    badgeClass: 'text-rose-300 border-rose-500/60 bg-rose-950/50',
    description:
      'Tu n’as AUCUN mot secret ! Bluffe grâce aux indices des autres. Si tu es éliminé, tu as 1 chance de deviner le mot du village pour voler la victoire !',
  },
};

export function pickImposteurPair(
  themeInput: string | string[] = 'mix',
  excludeVillageWords: Set<string> = new Set()
): ImposteurWordPairSeed {
  const tokens = (Array.isArray(themeInput)
    ? themeInput
    : typeof themeInput === 'string'
      ? themeInput.split(',')
      : []
  )
    .map((t) => t.trim())
    .filter(Boolean);
  const useAll = tokens.length === 0 || tokens.includes('mix');
  const byTheme = !useAll
    ? IMPOSTEUR_WORDS_BANK.filter((p) => tokens.includes(p.theme))
    : IMPOSTEUR_WORDS_BANK;
  const basePool = byTheme.length > 0 ? byTheme : IMPOSTEUR_WORDS_BANK;
  const freshPool = basePool.filter(
    (p) => !excludeVillageWords.has(p.villageWord) && !excludeVillageWords.has(p.imposteurWord)
  );
  const pool = freshPool.length > 0 ? freshPool : basePool;
  const picked = pool[Math.floor(Math.random() * pool.length)];
  // Randomly swap direction half the time for infinite replayability
  if (Math.random() < 0.5) {
    return {
      theme: picked.theme,
      villageWord: picked.imposteurWord,
      imposteurWord: picked.villageWord,
    };
  }
  return picked;
}

export function getRecommendedImposteurSetup(playerCount: number): {
  minIntruders: number;
  maxIntruders: number;
  label: string;
  hint: string;
} {
  const n = Math.max(3, Math.floor(playerCount));
  if (n <= 4) {
    return { minIntruders: 1, maxIntruders: 1, label: '1 intrus', hint: 'Idéal à 3–4 j. (min. 2 Civils respecté)' };
  }
  if (n <= 6) {
    return { minIntruders: 1, maxIntruders: 2, label: '1 ou 2 intrus', hint: 'Équilibre nerveux à 5–6 j. (1 ou 2 aléatoire)' };
  }
  if (n <= 9) {
    return { minIntruders: 2, maxIntruders: 3, label: '2 ou 3 intrus', hint: 'Parfait à 7–9 j. : 2 ou 3 intrus selon la manche' };
  }
  if (n <= 12) {
    return { minIntruders: 3, maxIntruders: 4, label: '3 ou 4 intrus', hint: 'Grande tablée : garde du suspense sans déséquilibrer' };
  }
  return { minIntruders: 4, maxIntruders: 5, label: '4 ou 5 intrus', hint: 'Très grande tablée (13+ j.)' };
}

export function getImposteurBalanceLimits(
  playerCount: number,
  forcedMinOrFixed = 0,
  includeMrWhite = true,
  forcedMax?: number,
  mode?: 'impostor_only' | 'mr_white_only' | 'mix',
  randomPickWithinRange = false
): {
  civilCount: number;
  impCount: number;
  mrWhiteCount: number;
  minTotalIntruders: number;
  maxConfiguredIntruders: number;
  maxTotalIntruders: number;
  canHaveMrWhite: boolean;
} {
  const n = Math.max(0, Math.floor(playerCount));
  if (n < 3) {
    return {
      civilCount: n,
      impCount: 0,
      mrWhiteCount: 0,
      minTotalIntruders: 0,
      maxConfiguredIntruders: 0,
      maxTotalIntruders: 0,
      canHaveMrWhite: false,
    };
  }
  // Règle stricte : minimum 2 Civils ET au maximum 1 intrus (Imposteurs + Mr. White) de moins que de Civils.
  const maxTotalIntruders = Math.max(1, Math.min(n - 2, Math.floor((n - 1) / 2)));
  const effectiveMode: 'impostor_only' | 'mr_white_only' | 'mix' =
    mode ?? (includeMrWhite ? 'mix' : 'impostor_only');
  const rec = getRecommendedImposteurSetup(n);

  const reqMinRaw = forcedMinOrFixed > 0 ? forcedMinOrFixed : rec.minIntruders;
  const reqMaxRaw =
    typeof forcedMax === 'number' && forcedMax > 0
      ? forcedMax
      : forcedMinOrFixed > 0
        ? forcedMinOrFixed
        : rec.maxIntruders;

  const minClamped = Math.max(1, Math.min(maxTotalIntruders, Math.min(reqMinRaw, reqMaxRaw)));
  const maxClamped = Math.max(minClamped, Math.min(maxTotalIntruders, Math.max(reqMinRaw, reqMaxRaw)));

  const totalChosen = randomPickWithinRange
    ? minClamped + Math.floor(Math.random() * (maxClamped - minClamped + 1))
    : minClamped;

  let impCount = 0;
  let mrWhiteCount = 0;

  if (effectiveMode === 'mr_white_only') {
    impCount = 0;
    mrWhiteCount = totalChosen;
  } else if (effectiveMode === 'impostor_only') {
    impCount = totalChosen;
    mrWhiteCount = 0;
  } else {
    // Mix mode: if total >= 2, include 1 Mr. White (or 2 if total >= 4) and rest Imposteurs
    if (totalChosen >= 4) {
      mrWhiteCount = 2;
      impCount = totalChosen - 2;
    } else if (totalChosen >= 2) {
      mrWhiteCount = 1;
      impCount = totalChosen - 1;
    } else {
      impCount = 1;
      mrWhiteCount = 0;
    }
  }

  const civilCount = n - impCount - mrWhiteCount;
  return {
    civilCount,
    impCount,
    mrWhiteCount,
    minTotalIntruders: minClamped,
    maxConfiguredIntruders: maxClamped,
    maxTotalIntruders,
    canHaveMrWhite: effectiveMode === 'mr_white_only' || maxTotalIntruders >= 2,
  };
}

export function assignImposteurRoles(
  playerIds: string[],
  forcedMinOrFixed = 0,
  includeMrWhite = true,
  forcedMax?: number,
  mode?: 'impostor_only' | 'mr_white_only' | 'mix'
): Record<string, ImposteurRoleId> {
  const n = playerIds.length;
  const { impCount, mrWhiteCount } = getImposteurBalanceLimits(
    n,
    forcedMinOrFixed,
    includeMrWhite,
    forcedMax,
    mode,
    true
  );

  const deck: ImposteurRoleId[] = [
    ...Array<ImposteurRoleId>(impCount).fill('imposteur'),
    ...Array<ImposteurRoleId>(mrWhiteCount).fill('mr_white'),
  ];
  while (deck.length < n) {
    deck.push('civil');
  }

  const shuffled = shufflePick(deck);
  const result: Record<string, ImposteurRoleId> = {};
  playerIds.forEach((pid, idx) => {
    result[pid] = shuffled[idx];
  });
  return result;
}

export function normalizeImposteurWord(raw: string): string {
  return (raw || '')
    .toLowerCase()
    .replace(/œ/g, 'oe')
    .replace(/æ/g, 'ae')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

export function evaluateImposteurVictory(
  players: Array<{ id: string; alive: boolean; role: ImposteurRoleId }>
): { winnerSide: 'civils' | 'imposteurs'; winReason: string } | null {
  const alive = players.filter((p) => p.alive);
  const aliveCivils = alive.filter((p) => p.role === 'civil').length;
  const aliveIntruders = alive.filter((p) => p.role !== 'civil').length;

  if (aliveIntruders === 0) {
    return {
      winnerSide: 'civils',
      winReason: 'Tous les Imposteurs et Mr. White ont été démasqués ! Le village l’emporte.',
    };
  }
  if (aliveCivils <= 1 || aliveIntruders >= aliveCivils) {
    return {
      winnerSide: 'imposteurs',
      winReason:
        'Les Imposteurs ont réussi à passer sous le radar jusqu’à prendre la majorité autour de la table !',
    };
  }
  return null;
}
