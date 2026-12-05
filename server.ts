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
  type DifficultyFilter,
  type GamePhase,
  type Player,
  type PlayerAnswerRecord,
  type PodiumQuestionRecap,
  type Question,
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

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const IS_PROD = process.env.NODE_ENV === 'production';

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
          const room: ServerRoom = {
            roomCode,
            hostToken,
            hostSocket: ws,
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
          }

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
