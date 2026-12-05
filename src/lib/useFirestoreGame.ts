import { useCallback, useEffect, useRef, useState } from 'react';
import { onAuthStateChanged, type User } from 'firebase/auth';
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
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
  type LgDayVoteBreakdownEntry,
  type LgWolfProposal,
  type LgWolfSignal,
  type LoupGarouPublicState,
  type LoupGarouRoleId,
  type LoupGarouStage,
  type MoutonAnswerEntry,
  type MoutonPublicState,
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
  assignLoupGarouRoles,
  autoGroupMoutonAnswers,
  evaluateLoupGarouVictory,
  evaluateMoutonGroups,
  generateCodenamesBoard,
  LOUP_GAROU_ROLES_META,
  MOUTON_PROMPTS,
  shuffleQuiSuisJeDeck,
} from '../../shared/partyData';
import { buildSpecialRoundSchedule } from '../../shared/specialRounds';
import {
  auth,
  BLUEPRINT_LIMITS,
  db,
  formatFirebaseAuthError,
  handleFirestoreError,
  OperationType,
  signInWithGoogle,
} from './firebase';
import type { SessionRole } from './useGameSocket';

interface SavedFirestoreSession {
  role: 'host' | 'player';
  roomCode: string;
  playerId?: string;
}

interface FirestoreLgSecrets {
  roles: Record<string, LoupGarouRoleId>;
  lovers: [string, string] | null;
  witchHealAvailable: boolean;
  witchPoisonAvailable: boolean;
  wolfVotes: Record<string, string>;
  wolfProposals: Record<string, { targetId: string | null; signal: LgWolfSignal | null }>;
  dayVotes: Record<string, string | 'skip'>;
  pendingVictimId: string | null;
  witchSaved: boolean;
  poisonTargetId: string | null;
  peekInfoByPlayer: Record<string, string>;
  afterHunterStage: 'DAWN' | 'NIGHT';
}

interface FirestoreQsSecrets {
  assignments: Record<string, { character: string; category: string }>;
  foundWordsByPlayer: Record<string, string[]>;
  deck: Array<{ name: string; category: string }>;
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
  lgRoleAcked?: boolean | null;
  lgNightTargetId?: string | null;
  lgNightTarget2Id?: string | null;
  lgWitchAction?: 'save' | 'poison' | 'skip' | null;
  lgActionNonce?: number | null;
  lgWolfDraftTargetId?: string | null;
  lgWolfSignal?: LgWolfSignal | null;
  lgWolfProposeNonce?: number | null;
  lgWolfProposals?: LgWolfProposal[] | null;
  lgWolfConsensus?: { targetId: string | null; targetName: string | null; aligned: boolean } | null;
  lgMyDayVoteTargetId?: string | 'skip' | null;
  qsVisibleOthers?: QuiSuisJeVisibleOther[] | null;
  qsFoundWords?: string[] | null;
  qsActionType?: 'next_turn' | null;
  qsActionNonce?: number | null;
  createdAt?: unknown;
  updatedAt?: unknown;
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
  if (copy.length === 0) return { list: copy, changedIds };

  if (forceRebalance) {
    const idxs = shuffleNumberArray(copy.length);
    let assignedRedSpy = false;
    let assignedBlueSpy = false;
    idxs.forEach((origIdx, i) => {
      const p = copy[origIdx];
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

  for (const p of copy) {
    if (!p.partyTeam) {
      const reds = copy.filter((x) => x.partyTeam === 'red').length;
      const blues = copy.filter((x) => x.partyTeam === 'blue').length;
      p.partyTeam = reds <= blues ? 'red' : 'blue';
      changedIds.add(p.id);
    }
    if (!p.partyRole) {
      p.partyRole = 'agent';
      changedIds.add(p.id);
    }
  }

  for (const team of ['red', 'blue'] as const) {
    const members = copy.filter((p) => p.partyTeam === team);
    const spymasters = members.filter((p) => p.partyRole === 'spymaster');
    if (members.length > 0 && spymasters.length === 0) {
      members[0].partyRole = 'spymaster';
      changedIds.add(members[0].id);
    }
  }

  return { list: copy, changedIds };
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
    'NIGHT_VOYANTE',
    'NIGHT_LOUPS',
    'NIGHT_SORCIERE',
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
    }
  }
  return 'RESOLVE_DAWN';
}

function lgApplyKillsAndCheckEndFs(
  lg: LoupGarouPublicState,
  secrets: FirestoreLgSecrets,
  initialKills: Array<{ playerId: string; cause: string }>,
  afterHunterStage: 'DAWN' | 'NIGHT'
): { triggeredHunter: boolean; ended: boolean; events: string[] } {
  const events: string[] = [];
  const deadThisStep: string[] = [];

  const markDead = (pid: string, cause: string) => {
    const target = lg.players.find((p) => p.id === pid);
    if (!target || !target.alive) return;
    const roleId = secrets.roles[pid];
    target.alive = false;
    target.deathCause = cause;
    target.revealedRole = roleId;
    deadThisStep.push(pid);
    events.push(`💀 ${target.name} (${LOUP_GAROU_ROLES_META[roleId].name}) : ${cause}`);

    if (secrets.lovers && (secrets.lovers[0] === pid || secrets.lovers[1] === pid)) {
      const otherId = secrets.lovers[0] === pid ? secrets.lovers[1] : secrets.lovers[0];
      const other = lg.players.find((p) => p.id === otherId);
      if (other && other.alive) {
        markDead(otherId, 'Mort(e) de chagrin par amour 💔');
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
    return { triggeredHunter: true, ended: false, events };
  }

  if (victory) {
    lg.winnerSide = victory.winnerSide;
    lg.winReason = victory.winReason;
    lg.pendingHunterId = null;
    lg.stage = 'PODIUM';
    lg.players.forEach((p) => {
      p.revealedRole = secrets.roles[p.id];
    });
    return { triggeredHunter: false, ended: true, events };
  }

  return { triggeredHunter: false, ended: false, events };
}

function lgAdvanceToStageOrDawnFs(
  lg: LoupGarouPublicState,
  secrets: FirestoreLgSecrets,
  fromStage: LoupGarouStage
) {
  const next = lgFindNextStageFs(lg, secrets, fromStage);
  if (next === 'RESOLVE_DAWN') {
    lgResolveNightToDawnFs(lg, secrets);
  } else {
    lg.players.forEach((p) => {
      p.nightActionDone = false;
    });
    lg.stage = next;
  }
}

function lgMaybeAdvanceNightFs(
  lg: LoupGarouPublicState,
  secrets: FirestoreLgSecrets
): boolean {
  const allAliveValidated = lg.players.every((p) => !p.alive || p.nightActionDone);
  if (!allAliveValidated) return false;

  if (lg.stage === 'NIGHT_CUPIDON') {
    if (!secrets.lovers) return false;
    lgAdvanceToStageOrDawnFs(lg, secrets, 'NIGHT_CUPIDON');
    return true;
  }
  if (lg.stage === 'NIGHT_VOYANTE') {
    const aliveVoyante = lg.players.find(
      (p) => p.alive && secrets.roles[p.id] === 'voyante'
    );
    if (aliveVoyante && !aliveVoyante.nightActionDone) return false;
    lgAdvanceToStageOrDawnFs(lg, secrets, 'NIGHT_VOYANTE');
    return true;
  }
  if (lg.stage === 'NIGHT_LOUPS') {
    const aliveWolves = lg.players.filter(
      (p) => p.alive && secrets.roles[p.id] === 'loup'
    );
    if (
      aliveWolves.length > 0 &&
      !aliveWolves.every((w) => Boolean(secrets.wolfVotes[w.id]))
    ) {
      return false;
    }
    lgAdvanceToStageOrDawnFs(lg, secrets, 'NIGHT_LOUPS');
    return true;
  }
  if (lg.stage === 'NIGHT_SORCIERE') {
    const aliveWitch = lg.players.find(
      (p) => p.alive && secrets.roles[p.id] === 'sorciere'
    );
    if (aliveWitch && !aliveWitch.nightActionDone) return false;
    lgResolveNightToDawnFs(lg, secrets);
    return true;
  }
  return false;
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
    const prop = secrets.wolfProposals?.[w.id];
    const targetId = lockedTarget ?? prop?.targetId ?? null;
    const targetName = targetId ? lg.players.find((x) => x.id === targetId)?.name ?? null : null;
    return {
      wolfId: w.id,
      wolfName: w.name,
      wolfAvatar: w.avatar,
      targetId,
      targetName,
      signal: lockedTarget ? 'target' : (prop?.signal ?? null),
      locked: Boolean(lockedTarget),
    };
  });
  const chosenIds = proposals
    .map((p) => p.targetId)
    .filter((id): id is string => Boolean(id));
  if (chosenIds.length === 0) {
    return { proposals, consensus: { targetId: null, targetName: null, aligned: false } };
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
      targetName: consensusId ? lg.players.find((x) => x.id === consensusId)?.name ?? null : null,
      aligned,
    },
  };
}

function lgBeginNightFs(
  lg: LoupGarouPublicState,
  secrets: FirestoreLgSecrets,
  incrementNight: boolean
) {
  if (incrementNight) {
    lg.nightNumber += 1;
  }
  secrets.wolfVotes = {};
  secrets.wolfProposals = {};
  secrets.dayVotes = {};
  secrets.pendingVictimId = null;
  secrets.witchSaved = false;
  secrets.poisonTargetId = null;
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

  const next = lgFindNextStageFs(lg, secrets, 'ROLE_REVEAL');
  if (next === 'RESOLVE_DAWN') {
    lg.dawnEvents = ['🌅 Une nuit étrangement calme s’achève sur Barakiville.'];
    lg.stage = 'DAWN';
  } else {
    lg.stage = next;
  }
}

function lgResolveNightToDawnFs(
  lg: LoupGarouPublicState,
  secrets: FirestoreLgSecrets
) {
  const kills: Array<{ playerId: string; cause: string }> = [];
  if (secrets.pendingVictimId && !secrets.witchSaved) {
    kills.push({
      playerId: secrets.pendingVictimId,
      cause: 'Dévoré(e) par les Baraki-Garous 🐺',
    });
  }
  if (secrets.poisonTargetId) {
    kills.push({
      playerId: secrets.poisonTargetId,
      cause: 'Empoisonné(e) par Tonton Pharmacien 🧪',
    });
  }

  const res = lgApplyKillsAndCheckEndFs(lg, secrets, kills, 'DAWN');
  lg.dawnEvents =
    res.events.length > 0
      ? res.events
      : ['🌅 Miraculeusement, personne n’a péri cette nuit !'];

  if (!res.triggeredHunter && !res.ended) {
    lg.stage = 'DAWN';
  }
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

  const list: Player[] = players.slice(0, BLUEPRINT_LIMITS.MAX_STANDINGS).map((p) => ({
    id: p.id,
    name: p.name,
    avatar: p.avatar,
    teamId: settings.teamMode ? p.teamId : null,
    ready: p.ready,
    score: hideOtherScores ? 0 : p.score,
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
      options: [q.options[0], q.options[1], q.options[2], q.options[3]],
      correctIndex: q.correctIndex,
      punchline: q.punchline,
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
    serverNow: room.hostNow || Date.now(),
  };
}

export function useFirestoreGame() {
  const [authReady, setAuthReady] = useState(false);
  const [firebaseUser, setFirebaseUser] = useState<User | null>(null);
  const [authLoading, setAuthLoading] = useState(false);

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
  const lastStandingsJsonRef = useRef<string>('');
  const processingRevealRef = useRef<boolean>(false);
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
  const processedCnNonceRef = useRef<Map<string, number>>(new Map());
  const processedLgNonceRef = useRef<Map<string, number>>(new Map());
  const processedLgWolfProposeNonceRef = useRef<Map<string, number>>(new Map());
  const processedQsNonceRef = useRef<Map<string, number>>(new Map());
  const prevSpyByTeamRef = useRef<{ red: string | null; blue: string | null }>({
    red: null,
    blue: null,
  });
  const hostPartyQueueRef = useRef<Promise<void>>(Promise.resolve());
  const cnSpyColorsRef = useRef<CodenamesCardColor[] | null>(null);
  const rebuildPlayerViewFnRef = useRef<(() => void) | null>(null);

  const clearHostTimer = useCallback(() => {
    if (phaseTimerRef.current !== null) {
      window.clearTimeout(phaseTimerRef.current);
      phaseTimerRef.current = null;
    }
  }, []);

  // Auth listener
  useEffect(() => {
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
            };
            gameQuestionsRef.current = secret.gameQuestions ?? [];
            specialScheduleRef.current = secret.specialSchedule ?? [];
            subsidiaryIndicesRef.current = new Set(secret.subsidiaryIndices ?? []);
            lgSecretsRef.current = secret.lgSecrets
              ? {
                  ...secret.lgSecrets,
                  wolfProposals: secret.lgSecrets.wolfProposals ?? {},
                  dayVotes: secret.lgSecrets.dayVotes ?? {},
                }
              : null;
            qsSecretsRef.current = secret.qsSecrets ?? null;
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
      const user = await signInWithGoogle();
      return user;
    } catch (err) {
      setErrorMessage(formatFirebaseAuthError(err));
      return null;
    } finally {
      setAuthLoading(false);
    }
  }, []);

  const signInGoogle = useCallback(async () => {
    await ensureSignedIn();
  }, [ensureSignedIn]);

  // Helper: write room update with exact allowed fields
  const updateRoomFields = useCallback(
    async (roomCode: string, patch: Record<string, unknown>) => {
      const path = `rooms/${roomCode}`;
      try {
        await updateDoc(doc(db, 'rooms', roomCode), {
          ...patch,
          hostNow: Date.now(),
          updatedAt: serverTimestamp(),
        });
      } catch (err) {
        handleFirestoreError(err, OperationType.UPDATE, path);
      }
    },
    []
  );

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
      } catch (err) {
        handleFirestoreError(err, OperationType.WRITE, `rooms/${roomCode}`);
      }

      if (!waitForReady) {
        phaseTimerRef.current = window.setTimeout(() => {
          void startQuestionActiveRef.current();
        }, introDurationMs);
      }
    },
    [clearHostTimer]
  );

  const startQuestionActive = useCallback(async () => {
    const room = roomDocRef.current;
    if (!room) return;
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

    await updateRoomFields(room.roomCode, {
      phase: 'QUESTION_ACTIVE',
      currentQuestionIndex: room.currentQuestionIndex,
      totalQuestions: gameQuestionsRef.current.length,
      specialRound,
      isDoublePoints,
      isSubsidiary,
      currentQuestion: sanitizePublicQuestion(q, isSubsidiary, false),
      questionStartedAt: startedAt,
      questionDurationMs: durationMs,
      phaseEndsAt,
      autoAdvancePaused: false,
      revealStats: null,
      podiumQuestions: null,
      standings,
    });

    if (durationMs > 0) {
      phaseTimerRef.current = window.setTimeout(() => {
        void revealQuestionRef.current();
      }, durationMs);
    }
  }, [clearHostTimer, updateRoomFields]);

  startQuestionActiveRef.current = startQuestionActive;

  const scheduleRevealAdvance = useCallback(
    (roomCode: string, settings: RoomSettings, paused: boolean): number | null => {
      clearHostTimer();
      if (!settings.autoAdvance || paused) {
        return null;
      }
      const revealMs = Math.max(3, settings.revealDurationSec) * 1000;
      const endsAt = Date.now() + revealMs;
      phaseTimerRef.current = window.setTimeout(() => {
        void advancePhaseRef.current();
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
      const question = gameQuestionsRef.current[room.currentQuestionIndex];
      if (!question) return;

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
        if (player.eliminated) continue;
        if (
          player.lastAnswerIndex !== null &&
          player.lastAnswerIndex >= 0 &&
          player.lastAnswerIndex < question.options.length
        ) {
          optionCounts[player.lastAnswerIndex] += 1;
        }
      }

      const activePlayers = players.filter((p) => !p.eliminated);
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
        if (player.eliminated) {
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

      const phaseEndsAt = scheduleRevealAdvance(room.roomCode, room.settings, false);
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

      batch.update(doc(db, 'rooms', room.roomCode), {
        phase: 'QUESTION_REVEAL',
        currentQuestionIndex: room.currentQuestionIndex,
        totalQuestions: gameQuestionsRef.current.length,
        specialRound,
        isDoublePoints,
        isSubsidiary,
        currentQuestion: room.currentQuestion,
        questionStartedAt: room.questionStartedAt,
        questionDurationMs: durationMs,
        phaseEndsAt,
        autoAdvancePaused: false,
        revealStats,
        podiumQuestions: null,
        standings,
        hostNow: Date.now(),
        updatedAt: serverTimestamp(),
      });

      await batch.commit();
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, `rooms/${room.roomCode}`);
    } finally {
      processingRevealRef.current = false;
    }
  }, [clearHostTimer, scheduleRevealAdvance]);

  revealQuestionRef.current = revealQuestion;

  const advancePhase = useCallback(async () => {
    const room = roomDocRef.current;
    if (!room) return;
    clearHostTimer();

    if (room.phase === 'QUESTION_INTRO') {
      await startQuestionActive();
      return;
    }

    if (room.phase === 'QUESTION_ACTIVE') {
      await revealQuestion();
      return;
    }

    if (room.phase === 'QUESTION_REVEAL') {
      const remainingSurvivors = hostPlayersRef.current.filter((p) => !p.eliminated).length;
      const suddenDeathFinished =
        room.settings.suddenDeathEnabled &&
        hostPlayersRef.current.length >= 2 &&
        remainingSurvivors <= 1;
      const isLastQuestion =
        room.currentQuestionIndex >= gameQuestionsRef.current.length - 1;

      if (isLastQuestion || suddenDeathFinished) {
        const standings = buildPublicStandings(hostPlayersRef.current, room.settings, 'PODIUM');
        lastStandingsJsonRef.current = JSON.stringify(standings);
        const podiumQuestions = buildPodiumQuestionsList(
          gameQuestionsRef.current,
          specialScheduleRef.current,
          room.currentQuestionIndex
        );
        await updateRoomFields(room.roomCode, {
          phase: 'PODIUM',
          currentQuestionIndex: room.currentQuestionIndex,
          totalQuestions: gameQuestionsRef.current.length,
          specialRound: room.specialRound ?? 'normal',
          isDoublePoints: room.isDoublePoints,
          isSubsidiary: room.isSubsidiary,
          currentQuestion: room.currentQuestion,
          questionStartedAt: room.questionStartedAt,
          questionDurationMs: room.questionDurationMs,
          phaseEndsAt: null,
          autoAdvancePaused: false,
          revealStats: room.revealStats,
          podiumQuestions,
          standings,
        });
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
          totalQuestions: gameQuestionsRef.current.length,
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
      if (room.currentQuestionIndex < gameQuestionsRef.current.length - 1) {
        await startQuestionIntro(
          room.roomCode,
          room.currentQuestionIndex + 1,
          room.settings,
          gameQuestionsRef.current,
          specialScheduleRef.current,
          hostPlayersRef.current
        );
      } else {
        const standings = buildPublicStandings(hostPlayersRef.current, room.settings, 'PODIUM');
        lastStandingsJsonRef.current = JSON.stringify(standings);
        const podiumQuestions = buildPodiumQuestionsList(
          gameQuestionsRef.current,
          specialScheduleRef.current,
          room.currentQuestionIndex
        );
        await updateRoomFields(room.roomCode, {
          phase: 'PODIUM',
          currentQuestionIndex: room.currentQuestionIndex,
          totalQuestions: gameQuestionsRef.current.length,
          specialRound: room.specialRound ?? 'normal',
          isDoublePoints: room.isDoublePoints,
          isSubsidiary: room.isSubsidiary,
          currentQuestion: room.currentQuestion,
          questionStartedAt: room.questionStartedAt,
          questionDurationMs: room.questionDurationMs,
          phaseEndsAt: null,
          autoAdvancePaused: false,
          revealStats: room.revealStats,
          podiumQuestions,
          standings,
        });
      }
    }
  }, [clearHostTimer, revealQuestion, startQuestionActive, startQuestionIntro, updateRoomFields]);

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
              poisonTargetId: secrets.poisonTargetId ?? null,
              peekInfoByPlayer: { ...secrets.peekInfoByPlayer },
              afterHunterStage: secrets.afterHunterStage === 'NIGHT' ? 'NIGHT' : 'DAWN',
            }
          : null;
        const snap = await getDoc(secretRef);
        if (snap.exists()) {
          await updateDoc(secretRef, {
            lgSecrets: cleanSecrets,
            updatedAt: serverTimestamp(),
          });
        } else {
          await setDoc(secretRef, {
            roomCode,
            hostUid,
            gameQuestions: gameQuestionsRef.current,
            subsidiaryIndices: Array.from(subsidiaryIndicesRef.current),
            specialSchedule: specialScheduleRef.current,
            lgSecrets: cleanSecrets,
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
          ? {
              assignments: { ...secrets.assignments },
              foundWordsByPlayer: Object.fromEntries(
                Object.entries(secrets.foundWordsByPlayer).map(([k, v]) => [k, [...v]])
              ),
              deck: secrets.deck.map((c) => ({ name: c.name, category: c.category })),
            }
          : null;
        const snap = await getDoc(secretRef);
        if (snap.exists()) {
          await updateDoc(secretRef, {
            qsSecrets: cleanSecrets,
            updatedAt: serverTimestamp(),
          });
        } else {
          await setDoc(secretRef, {
            roomCode,
            hostUid,
            gameQuestions: gameQuestionsRef.current,
            subsidiaryIndices: Array.from(subsidiaryIndicesRef.current),
            specialSchedule: specialScheduleRef.current,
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

  // Host helper: start/reset a Code Name 5x5 board
  const startCodenamesBoardFs = useCallback(
    async (
      code: string,
      hostUid: string,
      playersList: FirestorePlayerRecord[],
      settings: RoomSettings
    ) => {
      clearHostTimer();
      const { list: balanced, changedIds } = balanceCodenamesPlayersList(playersList, false);
      const board = generateCodenamesBoard();
      cnColorsRef.current = board.colors;
      processedCnNonceRef.current = new Map();

      const spymasterUids = balanced
        .filter((p) => p.partyRole === 'spymaster')
        .map((p) => p.id);

      const batch = writeBatch(db);
      for (const p of balanced) {
        const patch: Record<string, unknown> = {
          ready: false,
          score: 0,
          cnActionNonce: 0,
          cnActionType: null,
          cnClueWord: null,
          cnClueCount: null,
          cnGuessIndex: null,
          updatedAt: serverTimestamp(),
        };
        if (changedIds.has(p.id)) {
          patch.partyTeam = p.partyTeam ?? 'red';
          patch.partyRole = p.partyRole ?? 'agent';
        }
        p.ready = false;
        p.score = 0;
        batch.update(doc(db, 'rooms', code, 'players', p.id), patch);
      }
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
        fullColorsOnPodium: null,
        logs: [
          {
            team: board.startingTeam,
            type: 'clue',
            text: `🎯 Nouvelle grille ! L’équipe ${
              board.startingTeam === 'red' ? 'Rouge' : 'Bleue'
            } commence (9 mots).`,
          },
        ],
      };

      const partyState: PartyPublicState = { game: 'codenames', codenames: cnState };
      const standings = buildPublicStandings(balanced, settings, 'PARTY_ACTIVE', partyState);
      lastStandingsJsonRef.current = JSON.stringify(standings);

      const keyRef = doc(db, 'rooms', code, 'codenamesKey', 'state');
      const keySnap = await getDoc(keyRef);
      if (keySnap.exists()) {
        batch.update(keyRef, {
          boardId: board.boardId,
          colors: board.colors,
          spymasterUids,
          updatedAt: serverTimestamp(),
        });
      } else {
        batch.set(keyRef, {
          roomCode: code,
          hostUid,
          boardId: board.boardId,
          colors: board.colors,
          spymasterUids,
          updatedAt: serverTimestamp(),
        });
      }

      batch.update(doc(db, 'rooms', code), {
        activeGame: 'codenames',
        phase: 'PARTY_ACTIVE',
        partyState,
        standings,
        hostNow: Date.now(),
        updatedAt: serverTimestamp(),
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

      try {
        await batch.commit();
      } catch (err) {
        handleFirestoreError(err, OperationType.WRITE, `rooms/${code}`);
      }
    },
    [clearHostTimer]
  );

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
        },
        (err) => {
          handleFirestoreError(err, OperationType.GET, roomPath);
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
          const list: FirestorePlayerRecord[] = snapshot.docs.map((d) => ({
            ...(d.data() as FirestorePlayerRecord),
            id: d.id,
          }));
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
                }).catch((e) =>
                  handleFirestoreError(
                    e,
                    OperationType.UPDATE,
                    `rooms/${activeRoomCode}/players/${p.id}`
                  )
                );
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
              if (changedIds.has(p.id) || demotedIds.has(p.id)) {
                void updateDoc(doc(db, 'rooms', activeRoomCode, 'players', p.id), {
                  partyTeam: p.partyTeam ?? 'red',
                  partyRole: p.partyRole ?? 'agent',
                  updatedAt: serverTimestamp(),
                }).catch((e) =>
                  handleFirestoreError(
                    e,
                    OperationType.UPDATE,
                    `rooms/${activeRoomCode}/players/${p.id}`
                  )
                );
              }
            }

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
                  .catch(() => {});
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
                  }).catch((e) =>
                    handleFirestoreError(
                      e,
                      OperationType.UPDATE,
                      `rooms/${activeRoomCode}/players/${p.id}`
                    )
                  );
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
                  }).catch((e) =>
                    handleFirestoreError(
                      e,
                      OperationType.UPDATE,
                      `rooms/${activeRoomCode}/players/${p.id}`
                    )
                  );
                }
              }
            }
          }

          // 3. Auto-advance from QUESTION_INTRO if all connected active players are ready or betLocked
          if (room.phase === 'QUESTION_INTRO') {
            const connectedActive = list.filter((p) => p.connected && !p.eliminated);
            if (connectedActive.length > 0) {
              const specialRound: SpecialRoundType =
                specialScheduleRef.current[room.currentQuestionIndex] ?? 'normal';
              if (
                room.settings.readyMode === 'every_question' &&
                connectedActive.every((p) => p.ready)
              ) {
                clearHostTimer();
                phaseTimerRef.current = window.setTimeout(() => {
                  void startQuestionActiveRef.current();
                }, 350);
              } else if (
                room.settings.readyMode !== 'every_question' &&
                specialRound === 'bet' &&
                connectedActive.every((p) => p.betLocked)
              ) {
                clearHostTimer();
                phaseTimerRef.current = window.setTimeout(() => {
                  void startQuestionActiveRef.current();
                }, 450);
              }
            }
          }

          // 4. Auto-reveal from QUESTION_ACTIVE if all active players answered
          if (room.phase === 'QUESTION_ACTIVE') {
            const connectedActive = list.filter((p) => p.connected && !p.eliminated);
            if (
              connectedActive.length > 0 &&
              connectedActive.every((p) => p.answeredCurrent)
            ) {
              clearHostTimer();
              phaseTimerRef.current = window.setTimeout(() => {
                void revealQuestionRef.current();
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
            }

            const snapshotList = list.map((p) => ({ ...p }));
            hostPartyQueueRef.current = hostPartyQueueRef.current.then(async () => {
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
                  .filter((p) => p.connected)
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
                      const count = Math.max(
                        0,
                        Math.min(9, Math.round(Number(actor.cnClueCount ?? 1)))
                      );
                      cn.clueWord = word;
                      cn.clueCount = count;
                      cn.guessesUsedThisTurn = 0;
                      cn.maxGuessesThisTurn = count === 0 ? 9 : count + 1;
                      cn.stage = 'GUESS';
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
                        cn.winnerTeam = cn.turnTeam === 'red' ? 'blue' : 'red';
                        cn.winReason = `L’équipe ${
                          cn.turnTeam === 'red' ? 'Rouge' : 'Bleue'
                        } a retourné l’Assassin (${card.word}) !`;
                        cn.fullColorsOnPodium = [...colors];
                        cn.stage = 'PODIUM';
                      } else if (cn.redRemaining === 0 || cn.blueRemaining === 0) {
                        cn.winnerTeam = cn.redRemaining === 0 ? 'red' : 'blue';
                        cn.winReason = `Tous les agents ${
                          cn.winnerTeam === 'red' ? 'Rouges' : 'Bleus'
                        } ont été retrouvés !`;
                        cn.fullColorsOnPodium = [...colors];
                        cn.stage = 'PODIUM';
                      } else if (secretColor === cn.turnTeam) {
                        cn.guessesUsedThisTurn += 1;
                        if (cn.guessesUsedThisTurn >= cn.maxGuessesThisTurn) {
                          cn.turnTeam = cn.turnTeam === 'red' ? 'blue' : 'red';
                          cn.clueWord = null;
                          cn.clueCount = null;
                          cn.stage = 'CLUE';
                        }
                      } else {
                        cn.turnTeam = cn.turnTeam === 'red' ? 'blue' : 'red';
                        cn.clueWord = null;
                        cn.clueCount = null;
                        cn.stage = 'CLUE';
                      }
                    } else if (actionType === 'end_turn' && cn.stage === 'GUESS') {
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
                      cn.stage = 'CLUE';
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
                        }
                      : null;
                  }
                }
                const secrets = lgSecretsRef.current;
                if (secrets) {
                  secrets.wolfProposals = secrets.wolfProposals ?? {};
                  secrets.dayVotes = secrets.dayVotes ?? {};
                  const lg: LoupGarouPublicState = {
                    ...curRoom.partyState.loupGarou,
                    players: curRoom.partyState.loupGarou.players.map((p) => ({ ...p })),
                    dawnEvents: [...curRoom.partyState.loupGarou.dawnEvents],
                  };
                  const prevStage = lg.stage;
                  let lgChanged = false;
                  let secretsDirty = false;
                  let wolfConcertationDirty = false;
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

                  // Silent wolf concertation proposals during NIGHT_LOUPS
                  if (lg.stage === 'NIGHT_LOUPS' && pendingLgWolfPropose.length > 0) {
                    const allowedSignals: LgWolfSignal[] = [
                      'target',
                      'ok',
                      'risky',
                      'switch',
                    ];
                    for (const actor of pendingLgWolfPropose) {
                      const lgActor = lg.players.find((x) => x.id === actor.id);
                      const myRole = secrets.roles[actor.id];
                      if (
                        !lgActor ||
                        !lgActor.alive ||
                        myRole !== 'loup' ||
                        lgActor.nightActionDone
                      ) {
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
                      secrets.wolfProposals[actor.id] = {
                        targetId: rawTarget,
                        signal,
                      };
                      wolfConcertationDirty = true;
                      secretsDirty = true;
                    }
                  }

                  for (const actor of pendingLg) {
                    const lgActor = lg.players.find((x) => x.id === actor.id);
                    const myRole = secrets.roles[actor.id];
                    if (!lgActor || !myRole) continue;

                    if (lg.stage === 'NIGHT_CUPIDON' && lgActor.alive) {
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
                          lgMaybeAdvanceNightFs(lg, secrets);
                          lgChanged = true;
                          secretsDirty = true;
                        }
                      } else if (
                        myRole !== 'cupidon' &&
                        actor.lgNightTargetId === 'decoy'
                      ) {
                        lgActor.nightActionDone = true;
                        lgMaybeAdvanceNightFs(lg, secrets);
                        lgChanged = true;
                      }
                    } else if (lg.stage === 'NIGHT_VOYANTE' && lgActor.alive) {
                      if (myRole === 'voyante' && actor.lgNightTargetId) {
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
                          lgActor.nightActionDone = true;
                          queuePlayerPatch(actor.id, { lgPeekInfo: peekText });
                          lgMaybeAdvanceNightFs(lg, secrets);
                          lgChanged = true;
                          secretsDirty = true;
                        }
                      } else if (
                        myRole !== 'voyante' &&
                        actor.lgNightTargetId === 'decoy'
                      ) {
                        lgActor.nightActionDone = true;
                        lgMaybeAdvanceNightFs(lg, secrets);
                        lgChanged = true;
                      }
                    } else if (lg.stage === 'NIGHT_LOUPS' && lgActor.alive) {
                      if (myRole === 'loup' && actor.lgNightTargetId) {
                        const target = lg.players.find(
                          (x) => x.id === actor.lgNightTargetId && x.alive
                        );
                        if (target) {
                          secrets.wolfVotes[actor.id] = target.id;
                          secrets.wolfProposals[actor.id] = {
                            targetId: target.id,
                            signal: 'target',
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
                          lgMaybeAdvanceNightFs(lg, secrets);
                          lgChanged = true;
                          secretsDirty = true;
                        }
                      } else if (
                        myRole !== 'loup' &&
                        actor.lgNightTargetId === 'decoy'
                      ) {
                        lgActor.nightActionDone = true;
                        lgMaybeAdvanceNightFs(lg, secrets);
                        lgChanged = true;
                      }
                    } else if (lg.stage === 'NIGHT_SORCIERE' && lgActor.alive) {
                      if (myRole === 'sorciere' && actor.lgWitchAction) {
                        if (
                          actor.lgWitchAction === 'save' &&
                          secrets.witchHealAvailable &&
                          secrets.pendingVictimId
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
                        lgMaybeAdvanceNightFs(lg, secrets);
                        lgChanged = true;
                        secretsDirty = true;
                      } else if (
                        myRole !== 'sorciere' &&
                        actor.lgNightTargetId === 'decoy'
                      ) {
                        lgActor.nightActionDone = true;
                        lgMaybeAdvanceNightFs(lg, secrets);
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
                        lgActor.dayVoteTargetId = null; // Mask vote publicly until reveal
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
                              cause: 'Abattu(e) par le Garde-Chasse 🔫',
                            },
                          ],
                          afterStage
                        );
                        lg.dawnEvents = [...lg.dawnEvents, ...res.events];
                        if (!res.triggeredHunter && !res.ended) {
                          if (afterStage === 'DAWN') {
                            lg.stage = 'DAWN';
                          } else {
                            lgBeginNightFs(lg, secrets, true);
                          }
                        }
                        lgChanged = true;
                        secretsDirty = true;
                      }
                    }
                  }

                  // Push private wolf concertation updates strictly to wolf players
                  if (lg.stage === 'NIGHT_LOUPS' && wolfConcertationDirty) {
                    const concertation = lgBuildWolfConcertationFs(lg, secrets);
                    for (const p of lg.players) {
                      if (secrets.roles[p.id] === 'loup') {
                        queuePlayerPatch(p.id, {
                          lgWolfProposals: concertation.proposals,
                          lgWolfConsensus: concertation.consensus,
                        });
                      }
                    }
                  } else if (prevStage === 'NIGHT_LOUPS' && lg.stage !== 'NIGHT_LOUPS') {
                    for (const p of lg.players) {
                      if (secrets.roles[p.id] === 'loup') {
                        queuePlayerPatch(p.id, {
                          lgWolfProposals: [],
                          lgWolfConsensus: null,
                          lgWolfDraftTargetId: null,
                          lgWolfSignal: null,
                        });
                      }
                    }
                  }

                  // Sync Witch victim hint only while NIGHT_SORCIERE is active
                  const witchEntry = Object.entries(secrets.roles).find(
                    ([, r]) => r === 'sorciere'
                  );
                  if (witchEntry) {
                    const witchId = witchEntry[0];
                    if (lg.stage === 'NIGHT_SORCIERE' && prevStage !== 'NIGHT_SORCIERE') {
                      const victimName =
                        secrets.witchHealAvailable && secrets.pendingVictimId
                          ? lg.players
                              .find((x) => x.id === secrets.pendingVictimId)
                              ?.name.slice(0, 30) ?? null
                          : null;
                      queuePlayerPatch(witchId, { lgWitchVictimName: victimName });
                    } else if (
                      prevStage === 'NIGHT_SORCIERE' &&
                      lg.stage !== 'NIGHT_SORCIERE'
                    ) {
                      queuePlayerPatch(witchId, { lgWitchVictimName: null });
                    }
                  }

                  if (playerUpdates.size > 0) {
                    const pBatch = writeBatch(db);
                    playerUpdates.forEach((patch, pid) => {
                      pBatch.update(
                        doc(db, 'rooms', activeRoomCode, 'players', pid),
                        patch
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
                  }
                }
              }

              // --- QUI SUIS-JE PLAYER TURN PASS ---
              if (curRoom.partyState.game === 'qui_suis_je' && pendingQs.length > 0) {
                const qs: QuiSuisJePublicState = {
                  ...curRoom.partyState.quiSuisJe,
                  turnOrder: [...curRoom.partyState.quiSuisJe.turnOrder],
                  players: curRoom.partyState.quiSuisJe.players.map((p) => ({ ...p })),
                  foundHistory: [...curRoom.partyState.quiSuisJe.foundHistory],
                  winnerIds: [...curRoom.partyState.quiSuisJe.winnerIds],
                };
                let qsChanged = false;
                if (qs.stage === 'PLAYING' && qs.turnOrder.length > 0) {
                  for (const actor of pendingQs) {
                    if (actor.id !== qs.activePlayerId) continue;
                    const curIdx = qs.activePlayerId
                      ? qs.turnOrder.indexOf(qs.activePlayerId)
                      : -1;
                    const nextIdx =
                      curIdx >= 0 ? (curIdx + 1) % qs.turnOrder.length : 0;
                    if (nextIdx === 0) {
                      qs.roundNumber += 1;
                    }
                    qs.activePlayerId = qs.turnOrder[nextIdx] ?? null;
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
            }).catch(() => {});
          }

          // 5. Update local HostView immediately + sync public standings if changed
          const hostViewPlayers = buildPublicStandingsForHostView(
            list,
            room.settings,
            room.phase,
            room.partyState
          );
          setRoomState(toRoomPublicState(room, hostViewPlayers));

          const publicStandings = buildPublicStandings(
            list,
            room.settings,
            room.phase,
            room.partyState
          );
          const nextJson = JSON.stringify(publicStandings);
          if (nextJson !== lastStandingsJsonRef.current) {
            lastStandingsJsonRef.current = nextJson;
            void updateRoomFields(activeRoomCode, { standings: publicStandings });
          }
        },
        (err) => {
          handleFirestoreError(err, OperationType.LIST, playersPath);
        }
      )
    );

    const reactionsPath = `rooms/${activeRoomCode}/reactions`;
    const reactionsQ = query(
      collection(db, 'rooms', activeRoomCode, 'reactions'),
      where('roomHostUid', '==', firebaseUser.uid)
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
          handleFirestoreError(err, OperationType.LIST, reactionsPath);
        }
      )
    );

    return () => {
      clearHostTimer();
      unsubs.forEach((u) => u());
    };
  }, [
    authReady,
    firebaseUser,
    role,
    activeRoomCode,
    clearHostTimer,
    syncLgSecretsDoc,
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
          handleFirestoreError(err, OperationType.GET, roomPath);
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
          const me = { ...(snap.data() as FirestorePlayerRecord), id: snap.id };
          myPlayerDocRef.current = me;
          rebuildPlayerViewState(roomDocRef.current, me);
        },
        (err) => {
          handleFirestoreError(err, OperationType.GET, playerPath);
        }
      )
    );

    return () => {
      rebuildPlayerViewFnRef.current = null;
      unsubs.forEach((u) => u());
    };
  }, [authReady, firebaseUser, role, activeRoomCode]);

  // Conditional Player Spymaster listener: only subscribe to codenamesKey/state when active spymaster
  const playerIsActiveSpymaster =
    role === 'player' &&
    roomState?.activeGame === 'codenames' &&
    roomState?.phase === 'PARTY_ACTIVE' &&
    roomState?.players.find((p) => p.id === playerId)?.partyRole === 'spymaster';

  useEffect(() => {
    if (!authReady || !firebaseUser || !activeRoomCode || !playerIsActiveSpymaster) {
      cnSpyColorsRef.current = null;
      rebuildPlayerViewFnRef.current?.();
      return;
    }

    const unsub = onSnapshot(
      doc(db, 'rooms', activeRoomCode, 'codenamesKey', 'state'),
      (snap) => {
        if (snap.exists()) {
          const data = snap.data() as { colors?: CodenamesCardColor[] };
          cnSpyColorsRef.current = data.colors ?? null;
        } else {
          cnSpyColorsRef.current = null;
        }
        rebuildPlayerViewFnRef.current?.();
      },
      () => {
        // Silent fallback on permission transition when demoted or room changes
        cnSpyColorsRef.current = null;
        rebuildPlayerViewFnRef.current?.();
      }
    );

    return () => {
      cnSpyColorsRef.current = null;
      unsub();
    };
  }, [authReady, firebaseUser, activeRoomCode, playerIsActiveSpymaster]);

  const createRoom = useCallback(
    async (game?: PartyGameId) => {
      const user = await ensureSignedIn();
      if (!user) return;
      setErrorMessage(null);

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

      const initialGame: PartyGameId =
        game === 'mouton' ||
        game === 'codenames' ||
        game === 'loup_garou' ||
        game === 'qui_suis_je'
          ? game
          : 'quiz';
      const initialSettings = defaultSettings();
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
        hostNow: Date.now(),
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
      processedCnNonceRef.current = new Map();
      processedLgNonceRef.current = new Map();
      processedLgWolfProposeNonceRef.current = new Map();
      processedQsNonceRef.current = new Map();
      prevSpyByTeamRef.current = { red: null, blue: null };

      saveFsSession({ role: 'host', roomCode: code });
      setRole('host');
      setPlayerId(null);
      setActiveRoomCode(code);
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

      const user = await ensureSignedIn();
      if (!user) return;
      setErrorMessage(null);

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
        const eliminated = room.phase !== 'LOBBY' && room.settings.suddenDeathEnabled;
        const playerPayload = {
          uid: user.uid,
          roomCode: code,
          roomHostUid: room.hostUid,
          name: cleanName,
          avatar: cleanAvatar,
          teamId: null,
          ready: false,
          score: 0,
          streak: 0,
          lastPointsEarned: 0,
          lastAnswerCorrect: null,
          lastAnswerIndex: null,
          answeredCurrent: false,
          answerAtMs: null,
          betDouble: false,
          betLocked: false,
          eliminated,
          eliminatedAtQuestion: eliminated ? Math.max(0, room.currentQuestionIndex) : null,
          passedSubsidiary: false,
          joker5050Remaining: room.settings.jokersEnabled ? 1 : 0,
          jokerShieldRemaining: room.settings.jokersEnabled ? 1 : 0,
          activeShieldCurrent: false,
          eliminatedOptionsCurrent: [],
          joker5050RequestedQuestion: null,
          jokerShieldRequestedQuestion: null,
          answerHistory: [],
          partyTeam: null,
          partyRole: null,
          lgWolfDraftTargetId: null,
          lgWolfSignal: null,
          lgWolfProposeNonce: 0,
          lgWolfProposals: [],
          lgWolfConsensus: null,
          lgMyDayVoteTargetId: null,
          qsVisibleOthers: [],
          qsFoundWords: [],
          qsActionType: null,
          qsActionNonce: 0,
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

      if (role === 'host') {
        switch (msg.type) {
          case 'switch_game': {
            const validGames: PartyGameId[] = [
              'quiz',
              'mouton',
              'codenames',
              'loup_garou',
              'qui_suis_je',
            ];
            if (!validGames.includes(msg.game)) return;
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

            const resetPlayers: FirestorePlayerRecord[] = hostPlayersRef.current.map((p) => ({
              ...p,
              ready: false,
              score: 0,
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
                moutonAnswer: null,
                lgSecretRole: null,
                lgWolfAllies: [],
                lgPeekInfo: null,
                lgLoverName: null,
                lgWitchVictimName: null,
                lgRoleAcked: false,
                lgNightTargetId: null,
                lgNightTarget2Id: null,
                lgWitchAction: null,
                lgWolfDraftTargetId: null,
                lgWolfSignal: null,
                lgWolfProposals: [],
                lgWolfConsensus: null,
                lgMyDayVoteTargetId: null,
                qsVisibleOthers: [],
                qsFoundWords: [],
                qsActionType: null,
                updatedAt: serverTimestamp(),
              });
            }

            const standings = buildPublicStandings(balancedPlayers, room.settings, 'LOBBY');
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
                room.settings.timePerQuestion > 0
                  ? room.settings.timePerQuestion * 1000
                  : 0,
              phaseEndsAt: null,
              autoAdvancePaused: false,
              revealStats: null,
              podiumQuestions: null,
              standings,
              hostNow: Date.now(),
              updatedAt: serverTimestamp(),
            });

            hostPlayersRef.current = balancedPlayers;
            try {
              await batch.commit();
            } catch (err) {
              handleFirestoreError(err, OperationType.WRITE, `rooms/${code}`);
            }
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

            const nextSettings: RoomSettings = {
              ...room.settings,
              ...msg.settings,
              difficulty: nextDifficulty,
              scoringMode: nextScoring,
              readyMode: nextReady,
              teamCount: nextTeamCount,
              questionCount: Math.max(
                5,
                Math.min(100, msg.settings.questionCount ?? room.settings.questionCount)
              ),
              timePerQuestion: nextTime,
              revealDurationSec: Math.max(
                3,
                Math.min(15, msg.settings.revealDurationSec ?? room.settings.revealDurationSec)
              ),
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
            const players = hostPlayersRef.current;
            if (players.length === 0) {
              setErrorMessage(
                'Attends au moins un joueur autour de la table pour lancer la partie !'
              );
              return;
            }

            const activeGame: PartyGameId = room.activeGame ?? 'quiz';

            // --- START MOUTON MOUTON ---
            if (activeGame === 'mouton') {
              clearHostTimer();
              setErrorMessage(null);
              const totalRounds = Math.max(3, Math.min(15, msg.options?.rounds ?? 8));
              const order = shuffleNumberArray(MOUTON_PROMPTS.length);
              moutonPromptOrderRef.current = order;
              moutonAnswersRef.current = new Map();
              moutonBlackSheepIdRef.current = null;

              const firstPrompt = MOUTON_PROMPTS[order[0] ?? 0];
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
                stageEndsAt: null,
                targetScore: 5,
              };
              const partyState: PartyPublicState = { game: 'mouton', mouton: moutonState };

              const resetPlayers = players.map((p) => ({
                ...p,
                score: 0,
                ready: false,
                moutonAnswer: null,
              }));
              hostPlayersRef.current = resetPlayers;

              const standings = buildPublicStandings(
                resetPlayers,
                room.settings,
                'PARTY_ACTIVE',
                partyState
              );
              lastStandingsJsonRef.current = JSON.stringify(standings);

              const batch = writeBatch(db);
              for (const p of resetPlayers) {
                batch.update(doc(db, 'rooms', code, 'players', p.id), {
                  score: 0,
                  ready: false,
                  moutonAnswer: null,
                  updatedAt: serverTimestamp(),
                });
              }
              batch.update(doc(db, 'rooms', code), {
                activeGame: 'mouton',
                phase: 'PARTY_ACTIVE',
                partyState,
                standings,
                hostNow: Date.now(),
                updatedAt: serverTimestamp(),
              });
              roomDocRef.current = {
                ...room,
                activeGame: 'mouton',
                phase: 'PARTY_ACTIVE',
                partyState,
                standings,
              };
              try {
                await batch.commit();
              } catch (err) {
                handleFirestoreError(err, OperationType.WRITE, `rooms/${code}`);
              }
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
              if (players.length < 2) {
                setErrorMessage(
                  'Il faut au moins 2 joueurs (idéalement 4+) pour Loup-Garou !'
                );
                return;
              }
              clearHostTimer();
              setErrorMessage(null);
              const enabledRoles = msg.options?.lgRoles ?? {
                voyante: true,
                sorciere: true,
                chasseur: true,
                cupidon: true,
              };
              const playerIds = players.map((p) => p.id);
              const roles = assignLoupGarouRoles(playerIds, enabledRoles);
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
                peekInfoByPlayer: {},
                afterHunterStage: 'DAWN',
              };
              lgSecretsRef.current = secrets;
              processedLgNonceRef.current = new Map();
              processedLgWolfProposeNonceRef.current = new Map();

              const lgState: LoupGarouPublicState = {
                stage: 'ROLE_REVEAL',
                nightNumber: 1,
                players: players.map((p) => ({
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
              };
              const partyState: PartyPublicState = {
                game: 'loup_garou',
                loupGarou: lgState,
              };

              await syncLgSecretsDoc(code, user.uid, secrets);

              const batch = writeBatch(db);
              const resetPlayers = players.map((p) => {
                const secretRole = roles[p.id];
                const wolfAllies =
                  secretRole === 'loup'
                    ? players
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
                  lgRoleAcked: false,
                  lgNightTargetId: null,
                  lgNightTarget2Id: null,
                  lgWitchAction: null,
                  lgWolfDraftTargetId: null,
                  lgWolfSignal: null,
                  lgWolfProposals: [],
                  lgWolfConsensus: null,
                  lgMyDayVoteTargetId: null,
                };
              });
              hostPlayersRef.current = resetPlayers;

              for (const p of resetPlayers) {
                batch.update(doc(db, 'rooms', code, 'players', p.id), {
                  score: 0,
                  ready: false,
                  lgSecretRole: p.lgSecretRole,
                  lgWolfAllies: p.lgWolfAllies,
                  lgPeekInfo: null,
                  lgLoverName: null,
                  lgWitchVictimName: null,
                  lgRoleAcked: false,
                  lgNightTargetId: null,
                  lgNightTarget2Id: null,
                  lgWitchAction: null,
                  lgActionNonce: 0,
                  lgWolfDraftTargetId: null,
                  lgWolfSignal: null,
                  lgWolfProposeNonce: 0,
                  lgWolfProposals: [],
                  lgWolfConsensus: null,
                  lgMyDayVoteTargetId: null,
                  updatedAt: serverTimestamp(),
                });
              }

              const standings = buildPublicStandings(
                resetPlayers,
                room.settings,
                'PARTY_ACTIVE',
                partyState
              );
              lastStandingsJsonRef.current = JSON.stringify(standings);
              batch.update(doc(db, 'rooms', code), {
                activeGame: 'loup_garou',
                phase: 'PARTY_ACTIVE',
                partyState,
                standings,
                hostNow: Date.now(),
                updatedAt: serverTimestamp(),
              });
              roomDocRef.current = {
                ...room,
                activeGame: 'loup_garou',
                phase: 'PARTY_ACTIVE',
                partyState,
                standings,
              };
              try {
                await batch.commit();
              } catch (err) {
                handleFirestoreError(err, OperationType.WRITE, `rooms/${code}`);
              }
              return;
            }

            // --- START QUI SUIS-JE ? ---
            if (activeGame === 'qui_suis_je') {
              if (players.length < 2) {
                setErrorMessage('Il faut au moins 2 joueurs pour lancer Qui Suis-Je !');
                return;
              }
              clearHostTimer();
              setErrorMessage(null);
              const targetScore = Math.max(
                3,
                Math.min(15, Math.round(msg.options?.qsTargetScore ?? 5))
              );
              const deck = shuffleQuiSuisJeDeck();
              const assignments: Record<string, { character: string; category: string }> = {};
              const foundWordsByPlayer: Record<string, string[]> = {};
              for (const p of players) {
                const card = deck.pop() ?? {
                  name: 'Jean-Claude Van Damme',
                  category: 'Belgique',
                };
                assignments[p.id] = { character: card.name, category: card.category };
                foundWordsByPlayer[p.id] = [];
              }
              const turnOrder = players.map((p) => p.id);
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

              const qsSummaries = players.map((p) => ({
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

              const batch = writeBatch(db);
              const resetPlayers = players.map((p) => {
                const qsVisibleOthers = buildQsVisibleOthersForPlayer(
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
              hostPlayersRef.current = resetPlayers;

              for (const p of resetPlayers) {
                batch.update(doc(db, 'rooms', code, 'players', p.id), {
                  score: 0,
                  ready: false,
                  qsVisibleOthers: p.qsVisibleOthers,
                  qsFoundWords: [],
                  qsActionType: null,
                  qsActionNonce: 0,
                  updatedAt: serverTimestamp(),
                });
              }

              const standings = buildPublicStandings(
                resetPlayers,
                room.settings,
                'PARTY_ACTIVE',
                partyState
              );
              lastStandingsJsonRef.current = JSON.stringify(standings);
              batch.update(doc(db, 'rooms', code), {
                activeGame: 'qui_suis_je',
                phase: 'PARTY_ACTIVE',
                partyState,
                standings,
                hostNow: Date.now(),
                updatedAt: serverTimestamp(),
              });
              roomDocRef.current = {
                ...room,
                activeGame: 'qui_suis_je',
                phase: 'PARTY_ACTIVE',
                partyState,
                standings,
              };
              try {
                await batch.commit();
              } catch (err) {
                handleFirestoreError(err, OperationType.WRITE, `rooms/${code}`);
              }
              return;
            }

            // --- START QUIZ ---
            if (room.settings.readyMode !== 'off') {
              const connectedPlayers = players.filter((p) => p.connected);
              if (connectedPlayers.length === 0 || !connectedPlayers.every((p) => p.ready)) {
                setErrorMessage(
                  'Tous les joueurs autour de la table doivent appuyer sur « Prêt » avant de lancer !'
                );
                return;
              }
            }

            setErrorMessage(null);
            const { selectQuestionsForGame } = await import('../../shared/questionEngine');
            const picked = selectQuestionsForGame(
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
            const schedule = buildSpecialRoundSchedule(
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
                  updatedAt: serverTimestamp(),
                });
              } else {
                await setDoc(secretRef, {
                  roomCode: code,
                  hostUid: user.uid,
                  gameQuestions: sanitizedQuestions,
                  subsidiaryIndices: Array.from(subSet),
                  specialSchedule: schedule,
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
              eliminated: false,
              eliminatedAtQuestion: null,
              passedSubsidiary: false,
              joker5050Remaining: room.settings.jokersEnabled ? 1 : 0,
              jokerShieldRemaining: room.settings.jokersEnabled ? 1 : 0,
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
                eliminated: false,
                eliminatedAtQuestion: null,
                passedSubsidiary: false,
                joker5050Remaining: p.joker5050Remaining,
                jokerShieldRemaining: p.jokerShieldRemaining,
                activeShieldCurrent: false,
                eliminatedOptionsCurrent: [],
                joker5050RequestedQuestion: null,
                jokerShieldRequestedQuestion: null,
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
              void revealQuestionRef.current();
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

            const batch = writeBatch(db);
            const resetPlayers: FirestorePlayerRecord[] = hostPlayersRef.current.map((p) => ({
              ...p,
              ready: false,
              score: 0,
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
                moutonAnswer: null,
                lgSecretRole: null,
                lgWolfAllies: [],
                lgPeekInfo: null,
                lgLoverName: null,
                lgWitchVictimName: null,
                lgRoleAcked: false,
                lgNightTargetId: null,
                lgNightTarget2Id: null,
                lgWitchAction: null,
                lgWolfDraftTargetId: null,
                lgWolfSignal: null,
                lgWolfProposals: [],
                lgWolfConsensus: null,
                lgMyDayVoteTargetId: null,
                qsVisibleOthers: [],
                qsFoundWords: [],
                qsActionType: null,
                updatedAt: serverTimestamp(),
              });
            }

            const standings = buildPublicStandings(resetPlayers, room.settings, 'LOBBY');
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
                room.settings.timePerQuestion > 0
                  ? room.settings.timePerQuestion * 1000
                  : 0,
              phaseEndsAt: null,
              autoAdvancePaused: false,
              revealStats: null,
              podiumQuestions: null,
              standings,
              hostNow: Date.now(),
              updatedAt: serverTimestamp(),
            });

            try {
              await batch.commit();
            } catch (err) {
              handleFirestoreError(err, OperationType.WRITE, `rooms/${code}`);
            }
            return;
          }

          // --- MOUTON MOUTON HOST CONTROLS ---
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
            roomDocRef.current = { ...room, partyState: nextParty };
            await updateRoomFields(code, { partyState: nextParty });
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
            roomDocRef.current = { ...room, partyState: nextParty };
            await updateRoomFields(code, { partyState: nextParty });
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
            roomDocRef.current = { ...room, partyState: nextParty };
            await updateRoomFields(code, { partyState: nextParty });
            return;
          }

          case 'mouton_finalize_round': {
            if (room.partyState?.game !== 'mouton') return;
            const m = room.partyState.mouton;
            if (m.stage !== 'GROUPING') return;
            const { evaluatedGroups, roundWinnersIds, blackSheepPlayerId } =
              evaluateMoutonGroups(m.groups);
            if (blackSheepPlayerId) {
              moutonBlackSheepIdRef.current = blackSheepPlayerId;
            }
            const winnerSet = new Set(roundWinnersIds);
            const batch = writeBatch(db);
            const updatedPlayers = hostPlayersRef.current.map((p) => {
              if (!winnerSet.has(p.id)) return p;
              const nextScore = p.score + 1;
              batch.update(doc(db, 'rooms', code, 'players', p.id), {
                score: nextScore,
                updatedAt: serverTimestamp(),
              });
              return { ...p, score: nextScore };
            });
            hostPlayersRef.current = updatedPlayers;

            const nextParty: PartyPublicState = {
              game: 'mouton',
              mouton: {
                ...m,
                groups: evaluatedGroups,
                roundWinnersIds,
                blackSheepPlayerId: moutonBlackSheepIdRef.current,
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
            roomDocRef.current = { ...room, partyState: nextParty, standings };
            try {
              await batch.commit();
            } catch (err) {
              handleFirestoreError(err, OperationType.WRITE, `rooms/${code}`);
            }
            return;
          }

          case 'mouton_next_round': {
            if (room.partyState?.game !== 'mouton') return;
            const m = room.partyState.mouton;
            if (m.stage !== 'REVEAL') return;

            const reachedTarget = hostPlayersRef.current.some(
              (p) => p.score >= m.targetScore && p.id !== moutonBlackSheepIdRef.current
            );
            if (reachedTarget || m.roundIndex + 1 >= m.totalRounds) {
              const eligible = hostPlayersRef.current.filter(
                (p) => p.id !== moutonBlackSheepIdRef.current
              );
              const pool = eligible.length > 0 ? eligible : hostPlayersRef.current;
              const topScore = Math.max(0, ...pool.map((p) => p.score));
              const nextParty: PartyPublicState = {
                game: 'mouton',
                mouton: {
                  ...m,
                  winnerIds: pool
                    .filter((p) => p.score === topScore)
                    .map((p) => p.id),
                  stage: 'PODIUM',
                },
              };
              roomDocRef.current = { ...room, partyState: nextParty };
              await updateRoomFields(code, { partyState: nextParty });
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
                moutonAnswer: null,
                updatedAt: serverTimestamp(),
              });
              return { ...p, moutonAnswer: null };
            });
            hostPlayersRef.current = resetPlayers;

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
                stage: 'WRITING',
              },
            };
            batch.update(doc(db, 'rooms', code), {
              partyState: nextParty,
              hostNow: Date.now(),
              updatedAt: serverTimestamp(),
            });
            roomDocRef.current = { ...room, partyState: nextParty };
            try {
              await batch.commit();
            } catch (err) {
              handleFirestoreError(err, OperationType.WRITE, `rooms/${code}`);
            }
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
            try {
              await batch.commit();
            } catch (err) {
              handleFirestoreError(err, OperationType.WRITE, `rooms/${code}`);
            }
            return;
          }

          case 'codenames_balance_teams': {
            if (room.activeGame !== 'codenames') return;
            const { list: balanced, changedIds } = balanceCodenamesPlayersList(
              hostPlayersRef.current,
              true
            );
            hostPlayersRef.current = balanced;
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
            try {
              await batch.commit();
            } catch (err) {
              handleFirestoreError(err, OperationType.WRITE, `rooms/${code}`);
            }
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
            const word = String(msg.word || '').trim().toUpperCase().slice(0, 30);
            if (!word) return;
            const count = Math.max(0, Math.min(9, Math.round(Number(msg.count) || 0)));
            const nextCn: CodenamesPublicState = {
              ...cn,
              clueWord: word,
              clueCount: count,
              guessesUsedThisTurn: 0,
              maxGuessesThisTurn: count === 0 ? 9 : count + 1,
              stage: 'GUESS',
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
            roomDocRef.current = { ...room, partyState: nextParty };
            await updateRoomFields(code, { partyState: nextParty });
            return;
          }

          case 'codenames_guess': {
            if (room.partyState?.game !== 'codenames') return;
            const cn: CodenamesPublicState = {
              ...room.partyState.codenames,
              cards: room.partyState.codenames.cards.map((c) => ({ ...c })),
              logs: [...room.partyState.codenames.logs],
            };
            if (cn.stage !== 'GUESS') return;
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
              cn.winnerTeam = cn.turnTeam === 'red' ? 'blue' : 'red';
              cn.winReason = `L’équipe ${
                cn.turnTeam === 'red' ? 'Rouge' : 'Bleue'
              } a retourné l’Assassin (${card.word}) !`;
              cn.fullColorsOnPodium = [...cnColorsRef.current];
              cn.stage = 'PODIUM';
            } else if (cn.redRemaining === 0 || cn.blueRemaining === 0) {
              cn.winnerTeam = cn.redRemaining === 0 ? 'red' : 'blue';
              cn.winReason = `Tous les agents ${
                cn.winnerTeam === 'red' ? 'Rouges' : 'Bleus'
              } ont été retrouvés !`;
              cn.fullColorsOnPodium = [...cnColorsRef.current];
              cn.stage = 'PODIUM';
            } else if (secretColor === cn.turnTeam) {
              cn.guessesUsedThisTurn += 1;
              if (cn.guessesUsedThisTurn >= cn.maxGuessesThisTurn) {
                cn.turnTeam = cn.turnTeam === 'red' ? 'blue' : 'red';
                cn.clueWord = null;
                cn.clueCount = null;
                cn.stage = 'CLUE';
              }
            } else {
              cn.turnTeam = cn.turnTeam === 'red' ? 'blue' : 'red';
              cn.clueWord = null;
              cn.clueCount = null;
              cn.stage = 'CLUE';
            }

            const nextParty: PartyPublicState = { game: 'codenames', codenames: cn };
            roomDocRef.current = { ...room, partyState: nextParty };
            await updateRoomFields(code, { partyState: nextParty });
            return;
          }

          case 'codenames_end_turn': {
            if (room.partyState?.game !== 'codenames') return;
            const cn = room.partyState.codenames;
            if (cn.stage !== 'GUESS') return;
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
              stage: 'CLUE',
            };
            const nextParty: PartyPublicState = { game: 'codenames', codenames: nextCn };
            roomDocRef.current = { ...room, partyState: nextParty };
            await updateRoomFields(code, { partyState: nextParty });
            return;
          }

          // --- LOUP-GAROU HOST CONTROLS ---
          case 'lg_start_night': {
            if (room.partyState?.game !== 'loup_garou' || !lgSecretsRef.current) return;
            const lg: LoupGarouPublicState = {
              ...room.partyState.loupGarou,
              players: room.partyState.loupGarou.players.map((p) => ({ ...p })),
              dawnEvents: [...room.partyState.loupGarou.dawnEvents],
            };
            if (lg.stage !== 'ROLE_REVEAL' && lg.stage !== 'DAWN') return;
            const secrets = lgSecretsRef.current;
            lgBeginNightFs(lg, secrets, lg.stage !== 'ROLE_REVEAL');
            lgSecretsRef.current = secrets;
            await syncLgSecretsDoc(code, user.uid, secrets);

            const pBatch = writeBatch(db);
            for (const p of lg.players) {
              pBatch.update(doc(db, 'rooms', code, 'players', p.id), {
                lgWolfProposals: [],
                lgWolfConsensus: null,
                lgWolfDraftTargetId: null,
                lgWolfSignal: null,
                lgMyDayVoteTargetId: null,
                updatedAt: serverTimestamp(),
              });
            }
            await pBatch.commit().catch(() => {});

            const nextParty: PartyPublicState = { game: 'loup_garou', loupGarou: lg };
            const standings = buildPublicStandings(
              hostPlayersRef.current,
              room.settings,
              'PARTY_ACTIVE',
              nextParty
            );
            lastStandingsJsonRef.current = JSON.stringify(standings);
            roomDocRef.current = { ...room, partyState: nextParty, standings };
            await updateRoomFields(code, { partyState: nextParty, standings });
            return;
          }

          case 'lg_force_next_night': {
            if (room.partyState?.game !== 'loup_garou' || !lgSecretsRef.current) return;
            const lg: LoupGarouPublicState = {
              ...room.partyState.loupGarou,
              players: room.partyState.loupGarou.players.map((p) => ({ ...p })),
              dawnEvents: [...room.partyState.loupGarou.dawnEvents],
            };
            if (
              lg.stage !== 'NIGHT_CUPIDON' &&
              lg.stage !== 'NIGHT_VOYANTE' &&
              lg.stage !== 'NIGHT_LOUPS' &&
              lg.stage !== 'NIGHT_SORCIERE'
            ) {
              return;
            }
            const prevStage = lg.stage;
            const secrets = lgSecretsRef.current;
            if (lg.stage === 'NIGHT_CUPIDON' && !secrets.lovers) {
              const alive = lg.players.filter((p) => p.alive);
              if (alive.length >= 2) {
                const p1 = alive[0];
                const p2 = alive[1];
                secrets.lovers = [p1.id, p2.id];
                const pBatch = writeBatch(db);
                pBatch.update(doc(db, 'rooms', code, 'players', p1.id), {
                  lgLoverName: p2.name.slice(0, 30),
                  updatedAt: serverTimestamp(),
                });
                pBatch.update(doc(db, 'rooms', code, 'players', p2.id), {
                  lgLoverName: p1.name.slice(0, 30),
                  updatedAt: serverTimestamp(),
                });
                await pBatch.commit().catch(() => {});
              }
            }
            if (lg.stage === 'NIGHT_LOUPS' && !secrets.pendingVictimId) {
              const tally = new Map<string, number>();
              Object.values(secrets.wolfVotes).forEach((tid) => {
                tally.set(tid, (tally.get(tid) ?? 0) + 1);
              });
              const sorted = Array.from(tally.entries()).sort((a, b) => b[1] - a[1]);
              if (sorted[0]?.[0]) {
                secrets.pendingVictimId = sorted[0][0];
              } else {
                const fallbackTarget =
                  lg.players.find((p) => p.alive && secrets.roles[p.id] !== 'loup') ??
                  lg.players.find((p) => p.alive);
                secrets.pendingVictimId = fallbackTarget?.id ?? null;
              }
            }
            if (lg.stage === 'NIGHT_SORCIERE') {
              lgResolveNightToDawnFs(lg, secrets);
            } else {
              lgAdvanceToStageOrDawnFs(lg, secrets, lg.stage);
            }

            if (prevStage === 'NIGHT_LOUPS' && lg.stage !== 'NIGHT_LOUPS') {
              const wBatch = writeBatch(db);
              for (const p of lg.players) {
                if (secrets.roles[p.id] === 'loup') {
                  wBatch.update(doc(db, 'rooms', code, 'players', p.id), {
                    lgWolfProposals: [],
                    lgWolfConsensus: null,
                    lgWolfDraftTargetId: null,
                    lgWolfSignal: null,
                    updatedAt: serverTimestamp(),
                  });
                }
              }
              await wBatch.commit().catch(() => {});
            }

            const witchEntry = Object.entries(secrets.roles).find(
              ([, r]) => r === 'sorciere'
            );
            if (witchEntry) {
              const witchId = witchEntry[0];
              if (lg.stage === 'NIGHT_SORCIERE') {
                const victimName =
                  secrets.witchHealAvailable && secrets.pendingVictimId
                    ? lg.players
                        .find((x) => x.id === secrets.pendingVictimId)
                        ?.name.slice(0, 30) ?? null
                    : null;
                await updateDoc(doc(db, 'rooms', code, 'players', witchId), {
                  lgWitchVictimName: victimName,
                  updatedAt: serverTimestamp(),
                }).catch(() => {});
              } else {
                await updateDoc(doc(db, 'rooms', code, 'players', witchId), {
                  lgWitchVictimName: null,
                  updatedAt: serverTimestamp(),
                }).catch(() => {});
              }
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
            roomDocRef.current = { ...room, partyState: nextParty, standings };
            await updateRoomFields(code, { partyState: nextParty, standings });
            return;
          }

          case 'lg_advance_dawn': {
            if (room.partyState?.game !== 'loup_garou' || !lgSecretsRef.current) return;
            const lg = room.partyState.loupGarou;
            if (lg.stage !== 'DAWN') return;
            const secrets = lgSecretsRef.current;
            secrets.dayVotes = {};
            lgSecretsRef.current = secrets;
            await syncLgSecretsDoc(code, user.uid, secrets);

            const pBatch = writeBatch(db);
            for (const p of lg.players) {
              pBatch.update(doc(db, 'rooms', code, 'players', p.id), {
                lgMyDayVoteTargetId: null,
                updatedAt: serverTimestamp(),
              });
            }
            await pBatch.commit().catch(() => {});

            const nextLg: LoupGarouPublicState = {
              ...lg,
              players: lg.players.map((p) => ({
                ...p,
                hasVotedDay: false,
                dayVoteTargetId: null,
              })),
              dayVoteResult: null,
              dayVoteRound: 1,
              dayVoteRunoffIds: null,
              dayVoteBreakdown: null,
              dayVoteSummary: null,
              stage: 'DAY_VOTE',
            };
            const nextParty: PartyPublicState = { game: 'loup_garou', loupGarou: nextLg };
            roomDocRef.current = { ...room, partyState: nextParty };
            await updateRoomFields(code, { partyState: nextParty });
            return;
          }

          case 'lg_resolve_day_vote': {
            if (room.partyState?.game !== 'loup_garou' || !lgSecretsRef.current) return;
            const lg: LoupGarouPublicState = {
              ...room.partyState.loupGarou,
              players: room.partyState.loupGarou.players.map((p) => ({ ...p })),
              dawnEvents: [...room.partyState.loupGarou.dawnEvents],
            };
            if (lg.stage !== 'DAY_VOTE') return;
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
                lg.dayVoteResult = `${victim?.name ?? 'Le suspect'} recueille la majorité (${topCount} voix) !`;
              } else {
                const tiedNames = tiedIds
                  .map((id) => lg.players.find((p) => p.id === id)?.name ?? '')
                  .filter(Boolean);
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
            roomDocRef.current = { ...room, partyState: nextParty, standings };
            await updateRoomFields(code, { partyState: nextParty, standings });
            return;
          }

          case 'lg_continue_after_vote': {
            if (room.partyState?.game !== 'loup_garou' || !lgSecretsRef.current) return;
            const lg: LoupGarouPublicState = {
              ...room.partyState.loupGarou,
              players: room.partyState.loupGarou.players.map((p) => ({ ...p })),
              dawnEvents: [...room.partyState.loupGarou.dawnEvents],
            };
            if (lg.stage !== 'DAY_VOTE_REVEAL') return;
            const secrets = lgSecretsRef.current;
            secrets.dayVotes = secrets.dayVotes ?? {};

            const clearVoteDocs = async () => {
              const pBatch = writeBatch(db);
              for (const p of lg.players) {
                pBatch.update(doc(db, 'rooms', code, 'players', p.id), {
                  lgMyDayVoteTargetId: null,
                  updatedAt: serverTimestamp(),
                });
              }
              await pBatch.commit().catch(() => {});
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
              const sorted = Array.from(tally.entries()).sort((a, b) => b[1] - a[1]);
              const victimId = sorted[0]?.[0];
              if (victimId) {
                const res = lgApplyKillsAndCheckEndFs(
                  lg,
                  secrets,
                  [{ playerId: victimId, cause: 'Banni(e) au vote du village 🔥' }],
                  'NIGHT'
                );
                lg.dayVoteResult = res.events.join(' · ') || lg.dayVoteResult;
                if (!res.triggeredHunter && !res.ended) {
                  lgBeginNightFs(lg, secrets, true);
                }
                await clearVoteDocs();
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
                roomDocRef.current = { ...room, partyState: nextParty, standings };
                await updateRoomFields(code, { partyState: nextParty, standings });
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
              await clearVoteDocs();
              lgSecretsRef.current = secrets;
              await syncLgSecretsDoc(code, user.uid, secrets);
              const nextParty: PartyPublicState = { game: 'loup_garou', loupGarou: lg };
              roomDocRef.current = { ...room, partyState: nextParty };
              await updateRoomFields(code, { partyState: nextParty });
              return;
            }

            lgBeginNightFs(lg, secrets, true);
            await clearVoteDocs();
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
            roomDocRef.current = { ...room, partyState: nextParty, standings };
            await updateRoomFields(code, { partyState: nextParty, standings });
            return;
          }

          case 'lg_hunter_shoot': {
            if (room.partyState?.game !== 'loup_garou' || !lgSecretsRef.current) return;
            const lg: LoupGarouPublicState = {
              ...room.partyState.loupGarou,
              players: room.partyState.loupGarou.players.map((p) => ({ ...p })),
              dawnEvents: [...room.partyState.loupGarou.dawnEvents],
            };
            if (lg.stage !== 'HUNTER_SHOT') return;
            const target = lg.players.find((p) => p.id === msg.targetId && p.alive);
            if (!target) return;
            const secrets = lgSecretsRef.current;
            const afterStage = secrets.afterHunterStage;
            lg.pendingHunterId = null;
            const res = lgApplyKillsAndCheckEndFs(
              lg,
              secrets,
              [{ playerId: target.id, cause: 'Abattu(e) par le Garde-Chasse 🔫' }],
              afterStage
            );
            lg.dawnEvents = [...lg.dawnEvents, ...res.events];
            if (!res.triggeredHunter && !res.ended) {
              if (afterStage === 'DAWN') {
                lg.stage = 'DAWN';
              } else {
                lgBeginNightFs(lg, secrets, true);
              }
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
            roomDocRef.current = { ...room, partyState: nextParty, standings };
            await updateRoomFields(code, { partyState: nextParty, standings });
            return;
          }

          // --- QUI SUIS-JE ? HOST CONTROLS ---
          case 'qs_next_turn': {
            if (room.partyState?.game !== 'qui_suis_je') return;
            const qs: QuiSuisJePublicState = {
              ...room.partyState.quiSuisJe,
              turnOrder: [...room.partyState.quiSuisJe.turnOrder],
              players: room.partyState.quiSuisJe.players.map((p) => ({ ...p })),
              foundHistory: [...room.partyState.quiSuisJe.foundHistory],
              winnerIds: [...room.partyState.quiSuisJe.winnerIds],
            };
            if (qs.stage !== 'PLAYING' || qs.turnOrder.length === 0) return;
            const curIdx = qs.activePlayerId
              ? qs.turnOrder.indexOf(qs.activePlayerId)
              : -1;
            const nextIdx = curIdx >= 0 ? (curIdx + 1) % qs.turnOrder.length : 0;
            if (nextIdx === 0) {
              qs.roundNumber += 1;
            }
            qs.activePlayerId = qs.turnOrder[nextIdx] ?? null;
            const nextPlayer = qs.players.find((p) => p.id === qs.activePlayerId);
            qs.lastEvent = nextPlayer
              ? `🎙️ C’est au tour de ${nextPlayer.name} de poser une question !`
              : qs.lastEvent;
            const nextParty: PartyPublicState = { game: 'qui_suis_je', quiSuisJe: qs };
            roomDocRef.current = { ...room, partyState: nextParty };
            await updateRoomFields(code, { partyState: nextParty });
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
            qs.activePlayerId = msg.playerId;
            const nextPlayer = qs.players.find((p) => p.id === msg.playerId);
            if (nextPlayer) {
              qs.lastEvent = `🎙️ La parole passe à ${nextPlayer.name} !`;
            }
            const nextParty: PartyPublicState = { game: 'qui_suis_je', quiSuisJe: qs };
            roomDocRef.current = { ...room, partyState: nextParty };
            await updateRoomFields(code, { partyState: nextParty });
            return;
          }

          case 'qs_mark_found': {
            if (room.partyState?.game !== 'qui_suis_je' || !qsSecretsRef.current) return;
            const qsSecrets = qsSecretsRef.current;
            const qs: QuiSuisJePublicState = {
              ...room.partyState.quiSuisJe,
              turnOrder: [...room.partyState.quiSuisJe.turnOrder],
              players: room.partyState.quiSuisJe.players.map((p) => ({ ...p })),
              foundHistory: [...room.partyState.quiSuisJe.foundHistory],
              winnerIds: [...room.partyState.quiSuisJe.winnerIds],
            };
            if (qs.stage !== 'PLAYING') return;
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
              qs.stage = 'PODIUM';
              qs.lastEvent = `🏆 ${summary.name} devine « ${currentCard.character} » et remporte la partie !`;
            } else {
              if (qsSecrets.deck.length === 0) {
                qsSecrets.deck = shuffleQuiSuisJeDeck();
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
              batch.update(doc(db, 'rooms', code, 'players', p.id), {
                score: p.score,
                qsVisibleOthers: p.qsVisibleOthers,
                qsFoundWords: p.qsFoundWords,
                updatedAt: serverTimestamp(),
              });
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
            roomDocRef.current = { ...room, partyState: nextParty, standings };
            await batch.commit().catch((err) =>
              handleFirestoreError(err, OperationType.WRITE, `rooms/${code}`)
            );
            return;
          }

          case 'qs_reroll_character': {
            if (room.partyState?.game !== 'qui_suis_je' || !qsSecretsRef.current) return;
            const qsSecrets = qsSecretsRef.current;
            const qs: QuiSuisJePublicState = {
              ...room.partyState.quiSuisJe,
              turnOrder: [...room.partyState.quiSuisJe.turnOrder],
              players: room.partyState.quiSuisJe.players.map((p) => ({ ...p })),
              foundHistory: [...room.partyState.quiSuisJe.foundHistory],
              winnerIds: [...room.partyState.quiSuisJe.winnerIds],
            };
            if (qs.stage !== 'PLAYING') return;
            const summary = qs.players.find((p) => p.id === msg.playerId);
            if (!summary) return;
            if (qsSecrets.deck.length === 0) {
              qsSecrets.deck = shuffleQuiSuisJeDeck();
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
              batch.update(doc(db, 'rooms', code, 'players', p.id), {
                qsVisibleOthers: vis,
                updatedAt: serverTimestamp(),
              });
            }
            const nextParty: PartyPublicState = { game: 'qui_suis_je', quiSuisJe: qs };
            batch.update(doc(db, 'rooms', code), {
              partyState: nextParty,
              hostNow: Date.now(),
              updatedAt: serverTimestamp(),
            });
            roomDocRef.current = { ...room, partyState: nextParty };
            await batch.commit().catch((err) =>
              handleFirestoreError(err, OperationType.WRITE, `rooms/${code}`)
            );
            return;
          }

          case 'qs_finish_game': {
            if (room.partyState?.game !== 'qui_suis_je' || !qsSecretsRef.current) return;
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
            qs.stage = 'PODIUM';
            qs.lastEvent = `🎭 Révélation générale des personnages sur le front !`;
            const nextParty: PartyPublicState = { game: 'qui_suis_je', quiSuisJe: qs };
            roomDocRef.current = { ...room, partyState: nextParty };
            await updateRoomFields(code, { partyState: nextParty });
            return;
          }

          case 'kick_player': {
            const pPath = `rooms/${code}/players/${msg.playerId}`;
            try {
              await deleteDoc(doc(db, 'rooms', code, 'players', msg.playerId));
            } catch (err) {
              handleFirestoreError(err, OperationType.DELETE, pPath);
            }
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
              await updateDoc(pRef, {
                moutonAnswer: clean,
                updatedAt: serverTimestamp(),
              });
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
              await updateDoc(pRef, {
                cnClueWord: word,
                cnClueCount: count,
                cnGuessIndex: null,
                cnActionType: 'clue',
                cnActionNonce: nextPlayerNonce(),
                updatedAt: serverTimestamp(),
              });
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
              await updateDoc(pRef, {
                cnClueWord: null,
                cnClueCount: null,
                cnGuessIndex: msg.cardIndex,
                cnActionType: 'guess',
                cnActionNonce: nextPlayerNonce(),
                updatedAt: serverTimestamp(),
              });
            } catch (err) {
              handleFirestoreError(err, OperationType.UPDATE, pPath);
            }
            return;
          }

          case 'codenames_end_turn': {
            if (
              room.phase !== 'PARTY_ACTIVE' ||
              room.partyState?.game !== 'codenames' ||
              room.partyState.codenames.stage !== 'GUESS'
            ) {
              return;
            }
            try {
              await updateDoc(pRef, {
                cnClueWord: null,
                cnClueCount: null,
                cnGuessIndex: null,
                cnActionType: 'end_turn',
                cnActionNonce: nextPlayerNonce(),
                updatedAt: serverTimestamp(),
              });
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
              await updateDoc(pRef, {
                lgRoleAcked: true,
                updatedAt: serverTimestamp(),
              });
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
              await updateDoc(pRef, {
                lgNightTargetId: msg.targetId,
                lgNightTarget2Id: msg.target2Id ?? null,
                lgWitchAction: null,
                lgActionNonce: nextPlayerNonce(),
                updatedAt: serverTimestamp(),
              });
            } catch (err) {
              handleFirestoreError(err, OperationType.UPDATE, pPath);
            }
            return;
          }

          case 'lg_witch_action': {
            if (
              room.phase !== 'PARTY_ACTIVE' ||
              room.partyState?.game !== 'loup_garou' ||
              room.partyState.loupGarou.stage !== 'NIGHT_SORCIERE'
            ) {
              return;
            }
            try {
              await updateDoc(pRef, {
                lgWitchAction: msg.action,
                lgNightTargetId: msg.poisonTargetId ?? null,
                lgNightTarget2Id: null,
                lgActionNonce: nextPlayerNonce(),
                updatedAt: serverTimestamp(),
              });
            } catch (err) {
              handleFirestoreError(err, OperationType.UPDATE, pPath);
            }
            return;
          }

          case 'lg_wolf_propose': {
            if (
              room.phase !== 'PARTY_ACTIVE' ||
              room.partyState?.game !== 'loup_garou' ||
              room.partyState.loupGarou.stage !== 'NIGHT_LOUPS'
            ) {
              return;
            }
            const allowedSignals: LgWolfSignal[] = ['target', 'ok', 'risky', 'switch'];
            const nextSignal: LgWolfSignal | null =
              msg.signal && allowedSignals.includes(msg.signal)
                ? msg.signal
                : (me?.lgWolfSignal ?? 'target');
            try {
              await updateDoc(pRef, {
                lgWolfDraftTargetId: msg.targetId ?? null,
                lgWolfSignal: nextSignal,
                lgWolfProposeNonce: nextPlayerNonce(),
                updatedAt: serverTimestamp(),
              });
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
              await updateDoc(pRef, {
                lgNightTargetId: msg.targetId,
                lgNightTarget2Id: null,
                lgWitchAction: null,
                lgMyDayVoteTargetId: msg.targetId,
                lgActionNonce: nextPlayerNonce(),
                updatedAt: serverTimestamp(),
              });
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
              await updateDoc(pRef, {
                lgNightTargetId: msg.targetId,
                lgNightTarget2Id: null,
                lgWitchAction: null,
                lgActionNonce: nextPlayerNonce(),
                updatedAt: serverTimestamp(),
              });
            } catch (err) {
              handleFirestoreError(err, OperationType.UPDATE, pPath);
            }
            return;
          }

          case 'qs_next_turn': {
            if (
              room.phase !== 'PARTY_ACTIVE' ||
              room.partyState?.game !== 'qui_suis_je' ||
              room.partyState.quiSuisJe.stage !== 'PLAYING' ||
              room.partyState.quiSuisJe.activePlayerId !== uid
            ) {
              return;
            }
            try {
              await updateDoc(pRef, {
                qsActionType: 'next_turn',
                qsActionNonce: nextPlayerNonce(),
                updatedAt: serverTimestamp(),
              });
            } catch (err) {
              handleFirestoreError(err, OperationType.UPDATE, pPath);
            }
            return;
          }

          case 'send_reaction': {
            if (!me) return;
            const text = msg.text.trim().slice(0, BLUEPRINT_LIMITS.REACTION_TEXT_MAX);
            if (!text) return;
            const rId = `r-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
            const rPath = `rooms/${code}/reactions/${rId}`;
            try {
              await setDoc(doc(db, 'rooms', code, 'reactions', rId), {
                uid,
                roomCode: code,
                roomHostUid: room.hostUid,
                playerName: me.name,
                playerAvatar: me.avatar,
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
    },
    [
      activeRoomCode,
      advancePhase,
      clearHostTimer,
      role,
      scheduleRevealAdvance,
      startCodenamesBoardFs,
      startQuestionIntro,
      syncLgSecretsDoc,
      syncQsSecretsDoc,
      updateRoomFields,
    ]
  );

  const clearError = useCallback(() => setErrorMessage(null), []);

  return {
    authReady,
    firebaseUser,
    authLoading,
    role,
    playerId,
    roomState,
    serverOffsetMs,
    errorMessage,
    reactions,
    signInGoogle,
    createRoom,
    joinRoom,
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
