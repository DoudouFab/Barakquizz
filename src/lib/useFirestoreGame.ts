import { useCallback, useEffect, useRef, useState } from 'react';
import { onAuthStateChanged, type User } from 'firebase/auth';
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocFromServer,
  limit,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
  type Unsubscribe,
} from 'firebase/firestore';
import {
  CATEGORIES_META,
  TEAMS_META,
  type ClientMessage,
  type CodenamesCardColor,
  type CodenamesPublicState,
  type DifficultyFilter,
  type GamePhase,
  type ImposteurPublicState,
  type ImposteurRoleId,
  type ImposteurVoteBreakdownEntry,
  type LgDayVoteBreakdownEntry,
  type LgRitualState,
  type LgWolfProposal,
  type LgWolfSignal,
  type LoupGarouPublicState,
  type LoupGarouRoleId,
  type LoupGarouStage,
  type MoutonAnswerEntry,
  type MoutonPublicState,
  type PartyConfig,
  type PartyGameId,
  type PartyPrivateView,
  type PartyPublicState,
  type Player,
  type PlayerAnswerRecord,
  type PodiumQuestionRecap,
  type PublicQuestion,
  type Question,
  type QuiSuisJePublicState,
  type QuiSuisJeRevealEntry,
  type QuiSuisJeVisibleOther,
  type ReactionEvent,
  type ReadyMode,
  type RevealStats,
  type RoomPublicState,
  type RoomSettings,
  type ScoringMode,
  type SpecialRoundType,
  type TeamId,
} from '../../shared/types';
import {
  assignImposteurRoles,
  assignLoupGarouRoles,
  autoGroupMoutonAnswers,
  buildLgPetiteFilleClue,
  buildLgRitualState,
  DEFAULT_PARTY_CONFIG,
  evaluateImposteurVictory,
  evaluateLoupGarouVictory,
  evaluateMoutonGroups,
  generateCodenamesBoard,
  getMoutonPromptsByTheme,
  IMPOSTEUR_ROLES_META,
  lgStageRequiredRole,
  LOUP_GAROU_NARRATIVE_CATALOG,
  LOUP_GAROU_ROLES_META,
  MOUTON_PROMPTS,
  normalizeImposteurWord,
  normalizePartyConfig,
  pickImposteurPair,
  pickLgRandomLine,
  shuffleQuiSuisJeDeck,
} from '../../shared/partyData';
import {
  applyBlooketAction,
  applyFakeArtistAction,
  applyGarticPhoneAction,
  applyJackboxAction,
  applyTimeBombAction,
  initBlooket,
  initFakeArtist,
  initGarticPhone,
  initJackbox,
  initTimeBomb,
  pickTimeBombTimeoutCut,
  projectBlooketPrivate,
  projectFakeArtistPrivate,
  projectGarticPhonePrivate,
  projectJackboxPrivate,
  projectTimeBombPrivate,
  type BlooketSecrets,
  type FakeArtistSecrets,
  type GarticPhoneSecrets,
  type JackboxSecrets,
  type TimeBombSecrets,
} from '../../shared/newPartyGames';
import {
  selectQuestionsForGame,
  selectTestDemoQuestions,
} from '../../shared/questionEngine';
import {
  computeSessionPodiumBonuses,
  isRoomAtFinalPodium,
} from '../../shared/sessionScoring';
import {
  buildSpecialRoundSchedule,
  TEST_DEMO_SPECIAL_SCHEDULE,
} from '../../shared/specialRounds';
import {
  auth,
  BLUEPRINT_LIMITS,
  checkGoogleRedirectResult,
  db,
  formatFirebaseAuthError,
  handleFirestoreError,
  OperationType,
  signInGuest,
  signInWithGoogle,
} from './firebase';
import type { SessionRole } from './useGameSocket';

interface SavedFirestoreSession {
  role: 'host' | 'player' | 'tv';
  roomCode: string;
  playerId?: string;
}

interface FirestoreLgSecrets {
  roles: Record<string, LoupGarouRoleId>;
  lovers: [string, string] | null;
  witchHealAvailable: boolean;
  witchPoisonAvailable: boolean;
  wolfVotes: Record<string, string>;
  wolfProposals: Record<string, { targetId: string | null; signal: LgWolfSignal | null; note?: string | null }>;
  dayVotes: Record<string, string | 'skip'>;
  pendingVictimId: string | null;
  witchSaved: boolean;
  witchProtectTargetId?: string | null;
  poisonTargetId: string | null;
  salvateurTargetId: string | null;
  lastSalvateurTargetId: string | null;
  corbeauTargetId: string | null;
  ancienShieldAvailable: boolean;
  peekInfoByPlayer: Record<string, string>;
  afterHunterStage: 'DAWN' | 'NIGHT';
}

type FirestoreNewGameSecrets =
  | { game: 'time_bomb'; data: TimeBombSecrets }
  | { game: 'gartic_phone'; data: GarticPhoneSecrets }
  | { game: 'fake_artist'; data: FakeArtistSecrets }
  | { game: 'jackbox'; data: JackboxSecrets }
  | { game: 'blooket'; data: BlooketSecrets };

interface FirestoreQsSecrets {
  assignments: Record<string, { character: string; category: string }>;
  foundWordsByPlayer: Record<string, string[]>;
  deck: Array<{ name: string; category: string }>;
}

interface FirestoreImpSecrets {
  roles: Record<string, ImposteurRoleId>;
  words: Record<string, string | null>;
  villageWord: string;
  imposteurWord: string;
  usedVillageWords: string[];
  votes: Record<string, string | 'skip'>;
  clueTurnIdx: number;
}

interface FirestorePlayerRecord extends Player {
  uid: string;
  roomCode: string;
  roomHostUid: string;
  answerAtMs: number | null;
  joker5050RequestedQuestion: number | null;
  jokerShieldRequestedQuestion: number | null;
  answerHistory?: PlayerAnswerRecord[];
  moutonAnswer?: string | null;
  cnClueWord?: string | null;
  cnClueCount?: number | null;
  cnGuessIndex?: number | null;
  cnActionNonce?: number | null;
  cnActionType?: 'clue' | 'guess' | 'end_turn' | null;
  lgSecretRole?: LoupGarouRoleId | null;
  lgWolfAllies?: string[] | null;
  lgPeekInfo?: string | null;
  lgLoverName?: string | null;
  lgWitchVictimName?: string | null;
  lgWitchVictimIsSelf?: boolean | null;
  lgRoleAcked?: boolean | null;
  lgNightTargetId?: string | null;
  lgNightTarget2Id?: string | null;
  lgWitchAction?: 'save' | 'poison' | 'skip' | null;
  lgActionNonce?: number | null;
  lgWolfDraftTargetId?: string | null;
  lgWolfSignal?: LgWolfSignal | null;
  lgWolfDraftNote?: string | null;
  lgWolfProposeNonce?: number | null;
  lgWolfProposals?: LgWolfProposal[] | null;
  lgWolfConsensus?: { targetId: string | null; targetName: string | null; aligned: boolean } | null;
  lgMyDayVoteTargetId?: string | 'skip' | null;
  qsVisibleOthers?: QuiSuisJeVisibleOther[] | null;
  qsFoundWords?: string[] | null;
  qsActionType?: 'next_turn' | null;
  qsActionNonce?: number | null;
  impSecretWord?: string | null;
  impSecretRoleHint?: ImposteurRoleId | 'unknown' | null;
  impMyVoteTargetId?: string | 'skip' | null;
  impRoleAcked?: boolean | null;
  impClueText?: string | null;
  impVoteTargetId?: string | 'skip' | null;
  impMrWhiteGuess?: string | null;
  impActionType?: 'clue' | 'vote' | 'mr_white_guess' | null;
  impActionNonce?: number | null;
  ngType?: string | null;
  ngPayload?: unknown;
  ngNonce?: number | null;
  ngPrivate?: Partial<PartyPrivateView> | null;
  partyAction?: Record<string, unknown> | null;
  partySecret?: Record<string, unknown> | null;
  createdAt?: unknown;
  updatedAt?: unknown;
}

const PARTY_ACTION_KEYS = new Set<string>([
  'moutonAnswer',
  'cnClueWord',
  'cnClueCount',
  'cnGuessIndex',
  'cnActionNonce',
  'cnActionType',
  'lgRoleAcked',
  'lgNightTargetId',
  'lgNightTarget2Id',
  'lgWitchAction',
  'lgActionNonce',
  'lgWolfDraftTargetId',
  'lgWolfSignal',
  'lgWolfDraftNote',
  'lgWolfProposeNonce',
  'lgMyDayVoteTargetId',
  'qsActionType',
  'qsActionNonce',
  'impRoleAcked',
  'impClueText',
  'impVoteTargetId',
  'impMyVoteTargetId',
  'impMrWhiteGuess',
  'impActionType',
  'impActionNonce',
  'ngType',
  'ngPayload',
  'ngNonce',
]);

const PARTY_SECRET_KEYS = new Set<string>([
  'lgSecretRole',
  'lgWolfAllies',
  'lgPeekInfo',
  'lgLoverName',
  'lgWitchVictimName',
  'lgWitchVictimIsSelf',
  'lgWolfProposals',
  'lgWolfConsensus',
  'qsVisibleOthers',
  'qsFoundWords',
  'impSecretWord',
  'impSecretRoleHint',
  'ngPrivate',
]);

function unpackPlayerDoc(id: string, raw: Record<string, unknown>): FirestorePlayerRecord {
  const partySecret =
    raw.partySecret && typeof raw.partySecret === 'object'
      ? (raw.partySecret as Record<string, unknown>)
      : null;
  const partyAction =
    raw.partyAction && typeof raw.partyAction === 'object'
      ? (raw.partyAction as Record<string, unknown>)
      : null;
  return {
    ...(raw as Omit<FirestorePlayerRecord, 'id'>),
    ...(partySecret ?? {}),
    ...(partyAction ?? {}),
    id,
  } as FirestorePlayerRecord;
}

function stripUndefinedDeep<T>(value: T): T {
  if (value === undefined) return value;
  if (value === null || typeof value !== 'object') return value;
  if (Array.isArray(value)) {
    return value
      .filter((item) => item !== undefined)
      .map((item) => stripUndefinedDeep(item)) as unknown as T;
  }
  const proto = Object.getPrototypeOf(value);
  if (proto !== Object.prototype && proto !== null) {
    // Preserve Firestore FieldValue sentinels (e.g. serverTimestamp()) and class instances
    return value;
  }
  const out: Record<string, unknown> = {};
  for (const [k, v] of Object.entries(value as Record<string, unknown>)) {
    if (v !== undefined) {
      out[k] = stripUndefinedDeep(v);
    }
  }
  return out as T;
}

function packPlayerPatch(patch: Record<string, unknown>): Record<string, unknown> {
  const hasExplicitAction = Object.prototype.hasOwnProperty.call(patch, 'partyAction');
  const hasExplicitSecret = Object.prototype.hasOwnProperty.call(patch, 'partySecret');
  const out: Record<string, unknown> = {};
  for (const [k, v] of Object.entries(patch)) {
    if (v === undefined) continue;
    const cleanVal = stripUndefinedDeep(v);
    if (PARTY_ACTION_KEYS.has(k)) {
      if (!hasExplicitAction) {
        out[`partyAction.${k}`] = cleanVal;
      }
    } else if (PARTY_SECRET_KEYS.has(k)) {
      if (!hasExplicitSecret) {
        out[`partySecret.${k}`] = cleanVal;
      }
    } else {
      out[k] = cleanVal;
    }
  }
  return out;
}

interface FirestoreRoomDoc {
  roomCode: string;
  hostUid: string;
  activeGame?: PartyGameId;
  phase: GamePhase;
  closed: boolean;
  settings: RoomSettings;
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
  standings: Player[];
  sessionGamesPlayed?: number;
  hostNow: number;
}

const FS_STORAGE_KEY = 'aperoquiz_fs_session_v1';

const APERO_GAGES = [
  'Les joueurs dans le négatif prennent une petite gorgée !',
  'Le dernier à avoir répondu juste trinque avec son voisin de gauche !',
  'Ceux qui ont raté la question distribuent les chips autour de la table !',
  'Les joueurs à -500 pts crient « Santé fieu ! » bien fort !',
  'Le plus lent de la manche sert le prochain verre !',
  'Pas de pitié : -500 points et deux gorgées pour les distraits !',
];

function saveFsSession(session: SavedFirestoreSession | null) {
  try {
    if (!session) {
      sessionStorage.removeItem(FS_STORAGE_KEY);
    } else {
      sessionStorage.setItem(FS_STORAGE_KEY, JSON.stringify(session));
    }
  } catch {
    // Ignore private mode storage errors
  }
}

function loadFsSession(): SavedFirestoreSession | null {
  try {
    const raw = sessionStorage.getItem(FS_STORAGE_KEY);
    if (!raw) return null;
    return JSON.parse(raw) as SavedFirestoreSession;
  } catch {
    return null;
  }
}

function defaultSettings(): RoomSettings {
  return {
    categories: CATEGORIES_META.map((c) => c.id),
    difficulty: 'mix',
    questionCount: 15,
    timePerQuestion: 20,
    scoringMode: 'apero_speed',
    readyMode: 'off',
    betModeEnabled: false,
    suddenDeathEnabled: false,
    subsidiaryEnabled: false,
    jokersEnabled: true,
    streakBonusEnabled: false,
    partyGagesEnabled: false,
    teamMode: false,
    teamCount: 2,
    showQuestionsOnPhones: true,
    doublePointsLastRound: true,
    autoAdvance: true,
    revealDurationSec: 6,
    showIntermediateLeaderboard: false,
    partyConfig: { ...DEFAULT_PARTY_CONFIG },
  };
}

function sanitizeAvatar(raw: string): string {
  const trimmed = (raw || '').trim();
  if (!trimmed) return '🍺';
  if (trimmed.startsWith('data:image/')) {
    if (
      trimmed.length <= BLUEPRINT_LIMITS.AVATAR_MAX &&
      /^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/.test(trimmed)
    ) {
      return trimmed;
    }
    return '🍺';
  }
  return Array.from(trimmed).slice(0, 4).join('') || '🍺';
}

function sanitizeQuestionForFirestore(q: Question): Question {
  return {
    id: q.id,
    category: q.category,
    subType: q.subType ?? '',
    theme: q.theme ?? '',
    difficulty: q.difficulty ?? 'moyen',
    prompt: q.prompt,
    options: [...q.options],
    correctIndex: q.correctIndex,
    punchline: q.punchline,
  };
}

function sanitizePublicQuestion(
  q: Question | null,
  isSubsidiary: boolean,
  hidePromptAndDifficulty: boolean
): PublicQuestion | null {
  if (!q) return null;
  return {
    id: q.id,
    category: q.category,
    theme: q.theme ?? 'Thème surprise',
    difficulty: hidePromptAndDifficulty ? 'moyen' : q.difficulty ?? 'moyen',
    prompt: hidePromptAndDifficulty ? '' : q.prompt,
    options: hidePromptAndDifficulty ? q.options.map(() => '') : [...q.options],
    isSubsidiary,
  };
}

function getActiveTeamIds(teamCount: 2 | 3 | 4): TeamId[] {
  return TEAMS_META.slice(0, teamCount).map((t) => t.id);
}

function pickLightestTeam(
  players: FirestorePlayerRecord[],
  excludeUid: string,
  teamCount: 2 | 3 | 4
): TeamId {
  const activeTeams = getActiveTeamIds(teamCount);
  const counts = new Map<TeamId, number>(activeTeams.map((t) => [t, 0]));
  for (const p of players) {
    if (p.id !== excludeUid && p.teamId && counts.has(p.teamId)) {
      counts.set(p.teamId, (counts.get(p.teamId) ?? 0) + 1);
    }
  }
  let best = activeTeams[0];
  let minCount = Infinity;
  for (const t of activeTeams) {
    const c = counts.get(t) ?? 0;
    if (c < minCount) {
      minCount = c;
      best = t;
    }
  }
  return best;
}

function shuffleNumberArray(count: number): number[] {
  const arr = Array.from({ length: count }, (_, i) => i);
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

function balanceCodenamesPlayersList(
  players: FirestorePlayerRecord[],
  forceRebalance: boolean
): { list: FirestorePlayerRecord[]; changedIds: Set<string> } {
  const copy = players.map((p) => ({ ...p }));
  const changedIds = new Set<string>();
  const activeCopy = copy.filter((p) => !p.spectator);
  for (const p of copy) {
    if (p.spectator && (p.partyTeam !== null || p.partyRole !== null)) {
      p.partyTeam = null;
      p.partyRole = null;
      changedIds.add(p.id);
    }
  }
  if (activeCopy.length === 0) return { list: copy, changedIds };

  if (forceRebalance) {
    const idxs = shuffleNumberArray(activeCopy.length);
    let assignedRedSpy = false;
    let assignedBlueSpy = false;
    idxs.forEach((origIdx, i) => {
      const p = activeCopy[origIdx];
      const nextTeam: 'red' | 'blue' = i % 2 === 0 ? 'red' : 'blue';
      let nextRole: 'spymaster' | 'agent' = 'agent';
      if (nextTeam === 'red' && !assignedRedSpy) {
        nextRole = 'spymaster';
        assignedRedSpy = true;
      } else if (nextTeam === 'blue' && !assignedBlueSpy) {
        nextRole = 'spymaster';
        assignedBlueSpy = true;
      }
      if (p.partyTeam !== nextTeam || p.partyRole !== nextRole) {
        p.partyTeam = nextTeam;
        p.partyRole = nextRole;
        changedIds.add(p.id);
      }
    });
    return { list: copy, changedIds };
  }

  for (const p of activeCopy) {
    if (!p.partyTeam) {
      const reds = activeCopy.filter((x) => x.partyTeam === 'red').length;
      const blues = activeCopy.filter((x) => x.partyTeam === 'blue').length;
      p.partyTeam = reds <= blues ? 'red' : 'blue';
      changedIds.add(p.id);
    }
    if (!p.partyRole) {
      p.partyRole = 'agent';
      changedIds.add(p.id);
    }
  }

  if (activeCopy.length >= 2) {
    const reds = activeCopy.filter((p) => p.partyTeam === 'red');
    const blues = activeCopy.filter((p) => p.partyTeam === 'blue');
    if (reds.length === 0 && blues.length >= 2) {
      const mover = blues.find((p) => p.partyRole !== 'spymaster') ?? blues[blues.length - 1];
      mover.partyTeam = 'red';
      mover.partyRole = 'spymaster';
      changedIds.add(mover.id);
    } else if (blues.length === 0 && reds.length >= 2) {
      const mover = reds.find((p) => p.partyRole !== 'spymaster') ?? reds[reds.length - 1];
      mover.partyTeam = 'blue';
      mover.partyRole = 'spymaster';
      changedIds.add(mover.id);
    }
  }

  for (const team of ['red', 'blue'] as const) {
    const members = activeCopy.filter((p) => p.partyTeam === team);
    const spymasters = members.filter((p) => p.partyRole === 'spymaster');
    if (members.length > 0 && spymasters.length === 0) {
      members[0].partyRole = 'spymaster';
      changedIds.add(members[0].id);
    } else if (spiesCountGreaterThanOne(spymasters)) {
      spymasters.slice(1).forEach((s) => {
        s.partyRole = 'agent';
        changedIds.add(s.id);
      });
    }
  }

  return { list: copy, changedIds };
}

function spiesCountGreaterThanOne(spymasters: FirestorePlayerRecord[]): boolean {
  return spymasters.length > 1;
}

function lgFindNextStageFs(
  lg: LoupGarouPublicState,
  secrets: FirestoreLgSecrets,
  fromStage: LoupGarouStage
): LoupGarouStage | 'RESOLVE_DAWN' {
  const aliveWithRole = (roleId: LoupGarouRoleId) =>
    lg.players.some((p) => p.alive && secrets.roles[p.id] === roleId);

  const order: LoupGarouStage[] = [
    'NIGHT_CUPIDON',
    'NIGHT_SALVATEUR',
    'NIGHT_VOYANTE',
    'NIGHT_LOUPS',
    'NIGHT_SORCIERE',
    'NIGHT_CORBEAU',
  ];
  const startIdx =
    fromStage === 'ROLE_REVEAL' ||
    fromStage === 'DAWN' ||
    fromStage === 'DAY_VOTE' ||
    fromStage === 'DAY_VOTE_REVEAL' ||
    fromStage === 'HUNTER_SHOT'
      ? 0
      : order.indexOf(fromStage) + 1;

  for (let i = Math.max(0, startIdx); i < order.length; i++) {
    const candidate = order[i];
    if (candidate === 'NIGHT_CUPIDON') {
      if (lg.nightNumber === 1 && !secrets.lovers && aliveWithRole('cupidon')) {
        return 'NIGHT_CUPIDON';
      }
    } else if (candidate === 'NIGHT_SALVATEUR') {
      if (aliveWithRole('salvateur')) return 'NIGHT_SALVATEUR';
    } else if (candidate === 'NIGHT_VOYANTE') {
      if (aliveWithRole('voyante')) return 'NIGHT_VOYANTE';
    } else if (candidate === 'NIGHT_LOUPS') {
      if (aliveWithRole('loup')) return 'NIGHT_LOUPS';
    } else if (candidate === 'NIGHT_SORCIERE') {
      if (
        aliveWithRole('sorciere') &&
        (secrets.witchHealAvailable || secrets.witchPoisonAvailable)
      ) {
        return 'NIGHT_SORCIERE';
      }
    } else if (candidate === 'NIGHT_CORBEAU') {
      if (aliveWithRole('corbeau')) return 'NIGHT_CORBEAU';
    }
  }
  return 'RESOLVE_DAWN';
}

function lgApplyKillsAndCheckEndFs(
  lg: LoupGarouPublicState,
  secrets: FirestoreLgSecrets,
  initialKills: Array<{ playerId: string; cause: string }>,
  afterHunterStage: 'DAWN' | 'NIGHT',
  revealOnDeath = true
): { triggeredHunter: boolean; ended: boolean; events: string[] } {
  const events: string[] = [];
  const deadThisStep: string[] = [];
  const shouldReveal = lg.revealRoleOnDeath ?? revealOnDeath;

  const markDead = (pid: string, cause: string) => {
    const target = lg.players.find((p) => p.id === pid);
    if (!target || !target.alive) return;
    const roleId = secrets.roles[pid];
    target.alive = false;
    target.deathCause = cause;
    target.revealedRole = shouldReveal ? roleId : null;
    deadThisStep.push(pid);
    events.push(
      shouldReveal
        ? `💀 ${target.name} (${LOUP_GAROU_ROLES_META[roleId].name}) : ${cause}`
        : `💀 ${target.name} (rôle secret) : ${cause}`
    );

    if (secrets.lovers && (secrets.lovers[0] === pid || secrets.lovers[1] === pid)) {
      const otherId = secrets.lovers[0] === pid ? secrets.lovers[1] : secrets.lovers[0];
      const other = lg.players.find((p) => p.id === otherId);
      if (other && other.alive) {
        markDead(
          otherId,
          pickLgRandomLine(
            LOUP_GAROU_NARRATIVE_CATALOG.loverHeartbreakCauses,
            'Mort(e) de chagrin par amour 💔'
          )
        );
      }
    }
  };

  for (const k of initialKills) {
    markDead(k.playerId, k.cause);
  }

  const deadHunterId = deadThisStep.find((pid) => secrets.roles[pid] === 'chasseur');
  const aliveCountAfter = lg.players.filter((p) => p.alive).length;

  const evalPlayers = lg.players.map((p) => ({
    id: p.id,
    alive: p.alive,
    role: secrets.roles[p.id],
  }));
  const victory = evaluateLoupGarouVictory(evalPlayers, secrets.lovers);

  if (deadHunterId && aliveCountAfter > 0 && !victory) {
    secrets.afterHunterStage = afterHunterStage;
    lg.pendingHunterId = deadHunterId;
    lg.stage = 'HUNTER_SHOT';
    lg.stageEndsAt = null;
    lg.ritual = null;
    return { triggeredHunter: true, ended: false, events };
  }

  if (victory) {
    lg.winnerSide = victory.winnerSide;
    lg.winReason = victory.winReason;
    lg.pendingHunterId = null;
    lg.stage = 'PODIUM';
    lg.stageEndsAt = null;
    lg.ritual = null;
    lg.players.forEach((p) => {
      p.revealedRole = secrets.roles[p.id];
    });
    return { triggeredHunter: false, ended: true, events };
  }

  return { triggeredHunter: false, ended: false, events };
}

function lgMaybeTriggerPetiteFilleClueFs(
  lg: LoupGarouPublicState,
  secrets: FirestoreLgSecrets,
  stage: LoupGarouStage
): { playerId: string; clue: string } | null {
  if (stage !== 'NIGHT_LOUPS') return null;
  const pf = lg.players.find((p) => p.alive && secrets.roles[p.id] === 'petite_fille');
  if (!pf) return null;
  const clue = buildLgPetiteFilleClue(lg.players, secrets.roles, pf.id);
  if (!clue) return null;
  secrets.peekInfoByPlayer[pf.id] = clue;
  return { playerId: pf.id, clue };
}

function lgBuildSalvateurHintFs(
  lg: LoupGarouPublicState,
  secrets: FirestoreLgSecrets
): { playerId: string; hint: string | null } | null {
  const salv = lg.players.find((p) => p.alive && secrets.roles[p.id] === 'salvateur');
  if (!salv) return null;
  if (lg.stage !== 'NIGHT_SALVATEUR' || !secrets.lastSalvateurTargetId) {
    return { playerId: salv.id, hint: null };
  }
  const blockedName = lg.players.find((x) => x.id === secrets.lastSalvateurTargetId)?.name;
  return {
    playerId: salv.id,
    hint: blockedName
      ? `🛡️ Dernier protégé (bloqué cette nuit) : ${blockedName}`.slice(0, 160)
      : null,
  };
}

function lgEnterRoleActiveFs(
  lg: LoupGarouPublicState,
  secrets: FirestoreLgSecrets,
  cfg: PartyConfig,
  targetStage: LoupGarouStage,
  fromContinuousBip3 = false
): { petiteFillePatch: { playerId: string; clue: string } | null } {
  lg.players.forEach((p) => {
    p.nightActionDone = false;
  });
  lg.stage = targetStage;
  const petiteFillePatch = lgMaybeTriggerPetiteFilleClueFs(lg, secrets, targetStage);
  if (cfg.lgRitualEnabled !== false) {
    const nextRitual = buildLgRitualState(
      'ROLE_ACTIVE',
      targetStage,
      cfg,
      lg.ritual?.cueSeq ?? 0,
      lg.nightNumber
    );
    if (fromContinuousBip3 && targetStage !== 'NIGHT_LOUPS') {
      nextRitual.audioCue = 'bip_reclose';
    }
    lg.ritual = nextRitual;
    lg.stageEndsAt = nextRitual.endsAt;
  } else {
    lg.ritual = null;
    lg.stageEndsAt =
      cfg.lgPhaseTimerSec > 0 ? Date.now() + cfg.lgPhaseTimerSec * 1000 : null;
  }
  return { petiteFillePatch };
}

function lgForceDefaultForRoleTimeoutFs(
  lg: LoupGarouPublicState,
  secrets: FirestoreLgSecrets
): boolean {
  let dirty = false;
  if (
    (lg.stage === 'NIGHT_CUPIDON' || lg.stage === 'NIGHT_WOLFY') &&
    lg.nightNumber === 1 &&
    !secrets.lovers
  ) {
    const hasCupidon = lg.players.some(
      (p) => p.alive && secrets.roles[p.id] === 'cupidon'
    );
    if (hasCupidon || lg.stage === 'NIGHT_CUPIDON') {
      const alive = lg.players.filter((p) => p.alive);
      if (alive.length >= 2) {
        secrets.lovers = [alive[0].id, alive[1].id];
        dirty = true;
      }
    }
  }
  if ((lg.stage === 'NIGHT_LOUPS' || lg.stage === 'NIGHT_WOLFY') && !secrets.pendingVictimId) {
    const tally = new Map<string, number>();
    Object.values(secrets.wolfVotes).forEach((tid) => {
      tally.set(tid, (tally.get(tid) ?? 0) + 1);
    });
    const sorted = Array.from(tally.entries()).sort((a, b) => b[1] - a[1]);
    if (sorted[0]?.[0]) {
      secrets.pendingVictimId = sorted[0][0];
    } else {
      const fallback =
        lg.players.find((p) => p.alive && secrets.roles[p.id] !== 'loup') ??
        lg.players.find((p) => p.alive);
      secrets.pendingVictimId = fallback?.id ?? null;
    }
    dirty = true;
  }
  return dirty;
}

function lgResolveNightToDawnFs(
  lg: LoupGarouPublicState,
  secrets: FirestoreLgSecrets,
  cfg: PartyConfig,
  withAwakeMusic = false
) {
  const revealOnDeath = lg.revealRoleOnDeath ?? cfg.lgRevealRoleOnDeath;
  const kills: Array<{ playerId: string; cause: string }> = [];
  const extraDawnNotes: string[] = [];

  if (
    secrets.witchProtectTargetId &&
    secrets.pendingVictimId &&
    secrets.witchProtectTargetId === secrets.pendingVictimId &&
    secrets.witchHealAvailable
  ) {
    secrets.witchSaved = true;
    secrets.witchHealAvailable = false;
    lg.witchHealAvailable = false;
    extraDawnNotes.push('🧪 Tonton Pharmacien a deviné la cible des loups et l’a sauvée !');
  }

  if (secrets.pendingVictimId) {
    if (secrets.salvateurTargetId === secrets.pendingVictimId) {
      extraDawnNotes.push(
        pickLgRandomLine(
          LOUP_GAROU_NARRATIVE_CATALOG.salvateurSaveLines,
          '🛡️ Le Videur du Carré a protégé la victime de la nuit !'
        )
      );
    } else if (!secrets.witchSaved) {
      if (
        secrets.roles[secrets.pendingVictimId] === 'ancien' &&
        secrets.ancienShieldAvailable
      ) {
        secrets.ancienShieldAvailable = false;
        extraDawnNotes.push(
          pickLgRandomLine(
            LOUP_GAROU_NARRATIVE_CATALOG.ancienResistLines,
            '👴 Le Doyen de la Batte a survécu à sa 1re attaque des loups !'
          )
        );
      } else {
        kills.push({
          playerId: secrets.pendingVictimId,
          cause: pickLgRandomLine(
            LOUP_GAROU_NARRATIVE_CATALOG.wolfKillCauses,
            'Dévoré(e) par les Baraki-Garous 🐺'
          ),
        });
      }
    }
  }
  if (secrets.poisonTargetId) {
    kills.push({
      playerId: secrets.poisonTargetId,
      cause: pickLgRandomLine(
        LOUP_GAROU_NARRATIVE_CATALOG.witchPoisonCauses,
        'Empoisonné(e) par Tonton Pharmacien 🧪'
      ),
    });
  }

  if (secrets.corbeauTargetId) {
    const corbeauTarget = lg.players.find(
      (p) => p.id === secrets.corbeauTargetId && p.alive
    );
    if (corbeauTarget) {
      lg.corbeauPenaltyPlayerId = corbeauTarget.id;
      extraDawnNotes.push(
        pickLgRandomLine(
          LOUP_GAROU_NARRATIVE_CATALOG.corbeauMarkLines,
          '🐦‍⬛ Le Corbeau de Wallonie a visé {name} (+2 voix d’office aujourd’hui) !'
        ).replace('{name}', corbeauTarget.name)
      );
    }
  }

  const res = lgApplyKillsAndCheckEndFs(lg, secrets, kills, 'DAWN', revealOnDeath);
  const combinedEvents = [...res.events, ...extraDawnNotes];
  lg.dawnEvents =
    combinedEvents.length > 0
      ? combinedEvents
      : [
          pickLgRandomLine(
            LOUP_GAROU_NARRATIVE_CATALOG.calmDawnLines,
            '🌅 Miraculeusement, personne n’a péri cette nuit !'
          ),
        ];

  if (!res.triggeredHunter && !res.ended) {
    lg.stage = 'DAWN';
    lg.stageEndsAt = null;
    lg.storyBanner = pickLgRandomLine(
      LOUP_GAROU_NARRATIVE_CATALOG.dayDebateRumors,
      '💬 Le café ouvre ses portes… Débattez autour de la table !'
    );
    lg.ritual = withAwakeMusic
      ? buildLgRitualState(
          'DAWN_AWAKE',
          'RESOLVE_DAWN',
          cfg,
          lg.ritual?.cueSeq ?? 0,
          lg.nightNumber
        )
      : null;
  }
}

function lgAdvanceToStageOrDawnFs(
  lg: LoupGarouPublicState,
  secrets: FirestoreLgSecrets,
  cfg: PartyConfig,
  fromStage: LoupGarouStage
): { petiteFillePatch: { playerId: string; clue: string } | null } {
  const next = lgFindNextStageFs(lg, secrets, fromStage);
  if (next === 'RESOLVE_DAWN') {
    lgResolveNightToDawnFs(lg, secrets, cfg, false);
    return { petiteFillePatch: null };
  }
  return lgEnterRoleActiveFs(lg, secrets, cfg, next, false);
}

function lgTransitionAfterRoleCompleteFs(
  lg: LoupGarouPublicState,
  secrets: FirestoreLgSecrets,
  cfg: PartyConfig
): { petiteFillePatch: { playerId: string; clue: string } | null } {
  if (cfg.lgRitualEnabled !== false) {
    const nextRitual = buildLgRitualState(
      'RECLOSING_WAIT',
      lg.stage,
      cfg,
      lg.ritual?.cueSeq ?? 0,
      lg.nightNumber
    );
    lg.ritual = nextRitual;
    lg.stageEndsAt = nextRitual.endsAt;
    return { petiteFillePatch: null };
  }
  return lgAdvanceToStageOrDawnFs(lg, secrets, cfg, lg.stage);
}

function lgAdvanceRitualBeatFs(
  lg: LoupGarouPublicState,
  secrets: FirestoreLgSecrets,
  cfg: PartyConfig
): {
  changed: boolean;
  secretsDirty: boolean;
  petiteFillePatch: { playerId: string; clue: string } | null;
} {
  const ritual = lg.ritual;
  if (!ritual) {
    return { changed: false, secretsDirty: false, petiteFillePatch: null };
  }

  if (ritual.beat === 'PREP_CLOSE') {
    const next = buildLgRitualState(
      'EYES_CLOSED',
      ritual.pendingTargetStage,
      cfg,
      ritual.cueSeq,
      lg.nightNumber,
      false
    );
    lg.ritual = next;
    lg.stageEndsAt = next.endsAt;
    return { changed: true, secretsDirty: false, petiteFillePatch: null };
  }

  if (ritual.beat === 'EYES_CLOSED') {
    const target = ritual.pendingTargetStage;
    if (target === 'RESOLVE_DAWN') {
      lgResolveNightToDawnFs(lg, secrets, cfg, true);
      return { changed: true, secretsDirty: true, petiteFillePatch: null };
    }
    const { petiteFillePatch } = lgEnterRoleActiveFs(lg, secrets, cfg, target, false);
    return {
      changed: true,
      secretsDirty: Boolean(petiteFillePatch),
      petiteFillePatch,
    };
  }

  if (ritual.beat === 'ROLE_ACTIVE') {
    const secretsDirty = lgForceDefaultForRoleTimeoutFs(lg, secrets);
    const { petiteFillePatch } = lgTransitionAfterRoleCompleteFs(lg, secrets, cfg);
    return {
      changed: true,
      secretsDirty: secretsDirty || Boolean(petiteFillePatch),
      petiteFillePatch,
    };
  }

  if (ritual.beat === 'RECLOSING_WAIT') {
    const nextStage = lgFindNextStageFs(lg, secrets, lg.stage);
    if (nextStage === 'RESOLVE_DAWN') {
      const next = buildLgRitualState(
        'DAWN_COUNTDOWN',
        'RESOLVE_DAWN',
        cfg,
        ritual.cueSeq,
        lg.nightNumber
      );
      lg.ritual = next;
      lg.stageEndsAt = next.endsAt;
      return { changed: true, secretsDirty: false, petiteFillePatch: null };
    }
    if (cfg.lgReopenBetweenRoles !== false) {
      lg.stage = nextStage;
      lg.players.forEach((p) => {
        p.nightActionDone = false;
      });
      const next = buildLgRitualState(
        'INTERMISSION_REOPEN',
        nextStage,
        cfg,
        ritual.cueSeq,
        lg.nightNumber
      );
      lg.ritual = next;
      lg.stageEndsAt = next.endsAt;
      return { changed: true, secretsDirty: false, petiteFillePatch: null };
    }
    const { petiteFillePatch } = lgEnterRoleActiveFs(lg, secrets, cfg, nextStage, true);
    return {
      changed: true,
      secretsDirty: Boolean(petiteFillePatch),
      petiteFillePatch,
    };
  }

  if (ritual.beat === 'INTERMISSION_REOPEN') {
    const target = ritual.pendingTargetStage;
    const next = buildLgRitualState(
      'EYES_CLOSED',
      target,
      cfg,
      ritual.cueSeq,
      lg.nightNumber,
      true
    );
    lg.ritual = next;
    lg.stageEndsAt = next.endsAt;
    return { changed: true, secretsDirty: false, petiteFillePatch: null };
  }

  if (ritual.beat === 'DAWN_COUNTDOWN') {
    lgResolveNightToDawnFs(lg, secrets, cfg, true);
    return { changed: true, secretsDirty: true, petiteFillePatch: null };
  }

  return { changed: false, secretsDirty: false, petiteFillePatch: null };
}

function lgMaybeAdvanceNightFs(
  lg: LoupGarouPublicState,
  secrets: FirestoreLgSecrets,
  cfg: PartyConfig
): { advanced: boolean; petiteFillePatch: { playerId: string; clue: string } | null } {
  if (lg.stage === 'NIGHT_WOLFY') {
    const allAliveValidated = lg.players.every((p) => !p.alive || p.nightActionDone);
    if (!allAliveValidated) return { advanced: false, petiteFillePatch: null };
    if (
      lg.nightNumber === 1 &&
      lg.players.some((p) => p.alive && secrets.roles[p.id] === 'cupidon') &&
      !secrets.lovers
    ) {
      return { advanced: false, petiteFillePatch: null };
    }
    const aliveWolves = lg.players.filter(
      (p) => p.alive && secrets.roles[p.id] === 'loup'
    );
    if (
      aliveWolves.length > 0 &&
      !aliveWolves.every((w) => Boolean(secrets.wolfVotes[w.id]))
    ) {
      return { advanced: false, petiteFillePatch: null };
    }
    lgResolveNightToDawnFs(lg, secrets, cfg, false);
    return { advanced: true, petiteFillePatch: null };
  }

  if (cfg.lgRitualEnabled !== false) {
    if (lg.ritual && lg.ritual.beat !== 'ROLE_ACTIVE') {
      return { advanced: false, petiteFillePatch: null };
    }
    const reqRole = lgStageRequiredRole(lg.stage);
    if (!reqRole) return { advanced: false, petiteFillePatch: null };
    const activeRolePlayers = lg.players.filter(
      (p) => p.alive && secrets.roles[p.id] === reqRole
    );
    if (!activeRolePlayers.every((p) => p.nightActionDone)) {
      return { advanced: false, petiteFillePatch: null };
    }
    if (lg.stage === 'NIGHT_CUPIDON' && !secrets.lovers) {
      return { advanced: false, petiteFillePatch: null };
    }
    if (
      lg.stage === 'NIGHT_LOUPS' &&
      activeRolePlayers.length > 0 &&
      !activeRolePlayers.every((w) => Boolean(secrets.wolfVotes[w.id]))
    ) {
      return { advanced: false, petiteFillePatch: null };
    }
    const { petiteFillePatch } = lgTransitionAfterRoleCompleteFs(lg, secrets, cfg);
    return { advanced: true, petiteFillePatch };
  }

  const allAliveValidated = lg.players.every((p) => !p.alive || p.nightActionDone);
  if (!allAliveValidated) return { advanced: false, petiteFillePatch: null };

  if (lg.stage === 'NIGHT_CUPIDON') {
    if (!secrets.lovers) return { advanced: false, petiteFillePatch: null };
    const { petiteFillePatch } = lgAdvanceToStageOrDawnFs(lg, secrets, cfg, 'NIGHT_CUPIDON');
    return { advanced: true, petiteFillePatch };
  }
  if (lg.stage === 'NIGHT_SALVATEUR') {
    const aliveSalv = lg.players.find(
      (p) => p.alive && secrets.roles[p.id] === 'salvateur'
    );
    if (aliveSalv && !aliveSalv.nightActionDone) {
      return { advanced: false, petiteFillePatch: null };
    }
    const { petiteFillePatch } = lgAdvanceToStageOrDawnFs(lg, secrets, cfg, 'NIGHT_SALVATEUR');
    return { advanced: true, petiteFillePatch };
  }
  if (lg.stage === 'NIGHT_VOYANTE') {
    const aliveVoyante = lg.players.find(
      (p) => p.alive && secrets.roles[p.id] === 'voyante'
    );
    if (aliveVoyante && !aliveVoyante.nightActionDone) {
      return { advanced: false, petiteFillePatch: null };
    }
    const { petiteFillePatch } = lgAdvanceToStageOrDawnFs(lg, secrets, cfg, 'NIGHT_VOYANTE');
    return { advanced: true, petiteFillePatch };
  }
  if (lg.stage === 'NIGHT_LOUPS') {
    const aliveWolves = lg.players.filter(
      (p) => p.alive && secrets.roles[p.id] === 'loup'
    );
    if (
      aliveWolves.length > 0 &&
      !aliveWolves.every((w) => Boolean(secrets.wolfVotes[w.id]))
    ) {
      return { advanced: false, petiteFillePatch: null };
    }
    const { petiteFillePatch } = lgAdvanceToStageOrDawnFs(lg, secrets, cfg, 'NIGHT_LOUPS');
    return { advanced: true, petiteFillePatch };
  }
  if (lg.stage === 'NIGHT_SORCIERE') {
    const aliveWitch = lg.players.find(
      (p) => p.alive && secrets.roles[p.id] === 'sorciere'
    );
    if (aliveWitch && !aliveWitch.nightActionDone) {
      return { advanced: false, petiteFillePatch: null };
    }
    const { petiteFillePatch } = lgAdvanceToStageOrDawnFs(lg, secrets, cfg, 'NIGHT_SORCIERE');
    return { advanced: true, petiteFillePatch };
  }
  if (lg.stage === 'NIGHT_CORBEAU') {
    const aliveCorbeau = lg.players.find(
      (p) => p.alive && secrets.roles[p.id] === 'corbeau'
    );
    if (aliveCorbeau && !aliveCorbeau.nightActionDone) {
      return { advanced: false, petiteFillePatch: null };
    }
    lgResolveNightToDawnFs(lg, secrets, cfg, false);
    return { advanced: true, petiteFillePatch: null };
  }
  return { advanced: false, petiteFillePatch: null };
}

function lgBuildWolfConcertationFs(
  lg: LoupGarouPublicState,
  secrets: FirestoreLgSecrets
): {
  proposals: LgWolfProposal[];
  consensus: { targetId: string | null; targetName: string | null; aligned: boolean };
} {
  const aliveWolves = lg.players.filter((p) => p.alive && secrets.roles[p.id] === 'loup');
  const proposals: LgWolfProposal[] = aliveWolves.map((w) => {
    const lockedTarget = secrets.wolfVotes[w.id] ?? null;
    const prop = secrets.wolfProposals[w.id];
    const targetId = lockedTarget ?? prop?.targetId ?? null;
    const targetName = targetId
      ? lg.players.find((x) => x.id === targetId)?.name ?? null
      : null;
    return {
      wolfId: w.id,
      wolfName: w.name,
      wolfAvatar: w.avatar,
      targetId,
      targetName,
      signal: lockedTarget ? 'target' : (prop?.signal ?? null),
      note: prop?.note ?? null,
      locked: Boolean(lockedTarget),
    };
  });
  const chosenIds = proposals
    .map((p) => p.targetId)
    .filter((id): id is string => Boolean(id));
  if (chosenIds.length === 0) {
    return {
      proposals,
      consensus: { targetId: null, targetName: null, aligned: false },
    };
  }
  const tally = new Map<string, number>();
  chosenIds.forEach((id) => tally.set(id, (tally.get(id) ?? 0) + 1));
  const top = Array.from(tally.entries()).sort((a, b) => b[1] - a[1])[0];
  const aligned =
    aliveWolves.length > 0 &&
    chosenIds.length === aliveWolves.length &&
    new Set(chosenIds).size === 1;
  const consensusId = top?.[0] ?? null;
  return {
    proposals,
    consensus: {
      targetId: consensusId,
      targetName: consensusId
        ? lg.players.find((x) => x.id === consensusId)?.name ?? null
        : null,
      aligned,
    },
  };
}

function lgBeginNightFs(
  lg: LoupGarouPublicState,
  secrets: FirestoreLgSecrets,
  cfg: PartyConfig,
  incrementNight: boolean
): { petiteFillePatch: { playerId: string; clue: string } | null } {
  if (incrementNight) {
    lg.nightNumber += 1;
  }
  secrets.wolfVotes = {};
  secrets.wolfProposals = {};
  secrets.dayVotes = {};
  secrets.pendingVictimId = null;
  secrets.witchSaved = false;
  secrets.witchProtectTargetId = null;
  secrets.poisonTargetId = null;
  secrets.lastSalvateurTargetId = secrets.salvateurTargetId ?? null;
  secrets.salvateurTargetId = null;
  secrets.corbeauTargetId = null;
  secrets.peekInfoByPlayer = {};
  lg.corbeauPenaltyPlayerId = null;
  lg.storyBanner = null;
  lg.dawnEvents = [];
  lg.dayVoteResult = null;
  lg.dayVoteRound = 1;
  lg.dayVoteRunoffIds = null;
  lg.dayVoteBreakdown = null;
  lg.dayVoteSummary = null;
  lg.players.forEach((p) => {
    p.nightActionDone = false;
    p.hasVotedDay = false;
    p.dayVoteTargetId = null;
  });

  if (cfg.lgFastWolfyMode !== false) {
    lg.fastWolfyMode = true;
    lg.stage = 'NIGHT_WOLFY';
    lg.ritual = null;
    const petiteFillePatch = lgMaybeTriggerPetiteFilleClueFs(lg, secrets, 'NIGHT_LOUPS');
    lg.stageEndsAt =
      cfg.lgPhaseTimerSec > 0 ? Date.now() + cfg.lgPhaseTimerSec * 1000 : null;
    return { petiteFillePatch };
  }

  lg.fastWolfyMode = false;
  const next = lgFindNextStageFs(lg, secrets, 'ROLE_REVEAL');
  if (next === 'RESOLVE_DAWN') {
    lg.dawnEvents = [
      pickLgRandomLine(
        LOUP_GAROU_NARRATIVE_CATALOG.calmDawnLines,
        '🌅 Une nuit étrangement calme s’achève sur Barakiville.'
      ),
    ];
    lg.stage = 'DAWN';
    lg.stageEndsAt = null;
    lg.ritual = null;
    return { petiteFillePatch: null };
  }
  if (cfg.lgRitualEnabled !== false) {
    lg.stage = next;
    const ritual = buildLgRitualState(
      'PREP_CLOSE',
      next,
      cfg,
      lg.ritual?.cueSeq ?? 0,
      lg.nightNumber
    );
    lg.ritual = ritual;
    lg.stageEndsAt = ritual.endsAt;
    return { petiteFillePatch: null };
  }
  return lgEnterRoleActiveFs(lg, secrets, cfg, next, false);
}

function buildPublicStandings(
  players: FirestorePlayerRecord[],
  settings: RoomSettings,
  phase: GamePhase,
  partyState?: PartyPublicState | null
): Player[] {
  const hideOtherScores =
    !settings.showIntermediateLeaderboard &&
    phase !== 'PODIUM' &&
    phase !== 'PARTY_ACTIVE';

  const list: Player[] = players.slice(0, BLUEPRINT_LIMITS.MAX_STANDINGS).map((p) => {
    const safeScore = typeof p.score === 'number' && Number.isFinite(p.score) ? p.score : 0;
    const safeSessionScore =
      typeof p.sessionScore === 'number' && Number.isFinite(p.sessionScore)
        ? p.sessionScore
        : 0;
    const safeStreak = typeof p.streak === 'number' && Number.isFinite(p.streak) ? p.streak : 0;
    const safeLastPts =
      typeof p.lastPointsEarned === 'number' && Number.isFinite(p.lastPointsEarned)
        ? p.lastPointsEarned
        : 0;
    const compactAvatar =
      typeof p.avatar === 'string' &&
      p.avatar.startsWith('data:image/') &&
      p.avatar.length > 6000
        ? '📷'
        : p.avatar;
    return {
    id: p.id,
    name: p.name,
    avatar: compactAvatar,
    teamId: settings.teamMode ? p.teamId : null,
    ready: p.ready,
    score: hideOtherScores ? 0 : safeScore,
    sessionScore: safeSessionScore,
    spectator: Boolean(p.spectator),
    streak: hideOtherScores ? 0 : safeStreak,
    lastPointsEarned: hideOtherScores ? 0 : safeLastPts,
    lastAnswerCorrect: hideOtherScores ? null : p.lastAnswerCorrect,
    lastAnswerIndex:
      phase === 'QUESTION_REVEAL' || phase === 'LEADERBOARD' || phase === 'PODIUM'
        ? p.lastAnswerIndex
        : null,
    answeredCurrent: p.answeredCurrent,
    betDouble: phase !== 'QUESTION_INTRO' ? p.betDouble : false,
    betLocked: p.betLocked,
    eliminated: p.eliminated,
    eliminatedAtQuestion: p.eliminatedAtQuestion,
    passedSubsidiary: p.passedSubsidiary,
    joker5050Remaining: p.joker5050Remaining,
    jokerShieldRemaining: p.jokerShieldRemaining,
    activeShieldCurrent: false,
    eliminatedOptionsCurrent: [],
    connected: p.connected,
    partyTeam: p.partyTeam ?? null,
    partyRole: p.partyRole ?? null,
    lgAlive:
      partyState?.game === 'loup_garou'
        ? (partyState.loupGarou.players.find((x) => x.id === p.id)?.alive ?? true)
        : true,
  };
  });

  if (hideOtherScores) return list;

  if (settings.suddenDeathEnabled && phase === 'PODIUM') {
    return list.sort((a, b) => {
      if (a.eliminated !== b.eliminated) return a.eliminated ? 1 : -1;
      const aRound = a.eliminatedAtQuestion ?? 999999;
      const bRound = b.eliminatedAtQuestion ?? 999999;
      if (aRound !== bRound) return bRound - aRound;
      return b.score - a.score;
    });
  }

  return list.sort((a, b) => b.score - a.score);
}

function buildPodiumQuestionsList(
  questions: Question[],
  schedule: SpecialRoundType[],
  lastPlayedIndex: number
): PodiumQuestionRecap[] {
  const playedCount = Math.min(questions.length, Math.max(0, lastPlayedIndex + 1));
  const out: PodiumQuestionRecap[] = [];
  for (let i = 0; i < playedCount; i++) {
    const q = questions[i];
    if (!q) continue;
    out.push({
      index: i,
      id: q.id,
      category: q.category,
      theme: q.theme || 'Thème Apéro',
      prompt: q.prompt,
      options: (Array.isArray(q.options) ? q.options : []).filter(
        (opt): opt is string => typeof opt === 'string'
      ),
      correctIndex: q.correctIndex,
      punchline: q.punchline ?? '',
      specialRound: schedule[i] ?? 'normal',
    });
  }
  return out;
}

function toRoomPublicState(
  room: FirestoreRoomDoc,
  playersForViewer: Player[],
  partyPrivate?: PartyPrivateView | null
): RoomPublicState {
  return {
    roomCode: room.roomCode,
    activeGame: room.activeGame ?? 'quiz',
    phase: room.phase,
    settings: room.settings,
    players: playersForViewer,
    customQuestionsCount: room.customQuestionsCount,
    customQuestions: room.customQuestions,
    currentQuestionIndex: room.currentQuestionIndex,
    totalQuestions: room.totalQuestions,
    specialRound: room.specialRound ?? 'normal',
    isDoublePoints: room.isDoublePoints,
    isSubsidiary: room.isSubsidiary,
    currentQuestion: room.currentQuestion,
    questionStartedAt: room.questionStartedAt,
    questionDurationMs: room.questionDurationMs,
    phaseEndsAt: room.phaseEndsAt,
    autoAdvancePaused: room.autoAdvancePaused,
    revealStats: room.revealStats,
    podiumQuestions: room.phase === 'PODIUM' ? (room.podiumQuestions ?? null) : null,
    partyState: room.partyState ?? null,
    partyPrivate: partyPrivate ?? null,
    sessionGamesPlayed: room.sessionGamesPlayed ?? 0,
    serverNow: room.hostNow || Date.now(),
  };
}

function formatFirestoreActionError(err: unknown): string {
  const raw = err instanceof Error ? err.message : String(err);
  let extracted = raw;
  let opInfo = '';
  let diagInfo = '';
  try {
    const parsed = JSON.parse(raw) as {
      error?: string;
      operationType?: string;
      path?: string | null;
      diag?: string;
    };
    if (parsed && typeof parsed.error === 'string') {
      extracted = parsed.error;
    }
    if (parsed?.operationType && parsed?.path) {
      opInfo = ` [${parsed.operationType} · ${parsed.path}]`;
    }
    if (parsed?.diag) {
      diagInfo = ` — Cause détectée : ${parsed.diag}`;
    }
  } catch {
    // Not a JSON-wrapped FirestoreErrorInfo
  }
  const lower = extracted.toLowerCase();
  if (lower.includes('quota exceeded')) {
    return 'Quota Firestore quotidien atteint pour aujourd’hui (réessaie demain ou passe sur Serveur local).';
  }
  if (lower.includes('exceeds the maximum size') || lower.includes('document too large')) {
    return 'Les données envoyées dépassent la taille maximale autorisée par Cloud Firestore. Passe sur Serveur local ou allège les dessins/questions.';
  }
  if (lower.includes('unsupported field value') || lower.includes('invalid-argument')) {
    return `Données invalides pour Cloud Firestore${opInfo}. Réessaie ou passe sur Serveur local.`;
  }
  if (lower.includes('permission') || lower.includes('insufficient permissions')) {
    if (diagInfo) {
      return `Accès Cloud Firestore refusé${opInfo}${diagInfo}`;
    }
    if (auth.currentUser?.isAnonymous) {
      return 'Les règles Firestore déployées bloquent encore les invités sans compte Google. Publie firestore.rules sur la base Firestore ou connecte-toi avec Google ci-dessus.';
    }
    return `Accès Cloud Firestore refusé${opInfo} — vérifie que firestore.rules est bien publié sur la base « ai-studio-aproquiz-27a7a007-957c-4195-a1e2-65cc6035a6cf » dans Firebase Console.`;
  }
  if (lower.includes('offline') || lower.includes('unavailable') || lower.includes('network')) {
    return 'Cloud Firestore est momentanément inaccessible. Vérifie ta connexion Internet ou utilise le mode Solo / Passe-passe.';
  }
  return `Erreur Cloud Firestore${opInfo} : réessaie dans un instant ou utilise le mode Solo / Passe-passe.`;
}

async function commitPartyStartWithSequentialFallback(params: {
  code: string;
  playerOps: Array<{ id: string; patch: Record<string, unknown> }>;
  keyOp?: { exists: boolean; patch: Record<string, unknown> };
  roomPatch: Record<string, unknown>;
}): Promise<void> {
  const { code, playerOps, keyOp, roomPatch } = params;
  const batch = writeBatch(db);
  for (const op of playerOps) {
    batch.update(doc(db, 'rooms', code, 'players', op.id), {
      ...op.patch,
      updatedAt: serverTimestamp(),
    });
  }
  if (keyOp) {
    const keyRef = doc(db, 'rooms', code, 'codenamesKey', 'state');
    if (keyOp.exists) {
      batch.update(keyRef, { ...keyOp.patch, updatedAt: serverTimestamp() });
    } else {
      batch.set(keyRef, { ...keyOp.patch, updatedAt: serverTimestamp() });
    }
  }
  batch.update(doc(db, 'rooms', code), {
    ...roomPatch,
    hostNow: Date.now(),
    updatedAt: serverTimestamp(),
  });

  try {
    await batch.commit();
    return;
  } catch (batchErr) {
    const lower = (batchErr instanceof Error ? batchErr.message : String(batchErr)).toLowerCase();
    const errCode =
      typeof batchErr === 'object' && batchErr !== null && 'code' in batchErr
        ? String((batchErr as { code?: unknown }).code).toLowerCase()
        : '';
    const isPerm =
      errCode === 'permission-denied' ||
      lower.includes('permission') ||
      lower.includes('insufficient permissions');
    if (!isPerm) {
      handleFirestoreError(batchErr, OperationType.WRITE, `rooms/${code}`);
    }
    console.warn('Party start batch denied, retrying sequentially to isolate:', code, batchErr);
  }

  const throwDetailed = (err: unknown, opType: OperationType, path: string, diag: string): never => {
    const payload = {
      error: err instanceof Error ? err.message : String(err),
      operationType: opType,
      path,
      diag,
      authInfo: {
        userId: auth.currentUser?.uid,
        email: auth.currentUser?.email,
        emailVerified: auth.currentUser?.emailVerified,
        isAnonymous: auth.currentUser?.isAnonymous,
      },
    };
    console.error('Firestore Party Start Error: ', JSON.stringify(payload));
    throw new Error(JSON.stringify(payload));
  };

  // 1) Update players individually to isolate any failing player doc/field
  for (const op of playerOps) {
    const pRef = doc(db, 'rooms', code, 'players', op.id);
    const pPath = `rooms/${code}/players/${op.id}`;
    try {
      await updateDoc(pRef, { ...op.patch, updatedAt: serverTimestamp() });
    } catch (pErr) {
      // Retry without partyAction/partySecret only if both are null (e.g. legacy rules edge)
      const isClearingBoth = op.patch.partyAction === null && op.patch.partySecret === null;
      if (isClearingBoth) {
        try {
          const reduced: Record<string, unknown> = { ...op.patch, updatedAt: serverTimestamp() };
          delete reduced.partyAction;
          delete reduced.partySecret;
          await updateDoc(pRef, reduced);
          console.warn('Player update succeeded only after omitting partyAction/partySecret:', pPath);
          continue;
        } catch {
          throwDetailed(
            pErr,
            OperationType.UPDATE,
            pPath,
            `échec joueur même sans partyAction/partySecret (keys=[${Object.keys(op.patch).join(',')}])`
          );
        }
      }
      throwDetailed(
        pErr,
        OperationType.UPDATE,
        pPath,
        `échec joueur (keys=[${Object.keys(op.patch).join(',')}], partySecret=${op.patch.partySecret === null ? 'null' : typeof op.patch.partySecret})`
      );
    }
  }

  // 2) Update/create Code Name secret key if needed
  if (keyOp) {
    const keyRef = doc(db, 'rooms', code, 'codenamesKey', 'state');
    const keyPath = `rooms/${code}/codenamesKey/state`;
    try {
      if (keyOp.exists) {
        await updateDoc(keyRef, { ...keyOp.patch, updatedAt: serverTimestamp() });
      } else {
        await setDoc(keyRef, { ...keyOp.patch, updatedAt: serverTimestamp() });
      }
    } catch (kErr) {
      throwDetailed(
        kErr,
        keyOp.exists ? OperationType.UPDATE : OperationType.CREATE,
        keyPath,
        `échec codenamesKey (${keyOp.exists ? 'update' : 'create'}, keys=[${Object.keys(keyOp.patch).join(',')}])`
      );
    }
  }

  // 3) Update room document individually
  const roomPath = `rooms/${code}`;
  try {
    await updateDoc(doc(db, 'rooms', code), {
      ...roomPatch,
      hostNow: Date.now(),
      updatedAt: serverTimestamp(),
    });
  } catch (rErr) {
    const rawCode =
      typeof rErr === 'object' && rErr !== null && 'code' in rErr
        ? String((rErr as { code?: unknown }).code)
        : 'unknown';
    const rawMsg = rErr instanceof Error ? rErr.message : String(rErr);
    const roomRef = doc(db, 'rooms', code);

    // Workaround for Firestore rules edge where changing `phase` + `partyState` together is denied
    // while each field update succeeds individually.
    if ('phase' in roomPatch && 'partyState' in roomPatch) {
      const nonPhasePatch: Record<string, unknown> = { ...roomPatch };
      delete nonPhasePatch.phase;
      const nonPhaseNoPodium: Record<string, unknown> = { ...nonPhasePatch };
      delete nonPhaseNoPodium.podiumQuestions;

      let stepAOwner: 'nonPhase' | 'nonPhaseNoPodium' | null = null;
      try {
        await updateDoc(roomRef, {
          ...nonPhasePatch,
          hostNow: Date.now(),
          updatedAt: serverTimestamp(),
        });
        stepAOwner = 'nonPhase';
      } catch {
        try {
          await updateDoc(roomRef, {
            ...nonPhaseNoPodium,
            hostNow: Date.now(),
            updatedAt: serverTimestamp(),
          });
          stepAOwner = 'nonPhaseNoPodium';
        } catch {
          stepAOwner = null;
        }
      }

      if (stepAOwner) {
        try {
          await updateDoc(roomRef, {
            phase: roomPatch.phase,
            hostNow: Date.now(),
            updatedAt: serverTimestamp(),
          });
          console.warn(
            `Party start succeeded via two-step room update (${stepAOwner} -> phase):`,
            code
          );
          return;
        } catch (stepBErr) {
          // Revert partyState so room stays cleanly in LOBBY if server forbids phase=PARTY_ACTIVE with partyState!=null
          const stepBCode =
            typeof stepBErr === 'object' && stepBErr !== null && 'code' in stepBErr
              ? String((stepBErr as { code?: unknown }).code)
              : 'unknown';
          try {
            await updateDoc(roomRef, {
              partyState: null,
              hostNow: Date.now(),
              updatedAt: serverTimestamp(),
            });
          } catch {
            // ignore revert failure
          }
          // Check reverse order (phase first, then partyState) strictly for root-cause proof
          let revPhase = 'SKIP';
          let revParty = 'SKIP';
          try {
            await updateDoc(roomRef, {
              phase: roomPatch.phase,
              hostNow: Date.now(),
              updatedAt: serverTimestamp(),
            });
            revPhase = 'OK';
            try {
              await updateDoc(roomRef, {
                partyState: roomPatch.partyState,
                hostNow: Date.now(),
                updatedAt: serverTimestamp(),
              });
              revParty = 'OK';
              console.warn('Party start succeeded via reverse two-step (phase -> partyState):', code);
              return;
            } catch {
              revParty = 'DENY';
              try {
                await updateDoc(roomRef, {
                  phase: 'LOBBY',
                  hostNow: Date.now(),
                  updatedAt: serverTimestamp(),
                });
              } catch {
                // ignore revert failure
              }
            }
          } catch {
            revPhase = 'DENY';
          }

          throwDetailed(
            stepBErr,
            OperationType.UPDATE,
            roomPath,
            `échec two-step (code=${rawCode}, stepA=${stepAOwner}=OK, stepB_phase=${stepBCode}, rev=[phase=${revPhase}, partyState=${revParty}])`
          );
        }
      }
    }

    // Fallback 2: update each non-phase key individually (handles any pair-level Firestore rules edge)
    // and probe single keys if still denied to pinpoint the exact failing field.
    const stripCodenameFullColors = (ps: unknown): unknown => {
      if (
        ps &&
        typeof ps === 'object' &&
        (ps as { game?: unknown }).game === 'codenames' &&
        (ps as { codenames?: unknown }).codenames &&
        typeof (ps as { codenames?: unknown }).codenames === 'object'
      ) {
        const clonedCn = { ...((ps as { codenames: Record<string, unknown> }).codenames) };
        delete clonedCn.fullColorsOnPodium;
        return { ...(ps as Record<string, unknown>), codenames: clonedCn };
      }
      return ps;
    };

    if ('partyState' in roomPatch) {
      const tryUpdate = async (patch: Record<string, unknown>): Promise<boolean> => {
        try {
          await updateDoc(roomRef, {
            ...stripUndefinedDeep(patch),
            hostNow: Date.now(),
            updatedAt: serverTimestamp(),
          });
          return true;
        } catch {
          return false;
        }
      };

      const partyWithoutFull = stripCodenameFullColors(roomPatch.partyState);
      const nonPhaseKeys: Array<string> = Object.keys(roomPatch).filter(
        (k) => k !== 'phase' && k !== 'podiumQuestions' && k !== 'partyState'
      );
      let singleActiveOk = true;
      for (const k of nonPhaseKeys) {
        const ok = await tryUpdate({ [k]: roomPatch[k] });
        if (!ok) singleActiveOk = false;
      }
      const singlePartyOk =
        (await tryUpdate({ partyState: roomPatch.partyState })) ||
        (partyWithoutFull !== roomPatch.partyState
          ? await tryUpdate({ partyState: partyWithoutFull })
          : false);

      if (singlePartyOk) {
        if ('phase' in roomPatch) {
          const singlePhaseOk = await tryUpdate({ phase: roomPatch.phase });
          if (singlePhaseOk) {
            console.warn('Party start succeeded via single-key room updates:', code, {
              singleActiveOk,
            });
            return;
          }
          await tryUpdate({ partyState: null });
        } else {
          return;
        }
      }

      // Single-key diagnostic probe to report exact denied field(s)
      const probeResults: string[] = [];
      for (const k of ['hostNow', 'activeGame', 'podiumQuestions', 'standings', 'partyState', 'phase']) {
        if (k !== 'hostNow' && !(k in roomPatch)) continue;
        const ok =
          k === 'hostNow'
            ? await tryUpdate({})
            : k === 'partyState' && partyWithoutFull !== roomPatch.partyState
              ? await tryUpdate({ partyState: partyWithoutFull })
              : await tryUpdate({ [k]: roomPatch[k] });
        probeResults.push(`${k}=${ok ? 'OK' : 'DENY'}`);
      }
      const hints: string[] = [
        `code=${rawCode}`,
        `keys=[${Object.keys(roomPatch).join(',')}]`,
        `twoStep=stepA_DENY`,
        `probe=[${probeResults.join(', ')}]`,
      ];
      if (rawMsg && !rawMsg.toLowerCase().includes('missing or insufficient permissions')) {
        hints.push(`msg=${rawMsg.slice(0, 120)}`);
      }
      throwDetailed(rErr, OperationType.UPDATE, roomPath, `échec room (${hints.join(', ')})`);
    }

    const hints: string[] = [
      `code=${rawCode}`,
      `keys=[${Object.keys(roomPatch).join(',')}]`,
      'twoStep=stepA_DENY',
    ];
    if (rawMsg && !rawMsg.toLowerCase().includes('missing or insufficient permissions')) {
      hints.push(`msg=${rawMsg.slice(0, 120)}`);
    }
    throwDetailed(rErr, OperationType.UPDATE, roomPath, `échec room (${hints.join(', ')})`);
  }
}

export function useFirestoreGame() {
  const [authReady, setAuthReady] = useState(false);
  const [firebaseUser, setFirebaseUser] = useState<User | null>(null);
  const [authLoading, setAuthLoading] = useState(false);
  const [creatingRoom, setCreatingRoom] = useState(false);
  const creatingRoomRef = useRef(false);

  const [role, setRole] = useState<SessionRole>('none');
  const [activeRoomCode, setActiveRoomCode] = useState<string | null>(null);
  const [playerId, setPlayerId] = useState<string | null>(null);
  const [roomState, setRoomState] = useState<RoomPublicState | null>(null);
  const [serverOffsetMs, setServerOffsetMs] = useState(0);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [reactions, setReactions] = useState<ReactionEvent[]>([]);

  // Mutable host state refs for authoritative phase transitions and timers
  const roomDocRef = useRef<FirestoreRoomDoc | null>(null);
  const hostPlayersRef = useRef<FirestorePlayerRecord[]>([]);
  const gameQuestionsRef = useRef<Question[]>([]);
  const specialScheduleRef = useRef<SpecialRoundType[]>([]);
  const subsidiaryIndicesRef = useRef<Set<number>>(new Set());
  const usedQuestionIdsRef = useRef<Set<string>>(new Set());
  const recentHistoryRef = useRef<string[]>([]);
  const questionExtraMsRef = useRef<number>(0);
  const phaseTimerRef = useRef<number | null>(null);
  const standingsSyncTimerRef = useRef<number | null>(null);
  const lastReactionSentAtRef = useRef<number>(0);
  const lastStandingsJsonRef = useRef<string>('');
  const processingRevealRef = useRef<boolean>(false);
  const processingAdvanceRef = useRef<boolean>(false);
  const scheduledAutoTimerKeyRef = useRef<string | null>(null);
  const hostSessionGenerationRef = useRef<number>(0);
  const seenReactionsRef = useRef<Set<string>>(new Set());
  const myPlayerDocRef = useRef<FirestorePlayerRecord | null>(null);
  const playerJoinedOnceRef = useRef<boolean>(false);

  // Party games host refs & player secret refs
  const moutonPromptOrderRef = useRef<number[]>([]);
  const moutonAnswersRef = useRef<Map<string, string>>(new Map());
  const moutonBlackSheepIdRef = useRef<string | null>(null);
  const cnColorsRef = useRef<CodenamesCardColor[]>([]);
  const lgSecretsRef = useRef<FirestoreLgSecrets | null>(null);
  const qsSecretsRef = useRef<FirestoreQsSecrets | null>(null);
  const impSecretsRef = useRef<FirestoreImpSecrets | null>(null);
  const newGameSecretsRef = useRef<FirestoreNewGameSecrets | null>(null);
  const processedCnNonceRef = useRef<Map<string, number>>(new Map());
  const processedLgNonceRef = useRef<Map<string, number>>(new Map());
  const processedLgWolfProposeNonceRef = useRef<Map<string, number>>(new Map());
  const processedQsNonceRef = useRef<Map<string, number>>(new Map());
  const processedImpNonceRef = useRef<Map<string, number>>(new Map());
  const processedNgNonceRef = useRef<Map<string, number>>(new Map());
  const prevSpyByTeamRef = useRef<{ red: string | null; blue: string | null }>({
    red: null,
    blue: null,
  });
  const hostPartyQueueRef = useRef<Promise<void>>(Promise.resolve());
  const lgRitualTimerRef = useRef<number | null>(null);
  const ngStageTimerRef = useRef<number | null>(null);
  const cnTurnTimerRef = useRef<number | null>(null);
  const cnSpyColorsRef = useRef<CodenamesCardColor[] | null>(null);
  const rebuildPlayerViewFnRef = useRef<(() => void) | null>(null);
  const sessionBonusAwardedRef = useRef<boolean>(false);

  const enqueueHostPartyWork = useCallback(async (fn: () => Promise<void>) => {
    const run = hostPartyQueueRef.current.then(fn);
    hostPartyQueueRef.current = run.catch((err) => {
      console.error('enqueueHostPartyWork error:', err);
      setErrorMessage(formatFirestoreActionError(err));
    });
    return run;
  }, []);

  const resetAllPartyNonces = useCallback(() => {
    processedCnNonceRef.current = new Map();
    processedLgNonceRef.current = new Map();
    processedLgWolfProposeNonceRef.current = new Map();
    processedQsNonceRef.current = new Map();
    processedImpNonceRef.current = new Map();
    processedNgNonceRef.current = new Map();
  }, []);

  const clearHostTimer = useCallback(() => {
    scheduledAutoTimerKeyRef.current = null;
    if (phaseTimerRef.current !== null) {
      window.clearTimeout(phaseTimerRef.current);
      phaseTimerRef.current = null;
    }
    if (lgRitualTimerRef.current !== null) {
      window.clearTimeout(lgRitualTimerRef.current);
      lgRitualTimerRef.current = null;
    }
    if (ngStageTimerRef.current !== null) {
      window.clearTimeout(ngStageTimerRef.current);
      ngStageTimerRef.current = null;
    }
    if (cnTurnTimerRef.current !== null) {
      window.clearTimeout(cnTurnTimerRef.current);
      cnTurnTimerRef.current = null;
    }
  }, []);

  // Auth listener & standalone PWA redirect recovery
  useEffect(() => {
    void checkGoogleRedirectResult().catch((err) => {
      setErrorMessage(formatFirebaseAuthError(err));
    });
    const unsub = onAuthStateChanged(auth, (user) => {
      setFirebaseUser(user);
      setAuthReady(true);
    });
    return () => unsub();
  }, []);

  // Restore saved Firestore session once auth is ready
  useEffect(() => {
    if (!authReady || !firebaseUser) return;
    if (role !== 'none' || activeRoomCode) return;
    const saved = loadFsSession();
    if (!saved || !BLUEPRINT_LIMITS.ROOM_CODE_PATTERN.test(saved.roomCode)) return;

    let cancelled = false;
    const restore = async () => {
      try {
        const roomSnap = await getDoc(doc(db, 'rooms', saved.roomCode));
        if (cancelled) return;
        if (!roomSnap.exists()) {
          saveFsSession(null);
          return;
        }
        const data = roomSnap.data() as FirestoreRoomDoc;
        if (data.closed) {
          saveFsSession(null);
          return;
        }
        if (saved.role === 'host' && data.hostUid === firebaseUser.uid) {
          const secretSnap = await getDoc(
            doc(db, 'rooms', saved.roomCode, 'hostSecrets', 'state')
          );
          if (!cancelled && secretSnap.exists()) {
            const secret = secretSnap.data() as {
              gameQuestions?: Question[];
              subsidiaryIndices?: number[];
              specialSchedule?: SpecialRoundType[];
              lgSecrets?: FirestoreLgSecrets | null;
              qsSecrets?: FirestoreQsSecrets | null;
              impSecrets?: FirestoreImpSecrets | null;
              newGameSecrets?: FirestoreNewGameSecrets | null;
            };
            gameQuestionsRef.current = secret.gameQuestions ?? [];
            specialScheduleRef.current = secret.specialSchedule ?? [];
            subsidiaryIndicesRef.current = new Set(secret.subsidiaryIndices ?? []);
            lgSecretsRef.current = secret.lgSecrets
              ? {
                  ...secret.lgSecrets,
                  wolfProposals: secret.lgSecrets.wolfProposals ?? {},
                  dayVotes: secret.lgSecrets.dayVotes ?? {},
                  witchProtectTargetId: secret.lgSecrets.witchProtectTargetId ?? null,
                  salvateurTargetId: secret.lgSecrets.salvateurTargetId ?? null,
                  lastSalvateurTargetId: secret.lgSecrets.lastSalvateurTargetId ?? null,
                  corbeauTargetId: secret.lgSecrets.corbeauTargetId ?? null,
                  ancienShieldAvailable: secret.lgSecrets.ancienShieldAvailable ?? true,
                }
              : null;
            qsSecretsRef.current = secret.qsSecrets ?? null;
            impSecretsRef.current = secret.impSecrets
              ? {
                  ...secret.impSecrets,
                  votes: secret.impSecrets.votes ?? {},
                  usedVillageWords: secret.impSecrets.usedVillageWords ?? [],
                }
              : null;
            newGameSecretsRef.current = secret.newGameSecrets ?? null;
          }
          if (data.activeGame === 'codenames') {
            const keySnap = await getDoc(
              doc(db, 'rooms', saved.roomCode, 'codenamesKey', 'state')
            );
            if (!cancelled && keySnap.exists()) {
              const keyData = keySnap.data() as { colors?: CodenamesCardColor[] };
              cnColorsRef.current = keyData.colors ?? [];
            }
          }
          if (!cancelled) {
            sessionBonusAwardedRef.current = isRoomAtFinalPodium(
              data.phase,
              data.partyState ?? null
            );
            roomDocRef.current = data;
            setRole('host');
            setPlayerId(null);
            setActiveRoomCode(saved.roomCode);
          }
        } else if (saved.role === 'player') {
          const pSnap = await getDoc(
            doc(db, 'rooms', saved.roomCode, 'players', firebaseUser.uid)
          );
          if (!cancelled && pSnap.exists()) {
            setRole('player');
            setPlayerId(firebaseUser.uid);
            setActiveRoomCode(saved.roomCode);
          } else {
            saveFsSession(null);
          }
        } else if (saved.role === 'tv') {
          if (!cancelled) {
            roomDocRef.current = data;
            setRole('tv');
            setPlayerId(null);
            setRoomState(toRoomPublicState(data, data.standings ?? []));
            setServerOffsetMs((data.hostNow || Date.now()) - Date.now());
            setActiveRoomCode(saved.roomCode);
          }
        }
      } catch {
        saveFsSession(null);
      }
    };
    void restore();

    return () => {
      cancelled = true;
    };
  }, [authReady, firebaseUser, role, activeRoomCode]);

  const ensureSignedIn = useCallback(async (): Promise<User | null> => {
    if (auth.currentUser) return auth.currentUser;
    setAuthLoading(true);
    setErrorMessage(null);
    try {
      const guestUser = await signInGuest();
      return guestUser;
    } catch (err) {
      setErrorMessage(formatFirebaseAuthError(err));
      return null;
    } finally {
      setAuthLoading(false);
    }
  }, []);

  const signInGoogle = useCallback(async () => {
    setAuthLoading(true);
    setErrorMessage(null);
    try {
      await signInWithGoogle();
    } catch (err) {
      setErrorMessage(formatFirebaseAuthError(err));
    } finally {
      setAuthLoading(false);
    }
  }, []);

  // Helper: write room update with exact allowed fields
  const updateRoomFields = useCallback(
    async (roomCode: string, patch: Record<string, unknown>) => {
      const path = `rooms/${roomCode}`;
      try {
        const cleanPatch = stripUndefinedDeep(patch);
        await updateDoc(doc(db, 'rooms', roomCode), {
          ...cleanPatch,
          hostNow: Date.now(),
          updatedAt: serverTimestamp(),
        });
      } catch (err) {
        handleFirestoreError(err, OperationType.UPDATE, path);
      }
    },
    []
  );

  const maybeAwardSessionScoresFs = useCallback(
    async (roomCode: string, curRoom: FirestoreRoomDoc, playersList: FirestorePlayerRecord[]) => {
      if (sessionBonusAwardedRef.current) return;
      if (!isRoomAtFinalPodium(curRoom.phase, curRoom.partyState ?? null)) return;
      const gen = hostSessionGenerationRef.current;
      sessionBonusAwardedRef.current = true;
      const bonuses = computeSessionPodiumBonuses({
        activeGame: curRoom.activeGame ?? 'quiz',
        settings: curRoom.settings,
        players: playersList.map((p) => ({
          id: p.id,
          score: p.score,
          spectator: Boolean(p.spectator),
          eliminated: Boolean(p.eliminated),
          eliminatedAtQuestion: p.eliminatedAtQuestion ?? null,
          partyTeam: p.partyTeam ?? null,
        })),
        partyState: curRoom.partyState ?? null,
        lgRoles: lgSecretsRef.current?.roles ?? null,
        lgLovers: lgSecretsRef.current?.lovers ?? null,
        impRoles: impSecretsRef.current?.roles ?? null,
        tbRoles:
          newGameSecretsRef.current?.game === 'time_bomb'
            ? newGameSecretsRef.current.data.roles
            : null,
      });
      const nextGamesPlayed = Math.max(0, Math.round((curRoom.sessionGamesPlayed ?? 0) + 1));
      const updatedPlayers = playersList.map((p) => ({
        ...p,
        sessionScore: Math.max(0, Math.round((p.sessionScore ?? 0) + (bonuses[p.id] ?? 0))),
      }));
      const nextStandings = buildPublicStandings(
        updatedPlayers,
        curRoom.settings,
        curRoom.phase,
        curRoom.partyState ?? null
      );
      const prevStandingsJson = lastStandingsJsonRef.current;
      try {
        lastStandingsJsonRef.current = JSON.stringify(nextStandings);
        const batch = writeBatch(db);
        for (const p of updatedPlayers) {
          if ((bonuses[p.id] ?? 0) > 0) {
            batch.update(doc(db, 'rooms', roomCode, 'players', p.id), {
              sessionScore: p.sessionScore,
              updatedAt: serverTimestamp(),
            });
          }
        }
        batch.update(doc(db, 'rooms', roomCode), {
          sessionGamesPlayed: nextGamesPlayed,
          standings: nextStandings,
          hostNow: Date.now(),
          updatedAt: serverTimestamp(),
        });
        await batch.commit();
        if (gen === hostSessionGenerationRef.current) {
          hostPlayersRef.current = updatedPlayers;
          if (roomDocRef.current && roomDocRef.current.roomCode === roomCode) {
            roomDocRef.current = {
              ...roomDocRef.current,
              sessionGamesPlayed: nextGamesPlayed,
              standings: nextStandings,
            };
          }
        }
      } catch (err) {
        if (gen === hostSessionGenerationRef.current) {
          sessionBonusAwardedRef.current = false;
          lastStandingsJsonRef.current = prevStandingsJson;
        }
        handleFirestoreError(err, OperationType.WRITE, `rooms/${roomCode}`);
      }
    },
    []
  );

  // Host helper: hydrate hostSecrets/state & codenamesKey/state if refs were cleared (e.g. HMR or reconnect)
  const ensureHostSecretsLoaded = useCallback(async (roomCode: string) => {
    const curRoom = roomDocRef.current;
    const game: PartyGameId = curRoom?.activeGame ?? 'quiz';
    const needsQuiz = game === 'quiz' && gameQuestionsRef.current.length === 0;
    const needsLg = game === 'loup_garou' && !lgSecretsRef.current;
    const needsQs = game === 'qui_suis_je' && !qsSecretsRef.current;
    const needsImp = game === 'imposteur' && !impSecretsRef.current;
    const needsNg =
      (game === 'time_bomb' ||
        game === 'gartic_phone' ||
        game === 'fake_artist' ||
        game === 'jackbox' ||
        game === 'blooket') &&
      (!newGameSecretsRef.current || newGameSecretsRef.current.game !== game);
    const needsCn = game === 'codenames' && cnColorsRef.current.length !== 25;

    if (needsQuiz || needsLg || needsQs || needsImp || needsNg) {
      try {
        const secretSnap = await getDoc(doc(db, 'rooms', roomCode, 'hostSecrets', 'state'));
        if (secretSnap.exists()) {
          const secret = secretSnap.data() as {
            gameQuestions?: Question[];
            subsidiaryIndices?: number[];
            specialSchedule?: SpecialRoundType[];
            lgSecrets?: FirestoreLgSecrets | null;
            qsSecrets?: FirestoreQsSecrets | null;
            impSecrets?: FirestoreImpSecrets | null;
            newGameSecrets?: FirestoreNewGameSecrets | null;
          };
          if (needsQuiz && Array.isArray(secret.gameQuestions)) {
            gameQuestionsRef.current = secret.gameQuestions;
            specialScheduleRef.current = secret.specialSchedule ?? [];
            subsidiaryIndicesRef.current = new Set(secret.subsidiaryIndices ?? []);
          }
          if (needsLg && secret.lgSecrets) {
            lgSecretsRef.current = {
              ...secret.lgSecrets,
              wolfProposals: secret.lgSecrets.wolfProposals ?? {},
              dayVotes: secret.lgSecrets.dayVotes ?? {},
              witchProtectTargetId: secret.lgSecrets.witchProtectTargetId ?? null,
              salvateurTargetId: secret.lgSecrets.salvateurTargetId ?? null,
              lastSalvateurTargetId: secret.lgSecrets.lastSalvateurTargetId ?? null,
              corbeauTargetId: secret.lgSecrets.corbeauTargetId ?? null,
              ancienShieldAvailable: secret.lgSecrets.ancienShieldAvailable ?? true,
            };
          }
          if (needsQs && secret.qsSecrets) {
            qsSecretsRef.current = secret.qsSecrets;
          }
          if (needsImp && secret.impSecrets) {
            impSecretsRef.current = {
              ...secret.impSecrets,
              votes: secret.impSecrets.votes ?? {},
              usedVillageWords: secret.impSecrets.usedVillageWords ?? [],
            };
          }
          if (needsNg && secret.newGameSecrets && secret.newGameSecrets.game === game) {
            newGameSecretsRef.current = secret.newGameSecrets;
          }
        }
      } catch (err) {
        console.error('ensureHostSecretsLoaded failed:', err);
      }
    }
    if (needsCn) {
      try {
        const keySnap = await getDoc(doc(db, 'rooms', roomCode, 'codenamesKey', 'state'));
        if (keySnap.exists()) {
          const keyData = keySnap.data() as { colors?: CodenamesCardColor[] };
          if (Array.isArray(keyData.colors)) {
            cnColorsRef.current = keyData.colors;
          }
        }
      } catch (err) {
        console.error('ensureHostSecretsLoaded codenames failed:', err);
      }
    }
  }, []);

  const revealQuestionRef = useRef<() => Promise<void>>(async () => {});
  const advancePhaseRef = useRef<() => Promise<void>>(async () => {});
  const startQuestionActiveRef = useRef<() => Promise<void>>(async () => {});

  const startQuestionIntro = useCallback(
    async (
      roomCode: string,
      questionIndex: number,
      settings: RoomSettings,
      gameQuestions: Question[],
      schedule: SpecialRoundType[],
      players: FirestorePlayerRecord[]
    ) => {
      clearHostTimer();
      const waitForReady = settings.readyMode === 'every_question';
      const specialRound: SpecialRoundType = schedule[questionIndex] ?? 'normal';
      const isSubsidiary = specialRound === 'subsidiary';
      const isDoublePoints = specialRound === 'double';
      const introDurationMs = specialRound === 'bet' ? 7000 : 2400;
      const phaseEndsAt = waitForReady ? null : Date.now() + introDurationMs;
      const question = gameQuestions[questionIndex] ?? null;
      const publicQ = sanitizePublicQuestion(question, isSubsidiary, true);

      const batch = writeBatch(db);
      const updatedPlayers: FirestorePlayerRecord[] = players.map((p) => ({
        ...p,
        answeredCurrent: false,
        lastAnswerIndex: null,
        lastAnswerCorrect: null,
        lastPointsEarned: 0,
        answerAtMs: null,
        betDouble: false,
        betLocked: false,
        passedSubsidiary: false,
        activeShieldCurrent: false,
        eliminatedOptionsCurrent: [],
        joker5050RequestedQuestion: null,
        jokerShieldRequestedQuestion: null,
        ready: waitForReady ? false : p.ready,
      }));

      for (const p of updatedPlayers) {
        batch.update(doc(db, 'rooms', roomCode, 'players', p.id), {
          answeredCurrent: false,
          lastAnswerIndex: null,
          lastAnswerCorrect: null,
          lastPointsEarned: 0,
          answerAtMs: null,
          betDouble: false,
          betLocked: false,
          passedSubsidiary: false,
          activeShieldCurrent: false,
          eliminatedOptionsCurrent: [],
          joker5050RequestedQuestion: null,
          jokerShieldRequestedQuestion: null,
          ready: p.ready,
          updatedAt: serverTimestamp(),
        });
      }

      const standings = buildPublicStandings(updatedPlayers, settings, 'QUESTION_INTRO');
      lastStandingsJsonRef.current = JSON.stringify(standings);

      batch.update(doc(db, 'rooms', roomCode), {
        phase: 'QUESTION_INTRO',
        currentQuestionIndex: questionIndex,
        totalQuestions: gameQuestions.length,
        specialRound,
        isDoublePoints,
        isSubsidiary,
        currentQuestion: publicQ,
        questionStartedAt: null,
        questionDurationMs: settings.timePerQuestion > 0 ? settings.timePerQuestion * 1000 : 0,
        phaseEndsAt,
        autoAdvancePaused: false,
        revealStats: null,
        podiumQuestions: null,
        standings,
        hostNow: Date.now(),
        updatedAt: serverTimestamp(),
      });

      try {
        await batch.commit();
        hostPlayersRef.current = updatedPlayers;
        if (roomDocRef.current) {
          roomDocRef.current = {
            ...roomDocRef.current,
            phase: 'QUESTION_INTRO',
            currentQuestionIndex: questionIndex,
            totalQuestions: gameQuestions.length,
            specialRound,
            isDoublePoints,
            isSubsidiary,
            currentQuestion: publicQ,
            questionStartedAt: null,
            questionDurationMs:
              settings.timePerQuestion > 0 ? settings.timePerQuestion * 1000 : 0,
            phaseEndsAt,
            autoAdvancePaused: false,
            revealStats: null,
            podiumQuestions: null,
            standings,
          };
        }
      } catch (err) {
        handleFirestoreError(err, OperationType.WRITE, `rooms/${roomCode}`);
      }

      if (!waitForReady) {
        phaseTimerRef.current = window.setTimeout(() => {
          void startQuestionActiveRef.current().catch((err) => {
            console.error('startQuestionActive timer error:', err);
            setErrorMessage(formatFirestoreActionError(err));
          });
        }, introDurationMs);
      }
    },
    [clearHostTimer]
  );

  const startQuestionActive = useCallback(async () => {
    const room = roomDocRef.current;
    if (!room || room.phase !== 'QUESTION_INTRO') return;
    await ensureHostSecretsLoaded(room.roomCode);
    clearHostTimer();
    questionExtraMsRef.current = 0;

    const durationMs =
      room.settings.timePerQuestion > 0 ? room.settings.timePerQuestion * 1000 : 0;
    const startedAt = Date.now();
    const phaseEndsAt = durationMs > 0 ? startedAt + durationMs : null;
    const q = gameQuestionsRef.current[room.currentQuestionIndex] ?? null;
    const specialRound: SpecialRoundType =
      specialScheduleRef.current[room.currentQuestionIndex] ?? 'normal';
    const isSubsidiary = specialRound === 'subsidiary';
    const isDoublePoints = specialRound === 'double';
    const standings = buildPublicStandings(
      hostPlayersRef.current,
      room.settings,
      'QUESTION_ACTIVE'
    );
    lastStandingsJsonRef.current = JSON.stringify(standings);
    const totalQ =
      gameQuestionsRef.current.length > 0
        ? gameQuestionsRef.current.length
        : room.totalQuestions;
    const publicQ = sanitizePublicQuestion(q, isSubsidiary, false);

    await updateRoomFields(room.roomCode, {
      phase: 'QUESTION_ACTIVE',
      currentQuestionIndex: room.currentQuestionIndex,
      totalQuestions: totalQ,
      specialRound,
      isDoublePoints,
      isSubsidiary,
      currentQuestion: publicQ,
      questionStartedAt: startedAt,
      questionDurationMs: durationMs,
      phaseEndsAt,
      autoAdvancePaused: false,
      revealStats: null,
      podiumQuestions: null,
      standings,
    });

    if (roomDocRef.current) {
      roomDocRef.current = {
        ...roomDocRef.current,
        phase: 'QUESTION_ACTIVE',
        totalQuestions: totalQ,
        specialRound,
        isDoublePoints,
        isSubsidiary,
        currentQuestion: publicQ,
        questionStartedAt: startedAt,
        questionDurationMs: durationMs,
        phaseEndsAt,
        autoAdvancePaused: false,
        revealStats: null,
        podiumQuestions: null,
        standings,
      };
    }

    if (durationMs > 0) {
      phaseTimerRef.current = window.setTimeout(() => {
        void revealQuestionRef.current().catch((err) => {
          console.error('revealQuestion timer error:', err);
          setErrorMessage(formatFirestoreActionError(err));
        });
      }, durationMs);
    }
  }, [clearHostTimer, ensureHostSecretsLoaded, updateRoomFields]);

  startQuestionActiveRef.current = startQuestionActive;

  const scheduleRevealAdvance = useCallback(
    (_roomCode: string, settings: RoomSettings, paused: boolean): number | null => {
      clearHostTimer();
      if (!settings.autoAdvance || paused) {
        return null;
      }
      const revealMs = Math.max(3, settings.revealDurationSec) * 1000;
      const endsAt = Date.now() + revealMs;
      phaseTimerRef.current = window.setTimeout(() => {
        void advancePhaseRef.current().catch((err) => {
          console.error('advancePhase timer error:', err);
          setErrorMessage(formatFirestoreActionError(err));
        });
      }, revealMs);
      return endsAt;
    },
    [clearHostTimer]
  );

  const revealQuestion = useCallback(async () => {
    const room = roomDocRef.current;
    if (!room || room.phase !== 'QUESTION_ACTIVE' || processingRevealRef.current) return;
    processingRevealRef.current = true;
    clearHostTimer();

    try {
      await ensureHostSecretsLoaded(room.roomCode);
      const question = gameQuestionsRef.current[room.currentQuestionIndex];
      if (!question) {
        setErrorMessage('Question introuvable pour cette manche. Utilise Suivant ou Salon.');
        return;
      }

      const players = hostPlayersRef.current.map((p) => ({ ...p }));
      const durationMs =
        room.settings.timePerQuestion > 0
          ? room.settings.timePerQuestion * 1000 + questionExtraMsRef.current
          : 60000;
      const startedAt = room.questionStartedAt ?? Date.now() - durationMs;
      const specialRound: SpecialRoundType =
        specialScheduleRef.current[room.currentQuestionIndex] ?? 'normal';
      const isSubsidiary = specialRound === 'subsidiary';
      const isDoublePoints = specialRound === 'double';
      const isBetRound = specialRound === 'bet';
      const isSuddenDeath = specialRound === 'sudden_death';

      const optionCounts: number[] = question.options.map(() => 0);
      for (const player of players) {
        if (player.eliminated || player.spectator) continue;
        if (
          player.lastAnswerIndex !== null &&
          player.lastAnswerIndex >= 0 &&
          player.lastAnswerIndex < question.options.length
        ) {
          optionCounts[player.lastAnswerIndex] += 1;
        }
      }

      const activePlayers = players.filter((p) => !p.eliminated && !p.spectator);
      const correctPlayers = activePlayers
        .filter(
          (p) =>
            !p.passedSubsidiary &&
            p.lastAnswerIndex === question.correctIndex &&
            p.answerAtMs !== null
        )
        .sort((a, b) => (a.answerAtMs ?? 0) - (b.answerAtMs ?? 0));

      const correctRankMap = new Map<string, number>();
      correctPlayers.forEach((p, idx) => correctRankMap.set(p.id, idx));

      const fastestPlayerName = correctPlayers[0]?.name ?? null;
      const secondPlayerName =
        correctPlayers.length >= 2 ? correctPlayers[1].name : null;
      const lastCorrectPlayerName =
        correctPlayers.length >= 3
          ? correctPlayers[correctPlayers.length - 1].name
          : null;

      let someoneFailed = false;
      let subsidiaryPot = 0;
      let subsidiaryWinnersCount = 0;
      let subsidiaryBaseShare = 0;
      let subsidiaryRemainder = 0;
      let subsidiaryPassCount = 0;
      let subsidiaryWrongCount = 0;

      for (const player of players) {
        if (player.eliminated || player.spectator) {
          player.lastPointsEarned = 0;
          player.lastAnswerCorrect = null;
        }
      }

      if (isSubsidiary) {
        for (const player of activePlayers) {
          const rank = correctRankMap.get(player.id);
          if (rank !== undefined) continue;
          if (player.passedSubsidiary || !player.answeredCurrent) {
            player.passedSubsidiary = true;
            player.streak = 0;
            const penalty = player.activeShieldCurrent ? 0 : -250;
            player.score += penalty;
            player.lastPointsEarned = penalty;
            player.lastAnswerCorrect = null;
            subsidiaryPot += Math.abs(penalty);
            subsidiaryPassCount += 1;
          } else {
            someoneFailed = true;
            player.streak = 0;
            const penalty = player.activeShieldCurrent ? 0 : -2500;
            player.score += penalty;
            player.lastPointsEarned = penalty;
            player.lastAnswerCorrect = false;
            subsidiaryPot += Math.abs(penalty);
            subsidiaryWrongCount += 1;
          }
        }

        subsidiaryWinnersCount = correctPlayers.length;
        if (subsidiaryWinnersCount > 0) {
          subsidiaryBaseShare = Math.floor(subsidiaryPot / subsidiaryWinnersCount);
          subsidiaryRemainder = subsidiaryPot % subsidiaryWinnersCount;
          correctPlayers.forEach((player, idx) => {
            const share = subsidiaryBaseShare + (idx < subsidiaryRemainder ? 1 : 0);
            player.streak += 1;
            player.score += share;
            player.lastPointsEarned = share;
            player.lastAnswerCorrect = true;
          });
        }
      } else {
        for (const player of activePlayers) {
          const rank = correctRankMap.get(player.id);
          const betMultiplier = isBetRound && player.betDouble ? 2 : 1;
          const multiplier = (isDoublePoints ? 2 : 1) * betMultiplier;

          if (rank !== undefined) {
            player.streak += 1;
            if (room.settings.scoringMode === 'apero_speed') {
              let base = 500;
              if (rank === 0) base = 1000;
              else if (rank === 1) base = 750;
              else if (correctPlayers.length >= 3 && rank === correctPlayers.length - 1) {
                base = 0;
              }
              const streakBonus =
                room.settings.streakBonusEnabled && player.streak >= 3 ? 250 : 0;
              const earned = (base + streakBonus) * multiplier;
              player.score += earned;
              player.lastPointsEarned = earned;
            } else {
              const elapsed = Math.max(
                0,
                Math.min(durationMs, (player.answerAtMs ?? startedAt) - startedAt)
              );
              const speedRatio = 1 - elapsed / durationMs;
              const basePoints = 500;
              const speedBonus = Math.round(500 * speedRatio);
              const streakBonus = room.settings.streakBonusEnabled
                ? Math.min(400, Math.max(0, player.streak - 1) * 100)
                : 0;
              const earned = (basePoints + speedBonus + streakBonus) * multiplier;
              player.score += earned;
              player.lastPointsEarned = earned;
            }
            player.lastAnswerCorrect = true;
          } else if (player.answeredCurrent) {
            someoneFailed = true;
            player.streak = 0;
            let penalty = room.settings.scoringMode === 'apero_speed' ? -500 : 0;
            if (isBetRound && player.betDouble) {
              penalty = room.settings.scoringMode === 'apero_speed' ? -1000 : -500;
            }
            if (player.activeShieldCurrent) penalty = 0;
            player.score += penalty;
            player.lastPointsEarned = penalty;
            player.lastAnswerCorrect = false;
          } else {
            someoneFailed = true;
            player.streak = 0;
            let penalty = 0;
            if (isBetRound && player.betDouble) {
              penalty = room.settings.scoringMode === 'apero_speed' ? -1000 : -500;
            }
            if (player.activeShieldCurrent) penalty = 0;
            player.score += penalty;
            player.lastPointsEarned = penalty;
            player.lastAnswerCorrect = null;
          }
        }
      }

      const eliminatedNames: string[] = [];
      let repechage = false;
      if (isSuddenDeath && activePlayers.length >= 2) {
        const failedSurvivors = activePlayers.filter((p) => {
          if (p.activeShieldCurrent) return false;
          return isSubsidiary ? p.lastAnswerCorrect === false : p.lastAnswerCorrect !== true;
        });
        const unprotectedCount = activePlayers.filter((p) => !p.activeShieldCurrent).length;
        if (unprotectedCount > 0 && failedSurvivors.length === activePlayers.length) {
          repechage = true;
        } else if (failedSurvivors.length > 0) {
          for (const p of failedSurvivors) {
            p.eliminated = true;
            p.eliminatedAtQuestion = room.currentQuestionIndex;
            eliminatedNames.push(p.name);
          }
        }
      }

      for (const player of players) {
        const record: PlayerAnswerRecord = {
          questionIndex: room.currentQuestionIndex,
          answerIndex: player.lastAnswerIndex,
          correct: player.lastAnswerCorrect,
          passed: player.passedSubsidiary,
          pointsEarned: player.lastPointsEarned,
        };
        const prevHist = Array.isArray(player.answerHistory)
          ? [...player.answerHistory]
          : [];
        const existingIdx = prevHist.findIndex(
          (r) => r.questionIndex === room.currentQuestionIndex
        );
        if (existingIdx >= 0) {
          prevHist[existingIdx] = record;
        } else {
          prevHist.push(record);
        }
        player.answerHistory = prevHist.slice(0, 100);
      }

      const partyGage =
        room.settings.partyGagesEnabled && someoneFailed
          ? APERO_GAGES[room.currentQuestionIndex % APERO_GAGES.length]
          : null;

      const revealStats: RevealStats = {
        correctIndex: question.correctIndex,
        punchline: question.punchline,
        optionCounts,
        fastestPlayerName,
        secondPlayerName,
        lastCorrectPlayerName,
        partyGage,
        isSubsidiary,
        isSuddenDeath,
        subsidiaryPot,
        subsidiaryWinnersCount,
        subsidiaryBaseShare,
        subsidiaryRemainder,
        subsidiaryPassCount,
        subsidiaryWrongCount,
        eliminatedNames,
        repechage,
      };

      const autoAdvanceEndsAt =
        !room.settings.autoAdvance
          ? null
          : Date.now() + Math.max(3, room.settings.revealDurationSec) * 1000;
      const standings = buildPublicStandings(players, room.settings, 'QUESTION_REVEAL');
      lastStandingsJsonRef.current = JSON.stringify(standings);

      const batch = writeBatch(db);
      for (const p of players) {
        batch.update(doc(db, 'rooms', room.roomCode, 'players', p.id), {
          score: p.score,
          streak: p.streak,
          lastPointsEarned: p.lastPointsEarned,
          lastAnswerCorrect: p.lastAnswerCorrect,
          passedSubsidiary: p.passedSubsidiary,
          eliminated: p.eliminated,
          eliminatedAtQuestion: p.eliminatedAtQuestion,
          answerHistory: p.answerHistory ?? [],
          updatedAt: serverTimestamp(),
        });
      }

      batch.update(
        doc(db, 'rooms', room.roomCode),
        stripUndefinedDeep({
          phase: 'QUESTION_REVEAL',
          currentQuestionIndex: room.currentQuestionIndex,
          totalQuestions: gameQuestionsRef.current.length,
          specialRound,
          isDoublePoints,
          isSubsidiary,
          currentQuestion: room.currentQuestion,
          questionStartedAt: room.questionStartedAt,
          questionDurationMs: durationMs,
          phaseEndsAt: autoAdvanceEndsAt,
          autoAdvancePaused: false,
          revealStats,
          podiumQuestions: null,
          standings,
          hostNow: Date.now(),
          updatedAt: serverTimestamp(),
        })
      );

      await batch.commit();
      hostPlayersRef.current = players;
      if (roomDocRef.current) {
        roomDocRef.current = {
          ...roomDocRef.current,
          phase: 'QUESTION_REVEAL',
          currentQuestionIndex: room.currentQuestionIndex,
          totalQuestions: gameQuestionsRef.current.length,
          specialRound,
          isDoublePoints,
          isSubsidiary,
          currentQuestion: room.currentQuestion,
          questionStartedAt: room.questionStartedAt,
          questionDurationMs: durationMs,
          phaseEndsAt: autoAdvanceEndsAt,
          autoAdvancePaused: false,
          revealStats,
          podiumQuestions: null,
          standings,
        };
      }
      scheduleRevealAdvance(room.roomCode, room.settings, false);
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, `rooms/${room.roomCode}`);
    } finally {
      processingRevealRef.current = false;
    }
  }, [clearHostTimer, ensureHostSecretsLoaded, scheduleRevealAdvance]);

  revealQuestionRef.current = revealQuestion;

  const commitQuizPodiumFs = useCallback(
    async (room: FirestoreRoomDoc, totalCount: number) => {
      const fullStandings = buildPublicStandings(
        hostPlayersRef.current,
        room.settings,
        'PODIUM'
      );
      const fullPodiumQuestions = buildPodiumQuestionsList(
        gameQuestionsRef.current,
        specialScheduleRef.current,
        room.currentQuestionIndex
      );
      const compactPodiumQuestions: PodiumQuestionRecap[] = fullPodiumQuestions.map((q) => ({
        ...q,
        prompt: q.prompt.slice(0, 180),
        options: q.options.map((o) => o.slice(0, 90)),
        punchline: '',
      }));
      const compactStandings: Player[] = fullStandings.map((p) => ({
        ...p,
        avatar: p.avatar.startsWith('data:image/') ? '🏆' : p.avatar,
      }));

      const candidates: Array<{
        standings: Player[];
        podiumQuestions: PodiumQuestionRecap[] | null;
        omitPodiumQuestions?: boolean;
      }> = [
        { standings: fullStandings, podiumQuestions: fullPodiumQuestions },
        { standings: fullStandings, podiumQuestions: compactPodiumQuestions },
        { standings: fullStandings, podiumQuestions: null, omitPodiumQuestions: true },
        { standings: compactStandings, podiumQuestions: null, omitPodiumQuestions: true },
      ];

      const estimateBytes = (val: unknown): number => {
        try {
          return new TextEncoder().encode(JSON.stringify(val)).length;
        } catch {
          return JSON.stringify(val).length * 2;
        }
      };

      const fixedWeight = estimateBytes({
        customQuestions: room.customQuestions,
        revealStats: room.revealStats,
        currentQuestion: room.currentQuestion,
        settings: room.settings,
      });

      let startIdx = 0;
      for (let i = 0; i < candidates.length - 1; i++) {
        if (fixedWeight + estimateBytes(candidates[i]) <= 820_000) {
          startIdx = i;
          break;
        }
        startIdx = i + 1;
      }

      let lastErr: unknown = null;
      for (let i = startIdx; i < candidates.length; i++) {
        const cand = candidates[i];
        try {
          lastStandingsJsonRef.current = JSON.stringify(cand.standings);
          const payload: Record<string, unknown> = cand.omitPodiumQuestions
            ? {
                phase: 'PODIUM',
                phaseEndsAt: null,
                standings: cand.standings,
                hostNow: Date.now(),
                updatedAt: serverTimestamp(),
              }
            : {
                phase: 'PODIUM',
                totalQuestions: Math.max(0, Math.min(100, Math.round(totalCount || 0))),
                phaseEndsAt: null,
                autoAdvancePaused: false,
                podiumQuestions: cand.podiumQuestions,
                standings: cand.standings,
                hostNow: Date.now(),
                updatedAt: serverTimestamp(),
              };
          await updateDoc(doc(db, 'rooms', room.roomCode), stripUndefinedDeep(payload));
          if (roomDocRef.current) {
            roomDocRef.current = {
              ...roomDocRef.current,
              phase: 'PODIUM',
              totalQuestions: totalCount,
              phaseEndsAt: null,
              autoAdvancePaused: false,
              podiumQuestions: cand.podiumQuestions,
              standings: cand.standings,
            };
          }
          return;
        } catch (err) {
          lastErr = err;
          const msg = err instanceof Error ? err.message.toLowerCase() : String(err).toLowerCase();
          const errCode =
            typeof err === 'object' && err !== null && 'code' in err
              ? String((err as { code?: unknown }).code).toLowerCase()
              : '';
          const isSizeOrArgError =
            errCode === 'resource-exhausted' ||
            errCode === 'invalid-argument' ||
            msg.includes('exceeds the maximum size') ||
            msg.includes('document too large') ||
            msg.includes('resource-exhausted') ||
            msg.includes('invalid-argument');
          const isPermErrorOnPodiumQuestions =
            (errCode === 'permission-denied' ||
              msg.includes('permission') ||
              msg.includes('insufficient permissions')) &&
            !cand.omitPodiumQuestions;
          if (isPermErrorOnPodiumQuestions) {
            // Jump directly to first candidate that omits podiumQuestions
            const fallbackIdx = candidates.findIndex((c, idx) => idx > i && c.omitPodiumQuestions);
            if (fallbackIdx !== -1) {
              i = fallbackIdx - 1;
              continue;
            }
          }
          if ((!isSizeOrArgError && !isPermErrorOnPodiumQuestions) || i === candidates.length - 1) {
            handleFirestoreError(err, OperationType.UPDATE, `rooms/${room.roomCode}`);
          }
        }
      }
      if (lastErr) {
        handleFirestoreError(lastErr, OperationType.UPDATE, `rooms/${room.roomCode}`);
      }
    },
    []
  );

  const advancePhase = useCallback(async () => {
    const room = roomDocRef.current;
    if (!room || processingAdvanceRef.current) return;
    processingAdvanceRef.current = true;
    clearHostTimer();

    try {
      if (room.phase === 'QUESTION_INTRO') {
        await startQuestionActive();
        return;
      }

      if (room.phase === 'QUESTION_ACTIVE') {
        await revealQuestion();
        return;
      }

      await ensureHostSecretsLoaded(room.roomCode);
      const totalCount =
        gameQuestionsRef.current.length > 0
          ? gameQuestionsRef.current.length
          : Math.max(0, room.totalQuestions || 0);

      if (room.phase === 'QUESTION_REVEAL') {
        const nonSpectators = hostPlayersRef.current.filter((p) => !p.spectator);
        const remainingSurvivors = nonSpectators.filter((p) => !p.eliminated).length;
        const suddenDeathFinished =
          room.settings.suddenDeathEnabled &&
          nonSpectators.length >= 2 &&
          remainingSurvivors <= 1;
        const isLastQuestion =
          totalCount <= 0 || room.currentQuestionIndex >= totalCount - 1;

        if (isLastQuestion || suddenDeathFinished) {
          await commitQuizPodiumFs(room, totalCount);
        } else if (room.settings.showIntermediateLeaderboard) {
          const standings = buildPublicStandings(
            hostPlayersRef.current,
            room.settings,
            'LEADERBOARD'
          );
          lastStandingsJsonRef.current = JSON.stringify(standings);
          await updateRoomFields(room.roomCode, {
            phase: 'LEADERBOARD',
            currentQuestionIndex: room.currentQuestionIndex,
            totalQuestions: totalCount,
            specialRound: room.specialRound ?? 'normal',
            isDoublePoints: room.isDoublePoints,
            isSubsidiary: room.isSubsidiary,
            currentQuestion: room.currentQuestion,
            questionStartedAt: room.questionStartedAt,
            questionDurationMs: room.questionDurationMs,
            phaseEndsAt: null,
            autoAdvancePaused: false,
            revealStats: room.revealStats,
            podiumQuestions: null,
            standings,
          });
          if (roomDocRef.current) {
            roomDocRef.current = {
              ...roomDocRef.current,
              phase: 'LEADERBOARD',
              totalQuestions: totalCount,
              phaseEndsAt: null,
              autoAdvancePaused: false,
              podiumQuestions: null,
              standings,
            };
          }
        } else {
          await startQuestionIntro(
            room.roomCode,
            room.currentQuestionIndex + 1,
            room.settings,
            gameQuestionsRef.current,
            specialScheduleRef.current,
            hostPlayersRef.current
          );
        }
        return;
      }

      if (room.phase === 'LEADERBOARD') {
        if (room.currentQuestionIndex < totalCount - 1) {
          await startQuestionIntro(
            room.roomCode,
            room.currentQuestionIndex + 1,
            room.settings,
            gameQuestionsRef.current,
            specialScheduleRef.current,
            hostPlayersRef.current
          );
        } else {
          await commitQuizPodiumFs(room, totalCount);
        }
      }
    } finally {
      processingAdvanceRef.current = false;
    }
  }, [
    clearHostTimer,
    commitQuizPodiumFs,
    ensureHostSecretsLoaded,
    revealQuestion,
    startQuestionActive,
    startQuestionIntro,
    updateRoomFields,
  ]);

  advancePhaseRef.current = advancePhase;

  // Host helper: persist Loup-Garou secret state safely to hostSecrets/state
  const syncLgSecretsDoc = useCallback(
    async (roomCode: string, hostUid: string, secrets: FirestoreLgSecrets | null) => {
      const secretRef = doc(db, 'rooms', roomCode, 'hostSecrets', 'state');
      const secretPath = `rooms/${roomCode}/hostSecrets/state`;
      try {
        const cleanSecrets: FirestoreLgSecrets | null = secrets
          ? {
              roles: { ...secrets.roles },
              lovers: secrets.lovers ? [secrets.lovers[0], secrets.lovers[1]] : null,
              witchHealAvailable: Boolean(secrets.witchHealAvailable),
              witchPoisonAvailable: Boolean(secrets.witchPoisonAvailable),
              wolfVotes: { ...secrets.wolfVotes },
              wolfProposals: { ...(secrets.wolfProposals ?? {}) },
              dayVotes: { ...(secrets.dayVotes ?? {}) },
              pendingVictimId: secrets.pendingVictimId ?? null,
              witchSaved: Boolean(secrets.witchSaved),
              witchProtectTargetId: secrets.witchProtectTargetId ?? null,
              poisonTargetId: secrets.poisonTargetId ?? null,
              salvateurTargetId: secrets.salvateurTargetId ?? null,
              lastSalvateurTargetId: secrets.lastSalvateurTargetId ?? null,
              corbeauTargetId: secrets.corbeauTargetId ?? null,
              ancienShieldAvailable: Boolean(secrets.ancienShieldAvailable),
              peekInfoByPlayer: { ...secrets.peekInfoByPlayer },
              afterHunterStage: secrets.afterHunterStage === 'NIGHT' ? 'NIGHT' : 'DAWN',
            }
          : null;
        const cleanPayload = stripUndefinedDeep(cleanSecrets);
        const snap = await getDoc(secretRef);
        if (snap.exists()) {
          await updateDoc(secretRef, {
            gameQuestions: [],
            subsidiaryIndices: [],
            specialSchedule: [],
            lgSecrets: cleanPayload,
            qsSecrets: null,
            impSecrets: null,
            newGameSecrets: null,
            updatedAt: serverTimestamp(),
          });
        } else {
          await setDoc(secretRef, {
            roomCode,
            hostUid,
            gameQuestions: [],
            subsidiaryIndices: [],
            specialSchedule: [],
            lgSecrets: cleanPayload,
            updatedAt: serverTimestamp(),
          });
        }
      } catch (err) {
        handleFirestoreError(err, OperationType.WRITE, secretPath);
      }
    },
    []
  );

  // Host helper: persist Qui Suis-Je secret assignments & remaining deck safely to hostSecrets/state
  const syncQsSecretsDoc = useCallback(
    async (roomCode: string, hostUid: string, secrets: FirestoreQsSecrets | null) => {
      const secretRef = doc(db, 'rooms', roomCode, 'hostSecrets', 'state');
      const secretPath = `rooms/${roomCode}/hostSecrets/state`;
      try {
        const cleanSecrets: FirestoreQsSecrets | null = secrets
          ? stripUndefinedDeep({
              assignments: { ...secrets.assignments },
              foundWordsByPlayer: Object.fromEntries(
                Object.entries(secrets.foundWordsByPlayer).map(([k, v]) => [k, [...v]])
              ),
              deck: secrets.deck.map((c) => ({ name: c.name, category: c.category })),
            })
          : null;
        const snap = await getDoc(secretRef);
        if (snap.exists()) {
          await updateDoc(secretRef, {
            gameQuestions: [],
            subsidiaryIndices: [],
            specialSchedule: [],
            qsSecrets: cleanSecrets,
            lgSecrets: null,
            impSecrets: null,
            newGameSecrets: null,
            updatedAt: serverTimestamp(),
          });
        } else {
          await setDoc(secretRef, {
            roomCode,
            hostUid,
            gameQuestions: [],
            subsidiaryIndices: [],
            specialSchedule: [],
            qsSecrets: cleanSecrets,
            updatedAt: serverTimestamp(),
          });
        }
      } catch (err) {
        handleFirestoreError(err, OperationType.WRITE, secretPath);
      }
    },
    []
  );

  // Host helper: persist L'Imposteur secrets safely to hostSecrets/state
  const syncImpSecretsDoc = useCallback(
    async (roomCode: string, hostUid: string, secrets: FirestoreImpSecrets | null) => {
      const secretRef = doc(db, 'rooms', roomCode, 'hostSecrets', 'state');
      const secretPath = `rooms/${roomCode}/hostSecrets/state`;
      try {
        const cleanSecrets: FirestoreImpSecrets | null = secrets
          ? stripUndefinedDeep({
              roles: { ...secrets.roles },
              words: { ...secrets.words },
              villageWord: secrets.villageWord,
              imposteurWord: secrets.imposteurWord,
              usedVillageWords: [...secrets.usedVillageWords],
              votes: { ...(secrets.votes ?? {}) },
              clueTurnIdx: secrets.clueTurnIdx ?? 0,
            })
          : null;
        const snap = await getDoc(secretRef);
        if (snap.exists()) {
          await updateDoc(secretRef, {
            gameQuestions: [],
            subsidiaryIndices: [],
            specialSchedule: [],
            impSecrets: cleanSecrets,
            lgSecrets: null,
            qsSecrets: null,
            newGameSecrets: null,
            updatedAt: serverTimestamp(),
          });
        } else {
          await setDoc(secretRef, {
            roomCode,
            hostUid,
            gameQuestions: [],
            subsidiaryIndices: [],
            specialSchedule: [],
            impSecrets: cleanSecrets,
            updatedAt: serverTimestamp(),
          });
        }
      } catch (err) {
        handleFirestoreError(err, OperationType.WRITE, secretPath);
      }
    },
    []
  );

  // Host helper: persist TimeBomb/Gartic/FakeArtist/Jackbox/Blooket secrets safely to hostSecrets/state
  const syncNewGameSecretsDoc = useCallback(
    async (roomCode: string, hostUid: string, secrets: FirestoreNewGameSecrets | null) => {
      const secretRef = doc(db, 'rooms', roomCode, 'hostSecrets', 'state');
      const secretPath = `rooms/${roomCode}/hostSecrets/state`;
      try {
        const cleanSecrets = stripUndefinedDeep(secrets);
        const snap = await getDoc(secretRef);
        if (snap.exists()) {
          await updateDoc(secretRef, {
            gameQuestions: [],
            subsidiaryIndices: [],
            specialSchedule: [],
            newGameSecrets: cleanSecrets,
            lgSecrets: null,
            qsSecrets: null,
            impSecrets: null,
            updatedAt: serverTimestamp(),
          });
        } else {
          await setDoc(secretRef, {
            roomCode,
            hostUid,
            gameQuestions: [],
            subsidiaryIndices: [],
            specialSchedule: [],
            newGameSecrets: cleanSecrets,
            updatedAt: serverTimestamp(),
          });
        }
      } catch (err) {
        handleFirestoreError(err, OperationType.WRITE, secretPath);
      }
    },
    []
  );

  const projectNewGamePrivateForPlayer = (
    secrets: FirestoreNewGameSecrets,
    playerId: string
  ): Partial<PartyPrivateView> => {
    if (secrets.game === 'time_bomb') {
      return projectTimeBombPrivate(secrets.data, playerId);
    }
    if (secrets.game === 'gartic_phone') {
      return projectGarticPhonePrivate(secrets.data, playerId);
    }
    if (secrets.game === 'fake_artist') {
      return projectFakeArtistPrivate(secrets.data, playerId);
    }
    if (secrets.game === 'jackbox') {
      return projectJackboxPrivate(secrets.data, playerId);
    }
    return projectBlooketPrivate(secrets.data, playerId);
  };

  // Host helper: build per-player Qui Suis-Je visible others list (strictly excluding player's own character)
  const buildQsVisibleOthersForPlayer = (
    viewerId: string,
    qsPlayers: QuiSuisJePublicState['players'],
    qsSecrets: FirestoreQsSecrets
  ): QuiSuisJeVisibleOther[] => {
    return qsPlayers
      .filter((p) => p.id !== viewerId)
      .map((p) => {
        const card = qsSecrets.assignments[p.id];
        return {
          playerId: p.id,
          playerName: p.name,
          playerAvatar: p.avatar,
          character: card?.character ?? 'Mystère',
          category: card?.category ?? 'Bonus',
          score: p.score,
        };
      });
  };

  const scheduleLgRitualTimerRef = useRef<
    (code: string, hostUid: string, ritual: LgRitualState | null | undefined) => void
  >(() => {});

  const runAdvanceLgRitualBeatHostFs = useCallback(
    async (code: string, hostUid: string) => {
      await ensureHostSecretsLoaded(code);
      const curRoom = roomDocRef.current;
      const secrets = lgSecretsRef.current;
      if (
        !curRoom ||
        curRoom.phase !== 'PARTY_ACTIVE' ||
        curRoom.partyState?.game !== 'loup_garou' ||
        !secrets
      ) {
        return;
      }
      const cfg = normalizePartyConfig(curRoom.settings.partyConfig);
      const lg: LoupGarouPublicState = {
        ...curRoom.partyState.loupGarou,
        players: curRoom.partyState.loupGarou.players.map((p) => ({ ...p })),
        dawnEvents: [...curRoom.partyState.loupGarou.dawnEvents],
      };
      if (!lg.ritual || lg.ritual.beat === 'DAWN_AWAKE') return;

      const prevStage = lg.stage;
      const { changed, secretsDirty, petiteFillePatch } = lgAdvanceRitualBeatFs(
        lg,
        secrets,
        cfg
      );
      if (!changed) return;

      const playerUpdates = new Map<string, Record<string, unknown>>();
      const queuePatch = (pid: string, patch: Record<string, unknown>) => {
        playerUpdates.set(pid, {
          ...(playerUpdates.get(pid) ?? {}),
          ...patch,
          updatedAt: serverTimestamp(),
        });
      };

      if (petiteFillePatch) {
        queuePatch(petiteFillePatch.playerId, { lgPeekInfo: petiteFillePatch.clue });
      }

      if (lg.stage === 'NIGHT_SALVATEUR' && lg.ritual?.beat === 'ROLE_ACTIVE') {
        const salvHint = lgBuildSalvateurHintFs(lg, secrets);
        if (salvHint) {
          queuePatch(salvHint.playerId, { lgPeekInfo: salvHint.hint });
        }
      } else if (prevStage === 'NIGHT_SALVATEUR' && lg.stage !== 'NIGHT_SALVATEUR') {
        const salvId = Object.entries(secrets.roles).find(
          ([, r]) => r === 'salvateur'
        )?.[0];
        if (salvId) {
          queuePatch(salvId, { lgPeekInfo: null });
        }
      }

      if (lg.stage === 'NIGHT_LOUPS' && prevStage !== 'NIGHT_LOUPS') {
        const concertation = lgBuildWolfConcertationFs(lg, secrets);
        for (const p of lg.players) {
          if (secrets.roles[p.id] === 'loup') {
            queuePatch(p.id, {
              lgWolfProposals: concertation.proposals,
              lgWolfConsensus: concertation.consensus,
            });
          }
        }
      } else if (prevStage === 'NIGHT_LOUPS' && lg.stage !== 'NIGHT_LOUPS') {
        for (const p of lg.players) {
          if (secrets.roles[p.id] === 'loup') {
            queuePatch(p.id, {
              lgWolfProposals: [],
              lgWolfConsensus: null,
              lgWolfDraftTargetId: null,
              lgWolfSignal: null,
              lgWolfDraftNote: null,
            });
          }
        }
      }

      const witchEntry = Object.entries(secrets.roles).find(
        ([, r]) => r === 'sorciere'
      );
      if (witchEntry) {
        const witchId = witchEntry[0];
        if (lg.stage === 'NIGHT_SORCIERE' && lg.ritual?.beat === 'ROLE_ACTIVE') {
          const victimName =
            secrets.witchHealAvailable && secrets.pendingVictimId
              ? lg.players
                  .find((x) => x.id === secrets.pendingVictimId)
                  ?.name.slice(0, 30) ?? null
              : null;
          queuePatch(witchId, {
            lgWitchVictimName: victimName,
            lgWitchVictimIsSelf: secrets.pendingVictimId === witchId,
          });
        } else if (prevStage === 'NIGHT_SORCIERE' && lg.stage !== 'NIGHT_SORCIERE') {
          queuePatch(witchId, {
            lgWitchVictimName: null,
            lgWitchVictimIsSelf: false,
          });
        }
      }

      if (playerUpdates.size > 0) {
        const pBatch = writeBatch(db);
        playerUpdates.forEach((patch, pid) => {
          pBatch.update(doc(db, 'rooms', code, 'players', pid), packPlayerPatch(patch));
        });
        await pBatch.commit();
      }

      if (secretsDirty) {
        lgSecretsRef.current = secrets;
        await syncLgSecretsDoc(code, hostUid, secrets);
      }

      const nextParty: PartyPublicState = { game: 'loup_garou', loupGarou: lg };
      const standings = buildPublicStandings(
        hostPlayersRef.current,
        curRoom.settings,
        'PARTY_ACTIVE',
        nextParty
      );
      await updateRoomFields(code, { partyState: nextParty, standings });
      lastStandingsJsonRef.current = JSON.stringify(standings);
      roomDocRef.current = { ...curRoom, partyState: nextParty, standings };
      scheduleLgRitualTimerRef.current(code, hostUid, lg.ritual);
    },
    [ensureHostSecretsLoaded, syncLgSecretsDoc, updateRoomFields]
  );

  const advanceLgRitualBeatHostFs = useCallback(
    async (code: string, hostUid: string) => {
      await enqueueHostPartyWork(async () => {
        await runAdvanceLgRitualBeatHostFs(code, hostUid);
      });
    },
    [enqueueHostPartyWork, runAdvanceLgRitualBeatHostFs]
  );

  const scheduleLgRitualTimerFs = useCallback(
    (code: string, hostUid: string, ritual: LgRitualState | null | undefined) => {
      if (lgRitualTimerRef.current !== null) {
        window.clearTimeout(lgRitualTimerRef.current);
        lgRitualTimerRef.current = null;
      }
      if (!ritual || !ritual.endsAt || ritual.beat === 'DAWN_AWAKE') return;
      const delay = Math.max(150, ritual.endsAt - Date.now());
      lgRitualTimerRef.current = window.setTimeout(() => {
        lgRitualTimerRef.current = null;
        void advanceLgRitualBeatHostFs(code, hostUid);
      }, delay);
    },
    [advanceLgRitualBeatHostFs]
  );

  scheduleLgRitualTimerRef.current = scheduleLgRitualTimerFs;

  const scheduleLgWolfyTimerFs = useCallback(
    (code: string, hostUid: string, stageEndsAt: number | null | undefined) => {
      if (lgRitualTimerRef.current !== null) {
        window.clearTimeout(lgRitualTimerRef.current);
        lgRitualTimerRef.current = null;
      }
      if (!stageEndsAt) return;
      const delay = Math.max(200, stageEndsAt - Date.now());
      lgRitualTimerRef.current = window.setTimeout(() => {
        lgRitualTimerRef.current = null;
        hostPartyQueueRef.current = hostPartyQueueRef.current
          .then(async () => {
            await ensureHostSecretsLoaded(code);
            const curRoom = roomDocRef.current;
            const secrets = lgSecretsRef.current;
            if (
              !curRoom ||
              curRoom.phase !== 'PARTY_ACTIVE' ||
              curRoom.partyState?.game !== 'loup_garou' ||
              !secrets
            ) {
              return;
            }
            const lg: LoupGarouPublicState = {
              ...curRoom.partyState.loupGarou,
              players: curRoom.partyState.loupGarou.players.map((p) => ({ ...p })),
              dawnEvents: [...curRoom.partyState.loupGarou.dawnEvents],
            };
            if (lg.stage !== 'NIGHT_WOLFY') return;
            const cfg = normalizePartyConfig(curRoom.settings.partyConfig);
            lgForceDefaultForRoleTimeoutFs(lg, secrets);
            lgResolveNightToDawnFs(lg, secrets, cfg, false);

            const pBatch = writeBatch(db);
            let pBatchDirty = false;
            if (secrets.lovers) {
              const [id1, id2] = secrets.lovers;
              const n1 = lg.players.find((x) => x.id === id1)?.name.slice(0, 30) ?? '';
              const n2 = lg.players.find((x) => x.id === id2)?.name.slice(0, 30) ?? '';
              pBatch.update(
                doc(db, 'rooms', code, 'players', id1),
                packPlayerPatch({ lgLoverName: n2, updatedAt: serverTimestamp() })
              );
              pBatch.update(
                doc(db, 'rooms', code, 'players', id2),
                packPlayerPatch({ lgLoverName: n1, updatedAt: serverTimestamp() })
              );
              pBatchDirty = true;
            }
            for (const p of lg.players) {
              if (secrets.roles[p.id] === 'loup') {
                pBatch.update(
                  doc(db, 'rooms', code, 'players', p.id),
                  packPlayerPatch({
                    lgWolfProposals: [],
                    lgWolfConsensus: null,
                    lgWolfDraftTargetId: null,
                    lgWolfSignal: null,
                    lgWolfDraftNote: null,
                    updatedAt: serverTimestamp(),
                  })
                );
                pBatchDirty = true;
              }
            }
            if (pBatchDirty) await pBatch.commit();

            lgSecretsRef.current = secrets;
            await syncLgSecretsDoc(code, hostUid, secrets);
            const nextParty: PartyPublicState = { game: 'loup_garou', loupGarou: lg };
            const standings = buildPublicStandings(
              hostPlayersRef.current,
              curRoom.settings,
              'PARTY_ACTIVE',
              nextParty
            );
            await updateRoomFields(code, { partyState: nextParty, standings });
            lastStandingsJsonRef.current = JSON.stringify(standings);
            roomDocRef.current = { ...curRoom, partyState: nextParty, standings };
          })
          .catch((err) => {
            console.error('scheduleLgWolfyTimerFs error:', err);
            setErrorMessage(formatFirestoreActionError(err));
          });
      }, delay);
    },
    [ensureHostSecretsLoaded, syncLgSecretsDoc, updateRoomFields]
  );

  const scheduleNewGameStageTimerRef = useRef<(code: string, hostUid: string) => void>(() => {});

  const scheduleNewGameStageTimerFs = useCallback(
    (code: string, hostUid: string) => {
      if (ngStageTimerRef.current !== null) {
        window.clearTimeout(ngStageTimerRef.current);
        ngStageTimerRef.current = null;
      }
      const ng = newGameSecretsRef.current;
      if (!ng) return;
      let endsAt: number | null = null;
      if (ng.game === 'time_bomb' && ng.data.publicState.stage === 'CUTTING') {
        endsAt = ng.data.publicState.stageEndsAt;
      } else if (ng.game === 'gartic_phone') endsAt = ng.data.publicState.stageEndsAt;
      else if (ng.game === 'fake_artist') endsAt = ng.data.publicState.stageEndsAt;
      else if (ng.game === 'jackbox') endsAt = ng.data.publicState.stageEndsAt;
      else if (ng.game === 'blooket' && ng.data.publicState.stage === 'PLAYING') {
        endsAt = ng.data.publicState.endsAt;
      }
      if (!endsAt) return;
      const delay = Math.max(200, endsAt - Date.now());
      ngStageTimerRef.current = window.setTimeout(() => {
        ngStageTimerRef.current = null;
        hostPartyQueueRef.current = hostPartyQueueRef.current
          .then(async () => {
            await ensureHostSecretsLoaded(code);
            const curRoom = roomDocRef.current;
            const curNg = newGameSecretsRef.current;
            if (!curRoom || curRoom.phase !== 'PARTY_ACTIVE' || !curNg) return;
            const cfg = normalizePartyConfig(curRoom.settings.partyConfig);
            const connectedIds = new Set(
              hostPlayersRef.current
                .filter((p) => p.connected && !p.spectator)
                .map((p) => p.id)
            );
            let changed = false;
            let nextParty: PartyPublicState | null = null;
            let finalScores: Record<string, number> | undefined;

            if (curNg.game === 'time_bomb') {
              const cut = pickTimeBombTimeoutCut(curNg.data);
              if (cut) {
                const res = applyTimeBombAction(
                  curNg.data,
                  null,
                  true,
                  {
                    type: 'tb_cut_card',
                    targetPlayerId: cut.targetPlayerId,
                    cardIndex: cut.cardIndex,
                  },
                  cfg,
                  connectedIds
                );
                changed = res.changed;
                finalScores = res.winnerScores;
                if (changed) {
                  nextParty = { game: 'time_bomb', timeBomb: curNg.data.publicState };
                }
              }
            } else if (curNg.game === 'gartic_phone') {
              changed = applyGarticPhoneAction(
                curNg.data,
                null,
                true,
                cfg,
                {
                  type: 'gp_advance_stage',
                },
                connectedIds
              );
              if (changed) {
                nextParty = { game: 'gartic_phone', garticPhone: curNg.data.publicState };
              }
            } else if (curNg.game === 'fake_artist') {
              const res = applyFakeArtistAction(
                curNg.data,
                null,
                true,
                cfg,
                {
                  type: 'fa_submit_stroke',
                  points: [],
                },
                connectedIds
              );
              changed = res.changed;
              finalScores = res.winnerScores;
              if (changed) {
                nextParty = { game: 'fake_artist', fakeArtist: curNg.data.publicState };
              }
            } else if (curNg.game === 'jackbox') {
              const st = curNg.data.publicState;
              const msg: ClientMessage =
                st.stage === 'WRITING' ? { type: 'jb_start_voting' } : { type: 'jb_next_step' };
              const res = applyJackboxAction(curNg.data, null, true, cfg, msg, connectedIds);
              changed = res.changed;
              finalScores = res.finalScores;
              if (changed) {
                nextParty = { game: 'jackbox', jackbox: curNg.data.publicState };
              }
            } else if (curNg.game === 'blooket') {
              const res = applyBlooketAction(curNg.data, null, true, {
                type: 'bk_finish_game',
              });
              changed = res.changed;
              finalScores = res.finalScores;
              if (changed) {
                nextParty = { game: 'blooket', blooket: curNg.data.publicState };
              }
            }

            if (!changed || !nextParty) return;

            if (finalScores) {
              hostPlayersRef.current = hostPlayersRef.current.map((p) => ({
                ...p,
                score: finalScores![p.id] ?? p.score,
              }));
            }

            const pBatch = writeBatch(db);
            for (const p of hostPlayersRef.current) {
              const priv = projectNewGamePrivateForPlayer(curNg, p.id);
              pBatch.update(
                doc(db, 'rooms', code, 'players', p.id),
                packPlayerPatch({
                  ...(finalScores && finalScores[p.id] !== undefined
                    ? { score: finalScores[p.id] }
                    : {}),
                  ngPrivate: priv,
                  updatedAt: serverTimestamp(),
                })
              );
            }
            await pBatch.commit();
            await syncNewGameSecretsDoc(code, hostUid, curNg);

            const standings = buildPublicStandings(
              hostPlayersRef.current,
              curRoom.settings,
              'PARTY_ACTIVE',
              nextParty
            );
            await updateRoomFields(code, { partyState: nextParty, standings });
            lastStandingsJsonRef.current = JSON.stringify(standings);
            roomDocRef.current = { ...curRoom, partyState: nextParty, standings };
            scheduleNewGameStageTimerRef.current(code, hostUid);
          })
          .catch((err) => {
            console.error('scheduleNewGameStageTimerFs error:', err);
            setErrorMessage(formatFirestoreActionError(err));
          });
      }, delay);
    },
    [ensureHostSecretsLoaded, syncNewGameSecretsDoc, updateRoomFields]
  );

  scheduleNewGameStageTimerRef.current = scheduleNewGameStageTimerFs;

  const scheduleCodenamesTurnTimerRef = useRef<
    (code: string, stageEndsAt: number | null | undefined) => void
  >(() => {});

  const scheduleCodenamesTurnTimerFs = useCallback(
    (code: string, stageEndsAt: number | null | undefined) => {
      if (cnTurnTimerRef.current !== null) {
        window.clearTimeout(cnTurnTimerRef.current);
        cnTurnTimerRef.current = null;
      }
      if (!stageEndsAt) return;
      const delay = Math.max(200, stageEndsAt - Date.now());
      cnTurnTimerRef.current = window.setTimeout(() => {
        cnTurnTimerRef.current = null;
        hostPartyQueueRef.current = hostPartyQueueRef.current
          .then(async () => {
            const curRoom = roomDocRef.current;
            if (
              !curRoom ||
              curRoom.phase !== 'PARTY_ACTIVE' ||
              curRoom.partyState?.game !== 'codenames'
            ) {
              return;
            }
            const cur = curRoom.partyState.codenames;
            if (cur.stage !== 'CLUE' && cur.stage !== 'GUESS') return;
            const cfg = normalizePartyConfig(curRoom.settings.partyConfig);
            const nextEndsAt =
              cfg.codenamesTurnTimerSec > 0
                ? Date.now() + cfg.codenamesTurnTimerSec * 1000
                : null;
            const nextCn: CodenamesPublicState = {
              ...cur,
              logs: [
                {
                  team: cur.turnTeam,
                  type: 'pass' as const,
                  text: `⏱️ Temps écoulé ! ${
                    cur.turnTeam === 'red' ? '🔴 Rouge' : '🔵 Bleu'
                  } passe son tour.`,
                },
                ...cur.logs,
              ].slice(0, 20),
              turnTeam: cur.turnTeam === 'red' ? 'blue' : 'red',
              clueWord: null,
              clueCount: null,
              guessesUsedThisTurn: 0,
              maxGuessesThisTurn: 1,
              stage: 'CLUE',
              stageEndsAt: nextEndsAt,
            };
            const nextParty: PartyPublicState = { game: 'codenames', codenames: nextCn };
            const standings = buildPublicStandings(
              hostPlayersRef.current,
              curRoom.settings,
              'PARTY_ACTIVE',
              nextParty
            );
            await updateRoomFields(code, { partyState: nextParty, standings });
            lastStandingsJsonRef.current = JSON.stringify(standings);
            roomDocRef.current = { ...curRoom, partyState: nextParty, standings };
            scheduleCodenamesTurnTimerRef.current(code, nextEndsAt);
          })
          .catch((err) => {
            console.error('scheduleCodenamesTurnTimerFs error:', err);
            setErrorMessage(formatFirestoreActionError(err));
          });
      }, delay);
    },
    [updateRoomFields]
  );

  scheduleCodenamesTurnTimerRef.current = scheduleCodenamesTurnTimerFs;

  // Host helper: start/reset a Code Name 5x5 board
  const startCodenamesBoardFs = useCallback(
    async (
      code: string,
      hostUid: string,
      playersList: FirestorePlayerRecord[],
      settings: RoomSettings
    ) => {
      clearHostTimer();
      sessionBonusAwardedRef.current = false;
      const cfg = normalizePartyConfig(settings.partyConfig);
      const { list: balanced, changedIds } = balanceCodenamesPlayersList(playersList, false);
      const board = generateCodenamesBoard();
      cnColorsRef.current = board.colors;
      processedCnNonceRef.current = new Map();

      const spymasterUids = balanced
        .filter((p) => p.partyRole === 'spymaster')
        .map((p) => p.id);

      const playerOps = balanced.map((p) => {
        const patch: Record<string, unknown> = {
          ready: false,
          score: 0,
          spectator: Boolean(p.spectator),
          partyAction: null,
          partySecret: null,
        };
        if (changedIds.has(p.id)) {
          patch.partyTeam = p.partyTeam ?? null;
          patch.partyRole = p.partyRole ?? null;
        }
        p.ready = false;
        p.score = 0;
        return { id: p.id, patch };
      });
      hostPlayersRef.current = balanced;

      const cnState: CodenamesPublicState = {
        stage: 'CLUE',
        boardId: board.boardId,
        startingTeam: board.startingTeam,
        turnTeam: board.startingTeam,
        redRemaining: board.startingTeam === 'red' ? 9 : 8,
        blueRemaining: board.startingTeam === 'blue' ? 9 : 8,
        clueWord: null,
        clueCount: null,
        guessesUsedThisTurn: 0,
        maxGuessesThisTurn: 1,
        winnerTeam: null,
        winReason: null,
        cards: board.words.map((word, index) => ({
          index,
          word,
          revealed: false,
          revealedColor: null,
          revealedByTeam: null,
        })),
        logs: [
          {
            team: board.startingTeam,
            type: 'clue',
            text: `🎯 Nouvelle grille ! L’équipe ${
              board.startingTeam === 'red' ? 'Rouge' : 'Bleue'
            } commence (9 mots).`,
          },
        ],
        stageEndsAt:
          cfg.codenamesTurnTimerSec > 0
            ? Date.now() + cfg.codenamesTurnTimerSec * 1000
            : null,
      };

      const partyState: PartyPublicState = { game: 'codenames', codenames: cnState };
      const standings = buildPublicStandings(balanced, settings, 'PARTY_ACTIVE', partyState);
      lastStandingsJsonRef.current = JSON.stringify(standings);

      const keyRef = doc(db, 'rooms', code, 'codenamesKey', 'state');
      const keySnap = await getDoc(keyRef);
      const keyOp = keySnap.exists()
        ? {
            exists: true,
            patch: {
              boardId: board.boardId,
              colors: board.colors,
              spymasterUids,
            },
          }
        : {
            exists: false,
            patch: {
              roomCode: code,
              hostUid,
              boardId: board.boardId,
              colors: board.colors,
              spymasterUids,
            },
          };

      await commitPartyStartWithSequentialFallback({
        code,
        playerOps,
        keyOp,
        roomPatch: {
          activeGame: 'codenames',
          phase: 'PARTY_ACTIVE',
          podiumQuestions: null,
          partyState,
          standings,
        },
      });
      if (roomDocRef.current) {
        roomDocRef.current = {
          ...roomDocRef.current,
          activeGame: 'codenames',
          phase: 'PARTY_ACTIVE',
          partyState,
          standings,
        };
      }
      scheduleCodenamesTurnTimerFs(code, cnState.stageEndsAt);
    },
    [clearHostTimer, scheduleCodenamesTurnTimerFs]
  );

  // Host helper: initialize a round of L'Imposteur
  const initImposteurRoundFs = useCallback(
    async (
      code: string,
      hostUid: string,
      playersList: FirestorePlayerRecord[],
      settings: RoomSettings,
      matchRound: number,
      usedVillageWords: string[],
      resetScores: boolean
    ) => {
      clearHostTimer();
      if (resetScores) {
        sessionBonusAwardedRef.current = false;
      }
      const cfg = normalizePartyConfig(settings.partyConfig);
      const activeList = playersList.filter((p) => !p.spectator);
      const playerIds = activeList.map((p) => p.id);
      const impThemeArg =
        cfg.imposteurThemes && cfg.imposteurThemes.length > 0
          ? cfg.imposteurThemes
          : cfg.imposteurTheme;
      const pair = pickImposteurPair(impThemeArg, new Set(usedVillageWords));
      const roles = assignImposteurRoles(
        playerIds,
        cfg.imposteurMinCount ?? cfg.imposteurCount,
        cfg.imposteurMrWhite,
        cfg.imposteurMaxCount ?? cfg.imposteurCount,
        cfg.imposteurMode
      );
      const words: Record<string, string | null> = {};
      for (const pid of playerIds) {
        const r = roles[pid];
        words[pid] =
          r === 'mr_white' ? null : r === 'imposteur' ? pair.imposteurWord : pair.villageWord;
      }
      const turnOrder = [...playerIds];
      for (let i = turnOrder.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [turnOrder[i], turnOrder[j]] = [turnOrder[j], turnOrder[i]];
      }

      const impSecrets: FirestoreImpSecrets = {
        roles,
        words,
        villageWord: pair.villageWord,
        imposteurWord: pair.imposteurWord,
        usedVillageWords: Array.from(
          new Set([...usedVillageWords, pair.villageWord, pair.imposteurWord])
        ).slice(-80),
        votes: {},
        clueTurnIdx: 0,
      };
      impSecretsRef.current = impSecrets;
      processedImpNonceRef.current = new Map();
      await syncImpSecretsDoc(code, hostUid, impSecrets);

      const updatedPlayers = playersList.map((p) => {
        if (p.spectator) {
          return {
            ...p,
            score: resetScores ? 0 : p.score,
            ready: false,
            impSecretWord: null,
            impSecretRoleHint: null,
            impMyVoteTargetId: null,
            impRoleAcked: false,
            impClueText: null,
            impVoteTargetId: null,
            impMrWhiteGuess: null,
            impActionType: null,
            impActionNonce: 0,
          };
        }
        const actualRole = roles[p.id] ?? 'civil';
        const roleHint: ImposteurRoleId | 'unknown' =
          actualRole === 'mr_white' || cfg.imposteurKnowsRole ? actualRole : 'unknown';
        return {
          ...p,
          score: resetScores ? 0 : p.score,
          ready: false,
          impSecretWord: words[p.id] ?? null,
          impSecretRoleHint: roleHint,
          impMyVoteTargetId: null,
          impRoleAcked: false,
          impClueText: null,
          impVoteTargetId: null,
          impMrWhiteGuess: null,
          impActionType: null,
          impActionNonce: 0,
        };
      });
      hostPlayersRef.current = updatedPlayers;

      const impState: ImposteurPublicState = {
        stage: 'WORD_REVEAL',
        matchRound,
        roundsToWin: cfg.imposteurRoundsToWin,
        clueRoundNumber: 1,
        clueMode: cfg.imposteurClueMode,
        theme: pair.theme,
        turnOrder,
        activePlayerId: turnOrder[0] ?? null,
        clues: [],
        players: activeList.map((p) => ({
          id: p.id,
          name: p.name,
          avatar: p.avatar,
          alive: true,
          score: resetScores ? 0 : p.score,
          roleAcked: false,
          hasVoted: false,
          deathCause: null,
          revealedRole: null,
          revealedWord: null,
        })),
        voteRound: 1,
        voteRunoffIds: null,
        voteBreakdown: null,
        voteResult: null,
        voteSummary: null,
        pendingMrWhiteId: null,
        mrWhiteGuessResult: null,
        villageWordOnPodium: null,
        imposteurWordOnPodium: null,
        winnerSide: null,
        winReason: null,
        stageEndsAt: null,
      };

      const partyState: PartyPublicState = { game: 'imposteur', imposteur: impState };
      const standings = buildPublicStandings(
        updatedPlayers,
        settings,
        'PARTY_ACTIVE',
        partyState
      );
      lastStandingsJsonRef.current = JSON.stringify(standings);

      await commitPartyStartWithSequentialFallback({
        code,
        playerOps: updatedPlayers.map((p) => ({
          id: p.id,
          patch: {
            score: p.score,
            ready: false,
            spectator: Boolean(p.spectator),
            partyAction: null,
            partySecret: {
              impSecretWord: p.impSecretWord ?? null,
              impSecretRoleHint: p.impSecretRoleHint ?? null,
            },
          },
        })),
        roomPatch: {
          activeGame: 'imposteur',
          phase: 'PARTY_ACTIVE',
          podiumQuestions: null,
          partyState: stripUndefinedDeep(partyState),
          standings,
        },
      });
      if (roomDocRef.current) {
        roomDocRef.current = {
          ...roomDocRef.current,
          activeGame: 'imposteur',
          phase: 'PARTY_ACTIVE',
          partyState,
          standings,
        };
      }
    },
    [clearHostTimer, syncImpSecretsDoc]
  );

  // Host helper: finalize L'Imposteur round & award points
  const finalizeImposteurRoundFs = (
    imp: ImposteurPublicState,
    secrets: FirestoreImpSecrets,
    playersList: FirestorePlayerRecord[],
    winnerSide: 'civils' | 'imposteurs' | 'mr_white',
    winReason: string
  ): FirestorePlayerRecord[] => {
    const scoreById = new Map<string, number>();
    for (const pubP of imp.players) {
      const r = secrets.roles[pubP.id] ?? 'civil';
      pubP.revealedRole = r;
      pubP.revealedWord = secrets.words[pubP.id] ?? null;
      if (winnerSide === 'civils' && r === 'civil') {
        pubP.score += 2;
      } else if (winnerSide === 'imposteurs' && r === 'imposteur') {
        pubP.score += 3;
      } else if (winnerSide === 'imposteurs' && r === 'mr_white' && pubP.alive) {
        pubP.score += 4;
      } else if (winnerSide === 'mr_white' && r === 'mr_white') {
        pubP.score += 4;
      }
      scoreById.set(pubP.id, pubP.score);
    }
    imp.winnerSide = winnerSide;
    imp.winReason = winReason;
    imp.villageWordOnPodium = secrets.villageWord;
    imp.imposteurWordOnPodium = secrets.imposteurWord;
    imp.pendingMrWhiteId = null;
    imp.stageEndsAt = null;
    imp.stage = 'PODIUM';
    return playersList.map((p) => ({
      ...p,
      score: scoreById.get(p.id) ?? p.score,
    }));
  };

  // Host helper: advance L'Imposteur to next clue round with a BRAND NEW secret word pair
  // (keeping surviving players' roles strictly hidden and unchanged!)
  const advanceImposteurNextWordRoundFs = (
    imp: ImposteurPublicState,
    secrets: FirestoreImpSecrets,
    cfg: PartyConfig
  ): Array<{
    playerId: string;
    patch: {
      partyAction: null;
      partySecret: {
        impSecretWord: string | null;
        impSecretRoleHint: ImposteurRoleId | 'unknown' | null;
        impMyVoteTargetId: null;
      };
    };
  }> => {
    const impThemeArg =
      cfg.imposteurThemes && cfg.imposteurThemes.length > 0
        ? cfg.imposteurThemes
        : cfg.imposteurTheme;
    const pair = pickImposteurPair(impThemeArg, new Set(secrets.usedVillageWords));
    secrets.villageWord = pair.villageWord;
    secrets.imposteurWord = pair.imposteurWord;
    secrets.usedVillageWords = Array.from(
      new Set([...secrets.usedVillageWords, pair.villageWord, pair.imposteurWord])
    ).slice(-80);
    secrets.votes = {};
    secrets.clueTurnIdx = 0;

    imp.theme = pair.theme;
    imp.clueRoundNumber += 1;
    imp.clues = [];
    imp.voteRound = 1;
    imp.voteRunoffIds = null;
    imp.voteBreakdown = null;
    imp.voteResult = null;
    imp.voteSummary = null;
    imp.pendingMrWhiteId = null;
    imp.mrWhiteGuessResult = null;
    imp.stageEndsAt = null;

    const firstAlive = imp.turnOrder.find((id) =>
      imp.players.some((p) => p.id === id && p.alive)
    );
    imp.activePlayerId = firstAlive ?? null;
    imp.stage = 'WORD_REVEAL';

    const playerUpdates: Array<{
      playerId: string;
      patch: {
        partyAction: null;
        partySecret: {
          impSecretWord: string | null;
          impSecretRoleHint: ImposteurRoleId | 'unknown' | null;
          impMyVoteTargetId: null;
        };
      };
    }> = [];

    for (const p of imp.players) {
      p.hasVoted = false;
      p.roleAcked = !p.alive;
      if (p.alive) {
        p.revealedRole = null;
        p.revealedWord = null;
        const actualRole = secrets.roles[p.id] ?? 'civil';
        const newWord =
          actualRole === 'mr_white'
            ? null
            : actualRole === 'imposteur'
              ? pair.imposteurWord
              : pair.villageWord;
        secrets.words[p.id] = newWord;
        const roleHint: ImposteurRoleId | 'unknown' =
          actualRole === 'mr_white' || cfg.imposteurKnowsRole ? actualRole : 'unknown';
        playerUpdates.push({
          playerId: p.id,
          patch: {
            partyAction: null,
            partySecret: {
              impSecretWord: newWord,
              impSecretRoleHint: roleHint,
              impMyVoteTargetId: null,
            },
          },
        });
      } else {
        playerUpdates.push({
          playerId: p.id,
          patch: {
            partyAction: null,
            partySecret: {
              impSecretWord: null,
              impSecretRoleHint: null,
              impMyVoteTargetId: null,
            },
          },
        });
      }
    }
    return playerUpdates;
  };

  // Host listeners: room + players + reactions
  useEffect(() => {
    if (!authReady || !firebaseUser || role !== 'host' || !activeRoomCode) return;

    const unsubs: Unsubscribe[] = [];

    const roomPath = `rooms/${activeRoomCode}`;
    unsubs.push(
      onSnapshot(
        doc(db, 'rooms', activeRoomCode),
        (snap) => {
          if (!snap.exists()) {
            saveFsSession(null);
            setRole('none');
            setActiveRoomCode(null);
            setRoomState(null);
            return;
          }
          const data = snap.data() as FirestoreRoomDoc;
          roomDocRef.current = data;
          const playersView =
            hostPlayersRef.current.length > 0
              ? buildPublicStandingsForHostView(
                  hostPlayersRef.current,
                  data.settings,
                  data.phase,
                  data.partyState
                )
              : data.standings;
          setRoomState(toRoomPublicState(data, playersView));
          setServerOffsetMs(0);
          if (
            !snap.metadata.hasPendingWrites &&
            !sessionBonusAwardedRef.current &&
            isRoomAtFinalPodium(data.phase, data.partyState ?? null) &&
            hostPlayersRef.current.length > 0
          ) {
            void maybeAwardSessionScoresFs(
              activeRoomCode,
              data,
              hostPlayersRef.current
            ).catch((err) => {
              console.error('maybeAwardSessionScoresFs error:', err);
              setErrorMessage(formatFirestoreActionError(err));
            });
          }
        },
        (err) => {
          console.error(`Host room listener error (${roomPath}):`, err);
          setErrorMessage(formatFirestoreActionError(err));
        }
      )
    );

    const playersPath = `rooms/${activeRoomCode}/players`;
    const playersQ = query(
      collection(db, 'rooms', activeRoomCode, 'players'),
      where('roomHostUid', '==', firebaseUser.uid)
    );
    unsubs.push(
      onSnapshot(
        playersQ,
        (snapshot) => {
          const list: FirestorePlayerRecord[] = snapshot.docs.map((d) =>
            unpackPlayerDoc(d.id, d.data() as Record<string, unknown>)
          );
          hostPlayersRef.current = list;

          const room = roomDocRef.current;
          if (!room) return;

          const activeGame: PartyGameId = room.activeGame ?? 'quiz';

          // 1. Auto-assign quiz team in lobby if teamMode is on
          if (activeGame === 'quiz' && room.phase === 'LOBBY' && room.settings.teamMode) {
            const activeTeams = getActiveTeamIds(room.settings.teamCount);
            for (const p of list) {
              if (!p.teamId || !activeTeams.includes(p.teamId)) {
                const chosen = pickLightestTeam(list, p.id, room.settings.teamCount);
                p.teamId = chosen;
                void updateDoc(doc(db, 'rooms', activeRoomCode, 'players', p.id), {
                  teamId: chosen,
                  updatedAt: serverTimestamp(),
                }).catch((e) => {
                  console.error('auto-assign quiz team error:', e);
                  setErrorMessage(formatFirestoreActionError(e));
                });
              }
            }
          }

          // 1B. Auto-balance Code Name teams & enforce <= 1 Spymaster per team
          if (activeGame === 'codenames' && (room.phase === 'LOBBY' || room.phase === 'PARTY_ACTIVE')) {
            const demotedIds = new Set<string>();
            for (const team of ['red', 'blue'] as const) {
              const spies = list.filter(
                (p) => p.partyTeam === team && p.partyRole === 'spymaster'
              );
              if (spies.length > 1) {
                const prevSpyId = prevSpyByTeamRef.current[team];
                const keep =
                  spies.find((s) => s.id !== prevSpyId) ?? spies[spies.length - 1];
                for (const s of spies) {
                  if (s.id !== keep.id) {
                    s.partyRole = 'agent';
                    demotedIds.add(s.id);
                  }
                }
              }
            }

            const { list: balanced, changedIds } = balanceCodenamesPlayersList(list, false);
            for (const p of balanced) {
              const orig = list.find((x) => x.id === p.id);
              if (orig) {
                orig.partyTeam = p.partyTeam;
                orig.partyRole = p.partyRole;
              }
              if (changedIds.has(p.id) || demotedIds.has(p.id)) {
                void updateDoc(doc(db, 'rooms', activeRoomCode, 'players', p.id), {
                  partyTeam: p.partyTeam ?? 'red',
                  partyRole: p.partyRole ?? 'agent',
                  updatedAt: serverTimestamp(),
                }).catch((e) => {
                  console.error('auto-balance codenames error:', e);
                  setErrorMessage(formatFirestoreActionError(e));
                });
              }
            }
            hostPlayersRef.current = list;

            const redSpy = balanced.find(
              (p) => p.partyTeam === 'red' && p.partyRole === 'spymaster'
            );
            const blueSpy = balanced.find(
              (p) => p.partyTeam === 'blue' && p.partyRole === 'spymaster'
            );
            const nextRedSpyId = redSpy?.id ?? null;
            const nextBlueSpyId = blueSpy?.id ?? null;
            if (
              prevSpyByTeamRef.current.red !== nextRedSpyId ||
              prevSpyByTeamRef.current.blue !== nextBlueSpyId
            ) {
              prevSpyByTeamRef.current = { red: nextRedSpyId, blue: nextBlueSpyId };
              if (room.phase === 'PARTY_ACTIVE') {
                const nextSpyUids = [nextRedSpyId, nextBlueSpyId].filter(
                  (x): x is string => Boolean(x)
                );
                const keyRef = doc(db, 'rooms', activeRoomCode, 'codenamesKey', 'state');
                void getDoc(keyRef)
                  .then((snap) => {
                    if (snap.exists()) {
                      return updateDoc(keyRef, {
                        spymasterUids: nextSpyUids,
                        updatedAt: serverTimestamp(),
                      });
                    }
                    return undefined;
                  })
                  .catch((e) => {
                    console.error('codenamesKey spymasterUids update error:', e);
                  });
              }
            }
          }

          // 2. Process pending joker requests during QUESTION_ACTIVE
          if (room.phase === 'QUESTION_ACTIVE' && room.settings.jokersEnabled) {
            const q = gameQuestionsRef.current[room.currentQuestionIndex];
            if (q) {
              for (const p of list) {
                if (p.eliminated || p.answeredCurrent) continue;
                if (
                  p.joker5050RequestedQuestion === room.currentQuestionIndex &&
                  p.joker5050Remaining > 0 &&
                  p.eliminatedOptionsCurrent.length === 0 &&
                  q.options.length > 2
                ) {
                  const wrong = q.options
                    .map((_, i) => i)
                    .filter((i) => i !== q.correctIndex);
                  for (let i = wrong.length - 1; i > 0; i--) {
                    const j = Math.floor(Math.random() * (i + 1));
                    [wrong[i], wrong[j]] = [wrong[j], wrong[i]];
                  }
                  const eliminatedOpts = wrong.slice(0, q.options.length >= 4 ? 2 : 1);
                  void updateDoc(doc(db, 'rooms', activeRoomCode, 'players', p.id), {
                    eliminatedOptionsCurrent: eliminatedOpts,
                    joker5050Remaining: 0,
                    joker5050RequestedQuestion: null,
                    updatedAt: serverTimestamp(),
                  }).catch((e) => {
                    console.error('joker5050 update error:', e);
                    setErrorMessage(formatFirestoreActionError(e));
                  });
                }
                if (
                  p.jokerShieldRequestedQuestion === room.currentQuestionIndex &&
                  p.jokerShieldRemaining > 0 &&
                  !p.activeShieldCurrent
                ) {
                  void updateDoc(doc(db, 'rooms', activeRoomCode, 'players', p.id), {
                    activeShieldCurrent: true,
                    jokerShieldRemaining: 0,
                    jokerShieldRequestedQuestion: null,
                    updatedAt: serverTimestamp(),
                  }).catch((e) => {
                    console.error('jokerShield update error:', e);
                    setErrorMessage(formatFirestoreActionError(e));
                  });
                }
              }
            }
          }

          // 3. Auto-advance from QUESTION_INTRO if all connected active players are ready or betLocked
          if (
            room.phase === 'QUESTION_INTRO' &&
            !processingRevealRef.current &&
            !processingAdvanceRef.current
          ) {
            const connectedActive = list.filter(
              (p) => p.connected && !p.eliminated && !p.spectator
            );
            if (connectedActive.length > 0) {
              const specialRound: SpecialRoundType =
                specialScheduleRef.current[room.currentQuestionIndex] ?? 'normal';
              const introKey = `INTRO:${room.currentQuestionIndex}`;
              if (
                room.settings.readyMode === 'every_question' &&
                connectedActive.every((p) => p.ready)
              ) {
                if (scheduledAutoTimerKeyRef.current !== introKey) {
                  clearHostTimer();
                  scheduledAutoTimerKeyRef.current = introKey;
                  phaseTimerRef.current = window.setTimeout(() => {
                    void startQuestionActiveRef.current().catch((err) => {
                      console.error('auto startQuestionActive error:', err);
                      setErrorMessage(formatFirestoreActionError(err));
                    });
                  }, 350);
                }
              } else if (
                room.settings.readyMode !== 'every_question' &&
                specialRound === 'bet' &&
                connectedActive.every((p) => p.betLocked)
              ) {
                if (scheduledAutoTimerKeyRef.current !== introKey) {
                  clearHostTimer();
                  scheduledAutoTimerKeyRef.current = introKey;
                  phaseTimerRef.current = window.setTimeout(() => {
                    void startQuestionActiveRef.current().catch((err) => {
                      console.error('auto startQuestionActive bet error:', err);
                      setErrorMessage(formatFirestoreActionError(err));
                    });
                  }, 450);
                }
              }
            }
          }

          // 4. Auto-reveal from QUESTION_ACTIVE if all active players answered
          if (
            room.phase === 'QUESTION_ACTIVE' &&
            !processingRevealRef.current &&
            !processingAdvanceRef.current
          ) {
            const connectedActive = list.filter(
              (p) => p.connected && !p.eliminated && !p.spectator
            );
            const activeKey = `ACTIVE:${room.currentQuestionIndex}`;
            if (
              connectedActive.length > 0 &&
              connectedActive.every((p) => p.answeredCurrent) &&
              scheduledAutoTimerKeyRef.current !== activeKey
            ) {
              clearHostTimer();
              scheduledAutoTimerKeyRef.current = activeKey;
              phaseTimerRef.current = window.setTimeout(() => {
                void revealQuestionRef.current().catch((err) => {
                  console.error('auto revealQuestion error:', err);
                  setErrorMessage(formatFirestoreActionError(err));
                });
              }, 450);
            }
          }

          // 4B. Process Party Games player-triggered actions sequentially
          if (room.phase === 'PARTY_ACTIVE' && room.partyState) {
            // Collect nonces synchronously before queueing async work so rapid updates don't double-fire
            const pendingCn: FirestorePlayerRecord[] = [];
            const pendingLg: FirestorePlayerRecord[] = [];
            const pendingLgWolfPropose: FirestorePlayerRecord[] = [];
            const pendingQs: FirestorePlayerRecord[] = [];
            const pendingImp: FirestorePlayerRecord[] = [];
            const pendingNg: FirestorePlayerRecord[] = [];
            if (room.partyState.game === 'codenames') {
              for (const p of list) {
                const nonce = p.cnActionNonce ?? 0;
                const seen = processedCnNonceRef.current.get(p.id) ?? 0;
                if (nonce > seen && p.cnActionType) {
                  processedCnNonceRef.current.set(p.id, nonce);
                  pendingCn.push({ ...p });
                }
              }
            } else if (room.partyState.game === 'loup_garou') {
              for (const p of list) {
                const nonce = p.lgActionNonce ?? 0;
                const seen = processedLgNonceRef.current.get(p.id) ?? 0;
                if (nonce > seen) {
                  processedLgNonceRef.current.set(p.id, nonce);
                  pendingLg.push({ ...p });
                }
                const propNonce = p.lgWolfProposeNonce ?? 0;
                const propSeen = processedLgWolfProposeNonceRef.current.get(p.id) ?? 0;
                if (propNonce > propSeen) {
                  processedLgWolfProposeNonceRef.current.set(p.id, propNonce);
                  pendingLgWolfPropose.push({ ...p });
                }
              }
            } else if (room.partyState.game === 'qui_suis_je') {
              for (const p of list) {
                const qNonce = p.qsActionNonce ?? 0;
                const qSeen = processedQsNonceRef.current.get(p.id) ?? 0;
                if (qNonce > qSeen && p.qsActionType === 'next_turn') {
                  processedQsNonceRef.current.set(p.id, qNonce);
                  pendingQs.push({ ...p });
                }
              }
            } else if (room.partyState.game === 'imposteur') {
              for (const p of list) {
                const iNonce = p.impActionNonce ?? 0;
                const iSeen = processedImpNonceRef.current.get(p.id) ?? 0;
                if (iNonce > iSeen && p.impActionType) {
                  processedImpNonceRef.current.set(p.id, iNonce);
                  pendingImp.push({ ...p });
                }
              }
            } else if (
              room.partyState.game === 'time_bomb' ||
              room.partyState.game === 'gartic_phone' ||
              room.partyState.game === 'fake_artist' ||
              room.partyState.game === 'jackbox' ||
              room.partyState.game === 'blooket'
            ) {
              for (const p of list) {
                const n = p.ngNonce ?? 0;
                const seen = processedNgNonceRef.current.get(p.id) ?? 0;
                if (n > seen && p.ngType) {
                  processedNgNonceRef.current.set(p.id, n);
                  pendingNg.push({ ...p });
                }
              }
            }

            const snapshotList = list.map((p) => ({ ...p }));
            const sessionGen = hostSessionGenerationRef.current;
            hostPartyQueueRef.current = hostPartyQueueRef.current.then(async () => {
              if (sessionGen !== hostSessionGenerationRef.current) return;
              await ensureHostSecretsLoaded(activeRoomCode);
              if (sessionGen !== hostSessionGenerationRef.current) return;
              const curRoom = roomDocRef.current;
              if (!curRoom || curRoom.phase !== 'PARTY_ACTIVE' || !curRoom.partyState) {
                return;
              }

              // --- MOUTON MOUTON WRITING ---
              if (
                curRoom.partyState.game === 'mouton' &&
                curRoom.partyState.mouton.stage === 'WRITING'
              ) {
                let changed = false;
                const m: MoutonPublicState = {
                  ...curRoom.partyState.mouton,
                  submittedPlayerIds: [...curRoom.partyState.mouton.submittedPlayerIds],
                  groups: [...curRoom.partyState.mouton.groups],
                  roundWinnersIds: [...curRoom.partyState.mouton.roundWinnersIds],
                  winnerIds: [...curRoom.partyState.mouton.winnerIds],
                };

                for (const p of snapshotList) {
                  const ans = (p.moutonAnswer ?? '').trim().slice(0, 80);
                  if (ans && moutonAnswersRef.current.get(p.id) !== ans) {
                    moutonAnswersRef.current.set(p.id, ans);
                    if (!m.submittedPlayerIds.includes(p.id)) {
                      m.submittedPlayerIds.push(p.id);
                    }
                    changed = true;
                  }
                }

                const connectedIds = snapshotList
                  .filter((p) => p.connected && !p.spectator)
                  .map((p) => p.id);
                if (
                  connectedIds.length > 0 &&
                  connectedIds.every((id) => m.submittedPlayerIds.includes(id))
                ) {
                  const entries: MoutonAnswerEntry[] = snapshotList
                    .filter((p) => moutonAnswersRef.current.has(p.id))
                    .map((p) => ({
                      playerId: p.id,
                      playerName: p.name,
                      playerAvatar: p.avatar,
                      rawAnswer: moutonAnswersRef.current.get(p.id)!,
                    }));
                  m.groups = autoGroupMoutonAnswers(entries);
                  m.stageEndsAt = null;
                  m.stage = 'GROUPING';
                  changed = true;
                }

                if (changed) {
                  const nextParty: PartyPublicState = { game: 'mouton', mouton: m };
                  const standings = buildPublicStandings(
                    hostPlayersRef.current,
                    curRoom.settings,
                    'PARTY_ACTIVE',
                    nextParty
                  );
                  lastStandingsJsonRef.current = JSON.stringify(standings);
                  roomDocRef.current = { ...curRoom, partyState: nextParty, standings };
                  await updateRoomFields(activeRoomCode, {
                    partyState: nextParty,
                    standings,
                  });
                }
              }

              // --- CODE NAME ACTIONS ---
              if (curRoom.partyState.game === 'codenames' && pendingCn.length > 0) {
                if (cnColorsRef.current.length !== 25) {
                  const keySnap = await getDoc(
                    doc(db, 'rooms', activeRoomCode, 'codenamesKey', 'state')
                  );
                  if (keySnap.exists()) {
                    cnColorsRef.current =
                      (keySnap.data() as { colors?: CodenamesCardColor[] }).colors ?? [];
                  }
                }
                const colors = cnColorsRef.current;
                if (colors.length === 25) {
                  const cn: CodenamesPublicState = {
                    ...curRoom.partyState.codenames,
                    cards: curRoom.partyState.codenames.cards.map((c) => ({ ...c })),
                    logs: [...curRoom.partyState.codenames.logs],
                  };
                  let cnChanged = false;

                  const cfg = normalizePartyConfig(curRoom.settings.partyConfig);

                  for (const actor of pendingCn) {
                    const actionType = actor.cnActionType;
                    if (actionType === 'clue' && cn.stage === 'CLUE') {
                      if (
                        actor.partyTeam !== cn.turnTeam ||
                        actor.partyRole !== 'spymaster'
                      ) {
                        continue;
                      }
                      const word = String(actor.cnClueWord ?? '')
                        .trim()
                        .toUpperCase()
                        .slice(0, 30);
                      if (!word) continue;
                      const minCount = cfg.codenamesAllowZeroClue ? 0 : 1;
                      const count = Math.max(
                        minCount,
                        Math.min(9, Math.round(Number(actor.cnClueCount ?? 1)))
                      );
                      cn.clueWord = word;
                      cn.clueCount = count;
                      cn.guessesUsedThisTurn = 0;
                      cn.maxGuessesThisTurn =
                        count === 0 ? 9 : cfg.codenamesBonusGuess ? count + 1 : count;
                      cn.stage = 'GUESS';
                      cn.stageEndsAt =
                        cfg.codenamesTurnTimerSec > 0
                          ? Date.now() + cfg.codenamesTurnTimerSec * 1000
                          : null;
                      cn.logs = [
                        {
                          team: cn.turnTeam,
                          type: 'clue' as const,
                          text: `${
                            cn.turnTeam === 'red' ? '🔴' : '🔵'
                          } Indice : ${word} (${count})`,
                        },
                        ...cn.logs,
                      ].slice(0, 20);
                      cnChanged = true;
                    } else if (actionType === 'guess' && cn.stage === 'GUESS') {
                      if (actor.partyTeam !== cn.turnTeam) continue;
                      const teamAgents = hostPlayersRef.current.filter(
                        (x) => x.partyTeam === cn.turnTeam && x.partyRole !== 'spymaster'
                      );
                      if (actor.partyRole === 'spymaster' && teamAgents.length > 0) {
                        continue;
                      }
                      const cardIdx = actor.cnGuessIndex ?? -1;
                      const card = cn.cards[cardIdx];
                      const secretColor = colors[cardIdx];
                      if (!card || card.revealed || !secretColor) continue;

                      card.revealed = true;
                      card.revealedColor = secretColor;
                      card.revealedByTeam = cn.turnTeam;

                      if (secretColor === 'red') {
                        cn.redRemaining = Math.max(0, cn.redRemaining - 1);
                      }
                      if (secretColor === 'blue') {
                        cn.blueRemaining = Math.max(0, cn.blueRemaining - 1);
                      }

                      cn.logs = [
                        {
                          team: cn.turnTeam,
                          type: 'guess' as const,
                          text: `${cn.turnTeam === 'red' ? '🔴' : '🔵'} clique sur ${
                            card.word
                          } → ${
                            secretColor === 'assassin'
                              ? 'ASSASSIN 💀'
                              : secretColor === 'neutral'
                                ? 'Civil'
                                : secretColor === 'red'
                                  ? 'Rouge'
                                  : 'Bleu'
                          }`,
                        },
                        ...cn.logs,
                      ].slice(0, 20);
                      cnChanged = true;

                      if (secretColor === 'assassin') {
                        if (cfg.codenamesAssassinMode === 'penalty_2') {
                          const otherTeam: 'red' | 'blue' =
                            cn.turnTeam === 'red' ? 'blue' : 'red';
                          let gifted = 0;
                          for (let idx = 0; idx < cn.cards.length && gifted < 2; idx++) {
                            if (!cn.cards[idx].revealed && colors[idx] === otherTeam) {
                              cn.cards[idx].revealed = true;
                              cn.cards[idx].revealedColor = otherTeam;
                              cn.cards[idx].revealedByTeam = otherTeam;
                              if (otherTeam === 'red') {
                                cn.redRemaining = Math.max(0, cn.redRemaining - 1);
                              } else {
                                cn.blueRemaining = Math.max(0, cn.blueRemaining - 1);
                              }
                              gifted += 1;
                            }
                          }
                          cn.logs = [
                            {
                              team: otherTeam,
                              type: 'pass' as const,
                              text: `💀 Piège Assassin ! +${gifted} dossier(s) révélé(s) pour ${
                                otherTeam === 'red' ? 'les Rouges' : 'les Bleus'
                              }.`,
                            },
                            ...cn.logs,
                          ].slice(0, 20);
                          if (cn.redRemaining === 0 || cn.blueRemaining === 0) {
                            cn.winnerTeam = cn.redRemaining === 0 ? 'red' : 'blue';
                            cn.winReason = `L’Assassin a offert les derniers dossiers aux ${
                              cn.winnerTeam === 'red' ? 'Rouges' : 'Bleus'
                            } !`;
                            cn.fullColorsOnPodium = [...colors];
                            cn.stageEndsAt = null;
                            cn.stage = 'PODIUM';
                          } else {
                            cn.turnTeam = otherTeam;
                            cn.clueWord = null;
                            cn.clueCount = null;
                            cn.guessesUsedThisTurn = 0;
                            cn.maxGuessesThisTurn = 1;
                            cn.stage = 'CLUE';
                            cn.stageEndsAt =
                              cfg.codenamesTurnTimerSec > 0
                                ? Date.now() + cfg.codenamesTurnTimerSec * 1000
                                : null;
                          }
                        } else {
                          cn.winnerTeam = cn.turnTeam === 'red' ? 'blue' : 'red';
                          cn.winReason = `L’équipe ${
                            cn.turnTeam === 'red' ? 'Rouge' : 'Bleue'
                          } a retourné l’Assassin (${card.word}) !`;
                          cn.fullColorsOnPodium = [...colors];
                          cn.stageEndsAt = null;
                          cn.stage = 'PODIUM';
                        }
                      } else if (cn.redRemaining === 0 || cn.blueRemaining === 0) {
                        cn.winnerTeam = cn.redRemaining === 0 ? 'red' : 'blue';
                        cn.winReason = `Tous les agents ${
                          cn.winnerTeam === 'red' ? 'Rouges' : 'Bleus'
                        } ont été retrouvés !`;
                        cn.fullColorsOnPodium = [...colors];
                        cn.stageEndsAt = null;
                        cn.stage = 'PODIUM';
                      } else if (secretColor === cn.turnTeam) {
                        cn.guessesUsedThisTurn += 1;
                        if (cn.guessesUsedThisTurn >= cn.maxGuessesThisTurn) {
                          cn.turnTeam = cn.turnTeam === 'red' ? 'blue' : 'red';
                          cn.clueWord = null;
                          cn.clueCount = null;
                          cn.guessesUsedThisTurn = 0;
                          cn.maxGuessesThisTurn = 1;
                          cn.stage = 'CLUE';
                          cn.stageEndsAt =
                            cfg.codenamesTurnTimerSec > 0
                              ? Date.now() + cfg.codenamesTurnTimerSec * 1000
                              : null;
                        }
                      } else {
                        cn.turnTeam = cn.turnTeam === 'red' ? 'blue' : 'red';
                        cn.clueWord = null;
                        cn.clueCount = null;
                        cn.guessesUsedThisTurn = 0;
                        cn.maxGuessesThisTurn = 1;
                        cn.stage = 'CLUE';
                        cn.stageEndsAt =
                          cfg.codenamesTurnTimerSec > 0
                            ? Date.now() + cfg.codenamesTurnTimerSec * 1000
                            : null;
                      }
                    } else if (
                      actionType === 'end_turn' &&
                      (cn.stage === 'GUESS' || cn.stage === 'CLUE')
                    ) {
                      if (actor.partyTeam !== cn.turnTeam) continue;
                      cn.logs = [
                        {
                          team: cn.turnTeam,
                          type: 'pass' as const,
                          text: `${
                            cn.turnTeam === 'red' ? '🔴 Rouge' : '🔵 Bleu'
                          } termine son tour.`,
                        },
                        ...cn.logs,
                      ].slice(0, 20);
                      cn.turnTeam = cn.turnTeam === 'red' ? 'blue' : 'red';
                      cn.clueWord = null;
                      cn.clueCount = null;
                      cn.guessesUsedThisTurn = 0;
                      cn.maxGuessesThisTurn = 1;
                      cn.stage = 'CLUE';
                      cn.stageEndsAt =
                        cfg.codenamesTurnTimerSec > 0
                          ? Date.now() + cfg.codenamesTurnTimerSec * 1000
                          : null;
                      cnChanged = true;
                    }
                  }

                  if (cnChanged) {
                    const nextParty: PartyPublicState = {
                      game: 'codenames',
                      codenames: cn,
                    };
                    const standings = buildPublicStandings(
                      hostPlayersRef.current,
                      curRoom.settings,
                      'PARTY_ACTIVE',
                      nextParty
                    );
                    lastStandingsJsonRef.current = JSON.stringify(standings);
                    roomDocRef.current = { ...curRoom, partyState: nextParty, standings };
                    await updateRoomFields(activeRoomCode, {
                      partyState: nextParty,
                      standings,
                    });
                    scheduleCodenamesTurnTimerFs(activeRoomCode, cn.stageEndsAt);
                  }
                }
              }

              // --- LOUP-GAROU ACTIONS & ROLE ACKS ---
              if (curRoom.partyState.game === 'loup_garou') {
                if (!lgSecretsRef.current) {
                  const secSnap = await getDoc(
                    doc(db, 'rooms', activeRoomCode, 'hostSecrets', 'state')
                  );
                  if (secSnap.exists()) {
                    const loaded =
                      (secSnap.data() as { lgSecrets?: FirestoreLgSecrets | null })
                        .lgSecrets ?? null;
                    lgSecretsRef.current = loaded
                      ? {
                          ...loaded,
                          wolfProposals: loaded.wolfProposals ?? {},
                          dayVotes: loaded.dayVotes ?? {},
                          salvateurTargetId: loaded.salvateurTargetId ?? null,
                          lastSalvateurTargetId: loaded.lastSalvateurTargetId ?? null,
                          corbeauTargetId: loaded.corbeauTargetId ?? null,
                          ancienShieldAvailable: loaded.ancienShieldAvailable ?? true,
                        }
                      : null;
                  }
                }
                const secrets = lgSecretsRef.current;
                if (secrets) {
                  const cfg = normalizePartyConfig(curRoom.settings.partyConfig);
                  secrets.wolfProposals = secrets.wolfProposals ?? {};
                  secrets.dayVotes = secrets.dayVotes ?? {};
                  secrets.salvateurTargetId = secrets.salvateurTargetId ?? null;
                  secrets.lastSalvateurTargetId = secrets.lastSalvateurTargetId ?? null;
                  secrets.corbeauTargetId = secrets.corbeauTargetId ?? null;
                  secrets.ancienShieldAvailable = secrets.ancienShieldAvailable ?? true;

                  const lg: LoupGarouPublicState = {
                    ...curRoom.partyState.loupGarou,
                    players: curRoom.partyState.loupGarou.players.map((p) => ({ ...p })),
                    dawnEvents: [...curRoom.partyState.loupGarou.dawnEvents],
                  };
                  const lgReveal = lg.revealRoleOnDeath ?? cfg.lgRevealRoleOnDeath;
                  const lgVoteSys = lg.voteSystem ?? cfg.lgVoteSystem;
                  const prevStage = lg.stage;
                  const ritualLockedNight = Boolean(
                    lg.ritual && lg.ritual.beat !== 'ROLE_ACTIVE'
                  );
                  let lgChanged = false;
                  let secretsDirty = false;
                  let wolfConcertationDirty = false;
                  let petiteFillePatch: { playerId: string; clue: string } | null = null;
                  const playerUpdates = new Map<string, Record<string, unknown>>();
                  const queuePlayerPatch = (pid: string, patch: Record<string, unknown>) => {
                    playerUpdates.set(pid, {
                      ...(playerUpdates.get(pid) ?? {}),
                      ...patch,
                      updatedAt: serverTimestamp(),
                    });
                  };

                  // Sync roleAcked in ROLE_REVEAL
                  if (lg.stage === 'ROLE_REVEAL') {
                    for (const p of snapshotList) {
                      const lgP = lg.players.find((x) => x.id === p.id);
                      if (lgP && p.lgRoleAcked && !lgP.roleAcked) {
                        lgP.roleAcked = true;
                        lgChanged = true;
                      }
                    }
                  }

                  // Silent wolf concertation proposals during NIGHT_LOUPS or NIGHT_WOLFY
                  if (
                    (lg.stage === 'NIGHT_LOUPS' || lg.stage === 'NIGHT_WOLFY') &&
                    pendingLgWolfPropose.length > 0
                  ) {
                    const allowedSignals: LgWolfSignal[] = [
                      'target',
                      'ok',
                      'risky',
                      'switch',
                    ];
                    for (const actor of pendingLgWolfPropose) {
                      const lgActor = lg.players.find((x) => x.id === actor.id);
                      const myRole = secrets.roles[actor.id];
                      if (!lgActor || !lgActor.alive || myRole !== 'loup') {
                        continue;
                      }
                      const rawTarget = actor.lgWolfDraftTargetId ?? null;
                      if (
                        rawTarget !== null &&
                        !lg.players.some((x) => x.id === rawTarget && x.alive)
                      ) {
                        continue;
                      }
                      const rawSig = actor.lgWolfSignal;
                      const signal: LgWolfSignal =
                        rawSig && allowedSignals.includes(rawSig)
                          ? rawSig
                          : secrets.wolfProposals[actor.id]?.signal ?? 'target';
                      const cleanNote =
                        actor.lgWolfDraftNote !== undefined
                          ? String(actor.lgWolfDraftNote ?? '').trim().slice(0, 40) || null
                          : (secrets.wolfProposals[actor.id]?.note ?? null);
                      secrets.wolfProposals[actor.id] = {
                        targetId: rawTarget,
                        signal,
                        note: cleanNote,
                      };
                      wolfConcertationDirty = true;
                      secretsDirty = true;
                    }
                  }

                  for (const actor of pendingLg) {
                    const lgActor = lg.players.find((x) => x.id === actor.id);
                    const myRole = secrets.roles[actor.id];
                    if (!lgActor || !myRole) continue;

                    if (lg.stage === 'NIGHT_WOLFY' && lgActor.alive && !ritualLockedNight) {
                      if (myRole === 'cupidon') {
                        if (
                          lg.nightNumber === 1 &&
                          !secrets.lovers &&
                          actor.lgNightTargetId &&
                          actor.lgNightTarget2Id
                        ) {
                          const t1 = actor.lgNightTargetId;
                          const t2 = actor.lgNightTarget2Id;
                          const p1 = lg.players.find((x) => x.id === t1 && x.alive);
                          const p2 = lg.players.find((x) => x.id === t2 && x.alive);
                          if (p1 && p2 && t1 !== t2) {
                            secrets.lovers = [t1, t2];
                            lgActor.nightActionDone = true;
                            queuePlayerPatch(t1, { lgLoverName: p2.name.slice(0, 30) });
                            queuePlayerPatch(t2, { lgLoverName: p1.name.slice(0, 30) });
                            lgMaybeAdvanceNightFs(lg, secrets, cfg);
                            lgChanged = true;
                            secretsDirty = true;
                          }
                        } else if (
                          actor.lgNightTargetId === 'decoy' ||
                          actor.lgNightTargetId === 'ack'
                        ) {
                          lgActor.nightActionDone = true;
                          lgMaybeAdvanceNightFs(lg, secrets, cfg);
                          lgChanged = true;
                        }
                      } else if (myRole === 'salvateur') {
                        if (
                          actor.lgNightTargetId === 'skip' ||
                          actor.lgNightTargetId === 'decoy'
                        ) {
                          lgActor.nightActionDone = true;
                          lgMaybeAdvanceNightFs(lg, secrets, cfg);
                          lgChanged = true;
                        } else if (actor.lgNightTargetId) {
                          const target = lg.players.find(
                            (x) => x.id === actor.lgNightTargetId && x.alive
                          );
                          if (target && target.id !== secrets.lastSalvateurTargetId) {
                            secrets.salvateurTargetId = target.id;
                            lgActor.nightActionDone = true;
                            lgMaybeAdvanceNightFs(lg, secrets, cfg);
                            lgChanged = true;
                            secretsDirty = true;
                          }
                        }
                      } else if (myRole === 'voyante') {
                        if (
                          actor.lgNightTargetId === 'confirm_peek' ||
                          actor.lgNightTargetId === 'decoy'
                        ) {
                          lgActor.nightActionDone = true;
                          lgMaybeAdvanceNightFs(lg, secrets, cfg);
                          lgChanged = true;
                        } else if (actor.lgNightTargetId) {
                          const target = lg.players.find(
                            (x) => x.id === actor.lgNightTargetId && x.alive
                          );
                          if (target && target.id !== actor.id) {
                            const roleMeta = LOUP_GAROU_ROLES_META[secrets.roles[target.id]];
                            const peekText =
                              `🔮 ${target.name} est ${roleMeta.emoji} ${roleMeta.name}`.slice(
                                0,
                                160
                              );
                            secrets.peekInfoByPlayer[actor.id] = peekText;
                            queuePlayerPatch(actor.id, { lgPeekInfo: peekText });
                            secretsDirty = true;
                            if (actor.lgNightTarget2Id !== 'peek') {
                              lgActor.nightActionDone = true;
                              lgMaybeAdvanceNightFs(lg, secrets, cfg);
                              lgChanged = true;
                            }
                          }
                        }
                      } else if (myRole === 'loup' && actor.lgNightTargetId) {
                        const target = lg.players.find(
                          (x) => x.id === actor.lgNightTargetId && x.alive
                        );
                        if (target) {
                          secrets.wolfVotes[actor.id] = target.id;
                          secrets.wolfProposals[actor.id] = {
                            targetId: target.id,
                            signal: 'target',
                            note: secrets.wolfProposals[actor.id]?.note ?? null,
                          };
                          wolfConcertationDirty = true;
                          lgActor.nightActionDone = true;
                          const aliveWolves = lg.players.filter(
                            (x) => x.alive && secrets.roles[x.id] === 'loup'
                          );
                          if (aliveWolves.every((w) => Boolean(secrets.wolfVotes[w.id]))) {
                            const tally = new Map<string, number>();
                            Object.values(secrets.wolfVotes).forEach((tid) => {
                              tally.set(tid, (tally.get(tid) ?? 0) + 1);
                            });
                            const sorted = Array.from(tally.entries()).sort(
                              (a, b) => b[1] - a[1]
                            );
                            secrets.pendingVictimId = sorted[0]?.[0] ?? null;
                          }
                          lgMaybeAdvanceNightFs(lg, secrets, cfg);
                          lgChanged = true;
                          secretsDirty = true;
                        }
                      } else if (myRole === 'sorciere') {
                        if (actor.lgWitchAction) {
                          if (
                            actor.lgWitchAction === 'save' &&
                            secrets.witchHealAvailable
                          ) {
                            const targetId = actor.lgNightTargetId ?? secrets.pendingVictimId;
                            if (
                              targetId &&
                              lg.players.some((x) => x.id === targetId && x.alive) &&
                              (cfg.lgWitchCanSelfHeal || targetId !== actor.id)
                            ) {
                              secrets.witchProtectTargetId = targetId;
                            }
                          } else if (
                            actor.lgWitchAction === 'poison' &&
                            secrets.witchPoisonAvailable &&
                            actor.lgNightTargetId &&
                            lg.players.some(
                              (x) => x.id === actor.lgNightTargetId && x.alive
                            )
                          ) {
                            secrets.poisonTargetId = actor.lgNightTargetId;
                            secrets.witchPoisonAvailable = false;
                            lg.witchPoisonAvailable = false;
                          }
                          lgActor.nightActionDone = true;
                          lgMaybeAdvanceNightFs(lg, secrets, cfg);
                          lgChanged = true;
                          secretsDirty = true;
                        } else if (actor.lgNightTargetId === 'decoy') {
                          lgActor.nightActionDone = true;
                          lgMaybeAdvanceNightFs(lg, secrets, cfg);
                          lgChanged = true;
                        }
                      } else if (myRole === 'corbeau' && actor.lgNightTargetId) {
                        if (
                          actor.lgNightTargetId === 'skip' ||
                          actor.lgNightTargetId === 'decoy'
                        ) {
                          secrets.corbeauTargetId = null;
                          lgActor.nightActionDone = true;
                          lgMaybeAdvanceNightFs(lg, secrets, cfg);
                          lgChanged = true;
                          secretsDirty = true;
                        } else {
                          const target = lg.players.find(
                            (x) => x.id === actor.lgNightTargetId && x.alive
                          );
                          if (target) {
                            secrets.corbeauTargetId = target.id;
                            lgActor.nightActionDone = true;
                            lgMaybeAdvanceNightFs(lg, secrets, cfg);
                            lgChanged = true;
                            secretsDirty = true;
                          }
                        }
                      } else {
                        lgActor.nightActionDone = true;
                        lgMaybeAdvanceNightFs(lg, secrets, cfg);
                        lgChanged = true;
                      }
                    } else if (
                      lg.stage === 'NIGHT_CUPIDON' &&
                      lgActor.alive &&
                      !ritualLockedNight
                    ) {
                      if (
                        myRole === 'cupidon' &&
                        actor.lgNightTargetId &&
                        actor.lgNightTarget2Id
                      ) {
                        const t1 = actor.lgNightTargetId;
                        const t2 = actor.lgNightTarget2Id;
                        const p1 = lg.players.find((x) => x.id === t1 && x.alive);
                        const p2 = lg.players.find((x) => x.id === t2 && x.alive);
                        if (p1 && p2 && t1 !== t2) {
                          secrets.lovers = [t1, t2];
                          lgActor.nightActionDone = true;
                          queuePlayerPatch(t1, {
                            lgLoverName: p2.name.slice(0, 30),
                          });
                          queuePlayerPatch(t2, {
                            lgLoverName: p1.name.slice(0, 30),
                          });
                          const res = lgMaybeAdvanceNightFs(lg, secrets, cfg);
                          if (res.petiteFillePatch) petiteFillePatch = res.petiteFillePatch;
                          lgChanged = true;
                          secretsDirty = true;
                        }
                      } else if (
                        myRole !== 'cupidon' &&
                        actor.lgNightTargetId === 'decoy'
                      ) {
                        lgActor.nightActionDone = true;
                        const res = lgMaybeAdvanceNightFs(lg, secrets, cfg);
                        if (res.petiteFillePatch) petiteFillePatch = res.petiteFillePatch;
                        lgChanged = true;
                      }
                    } else if (lg.stage === 'NIGHT_SALVATEUR' && lgActor.alive && !ritualLockedNight) {
                      if (myRole === 'salvateur' && actor.lgNightTargetId) {
                        const target = lg.players.find(
                          (x) => x.id === actor.lgNightTargetId && x.alive
                        );
                        if (target && target.id !== secrets.lastSalvateurTargetId) {
                          secrets.salvateurTargetId = target.id;
                          lgActor.nightActionDone = true;
                          const res = lgMaybeAdvanceNightFs(lg, secrets, cfg);
                          if (res.petiteFillePatch) petiteFillePatch = res.petiteFillePatch;
                          lgChanged = true;
                          secretsDirty = true;
                        }
                      } else if (
                        myRole !== 'salvateur' &&
                        actor.lgNightTargetId === 'decoy'
                      ) {
                        lgActor.nightActionDone = true;
                        const res = lgMaybeAdvanceNightFs(lg, secrets, cfg);
                        if (res.petiteFillePatch) petiteFillePatch = res.petiteFillePatch;
                        lgChanged = true;
                      }
                    } else if (lg.stage === 'NIGHT_VOYANTE' && lgActor.alive && !ritualLockedNight) {
                      if (myRole === 'voyante' && actor.lgNightTargetId === 'confirm_peek') {
                        if (secrets.peekInfoByPlayer[actor.id]) {
                          lgActor.nightActionDone = true;
                          const res = lgMaybeAdvanceNightFs(lg, secrets, cfg);
                          if (res.petiteFillePatch) petiteFillePatch = res.petiteFillePatch;
                          lgChanged = true;
                        }
                      } else if (myRole === 'voyante' && actor.lgNightTargetId) {
                        const target = lg.players.find(
                          (x) => x.id === actor.lgNightTargetId && x.alive
                        );
                        if (target && target.id !== actor.id) {
                          const roleMeta = LOUP_GAROU_ROLES_META[secrets.roles[target.id]];
                          const peekText =
                            `🔮 ${target.name} est ${roleMeta.emoji} ${roleMeta.name}`.slice(
                              0,
                              160
                            );
                          secrets.peekInfoByPlayer[actor.id] = peekText;
                          queuePlayerPatch(actor.id, { lgPeekInfo: peekText });
                          secretsDirty = true;
                          if (actor.lgNightTarget2Id !== 'peek') {
                            lgActor.nightActionDone = true;
                            const res = lgMaybeAdvanceNightFs(lg, secrets, cfg);
                            if (res.petiteFillePatch) petiteFillePatch = res.petiteFillePatch;
                            lgChanged = true;
                          }
                        }
                      } else if (
                        myRole !== 'voyante' &&
                        actor.lgNightTargetId === 'decoy'
                      ) {
                        lgActor.nightActionDone = true;
                        const res = lgMaybeAdvanceNightFs(lg, secrets, cfg);
                        if (res.petiteFillePatch) petiteFillePatch = res.petiteFillePatch;
                        lgChanged = true;
                      }
                    } else if (lg.stage === 'NIGHT_LOUPS' && lgActor.alive && !ritualLockedNight) {
                      if (myRole === 'loup' && actor.lgNightTargetId) {
                        const target = lg.players.find(
                          (x) => x.id === actor.lgNightTargetId && x.alive
                        );
                        if (target) {
                          secrets.wolfVotes[actor.id] = target.id;
                          secrets.wolfProposals[actor.id] = {
                            targetId: target.id,
                            signal: 'target',
                            note: secrets.wolfProposals[actor.id]?.note ?? null,
                          };
                          wolfConcertationDirty = true;
                          lgActor.nightActionDone = true;
                          const aliveWolves = lg.players.filter(
                            (x) => x.alive && secrets.roles[x.id] === 'loup'
                          );
                          if (aliveWolves.every((w) => Boolean(secrets.wolfVotes[w.id]))) {
                            const tally = new Map<string, number>();
                            Object.values(secrets.wolfVotes).forEach((tid) => {
                              tally.set(tid, (tally.get(tid) ?? 0) + 1);
                            });
                            const sorted = Array.from(tally.entries()).sort(
                              (a, b) => b[1] - a[1]
                            );
                            secrets.pendingVictimId = sorted[0]?.[0] ?? null;
                          }
                          const res = lgMaybeAdvanceNightFs(lg, secrets, cfg);
                          if (res.petiteFillePatch) petiteFillePatch = res.petiteFillePatch;
                          lgChanged = true;
                          secretsDirty = true;
                        }
                      } else if (
                        myRole !== 'loup' &&
                        actor.lgNightTargetId === 'decoy'
                      ) {
                        lgActor.nightActionDone = true;
                        const res = lgMaybeAdvanceNightFs(lg, secrets, cfg);
                        if (res.petiteFillePatch) petiteFillePatch = res.petiteFillePatch;
                        lgChanged = true;
                      }
                    } else if (lg.stage === 'NIGHT_SORCIERE' && lgActor.alive && !ritualLockedNight) {
                      if (myRole === 'sorciere' && actor.lgWitchAction) {
                        if (
                          actor.lgWitchAction === 'save' &&
                          secrets.witchHealAvailable &&
                          secrets.pendingVictimId &&
                          (cfg.lgWitchCanSelfHeal || secrets.pendingVictimId !== actor.id)
                        ) {
                          secrets.witchSaved = true;
                          secrets.witchHealAvailable = false;
                          lg.witchHealAvailable = false;
                        } else if (
                          actor.lgWitchAction === 'poison' &&
                          secrets.witchPoisonAvailable &&
                          actor.lgNightTargetId &&
                          lg.players.some(
                            (x) => x.id === actor.lgNightTargetId && x.alive
                          )
                        ) {
                          secrets.poisonTargetId = actor.lgNightTargetId;
                          secrets.witchPoisonAvailable = false;
                          lg.witchPoisonAvailable = false;
                        }
                        lgActor.nightActionDone = true;
                        const res = lgMaybeAdvanceNightFs(lg, secrets, cfg);
                        if (res.petiteFillePatch) petiteFillePatch = res.petiteFillePatch;
                        lgChanged = true;
                        secretsDirty = true;
                      } else if (
                        myRole !== 'sorciere' &&
                        actor.lgNightTargetId === 'decoy'
                      ) {
                        lgActor.nightActionDone = true;
                        const res = lgMaybeAdvanceNightFs(lg, secrets, cfg);
                        if (res.petiteFillePatch) petiteFillePatch = res.petiteFillePatch;
                        lgChanged = true;
                      }
                    } else if (lg.stage === 'NIGHT_CORBEAU' && lgActor.alive && !ritualLockedNight) {
                      if (myRole === 'corbeau' && actor.lgNightTargetId) {
                        if (actor.lgNightTargetId === 'skip') {
                          secrets.corbeauTargetId = null;
                          lgActor.nightActionDone = true;
                          lgMaybeAdvanceNightFs(lg, secrets, cfg);
                          lgChanged = true;
                          secretsDirty = true;
                        } else {
                          const target = lg.players.find(
                            (x) => x.id === actor.lgNightTargetId && x.alive
                          );
                          if (target) {
                            secrets.corbeauTargetId = target.id;
                            lgActor.nightActionDone = true;
                            lgMaybeAdvanceNightFs(lg, secrets, cfg);
                            lgChanged = true;
                            secretsDirty = true;
                          }
                        }
                      } else if (
                        myRole !== 'corbeau' &&
                        actor.lgNightTargetId === 'decoy'
                      ) {
                        lgActor.nightActionDone = true;
                        lgMaybeAdvanceNightFs(lg, secrets, cfg);
                        lgChanged = true;
                      }
                    } else if (
                      lg.stage === 'DAY_VOTE' &&
                      lgActor.alive &&
                      actor.lgNightTargetId
                    ) {
                      const targetId = actor.lgNightTargetId;
                      const isAllowedTarget =
                        targetId === 'skip' ||
                        (lg.players.some((x) => x.id === targetId && x.alive) &&
                          (!lg.dayVoteRunoffIds ||
                            lg.dayVoteRunoffIds.length === 0 ||
                            lg.dayVoteRunoffIds.includes(targetId)));
                      if (isAllowedTarget) {
                        secrets.dayVotes[actor.id] = targetId;
                        lgActor.hasVotedDay = true;
                        lgActor.dayVoteTargetId =
                          lgVoteSys === 'public_live' ? targetId : null;
                        queuePlayerPatch(actor.id, { lgMyDayVoteTargetId: targetId });
                        secretsDirty = true;
                        lgChanged = true;
                      }
                    } else if (
                      lg.stage === 'HUNTER_SHOT' &&
                      actor.id === lg.pendingHunterId &&
                      actor.lgNightTargetId
                    ) {
                      const target = lg.players.find(
                        (x) => x.id === actor.lgNightTargetId && x.alive
                      );
                      if (target) {
                        const afterStage = secrets.afterHunterStage;
                        lg.pendingHunterId = null;
                        const res = lgApplyKillsAndCheckEndFs(
                          lg,
                          secrets,
                          [
                            {
                              playerId: target.id,
                              cause: pickLgRandomLine(
                                LOUP_GAROU_NARRATIVE_CATALOG.hunterShotCauses,
                                'Abattu(e) par le Garde-Chasse 🔫'
                              ),
                            },
                          ],
                          afterStage,
                          lgReveal
                        );
                        lg.dawnEvents = [...lg.dawnEvents, ...res.events];
                        if (!res.triggeredHunter && !res.ended) {
                          if (afterStage === 'DAWN') {
                            lg.stage = 'DAWN';
                            lg.stageEndsAt = null;
                          } else {
                            const nRes = lgBeginNightFs(lg, secrets, cfg, true);
                            if (nRes.petiteFillePatch) petiteFillePatch = nRes.petiteFillePatch;
                          }
                        }
                        lgChanged = true;
                        secretsDirty = true;
                      }
                    }
                  }

                  if (petiteFillePatch) {
                    queuePlayerPatch(petiteFillePatch.playerId, {
                      lgPeekInfo: petiteFillePatch.clue,
                    });
                  }

                  // Push private wolf concertation updates strictly to wolf players
                  const inWolfStage =
                    lg.stage === 'NIGHT_LOUPS' || lg.stage === 'NIGHT_WOLFY';
                  const wasInWolfStage =
                    prevStage === 'NIGHT_LOUPS' || prevStage === 'NIGHT_WOLFY';
                  if (inWolfStage && (wolfConcertationDirty || !wasInWolfStage)) {
                    const concertation = lgBuildWolfConcertationFs(lg, secrets);
                    for (const p of lg.players) {
                      if (secrets.roles[p.id] === 'loup') {
                        queuePlayerPatch(p.id, {
                          lgWolfProposals: concertation.proposals,
                          lgWolfConsensus: concertation.consensus,
                        });
                      }
                    }
                  } else if (wasInWolfStage && !inWolfStage) {
                    for (const p of lg.players) {
                      if (secrets.roles[p.id] === 'loup') {
                        queuePlayerPatch(p.id, {
                          lgWolfProposals: [],
                          lgWolfConsensus: null,
                          lgWolfDraftTargetId: null,
                          lgWolfSignal: null,
                          lgWolfDraftNote: null,
                        });
                      }
                    }
                  }

                  // Sync Salvateur blocked-target hint only while NIGHT_SALVATEUR is active
                  if (
                    lg.stage === 'NIGHT_SALVATEUR' &&
                    (!lg.ritual || lg.ritual.beat === 'ROLE_ACTIVE') &&
                    prevStage !== 'NIGHT_SALVATEUR'
                  ) {
                    const salvHint = lgBuildSalvateurHintFs(lg, secrets);
                    if (salvHint) {
                      queuePlayerPatch(salvHint.playerId, { lgPeekInfo: salvHint.hint });
                    }
                  } else if (prevStage === 'NIGHT_SALVATEUR' && lg.stage !== 'NIGHT_SALVATEUR') {
                    const salvId = Object.entries(secrets.roles).find(
                      ([, r]) => r === 'salvateur'
                    )?.[0];
                    if (salvId) {
                      queuePlayerPatch(salvId, { lgPeekInfo: null });
                    }
                  }

                  // Sync Witch victim hint only while NIGHT_SORCIERE is active
                  const witchEntry = Object.entries(secrets.roles).find(
                    ([, r]) => r === 'sorciere'
                  );
                  if (witchEntry) {
                    const witchId = witchEntry[0];
                    if (
                      lg.stage === 'NIGHT_SORCIERE' &&
                      (!lg.ritual || lg.ritual.beat === 'ROLE_ACTIVE') &&
                      prevStage !== 'NIGHT_SORCIERE'
                    ) {
                      const victimName =
                        secrets.witchHealAvailable && secrets.pendingVictimId
                          ? lg.players
                              .find((x) => x.id === secrets.pendingVictimId)
                              ?.name.slice(0, 30) ?? null
                          : null;
                      queuePlayerPatch(witchId, {
                        lgWitchVictimName: victimName,
                        lgWitchVictimIsSelf: secrets.pendingVictimId === witchId,
                      });
                    } else if (
                      prevStage === 'NIGHT_SORCIERE' &&
                      lg.stage !== 'NIGHT_SORCIERE'
                    ) {
                      queuePlayerPatch(witchId, {
                        lgWitchVictimName: null,
                        lgWitchVictimIsSelf: false,
                      });
                    }
                  }

                  if (playerUpdates.size > 0) {
                    const pBatch = writeBatch(db);
                    playerUpdates.forEach((patch, pid) => {
                      pBatch.update(
                        doc(db, 'rooms', activeRoomCode, 'players', pid),
                        packPlayerPatch(patch)
                      );
                    });
                    await pBatch.commit();
                  }

                  if (secretsDirty) {
                    lgSecretsRef.current = secrets;
                    await syncLgSecretsDoc(activeRoomCode, firebaseUser.uid, secrets);
                  }

                  if (lgChanged) {
                    const nextParty: PartyPublicState = {
                      game: 'loup_garou',
                      loupGarou: lg,
                    };
                    const standings = buildPublicStandings(
                      hostPlayersRef.current,
                      curRoom.settings,
                      'PARTY_ACTIVE',
                      nextParty
                    );
                    lastStandingsJsonRef.current = JSON.stringify(standings);
                    roomDocRef.current = { ...curRoom, partyState: nextParty, standings };
                    await updateRoomFields(activeRoomCode, {
                      partyState: nextParty,
                      standings,
                    });
                    if (lg.stage !== 'NIGHT_WOLFY' && prevStage === 'NIGHT_WOLFY') {
                      if (lgRitualTimerRef.current !== null) {
                        window.clearTimeout(lgRitualTimerRef.current);
                        lgRitualTimerRef.current = null;
                      }
                    }
                    if (lg.ritual?.endsAt && lg.ritual.beat !== 'DAWN_AWAKE') {
                      scheduleLgRitualTimerFs(
                        activeRoomCode,
                        firebaseUser.uid,
                        lg.ritual
                      );
                    }
                  }
                }
              }

              // --- QUI SUIS-JE PLAYER TURN PASS ---
              if (
                curRoom.partyState.game === 'qui_suis_je' &&
                pendingQs.length > 0 &&
                qsSecretsRef.current
              ) {
                const qsSecrets = qsSecretsRef.current;
                const qs: QuiSuisJePublicState = {
                  ...curRoom.partyState.quiSuisJe,
                  turnOrder: [...curRoom.partyState.quiSuisJe.turnOrder],
                  players: curRoom.partyState.quiSuisJe.players.map((p) => ({ ...p })),
                  foundHistory: [...curRoom.partyState.quiSuisJe.foundHistory],
                  winnerIds: [...curRoom.partyState.quiSuisJe.winnerIds],
                };
                const cfg = normalizePartyConfig(curRoom.settings.partyConfig);
                const allowSelfNext = qs.allowSelfNextTurn ?? cfg.qsAllowSelfNextTurn;
                let qsChanged = false;
                if (qs.stage === 'PLAYING' && qs.turnOrder.length > 0) {
                  for (const actor of pendingQs) {
                    if (!allowSelfNext && actor.id !== qs.activePlayerId) continue;
                    const curIdx = qs.activePlayerId
                      ? qs.turnOrder.indexOf(qs.activePlayerId)
                      : -1;
                    const nextIdx =
                      curIdx >= 0 ? (curIdx + 1) % qs.turnOrder.length : 0;
                    if (nextIdx === 0) {
                      qs.roundNumber += 1;
                      const maxR = qs.maxRounds ?? cfg.qsMaxRounds;
                      if (maxR > 0 && qs.roundNumber > maxR) {
                        const topScore = Math.max(0, ...qs.players.map((p) => p.score));
                        qs.winnerIds = qs.players
                          .filter((p) => p.score === topScore)
                          .map((p) => p.id);
                        qs.podiumReveals = qs.players.map((p): QuiSuisJeRevealEntry => {
                          const card = qsSecrets.assignments[p.id];
                          return {
                            playerId: p.id,
                            playerName: p.name,
                            playerAvatar: p.avatar,
                            character: card?.character ?? 'Mystère',
                            category: card?.category ?? 'Bonus',
                            score: p.score,
                            foundWords: [...(qsSecrets.foundWordsByPlayer[p.id] ?? [])],
                          };
                        });
                        qs.stage = 'PODIUM';
                        qs.stageEndsAt = null;
                        qs.lastEvent = `🏁 Limite de ${maxR} tours atteinte : place au podium final !`;
                        qsChanged = true;
                        break;
                      }
                    }
                    qs.activePlayerId = qs.turnOrder[nextIdx] ?? null;
                    const timerSec = qs.turnTimerSec ?? cfg.qsTurnTimerSec;
                    qs.stageEndsAt =
                      timerSec > 0 ? Date.now() + timerSec * 1000 : null;
                    const nextPlayer = qs.players.find((p) => p.id === qs.activePlayerId);
                    qs.lastEvent = nextPlayer
                      ? `🎙️ C’est au tour de ${nextPlayer.name} de poser une question !`
                      : qs.lastEvent;
                    qsChanged = true;
                  }
                }
                if (qsChanged) {
                  const nextParty: PartyPublicState = {
                    game: 'qui_suis_je',
                    quiSuisJe: qs,
                  };
                  const standings = buildPublicStandings(
                    hostPlayersRef.current,
                    curRoom.settings,
                    'PARTY_ACTIVE',
                    nextParty
                  );
                  lastStandingsJsonRef.current = JSON.stringify(standings);
                  roomDocRef.current = { ...curRoom, partyState: nextParty, standings };
                  await updateRoomFields(activeRoomCode, {
                    partyState: nextParty,
                    standings,
                  });
                }
              }

              // --- L'IMPOSTEUR ACTIONS & ROLE ACKS ---
              if (curRoom.partyState.game === 'imposteur') {
                if (!impSecretsRef.current) {
                  const secSnap = await getDoc(
                    doc(db, 'rooms', activeRoomCode, 'hostSecrets', 'state')
                  );
                  if (secSnap.exists()) {
                    const loaded =
                      (secSnap.data() as { impSecrets?: FirestoreImpSecrets | null })
                        .impSecrets ?? null;
                    impSecretsRef.current = loaded
                      ? {
                          ...loaded,
                          votes: loaded.votes ?? {},
                          usedVillageWords: loaded.usedVillageWords ?? [],
                        }
                      : null;
                  }
                }
                const secrets = impSecretsRef.current;
                if (secrets) {
                  const cfg = normalizePartyConfig(curRoom.settings.partyConfig);
                  const imp: ImposteurPublicState = {
                    ...curRoom.partyState.imposteur,
                    turnOrder: [...curRoom.partyState.imposteur.turnOrder],
                    clues: [...curRoom.partyState.imposteur.clues],
                    players: curRoom.partyState.imposteur.players.map((p) => ({ ...p })),
                  };
                  let impChanged = false;
                  let secretsDirty = false;
                  const impPlayerUpdates = new Map<string, Record<string, unknown>>();
                  const queueImpPatch = (pid: string, patch: Record<string, unknown>) => {
                    impPlayerUpdates.set(pid, {
                      ...(impPlayerUpdates.get(pid) ?? {}),
                      ...patch,
                      updatedAt: serverTimestamp(),
                    });
                  };

                  if (imp.stage === 'WORD_REVEAL') {
                    for (const p of snapshotList) {
                      const pubP = imp.players.find((x) => x.id === p.id);
                      if (pubP && p.impRoleAcked && !pubP.roleAcked) {
                        pubP.roleAcked = true;
                        impChanged = true;
                      }
                    }
                    const connectedMap = new Map(
                      snapshotList.map((p) => [p.id, Boolean(p.connected && !p.spectator)])
                    );
                    const alivePlayers = imp.players.filter((p) => p.alive);
                    const aliveConnected = alivePlayers.filter((p) => connectedMap.get(p.id));
                    const ackTargets = aliveConnected.length > 0 ? aliveConnected : alivePlayers;
                    if (ackTargets.length > 0 && ackTargets.every((p) => p.roleAcked)) {
                      const firstAlive = imp.turnOrder.find((id) =>
                        imp.players.some((p) => p.id === id && p.alive)
                      );
                      secrets.clueTurnIdx = 0;
                      imp.clueRoundNumber = Math.max(1, imp.clueRoundNumber || 1);
                      imp.activePlayerId = firstAlive ?? null;
                      imp.stage = 'CLUE_ROUND';
                      impChanged = true;
                      secretsDirty = true;
                    }
                  }

                  for (const actor of pendingImp) {
                    const pubActor = imp.players.find((p) => p.id === actor.id);
                    if (!pubActor) continue;
                    if (actor.impActionType === 'clue' && imp.stage === 'CLUE_ROUND') {
                      if (!pubActor.alive || actor.id !== imp.activePlayerId) continue;
                      const rawClue = String(actor.impClueText ?? '').trim().slice(0, 48);
                      if (imp.clueMode === 'written' && !rawClue) continue;
                      const finalClue = rawClue || '🗣️ Indice donné à l’oral';
                      imp.clues = [
                        ...imp.clues,
                        {
                          playerId: pubActor.id,
                          playerName: pubActor.name,
                          playerAvatar: pubActor.avatar,
                          text: finalClue,
                          round: imp.clueRoundNumber,
                        },
                      ];
                      const aliveOrder = imp.turnOrder.filter((id) =>
                        imp.players.some((p) => p.id === id && p.alive)
                      );
                      const curIdx = aliveOrder.indexOf(actor.id);
                      const nextIdx = curIdx + 1;
                      if (nextIdx >= aliveOrder.length) {
                        secrets.votes = {};
                        imp.players.forEach((p) => {
                          p.hasVoted = false;
                          queueImpPatch(p.id, { impMyVoteTargetId: null });
                        });
                        imp.voteRound = 1;
                        imp.voteRunoffIds = null;
                        imp.voteBreakdown = null;
                        imp.voteResult = null;
                        imp.voteSummary = null;
                        imp.activePlayerId = null;
                        imp.stage = 'DISCUSSION_VOTE';
                        imp.stageEndsAt =
                          cfg.imposteurVoteTimerSec > 0
                            ? Date.now() + cfg.imposteurVoteTimerSec * 1000
                            : null;
                      } else {
                        secrets.clueTurnIdx = nextIdx;
                        imp.activePlayerId = aliveOrder[nextIdx] ?? null;
                      }
                      impChanged = true;
                      secretsDirty = true;
                    } else if (
                      actor.impActionType === 'vote' &&
                      imp.stage === 'DISCUSSION_VOTE' &&
                      pubActor.alive &&
                      actor.impVoteTargetId
                    ) {
                      const targetId = actor.impVoteTargetId;
                      const allowed =
                        targetId === 'skip' ||
                        (imp.players.some((x) => x.id === targetId && x.alive) &&
                          (!imp.voteRunoffIds ||
                            imp.voteRunoffIds.length === 0 ||
                            imp.voteRunoffIds.includes(targetId)));
                      if (allowed) {
                        secrets.votes[pubActor.id] = targetId;
                        pubActor.hasVoted = true;
                        queueImpPatch(pubActor.id, { impMyVoteTargetId: targetId });
                        impChanged = true;
                        secretsDirty = true;
                      }
                    } else if (
                      actor.impActionType === 'mr_white_guess' &&
                      imp.stage === 'MR_WHITE_GUESS' &&
                      actor.id === imp.pendingMrWhiteId
                    ) {
                      const guessClean = String(actor.impMrWhiteGuess ?? '')
                        .trim()
                        .slice(0, 50);
                      if (!guessClean) continue;
                      const isMatch =
                        normalizeImposteurWord(guessClean) ===
                        normalizeImposteurWord(secrets.villageWord);
                      if (isMatch) {
                        imp.mrWhiteGuessResult = `🎯 INCROYABLE ! « ${guessClean} » était exactement le mot du village !`;
                        hostPlayersRef.current = finalizeImposteurRoundFs(
                          imp,
                          secrets,
                          hostPlayersRef.current,
                          'mr_white',
                          `${pubActor.name} a deviné « ${secrets.villageWord} » dans son dernier souffle et rafle la manche !`
                        );
                        for (const up of hostPlayersRef.current) {
                          queueImpPatch(up.id, { score: up.score });
                        }
                      } else {
                        imp.mrWhiteGuessResult = `❌ Raté ! « ${guessClean} » n’était pas le mot du village.`;
                        imp.pendingMrWhiteId = null;
                        const victory = evaluateImposteurVictory(
                          imp.players.map((p) => ({
                            id: p.id,
                            alive: p.alive,
                            role: secrets.roles[p.id] ?? 'civil',
                          }))
                        );
                        if (victory) {
                          hostPlayersRef.current = finalizeImposteurRoundFs(
                            imp,
                            secrets,
                            hostPlayersRef.current,
                            victory.winnerSide,
                            victory.winReason
                          );
                          for (const up of hostPlayersRef.current) {
                            queueImpPatch(up.id, { score: up.score });
                          }
                        } else {
                          const nextPatches = advanceImposteurNextWordRoundFs(imp, secrets, cfg);
                          for (const np of nextPatches) {
                            queueImpPatch(np.playerId, {
                              impSecretWord: np.patch.partySecret.impSecretWord,
                              impSecretRoleHint: np.patch.partySecret.impSecretRoleHint,
                              impMyVoteTargetId: null,
                              impRoleAcked: false,
                            });
                          }
                        }
                      }
                      impChanged = true;
                      secretsDirty = true;
                    }
                  }

                  if (impPlayerUpdates.size > 0) {
                    const pBatch = writeBatch(db);
                    impPlayerUpdates.forEach((patch, pid) => {
                      pBatch.update(
                        doc(db, 'rooms', activeRoomCode, 'players', pid),
                        packPlayerPatch(patch)
                      );
                    });
                    await pBatch.commit();
                  }
                  if (secretsDirty) {
                    impSecretsRef.current = secrets;
                    await syncImpSecretsDoc(activeRoomCode, firebaseUser.uid, secrets);
                  }
                  if (impChanged) {
                    const nextParty: PartyPublicState = {
                      game: 'imposteur',
                      imposteur: imp,
                    };
                    const standings = buildPublicStandings(
                      hostPlayersRef.current,
                      curRoom.settings,
                      'PARTY_ACTIVE',
                      nextParty
                    );
                    lastStandingsJsonRef.current = JSON.stringify(standings);
                    roomDocRef.current = { ...curRoom, partyState: nextParty, standings };
                    await updateRoomFields(activeRoomCode, {
                      partyState: nextParty,
                      standings,
                    });
                  }
                }
              }

              // --- NEW PARTY GAMES (TIME BOMB, GARTIC PHONE, FAKE ARTIST, JACKBOX, BLOOKET) ---
              if (
                (curRoom.partyState.game === 'time_bomb' ||
                  curRoom.partyState.game === 'gartic_phone' ||
                  curRoom.partyState.game === 'fake_artist' ||
                  curRoom.partyState.game === 'jackbox' ||
                  curRoom.partyState.game === 'blooket') &&
                pendingNg.length > 0
              ) {
                if (!newGameSecretsRef.current) {
                  const secSnap = await getDoc(
                    doc(db, 'rooms', activeRoomCode, 'hostSecrets', 'state')
                  );
                  if (secSnap.exists()) {
                    newGameSecretsRef.current =
                      (secSnap.data() as { newGameSecrets?: FirestoreNewGameSecrets | null })
                        .newGameSecrets ?? null;
                  }
                }
                const ng = newGameSecretsRef.current;
                if (ng && ng.game === curRoom.partyState.game) {
                  const cfg = normalizePartyConfig(curRoom.settings.partyConfig);
                  const connectedIds = new Set(
                    snapshotList
                      .filter((p) => p.connected && !p.spectator)
                      .map((p) => p.id)
                  );
                  let ngChanged = false;
                  let finalScores: Record<string, number> | undefined;
                  const affectedPlayerIds = new Set<string>();
                  let updateAllPlayers = ng.game !== 'blooket';

                  for (const actor of pendingNg) {
                    const payload =
                      actor.ngPayload && typeof actor.ngPayload === 'object'
                        ? (actor.ngPayload as Record<string, unknown>)
                        : {};
                    const msg = { type: actor.ngType, ...payload } as ClientMessage;
                    if (ng.game === 'time_bomb') {
                      const res = applyTimeBombAction(
                        ng.data,
                        actor.id,
                        false,
                        msg,
                        cfg,
                        connectedIds
                      );
                      if (res.changed) {
                        ngChanged = true;
                        if (res.winnerScores) finalScores = res.winnerScores;
                      }
                    } else if (ng.game === 'gartic_phone') {
                      const c = applyGarticPhoneAction(
                        ng.data,
                        actor.id,
                        false,
                        cfg,
                        msg,
                        connectedIds
                      );
                      if (c) ngChanged = true;
                    } else if (ng.game === 'fake_artist') {
                      const res = applyFakeArtistAction(
                        ng.data,
                        actor.id,
                        false,
                        cfg,
                        msg,
                        connectedIds
                      );
                      if (res.changed) {
                        ngChanged = true;
                        if (res.winnerScores) finalScores = res.winnerScores;
                      }
                    } else if (ng.game === 'jackbox') {
                      const res = applyJackboxAction(
                        ng.data,
                        actor.id,
                        false,
                        cfg,
                        msg,
                        connectedIds
                      );
                      if (res.changed) {
                        ngChanged = true;
                        if (res.finalScores) finalScores = res.finalScores;
                      }
                    } else if (ng.game === 'blooket') {
                      const res = applyBlooketAction(ng.data, actor.id, false, msg);
                      if (res.changed) {
                        ngChanged = true;
                        affectedPlayerIds.add(actor.id);
                        if (msg.type === 'bk_pick_target' && msg.targetPlayerId) {
                          affectedPlayerIds.add(msg.targetPlayerId);
                        }
                        if (res.finalScores) {
                          finalScores = res.finalScores;
                          updateAllPlayers = true;
                        }
                      }
                    }
                  }

                  if (ngChanged) {
                    if (ng.game === 'blooket') {
                      const scoresMap = new Map(
                        ng.data.publicState.players.map((bp) => [bp.id, bp.score])
                      );
                      hostPlayersRef.current = hostPlayersRef.current.map((p) => ({
                        ...p,
                        score: scoresMap.get(p.id) ?? p.score,
                      }));
                    } else if (finalScores) {
                      hostPlayersRef.current = hostPlayersRef.current.map((p) => ({
                        ...p,
                        score: finalScores![p.id] ?? p.score,
                      }));
                    }

                    const pBatch = writeBatch(db);
                    for (const p of hostPlayersRef.current) {
                      if (!updateAllPlayers && !affectedPlayerIds.has(p.id)) continue;
                      const priv = projectNewGamePrivateForPlayer(ng, p.id);
                      pBatch.update(
                        doc(db, 'rooms', activeRoomCode, 'players', p.id),
                        packPlayerPatch({
                          score: p.score,
                          ngPrivate: priv,
                          updatedAt: serverTimestamp(),
                        })
                      );
                    }
                    await pBatch.commit();
                    await syncNewGameSecretsDoc(activeRoomCode, firebaseUser.uid, ng);

                    const nextParty: PartyPublicState =
                      ng.game === 'time_bomb'
                        ? { game: 'time_bomb', timeBomb: ng.data.publicState }
                        : ng.game === 'gartic_phone'
                          ? { game: 'gartic_phone', garticPhone: ng.data.publicState }
                          : ng.game === 'fake_artist'
                            ? { game: 'fake_artist', fakeArtist: ng.data.publicState }
                            : ng.game === 'jackbox'
                              ? { game: 'jackbox', jackbox: ng.data.publicState }
                              : { game: 'blooket', blooket: ng.data.publicState };

                    const standings = buildPublicStandings(
                      hostPlayersRef.current,
                      curRoom.settings,
                      'PARTY_ACTIVE',
                      nextParty
                    );
                    await updateRoomFields(activeRoomCode, {
                      partyState: nextParty,
                      standings,
                    });
                    lastStandingsJsonRef.current = JSON.stringify(standings);
                    roomDocRef.current = { ...curRoom, partyState: nextParty, standings };
                    scheduleNewGameStageTimerFs(activeRoomCode, firebaseUser.uid);
                  }
                }
              }
            }).catch((err) => {
              console.error('hostPartyQueueRef error:', err);
              setErrorMessage(formatFirestoreActionError(err));
            });
          }

          // 5. Update local HostView immediately + sync public standings if changed
          const hostViewPlayers = buildPublicStandingsForHostView(
            list,
            room.settings,
            room.phase,
            room.partyState
          );
          setRoomState(toRoomPublicState(room, hostViewPlayers));

          if (
            !snapshot.metadata.hasPendingWrites &&
            !processingRevealRef.current &&
            !processingAdvanceRef.current
          ) {
            if (standingsSyncTimerRef.current !== null) {
              window.clearTimeout(standingsSyncTimerRef.current);
              standingsSyncTimerRef.current = null;
            }
            const targetRoomCode = activeRoomCode;
            standingsSyncTimerRef.current = window.setTimeout(() => {
              standingsSyncTimerRef.current = null;
              const latestRoom = roomDocRef.current;
              const latestPlayers = hostPlayersRef.current;
              if (
                !latestRoom ||
                latestRoom.roomCode !== targetRoomCode ||
                processingRevealRef.current ||
                processingAdvanceRef.current
              ) {
                return;
              }
              const publicStandings = buildPublicStandings(
                latestPlayers,
                latestRoom.settings,
                latestRoom.phase,
                latestRoom.partyState
              );
              const nextJson = JSON.stringify(publicStandings);
              if (nextJson !== lastStandingsJsonRef.current) {
                lastStandingsJsonRef.current = nextJson;
                void updateRoomFields(targetRoomCode, { standings: publicStandings }).catch(
                  (err) => {
                    console.error('auto standings sync error:', err);
                    setErrorMessage(formatFirestoreActionError(err));
                  }
                );
              }
            }, 1200);
          }
        },
        (err) => {
          console.error(`Host players listener error (${playersPath}):`, err);
          setErrorMessage(formatFirestoreActionError(err));
        }
      )
    );

    const reactionsPath = `rooms/${activeRoomCode}/reactions`;
    const reactionsQ = query(
      collection(db, 'rooms', activeRoomCode, 'reactions'),
      where('roomHostUid', '==', firebaseUser.uid),
      limit(15)
    );
    unsubs.push(
      onSnapshot(
        reactionsQ,
        (snapshot) => {
          for (const change of snapshot.docChanges()) {
            if (change.type !== 'added') continue;
            if (seenReactionsRef.current.has(change.doc.id)) continue;
            seenReactionsRef.current.add(change.doc.id);
            const d = change.doc.data() as {
              uid: string;
              playerName: string;
              playerAvatar: string;
              text: string;
            };
            const reaction: ReactionEvent = {
              id: change.doc.id,
              playerId: d.uid,
              playerName: d.playerName,
              playerAvatar: d.playerAvatar,
              text: d.text,
              timestamp: Date.now(),
            };
            setReactions((prev) => [...prev.slice(-10), reaction]);
            window.setTimeout(() => {
              setReactions((prev) => prev.filter((r) => r.id !== reaction.id));
            }, 2900);
          }
        },
        (err) => {
          console.error(`Host reactions listener error (${reactionsPath}):`, err);
        }
      )
    );

    return () => {
      if (standingsSyncTimerRef.current !== null) {
        window.clearTimeout(standingsSyncTimerRef.current);
        standingsSyncTimerRef.current = null;
      }
      clearHostTimer();
      unsubs.forEach((u) => u());
    };
  }, [
    authReady,
    firebaseUser,
    role,
    activeRoomCode,
    clearHostTimer,
    ensureHostSecretsLoaded,
    scheduleNewGameStageTimerFs,
    syncImpSecretsDoc,
    syncLgSecretsDoc,
    syncNewGameSecretsDoc,
    updateRoomFields,
  ]);

  // Player listeners: room + own player doc
  useEffect(() => {
    if (!authReady || !firebaseUser || role !== 'player' || !activeRoomCode) return;

    const unsubs: Unsubscribe[] = [];
    const uid = firebaseUser.uid;

    const rebuildPlayerViewState = (
      room: FirestoreRoomDoc | null,
      me: FirestorePlayerRecord | null
    ) => {
      if (!room) return;
      const mergedStandings = [...(room.standings ?? [])];
      if (me) {
        const myPublic: Player = {
          id: me.id,
          name: me.name,
          avatar: me.avatar,
          teamId: room.settings.teamMode ? me.teamId : null,
          ready: me.ready,
          score: me.score,
          sessionScore:
            typeof me.sessionScore === 'number' && Number.isFinite(me.sessionScore)
              ? me.sessionScore
              : 0,
          spectator: Boolean(me.spectator),
          streak: me.streak,
          lastPointsEarned: me.lastPointsEarned,
          lastAnswerCorrect: me.lastAnswerCorrect,
          lastAnswerIndex:
            room.phase === 'QUESTION_REVEAL' ||
            room.phase === 'LEADERBOARD' ||
            room.phase === 'PODIUM'
              ? me.lastAnswerIndex
              : null,
          answeredCurrent: me.answeredCurrent,
          betDouble: me.betDouble,
          betLocked: me.betLocked,
          eliminated: me.eliminated,
          eliminatedAtQuestion: me.eliminatedAtQuestion,
          passedSubsidiary: me.passedSubsidiary,
          joker5050Remaining: me.joker5050Remaining,
          jokerShieldRemaining: me.jokerShieldRemaining,
          activeShieldCurrent: me.activeShieldCurrent,
          eliminatedOptionsCurrent:
            room.phase === 'QUESTION_ACTIVE' ? me.eliminatedOptionsCurrent : [],
          connected: me.connected,
          partyTeam: me.partyTeam ?? null,
          partyRole: me.partyRole ?? null,
          lgAlive:
            room.partyState?.game === 'loup_garou'
              ? (room.partyState.loupGarou.players.find((x) => x.id === me.id)?.alive ??
                  true)
              : true,
          ...(room.phase === 'PODIUM'
            ? { answerHistory: me.answerHistory ?? [] }
            : {}),
        };
        const idx = mergedStandings.findIndex((p) => p.id === me.id);
        if (idx >= 0) {
          mergedStandings[idx] = myPublic;
        } else {
          mergedStandings.push(myPublic);
        }
      }

      let partyPrivate: PartyPrivateView | null = null;
      if (room.phase === 'PARTY_ACTIVE' && room.partyState) {
        if (room.partyState.game === 'mouton') {
          partyPrivate = {
            moutonMyAnswer: me?.moutonAnswer ?? null,
          };
        } else if (room.partyState.game === 'codenames') {
          partyPrivate = {
            codenamesSpyColors:
              me?.partyRole === 'spymaster' ? cnSpyColorsRef.current : null,
          };
        } else if (room.partyState.game === 'loup_garou') {
          const lgPlayer = room.partyState.loupGarou.players.find(
            (x) => x.id === me?.id
          );
          partyPrivate = {
            lgSecretRole: me?.lgSecretRole ?? null,
            lgWolfAllies: me?.lgWolfAllies ?? [],
            lgPeekInfo: me?.lgPeekInfo ?? null,
            lgLoverName: me?.lgLoverName ?? null,
            lgWitchVictimName: me?.lgWitchVictimName ?? null,
            lgWitchVictimIsSelf: Boolean(me?.lgWitchVictimIsSelf),
            lgMyNightDone: lgPlayer?.nightActionDone ?? false,
            lgWolfProposals:
              me?.lgSecretRole === 'loup' ? (me?.lgWolfProposals ?? []) : [],
            lgWolfConsensus:
              me?.lgSecretRole === 'loup' ? (me?.lgWolfConsensus ?? null) : null,
            lgMyDayVoteTargetId: me?.lgMyDayVoteTargetId ?? null,
          };
        } else if (room.partyState.game === 'qui_suis_je') {
          partyPrivate = {
            quiSuisJeOthers: me?.qsVisibleOthers ?? [],
            quiSuisJeMyFoundWords: me?.qsFoundWords ?? [],
          };
        } else if (room.partyState.game === 'imposteur') {
          partyPrivate = {
            impMyWord: me?.impSecretWord ?? null,
            impMyRoleHint: me?.impSecretRoleHint ?? 'unknown',
            impMyVoteTargetId: me?.impMyVoteTargetId ?? null,
          };
        } else if (
          room.partyState.game === 'time_bomb' ||
          room.partyState.game === 'gartic_phone' ||
          room.partyState.game === 'fake_artist' ||
          room.partyState.game === 'jackbox' ||
          room.partyState.game === 'blooket'
        ) {
          partyPrivate = (me?.ngPrivate as PartyPrivateView | null) ?? null;
        }
      }

      setRoomState(toRoomPublicState(room, mergedStandings, partyPrivate));
      setServerOffsetMs((room.hostNow || Date.now()) - Date.now());
    };

    rebuildPlayerViewFnRef.current = () => {
      rebuildPlayerViewState(roomDocRef.current, myPlayerDocRef.current);
    };

    const roomPath = `rooms/${activeRoomCode}`;
    unsubs.push(
      onSnapshot(
        doc(db, 'rooms', activeRoomCode),
        (snap) => {
          if (!snap.exists() || (snap.data() as FirestoreRoomDoc).closed) {
            saveFsSession(null);
            setRole('none');
            setPlayerId(null);
            setActiveRoomCode(null);
            setRoomState(null);
            setErrorMessage('Cette table n’existe plus.');
            return;
          }
          const data = snap.data() as FirestoreRoomDoc;
          roomDocRef.current = data;
          rebuildPlayerViewState(data, myPlayerDocRef.current);
        },
        (err) => {
          console.error(`Player room listener error (${roomPath}):`, err);
          setErrorMessage(formatFirestoreActionError(err));
        }
      )
    );

    const playerPath = `rooms/${activeRoomCode}/players/${uid}`;
    unsubs.push(
      onSnapshot(
        doc(db, 'rooms', activeRoomCode, 'players', uid),
        (snap) => {
          if (!snap.exists()) {
            if (playerJoinedOnceRef.current) {
              saveFsSession(null);
              setRole('none');
              setPlayerId(null);
              setActiveRoomCode(null);
              setRoomState(null);
              setErrorMessage('Tu as été retiré de la table par l’animateur.');
            }
            return;
          }
          playerJoinedOnceRef.current = true;
          const me = unpackPlayerDoc(snap.id, snap.data() as Record<string, unknown>);
          myPlayerDocRef.current = me;
          rebuildPlayerViewState(roomDocRef.current, me);
        },
        (err) => {
          console.error(`Player doc listener error (${playerPath}):`, err);
          setErrorMessage(formatFirestoreActionError(err));
        }
      )
    );

    return () => {
      rebuildPlayerViewFnRef.current = null;
      unsubs.forEach((u) => u());
    };
  }, [authReady, firebaseUser, role, activeRoomCode]);

  // TV Spectator listener: read-only live sync on the public room doc
  useEffect(() => {
    if (!authReady || !firebaseUser || role !== 'tv' || !activeRoomCode) return;
    const roomPath = `rooms/${activeRoomCode}`;
    const unsub = onSnapshot(
      doc(db, 'rooms', activeRoomCode),
      (snap) => {
        if (!snap.exists() || (snap.data() as FirestoreRoomDoc).closed) {
          saveFsSession(null);
          setRole('none');
          setPlayerId(null);
          setActiveRoomCode(null);
          setRoomState(null);
          setErrorMessage('Cette table n’existe plus.');
          return;
        }
        const data = snap.data() as FirestoreRoomDoc;
        roomDocRef.current = data;
        setRoomState(toRoomPublicState(data, data.standings ?? []));
        setServerOffsetMs((data.hostNow || Date.now()) - Date.now());
      },
      (err) => {
        console.error(`TV room listener error (${roomPath}):`, err);
        setErrorMessage(formatFirestoreActionError(err));
      }
    );
    return () => {
      unsub();
    };
  }, [authReady, firebaseUser, role, activeRoomCode]);

  // Conditional Player Spymaster listener: only subscribe to codenamesKey/state when active spymaster
  const playerIsActiveSpymaster =
    role === 'player' &&
    roomState?.activeGame === 'codenames' &&
    roomState?.phase === 'PARTY_ACTIVE' &&
    roomState?.players.find((p) => p.id === playerId)?.partyRole === 'spymaster';
  const cnBoardId =
    roomState?.partyState?.game === 'codenames'
      ? roomState.partyState.codenames.boardId
      : null;

  useEffect(() => {
    if (!authReady || !firebaseUser || !activeRoomCode || !playerIsActiveSpymaster) {
      cnSpyColorsRef.current = null;
      rebuildPlayerViewFnRef.current?.();
      return;
    }

    let cancelled = false;
    let activeUnsub: Unsubscribe | null = null;
    let retryTimer: number | null = null;
    let retries = 0;

    const subscribe = () => {
      if (cancelled) return;
      activeUnsub?.();
      activeUnsub = onSnapshot(
        doc(db, 'rooms', activeRoomCode, 'codenamesKey', 'state'),
        (snap) => {
          retries = 0;
          if (snap.exists()) {
            const data = snap.data() as { colors?: CodenamesCardColor[] };
            cnSpyColorsRef.current = data.colors ?? null;
          } else {
            cnSpyColorsRef.current = null;
          }
          rebuildPlayerViewFnRef.current?.();
        },
        () => {
          cnSpyColorsRef.current = null;
          rebuildPlayerViewFnRef.current?.();
          if (!cancelled && retries < 6) {
            retries += 1;
            retryTimer = window.setTimeout(() => {
              subscribe();
            }, 650);
          }
        }
      );
    };

    subscribe();

    return () => {
      cancelled = true;
      if (retryTimer !== null) window.clearTimeout(retryTimer);
      cnSpyColorsRef.current = null;
      activeUnsub?.();
    };
  }, [authReady, firebaseUser, activeRoomCode, playerIsActiveSpymaster, cnBoardId]);

  const createRoom = useCallback(
    async (game?: PartyGameId) => {
      if (creatingRoomRef.current) return;
      creatingRoomRef.current = true;
      setCreatingRoom(true);
      setErrorMessage(null);

      try {
        const user = await ensureSignedIn();
        if (!user) return;

        let code = '';
        for (let i = 0; i < 8; i++) {
          const candidate = String(Math.floor(1000 + Math.random() * 9000));
          try {
            const snap = await getDoc(doc(db, 'rooms', candidate));
            if (!snap.exists()) {
              code = candidate;
              break;
            }
          } catch (err) {
            handleFirestoreError(err, OperationType.GET, `rooms/${candidate}`);
          }
        }
        if (!code) {
          code = String(Math.floor(10000 + Math.random() * 89999));
        }

        const allowedGames: PartyGameId[] = [
          'quiz',
          'mouton',
          'codenames',
          'loup_garou',
          'qui_suis_je',
          'imposteur',
          'time_bomb',
          'gartic_phone',
          'fake_artist',
          'jackbox',
          'blooket',
        ];
        const initialGame: PartyGameId =
          game && allowedGames.includes(game) ? game : 'quiz';
        const initialSettings = defaultSettings();
        const nowMs = Date.now();
        const roomPayload = {
          roomCode: code,
          hostUid: user.uid,
          activeGame: initialGame,
          phase: 'LOBBY' as GamePhase,
          closed: false,
          settings: initialSettings,
          customQuestionsCount: 0,
          customQuestions: [],
          currentQuestionIndex: -1,
          totalQuestions: 0,
          specialRound: 'normal' as SpecialRoundType,
          isDoublePoints: false,
          isSubsidiary: false,
          currentQuestion: null,
          questionStartedAt: null,
          questionDurationMs: initialSettings.timePerQuestion * 1000,
          phaseEndsAt: null,
          autoAdvancePaused: false,
          revealStats: null,
          podiumQuestions: null,
          partyState: null,
          standings: [],
          sessionGamesPlayed: 0,
          hostNow: nowMs,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        };

        try {
          await setDoc(doc(db, 'rooms', code), roomPayload);
        } catch (err) {
          handleFirestoreError(err, OperationType.CREATE, `rooms/${code}`);
        }

        gameQuestionsRef.current = [];
        specialScheduleRef.current = [];
        subsidiaryIndicesRef.current = new Set();
        hostPlayersRef.current = [];
        lastStandingsJsonRef.current = '[]';
        seenReactionsRef.current = new Set();
        moutonPromptOrderRef.current = [];
        moutonAnswersRef.current = new Map();
        moutonBlackSheepIdRef.current = null;
        cnColorsRef.current = [];
        lgSecretsRef.current = null;
        qsSecretsRef.current = null;
        impSecretsRef.current = null;
        newGameSecretsRef.current = null;
        processedCnNonceRef.current = new Map();
        processedLgNonceRef.current = new Map();
        processedLgWolfProposeNonceRef.current = new Map();
        processedQsNonceRef.current = new Map();
        processedImpNonceRef.current = new Map();
        processedNgNonceRef.current = new Map();
        prevSpyByTeamRef.current = { red: null, blue: null };

        const optimisticRoom: FirestoreRoomDoc = {
          roomCode: code,
          hostUid: user.uid,
          activeGame: initialGame,
          phase: 'LOBBY',
          closed: false,
          settings: initialSettings,
          customQuestionsCount: 0,
          customQuestions: [],
          currentQuestionIndex: -1,
          totalQuestions: 0,
          specialRound: 'normal',
          isDoublePoints: false,
          isSubsidiary: false,
          currentQuestion: null,
          questionStartedAt: null,
          questionDurationMs: initialSettings.timePerQuestion * 1000,
          phaseEndsAt: null,
          autoAdvancePaused: false,
          revealStats: null,
          podiumQuestions: null,
          partyState: null,
          standings: [],
          sessionGamesPlayed: 0,
          hostNow: nowMs,
        };
        sessionBonusAwardedRef.current = false;
        roomDocRef.current = optimisticRoom;
        setRoomState(toRoomPublicState(optimisticRoom, []));
        saveFsSession({ role: 'host', roomCode: code });
        setRole('host');
        setPlayerId(null);
        setActiveRoomCode(code);
      } catch (err) {
        setErrorMessage(formatFirestoreActionError(err));
      } finally {
        creatingRoomRef.current = false;
        setCreatingRoom(false);
      }
    },
    [ensureSignedIn]
  );

  const joinRoom = useCallback(
    async (rawCode: string, rawName: string, rawAvatar: string) => {
      const code = rawCode.trim().replace(/[^0-9]/g, '');
      const cleanName = rawName.trim().slice(0, BLUEPRINT_LIMITS.PLAYER_NAME_MAX);

      if (!BLUEPRINT_LIMITS.ROOM_CODE_PATTERN.test(code)) {
        setErrorMessage('Saisis un code de table valide à 4 chiffres.');
        return;
      }
      if (!cleanName) {
        setErrorMessage('Choisis un pseudo pour t’installer à la table !');
        return;
      }

      setErrorMessage(null);
      try {
        const user = await ensureSignedIn();
        if (!user) return;

        let roomSnap;
        try {
          roomSnap = await getDoc(doc(db, 'rooms', code));
        } catch (err) {
          handleFirestoreError(err, OperationType.GET, `rooms/${code}`);
        }

        if (!roomSnap.exists() || (roomSnap.data() as FirestoreRoomDoc).closed) {
          setErrorMessage(`Aucune table trouvée avec le code ${code}.`);
          return;
        }

        const room = roomSnap.data() as FirestoreRoomDoc;
        const cleanAvatar = sanitizeAvatar(rawAvatar);
        const playerRef = doc(db, 'rooms', code, 'players', user.uid);
        const playerPath = `rooms/${code}/players/${user.uid}`;

        let existingSnap;
        try {
          existingSnap = await getDoc(playerRef);
        } catch (err) {
          handleFirestoreError(err, OperationType.GET, playerPath);
        }

        if (existingSnap.exists()) {
          try {
            await updateDoc(playerRef, {
              name: cleanName,
              avatar: cleanAvatar,
              connected: true,
              updatedAt: serverTimestamp(),
            });
          } catch (err) {
            handleFirestoreError(err, OperationType.UPDATE, playerPath);
          }
        } else {
          const joinedMidGame = room.phase !== 'LOBBY';
          const eliminated = joinedMidGame && room.settings.suddenDeathEnabled;
          const playerPayload = {
            uid: user.uid,
            roomCode: code,
            roomHostUid: room.hostUid,
            name: cleanName,
            avatar: cleanAvatar,
            teamId: null,
            ready: false,
            score: 0,
            sessionScore: 0,
            spectator: joinedMidGame,
            streak: 0,
            lastPointsEarned: 0,
            answeredCurrent: false,
            betDouble: false,
            betLocked: false,
            eliminated: eliminated || joinedMidGame,
            eliminatedAtQuestion:
              eliminated || joinedMidGame ? Math.max(0, room.currentQuestionIndex) : null,
            passedSubsidiary: false,
            joker5050Remaining: room.settings.jokersEnabled ? 1 : 0,
            jokerShieldRemaining: room.settings.jokersEnabled ? 1 : 0,
            activeShieldCurrent: false,
            eliminatedOptionsCurrent: [],
            connected: true,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          };
          try {
            await setDoc(playerRef, playerPayload);
          } catch (err) {
            handleFirestoreError(err, OperationType.CREATE, playerPath);
          }
        }

        playerJoinedOnceRef.current = true;
        saveFsSession({ role: 'player', roomCode: code, playerId: user.uid });
        setRole('player');
        setPlayerId(user.uid);
        setActiveRoomCode(code);
      } catch (err) {
        setErrorMessage(formatFirestoreActionError(err));
      }
    },
    [ensureSignedIn]
  );

  const watchTv = useCallback(
    async (rawCode: string) => {
      const code = rawCode.trim().replace(/[^0-9]/g, '');
      if (!BLUEPRINT_LIMITS.ROOM_CODE_PATTERN.test(code)) {
        setErrorMessage('Saisis un code de table valide à 4 chiffres.');
        return;
      }
      setErrorMessage(null);
      try {
        const user = await ensureSignedIn();
        if (!user) return;
        let roomSnap;
        try {
          roomSnap = await getDoc(doc(db, 'rooms', code));
        } catch (err) {
          handleFirestoreError(err, OperationType.GET, `rooms/${code}`);
        }
        if (!roomSnap.exists() || (roomSnap.data() as FirestoreRoomDoc).closed) {
          setErrorMessage(`Aucune table trouvée avec le code ${code}.`);
          return;
        }
        const data = roomSnap.data() as FirestoreRoomDoc;
        roomDocRef.current = data;
        saveFsSession({ role: 'tv', roomCode: code });
        setRole('tv');
        setPlayerId(null);
        setRoomState(toRoomPublicState(data, data.standings ?? []));
        setServerOffsetMs((data.hostNow || Date.now()) - Date.now());
        setActiveRoomCode(code);
      } catch (err) {
        setErrorMessage(formatFirestoreActionError(err));
      }
    },
    [ensureSignedIn]
  );

  const leaveTable = useCallback(() => {
    clearHostTimer();
    const currentRole = role;
    const currentCode = activeRoomCode;
    const uid = auth.currentUser?.uid;

    saveFsSession(null);
    setRole('none');
    setPlayerId(null);
    setActiveRoomCode(null);
    setRoomState(null);
    setErrorMessage(null);
    setReactions([]);
    roomDocRef.current = null;
    hostPlayersRef.current = [];
    myPlayerDocRef.current = null;
    playerJoinedOnceRef.current = false;
    cnSpyColorsRef.current = null;
    lgSecretsRef.current = null;
    qsSecretsRef.current = null;
    impSecretsRef.current = null;
    newGameSecretsRef.current = null;
    cnColorsRef.current = [];
    moutonAnswersRef.current = new Map();
    moutonBlackSheepIdRef.current = null;

    if (currentCode && uid) {
      if (currentRole === 'host') {
        void updateDoc(doc(db, 'rooms', currentCode), {
          closed: true,
          updatedAt: serverTimestamp(),
        }).catch(() => {});
      } else if (currentRole === 'player') {
        void updateDoc(doc(db, 'rooms', currentCode, 'players', uid), {
          connected: false,
          updatedAt: serverTimestamp(),
        }).catch(() => {});
      }
    }
  }, [activeRoomCode, clearHostTimer, role]);

  const lastPlayerNonceRef = useRef<number>(0);
  const nextPlayerNonce = () => {
    const n = Math.max(Date.now(), lastPlayerNonceRef.current + 1);
    lastPlayerNonceRef.current = n;
    return n;
  };

  const sendMessage = useCallback(
    async (msg: ClientMessage) => {
      const code = activeRoomCode;
      const room = roomDocRef.current;
      const user = auth.currentUser;
      if (!code || !room || !user) return;

      try {
      if (role === 'host') {
        switch (msg.type) {
          case 'switch_game': {
            const validGames: PartyGameId[] = [
              'quiz',
              'mouton',
              'codenames',
              'loup_garou',
              'qui_suis_je',
              'imposteur',
              'time_bomb',
              'gartic_phone',
              'fake_artist',
              'jackbox',
              'blooket',
            ];
            if (!validGames.includes(msg.game)) return;
            await enqueueHostPartyWork(async () => {
              const curRoom = roomDocRef.current;
              if (!curRoom) return;
              hostSessionGenerationRef.current += 1;
              clearHostTimer();
              gameQuestionsRef.current = [];
              specialScheduleRef.current = [];
              subsidiaryIndicesRef.current = new Set();
              questionExtraMsRef.current = 0;
              moutonAnswersRef.current = new Map();
              moutonBlackSheepIdRef.current = null;
              cnColorsRef.current = [];
              lgSecretsRef.current = null;
              qsSecretsRef.current = null;
              impSecretsRef.current = null;
              newGameSecretsRef.current = null;
              resetAllPartyNonces();

              sessionBonusAwardedRef.current = false;
              const resetPlayers: FirestorePlayerRecord[] = hostPlayersRef.current.map((p) => ({
                ...p,
                ready: false,
                score: 0,
                spectator: false,
                streak: 0,
                lastPointsEarned: 0,
                lastAnswerCorrect: null,
                lastAnswerIndex: null,
                answeredCurrent: false,
                answerAtMs: null,
                betDouble: false,
                betLocked: false,
                eliminated: false,
                eliminatedAtQuestion: null,
                passedSubsidiary: false,
                joker5050Remaining: 0,
                jokerShieldRemaining: 0,
                activeShieldCurrent: false,
                eliminatedOptionsCurrent: [],
                joker5050RequestedQuestion: null,
                jokerShieldRequestedQuestion: null,
                answerHistory: [],
              }));

              let balancedPlayers = resetPlayers;
              if (msg.game === 'codenames') {
                balancedPlayers = balanceCodenamesPlayersList(resetPlayers, false).list;
              }

              const batch = writeBatch(db);
              for (const p of balancedPlayers) {
                batch.update(doc(db, 'rooms', code, 'players', p.id), {
                  ready: false,
                  score: 0,
                  spectator: false,
                  streak: 0,
                  lastPointsEarned: 0,
                  lastAnswerCorrect: null,
                  lastAnswerIndex: null,
                  answeredCurrent: false,
                  answerAtMs: null,
                  betDouble: false,
                  betLocked: false,
                  eliminated: false,
                  eliminatedAtQuestion: null,
                  passedSubsidiary: false,
                  joker5050Remaining: 0,
                  jokerShieldRemaining: 0,
                  activeShieldCurrent: false,
                  eliminatedOptionsCurrent: [],
                  joker5050RequestedQuestion: null,
                  jokerShieldRequestedQuestion: null,
                  answerHistory: [],
                  partyTeam: p.partyTeam ?? null,
                  partyRole: p.partyRole ?? null,
                  partyAction: null,
                  partySecret: null,
                  updatedAt: serverTimestamp(),
                });
              }

              const standings = buildPublicStandings(balancedPlayers, curRoom.settings, 'LOBBY');
              lastStandingsJsonRef.current = JSON.stringify(standings);
              batch.update(doc(db, 'rooms', code), {
                activeGame: msg.game,
                phase: 'LOBBY',
                partyState: null,
                currentQuestionIndex: -1,
                totalQuestions: 0,
                specialRound: 'normal',
                isDoublePoints: false,
                isSubsidiary: false,
                currentQuestion: null,
                questionStartedAt: null,
                questionDurationMs:
                  curRoom.settings.timePerQuestion > 0
                    ? curRoom.settings.timePerQuestion * 1000
                    : 0,
                phaseEndsAt: null,
                autoAdvancePaused: false,
                revealStats: null,
                podiumQuestions: null,
                standings,
                hostNow: Date.now(),
                updatedAt: serverTimestamp(),
              });

              const sRef = doc(db, 'rooms', code, 'hostSecrets', 'state');
              const sSnap = await getDoc(sRef);
              if (sSnap.exists()) {
                batch.update(sRef, {
                  gameQuestions: [],
                  subsidiaryIndices: [],
                  specialSchedule: [],
                  lgSecrets: null,
                  qsSecrets: null,
                  impSecrets: null,
                  newGameSecrets: null,
                  updatedAt: serverTimestamp(),
                });
              }

              try {
                await batch.commit();
              } catch (err) {
                handleFirestoreError(err, OperationType.WRITE, `rooms/${code}`);
              }
              hostPlayersRef.current = balancedPlayers;
              roomDocRef.current = {
                ...curRoom,
                activeGame: msg.game,
                phase: 'LOBBY',
                partyState: null,
                currentQuestionIndex: -1,
                totalQuestions: 0,
                specialRound: 'normal',
                isDoublePoints: false,
                isSubsidiary: false,
                currentQuestion: null,
                questionStartedAt: null,
                phaseEndsAt: null,
                autoAdvancePaused: false,
                revealStats: null,
                podiumQuestions: null,
                standings,
              };
            });
            return;
          }

          case 'update_settings': {
            if (room.phase !== 'LOBBY') return;
            const allowedDiff: DifficultyFilter[] = ['mix', 'facile', 'moyen', 'difficile'];
            const nextDifficulty =
              msg.settings.difficulty && allowedDiff.includes(msg.settings.difficulty)
                ? msg.settings.difficulty
                : room.settings.difficulty;
            const allowedScoring: ScoringMode[] = ['apero_speed', 'classic'];
            const nextScoring =
              msg.settings.scoringMode && allowedScoring.includes(msg.settings.scoringMode)
                ? msg.settings.scoringMode
                : room.settings.scoringMode;
            const allowedReady: ReadyMode[] = ['off', 'before_game', 'every_question'];
            const nextReady =
              msg.settings.readyMode && allowedReady.includes(msg.settings.readyMode)
                ? msg.settings.readyMode
                : room.settings.readyMode;
            const rawTc = msg.settings.teamCount ?? room.settings.teamCount;
            const nextTeamCount: 2 | 3 | 4 = rawTc === 3 || rawTc === 4 ? rawTc : 2;
            const rawTime = msg.settings.timePerQuestion;
            const nextTime =
              rawTime === undefined
                ? room.settings.timePerQuestion
                : rawTime === 0
                  ? 0
                  : Math.max(8, Math.min(120, Math.round(rawTime)));

            const nextPartyConfig = normalizePartyConfig({
              ...(room.settings.partyConfig ?? DEFAULT_PARTY_CONFIG),
              ...(msg.settings.partyConfig ?? {}),
            });
            const nextSettings: RoomSettings = {
              ...room.settings,
              ...msg.settings,
              difficulty: nextDifficulty,
              scoringMode: nextScoring,
              readyMode: nextReady,
              teamCount: nextTeamCount,
              questionCount: Math.max(
                5,
                Math.min(100, Math.round(msg.settings.questionCount ?? room.settings.questionCount))
              ),
              timePerQuestion: nextTime,
              revealDurationSec: Math.max(
                3,
                Math.min(15, Math.round(msg.settings.revealDurationSec ?? room.settings.revealDurationSec))
              ),
              partyConfig: nextPartyConfig,
            };
            const standings = buildPublicStandings(
              hostPlayersRef.current,
              nextSettings,
              room.phase,
              room.partyState
            );
            lastStandingsJsonRef.current = JSON.stringify(standings);
            await updateRoomFields(code, { settings: nextSettings, standings });
            return;
          }

          case 'balance_teams': {
            if (room.phase !== 'LOBBY' || !room.settings.teamMode) return;
            const activeTeams = getActiveTeamIds(room.settings.teamCount);
            const shuffled = [...hostPlayersRef.current];
            for (let i = shuffled.length - 1; i > 0; i--) {
              const j = Math.floor(Math.random() * (i + 1));
              [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
            }
            const batch = writeBatch(db);
            shuffled.forEach((p, idx) => {
              const t = activeTeams[idx % activeTeams.length];
              p.teamId = t;
              batch.update(doc(db, 'rooms', code, 'players', p.id), {
                teamId: t,
                updatedAt: serverTimestamp(),
              });
            });
            try {
              await batch.commit();
            } catch (err) {
              handleFirestoreError(err, OperationType.WRITE, `rooms/${code}/players`);
            }
            return;
          }

          case 'add_custom_question': {
            if (room.phase !== 'LOBBY') return;
            if (room.customQuestions.length >= BLUEPRINT_LIMITS.MAX_CUSTOM_QUESTIONS) {
              setErrorMessage(
                `Maximum ${BLUEPRINT_LIMITS.MAX_CUSTOM_QUESTIONS} questions privées par table.`
              );
              return;
            }
            const q = msg.question;
            const cleanedOpts = q.options.map((o) => o.trim()).filter(Boolean).slice(0, 4);
            if (!q.prompt.trim() || cleanedOpts.length < 2) {
              setErrorMessage('Remplis la question et au moins 2 propositions.');
              return;
            }
            const safeCorrect =
              q.correctIndex >= 0 && q.correctIndex < cleanedOpts.length
                ? q.correctIndex
                : 0;
            const newQ: Question = {
              id: `custom-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
              category: 'custom',
              subType: 'custom',
              theme: 'Question privée de la table',
              difficulty: 'moyen',
              prompt: q.prompt.trim(),
              options: cleanedOpts,
              correctIndex: safeCorrect as 0 | 1 | 2 | 3,
              punchline: q.punchline.trim() || 'Question spéciale de la table !',
            };
            const nextCustom = [...room.customQuestions, newQ];
            await updateRoomFields(code, {
              customQuestions: nextCustom,
              customQuestionsCount: nextCustom.length,
            });
            return;
          }

          case 'remove_custom_question': {
            if (room.phase !== 'LOBBY') return;
            const nextCustom = room.customQuestions.filter((q) => q.id !== msg.questionId);
            await updateRoomFields(code, {
              customQuestions: nextCustom,
              customQuestionsCount: nextCustom.length,
            });
            return;
          }

          case 'start_game': {
            await enqueueHostPartyWork(async () => {
              const curRoom = roomDocRef.current;
              if (!curRoom) return;
              const autoActivateLateSpectators = curRoom.phase !== 'LOBBY';
              const players = hostPlayersRef.current.map((p) =>
                autoActivateLateSpectators && p.spectator ? { ...p, spectator: false } : p
              );
              const activePlayers = players.filter((p) => !p.spectator);
              if (activePlayers.length === 0) {
                setErrorMessage(
                  'Il faut au moins un joueur actif (non spectateur) autour de la table pour lancer la partie !'
                );
                return;
              }
              sessionBonusAwardedRef.current = false;
              hostSessionGenerationRef.current += 1;
              resetAllPartyNonces();

              const activeGame: PartyGameId = curRoom.activeGame ?? 'quiz';
              const cfg = normalizePartyConfig(curRoom.settings.partyConfig);
              const room = curRoom;

            // --- START MOUTON MOUTON ---
            if (activeGame === 'mouton') {
              clearHostTimer();
              setErrorMessage(null);
              const totalRounds = Math.max(
                3,
                Math.min(20, Math.round(msg.options?.rounds ?? cfg.moutonRounds))
              );
              const poolItems = getMoutonPromptsByTheme(
                cfg.moutonThemes && cfg.moutonThemes.length > 0
                  ? cfg.moutonThemes
                  : cfg.moutonTheme
              );
              const poolIndices = poolItems
                .map((item) => MOUTON_PROMPTS.indexOf(item))
                .filter((idx) => idx >= 0);
              const order =
                poolIndices.length > 0
                  ? [...poolIndices]
                  : shuffleNumberArray(MOUTON_PROMPTS.length);
              for (let i = order.length - 1; i > 0; i--) {
                const j = Math.floor(Math.random() * (i + 1));
                [order[i], order[j]] = [order[j], order[i]];
              }
              moutonPromptOrderRef.current = order;
              moutonAnswersRef.current = new Map();
              moutonBlackSheepIdRef.current = null;

              const firstPrompt = MOUTON_PROMPTS[order[0] ?? 0] ?? MOUTON_PROMPTS[0];
              const moutonState: MoutonPublicState = {
                stage: 'WRITING',
                roundIndex: 0,
                totalRounds,
                prompt: firstPrompt.prompt,
                promptTheme: firstPrompt.theme,
                submittedPlayerIds: [],
                groups: [],
                blackSheepPlayerId: null,
                roundWinnersIds: [],
                winnerIds: [],
                stageEndsAt:
                  cfg.moutonTimerSec > 0 ? Date.now() + Math.round(cfg.moutonTimerSec) * 1000 : null,
                targetScore: Math.round(cfg.moutonTargetScore),
              };
              const partyState: PartyPublicState = { game: 'mouton', mouton: moutonState };

              const resetPlayers = players.map((p) => ({
                ...p,
                score: 0,
                ready: false,
                moutonAnswer: null,
              }));

              const standings = buildPublicStandings(
                resetPlayers,
                room.settings,
                'PARTY_ACTIVE',
                partyState
              );
              lastStandingsJsonRef.current = JSON.stringify(standings);

              await commitPartyStartWithSequentialFallback({
                code,
                playerOps: resetPlayers.map((p) => ({
                  id: p.id,
                  patch: {
                    score: 0,
                    ready: false,
                    spectator: Boolean(p.spectator),
                    partyAction: null,
                    partySecret: null,
                  },
                })),
                roomPatch: {
                  activeGame: 'mouton',
                  phase: 'PARTY_ACTIVE',
                  podiumQuestions: null,
                  partyState: stripUndefinedDeep(partyState),
                  standings,
                },
              });
              hostPlayersRef.current = resetPlayers;
              roomDocRef.current = {
                ...room,
                activeGame: 'mouton',
                phase: 'PARTY_ACTIVE',
                partyState,
                standings,
              };
              return;
            }

            // --- START CODE NAME ---
            if (activeGame === 'codenames') {
              setErrorMessage(null);
              await startCodenamesBoardFs(code, user.uid, players, room.settings);
              return;
            }

            // --- START LOUP-GAROU ---
            if (activeGame === 'loup_garou') {
              if (activePlayers.length < 2) {
                setErrorMessage(
                  'Il faut au moins 2 joueurs actifs (idéalement 4+) pour Loup-Garou !'
                );
                return;
              }
              clearHostTimer();
              setErrorMessage(null);
              const enabledRoles = msg.options?.lgRoles ?? cfg.lgRoles;
              const playerIds = activePlayers.map((p) => p.id);
              const roles = assignLoupGarouRoles(playerIds, enabledRoles, cfg.lgWolfCount);
              const secrets: FirestoreLgSecrets = {
                roles,
                lovers: null,
                witchHealAvailable: enabledRoles.sorciere,
                witchPoisonAvailable: enabledRoles.sorciere,
                wolfVotes: {},
                wolfProposals: {},
                dayVotes: {},
                pendingVictimId: null,
                witchSaved: false,
                poisonTargetId: null,
                salvateurTargetId: null,
                lastSalvateurTargetId: null,
                corbeauTargetId: null,
                ancienShieldAvailable: true,
                peekInfoByPlayer: {},
                afterHunterStage: 'DAWN',
              };
              lgSecretsRef.current = secrets;
              processedLgNonceRef.current = new Map();
              processedLgWolfProposeNonceRef.current = new Map();

              const lgState: LoupGarouPublicState = {
                stage: 'ROLE_REVEAL',
                nightNumber: 1,
                players: activePlayers.map((p) => ({
                  id: p.id,
                  name: p.name,
                  avatar: p.avatar,
                  alive: true,
                  deathCause: null,
                  revealedRole: null,
                  roleAcked: false,
                  nightActionDone: false,
                  hasVotedDay: false,
                  dayVoteTargetId: null,
                })),
                enabledRoles,
                dawnEvents: [],
                storyBanner: pickLgRandomLine(
                  LOUP_GAROU_NARRATIVE_CATALOG.ouftiVillageIntros,
                  '🌙 Bienvenue à Barakiville-sur-Meuse ! Découvrez votre rôle en cachette.'
                ),
                corbeauPenaltyPlayerId: null,
                ritual: null,
                dayVoteResult: null,
                dayVoteRound: 1,
                dayVoteRunoffIds: null,
                dayVoteBreakdown: null,
                dayVoteSummary: null,
                pendingHunterId: null,
                witchHealAvailable: enabledRoles.sorciere,
                witchPoisonAvailable: enabledRoles.sorciere,
                winnerSide: null,
                winReason: null,
                stageEndsAt: null,
                voteSystem: cfg.lgVoteSystem,
                revealRoleOnDeath: cfg.lgRevealRoleOnDeath,
                fastWolfyMode: cfg.lgFastWolfyMode !== false,
              };
              const partyState: PartyPublicState = {
                game: 'loup_garou',
                loupGarou: lgState,
              };

              await syncLgSecretsDoc(code, user.uid, secrets);

              const resetPlayers = players.map((p) => {
                const secretRole = p.spectator ? null : roles[p.id];
                const wolfAllies =
                  secretRole === 'loup'
                    ? activePlayers
                        .filter((other) => other.id !== p.id && roles[other.id] === 'loup')
                        .map((other) => other.name.slice(0, 24))
                        .slice(0, 6)
                    : [];
                return {
                  ...p,
                  score: 0,
                  ready: false,
                  lgSecretRole: secretRole,
                  lgWolfAllies: wolfAllies,
                  lgPeekInfo: null,
                  lgLoverName: null,
                  lgWitchVictimName: null,
                  lgWitchVictimIsSelf: false,
                  lgRoleAcked: false,
                  lgNightTargetId: null,
                  lgNightTarget2Id: null,
                  lgWitchAction: null,
                  lgWolfDraftTargetId: null,
                  lgWolfSignal: null,
                  lgWolfDraftNote: null,
                  lgWolfProposals: [],
                  lgWolfConsensus: null,
                  lgMyDayVoteTargetId: null,
                };
              });

              const standings = buildPublicStandings(
                resetPlayers,
                room.settings,
                'PARTY_ACTIVE',
                partyState
              );
              lastStandingsJsonRef.current = JSON.stringify(standings);
              await commitPartyStartWithSequentialFallback({
                code,
                playerOps: resetPlayers.map((p) => ({
                  id: p.id,
                  patch: {
                    score: 0,
                    ready: false,
                    spectator: Boolean(p.spectator),
                    partyAction: null,
                    partySecret: {
                      lgSecretRole: p.lgSecretRole,
                      lgWolfAllies: p.lgWolfAllies,
                      lgPeekInfo: null,
                      lgLoverName: null,
                      lgWitchVictimName: null,
                      lgWitchVictimIsSelf: false,
                      lgWolfProposals: [],
                      lgWolfConsensus: null,
                    },
                  },
                })),
                roomPatch: {
                  activeGame: 'loup_garou',
                  phase: 'PARTY_ACTIVE',
                  podiumQuestions: null,
                  partyState: stripUndefinedDeep(partyState),
                  standings,
                },
              });
              hostPlayersRef.current = resetPlayers;
              roomDocRef.current = {
                ...room,
                activeGame: 'loup_garou',
                phase: 'PARTY_ACTIVE',
                partyState,
                standings,
              };
              return;
            }

            // --- START QUI SUIS-JE ? ---
            if (activeGame === 'qui_suis_je') {
              if (activePlayers.length < 2) {
                setErrorMessage('Il faut au moins 2 joueurs actifs pour lancer Qui Suis-Je !');
                return;
              }
              clearHostTimer();
              setErrorMessage(null);
              const targetScore = Math.max(
                1,
                Math.min(20, Math.round(msg.options?.qsTargetScore ?? cfg.qsTargetScore))
              );
              const qsCatSelection =
                cfg.qsCategories && cfg.qsCategories.length > 0
                  ? cfg.qsCategories
                  : cfg.qsCategory;
              const deck = shuffleQuiSuisJeDeck(new Set(), qsCatSelection);
              const assignments: Record<string, { character: string; category: string }> = {};
              const foundWordsByPlayer: Record<string, string[]> = {};
              for (const p of activePlayers) {
                const card = deck.pop() ?? {
                  name: 'Jean-Claude Van Damme',
                  category: 'Belgique',
                };
                assignments[p.id] = { character: card.name, category: card.category };
                foundWordsByPlayer[p.id] = [];
              }
              const turnOrder = activePlayers.map((p) => p.id);
              for (let i = turnOrder.length - 1; i > 0; i--) {
                const j = Math.floor(Math.random() * (i + 1));
                [turnOrder[i], turnOrder[j]] = [turnOrder[j], turnOrder[i]];
              }
              const qsSecrets: FirestoreQsSecrets = {
                assignments,
                foundWordsByPlayer,
                deck,
              };
              qsSecretsRef.current = qsSecrets;
              processedQsNonceRef.current = new Map();

              const qsSummaries = activePlayers.map((p) => ({
                id: p.id,
                name: p.name,
                avatar: p.avatar,
                score: 0,
                foundCount: 0,
              }));
              const qsState: QuiSuisJePublicState = {
                stage: 'PLAYING',
                roundNumber: 1,
                targetScore,
                maxRounds: cfg.qsMaxRounds,
                categoryGroup: cfg.qsCategory,
                turnTimerSec: cfg.qsTurnTimerSec,
                stageEndsAt:
                  cfg.qsTurnTimerSec > 0 ? Date.now() + cfg.qsTurnTimerSec * 1000 : null,
                allowSelfNextTurn: cfg.qsAllowSelfNextTurn,
                turnOrder,
                activePlayerId: turnOrder[0] ?? null,
                players: qsSummaries,
                foundHistory: [],
                lastEvent:
                  '🎭 Partie lancée ! Chacun voit les personnages des autres… sauf le sien.',
                winnerIds: [],
              };
              const partyState: PartyPublicState = {
                game: 'qui_suis_je',
                quiSuisJe: qsState,
              };

              await syncQsSecretsDoc(code, user.uid, qsSecrets);

              const resetPlayers = players.map((p) => {
                const qsVisibleOthers = p.spectator
                  ? []
                  : buildQsVisibleOthersForPlayer(
                      p.id,
                      qsSummaries,
                      qsSecrets
                    );
                return {
                  ...p,
                  score: 0,
                  ready: false,
                  qsVisibleOthers,
                  qsFoundWords: [],
                  qsActionType: null,
                  qsActionNonce: 0,
                };
              });

              const standings = buildPublicStandings(
                resetPlayers,
                room.settings,
                'PARTY_ACTIVE',
                partyState
              );
              lastStandingsJsonRef.current = JSON.stringify(standings);

              await commitPartyStartWithSequentialFallback({
                code,
                playerOps: resetPlayers.map((p) => ({
                  id: p.id,
                  patch: {
                    score: 0,
                    ready: false,
                    spectator: Boolean(p.spectator),
                    partyAction: null,
                    partySecret: {
                      qsVisibleOthers: p.qsVisibleOthers,
                      qsFoundWords: [],
                    },
                  },
                })),
                roomPatch: {
                  activeGame: 'qui_suis_je',
                  phase: 'PARTY_ACTIVE',
                  podiumQuestions: null,
                  partyState: stripUndefinedDeep(partyState),
                  standings,
                },
              });
              hostPlayersRef.current = resetPlayers;
              roomDocRef.current = {
                ...room,
                activeGame: 'qui_suis_je',
                phase: 'PARTY_ACTIVE',
                partyState,
                standings,
              };
              return;
            }

            // --- START L'IMPOSTEUR ---
            if (activeGame === 'imposteur') {
              if (activePlayers.length < 3) {
                setErrorMessage('Il faut au moins 3 joueurs actifs pour lancer L’Imposteur !');
                return;
              }
              setErrorMessage(null);
              if (!impSecretsRef.current) {
                await ensureHostSecretsLoaded(code);
              }
              const prevUsed = impSecretsRef.current?.usedVillageWords ?? [];
              await initImposteurRoundFs(code, user.uid, players, room.settings, 1, prevUsed, true);
              return;
            }

            // --- START TIME BOMB ---
            if (activeGame === 'time_bomb') {
              if (activePlayers.length < 3) {
                setErrorMessage('Il faut au moins 3 joueurs actifs pour lancer Time Bomb !');
                return;
              }
              clearHostTimer();
              setErrorMessage(null);
              const tb = initTimeBomb(
                activePlayers.map((p) => ({ id: p.id, name: p.name, avatar: p.avatar })),
                cfg
              );
              const ng: FirestoreNewGameSecrets = { game: 'time_bomb', data: tb };
              newGameSecretsRef.current = ng;
              processedNgNonceRef.current = new Map();
              await syncNewGameSecretsDoc(code, user.uid, ng);
              const partyState: PartyPublicState = {
                game: 'time_bomb',
                timeBomb: tb.publicState,
              };
              const resetPlayers = players.map((p) => ({
                ...p,
                score: 0,
                ready: false,
                ngPrivate: projectNewGamePrivateForPlayer(ng, p.id),
              }));
              const standings = buildPublicStandings(
                resetPlayers,
                room.settings,
                'PARTY_ACTIVE',
                partyState
              );
              lastStandingsJsonRef.current = JSON.stringify(standings);
              await commitPartyStartWithSequentialFallback({
                code,
                playerOps: resetPlayers.map((p) => ({
                  id: p.id,
                  patch: {
                    score: 0,
                    ready: false,
                    spectator: Boolean(p.spectator),
                    partyAction: null,
                    partySecret: { ngPrivate: stripUndefinedDeep(p.ngPrivate) },
                  },
                })),
                roomPatch: {
                  activeGame: 'time_bomb',
                  phase: 'PARTY_ACTIVE',
                  podiumQuestions: null,
                  partyState: stripUndefinedDeep(partyState),
                  standings,
                },
              });
              hostPlayersRef.current = resetPlayers;
              roomDocRef.current = {
                ...room,
                activeGame: 'time_bomb',
                phase: 'PARTY_ACTIVE',
                partyState,
                standings,
              };
              scheduleNewGameStageTimerFs(code, user.uid);
              return;
            }

            // --- START GARTIC PHONE ---
            if (activeGame === 'gartic_phone') {
              if (activePlayers.length < 2) {
                setErrorMessage('Il faut au moins 2 joueurs actifs pour Gartic Barak !');
                return;
              }
              clearHostTimer();
              setErrorMessage(null);
              const gp = initGarticPhone(
                activePlayers.map((p) => ({ id: p.id, name: p.name, avatar: p.avatar })),
                cfg
              );
              const ng: FirestoreNewGameSecrets = { game: 'gartic_phone', data: gp };
              newGameSecretsRef.current = ng;
              processedNgNonceRef.current = new Map();
              await syncNewGameSecretsDoc(code, user.uid, ng);
              const partyState: PartyPublicState = {
                game: 'gartic_phone',
                garticPhone: gp.publicState,
              };
              const resetPlayers = players.map((p) => ({
                ...p,
                score: 0,
                ready: false,
                ngPrivate: p.spectator ? {} : projectNewGamePrivateForPlayer(ng, p.id),
              }));
              const standings = buildPublicStandings(
                resetPlayers,
                room.settings,
                'PARTY_ACTIVE',
                partyState
              );
              lastStandingsJsonRef.current = JSON.stringify(standings);
              await commitPartyStartWithSequentialFallback({
                code,
                playerOps: resetPlayers.map((p) => ({
                  id: p.id,
                  patch: {
                    score: 0,
                    ready: false,
                    spectator: Boolean(p.spectator),
                    partyAction: null,
                    partySecret: { ngPrivate: stripUndefinedDeep(p.ngPrivate) },
                  },
                })),
                roomPatch: {
                  activeGame: 'gartic_phone',
                  phase: 'PARTY_ACTIVE',
                  podiumQuestions: null,
                  partyState: stripUndefinedDeep(partyState),
                  standings,
                },
              });
              hostPlayersRef.current = resetPlayers;
              roomDocRef.current = {
                ...room,
                activeGame: 'gartic_phone',
                phase: 'PARTY_ACTIVE',
                partyState,
                standings,
              };
              scheduleNewGameStageTimerFs(code, user.uid);
              return;
            }

            // --- START FAKE ARTIST ---
            if (activeGame === 'fake_artist') {
              if (activePlayers.length < 3) {
                setErrorMessage('Il faut au moins 3 joueurs actifs pour le Faux Artiste !');
                return;
              }
              clearHostTimer();
              setErrorMessage(null);
              const fa = initFakeArtist(
                activePlayers.map((p) => ({ id: p.id, name: p.name, avatar: p.avatar })),
                cfg
              );
              const ng: FirestoreNewGameSecrets = { game: 'fake_artist', data: fa };
              newGameSecretsRef.current = ng;
              processedNgNonceRef.current = new Map();
              await syncNewGameSecretsDoc(code, user.uid, ng);
              const partyState: PartyPublicState = {
                game: 'fake_artist',
                fakeArtist: fa.publicState,
              };
              const resetPlayers = players.map((p) => ({
                ...p,
                score: 0,
                ready: false,
                ngPrivate: p.spectator ? {} : projectNewGamePrivateForPlayer(ng, p.id),
              }));
              const standings = buildPublicStandings(
                resetPlayers,
                room.settings,
                'PARTY_ACTIVE',
                partyState
              );
              lastStandingsJsonRef.current = JSON.stringify(standings);
              await commitPartyStartWithSequentialFallback({
                code,
                playerOps: resetPlayers.map((p) => ({
                  id: p.id,
                  patch: {
                    score: 0,
                    ready: false,
                    spectator: Boolean(p.spectator),
                    partyAction: null,
                    partySecret: { ngPrivate: stripUndefinedDeep(p.ngPrivate) },
                  },
                })),
                roomPatch: {
                  activeGame: 'fake_artist',
                  phase: 'PARTY_ACTIVE',
                  podiumQuestions: null,
                  partyState: stripUndefinedDeep(partyState),
                  standings,
                },
              });
              hostPlayersRef.current = resetPlayers;
              roomDocRef.current = {
                ...room,
                activeGame: 'fake_artist',
                phase: 'PARTY_ACTIVE',
                partyState,
                standings,
              };
              return;
            }

            // --- START JACKBOX ---
            if (activeGame === 'jackbox') {
              if (activePlayers.length < 2) {
                setErrorMessage('Il faut au moins 2 joueurs actifs pour les duels BarakBox !');
                return;
              }
              clearHostTimer();
              setErrorMessage(null);
              const jb = initJackbox(
                activePlayers.map((p) => ({ id: p.id, name: p.name, avatar: p.avatar })),
                cfg
              );
              const ng: FirestoreNewGameSecrets = { game: 'jackbox', data: jb };
              newGameSecretsRef.current = ng;
              processedNgNonceRef.current = new Map();
              await syncNewGameSecretsDoc(code, user.uid, ng);
              const partyState: PartyPublicState = {
                game: 'jackbox',
                jackbox: jb.publicState,
              };
              const resetPlayers = players.map((p) => ({
                ...p,
                score: 0,
                ready: false,
                ngPrivate: p.spectator ? {} : projectNewGamePrivateForPlayer(ng, p.id),
              }));
              const standings = buildPublicStandings(
                resetPlayers,
                room.settings,
                'PARTY_ACTIVE',
                partyState
              );
              lastStandingsJsonRef.current = JSON.stringify(standings);
              await commitPartyStartWithSequentialFallback({
                code,
                playerOps: resetPlayers.map((p) => ({
                  id: p.id,
                  patch: {
                    score: 0,
                    ready: false,
                    spectator: Boolean(p.spectator),
                    partyAction: null,
                    partySecret: { ngPrivate: stripUndefinedDeep(p.ngPrivate) },
                  },
                })),
                roomPatch: {
                  activeGame: 'jackbox',
                  phase: 'PARTY_ACTIVE',
                  podiumQuestions: null,
                  partyState: stripUndefinedDeep(partyState),
                  standings,
                },
              });
              hostPlayersRef.current = resetPlayers;
              roomDocRef.current = {
                ...room,
                activeGame: 'jackbox',
                phase: 'PARTY_ACTIVE',
                partyState,
                standings,
              };
              scheduleNewGameStageTimerFs(code, user.uid);
              return;
            }

            // --- START BLOOKET ---
            if (activeGame === 'blooket') {
              if (activePlayers.length < 2) {
                setErrorMessage('Il faut au moins 2 joueurs actifs pour la course Blooket !');
                return;
              }
              clearHostTimer();
              setErrorMessage(null);
              const pool = selectQuestionsForGame(
                room.settings.categories.length > 0
                  ? room.settings.categories
                  : CATEGORIES_META.map((c) => c.id),
                50,
                room.customQuestions,
                recentHistoryRef.current,
                room.settings.difficulty
              );
              const effectivePool =
                pool.length > 0
                  ? pool
                  : selectQuestionsForGame(
                      CATEGORIES_META.map((c) => c.id),
                      40,
                      room.customQuestions,
                      [],
                      'mix'
                    );
              const bk = initBlooket(
                activePlayers.map((p) => ({ id: p.id, name: p.name, avatar: p.avatar })),
                effectivePool,
                cfg.bkDurationSec ?? 180
              );
              const ng: FirestoreNewGameSecrets = { game: 'blooket', data: bk };
              newGameSecretsRef.current = ng;
              processedNgNonceRef.current = new Map();
              await syncNewGameSecretsDoc(code, user.uid, ng);
              const partyState: PartyPublicState = {
                game: 'blooket',
                blooket: bk.publicState,
              };
              const resetPlayers = players.map((p) => ({
                ...p,
                score: p.spectator ? 0 : 100,
                ready: false,
                ngPrivate: p.spectator ? {} : projectNewGamePrivateForPlayer(ng, p.id),
              }));
              const standings = buildPublicStandings(
                resetPlayers,
                room.settings,
                'PARTY_ACTIVE',
                partyState
              );
              lastStandingsJsonRef.current = JSON.stringify(standings);
              await commitPartyStartWithSequentialFallback({
                code,
                playerOps: resetPlayers.map((p) => ({
                  id: p.id,
                  patch: {
                    score: p.score,
                    ready: false,
                    spectator: Boolean(p.spectator),
                    partyAction: null,
                    partySecret: { ngPrivate: stripUndefinedDeep(p.ngPrivate) },
                  },
                })),
                roomPatch: {
                  activeGame: 'blooket',
                  phase: 'PARTY_ACTIVE',
                  podiumQuestions: null,
                  partyState: stripUndefinedDeep(partyState),
                  standings,
                },
              });
              hostPlayersRef.current = resetPlayers;
              roomDocRef.current = {
                ...room,
                activeGame: 'blooket',
                phase: 'PARTY_ACTIVE',
                partyState,
                standings,
              };
              scheduleNewGameStageTimerFs(code, user.uid);
              return;
            }

            // --- START QUIZ ---
            if (room.settings.readyMode !== 'off') {
              const connectedPlayers = activePlayers.filter((p) => p.connected);
              if (connectedPlayers.length === 0 || !connectedPlayers.every((p) => p.ready)) {
                setErrorMessage(
                  'Tous les joueurs actifs autour de la table doivent appuyer sur « Prêt » avant de lancer !'
                );
                return;
              }
            }

            setErrorMessage(null);
            questionExtraMsRef.current = 0;
            const isTestDemo3 = Boolean(msg.options?.testDemo3);
            const picked = isTestDemo3
              ? selectTestDemoQuestions(
                  room.settings.categories,
                  room.customQuestions,
                  recentHistoryRef.current,
                  room.settings.difficulty
                )
              : selectQuestionsForGame(
                  room.settings.categories,
                  room.settings.questionCount,
                  room.customQuestions,
                  recentHistoryRef.current,
                  room.settings.difficulty
                );
            if (picked.length === 0) {
              setErrorMessage('Sélectionne au moins une catégorie de questions !');
              return;
            }

            for (const q of picked) {
              if (q.category === 'custom') continue;
              usedQuestionIdsRef.current.add(q.id);
              const idx = recentHistoryRef.current.indexOf(q.id);
              if (idx !== -1) recentHistoryRef.current.splice(idx, 1);
              recentHistoryRef.current.push(q.id);
              if (recentHistoryRef.current.length > 3000) recentHistoryRef.current.shift();
            }

            const sanitizedQuestions = picked.map(sanitizeQuestionForFirestore);
            const schedule = isTestDemo3
              ? TEST_DEMO_SPECIAL_SCHEDULE.slice(0, sanitizedQuestions.length)
              : buildSpecialRoundSchedule(
                  sanitizedQuestions.length,
                  room.settings
                );
            const subSet = new Set<number>(
              schedule
                .map((mode, idx) => (mode === 'subsidiary' ? idx : -1))
                .filter((idx) => idx >= 0)
            );
            gameQuestionsRef.current = sanitizedQuestions;
            specialScheduleRef.current = schedule;
            subsidiaryIndicesRef.current = subSet;

            const secretRef = doc(db, 'rooms', code, 'hostSecrets', 'state');
            const secretPath = `rooms/${code}/hostSecrets/state`;
            try {
              const existingSecret = await getDoc(secretRef);
              if (existingSecret.exists()) {
                await updateDoc(secretRef, {
                  gameQuestions: sanitizedQuestions,
                  subsidiaryIndices: Array.from(subSet),
                  specialSchedule: schedule,
                  lgSecrets: null,
                  qsSecrets: null,
                  impSecrets: null,
                  newGameSecrets: null,
                  updatedAt: serverTimestamp(),
                });
              } else {
                await setDoc(secretRef, {
                  roomCode: code,
                  hostUid: user.uid,
                  gameQuestions: sanitizedQuestions,
                  subsidiaryIndices: Array.from(subSet),
                  specialSchedule: schedule,
                  lgSecrets: null,
                  qsSecrets: null,
                  impSecrets: null,
                  newGameSecrets: null,
                  updatedAt: serverTimestamp(),
                });
              }
            } catch (err) {
              handleFirestoreError(err, OperationType.WRITE, secretPath);
            }

            // Reset player match fields before Question 0 intro
            const resetBatch = writeBatch(db);
            const resetPlayers: FirestorePlayerRecord[] = players.map((p) => ({
              ...p,
              score: 0,
              streak: 0,
              lastPointsEarned: 0,
              lastAnswerCorrect: null,
              lastAnswerIndex: null,
              answeredCurrent: false,
              answerAtMs: null,
              betDouble: false,
              betLocked: false,
              eliminated: Boolean(p.spectator),
              eliminatedAtQuestion: p.spectator ? 0 : null,
              passedSubsidiary: false,
              joker5050Remaining: room.settings.jokersEnabled && !p.spectator ? 1 : 0,
              jokerShieldRemaining: room.settings.jokersEnabled && !p.spectator ? 1 : 0,
              activeShieldCurrent: false,
              eliminatedOptionsCurrent: [],
              joker5050RequestedQuestion: null,
              jokerShieldRequestedQuestion: null,
              answerHistory: [],
            }));

            for (const p of resetPlayers) {
              resetBatch.update(doc(db, 'rooms', code, 'players', p.id), {
                score: 0,
                streak: 0,
                lastPointsEarned: 0,
                lastAnswerCorrect: null,
                lastAnswerIndex: null,
                answeredCurrent: false,
                answerAtMs: null,
                betDouble: false,
                betLocked: false,
                eliminated: p.eliminated,
                eliminatedAtQuestion: p.eliminatedAtQuestion,
                passedSubsidiary: false,
                joker5050Remaining: p.joker5050Remaining,
                jokerShieldRemaining: p.jokerShieldRemaining,
                activeShieldCurrent: false,
                eliminatedOptionsCurrent: [],
                joker5050RequestedQuestion: null,
                jokerShieldRequestedQuestion: null,
                spectator: Boolean(p.spectator),
                answerHistory: [],
                updatedAt: serverTimestamp(),
              });
            }
            try {
              await resetBatch.commit();
            } catch (err) {
              handleFirestoreError(err, OperationType.WRITE, `rooms/${code}/players`);
            }

              await startQuestionIntro(
                code,
                0,
                room.settings,
                sanitizedQuestions,
                schedule,
                resetPlayers
              );
            });
            return;
          }

          case 'next_phase': {
            await advancePhase();
            return;
          }

          case 'add_question_time': {
            if (room.phase !== 'QUESTION_ACTIVE' || room.settings.timePerQuestion <= 0) return;
            const extraSec = Math.max(10, Math.min(120, Math.round(msg.seconds || 60)));
            const extraMs = extraSec * 1000;
            const now = Date.now();
            const currentEnd = room.phaseEndsAt ?? now;
            const nextEnd = Math.max(now, currentEnd) + extraMs;
            questionExtraMsRef.current += extraMs;
            const nextDurationMs = Math.min(
              600000,
              room.settings.timePerQuestion * 1000 + questionExtraMsRef.current
            );

            clearHostTimer();
            phaseTimerRef.current = window.setTimeout(() => {
              void revealQuestionRef.current().catch((err) => {
                console.error('revealQuestion timer error:', err);
                setErrorMessage(formatFirestoreActionError(err));
              });
            }, Math.max(200, nextEnd - now));

            await updateRoomFields(code, {
              phase: room.phase,
              currentQuestionIndex: room.currentQuestionIndex,
              totalQuestions: room.totalQuestions,
              specialRound: room.specialRound ?? 'normal',
              isDoublePoints: room.isDoublePoints,
              isSubsidiary: room.isSubsidiary,
              currentQuestion: room.currentQuestion,
              questionStartedAt: room.questionStartedAt,
              questionDurationMs: nextDurationMs,
              phaseEndsAt: nextEnd,
              autoAdvancePaused: room.autoAdvancePaused,
              revealStats: room.revealStats,
              podiumQuestions: null,
              standings: room.standings,
            });
            return;
          }

          case 'toggle_auto_pause': {
            if (room.phase !== 'QUESTION_REVEAL') return;
            const nextPaused = !room.autoAdvancePaused;
            const nextEndsAt = scheduleRevealAdvance(code, room.settings, nextPaused);
            await updateRoomFields(code, {
              phase: room.phase,
              currentQuestionIndex: room.currentQuestionIndex,
              totalQuestions: room.totalQuestions,
              specialRound: room.specialRound ?? 'normal',
              isDoublePoints: room.isDoublePoints,
              isSubsidiary: room.isSubsidiary,
              currentQuestion: room.currentQuestion,
              questionStartedAt: room.questionStartedAt,
              questionDurationMs: room.questionDurationMs,
              phaseEndsAt: nextEndsAt,
              autoAdvancePaused: nextPaused,
              revealStats: room.revealStats,
              podiumQuestions: null,
              standings: room.standings,
            });
            return;
          }

          case 'restart_game': {
            await enqueueHostPartyWork(async () => {
              const curRoom = roomDocRef.current;
              if (!curRoom) return;
              hostSessionGenerationRef.current += 1;
              clearHostTimer();
              gameQuestionsRef.current = [];
              specialScheduleRef.current = [];
              subsidiaryIndicesRef.current = new Set();
              questionExtraMsRef.current = 0;
              moutonAnswersRef.current = new Map();
              moutonBlackSheepIdRef.current = null;
              cnColorsRef.current = [];
              lgSecretsRef.current = null;
              qsSecretsRef.current = null;
              impSecretsRef.current = null;
              newGameSecretsRef.current = null;
              resetAllPartyNonces();

              sessionBonusAwardedRef.current = false;
              const batch = writeBatch(db);
              const resetPlayers: FirestorePlayerRecord[] = hostPlayersRef.current.map((p) => ({
                ...p,
                ready: false,
                score: 0,
                spectator: false,
                streak: 0,
                lastPointsEarned: 0,
                lastAnswerCorrect: null,
                lastAnswerIndex: null,
                answeredCurrent: false,
                answerAtMs: null,
                betDouble: false,
                betLocked: false,
                eliminated: false,
                eliminatedAtQuestion: null,
                passedSubsidiary: false,
                joker5050Remaining: 0,
                jokerShieldRemaining: 0,
                activeShieldCurrent: false,
                eliminatedOptionsCurrent: [],
                joker5050RequestedQuestion: null,
                jokerShieldRequestedQuestion: null,
                answerHistory: [],
              }));

              for (const p of resetPlayers) {
                batch.update(doc(db, 'rooms', code, 'players', p.id), {
                  ready: false,
                  score: 0,
                  spectator: false,
                  streak: 0,
                  lastPointsEarned: 0,
                  lastAnswerCorrect: null,
                  lastAnswerIndex: null,
                  answeredCurrent: false,
                  answerAtMs: null,
                  betDouble: false,
                  betLocked: false,
                  eliminated: false,
                  eliminatedAtQuestion: null,
                  passedSubsidiary: false,
                  joker5050Remaining: 0,
                  jokerShieldRemaining: 0,
                  activeShieldCurrent: false,
                  eliminatedOptionsCurrent: [],
                  joker5050RequestedQuestion: null,
                  jokerShieldRequestedQuestion: null,
                  answerHistory: [],
                  partyAction: null,
                  partySecret: null,
                  updatedAt: serverTimestamp(),
                });
              }

              const standings = buildPublicStandings(resetPlayers, curRoom.settings, 'LOBBY');
              lastStandingsJsonRef.current = JSON.stringify(standings);
              batch.update(doc(db, 'rooms', code), {
                phase: 'LOBBY',
                partyState: null,
                currentQuestionIndex: -1,
                totalQuestions: 0,
                specialRound: 'normal',
                isDoublePoints: false,
                isSubsidiary: false,
                currentQuestion: null,
                questionStartedAt: null,
                questionDurationMs:
                  curRoom.settings.timePerQuestion > 0
                    ? curRoom.settings.timePerQuestion * 1000
                    : 0,
                phaseEndsAt: null,
                autoAdvancePaused: false,
                revealStats: null,
                podiumQuestions: null,
                standings,
                hostNow: Date.now(),
                updatedAt: serverTimestamp(),
              });

              const sRef = doc(db, 'rooms', code, 'hostSecrets', 'state');
              const sSnap = await getDoc(sRef);
              if (sSnap.exists()) {
                batch.update(sRef, {
                  gameQuestions: [],
                  subsidiaryIndices: [],
                  specialSchedule: [],
                  lgSecrets: null,
                  qsSecrets: null,
                  impSecrets: null,
                  newGameSecrets: null,
                  updatedAt: serverTimestamp(),
                });
              }

              try {
                await batch.commit();
              } catch (err) {
                handleFirestoreError(err, OperationType.WRITE, `rooms/${code}`);
              }
              hostPlayersRef.current = resetPlayers;
              roomDocRef.current = {
                ...curRoom,
                phase: 'LOBBY',
                partyState: null,
                currentQuestionIndex: -1,
                totalQuestions: 0,
                specialRound: 'normal',
                isDoublePoints: false,
                isSubsidiary: false,
                currentQuestion: null,
                questionStartedAt: null,
                phaseEndsAt: null,
                autoAdvancePaused: false,
                revealStats: null,
                podiumQuestions: null,
                standings,
              };
            });
            return;
          }

          // --- MOUTON MOUTON, CODE NAME, LOUP-GAROU HOST CONTROLS (Serialized) ---
          case 'lg_ritual_advance': {
            if (room.partyState?.game !== 'loup_garou') return;
            await advanceLgRitualBeatHostFs(code, user.uid);
            return;
          }

          case 'mouton_open_grouping':
          case 'mouton_merge_groups':
          case 'mouton_split_entry':
          case 'mouton_finalize_round':
          case 'mouton_next_round':
          case 'codenames_assign_player':
          case 'codenames_balance_teams':
          case 'codenames_start_board':
          case 'codenames_give_clue':
          case 'codenames_guess':
          case 'codenames_end_turn':
          case 'lg_start_night':
          case 'lg_force_next_night':
          case 'lg_advance_dawn':
          case 'lg_resolve_day_vote':
          case 'lg_continue_after_vote':
          case 'lg_hunter_shoot':
          case 'qs_next_turn':
          case 'qs_set_turn':
          case 'qs_mark_found':
          case 'qs_reroll_character':
          case 'qs_finish_game':
          case 'imp_start_clues':
          case 'imp_submit_clue':
          case 'imp_open_vote':
          case 'imp_resolve_vote':
          case 'imp_continue_after_vote':
          case 'imp_mr_white_guess':
          case 'imp_next_match_round':
          case 'tb_deal_round':
          case 'tb_start_cuts':
          case 'tb_cut_card':
          case 'gp_advance_stage':
          case 'gp_reveal_nav':
          case 'fa_start_drawing':
          case 'fa_submit_stroke':
          case 'fa_resolve_vote':
          case 'fa_fake_guess':
          case 'jb_start_voting':
          case 'jb_next_step':
          case 'bk_finish_game': {
            await enqueueHostPartyWork(async () => {
              const room = roomDocRef.current;
              if (!room) return;
              switch (msg.type) {
          case 'mouton_open_grouping': {
            if (room.partyState?.game !== 'mouton') return;
            const m = room.partyState.mouton;
            if (m.stage !== 'WRITING') return;
            const entries: MoutonAnswerEntry[] = hostPlayersRef.current
              .filter((p) => moutonAnswersRef.current.has(p.id))
              .map((p) => ({
                playerId: p.id,
                playerName: p.name,
                playerAvatar: p.avatar,
                rawAnswer: moutonAnswersRef.current.get(p.id)!,
              }));
            const nextM: MoutonPublicState = {
              ...m,
              groups: autoGroupMoutonAnswers(entries),
              stage: 'GROUPING',
            };
            const nextParty: PartyPublicState = { game: 'mouton', mouton: nextM };
            await updateRoomFields(code, { partyState: nextParty });
            roomDocRef.current = { ...room, partyState: nextParty };
            return;
          }

          case 'mouton_merge_groups': {
            if (room.partyState?.game !== 'mouton') return;
            const m = room.partyState.mouton;
            if (m.stage !== 'GROUPING' || msg.sourceGroupId === msg.targetGroupId) return;
            const src = m.groups.find((g) => g.id === msg.sourceGroupId);
            const dst = m.groups.find((g) => g.id === msg.targetGroupId);
            if (!src || !dst) return;
            const mergedDst = {
              ...dst,
              entries: [...dst.entries, ...src.entries],
            };
            const nextGroups = m.groups
              .filter((g) => g.id !== msg.sourceGroupId)
              .map((g) => (g.id === msg.targetGroupId ? mergedDst : g))
              .sort((a, b) => b.entries.length - a.entries.length);
            const nextParty: PartyPublicState = {
              game: 'mouton',
              mouton: { ...m, groups: nextGroups },
            };
            await updateRoomFields(code, { partyState: nextParty });
            roomDocRef.current = { ...room, partyState: nextParty };
            return;
          }

          case 'mouton_split_entry': {
            if (room.partyState?.game !== 'mouton') return;
            const m = room.partyState.mouton;
            if (m.stage !== 'GROUPING') return;
            const grp = m.groups.find((g) => g.id === msg.groupId);
            if (!grp || grp.entries.length <= 1) return;
            const entry = grp.entries.find((e) => e.playerId === msg.playerId);
            if (!entry) return;
            const remaining = grp.entries.filter((e) => e.playerId !== msg.playerId);
            const updatedGrp = {
              ...grp,
              entries: remaining,
              label: remaining[0]?.rawAnswer ?? grp.label,
            };
            const nextGroups = [
              ...m.groups.map((g) => (g.id === msg.groupId ? updatedGrp : g)),
              {
                id: `grp-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 5)}`,
                label: entry.rawAnswer,
                entries: [entry],
                isMajority: false,
                isBlackSheep: false,
              },
            ].sort((a, b) => b.entries.length - a.entries.length);
            const nextParty: PartyPublicState = {
              game: 'mouton',
              mouton: { ...m, groups: nextGroups },
            };
            await updateRoomFields(code, { partyState: nextParty });
            roomDocRef.current = { ...room, partyState: nextParty };
            return;
          }

          case 'mouton_finalize_round': {
            if (room.partyState?.game !== 'mouton') return;
            const m = room.partyState.mouton;
            if (m.stage !== 'GROUPING') return;
            const cfg = normalizePartyConfig(room.settings.partyConfig);
            const { evaluatedGroups, roundWinnersIds, blackSheepPlayerId } =
              evaluateMoutonGroups(m.groups);
            const groupsOut = cfg.moutonBlackSheepEnabled
              ? evaluatedGroups
              : evaluatedGroups.map((g) => ({ ...g, isBlackSheep: false }));
            if (cfg.moutonBlackSheepEnabled) {
              if (blackSheepPlayerId) {
                moutonBlackSheepIdRef.current = blackSheepPlayerId;
              }
            } else {
              moutonBlackSheepIdRef.current = null;
            }
            const winnerSet = new Set(roundWinnersIds);
            const batch = writeBatch(db);
            const updatedPlayers = hostPlayersRef.current.map((p) => {
              let nextScore = p.score;
              if (winnerSet.has(p.id)) nextScore += 1;
              if (
                cfg.moutonBlackSheepEnabled &&
                blackSheepPlayerId === p.id &&
                cfg.moutonBlackSheepPenalty === -1
              ) {
                nextScore = Math.max(0, nextScore - 1);
              }
              if (nextScore === p.score) return p;
              batch.update(doc(db, 'rooms', code, 'players', p.id), {
                score: nextScore,
                updatedAt: serverTimestamp(),
              });
              return { ...p, score: nextScore };
            });

            const nextParty: PartyPublicState = {
              game: 'mouton',
              mouton: {
                ...m,
                groups: groupsOut,
                roundWinnersIds,
                blackSheepPlayerId: cfg.moutonBlackSheepEnabled
                  ? moutonBlackSheepIdRef.current
                  : null,
                stageEndsAt: null,
                stage: 'REVEAL',
              },
            };
            const standings = buildPublicStandings(
              updatedPlayers,
              room.settings,
              'PARTY_ACTIVE',
              nextParty
            );
            lastStandingsJsonRef.current = JSON.stringify(standings);
            batch.update(doc(db, 'rooms', code), {
              partyState: nextParty,
              standings,
              hostNow: Date.now(),
              updatedAt: serverTimestamp(),
            });
            try {
              await batch.commit();
            } catch (err) {
              handleFirestoreError(err, OperationType.WRITE, `rooms/${code}`);
            }
            hostPlayersRef.current = updatedPlayers;
            roomDocRef.current = { ...room, partyState: nextParty, standings };
            return;
          }

          case 'mouton_next_round': {
            if (room.partyState?.game !== 'mouton') return;
            const m = room.partyState.mouton;
            if (m.stage !== 'REVEAL') return;
            const cfg = normalizePartyConfig(room.settings.partyConfig);
            const blockedId = cfg.moutonBlackSheepEnabled
              ? moutonBlackSheepIdRef.current
              : null;

            const reachedTarget = hostPlayersRef.current.some(
              (p) => p.score >= m.targetScore && p.id !== blockedId
            );
            if (reachedTarget || m.roundIndex + 1 >= m.totalRounds) {
              const eligible = hostPlayersRef.current.filter((p) => p.id !== blockedId);
              const pool = eligible.length > 0 ? eligible : hostPlayersRef.current;
              const topScore = Math.max(0, ...pool.map((p) => p.score));
              const nextParty: PartyPublicState = {
                game: 'mouton',
                mouton: {
                  ...m,
                  winnerIds: pool
                    .filter((p) => p.score === topScore)
                    .map((p) => p.id),
                  stageEndsAt: null,
                  stage: 'PODIUM',
                },
              };
              await updateRoomFields(code, { partyState: nextParty });
              roomDocRef.current = { ...room, partyState: nextParty };
              return;
            }

            const nextRoundIdx = m.roundIndex + 1;
            const order = moutonPromptOrderRef.current;
            const promptIdx = order[nextRoundIdx % Math.max(1, order.length)] ?? 0;
            const nextPrompt = MOUTON_PROMPTS[promptIdx] ?? MOUTON_PROMPTS[0];
            moutonAnswersRef.current = new Map();

            const batch = writeBatch(db);
            const resetPlayers = hostPlayersRef.current.map((p) => {
              batch.update(doc(db, 'rooms', code, 'players', p.id), {
                'partyAction.moutonAnswer': null,
                updatedAt: serverTimestamp(),
              });
              return { ...p, moutonAnswer: null };
            });

            const nextParty: PartyPublicState = {
              game: 'mouton',
              mouton: {
                ...m,
                roundIndex: nextRoundIdx,
                prompt: nextPrompt.prompt,
                promptTheme: nextPrompt.theme,
                submittedPlayerIds: [],
                groups: [],
                roundWinnersIds: [],
                stageEndsAt:
                  cfg.moutonTimerSec > 0 ? Date.now() + cfg.moutonTimerSec * 1000 : null,
                stage: 'WRITING',
              },
            };
            batch.update(doc(db, 'rooms', code), {
              partyState: nextParty,
              hostNow: Date.now(),
              updatedAt: serverTimestamp(),
            });
            try {
              await batch.commit();
            } catch (err) {
              handleFirestoreError(err, OperationType.WRITE, `rooms/${code}`);
            }
            hostPlayersRef.current = resetPlayers;
            roomDocRef.current = { ...room, partyState: nextParty };
            return;
          }

          // --- CODE NAME HOST CONTROLS ---
          case 'codenames_assign_player': {
            if (room.activeGame !== 'codenames') return;
            const target = hostPlayersRef.current.find((p) => p.id === msg.playerId);
            if (!target) return;
            const nextTeam = msg.team ?? target.partyTeam ?? 'red';
            const updatedList = hostPlayersRef.current.map((p) => {
              if (p.id === msg.playerId) {
                return {
                  ...p,
                  partyTeam: nextTeam,
                  partyRole: msg.role ?? p.partyRole ?? 'agent',
                };
              }
              if (msg.role === 'spymaster' && p.partyTeam === nextTeam) {
                return { ...p, partyRole: 'agent' as const };
              }
              return p;
            });
            hostPlayersRef.current = updatedList;
            const standings = buildPublicStandings(
              updatedList,
              room.settings,
              room.phase,
              room.partyState
            );
            lastStandingsJsonRef.current = JSON.stringify(standings);
            const batch = writeBatch(db);
            for (const p of updatedList) {
              const prev = room.standings?.find((x) => x.id === p.id);
              if (
                p.id === msg.playerId ||
                p.partyTeam !== prev?.partyTeam ||
                p.partyRole !== prev?.partyRole
              ) {
                batch.update(doc(db, 'rooms', code, 'players', p.id), {
                  partyTeam: p.partyTeam ?? 'red',
                  partyRole: p.partyRole ?? 'agent',
                  updatedAt: serverTimestamp(),
                });
              }
            }
            const spymasterUids = updatedList
              .filter((p) => p.partyRole === 'spymaster')
              .map((p) => p.id);
            if (room.phase === 'PARTY_ACTIVE') {
              const keySnap = await getDoc(doc(db, 'rooms', code, 'codenamesKey', 'state'));
              if (keySnap.exists()) {
                batch.update(doc(db, 'rooms', code, 'codenamesKey', 'state'), {
                  spymasterUids,
                  updatedAt: serverTimestamp(),
                });
              }
            }
            batch.update(doc(db, 'rooms', code), {
              standings,
              hostNow: Date.now(),
              updatedAt: serverTimestamp(),
            });
            await batch.commit();
            roomDocRef.current = { ...room, standings };
            return;
          }

          case 'codenames_balance_teams': {
            if (room.activeGame !== 'codenames') return;
            const { list: balanced, changedIds } = balanceCodenamesPlayersList(
              hostPlayersRef.current,
              true
            );
            hostPlayersRef.current = balanced;
            const standings = buildPublicStandings(
              balanced,
              room.settings,
              room.phase,
              room.partyState
            );
            lastStandingsJsonRef.current = JSON.stringify(standings);
            const batch = writeBatch(db);
            for (const p of balanced) {
              if (changedIds.has(p.id)) {
                batch.update(doc(db, 'rooms', code, 'players', p.id), {
                  partyTeam: p.partyTeam ?? 'red',
                  partyRole: p.partyRole ?? 'agent',
                  updatedAt: serverTimestamp(),
                });
              }
            }
            const spymasterUids = balanced
              .filter((p) => p.partyRole === 'spymaster')
              .map((p) => p.id);
            if (room.phase === 'PARTY_ACTIVE') {
              const keySnap = await getDoc(doc(db, 'rooms', code, 'codenamesKey', 'state'));
              if (keySnap.exists()) {
                batch.update(doc(db, 'rooms', code, 'codenamesKey', 'state'), {
                  spymasterUids,
                  updatedAt: serverTimestamp(),
                });
              }
            }
            batch.update(doc(db, 'rooms', code), {
              standings,
              hostNow: Date.now(),
              updatedAt: serverTimestamp(),
            });
            await batch.commit();
            roomDocRef.current = { ...room, standings };
            return;
          }

          case 'codenames_start_board': {
            if (room.activeGame !== 'codenames') return;
            await startCodenamesBoardFs(
              code,
              user.uid,
              hostPlayersRef.current,
              room.settings
            );
            return;
          }

          case 'codenames_give_clue': {
            if (room.partyState?.game !== 'codenames') return;
            const cn = room.partyState.codenames;
            if (cn.stage !== 'CLUE') return;
            const cfg = normalizePartyConfig(room.settings.partyConfig);
            const word = String(msg.word || '').trim().toUpperCase().slice(0, 30);
            if (!word) return;
            const minCount = cfg.codenamesAllowZeroClue ? 0 : 1;
            const count = Math.max(minCount, Math.min(9, Math.round(Number(msg.count) || 0)));
            const nextCn: CodenamesPublicState = {
              ...cn,
              clueWord: word,
              clueCount: count,
              guessesUsedThisTurn: 0,
              maxGuessesThisTurn:
                count === 0 ? 9 : cfg.codenamesBonusGuess ? count + 1 : count,
              stage: 'GUESS',
              stageEndsAt:
                cfg.codenamesTurnTimerSec > 0
                  ? Date.now() + cfg.codenamesTurnTimerSec * 1000
                  : null,
              logs: [
                {
                  team: cn.turnTeam,
                  type: 'clue' as const,
                  text: `${cn.turnTeam === 'red' ? '🔴' : '🔵'} Indice : ${word} (${count})`,
                },
                ...cn.logs,
              ].slice(0, 20),
            };
            const nextParty: PartyPublicState = { game: 'codenames', codenames: nextCn };
            await updateRoomFields(code, { partyState: nextParty });
            roomDocRef.current = { ...room, partyState: nextParty };
            scheduleCodenamesTurnTimerFs(code, nextCn.stageEndsAt);
            return;
          }

          case 'codenames_guess': {
            if (room.partyState?.game !== 'codenames') return;
            if (cnColorsRef.current.length !== 25) {
              const keySnap = await getDoc(
                doc(db, 'rooms', code, 'codenamesKey', 'state')
              );
              if (keySnap.exists()) {
                cnColorsRef.current =
                  (keySnap.data() as { colors?: CodenamesCardColor[] }).colors ?? [];
              }
            }
            const cn: CodenamesPublicState = {
              ...room.partyState.codenames,
              cards: room.partyState.codenames.cards.map((c) => ({ ...c })),
              logs: [...room.partyState.codenames.logs],
            };
            if (cn.stage !== 'GUESS') return;
            const cfg = normalizePartyConfig(room.settings.partyConfig);
            const card = cn.cards[msg.cardIndex];
            const secretColor = cnColorsRef.current[msg.cardIndex];
            if (!card || card.revealed || !secretColor) return;

            card.revealed = true;
            card.revealedColor = secretColor;
            card.revealedByTeam = cn.turnTeam;
            if (secretColor === 'red') cn.redRemaining = Math.max(0, cn.redRemaining - 1);
            if (secretColor === 'blue') cn.blueRemaining = Math.max(0, cn.blueRemaining - 1);

            cn.logs = [
              {
                team: cn.turnTeam,
                type: 'guess' as const,
                text: `${cn.turnTeam === 'red' ? '🔴' : '🔵'} clique sur ${card.word} → ${
                  secretColor === 'assassin'
                    ? 'ASSASSIN 💀'
                    : secretColor === 'neutral'
                      ? 'Civil'
                      : secretColor === 'red'
                        ? 'Rouge'
                        : 'Bleu'
                }`,
              },
              ...cn.logs,
            ].slice(0, 20);

            if (secretColor === 'assassin') {
              if (cfg.codenamesAssassinMode === 'penalty_2') {
                const otherTeam: 'red' | 'blue' = cn.turnTeam === 'red' ? 'blue' : 'red';
                let gifted = 0;
                for (let idx = 0; idx < cn.cards.length && gifted < 2; idx++) {
                  if (!cn.cards[idx].revealed && cnColorsRef.current[idx] === otherTeam) {
                    cn.cards[idx].revealed = true;
                    cn.cards[idx].revealedColor = otherTeam;
                    cn.cards[idx].revealedByTeam = otherTeam;
                    if (otherTeam === 'red') cn.redRemaining = Math.max(0, cn.redRemaining - 1);
                    else cn.blueRemaining = Math.max(0, cn.blueRemaining - 1);
                    gifted += 1;
                  }
                }
                cn.logs = [
                  {
                    team: otherTeam,
                    type: 'pass' as const,
                    text: `💀 Piège Assassin ! +${gifted} dossier(s) révélé(s) pour ${
                      otherTeam === 'red' ? 'les Rouges' : 'les Bleus'
                    }.`,
                  },
                  ...cn.logs,
                ].slice(0, 20);
                if (cn.redRemaining === 0 || cn.blueRemaining === 0) {
                  cn.winnerTeam = cn.redRemaining === 0 ? 'red' : 'blue';
                  cn.winReason = `L’Assassin a offert les derniers dossiers aux ${
                    cn.winnerTeam === 'red' ? 'Rouges' : 'Bleus'
                  } !`;
                  cn.fullColorsOnPodium = [...cnColorsRef.current];
                  cn.stageEndsAt = null;
                  cn.stage = 'PODIUM';
                } else {
                  cn.turnTeam = otherTeam;
                  cn.clueWord = null;
                  cn.clueCount = null;
                  cn.guessesUsedThisTurn = 0;
                  cn.maxGuessesThisTurn = 1;
                  cn.stage = 'CLUE';
                  cn.stageEndsAt =
                    cfg.codenamesTurnTimerSec > 0
                      ? Date.now() + cfg.codenamesTurnTimerSec * 1000
                      : null;
                }
              } else {
                cn.winnerTeam = cn.turnTeam === 'red' ? 'blue' : 'red';
                cn.winReason = `L’équipe ${
                  cn.turnTeam === 'red' ? 'Rouge' : 'Bleue'
                } a retourné l’Assassin (${card.word}) !`;
                cn.fullColorsOnPodium = [...cnColorsRef.current];
                cn.stageEndsAt = null;
                cn.stage = 'PODIUM';
              }
            } else if (cn.redRemaining === 0 || cn.blueRemaining === 0) {
              cn.winnerTeam = cn.redRemaining === 0 ? 'red' : 'blue';
              cn.winReason = `Tous les agents ${
                cn.winnerTeam === 'red' ? 'Rouges' : 'Bleus'
              } ont été retrouvés !`;
              cn.fullColorsOnPodium = [...cnColorsRef.current];
              cn.stageEndsAt = null;
              cn.stage = 'PODIUM';
            } else if (secretColor === cn.turnTeam) {
              cn.guessesUsedThisTurn += 1;
              if (cn.guessesUsedThisTurn >= cn.maxGuessesThisTurn) {
                cn.turnTeam = cn.turnTeam === 'red' ? 'blue' : 'red';
                cn.clueWord = null;
                cn.clueCount = null;
                cn.guessesUsedThisTurn = 0;
                cn.maxGuessesThisTurn = 1;
                cn.stage = 'CLUE';
                cn.stageEndsAt =
                  cfg.codenamesTurnTimerSec > 0
                    ? Date.now() + cfg.codenamesTurnTimerSec * 1000
                    : null;
              }
            } else {
              cn.turnTeam = cn.turnTeam === 'red' ? 'blue' : 'red';
              cn.clueWord = null;
              cn.clueCount = null;
              cn.guessesUsedThisTurn = 0;
              cn.maxGuessesThisTurn = 1;
              cn.stage = 'CLUE';
              cn.stageEndsAt =
                cfg.codenamesTurnTimerSec > 0
                  ? Date.now() + cfg.codenamesTurnTimerSec * 1000
                  : null;
            }

            const nextParty: PartyPublicState = { game: 'codenames', codenames: cn };
            await updateRoomFields(code, { partyState: nextParty });
            roomDocRef.current = { ...room, partyState: nextParty };
            scheduleCodenamesTurnTimerFs(code, cn.stageEndsAt);
            return;
          }

          case 'codenames_end_turn': {
            if (room.partyState?.game !== 'codenames') return;
            const cn = room.partyState.codenames;
            if (cn.stage !== 'GUESS' && cn.stage !== 'CLUE') return;
            const cfg = normalizePartyConfig(room.settings.partyConfig);
            const nextCn: CodenamesPublicState = {
              ...cn,
              logs: [
                {
                  team: cn.turnTeam,
                  type: 'pass' as const,
                  text: `${cn.turnTeam === 'red' ? '🔴 Rouge' : '🔵 Bleu'} termine son tour.`,
                },
                ...cn.logs,
              ].slice(0, 20),
              turnTeam: cn.turnTeam === 'red' ? 'blue' : 'red',
              clueWord: null,
              clueCount: null,
              guessesUsedThisTurn: 0,
              maxGuessesThisTurn: 1,
              stage: 'CLUE',
              stageEndsAt:
                cfg.codenamesTurnTimerSec > 0
                  ? Date.now() + cfg.codenamesTurnTimerSec * 1000
                  : null,
            };
            const nextParty: PartyPublicState = { game: 'codenames', codenames: nextCn };
            await updateRoomFields(code, { partyState: nextParty });
            roomDocRef.current = { ...room, partyState: nextParty };
            scheduleCodenamesTurnTimerFs(code, nextCn.stageEndsAt);
            return;
          }

          // --- LOUP-GAROU HOST CONTROLS ---
          case 'lg_start_night': {
            if (room.partyState?.game !== 'loup_garou') return;
            await ensureHostSecretsLoaded(code);
            if (!lgSecretsRef.current) return;
            const lg: LoupGarouPublicState = {
              ...room.partyState.loupGarou,
              players: room.partyState.loupGarou.players.map((p) => ({ ...p })),
              dawnEvents: [...room.partyState.loupGarou.dawnEvents],
            };
            if (lg.stage !== 'ROLE_REVEAL' && lg.stage !== 'DAWN') return;
            const cfg = normalizePartyConfig(room.settings.partyConfig);
            const secrets = lgSecretsRef.current;
            const { petiteFillePatch } = lgBeginNightFs(
              lg,
              secrets,
              cfg,
              lg.stage !== 'ROLE_REVEAL'
            );
            lgSecretsRef.current = secrets;
            await syncLgSecretsDoc(code, user.uid, secrets);

            const enteredStage = lg.stage as LoupGarouStage;
            const initialWolfConcertation =
              enteredStage === 'NIGHT_LOUPS' || enteredStage === 'NIGHT_WOLFY'
                ? lgBuildWolfConcertationFs(lg, secrets)
                : null;
            const salvHint =
              enteredStage === 'NIGHT_SALVATEUR' && (!lg.ritual || lg.ritual.beat === 'ROLE_ACTIVE')
                ? lgBuildSalvateurHintFs(lg, secrets)
                : null;
            const pBatch = writeBatch(db);
            for (const p of lg.players) {
              const isWolf = secrets.roles[p.id] === 'loup';
              const nextPeek =
                petiteFillePatch && petiteFillePatch.playerId === p.id
                  ? petiteFillePatch.clue
                  : salvHint && salvHint.playerId === p.id
                    ? salvHint.hint
                    : null;
              pBatch.update(
                doc(db, 'rooms', code, 'players', p.id),
                packPlayerPatch({
                  lgWolfProposals:
                    initialWolfConcertation && isWolf ? initialWolfConcertation.proposals : [],
                  lgWolfConsensus:
                    initialWolfConcertation && isWolf ? initialWolfConcertation.consensus : null,
                  lgWolfDraftTargetId: null,
                  lgWolfSignal: null,
                  lgWolfDraftNote: null,
                  lgMyDayVoteTargetId: null,
                  lgWitchVictimName: null,
                  lgWitchVictimIsSelf: false,
                  lgPeekInfo: nextPeek,
                  updatedAt: serverTimestamp(),
                })
              );
            }
            await pBatch.commit();

            const nextParty: PartyPublicState = { game: 'loup_garou', loupGarou: lg };
            const standings = buildPublicStandings(
              hostPlayersRef.current,
              room.settings,
              'PARTY_ACTIVE',
              nextParty
            );
            lastStandingsJsonRef.current = JSON.stringify(standings);
            await updateRoomFields(code, { partyState: nextParty, standings });
            roomDocRef.current = { ...room, partyState: nextParty, standings };
            if ((lg.stage as LoupGarouStage) === 'NIGHT_WOLFY') {
              scheduleLgWolfyTimerFs(code, user.uid, lg.stageEndsAt);
            } else {
              scheduleLgRitualTimerFs(code, user.uid, lg.ritual);
            }
            return;
          }

          case 'lg_force_next_night': {
            if (room.partyState?.game !== 'loup_garou') return;
            await ensureHostSecretsLoaded(code);
            if (!lgSecretsRef.current) return;
            const lg: LoupGarouPublicState = {
              ...room.partyState.loupGarou,
              players: room.partyState.loupGarou.players.map((p) => ({ ...p })),
              dawnEvents: [...room.partyState.loupGarou.dawnEvents],
            };
            if (lg.stage === 'NIGHT_WOLFY') {
              const cfg = normalizePartyConfig(room.settings.partyConfig);
              const secrets = lgSecretsRef.current;
              lgForceDefaultForRoleTimeoutFs(lg, secrets);
              lgResolveNightToDawnFs(lg, secrets, cfg, false);

              const pBatch = writeBatch(db);
              let pBatchDirty = false;
              if (secrets.lovers) {
                const [id1, id2] = secrets.lovers;
                const n1 = lg.players.find((x) => x.id === id1)?.name.slice(0, 30) ?? '';
                const n2 = lg.players.find((x) => x.id === id2)?.name.slice(0, 30) ?? '';
                pBatch.update(
                  doc(db, 'rooms', code, 'players', id1),
                  packPlayerPatch({ lgLoverName: n2, updatedAt: serverTimestamp() })
                );
                pBatch.update(
                  doc(db, 'rooms', code, 'players', id2),
                  packPlayerPatch({ lgLoverName: n1, updatedAt: serverTimestamp() })
                );
                pBatchDirty = true;
              }
              for (const p of lg.players) {
                if (secrets.roles[p.id] === 'loup') {
                  pBatch.update(
                    doc(db, 'rooms', code, 'players', p.id),
                    packPlayerPatch({
                      lgWolfProposals: [],
                      lgWolfConsensus: null,
                      lgWolfDraftTargetId: null,
                      lgWolfSignal: null,
                      lgWolfDraftNote: null,
                      updatedAt: serverTimestamp(),
                    })
                  );
                  pBatchDirty = true;
                }
              }
              if (pBatchDirty) await pBatch.commit();

              lgSecretsRef.current = secrets;
              await syncLgSecretsDoc(code, user.uid, secrets);
              if (lgRitualTimerRef.current !== null) {
                window.clearTimeout(lgRitualTimerRef.current);
                lgRitualTimerRef.current = null;
              }
              const nextParty: PartyPublicState = { game: 'loup_garou', loupGarou: lg };
              const standings = buildPublicStandings(
                hostPlayersRef.current,
                room.settings,
                'PARTY_ACTIVE',
                nextParty
              );
              lastStandingsJsonRef.current = JSON.stringify(standings);
              await updateRoomFields(code, { partyState: nextParty, standings });
              roomDocRef.current = { ...room, partyState: nextParty, standings };
              return;
            }
            if (
              lg.stage !== 'NIGHT_CUPIDON' &&
              lg.stage !== 'NIGHT_SALVATEUR' &&
              lg.stage !== 'NIGHT_VOYANTE' &&
              lg.stage !== 'NIGHT_LOUPS' &&
              lg.stage !== 'NIGHT_SORCIERE' &&
              lg.stage !== 'NIGHT_CORBEAU'
            ) {
              return;
            }
            const cfg = normalizePartyConfig(room.settings.partyConfig);
            const prevStage = lg.stage;
            const secrets = lgSecretsRef.current;

            if (lg.ritual && lg.ritual.beat !== 'ROLE_ACTIVE') {
              await runAdvanceLgRitualBeatHostFs(code, user.uid);
              return;
            }

            const forcedCupidon = lg.stage === 'NIGHT_CUPIDON' && !secrets.lovers;
            lgForceDefaultForRoleTimeoutFs(lg, secrets);
            const { petiteFillePatch } = lgTransitionAfterRoleCompleteFs(lg, secrets, cfg);

            const pBatch = writeBatch(db);
            let pBatchDirty = false;
            if (forcedCupidon && secrets.lovers) {
              const [id1, id2] = secrets.lovers;
              const n1 = lg.players.find((x) => x.id === id1)?.name.slice(0, 30) ?? '';
              const n2 = lg.players.find((x) => x.id === id2)?.name.slice(0, 30) ?? '';
              pBatch.update(
                doc(db, 'rooms', code, 'players', id1),
                packPlayerPatch({ lgLoverName: n2, updatedAt: serverTimestamp() })
              );
              pBatch.update(
                doc(db, 'rooms', code, 'players', id2),
                packPlayerPatch({ lgLoverName: n1, updatedAt: serverTimestamp() })
              );
              pBatchDirty = true;
            }

            if (lg.stage === 'NIGHT_LOUPS' && prevStage !== 'NIGHT_LOUPS') {
              const concertation = lgBuildWolfConcertationFs(lg, secrets);
              for (const p of lg.players) {
                if (secrets.roles[p.id] === 'loup') {
                  pBatch.update(
                    doc(db, 'rooms', code, 'players', p.id),
                    packPlayerPatch({
                      lgWolfProposals: concertation.proposals,
                      lgWolfConsensus: concertation.consensus,
                      updatedAt: serverTimestamp(),
                    })
                  );
                  pBatchDirty = true;
                }
              }
            } else if (prevStage === 'NIGHT_LOUPS' && lg.stage !== 'NIGHT_LOUPS') {
              for (const p of lg.players) {
                if (secrets.roles[p.id] === 'loup') {
                  pBatch.update(
                    doc(db, 'rooms', code, 'players', p.id),
                    packPlayerPatch({
                      lgWolfProposals: [],
                      lgWolfConsensus: null,
                      lgWolfDraftTargetId: null,
                      lgWolfSignal: null,
                      lgWolfDraftNote: null,
                      updatedAt: serverTimestamp(),
                    })
                  );
                  pBatchDirty = true;
                }
              }
            }

            if (petiteFillePatch) {
              pBatch.update(
                doc(db, 'rooms', code, 'players', petiteFillePatch.playerId),
                packPlayerPatch({
                  lgPeekInfo: petiteFillePatch.clue,
                  updatedAt: serverTimestamp(),
                })
              );
              pBatchDirty = true;
            }

            if (
              lg.stage === 'NIGHT_SALVATEUR' &&
              (!lg.ritual || lg.ritual.beat === 'ROLE_ACTIVE')
            ) {
              const salvHint = lgBuildSalvateurHintFs(lg, secrets);
              if (salvHint) {
                pBatch.update(
                  doc(db, 'rooms', code, 'players', salvHint.playerId),
                  packPlayerPatch({
                    lgPeekInfo: salvHint.hint,
                    updatedAt: serverTimestamp(),
                  })
                );
                pBatchDirty = true;
              }
            } else if (prevStage === 'NIGHT_SALVATEUR' && lg.stage !== 'NIGHT_SALVATEUR') {
              const salvId = Object.entries(secrets.roles).find(
                ([, r]) => r === 'salvateur'
              )?.[0];
              if (salvId) {
                pBatch.update(
                  doc(db, 'rooms', code, 'players', salvId),
                  packPlayerPatch({
                    lgPeekInfo: null,
                    updatedAt: serverTimestamp(),
                  })
                );
                pBatchDirty = true;
              }
            }

            const witchEntry = Object.entries(secrets.roles).find(
              ([, r]) => r === 'sorciere'
            );
            if (witchEntry) {
              const witchId = witchEntry[0];
              if (
                lg.stage === 'NIGHT_SORCIERE' &&
                (!lg.ritual || lg.ritual.beat === 'ROLE_ACTIVE')
              ) {
                const victimName =
                  secrets.witchHealAvailable && secrets.pendingVictimId
                    ? lg.players
                        .find((x) => x.id === secrets.pendingVictimId)
                        ?.name.slice(0, 30) ?? null
                    : null;
                pBatch.update(
                  doc(db, 'rooms', code, 'players', witchId),
                  packPlayerPatch({
                    lgWitchVictimName: victimName,
                    lgWitchVictimIsSelf: secrets.pendingVictimId === witchId,
                    updatedAt: serverTimestamp(),
                  })
                );
                pBatchDirty = true;
              } else if (prevStage === 'NIGHT_SORCIERE' && lg.stage !== 'NIGHT_SORCIERE') {
                pBatch.update(
                  doc(db, 'rooms', code, 'players', witchId),
                  packPlayerPatch({
                    lgWitchVictimName: null,
                    lgWitchVictimIsSelf: false,
                    updatedAt: serverTimestamp(),
                  })
                );
                pBatchDirty = true;
              }
            }

            if (pBatchDirty) {
              await pBatch.commit();
            }

            lgSecretsRef.current = secrets;
            await syncLgSecretsDoc(code, user.uid, secrets);

            const nextParty: PartyPublicState = { game: 'loup_garou', loupGarou: lg };
            const standings = buildPublicStandings(
              hostPlayersRef.current,
              room.settings,
              'PARTY_ACTIVE',
              nextParty
            );
            lastStandingsJsonRef.current = JSON.stringify(standings);
            await updateRoomFields(code, { partyState: nextParty, standings });
            roomDocRef.current = { ...room, partyState: nextParty, standings };
            scheduleLgRitualTimerFs(code, user.uid, lg.ritual);
            return;
          }

          case 'lg_advance_dawn': {
            if (room.partyState?.game !== 'loup_garou') return;
            await ensureHostSecretsLoaded(code);
            if (!lgSecretsRef.current) return;
            const lg = room.partyState.loupGarou;
            if (lg.stage !== 'DAWN') return;
            const cfg = normalizePartyConfig(room.settings.partyConfig);
            const secrets = lgSecretsRef.current;
            secrets.dayVotes = {};
            lgSecretsRef.current = secrets;
            await syncLgSecretsDoc(code, user.uid, secrets);

            const pBatch = writeBatch(db);
            for (const p of lg.players) {
              pBatch.update(
                doc(db, 'rooms', code, 'players', p.id),
                packPlayerPatch({
                  lgMyDayVoteTargetId: null,
                  updatedAt: serverTimestamp(),
                })
              );
            }
            await pBatch.commit();

            const nextLg: LoupGarouPublicState = {
              ...lg,
              players: lg.players.map((p) => ({
                ...p,
                hasVotedDay: false,
                dayVoteTargetId: null,
              })),
              ritual: null,
              dayVoteResult: null,
              dayVoteRound: 1,
              dayVoteRunoffIds: null,
              dayVoteBreakdown: null,
              dayVoteSummary: null,
              stage: 'DAY_VOTE',
              stageEndsAt:
                cfg.lgPhaseTimerSec > 0 ? Date.now() + cfg.lgPhaseTimerSec * 1000 : null,
            };
            const nextParty: PartyPublicState = { game: 'loup_garou', loupGarou: nextLg };
            await updateRoomFields(code, { partyState: nextParty });
            roomDocRef.current = { ...room, partyState: nextParty };
            return;
          }

          case 'lg_resolve_day_vote': {
            if (room.partyState?.game !== 'loup_garou') return;
            await ensureHostSecretsLoaded(code);
            if (!lgSecretsRef.current) return;
            const lg: LoupGarouPublicState = {
              ...room.partyState.loupGarou,
              players: room.partyState.loupGarou.players.map((p) => ({ ...p })),
              dawnEvents: [...room.partyState.loupGarou.dawnEvents],
            };
            if (lg.stage !== 'DAY_VOTE') return;
            const cfg = normalizePartyConfig(room.settings.partyConfig);
            const voteSys = lg.voteSystem ?? cfg.lgVoteSystem;
            const secrets = lgSecretsRef.current;
            secrets.dayVotes = secrets.dayVotes ?? {};

            const breakdown: LgDayVoteBreakdownEntry[] = [];
            const tally = new Map<string, number>();

            for (const p of lg.players) {
              if (!p.alive) continue;
              const votedTarget = secrets.dayVotes[p.id] ?? 'skip';
              p.dayVoteTargetId = votedTarget;
              p.hasVotedDay = Boolean(secrets.dayVotes[p.id]);
              const targetPlayer =
                votedTarget !== 'skip'
                  ? lg.players.find((x) => x.id === votedTarget)
                  : null;
              breakdown.push({
                voterId: p.id,
                voterName: p.name,
                voterAvatar: p.avatar,
                targetId: votedTarget,
                targetName: targetPlayer ? targetPlayer.name : 'Abstention / Blanc',
              });
              if (votedTarget !== 'skip' && targetPlayer?.alive) {
                if (
                  !lg.dayVoteRunoffIds ||
                  lg.dayVoteRunoffIds.length === 0 ||
                  lg.dayVoteRunoffIds.includes(votedTarget)
                ) {
                  tally.set(votedTarget, (tally.get(votedTarget) ?? 0) + 1);
                }
              }
            }

            if (lg.corbeauPenaltyPlayerId) {
              const corbeauMarked = lg.players.find(
                (p) => p.id === lg.corbeauPenaltyPlayerId && p.alive
              );
              if (
                corbeauMarked &&
                (!lg.dayVoteRunoffIds ||
                  lg.dayVoteRunoffIds.length === 0 ||
                  lg.dayVoteRunoffIds.includes(corbeauMarked.id))
              ) {
                tally.set(corbeauMarked.id, (tally.get(corbeauMarked.id) ?? 0) + 2);
              }
            }

            const sorted = Array.from(tally.entries()).sort((a, b) => b[1] - a[1]);
            lg.dayVoteBreakdown = breakdown;

            if (sorted.length === 0) {
              lg.dayVoteSummary = { outcome: 'spared' };
              lg.dayVoteResult =
                'Abstention générale : le village n’élimine personne aujourd’hui.';
            } else {
              const topCount = sorted[0][1];
              const tiedIds = sorted
                .filter(([, c]) => c === topCount)
                .map(([id]) => id);
              if (tiedIds.length === 1) {
                const victim = lg.players.find((p) => p.id === tiedIds[0]);
                lg.dayVoteSummary = {
                  outcome: 'eliminated',
                  eliminatedName: victim?.name ?? null,
                };
                lg.dayVoteResult = pickLgRandomLine(
                  LOUP_GAROU_NARRATIVE_CATALOG.dayVoteVerdicts,
                  `⚖️ ${victim?.name ?? 'Le suspect'} recueille la majorité (${topCount} voix) !`
                ).replace('{name}', victim?.name ?? 'Le suspect');
              } else {
                const tiedNames = tiedIds
                  .map((id) => lg.players.find((p) => p.id === id)?.name ?? '')
                  .filter(Boolean);
                if (voteSys === 'secret_direct') {
                  lg.dayVoteSummary = { outcome: 'spared', tiedNames };
                  lg.dayVoteResult = `Égalité parfaite (${topCount} voix) entre ${tiedNames.join(' et ')} : grâce au vote direct, personne n’est banni.`;
                } else {
                  lg.dayVoteSummary = {
                    outcome: 'tie_runoff',
                    tiedNames,
                  };
                  lg.dayVoteRunoffIds = tiedIds;
                  lg.dayVoteResult =
                    (lg.dayVoteRound ?? 1) < 2
                      ? `Égalité parfaite (${topCount} voix) entre ${tiedNames.join(' et ')} ! Un 2e tour de ballottage est prêt.`
                      : `Nouvelle égalité au 2e tour entre ${tiedNames.join(' et ')} : personne n’est banni.`;
                }
              }
            }

            lg.stageEndsAt = null;
            lg.stage = 'DAY_VOTE_REVEAL';
            lgSecretsRef.current = secrets;
            await syncLgSecretsDoc(code, user.uid, secrets);
            const nextParty: PartyPublicState = { game: 'loup_garou', loupGarou: lg };
            const standings = buildPublicStandings(
              hostPlayersRef.current,
              room.settings,
              'PARTY_ACTIVE',
              nextParty
            );
            lastStandingsJsonRef.current = JSON.stringify(standings);
            await updateRoomFields(code, { partyState: nextParty, standings });
            roomDocRef.current = { ...room, partyState: nextParty, standings };
            return;
          }

          case 'lg_continue_after_vote': {
            if (room.partyState?.game !== 'loup_garou') return;
            await ensureHostSecretsLoaded(code);
            if (!lgSecretsRef.current) return;
            const lg: LoupGarouPublicState = {
              ...room.partyState.loupGarou,
              players: room.partyState.loupGarou.players.map((p) => ({ ...p })),
              dawnEvents: [...room.partyState.loupGarou.dawnEvents],
            };
            if (lg.stage !== 'DAY_VOTE_REVEAL') return;
            const cfg = normalizePartyConfig(room.settings.partyConfig);
            const lgReveal = lg.revealRoleOnDeath ?? cfg.lgRevealRoleOnDeath;
            const secrets = lgSecretsRef.current;
            secrets.dayVotes = secrets.dayVotes ?? {};

            const clearVoteDocs = async (
              pfPatch?: { playerId: string; clue: string } | null,
              resetNightPeek = false
            ) => {
              const salvHint =
                resetNightPeek &&
                lg.stage === 'NIGHT_SALVATEUR' &&
                (!lg.ritual || lg.ritual.beat === 'ROLE_ACTIVE')
                  ? lgBuildSalvateurHintFs(lg, secrets)
                  : null;
              const wolfConcertation =
                resetNightPeek &&
                ((lg.stage as LoupGarouStage) === 'NIGHT_WOLFY' ||
                  (lg.stage as LoupGarouStage) === 'NIGHT_LOUPS')
                  ? lgBuildWolfConcertationFs(lg, secrets)
                  : null;
              const pBatch = writeBatch(db);
              for (const p of lg.players) {
                const isWolf = secrets.roles[p.id] === 'loup';
                const patch: Record<string, unknown> = {
                  lgMyDayVoteTargetId: null,
                  updatedAt: serverTimestamp(),
                };
                if (resetNightPeek) {
                  patch.lgPeekInfo =
                    pfPatch && pfPatch.playerId === p.id
                      ? pfPatch.clue
                      : salvHint && salvHint.playerId === p.id
                        ? salvHint.hint
                        : null;
                  if (wolfConcertation && isWolf) {
                    patch.lgWolfProposals = wolfConcertation.proposals;
                    patch.lgWolfConsensus = wolfConcertation.consensus;
                  }
                } else if (pfPatch && pfPatch.playerId === p.id) {
                  patch.lgPeekInfo = pfPatch.clue;
                }
                pBatch.update(
                  doc(db, 'rooms', code, 'players', p.id),
                  packPlayerPatch(patch)
                );
              }
              await pBatch.commit();
            };

            const outcome = lg.dayVoteSummary?.outcome ?? 'spared';
            if (outcome === 'eliminated') {
              const tally = new Map<string, number>();
              for (const p of lg.players) {
                if (!p.alive) continue;
                const tid = secrets.dayVotes[p.id];
                if (tid && tid !== 'skip') {
                  tally.set(tid, (tally.get(tid) ?? 0) + 1);
                }
              }
              if (lg.corbeauPenaltyPlayerId) {
                const corbeauMarked = lg.players.find(
                  (p) => p.id === lg.corbeauPenaltyPlayerId && p.alive
                );
                if (
                  corbeauMarked &&
                  (!lg.dayVoteRunoffIds ||
                    lg.dayVoteRunoffIds.length === 0 ||
                    lg.dayVoteRunoffIds.includes(corbeauMarked.id))
                ) {
                  tally.set(corbeauMarked.id, (tally.get(corbeauMarked.id) ?? 0) + 2);
                }
              }
              const sorted = Array.from(tally.entries()).sort((a, b) => b[1] - a[1]);
              const victimId = sorted[0]?.[0];
              if (victimId) {
                const res = lgApplyKillsAndCheckEndFs(
                  lg,
                  secrets,
                  [{ playerId: victimId, cause: 'Banni(e) au vote du village 🔥' }],
                  'NIGHT',
                  lgReveal
                );
                lg.dayVoteResult = res.events.join(' · ') || lg.dayVoteResult;
                let pfPatch: { playerId: string; clue: string } | null = null;
                if (!res.triggeredHunter && !res.ended) {
                  pfPatch = lgBeginNightFs(lg, secrets, cfg, true).petiteFillePatch;
                }
                await clearVoteDocs(pfPatch, !res.triggeredHunter && !res.ended);
                lgSecretsRef.current = secrets;
                await syncLgSecretsDoc(code, user.uid, secrets);
                const nextParty: PartyPublicState = { game: 'loup_garou', loupGarou: lg };
                const standings = buildPublicStandings(
                  hostPlayersRef.current,
                  room.settings,
                  'PARTY_ACTIVE',
                  nextParty
                );
                lastStandingsJsonRef.current = JSON.stringify(standings);
                await updateRoomFields(code, { partyState: nextParty, standings });
                roomDocRef.current = { ...room, partyState: nextParty, standings };
                if ((lg.stage as LoupGarouStage) === 'NIGHT_WOLFY') {
                  scheduleLgWolfyTimerFs(code, user.uid, lg.stageEndsAt);
                } else {
                  scheduleLgRitualTimerFs(code, user.uid, lg.ritual);
                }
                return;
              }
            }

            if (
              outcome === 'tie_runoff' &&
              msg.action !== 'spare' &&
              msg.action !== 'night' &&
              (lg.dayVoteRound ?? 1) < 2 &&
              lg.dayVoteRunoffIds &&
              lg.dayVoteRunoffIds.length >= 2
            ) {
              secrets.dayVotes = {};
              lg.dayVoteRound = 2;
              lg.dayVoteBreakdown = null;
              lg.dayVoteSummary = null;
              lg.dayVoteResult = null;
              lg.players.forEach((p) => {
                p.hasVotedDay = false;
                p.dayVoteTargetId = null;
              });
              lg.stage = 'DAY_VOTE';
              lg.stageEndsAt =
                cfg.lgPhaseTimerSec > 0 ? Date.now() + cfg.lgPhaseTimerSec * 1000 : null;
              await clearVoteDocs();
              lgSecretsRef.current = secrets;
              await syncLgSecretsDoc(code, user.uid, secrets);
              const nextParty: PartyPublicState = { game: 'loup_garou', loupGarou: lg };
              await updateRoomFields(code, { partyState: nextParty });
              roomDocRef.current = { ...room, partyState: nextParty };
              return;
            }

            const { petiteFillePatch } = lgBeginNightFs(lg, secrets, cfg, true);
            await clearVoteDocs(petiteFillePatch, true);
            lgSecretsRef.current = secrets;
            await syncLgSecretsDoc(code, user.uid, secrets);
            const nextParty: PartyPublicState = { game: 'loup_garou', loupGarou: lg };
            const standings = buildPublicStandings(
              hostPlayersRef.current,
              room.settings,
              'PARTY_ACTIVE',
              nextParty
            );
            lastStandingsJsonRef.current = JSON.stringify(standings);
            await updateRoomFields(code, { partyState: nextParty, standings });
            roomDocRef.current = { ...room, partyState: nextParty, standings };
            if ((lg.stage as LoupGarouStage) === 'NIGHT_WOLFY') {
              scheduleLgWolfyTimerFs(code, user.uid, lg.stageEndsAt);
            } else {
              scheduleLgRitualTimerFs(code, user.uid, lg.ritual);
            }
            return;
          }

          case 'lg_hunter_shoot': {
            if (room.partyState?.game !== 'loup_garou') return;
            await ensureHostSecretsLoaded(code);
            if (!lgSecretsRef.current) return;
            const lg: LoupGarouPublicState = {
              ...room.partyState.loupGarou,
              players: room.partyState.loupGarou.players.map((p) => ({ ...p })),
              dawnEvents: [...room.partyState.loupGarou.dawnEvents],
            };
            if (lg.stage !== 'HUNTER_SHOT') return;
            const target = lg.players.find((p) => p.id === msg.targetId && p.alive);
            if (!target) return;
            const cfg = normalizePartyConfig(room.settings.partyConfig);
            const lgReveal = lg.revealRoleOnDeath ?? cfg.lgRevealRoleOnDeath;
            const secrets = lgSecretsRef.current;
            const afterStage = secrets.afterHunterStage;
            lg.pendingHunterId = null;
            const res = lgApplyKillsAndCheckEndFs(
              lg,
              secrets,
              [
                {
                  playerId: target.id,
                  cause: pickLgRandomLine(
                    LOUP_GAROU_NARRATIVE_CATALOG.hunterShotCauses,
                    'Abattu(e) par le Garde-Chasse 🔫'
                  ),
                },
              ],
              afterStage,
              lgReveal
            );
            lg.dawnEvents = [...lg.dawnEvents, ...res.events];
            let petiteFillePatch: { playerId: string; clue: string } | null = null;
            let startedNewNight = false;
            if (!res.triggeredHunter && !res.ended) {
              if (afterStage === 'DAWN') {
                lg.stage = 'DAWN';
                lg.stageEndsAt = null;
              } else {
                petiteFillePatch = lgBeginNightFs(lg, secrets, cfg, true).petiteFillePatch;
                startedNewNight = true;
              }
            }

            if (startedNewNight) {
              const salvHint =
                (lg.stage as LoupGarouStage) === 'NIGHT_SALVATEUR' &&
                (!lg.ritual || lg.ritual.beat === 'ROLE_ACTIVE')
                  ? lgBuildSalvateurHintFs(lg, secrets)
                  : null;
              const wolfConcertation =
                (lg.stage as LoupGarouStage) === 'NIGHT_WOLFY' ||
                (lg.stage as LoupGarouStage) === 'NIGHT_LOUPS'
                  ? lgBuildWolfConcertationFs(lg, secrets)
                  : null;
              const pBatch = writeBatch(db);
              for (const p of lg.players) {
                const isWolf = secrets.roles[p.id] === 'loup';
                const nextPeek =
                  petiteFillePatch && petiteFillePatch.playerId === p.id
                    ? petiteFillePatch.clue
                    : salvHint && salvHint.playerId === p.id
                      ? salvHint.hint
                      : null;
                pBatch.update(
                  doc(db, 'rooms', code, 'players', p.id),
                  packPlayerPatch({
                    lgPeekInfo: nextPeek,
                    lgMyDayVoteTargetId: null,
                    ...(wolfConcertation && isWolf
                      ? {
                          lgWolfProposals: wolfConcertation.proposals,
                          lgWolfConsensus: wolfConcertation.consensus,
                        }
                      : {}),
                    updatedAt: serverTimestamp(),
                  })
                );
              }
              await pBatch.commit();
            } else if (petiteFillePatch) {
              await updateDoc(
                doc(db, 'rooms', code, 'players', petiteFillePatch.playerId),
                packPlayerPatch({
                  lgPeekInfo: petiteFillePatch.clue,
                  updatedAt: serverTimestamp(),
                })
              );
            }

            lgSecretsRef.current = secrets;
            await syncLgSecretsDoc(code, user.uid, secrets);
            const nextParty: PartyPublicState = { game: 'loup_garou', loupGarou: lg };
            const standings = buildPublicStandings(
              hostPlayersRef.current,
              room.settings,
              'PARTY_ACTIVE',
              nextParty
            );
            lastStandingsJsonRef.current = JSON.stringify(standings);
            await updateRoomFields(code, { partyState: nextParty, standings });
            roomDocRef.current = { ...room, partyState: nextParty, standings };
            if ((lg.stage as LoupGarouStage) === 'NIGHT_WOLFY') {
              scheduleLgWolfyTimerFs(code, user.uid, lg.stageEndsAt);
            } else {
              scheduleLgRitualTimerFs(code, user.uid, lg.ritual);
            }
            return;
          }

          // --- QUI SUIS-JE ? HOST CONTROLS ---
          case 'qs_next_turn': {
            if (room.partyState?.game !== 'qui_suis_je') return;
            await ensureHostSecretsLoaded(code);
            if (!qsSecretsRef.current) return;
            const qsSecrets = qsSecretsRef.current;
            const qs: QuiSuisJePublicState = {
              ...room.partyState.quiSuisJe,
              turnOrder: [...room.partyState.quiSuisJe.turnOrder],
              players: room.partyState.quiSuisJe.players.map((p) => ({ ...p })),
              foundHistory: [...room.partyState.quiSuisJe.foundHistory],
              winnerIds: [...room.partyState.quiSuisJe.winnerIds],
            };
            if (qs.stage !== 'PLAYING' || qs.turnOrder.length === 0) return;
            const cfg = normalizePartyConfig(room.settings.partyConfig);
            const curIdx = qs.activePlayerId
              ? qs.turnOrder.indexOf(qs.activePlayerId)
              : -1;
            const nextIdx = curIdx >= 0 ? (curIdx + 1) % qs.turnOrder.length : 0;
            if (nextIdx === 0) {
              qs.roundNumber += 1;
              const maxR = qs.maxRounds ?? cfg.qsMaxRounds;
              if (maxR > 0 && qs.roundNumber > maxR) {
                const topScore = Math.max(0, ...qs.players.map((p) => p.score));
                qs.winnerIds = qs.players
                  .filter((p) => p.score === topScore)
                  .map((p) => p.id);
                qs.podiumReveals = qs.players.map((p): QuiSuisJeRevealEntry => {
                  const card = qsSecrets.assignments[p.id];
                  return {
                    playerId: p.id,
                    playerName: p.name,
                    playerAvatar: p.avatar,
                    character: card?.character ?? 'Mystère',
                    category: card?.category ?? 'Bonus',
                    score: p.score,
                    foundWords: [...(qsSecrets.foundWordsByPlayer[p.id] ?? [])],
                  };
                });
                qs.stage = 'PODIUM';
                qs.stageEndsAt = null;
                qs.lastEvent = `🏁 Limite de ${maxR} tours atteinte : place au podium final !`;
                const nextParty: PartyPublicState = { game: 'qui_suis_je', quiSuisJe: qs };
                await updateRoomFields(code, { partyState: nextParty });
                roomDocRef.current = { ...room, partyState: nextParty };
                return;
              }
            }
            qs.activePlayerId = qs.turnOrder[nextIdx] ?? null;
            const timerSec = qs.turnTimerSec ?? cfg.qsTurnTimerSec;
            qs.stageEndsAt = timerSec > 0 ? Date.now() + timerSec * 1000 : null;
            const nextPlayer = qs.players.find((p) => p.id === qs.activePlayerId);
            qs.lastEvent = nextPlayer
              ? `🎙️ C’est au tour de ${nextPlayer.name} de poser une question !`
              : qs.lastEvent;
            const nextParty: PartyPublicState = { game: 'qui_suis_je', quiSuisJe: qs };
            await updateRoomFields(code, { partyState: nextParty });
            roomDocRef.current = { ...room, partyState: nextParty };
            return;
          }

          case 'qs_set_turn': {
            if (room.partyState?.game !== 'qui_suis_je') return;
            const qs: QuiSuisJePublicState = {
              ...room.partyState.quiSuisJe,
              turnOrder: [...room.partyState.quiSuisJe.turnOrder],
              players: room.partyState.quiSuisJe.players.map((p) => ({ ...p })),
              foundHistory: [...room.partyState.quiSuisJe.foundHistory],
              winnerIds: [...room.partyState.quiSuisJe.winnerIds],
            };
            if (qs.stage !== 'PLAYING' || !qs.turnOrder.includes(msg.playerId)) return;
            const cfg = normalizePartyConfig(room.settings.partyConfig);
            const timerSec = qs.turnTimerSec ?? cfg.qsTurnTimerSec;
            qs.activePlayerId = msg.playerId;
            qs.stageEndsAt = timerSec > 0 ? Date.now() + timerSec * 1000 : null;
            const nextPlayer = qs.players.find((p) => p.id === msg.playerId);
            if (nextPlayer) {
              qs.lastEvent = `🎙️ La parole passe à ${nextPlayer.name} !`;
            }
            const nextParty: PartyPublicState = { game: 'qui_suis_je', quiSuisJe: qs };
            await updateRoomFields(code, { partyState: nextParty });
            roomDocRef.current = { ...room, partyState: nextParty };
            return;
          }

          case 'qs_mark_found': {
            if (room.partyState?.game !== 'qui_suis_je') return;
            await ensureHostSecretsLoaded(code);
            if (!qsSecretsRef.current) return;
            const qsSecrets = qsSecretsRef.current;
            const qs: QuiSuisJePublicState = {
              ...room.partyState.quiSuisJe,
              turnOrder: [...room.partyState.quiSuisJe.turnOrder],
              players: room.partyState.quiSuisJe.players.map((p) => ({ ...p })),
              foundHistory: [...room.partyState.quiSuisJe.foundHistory],
              winnerIds: [...room.partyState.quiSuisJe.winnerIds],
            };
            if (qs.stage !== 'PLAYING') return;
            const cfg = normalizePartyConfig(room.settings.partyConfig);
            const summary = qs.players.find((p) => p.id === msg.playerId);
            const currentCard = qsSecrets.assignments[msg.playerId];
            if (!summary || !currentCard) return;

            summary.score += 1;
            summary.foundCount += 1;
            const existingWords = qsSecrets.foundWordsByPlayer[msg.playerId] ?? [];
            const nextFoundWords = [...existingWords, currentCard.character];
            qsSecrets.foundWordsByPlayer[msg.playerId] = nextFoundWords;

            qs.foundHistory = [
              {
                playerId: msg.playerId,
                playerName: summary.name,
                character: currentCard.character,
                category: currentCard.category,
                timestamp: Date.now(),
              },
              ...qs.foundHistory,
            ].slice(0, 40);

            if (summary.score >= qs.targetScore) {
              const topScore = Math.max(...qs.players.map((p) => p.score));
              qs.winnerIds = qs.players
                .filter((p) => p.score === topScore)
                .map((p) => p.id);
              qs.podiumReveals = qs.players.map((p): QuiSuisJeRevealEntry => {
                const card = qsSecrets.assignments[p.id];
                return {
                  playerId: p.id,
                  playerName: p.name,
                  playerAvatar: p.avatar,
                  character: card?.character ?? 'Mystère',
                  category: card?.category ?? 'Bonus',
                  score: p.score,
                  foundWords: [...(qsSecrets.foundWordsByPlayer[p.id] ?? [])],
                };
              });
              qs.stageEndsAt = null;
              qs.stage = 'PODIUM';
              qs.lastEvent = `🏆 ${summary.name} devine « ${currentCard.character} » et remporte la partie !`;
            } else {
              if (qsSecrets.deck.length === 0) {
                qsSecrets.deck = shuffleQuiSuisJeDeck(
                  new Set(),
                  qs.categoryGroup ?? cfg.qsCategory
                );
              }
              const nextCard = qsSecrets.deck.pop() ?? {
                name: 'Stromae',
                category: 'Belgique',
              };
              qsSecrets.assignments[msg.playerId] = {
                character: nextCard.name,
                category: nextCard.category,
              };
              qs.lastEvent = `🎉 ${summary.name} trouve « ${currentCard.character} » (+1 pt) et tire un nouveau personnage !`;
              if (qs.activePlayerId === msg.playerId && qs.turnOrder.length > 1) {
                const curIdx = qs.turnOrder.indexOf(msg.playerId);
                const nextIdx =
                  curIdx >= 0 ? (curIdx + 1) % qs.turnOrder.length : 0;
                if (nextIdx === 0) qs.roundNumber += 1;
                qs.activePlayerId = qs.turnOrder[nextIdx] ?? null;
                const timerSec = qs.turnTimerSec ?? cfg.qsTurnTimerSec;
                qs.stageEndsAt = timerSec > 0 ? Date.now() + timerSec * 1000 : null;
              }
            }

            qsSecretsRef.current = qsSecrets;
            await syncQsSecretsDoc(code, user.uid, qsSecrets);

            const updatedPlayers = hostPlayersRef.current.map((p) => {
              const sum = qs.players.find((x) => x.id === p.id);
              const nextScore = sum ? sum.score : p.score;
              return {
                ...p,
                score: nextScore,
                qsVisibleOthers: buildQsVisibleOthersForPlayer(
                  p.id,
                  qs.players,
                  qsSecrets
                ),
                qsFoundWords: [...(qsSecrets.foundWordsByPlayer[p.id] ?? [])],
              };
            });
            hostPlayersRef.current = updatedPlayers;

            const batch = writeBatch(db);
            for (const p of updatedPlayers) {
              batch.update(
                doc(db, 'rooms', code, 'players', p.id),
                packPlayerPatch({
                  score: p.score,
                  qsVisibleOthers: p.qsVisibleOthers,
                  qsFoundWords: p.qsFoundWords,
                  updatedAt: serverTimestamp(),
                })
              );
            }
            const nextParty: PartyPublicState = { game: 'qui_suis_je', quiSuisJe: qs };
            const standings = buildPublicStandings(
              updatedPlayers,
              room.settings,
              'PARTY_ACTIVE',
              nextParty
            );
            lastStandingsJsonRef.current = JSON.stringify(standings);
            batch.update(doc(db, 'rooms', code), {
              partyState: nextParty,
              standings,
              hostNow: Date.now(),
              updatedAt: serverTimestamp(),
            });
            await batch.commit();
            roomDocRef.current = { ...room, partyState: nextParty, standings };
            return;
          }

          case 'qs_reroll_character': {
            if (room.partyState?.game !== 'qui_suis_je') return;
            await ensureHostSecretsLoaded(code);
            if (!qsSecretsRef.current) return;
            const qsSecrets = qsSecretsRef.current;
            const qs: QuiSuisJePublicState = {
              ...room.partyState.quiSuisJe,
              turnOrder: [...room.partyState.quiSuisJe.turnOrder],
              players: room.partyState.quiSuisJe.players.map((p) => ({ ...p })),
              foundHistory: [...room.partyState.quiSuisJe.foundHistory],
              winnerIds: [...room.partyState.quiSuisJe.winnerIds],
            };
            if (qs.stage !== 'PLAYING') return;
            const cfg = normalizePartyConfig(room.settings.partyConfig);
            const summary = qs.players.find((p) => p.id === msg.playerId);
            if (!summary) return;
            if (qsSecrets.deck.length === 0) {
              qsSecrets.deck = shuffleQuiSuisJeDeck(
                new Set(),
                qs.categoryGroup ?? cfg.qsCategory
              );
            }
            const nextCard = qsSecrets.deck.pop() ?? {
              name: 'Eddy Merckx',
              category: 'Belgique',
            };
            qsSecrets.assignments[msg.playerId] = {
              character: nextCard.name,
              category: nextCard.category,
            };
            qs.lastEvent = `🔄 ${summary.name} reçoit un nouveau personnage mystère.`;
            qsSecretsRef.current = qsSecrets;
            await syncQsSecretsDoc(code, user.uid, qsSecrets);

            const batch = writeBatch(db);
            for (const p of hostPlayersRef.current) {
              const vis = buildQsVisibleOthersForPlayer(p.id, qs.players, qsSecrets);
              p.qsVisibleOthers = vis;
              batch.update(
                doc(db, 'rooms', code, 'players', p.id),
                packPlayerPatch({
                  qsVisibleOthers: vis,
                  updatedAt: serverTimestamp(),
                })
              );
            }
            const nextParty: PartyPublicState = { game: 'qui_suis_je', quiSuisJe: qs };
            batch.update(doc(db, 'rooms', code), {
              partyState: nextParty,
              hostNow: Date.now(),
              updatedAt: serverTimestamp(),
            });
            await batch.commit();
            roomDocRef.current = { ...room, partyState: nextParty };
            return;
          }

          case 'qs_finish_game': {
            if (room.partyState?.game !== 'qui_suis_je') return;
            await ensureHostSecretsLoaded(code);
            if (!qsSecretsRef.current) return;
            const qsSecrets = qsSecretsRef.current;
            const qs: QuiSuisJePublicState = {
              ...room.partyState.quiSuisJe,
              turnOrder: [...room.partyState.quiSuisJe.turnOrder],
              players: room.partyState.quiSuisJe.players.map((p) => ({ ...p })),
              foundHistory: [...room.partyState.quiSuisJe.foundHistory],
              winnerIds: [...room.partyState.quiSuisJe.winnerIds],
            };
            if (qs.stage === 'PODIUM') return;
            const topScore = Math.max(0, ...qs.players.map((p) => p.score));
            qs.winnerIds = qs.players
              .filter((p) => p.score === topScore)
              .map((p) => p.id);
            qs.podiumReveals = qs.players.map((p): QuiSuisJeRevealEntry => {
              const card = qsSecrets.assignments[p.id];
              return {
                playerId: p.id,
                playerName: p.name,
                playerAvatar: p.avatar,
                character: card?.character ?? 'Mystère',
                category: card?.category ?? 'Bonus',
                score: p.score,
                foundWords: [...(qsSecrets.foundWordsByPlayer[p.id] ?? [])],
              };
            });
            qs.stageEndsAt = null;
            qs.stage = 'PODIUM';
            qs.lastEvent = `🎭 Révélation générale des personnages sur le front !`;
            const nextParty: PartyPublicState = { game: 'qui_suis_je', quiSuisJe: qs };
            await updateRoomFields(code, { partyState: nextParty });
            roomDocRef.current = { ...room, partyState: nextParty };
            return;
          }

          // --- L'IMPOSTEUR HOST CONTROLS ---
          case 'imp_start_clues': {
            if (room.partyState?.game !== 'imposteur') return;
            await ensureHostSecretsLoaded(code);
            if (!impSecretsRef.current) return;
            const imp: ImposteurPublicState = {
              ...room.partyState.imposteur,
              turnOrder: [...room.partyState.imposteur.turnOrder],
              clues: [...room.partyState.imposteur.clues],
              players: room.partyState.imposteur.players.map((p) => ({ ...p })),
            };
            if (imp.stage !== 'WORD_REVEAL') return;
            const secrets = impSecretsRef.current;
            const firstAlive = imp.turnOrder.find((id) =>
              imp.players.some((p) => p.id === id && p.alive)
            );
            secrets.clueTurnIdx = 0;
            imp.clueRoundNumber = Math.max(1, imp.clueRoundNumber || 1);
            imp.activePlayerId = firstAlive ?? null;
            imp.stage = 'CLUE_ROUND';
            impSecretsRef.current = secrets;
            await syncImpSecretsDoc(code, user.uid, secrets);
            const nextParty: PartyPublicState = { game: 'imposteur', imposteur: imp };
            await updateRoomFields(code, { partyState: nextParty });
            roomDocRef.current = { ...room, partyState: nextParty };
            return;
          }

          case 'imp_submit_clue': {
            if (room.partyState?.game !== 'imposteur') return;
            await ensureHostSecretsLoaded(code);
            if (!impSecretsRef.current) return;
            const imp: ImposteurPublicState = {
              ...room.partyState.imposteur,
              turnOrder: [...room.partyState.imposteur.turnOrder],
              clues: [...room.partyState.imposteur.clues],
              players: room.partyState.imposteur.players.map((p) => ({ ...p })),
            };
            if (imp.stage !== 'CLUE_ROUND' || !imp.activePlayerId) return;
            const activePlayer = imp.players.find((p) => p.id === imp.activePlayerId);
            if (!activePlayer || !activePlayer.alive) return;
            const cfg = normalizePartyConfig(room.settings.partyConfig);
            const secrets = impSecretsRef.current;
            const rawClue = String(msg.clue ?? '').trim().slice(0, 48);
            const finalClue = rawClue || '🗣️ Indice donné à l’oral';
            imp.clues = [
              ...imp.clues,
              {
                playerId: activePlayer.id,
                playerName: activePlayer.name,
                playerAvatar: activePlayer.avatar,
                text: finalClue,
                round: imp.clueRoundNumber,
              },
            ];
            const aliveOrder = imp.turnOrder.filter((id) =>
              imp.players.some((p) => p.id === id && p.alive)
            );
            const curIdx = aliveOrder.indexOf(activePlayer.id);
            const nextIdx = curIdx + 1;
            if (nextIdx >= aliveOrder.length) {
              secrets.votes = {};
              const pBatch = writeBatch(db);
              imp.players.forEach((p) => {
                p.hasVoted = false;
                pBatch.update(
                  doc(db, 'rooms', code, 'players', p.id),
                  packPlayerPatch({
                    impMyVoteTargetId: null,
                    updatedAt: serverTimestamp(),
                  })
                );
              });
              await pBatch.commit();
              imp.voteRound = 1;
              imp.voteRunoffIds = null;
              imp.voteBreakdown = null;
              imp.voteResult = null;
              imp.voteSummary = null;
              imp.activePlayerId = null;
              imp.stage = 'DISCUSSION_VOTE';
              imp.stageEndsAt =
                cfg.imposteurVoteTimerSec > 0
                  ? Date.now() + cfg.imposteurVoteTimerSec * 1000
                  : null;
            } else {
              secrets.clueTurnIdx = nextIdx;
              imp.activePlayerId = aliveOrder[nextIdx] ?? null;
            }
            impSecretsRef.current = secrets;
            await syncImpSecretsDoc(code, user.uid, secrets);
            const nextParty: PartyPublicState = { game: 'imposteur', imposteur: imp };
            await updateRoomFields(code, { partyState: nextParty });
            roomDocRef.current = { ...room, partyState: nextParty };
            return;
          }

          case 'imp_open_vote': {
            if (room.partyState?.game !== 'imposteur') return;
            await ensureHostSecretsLoaded(code);
            if (!impSecretsRef.current) return;
            const imp: ImposteurPublicState = {
              ...room.partyState.imposteur,
              turnOrder: [...room.partyState.imposteur.turnOrder],
              clues: [...room.partyState.imposteur.clues],
              players: room.partyState.imposteur.players.map((p) => ({ ...p })),
            };
            if (imp.stage !== 'CLUE_ROUND') return;
            const cfg = normalizePartyConfig(room.settings.partyConfig);
            const secrets = impSecretsRef.current;
            secrets.votes = {};
            const pBatch = writeBatch(db);
            imp.players.forEach((p) => {
              p.hasVoted = false;
              pBatch.update(
                doc(db, 'rooms', code, 'players', p.id),
                packPlayerPatch({
                  impMyVoteTargetId: null,
                  updatedAt: serverTimestamp(),
                })
              );
            });
            await pBatch.commit();
            imp.voteRound = 1;
            imp.voteRunoffIds = null;
            imp.voteBreakdown = null;
            imp.voteResult = null;
            imp.voteSummary = null;
            imp.activePlayerId = null;
            imp.stage = 'DISCUSSION_VOTE';
            imp.stageEndsAt =
              cfg.imposteurVoteTimerSec > 0
                ? Date.now() + cfg.imposteurVoteTimerSec * 1000
                : null;
            impSecretsRef.current = secrets;
            await syncImpSecretsDoc(code, user.uid, secrets);
            const nextParty: PartyPublicState = { game: 'imposteur', imposteur: imp };
            await updateRoomFields(code, { partyState: nextParty });
            roomDocRef.current = { ...room, partyState: nextParty };
            return;
          }

          case 'imp_resolve_vote': {
            if (room.partyState?.game !== 'imposteur') return;
            await ensureHostSecretsLoaded(code);
            if (!impSecretsRef.current) return;
            const imp: ImposteurPublicState = {
              ...room.partyState.imposteur,
              turnOrder: [...room.partyState.imposteur.turnOrder],
              clues: [...room.partyState.imposteur.clues],
              players: room.partyState.imposteur.players.map((p) => ({ ...p })),
            };
            if (imp.stage !== 'DISCUSSION_VOTE') return;
            const secrets = impSecretsRef.current;
            const breakdown: ImposteurVoteBreakdownEntry[] = [];
            const tally = new Map<string, number>();

            for (const p of imp.players) {
              if (!p.alive) continue;
              const votedTarget = secrets.votes[p.id] ?? 'skip';
              const targetPlayer =
                votedTarget !== 'skip'
                  ? imp.players.find((x) => x.id === votedTarget)
                  : null;
              breakdown.push({
                voterId: p.id,
                voterName: p.name,
                voterAvatar: p.avatar,
                targetId: votedTarget,
                targetName: targetPlayer ? targetPlayer.name : 'Abstention / Blanc',
              });
              if (votedTarget !== 'skip' && targetPlayer?.alive) {
                if (
                  !imp.voteRunoffIds ||
                  imp.voteRunoffIds.length === 0 ||
                  imp.voteRunoffIds.includes(votedTarget)
                ) {
                  tally.set(votedTarget, (tally.get(votedTarget) ?? 0) + 1);
                }
              }
            }

            const sorted = Array.from(tally.entries()).sort((a, b) => b[1] - a[1]);
            imp.voteBreakdown = breakdown;
            if (sorted.length === 0) {
              imp.voteSummary = { outcome: 'spared' };
              imp.voteResult = 'Abstention générale : personne n’est éliminé sur ce tour.';
            } else {
              const topCount = sorted[0][1];
              const tiedIds = sorted.filter(([, c]) => c === topCount).map(([id]) => id);
              if (tiedIds.length === 1) {
                const victim = imp.players.find((p) => p.id === tiedIds[0]);
                const victimRole: ImposteurRoleId = victim
                  ? (secrets.roles[victim.id] ?? 'civil')
                  : 'civil';
                const roleMeta = IMPOSTEUR_ROLES_META[victimRole];
                imp.voteSummary = {
                  outcome: 'eliminated',
                  eliminatedId: victim?.id ?? null,
                  eliminatedName: victim?.name ?? null,
                  eliminatedRole: victim ? victimRole : null,
                };
                imp.voteResult = `${victim?.name ?? 'Le suspect'} reçoit la majorité (${topCount} voix) — c’était ${roleMeta.emoji} ${roleMeta.name} !`;
              } else {
                const tiedNames = tiedIds
                  .map((id) => imp.players.find((p) => p.id === id)?.name ?? '')
                  .filter(Boolean);
                imp.voteSummary = { outcome: 'tie_runoff', tiedNames };
                imp.voteRunoffIds = tiedIds;
                imp.voteResult =
                  imp.voteRound < 2
                    ? `Égalité parfaite (${topCount} voix) entre ${tiedNames.join(' et ')} ! Un 2e tour de ballottage départage.`
                    : `Nouvelle égalité au 2e tour entre ${tiedNames.join(' et ')} : personne n’est éliminé.`;
              }
            }
            imp.stageEndsAt = null;
            imp.stage = 'VOTE_REVEAL';
            const nextParty: PartyPublicState = { game: 'imposteur', imposteur: imp };
            await updateRoomFields(code, { partyState: nextParty });
            roomDocRef.current = { ...room, partyState: nextParty };
            return;
          }

          case 'imp_continue_after_vote': {
            if (room.partyState?.game !== 'imposteur') return;
            await ensureHostSecretsLoaded(code);
            if (!impSecretsRef.current) return;
            const imp: ImposteurPublicState = {
              ...room.partyState.imposteur,
              turnOrder: [...room.partyState.imposteur.turnOrder],
              clues: [...room.partyState.imposteur.clues],
              players: room.partyState.imposteur.players.map((p) => ({ ...p })),
            };
            if (imp.stage !== 'VOTE_REVEAL') return;
            const cfg = normalizePartyConfig(room.settings.partyConfig);
            const secrets = impSecretsRef.current;

            const clearImpVotes = async () => {
              const pBatch = writeBatch(db);
              for (const p of imp.players) {
                pBatch.update(
                  doc(db, 'rooms', code, 'players', p.id),
                  packPlayerPatch({
                    impMyVoteTargetId: null,
                    updatedAt: serverTimestamp(),
                  })
                );
              }
              await pBatch.commit();
            };

            const outcome = imp.voteSummary?.outcome ?? 'spared';
            if (
              outcome === 'tie_runoff' &&
              msg.action !== 'spare' &&
              msg.action !== 'next_clues' &&
              imp.voteRound < 2 &&
              imp.voteRunoffIds &&
              imp.voteRunoffIds.length >= 2
            ) {
              secrets.votes = {};
              imp.voteRound = 2;
              imp.voteBreakdown = null;
              imp.voteSummary = null;
              imp.voteResult = null;
              imp.players.forEach((p) => {
                p.hasVoted = false;
              });
              imp.stage = 'DISCUSSION_VOTE';
              imp.stageEndsAt =
                cfg.imposteurVoteTimerSec > 0
                  ? Date.now() + cfg.imposteurVoteTimerSec * 1000
                  : null;
              await clearImpVotes();
              impSecretsRef.current = secrets;
              await syncImpSecretsDoc(code, user.uid, secrets);
              const nextParty: PartyPublicState = { game: 'imposteur', imposteur: imp };
              await updateRoomFields(code, { partyState: nextParty });
              roomDocRef.current = { ...room, partyState: nextParty };
              return;
            }

            if (outcome === 'eliminated') {
              let victimId = imp.voteSummary?.eliminatedId ?? undefined;
              if (!victimId) {
                const tally = new Map<string, number>();
                for (const p of imp.players) {
                  if (!p.alive) continue;
                  const tid = secrets.votes[p.id];
                  if (
                    tid &&
                    tid !== 'skip' &&
                    (!imp.voteRunoffIds ||
                      imp.voteRunoffIds.length === 0 ||
                      imp.voteRunoffIds.includes(tid))
                  ) {
                    tally.set(tid, (tally.get(tid) ?? 0) + 1);
                  }
                }
                const sorted = Array.from(tally.entries()).sort((a, b) => b[1] - a[1]);
                victimId = sorted[0]?.[0];
              }
              const victim = imp.players.find((p) => p.id === victimId);
              if (victim && victim.alive) {
                const victimRole = secrets.roles[victim.id] ?? 'civil';
                victim.alive = false;
                victim.deathCause = 'Éliminé(e) par vote de la table';
                victim.revealedRole = victimRole;
                victim.revealedWord = secrets.words[victim.id] ?? null;

                if (victimRole === 'mr_white') {
                  imp.pendingMrWhiteId = victim.id;
                  imp.mrWhiteGuessResult = null;
                  imp.stage = 'MR_WHITE_GUESS';
                  await clearImpVotes();
                  impSecretsRef.current = secrets;
                  await syncImpSecretsDoc(code, user.uid, secrets);
                  const nextParty: PartyPublicState = { game: 'imposteur', imposteur: imp };
                  await updateRoomFields(code, { partyState: nextParty });
                  roomDocRef.current = { ...room, partyState: nextParty };
                  return;
                }

                const victory = evaluateImposteurVictory(
                  imp.players.map((p) => ({
                    id: p.id,
                    alive: p.alive,
                    role: secrets.roles[p.id] ?? 'civil',
                  }))
                );
                if (victory) {
                  hostPlayersRef.current = finalizeImposteurRoundFs(
                    imp,
                    secrets,
                    hostPlayersRef.current,
                    victory.winnerSide,
                    victory.winReason
                  );
                  const pBatch = writeBatch(db);
                  for (const up of hostPlayersRef.current) {
                    pBatch.update(
                      doc(db, 'rooms', code, 'players', up.id),
                      packPlayerPatch({
                        score: up.score,
                        impMyVoteTargetId: null,
                        updatedAt: serverTimestamp(),
                      })
                    );
                  }
                  await pBatch.commit();
                  impSecretsRef.current = secrets;
                  await syncImpSecretsDoc(code, user.uid, secrets);
                  const nextParty: PartyPublicState = { game: 'imposteur', imposteur: imp };
                  const standings = buildPublicStandings(
                    hostPlayersRef.current,
                    room.settings,
                    'PARTY_ACTIVE',
                    nextParty
                  );
                  lastStandingsJsonRef.current = JSON.stringify(standings);
                  await updateRoomFields(code, { partyState: nextParty, standings });
                  roomDocRef.current = { ...room, partyState: nextParty, standings };
                  return;
                }
              }
            }

            const nextPatches = advanceImposteurNextWordRoundFs(imp, secrets, cfg);
            {
              const pBatch = writeBatch(db);
              for (const np of nextPatches) {
                pBatch.update(doc(db, 'rooms', code, 'players', np.playerId), {
                  ...np.patch,
                  updatedAt: serverTimestamp(),
                });
              }
              await pBatch.commit();
            }
            impSecretsRef.current = secrets;
            await syncImpSecretsDoc(code, user.uid, secrets);
            const nextParty: PartyPublicState = { game: 'imposteur', imposteur: imp };
            await updateRoomFields(code, { partyState: nextParty });
            roomDocRef.current = { ...room, partyState: nextParty };
            return;
          }

          case 'imp_mr_white_guess': {
            if (room.partyState?.game !== 'imposteur') return;
            await ensureHostSecretsLoaded(code);
            if (!impSecretsRef.current) return;
            const imp: ImposteurPublicState = {
              ...room.partyState.imposteur,
              turnOrder: [...room.partyState.imposteur.turnOrder],
              clues: [...room.partyState.imposteur.clues],
              players: room.partyState.imposteur.players.map((p) => ({ ...p })),
            };
            const secrets = impSecretsRef.current;
            if (imp.stage !== 'MR_WHITE_GUESS' || !imp.pendingMrWhiteId) return;
            const guessClean = String(msg.guess || '').trim().slice(0, 50);
            if (!guessClean) return;
            const mrWhite = imp.players.find((p) => p.id === imp.pendingMrWhiteId);
            const isMatch =
              normalizeImposteurWord(guessClean) ===
              normalizeImposteurWord(secrets.villageWord);

            if (isMatch) {
              imp.mrWhiteGuessResult = `🎯 INCROYABLE ! « ${guessClean} » était exactement le mot du village !`;
              hostPlayersRef.current = finalizeImposteurRoundFs(
                imp,
                secrets,
                hostPlayersRef.current,
                'mr_white',
                `${mrWhite?.name ?? 'Mr. White'} a deviné « ${secrets.villageWord} » dans son dernier souffle et rafle la manche !`
              );
              const pBatch = writeBatch(db);
              for (const up of hostPlayersRef.current) {
                pBatch.update(doc(db, 'rooms', code, 'players', up.id), {
                  score: up.score,
                  updatedAt: serverTimestamp(),
                });
              }
              await pBatch.commit();
            } else {
              imp.mrWhiteGuessResult = `❌ Raté ! « ${guessClean} » n’était pas le mot du village.`;
              imp.pendingMrWhiteId = null;
              const victory = evaluateImposteurVictory(
                imp.players.map((p) => ({
                  id: p.id,
                  alive: p.alive,
                  role: secrets.roles[p.id] ?? 'civil',
                }))
              );
              if (victory) {
                hostPlayersRef.current = finalizeImposteurRoundFs(
                  imp,
                  secrets,
                  hostPlayersRef.current,
                  victory.winnerSide,
                  victory.winReason
                );
                const pBatch = writeBatch(db);
                for (const up of hostPlayersRef.current) {
                  pBatch.update(doc(db, 'rooms', code, 'players', up.id), {
                    score: up.score,
                    updatedAt: serverTimestamp(),
                  });
                }
                await pBatch.commit();
              } else {
                const cfg = normalizePartyConfig(room.settings.partyConfig);
                const nextPatches = advanceImposteurNextWordRoundFs(imp, secrets, cfg);
                const pBatch = writeBatch(db);
                for (const np of nextPatches) {
                  pBatch.update(doc(db, 'rooms', code, 'players', np.playerId), {
                    ...np.patch,
                    updatedAt: serverTimestamp(),
                  });
                }
                await pBatch.commit();
              }
            }
            impSecretsRef.current = secrets;
            await syncImpSecretsDoc(code, user.uid, secrets);
            const nextParty: PartyPublicState = { game: 'imposteur', imposteur: imp };
            const standings = buildPublicStandings(
              hostPlayersRef.current,
              room.settings,
              'PARTY_ACTIVE',
              nextParty
            );
            lastStandingsJsonRef.current = JSON.stringify(standings);
            await updateRoomFields(code, { partyState: nextParty, standings });
            roomDocRef.current = { ...room, partyState: nextParty, standings };
            return;
          }

          case 'imp_next_match_round': {
            if (room.partyState?.game !== 'imposteur') return;
            await ensureHostSecretsLoaded(code);
            if (!impSecretsRef.current) return;
            const imp = room.partyState.imposteur;
            if (imp.stage !== 'PODIUM' || imp.matchRound >= imp.roundsToWin) return;
            await initImposteurRoundFs(
              code,
              user.uid,
              hostPlayersRef.current,
              room.settings,
              imp.matchRound + 1,
              impSecretsRef.current.usedVillageWords,
              false
            );
            return;
          }

          // --- 5 NEW PARTY GAMES HOST CONTROLS ---
          case 'tb_deal_round':
          case 'tb_start_cuts':
          case 'tb_cut_card':
          case 'gp_advance_stage':
          case 'gp_reveal_nav':
          case 'fa_start_drawing':
          case 'fa_submit_stroke':
          case 'fa_resolve_vote':
          case 'fa_fake_guess':
          case 'jb_start_voting':
          case 'jb_next_step':
          case 'bk_finish_game': {
            if (room.phase !== 'PARTY_ACTIVE') return;
            await ensureHostSecretsLoaded(code);
            const ng = newGameSecretsRef.current;
            if (!ng) return;
            const cfg = normalizePartyConfig(room.settings.partyConfig);
            const connectedIds = new Set(
              hostPlayersRef.current
                .filter((p) => p.connected && !p.spectator)
                .map((p) => p.id)
            );
            let changed = false;
            let nextParty: PartyPublicState | null = null;
            let finalScores: Record<string, number> | undefined;

            if (ng.game === 'time_bomb' && (msg.type === 'tb_deal_round' || msg.type === 'tb_start_cuts' || msg.type === 'tb_cut_card')) {
              const res = applyTimeBombAction(ng.data, null, true, msg, cfg, connectedIds);
              changed = res.changed;
              finalScores = res.winnerScores;
              if (changed) nextParty = { game: 'time_bomb', timeBomb: ng.data.publicState };
            } else if (ng.game === 'gartic_phone' && (msg.type === 'gp_advance_stage' || msg.type === 'gp_reveal_nav')) {
              changed = applyGarticPhoneAction(ng.data, null, true, cfg, msg, connectedIds);
              if (changed) nextParty = { game: 'gartic_phone', garticPhone: ng.data.publicState };
            } else if (
              ng.game === 'fake_artist' &&
              (msg.type === 'fa_start_drawing' ||
                msg.type === 'fa_submit_stroke' ||
                msg.type === 'fa_resolve_vote' ||
                msg.type === 'fa_fake_guess')
            ) {
              const res = applyFakeArtistAction(ng.data, null, true, cfg, msg, connectedIds);
              changed = res.changed;
              finalScores = res.winnerScores;
              if (changed) nextParty = { game: 'fake_artist', fakeArtist: ng.data.publicState };
            } else if (ng.game === 'jackbox' && (msg.type === 'jb_start_voting' || msg.type === 'jb_next_step')) {
              const res = applyJackboxAction(ng.data, null, true, cfg, msg, connectedIds);
              changed = res.changed;
              finalScores = res.finalScores;
              if (changed) nextParty = { game: 'jackbox', jackbox: ng.data.publicState };
            } else if (ng.game === 'blooket' && msg.type === 'bk_finish_game') {
              const res = applyBlooketAction(ng.data, null, true, msg);
              changed = res.changed;
              finalScores = res.finalScores;
              if (changed) nextParty = { game: 'blooket', blooket: ng.data.publicState };
            }

            if (!changed || !nextParty) return;

            if (finalScores) {
              hostPlayersRef.current = hostPlayersRef.current.map((p) => ({
                ...p,
                score: finalScores![p.id] ?? p.score,
              }));
            }
            const pBatch = writeBatch(db);
            for (const p of hostPlayersRef.current) {
              pBatch.update(
                doc(db, 'rooms', code, 'players', p.id),
                packPlayerPatch({
                  score: p.score,
                  ngPrivate: stripUndefinedDeep(projectNewGamePrivateForPlayer(ng, p.id)),
                  updatedAt: serverTimestamp(),
                })
              );
            }
            await pBatch.commit();
            await syncNewGameSecretsDoc(code, user.uid, ng);
            const sanitizedParty = stripUndefinedDeep(nextParty);
            const standings = buildPublicStandings(
              hostPlayersRef.current,
              room.settings,
              'PARTY_ACTIVE',
              sanitizedParty
            );
            lastStandingsJsonRef.current = JSON.stringify(standings);
            await updateRoomFields(code, { partyState: sanitizedParty, standings });
            roomDocRef.current = { ...room, partyState: sanitizedParty, standings };
            scheduleNewGameStageTimerFs(code, user.uid);
            return;
          }
              }
            });
            return;
          }

          case 'set_player_spectator': {
            await enqueueHostPartyWork(async () => {
              const curRoom = roomDocRef.current;
              if (!curRoom) return;
              const target = hostPlayersRef.current.find((p) => p.id === msg.playerId);
              if (!target) return;
              const nextSpec = Boolean(msg.spectator);
              const playerPatch: Record<string, unknown> = {
                spectator: nextSpec,
                ready: false,
                updatedAt: serverTimestamp(),
              };
              if (nextSpec) {
                playerPatch.answeredCurrent = false;
                if (curRoom.phase !== 'LOBBY') {
                  playerPatch.eliminated = true;
                  playerPatch.eliminatedAtQuestion = Math.max(0, curRoom.currentQuestionIndex);
                }
                if (curRoom.activeGame === 'codenames') {
                  playerPatch.partyTeam = null;
                  playerPatch.partyRole = null;
                }
              } else if (curRoom.phase === 'LOBBY') {
                playerPatch.eliminated = false;
                playerPatch.eliminatedAtQuestion = null;
              }

              const updatedPlayers = hostPlayersRef.current.map((p) => {
                if (p.id !== msg.playerId) return p;
                return {
                  ...p,
                  spectator: nextSpec,
                  ready: false,
                  ...(nextSpec
                    ? {
                        answeredCurrent: false,
                        eliminated: curRoom.phase !== 'LOBBY' ? true : p.eliminated,
                        eliminatedAtQuestion:
                          curRoom.phase !== 'LOBBY'
                            ? Math.max(0, curRoom.currentQuestionIndex)
                            : p.eliminatedAtQuestion,
                        ...(curRoom.activeGame === 'codenames'
                          ? { partyTeam: null, partyRole: null }
                          : {}),
                      }
                    : curRoom.phase === 'LOBBY'
                      ? { eliminated: false, eliminatedAtQuestion: null }
                      : {}),
                };
              });
              hostPlayersRef.current = updatedPlayers;

              const batch = writeBatch(db);
              batch.update(doc(db, 'rooms', code, 'players', msg.playerId), playerPatch);

              let nextParty: PartyPublicState | null = curRoom.partyState ?? null;
              if (nextSpec && curRoom.phase === 'PARTY_ACTIVE' && curRoom.partyState) {
                await ensureHostSecretsLoaded(code);
                if (curRoom.partyState.game === 'loup_garou' && lgSecretsRef.current) {
                  const lg: LoupGarouPublicState = {
                    ...curRoom.partyState.loupGarou,
                    players: curRoom.partyState.loupGarou.players.map((p) => ({ ...p })),
                    dawnEvents: [...curRoom.partyState.loupGarou.dawnEvents],
                  };
                  const lgP = lg.players.find((x) => x.id === msg.playerId);
                  if (lgP && lgP.alive) {
                    lgP.alive = false;
                    lgP.deathCause = 'Passé en mode Spectateur 👀';
                    const victory = evaluateLoupGarouVictory(
                      lg.players.map((p) => ({
                        id: p.id,
                        alive: p.alive,
                        role: lgSecretsRef.current!.roles[p.id],
                      })),
                      lgSecretsRef.current.lovers
                    );
                    if (victory) {
                      lg.winnerSide = victory.winnerSide;
                      lg.winReason = victory.winReason;
                      lg.stage = 'PODIUM';
                      lg.stageEndsAt = null;
                      lg.players.forEach((p) => {
                        p.revealedRole = lgSecretsRef.current!.roles[p.id];
                      });
                    }
                    nextParty = { game: 'loup_garou', loupGarou: lg };
                  }
                } else if (curRoom.partyState.game === 'imposteur' && impSecretsRef.current) {
                  const imp: ImposteurPublicState = {
                    ...curRoom.partyState.imposteur,
                    turnOrder: [...curRoom.partyState.imposteur.turnOrder],
                    clues: [...curRoom.partyState.imposteur.clues],
                    players: curRoom.partyState.imposteur.players.map((p) => ({ ...p })),
                  };
                  const impP = imp.players.find((x) => x.id === msg.playerId);
                  if (impP && impP.alive) {
                    impP.alive = false;
                    impP.deathCause = 'Passé en mode Spectateur 👀';
                    const victory = evaluateImposteurVictory(
                      imp.players.map((p) => ({
                        id: p.id,
                        alive: p.alive,
                        role: impSecretsRef.current!.roles[p.id] ?? 'civil',
                      }))
                    );
                    if (victory) {
                      hostPlayersRef.current = finalizeImposteurRoundFs(
                        imp,
                        impSecretsRef.current,
                        hostPlayersRef.current,
                        victory.winnerSide,
                        victory.winReason
                      );
                    } else if (imp.activePlayerId === msg.playerId && imp.stage === 'CLUE_ROUND') {
                      const firstAlive = imp.turnOrder.find((id) =>
                        imp.players.some((p) => p.id === id && p.alive)
                      );
                      imp.activePlayerId = firstAlive ?? null;
                    }
                    nextParty = { game: 'imposteur', imposteur: imp };
                  }
                }
              }

              const standings = buildPublicStandings(
                hostPlayersRef.current,
                curRoom.settings,
                curRoom.phase,
                nextParty
              );
              lastStandingsJsonRef.current = JSON.stringify(standings);
              batch.update(doc(db, 'rooms', code), {
                ...(nextParty !== (curRoom.partyState ?? null) ? { partyState: nextParty } : {}),
                standings,
                hostNow: Date.now(),
                updatedAt: serverTimestamp(),
              });
              try {
                await batch.commit();
              } catch (err) {
                handleFirestoreError(err, OperationType.WRITE, `rooms/${code}`);
              }
              roomDocRef.current = {
                ...curRoom,
                partyState: nextParty,
                standings,
              };
            });
            return;
          }

          case 'reset_session_scores': {
            await enqueueHostPartyWork(async () => {
              const curRoom = roomDocRef.current;
              if (!curRoom) return;
              const resetPlayers = hostPlayersRef.current.map((p) => ({
                ...p,
                sessionScore: 0,
              }));
              const standings = buildPublicStandings(
                resetPlayers,
                curRoom.settings,
                curRoom.phase,
                curRoom.partyState ?? null
              );
              lastStandingsJsonRef.current = JSON.stringify(standings);
              const batch = writeBatch(db);
              for (const p of resetPlayers) {
                batch.update(doc(db, 'rooms', code, 'players', p.id), {
                  sessionScore: 0,
                  updatedAt: serverTimestamp(),
                });
              }
              batch.update(doc(db, 'rooms', code), {
                sessionGamesPlayed: 0,
                standings,
                hostNow: Date.now(),
                updatedAt: serverTimestamp(),
              });
              try {
                await batch.commit();
              } catch (err) {
                handleFirestoreError(err, OperationType.WRITE, `rooms/${code}`);
              }
              hostPlayersRef.current = resetPlayers;
              roomDocRef.current = {
                ...curRoom,
                sessionGamesPlayed: 0,
                standings,
              };
            });
            return;
          }

          case 'force_skip_waiting': {
            const curRoom = roomDocRef.current;
            if (!curRoom) return;
            if (curRoom.phase === 'QUESTION_INTRO' || curRoom.phase === 'QUESTION_ACTIVE' || curRoom.phase === 'QUESTION_REVEAL' || curRoom.phase === 'LEADERBOARD') {
              await advancePhase();
              return;
            }
            if (curRoom.phase !== 'PARTY_ACTIVE' || !curRoom.partyState) return;
            await enqueueHostPartyWork(async () => {
              const latest = roomDocRef.current;
              if (!latest || latest.phase !== 'PARTY_ACTIVE' || !latest.partyState) return;
              const ps = latest.partyState;
              const cfg = normalizePartyConfig(latest.settings.partyConfig);

              if (ps.game === 'mouton') {
                if (ps.mouton.stage === 'WRITING') {
                  const entries: MoutonAnswerEntry[] = hostPlayersRef.current
                    .filter((p) => moutonAnswersRef.current.has(p.id))
                    .map((p) => ({
                      playerId: p.id,
                      playerName: p.name,
                      playerAvatar: p.avatar,
                      rawAnswer: moutonAnswersRef.current.get(p.id)!,
                    }));
                  const nextParty: PartyPublicState = {
                    game: 'mouton',
                    mouton: {
                      ...ps.mouton,
                      groups: autoGroupMoutonAnswers(entries),
                      stageEndsAt: null,
                      stage: 'GROUPING',
                    },
                  };
                  await updateRoomFields(code, { partyState: nextParty });
                  roomDocRef.current = { ...latest, partyState: nextParty };
                }
                return;
              }

              if (ps.game === 'codenames' && (ps.codenames.stage === 'CLUE' || ps.codenames.stage === 'GUESS')) {
                const cn = ps.codenames;
                const nextCn: CodenamesPublicState = {
                  ...cn,
                  logs: [
                    {
                      team: cn.turnTeam,
                      type: 'pass' as const,
                      text: `⏩ Tour passé par la régie (${cn.turnTeam === 'red' ? 'Rouge' : 'Bleu'}).`,
                    },
                    ...cn.logs,
                  ].slice(0, 20),
                  turnTeam: cn.turnTeam === 'red' ? 'blue' : 'red',
                  clueWord: null,
                  clueCount: null,
                  guessesUsedThisTurn: 0,
                  maxGuessesThisTurn: 1,
                  stage: 'CLUE',
                  stageEndsAt:
                    cfg.codenamesTurnTimerSec > 0
                      ? Date.now() + cfg.codenamesTurnTimerSec * 1000
                      : null,
                };
                const nextParty: PartyPublicState = { game: 'codenames', codenames: nextCn };
                await updateRoomFields(code, { partyState: nextParty });
                roomDocRef.current = { ...latest, partyState: nextParty };
                scheduleCodenamesTurnTimerFs(code, nextCn.stageEndsAt);
                return;
              }

              if (ps.game === 'loup_garou') {
                await ensureHostSecretsLoaded(code);
                if (!lgSecretsRef.current) return;
                const lg: LoupGarouPublicState = {
                  ...ps.loupGarou,
                  players: ps.loupGarou.players.map((p) => ({ ...p })),
                  dawnEvents: [...ps.loupGarou.dawnEvents],
                };
                const secrets = lgSecretsRef.current;
                if (lg.stage === 'ROLE_REVEAL') {
                  lgBeginNightFs(lg, secrets, cfg, false);
                } else if (lg.stage === 'DAY_VOTE') {
                  lg.dayVoteSummary = { outcome: 'spared' };
                  lg.dayVoteResult = '⏩ Vote clôturé par la régie : personne n’est éliminé.';
                  lg.stageEndsAt = null;
                  lg.stage = 'DAY_VOTE_REVEAL';
                } else if (lg.stage === 'DAY_VOTE_REVEAL' || lg.stage === 'DAWN') {
                  lgBeginNightFs(lg, secrets, cfg, true);
                } else if (lg.stage === 'HUNTER_SHOT') {
                  lg.pendingHunterId = null;
                  if (secrets.afterHunterStage === 'DAWN') {
                    lg.stage = 'DAWN';
                    lg.stageEndsAt = null;
                  } else {
                    lgBeginNightFs(lg, secrets, cfg, true);
                  }
                } else if (lg.stage !== 'PODIUM') {
                  lgForceDefaultForRoleTimeoutFs(lg, secrets);
                  lgResolveNightToDawnFs(lg, secrets, cfg, false);
                }
                lgSecretsRef.current = secrets;
                await syncLgSecretsDoc(code, user.uid, secrets);
                const nextParty: PartyPublicState = { game: 'loup_garou', loupGarou: lg };
                const standings = buildPublicStandings(
                  hostPlayersRef.current,
                  latest.settings,
                  'PARTY_ACTIVE',
                  nextParty
                );
                lastStandingsJsonRef.current = JSON.stringify(standings);
                await updateRoomFields(code, { partyState: nextParty, standings });
                roomDocRef.current = { ...latest, partyState: nextParty, standings };
                if ((lg.stage as LoupGarouStage) === 'NIGHT_WOLFY') {
                  scheduleLgWolfyTimerFs(code, user.uid, lg.stageEndsAt);
                } else {
                  scheduleLgRitualTimerFs(code, user.uid, lg.ritual);
                }
                return;
              }

              if (ps.game === 'qui_suis_je' && ps.quiSuisJe.stage === 'PLAYING') {
                const qs = {
                  ...ps.quiSuisJe,
                  turnOrder: [...ps.quiSuisJe.turnOrder],
                  players: ps.quiSuisJe.players.map((p) => ({ ...p })),
                };
                if (qs.turnOrder.length > 0) {
                  const curIdx = qs.activePlayerId ? qs.turnOrder.indexOf(qs.activePlayerId) : -1;
                  const nextIdx = curIdx >= 0 ? (curIdx + 1) % qs.turnOrder.length : 0;
                  qs.activePlayerId = qs.turnOrder[nextIdx] ?? null;
                  const timerSec = qs.turnTimerSec ?? cfg.qsTurnTimerSec;
                  qs.stageEndsAt = timerSec > 0 ? Date.now() + timerSec * 1000 : null;
                  const nextParty: PartyPublicState = { game: 'qui_suis_je', quiSuisJe: qs };
                  await updateRoomFields(code, { partyState: nextParty });
                  roomDocRef.current = { ...latest, partyState: nextParty };
                }
                return;
              }

              if (ps.game === 'imposteur') {
                await ensureHostSecretsLoaded(code);
                if (!impSecretsRef.current) return;
                const imp: ImposteurPublicState = {
                  ...ps.imposteur,
                  turnOrder: [...ps.imposteur.turnOrder],
                  clues: [...ps.imposteur.clues],
                  players: ps.imposteur.players.map((p) => ({ ...p })),
                };
                const secrets = impSecretsRef.current;
                if (imp.stage === 'WORD_REVEAL') {
                  const firstAlive = imp.turnOrder.find((id) =>
                    imp.players.some((p) => p.id === id && p.alive)
                  );
                  secrets.clueTurnIdx = 0;
                  imp.clueRoundNumber = Math.max(1, imp.clueRoundNumber || 1);
                  imp.activePlayerId = firstAlive ?? null;
                  imp.stage = 'CLUE_ROUND';
                } else if (imp.stage === 'CLUE_ROUND') {
                  secrets.votes = {};
                  imp.players.forEach((p) => {
                    p.hasVoted = false;
                  });
                  imp.voteRound = 1;
                  imp.voteRunoffIds = null;
                  imp.voteBreakdown = null;
                  imp.voteResult = null;
                  imp.voteSummary = null;
                  imp.activePlayerId = null;
                  imp.stage = 'DISCUSSION_VOTE';
                  imp.stageEndsAt =
                    cfg.imposteurVoteTimerSec > 0
                      ? Date.now() + cfg.imposteurVoteTimerSec * 1000
                      : null;
                } else if (imp.stage === 'DISCUSSION_VOTE') {
                  imp.voteSummary = { outcome: 'spared' };
                  imp.voteResult = '⏩ Vote passé par la régie.';
                  imp.stageEndsAt = null;
                  imp.stage = 'VOTE_REVEAL';
                } else if (imp.stage === 'VOTE_REVEAL' || imp.stage === 'MR_WHITE_GUESS') {
                  const nextPatches = advanceImposteurNextWordRoundFs(imp, secrets, cfg);
                  const pBatch = writeBatch(db);
                  for (const np of nextPatches) {
                    pBatch.update(doc(db, 'rooms', code, 'players', np.playerId), {
                      ...np.patch,
                      updatedAt: serverTimestamp(),
                    });
                  }
                  await pBatch.commit();
                }
                impSecretsRef.current = secrets;
                await syncImpSecretsDoc(code, user.uid, secrets);
                const nextParty: PartyPublicState = { game: 'imposteur', imposteur: imp };
                await updateRoomFields(code, { partyState: nextParty });
                roomDocRef.current = { ...latest, partyState: nextParty };
                return;
              }

              await ensureHostSecretsLoaded(code);
              const ng = newGameSecretsRef.current;
              if (!ng) return;
              const connectedIds = new Set(
                hostPlayersRef.current
                  .filter((p) => p.connected && !p.spectator)
                  .map((p) => p.id)
              );
              let changed = false;
              let nextParty: PartyPublicState | null = null;
              let finalScores: Record<string, number> | undefined;
              if (ng.game === 'time_bomb') {
                const st = ng.data.publicState;
                if (st.stage === 'ROLE_REVEAL') {
                  const res = applyTimeBombAction(ng.data, null, true, { type: 'tb_deal_round' }, cfg, connectedIds);
                  changed = res.changed;
                  finalScores = res.winnerScores;
                } else if (st.stage === 'DEAL_PEEK') {
                  const res = applyTimeBombAction(ng.data, null, true, { type: 'tb_start_cuts' }, cfg, connectedIds);
                  changed = res.changed;
                  finalScores = res.winnerScores;
                } else if (st.stage === 'CUTTING') {
                  const cut = pickTimeBombTimeoutCut(ng.data);
                  if (cut) {
                    const res = applyTimeBombAction(
                      ng.data,
                      null,
                      true,
                      { type: 'tb_cut_card', targetPlayerId: cut.targetPlayerId, cardIndex: cut.cardIndex },
                      cfg,
                      connectedIds
                    );
                    changed = res.changed;
                    finalScores = res.winnerScores;
                  }
                }
                if (changed) nextParty = { game: 'time_bomb', timeBomb: ng.data.publicState };
              } else if (ng.game === 'gartic_phone') {
                changed = applyGarticPhoneAction(ng.data, null, true, cfg, { type: 'gp_advance_stage' }, connectedIds);
                if (changed) nextParty = { game: 'gartic_phone', garticPhone: ng.data.publicState };
              } else if (ng.game === 'fake_artist') {
                const st = ng.data.publicState;
                const actionMsg: ClientMessage =
                  st.stage === 'ROLE_REVEAL'
                    ? { type: 'fa_start_drawing' }
                    : st.stage === 'VOTING'
                      ? { type: 'fa_resolve_vote' }
                      : { type: 'fa_submit_stroke', points: [] };
                const res = applyFakeArtistAction(ng.data, null, true, cfg, actionMsg, connectedIds);
                changed = res.changed;
                finalScores = res.winnerScores;
                if (changed) nextParty = { game: 'fake_artist', fakeArtist: ng.data.publicState };
              } else if (ng.game === 'jackbox') {
                const actionMsg: ClientMessage =
                  ng.data.publicState.stage === 'WRITING'
                    ? { type: 'jb_start_voting' }
                    : { type: 'jb_next_step' };
                const res = applyJackboxAction(ng.data, null, true, cfg, actionMsg, connectedIds);
                changed = res.changed;
                finalScores = res.finalScores;
                if (changed) nextParty = { game: 'jackbox', jackbox: ng.data.publicState };
              } else if (ng.game === 'blooket') {
                const res = applyBlooketAction(ng.data, null, true, { type: 'bk_finish_game' });
                changed = res.changed;
                finalScores = res.finalScores;
                if (changed) nextParty = { game: 'blooket', blooket: ng.data.publicState };
              }

              if (!changed || !nextParty) return;
              if (finalScores) {
                hostPlayersRef.current = hostPlayersRef.current.map((p) => ({
                  ...p,
                  score: finalScores![p.id] ?? p.score,
                }));
              }
              const pBatch = writeBatch(db);
              for (const p of hostPlayersRef.current) {
                pBatch.update(
                  doc(db, 'rooms', code, 'players', p.id),
                  packPlayerPatch({
                    score: p.score,
                    ngPrivate: stripUndefinedDeep(projectNewGamePrivateForPlayer(ng, p.id)),
                    updatedAt: serverTimestamp(),
                  })
                );
              }
              await pBatch.commit();
              await syncNewGameSecretsDoc(code, user.uid, ng);
              const sanitizedParty = stripUndefinedDeep(nextParty);
              const standings = buildPublicStandings(
                hostPlayersRef.current,
                latest.settings,
                'PARTY_ACTIVE',
                sanitizedParty
              );
              lastStandingsJsonRef.current = JSON.stringify(standings);
              await updateRoomFields(code, { partyState: sanitizedParty, standings });
              roomDocRef.current = { ...latest, partyState: sanitizedParty, standings };
              scheduleNewGameStageTimerFs(code, user.uid);
            });
            return;
          }

          case 'kick_player': {
            await enqueueHostPartyWork(async () => {
              const pPath = `rooms/${code}/players/${msg.playerId}`;
              try {
                await deleteDoc(doc(db, 'rooms', code, 'players', msg.playerId));
                hostPlayersRef.current = hostPlayersRef.current.filter(
                  (p) => p.id !== msg.playerId
                );
              } catch (err) {
                handleFirestoreError(err, OperationType.DELETE, pPath);
              }
            });
            return;
          }
        }
        return;
      }

      if (role === 'player') {
        const uid = user.uid;
        const pRef = doc(db, 'rooms', code, 'players', uid);
        const pPath = `rooms/${code}/players/${uid}`;
        const me = myPlayerDocRef.current;
        if (me?.spectator && msg.type !== 'send_reaction') return;

        switch (msg.type) {
          case 'select_team': {
            if (room.phase !== 'LOBBY' || !room.settings.teamMode) return;
            const activeTeams = getActiveTeamIds(room.settings.teamCount);
            if (!activeTeams.includes(msg.teamId)) return;
            try {
              await updateDoc(pRef, {
                teamId: msg.teamId,
                updatedAt: serverTimestamp(),
              });
            } catch (err) {
              handleFirestoreError(err, OperationType.UPDATE, pPath);
            }
            return;
          }

          case 'set_ready': {
            if (room.phase !== 'LOBBY' && room.phase !== 'QUESTION_INTRO') return;
            try {
              await updateDoc(pRef, {
                ready: Boolean(msg.ready),
                updatedAt: serverTimestamp(),
              });
            } catch (err) {
              handleFirestoreError(err, OperationType.UPDATE, pPath);
            }
            return;
          }

          case 'place_bet': {
            if (room.phase !== 'QUESTION_INTRO' || room.specialRound !== 'bet') {
              return;
            }
            if (me?.eliminated) return;
            try {
              await updateDoc(pRef, {
                betDouble: Boolean(msg.double),
                betLocked: true,
                updatedAt: serverTimestamp(),
              });
            } catch (err) {
              handleFirestoreError(err, OperationType.UPDATE, pPath);
            }
            return;
          }

          case 'submit_answer': {
            if (room.phase !== 'QUESTION_ACTIVE') return;
            if (msg.questionIndex !== room.currentQuestionIndex) return;
            if (!me || me.eliminated || me.answeredCurrent) return;
            const maxOpt = room.currentQuestion?.options.length ?? 4;
            if (msg.answerIndex < 0 || msg.answerIndex >= maxOpt) return;
            if (me.eliminatedOptionsCurrent?.includes(msg.answerIndex)) return;
            try {
              await updateDoc(pRef, {
                answeredCurrent: true,
                passedSubsidiary: false,
                lastAnswerIndex: msg.answerIndex,
                answerAtMs: Date.now(),
                updatedAt: serverTimestamp(),
              });
            } catch (err) {
              handleFirestoreError(err, OperationType.UPDATE, pPath);
            }
            return;
          }

          case 'pass_subsidiary': {
            if (room.phase !== 'QUESTION_ACTIVE' || !room.isSubsidiary) return;
            if (msg.questionIndex !== room.currentQuestionIndex) return;
            if (!me || me.eliminated || me.answeredCurrent) return;
            try {
              await updateDoc(pRef, {
                answeredCurrent: true,
                passedSubsidiary: true,
                lastAnswerIndex: null,
                answerAtMs: Date.now(),
                updatedAt: serverTimestamp(),
              });
            } catch (err) {
              handleFirestoreError(err, OperationType.UPDATE, pPath);
            }
            return;
          }

          case 'use_joker': {
            if (room.phase !== 'QUESTION_ACTIVE' || !room.settings.jokersEnabled) return;
            if (msg.questionIndex !== room.currentQuestionIndex) return;
            if (!me || me.eliminated || me.answeredCurrent) return;
            if (msg.joker === '5050') {
              if (
                me.joker5050Remaining <= 0 ||
                me.eliminatedOptionsCurrent.length > 0 ||
                (room.currentQuestion?.options.length ?? 4) <= 2
              ) {
                return;
              }
              try {
                await updateDoc(pRef, {
                  joker5050RequestedQuestion: msg.questionIndex,
                  updatedAt: serverTimestamp(),
                });
              } catch (err) {
                handleFirestoreError(err, OperationType.UPDATE, pPath);
              }
            } else if (msg.joker === 'shield') {
              if (me.jokerShieldRemaining <= 0 || me.activeShieldCurrent) return;
              try {
                await updateDoc(pRef, {
                  jokerShieldRequestedQuestion: msg.questionIndex,
                  updatedAt: serverTimestamp(),
                });
              } catch (err) {
                handleFirestoreError(err, OperationType.UPDATE, pPath);
              }
            }
            return;
          }

          // --- MOUTON MOUTON PLAYER SUBMIT ---
          case 'mouton_submit': {
            if (
              room.phase !== 'PARTY_ACTIVE' ||
              room.partyState?.game !== 'mouton' ||
              room.partyState.mouton.stage !== 'WRITING'
            ) {
              return;
            }
            const clean = String(msg.answer || '').trim().slice(0, 80);
            if (!clean) return;
            try {
              await updateDoc(
                pRef,
                packPlayerPatch({
                  moutonAnswer: clean,
                  updatedAt: serverTimestamp(),
                })
              );
            } catch (err) {
              handleFirestoreError(err, OperationType.UPDATE, pPath);
            }
            return;
          }

          // --- CODE NAME PLAYER TEAM / SPY / GAME ACTIONS ---
          case 'codenames_set_team': {
            if (
              room.activeGame !== 'codenames' ||
              (room.phase !== 'LOBBY' && room.phase !== 'PARTY_ACTIVE')
            ) {
              return;
            }
            try {
              await updateDoc(pRef, {
                partyTeam: msg.team,
                partyRole: me?.partyRole ?? 'agent',
                updatedAt: serverTimestamp(),
              });
            } catch (err) {
              handleFirestoreError(err, OperationType.UPDATE, pPath);
            }
            return;
          }

          case 'codenames_toggle_spymaster': {
            if (
              room.activeGame !== 'codenames' ||
              (room.phase !== 'LOBBY' && room.phase !== 'PARTY_ACTIVE')
            ) {
              return;
            }
            const nextRole: 'spymaster' | 'agent' =
              me?.partyRole === 'spymaster' ? 'agent' : 'spymaster';
            try {
              await updateDoc(pRef, {
                partyTeam: me?.partyTeam ?? 'red',
                partyRole: nextRole,
                updatedAt: serverTimestamp(),
              });
            } catch (err) {
              handleFirestoreError(err, OperationType.UPDATE, pPath);
            }
            return;
          }

          case 'codenames_give_clue': {
            if (
              room.phase !== 'PARTY_ACTIVE' ||
              room.partyState?.game !== 'codenames' ||
              room.partyState.codenames.stage !== 'CLUE'
            ) {
              return;
            }
            const word = String(msg.word || '').trim().toUpperCase().slice(0, 30);
            if (!word) return;
            const count = Math.max(0, Math.min(9, Math.round(Number(msg.count) || 0)));
            try {
              await updateDoc(
                pRef,
                packPlayerPatch({
                  cnClueWord: word,
                  cnClueCount: count,
                  cnGuessIndex: null,
                  cnActionType: 'clue',
                  cnActionNonce: nextPlayerNonce(),
                  updatedAt: serverTimestamp(),
                })
              );
            } catch (err) {
              handleFirestoreError(err, OperationType.UPDATE, pPath);
            }
            return;
          }

          case 'codenames_guess': {
            if (
              room.phase !== 'PARTY_ACTIVE' ||
              room.partyState?.game !== 'codenames' ||
              room.partyState.codenames.stage !== 'GUESS'
            ) {
              return;
            }
            if (msg.cardIndex < 0 || msg.cardIndex > 24) return;
            try {
              await updateDoc(
                pRef,
                packPlayerPatch({
                  cnClueWord: null,
                  cnClueCount: null,
                  cnGuessIndex: msg.cardIndex,
                  cnActionType: 'guess',
                  cnActionNonce: nextPlayerNonce(),
                  updatedAt: serverTimestamp(),
                })
              );
            } catch (err) {
              handleFirestoreError(err, OperationType.UPDATE, pPath);
            }
            return;
          }

          case 'codenames_end_turn': {
            if (
              room.phase !== 'PARTY_ACTIVE' ||
              room.partyState?.game !== 'codenames' ||
              (room.partyState.codenames.stage !== 'GUESS' &&
                room.partyState.codenames.stage !== 'CLUE')
            ) {
              return;
            }
            try {
              await updateDoc(
                pRef,
                packPlayerPatch({
                  cnClueWord: null,
                  cnClueCount: null,
                  cnGuessIndex: null,
                  cnActionType: 'end_turn',
                  cnActionNonce: nextPlayerNonce(),
                  updatedAt: serverTimestamp(),
                })
              );
            } catch (err) {
              handleFirestoreError(err, OperationType.UPDATE, pPath);
            }
            return;
          }

          // --- LOUP-GAROU PLAYER ACTIONS ---
          case 'lg_ack_role': {
            if (
              room.phase !== 'PARTY_ACTIVE' ||
              room.partyState?.game !== 'loup_garou' ||
              room.partyState.loupGarou.stage !== 'ROLE_REVEAL'
            ) {
              return;
            }
            try {
              await updateDoc(
                pRef,
                packPlayerPatch({
                  lgRoleAcked: true,
                  updatedAt: serverTimestamp(),
                })
              );
            } catch (err) {
              handleFirestoreError(err, OperationType.UPDATE, pPath);
            }
            return;
          }

          case 'lg_night_action': {
            if (room.phase !== 'PARTY_ACTIVE' || room.partyState?.game !== 'loup_garou') {
              return;
            }
            try {
              await updateDoc(
                pRef,
                packPlayerPatch({
                  lgNightTargetId: msg.targetId,
                  lgNightTarget2Id: msg.target2Id ?? null,
                  lgWitchAction: null,
                  lgActionNonce: nextPlayerNonce(),
                  updatedAt: serverTimestamp(),
                })
              );
            } catch (err) {
              handleFirestoreError(err, OperationType.UPDATE, pPath);
            }
            return;
          }

          case 'lg_witch_action': {
            if (
              room.phase !== 'PARTY_ACTIVE' ||
              room.partyState?.game !== 'loup_garou' ||
              (room.partyState.loupGarou.stage !== 'NIGHT_SORCIERE' &&
                room.partyState.loupGarou.stage !== 'NIGHT_WOLFY')
            ) {
              return;
            }
            try {
              await updateDoc(
                pRef,
                packPlayerPatch({
                  lgWitchAction: msg.action,
                  lgNightTargetId: msg.poisonTargetId ?? null,
                  lgNightTarget2Id: null,
                  lgActionNonce: nextPlayerNonce(),
                  updatedAt: serverTimestamp(),
                })
              );
            } catch (err) {
              handleFirestoreError(err, OperationType.UPDATE, pPath);
            }
            return;
          }

          case 'lg_wolf_propose': {
            if (
              room.phase !== 'PARTY_ACTIVE' ||
              room.partyState?.game !== 'loup_garou' ||
              (room.partyState.loupGarou.stage !== 'NIGHT_LOUPS' &&
                room.partyState.loupGarou.stage !== 'NIGHT_WOLFY')
            ) {
              return;
            }
            const allowedSignals: LgWolfSignal[] = ['target', 'ok', 'risky', 'switch'];
            const nextSignal: LgWolfSignal | null =
              msg.signal && allowedSignals.includes(msg.signal)
                ? msg.signal
                : (me?.lgWolfSignal ?? 'target');
            const nextNote =
              msg.note !== undefined
                ? String(msg.note || '').trim().slice(0, 40) || null
                : (me?.lgWolfDraftNote ?? null);
            try {
              await updateDoc(
                pRef,
                packPlayerPatch({
                  lgWolfDraftTargetId: msg.targetId ?? null,
                  lgWolfSignal: nextSignal,
                  lgWolfDraftNote: nextNote,
                  lgWolfProposeNonce: nextPlayerNonce(),
                  updatedAt: serverTimestamp(),
                })
              );
            } catch (err) {
              handleFirestoreError(err, OperationType.UPDATE, pPath);
            }
            return;
          }

          case 'lg_day_vote': {
            if (
              room.phase !== 'PARTY_ACTIVE' ||
              room.partyState?.game !== 'loup_garou' ||
              room.partyState.loupGarou.stage !== 'DAY_VOTE'
            ) {
              return;
            }
            const runoffIds = room.partyState.loupGarou.dayVoteRunoffIds;
            if (
              msg.targetId !== 'skip' &&
              runoffIds &&
              runoffIds.length > 0 &&
              !runoffIds.includes(msg.targetId)
            ) {
              return;
            }
            try {
              await updateDoc(
                pRef,
                packPlayerPatch({
                  lgNightTargetId: msg.targetId,
                  lgNightTarget2Id: null,
                  lgWitchAction: null,
                  lgMyDayVoteTargetId: msg.targetId,
                  lgActionNonce: nextPlayerNonce(),
                  updatedAt: serverTimestamp(),
                })
              );
            } catch (err) {
              handleFirestoreError(err, OperationType.UPDATE, pPath);
            }
            return;
          }

          case 'lg_hunter_shoot': {
            if (
              room.phase !== 'PARTY_ACTIVE' ||
              room.partyState?.game !== 'loup_garou' ||
              room.partyState.loupGarou.stage !== 'HUNTER_SHOT'
            ) {
              return;
            }
            try {
              await updateDoc(
                pRef,
                packPlayerPatch({
                  lgNightTargetId: msg.targetId,
                  lgNightTarget2Id: null,
                  lgWitchAction: null,
                  lgActionNonce: nextPlayerNonce(),
                  updatedAt: serverTimestamp(),
                })
              );
            } catch (err) {
              handleFirestoreError(err, OperationType.UPDATE, pPath);
            }
            return;
          }

          case 'qs_next_turn': {
            if (
              room.phase !== 'PARTY_ACTIVE' ||
              room.partyState?.game !== 'qui_suis_je' ||
              room.partyState.quiSuisJe.stage !== 'PLAYING'
            ) {
              return;
            }
            const cfg = normalizePartyConfig(room.settings.partyConfig);
            const allowSelfNext =
              room.partyState.quiSuisJe.allowSelfNextTurn ?? cfg.qsAllowSelfNextTurn;
            if (!allowSelfNext && room.partyState.quiSuisJe.activePlayerId !== uid) {
              return;
            }
            try {
              await updateDoc(
                pRef,
                packPlayerPatch({
                  qsActionType: 'next_turn',
                  qsActionNonce: nextPlayerNonce(),
                  updatedAt: serverTimestamp(),
                })
              );
            } catch (err) {
              handleFirestoreError(err, OperationType.UPDATE, pPath);
            }
            return;
          }

          // --- L'IMPOSTEUR PLAYER ACTIONS ---
          case 'imp_ack_role': {
            if (
              room.phase !== 'PARTY_ACTIVE' ||
              room.partyState?.game !== 'imposteur' ||
              room.partyState.imposteur.stage !== 'WORD_REVEAL'
            ) {
              return;
            }
            try {
              await updateDoc(
                pRef,
                packPlayerPatch({
                  impRoleAcked: true,
                  updatedAt: serverTimestamp(),
                })
              );
            } catch (err) {
              handleFirestoreError(err, OperationType.UPDATE, pPath);
            }
            return;
          }

          case 'imp_submit_clue': {
            if (
              room.phase !== 'PARTY_ACTIVE' ||
              room.partyState?.game !== 'imposteur' ||
              room.partyState.imposteur.stage !== 'CLUE_ROUND' ||
              room.partyState.imposteur.activePlayerId !== uid
            ) {
              return;
            }
            const clean = String(msg.clue || '').trim().slice(0, 48);
            if (room.partyState.imposteur.clueMode === 'written' && !clean) return;
            try {
              await updateDoc(
                pRef,
                packPlayerPatch({
                  impClueText: clean || '🗣️ Indice donné à l’oral',
                  impActionType: 'clue',
                  impActionNonce: nextPlayerNonce(),
                  updatedAt: serverTimestamp(),
                })
              );
            } catch (err) {
              handleFirestoreError(err, OperationType.UPDATE, pPath);
            }
            return;
          }

          case 'imp_vote': {
            if (
              room.phase !== 'PARTY_ACTIVE' ||
              room.partyState?.game !== 'imposteur' ||
              room.partyState.imposteur.stage !== 'DISCUSSION_VOTE'
            ) {
              return;
            }
            const runoffIds = room.partyState.imposteur.voteRunoffIds;
            if (
              msg.targetId !== 'skip' &&
              runoffIds &&
              runoffIds.length > 0 &&
              !runoffIds.includes(msg.targetId)
            ) {
              return;
            }
            try {
              await updateDoc(
                pRef,
                packPlayerPatch({
                  impVoteTargetId: msg.targetId,
                  impMyVoteTargetId: msg.targetId,
                  impActionType: 'vote',
                  impActionNonce: nextPlayerNonce(),
                  updatedAt: serverTimestamp(),
                })
              );
            } catch (err) {
              handleFirestoreError(err, OperationType.UPDATE, pPath);
            }
            return;
          }

          case 'imp_mr_white_guess': {
            if (
              room.phase !== 'PARTY_ACTIVE' ||
              room.partyState?.game !== 'imposteur' ||
              room.partyState.imposteur.stage !== 'MR_WHITE_GUESS' ||
              room.partyState.imposteur.pendingMrWhiteId !== uid
            ) {
              return;
            }
            const guess = String(msg.guess || '').trim().slice(0, 50);
            if (!guess) return;
            try {
              await updateDoc(
                pRef,
                packPlayerPatch({
                  impMrWhiteGuess: guess,
                  impActionType: 'mr_white_guess',
                  impActionNonce: nextPlayerNonce(),
                  updatedAt: serverTimestamp(),
                })
              );
            } catch (err) {
              handleFirestoreError(err, OperationType.UPDATE, pPath);
            }
            return;
          }

          // --- 5 NEW PARTY GAMES PLAYER ACTIONS ---
          case 'tb_ack_role':
          case 'tb_ack_hand':
          case 'tb_cut_card':
          case 'gp_submit_write':
          case 'gp_submit_draw':
          case 'gp_submit_guess':
          case 'fa_ack_role':
          case 'fa_submit_stroke':
          case 'fa_vote':
          case 'fa_fake_guess':
          case 'jb_submit_answers':
          case 'jb_vote':
          case 'bk_answer':
          case 'bk_pick_chest':
          case 'bk_pick_target': {
            if (room.phase !== 'PARTY_ACTIVE' || !room.partyState) return;
            const { type, ...rest } = msg;
            try {
              await updateDoc(
                pRef,
                packPlayerPatch({
                  ngType: type,
                  ngPayload: rest,
                  ngNonce: nextPlayerNonce(),
                  updatedAt: serverTimestamp(),
                })
              );
            } catch (err) {
              handleFirestoreError(err, OperationType.UPDATE, pPath);
            }
            return;
          }

          case 'send_reaction': {
            if (!me) return;
            const nowMs = Date.now();
            if (nowMs - lastReactionSentAtRef.current < 1500) return;
            const text = msg.text.trim().slice(0, BLUEPRINT_LIMITS.REACTION_TEXT_MAX);
            if (!text) return;
            lastReactionSentAtRef.current = nowMs;
            const rId = `r-${nowMs}-${Math.random().toString(36).slice(2, 7)}`;
            const rPath = `rooms/${code}/reactions/${rId}`;
            const lightAvatar = me.avatar.startsWith('data:image/') ? '✨' : me.avatar;
            try {
              await setDoc(doc(db, 'rooms', code, 'reactions', rId), {
                uid,
                roomCode: code,
                roomHostUid: room.hostUid,
                playerName: me.name,
                playerAvatar: lightAvatar,
                text,
                createdAt: serverTimestamp(),
              });
            } catch (err) {
              handleFirestoreError(err, OperationType.CREATE, rPath);
            }
            return;
          }
        }
      }
      } catch (err) {
        console.error('sendMessage error:', err);
        setErrorMessage(formatFirestoreActionError(err));
      }
    },
    [
      activeRoomCode,
      advanceLgRitualBeatHostFs,
      advancePhase,
      clearHostTimer,
      ensureHostSecretsLoaded,
      initImposteurRoundFs,
      role,
      scheduleCodenamesTurnTimerFs,
      scheduleLgRitualTimerFs,
      scheduleLgWolfyTimerFs,
      scheduleNewGameStageTimerFs,
      scheduleRevealAdvance,
      startCodenamesBoardFs,
      startQuestionIntro,
      syncImpSecretsDoc,
      syncLgSecretsDoc,
      syncNewGameSecretsDoc,
      syncQsSecretsDoc,
      updateRoomFields,
    ]
  );

  const clearError = useCallback(() => setErrorMessage(null), []);

  return {
    authReady,
    firebaseUser,
    authLoading,
    creatingRoom,
    role,
    playerId,
    roomState,
    serverOffsetMs,
    errorMessage,
    reactions,
    signInGoogle,
    createRoom,
    joinRoom,
    watchTv,
    leaveTable,
    sendMessage,
    clearError,
  };
}

function buildPublicStandingsForHostView(
  players: FirestorePlayerRecord[],
  settings: RoomSettings,
  phase: GamePhase,
  partyState?: PartyPublicState | null
): Player[] {
  const hideOtherScores =
    !settings.showIntermediateLeaderboard &&
    phase !== 'PODIUM' &&
    phase !== 'PARTY_ACTIVE';
  const list = players.map((p) => ({
    id: p.id,
    name: p.name,
    avatar: p.avatar,
    teamId: settings.teamMode ? p.teamId : null,
    ready: p.ready,
    score: hideOtherScores ? 0 : p.score,
    sessionScore: p.sessionScore ?? 0,
    spectator: Boolean(p.spectator),
    streak: hideOtherScores ? 0 : p.streak,
    lastPointsEarned: hideOtherScores ? 0 : p.lastPointsEarned,
    lastAnswerCorrect: hideOtherScores ? null : p.lastAnswerCorrect,
    lastAnswerIndex:
      phase === 'QUESTION_REVEAL' || phase === 'LEADERBOARD' || phase === 'PODIUM'
        ? p.lastAnswerIndex
        : null,
    answeredCurrent: p.answeredCurrent,
    betDouble: phase !== 'QUESTION_INTRO' ? p.betDouble : false,
    betLocked: p.betLocked,
    eliminated: p.eliminated,
    eliminatedAtQuestion: p.eliminatedAtQuestion,
    passedSubsidiary: p.passedSubsidiary,
    joker5050Remaining: p.joker5050Remaining,
    jokerShieldRemaining: p.jokerShieldRemaining,
    activeShieldCurrent: false,
    eliminatedOptionsCurrent: [],
    connected: p.connected,
    partyTeam: p.partyTeam ?? null,
    partyRole: p.partyRole ?? null,
    lgAlive:
      partyState?.game === 'loup_garou'
        ? (partyState.loupGarou.players.find((x) => x.id === p.id)?.alive ?? true)
        : true,
    ...(phase === 'PODIUM' ? { answerHistory: p.answerHistory ?? [] } : {}),
  }));

  if (hideOtherScores) return list;

  if (settings.suddenDeathEnabled && phase === 'PODIUM') {
    return list.sort((a, b) => {
      if (a.eliminated !== b.eliminated) return a.eliminated ? 1 : -1;
      const aRound = a.eliminatedAtQuestion ?? 999999;
      const bRound = b.eliminatedAtQuestion ?? 999999;
      if (aRound !== bRound) return bRound - aRound;
      return b.score - a.score;
    });
  }

  return list.sort((a, b) => b.score - a.score);
}
