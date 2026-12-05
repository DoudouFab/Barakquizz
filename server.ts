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
} from './shared/questionEngine.ts';
import { buildSpecialRoundSchedule } from './shared/specialRounds.ts';
import {
  assignLoupGarouRoles,
  autoGroupMoutonAnswers,
  evaluateLoupGarouVictory,
  evaluateMoutonGroups,
  generateCodenamesBoard,
  LOUP_GAROU_ROLES_META,
  MOUTON_PROMPTS,
  shuffleQuiSuisJeDeck,
} from './shared/partyData.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const IS_PROD = process.env.NODE_ENV === 'production';

interface ServerLgSecrets {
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

interface ServerQsSecrets {
  assignments: Record<string, { character: string; category: string }>;
  foundWordsByPlayer: Record<string, string[]>;
  deck: Array<{ name: string; category: string }>;
}

interface ServerPlayer extends Player {
  token: string;
  socket: WebSocket | null;
  answerTimestamp: number | null;
  answerHistory: PlayerAnswerRecord[];
}

interface ServerRoom {
  roomCode: string;
  hostToken: string;
  hostSocket: WebSocket | null;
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
  phaseTimer: NodeJS.Timeout | null;
  lastActivityAt: number;
}

interface SocketMeta {
  roomCode: string | null;
  role: 'host' | 'player' | null;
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
    const lgPubPlayer = lg.players.find((p) => p.id === viewerPlayerId);
    return {
      lgSecretRole: myRole,
      lgWolfAllies,
      ...(lgWolfProposals ? { lgWolfProposals, lgWolfConsensus } : {}),
      lgPeekInfo: secrets.peekInfoByPlayer[viewerPlayerId] ?? null,
      lgLoverName,
      lgWitchVictimName,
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
    serverNow: Date.now(),
  };
}

function broadcastRoomState(room: ServerRoom) {
  room.lastActivityAt = Date.now();
  sendJson(room.hostSocket, {
    type: 'room_state',
    state: buildPublicState(room, null),
  });
  for (const player of room.players.values()) {
    sendJson(player.socket, {
      type: 'room_state',
      state: buildPublicState(room, player.id),
    });
  }
}

function broadcastRoomEvent(room: ServerRoom, message: ServerMessage) {
  sendJson(room.hostSocket, message);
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
    (p) => p.connected && !p.eliminated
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
    if (player.eliminated) continue;
    if (
      player.lastAnswerIndex !== null &&
      player.lastAnswerIndex >= 0 &&
      player.lastAnswerIndex < question.options.length
    ) {
      optionCounts[player.lastAnswerIndex] += 1;
    }
  }

  const activePlayers = Array.from(room.players.values()).filter(
    (p) => !p.eliminated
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
    const remainingSurvivors = Array.from(room.players.values()).filter(
      (p) => !p.eliminated
    ).length;
    const suddenDeathFinished =
      room.settings.suddenDeathEnabled &&
      room.players.size >= 2 &&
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
  const list = Array.from(room.players.values());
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
  for (const team of ['red', 'blue'] as const) {
    const members = list.filter((p) => p.partyTeam === team);
    if (members.length > 0 && !members.some((p) => p.partyRole === 'spymaster')) {
      members[0].partyRole = 'spymaster';
    }
  }
}

function startCodenamesBoard(room: ServerRoom) {
  ensureCodenamesTeamsBalanced(room, false);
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
      maxGuessesThisTurn: 0,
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
    },
  };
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
    'NIGHT_VOYANTE',
    'NIGHT_LOUPS',
    'NIGHT_SORCIERE',
  ];
  const startIdx = fromStage === 'ROLE_REVEAL' || fromStage === 'DAWN' || fromStage === 'DAY_VOTE' || fromStage === 'DAY_VOTE_REVEAL' || fromStage === 'HUNTER_SHOT'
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
  const events: string[] = [];
  const deadThisStep: string[] = [];

  const markDead = (pid: string, cause: string) => {
    const target = lg.players.find((p) => p.id === pid);
    if (!target || !target.alive) return;
    const roleId = secrets.roles[pid];
    target.alive = false;
    target.deathCause = cause;
    target.revealedRole = roleId;
    const sp = room.players.get(pid);
    if (sp) sp.lgAlive = false;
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

  const deadHunterId = deadThisStep.find(
    (pid) => secrets.roles[pid] === 'chasseur'
  );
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

function lgAdvanceToStageOrDawn(
  room: ServerRoom,
  fromStage: LoupGarouStage
) {
  if (!room.partyState || room.partyState.game !== 'loup_garou') return;
  const lg = room.partyState.loupGarou;
  const next = lgFindNextStage(room, fromStage);
  if (next === 'RESOLVE_DAWN') {
    lgResolveNightToDawn(room);
  } else {
    lg.players.forEach((p) => {
      p.nightActionDone = false;
    });
    lg.stage = next;
  }
}

function lgMaybeAdvanceNight(room: ServerRoom) {
  if (!room.partyState || room.partyState.game !== 'loup_garou' || !room.lgSecrets) return;
  const lg = room.partyState.loupGarou;
  const secrets = room.lgSecrets;
  const allAliveValidated = lg.players.every((p) => !p.alive || p.nightActionDone);
  if (!allAliveValidated) return;

  if (lg.stage === 'NIGHT_CUPIDON') {
    if (!secrets.lovers) return;
    lgAdvanceToStageOrDawn(room, 'NIGHT_CUPIDON');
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
    lgResolveNightToDawn(room);
  }
}

function lgBeginNight(room: ServerRoom, incrementNight: boolean) {
  if (!room.partyState || room.partyState.game !== 'loup_garou' || !room.lgSecrets) return;
  const lg = room.partyState.loupGarou;
  const secrets = room.lgSecrets;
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

  const next = lgFindNextStage(room, 'ROLE_REVEAL');
  if (next === 'RESOLVE_DAWN') {
    lg.dawnEvents = ['🌅 Une nuit étrangement calme s’achève sur Barakiville.'];
    lg.stage = 'DAWN';
  } else {
    lg.stage = next;
  }
}

function lgResolveNightToDawn(room: ServerRoom) {
  if (!room.partyState || room.partyState.game !== 'loup_garou' || !room.lgSecrets) return;
  const lg = room.partyState.loupGarou;
  const secrets = room.lgSecrets;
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

  const res = lgApplyKillsAndCheckEnd(room, kills, 'DAWN');
  lg.dawnEvents =
    res.events.length > 0
      ? res.events
      : ['🌅 Miraculeusement, personne n’a péri cette nuit !'];

  if (!res.triggeredHunter && !res.ended) {
    lg.stage = 'DAWN';
  }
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
  const wss = new WebSocketServer({ server: httpServer, path: '/ws' });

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
          const initialGame: PartyGameId =
            msg.game === 'mouton' ||
            msg.game === 'codenames' ||
            msg.game === 'loup_garou' ||
            msg.game === 'qui_suis_je'
              ? msg.game
              : 'quiz';
          const room: ServerRoom = {
            roomCode,
            hostToken,
            hostSocket: ws,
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
            phaseTimer: null,
            lastActivityAt: Date.now(),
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
          if (room.phase !== 'LOBBY' && room.phase !== 'PODIUM' && room.phase !== 'PARTY_ACTIVE') {
            return;
          }
          clearRoomTimer(room);
          room.activeGame = msg.game;
          room.phase = 'LOBBY';
          room.partyState = null;
          room.currentQuestionIndex = -1;
          room.gameQuestions = [];
          room.revealStats = null;
          room.phaseEndsAt = null;
          room.lgSecrets = null;
          room.qsSecrets = null;
          room.moutonAnswers.clear();
          room.moutonBlackSheepId = null;
          for (const p of room.players.values()) {
            p.score = 0;
            p.ready = false;
            p.lgAlive = true;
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
            eliminated: room.phase !== 'LOBBY' && room.settings.suddenDeathEnabled,
            eliminatedAtQuestion:
              room.phase !== 'LOBBY' && room.settings.suddenDeathEnabled
                ? Math.max(0, room.currentQuestionIndex)
                : null,
            passedSubsidiary: false,
            joker5050Remaining: room.settings.jokersEnabled ? 1 : 0,
            jokerShieldRemaining: room.settings.jokersEnabled ? 1 : 0,
            activeShieldCurrent: false,
            eliminatedOptionsCurrent: [],
            connected: true,
            socket: ws,
            answerTimestamp: null,
            answerHistory: [],
          };

          room.players.set(playerId, player);
          if (room.settings.teamMode) {
            assignPlayerToLightestTeam(room, player);
          }
          if (room.activeGame === 'codenames') {
            ensureCodenamesTeamsBalanced(room, false);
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
          if (!player) return;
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
          if (!player || player.eliminated) return;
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
          if (!player || player.eliminated || player.answeredCurrent) return;

          player.answeredCurrent = true;
          player.passedSubsidiary = true;
          player.lastAnswerIndex = null;
          player.answerTimestamp = Date.now();

          broadcastRoomState(room);

          const connectedActive = Array.from(room.players.values()).filter(
            (p) => p.connected && !p.eliminated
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
          if (!player || player.eliminated || player.answeredCurrent) return;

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

          if (room.activeGame === 'mouton') {
            clearRoomTimer(room);
            const totalRounds = Math.max(3, Math.min(15, msg.options?.rounds ?? 8));
            const order = shuffleNumbers(MOUTON_PROMPTS.length);
            room.moutonPromptOrder = order;
            room.moutonAnswers.clear();
            room.moutonBlackSheepId = null;
            for (const p of room.players.values()) {
              p.score = 0;
              p.ready = false;
            }
            const firstPrompt = MOUTON_PROMPTS[order[0] ?? 0];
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
                stageEndsAt: null,
                targetScore: 5,
              },
            };
            broadcastRoomState(room);
            break;
          }

          if (room.activeGame === 'codenames') {
            clearRoomTimer(room);
            startCodenamesBoard(room);
            break;
          }

          if (room.activeGame === 'loup_garou') {
            if (room.players.size < 2) {
              sendJson(ws, {
                type: 'error',
                message: 'Il faut au moins 2 joueurs (idéalement 4+) pour Loup-Garou !',
              });
              return;
            }
            clearRoomTimer(room);
            const enabledRoles = msg.options?.lgRoles ?? {
              voyante: true,
              sorciere: true,
              chasseur: true,
              cupidon: true,
            };
            const playerIds = Array.from(room.players.keys());
            const roles = assignLoupGarouRoles(playerIds, enabledRoles);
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
                players: Array.from(room.players.values()).map((p) => ({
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
              },
            };
            broadcastRoomState(room);
            break;
          }

          if (room.activeGame === 'qui_suis_je') {
            if (room.players.size < 2) {
              sendJson(ws, {
                type: 'error',
                message: 'Il faut au moins 2 joueurs pour lancer Qui Suis-Je !',
              });
              return;
            }
            clearRoomTimer(room);
            const targetScore = Math.max(3, Math.min(15, Math.round(msg.options?.qsTargetScore ?? 5)));
            const deck = shuffleQuiSuisJeDeck();
            const assignments: Record<string, { character: string; category: string }> = {};
            const foundWordsByPlayer: Record<string, string[]> = {};
            const playerList = Array.from(room.players.values());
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

          if (room.settings.readyMode !== 'off') {
            const connectedPlayers = Array.from(room.players.values()).filter(
              (p) => p.connected
            );
            if (
              connectedPlayers.length === 0 ||
              !connectedPlayers.every((p) => p.ready)
            ) {
              sendJson(ws, {
                type: 'error',
                message:
                  'Tous les joueurs autour de la table doivent appuyer sur « Prêt » avant de lancer !',
              });
              return;
            }
          }

          const picked = selectQuestionsForGame(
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

          const schedule = buildSpecialRoundSchedule(picked.length, room.settings);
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
          if (!player || player.eliminated || player.answeredCurrent || !question) return;
          if (msg.answerIndex < 0 || msg.answerIndex >= question.options.length) return;
          if (player.eliminatedOptionsCurrent.includes(msg.answerIndex)) return;

          player.answeredCurrent = true;
          player.passedSubsidiary = false;
          player.lastAnswerIndex = msg.answerIndex;
          player.answerTimestamp = Date.now();

          broadcastRoomState(room);

          // Once everyone active & connected has answered, immediately reveal!
          const connectedActive = Array.from(room.players.values()).filter(
            (p) => p.connected && !p.eliminated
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
          }

          broadcastRoomState(room);
          break;
        }

        // --- MOUTON MOUTON HANDLERS ---
        case 'mouton_submit': {
          if (meta.role !== 'player' || !meta.roomCode || !meta.playerId) return;
          const room = rooms.get(meta.roomCode);
          if (!room || room.phase !== 'PARTY_ACTIVE' || room.partyState?.game !== 'mouton') return;
          const m = room.partyState.mouton;
          if (m.stage !== 'WRITING') return;
          const clean = String(msg.answer || '').trim().slice(0, 80);
          if (!clean) return;
          room.moutonAnswers.set(meta.playerId, clean);
          if (!m.submittedPlayerIds.includes(meta.playerId)) {
            m.submittedPlayerIds.push(meta.playerId);
          }
          const connectedIds = Array.from(room.players.values())
            .filter((p) => p.connected)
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
          const { evaluatedGroups, roundWinnersIds, blackSheepPlayerId } =
            evaluateMoutonGroups(m.groups);
          m.groups = evaluatedGroups;
          m.roundWinnersIds = roundWinnersIds;
          if (blackSheepPlayerId) {
            room.moutonBlackSheepId = blackSheepPlayerId;
          }
          m.blackSheepPlayerId = room.moutonBlackSheepId;
          for (const pid of roundWinnersIds) {
            const p = room.players.get(pid);
            if (p) p.score += 1;
          }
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

          const reachedTarget = Array.from(room.players.values()).some(
            (p) => p.score >= m.targetScore && p.id !== room.moutonBlackSheepId
          );
          if (reachedTarget || m.roundIndex + 1 >= m.totalRounds) {
            const eligible = Array.from(room.players.values()).filter(
              (p) => p.id !== room.moutonBlackSheepId
            );
            const pool = eligible.length > 0 ? eligible : Array.from(room.players.values());
            const topScore = Math.max(0, ...pool.map((p) => p.score));
            m.winnerIds = pool
              .filter((p) => p.score === topScore)
              .map((p) => p.id);
            m.stage = 'PODIUM';
            broadcastRoomState(room);
            break;
          }

          m.roundIndex += 1;
          const nextIdx =
            room.moutonPromptOrder[m.roundIndex % room.moutonPromptOrder.length] ?? 0;
          const nextPrompt = MOUTON_PROMPTS[nextIdx];
          m.prompt = nextPrompt.prompt;
          m.promptTheme = nextPrompt.theme;
          m.submittedPlayerIds = [];
          m.groups = [];
          m.roundWinnersIds = [];
          m.stage = 'WRITING';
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
            if (!p || p.partyTeam !== cn.turnTeam || p.partyRole !== 'spymaster') return;
          } else if (meta.role !== 'host') {
            return;
          }
          const word = String(msg.word || '').trim().toUpperCase().slice(0, 30);
          if (!word) return;
          const count = Math.max(0, Math.min(9, Math.round(Number(msg.count) || 0)));
          cn.clueWord = word;
          cn.clueCount = count;
          cn.guessesUsedThisTurn = 0;
          cn.maxGuessesThisTurn = count === 0 ? 9 : count + 1;
          cn.stage = 'GUESS';
          cn.logs = [
            {
              team: cn.turnTeam,
              type: 'clue' as const,
              text: `${cn.turnTeam === 'red' ? '🔴' : '🔵'} Indice : ${word} (${count})`,
            },
            ...cn.logs,
          ].slice(0, 20);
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
            if (!p || p.partyTeam !== cn.turnTeam) return;
            const teamAgents = Array.from(room.players.values()).filter(
              (x) => x.partyTeam === cn.turnTeam && x.partyRole !== 'spymaster'
            );
            if (p.partyRole === 'spymaster' && teamAgents.length > 0) return;
          } else if (meta.role !== 'host') {
            return;
          }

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
            cn.winnerTeam = cn.turnTeam === 'red' ? 'blue' : 'red';
            cn.winReason = `L’équipe ${cn.turnTeam === 'red' ? 'Rouge' : 'Bleue'} a retourné l’Assassin (${card.word}) !`;
            cn.fullColorsOnPodium = [...room.codenamesColors];
            cn.stage = 'PODIUM';
            broadcastRoomState(room);
            break;
          }

          if (cn.redRemaining === 0 || cn.blueRemaining === 0) {
            cn.winnerTeam = cn.redRemaining === 0 ? 'red' : 'blue';
            cn.winReason = `Tous les agents ${cn.winnerTeam === 'red' ? 'Rouges' : 'Bleus'} ont été retrouvés !`;
            cn.fullColorsOnPodium = [...room.codenamesColors];
            cn.stage = 'PODIUM';
            broadcastRoomState(room);
            break;
          }

          if (secretColor === cn.turnTeam) {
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
          broadcastRoomState(room);
          break;
        }

        case 'codenames_end_turn': {
          if (!meta.roomCode) return;
          const room = rooms.get(meta.roomCode);
          if (!room || room.partyState?.game !== 'codenames') return;
          const cn = room.partyState.codenames;
          if (cn.stage !== 'GUESS') return;
          if (meta.role === 'player' && meta.playerId) {
            const p = room.players.get(meta.playerId);
            if (!p || p.partyTeam !== cn.turnTeam) return;
          } else if (meta.role !== 'host') {
            return;
          }
          cn.logs = [
            {
              team: cn.turnTeam,
              type: 'pass' as const,
              text: `${cn.turnTeam === 'red' ? '🔴 Rouge' : '🔵 Bleu'} termine son tour.`,
            },
            ...cn.logs,
          ].slice(0, 20);
          cn.turnTeam = cn.turnTeam === 'red' ? 'blue' : 'red';
          cn.clueWord = null;
          cn.clueCount = null;
          cn.stage = 'CLUE';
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

        case 'lg_night_action': {
          if (meta.role !== 'player' || !meta.roomCode || !meta.playerId) return;
          const room = rooms.get(meta.roomCode);
          if (!room || room.partyState?.game !== 'loup_garou' || !room.lgSecrets) return;
          const lg = room.partyState.loupGarou;
          const secrets = room.lgSecrets;
          const actor = lg.players.find((p) => p.id === meta.playerId);
          if (!actor || !actor.alive) return;
          const myRole = secrets.roles[meta.playerId];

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

          if (lg.stage === 'NIGHT_VOYANTE') {
            if (myRole === 'voyante') {
              const target = lg.players.find((p) => p.id === msg.targetId && p.alive);
              if (!target || target.id === actor.id) return;
              const roleMeta = LOUP_GAROU_ROLES_META[secrets.roles[target.id]];
              secrets.peekInfoByPlayer[actor.id] =
                `🔮 ${target.name} est ${roleMeta.emoji} ${roleMeta.name}`;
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

          if (lg.stage === 'NIGHT_LOUPS') {
            if (myRole === 'loup') {
              const target = lg.players.find((p) => p.id === msg.targetId && p.alive);
              if (!target) return;
              secrets.wolfVotes[actor.id] = target.id;
              secrets.wolfProposals[actor.id] = { targetId: target.id, signal: 'target' };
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
          break;
        }

        case 'lg_witch_action': {
          if (meta.role !== 'player' || !meta.roomCode || !meta.playerId) return;
          const room = rooms.get(meta.roomCode);
          if (!room || room.partyState?.game !== 'loup_garou' || !room.lgSecrets) return;
          const lg = room.partyState.loupGarou;
          const secrets = room.lgSecrets;
          if (lg.stage !== 'NIGHT_SORCIERE' || secrets.roles[meta.playerId] !== 'sorciere') return;
          const actor = lg.players.find((p) => p.id === meta.playerId);
          if (!actor || !actor.alive) return;

          if (msg.action === 'save' && secrets.witchHealAvailable && secrets.pendingVictimId) {
            secrets.witchSaved = true;
            secrets.witchHealAvailable = false;
            lg.witchHealAvailable = false;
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
          const secrets = room.lgSecrets;
          if (
            lg.stage !== 'NIGHT_CUPIDON' &&
            lg.stage !== 'NIGHT_VOYANTE' &&
            lg.stage !== 'NIGHT_LOUPS' &&
            lg.stage !== 'NIGHT_SORCIERE'
          ) {
            return;
          }
          if (lg.stage === 'NIGHT_CUPIDON' && !secrets.lovers) {
            const alive = lg.players.filter((p) => p.alive);
            if (alive.length >= 2) {
              secrets.lovers = [alive[0].id, alive[1].id];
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
            lgResolveNightToDawn(room);
          } else {
            lgAdvanceToStageOrDawn(room, lg.stage);
          }
          broadcastRoomState(room);
          break;
        }

        case 'lg_wolf_propose': {
          if (meta.role !== 'player' || !meta.roomCode || !meta.playerId) return;
          const room = rooms.get(meta.roomCode);
          if (!room || room.partyState?.game !== 'loup_garou' || !room.lgSecrets) return;
          const lg = room.partyState.loupGarou;
          const secrets = room.lgSecrets;
          if (lg.stage !== 'NIGHT_LOUPS') return;
          const actor = lg.players.find((p) => p.id === meta.playerId);
          if (!actor || !actor.alive || secrets.roles[actor.id] !== 'loup' || actor.nightActionDone) {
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
          secrets.wolfProposals[actor.id] = {
            targetId: msg.targetId,
            signal,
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
          room.lgSecrets.dayVotes = {};
          lg.players.forEach((p) => {
            p.hasVotedDay = false;
            p.dayVoteTargetId = null;
          });
          lg.dayVoteResult = null;
          lg.dayVoteRound = 1;
          lg.dayVoteRunoffIds = null;
          lg.dayVoteBreakdown = null;
          lg.dayVoteSummary = null;
          lg.stage = 'DAY_VOTE';
          broadcastRoomState(room);
          break;
        }

        case 'lg_day_vote': {
          if (meta.role !== 'player' || !meta.roomCode || !meta.playerId) return;
          const room = rooms.get(meta.roomCode);
          if (!room || room.partyState?.game !== 'loup_garou' || !room.lgSecrets) return;
          const lg = room.partyState.loupGarou;
          if (lg.stage !== 'DAY_VOTE') return;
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
          actor.dayVoteTargetId = null; // Mask public vote until DAY_VOTE_REVEAL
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
            const tiedIds = sorted.filter(([, c]) => c === topCount).map(([id]) => id);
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
          if (!room || room.partyState?.game !== 'qui_suis_je') return;
          const qs = room.partyState.quiSuisJe;
          if (qs.stage !== 'PLAYING' || qs.turnOrder.length === 0) return;
          if (meta.role === 'player') {
            if (!meta.playerId || meta.playerId !== qs.activePlayerId) return;
          } else if (meta.role !== 'host') {
            return;
          }
          const curIdx = qs.activePlayerId ? qs.turnOrder.indexOf(qs.activePlayerId) : -1;
          const nextIdx = curIdx >= 0 ? (curIdx + 1) % qs.turnOrder.length : 0;
          if (nextIdx === 0) {
            qs.roundNumber += 1;
          }
          qs.activePlayerId = qs.turnOrder[nextIdx] ?? null;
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
          qs.activePlayerId = msg.playerId;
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
              const nextIdx = curIdx >= 0 ? (curIdx + 1) % qs.turnOrder.length : 0;
              if (nextIdx === 0) qs.roundNumber += 1;
              qs.activePlayerId = qs.turnOrder[nextIdx] ?? null;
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
          qs.stage = 'PODIUM';
          qs.lastEvent = `🎭 Révélation générale des personnages sur le front !`;
          broadcastRoomState(room);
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
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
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
