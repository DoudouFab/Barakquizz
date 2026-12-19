import { useEffect, useRef, useState } from 'react';
import confetti from 'canvas-confetti';
import {
  Crown,
  Flame,
  Lock,
  Maximize2,
  Minimize2,
  Tv,
  Users,
  Volume2,
  VolumeX,
  X,
  Zap,
} from 'lucide-react';
import { PARTY_GAMES_META } from '../../shared/partyData';
import {
  CATEGORIES_META,
  TEAMS_META,
  type DifficultyLevel,
  type Player,
  type ReactionEvent,
  type RoomPublicState,
} from '../../shared/types';
import { getGameTheme } from '../lib/gameThemes';
import { soundEngine } from '../lib/sound';
import { ANSWER_THEMES, OptionShape } from './AnswerPads';
import { PartyHostStage } from './PartyHostStage';
import { PlayerAvatar } from './PlayerAvatar';
import { PodiumReviewSection } from './PodiumReviewSection';
import { QrJoinCard } from './QrJoinCard';
import { FloatingReactions } from './Reactions';

const DIFFICULTY_LABELS: Record<DifficultyLevel, string> = {
  facile: 'Facile',
  moyen: 'Moyen',
  difficile: 'Difficile',
};

function computeTeamStandings(roomState: RoomPublicState) {
  const activeTeams = TEAMS_META.slice(0, roomState.settings.teamCount ?? 2);
  return activeTeams
    .map((team) => {
      const members = roomState.players.filter((p) => p.teamId === team.id);
      const totalScore = members.reduce((sum, p) => sum + p.score, 0);
      return {
        team,
        members,
        totalScore,
      };
    })
    .sort((a, b) => b.totalScore - a.totalScore);
}

function getTeamMeta(player: Player) {
  if (!player.teamId) return null;
  return TEAMS_META.find((t) => t.id === player.teamId) ?? null;
}

interface TvDisplayViewProps {
  roomState: RoomPublicState;
  serverOffsetMs: number;
  reactions: ReactionEvent[];
  muted: boolean;
  cloudMode?: boolean;
  onToggleMute: () => void;
  onLeave: () => void;
}

export function TvDisplayView({
  roomState,
  serverOffsetMs,
  reactions,
  muted,
  cloudMode = false,
  onToggleMute,
  onLeave,
}: TvDisplayViewProps) {
  const [remainingSec, setRemainingSec] = useState(roomState.settings.timePerQuestion);
  const [progressPct, setProgressPct] = useState(100);
  const [revealSecLeft, setRevealSecLeft] = useState(roomState.settings.revealDurationSec);
  const [revealPct, setRevealPct] = useState(100);
  const [introSecLeft, setIntroSecLeft] = useState(7);
  const [isFullscreen, setIsFullscreen] = useState(false);

  const lastTickSecRef = useRef<number | null>(null);
  const lastPhaseRef = useRef<string>(roomState.phase);
  const loserSoundTimerRef = useRef<number | null>(null);

  useEffect(() => {
    const onFsChange = () => {
      setIsFullscreen(Boolean(document.fullscreenElement));
    };
    document.addEventListener('fullscreenchange', onFsChange);
    return () => document.removeEventListener('fullscreenchange', onFsChange);
  }, []);

  const toggleBrowserFullscreen = () => {
    soundEngine.unlock();
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen?.().catch(() => {});
    } else {
      document.exitFullscreen?.().catch(() => {});
    }
  };

  useEffect(() => {
    return () => {
      if (loserSoundTimerRef.current !== null) {
        clearTimeout(loserSoundTimerRef.current);
      }
    };
  }, []);

  useEffect(() => {
    if (lastPhaseRef.current !== roomState.phase) {
      lastPhaseRef.current = roomState.phase;
      if (loserSoundTimerRef.current !== null) {
        clearTimeout(loserSoundTimerRef.current);
        loserSoundTimerRef.current = null;
      }

      if (roomState.phase === 'QUESTION_INTRO') {
        soundEngine.playQuestionStart();
      } else if (roomState.phase === 'QUESTION_REVEAL') {
        soundEngine.playCorrect();
      } else if (roomState.phase === 'PODIUM') {
        soundEngine.playWinner();
        try {
          confetti({
            particleCount: 140,
            spread: 95,
            origin: { y: 0.6 },
            colors: getGameTheme(roomState.activeGame).confettiColors,
          });
        } catch {
          // Ignore canvas/confetti failures
        }
        if (roomState.players.length >= 2) {
          loserSoundTimerRef.current = window.setTimeout(() => {
            soundEngine.playLoser();
            loserSoundTimerRef.current = null;
          }, 1850);
        }
      }
    }
  }, [roomState.phase, roomState.players.length]);

  useEffect(() => {
    if (roomState.phase !== 'QUESTION_ACTIVE' || !roomState.questionStartedAt) {
      lastTickSecRef.current = null;
      return;
    }

    if (roomState.questionDurationMs <= 0) {
      lastTickSecRef.current = null;
      setRemainingSec(0);
      setProgressPct(100);
      return;
    }

    const updateTimer = () => {
      const nowServer = Date.now() + serverOffsetMs;
      const elapsed = nowServer - (roomState.questionStartedAt ?? nowServer);
      const remainingMs = roomState.phaseEndsAt
        ? Math.max(0, roomState.phaseEndsAt - nowServer)
        : Math.max(0, roomState.questionDurationMs - elapsed);
      const sec = Math.ceil(remainingMs / 1000);
      const pct = Math.max(
        0,
        Math.min(100, (remainingMs / roomState.questionDurationMs) * 100)
      );

      setRemainingSec(sec);
      setProgressPct(pct);

      if (sec > 0 && sec <= 5 && lastTickSecRef.current !== sec) {
        lastTickSecRef.current = sec;
        soundEngine.playTick(sec <= 3);
      }
    };

    updateTimer();
    const id = window.setInterval(updateTimer, 80);
    return () => clearInterval(id);
  }, [
    roomState.phase,
    roomState.questionStartedAt,
    roomState.questionDurationMs,
    roomState.phaseEndsAt,
    serverOffsetMs,
  ]);

  useEffect(() => {
    if (
      roomState.phase !== 'QUESTION_REVEAL' ||
      !roomState.settings.autoAdvance ||
      roomState.autoAdvancePaused ||
      !roomState.phaseEndsAt
    ) {
      setRevealPct(100);
      setRevealSecLeft(roomState.settings.revealDurationSec);
      return;
    }

    const totalMs = Math.max(1000, roomState.settings.revealDurationSec * 1000);
    const updateRevealTimer = () => {
      const nowServer = Date.now() + serverOffsetMs;
      const remainingMs = Math.max(0, (roomState.phaseEndsAt ?? nowServer) - nowServer);
      setRevealSecLeft(Math.ceil(remainingMs / 1000));
      setRevealPct(Math.max(0, Math.min(100, (remainingMs / totalMs) * 100)));
    };

    updateRevealTimer();
    const id = window.setInterval(updateRevealTimer, 80);
    return () => clearInterval(id);
  }, [
    roomState.phase,
    roomState.phaseEndsAt,
    roomState.settings.autoAdvance,
    roomState.settings.revealDurationSec,
    roomState.autoAdvancePaused,
    serverOffsetMs,
  ]);

  useEffect(() => {
    if (roomState.phase !== 'QUESTION_INTRO' || !roomState.phaseEndsAt) {
      return;
    }
    const updateIntro = () => {
      const nowServer = Date.now() + serverOffsetMs;
      const remainingMs = Math.max(0, (roomState.phaseEndsAt ?? nowServer) - nowServer);
      setIntroSecLeft(Math.ceil(remainingMs / 1000));
    };
    updateIntro();
    const id = window.setInterval(updateIntro, 100);
    return () => clearInterval(id);
  }, [roomState.phase, roomState.phaseEndsAt, serverOffsetMs]);

  const activeGame = roomState.activeGame ?? 'quiz';
  const activeGameMeta =
    PARTY_GAMES_META.find((g) => g.id === activeGame) ?? PARTY_GAMES_META[0];
  const activeTheme = getGameTheme(activeGame);
  const connectedPlayers = roomState.players.filter((p) => p.connected);
  const activeSurvivors = roomState.players.filter((p) => !p.eliminated);
  const connectedActivePlayers = connectedPlayers.filter((p) => !p.eliminated);
  const answeredCount = connectedActivePlayers.filter((p) => p.answeredCurrent).length;
  const readyActiveCount = connectedActivePlayers.filter((p) => p.ready).length;
  const betLockedCount = connectedActivePlayers.filter((p) => p.betLocked).length;
  const activeCatMeta = CATEGORIES_META.find(
    (c) => c.id === roomState.currentQuestion?.category
  );
  const teamStandings = computeTeamStandings(roomState);

  return (
    <div
      className={`fixed inset-0 z-40 ${activeTheme.pageBgClass} text-slate-100 flex flex-col overflow-y-auto transition-colors duration-300`}
      style={activeTheme.backdropStyle}
    >
      <FloatingReactions reactions={reactions} />

      <header
        className={`w-full border-b ${activeTheme.headerBorderClass} ${activeTheme.headerBgClass} backdrop-blur-md sticky top-0 z-30 shrink-0 transition-colors`}
      >
        <div className="w-full max-w-7xl mx-auto px-4 sm:px-10 py-2.5 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2 sm:gap-2.5 min-w-0">
            <img
              src="./src/assets/images/oufti_barakquiz_icon_1796339376591.jpg"
              alt="Oufti BarakQuiz"
              referrerPolicy="no-referrer"
              className="w-7 h-7 sm:w-8 sm:h-8 rounded-lg object-cover border border-slate-700/80 shrink-0"
            />
            <span className="font-display text-sm sm:text-base font-extrabold text-white truncate">
              Oufti BarakQuiz
            </span>
            <span className="text-slate-600 shrink-0" aria-hidden="true">
              ·
            </span>
            <span className={`font-mono text-xs sm:text-sm font-bold ${activeTheme.accentTextClass} tabular-nums whitespace-nowrap shrink-0`}>
              Table {roomState.roomCode}
            </span>
            <span className={`hidden sm:inline-flex items-center gap-1.5 text-xs font-bold ${activeTheme.accentMutedTextClass} whitespace-nowrap`}>
              <Tv className="w-3.5 h-3.5" />
              <span>Écran TV · {activeTheme.glyph} {activeGameMeta.shortTitle}</span>
            </span>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => {
                soundEngine.unlock();
                onToggleMute();
              }}
              className="h-9 sm:h-10 px-2.5 sm:px-3 rounded-xl bg-slate-900/90 hover:bg-slate-800 border border-slate-700/80 text-xs font-semibold text-slate-200 inline-flex items-center gap-1.5 cursor-pointer"
              aria-label={muted ? 'Activer le son' : 'Couper le son'}
              title={muted ? 'Activer le son' : 'Couper le son'}
            >
              {muted ? (
                <VolumeX className="w-4 h-4 text-slate-400" />
              ) : (
                <Volume2 className={`w-4 h-4 ${activeTheme.accentTextClass}`} />
              )}
              <span className="hidden sm:inline">{muted ? 'Son coupé' : 'Son TV actif'}</span>
            </button>

          <button
            type="button"
            onClick={toggleBrowserFullscreen}
            className="h-9 sm:h-10 px-2.5 sm:px-3 rounded-xl bg-slate-900/90 hover:bg-slate-800 border border-slate-700/80 text-xs font-semibold text-slate-200 inline-flex items-center gap-1.5 cursor-pointer"
            aria-label={isFullscreen ? 'Quitter le plein écran' : 'Plein écran TV'}
          >
            {isFullscreen ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
            <span className="hidden sm:inline">{isFullscreen ? 'Réduire' : 'Plein écran'}</span>
          </button>

          <button
            type="button"
            onClick={() => {
              if (document.fullscreenElement) {
                document.exitFullscreen?.().catch(() => {});
              }
              onLeave();
            }}
            className="h-9 sm:h-10 px-2.5 sm:px-3 rounded-xl bg-slate-900/90 hover:bg-slate-800 border border-slate-700/80 text-xs font-medium text-slate-300 hover:text-white inline-flex items-center gap-1.5 cursor-pointer"
          >
            <X className="w-4 h-4" />
            <span className="hidden sm:inline">Quitter</span>
          </button>
          </div>
        </div>
      </header>

      <main className="flex-1 w-full max-w-7xl mx-auto px-4 sm:px-10 pt-4 pb-6 sm:py-6 flex flex-col">
        {/* LOBBY ON TV */}
        {roomState.phase === 'LOBBY' && (
          <div className="flex-1 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-6 space-y-5">
              <div className={`border rounded-3xl p-6 sm:p-8 space-y-3 ${activeTheme.surfaceClass} ${activeTheme.cardBorderClass}`}>
                <p
                  className="text-xs font-mono font-bold uppercase tracking-wider flex items-center gap-1.5"
                  style={{ color: activeTheme.accentHex }}
                >
                  <span aria-hidden="true">{activeTheme.glyph}</span>
                  <span>Salon en attente · {activeGameMeta.shortTitle}</span>
                </p>
                <h1 className="font-display text-3xl sm:text-5xl font-extrabold text-white leading-tight">
                  Rejoignez la table sur vos téléphones !
                </h1>
                <p className="text-sm sm:text-base text-slate-300">
                  {activeGameMeta.description}
                </p>
              </div>

              <QrJoinCard roomCode={roomState.roomCode} cloudMode={cloudMode} />
            </div>

            <div className={`lg:col-span-6 border rounded-3xl p-6 sm:p-8 space-y-5 ${activeTheme.surfaceClass}`}>
              <div className="flex items-center justify-between gap-3">
                <h2 className="font-display text-2xl font-extrabold text-white flex items-center gap-2.5">
                  <Users className={`w-6 h-6 ${activeTheme.accentTextClass}`} />
                  <span>Joueurs connectés</span>
                </h2>
                <span className={`font-mono text-lg font-extrabold ${activeTheme.accentMutedTextClass} tabular-nums`}>
                  {roomState.players.length}
                </span>
              </div>

              {roomState.players.length === 0 ? (
                <div className="py-12 text-center border border-dashed border-slate-800 rounded-2xl text-slate-400">
                  En attente des joueurs autour de la table…
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {roomState.players.map((p) => {
                    const team = getTeamMeta(p);
                    const isSpec = Boolean(p.spectator);
                    return (
                      <div
                        key={p.id}
                        className={`flex items-center gap-3 px-4 py-3 rounded-2xl border ${activeTheme.surfaceSubtleClass}`}
                      >
                        <PlayerAvatar avatar={p.avatar} alt={p.name} size="md" />
                        <div className="min-w-0 flex-1">
                          <p className="font-bold text-white text-base truncate">{p.name}</p>
                          <div className="flex flex-wrap items-center gap-2 text-xs">
                            {isSpec && (
                              <span className="text-sky-300 font-bold">Spectateur</span>
                            )}
                            {team && !isSpec && (
                              <span style={{ color: team.accentColor }} className="font-medium">
                                {team.emoji} {team.name}
                              </span>
                            )}
                            {!isSpec && roomState.settings.readyMode !== 'off' && p.connected && (
                              <span className={p.ready ? 'text-emerald-400 font-bold' : 'text-slate-500'}>
                                {p.ready ? 'Prêt' : 'En attente'}
                              </span>
                            )}
                            {!p.connected && <span className="text-rose-400">Déconnecté</span>}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        )}

        {/* PARTY GAMES */}
        {roomState.phase === 'PARTY_ACTIVE' && roomState.partyState && (
          <PartyHostStage
            roomState={roomState}
            serverOffsetMs={serverOffsetMs}
            muted={muted}
            readOnlyTv
            onSend={() => {}}
          />
        )}

        {/* QUIZ QUESTION INTRO */}
        {roomState.phase === 'QUESTION_INTRO' && (
          <div className="flex-1 flex flex-col items-center justify-center text-center max-w-4xl mx-auto w-full">
            <p className="font-mono text-base sm:text-lg font-bold text-amber-400 tabular-nums">
              Question {roomState.currentQuestionIndex + 1} sur {roomState.totalQuestions}
            </p>

            {roomState.isSubsidiary && (
              <div className="mt-4 px-5 py-2.5 rounded-2xl bg-emerald-500/15 border border-emerald-400/60 text-emerald-200 text-sm sm:text-base font-bold">
                Question Subsidiaire · Pot à partager (-2 500 pts si erreur · -250 pts pour passer)
              </div>
            )}

            {roomState.specialRound === 'sudden_death' && (
              <div className="mt-4 px-5 py-2.5 rounded-2xl bg-rose-500/15 border border-rose-400/60 text-rose-200 text-sm sm:text-base font-bold">
                Manche Mort Subite · Une erreur élimine ({activeSurvivors.length} survivants en lice)
              </div>
            )}

            <h1 className="font-display text-4xl sm:text-6xl font-extrabold text-white mt-4 max-w-3xl leading-tight">
              {activeCatMeta?.label ?? 'Question spéciale de la table'}
            </h1>

            {roomState.currentQuestion?.theme && (
              <p className="mt-3 text-lg sm:text-2xl font-semibold text-amber-300">
                Thème : {roomState.currentQuestion.theme}
              </p>
            )}

            {roomState.isDoublePoints && (
              <p className="mt-4 text-xl font-bold text-amber-300">
                Dernière question : points doublés !
              </p>
            )}

            {roomState.specialRound === 'bet' && (
              <div className="mt-6 w-full max-w-xl bg-amber-400/10 border border-amber-400/50 rounded-2xl p-5 space-y-2">
                <p className="font-display text-lg font-extrabold text-amber-300">
                  Manche Pari : Normal (x1) ou Quitte ou Double (x2) ?
                </p>
                <p className="text-xs sm:text-sm text-slate-300">
                  Mise sur ton téléphone avant le départ · {betLockedCount} /{' '}
                  {connectedActivePlayers.length} paris verrouillés
                  {roomState.phaseEndsAt ? ` · Départ dans ${introSecLeft}s` : ''}
                </p>
              </div>
            )}

            {roomState.settings.readyMode === 'every_question' ? (
              <div className="mt-6 w-full max-w-2xl bg-slate-900/90 border border-slate-800 rounded-2xl p-6 space-y-4">
                <p className="text-base font-semibold text-white tabular-nums">
                  En attente des participants : {readyActiveCount} /{' '}
                  {connectedActivePlayers.length} prêts
                </p>
                <div className="flex flex-wrap items-center justify-center gap-2.5">
                  {connectedActivePlayers.map((p) => (
                    <div
                      key={p.id}
                      className={`px-3 py-2 rounded-xl border text-sm font-medium inline-flex items-center gap-2 ${
                        p.ready
                          ? 'bg-emerald-950/60 border-emerald-500/60 text-emerald-200'
                          : 'bg-slate-950 border-slate-800 text-slate-400'
                      }`}
                    >
                      <PlayerAvatar avatar={p.avatar} alt={p.name} size="xs" />
                      <span>{p.name}</span>
                      <span className="text-xs font-bold">{p.ready ? 'Prêt' : '...'}</span>
                    </div>
                  ))}
                </div>
              </div>
            ) : (
              roomState.specialRound !== 'bet' && (
                <p className="mt-4 text-slate-400 text-lg">À vos téléphones...</p>
              )
            )}
          </div>
        )}

        {/* QUIZ QUESTION ACTIVE */}
        {roomState.phase === 'QUESTION_ACTIVE' && roomState.currentQuestion && (
          <div className="flex-1 flex flex-col justify-between gap-6 pt-2">
            <div>
              <div className="flex flex-wrap items-center justify-between gap-4 mb-3">
                <div className="text-sm sm:text-base font-medium text-slate-300">
                  <span className="font-mono font-bold text-amber-400 tabular-nums">
                    {roomState.currentQuestionIndex + 1}/{roomState.totalQuestions}
                  </span>
                  <span className="mx-2.5 text-slate-600" aria-hidden="true">
                    ·
                  </span>
                  <span>{activeCatMeta?.label ?? 'Question privée'}</span>
                  {roomState.currentQuestion.difficulty && (
                    <>
                      <span className="mx-2.5 text-slate-600" aria-hidden="true">
                        ·
                      </span>
                      <span className="text-slate-400">
                        {DIFFICULTY_LABELS[roomState.currentQuestion.difficulty]}
                      </span>
                    </>
                  )}
                  {roomState.specialRound === 'bet' && (
                    <>
                      <span className="mx-2.5 text-slate-600" aria-hidden="true">
                        ·
                      </span>
                      <span className="text-amber-300 font-bold">Quitte ou Double</span>
                    </>
                  )}
                  {roomState.isDoublePoints && (
                    <>
                      <span className="mx-2.5 text-slate-600" aria-hidden="true">
                        ·
                      </span>
                      <span className="text-amber-300 font-bold">Points x2</span>
                    </>
                  )}
                  {roomState.currentQuestion.options.length === 2 && (
                    <>
                      <span className="mx-2.5 text-slate-600" aria-hidden="true">
                        ·
                      </span>
                      <span className="text-sky-300 font-bold">Vrai / Faux</span>
                    </>
                  )}
                </div>

                <div className="flex items-center gap-6">
                  <span className="text-base text-slate-300 tabular-nums">
                    <strong className="font-mono text-white text-xl">
                      {answeredCount}
                    </strong>{' '}
                    / {connectedActivePlayers.length} réponses
                  </span>
                  {roomState.questionDurationMs <= 0 ? (
                    <span className="font-mono text-2xl sm:text-3xl font-extrabold text-emerald-400">
                      ∞ Sans timer
                    </span>
                  ) : (
                    <span
                      className={`font-mono text-4xl sm:text-5xl font-extrabold tabular-nums ${
                        remainingSec <= 5 ? 'text-rose-400' : 'text-amber-400'
                      }`}
                    >
                      {remainingSec >= 60
                        ? `${Math.floor(remainingSec / 60)}:${String(remainingSec % 60).padStart(2, '0')}`
                        : `${remainingSec}s`}
                    </span>
                  )}
                </div>
              </div>

              <div className="w-full h-3 bg-slate-800 rounded-full overflow-hidden">
                <div
                  className={`h-full transition-all duration-100 ${
                    roomState.questionDurationMs <= 0
                      ? 'bg-emerald-500/80'
                      : remainingSec <= 5
                        ? 'bg-rose-500'
                        : 'bg-amber-400'
                  }`}
                  style={{ width: `${progressPct}%` }}
                />
              </div>
            </div>

            <div className="flex-1 flex flex-col items-center justify-center gap-3 sm:gap-4">
              <div className="inline-flex items-center justify-center px-6 py-2.5 rounded-2xl bg-amber-400/15 border-2 border-amber-400/70 shadow-lg">
                <span className="font-display text-2xl sm:text-4xl lg:text-[2.6rem] font-black uppercase tracking-wider text-amber-300 leading-none">
                  {activeCatMeta?.label ?? 'Question privée'}
                </span>
              </div>
              <div className="w-full bg-slate-900/90 border border-slate-800 rounded-3xl p-8 sm:p-12 text-center">
                <h2
                  className="font-display text-3xl sm:text-5xl font-extrabold text-white leading-snug mx-auto max-w-5xl"
                  style={{ textWrap: 'balance' }}
                >
                  {roomState.currentQuestion.prompt}
                </h2>
              </div>
            </div>

            <div
              className={`grid gap-4 sm:gap-5 ${
                roomState.currentQuestion.options.length === 2
                  ? 'grid-cols-1 sm:grid-cols-2'
                  : 'grid-cols-1 md:grid-cols-2'
              }`}
            >
              {roomState.currentQuestion.options.map((opt, idx) => {
                const theme = ANSWER_THEMES[idx];
                const isBinary = roomState.currentQuestion!.options.length === 2;
                return (
                  <div
                    key={idx}
                    className={`${theme.bgClass} rounded-2xl p-6 sm:p-7 flex items-center gap-5 ${
                      isBinary ? 'min-h-[140px] sm:min-h-[168px]' : 'min-h-[108px]'
                    }`}
                  >
                    <div className="w-12 h-12 rounded-xl bg-black/20 flex items-center justify-center shrink-0">
                      <OptionShape index={idx} className="w-7 h-7" />
                    </div>
                    <div className="min-w-0">
                      <span className="text-xs font-mono font-bold opacity-80">
                        {theme.letter}
                      </span>
                      <p className="text-xl sm:text-2xl lg:text-3xl font-extrabold leading-snug">
                        {opt}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* QUIZ QUESTION REVEAL */}
        {roomState.phase === 'QUESTION_REVEAL' &&
          roomState.currentQuestion &&
          roomState.revealStats && (
            <div className="flex-1 flex flex-col justify-between gap-6 pt-2">
              <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 sm:p-9">
                <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                  <p className="font-display text-xl sm:text-3xl font-black uppercase tracking-wide text-amber-300">
                    {activeCatMeta?.label ?? 'Question privée'}
                  </p>
                  <p className="text-xs sm:text-sm font-mono font-bold text-slate-400 tabular-nums">
                    Question {roomState.currentQuestionIndex + 1} sur{' '}
                    {roomState.totalQuestions}
                    {roomState.revealStats.isSubsidiary ? ' · Question Subsidiaire' : ''}
                  </p>
                </div>
                <h2 className="font-display text-2xl sm:text-4xl font-bold text-white leading-snug">
                  {roomState.currentQuestion.prompt}
                </h2>
                <p className="mt-4 text-lg sm:text-xl text-amber-300 font-medium">
                  {roomState.revealStats.punchline}
                </p>

                <div className="mt-4 flex flex-wrap items-center gap-x-6 gap-y-2 text-sm">
                  {!roomState.revealStats.isSubsidiary &&
                    roomState.revealStats.fastestPlayerName && (
                      <span className="text-emerald-300 inline-flex items-center gap-1.5">
                        <Zap className="w-4 h-4" />
                        <span>
                          1er : <strong>{roomState.revealStats.fastestPlayerName}</strong>
                        </span>
                      </span>
                    )}
                  {!roomState.settings.showIntermediateLeaderboard && (
                    <span className="text-slate-300 inline-flex items-center gap-1.5">
                      <Lock className="w-4 h-4 text-amber-400" />
                      <span>Points attribués en privé sur chaque téléphone</span>
                    </span>
                  )}
                </div>

                {roomState.revealStats.partyGage && (
                  <div className="mt-4 px-4 py-3 rounded-xl bg-amber-400/15 border border-amber-400/50 text-amber-200 text-sm font-semibold">
                    Gage de la table : {roomState.revealStats.partyGage}
                  </div>
                )}
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-5">
                {roomState.currentQuestion.options.map((opt, idx) => {
                  const theme = ANSWER_THEMES[idx];
                  const isCorrect = idx === roomState.revealStats!.correctIndex;
                  const votes = roomState.revealStats!.optionCounts[idx] ?? 0;
                  const totalVotes = roomState.revealStats!.optionCounts.reduce(
                    (a, b) => a + b,
                    0
                  );
                  const pct = totalVotes > 0 ? Math.round((votes / totalVotes) * 100) : 0;

                  return (
                    <div
                      key={idx}
                      className={`rounded-2xl p-6 border transition-opacity ${
                        isCorrect
                          ? `${theme.bgClass} border-white ring-2 ring-white/80`
                          : 'bg-slate-900 border-slate-800 text-slate-400 opacity-55'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-3">
                        <div className="flex items-center gap-3.5 min-w-0">
                          <div className="w-10 h-10 rounded-xl bg-black/20 flex items-center justify-center shrink-0">
                            <OptionShape index={idx} className="w-5 h-5" />
                          </div>
                          <p className="font-bold text-lg sm:text-xl truncate sm:whitespace-normal">
                            {opt}
                          </p>
                        </div>
                        <div className="text-right shrink-0">
                          <span className="font-mono font-bold text-xl tabular-nums">
                            {votes}
                          </span>
                          <span className="text-sm ml-1.5 opacity-80 tabular-nums">
                            ({pct}%)
                          </span>
                        </div>
                      </div>
                      <div className="mt-4 h-2.5 rounded-full bg-black/25 overflow-hidden">
                        <div
                          className={`h-full ${isCorrect ? 'bg-white' : theme.barClass}`}
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>

              {roomState.settings.autoAdvance && (
                <div className="bg-slate-900/70 border border-slate-800 rounded-2xl p-4 space-y-1.5">
                  <div className="text-xs text-slate-300">
                    {roomState.autoAdvancePaused
                      ? 'Enchaînement en pause'
                      : roomState.currentQuestionIndex >= roomState.totalQuestions - 1
                        ? `Podium final dans ${revealSecLeft}s...`
                        : `Question suivante dans ${revealSecLeft}s...`}
                  </div>
                  <div className="w-full h-1.5 bg-slate-800 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-amber-400 transition-all duration-100"
                      style={{
                        width: `${roomState.autoAdvancePaused ? 100 : revealPct}%`,
                      }}
                    />
                  </div>
                </div>
              )}
            </div>
          )}

        {/* QUIZ LEADERBOARD */}
        {roomState.phase === 'LEADERBOARD' && (
          <div className="flex-1 flex flex-col justify-center gap-6 max-w-4xl w-full mx-auto py-4">
            <div>
              <p className="text-sm font-mono font-bold text-amber-400 tabular-nums">
                Après la question {roomState.currentQuestionIndex + 1} sur{' '}
                {roomState.totalQuestions}
              </p>
              <h1 className="font-display text-4xl sm:text-5xl font-extrabold text-white mt-1">
                Classement de la table
              </h1>
            </div>

            <div className="space-y-3">
              {roomState.players.map((p, idx) => (
                <div
                  key={p.id}
                  className={`flex items-center justify-between gap-4 px-5 py-4 rounded-2xl border ${
                    idx === 0
                      ? 'bg-amber-400/10 border-amber-400/60'
                      : 'bg-slate-900 border-slate-800'
                  }`}
                >
                  <div className="flex items-center gap-4 min-w-0">
                    <span className="font-mono text-xl font-extrabold text-slate-400 w-7 tabular-nums">
                      {idx + 1}.
                    </span>
                    <PlayerAvatar avatar={p.avatar} alt={p.name} size="md" />
                    <div className="min-w-0">
                      <p className="font-display text-lg font-bold text-white truncate">
                        {p.name}
                      </p>
                      <div className="flex items-center gap-3 text-xs text-slate-400">
                        {p.lastPointsEarned > 0 ? (
                          <span className="text-emerald-400 font-semibold tabular-nums">
                            +{p.lastPointsEarned.toLocaleString('fr-FR')} pts
                          </span>
                        ) : p.lastPointsEarned < 0 ? (
                          <span className="text-rose-400 font-semibold tabular-nums">
                            {p.lastPointsEarned.toLocaleString('fr-FR')} pts
                          </span>
                        ) : (
                          <span>+0 pt</span>
                        )}
                        {p.streak >= 2 && (
                          <span className="inline-flex items-center gap-1 text-amber-300 font-medium tabular-nums">
                            <Flame className="w-3.5 h-3.5" />
                            <span>{p.streak} de suite</span>
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                  <div className="font-mono text-2xl font-extrabold text-white tabular-nums shrink-0">
                    {p.score.toLocaleString('fr-FR')}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* QUIZ PODIUM */}
        {roomState.phase === 'PODIUM' && (
          <div className="flex-1 flex flex-col justify-between gap-8 max-w-5xl w-full mx-auto py-4">
            <div className="text-center">
              <p className="text-sm font-medium text-amber-400">
                Fin de partie · Table {roomState.roomCode}
              </p>
              <h1 className="font-display text-4xl sm:text-6xl font-extrabold text-white mt-2">
                {roomState.settings.teamMode
                  ? 'Podium des Équipes'
                  : 'Le Podium de l’Apéro'}
              </h1>
            </div>

            {roomState.settings.teamMode && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {teamStandings.map((entry, idx) => (
                  <div
                    key={entry.team.id}
                    className={`rounded-2xl p-6 border ${
                      idx === 0
                        ? 'bg-amber-400 text-slate-950 border-amber-300 shadow-xl'
                        : 'bg-slate-900 border-slate-800 text-white'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-3">
                      <div className="flex items-center gap-3">
                        <span className="text-3xl">{entry.team.emoji}</span>
                        <div>
                          <p
                            className={`text-xs font-mono font-bold ${
                              idx === 0 ? 'text-slate-800' : 'text-amber-400'
                            }`}
                          >
                            {idx === 0 ? '1er · Équipe championne' : `${idx + 1}e`}
                          </p>
                          <h2 className="font-display text-2xl font-extrabold">
                            {entry.team.name}
                          </h2>
                        </div>
                      </div>
                      <div className="font-mono text-3xl font-extrabold tabular-nums">
                        {(entry.totalScore ?? 0).toLocaleString('fr-FR')} pts
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 items-end">
              {roomState.players[1] && (
                <div className="order-2 sm:order-1 bg-slate-900 border border-slate-700 rounded-2xl p-6 text-center sm:min-h-[220px] flex flex-col justify-center">
                  <span className="font-mono text-sm font-bold text-slate-400">2e</span>
                  <div className="my-2 flex justify-center">
                    <PlayerAvatar
                      avatar={roomState.players[1].avatar}
                      alt={roomState.players[1].name}
                      size="lg"
                    />
                  </div>
                  <p className="font-display text-xl font-bold text-white truncate">
                    {roomState.players[1].name}
                  </p>
                  <p className="font-mono text-2xl font-extrabold text-slate-200 tabular-nums mt-3">
                    {(roomState.players[1].score ?? 0).toLocaleString('fr-FR')} pts
                  </p>
                  {(roomState.sessionGamesPlayed ?? 0) > 0 && (
                    <p className="text-[11px] font-mono text-amber-300 mt-1 tabular-nums">
                      Soirée : {(roomState.players[1].sessionScore ?? 0).toLocaleString('fr-FR')} pts
                    </p>
                  )}
                </div>
              )}

              {roomState.players[0] && (
                <div
                  className={`order-1 sm:order-2 rounded-2xl p-7 text-center sm:min-h-[270px] flex flex-col justify-center ${
                    roomState.settings.teamMode
                      ? 'bg-slate-900 border-2 border-amber-400 text-white'
                      : 'bg-amber-400 text-slate-950 shadow-xl'
                  }`}
                >
                  <div className="flex justify-center mb-1">
                    <Crown
                      className={`w-8 h-8 ${roomState.settings.teamMode ? 'text-amber-400' : ''}`}
                    />
                  </div>
                  <span className="font-mono text-sm font-bold">
                    1er · {roomState.settings.suddenDeathEnabled ? 'Dernier Survivant' : 'Roi de l’Apéro'}
                  </span>
                  <div className="my-2 flex justify-center">
                    <PlayerAvatar
                      avatar={roomState.players[0].avatar}
                      alt={roomState.players[0].name}
                      size="xl"
                    />
                  </div>
                  <p className="font-display text-2xl sm:text-3xl font-extrabold truncate">
                    {roomState.players[0].name}
                  </p>
                  <p className="font-mono text-3xl font-extrabold tabular-nums mt-3">
                    {(roomState.players[0].score ?? 0).toLocaleString('fr-FR')} pts
                  </p>
                  {(roomState.sessionGamesPlayed ?? 0) > 0 && (
                    <p
                      className={`text-xs font-mono font-bold mt-1 tabular-nums ${
                        roomState.settings.teamMode ? 'text-amber-300' : 'text-slate-900/80'
                      }`}
                    >
                      Soirée : {(roomState.players[0].sessionScore ?? 0).toLocaleString('fr-FR')} pts
                    </p>
                  )}
                </div>
              )}

              {roomState.players[2] && (
                <div className="order-3 bg-slate-900 border border-slate-800 rounded-2xl p-6 text-center sm:min-h-[185px] flex flex-col justify-center">
                  <span className="font-mono text-sm font-bold text-amber-600">3e</span>
                  <div className="my-2 flex justify-center">
                    <PlayerAvatar
                      avatar={roomState.players[2].avatar}
                      alt={roomState.players[2].name}
                      size="lg"
                    />
                  </div>
                  <p className="font-display text-xl font-bold text-white truncate">
                    {roomState.players[2].name}
                  </p>
                  <p className="font-mono text-2xl font-extrabold text-slate-200 tabular-nums mt-3">
                    {(roomState.players[2].score ?? 0).toLocaleString('fr-FR')} pts
                  </p>
                  {(roomState.sessionGamesPlayed ?? 0) > 0 && (
                    <p className="text-[11px] font-mono text-amber-300 mt-1 tabular-nums">
                      Soirée : {(roomState.players[2].sessionScore ?? 0).toLocaleString('fr-FR')} pts
                    </p>
                  )}
                </div>
              )}
            </div>

            {roomState.podiumQuestions && roomState.podiumQuestions.length > 0 && (
              <PodiumReviewSection questions={roomState.podiumQuestions} isHostView />
            )}
          </div>
        )}
      </main>
    </div>
  );
}
