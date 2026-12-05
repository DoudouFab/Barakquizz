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
  type DifficultyFilter,
  type GamePhase,
  type Player,
  type PlayerAnswerRecord,
  type PodiumQuestionRecap,
  type PublicQuestion,
  type Question,
  type ReactionEvent,
  type ReadyMode,
  type RevealStats,
  type RoomPublicState,
  type RoomSettings,
  type ScoringMode,
  type SpecialRoundType,
  type TeamId,
} from '../../shared/types';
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

interface FirestorePlayerRecord extends Player {
  uid: string;
  roomCode: string;
  roomHostUid: string;
  answerAtMs: number | null;
  joker5050RequestedQuestion: number | null;
  jokerShieldRequestedQuestion: number | null;
  answerHistory?: PlayerAnswerRecord[];
  createdAt?: unknown;
  updatedAt?: unknown;
}

interface FirestoreRoomDoc {
  roomCode: string;
  hostUid: string;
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

function buildPublicStandings(
  players: FirestorePlayerRecord[],
  settings: RoomSettings,
  phase: GamePhase
): Player[] {
  const hideOtherScores = !settings.showIntermediateLeaderboard && phase !== 'PODIUM';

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
  playersForViewer: Player[]
): RoomPublicState {
  return {
    roomCode: room.roomCode,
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
            };
            gameQuestionsRef.current = secret.gameQuestions ?? [];
            specialScheduleRef.current = secret.specialSchedule ?? [];
            subsidiaryIndicesRef.current = new Set(secret.subsidiaryIndices ?? []);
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
                  data.phase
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

          // 1. Auto-assign team in lobby if teamMode is on and player has no valid teamId
          if (room.phase === 'LOBBY' && room.settings.teamMode) {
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

          // 5. Update local HostView immediately + sync public standings if changed
          const hostViewPlayers = buildPublicStandingsForHostView(
            list,
            room.settings,
            room.phase
          );
          setRoomState(toRoomPublicState(room, hostViewPlayers));

          const publicStandings = buildPublicStandings(list, room.settings, room.phase);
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
  }, [authReady, firebaseUser, role, activeRoomCode, clearHostTimer, updateRoomFields]);

  // Player listeners: room + own player doc
  useEffect(() => {
    if (!authReady || !firebaseUser || role !== 'player' || !activeRoomCode) return;

    const unsubs: Unsubscribe[] = [];
    const uid = firebaseUser.uid;

    const rebuildPlayerViewState = (room: FirestoreRoomDoc | null, me: FirestorePlayerRecord | null) => {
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
      setRoomState(toRoomPublicState(room, mergedStandings));
      setServerOffsetMs((room.hostNow || Date.now()) - Date.now());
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
      unsubs.forEach((u) => u());
    };
  }, [authReady, firebaseUser, role, activeRoomCode]);

  const createRoom = useCallback(async () => {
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

    const initialSettings = defaultSettings();
    const roomPayload = {
      roomCode: code,
      hostUid: user.uid,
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
    saveFsSession({ role: 'host', roomCode: code });
    setRole('host');
    setPlayerId(null);
    setActiveRoomCode(code);
  }, [ensureSignedIn]);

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

  const sendMessage = useCallback(
    async (msg: ClientMessage) => {
      const code = activeRoomCode;
      const room = roomDocRef.current;
      const user = auth.currentUser;
      if (!code || !room || !user) return;

      if (role === 'host') {
        switch (msg.type) {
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
            const standings = buildPublicStandings(hostPlayersRef.current, nextSettings, room.phase);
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
                updatedAt: serverTimestamp(),
              });
            }

            const standings = buildPublicStandings(resetPlayers, room.settings, 'LOBBY');
            lastStandingsJsonRef.current = JSON.stringify(standings);
            batch.update(doc(db, 'rooms', code), {
              phase: 'LOBBY',
              currentQuestionIndex: -1,
              totalQuestions: 0,
              specialRound: 'normal',
              isDoublePoints: false,
              isSubsidiary: false,
              currentQuestion: null,
              questionStartedAt: null,
              questionDurationMs: room.settings.timePerQuestion > 0 ? room.settings.timePerQuestion * 1000 : 0,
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
      startQuestionIntro,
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
  phase: GamePhase
): Player[] {
  const hideOtherScores = !settings.showIntermediateLeaderboard && phase !== 'PODIUM';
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
