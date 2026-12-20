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
  | 'harry_potter'
  | 'custom';

export type PartyGameId =
  | 'quiz'
  | 'mouton'
  | 'codenames'
  | 'loup_garou'
  | 'qui_suis_je'
  | 'imposteur'
  | 'time_bomb'
  | 'gartic_phone'
  | 'fake_artist'
  | 'jackbox'
  | 'blooket';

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
  | 'PODIUM'
  | 'PARTY_ACTIVE';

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
  options: string[];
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

export interface PartyConfig {
  // Mouton Mouton
  moutonRounds: number;
  moutonTargetScore: number;
  moutonTimerSec: number;
  moutonBlackSheepEnabled: boolean;
  moutonBlackSheepPenalty: 0 | -1;
  moutonTheme: string;
  moutonThemes?: string[];
  // Code Name
  codenamesTurnTimerSec: number;
  codenamesAllowZeroClue: boolean;
  codenamesBonusGuess: boolean;
  codenamesAssassinMode: 'instant_loss' | 'penalty_2';
  // Loup-Garou
  lgRoles: {
    voyante: boolean;
    sorciere: boolean;
    chasseur: boolean;
    cupidon: boolean;
    salvateur?: boolean;
    corbeau?: boolean;
    ancien?: boolean;
    petite_fille?: boolean;
  };
  lgWolfCount: number; // 0 = auto
  lgAutoBalance?: boolean; // auto-equilibrage par defaut selon nb joueurs
  lgFastWolfyMode?: boolean; // true = mode Wolfy rapide (nuit simultanee), false = rituel bips
  lgVoteSystem: 'secret_runoff' | 'secret_direct' | 'public_live';
  lgRevealRoleOnDeath: boolean;
  lgWitchCanSelfHeal: boolean;
  lgPhaseTimerSec: number;
  lgRitualEnabled?: boolean;
  lgCloseCountdownSec?: number;
  lgCloseWaitSec?: number;
  lgRecloseWaitSec?: number;
  lgReopenBetweenRoles?: boolean;
  // Qui Suis-Je ?
  qsTargetScore: number;
  qsCategory: string;
  qsCategories?: string[];
  qsTurnTimerSec: number;
  qsAllowSelfNextTurn: boolean;
  qsMaxRounds: number;
  // L'Imposteur
  imposteurCount: number; // 0 = auto
  imposteurMinCount?: number; // 0 = auto
  imposteurMaxCount?: number; // 0 = auto
  imposteurMode?: 'impostor_only' | 'mr_white_only' | 'mix';
  imposteurMrWhite: boolean;
  imposteurKnowsRole: boolean;
  imposteurClueMode: 'oral' | 'written';
  imposteurTheme: string;
  imposteurThemes?: string[];
  imposteurRoundsToWin: number;
  imposteurVoteTimerSec: number;
  // Time Bomb
  tbTimerSec?: number;
  tbBombCount?: 1 | 2;
  tbMoriartyMin?: number; // 0 = auto (conseillé)
  tbMoriartyMax?: number; // 0 = auto (conseillé)
  // Gartic Phone
  gpWriteSec?: number;
  gpDrawSec?: number;
  // Fake Artist
  faRounds?: number;
  faStrokeTimerSec?: number;
  faCategory?: string;
  faCategories?: string[];
  // Jackbox (BarakBox)
  jbRounds?: number;
  jbWriteSec?: number;
  jbVoteSec?: number;
  // Blooket (Barak'Quest)
  bkDurationSec?: number;
}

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
  partyConfig?: PartyConfig;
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
  sessionScore?: number;
  spectator?: boolean;
  answerHistory?: PlayerAnswerRecord[];
  // Optional party-game metadata stored cleanly on player objects
  partyTeam?: 'red' | 'blue' | null;
  partyRole?: 'spymaster' | 'agent' | null;
  lgAlive?: boolean;
}

// =========================================================================
// Party Games State Types (Mouton Mouton, Code Name, Loup-Garou)
// =========================================================================

export interface MoutonAnswerEntry {
  playerId: string;
  playerName: string;
  playerAvatar: string;
  rawAnswer: string;
}

export interface MoutonAnswerGroup {
  id: string;
  label: string;
  entries: MoutonAnswerEntry[];
  isMajority: boolean;
  isBlackSheep: boolean;
}

export interface MoutonPublicState {
  stage: 'WRITING' | 'GROUPING' | 'REVEAL' | 'PODIUM';
  roundIndex: number;
  totalRounds: number;
  prompt: string;
  promptTheme: string;
  submittedPlayerIds: string[];
  groups: MoutonAnswerGroup[];
  blackSheepPlayerId: string | null;
  roundWinnersIds: string[];
  winnerIds: string[];
  stageEndsAt: number | null;
  targetScore: number;
}

export type CodenamesCardColor = 'red' | 'blue' | 'neutral' | 'assassin';

export interface CodenamesCardPublic {
  index: number;
  word: string;
  revealed: boolean;
  revealedColor: CodenamesCardColor | null;
  revealedByTeam?: 'red' | 'blue' | null;
}

export interface CodenamesLogEntry {
  team: 'red' | 'blue';
  type: 'clue' | 'guess' | 'pass';
  text: string;
}

export interface CodenamesPublicState {
  stage: 'SETUP' | 'CLUE' | 'GUESS' | 'PODIUM';
  boardId: string;
  startingTeam: 'red' | 'blue';
  turnTeam: 'red' | 'blue';
  redRemaining: number;
  blueRemaining: number;
  clueWord: string | null;
  clueCount: number | null;
  guessesUsedThisTurn: number;
  maxGuessesThisTurn: number;
  winnerTeam: 'red' | 'blue' | null;
  winReason: string | null;
  cards: CodenamesCardPublic[];
  fullColorsOnPodium?: CodenamesCardColor[] | null;
  logs: CodenamesLogEntry[];
  stageEndsAt?: number | null;
}

export type LoupGarouRoleId =
  | 'loup'
  | 'voyante'
  | 'sorciere'
  | 'chasseur'
  | 'cupidon'
  | 'salvateur'
  | 'corbeau'
  | 'ancien'
  | 'petite_fille'
  | 'villageois';

export type LgWolfSignal = 'target' | 'ok' | 'risky' | 'switch';

export interface LgWolfProposal {
  wolfId: string;
  wolfName: string;
  wolfAvatar: string;
  targetId: string | null;
  targetName: string | null;
  signal: LgWolfSignal | null;
  note?: string | null;
  locked: boolean;
}

export interface LgDayVoteBreakdownEntry {
  voterId: string;
  voterName: string;
  voterAvatar: string;
  targetId: string | 'skip';
  targetName: string;
}

export type LoupGarouStage =
  | 'ROLE_REVEAL'
  | 'NIGHT_WOLFY'
  | 'NIGHT_CUPIDON'
  | 'NIGHT_SALVATEUR'
  | 'NIGHT_VOYANTE'
  | 'NIGHT_LOUPS'
  | 'NIGHT_SORCIERE'
  | 'NIGHT_CORBEAU'
  | 'DAWN'
  | 'DAY_VOTE'
  | 'DAY_VOTE_REVEAL'
  | 'HUNTER_SHOT'
  | 'PODIUM';

export type LgRitualBeat =
  | 'PREP_CLOSE'
  | 'EYES_CLOSED'
  | 'ROLE_ACTIVE'
  | 'RECLOSING_WAIT'
  | 'INTERMISSION_REOPEN'
  | 'DAWN_COUNTDOWN'
  | 'DAWN_AWAKE';

export type LgAudioCue = 'none' | 'bip_close' | 'bip_wake' | 'bip_reclose' | 'heavy_music';

export interface LgRitualState {
  beat: LgRitualBeat;
  endsAt: number | null;
  pendingTargetStage: LoupGarouStage | 'RESOLVE_DAWN';
  announcementTitle: string;
  announcementBody: string;
  ouftiStoryLine: string;
  audioCue: LgAudioCue;
  cueSeq: number;
}

export interface LoupGarouPublicPlayer {
  id: string;
  name: string;
  avatar: string;
  alive: boolean;
  deathCause: string | null;
  revealedRole: LoupGarouRoleId | null;
  roleAcked: boolean;
  nightActionDone: boolean;
  hasVotedDay?: boolean;
  dayVoteTargetId: string | null;
}

export interface LoupGarouPublicState {
  stage: LoupGarouStage;
  nightNumber: number;
  players: LoupGarouPublicPlayer[];
  enabledRoles: {
    voyante: boolean;
    sorciere: boolean;
    chasseur: boolean;
    cupidon: boolean;
    salvateur?: boolean;
    corbeau?: boolean;
    ancien?: boolean;
    petite_fille?: boolean;
  };
  dawnEvents: string[];
  storyBanner?: string | null;
  corbeauPenaltyPlayerId?: string | null;
  ritual?: LgRitualState | null;
  dayVoteResult: string | null;
  dayVoteRound?: number;
  dayVoteRunoffIds?: string[] | null;
  dayVoteBreakdown?: LgDayVoteBreakdownEntry[] | null;
  dayVoteSummary?: {
    outcome: 'eliminated' | 'tie_runoff' | 'spared';
    eliminatedName?: string | null;
    tiedNames?: string[];
  } | null;
  pendingHunterId: string | null;
  witchHealAvailable: boolean;
  witchPoisonAvailable: boolean;
  winnerSide: 'village' | 'loups' | 'amoureux' | 'egalite' | null;
  winReason: string | null;
  stageEndsAt: number | null;
  voteSystem?: 'secret_runoff' | 'secret_direct' | 'public_live';
  revealRoleOnDeath?: boolean;
  fastWolfyMode?: boolean;
}

export interface QuiSuisJePlayerSummary {
  id: string;
  name: string;
  avatar: string;
  score: number;
  foundCount: number;
}

export interface QuiSuisJeFoundEntry {
  playerId: string;
  playerName: string;
  character: string;
  category: string;
  timestamp: number;
}

export interface QuiSuisJeVisibleOther {
  playerId: string;
  playerName: string;
  playerAvatar: string;
  character: string;
  category: string;
  score: number;
}

export interface QuiSuisJeRevealEntry {
  playerId: string;
  playerName: string;
  playerAvatar: string;
  character: string;
  category: string;
  score: number;
  foundWords: string[];
}

export interface QuiSuisJePublicState {
  stage: 'PLAYING' | 'PODIUM';
  roundNumber: number;
  targetScore: number;
  maxRounds?: number;
  categoryGroup?: string;
  turnTimerSec?: number;
  stageEndsAt?: number | null;
  allowSelfNextTurn?: boolean;
  turnOrder: string[];
  activePlayerId: string | null;
  players: QuiSuisJePlayerSummary[];
  foundHistory: QuiSuisJeFoundEntry[];
  lastEvent: string | null;
  winnerIds: string[];
  podiumReveals?: QuiSuisJeRevealEntry[];
}

// =========================================================================
// L'IMPOSTEUR (Undercover / Mr. White)
// =========================================================================

export type ImposteurRoleId = 'civil' | 'imposteur' | 'mr_white';

export type ImposteurStage =
  | 'WORD_REVEAL'
  | 'CLUE_ROUND'
  | 'DISCUSSION_VOTE'
  | 'VOTE_REVEAL'
  | 'MR_WHITE_GUESS'
  | 'PODIUM';

export interface ImposteurClueEntry {
  playerId: string;
  playerName: string;
  playerAvatar: string;
  text: string;
  round: number;
}

export interface ImposteurVoteBreakdownEntry {
  voterId: string;
  voterName: string;
  voterAvatar: string;
  targetId: string | 'skip';
  targetName: string;
}

export interface ImposteurPublicPlayer {
  id: string;
  name: string;
  avatar: string;
  alive: boolean;
  score: number;
  roleAcked: boolean;
  hasVoted: boolean;
  deathCause: string | null;
  revealedRole: ImposteurRoleId | null;
  revealedWord: string | null;
}

export interface ImposteurPublicState {
  stage: ImposteurStage;
  matchRound: number;
  roundsToWin: number;
  clueRoundNumber: number;
  clueMode: 'oral' | 'written';
  theme: string;
  turnOrder: string[];
  activePlayerId: string | null;
  clues: ImposteurClueEntry[];
  players: ImposteurPublicPlayer[];
  voteRound: number;
  voteRunoffIds: string[] | null;
  voteBreakdown: ImposteurVoteBreakdownEntry[] | null;
  voteResult: string | null;
  voteSummary: {
    outcome: 'eliminated' | 'tie_runoff' | 'spared';
    eliminatedId?: string | null;
    eliminatedName?: string | null;
    eliminatedRole?: ImposteurRoleId | null;
    tiedNames?: string[];
  } | null;
  pendingMrWhiteId: string | null;
  mrWhiteGuessResult: string | null;
  villageWordOnPodium: string | null;
  imposteurWordOnPodium: string | null;
  winnerSide: 'civils' | 'imposteurs' | 'mr_white' | null;
  winReason: string | null;
  stageEndsAt: number | null;
}

// =========================================================================
// TIME BOMB (Barak'Boom)
// =========================================================================

export type TimeBombRoleId = 'sherlock' | 'moriarty';
export type TimeBombCardType = 'defuse' | 'bomb' | 'neutral';

export interface TimeBombPublicSlot {
  index: number;
  revealed: boolean;
  cardType: TimeBombCardType | null;
}

export interface TimeBombPublicPlayer {
  id: string;
  name: string;
  avatar: string;
  roleAcked: boolean;
  handAcked: boolean;
  slots: TimeBombPublicSlot[];
  revealedRole?: TimeBombRoleId | null;
}

export interface TimeBombPublicState {
  stage: 'ROLE_REVEAL' | 'DEAL_PEEK' | 'CUTTING' | 'ROUND_END' | 'PODIUM';
  roundNumber: number; // 1..4
  maxRounds: number;
  cardsPerPlayer: number;
  cutsDoneThisRound: number;
  cutsPerRound: number;
  defuseFound: number;
  defuseTotal: number;
  bombCount: 1 | 2;
  moriartyRangeMin: number;
  moriartyRangeMax: number;
  bombExploded: boolean;
  activeCutterId: string | null;
  lastPairKey?: string | null;
  pairPingPongCount?: number;
  players: TimeBombPublicPlayer[];
  lastCutEvent: string | null;
  lastCutResult?: {
    cutterId: string;
    cutterName: string;
    targetId: string;
    targetName: string;
    cardType: TimeBombCardType;
    cardIndex: number;
  } | null;
  winnerSide: 'sherlock' | 'moriarty' | null;
  winReason: string | null;
  stageEndsAt: number | null;
}

// =========================================================================
// GARTIC PHONE (Gartic Barak)
// =========================================================================

export interface GarticStepPublic {
  stepIndex: number;
  type: 'text' | 'drawing';
  authorId: string;
  authorName: string;
  authorAvatar: string;
  content: string; // sentence or base64 dataUrl
}

export interface GarticChainPublic {
  ownerId: string;
  ownerName: string;
  ownerAvatar: string;
  steps: GarticStepPublic[];
}

export interface GarticPhonePublicState {
  stage: 'WRITING' | 'DRAWING' | 'GUESSING' | 'REVEAL' | 'PODIUM';
  roundStep: number;
  totalSteps: number;
  submittedPlayerIds: string[];
  players: Array<{ id: string; name: string; avatar: string }>;
  revealChainIdx: number;
  revealStepIdx: number;
  chains: GarticChainPublic[];
  stageEndsAt: number | null;
}

// =========================================================================
// FAKE ARTIST (Le Faux Artiste à Barakiville)
// =========================================================================

export interface FakeArtistStroke {
  playerId: string;
  playerName: string;
  color: string;
  points: Array<{ x: number; y: number }>; // normalized 0..1000
}

export interface FakeArtistPublicState {
  stage: 'ROLE_REVEAL' | 'DRAWING' | 'VOTING' | 'LAST_CHANCE' | 'PODIUM';
  category: string;
  secretWordOnPodium: string | null;
  roundNumber: number; // 1..maxRounds
  maxRounds: number;
  turnOrder: string[];
  activeDrawerId: string | null;
  strokes: FakeArtistStroke[];
  players: Array<{
    id: string;
    name: string;
    avatar: string;
    color: string;
    roleAcked: boolean;
    hasVoted: boolean;
    score: number;
    revealedFake?: boolean;
  }>;
  pendingFakeId: string | null;
  voteCounts?: Record<string, number> | null;
  winnerSide: 'artists' | 'fake' | null;
  winReason: string | null;
  stageEndsAt: number | null;
}

// =========================================================================
// JACKBOX (BarakBox · Quiplash)
// =========================================================================

export interface JackboxAnswerPublic {
  playerId: string;
  playerName?: string;
  text: string;
  voterIds: string[];
  pointsAwarded: number;
}

export interface JackboxMatchupPublic {
  id: string;
  prompt: string;
  answers: JackboxAnswerPublic[];
}

export interface JackboxPublicState {
  stage: 'WRITING' | 'VOTING' | 'MATCHUP_REVEAL' | 'PODIUM';
  roundNumber: number;
  totalRounds: number;
  submittedPlayerIds: string[];
  matchups: JackboxMatchupPublic[];
  activeMatchupIdx: number;
  votedPlayerIds: string[];
  players: Array<{ id: string; name: string; avatar: string; score: number }>;
  winnerIds: string[];
  stageEndsAt: number | null;
}

// =========================================================================
// BLOOKET (Barak'Quest · Course aux Coffres)
// =========================================================================

export interface BlooketChestChoice {
  index: number;
  label: string;
  effect: 'gold_150' | 'gold_350' | 'double_gold' | 'steal_25' | 'swap_leader' | 'trap_minus_10';
  emoji: string;
}

export interface BlooketPublicState {
  stage: 'PLAYING' | 'PODIUM';
  startedAt: number;
  endsAt: number | null;
  durationSec: number;
  totalQuestionsAnswered: number;
  players: Array<{
    id: string;
    name: string;
    avatar: string;
    score: number;
    correctCount: number;
    streak: number;
    lastChestEvent: string | null;
  }>;
  feedEvents: string[];
  winnerIds: string[];
}

export type PartyPublicState =
  | { game: 'mouton'; mouton: MoutonPublicState }
  | { game: 'codenames'; codenames: CodenamesPublicState }
  | { game: 'loup_garou'; loupGarou: LoupGarouPublicState }
  | { game: 'qui_suis_je'; quiSuisJe: QuiSuisJePublicState }
  | { game: 'imposteur'; imposteur: ImposteurPublicState }
  | { game: 'time_bomb'; timeBomb: TimeBombPublicState }
  | { game: 'gartic_phone'; garticPhone: GarticPhonePublicState }
  | { game: 'fake_artist'; fakeArtist: FakeArtistPublicState }
  | { game: 'jackbox'; jackbox: JackboxPublicState }
  | { game: 'blooket'; blooket: BlooketPublicState };

export interface PartyPrivateView {
  moutonMyAnswer?: string | null;
  codenamesSpyColors?: CodenamesCardColor[] | null;
  lgSecretRole?: LoupGarouRoleId | null;
  lgWolfAllies?: string[];
  lgWolfProposals?: LgWolfProposal[];
  lgWolfConsensus?: { targetId: string | null; targetName: string | null; aligned: boolean } | null;
  lgPeekInfo?: string | null;
  lgLoverName?: string | null;
  lgWitchVictimName?: string | null;
  lgWitchVictimIsSelf?: boolean;
  lgMyNightDone?: boolean;
  lgMyDayVoteTargetId?: string | 'skip' | null;
  quiSuisJeOthers?: QuiSuisJeVisibleOther[];
  quiSuisJeMyFoundWords?: string[];
  impMyWord?: string | null;
  impMyRoleHint?: ImposteurRoleId | 'unknown' | null;
  impMyVoteTargetId?: string | 'skip' | null;
  // Time Bomb
  tbMyRole?: TimeBombRoleId | null;
  tbMyHandCounts?: { defuse: number; bomb: number; neutral: number } | null;
  tbMyHandCards?: TimeBombCardType[] | null;
  // Gartic Phone
  gpMyPromptToDraw?: string | null;
  gpMyDrawingToGuess?: string | null;
  gpMySubmitted?: boolean;
  // Fake Artist
  faMyIsFake?: boolean;
  faMyWord?: string | null;
  // Jackbox
  jbMyPrompts?: Array<{ matchupId: string; prompt: string }>;
  jbMySubmitted?: boolean;
  jbMyVotedMatchup?: boolean;
  // Blooket
  bkMyQuestion?: PublicQuestion | null;
  bkMyQuestionIndex?: number;
  bkMyChestPending?: boolean;
  bkMyTargetPending?: 'steal_25' | 'swap_leader' | null;
  bkMyLastResult?: string | null;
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
  activeGame: PartyGameId;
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
  partyState?: PartyPublicState | null;
  partyPrivate?: PartyPrivateView | null;
  sessionGamesPlayed?: number;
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
  {
    id: 'harry_potter',
    label: 'Harry Potter & Animaux Fantastiques',
    shortLabel: 'Harry Potter & AF',
    description: 'Poudlard, sortilèges, Horcruxes, Norbert Dragonneau, Niffleur, Grindelwald et créatures magiques.',
    accentColor: '#A855F7',
  },
];

export type ClientMessage =
  | { type: 'create_room'; game?: PartyGameId }
  | { type: 'reconnect_host'; roomCode: string; hostToken: string }
  | { type: 'join_room'; roomCode: string; name: string; avatar: string }
  | { type: 'reconnect_player'; roomCode: string; playerToken: string }
  | { type: 'watch_tv'; roomCode: string }
  | { type: 'switch_game'; game: PartyGameId }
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
  | {
      type: 'start_game';
      options?: {
        testDemo3?: boolean;
        rounds?: number;
        qsTargetScore?: number;
        lgRoles?: {
          voyante: boolean;
          sorciere: boolean;
          chasseur: boolean;
          cupidon: boolean;
          salvateur?: boolean;
          corbeau?: boolean;
          ancien?: boolean;
          petite_fille?: boolean;
        };
      };
    }
  | { type: 'submit_answer'; questionIndex: number; answerIndex: 0 | 1 | 2 | 3 }
  | { type: 'next_phase' }
  | { type: 'add_question_time'; seconds: number }
  | { type: 'toggle_auto_pause' }
  | { type: 'restart_game' }
  | { type: 'kick_player'; playerId: string }
  | { type: 'set_player_spectator'; playerId: string; spectator: boolean }
  | { type: 'reset_session_scores' }
  | { type: 'force_skip_waiting' }
  | { type: 'send_reaction'; text: string }
  // --- Mouton Mouton ---
  | { type: 'mouton_submit'; answer: string }
  | { type: 'mouton_open_grouping' }
  | { type: 'mouton_merge_groups'; sourceGroupId: string; targetGroupId: string }
  | { type: 'mouton_split_entry'; groupId: string; playerId: string }
  | { type: 'mouton_finalize_round' }
  | { type: 'mouton_next_round' }
  // --- Code Name ---
  | { type: 'codenames_set_team'; team: 'red' | 'blue' }
  | { type: 'codenames_toggle_spymaster' }
  | {
      type: 'codenames_assign_player';
      playerId: string;
      team?: 'red' | 'blue';
      role?: 'spymaster' | 'agent';
    }
  | { type: 'codenames_balance_teams' }
  | { type: 'codenames_start_board' }
  | { type: 'codenames_give_clue'; word: string; count: number }
  | { type: 'codenames_guess'; cardIndex: number }
  | { type: 'codenames_end_turn' }
  // --- Loup-Garou ---
  | { type: 'lg_ack_role' }
  | { type: 'lg_start_night' }
  | { type: 'lg_ritual_advance' }
  | { type: 'lg_night_action'; targetId: string; target2Id?: string }
  | { type: 'lg_witch_action'; action: 'save' | 'poison' | 'skip'; poisonTargetId?: string }
  | { type: 'lg_force_next_night' }
  | { type: 'lg_advance_dawn' }
  | { type: 'lg_wolf_propose'; targetId: string | null; signal?: LgWolfSignal; note?: string }
  | { type: 'lg_day_vote'; targetId: string | 'skip' }
  | { type: 'lg_resolve_day_vote' }
  | { type: 'lg_continue_after_vote'; action?: 'runoff' | 'night' | 'spare' }
  | { type: 'lg_hunter_shoot'; targetId: string }
  // --- Qui Suis-Je ? (Post-It Barak) ---
  | { type: 'qs_next_turn' }
  | { type: 'qs_set_turn'; playerId: string }
  | { type: 'qs_mark_found'; playerId: string }
  | { type: 'qs_reroll_character'; playerId: string }
  | { type: 'qs_finish_game' }
  // --- L'Imposteur ---
  | { type: 'imp_ack_role' }
  | { type: 'imp_start_clues' }
  | { type: 'imp_submit_clue'; clue?: string }
  | { type: 'imp_open_vote' }
  | { type: 'imp_vote'; targetId: string | 'skip' }
  | { type: 'imp_resolve_vote' }
  | { type: 'imp_continue_after_vote'; action?: 'runoff' | 'next_clues' | 'spare' }
  | { type: 'imp_mr_white_guess'; guess: string }
  | { type: 'imp_next_match_round' }
  // --- Time Bomb ---
  | { type: 'tb_ack_role' }
  | { type: 'tb_deal_round' }
  | { type: 'tb_ack_hand' }
  | { type: 'tb_start_cuts' }
  | { type: 'tb_cut_card'; targetPlayerId: string; cardIndex: number }
  // --- Gartic Phone ---
  | { type: 'gp_submit_write'; text: string }
  | { type: 'gp_submit_draw'; dataUrl: string }
  | { type: 'gp_submit_guess'; text: string }
  | { type: 'gp_advance_stage' }
  | { type: 'gp_reveal_nav'; chainIdx: number; stepIdx: number }
  // --- Fake Artist ---
  | { type: 'fa_ack_role' }
  | { type: 'fa_start_drawing' }
  | { type: 'fa_submit_stroke'; points: Array<{ x: number; y: number }> }
  | { type: 'fa_vote'; targetId: string }
  | { type: 'fa_resolve_vote' }
  | { type: 'fa_fake_guess'; word: string }
  // --- Jackbox (BarakBox) ---
  | { type: 'jb_submit_answers'; answers: Array<{ matchupId: string; text: string }> }
  | { type: 'jb_start_voting' }
  | { type: 'jb_vote'; matchupId: string; targetPlayerId: string }
  | { type: 'jb_next_step' }
  // --- Blooket (Barak'Quest) ---
  | { type: 'bk_answer'; questionIndex: number; answerIndex: 0 | 1 | 2 | 3 }
  | { type: 'bk_pick_chest'; chestIndex: 0 | 1 | 2 }
  | { type: 'bk_pick_target'; targetPlayerId: string }
  | { type: 'bk_finish_game' };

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
  | {
      type: 'tv_joined';
      roomCode: string;
      state: RoomPublicState;
    }
  | { type: 'room_state'; state: RoomPublicState }
  | { type: 'reaction'; reaction: ReactionEvent }
  | { type: 'kicked'; reason: string }
  | { type: 'error'; message: string };
