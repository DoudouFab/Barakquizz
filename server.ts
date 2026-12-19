import 'dotenv/config';
import express from 'express';
import { createServer } from 'http';
import path from 'path';
import { fileURLToPath } from 'url';
import crypto from 'crypto';
import { WebSocketServer, WebSocket } from 'ws';
import {
  CATEGORIES_META,
  TEAMS_META,
  type ClientMessage,
  type CodenamesCardColor,
  type DifficultyFilter,
  type GamePhase,
  type ImposteurRoleId,
  type ImposteurVoteBreakdownEntry,
  type LgDayVoteBreakdownEntry,
  type LgWolfProposal,
  type LgWolfSignal,
  type LoupGarouRoleId,
  type LoupGarouStage,
  type MoutonAnswerEntry,
  type PartyGameId,
  type PartyPrivateView,
  type PartyPublicState,
  type Player,
  type PlayerAnswerRecord,
  type PodiumQuestionRecap,
  type Question,
  type QuiSuisJeRevealEntry,
  type ReadyMode,
  type RevealStats,
  type RoomPublicState,
  type RoomSettings,
  type ScoringMode,
  type ServerMessage,
  type SpecialRoundType,
  type TeamId,
} from './shared/types.ts';
import {
  getCatalogSummary,
  inferQuestionTheme,
  selectQuestionsForGame,
  selectTestDemoQuestions,
} from './shared/questionEngine.ts';
import {
  buildSpecialRoundSchedule,
  TEST_DEMO_SPECIAL_SCHEDULE,
} from './shared/specialRounds.ts';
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
} from './shared/partyData.ts';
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
} from './shared/newPartyGames.ts';
import { computeSessionPodiumBonuses } from './shared/sessionScoring.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const IS_PROD = process.env.NODE_ENV === 'production';

interface ServerLgSecrets {
  roles: Record<string, LoupGarouRoleId>;
  lovers: [string, string] | null;
  witchHealAvailable: boolean;
  witchPoisonAvailable: boolean;
  witchProtectTargetId?: string | null;
  wolfVotes: Record<string, string>;
  wolfProposals: Record<string, { targetId: string | null; signal: LgWolfSignal | null; note?: string | null }>;
  dayVotes: Record<string, string | 'skip'>;
  pendingVictimId: string | null;
  witchSaved: boolean;
  poisonTargetId: string | null;
  salvateurTargetId: string | null;
  lastSalvateurTargetId: string | null;
  corbeauTargetId: string | null;
  ancienShieldAvailable: boolean;
  peekInfoByPlayer: Record<string, string>;
  afterHunterStage: 'DAWN' | 'NIGHT';
}

interface ServerQsSecrets {
  assignments: Record<string, { character: string; category: string }>;
  foundWordsByPlayer: Record<string, string[]>;
  deck: Array<{ name: string; category: string }>;
}

interface ServerImpSecrets {
  roles: Record<string, ImposteurRoleId>;
  words: Record<string, string | null>;
  villageWord: string;
  imposteurWord: string;
  usedVillageWords: string[];
  votes: Record<string, string | 'skip'>;
  clueTurnIdx: number;
}

type ServerNewGameSecrets =
  | { game: 'time_bomb'; data: TimeBombSecrets }
  | { game: 'gartic_phone'; data: GarticPhoneSecrets }
  | { game: 'fake_artist'; data: FakeArtistSecrets }
  | { game: 'jackbox'; data: JackboxSecrets }
  | { game: 'blooket'; data: BlooketSecrets };

interface ServerPlayer extends Player {
  token: string;
  socket: WebSocket | null;
  answerTimestamp: number | null;
  answerHistory: PlayerAnswerRecord[];
  sessionScore: number;
  spectator: boolean;
}

interface ServerRoom {
  roomCode: string;
  hostToken: string;
  hostSocket: WebSocket | null;
  tvSockets: Set<WebSocket>;
  activeGame: PartyGameId;
  phase: GamePhase;
  settings: RoomSettings;
  players: Map<string, ServerPlayer>;
  customQuestions: Question[];
  gameQuestions: Question[];
  specialSchedule: SpecialRoundType[];
  subsidiaryIndices: Set<number>;
  usedQuestionIds: Set<string>;
  currentQuestionIndex: number;
  questionStartedAt: number | null;
  questionExtraMs: number;
  phaseEndsAt: number | null;
  autoAdvancePaused: boolean;
  revealStats: RevealStats | null;
  partyState: PartyPublicState | null;
  moutonPromptOrder: number[];
  moutonAnswers: Map<string, string>;
  moutonBlackSheepId: string | null;
  codenamesColors: CodenamesCardColor[];
  lgSecrets: ServerLgSecrets | null;
  qsSecrets: ServerQsSecrets | null;
  impSecrets: ServerImpSecrets | null;
  newGameSecrets: ServerNewGameSecrets | null;
  phaseTimer: NodeJS.Timeout | null;
  lastActivityAt: number;
  sessionGamesPlayed: number;
  sessionBonusAwarded: boolean;
}

interface SocketMeta {
  roomCode: string | null;
  role: 'host' | 'player' | 'tv' | null;
  playerId: string | null;
}

const rooms = new Map<string, ServerRoom>();
const socketMeta = new WeakMap<WebSocket, SocketMeta>();

const RECENT_HISTORY_LIMIT = 3000;
const recentQuestionHistory: string[] = [];

function recordPlayedQuestions(questions: Question[]) {
  for (const q of questions) {
    if (q.category === 'custom') continue;
    const existingIdx = recentQuestionHistory.indexOf(q.id);
    if (existingIdx !== -1) {
      recentQuestionHistory.splice(existingIdx, 1);
    }
    recentQuestionHistory.push(q.id);
    while (recentQuestionHistory.length > RECENT_HISTORY_LIMIT) {
      recentQuestionHistory.shift();
    }
  }
}

function generateRoomCode(): string {
  for (let i = 0; i < 100; i++) {
    const code = String(Math.floor(1000 + Math.random() * 9000));
    if (!rooms.has(code)) return code;
  }
  return String(Math.floor(10000 + Math.random() * 89999));
}

function generateToken(): string {
  return crypto.randomBytes(16).toString('hex');
}

function sendJson(ws: WebSocket | null, payload: ServerMessage) {
  if (ws && ws.readyState === WebSocket.OPEN) {
    ws.send(JSON.stringify(payload));
  }
}

const APERO_GAGES = [
  'Les joueurs dans le négatif prennent une petite gorgée !',
  'Le dernier à avoir répondu juste trinque avec son voisin de gauche !',
  'Ceux qui ont raté la question distribuent les chips autour de la table !',
  'Les joueurs à -500 pts crient « Santé fieu ! » bien fort !',
  'Le plus lent de la manche sert le prochain verre !',
  'Pas de pitié : -500 points et deux gorgées pour les distraits !',
];

function sanitizeAvatar(raw: unknown): string {
  if (typeof raw !== 'string') return '🍺';
  const trimmed = raw.trim();
  if (!trimmed) return '🍺';
  if (trimmed.startsWith('data:image/')) {
    if (
      trimmed.length <= 45000 &&
      /^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/.test(trimmed)
    ) {
      return trimmed;
    }
    return '🍺';
  }
  return Array.from(trimmed).slice(0, 4).join('') || '🍺';
}

function getActiveTeamIds(teamCount: 2 | 3 | 4): TeamId[] {
  return TEAMS_META.slice(0, teamCount).map((t) => t.id);
}

function assignPlayerToLightestTeam(room: ServerRoom, player: ServerPlayer) {
  const activeTeams = getActiveTeamIds(room.settings.teamCount);
  if (player.teamId && activeTeams.includes(player.teamId)) return;
  const counts = new Map<TeamId, number>(activeTeams.map((t) => [t, 0]));
  for (const p of room.players.values()) {
    if (p.id !== player.id && p.teamId && counts.has(p.teamId)) {
      counts.set(p.teamId, (counts.get(p.teamId) ?? 0) + 1);
    }
  }
  let bestTeam = activeTeams[0];
  let minCount = Infinity;
  for (const t of activeTeams) {
    const c = counts.get(t) ?? 0;
    if (c < minCount) {
      minCount = c;
      bestTeam = t;
    }
  }
  player.teamId = bestTeam;
}

function syncRoomTeams(room: ServerRoom) {
  if (!room.settings.teamMode) return;
  for (const player of room.players.values()) {
    assignPlayerToLightestTeam(room, player);
  }
}

function getRoomSpecialRound(
  room: ServerRoom,
  index = room.currentQuestionIndex
): SpecialRoundType {
  if (index < 0 || index >= room.specialSchedule.length) {
    return 'normal';
  }
  return room.specialSchedule[index];
}

function buildPodiumQuestions(room: ServerRoom): PodiumQuestionRecap[] {
  const playedCount = Math.min(
    room.gameQuestions.length,
    Math.max(0, room.currentQuestionIndex + 1)
  );
  const recap: PodiumQuestionRecap[] = [];
  for (let i = 0; i < playedCount; i++) {
    const q = room.gameQuestions[i];
    if (!q) continue;
    recap.push({
      index: i,
      id: q.id,
      category: q.category,
      theme: q.theme ?? inferQuestionTheme(q),
      prompt: q.prompt,
      options: q.options,
      correctIndex: q.correctIndex,
      punchline: q.punchline,
      specialRound: getRoomSpecialRound(room, i),
    });
  }
  return recap;
}

function toPublicPlayers(
  room: ServerRoom,
  viewerPlayerId: string | null
): Player[] {
  const hideOtherScores =
    !room.settings.showIntermediateLeaderboard && room.phase !== 'PODIUM';

  const list = Array.from(room.players.values()).map((p) => {
    const isSelf = viewerPlayerId !== null && p.id === viewerPlayerId;
    const canSeeScore = !hideOtherScores || isSelf;
    const includeHistory =
      room.phase === 'PODIUM' && (isSelf || viewerPlayerId === null);

    return {
      id: p.id,
      name: p.name,
      avatar: p.avatar,
      teamId: room.settings.teamMode ? p.teamId : null,
      ready: p.ready,
      score: canSeeScore ? p.score : 0,
      streak: canSeeScore ? p.streak : 0,
      lastPointsEarned: canSeeScore ? p.lastPointsEarned : 0,
      lastAnswerCorrect: canSeeScore ? p.lastAnswerCorrect : null,
      lastAnswerIndex:
        room.phase === 'QUESTION_REVEAL' ||
        room.phase === 'LEADERBOARD' ||
        room.phase === 'PODIUM'
          ? p.lastAnswerIndex
          : null,
      answeredCurrent: p.answeredCurrent,
      betDouble: isSelf || room.phase !== 'QUESTION_INTRO' ? p.betDouble : false,
      betLocked: p.betLocked,
      eliminated: p.eliminated,
      eliminatedAtQuestion: p.eliminatedAtQuestion,
      passedSubsidiary: p.passedSubsidiary,
      joker5050Remaining: p.joker5050Remaining,
      jokerShieldRemaining: p.jokerShieldRemaining,
      activeShieldCurrent: isSelf ? p.activeShieldCurrent : false,
      eliminatedOptionsCurrent:
        isSelf && room.phase === 'QUESTION_ACTIVE'
          ? p.eliminatedOptionsCurrent
          : [],
      connected: p.connected,
      sessionScore: p.sessionScore,
      spectator: p.spectator,
      partyTeam: p.partyTeam ?? null,
      partyRole: p.partyRole ?? null,
      lgAlive: p.lgAlive ?? true,
      ...(includeHistory ? { answerHistory: p.answerHistory } : {}),
    };
  });

  if (hideOtherScores) {
    // Keep stable join order so nobody can infer rankings by order!
    return list;
  }

  if (room.settings.suddenDeathEnabled && room.phase === 'PODIUM') {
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

function buildPartyPrivateView(
  room: ServerRoom,
  viewerPlayerId: string | null
): PartyPrivateView | null {
  if (!viewerPlayerId || room.phase !== 'PARTY_ACTIVE' || !room.partyState) {
    return null;
  }
  const viewer = room.players.get(viewerPlayerId);
  if (!viewer) return null;

  if (room.partyState.game === 'mouton') {
    return {
      moutonMyAnswer: room.moutonAnswers.get(viewerPlayerId) ?? null,
    };
  }

  if (room.partyState.game === 'codenames') {
    const isSpymaster = viewer.partyRole === 'spymaster';
    return {
      codenamesSpyColors: isSpymaster ? [...room.codenamesColors] : null,
    };
  }

  if (room.partyState.game === 'loup_garou' && room.lgSecrets) {
    const secrets = room.lgSecrets;
    const lg = room.partyState.loupGarou;
    const myRole = secrets.roles[viewerPlayerId] ?? null;
    const lgWolfAllies =
      myRole === 'loup'
        ? Array.from(room.players.values())
            .filter((p) => p.id !== viewerPlayerId && secrets.roles[p.id] === 'loup')
            .map((p) => p.name)
        : [];

    let lgWolfProposals: LgWolfProposal[] | undefined;
    let lgWolfConsensus: { targetId: string | null; targetName: string | null; aligned: boolean } | null | undefined;
    if (myRole === 'loup') {
      const aliveWolves = lg.players.filter((p) => p.alive && secrets.roles[p.id] === 'loup');
      lgWolfProposals = aliveWolves.map((w) => {
        const lockedTarget = secrets.wolfVotes[w.id] ?? null;
        const prop = secrets.wolfProposals[w.id];
        const targetId = lockedTarget ?? prop?.targetId ?? null;
        const targetName = targetId ? room.players.get(targetId)?.name ?? null : null;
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
      const chosenIds = lgWolfProposals
        .map((p) => p.targetId)
        .filter((id): id is string => Boolean(id));
      if (chosenIds.length === 0) {
        lgWolfConsensus = { targetId: null, targetName: null, aligned: false };
      } else {
        const tally = new Map<string, number>();
        chosenIds.forEach((id) => tally.set(id, (tally.get(id) ?? 0) + 1));
        const top = Array.from(tally.entries()).sort((a, b) => b[1] - a[1])[0];
        const aligned =
          aliveWolves.length > 0 &&
          chosenIds.length === aliveWolves.length &&
          new Set(chosenIds).size === 1;
        const consensusId = top?.[0] ?? null;
        lgWolfConsensus = {
          targetId: consensusId,
          targetName: consensusId ? room.players.get(consensusId)?.name ?? null : null,
          aligned,
        };
      }
    }

    let lgLoverName: string | null = null;
    if (secrets.lovers) {
      const [a, b] = secrets.lovers;
      if (a === viewerPlayerId) lgLoverName = room.players.get(b)?.name ?? null;
      else if (b === viewerPlayerId) lgLoverName = room.players.get(a)?.name ?? null;
    }
    const pendingVictimId = secrets.pendingVictimId;
    const lgWitchVictimName =
      myRole === 'sorciere' &&
      lg.stage === 'NIGHT_SORCIERE' &&
      pendingVictimId
        ? room.players.get(pendingVictimId)?.name ?? null
        : null;
    const salvateurBlockedName =
      myRole === 'salvateur' &&
      (lg.stage === 'NIGHT_SALVATEUR' || lg.stage === 'NIGHT_WOLFY') &&
      secrets.lastSalvateurTargetId
        ? lg.players.find((p) => p.id === secrets.lastSalvateurTargetId)?.name ?? null
        : null;
    const peekInfo =
      salvateurBlockedName
        ? `🛡️ Dernier protégé (bloqué cette nuit) : ${salvateurBlockedName}`
        : (secrets.peekInfoByPlayer[viewerPlayerId] ?? null);
    const lgPubPlayer = lg.players.find((p) => p.id === viewerPlayerId);
    return {
      lgSecretRole: myRole,
      lgWolfAllies,
      ...(lgWolfProposals ? { lgWolfProposals, lgWolfConsensus } : {}),
      lgPeekInfo: peekInfo,
      lgLoverName,
      lgWitchVictimName,
      lgWitchVictimIsSelf:
        myRole === 'sorciere' &&
        lg.stage === 'NIGHT_SORCIERE' &&
        pendingVictimId === viewerPlayerId,
      lgMyNightDone: Boolean(lgPubPlayer?.nightActionDone),
      lgMyDayVoteTargetId: secrets.dayVotes[viewerPlayerId] ?? null,
    };
  }

  if (room.partyState.game === 'qui_suis_je' && room.qsSecrets) {
    const qsSecrets = room.qsSecrets;
    const qsState = room.partyState.quiSuisJe;
    return {
      quiSuisJeOthers: qsState.players
        .filter((p) => p.id !== viewerPlayerId)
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
        }),
      quiSuisJeMyFoundWords: [...(qsSecrets.foundWordsByPlayer[viewerPlayerId] ?? [])],
    };
  }

  if (room.partyState.game === 'imposteur' && room.impSecrets) {
    const impSecrets = room.impSecrets;
    const cfg = normalizePartyConfig(room.settings.partyConfig);
    const actualRole = impSecrets.roles[viewerPlayerId] ?? 'civil';
    const roleHint: ImposteurRoleId | 'unknown' =
      actualRole === 'mr_white' || cfg.imposteurKnowsRole ? actualRole : 'unknown';
    return {
      impMyWord: impSecrets.words[viewerPlayerId] ?? null,
      impMyRoleHint: roleHint,
      impMyVoteTargetId: impSecrets.votes[viewerPlayerId] ?? null,
    };
  }

  if (room.partyState.game === 'time_bomb' && room.newGameSecrets?.game === 'time_bomb') {
    return projectTimeBombPrivate(room.newGameSecrets.data, viewerPlayerId);
  }
  if (room.partyState.game === 'gartic_phone' && room.newGameSecrets?.game === 'gartic_phone') {
    return projectGarticPhonePrivate(room.newGameSecrets.data, viewerPlayerId);
  }
  if (room.partyState.game === 'fake_artist' && room.newGameSecrets?.game === 'fake_artist') {
    return projectFakeArtistPrivate(room.newGameSecrets.data, viewerPlayerId);
  }
  if (room.partyState.game === 'jackbox' && room.newGameSecrets?.game === 'jackbox') {
    return projectJackboxPrivate(room.newGameSecrets.data, viewerPlayerId);
  }
  if (room.partyState.game === 'blooket' && room.newGameSecrets?.game === 'blooket') {
    return projectBlooketPrivate(room.newGameSecrets.data, viewerPlayerId);
  }

  return null;
}

function buildPublicState(
  room: ServerRoom,
  viewerPlayerId: string | null
): RoomPublicState {
  const activeQuestion =
    room.currentQuestionIndex >= 0 &&
    room.currentQuestionIndex < room.gameQuestions.length
      ? room.gameQuestions[room.currentQuestionIndex]
      : null;

  const specialRound = getRoomSpecialRound(room);
  const isDoublePoints = specialRound === 'double';
  const isSubsidiary = specialRound === 'subsidiary';

  const hidePromptAndDifficulty = room.phase === 'QUESTION_INTRO';

  return {
    roomCode: room.roomCode,
    activeGame: room.activeGame,
    phase: room.phase,
    settings: room.settings,
    players: toPublicPlayers(room, viewerPlayerId),
    customQuestionsCount: room.customQuestions.length,
    customQuestions: room.customQuestions,
    currentQuestionIndex: room.currentQuestionIndex,
    totalQuestions: room.gameQuestions.length,
    specialRound,
    isDoublePoints,
    isSubsidiary,
    currentQuestion: activeQuestion
      ? {
          id: activeQuestion.id,
          category: activeQuestion.category,
          theme: activeQuestion.theme ?? inferQuestionTheme(activeQuestion),
          difficulty: hidePromptAndDifficulty ? undefined : activeQuestion.difficulty,
          prompt: hidePromptAndDifficulty ? '' : activeQuestion.prompt,
          options: hidePromptAndDifficulty
            ? ['', '', '', '']
            : activeQuestion.options,
          isSubsidiary,
        }
      : null,
    questionStartedAt: room.questionStartedAt,
    questionDurationMs:
      room.settings.timePerQuestion > 0
        ? room.settings.timePerQuestion * 1000 + room.questionExtraMs
        : 0,
    phaseEndsAt: room.phaseEndsAt,
    autoAdvancePaused: room.autoAdvancePaused,
    revealStats: room.revealStats,
    podiumQuestions:
      room.phase === 'PODIUM' ? buildPodiumQuestions(room) : null,
    partyState: room.partyState,
    partyPrivate: buildPartyPrivateView(room, viewerPlayerId),
    sessionGamesPlayed: room.sessionGamesPlayed,
    serverNow: Date.now(),
  };
}

function isRoomAtFinalPodium(room: ServerRoom): boolean {
  if (room.phase === 'PODIUM') return true;
  if (room.phase !== 'PARTY_ACTIVE' || !room.partyState) return false;
  const ps = room.partyState;
  if (ps.game === 'mouton') return ps.mouton.stage === 'PODIUM';
  if (ps.game === 'codenames') return ps.codenames.stage === 'PODIUM';
  if (ps.game === 'loup_garou') return ps.loupGarou.stage === 'PODIUM';
  if (ps.game === 'qui_suis_je') return ps.quiSuisJe.stage === 'PODIUM';
  if (ps.game === 'imposteur') {
    return ps.imposteur.stage === 'PODIUM' && ps.imposteur.matchRound >= ps.imposteur.roundsToWin;
  }
  if (ps.game === 'time_bomb') return ps.timeBomb.stage === 'PODIUM';
  if (ps.game === 'gartic_phone') return ps.garticPhone.stage === 'PODIUM';
  if (ps.game === 'fake_artist') return ps.fakeArtist.stage === 'PODIUM';
  if (ps.game === 'jackbox') return ps.jackbox.stage === 'PODIUM';
  if (ps.game === 'blooket') return ps.blooket.stage === 'PODIUM';
  return false;
}

function maybeAwardSessionScores(room: ServerRoom) {
  if (room.sessionBonusAwarded) return;
  if (!isRoomAtFinalPodium(room)) return;
  room.sessionBonusAwarded = true;
  room.sessionGamesPlayed += 1;
  const bonuses = computeSessionPodiumBonuses({
    activeGame: room.activeGame,
    settings: room.settings,
    players: Array.from(room.players.values()),
    partyState: room.partyState,
    lgRoles: room.lgSecrets?.roles ?? null,
    lgLovers: room.lgSecrets?.lovers ?? null,
    impRoles: room.impSecrets?.roles ?? null,
    tbRoles: room.newGameSecrets?.game === 'time_bomb' ? room.newGameSecrets.data.roles : null,
  });
  for (const [pid, pts] of Object.entries(bonuses)) {
    const sp = room.players.get(pid);
    if (sp && pts > 0) {
      sp.sessionScore += pts;
    }
  }
}

function broadcastRoomState(room: ServerRoom) {
  maybeAwardSessionScores(room);
  room.lastActivityAt = Date.now();
  const hostPublicState = buildPublicState(room, null);
  sendJson(room.hostSocket, {
    type: 'room_state',
    state: hostPublicState,
  });
  for (const tvSocket of room.tvSockets) {
    sendJson(tvSocket, {
      type: 'room_state',
      state: hostPublicState,
    });
  }
  for (const player of room.players.values()) {
    sendJson(player.socket, {
      type: 'room_state',
      state: buildPublicState(room, player.id),
    });
  }
}

function broadcastRoomEvent(room: ServerRoom, message: ServerMessage) {
  sendJson(room.hostSocket, message);
  for (const tvSocket of room.tvSockets) {
    sendJson(tvSocket, message);
  }
  for (const player of room.players.values()) {
    sendJson(player.socket, message);
  }
}

function clearRoomTimer(room: ServerRoom) {
  if (room.phaseTimer) {
    clearTimeout(room.phaseTimer);
    room.phaseTimer = null;
  }
}

function maybeStartFromIntroIfAllReady(room: ServerRoom) {
  if (room.phase !== 'QUESTION_INTRO') return;

  const connectedActive = Array.from(room.players.values()).filter(
    (p) => p.connected && !p.eliminated && !p.spectator
  );
  if (connectedActive.length === 0) return;

  if (room.settings.readyMode === 'every_question') {
    if (connectedActive.every((p) => p.ready)) {
      clearRoomTimer(room);
      room.phaseTimer = setTimeout(() => {
        startQuestionActive(room);
      }, 350);
    }
    return;
  }

  const specialRound = getRoomSpecialRound(room);
  if (specialRound === 'bet') {
    if (connectedActive.every((p) => p.betLocked)) {
      clearRoomTimer(room);
      room.phaseTimer = setTimeout(() => {
        startQuestionActive(room);
      }, 450);
    }
  }
}

function startQuestionIntro(room: ServerRoom) {
  clearRoomTimer(room);
  room.phase = 'QUESTION_INTRO';
  room.revealStats = null;
  room.questionStartedAt = null;
  room.autoAdvancePaused = false;

  const waitForReady = room.settings.readyMode === 'every_question';
  const specialRound = getRoomSpecialRound(room);
  const introDurationMs = specialRound === 'bet' ? 7000 : 2400;

  room.phaseEndsAt = waitForReady ? null : Date.now() + introDurationMs;

  for (const p of room.players.values()) {
    p.answeredCurrent = false;
    p.lastAnswerIndex = null;
    p.lastAnswerCorrect = null;
    p.lastPointsEarned = 0;
    p.answerTimestamp = null;
    p.betDouble = false;
    p.betLocked = false;
    p.passedSubsidiary = false;
    p.activeShieldCurrent = false;
    p.eliminatedOptionsCurrent = [];
    if (waitForReady) {
      p.ready = false;
    }
  }

  broadcastRoomState(room);

  if (!waitForReady) {
    room.phaseTimer = setTimeout(() => {
      startQuestionActive(room);
    }, introDurationMs);
  }
}

function startQuestionActive(room: ServerRoom) {
  clearRoomTimer(room);
  room.questionExtraMs = 0;
  const durationMs =
    room.settings.timePerQuestion > 0 ? room.settings.timePerQuestion * 1000 : 0;
  room.phase = 'QUESTION_ACTIVE';
  room.questionStartedAt = Date.now();
  room.phaseEndsAt = durationMs > 0 ? room.questionStartedAt + durationMs : null;
  room.autoAdvancePaused = false;
  broadcastRoomState(room);

  if (durationMs > 0) {
    room.phaseTimer = setTimeout(() => {
      revealQuestion(room);
    }, durationMs);
  }
}

function scheduleRevealAdvance(room: ServerRoom) {
  clearRoomTimer(room);
  if (!room.settings.autoAdvance || room.autoAdvancePaused) {
    room.phaseEndsAt = null;
    return;
  }
  const revealMs = Math.max(3, room.settings.revealDurationSec) * 1000;
  room.phaseEndsAt = Date.now() + revealMs;
  room.phaseTimer = setTimeout(() => {
    advancePhase(room);
  }, revealMs);
}

function revealQuestion(room: ServerRoom) {
  clearRoomTimer(room);
  if (room.phase !== 'QUESTION_ACTIVE') return;

  const question = room.gameQuestions[room.currentQuestionIndex];
  if (!question) return;

  const durationMs =
    room.settings.timePerQuestion > 0
      ? room.settings.timePerQuestion * 1000 + room.questionExtraMs
      : 60000;
  const startedAt = room.questionStartedAt ?? Date.now() - durationMs;
  const specialRound = getRoomSpecialRound(room);
  const isSubsidiary = specialRound === 'subsidiary';
  const isDoublePoints = specialRound === 'double';
  const isBetRound = specialRound === 'bet';
  const isSuddenDeath = specialRound === 'sudden_death';

  const optionCounts: number[] = question.options.map(() => 0);
  for (const player of room.players.values()) {
    if (player.eliminated || player.spectator) continue;
    if (
      player.lastAnswerIndex !== null &&
      player.lastAnswerIndex >= 0 &&
      player.lastAnswerIndex < question.options.length
    ) {
      optionCounts[player.lastAnswerIndex] += 1;
    }
  }

  const activePlayers = Array.from(room.players.values()).filter(
    (p) => !p.eliminated && !p.spectator
  );

  // Sort correct responders from fastest to slowest (excluding passers & eliminated)
  const correctPlayers = activePlayers
    .filter(
      (p) =>
        !p.passedSubsidiary &&
        p.lastAnswerIndex === question.correctIndex &&
        p.answerTimestamp !== null
    )
    .sort((a, b) => (a.answerTimestamp ?? 0) - (b.answerTimestamp ?? 0));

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

  // Reset eliminated players' round display cleanly
  for (const player of room.players.values()) {
    if (player.eliminated) {
      player.lastPointsEarned = 0;
      player.lastAnswerCorrect = null;
    }
  }

  if (isSubsidiary) {
    // 1. Collect penalties into the pot: -2500 per wrong answer, -250 per pass/timeout (500/1000 scale)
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

    // 2. Distribute pot equitably among winners; fastest receive any surplus remainder
    subsidiaryWinnersCount = correctPlayers.length;
    if (subsidiaryWinnersCount > 0) {
      subsidiaryBaseShare = Math.floor(subsidiaryPot / subsidiaryWinnersCount);
      subsidiaryRemainder = subsidiaryPot % subsidiaryWinnersCount;

      correctPlayers.forEach((player, idx) => {
        const share =
          subsidiaryBaseShare + (idx < subsidiaryRemainder ? 1 : 0);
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
          if (rank === 0) {
            base = 1000;
          } else if (rank === 1) {
            base = 750;
          } else if (
            correctPlayers.length >= 3 &&
            rank === correctPlayers.length - 1
          ) {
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
            Math.min(durationMs, (player.answerTimestamp ?? startedAt) - startedAt)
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
        if (player.activeShieldCurrent) {
          penalty = 0;
        }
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
        if (player.activeShieldCurrent) {
          penalty = 0;
        }
        player.score += penalty;
        player.lastPointsEarned = penalty;
        player.lastAnswerCorrect = null;
      }
    }
  }

  // Sudden Death elimination check (only on scheduled Sudden Death rounds; Bouclier protects!)
  const eliminatedNames: string[] = [];
  let repechage = false;
  if (isSuddenDeath && activePlayers.length >= 2) {
    const failedSurvivors = activePlayers.filter((p) => {
      if (p.activeShieldCurrent) return false;
      return isSubsidiary ? p.lastAnswerCorrect === false : p.lastAnswerCorrect !== true;
    });
    const unprotectedCount = activePlayers.filter((p) => !p.activeShieldCurrent).length;
    if (unprotectedCount > 0 && failedSurvivors.length === activePlayers.length) {
      // Everyone still standing missed this round -> collective repêchage
      repechage = true;
    } else if (failedSurvivors.length > 0) {
      for (const p of failedSurvivors) {
        p.eliminated = true;
        p.eliminatedAtQuestion = room.currentQuestionIndex;
        eliminatedNames.push(p.name);
      }
    }
  }

  // Record each player's answer for the end-of-game Podium Q&A review
  for (const player of room.players.values()) {
    const record: PlayerAnswerRecord = {
      questionIndex: room.currentQuestionIndex,
      answerIndex: player.lastAnswerIndex,
      correct: player.lastAnswerCorrect,
      passed: player.passedSubsidiary,
      pointsEarned: player.lastPointsEarned,
    };
    const existingIdx = player.answerHistory.findIndex(
      (r) => r.questionIndex === room.currentQuestionIndex
    );
    if (existingIdx >= 0) {
      player.answerHistory[existingIdx] = record;
    } else {
      player.answerHistory.push(record);
    }
  }

  const partyGage =
    room.settings.partyGagesEnabled && someoneFailed
      ? APERO_GAGES[room.currentQuestionIndex % APERO_GAGES.length]
      : null;

  room.phase = 'QUESTION_REVEAL';
  room.autoAdvancePaused = false;
  room.revealStats = {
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

  scheduleRevealAdvance(room);
  broadcastRoomState(room);
}

function advancePhase(room: ServerRoom) {
  clearRoomTimer(room);
  room.autoAdvancePaused = false;

  if (room.phase === 'QUESTION_INTRO') {
    startQuestionActive(room);
    return;
  }

  if (room.phase === 'QUESTION_ACTIVE') {
    revealQuestion(room);
    return;
  }

  if (room.phase === 'QUESTION_REVEAL') {
    const nonSpectatorCount = Array.from(room.players.values()).filter(
      (p) => !p.spectator
    ).length;
    const remainingSurvivors = Array.from(room.players.values()).filter(
      (p) => !p.eliminated && !p.spectator
    ).length;
    const suddenDeathFinished =
      room.settings.suddenDeathEnabled &&
      nonSpectatorCount >= 2 &&
      remainingSurvivors <= 1;

    const isLastQuestion =
      room.currentQuestionIndex >= room.gameQuestions.length - 1;

    if (isLastQuestion || suddenDeathFinished) {
      room.phase = 'PODIUM';
      room.phaseEndsAt = null;
      broadcastRoomState(room);
    } else if (room.settings.showIntermediateLeaderboard) {
      room.phase = 'LEADERBOARD';
      room.phaseEndsAt = null;
      broadcastRoomState(room);
    } else {
      room.currentQuestionIndex += 1;
      startQuestionIntro(room);
    }
    return;
  }

  if (room.phase === 'LEADERBOARD') {
    if (room.currentQuestionIndex < room.gameQuestions.length - 1) {
      room.currentQuestionIndex += 1;
      startQuestionIntro(room);
    } else {
      room.phase = 'PODIUM';
      room.phaseEndsAt = null;
      broadcastRoomState(room);
    }
  }
}

function makeUniqueName(room: ServerRoom, rawName: string): string {
  const clean = rawName.trim().slice(0, 18);
  const existing = new Set(
    Array.from(room.players.values()).map((p) => p.name.toLowerCase())
  );
  if (!existing.has(clean.toLowerCase())) return clean;

  let suffix = 2;
  while (existing.has(`${clean.slice(0, 14)} (${suffix})`.toLowerCase())) {
    suffix += 1;
  }
  return `${clean.slice(0, 14)} (${suffix})`;
}

// =========================================================================
// Party Games Server Helpers (Mouton Mouton, Code Name, Loup-Garou)
// =========================================================================

function shuffleNumbers(count: number): number[] {
  const arr = Array.from({ length: count }, (_, i) => i);
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

function ensureCodenamesTeamsBalanced(room: ServerRoom, forceRebalance = false) {
  const list = Array.from(room.players.values()).filter((p) => !p.spectator);
  if (list.length === 0) return;

  if (forceRebalance) {
    const shuffled = [...list];
    for (let i = shuffled.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
    }
    let assignedRedSpy = false;
    let assignedBlueSpy = false;
    shuffled.forEach((p, idx) => {
      const team: 'red' | 'blue' = idx % 2 === 0 ? 'red' : 'blue';
      p.partyTeam = team;
      if (team === 'red' && !assignedRedSpy) {
        p.partyRole = 'spymaster';
        assignedRedSpy = true;
      } else if (team === 'blue' && !assignedBlueSpy) {
        p.partyRole = 'spymaster';
        assignedBlueSpy = true;
      } else {
        p.partyRole = 'agent';
      }
    });
    return;
  }

  for (const p of list) {
    if (!p.partyTeam) {
      const reds = list.filter((x) => x.partyTeam === 'red').length;
      const blues = list.filter((x) => x.partyTeam === 'blue').length;
      p.partyTeam = reds <= blues ? 'red' : 'blue';
    }
    if (!p.partyRole) {
      p.partyRole = 'agent';
    }
  }
  if (list.length >= 2) {
    const reds = list.filter((p) => p.partyTeam === 'red');
    const blues = list.filter((p) => p.partyTeam === 'blue');
    if (reds.length === 0 && blues.length >= 2) {
      const mover = blues.find((p) => p.partyRole !== 'spymaster') ?? blues[blues.length - 1];
      mover.partyTeam = 'red';
      mover.partyRole = 'spymaster';
    } else if (blues.length === 0 && reds.length >= 2) {
      const mover = reds.find((p) => p.partyRole !== 'spymaster') ?? reds[reds.length - 1];
      mover.partyTeam = 'blue';
      mover.partyRole = 'spymaster';
    }
  }
  for (const team of ['red', 'blue'] as const) {
    const members = list.filter((p) => p.partyTeam === team);
    const spies = members.filter((p) => p.partyRole === 'spymaster');
    if (members.length > 0 && spies.length === 0) {
      members[0].partyRole = 'spymaster';
    } else if (spies.length > 1) {
      spies.slice(1).forEach((s) => {
        s.partyRole = 'agent';
      });
    }
  }
}

function scheduleCodenamesTurnTimer(room: ServerRoom) {
  clearRoomTimer(room);
  if (!room.partyState || room.partyState.game !== 'codenames') return;
  const cn = room.partyState.codenames;
  if ((cn.stage !== 'CLUE' && cn.stage !== 'GUESS') || !cn.stageEndsAt) return;
  const delay = Math.max(200, cn.stageEndsAt - Date.now());
  room.phaseTimer = setTimeout(() => {
    if (!room.partyState || room.partyState.game !== 'codenames') return;
    const cur = room.partyState.codenames;
    if (cur.stage !== 'CLUE' && cur.stage !== 'GUESS') return;
    const cfg = normalizePartyConfig(room.settings.partyConfig);
    cur.logs = [
      {
        team: cur.turnTeam,
        type: 'pass' as const,
        text: `⏱️ Temps écoulé ! ${cur.turnTeam === 'red' ? '🔴 Rouge' : '🔵 Bleu'} passe son tour.`,
      },
      ...cur.logs,
    ].slice(0, 20);
    cur.turnTeam = cur.turnTeam === 'red' ? 'blue' : 'red';
    cur.clueWord = null;
    cur.clueCount = null;
    cur.guessesUsedThisTurn = 0;
    cur.maxGuessesThisTurn = 1;
    cur.stage = 'CLUE';
    cur.stageEndsAt =
      cfg.codenamesTurnTimerSec > 0
        ? Date.now() + cfg.codenamesTurnTimerSec * 1000
        : null;
    scheduleCodenamesTurnTimer(room);
    broadcastRoomState(room);
  }, delay);
}

function startCodenamesBoard(room: ServerRoom) {
  clearRoomTimer(room);
  ensureCodenamesTeamsBalanced(room, false);
  const cfg = normalizePartyConfig(room.settings.partyConfig);
  const board = generateCodenamesBoard();
  room.codenamesColors = board.colors;
  room.phase = 'PARTY_ACTIVE';
  room.partyState = {
    game: 'codenames',
    codenames: {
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
          type: 'pass',
          text: `L’équipe ${board.startingTeam === 'red' ? 'Rouge' : 'Bleue'} commence (9 agents).`,
        },
      ],
      stageEndsAt:
        cfg.codenamesTurnTimerSec > 0
          ? Date.now() + cfg.codenamesTurnTimerSec * 1000
          : null,
    },
  };
  scheduleCodenamesTurnTimer(room);
  broadcastRoomState(room);
}

function lgFindNextStage(
  room: ServerRoom,
  fromStage: LoupGarouStage
): LoupGarouStage | 'RESOLVE_DAWN' {
  if (!room.partyState || room.partyState.game !== 'loup_garou' || !room.lgSecrets) {
    return 'RESOLVE_DAWN';
  }
  const lg = room.partyState.loupGarou;
  const secrets = room.lgSecrets;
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

function lgApplyKillsAndCheckEnd(
  room: ServerRoom,
  initialKills: Array<{ playerId: string; cause: string }>,
  afterHunterStage: 'DAWN' | 'NIGHT'
): { triggeredHunter: boolean; ended: boolean; events: string[] } {
  if (!room.partyState || room.partyState.game !== 'loup_garou' || !room.lgSecrets) {
    return { triggeredHunter: false, ended: false, events: [] };
  }
  const lg = room.partyState.loupGarou;
  const secrets = room.lgSecrets;
  const cfg = normalizePartyConfig(room.settings.partyConfig);
  const revealOnDeath = lg.revealRoleOnDeath ?? cfg.lgRevealRoleOnDeath;
  const events: string[] = [];
  const deadThisStep: string[] = [];

  const markDead = (pid: string, cause: string) => {
    const target = lg.players.find((p) => p.id === pid);
    if (!target || !target.alive) return;
    const roleId = secrets.roles[pid];
    target.alive = false;
    target.deathCause = cause;
    target.revealedRole = revealOnDeath ? roleId : null;
    const sp = room.players.get(pid);
    if (sp) sp.lgAlive = false;
    deadThisStep.push(pid);
    events.push(
      revealOnDeath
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
    clearRoomTimer(room);
    return { triggeredHunter: true, ended: false, events };
  }

  if (victory) {
    lg.winnerSide = victory.winnerSide;
    lg.winReason = victory.winReason;
    lg.pendingHunterId = null;
    lg.stage = 'PODIUM';
    lg.stageEndsAt = null;
    lg.ritual = null;
    clearRoomTimer(room);
    lg.players.forEach((p) => {
      p.revealedRole = secrets.roles[p.id];
    });
    return { triggeredHunter: false, ended: true, events };
  }

  return { triggeredHunter: false, ended: false, events };
}

function lgMaybeTriggerPetiteFilleClue(room: ServerRoom, stage: LoupGarouStage) {
  if (
    stage !== 'NIGHT_LOUPS' ||
    !room.partyState ||
    room.partyState.game !== 'loup_garou' ||
    !room.lgSecrets
  ) {
    return;
  }
  const lg = room.partyState.loupGarou;
  const secrets = room.lgSecrets;
  const pf = lg.players.find((p) => p.alive && secrets.roles[p.id] === 'petite_fille');
  if (!pf) return;
  const clue = buildLgPetiteFilleClue(lg.players, secrets.roles, pf.id);
  if (clue) {
    secrets.peekInfoByPlayer[pf.id] = clue;
  }
}

function lgScheduleRitualTimer(room: ServerRoom) {
  clearRoomTimer(room);
  if (!room.partyState || room.partyState.game !== 'loup_garou') return;
  const lg = room.partyState.loupGarou;
  const ritual = lg.ritual;
  if (!ritual || !ritual.endsAt || ritual.beat === 'DAWN_AWAKE') return;
  const delay = Math.max(150, ritual.endsAt - Date.now());
  room.phaseTimer = setTimeout(() => {
    lgAdvanceRitualBeat(room);
    broadcastRoomState(room);
  }, delay);
}

function lgEnterRoleActive(
  room: ServerRoom,
  targetStage: LoupGarouStage,
  fromContinuousBip3 = false
) {
  if (!room.partyState || room.partyState.game !== 'loup_garou' || !room.lgSecrets) return;
  const lg = room.partyState.loupGarou;
  const cfg = normalizePartyConfig(room.settings.partyConfig);
  lg.players.forEach((p) => {
    p.nightActionDone = false;
  });
  lg.stage = targetStage;
  lgMaybeTriggerPetiteFilleClue(room, targetStage);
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
    lgScheduleRitualTimer(room);
  } else {
    lg.ritual = null;
    lg.stageEndsAt =
      cfg.lgPhaseTimerSec > 0 ? Date.now() + cfg.lgPhaseTimerSec * 1000 : null;
  }
}

function lgForceDefaultForRoleTimeout(room: ServerRoom) {
  if (!room.partyState || room.partyState.game !== 'loup_garou' || !room.lgSecrets) return;
  const lg = room.partyState.loupGarou;
  const secrets = room.lgSecrets;
  if ((lg.stage === 'NIGHT_CUPIDON' || lg.stage === 'NIGHT_WOLFY') && lg.nightNumber === 1 && !secrets.lovers) {
    const hasCupidon = lg.players.some((p) => p.alive && secrets.roles[p.id] === 'cupidon');
    if (hasCupidon || lg.stage === 'NIGHT_CUPIDON') {
      const alive = lg.players.filter((p) => p.alive);
      if (alive.length >= 2) secrets.lovers = [alive[0].id, alive[1].id];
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
  }
}

function lgTransitionAfterRoleComplete(room: ServerRoom) {
  if (!room.partyState || room.partyState.game !== 'loup_garou') return;
  const lg = room.partyState.loupGarou;
  const cfg = normalizePartyConfig(room.settings.partyConfig);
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
    lgScheduleRitualTimer(room);
  } else {
    lgAdvanceToStageOrDawn(room, lg.stage);
  }
}

function lgAdvanceRitualBeat(room: ServerRoom) {
  if (!room.partyState || room.partyState.game !== 'loup_garou' || !room.lgSecrets) return;
  const lg = room.partyState.loupGarou;
  const cfg = normalizePartyConfig(room.settings.partyConfig);
  const ritual = lg.ritual;
  if (!ritual) return;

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
    lgScheduleRitualTimer(room);
    return;
  }

  if (ritual.beat === 'EYES_CLOSED') {
    const target = ritual.pendingTargetStage;
    if (target === 'RESOLVE_DAWN') {
      lgResolveNightToDawn(room, true);
    } else {
      lgEnterRoleActive(room, target, false);
    }
    return;
  }

  if (ritual.beat === 'ROLE_ACTIVE') {
    lgForceDefaultForRoleTimeout(room);
    lgTransitionAfterRoleComplete(room);
    return;
  }

  if (ritual.beat === 'RECLOSING_WAIT') {
    const nextStage = lgFindNextStage(room, lg.stage);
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
      lgScheduleRitualTimer(room);
    } else if (cfg.lgReopenBetweenRoles !== false) {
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
      lgScheduleRitualTimer(room);
    } else {
      lgEnterRoleActive(room, nextStage, true);
    }
    return;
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
    lgScheduleRitualTimer(room);
    return;
  }

  if (ritual.beat === 'DAWN_COUNTDOWN') {
    lgResolveNightToDawn(room, true);
  }
}

function lgAdvanceToStageOrDawn(
  room: ServerRoom,
  fromStage: LoupGarouStage
) {
  if (!room.partyState || room.partyState.game !== 'loup_garou') return;
  const lg = room.partyState.loupGarou;
  const next = lgFindNextStage(room, fromStage);
  if (next === 'RESOLVE_DAWN') {
    lgResolveNightToDawn(room, false);
  } else {
    lgEnterRoleActive(room, next, false);
  }
}

function lgMaybeAdvanceNight(room: ServerRoom) {
  if (!room.partyState || room.partyState.game !== 'loup_garou' || !room.lgSecrets) return;
  const lg = room.partyState.loupGarou;
  const secrets = room.lgSecrets;
  const cfg = normalizePartyConfig(room.settings.partyConfig);

  if (lg.stage === 'NIGHT_WOLFY') {
    const allAliveValidated = lg.players.every((p) => !p.alive || p.nightActionDone);
    if (!allAliveValidated) return;
    if (
      lg.nightNumber === 1 &&
      lg.players.some((p) => p.alive && secrets.roles[p.id] === 'cupidon') &&
      !secrets.lovers
    ) {
      return;
    }
    const aliveWolves = lg.players.filter((p) => p.alive && secrets.roles[p.id] === 'loup');
    if (aliveWolves.length > 0 && !aliveWolves.every((w) => Boolean(secrets.wolfVotes[w.id]))) {
      return;
    }
    lgResolveNightToDawn(room, false);
    return;
  }

  if (cfg.lgRitualEnabled !== false) {
    if (lg.ritual && lg.ritual.beat !== 'ROLE_ACTIVE') return;
    const reqRole = lgStageRequiredRole(lg.stage);
    if (!reqRole) return;
    const activeRolePlayers = lg.players.filter(
      (p) => p.alive && secrets.roles[p.id] === reqRole
    );
    if (!activeRolePlayers.every((p) => p.nightActionDone)) return;
    if (lg.stage === 'NIGHT_CUPIDON' && !secrets.lovers) return;
    if (
      lg.stage === 'NIGHT_LOUPS' &&
      activeRolePlayers.length > 0 &&
      !activeRolePlayers.every((w) => Boolean(secrets.wolfVotes[w.id]))
    ) {
      return;
    }
    lgTransitionAfterRoleComplete(room);
    return;
  }

  const allAliveValidated = lg.players.every((p) => !p.alive || p.nightActionDone);
  if (!allAliveValidated) return;

  if (lg.stage === 'NIGHT_CUPIDON') {
    if (!secrets.lovers) return;
    lgAdvanceToStageOrDawn(room, 'NIGHT_CUPIDON');
    return;
  }
  if (lg.stage === 'NIGHT_SALVATEUR') {
    const aliveSalv = lg.players.find(
      (p) => p.alive && secrets.roles[p.id] === 'salvateur'
    );
    if (aliveSalv && !aliveSalv.nightActionDone) return;
    lgAdvanceToStageOrDawn(room, 'NIGHT_SALVATEUR');
    return;
  }
  if (lg.stage === 'NIGHT_VOYANTE') {
    const aliveVoyante = lg.players.find(
      (p) => p.alive && secrets.roles[p.id] === 'voyante'
    );
    if (aliveVoyante && !aliveVoyante.nightActionDone) return;
    lgAdvanceToStageOrDawn(room, 'NIGHT_VOYANTE');
    return;
  }
  if (lg.stage === 'NIGHT_LOUPS') {
    const aliveWolves = lg.players.filter(
      (p) => p.alive && secrets.roles[p.id] === 'loup'
    );
    if (aliveWolves.length > 0 && !aliveWolves.every((w) => Boolean(secrets.wolfVotes[w.id]))) {
      return;
    }
    lgAdvanceToStageOrDawn(room, 'NIGHT_LOUPS');
    return;
  }
  if (lg.stage === 'NIGHT_SORCIERE') {
    const aliveWitch = lg.players.find(
      (p) => p.alive && secrets.roles[p.id] === 'sorciere'
    );
    if (aliveWitch && !aliveWitch.nightActionDone) return;
    lgAdvanceToStageOrDawn(room, 'NIGHT_SORCIERE');
    return;
  }
  if (lg.stage === 'NIGHT_CORBEAU') {
    const aliveCorbeau = lg.players.find(
      (p) => p.alive && secrets.roles[p.id] === 'corbeau'
    );
    if (aliveCorbeau && !aliveCorbeau.nightActionDone) return;
    lgResolveNightToDawn(room, false);
  }
}

function lgBeginNight(room: ServerRoom, incrementNight: boolean) {
  if (!room.partyState || room.partyState.game !== 'loup_garou' || !room.lgSecrets) return;
  clearRoomTimer(room);
  const lg = room.partyState.loupGarou;
  const secrets = room.lgSecrets;
  const cfg = normalizePartyConfig(room.settings.partyConfig);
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
  secrets.lastSalvateurTargetId = secrets.salvateurTargetId;
  secrets.salvateurTargetId = null;
  secrets.corbeauTargetId = null;
  secrets.peekInfoByPlayer = {};
  lg.corbeauPenaltyPlayerId = null;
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
    lgMaybeTriggerPetiteFilleClue(room, 'NIGHT_LOUPS');
    if (cfg.lgPhaseTimerSec > 0) {
      const sec = cfg.lgPhaseTimerSec;
      lg.stageEndsAt = Date.now() + sec * 1000;
      room.phaseTimer = setTimeout(() => {
        if (!room.partyState || room.partyState.game !== 'loup_garou') return;
        if (room.partyState.loupGarou.stage !== 'NIGHT_WOLFY') return;
        lgForceDefaultForRoleTimeout(room);
        lgResolveNightToDawn(room, false);
        broadcastRoomState(room);
      }, sec * 1000);
    } else {
      lg.stageEndsAt = null;
    }
    return;
  }

  lg.fastWolfyMode = false;
  const next = lgFindNextStage(room, 'ROLE_REVEAL');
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
  } else if (cfg.lgRitualEnabled !== false) {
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
    lgScheduleRitualTimer(room);
  } else {
    lgEnterRoleActive(room, next, false);
  }
}

function lgResolveNightToDawn(room: ServerRoom, withAwakeMusic = false) {
  if (!room.partyState || room.partyState.game !== 'loup_garou' || !room.lgSecrets) return;
  clearRoomTimer(room);
  const lg = room.partyState.loupGarou;
  const secrets = room.lgSecrets;
  const cfg = normalizePartyConfig(room.settings.partyConfig);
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

  const res = lgApplyKillsAndCheckEnd(room, kills, 'DAWN');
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

function initImposteurRound(
  room: ServerRoom,
  matchRound: number,
  usedVillageWords: string[]
) {
  const cfg = normalizePartyConfig(room.settings.partyConfig);
  const playerList = Array.from(room.players.values()).filter((p) => !p.spectator);
  const playerIds = playerList.map((p) => p.id);
  const pair = pickImposteurPair(
    cfg.imposteurThemes && cfg.imposteurThemes.length > 0
      ? cfg.imposteurThemes
      : cfg.imposteurTheme,
    new Set(usedVillageWords)
  );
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
    words[pid] = r === 'mr_white' ? null : r === 'imposteur' ? pair.imposteurWord : pair.villageWord;
  }
  const turnOrder = [...playerIds];
  for (let i = turnOrder.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [turnOrder[i], turnOrder[j]] = [turnOrder[j], turnOrder[i]];
  }
  room.impSecrets = {
    roles,
    words,
    villageWord: pair.villageWord,
    imposteurWord: pair.imposteurWord,
    usedVillageWords: [...usedVillageWords, pair.villageWord],
    votes: {},
    clueTurnIdx: 0,
  };
  room.phase = 'PARTY_ACTIVE';
  room.partyState = {
    game: 'imposteur',
    imposteur: {
      stage: 'WORD_REVEAL',
      matchRound,
      roundsToWin: cfg.imposteurRoundsToWin,
      clueRoundNumber: 1,
      clueMode: cfg.imposteurClueMode,
      theme: pair.theme,
      turnOrder,
      activePlayerId: turnOrder[0] ?? null,
      clues: [],
      players: playerList.map((p) => ({
        id: p.id,
        name: p.name,
        avatar: p.avatar,
        alive: true,
        score: p.score,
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
    },
  };
}

function finalizeImposteurRound(
  room: ServerRoom,
  winnerSide: 'civils' | 'imposteurs' | 'mr_white',
  winReason: string
) {
  if (!room.partyState || room.partyState.game !== 'imposteur' || !room.impSecrets) return;
  const imp = room.partyState.imposteur;
  const secrets = room.impSecrets;

  for (const pubP of imp.players) {
    const r = secrets.roles[pubP.id] ?? 'civil';
    pubP.revealedRole = r;
    pubP.revealedWord = secrets.words[pubP.id] ?? null;
    const sp = room.players.get(pubP.id);
    if (winnerSide === 'civils' && r === 'civil') {
      pubP.score += 2;
      if (sp) sp.score = pubP.score;
    } else if (winnerSide === 'imposteurs' && r === 'imposteur') {
      pubP.score += 3;
      if (sp) sp.score = pubP.score;
    } else if (winnerSide === 'imposteurs' && r === 'mr_white' && pubP.alive) {
      pubP.score += 4;
      if (sp) sp.score = pubP.score;
    } else if (winnerSide === 'mr_white' && r === 'mr_white') {
      pubP.score += 4;
      if (sp) sp.score = pubP.score;
    }
  }

  imp.winnerSide = winnerSide;
  imp.winReason = winReason;
  imp.villageWordOnPodium = secrets.villageWord;
  imp.imposteurWordOnPodium = secrets.imposteurWord;
  imp.pendingMrWhiteId = null;
  imp.stageEndsAt = null;
  imp.stage = 'PODIUM';
}

function scheduleNewGameStageTimer(room: ServerRoom) {
  clearRoomTimer(room);
  if (!room.newGameSecrets || !room.partyState) return;
  const ng = room.newGameSecrets;
  const cfg = normalizePartyConfig(room.settings.partyConfig);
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
  room.phaseTimer = setTimeout(() => {
    if (!room.newGameSecrets) return;
    if (room.newGameSecrets.game === 'time_bomb') {
      const cut = pickTimeBombTimeoutCut(room.newGameSecrets.data);
      if (cut) {
        const res = applyTimeBombAction(
          room.newGameSecrets.data,
          null,
          true,
          {
            type: 'tb_cut_card',
            targetPlayerId: cut.targetPlayerId,
            cardIndex: cut.cardIndex,
          },
          cfg
        );
        if (res.changed) {
          if (res.winnerScores) {
            for (const [pid, sc] of Object.entries(res.winnerScores)) {
              const sp = room.players.get(pid);
              if (sp) sp.score = sc;
            }
          }
          room.partyState = { game: 'time_bomb', timeBomb: room.newGameSecrets.data.publicState };
          scheduleNewGameStageTimer(room);
          broadcastRoomState(room);
        }
      }
    } else if (room.newGameSecrets.game === 'gartic_phone') {
      const changed = applyGarticPhoneAction(room.newGameSecrets.data, null, true, cfg, {
        type: 'gp_advance_stage',
      });
      if (changed) {
        room.partyState = { game: 'gartic_phone', garticPhone: room.newGameSecrets.data.publicState };
        scheduleNewGameStageTimer(room);
        broadcastRoomState(room);
      }
    } else if (room.newGameSecrets.game === 'fake_artist') {
      const res = applyFakeArtistAction(room.newGameSecrets.data, null, true, cfg, {
        type: 'fa_submit_stroke',
        points: [],
      });
      if (res.changed) {
        room.partyState = { game: 'fake_artist', fakeArtist: room.newGameSecrets.data.publicState };
        scheduleNewGameStageTimer(room);
        broadcastRoomState(room);
      }
    } else if (room.newGameSecrets.game === 'jackbox') {
      const st = room.newGameSecrets.data.publicState;
      const msg: ClientMessage =
        st.stage === 'WRITING' ? { type: 'jb_start_voting' } : { type: 'jb_next_step' };
      const res = applyJackboxAction(room.newGameSecrets.data, null, true, cfg, msg);
      if (res.changed) {
        if (res.finalScores) {
          for (const [pid, sc] of Object.entries(res.finalScores)) {
            const sp = room.players.get(pid);
            if (sp) sp.score = sc;
          }
        }
        room.partyState = { game: 'jackbox', jackbox: room.newGameSecrets.data.publicState };
        scheduleNewGameStageTimer(room);
        broadcastRoomState(room);
      }
    } else if (room.newGameSecrets.game === 'blooket') {
      const res = applyBlooketAction(room.newGameSecrets.data, null, true, {
        type: 'bk_finish_game',
      });
      if (res.changed) {
        if (res.finalScores) {
          for (const [pid, sc] of Object.entries(res.finalScores)) {
            const sp = room.players.get(pid);
            if (sp) sp.score = sc;
          }
        }
        room.partyState = { game: 'blooket', blooket: room.newGameSecrets.data.publicState };
        broadcastRoomState(room);
      }
    }
  }, delay);
}

// Clean up stale rooms every 10 minutes
setInterval(() => {
  const now = Date.now();
  const TWO_HOURS = 2 * 60 * 60 * 1000;
  for (const [code, room] of rooms.entries()) {
    if (now - room.lastActivityAt > TWO_HOURS) {
      clearRoomTimer(room);
      rooms.delete(code);
    }
  }
}, 10 * 60 * 1000);

async function bootstrap() {
  const app = express();
  app.use(express.json());

  app.get('/api/health', (_req, res) => {
    res.json({ ok: true, activeRooms: rooms.size });
  });

  app.get('/api/catalog', (_req, res) => {
    res.json(getCatalogSummary(recentQuestionHistory.length, RECENT_HISTORY_LIMIT));
  });

  app.get('/api/rooms/:code', (req, res) => {
    const code = String(req.params.code || '').trim();
    const room = rooms.get(code);
    if (!room) {
      res.status(404).json({ exists: false });
      return;
    }
    res.json({
      exists: true,
      phase: room.phase,
      playerCount: room.players.size,
    });
  });

  const httpServer = createServer(app);
  const wss = new WebSocketServer({ noServer: true });

  httpServer.on('upgrade', (req, socket, head) => {
    const pathname = (req.url || '/').split('?')[0];
    if (pathname !== '/ws') {
      return;
    }
    wss.handleUpgrade(req, socket, head, (ws) => {
      wss.emit('connection', ws, req);
    });
  });

  wss.on('connection', (ws) => {
    socketMeta.set(ws, { roomCode: null, role: null, playerId: null });

    ws.on('message', (raw) => {
      let msg: ClientMessage;
      try {
        msg = JSON.parse(raw.toString()) as ClientMessage;
      } catch {
        sendJson(ws, { type: 'error', message: 'Message invalide.' });
        return;
      }

      const meta = socketMeta.get(ws) ?? {
        roomCode: null,
        role: null,
        playerId: null,
      };

      switch (msg.type) {
        case 'create_room': {
          const roomCode = generateRoomCode();
          const hostToken = generateToken();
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
            msg.game && allowedGames.includes(msg.game) ? msg.game : 'quiz';
          const room: ServerRoom = {
            roomCode,
            hostToken,
            hostSocket: ws,
            tvSockets: new Set(),
            activeGame: initialGame,
            phase: 'LOBBY',
            settings: {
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
            },
            players: new Map(),
            customQuestions: [],
            gameQuestions: [],
            specialSchedule: [],
            subsidiaryIndices: new Set(),
            usedQuestionIds: new Set(),
            currentQuestionIndex: -1,
            questionStartedAt: null,
            questionExtraMs: 0,
            phaseEndsAt: null,
            autoAdvancePaused: false,
            revealStats: null,
            partyState: null,
            moutonPromptOrder: [],
            moutonAnswers: new Map(),
            moutonBlackSheepId: null,
            codenamesColors: [],
            lgSecrets: null,
            qsSecrets: null,
            impSecrets: null,
            newGameSecrets: null,
            phaseTimer: null,
            lastActivityAt: Date.now(),
            sessionGamesPlayed: 0,
            sessionBonusAwarded: false,
          };
          rooms.set(roomCode, room);
          socketMeta.set(ws, { roomCode, role: 'host', playerId: null });

          sendJson(ws, {
            type: 'room_created',
            roomCode,
            hostToken,
            state: buildPublicState(room, null),
          });
          break;
        }

        case 'switch_game': {
          if (meta.role !== 'host' || !meta.roomCode) return;
          const room = rooms.get(meta.roomCode);
          if (!room) return;
          clearRoomTimer(room);
          room.activeGame = msg.game;
          room.phase = 'LOBBY';
          room.partyState = null;
          room.currentQuestionIndex = -1;
          room.gameQuestions = [];
          room.specialSchedule = [];
          room.subsidiaryIndices = new Set();
          room.revealStats = null;
          room.questionStartedAt = null;
          room.questionExtraMs = 0;
          room.phaseEndsAt = null;
          room.autoAdvancePaused = false;
          room.lgSecrets = null;
          room.qsSecrets = null;
          room.impSecrets = null;
          room.newGameSecrets = null;
          room.moutonAnswers.clear();
          room.moutonBlackSheepId = null;
          room.sessionBonusAwarded = false;
          for (const p of room.players.values()) {
            p.score = 0;
            p.streak = 0;
            p.lastPointsEarned = 0;
            p.lastAnswerCorrect = null;
            p.lastAnswerIndex = null;
            p.answeredCurrent = false;
            p.betDouble = false;
            p.betLocked = false;
            p.eliminated = false;
            p.eliminatedAtQuestion = null;
            p.passedSubsidiary = false;
            p.joker5050Remaining = 0;
            p.jokerShieldRemaining = 0;
            p.activeShieldCurrent = false;
            p.eliminatedOptionsCurrent = [];
            p.answerTimestamp = null;
            p.answerHistory = [];
            p.ready = false;
            p.lgAlive = true;
            p.spectator = false;
          }
          if (msg.game === 'codenames') {
            ensureCodenamesTeamsBalanced(room, false);
          }
          broadcastRoomState(room);
          break;
        }

        case 'reconnect_host': {
          const room = rooms.get(msg.roomCode.trim());
          if (!room || room.hostToken !== msg.hostToken) {
            sendJson(ws, {
              type: 'error',
              message: 'Table introuvable ou session animateur expirée.',
            });
            return;
          }
          room.hostSocket = ws;
          socketMeta.set(ws, {
            roomCode: room.roomCode,
            role: 'host',
            playerId: null,
          });
          sendJson(ws, {
            type: 'room_state',
            state: buildPublicState(room, null),
          });
          break;
        }

        case 'join_room': {
          const code = msg.roomCode.trim();
          const room = rooms.get(code);
          if (!room) {
            sendJson(ws, {
              type: 'error',
              message: `Aucune table trouvée avec le code ${code}.`,
            });
            return;
          }
          const rawName = (msg.name || '').trim();
          if (!rawName) {
            sendJson(ws, {
              type: 'error',
              message: 'Choisis un pseudo pour t’installer à la table !',
            });
            return;
          }

          const playerId = generateToken().slice(0, 12);
          const playerToken = generateToken();
          const uniqueName = makeUniqueName(room, rawName);
          const joinedMidGame = room.phase !== 'LOBBY';

          const player: ServerPlayer = {
            id: playerId,
            token: playerToken,
            name: uniqueName,
            avatar: sanitizeAvatar(msg.avatar),
            teamId: null,
            ready: false,
            score: 0,
            streak: 0,
            lastPointsEarned: 0,
            lastAnswerCorrect: null,
            lastAnswerIndex: null,
            answeredCurrent: false,
            betDouble: false,
            betLocked: false,
            eliminated: joinedMidGame && room.settings.suddenDeathEnabled,
            eliminatedAtQuestion:
              joinedMidGame && room.settings.suddenDeathEnabled
                ? Math.max(0, room.currentQuestionIndex)
                : null,
            passedSubsidiary: false,
            joker5050Remaining: room.settings.jokersEnabled ? 1 : 0,
            jokerShieldRemaining: room.settings.jokersEnabled ? 1 : 0,
            activeShieldCurrent: false,
            eliminatedOptionsCurrent: [],
            connected: true,
            sessionScore: 0,
            spectator: joinedMidGame,
            socket: ws,
            answerTimestamp: null,
            answerHistory: [],
          };

          room.players.set(playerId, player);
          if (!player.spectator) {
            if (room.settings.teamMode) {
              assignPlayerToLightestTeam(room, player);
            }
            if (room.activeGame === 'codenames') {
              ensureCodenamesTeamsBalanced(room, false);
            }
          }
          socketMeta.set(ws, {
            roomCode: room.roomCode,
            role: 'player',
            playerId,
          });

          sendJson(ws, {
            type: 'joined_room',
            roomCode: room.roomCode,
            playerId,
            playerToken,
            state: buildPublicState(room, playerId),
          });
          broadcastRoomState(room);
          break;
        }

        case 'reconnect_player': {
          const room = rooms.get(msg.roomCode.trim());
          if (!room) {
            sendJson(ws, {
              type: 'error',
              message: 'Cette table n’existe plus.',
            });
            return;
          }
          const found = Array.from(room.players.values()).find(
            (p) => p.token === msg.playerToken
          );
          if (!found) {
            sendJson(ws, {
              type: 'error',
              message: 'Session joueur introuvable, rejoins avec ton pseudo.',
            });
            return;
          }
          found.socket = ws;
          found.connected = true;
          socketMeta.set(ws, {
            roomCode: room.roomCode,
            role: 'player',
            playerId: found.id,
          });
          sendJson(ws, {
            type: 'joined_room',
            roomCode: room.roomCode,
            playerId: found.id,
            playerToken: found.token,
            state: buildPublicState(room, found.id),
          });
          broadcastRoomState(room);
          break;
        }

        case 'watch_tv': {
          const code = msg.roomCode.trim();
          const room = rooms.get(code);
          if (!room) {
            sendJson(ws, {
              type: 'error',
              message: `Aucune table trouvée avec le code ${code}.`,
            });
            return;
          }
          room.tvSockets.add(ws);
          socketMeta.set(ws, {
            roomCode: room.roomCode,
            role: 'tv',
            playerId: null,
          });
          sendJson(ws, {
            type: 'tv_joined',
            roomCode: room.roomCode,
            state: buildPublicState(room, null),
          });
          break;
        }

        case 'update_settings': {
          if (meta.role !== 'host' || !meta.roomCode) return;
          const room = rooms.get(meta.roomCode);
          if (!room || room.phase !== 'LOBBY') return;

          const allowedDifficulties: DifficultyFilter[] = [
            'mix',
            'facile',
            'moyen',
            'difficile',
          ];
          const nextDifficulty =
            msg.settings.difficulty &&
            allowedDifficulties.includes(msg.settings.difficulty)
              ? msg.settings.difficulty
              : room.settings.difficulty;

          const allowedScoringModes: ScoringMode[] = ['apero_speed', 'classic'];
          const nextScoringMode =
            msg.settings.scoringMode &&
            allowedScoringModes.includes(msg.settings.scoringMode)
              ? msg.settings.scoringMode
              : room.settings.scoringMode;

          const allowedReadyModes: ReadyMode[] = [
            'off',
            'before_game',
            'every_question',
          ];
          const nextReadyMode =
            msg.settings.readyMode &&
            allowedReadyModes.includes(msg.settings.readyMode)
              ? msg.settings.readyMode
              : room.settings.readyMode;

          const rawTeamCount = msg.settings.teamCount ?? room.settings.teamCount;
          const nextTeamCount: 2 | 3 | 4 =
            rawTeamCount === 3 || rawTeamCount === 4 ? rawTeamCount : 2;

          const rawTime = msg.settings.timePerQuestion;
          const nextTimePerQuestion =
            rawTime === undefined
              ? room.settings.timePerQuestion
              : rawTime === 0
                ? 0
                : Math.max(8, Math.min(120, rawTime));

          const nextPartyConfig = normalizePartyConfig({
            ...room.settings.partyConfig,
            ...(msg.settings.partyConfig ?? {}),
          });

          room.settings = {
            ...room.settings,
            ...msg.settings,
            difficulty: nextDifficulty,
            scoringMode: nextScoringMode,
            readyMode: nextReadyMode,
            teamCount: nextTeamCount,
            questionCount: Math.max(
              5,
              Math.min(100, msg.settings.questionCount ?? room.settings.questionCount)
            ),
            timePerQuestion: nextTimePerQuestion,
            revealDurationSec: Math.max(
              3,
              Math.min(15, msg.settings.revealDurationSec ?? room.settings.revealDurationSec)
            ),
            partyConfig: nextPartyConfig,
          };
          syncRoomTeams(room);
          broadcastRoomState(room);
          break;
        }

        case 'select_team': {
          if (meta.role !== 'player' || !meta.roomCode || !meta.playerId) return;
          const room = rooms.get(meta.roomCode);
          if (!room || room.phase !== 'LOBBY' || !room.settings.teamMode) return;
          const player = room.players.get(meta.playerId);
          if (!player) return;
          const activeTeams = getActiveTeamIds(room.settings.teamCount);
          if (!activeTeams.includes(msg.teamId)) return;
          player.teamId = msg.teamId;
          broadcastRoomState(room);
          break;
        }

        case 'balance_teams': {
          if (meta.role !== 'host' || !meta.roomCode) return;
          const room = rooms.get(meta.roomCode);
          if (!room || room.phase !== 'LOBBY' || !room.settings.teamMode) return;
          const activeTeams = getActiveTeamIds(room.settings.teamCount);
          const list = Array.from(room.players.values());
          for (let i = list.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [list[i], list[j]] = [list[j], list[i]];
          }
          list.forEach((p, idx) => {
            p.teamId = activeTeams[idx % activeTeams.length];
          });
          broadcastRoomState(room);
          break;
        }

        case 'set_ready': {
          if (meta.role !== 'player' || !meta.roomCode || !meta.playerId) return;
          const room = rooms.get(meta.roomCode);
          if (!room) return;
          if (room.phase !== 'LOBBY' && room.phase !== 'QUESTION_INTRO') return;
          const player = room.players.get(meta.playerId);
          if (!player || (room.phase !== 'LOBBY' && player.spectator)) return;
          player.ready = Boolean(msg.ready);
          broadcastRoomState(room);
          maybeStartFromIntroIfAllReady(room);
          break;
        }

        case 'place_bet': {
          if (meta.role !== 'player' || !meta.roomCode || !meta.playerId) return;
          const room = rooms.get(meta.roomCode);
          if (!room || room.phase !== 'QUESTION_INTRO') return;
          if (getRoomSpecialRound(room) !== 'bet') return;
          const player = room.players.get(meta.playerId);
          if (!player || player.eliminated || player.spectator) return;
          player.betDouble = Boolean(msg.double);
          player.betLocked = true;
          broadcastRoomState(room);
          maybeStartFromIntroIfAllReady(room);
          break;
        }

        case 'pass_subsidiary': {
          if (meta.role !== 'player' || !meta.roomCode || !meta.playerId) return;
          const room = rooms.get(meta.roomCode);
          if (!room || room.phase !== 'QUESTION_ACTIVE') return;
          if (msg.questionIndex !== room.currentQuestionIndex) return;
          if (!room.subsidiaryIndices.has(room.currentQuestionIndex)) return;

          const player = room.players.get(meta.playerId);
          if (!player || player.eliminated || player.spectator || player.answeredCurrent) return;

          player.answeredCurrent = true;
          player.passedSubsidiary = true;
          player.lastAnswerIndex = null;
          player.answerTimestamp = Date.now();

          broadcastRoomState(room);

          const connectedActive = Array.from(room.players.values()).filter(
            (p) => p.connected && !p.eliminated && !p.spectator
          );
          if (
            connectedActive.length > 0 &&
            connectedActive.every((p) => p.answeredCurrent)
          ) {
            clearRoomTimer(room);
            room.phaseTimer = setTimeout(() => {
              revealQuestion(room);
            }, 450);
          }
          break;
        }

        case 'use_joker': {
          if (meta.role !== 'player' || !meta.roomCode || !meta.playerId) return;
          const room = rooms.get(meta.roomCode);
          if (!room || room.phase !== 'QUESTION_ACTIVE') return;
          if (!room.settings.jokersEnabled) return;
          if (msg.questionIndex !== room.currentQuestionIndex) return;

          const player = room.players.get(meta.playerId);
          if (!player || player.eliminated || player.spectator || player.answeredCurrent) return;

          const question = room.gameQuestions[room.currentQuestionIndex];
          if (!question) return;

          if (msg.joker === '5050') {
            if (
              player.joker5050Remaining <= 0 ||
              player.eliminatedOptionsCurrent.length > 0 ||
              question.options.length <= 2
            ) {
              return;
            }
            const wrongIndices = question.options
              .map((_, idx) => idx)
              .filter((idx) => idx !== question.correctIndex);
            for (let i = wrongIndices.length - 1; i > 0; i--) {
              const j = Math.floor(Math.random() * (i + 1));
              [wrongIndices[i], wrongIndices[j]] = [wrongIndices[j], wrongIndices[i]];
            }
            const removeCount = question.options.length >= 4 ? 2 : 1;
            player.eliminatedOptionsCurrent = wrongIndices.slice(0, removeCount);
            player.joker5050Remaining -= 1;
            sendJson(player.socket, {
              type: 'room_state',
              state: buildPublicState(room, player.id),
            });
          } else if (msg.joker === 'shield') {
            if (player.jokerShieldRemaining <= 0 || player.activeShieldCurrent) {
              return;
            }
            player.activeShieldCurrent = true;
            player.jokerShieldRemaining -= 1;
            sendJson(player.socket, {
              type: 'room_state',
              state: buildPublicState(room, player.id),
            });
          }
          break;
        }

        case 'add_custom_question': {
          if (meta.role !== 'host' || !meta.roomCode) return;
          const room = rooms.get(meta.roomCode);
          if (!room || room.phase !== 'LOBBY') return;

          const q = msg.question;
          const cleanedOpts = q.options.map((o) => o.trim()).filter(Boolean).slice(0, 4);
          if (!q.prompt.trim() || cleanedOpts.length < 2) {
            sendJson(ws, {
              type: 'error',
              message: 'Remplis la question et au moins 2 propositions.',
            });
            return;
          }
          const safeCorrect =
            q.correctIndex >= 0 && q.correctIndex < cleanedOpts.length
              ? q.correctIndex
              : 0;

          const newQuestion: Question = {
            id: `custom-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
            category: 'custom',
            theme: 'Question privée de la table',
            prompt: q.prompt.trim(),
            options: cleanedOpts,
            correctIndex: safeCorrect as 0 | 1 | 2 | 3,
            punchline: q.punchline.trim() || 'Question spéciale de la table !',
          };
          room.customQuestions.push(newQuestion);
          broadcastRoomState(room);
          break;
        }

        case 'remove_custom_question': {
          if (meta.role !== 'host' || !meta.roomCode) return;
          const room = rooms.get(meta.roomCode);
          if (!room || room.phase !== 'LOBBY') return;
          room.customQuestions = room.customQuestions.filter(
            (q) => q.id !== msg.questionId
          );
          broadcastRoomState(room);
          break;
        }

        case 'start_game': {
          if (meta.role !== 'host' || !meta.roomCode) return;
          const room = rooms.get(meta.roomCode);
          if (!room) return;

          if (room.players.size === 0) {
            sendJson(ws, {
              type: 'error',
              message:
                'Attends au moins un joueur autour de la table pour lancer la partie !',
            });
            return;
          }

          if (room.phase !== 'LOBBY') {
            for (const p of room.players.values()) {
              p.spectator = false;
            }
          }
          const activePlayingPlayers = Array.from(room.players.values()).filter(
            (p) => !p.spectator
          );
          if (activePlayingPlayers.length === 0) {
            sendJson(ws, {
              type: 'error',
              message:
                'Il faut au moins un joueur actif (non spectateur) autour de la table pour lancer !',
            });
            return;
          }

          const cfg = normalizePartyConfig(room.settings.partyConfig);

          if (room.activeGame === 'mouton') {
            clearRoomTimer(room);
            room.sessionBonusAwarded = false;
            const totalRounds = Math.max(
              3,
              Math.min(20, msg.options?.rounds ?? cfg.moutonRounds)
            );
            const poolItems = getMoutonPromptsByTheme(
              cfg.moutonThemes && cfg.moutonThemes.length > 0
                ? cfg.moutonThemes
                : cfg.moutonTheme
            );
            const poolIndices = poolItems
              .map((item) => MOUTON_PROMPTS.indexOf(item))
              .filter((idx) => idx >= 0);
            const fallbackIndices =
              poolIndices.length > 0 ? poolIndices : MOUTON_PROMPTS.map((_, idx) => idx);
            for (let i = fallbackIndices.length - 1; i > 0; i--) {
              const j = Math.floor(Math.random() * (i + 1));
              [fallbackIndices[i], fallbackIndices[j]] = [fallbackIndices[j], fallbackIndices[i]];
            }
            room.moutonPromptOrder = fallbackIndices;
            room.moutonAnswers.clear();
            room.moutonBlackSheepId = null;
            for (const p of room.players.values()) {
              p.score = 0;
              p.ready = false;
            }
            const firstPrompt = MOUTON_PROMPTS[fallbackIndices[0] ?? 0];
            room.phase = 'PARTY_ACTIVE';
            room.partyState = {
              game: 'mouton',
              mouton: {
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
                  cfg.moutonTimerSec > 0 ? Date.now() + cfg.moutonTimerSec * 1000 : null,
                targetScore: cfg.moutonTargetScore,
              },
            };
            broadcastRoomState(room);
            break;
          }

          if (room.activeGame === 'codenames') {
            clearRoomTimer(room);
            room.sessionBonusAwarded = false;
            startCodenamesBoard(room);
            break;
          }

          if (room.activeGame === 'loup_garou') {
            if (activePlayingPlayers.length < 2) {
              sendJson(ws, {
                type: 'error',
                message: 'Il faut au moins 2 joueurs actifs (idéalement 4+) pour Loup-Garou !',
              });
              return;
            }
            clearRoomTimer(room);
            room.sessionBonusAwarded = false;
            const enabledRoles = msg.options?.lgRoles ?? cfg.lgRoles;
            const playerIds = activePlayingPlayers.map((p) => p.id);
            const roles = assignLoupGarouRoles(playerIds, enabledRoles, cfg.lgWolfCount);
            room.lgSecrets = {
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
            for (const p of room.players.values()) {
              p.score = 0;
              p.ready = false;
              p.lgAlive = true;
            }
            room.phase = 'PARTY_ACTIVE';
            room.partyState = {
              game: 'loup_garou',
              loupGarou: {
                stage: 'ROLE_REVEAL',
                nightNumber: 1,
                players: activePlayingPlayers.map((p) => ({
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
              },
            };
            broadcastRoomState(room);
            break;
          }

          if (room.activeGame === 'qui_suis_je') {
            if (activePlayingPlayers.length < 2) {
              sendJson(ws, {
                type: 'error',
                message: 'Il faut au moins 2 joueurs actifs pour lancer Qui Suis-Je !',
              });
              return;
            }
            clearRoomTimer(room);
            room.sessionBonusAwarded = false;
            const targetScore = Math.max(
              1,
              Math.min(20, Math.round(msg.options?.qsTargetScore ?? cfg.qsTargetScore))
            );
            const qsCatSelection =
              cfg.qsCategories && cfg.qsCategories.length > 0 ? cfg.qsCategories : cfg.qsCategory;
            const deck = shuffleQuiSuisJeDeck(new Set(), qsCatSelection);
            const assignments: Record<string, { character: string; category: string }> = {};
            const foundWordsByPlayer: Record<string, string[]> = {};
            const playerList = activePlayingPlayers;
            for (const p of playerList) {
              p.score = 0;
              p.ready = false;
              const card = deck.pop() ?? { name: 'Jean-Claude Van Damme', category: 'Belgique' };
              assignments[p.id] = { character: card.name, category: card.category };
              foundWordsByPlayer[p.id] = [];
            }
            const turnOrder = playerList.map((p) => p.id);
            for (let i = turnOrder.length - 1; i > 0; i--) {
              const j = Math.floor(Math.random() * (i + 1));
              [turnOrder[i], turnOrder[j]] = [turnOrder[j], turnOrder[i]];
            }
            room.qsSecrets = {
              assignments,
              foundWordsByPlayer,
              deck,
            };
            room.phase = 'PARTY_ACTIVE';
            room.partyState = {
              game: 'qui_suis_je',
              quiSuisJe: {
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
                players: playerList.map((p) => ({
                  id: p.id,
                  name: p.name,
                  avatar: p.avatar,
                  score: 0,
                  foundCount: 0,
                })),
                foundHistory: [],
                lastEvent: `🎭 Partie lancée ! Chacun voit les personnages des autres… sauf le sien.`,
                winnerIds: [],
              },
            };
            broadcastRoomState(room);
            break;
          }

          if (room.activeGame === 'imposteur') {
            if (activePlayingPlayers.length < 3) {
              sendJson(ws, {
                type: 'error',
                message: 'Il faut au moins 3 joueurs actifs pour lancer L’Imposteur !',
              });
              return;
            }
            clearRoomTimer(room);
            room.sessionBonusAwarded = false;
            for (const p of room.players.values()) {
              p.score = 0;
              p.ready = false;
            }
            initImposteurRound(room, 1, []);
            broadcastRoomState(room);
            break;
          }

          if (room.activeGame === 'time_bomb') {
            if (activePlayingPlayers.length < 3) {
              sendJson(ws, {
                type: 'error',
                message: 'Il faut au moins 3 joueurs actifs pour lancer Time Bomb !',
              });
              return;
            }
            clearRoomTimer(room);
            room.sessionBonusAwarded = false;
            const inputs = activePlayingPlayers.map((p) => {
              p.score = 0;
              p.ready = false;
              return { id: p.id, name: p.name, avatar: p.avatar };
            });
            const tb = initTimeBomb(inputs, cfg);
            room.newGameSecrets = { game: 'time_bomb', data: tb };
            room.phase = 'PARTY_ACTIVE';
            room.partyState = { game: 'time_bomb', timeBomb: tb.publicState };
            scheduleNewGameStageTimer(room);
            broadcastRoomState(room);
            break;
          }

          if (room.activeGame === 'gartic_phone') {
            if (activePlayingPlayers.length < 2) {
              sendJson(ws, {
                type: 'error',
                message: 'Il faut au moins 2 joueurs actifs pour Gartic Barak !',
              });
              return;
            }
            clearRoomTimer(room);
            room.sessionBonusAwarded = false;
            const inputs = activePlayingPlayers.map((p) => {
              p.score = 0;
              p.ready = false;
              return { id: p.id, name: p.name, avatar: p.avatar };
            });
            const gp = initGarticPhone(inputs, cfg);
            room.newGameSecrets = { game: 'gartic_phone', data: gp };
            room.phase = 'PARTY_ACTIVE';
            room.partyState = { game: 'gartic_phone', garticPhone: gp.publicState };
            scheduleNewGameStageTimer(room);
            broadcastRoomState(room);
            break;
          }

          if (room.activeGame === 'fake_artist') {
            if (activePlayingPlayers.length < 3) {
              sendJson(ws, {
                type: 'error',
                message: 'Il faut au moins 3 joueurs actifs pour le Faux Artiste !',
              });
              return;
            }
            clearRoomTimer(room);
            room.sessionBonusAwarded = false;
            const inputs = activePlayingPlayers.map((p) => {
              p.score = 0;
              p.ready = false;
              return { id: p.id, name: p.name, avatar: p.avatar };
            });
            const fa = initFakeArtist(inputs, cfg);
            room.newGameSecrets = { game: 'fake_artist', data: fa };
            room.phase = 'PARTY_ACTIVE';
            room.partyState = { game: 'fake_artist', fakeArtist: fa.publicState };
            broadcastRoomState(room);
            break;
          }

          if (room.activeGame === 'jackbox') {
            if (activePlayingPlayers.length < 2) {
              sendJson(ws, {
                type: 'error',
                message: 'Il faut au moins 2 joueurs actifs pour les duels BarakBox !',
              });
              return;
            }
            clearRoomTimer(room);
            room.sessionBonusAwarded = false;
            const inputs = activePlayingPlayers.map((p) => {
              p.score = 0;
              p.ready = false;
              return { id: p.id, name: p.name, avatar: p.avatar };
            });
            const jb = initJackbox(inputs, cfg);
            room.newGameSecrets = { game: 'jackbox', data: jb };
            room.phase = 'PARTY_ACTIVE';
            room.partyState = { game: 'jackbox', jackbox: jb.publicState };
            scheduleNewGameStageTimer(room);
            broadcastRoomState(room);
            break;
          }

          if (room.activeGame === 'blooket') {
            if (activePlayingPlayers.length < 2) {
              sendJson(ws, {
                type: 'error',
                message: 'Il faut au moins 2 joueurs actifs pour la course Blooket !',
              });
              return;
            }
            const pool = selectQuestionsForGame(
              room.settings.categories.length > 0
                ? room.settings.categories
                : CATEGORIES_META.map((c) => c.id),
              100,
              room.customQuestions,
              recentQuestionHistory,
              room.settings.difficulty
            );
            const effectivePool =
              pool.length > 0
                ? pool
                : selectQuestionsForGame(
                    CATEGORIES_META.map((c) => c.id),
                    60,
                    room.customQuestions,
                    [],
                    'mix'
                  );
            clearRoomTimer(room);
            room.sessionBonusAwarded = false;
            const inputs = activePlayingPlayers.map((p) => {
              p.score = 100;
              p.ready = false;
              return { id: p.id, name: p.name, avatar: p.avatar };
            });
            const bk = initBlooket(inputs, effectivePool, cfg.bkDurationSec ?? 180);
            room.newGameSecrets = { game: 'blooket', data: bk };
            room.phase = 'PARTY_ACTIVE';
            room.partyState = { game: 'blooket', blooket: bk.publicState };
            scheduleNewGameStageTimer(room);
            broadcastRoomState(room);
            break;
          }

          if (room.settings.readyMode !== 'off') {
            const connectedPlayers = activePlayingPlayers.filter(
              (p) => p.connected
            );
            if (
              connectedPlayers.length === 0 ||
              !connectedPlayers.every((p) => p.ready)
            ) {
              sendJson(ws, {
                type: 'error',
                message:
                  'Tous les joueurs actifs autour de la table doivent appuyer sur « Prêt » avant de lancer !',
              });
              return;
            }
          }

          const isTestDemo3 = Boolean(msg.options?.testDemo3);
          const picked = isTestDemo3
            ? selectTestDemoQuestions(
                room.settings.categories,
                room.customQuestions,
                recentQuestionHistory,
                room.settings.difficulty
              )
            : selectQuestionsForGame(
                room.settings.categories,
                room.settings.questionCount,
                room.customQuestions,
                recentQuestionHistory,
                room.settings.difficulty
              );

          if (picked.length === 0) {
            sendJson(ws, {
              type: 'error',
              message: 'Sélectionne au moins une catégorie de questions !',
            });
            return;
          }

          recordPlayedQuestions(picked);
          for (const q of picked) {
            if (q.category !== 'custom') {
              room.usedQuestionIds.add(q.id);
            }
          }

          const schedule = isTestDemo3
            ? TEST_DEMO_SPECIAL_SCHEDULE.slice(0, picked.length)
            : buildSpecialRoundSchedule(picked.length, room.settings);
          room.specialSchedule = schedule;
          room.subsidiaryIndices = new Set(
            schedule
              .map((mode, idx) => (mode === 'subsidiary' ? idx : -1))
              .filter((idx) => idx >= 0)
          );

          for (const p of room.players.values()) {
            p.score = 0;
            p.streak = 0;
            p.lastPointsEarned = 0;
            p.lastAnswerCorrect = null;
            p.lastAnswerIndex = null;
            p.answeredCurrent = false;
            p.betDouble = false;
            p.betLocked = false;
            p.eliminated = false;
            p.eliminatedAtQuestion = null;
            p.passedSubsidiary = false;
            p.joker5050Remaining = room.settings.jokersEnabled ? 1 : 0;
            p.jokerShieldRemaining = room.settings.jokersEnabled ? 1 : 0;
            p.activeShieldCurrent = false;
            p.eliminatedOptionsCurrent = [];
            p.answerTimestamp = null;
            p.answerHistory = [];
          }

          room.sessionBonusAwarded = false;
          room.gameQuestions = picked;
          room.currentQuestionIndex = 0;
          startQuestionIntro(room);
          break;
        }

        case 'submit_answer': {
          if (meta.role !== 'player' || !meta.roomCode || !meta.playerId) return;
          const room = rooms.get(meta.roomCode);
          if (!room || room.phase !== 'QUESTION_ACTIVE') return;
          if (msg.questionIndex !== room.currentQuestionIndex) return;

          const player = room.players.get(meta.playerId);
          const question = room.gameQuestions[room.currentQuestionIndex];
          if (!player || player.eliminated || player.spectator || player.answeredCurrent || !question) return;
          if (msg.answerIndex < 0 || msg.answerIndex >= question.options.length) return;
          if (player.eliminatedOptionsCurrent.includes(msg.answerIndex)) return;

          player.answeredCurrent = true;
          player.passedSubsidiary = false;
          player.lastAnswerIndex = msg.answerIndex;
          player.answerTimestamp = Date.now();

          broadcastRoomState(room);

          // Once everyone active & connected has answered, immediately reveal!
          const connectedActive = Array.from(room.players.values()).filter(
            (p) => p.connected && !p.eliminated && !p.spectator
          );
          if (
            connectedActive.length > 0 &&
            connectedActive.every((p) => p.answeredCurrent)
          ) {
            clearRoomTimer(room);
            room.phaseTimer = setTimeout(() => {
              revealQuestion(room);
            }, 450);
          }
          break;
        }

        case 'next_phase': {
          if (meta.role !== 'host' || !meta.roomCode) return;
          const room = rooms.get(meta.roomCode);
          if (!room) return;
          advancePhase(room);
          break;
        }

        case 'add_question_time': {
          if (meta.role !== 'host' || !meta.roomCode) return;
          const room = rooms.get(meta.roomCode);
          if (
            !room ||
            room.phase !== 'QUESTION_ACTIVE' ||
            room.settings.timePerQuestion <= 0
          ) {
            return;
          }
          const extraSec = Math.max(10, Math.min(120, Math.round(msg.seconds || 60)));
          const extraMs = extraSec * 1000;
          const now = Date.now();
          const currentEnd = room.phaseEndsAt ?? now;
          const nextEnd = Math.max(now, currentEnd) + extraMs;
          room.questionExtraMs += extraMs;
          room.phaseEndsAt = nextEnd;
          clearRoomTimer(room);
          room.phaseTimer = setTimeout(() => {
            revealQuestion(room);
          }, Math.max(200, nextEnd - now));
          broadcastRoomState(room);
          break;
        }

        case 'toggle_auto_pause': {
          if (meta.role !== 'host' || !meta.roomCode) return;
          const room = rooms.get(meta.roomCode);
          if (!room || room.phase !== 'QUESTION_REVEAL') return;
          room.autoAdvancePaused = !room.autoAdvancePaused;
          if (room.autoAdvancePaused) {
            clearRoomTimer(room);
            room.phaseEndsAt = null;
          } else {
            scheduleRevealAdvance(room);
          }
          broadcastRoomState(room);
          break;
        }

        case 'restart_game': {
          if (meta.role !== 'host' || !meta.roomCode) return;
          const room = rooms.get(meta.roomCode);
          if (!room) return;
          clearRoomTimer(room);
          room.phase = 'LOBBY';
          room.partyState = null;
          room.lgSecrets = null;
          room.qsSecrets = null;
          room.impSecrets = null;
          room.newGameSecrets = null;
          room.moutonAnswers.clear();
          room.moutonBlackSheepId = null;
          room.currentQuestionIndex = -1;
          room.gameQuestions = [];
          room.specialSchedule = [];
          room.subsidiaryIndices = new Set();
          room.revealStats = null;
          room.questionStartedAt = null;
          room.questionExtraMs = 0;
          room.phaseEndsAt = null;
          room.autoAdvancePaused = false;
          room.sessionBonusAwarded = false;

          for (const p of room.players.values()) {
            p.ready = false;
            p.score = 0;
            p.streak = 0;
            p.lastPointsEarned = 0;
            p.lastAnswerCorrect = null;
            p.lastAnswerIndex = null;
            p.answeredCurrent = false;
            p.betDouble = false;
            p.betLocked = false;
            p.eliminated = false;
            p.eliminatedAtQuestion = null;
            p.passedSubsidiary = false;
            p.joker5050Remaining = 0;
            p.jokerShieldRemaining = 0;
            p.activeShieldCurrent = false;
            p.eliminatedOptionsCurrent = [];
            p.answerTimestamp = null;
            p.answerHistory = [];
            p.lgAlive = true;
            p.spectator = false;
          }

          broadcastRoomState(room);
          break;
        }

        // --- MOUTON MOUTON HANDLERS ---
        case 'mouton_submit': {
          if (meta.role !== 'player' || !meta.roomCode || !meta.playerId) return;
          const room = rooms.get(meta.roomCode);
          if (!room || room.phase !== 'PARTY_ACTIVE' || room.partyState?.game !== 'mouton') return;
          if (room.players.get(meta.playerId)?.spectator) return;
          const m = room.partyState.mouton;
          if (m.stage !== 'WRITING') return;
          const clean = String(msg.answer || '').trim().slice(0, 80);
          if (!clean) return;
          room.moutonAnswers.set(meta.playerId, clean);
          if (!m.submittedPlayerIds.includes(meta.playerId)) {
            m.submittedPlayerIds.push(meta.playerId);
          }
          const connectedIds = Array.from(room.players.values())
            .filter((p) => p.connected && !p.spectator)
            .map((p) => p.id);
          if (
            connectedIds.length > 0 &&
            connectedIds.every((id) => m.submittedPlayerIds.includes(id))
          ) {
            const entries: MoutonAnswerEntry[] = Array.from(room.players.values())
              .filter((p) => room.moutonAnswers.has(p.id))
              .map((p) => ({
                playerId: p.id,
                playerName: p.name,
                playerAvatar: p.avatar,
                rawAnswer: room.moutonAnswers.get(p.id)!,
              }));
            m.groups = autoGroupMoutonAnswers(entries);
            m.stage = 'GROUPING';
          }
          broadcastRoomState(room);
          break;
        }

        case 'mouton_open_grouping': {
          if (meta.role !== 'host' || !meta.roomCode) return;
          const room = rooms.get(meta.roomCode);
          if (!room || room.partyState?.game !== 'mouton') return;
          const m = room.partyState.mouton;
          if (m.stage !== 'WRITING') return;
          const entries: MoutonAnswerEntry[] = Array.from(room.players.values())
            .filter((p) => room.moutonAnswers.has(p.id))
            .map((p) => ({
              playerId: p.id,
              playerName: p.name,
              playerAvatar: p.avatar,
              rawAnswer: room.moutonAnswers.get(p.id)!,
            }));
          m.groups = autoGroupMoutonAnswers(entries);
          m.stage = 'GROUPING';
          broadcastRoomState(room);
          break;
        }

        case 'mouton_merge_groups': {
          if (meta.role !== 'host' || !meta.roomCode) return;
          const room = rooms.get(meta.roomCode);
          if (!room || room.partyState?.game !== 'mouton') return;
          const m = room.partyState.mouton;
          if (m.stage !== 'GROUPING' || msg.sourceGroupId === msg.targetGroupId) return;
          const src = m.groups.find((g) => g.id === msg.sourceGroupId);
          const dst = m.groups.find((g) => g.id === msg.targetGroupId);
          if (!src || !dst) return;
          dst.entries = [...dst.entries, ...src.entries];
          m.groups = m.groups
            .filter((g) => g.id !== msg.sourceGroupId)
            .sort((a, b) => b.entries.length - a.entries.length);
          broadcastRoomState(room);
          break;
        }

        case 'mouton_split_entry': {
          if (meta.role !== 'host' || !meta.roomCode) return;
          const room = rooms.get(meta.roomCode);
          if (!room || room.partyState?.game !== 'mouton') return;
          const m = room.partyState.mouton;
          if (m.stage !== 'GROUPING') return;
          const grp = m.groups.find((g) => g.id === msg.groupId);
          if (!grp || grp.entries.length <= 1) return;
          const entry = grp.entries.find((e) => e.playerId === msg.playerId);
          if (!entry) return;
          grp.entries = grp.entries.filter((e) => e.playerId !== msg.playerId);
          grp.label = grp.entries[0]?.rawAnswer ?? grp.label;
          m.groups.push({
            id: `grp-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 5)}`,
            label: entry.rawAnswer,
            entries: [entry],
            isMajority: false,
            isBlackSheep: false,
          });
          m.groups.sort((a, b) => b.entries.length - a.entries.length);
          broadcastRoomState(room);
          break;
        }

        case 'mouton_finalize_round': {
          if (meta.role !== 'host' || !meta.roomCode) return;
          const room = rooms.get(meta.roomCode);
          if (!room || room.partyState?.game !== 'mouton') return;
          const m = room.partyState.mouton;
          if (m.stage !== 'GROUPING') return;
          const cfg = normalizePartyConfig(room.settings.partyConfig);
          const { evaluatedGroups, roundWinnersIds, blackSheepPlayerId } =
            evaluateMoutonGroups(m.groups);
          m.groups = cfg.moutonBlackSheepEnabled
            ? evaluatedGroups
            : evaluatedGroups.map((g) => ({ ...g, isBlackSheep: false }));
          m.roundWinnersIds = roundWinnersIds;
          if (cfg.moutonBlackSheepEnabled) {
            if (blackSheepPlayerId) {
              room.moutonBlackSheepId = blackSheepPlayerId;
              if (cfg.moutonBlackSheepPenalty === -1) {
                const bsPlayer = room.players.get(blackSheepPlayerId);
                if (bsPlayer) bsPlayer.score = Math.max(0, bsPlayer.score - 1);
              }
            }
            m.blackSheepPlayerId = room.moutonBlackSheepId;
          } else {
            room.moutonBlackSheepId = null;
            m.blackSheepPlayerId = null;
          }
          for (const pid of roundWinnersIds) {
            const p = room.players.get(pid);
            if (p) p.score += 1;
          }
          m.stageEndsAt = null;
          m.stage = 'REVEAL';
          broadcastRoomState(room);
          break;
        }

        case 'mouton_next_round': {
          if (meta.role !== 'host' || !meta.roomCode) return;
          const room = rooms.get(meta.roomCode);
          if (!room || room.partyState?.game !== 'mouton') return;
          const m = room.partyState.mouton;
          if (m.stage !== 'REVEAL') return;
          const cfg = normalizePartyConfig(room.settings.partyConfig);
          const blockedId = cfg.moutonBlackSheepEnabled ? room.moutonBlackSheepId : null;

          const reachedTarget = Array.from(room.players.values()).some(
            (p) => p.score >= m.targetScore && p.id !== blockedId
          );
          if (reachedTarget || m.roundIndex + 1 >= m.totalRounds) {
            const eligible = Array.from(room.players.values()).filter(
              (p) => p.id !== blockedId
            );
            const pool = eligible.length > 0 ? eligible : Array.from(room.players.values());
            const topScore = Math.max(0, ...pool.map((p) => p.score));
            m.winnerIds = pool
              .filter((p) => p.score === topScore)
              .map((p) => p.id);
            m.stageEndsAt = null;
            m.stage = 'PODIUM';
            broadcastRoomState(room);
            break;
          }

          m.roundIndex += 1;
          const nextIdx =
            room.moutonPromptOrder[m.roundIndex % room.moutonPromptOrder.length] ?? 0;
          const nextPrompt = MOUTON_PROMPTS[nextIdx] ?? MOUTON_PROMPTS[0];
          m.prompt = nextPrompt.prompt;
          m.promptTheme = nextPrompt.theme;
          m.submittedPlayerIds = [];
          m.groups = [];
          m.roundWinnersIds = [];
          m.stage = 'WRITING';
          m.stageEndsAt =
            cfg.moutonTimerSec > 0 ? Date.now() + cfg.moutonTimerSec * 1000 : null;
          room.moutonAnswers.clear();
          broadcastRoomState(room);
          break;
        }

        // --- CODE NAME (CODE BARAK) HANDLERS ---
        case 'codenames_set_team': {
          if (meta.role !== 'player' || !meta.roomCode || !meta.playerId) return;
          const room = rooms.get(meta.roomCode);
          if (!room || room.activeGame !== 'codenames') return;
          const player = room.players.get(meta.playerId);
          if (!player) return;
          player.partyTeam = msg.team;
          if (!player.partyRole) player.partyRole = 'agent';
          broadcastRoomState(room);
          break;
        }

        case 'codenames_toggle_spymaster': {
          if (meta.role !== 'player' || !meta.roomCode || !meta.playerId) return;
          const room = rooms.get(meta.roomCode);
          if (!room || room.activeGame !== 'codenames') return;
          const player = room.players.get(meta.playerId);
          if (!player) return;
          if (!player.partyTeam) player.partyTeam = 'red';
          const becomingSpy = player.partyRole !== 'spymaster';
          if (becomingSpy) {
            for (const other of room.players.values()) {
              if (other.id !== player.id && other.partyTeam === player.partyTeam) {
                other.partyRole = 'agent';
              }
            }
            player.partyRole = 'spymaster';
          } else {
            player.partyRole = 'agent';
          }
          broadcastRoomState(room);
          break;
        }

        case 'codenames_assign_player': {
          if (meta.role !== 'host' || !meta.roomCode) return;
          const room = rooms.get(meta.roomCode);
          if (!room || room.activeGame !== 'codenames') return;
          const target = room.players.get(msg.playerId);
          if (!target) return;
          const nextTeam = msg.team ?? target.partyTeam ?? 'red';
          target.partyTeam = nextTeam;
          if (msg.role === 'spymaster') {
            for (const other of room.players.values()) {
              if (other.id !== target.id && other.partyTeam === nextTeam) {
                other.partyRole = 'agent';
              }
            }
            target.partyRole = 'spymaster';
          } else if (msg.role === 'agent') {
            target.partyRole = 'agent';
          } else if (!target.partyRole) {
            target.partyRole = 'agent';
          }
          broadcastRoomState(room);
          break;
        }

        case 'codenames_balance_teams': {
          if (meta.role !== 'host' || !meta.roomCode) return;
          const room = rooms.get(meta.roomCode);
          if (!room || room.activeGame !== 'codenames') return;
          ensureCodenamesTeamsBalanced(room, true);
          broadcastRoomState(room);
          break;
        }

        case 'codenames_start_board': {
          if (meta.role !== 'host' || !meta.roomCode) return;
          const room = rooms.get(meta.roomCode);
          if (!room || room.activeGame !== 'codenames') return;
          startCodenamesBoard(room);
          break;
        }

        case 'codenames_give_clue': {
          if (!meta.roomCode) return;
          const room = rooms.get(meta.roomCode);
          if (!room || room.partyState?.game !== 'codenames') return;
          const cn = room.partyState.codenames;
          if (cn.stage !== 'CLUE') return;
          if (meta.role === 'player' && meta.playerId) {
            const p = room.players.get(meta.playerId);
            if (!p || p.spectator || p.partyTeam !== cn.turnTeam || p.partyRole !== 'spymaster') return;
          } else if (meta.role !== 'host') {
            return;
          }
          const cfg = normalizePartyConfig(room.settings.partyConfig);
          const word = String(msg.word || '').trim().toUpperCase().slice(0, 30);
          if (!word) return;
          const minCount = cfg.codenamesAllowZeroClue ? 0 : 1;
          const count = Math.max(minCount, Math.min(9, Math.round(Number(msg.count) || 0)));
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
              text: `${cn.turnTeam === 'red' ? '🔴' : '🔵'} Indice : ${word} (${count})`,
            },
            ...cn.logs,
          ].slice(0, 20);
          scheduleCodenamesTurnTimer(room);
          broadcastRoomState(room);
          break;
        }

        case 'codenames_guess': {
          if (!meta.roomCode) return;
          const room = rooms.get(meta.roomCode);
          if (!room || room.partyState?.game !== 'codenames') return;
          const cn = room.partyState.codenames;
          if (cn.stage !== 'GUESS') return;
          if (meta.role === 'player' && meta.playerId) {
            const p = room.players.get(meta.playerId);
            if (!p || p.spectator || p.partyTeam !== cn.turnTeam) return;
            const teamAgents = Array.from(room.players.values()).filter(
              (x) => !x.spectator && x.partyTeam === cn.turnTeam && x.partyRole !== 'spymaster'
            );
            if (p.partyRole === 'spymaster' && teamAgents.length > 0) return;
          } else if (meta.role !== 'host') {
            return;
          }

          const cfg = normalizePartyConfig(room.settings.partyConfig);
          const card = cn.cards[msg.cardIndex];
          const secretColor = room.codenamesColors[msg.cardIndex];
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
                if (!cn.cards[idx].revealed && room.codenamesColors[idx] === otherTeam) {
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
                  text: `💀 Piège Assassin ! +${gifted} dossier(s) révélé(s) pour ${otherTeam === 'red' ? 'les Rouges' : 'les Bleus'}.`,
                },
                ...cn.logs,
              ].slice(0, 20);
              if (cn.redRemaining === 0 || cn.blueRemaining === 0) {
                cn.winnerTeam = cn.redRemaining === 0 ? 'red' : 'blue';
                cn.winReason = `L’Assassin a offert les derniers dossiers aux ${cn.winnerTeam === 'red' ? 'Rouges' : 'Bleus'} !`;
                cn.fullColorsOnPodium = [...room.codenamesColors];
                cn.stageEndsAt = null;
                cn.stage = 'PODIUM';
                clearRoomTimer(room);
              } else {
                cn.turnTeam = otherTeam;
                cn.clueWord = null;
                cn.clueCount = null;
                cn.guessesUsedThisTurn = 0;
                cn.stage = 'CLUE';
                cn.stageEndsAt =
                  cfg.codenamesTurnTimerSec > 0
                    ? Date.now() + cfg.codenamesTurnTimerSec * 1000
                    : null;
                scheduleCodenamesTurnTimer(room);
              }
              broadcastRoomState(room);
              break;
            }
            cn.winnerTeam = cn.turnTeam === 'red' ? 'blue' : 'red';
            cn.winReason = `L’équipe ${cn.turnTeam === 'red' ? 'Rouge' : 'Bleue'} a retourné l’Assassin (${card.word}) !`;
            cn.fullColorsOnPodium = [...room.codenamesColors];
            cn.stageEndsAt = null;
            cn.stage = 'PODIUM';
            clearRoomTimer(room);
            broadcastRoomState(room);
            break;
          }

          if (cn.redRemaining === 0 || cn.blueRemaining === 0) {
            cn.winnerTeam = cn.redRemaining === 0 ? 'red' : 'blue';
            cn.winReason = `Tous les agents ${cn.winnerTeam === 'red' ? 'Rouges' : 'Bleus'} ont été retrouvés !`;
            cn.fullColorsOnPodium = [...room.codenamesColors];
            cn.stageEndsAt = null;
            cn.stage = 'PODIUM';
            clearRoomTimer(room);
            broadcastRoomState(room);
            break;
          }

          if (secretColor === cn.turnTeam) {
            cn.guessesUsedThisTurn += 1;
            if (cn.guessesUsedThisTurn >= cn.maxGuessesThisTurn) {
              cn.turnTeam = cn.turnTeam === 'red' ? 'blue' : 'red';
              cn.clueWord = null;
              cn.clueCount = null;
              cn.guessesUsedThisTurn = 0;
              cn.stage = 'CLUE';
              cn.stageEndsAt =
                cfg.codenamesTurnTimerSec > 0
                  ? Date.now() + cfg.codenamesTurnTimerSec * 1000
                  : null;
              scheduleCodenamesTurnTimer(room);
            }
          } else {
            cn.turnTeam = cn.turnTeam === 'red' ? 'blue' : 'red';
            cn.clueWord = null;
            cn.clueCount = null;
            cn.guessesUsedThisTurn = 0;
            cn.stage = 'CLUE';
            cn.stageEndsAt =
              cfg.codenamesTurnTimerSec > 0
                ? Date.now() + cfg.codenamesTurnTimerSec * 1000
                : null;
            scheduleCodenamesTurnTimer(room);
          }
          broadcastRoomState(room);
          break;
        }

        case 'codenames_end_turn': {
          if (!meta.roomCode) return;
          const room = rooms.get(meta.roomCode);
          if (!room || room.partyState?.game !== 'codenames') return;
          const cn = room.partyState.codenames;
          if (cn.stage !== 'GUESS' && cn.stage !== 'CLUE') return;
          if (meta.role === 'player' && meta.playerId) {
            const p = room.players.get(meta.playerId);
            if (!p || p.spectator || p.partyTeam !== cn.turnTeam) return;
          } else if (meta.role !== 'host') {
            return;
          }
          const cfg = normalizePartyConfig(room.settings.partyConfig);
          const wasClue = cn.stage === 'CLUE';
          cn.logs = [
            {
              team: cn.turnTeam,
              type: 'pass' as const,
              text: wasClue
                ? `⏭️ ${cn.turnTeam === 'red' ? '🔴 Rouge' : '🔵 Bleu'} passe son tour.`
                : `${cn.turnTeam === 'red' ? '🔴 Rouge' : '🔵 Bleu'} termine son tour.`,
            },
            ...cn.logs,
          ].slice(0, 20);
          cn.turnTeam = cn.turnTeam === 'red' ? 'blue' : 'red';
          cn.clueWord = null;
          cn.clueCount = null;
          cn.guessesUsedThisTurn = 0;
          cn.stage = 'CLUE';
          cn.stageEndsAt =
            cfg.codenamesTurnTimerSec > 0
              ? Date.now() + cfg.codenamesTurnTimerSec * 1000
              : null;
          scheduleCodenamesTurnTimer(room);
          broadcastRoomState(room);
          break;
        }

        // --- LOUP-GAROU DE BARAKIVILLE HANDLERS ---
        case 'lg_ack_role': {
          if (meta.role !== 'player' || !meta.roomCode || !meta.playerId) return;
          const room = rooms.get(meta.roomCode);
          if (!room || room.partyState?.game !== 'loup_garou') return;
          const lg = room.partyState.loupGarou;
          if (lg.stage !== 'ROLE_REVEAL') return;
          const p = lg.players.find((x) => x.id === meta.playerId);
          if (!p) return;
          p.roleAcked = true;
          broadcastRoomState(room);
          break;
        }

        case 'lg_start_night': {
          if (meta.role !== 'host' || !meta.roomCode) return;
          const room = rooms.get(meta.roomCode);
          if (!room || room.partyState?.game !== 'loup_garou') return;
          const lg = room.partyState.loupGarou;
          if (lg.stage !== 'ROLE_REVEAL' && lg.stage !== 'DAWN') return;
          lgBeginNight(room, lg.stage !== 'ROLE_REVEAL');
          broadcastRoomState(room);
          break;
        }

        case 'lg_ritual_advance': {
          if (meta.role !== 'host' || !meta.roomCode) return;
          const room = rooms.get(meta.roomCode);
          if (!room || room.partyState?.game !== 'loup_garou') return;
          const lg = room.partyState.loupGarou;
          if (!lg.ritual || lg.ritual.beat === 'DAWN_AWAKE') return;
          lgAdvanceRitualBeat(room);
          broadcastRoomState(room);
          break;
        }

        case 'lg_night_action': {
          if (meta.role !== 'player' || !meta.roomCode || !meta.playerId) return;
          const room = rooms.get(meta.roomCode);
          if (!room || room.partyState?.game !== 'loup_garou' || !room.lgSecrets) return;
          const lg = room.partyState.loupGarou;
          const secrets = room.lgSecrets;
          if (lg.ritual && lg.ritual.beat !== 'ROLE_ACTIVE') return;
          const actor = lg.players.find((p) => p.id === meta.playerId);
          if (!actor || !actor.alive) return;
          const myRole = secrets.roles[meta.playerId];

          if (lg.stage === 'NIGHT_WOLFY') {
            if (myRole === 'cupidon') {
              if (lg.nightNumber === 1 && !secrets.lovers) {
                const t1 = msg.targetId;
                const t2 = msg.target2Id;
                const valid1 = lg.players.some((p) => p.id === t1 && p.alive);
                const valid2 = lg.players.some((p) => p.id === t2 && p.alive);
                if (!t1 || !t2 || t1 === t2 || !valid1 || !valid2) return;
                secrets.lovers = [t1, t2];
                actor.nightActionDone = true;
              } else if (msg.targetId === 'decoy' || msg.targetId === 'ack') {
                actor.nightActionDone = true;
              } else {
                return;
              }
            } else if (myRole === 'salvateur') {
              if (msg.targetId === 'skip' || msg.targetId === 'decoy') {
                actor.nightActionDone = true;
              } else {
                const target = lg.players.find((p) => p.id === msg.targetId && p.alive);
                if (!target || target.id === secrets.lastSalvateurTargetId) return;
                secrets.salvateurTargetId = target.id;
                actor.nightActionDone = true;
              }
            } else if (myRole === 'voyante') {
              if (msg.targetId === 'confirm_peek' || msg.targetId === 'decoy') {
                actor.nightActionDone = true;
              } else {
                const target = lg.players.find((p) => p.id === msg.targetId && p.alive);
                if (!target || target.id === actor.id) return;
                const roleMeta = LOUP_GAROU_ROLES_META[secrets.roles[target.id]];
                secrets.peekInfoByPlayer[actor.id] =
                  `🔮 ${target.name} est ${roleMeta.emoji} ${roleMeta.name}`;
                if (msg.target2Id !== 'peek') {
                  actor.nightActionDone = true;
                }
              }
            } else if (myRole === 'loup') {
              const target = lg.players.find((p) => p.id === msg.targetId && p.alive);
              if (!target) return;
              secrets.wolfVotes[actor.id] = target.id;
              secrets.wolfProposals[actor.id] = {
                targetId: target.id,
                signal: 'target',
                note: secrets.wolfProposals[actor.id]?.note ?? null,
              };
              actor.nightActionDone = true;
              const aliveWolves = lg.players.filter(
                (p) => p.alive && secrets.roles[p.id] === 'loup'
              );
              if (aliveWolves.every((w) => Boolean(secrets.wolfVotes[w.id]))) {
                const tally = new Map<string, number>();
                Object.values(secrets.wolfVotes).forEach((tid) => {
                  tally.set(tid, (tally.get(tid) ?? 0) + 1);
                });
                const sorted = Array.from(tally.entries()).sort((a, b) => b[1] - a[1]);
                secrets.pendingVictimId = sorted[0]?.[0] ?? null;
              }
            } else if (myRole === 'corbeau') {
              if (msg.targetId === 'skip' || msg.targetId === 'decoy') {
                secrets.corbeauTargetId = null;
                actor.nightActionDone = true;
              } else {
                const target = lg.players.find((p) => p.id === msg.targetId && p.alive);
                if (!target) return;
                secrets.corbeauTargetId = target.id;
                actor.nightActionDone = true;
              }
            } else {
              actor.nightActionDone = true;
            }
            lgMaybeAdvanceNight(room);
            broadcastRoomState(room);
            break;
          }

          if (lg.stage === 'NIGHT_CUPIDON') {
            if (myRole === 'cupidon') {
              const t1 = msg.targetId;
              const t2 = msg.target2Id;
              const valid1 = lg.players.some((p) => p.id === t1 && p.alive);
              const valid2 = lg.players.some((p) => p.id === t2 && p.alive);
              if (!t1 || !t2 || t1 === t2 || !valid1 || !valid2) return;
              secrets.lovers = [t1, t2];
              actor.nightActionDone = true;
            } else if (msg.targetId === 'decoy') {
              actor.nightActionDone = true;
            } else {
              return;
            }
            lgMaybeAdvanceNight(room);
            broadcastRoomState(room);
            break;
          }

          if (lg.stage === 'NIGHT_SALVATEUR') {
            if (myRole === 'salvateur') {
              const target = lg.players.find((p) => p.id === msg.targetId && p.alive);
              if (!target || target.id === secrets.lastSalvateurTargetId) return;
              secrets.salvateurTargetId = target.id;
              actor.nightActionDone = true;
            } else if (msg.targetId === 'decoy') {
              actor.nightActionDone = true;
            } else {
              return;
            }
            lgMaybeAdvanceNight(room);
            broadcastRoomState(room);
            break;
          }

          if (lg.stage === 'NIGHT_VOYANTE') {
            if (myRole === 'voyante') {
              if (msg.targetId === 'confirm_peek') {
                actor.nightActionDone = true;
              } else {
                const target = lg.players.find((p) => p.id === msg.targetId && p.alive);
                if (!target || target.id === actor.id) return;
                const roleMeta = LOUP_GAROU_ROLES_META[secrets.roles[target.id]];
                secrets.peekInfoByPlayer[actor.id] =
                  `🔮 ${target.name} est ${roleMeta.emoji} ${roleMeta.name}`;
                if (msg.target2Id !== 'peek') {
                  actor.nightActionDone = true;
                }
              }
            } else if (msg.targetId === 'decoy') {
              actor.nightActionDone = true;
            } else {
              return;
            }
            lgMaybeAdvanceNight(room);
            broadcastRoomState(room);
            break;
          }

          if (lg.stage === 'NIGHT_LOUPS') {
            if (myRole === 'loup') {
              const target = lg.players.find((p) => p.id === msg.targetId && p.alive);
              if (!target) return;
              secrets.wolfVotes[actor.id] = target.id;
              secrets.wolfProposals[actor.id] = {
                targetId: target.id,
                signal: 'target',
                note: secrets.wolfProposals[actor.id]?.note ?? null,
              };
              actor.nightActionDone = true;
              const aliveWolves = lg.players.filter(
                (p) => p.alive && secrets.roles[p.id] === 'loup'
              );
              if (aliveWolves.every((w) => Boolean(secrets.wolfVotes[w.id]))) {
                const tally = new Map<string, number>();
                Object.values(secrets.wolfVotes).forEach((tid) => {
                  tally.set(tid, (tally.get(tid) ?? 0) + 1);
                });
                const sorted = Array.from(tally.entries()).sort((a, b) => b[1] - a[1]);
                secrets.pendingVictimId = sorted[0]?.[0] ?? null;
              }
            } else if (msg.targetId === 'decoy') {
              actor.nightActionDone = true;
            } else {
              return;
            }
            lgMaybeAdvanceNight(room);
            broadcastRoomState(room);
            break;
          }

          if (lg.stage === 'NIGHT_SORCIERE' && myRole !== 'sorciere' && msg.targetId === 'decoy') {
            actor.nightActionDone = true;
            lgMaybeAdvanceNight(room);
            broadcastRoomState(room);
            break;
          }

          if (lg.stage === 'NIGHT_CORBEAU') {
            if (myRole === 'corbeau') {
              if (msg.targetId === 'skip') {
                secrets.corbeauTargetId = null;
                actor.nightActionDone = true;
              } else {
                const target = lg.players.find((p) => p.id === msg.targetId && p.alive);
                if (!target) return;
                secrets.corbeauTargetId = target.id;
                actor.nightActionDone = true;
              }
            } else if (msg.targetId === 'decoy') {
              actor.nightActionDone = true;
            } else {
              return;
            }
            lgMaybeAdvanceNight(room);
            broadcastRoomState(room);
            break;
          }
          break;
        }

        case 'lg_witch_action': {
          if (meta.role !== 'player' || !meta.roomCode || !meta.playerId) return;
          const room = rooms.get(meta.roomCode);
          if (!room || room.partyState?.game !== 'loup_garou' || !room.lgSecrets) return;
          const lg = room.partyState.loupGarou;
          const secrets = room.lgSecrets;
          if (lg.ritual && lg.ritual.beat !== 'ROLE_ACTIVE') return;
          if (
            (lg.stage !== 'NIGHT_SORCIERE' && lg.stage !== 'NIGHT_WOLFY') ||
            secrets.roles[meta.playerId] !== 'sorciere'
          ) {
            return;
          }
          const actor = lg.players.find((p) => p.id === meta.playerId);
          if (!actor || !actor.alive) return;
          const cfg = normalizePartyConfig(room.settings.partyConfig);

          if (msg.action === 'save' && secrets.witchHealAvailable) {
            if (lg.stage === 'NIGHT_WOLFY') {
              const targetId = msg.poisonTargetId ?? secrets.pendingVictimId;
              if (
                targetId &&
                lg.players.some((p) => p.id === targetId && p.alive) &&
                (cfg.lgWitchCanSelfHeal || targetId !== actor.id)
              ) {
                secrets.witchProtectTargetId = targetId;
              }
            } else if (
              secrets.pendingVictimId &&
              (cfg.lgWitchCanSelfHeal || secrets.pendingVictimId !== actor.id)
            ) {
              secrets.witchSaved = true;
              secrets.witchHealAvailable = false;
              lg.witchHealAvailable = false;
            }
          } else if (
            msg.action === 'poison' &&
            secrets.witchPoisonAvailable &&
            msg.poisonTargetId &&
            lg.players.some((p) => p.id === msg.poisonTargetId && p.alive)
          ) {
            secrets.poisonTargetId = msg.poisonTargetId;
            secrets.witchPoisonAvailable = false;
            lg.witchPoisonAvailable = false;
          }
          actor.nightActionDone = true;
          lgMaybeAdvanceNight(room);
          broadcastRoomState(room);
          break;
        }

        case 'lg_force_next_night': {
          if (meta.role !== 'host' || !meta.roomCode) return;
          const room = rooms.get(meta.roomCode);
          if (!room || room.partyState?.game !== 'loup_garou' || !room.lgSecrets) return;
          const lg = room.partyState.loupGarou;
          if (lg.stage === 'NIGHT_WOLFY') {
            lgForceDefaultForRoleTimeout(room);
            lgResolveNightToDawn(room, false);
            broadcastRoomState(room);
            break;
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
          if (lg.ritual && lg.ritual.beat !== 'ROLE_ACTIVE') {
            lgAdvanceRitualBeat(room);
            broadcastRoomState(room);
            break;
          }
          lgForceDefaultForRoleTimeout(room);
          lgTransitionAfterRoleComplete(room);
          broadcastRoomState(room);
          break;
        }

        case 'lg_wolf_propose': {
          if (meta.role !== 'player' || !meta.roomCode || !meta.playerId) return;
          const room = rooms.get(meta.roomCode);
          if (!room || room.partyState?.game !== 'loup_garou' || !room.lgSecrets) return;
          const lg = room.partyState.loupGarou;
          const secrets = room.lgSecrets;
          if (lg.stage !== 'NIGHT_LOUPS' && lg.stage !== 'NIGHT_WOLFY') return;
          const actor = lg.players.find((p) => p.id === meta.playerId);
          if (!actor || !actor.alive || secrets.roles[actor.id] !== 'loup') {
            return;
          }
          if (msg.targetId !== null && !lg.players.some((p) => p.id === msg.targetId && p.alive)) {
            return;
          }
          const allowedSignals: LgWolfSignal[] = ['target', 'ok', 'risky', 'switch'];
          const signal: LgWolfSignal =
            msg.signal && allowedSignals.includes(msg.signal)
              ? msg.signal
              : secrets.wolfProposals[actor.id]?.signal ?? 'target';
          const cleanNote =
            msg.note !== undefined
              ? String(msg.note || '').trim().slice(0, 40) || null
              : (secrets.wolfProposals[actor.id]?.note ?? null);
          secrets.wolfProposals[actor.id] = {
            targetId: msg.targetId,
            signal,
            note: cleanNote,
          };
          broadcastRoomState(room);
          break;
        }

        case 'lg_advance_dawn': {
          if (meta.role !== 'host' || !meta.roomCode) return;
          const room = rooms.get(meta.roomCode);
          if (!room || room.partyState?.game !== 'loup_garou' || !room.lgSecrets) return;
          const lg = room.partyState.loupGarou;
          if (lg.stage !== 'DAWN') return;
          const cfg = normalizePartyConfig(room.settings.partyConfig);
          room.lgSecrets.dayVotes = {};
          lg.players.forEach((p) => {
            p.hasVotedDay = false;
            p.dayVoteTargetId = null;
          });
          lg.ritual = null;
          lg.dayVoteResult = null;
          lg.dayVoteRound = 1;
          lg.dayVoteRunoffIds = null;
          lg.dayVoteBreakdown = null;
          lg.dayVoteSummary = null;
          lg.stage = 'DAY_VOTE';
          lg.stageEndsAt =
            cfg.lgPhaseTimerSec > 0 ? Date.now() + cfg.lgPhaseTimerSec * 1000 : null;
          broadcastRoomState(room);
          break;
        }

        case 'lg_day_vote': {
          if (meta.role !== 'player' || !meta.roomCode || !meta.playerId) return;
          const room = rooms.get(meta.roomCode);
          if (!room || room.partyState?.game !== 'loup_garou' || !room.lgSecrets) return;
          const lg = room.partyState.loupGarou;
          if (lg.stage !== 'DAY_VOTE') return;
          const cfg = normalizePartyConfig(room.settings.partyConfig);
          const actor = lg.players.find((p) => p.id === meta.playerId);
          if (!actor || !actor.alive) return;
          if (msg.targetId !== 'skip') {
            const targetAlive = lg.players.some((p) => p.id === msg.targetId && p.alive);
            if (!targetAlive) return;
            if (
              lg.dayVoteRunoffIds &&
              lg.dayVoteRunoffIds.length > 0 &&
              !lg.dayVoteRunoffIds.includes(msg.targetId)
            ) {
              return;
            }
          }
          room.lgSecrets.dayVotes[actor.id] = msg.targetId;
          actor.hasVotedDay = true;
          actor.dayVoteTargetId =
            (lg.voteSystem ?? cfg.lgVoteSystem) === 'public_live' ? msg.targetId : null;
          broadcastRoomState(room);
          break;
        }

        case 'lg_resolve_day_vote': {
          if (meta.role !== 'host' || !meta.roomCode) return;
          const room = rooms.get(meta.roomCode);
          if (!room || room.partyState?.game !== 'loup_garou' || !room.lgSecrets) return;
          const lg = room.partyState.loupGarou;
          const secrets = room.lgSecrets;
          if (lg.stage !== 'DAY_VOTE') return;
          const cfg = normalizePartyConfig(room.settings.partyConfig);
          const voteSys = lg.voteSystem ?? cfg.lgVoteSystem;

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
            const tiedIds = sorted.filter(([, c]) => c === topCount).map(([id]) => id);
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
          broadcastRoomState(room);
          break;
        }

        case 'lg_continue_after_vote': {
          if (meta.role !== 'host' || !meta.roomCode) return;
          const room = rooms.get(meta.roomCode);
          if (!room || room.partyState?.game !== 'loup_garou' || !room.lgSecrets) return;
          const lg = room.partyState.loupGarou;
          const secrets = room.lgSecrets;
          if (lg.stage !== 'DAY_VOTE_REVEAL') return;
          const cfg = normalizePartyConfig(room.settings.partyConfig);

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
              const res = lgApplyKillsAndCheckEnd(
                room,
                [{ playerId: victimId, cause: 'Banni(e) au vote du village 🔥' }],
                'NIGHT'
              );
              lg.dayVoteResult = res.events.join(' · ') || lg.dayVoteResult;
              if (!res.triggeredHunter && !res.ended) {
                lgBeginNight(room, true);
              }
              broadcastRoomState(room);
              break;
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
            broadcastRoomState(room);
            break;
          }

          lgBeginNight(room, true);
          broadcastRoomState(room);
          break;
        }

        case 'lg_hunter_shoot': {
          if (!meta.roomCode) return;
          const room = rooms.get(meta.roomCode);
          if (!room || room.partyState?.game !== 'loup_garou' || !room.lgSecrets) return;
          const lg = room.partyState.loupGarou;
          if (lg.stage !== 'HUNTER_SHOT') return;
          if (meta.role === 'player' && meta.playerId !== lg.pendingHunterId) return;
          if (meta.role !== 'player' && meta.role !== 'host') return;
          const target = lg.players.find((p) => p.id === msg.targetId && p.alive);
          if (!target) return;

          const afterStage = room.lgSecrets.afterHunterStage;
          lg.pendingHunterId = null;
          const res = lgApplyKillsAndCheckEnd(
            room,
            [{ playerId: target.id, cause: 'Abattu(e) par le Garde-Chasse 🔫' }],
            afterStage
          );
          lg.dawnEvents = [...lg.dawnEvents, ...res.events];
          if (!res.triggeredHunter && !res.ended) {
            if (afterStage === 'DAWN') {
              lg.stage = 'DAWN';
            } else {
              lgBeginNight(room, true);
            }
          }
          broadcastRoomState(room);
          break;
        }

        // --- QUI SUIS-JE ? (POST-IT BARAK) HANDLERS ---
        case 'qs_next_turn': {
          if (!meta.roomCode) return;
          const room = rooms.get(meta.roomCode);
          if (!room || room.partyState?.game !== 'qui_suis_je' || !room.qsSecrets) return;
          const qs = room.partyState.quiSuisJe;
          const qsSecrets = room.qsSecrets;
          if (qs.stage !== 'PLAYING' || qs.turnOrder.length === 0) return;
          const cfg = normalizePartyConfig(room.settings.partyConfig);
          const allowSelfNext = qs.allowSelfNextTurn ?? cfg.qsAllowSelfNextTurn;
          if (meta.role === 'player') {
            if (!allowSelfNext && (!meta.playerId || meta.playerId !== qs.activePlayerId)) return;
            if (allowSelfNext && !meta.playerId) return;
          } else if (meta.role !== 'host') {
            return;
          }
          const curIdx = qs.activePlayerId ? qs.turnOrder.indexOf(qs.activePlayerId) : -1;
          const nextIdx = curIdx >= 0 ? (curIdx + 1) % qs.turnOrder.length : 0;
          if (nextIdx === 0) {
            qs.roundNumber += 1;
            const maxR = qs.maxRounds ?? cfg.qsMaxRounds;
            if (maxR > 0 && qs.roundNumber > maxR) {
              const topScore = Math.max(0, ...qs.players.map((p) => p.score));
              qs.winnerIds = qs.players.filter((p) => p.score === topScore).map((p) => p.id);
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
              broadcastRoomState(room);
              break;
            }
          }
          qs.activePlayerId = qs.turnOrder[nextIdx] ?? null;
          const timerSec = qs.turnTimerSec ?? cfg.qsTurnTimerSec;
          qs.stageEndsAt = timerSec > 0 ? Date.now() + timerSec * 1000 : null;
          const nextPlayer = qs.players.find((p) => p.id === qs.activePlayerId);
          qs.lastEvent = nextPlayer
            ? `🎙️ C’est au tour de ${nextPlayer.name} de poser une question !`
            : qs.lastEvent;
          broadcastRoomState(room);
          break;
        }

        case 'qs_set_turn': {
          if (meta.role !== 'host' || !meta.roomCode) return;
          const room = rooms.get(meta.roomCode);
          if (!room || room.partyState?.game !== 'qui_suis_je') return;
          const qs = room.partyState.quiSuisJe;
          if (qs.stage !== 'PLAYING' || !qs.turnOrder.includes(msg.playerId)) return;
          const cfg = normalizePartyConfig(room.settings.partyConfig);
          const timerSec = qs.turnTimerSec ?? cfg.qsTurnTimerSec;
          qs.activePlayerId = msg.playerId;
          qs.stageEndsAt = timerSec > 0 ? Date.now() + timerSec * 1000 : null;
          const nextPlayer = qs.players.find((p) => p.id === msg.playerId);
          if (nextPlayer) {
            qs.lastEvent = `🎙️ La parole passe à ${nextPlayer.name} !`;
          }
          broadcastRoomState(room);
          break;
        }

        case 'qs_mark_found': {
          if (meta.role !== 'host' || !meta.roomCode) return;
          const room = rooms.get(meta.roomCode);
          if (!room || room.partyState?.game !== 'qui_suis_je' || !room.qsSecrets) return;
          const qs = room.partyState.quiSuisJe;
          const qsSecrets = room.qsSecrets;
          if (qs.stage !== 'PLAYING') return;
          const cfg = normalizePartyConfig(room.settings.partyConfig);

          const summary = qs.players.find((p) => p.id === msg.playerId);
          const sp = room.players.get(msg.playerId);
          const currentCard = qsSecrets.assignments[msg.playerId];
          if (!summary || !sp || !currentCard) return;

          sp.score += 1;
          summary.score = sp.score;
          summary.foundCount += 1;

          const existingWords = qsSecrets.foundWordsByPlayer[msg.playerId] ?? [];
          qsSecrets.foundWordsByPlayer[msg.playerId] = [
            ...existingWords,
            currentCard.character,
          ];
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
            qs.winnerIds = qs.players.filter((p) => p.score === topScore).map((p) => p.id);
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
              qsSecrets.deck = shuffleQuiSuisJeDeck(new Set(), qs.categoryGroup ?? cfg.qsCategory);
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
              const nextIdx = curIdx >= 0 ? (curIdx + 1) % qs.turnOrder.length : 0;
              if (nextIdx === 0) qs.roundNumber += 1;
              qs.activePlayerId = qs.turnOrder[nextIdx] ?? null;
              const timerSec = qs.turnTimerSec ?? cfg.qsTurnTimerSec;
              qs.stageEndsAt = timerSec > 0 ? Date.now() + timerSec * 1000 : null;
            }
          }
          broadcastRoomState(room);
          break;
        }

        case 'qs_reroll_character': {
          if (meta.role !== 'host' || !meta.roomCode) return;
          const room = rooms.get(meta.roomCode);
          if (!room || room.partyState?.game !== 'qui_suis_je' || !room.qsSecrets) return;
          const qs = room.partyState.quiSuisJe;
          const qsSecrets = room.qsSecrets;
          if (qs.stage !== 'PLAYING') return;
          const cfg = normalizePartyConfig(room.settings.partyConfig);
          const summary = qs.players.find((p) => p.id === msg.playerId);
          if (!summary) return;
          if (qsSecrets.deck.length === 0) {
            qsSecrets.deck = shuffleQuiSuisJeDeck(new Set(), qs.categoryGroup ?? cfg.qsCategory);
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
          broadcastRoomState(room);
          break;
        }

        case 'qs_finish_game': {
          if (meta.role !== 'host' || !meta.roomCode) return;
          const room = rooms.get(meta.roomCode);
          if (!room || room.partyState?.game !== 'qui_suis_je' || !room.qsSecrets) return;
          const qs = room.partyState.quiSuisJe;
          const qsSecrets = room.qsSecrets;
          if (qs.stage === 'PODIUM') return;
          const topScore = Math.max(0, ...qs.players.map((p) => p.score));
          qs.winnerIds = qs.players.filter((p) => p.score === topScore).map((p) => p.id);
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
          broadcastRoomState(room);
          break;
        }

        // --- L'IMPOSTEUR HANDLERS ---
        case 'imp_ack_role': {
          if (meta.role !== 'player' || !meta.roomCode || !meta.playerId) return;
          const room = rooms.get(meta.roomCode);
          if (!room || room.partyState?.game !== 'imposteur' || !room.impSecrets) return;
          const imp = room.partyState.imposteur;
          if (imp.stage !== 'WORD_REVEAL') return;
          const pubP = imp.players.find((p) => p.id === meta.playerId);
          if (!pubP) return;
          pubP.roleAcked = true;
          const alivePlayers = imp.players.filter((p) => p.alive);
          const aliveConnected = alivePlayers.filter((p) => {
            const sp = room.players.get(p.id);
            return Boolean(sp?.connected && !sp.spectator);
          });
          const ackTargets = aliveConnected.length > 0 ? aliveConnected : alivePlayers;
          if (ackTargets.length > 0 && ackTargets.every((p) => p.roleAcked)) {
            const firstAlive = imp.turnOrder.find((id) =>
              imp.players.some((p) => p.id === id && p.alive)
            );
            room.impSecrets.clueTurnIdx = 0;
            imp.clueRoundNumber = 1;
            imp.activePlayerId = firstAlive ?? null;
            imp.stage = 'CLUE_ROUND';
          }
          broadcastRoomState(room);
          break;
        }

        case 'imp_start_clues': {
          if (meta.role !== 'host' || !meta.roomCode) return;
          const room = rooms.get(meta.roomCode);
          if (!room || room.partyState?.game !== 'imposteur' || !room.impSecrets) return;
          const imp = room.partyState.imposteur;
          if (imp.stage !== 'WORD_REVEAL') return;
          const firstAlive = imp.turnOrder.find((id) =>
            imp.players.some((p) => p.id === id && p.alive)
          );
          room.impSecrets.clueTurnIdx = 0;
          imp.clueRoundNumber = 1;
          imp.activePlayerId = firstAlive ?? null;
          imp.stage = 'CLUE_ROUND';
          broadcastRoomState(room);
          break;
        }

        case 'imp_submit_clue': {
          if (!meta.roomCode) return;
          const room = rooms.get(meta.roomCode);
          if (!room || room.partyState?.game !== 'imposteur' || !room.impSecrets) return;
          const imp = room.partyState.imposteur;
          if (imp.stage !== 'CLUE_ROUND') return;
          const cfg = normalizePartyConfig(room.settings.partyConfig);

          const activeId = imp.activePlayerId;
          if (!activeId) return;
          if (meta.role === 'player') {
            if (!meta.playerId || meta.playerId !== activeId) return;
          } else if (meta.role !== 'host') {
            return;
          }

          const activePlayer = imp.players.find((p) => p.id === activeId);
          if (!activePlayer || !activePlayer.alive) return;

          const rawClue = String(msg.clue ?? '').trim().slice(0, 48);
          if (imp.clueMode === 'written' && !rawClue && meta.role === 'player') {
            return;
          }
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
          const curIdx = aliveOrder.indexOf(activeId);
          const nextIdx = curIdx + 1;

          if (nextIdx >= aliveOrder.length) {
            room.impSecrets.votes = {};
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
          } else {
            room.impSecrets.clueTurnIdx = nextIdx;
            imp.activePlayerId = aliveOrder[nextIdx] ?? null;
          }
          broadcastRoomState(room);
          break;
        }

        case 'imp_open_vote': {
          if (meta.role !== 'host' || !meta.roomCode) return;
          const room = rooms.get(meta.roomCode);
          if (!room || room.partyState?.game !== 'imposteur' || !room.impSecrets) return;
          const imp = room.partyState.imposteur;
          if (imp.stage !== 'CLUE_ROUND') return;
          const cfg = normalizePartyConfig(room.settings.partyConfig);
          room.impSecrets.votes = {};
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
          broadcastRoomState(room);
          break;
        }

        case 'imp_vote': {
          if (meta.role !== 'player' || !meta.roomCode || !meta.playerId) return;
          const room = rooms.get(meta.roomCode);
          if (!room || room.partyState?.game !== 'imposteur' || !room.impSecrets) return;
          const imp = room.partyState.imposteur;
          if (imp.stage !== 'DISCUSSION_VOTE') return;
          const actor = imp.players.find((p) => p.id === meta.playerId);
          if (!actor || !actor.alive) return;
          if (msg.targetId !== 'skip') {
            const targetAlive = imp.players.some((p) => p.id === msg.targetId && p.alive);
            if (!targetAlive) return;
            if (
              imp.voteRunoffIds &&
              imp.voteRunoffIds.length > 0 &&
              !imp.voteRunoffIds.includes(msg.targetId)
            ) {
              return;
            }
          }
          room.impSecrets.votes[actor.id] = msg.targetId;
          actor.hasVoted = true;
          broadcastRoomState(room);
          break;
        }

        case 'imp_resolve_vote': {
          if (meta.role !== 'host' || !meta.roomCode) return;
          const room = rooms.get(meta.roomCode);
          if (!room || room.partyState?.game !== 'imposteur' || !room.impSecrets) return;
          const imp = room.partyState.imposteur;
          const secrets = room.impSecrets;
          if (imp.stage !== 'DISCUSSION_VOTE') return;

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
              imp.voteSummary = {
                outcome: 'eliminated',
                eliminatedName: victim?.name ?? null,
              };
              imp.voteResult = `${victim?.name ?? 'Le suspect'} reçoit la majorité (${topCount} voix) !`;
            } else {
              const tiedNames = tiedIds
                .map((id) => imp.players.find((p) => p.id === id)?.name ?? '')
                .filter(Boolean);
              imp.voteSummary = {
                outcome: 'tie_runoff',
                tiedNames,
              };
              imp.voteRunoffIds = tiedIds;
              imp.voteResult =
                imp.voteRound < 2
                  ? `Égalité parfaite (${topCount} voix) entre ${tiedNames.join(' et ')} ! Un 2e tour de ballottage départage.`
                  : `Nouvelle égalité au 2e tour entre ${tiedNames.join(' et ')} : personne n’est éliminé.`;
            }
          }
          imp.stageEndsAt = null;
          imp.stage = 'VOTE_REVEAL';
          broadcastRoomState(room);
          break;
        }

        case 'imp_continue_after_vote': {
          if (meta.role !== 'host' || !meta.roomCode) return;
          const room = rooms.get(meta.roomCode);
          if (!room || room.partyState?.game !== 'imposteur' || !room.impSecrets) return;
          const imp = room.partyState.imposteur;
          const secrets = room.impSecrets;
          if (imp.stage !== 'VOTE_REVEAL') return;
          const cfg = normalizePartyConfig(room.settings.partyConfig);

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
            broadcastRoomState(room);
            break;
          }

          if (outcome === 'eliminated') {
            const tally = new Map<string, number>();
            for (const p of imp.players) {
              if (!p.alive) continue;
              const tid = secrets.votes[p.id];
              if (tid && tid !== 'skip') {
                tally.set(tid, (tally.get(tid) ?? 0) + 1);
              }
            }
            const sorted = Array.from(tally.entries()).sort((a, b) => b[1] - a[1]);
            const victimId = sorted[0]?.[0];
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
                broadcastRoomState(room);
                break;
              }

              const victory = evaluateImposteurVictory(
                imp.players.map((p) => ({
                  id: p.id,
                  alive: p.alive,
                  role: secrets.roles[p.id] ?? 'civil',
                }))
              );
              if (victory) {
                finalizeImposteurRound(room, victory.winnerSide, victory.winReason);
                broadcastRoomState(room);
                break;
              }
            }
          }

          // Otherwise advance to next clue round
          secrets.votes = {};
          imp.clueRoundNumber += 1;
          imp.voteRound = 1;
          imp.voteRunoffIds = null;
          imp.voteBreakdown = null;
          imp.voteSummary = null;
          imp.voteResult = null;
          imp.players.forEach((p) => {
            p.hasVoted = false;
          });
          const firstAlive = imp.turnOrder.find((id) =>
            imp.players.some((p) => p.id === id && p.alive)
          );
          secrets.clueTurnIdx = 0;
          imp.activePlayerId = firstAlive ?? null;
          imp.stage = 'CLUE_ROUND';
          broadcastRoomState(room);
          break;
        }

        case 'imp_mr_white_guess': {
          if (!meta.roomCode) return;
          const room = rooms.get(meta.roomCode);
          if (!room || room.partyState?.game !== 'imposteur' || !room.impSecrets) return;
          const imp = room.partyState.imposteur;
          const secrets = room.impSecrets;
          if (imp.stage !== 'MR_WHITE_GUESS' || !imp.pendingMrWhiteId) return;
          if (meta.role === 'player' && meta.playerId !== imp.pendingMrWhiteId) return;
          if (meta.role !== 'player' && meta.role !== 'host') return;

          const guessClean = String(msg.guess || '').trim().slice(0, 50);
          if (!guessClean) return;
          const mrWhite = imp.players.find((p) => p.id === imp.pendingMrWhiteId);
          const isMatch =
            normalizeImposteurWord(guessClean) ===
            normalizeImposteurWord(secrets.villageWord);

          if (isMatch) {
            imp.mrWhiteGuessResult = `🎯 INCROYABLE ! « ${guessClean} » était exactement le mot du village !`;
            finalizeImposteurRound(
              room,
              'mr_white',
              `${mrWhite?.name ?? 'Mr. White'} a deviné « ${secrets.villageWord} » dans son dernier souffle et rafle la manche !`
            );
            broadcastRoomState(room);
            break;
          }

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
            finalizeImposteurRound(room, victory.winnerSide, victory.winReason);
            broadcastRoomState(room);
            break;
          }

          secrets.votes = {};
          imp.clueRoundNumber += 1;
          imp.voteRound = 1;
          imp.voteRunoffIds = null;
          imp.voteBreakdown = null;
          imp.voteSummary = null;
          imp.voteResult = null;
          imp.players.forEach((p) => {
            p.hasVoted = false;
          });
          const firstAlive = imp.turnOrder.find((id) =>
            imp.players.some((p) => p.id === id && p.alive)
          );
          secrets.clueTurnIdx = 0;
          imp.activePlayerId = firstAlive ?? null;
          imp.stage = 'CLUE_ROUND';
          broadcastRoomState(room);
          break;
        }

        case 'imp_next_match_round': {
          if (meta.role !== 'host' || !meta.roomCode) return;
          const room = rooms.get(meta.roomCode);
          if (!room || room.partyState?.game !== 'imposteur' || !room.impSecrets) return;
          const imp = room.partyState.imposteur;
          if (imp.stage !== 'PODIUM' || imp.matchRound >= imp.roundsToWin) return;
          initImposteurRound(room, imp.matchRound + 1, room.impSecrets.usedVillageWords);
          broadcastRoomState(room);
          break;
        }

        case 'tb_ack_role':
        case 'tb_deal_round':
        case 'tb_ack_hand':
        case 'tb_start_cuts':
        case 'tb_cut_card': {
          if (!meta.roomCode) return;
          const room = rooms.get(meta.roomCode);
          if (!room || room.newGameSecrets?.game !== 'time_bomb') return;
          if (meta.role === 'player' && meta.playerId && room.players.get(meta.playerId)?.spectator) return;
          const cfg = normalizePartyConfig(room.settings.partyConfig);
          const connectedIds = new Set(
            Array.from(room.players.values())
              .filter((p) => p.connected && !p.spectator)
              .map((p) => p.id)
          );
          const res = applyTimeBombAction(
            room.newGameSecrets.data,
            meta.playerId,
            meta.role === 'host',
            msg,
            cfg,
            connectedIds
          );
          if (res.changed) {
            if (res.winnerScores) {
              for (const [pid, sc] of Object.entries(res.winnerScores)) {
                const sp = room.players.get(pid);
                if (sp) sp.score = sc;
              }
            }
            room.partyState = { game: 'time_bomb', timeBomb: room.newGameSecrets.data.publicState };
            scheduleNewGameStageTimer(room);
            broadcastRoomState(room);
          }
          break;
        }

        case 'gp_submit_write':
        case 'gp_submit_draw':
        case 'gp_submit_guess':
        case 'gp_advance_stage':
        case 'gp_reveal_nav': {
          if (!meta.roomCode) return;
          const room = rooms.get(meta.roomCode);
          if (!room || room.newGameSecrets?.game !== 'gartic_phone') return;
          if (meta.role === 'player' && meta.playerId && room.players.get(meta.playerId)?.spectator) return;
          const cfg = normalizePartyConfig(room.settings.partyConfig);
          const connectedIds = new Set(
            Array.from(room.players.values())
              .filter((p) => p.connected && !p.spectator)
              .map((p) => p.id)
          );
          const changed = applyGarticPhoneAction(
            room.newGameSecrets.data,
            meta.playerId,
            meta.role === 'host',
            cfg,
            msg,
            connectedIds
          );
          if (changed) {
            room.partyState = {
              game: 'gartic_phone',
              garticPhone: room.newGameSecrets.data.publicState,
            };
            scheduleNewGameStageTimer(room);
            broadcastRoomState(room);
          }
          break;
        }

        case 'fa_ack_role':
        case 'fa_start_drawing':
        case 'fa_submit_stroke':
        case 'fa_vote':
        case 'fa_resolve_vote':
        case 'fa_fake_guess': {
          if (!meta.roomCode) return;
          const room = rooms.get(meta.roomCode);
          if (!room || room.newGameSecrets?.game !== 'fake_artist') return;
          if (meta.role === 'player' && meta.playerId && room.players.get(meta.playerId)?.spectator) return;
          const cfg = normalizePartyConfig(room.settings.partyConfig);
          const connectedIds = new Set(
            Array.from(room.players.values())
              .filter((p) => p.connected && !p.spectator)
              .map((p) => p.id)
          );
          const res = applyFakeArtistAction(
            room.newGameSecrets.data,
            meta.playerId,
            meta.role === 'host',
            cfg,
            msg,
            connectedIds
          );
          if (res.changed) {
            if (res.winnerScores) {
              for (const [pid, sc] of Object.entries(res.winnerScores)) {
                const sp = room.players.get(pid);
                if (sp) sp.score = sc;
              }
            }
            room.partyState = {
              game: 'fake_artist',
              fakeArtist: room.newGameSecrets.data.publicState,
            };
            scheduleNewGameStageTimer(room);
            broadcastRoomState(room);
          }
          break;
        }

        case 'jb_submit_answers':
        case 'jb_start_voting':
        case 'jb_vote':
        case 'jb_next_step': {
          if (!meta.roomCode) return;
          const room = rooms.get(meta.roomCode);
          if (!room || room.newGameSecrets?.game !== 'jackbox') return;
          if (meta.role === 'player' && meta.playerId && room.players.get(meta.playerId)?.spectator) return;
          const cfg = normalizePartyConfig(room.settings.partyConfig);
          const connectedIds = new Set(
            Array.from(room.players.values())
              .filter((p) => p.connected && !p.spectator)
              .map((p) => p.id)
          );
          const res = applyJackboxAction(
            room.newGameSecrets.data,
            meta.playerId,
            meta.role === 'host',
            cfg,
            msg,
            connectedIds
          );
          if (res.changed) {
            if (res.finalScores) {
              for (const [pid, sc] of Object.entries(res.finalScores)) {
                const sp = room.players.get(pid);
                if (sp) sp.score = sc;
              }
            }
            room.partyState = { game: 'jackbox', jackbox: room.newGameSecrets.data.publicState };
            scheduleNewGameStageTimer(room);
            broadcastRoomState(room);
          }
          break;
        }

        case 'bk_answer':
        case 'bk_pick_chest':
        case 'bk_pick_target':
        case 'bk_finish_game': {
          if (!meta.roomCode) return;
          const room = rooms.get(meta.roomCode);
          if (!room || room.newGameSecrets?.game !== 'blooket') return;
          if (meta.role === 'player' && meta.playerId && room.players.get(meta.playerId)?.spectator) return;
          const res = applyBlooketAction(
            room.newGameSecrets.data,
            meta.playerId,
            meta.role === 'host',
            msg
          );
          if (res.changed) {
            if (res.finalScores) {
              for (const [pid, sc] of Object.entries(res.finalScores)) {
                const sp = room.players.get(pid);
                if (sp) sp.score = sc;
              }
            }
            room.partyState = { game: 'blooket', blooket: room.newGameSecrets.data.publicState };
            if (room.newGameSecrets.data.publicState.stage !== 'PLAYING') {
              clearRoomTimer(room);
            }
            broadcastRoomState(room);
          }
          break;
        }

        case 'kick_player': {
          if (meta.role !== 'host' || !meta.roomCode) return;
          const room = rooms.get(meta.roomCode);
          if (!room) return;
          const target = room.players.get(msg.playerId);
          if (!target) return;
          sendJson(target.socket, {
            type: 'kicked',
            reason: 'L’animateur t’a sorti de la table.',
          });
          room.players.delete(msg.playerId);
          broadcastRoomState(room);
          maybeStartFromIntroIfAllReady(room);
          break;
        }

        case 'set_player_spectator': {
          if (meta.role !== 'host' || !meta.roomCode) return;
          const room = rooms.get(meta.roomCode);
          if (!room) return;
          const target = room.players.get(msg.playerId);
          if (!target) return;
          target.spectator = Boolean(msg.spectator);
          if (!target.spectator && room.settings.teamMode && !target.teamId) {
            assignPlayerToLightestTeam(room, target);
          }
          if (room.activeGame === 'codenames' && room.phase === 'LOBBY') {
            ensureCodenamesTeamsBalanced(room, false);
          }
          if (target.spectator) {
            if (room.phase === 'QUESTION_ACTIVE') {
              const connectedActive = Array.from(room.players.values()).filter(
                (p) => p.connected && !p.eliminated && !p.spectator
              );
              if (connectedActive.length > 0 && connectedActive.every((p) => p.answeredCurrent)) {
                clearRoomTimer(room);
                room.phaseTimer = setTimeout(() => {
                  revealQuestion(room);
                }, 350);
              }
            } else if (room.phase === 'PARTY_ACTIVE' && room.partyState) {
              const cfg = normalizePartyConfig(room.settings.partyConfig);
              if (room.partyState.game === 'mouton' && room.partyState.mouton.stage === 'WRITING') {
                const m = room.partyState.mouton;
                const activeIds = Array.from(room.players.values())
                  .filter((p) => p.connected && !p.spectator)
                  .map((p) => p.id);
                if (activeIds.length > 0 && activeIds.every((id) => m.submittedPlayerIds.includes(id))) {
                  const entries: MoutonAnswerEntry[] = Array.from(room.players.values())
                    .filter((p) => room.moutonAnswers.has(p.id))
                    .map((p) => ({
                      playerId: p.id,
                      playerName: p.name,
                      playerAvatar: p.avatar,
                      rawAnswer: room.moutonAnswers.get(p.id)!,
                    }));
                  m.groups = autoGroupMoutonAnswers(entries);
                  m.stage = 'GROUPING';
                }
              } else if (
                room.partyState.game === 'qui_suis_je' &&
                room.partyState.quiSuisJe.stage === 'PLAYING' &&
                room.partyState.quiSuisJe.activePlayerId === target.id &&
                room.partyState.quiSuisJe.turnOrder.length > 1
              ) {
                const qs = room.partyState.quiSuisJe;
                const nextId = qs.turnOrder.find((id) => id !== target.id && !room.players.get(id)?.spectator);
                if (nextId) {
                  qs.activePlayerId = nextId;
                  const timerSec = qs.turnTimerSec ?? cfg.qsTurnTimerSec;
                  qs.stageEndsAt = timerSec > 0 ? Date.now() + timerSec * 1000 : null;
                }
              } else if (
                room.partyState.game === 'imposteur' &&
                room.partyState.imposteur.stage === 'CLUE_ROUND' &&
                room.partyState.imposteur.activePlayerId === target.id &&
                room.impSecrets
              ) {
                const imp = room.partyState.imposteur;
                const aliveOrder = imp.turnOrder.filter((id) =>
                  imp.players.some((p) => p.id === id && p.alive && !room.players.get(id)?.spectator)
                );
                const curIdx = imp.turnOrder.indexOf(target.id);
                const nextId =
                  imp.turnOrder.slice(curIdx + 1).find((id) => aliveOrder.includes(id)) ?? null;
                if (nextId) {
                  imp.activePlayerId = nextId;
                } else {
                  room.impSecrets.votes = {};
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
                }
              }
            }
          }
          broadcastRoomState(room);
          maybeStartFromIntroIfAllReady(room);
          break;
        }

        case 'reset_session_scores': {
          if (meta.role !== 'host' || !meta.roomCode) return;
          const room = rooms.get(meta.roomCode);
          if (!room) return;
          room.sessionGamesPlayed = 0;
          for (const p of room.players.values()) {
            p.sessionScore = 0;
          }
          broadcastRoomState(room);
          break;
        }

        case 'force_skip_waiting': {
          if (meta.role !== 'host' || !meta.roomCode) return;
          const room = rooms.get(meta.roomCode);
          if (!room) return;

          if (room.phase === 'QUESTION_INTRO') {
            startQuestionActive(room);
            break;
          }
          if (room.phase === 'QUESTION_ACTIVE') {
            revealQuestion(room);
            break;
          }
          if (room.phase === 'QUESTION_REVEAL' || room.phase === 'LEADERBOARD') {
            advancePhase(room);
            break;
          }
          if (room.phase !== 'PARTY_ACTIVE' || !room.partyState) break;

          const cfg = normalizePartyConfig(room.settings.partyConfig);
          const ps = room.partyState;

          if (ps.game === 'mouton') {
            const m = ps.mouton;
            if (m.stage === 'WRITING') {
              const entries: MoutonAnswerEntry[] = Array.from(room.players.values())
                .filter((p) => room.moutonAnswers.has(p.id))
                .map((p) => ({
                  playerId: p.id,
                  playerName: p.name,
                  playerAvatar: p.avatar,
                  rawAnswer: room.moutonAnswers.get(p.id)!,
                }));
              m.groups = autoGroupMoutonAnswers(entries);
              m.stage = 'GROUPING';
              broadcastRoomState(room);
            } else if (m.stage === 'GROUPING') {
              const { evaluatedGroups, roundWinnersIds, blackSheepPlayerId } =
                evaluateMoutonGroups(m.groups);
              m.groups = cfg.moutonBlackSheepEnabled
                ? evaluatedGroups
                : evaluatedGroups.map((g) => ({ ...g, isBlackSheep: false }));
              m.roundWinnersIds = roundWinnersIds;
              if (cfg.moutonBlackSheepEnabled) {
                if (blackSheepPlayerId) {
                  room.moutonBlackSheepId = blackSheepPlayerId;
                }
                m.blackSheepPlayerId = room.moutonBlackSheepId;
              }
              for (const pid of roundWinnersIds) {
                const sp = room.players.get(pid);
                if (sp) sp.score += 1;
              }
              m.stageEndsAt = null;
              m.stage = 'REVEAL';
              broadcastRoomState(room);
            }
            break;
          }

          if (ps.game === 'codenames') {
            const cn = ps.codenames;
            if (cn.stage === 'CLUE' || cn.stage === 'GUESS') {
              cn.logs = [
                {
                  team: cn.turnTeam,
                  type: 'pass' as const,
                  text: `⏭️ L’animateur passe le tour des ${cn.turnTeam === 'red' ? 'Rouges' : 'Bleus'}.`,
                },
                ...cn.logs,
              ].slice(0, 20);
              cn.turnTeam = cn.turnTeam === 'red' ? 'blue' : 'red';
              cn.clueWord = null;
              cn.clueCount = null;
              cn.guessesUsedThisTurn = 0;
              cn.stage = 'CLUE';
              cn.stageEndsAt =
                cfg.codenamesTurnTimerSec > 0 ? Date.now() + cfg.codenamesTurnTimerSec * 1000 : null;
              scheduleCodenamesTurnTimer(room);
              broadcastRoomState(room);
            }
            break;
          }

          if (ps.game === 'loup_garou' && room.lgSecrets) {
            const lg = ps.loupGarou;
            if (lg.stage === 'ROLE_REVEAL' || lg.stage === 'DAWN') {
              if (lg.stage === 'ROLE_REVEAL') {
                lgBeginNight(room, false);
              } else {
                room.lgSecrets.dayVotes = {};
                lg.players.forEach((p) => {
                  p.hasVotedDay = false;
                  p.dayVoteTargetId = null;
                });
                lg.ritual = null;
                lg.stage = 'DAY_VOTE';
                lg.stageEndsAt =
                  cfg.lgPhaseTimerSec > 0 ? Date.now() + cfg.lgPhaseTimerSec * 1000 : null;
              }
              broadcastRoomState(room);
            } else if (lg.stage === 'NIGHT_WOLFY') {
              lgForceDefaultForRoleTimeout(room);
              lgResolveNightToDawn(room, false);
              broadcastRoomState(room);
            } else if (lg.stage.startsWith('NIGHT_')) {
              if (lg.ritual && lg.ritual.beat !== 'ROLE_ACTIVE') {
                lgAdvanceRitualBeat(room);
              } else {
                lgForceDefaultForRoleTimeout(room);
                lgTransitionAfterRoleComplete(room);
              }
              broadcastRoomState(room);
            } else if (lg.stage === 'DAY_VOTE') {
              lg.dayVoteSummary = { outcome: 'spared' };
              lg.dayVoteResult = '⏭️ Tour écourté par l’animateur : personne n’est banni.';
              lg.stageEndsAt = null;
              lg.stage = 'DAY_VOTE_REVEAL';
              broadcastRoomState(room);
            } else if (lg.stage === 'DAY_VOTE_REVEAL') {
              lgBeginNight(room, true);
              broadcastRoomState(room);
            }
            break;
          }

          if (ps.game === 'qui_suis_je') {
            const qs = ps.quiSuisJe;
            if (qs.stage === 'PLAYING' && qs.turnOrder.length > 0) {
              const curIdx = qs.activePlayerId ? qs.turnOrder.indexOf(qs.activePlayerId) : -1;
              const nextIdx = curIdx >= 0 ? (curIdx + 1) % qs.turnOrder.length : 0;
              if (nextIdx === 0) qs.roundNumber += 1;
              qs.activePlayerId = qs.turnOrder[nextIdx] ?? null;
              const timerSec = qs.turnTimerSec ?? cfg.qsTurnTimerSec;
              qs.stageEndsAt = timerSec > 0 ? Date.now() + timerSec * 1000 : null;
              const nextPlayer = qs.players.find((p) => p.id === qs.activePlayerId);
              qs.lastEvent = nextPlayer
                ? `⏭️ L’animateur passe le tour à ${nextPlayer.name} !`
                : qs.lastEvent;
              broadcastRoomState(room);
            }
            break;
          }

          if (ps.game === 'imposteur' && room.impSecrets) {
            const imp = ps.imposteur;
            if (imp.stage === 'WORD_REVEAL') {
              const firstAlive = imp.turnOrder.find((id) =>
                imp.players.some((p) => p.id === id && p.alive)
              );
              room.impSecrets.clueTurnIdx = 0;
              imp.clueRoundNumber = 1;
              imp.activePlayerId = firstAlive ?? null;
              imp.stage = 'CLUE_ROUND';
              broadcastRoomState(room);
            } else if (imp.stage === 'CLUE_ROUND') {
              const aliveOrder = imp.turnOrder.filter((id) =>
                imp.players.some((p) => p.id === id && p.alive)
              );
              const activeId = imp.activePlayerId;
              const activePlayer = imp.players.find((p) => p.id === activeId);
              if (activePlayer) {
                imp.clues = [
                  ...imp.clues,
                  {
                    playerId: activePlayer.id,
                    playerName: activePlayer.name,
                    playerAvatar: activePlayer.avatar,
                    text: '⏭️ Tour passé',
                    round: imp.clueRoundNumber,
                  },
                ];
              }
              const curIdx = activeId ? aliveOrder.indexOf(activeId) : -1;
              const nextIdx = curIdx + 1;
              if (nextIdx >= aliveOrder.length) {
                room.impSecrets.votes = {};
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
              } else {
                room.impSecrets.clueTurnIdx = nextIdx;
                imp.activePlayerId = aliveOrder[nextIdx] ?? null;
              }
              broadcastRoomState(room);
            } else if (imp.stage === 'DISCUSSION_VOTE') {
              imp.voteSummary = { outcome: 'spared' };
              imp.voteResult = '⏭️ Vote clôturé par l’animateur : personne n’est éliminé.';
              imp.stageEndsAt = null;
              imp.stage = 'VOTE_REVEAL';
              broadcastRoomState(room);
            } else if (imp.stage === 'VOTE_REVEAL') {
              room.impSecrets.votes = {};
              imp.clueRoundNumber += 1;
              imp.voteRound = 1;
              imp.voteRunoffIds = null;
              imp.voteBreakdown = null;
              imp.voteSummary = null;
              imp.voteResult = null;
              imp.players.forEach((p) => {
                p.hasVoted = false;
              });
              const firstAlive = imp.turnOrder.find((id) =>
                imp.players.some((p) => p.id === id && p.alive)
              );
              room.impSecrets.clueTurnIdx = 0;
              imp.activePlayerId = firstAlive ?? null;
              imp.stage = 'CLUE_ROUND';
              broadcastRoomState(room);
            }
            break;
          }

          if (room.newGameSecrets) {
            const ng = room.newGameSecrets;
            if (ng.game === 'time_bomb') {
              const st = ng.data.publicState;
              let res: { changed: boolean; winnerScores?: Record<string, number> } = { changed: false };
              if (st.stage === 'ROLE_REVEAL' || st.stage === 'ROUND_END') {
                res = applyTimeBombAction(ng.data, null, true, { type: 'tb_deal_round' }, cfg);
              } else if (st.stage === 'DEAL_PEEK') {
                res = applyTimeBombAction(ng.data, null, true, { type: 'tb_start_cuts' }, cfg);
              } else if (st.stage === 'CUTTING') {
                const cut = pickTimeBombTimeoutCut(ng.data);
                if (cut) {
                  res = applyTimeBombAction(
                    ng.data,
                    null,
                    true,
                    { type: 'tb_cut_card', targetPlayerId: cut.targetPlayerId, cardIndex: cut.cardIndex },
                    cfg
                  );
                }
              }
              if (res.changed) {
                if (res.winnerScores) {
                  for (const [pid, sc] of Object.entries(res.winnerScores)) {
                    const sp = room.players.get(pid);
                    if (sp) sp.score = sc;
                  }
                }
                room.partyState = { game: 'time_bomb', timeBomb: ng.data.publicState };
                scheduleNewGameStageTimer(room);
                broadcastRoomState(room);
              }
            } else if (ng.game === 'gartic_phone') {
              const changed = applyGarticPhoneAction(ng.data, null, true, cfg, {
                type: 'gp_advance_stage',
              });
              if (changed) {
                room.partyState = { game: 'gartic_phone', garticPhone: ng.data.publicState };
                scheduleNewGameStageTimer(room);
                broadcastRoomState(room);
              }
            } else if (ng.game === 'fake_artist') {
              const st = ng.data.publicState;
              let res: { changed: boolean; winnerScores?: Record<string, number> } = { changed: false };
              if (st.stage === 'ROLE_REVEAL') {
                res = applyFakeArtistAction(ng.data, null, true, cfg, { type: 'fa_start_drawing' });
              } else if (st.stage === 'DRAWING') {
                res = applyFakeArtistAction(ng.data, null, true, cfg, {
                  type: 'fa_submit_stroke',
                  points: [],
                });
              } else if (st.stage === 'VOTING') {
                res = applyFakeArtistAction(ng.data, null, true, cfg, { type: 'fa_resolve_vote' });
              }
              if (res.changed) {
                if (res.winnerScores) {
                  for (const [pid, sc] of Object.entries(res.winnerScores)) {
                    const sp = room.players.get(pid);
                    if (sp) sp.score = sc;
                  }
                }
                room.partyState = { game: 'fake_artist', fakeArtist: ng.data.publicState };
                scheduleNewGameStageTimer(room);
                broadcastRoomState(room);
              }
            } else if (ng.game === 'jackbox') {
              const st = ng.data.publicState;
              const action: ClientMessage =
                st.stage === 'WRITING' ? { type: 'jb_start_voting' } : { type: 'jb_next_step' };
              const res = applyJackboxAction(ng.data, null, true, cfg, action);
              if (res.changed) {
                if (res.finalScores) {
                  for (const [pid, sc] of Object.entries(res.finalScores)) {
                    const sp = room.players.get(pid);
                    if (sp) sp.score = sc;
                  }
                }
                room.partyState = { game: 'jackbox', jackbox: ng.data.publicState };
                scheduleNewGameStageTimer(room);
                broadcastRoomState(room);
              }
            } else if (ng.game === 'blooket' && ng.data.publicState.stage === 'PLAYING') {
              const res = applyBlooketAction(ng.data, null, true, { type: 'bk_finish_game' });
              if (res.changed) {
                if (res.finalScores) {
                  for (const [pid, sc] of Object.entries(res.finalScores)) {
                    const sp = room.players.get(pid);
                    if (sp) sp.score = sc;
                  }
                }
                room.partyState = { game: 'blooket', blooket: ng.data.publicState };
                clearRoomTimer(room);
                broadcastRoomState(room);
              }
            }
          }
          break;
        }

        case 'send_reaction': {
          if (!meta.roomCode) return;
          const room = rooms.get(meta.roomCode);
          if (!room) return;

          let playerName = 'Animateur';
          let playerAvatar = '🎙️';
          let playerId = 'host';

          if (meta.role === 'player' && meta.playerId) {
            const player = room.players.get(meta.playerId);
            if (!player) return;
            playerName = player.name;
            playerAvatar = player.avatar;
            playerId = player.id;
          }

          const cleanText = String(msg.text || '').trim().slice(0, 40);
          if (!cleanText) return;

          broadcastRoomEvent(room, {
            type: 'reaction',
            reaction: {
              id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
              playerId,
              playerName,
              playerAvatar,
              text: cleanText,
              timestamp: Date.now(),
            },
          });
          break;
        }
      }
    });

    ws.on('close', () => {
      const meta = socketMeta.get(ws);
      if (!meta || !meta.roomCode) return;
      const room = rooms.get(meta.roomCode);
      if (!room) return;

      if (meta.role === 'host' && room.hostSocket === ws) {
        room.hostSocket = null;
      } else if (meta.role === 'tv') {
        room.tvSockets.delete(ws);
      } else if (meta.role === 'player' && meta.playerId) {
        const player = room.players.get(meta.playerId);
        if (player && player.socket === ws) {
          player.connected = false;
          player.socket = null;
          broadcastRoomState(room);
          maybeStartFromIntroIfAllReady(room);
        }
      }
    });
  });

  if (!IS_PROD) {
    const disableHmr =
      process.env.DISABLE_HMR === 'true' ||
      Boolean(process.env.CONTROL_PLANE_PORT) ||
      Boolean(process.env.DEFAULT_APP_PORT);
    if (disableHmr && !process.env.DISABLE_HMR) {
      process.env.DISABLE_HMR = 'true';
    }
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: {
        middlewareMode: true,
        hmr: disableHmr ? false : { server: httpServer },
        ws: disableHmr ? false : undefined,
        watch: disableHmr ? null : undefined,
      },
      appType: 'spa',
    });
    if (disableHmr) {
      app.get('/@vite/client', async (_req, res, next) => {
        try {
          const result = await vite.transformRequest('/@vite/client');
          if (!result) {
            return next();
          }
          const sanitizedCode = result.code.replace(
            /const transport = normalizeModuleRunnerTransport\(\(\(\) => \{\s*let wsTransport = createWebSocketModuleRunnerTransport\([\s\S]*?\n\}\)\(\)\);/,
            'const transport = normalizeModuleRunnerTransport({ connect() {}, disconnect() {}, send() {} });'
          );
          res
            .status(200)
            .set({
              'Content-Type': 'application/javascript; charset=utf-8',
              'Cache-Control': 'no-cache',
            });
          if (result.etag) {
            res.setHeader('ETag', result.etag);
          }
          return res.end(sanitizedCode);
        } catch (err) {
          return next(err);
        }
      });
    }
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  httpServer.listen(PORT, '0.0.0.0', () => {
    console.log(`ApéroQuiz server listening on http://0.0.0.0:${PORT}`);
  });
}

bootstrap().catch((err) => {
  console.error('Failed to start ApéroQuiz server:', err);
  process.exit(1);
});
