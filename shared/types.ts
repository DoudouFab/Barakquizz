export type CategoryId =
  | 'beauf'
  | 'culture_g'
  | 'apero'
  | 'insolite'
  | 'faits_insolites'
  | 'blagues_tonton'
  | 'questions_wtf'
  | 'humour_noir'
  | 'pop_culture'
  | 'musique'
  | 'sport_jeux'
  | 'histoire_geo'
  | 'replique_culte'
  | 'disney'
  | 'lois_belges'
  | 'science_fiction'
  | 'mythes_legendes'
  | 'trucs_fille'
  | 'trucs_mec'
  | 'custom';

export interface CategoryMeta {
  id: CategoryId;
  label: string;
  shortLabel: string;
  description: string;
  accentColor: string;
}

export type DifficultyLevel = 'facile' | 'moyen' | 'difficile';
export type DifficultyFilter = 'mix' | DifficultyLevel;

export interface Question {
  id: string;
  category: CategoryId;
  subType?: string;
  theme?: string;
  difficulty?: DifficultyLevel;
  prompt: string;
  options: string[];
  correctIndex: 0 | 1 | 2 | 3;
  punchline: string;
}

export interface PublicQuestion {
  id: string;
  category: CategoryId;
  theme: string;
  difficulty?: DifficultyLevel;
  prompt: string;
  options: string[];
  isSubsidiary?: boolean;
}

export interface CatalogSummary {
  totalCount: number;
  byCategory: Record<string, number>;
  byDifficulty: Record<DifficultyLevel, number>;
  recentHistorySize: number;
  recentHistoryLimit: number;
}

export type GamePhase =
  | 'LOBBY'
  | 'QUESTION_INTRO'
  | 'QUESTION_ACTIVE'
  | 'QUESTION_REVEAL'
  | 'LEADERBOARD'
  | 'PODIUM';

export type ScoringMode = 'apero_speed' | 'classic';

export type SpecialRoundType =
  | 'normal'
  | 'bet'
  | 'subsidiary'
  | 'sudden_death'
  | 'double';

export interface PlayerAnswerRecord {
  questionIndex: number;
  answerIndex: number | null;
  correct: boolean | null;
  passed: boolean;
  pointsEarned: number;
}

export interface PodiumQuestionRecap {
  index: number;
  id: string;
  category: CategoryId;
  theme: string;
  prompt: string;
  options: [string, string, string, string];
  correctIndex: 0 | 1 | 2 | 3;
  punchline: string;
  specialRound: SpecialRoundType;
}

export type TeamId = 'diables' | 'frites' | 'trappistes' | 'barakis';

export interface TeamMeta {
  id: TeamId;
  name: string;
  emoji: string;
  accentColor: string;
  bgClass: string;
  borderClass: string;
}

export const TEAMS_META: TeamMeta[] = [
  {
    id: 'diables',
    name: 'Les Diables',
    emoji: '😈',
    accentColor: '#EF4444',
    bgClass: 'bg-rose-500/15 text-rose-200',
    borderClass: 'border-rose-500/60',
  },
  {
    id: 'frites',
    name: 'Les Frites',
    emoji: '🍟',
    accentColor: '#F59E0B',
    bgClass: 'bg-amber-400/15 text-amber-200',
    borderClass: 'border-amber-400/60',
  },
  {
    id: 'trappistes',
    name: 'Les Trappistes',
    emoji: '🍺',
    accentColor: '#3B82F6',
    bgClass: 'bg-blue-500/15 text-blue-200',
    borderClass: 'border-blue-500/60',
  },
  {
    id: 'barakis',
    name: 'Les Barakis',
    emoji: '🚜',
    accentColor: '#10B981',
    bgClass: 'bg-emerald-500/15 text-emerald-200',
    borderClass: 'border-emerald-500/60',
  },
];

export type ReadyMode = 'off' | 'before_game' | 'every_question';

export interface RoomSettings {
  categories: CategoryId[];
  difficulty: DifficultyFilter;
  questionCount: number;
  timePerQuestion: number;
  scoringMode: ScoringMode;
  readyMode: ReadyMode;
  betModeEnabled: boolean;
  suddenDeathEnabled: boolean;
  subsidiaryEnabled: boolean;
  jokersEnabled: boolean;
  streakBonusEnabled: boolean;
  partyGagesEnabled: boolean;
  teamMode: boolean;
  teamCount: 2 | 3 | 4;
  showQuestionsOnPhones: boolean;
  doublePointsLastRound: boolean;
  autoAdvance: boolean;
  revealDurationSec: number;
  showIntermediateLeaderboard: boolean;
}

export interface Player {
  id: string;
  name: string;
  avatar: string;
  teamId: TeamId | null;
  ready: boolean;
  score: number;
  streak: number;
  lastPointsEarned: number;
  lastAnswerCorrect: boolean | null;
  lastAnswerIndex: number | null;
  answeredCurrent: boolean;
  betDouble: boolean;
  betLocked: boolean;
  eliminated: boolean;
  eliminatedAtQuestion: number | null;
  passedSubsidiary: boolean;
  joker5050Remaining: number;
  jokerShieldRemaining: number;
  activeShieldCurrent: boolean;
  eliminatedOptionsCurrent: number[];
  connected: boolean;
  answerHistory?: PlayerAnswerRecord[];
}

export interface ReactionEvent {
  id: string;
  playerId: string;
  playerName: string;
  playerAvatar: string;
  text: string;
  timestamp: number;
}

export interface RevealStats {
  correctIndex: 0 | 1 | 2 | 3;
  punchline: string;
  optionCounts: number[];
  fastestPlayerName: string | null;
  secondPlayerName: string | null;
  lastCorrectPlayerName: string | null;
  partyGage: string | null;
  isSubsidiary: boolean;
  isSuddenDeath?: boolean;
  subsidiaryPot: number;
  subsidiaryWinnersCount: number;
  subsidiaryBaseShare: number;
  subsidiaryRemainder: number;
  subsidiaryPassCount: number;
  subsidiaryWrongCount: number;
  eliminatedNames: string[];
  repechage: boolean;
}

export interface RoomPublicState {
  roomCode: string;
  phase: GamePhase;
  settings: RoomSettings;
  players: Player[];
  customQuestionsCount: number;
  customQuestions: Question[];
  currentQuestionIndex: number;
  totalQuestions: number;
  specialRound: SpecialRoundType;
  isDoublePoints: boolean;
  isSubsidiary: boolean;
  currentQuestion: PublicQuestion | null;
  questionStartedAt: number | null;
  questionDurationMs: number;
  phaseEndsAt: number | null;
  autoAdvancePaused: boolean;
  revealStats: RevealStats | null;
  podiumQuestions?: PodiumQuestionRecap[] | null;
  serverNow: number;
}

export const AVATAR_CHOICES = [
  '🍺',
  '🍟',
  '🧇',
  '🧀',
  '🚜',
  '🕶️',
  '🐓',
  '🪩',
  '🦆',
  '🌭',
  '🏖️',
  '👑',
  '🦊',
  '🍷',
  '🔥',
  '🐙',
] as const;

export const QUICK_REACTIONS = [
  'Baraki certifié 🚜',
  'Tournée générale 🍺',
  'Quelle carabistouille ! 😤',
  'Génie de la table 🧠',
  'Oufti 💀',
  'Santé fieu ! 🥂',
] as const;

export const CATEGORIES_META: CategoryMeta[] = [
  {
    id: 'beauf',
    label: 'Phrases de Beauf, Baraki & Comptoir',
    shortLabel: 'Beauf & Baraki',
    description: 'Belgicismes, répliques de tonton, dictons de kermesse, tuning et clichés du comptoir.',
    accentColor: '#F59E0B',
  },
  {
    id: 'culture_g',
    label: 'Culture G & Pièges',
    shortLabel: 'Culture G',
    description: 'Vraies questions de culture générale mondiale avec pièges vicieux et anecdotes.',
    accentColor: '#3B82F6',
  },
  {
    id: 'apero',
    label: 'Apéro, Friterie & Bières',
    shortLabel: 'Apéro & Friterie',
    description: 'Bières trappistes, sauces de friterie, spécialités belges, fromages et terroir.',
    accentColor: '#10B981',
  },
  {
    id: 'insolite',
    label: 'Insolite & WTF',
    shortLabel: 'Insolite',
    description: 'Records absurdes, lois improbables et faits réels totalement lunaires.',
    accentColor: '#EC4899',
  },
  {
    id: 'faits_insolites',
    label: 'Faits insolites & Faits divers belges',
    shortLabel: 'Faits divers & Hist.',
    description: 'Vrais faits divers historiques belges, casses improbables, inventeurs et anecdotes véridiques.',
    accentColor: '#14B8A6',
  },
  {
    id: 'blagues_tonton',
    label: 'Blagues à Tonton & Blagues à Papa',
    shortLabel: 'Blagues à Tonton',
    description: 'Devinettes absurdes, Monsieur & Madame et jeux de mots où il faut trouver la chute !',
    accentColor: '#F43F5E',
  },
  {
    id: 'questions_wtf',
    label: 'Questions WTF & Logique du quotidien',
    shortLabel: 'Questions WTF',
    description: 'Pourquoi « hibou » prend un h, pourquoi les moutons ne rétrécissent pas sous la pluie et pourquoi les dodos ont disparu !',
    accentColor: '#EAB308',
  },
  {
    id: 'humour_noir',
    label: 'Humour Noir & Second Degré',
    shortLabel: 'Humour Noir',
    description: 'Vannes grinçantes, cynisme de comptoir, épitaphes absurdes, lois de Murphy et anecdotes historiques macabres.',
    accentColor: '#64748B',
  },
  {
    id: 'pop_culture',
    label: 'Ciné, Séries & BD',
    shortLabel: 'Ciné & BD',
    description: 'Dikkenek, Poelvoorde, blockbusters, séries cultes et grandes BD belges.',
    accentColor: '#8B5CF6',
  },
  {
    id: 'musique',
    label: 'Musique & Chansons',
    shortLabel: 'Musique',
    description: 'Chanson française, artistes belges (Brel, Stromae, Angèle), rock, rap, tubes et paroles cultes.',
    accentColor: '#A855F7',
  },
  {
    id: 'sport_jeux',
    label: 'Sport, Diables & Jeux',
    shortLabel: 'Sport & Jeux',
    description: 'Diables Rouges, Eddy Merckx, Spa-Francorchamps, couyon, belote et jeux cultes.',
    accentColor: '#06B6D4',
  },
  {
    id: 'histoire_geo',
    label: 'Belgique, Histoire & Géo',
    shortLabel: 'Belgique & Hist.',
    description: 'Provinces belges, rois, inventeurs belges, folklore, grandes dates et Europe.',
    accentColor: '#F97316',
  },
  {
    id: 'replique_culte',
    label: 'Répliques Cultes (Ciné, Séries & Humour)',
    shortLabel: 'Répliques Cultes',
    description: 'Dikkenek, Kaamelott, OSS 117, La Cité de la peur, Les Bronzés, Astérix et classiques.',
    accentColor: '#EF4444',
  },
  {
    id: 'disney',
    label: 'Disney, Classiques & Pixar',
    shortLabel: 'Disney & Pixar',
    description: 'Grands classiques d’animation, chansons cultes, méchants mythiques, Pixar et secrets des studios.',
    accentColor: '#38BDF8',
  },
  {
    id: 'lois_belges',
    label: 'Lois belges, Droits & Pièges',
    shortLabel: 'Lois belges',
    description: 'Code de la route belge, âge légal, droits du quotidien, Constitution et lois belges insolites.',
    accentColor: '#FBBF24',
  },
  {
    id: 'science_fiction',
    label: 'Science-Fiction, Espace & Planètes',
    shortLabel: 'SF & Espace',
    description: 'Planètes du Système solaire, conquête spatiale, Star Wars, Matrix, Dune, Alien et classiques SF.',
    accentColor: '#6366F1',
  },
  {
    id: 'mythes_legendes',
    label: 'Mythes, Légendes & Contes',
    shortLabel: 'Mythes & Contes',
    description: 'Mythologie grecque, nordique et égyptienne, contes de Grimm/Perrault, créatures et légendes belges.',
    accentColor: '#D946EF',
  },
  {
    id: 'trucs_fille',
    label: 'Trucs de Fille',
    shortLabel: 'Trucs de Fille',
    description: 'Beauté, dressing, séries cultes, galères du quotidien, mythes et clichés féminins sans filtre.',
    accentColor: '#F472B6',
  },
  {
    id: 'trucs_mec',
    label: 'Trucs de Mec',
    shortLabel: 'Trucs de Mec',
    description: 'Bricolage, barbecue, mécanique, gaming, films d’action, codes de potes et galères du dimanche.',
    accentColor: '#0EA5E9',
  },
];

export type ClientMessage =
  | { type: 'create_room' }
  | { type: 'reconnect_host'; roomCode: string; hostToken: string }
  | { type: 'join_room'; roomCode: string; name: string; avatar: string }
  | { type: 'reconnect_player'; roomCode: string; playerToken: string }
  | { type: 'update_settings'; settings: Partial<RoomSettings> }
  | { type: 'select_team'; teamId: TeamId }
  | { type: 'balance_teams' }
  | { type: 'set_ready'; ready: boolean }
  | { type: 'place_bet'; double: boolean }
  | { type: 'pass_subsidiary'; questionIndex: number }
  | { type: 'use_joker'; joker: '5050' | 'shield'; questionIndex: number }
  | {
      type: 'add_custom_question';
      question: Omit<Question, 'id' | 'category'>;
    }
  | { type: 'remove_custom_question'; questionId: string }
  | { type: 'start_game' }
  | { type: 'submit_answer'; questionIndex: number; answerIndex: 0 | 1 | 2 | 3 }
  | { type: 'next_phase' }
  | { type: 'add_question_time'; seconds: number }
  | { type: 'toggle_auto_pause' }
  | { type: 'restart_game' }
  | { type: 'kick_player'; playerId: string }
  | { type: 'send_reaction'; text: string };

export type ServerMessage =
  | {
      type: 'room_created';
      roomCode: string;
      hostToken: string;
      state: RoomPublicState;
    }
  | {
      type: 'joined_room';
      roomCode: string;
      playerId: string;
      playerToken: string;
      state: RoomPublicState;
    }
  | { type: 'room_state'; state: RoomPublicState }
  | { type: 'reaction'; reaction: ReactionEvent }
  | { type: 'kicked'; reason: string }
  | { type: 'error'; message: string };
