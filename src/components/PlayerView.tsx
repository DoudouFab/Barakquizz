import { useEffect, useRef, useState } from 'react';
import {
  Check,
  Clock,
  Crown,
  Eye,
  Flame,
  HelpCircle,
  Lock,
  Scissors,
  Shield,
  Trophy,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { PARTY_GAMES_META } from '../../shared/partyData';
import {
  CATEGORIES_META,
  TEAMS_META,
  type ClientMessage,
  type PartyGameId,
  type RoomPublicState,
} from '../../shared/types';
import { getGameTheme } from '../lib/gameThemes';
import { soundEngine } from '../lib/sound';
import { ANSWER_THEMES, OptionShape } from './AnswerPads';
import { ModeRulesModal } from './ModeRulesModal';
import { PartyPlayerStage } from './PartyPlayerStage';
import { PlayerAvatar } from './PlayerAvatar';
import { PodiumReviewSection } from './PodiumReviewSection';
import { PWAInstallButton } from './PWAInstallButton';
import { ReactionBar } from './Reactions';

interface PlayerViewProps {
  roomState: RoomPublicState;
  playerId: string;
  serverOffsetMs: number;
  errorMessage: string | null;
  muted: boolean;
  onToggleMute: () => void;
  onSend: (msg: ClientMessage) => void;
  onClearError?: () => void;
  onBrowseHome?: () => void;
  onLeave: () => void;
}

export function PlayerView({
  roomState,
  playerId,
  serverOffsetMs,
  errorMessage,
  muted,
  onToggleMute,
  onSend,
  onClearError,
  onBrowseHome,
  onLeave,
}: PlayerViewProps) {
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);
  const [remainingSec, setRemainingSec] = useState(roomState.settings.timePerQuestion);
  const [progressPct, setProgressPct] = useState(100);
  const [rulesModalOpen, setRulesModalOpen] = useState(false);
  const [rulesModalGame, setRulesModalGame] = useState<PartyGameId>(
    roomState.activeGame ?? 'quiz'
  );
  const lastRevealQuestionRef = useRef<number>(-1);
  const podiumSoundPlayedRef = useRef<boolean>(false);

  const me = roomState.players.find((p) => p.id === playerId);
  const isSpectator = Boolean(me?.spectator);
  const isActiveSpectator = isSpectator && roomState.phase !== 'LOBBY';
  const activeRankedPlayers = roomState.players.filter((p) => !p.spectator);
  const myRank = isSpectator
    ? 0
    : activeRankedPlayers.findIndex((p) => p.id === playerId) + 1;
  const isSecretScores = !roomState.settings.showIntermediateLeaderboard;
  const myTeam = me?.teamId
    ? TEAMS_META.find((t) => t.id === me.teamId) ?? null
    : null;
  const activeLobbyPlayers = roomState.players.filter((p) => !p.spectator);
  const connectedPlayers = activeLobbyPlayers.filter((p) => p.connected);
  const readyCount = connectedPlayers.filter((p) => p.ready).length;
  const activeTeams = TEAMS_META.slice(0, roomState.settings.teamCount ?? 2);
  const teamStandings = activeTeams
    .map((team) => {
      const members = roomState.players.filter((p) => p.teamId === team.id);
      const totalScore = members.reduce((sum, p) => sum + p.score, 0);
      return { team, members, totalScore };
    })
    .sort((a, b) => b.totalScore - a.totalScore);

  // Reset local selection when a new question starts
  useEffect(() => {
    if (roomState.phase === 'QUESTION_INTRO' || roomState.phase === 'LOBBY') {
      setSelectedIndex(null);
    }
  }, [roomState.phase, roomState.currentQuestionIndex]);

  const totalPlayers = activeRankedPlayers.length;
  const isWinner = !isSpectator && myRank === 1 && totalPlayers >= 1;
  const isLoser = !isSpectator && totalPlayers >= 2 && myRank === totalPlayers;
  const hasSessionScore =
    (roomState.sessionGamesPlayed ?? 0) > 0 || (me?.sessionScore ?? 0) > 0;

  // Sound feedback on personal reveal
  useEffect(() => {
    if (
      roomState.phase === 'QUESTION_REVEAL' &&
      lastRevealQuestionRef.current !== roomState.currentQuestionIndex
    ) {
      lastRevealQuestionRef.current = roomState.currentQuestionIndex;
      if (isSpectator) return;
      if (me?.lastAnswerCorrect === true) {
        soundEngine.playCorrect();
      } else if (me?.lastAnswerCorrect === false) {
        soundEngine.playWrong();
      }
    }
  }, [roomState.phase, roomState.currentQuestionIndex, me?.lastAnswerCorrect, isSpectator]);

  // Automatic Winner / Loser sound when the final PODIUM scoreboard appears
  useEffect(() => {
    if (roomState.phase !== 'PODIUM') {
      podiumSoundPlayedRef.current = false;
      return;
    }
    if (isSpectator || podiumSoundPlayedRef.current || myRank <= 0) return;
    podiumSoundPlayedRef.current = true;

    if (isWinner) {
      soundEngine.playWinner();
    } else if (isLoser) {
      soundEngine.playLoser();
    }
  }, [roomState.phase, myRank, isWinner, isLoser, isSpectator]);

  // Countdown bar on player phone
  useEffect(() => {
    if (roomState.phase !== 'QUESTION_ACTIVE' || !roomState.questionStartedAt) {
      return;
    }

    if (roomState.questionDurationMs <= 0) {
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
      setRemainingSec(Math.ceil(remainingMs / 1000));
      setProgressPct(
        Math.max(0, Math.min(100, (remainingMs / roomState.questionDurationMs) * 100))
      );
    };

    updateTimer();
    const id = window.setInterval(updateTimer, 100);
    return () => clearInterval(id);
  }, [
    roomState.phase,
    roomState.questionStartedAt,
    roomState.questionDurationMs,
    roomState.phaseEndsAt,
    serverOffsetMs,
  ]);

  const handleTapAnswer = (index: 0 | 1 | 2 | 3) => {
    if (
      roomState.phase !== 'QUESTION_ACTIVE' ||
      me?.answeredCurrent ||
      selectedIndex !== null ||
      me?.eliminatedOptionsCurrent?.includes(index)
    ) {
      return;
    }
    soundEngine.playBuzzIn();
    setSelectedIndex(index);
    onSend({
      type: 'submit_answer',
      questionIndex: roomState.currentQuestionIndex,
      answerIndex: index,
    });
  };

  const activeCatMeta = CATEGORIES_META.find(
    (c) => c.id === roomState.currentQuestion?.category
  );

  const effectiveSelected =
    selectedIndex !== null ? selectedIndex : me?.lastAnswerIndex ?? null;

  const activeGame = roomState.activeGame ?? 'quiz';
  const activeGameMeta =
    PARTY_GAMES_META.find((g) => g.id === activeGame) ?? PARTY_GAMES_META[0];
  const activeTheme = getGameTheme(activeGame);

  const isGameScreen = roomState.phase !== 'LOBBY';
  const isActiveQuestionView =
    !isActiveSpectator &&
    roomState.phase === 'QUESTION_ACTIVE' &&
    Boolean(roomState.currentQuestion);

  const currentPrompt = roomState.currentQuestion?.prompt ?? '';
  const currentOptions = roomState.currentQuestion?.options ?? [];
  const promptLen = currentPrompt.length;
  const maxOptionLen = currentOptions.reduce((m, o) => Math.max(m, o.length), 0);
  const totalOptionLen = currentOptions.reduce((s, o) => s + o.length, 0);

  const promptSizeClass =
    promptLen <= 55
      ? 'text-[clamp(1.22rem,5.3vw,1.85rem)] leading-[1.15]'
      : promptLen <= 105
        ? 'text-[clamp(1.08rem,4.4vw,1.5rem)] leading-[1.16]'
        : 'text-[clamp(0.95rem,3.7vw,1.25rem)] leading-[1.16]';

  const optionSizeClass = !roomState.settings.showQuestionsOnPhones
    ? 'text-[clamp(1.45rem,6.2vw,2.1rem)] leading-none'
    : currentOptions.length === 2 && maxOptionLen <= 24
      ? 'text-[clamp(1.4rem,6vw,2.15rem)] leading-[1.1]'
      : maxOptionLen <= 20 && totalOptionLen <= 70
        ? 'text-[clamp(1.2rem,5.1vw,1.75rem)] leading-[1.1]'
        : maxOptionLen <= 40 && totalOptionLen <= 130
          ? 'text-[clamp(1.04rem,4.2vw,1.42rem)] leading-[1.12]'
          : 'text-[clamp(0.9rem,3.6vw,1.15rem)] leading-[1.14]';

  return (
    <div
      className={
        isGameScreen
          ? `h-[100dvh] max-h-[100dvh] overflow-hidden ${activeTheme.pageBgClass} text-slate-100 flex flex-col transition-colors duration-300`
          : `min-h-screen ${activeTheme.pageBgClass} text-slate-100 flex flex-col transition-colors duration-300`
      }
      style={activeTheme.backdropStyle}
    >
      {/* Compact Sticky Player HUD — strictly non-overlapping on 320px+ screens */}
      <header
        className={`sticky top-0 z-30 h-12 sm:h-14 shrink-0 ${activeTheme.headerBgClass} backdrop-blur-md border-b ${activeTheme.headerBorderClass} px-2.5 sm:px-4 flex items-center justify-between gap-2 transition-colors`}
      >
        <div className="flex-1 flex items-center gap-2 min-w-0">
          <button
            type="button"
            onClick={onBrowseHome ?? onLeave}
            title={
              onBrowseHome
                ? 'Explorer les jeux sans quitter la table'
                : 'Retour à l’accueil'
            }
            aria-label={
              onBrowseHome
                ? 'Explorer les jeux sans quitter la table'
                : 'Retour à l’accueil'
            }
            className="w-8 h-8 sm:w-9 sm:h-9 rounded-lg overflow-hidden border border-slate-700/80 hover:border-amber-400/70 transition-colors shrink-0 cursor-pointer"
          >
            <img
              src="./src/assets/images/oufti_barakquiz_icon_1796339376591.jpg"
              alt="Oufti BarakQuiz"
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover"
            />
          </button>
          <PlayerAvatar avatar={me?.avatar} alt={me?.name ?? 'Avatar'} size="sm" />
          <div className="min-w-0">
            <p className="text-xs sm:text-sm font-bold text-white truncate">
              {me?.name ?? 'Joueur'}
            </p>
            <p className="text-[10px] sm:text-[11px] text-slate-400 font-mono tabular-nums truncate">
              Table {roomState.roomCode}
              {activeGame === 'quiz' && myTeam
                ? ` · ${myTeam.emoji} ${myTeam.name}`
                : activeGame !== 'quiz'
                  ? ` · ${activeGameMeta.shortTitle}`
                  : ''}
              {activeGame === 'quiz' &&
              !isSecretScores &&
              myRank > 0 &&
              roomState.phase !== 'LOBBY'
                ? ` · ${myRank}e`
                : ''}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-1 sm:gap-2 shrink-0">
          {isSpectator ? (
            <span className="px-2 py-0.5 rounded-md bg-sky-500/20 border border-sky-400/40 text-[10px] sm:text-xs font-bold text-sky-200 whitespace-nowrap mr-0.5">
              Spectateur
            </span>
          ) : activeGame === 'quiz' ? (
            <span className={`font-mono text-xs sm:text-sm font-extrabold ${activeTheme.accentTextClass} tabular-nums whitespace-nowrap mr-0.5`}>
              {(me?.score ?? 0).toLocaleString('fr-FR')} pts
            </span>
          ) : (
            hasSessionScore && (
              <span className="font-mono text-[11px] sm:text-xs font-extrabold text-amber-300 tabular-nums whitespace-nowrap mr-0.5">
                Soirée : {(me?.sessionScore ?? 0).toLocaleString('fr-FR')}
              </span>
            )
          )}
          {onBrowseHome && (
            <button
              type="button"
              onClick={onBrowseHome}
              className={`min-h-[36px] sm:min-h-[40px] px-2 py-1 rounded-lg bg-slate-900 border border-slate-800 text-[11px] sm:text-xs font-semibold ${activeTheme.accentMutedTextClass} hover:opacity-85 whitespace-nowrap cursor-pointer`}
            >
              Jeux
            </button>
          )}
          <button
            type="button"
            onClick={() => {
              setRulesModalGame(activeGame);
              setRulesModalOpen(true);
            }}
            className="min-h-[36px] sm:min-h-[40px] w-8 sm:w-10 rounded-lg bg-slate-900 border border-slate-800 text-slate-300 hover:text-white flex items-center justify-center cursor-pointer"
            aria-label="Règles des jeux"
            title="Règles des jeux"
          >
            <HelpCircle className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={onToggleMute}
            className="min-h-[36px] sm:min-h-[40px] w-8 sm:w-10 rounded-lg bg-slate-900 border border-slate-800 text-slate-300 hover:text-white flex items-center justify-center cursor-pointer"
            aria-label={muted ? 'Activer le son' : 'Couper le son'}
            title={muted ? 'Activer le son' : 'Couper le son'}
          >
            {muted ? (
              <VolumeX className="w-4 h-4 text-slate-500" />
            ) : (
              <Volume2 className={`w-4 h-4 ${activeTheme.accentTextClass}`} />
            )}
          </button>
          <button
            type="button"
            onClick={onLeave}
            className="min-h-[36px] sm:min-h-[40px] px-2 sm:px-3 py-1 rounded-lg bg-slate-900 border border-slate-800 text-[11px] sm:text-xs font-medium text-slate-300 hover:text-white whitespace-nowrap cursor-pointer"
          >
            Quitter
          </button>
        </div>
      </header>

      <main
        className={
          isActiveQuestionView
            ? 'flex-1 min-h-0 max-w-2xl w-full mx-auto px-2.5 sm:px-4 py-2 sm:py-3 flex flex-col justify-between gap-2 sm:gap-3 overflow-hidden'
            : isGameScreen
              ? 'flex-1 min-h-0 max-w-2xl w-full mx-auto px-3 sm:px-4 py-3 sm:py-4 flex flex-col justify-between gap-3 sm:gap-4 overflow-y-auto'
              : 'flex-1 max-w-2xl w-full mx-auto px-4 py-5 flex flex-col justify-between gap-5'
        }
      >
        {errorMessage && (
          <div
            role="alert"
            className="shrink-0 px-3 py-2 rounded-xl bg-rose-950/70 border border-rose-700/60 text-rose-200 text-xs sm:text-sm flex items-center justify-between gap-2"
          >
            <span>{errorMessage}</span>
            {onClearError && (
              <button
                type="button"
                onClick={onClearError}
                className="p-1 rounded-lg hover:bg-rose-900/60 text-rose-200 cursor-pointer shrink-0"
                aria-label="Fermer le message"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        )}

        {/* SPECTATOR MODE (mid-game joiners or host-paused players) */}
        {isActiveSpectator && (
          <div className="flex-1 flex flex-col justify-between gap-5">
            <div className={`border rounded-2xl p-6 text-center space-y-4 ${activeTheme.surfaceClass} border-sky-500/45`}>
              <div className="w-12 h-12 rounded-2xl bg-sky-500/20 border border-sky-400/40 text-sky-300 mx-auto flex items-center justify-center">
                <Eye className="w-6 h-6" />
              </div>
              <div className="space-y-1.5">
                <p className="text-xs font-mono font-bold uppercase tracking-wider text-sky-300">
                  Mode Spectateur · {activeGameMeta.shortTitle}
                </p>
                <h1 className="font-display text-2xl font-extrabold text-white">
                  Tu observes la manche en cours
                </h1>
                <p className="text-sm text-slate-300 leading-relaxed">
                  Tu ne bloques pas les tours ni les votes. Tu entreras automatiquement en jeu dès
                  la prochaine partie ou quand l’animateur te réactivera depuis sa régie.
                </p>
                {hasSessionScore && (
                  <p className="inline-block mt-1 px-3 py-1 rounded-lg bg-amber-400/15 border border-amber-400/40 font-mono text-xs font-bold text-amber-300 tabular-nums">
                    Score soirée : {(me?.sessionScore ?? 0).toLocaleString('fr-FR')} pts
                  </p>
                )}
              </div>

              {activeRankedPlayers.length > 0 &&
                (roomState.phase === 'PODIUM' ||
                  roomState.phase === 'PARTY_ACTIVE' ||
                  !isSecretScores) && (
                  <div className="pt-3 border-t border-slate-800 space-y-2 text-left">
                    <p className="text-xs font-semibold text-slate-400">
                      Joueurs en lice ({activeRankedPlayers.length})
                    </p>
                    {activeRankedPlayers.slice(0, 6).map((p, idx) => (
                      <div
                        key={p.id}
                        className="flex items-center justify-between gap-2 px-3 py-2 rounded-xl bg-slate-950/60 border border-slate-800 text-xs sm:text-sm"
                      >
                        <div className="flex items-center gap-2 min-w-0">
                          <span className="font-mono text-slate-400 tabular-nums">{idx + 1}.</span>
                          <PlayerAvatar avatar={p.avatar} alt={p.name} size="xs" />
                          <span className="text-slate-200 font-medium truncate">{p.name}</span>
                        </div>
                        <span className="font-mono font-bold text-amber-300 tabular-nums shrink-0">
                          {(p.score ?? 0).toLocaleString('fr-FR')} pts
                        </span>
                      </div>
                    ))}
                  </div>
                )}
            </div>

            <ReactionBar onSend={(text) => onSend({ type: 'send_reaction', text })} />
          </div>
        )}

        {/* PARTY GAMES ACTIVE SCREEN */}
        {!isActiveSpectator && roomState.phase === 'PARTY_ACTIVE' && roomState.partyState && (
          <PartyPlayerStage
            roomState={roomState}
            playerId={playerId}
            onSend={onSend}
          />
        )}

        {/* LOBBY */}
        {roomState.phase === 'LOBBY' && (
          <div className="flex-1 flex flex-col justify-between gap-5">
            <div className={`border rounded-2xl p-5 sm:p-6 text-center space-y-3.5 ${activeTheme.surfaceClass} ${activeTheme.cardBorderClass}`}>
              <div className="flex justify-center">
                <PlayerAvatar avatar={me?.avatar} alt={me?.name ?? 'Avatar'} size="xl" />
              </div>
              <div>
                <p
                  className="text-xs font-mono font-bold uppercase tracking-wide mb-1 inline-flex items-center gap-1.5"
                  style={{ color: activeTheme.accentHex }}
                >
                  <span aria-hidden="true">{activeTheme.glyph}</span>
                  <span>
                    Jeu en cours sur la table : {activeGameMeta.tabLabel} ({activeGameMeta.shortTitle})
                  </span>
                </p>
                <h1 className="font-display text-2xl font-extrabold text-white">
                  Tu es connecté à la table {roomState.roomCode} !
                </h1>
                <p className="text-sm text-slate-300 mt-1.5">
                  Tout se gère depuis l’écran central. Garde ton téléphone en main dès que la partie démarre.
                </p>
                <p className={`mt-2.5 text-xs font-medium ${activeTheme.accentTextClass} tabular-nums`}>
                  {activeLobbyPlayers.length}{' '}
                  {activeLobbyPlayers.length <= 1 ? 'joueur actif' : 'joueurs actifs'}
                  {activeGame === 'quiz' &&
                  roomState.settings.readyMode !== 'off' &&
                  connectedPlayers.length > 0
                    ? ` · ${readyCount}/${connectedPlayers.length} prêts`
                    : ''}
                </p>
                {hasSessionScore && (
                  <p className="mt-1.5 text-xs font-mono font-bold text-amber-300 tabular-nums">
                    Score soirée : {(me?.sessionScore ?? 0).toLocaleString('fr-FR')} pts
                  </p>
                )}
                {isSpectator && (
                  <p className="mt-2 px-3 py-2 rounded-xl bg-sky-500/15 border border-sky-400/40 text-xs font-semibold text-sky-200">
                    Tu es actuellement marqué en mode spectateur par l’animateur.
                  </p>
                )}
              </div>

              {activeGame === 'codenames' && !isSpectator && (
                <div className="pt-2 border-t border-slate-800 text-xs text-slate-300">
                  {me?.partyTeam ? (
                    <p>
                      Camp attribué par l’écran central :{' '}
                      <strong className={me.partyTeam === 'red' ? 'text-rose-300' : 'text-sky-300'}>
                        {me.partyTeam === 'red' ? '🔴 Équipe Rouge' : '🔵 Équipe Bleue'}
                      </strong>{' '}
                      ·{' '}
                      <strong className="text-amber-300">
                        {me.partyRole === 'spymaster' ? '🕶️ Maître-Espion' : '🕵️ Agent'}
                      </strong>
                    </p>
                  ) : (
                    <p className="text-slate-400">
                      Les équipes Rouge/Bleue et Maîtres-Espions sont attribués sur l’écran central.
                    </p>
                  )}
                </div>
              )}

              {activeGame === 'quiz' && roomState.settings.teamMode && !isSpectator && (
                <div className="pt-3 border-t border-slate-800 text-left">
                  <p className="text-xs font-medium text-slate-400 mb-2">
                    Choisis ton équipe
                  </p>
                  <div className="grid grid-cols-2 gap-2">
                    {activeTeams.map((team) => {
                      const selected = me?.teamId === team.id;
                      const count = activeLobbyPlayers.filter(
                        (p) => p.teamId === team.id
                      ).length;
                      return (
                        <button
                          key={team.id}
                          type="button"
                          onClick={() =>
                            onSend({ type: 'select_team', teamId: team.id })
                          }
                          className={`min-h-[46px] px-3 py-2 rounded-xl border text-left flex items-center justify-between gap-2 transition-colors cursor-pointer ${
                            selected
                              ? `${team.bgClass} ${team.borderClass} ring-1 ring-white/30`
                              : 'bg-slate-950 border-slate-800 text-slate-300 hover:border-slate-700'
                          }`}
                        >
                          <span className="text-xs font-bold truncate">
                            {team.emoji} {team.name}
                          </span>
                          <span className="font-mono text-[11px] opacity-80 tabular-nums shrink-0">
                            {count}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {activeGame === 'quiz' && roomState.settings.readyMode !== 'off' && !isSpectator && (
                <div className="pt-2">
                  <button
                    type="button"
                    onClick={() =>
                      onSend({ type: 'set_ready', ready: !me?.ready })
                    }
                    className={`w-full min-h-[52px] px-5 py-3 rounded-xl font-display text-base font-extrabold inline-flex items-center justify-center gap-2 transition-colors cursor-pointer ${
                      me?.ready
                        ? 'bg-emerald-500 hover:bg-emerald-400 text-slate-950'
                        : 'bg-amber-400 hover:bg-amber-300 text-slate-950'
                    }`}
                  >
                    <Check className="w-5 h-5" />
                    <span>
                      {me?.ready
                        ? 'Tu es prêt ! (appuyer pour annuler)'
                        : 'Je suis prêt !'}
                    </span>
                  </button>
                </div>
              )}
            </div>

            {/* Brief overview of the 11 games underneath */}
            <div className="space-y-2.5">
              <p className="text-xs font-semibold uppercase tracking-wide text-slate-400 px-1">
                Les 11 jeux jouables sur cette table
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {PARTY_GAMES_META.map((g) => {
                  const isCurrent = g.id === activeGame;
                  const gTheme = getGameTheme(g.id);
                  return (
                    <div
                      key={g.id}
                      className={`rounded-2xl border p-3.5 flex flex-col justify-between gap-2 ${
                        isCurrent
                          ? `${gTheme.surfaceClass} ${gTheme.cardBorderClass}`
                          : 'bg-slate-900/95 border-slate-800'
                      }`}
                    >
                      <div className="space-y-1">
                        <div className="flex items-center justify-between gap-2">
                          <span
                            className="font-display text-sm font-extrabold inline-flex items-center gap-1.5"
                            style={{ color: gTheme.accentHex }}
                          >
                            <span aria-hidden="true">{gTheme.glyph}</span>
                            <span>{g.tabLabel} · {g.shortTitle}</span>
                          </span>
                          {isCurrent && (
                            <span className="text-[10px] font-bold text-emerald-300">
                              Actif
                            </span>
                          )}
                        </div>
                        <p className="text-xs text-slate-300 leading-relaxed">
                          {g.shortRule}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          setRulesModalGame(g.id);
                          setRulesModalOpen(true);
                        }}
                        className="self-start text-[11px] font-bold text-slate-200 hover:text-amber-300 underline underline-offset-2 cursor-pointer"
                      >
                        Lire les règles détaillées
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>

            <PWAInstallButton variant="button" />

            <ReactionBar onSend={(text) => onSend({ type: 'send_reaction', text })} />
          </div>
        )}

        {/* QUESTION INTRO */}
        {!isActiveSpectator && roomState.phase === 'QUESTION_INTRO' && (
          <div className="flex-1 min-h-0 flex flex-col items-center justify-center text-center py-2 gap-3 sm:gap-4">
            <p className="font-mono text-sm sm:text-base font-bold text-amber-400 tabular-nums">
              Question {roomState.currentQuestionIndex + 1} / {roomState.totalQuestions}
            </p>

            {roomState.isSubsidiary && (
              <div className="px-3.5 py-1.5 rounded-xl bg-emerald-500/15 border border-emerald-400/50 text-emerald-200 text-xs sm:text-sm font-bold">
                Question Subsidiaire · Erreur -2 500 pts · Passer -250 pts
              </div>
            )}

            {roomState.specialRound === 'sudden_death' && (
              <div className="px-3.5 py-1.5 rounded-xl bg-rose-500/15 border border-rose-400/50 text-rose-200 text-xs sm:text-sm font-bold">
                Manche Mort Subite · Une erreur élimine !
              </div>
            )}

            <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-white">
              {me?.eliminated
                ? 'Tu es en mode spectateur'
                : roomState.specialRound === 'bet'
                  ? 'Place ton pari !'
                  : roomState.settings.readyMode === 'every_question'
                    ? 'Tout le monde est prêt ?'
                    : 'Prépare ton pouce !'}
            </h1>

            <div className="bg-slate-900 border border-slate-800 rounded-2xl px-4 py-3 w-full max-w-sm space-y-1">
              <p className="text-xs text-slate-400">Catégorie</p>
              <p className="text-base sm:text-lg font-bold text-white">
                {activeCatMeta?.label ?? 'Question privée de la table'}
              </p>
              {roomState.currentQuestion?.theme && (
                <>
                  <p className="text-xs text-slate-400 pt-1">Thème</p>
                  <p className="text-sm sm:text-base font-semibold text-amber-300">
                    {roomState.currentQuestion.theme}
                  </p>
                </>
              )}
            </div>

            {roomState.isDoublePoints && (
              <p className="text-sm font-bold text-amber-300">
                Points doublés sur cette question !
              </p>
            )}

            {roomState.specialRound === 'bet' && !me?.eliminated && (
                <div className="w-full max-w-sm space-y-2 mt-1">
                  <div className="grid grid-cols-2 gap-2.5">
                    <button
                      type="button"
                      onClick={() => onSend({ type: 'place_bet', double: false })}
                      className={`min-h-[60px] px-3 py-3 rounded-2xl border text-center transition-colors cursor-pointer ${
                        me?.betLocked && !me.betDouble
                          ? 'bg-emerald-500 text-slate-950 border-emerald-400 font-extrabold'
                          : 'bg-slate-900 border-slate-700 text-slate-200 hover:border-slate-500 font-bold'
                      }`}
                    >
                      <span className="block text-sm">Mise normale</span>
                      <span className="block text-[11px] opacity-80">Gains x1</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => onSend({ type: 'place_bet', double: true })}
                      className={`min-h-[60px] px-3 py-3 rounded-2xl border text-center transition-colors cursor-pointer ${
                        me?.betLocked && me.betDouble
                          ? 'bg-amber-400 text-slate-950 border-amber-300 font-extrabold ring-2 ring-amber-300/60'
                          : 'bg-amber-400/15 border-amber-400/50 text-amber-200 hover:bg-amber-400/25 font-bold'
                      }`}
                    >
                      <span className="block text-sm">Quitte ou Double</span>
                      <span className="block text-[11px] opacity-85">
                        {roomState.settings.scoringMode === 'classic'
                          ? 'x2 si bon · -500 si faux'
                          : 'x2 si bon · -1 000 si faux'}
                      </span>
                    </button>
                  </div>
                  <p className="text-xs text-slate-400">
                    {me?.betLocked
                      ? me.betDouble
                        ? 'Pari Quitte ou Double (x2) verrouillé !'
                        : 'Mise normale verrouillée !'
                      : 'Choisis ta mise avant que la question ne s’affiche'}
                  </p>
                </div>
              )}

            {roomState.settings.readyMode === 'every_question' && !me?.eliminated && (
              <div className="w-full max-w-sm mt-1 space-y-2.5">
                <button
                  type="button"
                  onClick={() => onSend({ type: 'set_ready', ready: !me?.ready })}
                  className={`w-full min-h-[52px] px-6 py-3 rounded-2xl font-display text-lg font-extrabold inline-flex items-center justify-center gap-2 transition-colors cursor-pointer ${
                    me?.ready
                      ? 'bg-emerald-500 text-slate-950'
                      : 'bg-amber-400 hover:bg-amber-300 text-slate-950'
                  }`}
                >
                  <Check className="w-5 h-5" />
                  <span>{me?.ready ? 'Prêt ! On attend la table' : 'Je suis prêt !'}</span>
                </button>
                <p className="text-xs text-slate-400 font-mono tabular-nums">
                  {readyCount} / {connectedPlayers.filter((p) => !p.eliminated).length}{' '}
                  joueurs prêts
                </p>
              </div>
            )}
          </div>
        )}

        {/* QUESTION ACTIVE — Ultra-large readable typography guaranteed to fit on ONE smartphone screen */}
        {!isActiveSpectator &&
          roomState.phase === 'QUESTION_ACTIVE' &&
          roomState.currentQuestion && (
          <div className="flex-1 min-h-0 flex flex-col justify-between gap-1.5 sm:gap-2.5 overflow-hidden">
            {/* Compact Top Timer & Progress */}
            <div className="shrink-0">
              <div className="flex items-center justify-between gap-2 text-xs sm:text-sm text-slate-400 mb-1">
                <span className="font-mono font-bold text-amber-400 tabular-nums truncate">
                  Q{roomState.currentQuestionIndex + 1}/{roomState.totalQuestions}
                  {roomState.isSubsidiary ? ' · Subsidiaire' : ''}
                  {roomState.specialRound === 'sudden_death' ? ' · Mort Subite' : ''}
                  {roomState.specialRound === 'bet' && me?.betDouble ? ' · x2' : ''}
                  {currentOptions.length === 2 ? ' · Vrai / Faux' : ''}
                </span>
                {roomState.questionDurationMs <= 0 ? (
                  <span className="font-mono text-sm sm:text-base font-extrabold text-emerald-400 inline-flex items-center gap-1 shrink-0">
                    <Clock className="w-4 h-4 text-emerald-400" />
                    <span>∞ Sans timer</span>
                  </span>
                ) : (
                  <span
                    className={`font-mono text-base sm:text-lg font-extrabold tabular-nums inline-flex items-center gap-1 shrink-0 ${
                      remainingSec <= 5 ? 'text-rose-400' : 'text-white'
                    }`}
                  >
                    <Clock
                      className={`w-4 h-4 ${
                        remainingSec <= 5 ? 'text-rose-400' : 'text-amber-400'
                      }`}
                    />
                    <span>
                      {remainingSec >= 60
                        ? `${Math.floor(remainingSec / 60)}:${String(remainingSec % 60).padStart(2, '0')}`
                        : `${remainingSec}s`}
                    </span>
                  </span>
                )}
              </div>
              <div className="w-full h-1.5 sm:h-2 bg-slate-800 rounded-full overflow-hidden">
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

            {/* Distinct, High-Visibility Category Banner directly ABOVE the question */}
            <div className="shrink-0 flex items-center justify-center px-3 py-1 sm:py-1.5 rounded-xl bg-amber-400/15 border border-amber-400/60">
              <p className="font-display text-base sm:text-xl font-black uppercase tracking-wide text-amber-300 leading-tight truncate">
                {activeCatMeta?.label ?? 'Question privée'}
              </p>
            </div>

            {/* Huge High-Contrast Question Prompt */}
            {roomState.settings.showQuestionsOnPhones ? (
              <div className="shrink-0 bg-slate-900/95 border border-slate-700/80 rounded-2xl px-3.5 py-2 sm:px-5 sm:py-3.5 shadow-md">
                <p
                  className={`font-display font-extrabold text-white tracking-tight ${promptSizeClass}`}
                  style={{ textWrap: 'balance' }}
                >
                  {roomState.currentQuestion.prompt}
                </p>
              </div>
            ) : (
              <div className="shrink-0 text-center py-1">
                <p className="text-xs sm:text-sm font-semibold text-amber-300">
                  Regarde le grand écran pour lire la question
                </p>
              </div>
            )}

            {me?.eliminated ? (
              <div className="flex-1 min-h-0 flex flex-col justify-between gap-3">
                <div className="flex-1 min-h-0 flex flex-col items-center justify-center text-center bg-slate-900 border border-rose-500/40 rounded-2xl p-6">
                  <p className="text-4xl mb-2" aria-hidden="true">
                    💀
                  </p>
                  <h2 className="font-display text-2xl font-extrabold text-white">
                    Éliminé en Mort Subite !
                  </h2>
                  <p className="text-sm text-slate-300 mt-2">
                    Tu suis la fin de la partie en spectateur. Envoie des réactions !
                  </p>
                </div>
                <div className="shrink-0">
                  <ReactionBar onSend={(text) => onSend({ type: 'send_reaction', text })} />
                </div>
              </div>
            ) : me?.passedSubsidiary ? (
              <div className="flex-1 min-h-0 flex flex-col items-center justify-center text-center bg-slate-900 border border-slate-800 rounded-2xl p-6">
                <h2 className="font-display text-2xl font-extrabold text-amber-300">
                  Question passée ({me.activeShieldCurrent ? '0 pt 🛡️' : '-250 pts'})
                </h2>
                <p className="text-sm text-slate-300 mt-2">
                  {me.activeShieldCurrent
                    ? 'Bouclier actif : aucune perte de point !'
                    : 'Tu n’as pas participé : 250 pts versés dans le pot à partager.'}
                </p>
                <p className="text-xs text-slate-500 mt-3">
                  On attend les autres autour de la table...
                </p>
              </div>
            ) : me?.answeredCurrent || selectedIndex !== null ? (
              <div className="flex-1 min-h-0 flex flex-col items-center justify-center text-center bg-slate-900 border border-slate-800 rounded-2xl p-6">
                <div className="w-14 h-14 rounded-2xl bg-amber-400/20 text-amber-300 flex items-center justify-center mb-3">
                  <Check className="w-8 h-8" />
                </div>
                <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-white">
                  Réponse verrouillée !
                </h2>
                {effectiveSelected !== null && (
                  <p className="text-base sm:text-xl font-bold text-slate-200 mt-2 leading-snug">
                    <strong className="text-amber-300">
                      {ANSWER_THEMES[effectiveSelected]?.letter}
                    </strong>{' '}
                    — {roomState.currentQuestion.options[effectiveSelected]}
                  </p>
                )}
                {me?.activeShieldCurrent && (
                  <p className="mt-2.5 px-3 py-1 rounded-lg bg-emerald-500/15 border border-emerald-400/50 text-xs font-bold text-emerald-300 inline-flex items-center gap-1.5">
                    <Shield className="w-3.5 h-3.5" />
                    <span>Bouclier actif sur ce tour</span>
                  </p>
                )}
                <p className="text-xs text-slate-500 mt-4">
                  On attend les autres autour de la table...
                </p>
              </div>
            ) : (
              <div className="flex-1 min-h-0 flex flex-col gap-1.5 sm:gap-2">
                {roomState.settings.jokersEnabled &&
                  ((me?.joker5050Remaining ?? 0) > 0 ||
                    (me?.jokerShieldRemaining ?? 0) > 0 ||
                    me?.activeShieldCurrent ||
                    (me?.eliminatedOptionsCurrent?.length ?? 0) > 0) && (
                    <div className="shrink-0 grid grid-cols-2 gap-1.5 sm:gap-2">
                      <button
                        type="button"
                        disabled={
                          currentOptions.length <= 2 ||
                          (me?.joker5050Remaining ?? 0) <= 0 ||
                          (me?.eliminatedOptionsCurrent?.length ?? 0) > 0
                        }
                        onClick={() => {
                          soundEngine.playBuzzIn();
                          onSend({
                            type: 'use_joker',
                            joker: '5050',
                            questionIndex: roomState.currentQuestionIndex,
                          });
                        }}
                        className={`h-8 sm:h-9 px-2.5 rounded-xl border text-[11px] sm:text-xs font-bold inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer ${
                          (me?.eliminatedOptionsCurrent?.length ?? 0) > 0
                            ? 'bg-sky-500/20 border-sky-400/60 text-sky-200'
                            : currentOptions.length > 2 && (me?.joker5050Remaining ?? 0) > 0
                              ? 'bg-slate-900 hover:bg-sky-950/60 border-sky-500/50 text-sky-300'
                              : 'bg-slate-950 border-slate-800 text-slate-500 opacity-55 cursor-not-allowed'
                        }`}
                      >
                        <Scissors className="w-3.5 h-3.5 shrink-0" />
                        <span className="truncate">
                          {(me?.eliminatedOptionsCurrent?.length ?? 0) > 0
                            ? '50/50 actif'
                            : currentOptions.length <= 2
                              ? '50/50 (2 choix)'
                              : `50/50 (${me?.joker5050Remaining ?? 0})`}
                        </span>
                      </button>

                      <button
                        type="button"
                        disabled={
                          (me?.jokerShieldRemaining ?? 0) <= 0 ||
                          Boolean(me?.activeShieldCurrent)
                        }
                        onClick={() => {
                          soundEngine.playBuzzIn();
                          onSend({
                            type: 'use_joker',
                            joker: 'shield',
                            questionIndex: roomState.currentQuestionIndex,
                          });
                        }}
                        className={`h-8 sm:h-9 px-2.5 rounded-xl border text-[11px] sm:text-xs font-bold inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer ${
                          me?.activeShieldCurrent
                            ? 'bg-emerald-500/20 border-emerald-400/60 text-emerald-200'
                            : (me?.jokerShieldRemaining ?? 0) > 0
                              ? 'bg-slate-900 hover:bg-emerald-950/60 border-emerald-500/50 text-emerald-300'
                              : 'bg-slate-950 border-slate-800 text-slate-500 opacity-55 cursor-not-allowed'
                        }`}
                      >
                        <Shield className="w-3.5 h-3.5 shrink-0" />
                        <span className="truncate">
                          {me?.activeShieldCurrent
                            ? 'Bouclier actif'
                            : `Bouclier (${me?.jokerShieldRemaining ?? 0})`}
                        </span>
                      </button>
                    </div>
                  )}

                {/* Equal-Height Giant Answer Pads fitting 100% of remaining height (2, 3, or 4 rows) */}
                <div
                  className={`flex-1 min-h-0 grid gap-1.5 sm:gap-2.5 ${
                    currentOptions.length === 2
                      ? 'grid-rows-2'
                      : currentOptions.length === 3
                        ? 'grid-rows-3'
                        : 'grid-rows-4'
                  }`}
                >
                  {roomState.currentQuestion.options.map((opt, idx) => {
                    const theme = ANSWER_THEMES[idx];
                    const isRemoved = Boolean(
                      me?.eliminatedOptionsCurrent?.includes(idx)
                    );
                    return (
                      <button
                        key={idx}
                        type="button"
                        disabled={isRemoved}
                        onClick={() => handleTapAnswer(idx as 0 | 1 | 2 | 3)}
                        className={`${theme.bgClass} ${
                          isRemoved
                            ? 'opacity-20 grayscale pointer-events-none'
                            : `${theme.hoverClass} active:scale-[0.985] cursor-pointer`
                        } rounded-2xl px-3 sm:px-5 py-1.5 sm:py-2.5 min-h-0 h-full flex items-center gap-3 sm:gap-4 text-left transition-transform shadow-lg overflow-hidden`}
                      >
                        <div className="w-9 h-9 sm:w-11 sm:h-11 rounded-xl bg-black/25 flex items-center justify-center shrink-0">
                          <OptionShape index={idx} className="w-5 h-5 sm:w-6 sm:h-6" />
                        </div>
                        <p
                          className={`flex-1 min-w-0 font-display font-extrabold text-white break-words ${optionSizeClass} ${
                            isRemoved ? 'line-through' : ''
                          }`}
                        >
                          {roomState.settings.showQuestionsOnPhones
                            ? opt
                            : `Réponse ${theme.letter}`}
                        </p>
                      </button>
                    );
                  })}
                </div>

                {roomState.isSubsidiary && (
                  <button
                    type="button"
                    onClick={() => {
                      soundEngine.playBuzzIn();
                      onSend({
                        type: 'pass_subsidiary',
                        questionIndex: roomState.currentQuestionIndex,
                      });
                    }}
                    className="shrink-0 h-9 sm:h-11 px-3 sm:px-4 rounded-xl bg-slate-900 hover:bg-slate-800 border border-emerald-500/40 text-xs sm:text-sm font-bold text-amber-300 flex items-center justify-between gap-2 cursor-pointer"
                  >
                    <span>Passer (-250 pts au pot)</span>
                    <span className="text-[11px] text-emerald-300 font-semibold">
                      Erreur : -2 500 pts
                    </span>
                  </button>
                )}
              </div>
            )}
          </div>
        )}

        {/* QUESTION REVEAL: Each player sees ONLY their own points + the answer */}
        {!isActiveSpectator &&
          roomState.phase === 'QUESTION_REVEAL' &&
          roomState.currentQuestion &&
          roomState.revealStats && (
            <div className="flex-1 min-h-0 flex flex-col justify-between gap-3 sm:gap-4">
              <div
                className={`rounded-2xl p-4 sm:p-6 text-center border ${
                  me?.lastAnswerCorrect === true
                    ? 'bg-emerald-950/60 border-emerald-500/60'
                    : me?.passedSubsidiary
                      ? 'bg-slate-900 border-slate-700'
                      : 'bg-rose-950/50 border-rose-500/50'
                }`}
              >
                <p className="font-display text-base sm:text-xl font-black uppercase tracking-wide text-amber-300 mb-2">
                  {activeCatMeta?.label ?? 'Question privée'}
                </p>
                <div className="flex justify-center mb-2">
                  {me?.lastAnswerCorrect === true ? (
                    <div className="w-12 h-12 rounded-2xl bg-emerald-500 text-slate-950 flex items-center justify-center">
                      <Check className="w-7 h-7" />
                    </div>
                  ) : (
                    <div className="w-12 h-12 rounded-2xl bg-rose-500 text-white flex items-center justify-center">
                      <X className="w-7 h-7" />
                    </div>
                  )}
                </div>

                <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-white">
                  {me?.passedSubsidiary
                    ? 'Question passée'
                    : me?.lastAnswerCorrect === true
                      ? 'Bien joué !'
                      : me?.lastAnswerCorrect === false
                        ? 'Raté !'
                        : 'Temps écoulé !'}
                </h2>

                {me?.passedSubsidiary ? (
                  <>
                    <p className="font-mono text-xl font-extrabold text-amber-300 tabular-nums mt-1.5">
                      {me.activeShieldCurrent
                        ? '0 pt (Bouclier actif)'
                        : '-250 pts (versé dans le pot)'}
                    </p>
                    <p className="text-base sm:text-lg text-slate-200 mt-2 leading-snug">
                      Bonne réponse :{' '}
                      <strong className="text-white">
                        {roomState.currentQuestion.options[roomState.revealStats.correctIndex]}
                      </strong>
                    </p>
                  </>
                ) : me?.lastAnswerCorrect === true ? (
                  <p className="font-mono text-2xl sm:text-3xl font-extrabold text-emerald-300 tabular-nums mt-1.5">
                    {me.lastPointsEarned > 0
                      ? `+${me.lastPointsEarned.toLocaleString('fr-FR')} pts${roomState.revealStats.isSubsidiary ? ' (part du pot !)' : ''}`
                      : roomState.revealStats.isSubsidiary
                        ? '0 pt (pot vide !)'
                        : '0 pt (dernier bon !)'}
                  </p>
                ) : (
                  <>
                    {me && me.lastPointsEarned < 0 ? (
                      <p className="font-mono text-xl font-extrabold text-rose-300 tabular-nums mt-1.5">
                        {me.lastPointsEarned.toLocaleString('fr-FR')} pts
                      </p>
                    ) : me?.activeShieldCurrent ? (
                      <p className="mt-1.5 inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-emerald-500/15 border border-emerald-400/50 text-xs font-bold text-emerald-300">
                        <Shield className="w-3.5 h-3.5" />
                        <span>Bouclier actif : 0 pt perdu !</span>
                      </p>
                    ) : null}
                    <p className="text-base sm:text-lg text-slate-200 mt-2 leading-snug">
                      Bonne réponse :{' '}
                      <strong className="text-white">
                        {roomState.currentQuestion.options[roomState.revealStats.correctIndex]}
                      </strong>
                    </p>
                  </>
                )}

                {roomState.revealStats.isSubsidiary && (
                  <p className="mt-2 text-xs text-emerald-300 font-semibold tabular-nums">
                    Pot total : {roomState.revealStats.subsidiaryPot.toLocaleString('fr-FR')} pts ·{' '}
                    {roomState.revealStats.subsidiaryWinnersCount} gagnant(s)
                  </p>
                )}

                {roomState.settings.suddenDeathEnabled && me?.eliminated && (
                  <p className="mt-2.5 text-xs font-bold text-rose-300 bg-rose-950/60 border border-rose-500/40 rounded-xl px-3 py-2">
                    Tu es éliminé en Mort Subite — tu continues en spectateur !
                  </p>
                )}

                {/* Personal score card — strictly own points only */}
                <div className="mt-3 bg-black/30 rounded-xl px-3.5 py-2.5 flex items-center justify-between gap-3 text-sm">
                  <span className="text-slate-300 inline-flex items-center gap-1.5">
                    <Lock className="w-3.5 h-3.5 text-amber-400" />
                    <span>Tes points personnels</span>
                  </span>
                  <span className="font-mono text-lg font-extrabold text-amber-400 tabular-nums">
                    {(me?.score ?? 0).toLocaleString('fr-FR')} pts
                  </span>
                </div>

                {me && me.streak >= 2 && (
                  <p className="mt-2.5 text-xs font-semibold text-amber-300 inline-flex items-center gap-1">
                    <Flame className="w-4 h-4" />
                    <span>Série en cours : {me.streak} d’affilée</span>
                  </p>
                )}

                {roomState.revealStats.partyGage && (
                  <p className="mt-2.5 text-xs font-semibold text-amber-200 bg-amber-400/15 border border-amber-400/40 rounded-xl px-3 py-2">
                    Gage : {roomState.revealStats.partyGage}
                  </p>
                )}

                <p className="mt-3 text-sm text-slate-200 bg-black/25 rounded-xl p-3">
                  {roomState.revealStats.punchline}
                </p>
              </div>

              <div className="shrink-0">
                <ReactionBar onSend={(text) => onSend({ type: 'send_reaction', text })} />
              </div>
            </div>
          )}

        {/* LEADERBOARD (only if intermediate leaderboard is enabled) & PODIUM */}
        {!isActiveSpectator &&
          (roomState.phase === 'LEADERBOARD' || roomState.phase === 'PODIUM') && (
          <div className="flex-1 flex flex-col justify-between gap-5">
            <div
              className={`rounded-2xl p-6 text-center border ${
                roomState.phase === 'PODIUM' && isWinner
                  ? 'bg-amber-400/15 border-amber-400/70'
                  : roomState.phase === 'PODIUM' && isLoser
                    ? 'bg-rose-950/40 border-rose-500/50'
                    : 'bg-slate-900 border-slate-800'
              }`}
            >
              <div className="flex justify-center mb-2 text-amber-400">
                {roomState.phase === 'PODIUM' && isWinner ? (
                  <Crown className="w-9 h-9 text-amber-400" />
                ) : roomState.phase === 'PODIUM' && isLoser ? (
                  <span className="text-4xl" aria-hidden="true">
                    🍺
                  </span>
                ) : (
                  <Trophy className="w-8 h-8" />
                )}
              </div>
              <h2 className="font-display text-2xl font-extrabold text-white">
                {roomState.phase === 'PODIUM'
                  ? isWinner
                    ? 'Champion de la table !'
                    : isLoser
                      ? `Tu finis dernier (${myRank}e) !`
                      : `Tu finis ${myRank}e de la table !`
                  : `Tu es ${myRank}e au classement`}
              </h2>
              {roomState.phase === 'PODIUM' && (isWinner || isLoser) && (
                <div className="mt-2 flex flex-wrap items-center justify-center gap-2">
                  <span
                    className={`text-xs font-semibold ${
                      isWinner ? 'text-amber-300' : 'text-rose-300'
                    }`}
                  >
                    {isWinner
                      ? '1er du classement · Tournée offerte par la maison !'
                      : 'Bon dernier · C’est toi qui paies la tournée !'}
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      isWinner ? soundEngine.playWinner() : soundEngine.playLoser()
                    }
                    className="px-2.5 py-1 rounded-lg bg-slate-950/80 border border-slate-700 text-[11px] font-semibold text-slate-200 hover:text-white inline-flex items-center gap-1 cursor-pointer"
                  >
                    <Volume2 className="w-3 h-3 text-amber-400" />
                    <span>Rejouer le son</span>
                  </button>
                </div>
              )}
              <p className="font-mono text-2xl font-bold text-amber-400 tabular-nums mt-1">
                {(me?.score ?? 0).toLocaleString('fr-FR')} pts
              </p>
              {hasSessionScore && (
                <p className="text-xs font-mono font-bold text-slate-300 mt-1 tabular-nums">
                  Total soirée : {(me?.sessionScore ?? 0).toLocaleString('fr-FR')} pts
                </p>
              )}

              {roomState.settings.teamMode && (
                <div className="mt-4 space-y-2 text-left">
                  <p className="text-xs font-semibold text-slate-400">
                    Classement des équipes
                  </p>
                  {teamStandings.map((entry, idx) => (
                    <div
                      key={entry.team.id}
                      className={`flex items-center justify-between px-3.5 py-2.5 rounded-xl text-sm border ${
                        me?.teamId === entry.team.id
                          ? 'bg-amber-400/15 border-amber-400/50 text-white font-bold'
                          : 'bg-slate-950/60 border-slate-800 text-slate-300'
                      }`}
                    >
                      <span>
                        <span className="font-mono text-slate-400 mr-2 tabular-nums">
                          {idx + 1}.
                        </span>
                        {entry.team.emoji} {entry.team.name}
                      </span>
                      <span className="font-mono tabular-nums">
                        {(entry.totalScore ?? 0).toLocaleString('fr-FR')} pts
                      </span>
                    </div>
                  ))}
                </div>
              )}

              <div className="mt-5 space-y-2 text-left">
                {roomState.players.slice(0, 5).map((p, idx) => (
                  <div
                    key={p.id}
                    className={`flex items-center justify-between px-3.5 py-2.5 rounded-xl text-sm ${
                      p.id === playerId
                        ? 'bg-amber-400/15 border border-amber-400/50 text-white font-bold'
                        : 'bg-slate-950/60 text-slate-300'
                    }`}
                  >
                    <span className="flex items-center gap-2 min-w-0">
                      <span className="font-mono text-slate-400 tabular-nums shrink-0">
                        {idx + 1}.
                      </span>
                      <PlayerAvatar avatar={p.avatar} alt={p.name} size="xs" />
                      <span className="truncate">{p.name}</span>
                    </span>
                    <span className="font-mono tabular-nums shrink-0">
                      {(p.score ?? 0).toLocaleString('fr-FR')}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {roomState.phase === 'PODIUM' &&
              roomState.podiumQuestions &&
              roomState.podiumQuestions.length > 0 && (
                <PodiumReviewSection
                  questions={roomState.podiumQuestions}
                  answerHistory={me?.answerHistory}
                />
              )}

            <ReactionBar onSend={(text) => onSend({ type: 'send_reaction', text })} />
          </div>
        )}
      </main>

      {!isActiveQuestionView && (
        <footer className="border-t border-slate-800/70 py-3 px-4 text-center text-[11px] text-slate-400 shrink-0">
          Oufti BarakQuiz by Doudou
        </footer>
      )}

      <ModeRulesModal
        open={rulesModalOpen}
        onClose={() => setRulesModalOpen(false)}
        initialGame={rulesModalGame}
      />
    </div>
  );
}
