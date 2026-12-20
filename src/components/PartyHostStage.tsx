import { useEffect, useRef, useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  Check,
  Clock,
  Crown,
  GitMerge,
  Mic,
  Moon,
  Play,
  RefreshCw,
  RotateCcw,
  Scale,
  Scissors,
  Skull,
  Sparkles,
  Sun,
  Trophy,
  Users,
  Volume2,
  Vote,
} from 'lucide-react';
import {
  IMPOSTEUR_ROLES_META,
  LOUP_GAROU_ROLES_META,
  QS_CATEGORY_GROUPS,
  findMoutonMergeSuggestions,
} from '../../shared/partyData';
import type {
  ClientMessage,
  CodenamesCardColor,
  CodenamesPublicState,
  ImposteurPublicState,
  LoupGarouPublicState,
  MoutonPublicState,
  QuiSuisJePublicState,
  RoomPublicState,
} from '../../shared/types';
import { soundEngine } from '../lib/sound';
import { CodeBarakGuideModal, type CbGuideTab } from './CodeBarakGuideModal';
import { LoupGarouGuideModal, type LgGuideTab } from './LoupGarouGuideModal';
import { NewPartyHostStage } from './NewPartyHostStages';
import { PlayerAvatar } from './PlayerAvatar';

interface PartyHostStageProps {
  roomState: RoomPublicState;
  serverOffsetMs?: number;
  muted?: boolean;
  readOnlyTv?: boolean;
  onSend: (msg: ClientMessage) => void;
}

function useLiveCountdownSec(
  endsAt: number | null | undefined,
  serverOffsetMs = 0
): number | null {
  const [nowMs, setNowMs] = useState(() => Date.now());

  useEffect(() => {
    if (!endsAt) return;
    setNowMs(Date.now());
    const id = window.setInterval(() => {
      setNowMs(Date.now());
    }, 150);
    return () => window.clearInterval(id);
  }, [endsAt]);

  if (!endsAt) return null;
  const remaining = Math.ceil((endsAt - (nowMs + serverOffsetMs)) / 1000);
  return Math.max(0, remaining);
}

function getCardColorClass(color: CodenamesCardColor | null, isRevealed: boolean) {
  if (!color) {
    return 'bg-slate-900 border-slate-700/80 text-white';
  }
  const opacity = isRevealed ? '' : 'opacity-90 ring-1 ring-white/20';
  if (color === 'red') {
    return `bg-rose-600/90 border-rose-400 text-white ${opacity}`;
  }
  if (color === 'blue') {
    return `bg-sky-600/90 border-sky-400 text-white ${opacity}`;
  }
  if (color === 'assassin') {
    return `bg-slate-950 border-rose-500 text-rose-300 ${opacity}`;
  }
  return `bg-amber-900/50 border-amber-500/50 text-amber-100 ${opacity}`;
}

function MoutonHostArena({
  roomState,
  m,
  serverOffsetMs = 0,
  readOnlyTv = false,
  onSend,
}: {
  roomState: RoomPublicState;
  m: MoutonPublicState;
  serverOffsetMs?: number;
  readOnlyTv?: boolean;
  onSend: (msg: ClientMessage) => void;
}) {
  const [selectedSourceId, setSelectedSourceId] = useState<string | null>(null);
  const secondsLeft = useLiveCountdownSec(
    m.stage === 'WRITING' ? m.stageEndsAt : null,
    serverOffsetMs
  );
  const blackSheepPlayer = m.blackSheepPlayerId
    ? roomState.players.find((p) => p.id === m.blackSheepPlayerId) ?? null
    : null;
  const sortedPlayers = [...roomState.players].sort((a, b) => b.score - a.score);

  const handleGroupClick = (groupId: string) => {
    if (readOnlyTv || m.stage !== 'GROUPING') return;
    if (!selectedSourceId) {
      setSelectedSourceId(groupId);
      return;
    }
    if (selectedSourceId === groupId) {
      setSelectedSourceId(null);
      return;
    }
    onSend({
      type: 'mouton_merge_groups',
      sourceGroupId: selectedSourceId,
      targetGroupId: groupId,
    });
    setSelectedSourceId(null);
  };

  return (
    <div className="flex-1 flex flex-col gap-6">
      {/* Top Arena Status */}
      <div className="flex flex-wrap items-center justify-between gap-4 bg-slate-900/90 border border-emerald-500/30 rounded-2xl px-5 py-3.5">
        <div className="flex flex-wrap items-center gap-3">
          <span className="font-display text-lg font-extrabold text-emerald-400">
            🐑 Mouton Baraki
          </span>
          <span className="text-slate-600" aria-hidden="true">
            ·
          </span>
          <span className="font-mono text-sm font-bold text-white tabular-nums">
            Manche {Math.min(m.roundIndex + 1, m.totalRounds)} / {m.totalRounds}
          </span>
          <span className="text-slate-600" aria-hidden="true">
            ·
          </span>
          <span className="text-xs font-semibold text-slate-300 tabular-nums">
            Objectif : {m.targetScore} pts
          </span>
          {secondsLeft !== null && (
            <span
              className={`px-2.5 py-1 rounded-lg border font-mono text-xs font-extrabold tabular-nums inline-flex items-center gap-1.5 ${
                secondsLeft <= 5
                  ? 'bg-rose-500/20 border-rose-400/60 text-rose-200 animate-pulse'
                  : 'bg-emerald-500/15 border-emerald-400/40 text-emerald-200'
              }`}
            >
              <Clock className="w-3.5 h-3.5" />
              <span>{secondsLeft} s</span>
            </span>
          )}
        </div>

        <div className="flex items-center gap-2 text-xs font-semibold">
          {blackSheepPlayer ? (
            <span className="px-3 py-1.5 rounded-xl bg-slate-950 border border-rose-500/40 text-rose-200 inline-flex items-center gap-2">
              <span aria-hidden="true">🖤</span>
              <span>Mouton Noir actuel : {blackSheepPlayer.name}</span>
            </span>
          ) : (
            <span className="text-slate-400">Aucun Mouton Noir pour l’instant</span>
          )}
        </div>
      </div>

      {/* WRITING STAGE */}
      {m.stage === 'WRITING' && (
        <div className="flex-1 grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-8 bg-slate-900 border border-slate-800 rounded-3xl p-6 sm:p-10 space-y-6 text-center">
            <p className="text-xs font-mono font-bold text-emerald-400 uppercase tracking-wider">
              {m.promptTheme}
            </p>
            <h1
              className="font-display text-3xl sm:text-5xl font-extrabold text-white leading-tight"
              style={{ textWrap: 'balance' }}
            >
              {m.prompt}
            </h1>
            <p className="text-sm sm:text-base text-slate-300 max-w-xl mx-auto">
              Chaque joueur écrit sa réponse en secret sur son téléphone. Visez la même
              idée que la majorité… sans finir tout seul !
            </p>

            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3 pt-2">
              {roomState.players
                .filter((p) => !p.spectator)
                .map((p) => {
                  const done = m.submittedPlayerIds.includes(p.id);
                  return (
                    <div
                      key={p.id}
                      className={`px-3 py-2.5 rounded-2xl border flex items-center gap-2.5 transition-colors ${
                        done
                          ? 'bg-emerald-950/60 border-emerald-500/60 text-white'
                          : 'bg-slate-950/60 border-slate-800 text-slate-400'
                      }`}
                    >
                      <PlayerAvatar avatar={p.avatar} alt={p.name} size="sm" />
                      <span className="text-xs font-bold truncate flex-1 text-left">
                        {p.name}
                      </span>
                      {done && <Check className="w-4 h-4 text-emerald-400 shrink-0" />}
                    </div>
                  );
                })}
            </div>

            {!readOnlyTv && (
              <div className="pt-2 flex justify-center">
                <button
                  type="button"
                  disabled={m.submittedPlayerIds.length === 0}
                  onClick={() => onSend({ type: 'mouton_open_grouping' })}
                  className="min-h-[50px] px-6 py-3 rounded-xl bg-emerald-400 hover:bg-emerald-300 disabled:bg-slate-800 disabled:text-slate-500 text-slate-950 font-display text-base font-extrabold inline-flex items-center gap-2 cursor-pointer"
                >
                  <GitMerge className="w-5 h-5" />
                  <span>
                    Passer au regroupement ({m.submittedPlayerIds.length}/
                    {roomState.players.filter((p) => !p.spectator).length})
                  </span>
                </button>
              </div>
            )}
          </div>

          {/* Live Scoreboard */}
          <div className="lg:col-span-4 bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-3">
            <h2 className="font-display text-lg font-bold text-white">
              Score du troupeau
            </h2>
            <div className="space-y-2">
              {sortedPlayers.map((p, idx) => (
                <div
                  key={p.id}
                  className="flex items-center justify-between gap-2 px-3 py-2 rounded-xl bg-slate-950/70 border border-slate-800 text-sm"
                >
                  <div className="flex items-center gap-2 min-w-0">
                    <span className="font-mono text-xs text-slate-500 w-5 tabular-nums">
                      {idx + 1}.
                    </span>
                    <PlayerAvatar avatar={p.avatar} alt={p.name} size="xs" />
                    <span className="truncate font-semibold text-white">
                      {p.name}
                      {m.blackSheepPlayerId === p.id ? ' 🖤' : ''}
                    </span>
                  </div>
                  <span className="font-mono font-bold text-emerald-400 tabular-nums shrink-0">
                    {p.score} pt{p.score > 1 ? 's' : ''}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* GROUPING STAGE */}
      {m.stage === 'GROUPING' && (() => {
        const mergeSuggestions = findMoutonMergeSuggestions(m.groups);
        const suggestedGroupIds = new Set(
          mergeSuggestions.flatMap((s) => [s.sourceGroupId, s.targetGroupId])
        );
        return (
        <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 sm:p-8 space-y-6">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <p className="text-xs font-mono font-bold text-emerald-400">
                Arbitrage du troupeau · {m.prompt}
              </p>
              <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-white mt-1">
                {readOnlyTv
                  ? 'L’animateur regroupe les réponses identiques…'
                  : 'Fusionne les réponses qui veulent dire la même chose'}
              </h2>
              <p className="text-sm text-slate-300 mt-1">
                {readOnlyTv
                  ? 'Le verdict du troupeau va bientôt tomber sur le grand écran.'
                  : selectedSourceId
                    ? 'Clique sur une deuxième carte pour fusionner les deux réponses ensemble (ou reclique dessus pour annuler).'
                    : 'Les orthographes différentes et mots quasi identiques sont déjà pré-regroupés. Clique deux cartes pour les fusionner ou ✂️ pour séparer.'}
              </p>
            </div>

            {!readOnlyTv && (
              <button
                type="button"
                onClick={() => {
                  setSelectedSourceId(null);
                  onSend({ type: 'mouton_finalize_round' });
                }}
                className="min-h-[50px] px-6 py-3 rounded-xl bg-emerald-400 hover:bg-emerald-300 text-slate-950 font-display text-base font-extrabold inline-flex items-center gap-2 whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Check className="w-5 h-5" />
                <span>Valider les groupes &amp; révéler</span>
              </button>
            )}
          </div>

          {!readOnlyTv && mergeSuggestions.length > 0 && (
            <div className="rounded-2xl bg-amber-950/35 border border-amber-400/45 p-4 space-y-2.5">
              <p className="text-xs font-bold text-amber-300">
                Presque le même mot détecté — clique pour fusionner en 1 coup :
              </p>
              <div className="flex flex-wrap gap-2">
                {mergeSuggestions.map((s) => (
                  <button
                    key={`${s.sourceGroupId}-${s.targetGroupId}`}
                    type="button"
                    onClick={() => {
                      setSelectedSourceId(null);
                      onSend({
                        type: 'mouton_merge_groups',
                        sourceGroupId: s.sourceGroupId,
                        targetGroupId: s.targetGroupId,
                      });
                    }}
                    className="min-h-[38px] px-3 py-1.5 rounded-xl bg-amber-400/15 hover:bg-amber-400/25 border border-amber-400/50 text-xs font-bold text-amber-100 inline-flex items-center gap-1.5 cursor-pointer"
                  >
                    <GitMerge className="w-3.5 h-3.5 text-amber-300 shrink-0" />
                    <span>
                      Fusionner « {s.targetLabel} » + « {s.sourceLabel} »
                    </span>
                  </button>
                ))}
              </div>
            </div>
          )}

          {m.groups.length === 0 ? (
            <p className="text-center py-8 text-slate-400">
              Aucune réponse reçue sur cette manche.
            </p>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {m.groups.map((grp) => {
                const isSelected = selectedSourceId === grp.id;
                const isSuggested = suggestedGroupIds.has(grp.id);
                return (
                  <div
                    key={grp.id}
                    onClick={() => handleGroupClick(grp.id)}
                    role="button"
                    tabIndex={0}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        handleGroupClick(grp.id);
                      }
                    }}
                    className={`rounded-2xl p-4 border text-left transition-all cursor-pointer space-y-3 ${
                      isSelected
                        ? 'bg-emerald-950/60 border-emerald-400 ring-2 ring-emerald-400/60'
                        : isSuggested
                          ? 'bg-slate-950/85 border-amber-400/60 hover:border-amber-300'
                          : selectedSourceId
                            ? 'bg-slate-950/80 border-slate-700 hover:border-emerald-400/70'
                            : 'bg-slate-950/80 border-slate-800 hover:border-slate-600'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <h3 className="font-display text-xl font-extrabold text-white break-words">
                        « {grp.label} »
                      </h3>
                      <span className="font-mono text-sm font-extrabold text-emerald-400 tabular-nums shrink-0">
                        {grp.entries.length} vote{grp.entries.length > 1 ? 's' : ''}
                      </span>
                    </div>

                    <div className="flex flex-wrap gap-2">
                      {grp.entries.map((entry) => (
                        <div
                          key={entry.playerId}
                          className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl bg-slate-900 border border-slate-700/80 text-xs text-slate-200"
                        >
                          <PlayerAvatar
                            avatar={entry.playerAvatar}
                            alt={entry.playerName}
                            size="xs"
                          />
                          <span className="font-semibold">{entry.playerName}</span>
                          {entry.rawAnswer !== grp.label && (
                            <span className="text-slate-400">({entry.rawAnswer})</span>
                          )}
                          {!readOnlyTv && grp.entries.length > 1 && (
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                setSelectedSourceId(null);
                                onSend({
                                  type: 'mouton_split_entry',
                                  groupId: grp.id,
                                  playerId: entry.playerId,
                                });
                              }}
                              title={`Séparer ${entry.playerName} dans sa propre carte`}
                              className="ml-1 text-slate-400 hover:text-amber-300 p-0.5 cursor-pointer"
                            >
                              <Scissors className="w-3.5 h-3.5" />
                            </button>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
        );
      })()}

      {/* REVEAL STAGE */}
      {m.stage === 'REVEAL' && (
        <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 sm:p-8 space-y-6">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <p className="text-xs font-mono font-bold text-emerald-400">
                Verdict du troupeau · {m.prompt}
              </p>
              <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-white mt-1">
                {m.roundWinnersIds.length > 0
                  ? 'Le troupeau a parlé (+1 pt pour la majorité) !'
                  : 'Égalité parfaite ou trop dispersés — aucun point distribué !'}
              </h2>
            </div>

            {!readOnlyTv && (
              <button
                type="button"
                onClick={() => onSend({ type: 'mouton_next_round' })}
                className="min-h-[50px] px-6 py-3 rounded-xl bg-emerald-400 hover:bg-emerald-300 text-slate-950 font-display text-base font-extrabold inline-flex items-center gap-2 whitespace-nowrap shrink-0 cursor-pointer"
              >
                <span>
                  {m.roundIndex + 1 >= m.totalRounds ? 'Voir le Podium' : 'Manche suivante'}
                </span>
              </button>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {m.groups.map((grp) => (
              <div
                key={grp.id}
                className={`rounded-2xl p-5 border space-y-3 ${
                  grp.isMajority
                    ? 'bg-emerald-950/50 border-emerald-400'
                    : grp.isBlackSheep
                      ? 'bg-rose-950/40 border-rose-500/70'
                      : 'bg-slate-950/70 border-slate-800'
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <h3 className="font-display text-xl font-extrabold text-white">
                    « {grp.label} »
                  </h3>
                  <span
                    className={`text-xs font-bold shrink-0 ${
                      grp.isMajority
                        ? 'text-emerald-300'
                        : grp.isBlackSheep
                          ? 'text-rose-300'
                          : 'text-slate-400'
                    }`}
                  >
                    {grp.isMajority
                      ? '+1 pt troupeau'
                      : grp.isBlackSheep
                        ? '🖤 Mouton Noir !'
                        : `${grp.entries.length} joueur(s)`}
                  </span>
                </div>

                <div className="flex flex-wrap gap-2">
                  {grp.entries.map((entry) => (
                    <div
                      key={entry.playerId}
                      className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-xl bg-slate-900/90 border border-slate-700/70 text-xs text-slate-100"
                    >
                      <PlayerAvatar
                        avatar={entry.playerAvatar}
                        alt={entry.playerName}
                        size="xs"
                      />
                      <span className="font-semibold">{entry.playerName}</span>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* PODIUM STAGE */}
      {m.stage === 'PODIUM' && (
        <div className="bg-slate-900 border border-emerald-400/50 rounded-3xl p-6 sm:p-10 text-center space-y-6">
          <div className="flex justify-center">
            <div className="w-16 h-16 rounded-2xl bg-emerald-400/20 text-emerald-300 flex items-center justify-center">
              <Trophy className="w-9 h-9" />
            </div>
          </div>
          <div>
            <p className="text-xs font-mono font-bold text-emerald-400">
              Fin de partie · Mouton Baraki
            </p>
            <h1 className="font-display text-3xl sm:text-5xl font-extrabold text-white mt-2">
              {m.winnerIds.length > 0
                ? `Victoire de ${m.winnerIds
                    .map((id) => roomState.players.find((p) => p.id === id)?.name)
                    .filter(Boolean)
                    .join(' & ')} !`
                : 'Partie terminée !'}
            </h1>
            {blackSheepPlayer && (
              <p className="text-sm text-rose-300 mt-2 font-semibold">
                🖤 {blackSheepPlayer.name} repart avec le Mouton Noir et perd son droit au
                trophée !
              </p>
            )}
          </div>

          <div className="max-w-xl mx-auto space-y-2 text-left">
            {sortedPlayers.map((p, idx) => {
              const isWinner = m.winnerIds.includes(p.id);
              const hasSheep = m.blackSheepPlayerId === p.id;
              return (
                <div
                  key={p.id}
                  className={`flex items-center justify-between gap-3 px-4 py-3 rounded-2xl border ${
                    isWinner
                      ? 'bg-emerald-500/15 border-emerald-400 text-white'
                      : hasSheep
                        ? 'bg-rose-950/40 border-rose-500/50 text-rose-100'
                        : 'bg-slate-950/70 border-slate-800 text-slate-200'
                  }`}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <span className="font-mono text-sm font-bold text-slate-400 w-6 tabular-nums">
                      {idx + 1}.
                    </span>
                    <PlayerAvatar avatar={p.avatar} alt={p.name} size="sm" />
                    <span className="font-bold truncate">
                      {p.name}
                      {isWinner ? ' 👑' : hasSheep ? ' 🖤 Mouton Noir' : ''}
                    </span>
                  </div>
                  <span className="font-mono font-extrabold text-emerald-400 tabular-nums shrink-0">
                    {p.score} pt{p.score > 1 ? 's' : ''}
                  </span>
                </div>
              );
            })}
          </div>

          {!readOnlyTv && (
            <div className="flex flex-wrap justify-center gap-3 pt-2">
              <button
                type="button"
                onClick={() => onSend({ type: 'start_game' })}
                className="min-h-[48px] px-5 py-3 rounded-xl bg-emerald-400 hover:bg-emerald-300 text-slate-950 font-display font-extrabold inline-flex items-center gap-2 cursor-pointer"
              >
                <RotateCcw className="w-4 h-4" />
                <span>Rejouer Mouton Mouton</span>
              </button>
              <button
                type="button"
                onClick={() => onSend({ type: 'restart_game' })}
                className="min-h-[48px] px-5 py-3 rounded-xl bg-slate-800 hover:bg-slate-700 text-white font-semibold inline-flex items-center gap-2 cursor-pointer"
              >
                <span>Changer de jeu au salon</span>
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

function CodenamesHostArena({
  roomState,
  cn,
  serverOffsetMs = 0,
  readOnlyTv = false,
  onSend,
}: {
  roomState: RoomPublicState;
  cn: CodenamesPublicState;
  serverOffsetMs?: number;
  readOnlyTv?: boolean;
  onSend: (msg: ClientMessage) => void;
}) {
  const [cbGuideOpen, setCbGuideOpen] = useState(false);
  const [cbGuideTab, setCbGuideTab] = useState<CbGuideTab>('walkthrough');
  const redPlayers = roomState.players.filter((p) => p.partyTeam === 'red');
  const bluePlayers = roomState.players.filter((p) => p.partyTeam === 'blue');
  const turnSecondsLeft = useLiveCountdownSec(
    cn.stage === 'CLUE' || cn.stage === 'GUESS' ? cn.stageEndsAt : null,
    serverOffsetMs
  );

  const isRedTurn = cn.turnTeam === 'red';
  const remainingGuesses = Math.max(0, cn.maxGuessesThisTurn - cn.guessesUsedThisTurn);

  return (
    <div className="flex-1 flex flex-col gap-5">
      {/* Top Bar with Demo & Rules access */}
      <div className="flex flex-wrap items-center justify-between gap-3 bg-slate-900/90 border border-sky-500/35 rounded-2xl px-5 py-3">
        <span className="font-display text-base sm:text-lg font-extrabold text-white">
          🕵️ Code Barak · Grille 5×5
        </span>
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => {
              setCbGuideTab('walkthrough');
              setCbGuideOpen(true);
            }}
            className="min-h-[36px] px-3 py-1.5 rounded-xl bg-sky-500/20 hover:bg-sky-500/30 border border-sky-400/50 text-xs font-extrabold text-sky-100 inline-flex items-center gap-1.5 whitespace-nowrap cursor-pointer"
          >
            <Play className="w-3.5 h-3.5 text-sky-300" />
            <span>Partie explicative</span>
          </button>
          <button
            type="button"
            onClick={() => {
              setCbGuideTab('roles');
              setCbGuideOpen(true);
            }}
            className="min-h-[36px] px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-xs font-bold text-slate-200 inline-flex items-center gap-1.5 whitespace-nowrap cursor-pointer"
          >
            <BookOpen className="w-3.5 h-3.5 text-amber-300" />
            <span>Rôles &amp; Cartes</span>
          </button>
        </div>
      </div>

      {/* Top Scoreboard & Active Clue Bar */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch">
        <div className="lg:col-span-3 bg-rose-950/50 border border-rose-500/50 rounded-2xl px-5 py-3.5 flex items-center justify-between">
          <div>
            <p className="text-xs font-bold text-rose-300">Équipe Rouge</p>
            <p className="text-xs text-rose-200/80">{redPlayers.length} joueur(s)</p>
          </div>
          <span className="font-mono text-3xl font-extrabold text-white tabular-nums">
            {cn.redRemaining}
          </span>
        </div>

        <div
          className={`lg:col-span-6 rounded-2xl px-5 py-3.5 border flex flex-col justify-center text-center ${
            cn.stage === 'PODIUM'
              ? 'bg-slate-900 border-amber-400/60'
              : isRedTurn
                ? 'bg-rose-950/35 border-rose-500/60'
                : 'bg-sky-950/35 border-sky-500/60'
          }`}
        >
          {cn.stage === 'PODIUM' ? (
            <>
              <p className="text-xs font-mono font-bold text-amber-300">
                Fin de manche · Code Barak
              </p>
              <p className="font-display text-xl sm:text-2xl font-extrabold text-white">
                {cn.winnerTeam === 'red' ? '🔴 Victoire Rouge !' : '🔵 Victoire Bleue !'}
              </p>
              {cn.winReason && (
                <p className="text-xs text-slate-300 mt-0.5">{cn.winReason}</p>
              )}
            </>
          ) : cn.stage === 'CLUE' ? (
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="text-left flex-1 min-w-0">
                <div className="flex items-center gap-2">
                  <p className="text-xs font-semibold text-slate-300">
                    Tour de l’équipe{' '}
                    <strong className={isRedTurn ? 'text-rose-300' : 'text-sky-300'}>
                      {isRedTurn ? 'Rouge' : 'Bleue'}
                    </strong>
                  </p>
                  {turnSecondsLeft !== null && (
                    <span
                      className={`px-2 py-0.5 rounded-md font-mono text-xs font-extrabold tabular-nums ${
                        turnSecondsLeft <= 10
                          ? 'bg-rose-500/25 text-rose-200'
                          : 'bg-slate-800 text-amber-300'
                      }`}
                    >
                      ⏱️ {turnSecondsLeft} s
                    </span>
                  )}
                </div>
                <p className="font-display text-xl font-extrabold text-white">
                  Le Maître-Espion prépare son indice sur son téléphone…
                </p>
              </div>
              {!readOnlyTv && (
                <button
                  type="button"
                  onClick={() => onSend({ type: 'codenames_end_turn' })}
                  className="min-h-[40px] px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-600 text-xs font-bold text-white cursor-pointer whitespace-nowrap"
                >
                  Passer le tour
                </button>
              )}
            </div>
          ) : (
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="text-left">
                <div className="flex items-center gap-2">
                  <p className="text-xs font-semibold text-slate-300">
                    Indice {isRedTurn ? 'Rouge' : 'Bleu'} · Encore{' '}
                    <strong className="font-mono tabular-nums text-white">
                      {remainingGuesses}
                    </strong>{' '}
                    essai(s)
                  </p>
                  {turnSecondsLeft !== null && (
                    <span
                      className={`px-2 py-0.5 rounded-md font-mono text-[11px] font-extrabold tabular-nums ${
                        turnSecondsLeft <= 10
                          ? 'bg-rose-500/25 text-rose-200'
                          : 'bg-slate-800 text-amber-300'
                      }`}
                    >
                      ⏱️ {turnSecondsLeft} s
                    </span>
                  )}
                </div>
                <p className="font-display text-2xl sm:text-3xl font-black text-white tracking-wide">
                  {cn.clueWord} ·{' '}
                  <span className="font-mono text-amber-300">{cn.clueCount}</span>
                </p>
              </div>
              {!readOnlyTv && (
                <button
                  type="button"
                  onClick={() => onSend({ type: 'codenames_end_turn' })}
                  className="min-h-[40px] px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-600 text-xs font-bold text-white cursor-pointer whitespace-nowrap"
                >
                  Fin du tour
                </button>
              )}
            </div>
          )}
        </div>

        <div className="lg:col-span-3 bg-sky-950/50 border border-sky-500/50 rounded-2xl px-5 py-3.5 flex items-center justify-between">
          <div>
            <p className="text-xs font-bold text-sky-300">Équipe Bleue</p>
            <p className="text-xs text-sky-200/80">{bluePlayers.length} joueur(s)</p>
          </div>
          <span className="font-mono text-3xl font-extrabold text-white tabular-nums">
            {cn.blueRemaining}
          </span>
        </div>
      </div>

      {/* Main Board + Sidebar */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-8 bg-slate-900 border border-slate-800 rounded-3xl p-4 sm:p-6">
          <div className="grid grid-cols-5 gap-2 sm:gap-3">
            {cn.cards.map((card, idx) => {
              const displayColor =
                card.revealed
                  ? card.revealedColor
                  : cn.stage === 'PODIUM' && cn.fullColorsOnPodium
                    ? cn.fullColorsOnPodium[idx]
                    : null;
              return (
                <div
                  key={`${cn.boardId}-${idx}`}
                  className={`min-h-[64px] sm:min-h-[82px] rounded-2xl border p-2 flex flex-col items-center justify-center text-center transition-all ${getCardColorClass(
                    displayColor,
                    card.revealed
                  )}`}
                >
                  <span className="font-display text-xs sm:text-base font-extrabold tracking-tight break-words leading-tight">
                    {card.word}
                  </span>
                  {displayColor === 'assassin' && (
                    <span className="text-xs mt-1" aria-hidden="true">
                      💀
                    </span>
                  )}
                </div>
              );
            })}
          </div>

          {!readOnlyTv && cn.stage === 'PODIUM' && (
            <div className="mt-6 flex flex-wrap justify-center gap-3">
              <button
                type="button"
                onClick={() => onSend({ type: 'codenames_start_board' })}
                className="min-h-[48px] px-5 py-2.5 rounded-xl bg-sky-400 hover:bg-sky-300 text-slate-950 font-display font-extrabold inline-flex items-center gap-2 cursor-pointer"
              >
                <RotateCcw className="w-4 h-4" />
                <span>Nouvelle grille 5×5</span>
              </button>
              <button
                type="button"
                onClick={() => onSend({ type: 'restart_game' })}
                className="min-h-[48px] px-5 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-white font-semibold cursor-pointer"
              >
                Changer de jeu au salon
              </button>
            </div>
          )}
        </div>

        {/* Teams & Activity Feed */}
        <div className="lg:col-span-4 space-y-4">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <h3 className="font-display text-base font-bold text-white flex items-center gap-2">
                <Users className="w-4 h-4 text-sky-400" />
                <span>Espions &amp; Agents</span>
              </h3>
              {!readOnlyTv &&
                (redPlayers.length === 0 ||
                  bluePlayers.length === 0 ||
                  !redPlayers.some((p) => p.partyRole === 'spymaster') ||
                  !bluePlayers.some((p) => p.partyRole === 'spymaster')) && (
                  <button
                    type="button"
                    onClick={() => onSend({ type: 'codenames_balance_teams' })}
                    className="px-2.5 py-1 rounded-lg bg-sky-400 hover:bg-sky-300 text-slate-950 text-[11px] font-extrabold cursor-pointer"
                  >
                    🎲 Équilibrer
                  </button>
                )}
            </div>
            {(redPlayers.length === 0 ||
              bluePlayers.length === 0 ||
              !redPlayers.some((p) => p.partyRole === 'spymaster') ||
              !bluePlayers.some((p) => p.partyRole === 'spymaster')) && (
              <p className="px-2.5 py-1.5 rounded-lg bg-amber-500/15 border border-amber-400/40 text-[11px] font-semibold text-amber-200">
                ⚠️ Une équipe manque de joueur ou de Maître-Espion — clique sur Équilibrer.
              </p>
            )}
            <div className="grid grid-cols-2 gap-3 text-xs">
              <div className="space-y-1.5">
                <p className="font-bold text-rose-300">Rouges</p>
                {redPlayers.map((p) => (
                  <div
                    key={p.id}
                    className="flex items-center gap-1.5 px-2 py-1.5 rounded-lg bg-rose-950/40 border border-rose-500/30 text-slate-100"
                  >
                    <PlayerAvatar avatar={p.avatar} alt={p.name} size="xs" />
                    <span className="truncate font-semibold flex-1">{p.name}</span>
                    {p.partyRole === 'spymaster' && (
                      <span title="Maître-Espion" className="text-amber-300 shrink-0">
                        🕶️
                      </span>
                    )}
                  </div>
                ))}
              </div>

              <div className="space-y-1.5">
                <p className="font-bold text-sky-300">Bleus</p>
                {bluePlayers.map((p) => (
                  <div
                    key={p.id}
                    className="flex items-center gap-1.5 px-2 py-1.5 rounded-lg bg-sky-950/40 border border-sky-500/30 text-slate-100"
                  >
                    <PlayerAvatar avatar={p.avatar} alt={p.name} size="xs" />
                    <span className="truncate font-semibold flex-1">{p.name}</span>
                    {p.partyRole === 'spymaster' && (
                      <span title="Maître-Espion" className="text-amber-300 shrink-0">
                        🕶️
                      </span>
                    )}
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 space-y-2.5">
            <h3 className="font-display text-sm font-bold text-slate-300">
              Journal de mission
            </h3>
            <div className="space-y-1.5 max-h-60 overflow-y-auto pr-1 text-xs">
              {[...cn.logs].reverse().map((log, i) => (
                <div
                  key={i}
                  className={`px-3 py-2 rounded-xl border ${
                    log.team === 'red'
                      ? 'bg-rose-950/30 border-rose-500/30 text-rose-100'
                      : 'bg-sky-950/30 border-sky-500/30 text-sky-100'
                  }`}
                >
                  {log.text}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      <CodeBarakGuideModal
        open={cbGuideOpen}
        onClose={() => setCbGuideOpen(false)}
        initialTab={cbGuideTab}
      />
    </div>
  );
}

function LoupGarouHostArena({
  lg,
  serverOffsetMs = 0,
  muted = false,
  readOnlyTv = false,
  onSend,
}: {
  lg: LoupGarouPublicState;
  serverOffsetMs?: number;
  muted?: boolean;
  readOnlyTv?: boolean;
  onSend: (msg: ClientMessage) => void;
}) {
  const [lgGuideOpen, setLgGuideOpen] = useState(false);
  const [lgGuideTab, setLgGuideTab] = useState<LgGuideTab>('walkthrough');
  const alivePlayers = lg.players.filter((p) => p.alive);
  const ackedCount = lg.players.filter((p) => p.roleAcked).length;
  const validatedNightCount = alivePlayers.filter((p) => p.nightActionDone).length;
  const pendingHunter = lg.pendingHunterId
    ? lg.players.find((p) => p.id === lg.pendingHunterId) ?? null
    : null;
  const corbeauMarked = lg.corbeauPenaltyPlayerId
    ? lg.players.find((p) => p.id === lg.corbeauPenaltyPlayerId && p.alive) ?? null
    : null;

  const isNight =
    lg.stage === 'NIGHT_WOLFY' ||
    lg.stage === 'NIGHT_CUPIDON' ||
    lg.stage === 'NIGHT_SALVATEUR' ||
    lg.stage === 'NIGHT_VOYANTE' ||
    lg.stage === 'NIGHT_LOUPS' ||
    lg.stage === 'NIGHT_SORCIERE' ||
    lg.stage === 'NIGHT_CORBEAU';

  const ritual = lg.ritual ?? null;
  const ritualSecLeft = useLiveCountdownSec(ritual?.endsAt ?? lg.stageEndsAt, serverOffsetMs);

  const lastCueSeqRef = useRef<number | null>(null);
  const lastTickSecRef = useRef<number | null>(null);

  // Trigger audio cues whenever ritual cueSeq increments
  useEffect(() => {
    if (!ritual) {
      lastCueSeqRef.current = null;
      return;
    }
    if (lastCueSeqRef.current === ritual.cueSeq) return;
    lastCueSeqRef.current = ritual.cueSeq;
    lastTickSecRef.current = null;
    if (muted) return;

    if (ritual.audioCue === 'bip_close') {
      soundEngine.playNightBipClose();
    } else if (ritual.audioCue === 'bip_wake') {
      if (lg.stage === 'NIGHT_LOUPS') {
        soundEngine.playNightWolfWake();
      } else {
        soundEngine.playNightBipWake();
      }
    } else if (ritual.audioCue === 'bip_reclose') {
      soundEngine.playNightBipReclose();
    } else if (ritual.audioCue === 'heavy_music') {
      soundEngine.playNightHeavyCueMusic();
    }
  }, [ritual?.cueSeq, ritual?.audioCue, lg.stage, muted, ritual]);

  // Subtle tick in the last 3 seconds of countdown beats
  useEffect(() => {
    if (muted || !ritual || ritualSecLeft === null) return;
    const isCountdownBeat =
      ritual.beat === 'PREP_CLOSE' ||
      ritual.beat === 'EYES_CLOSED' ||
      ritual.beat === 'RECLOSING_WAIT' ||
      ritual.beat === 'INTERMISSION_REOPEN' ||
      ritual.beat === 'DAWN_COUNTDOWN';
    if (!isCountdownBeat) return;
    if (ritualSecLeft >= 1 && ritualSecLeft <= 3 && lastTickSecRef.current !== ritualSecLeft) {
      lastTickSecRef.current = ritualSecLeft;
      soundEngine.playTick(ritualSecLeft === 1);
    }
  }, [ritualSecLeft, ritual?.beat, muted, ritual]);

  const nightInstructions: Record<string, { title: string; detail: string; emoji: string }> = {
    NIGHT_WOLFY: {
      title: 'Nuit simultanée à Barakiville (Mode Wolfy)…',
      detail:
        'Tout le monde agit ou note ses soupçons en cachette derrière le voile sur son téléphone, en même temps autour de la table.',
      emoji: '⚡',
    },
    NIGHT_CUPIDON: {
      title: 'Cupidon de Kermesse prépare ses flèches…',
      detail: 'Cupidon unit 2 Amoureux de la Foire d’Octobre pour toute la partie.',
      emoji: '💘',
    },
    NIGHT_SALVATEUR: {
      title: 'Le Videur du Carré garde l’entrée…',
      detail: 'Le Videur choisit qui il protège contre la meute cette nuit.',
      emoji: '🛡️',
    },
    NIGHT_VOYANTE: {
      title: 'Madame Irma consulte sa boule…',
      detail: 'Madame Irma d’Outremeuse scrute le vrai rôle d’un habitué.',
      emoji: '🔮',
    },
    NIGHT_LOUPS: {
      title: 'Les Baraki-Garous se concertent…',
      detail: 'La meute chuchote en silence sur ses téléphones et verrouille sa proie.',
      emoji: '🐺',
    },
    NIGHT_SORCIERE: {
      title: 'Tonton Pharmacien ouvre sa sacoche…',
      detail: 'Potion Chouffe-Vie ou Spéciale Rincette : Tonton décide du sort de la nuit.',
      emoji: '🧪',
    },
    NIGHT_CORBEAU: {
      title: 'Le Corbeau de Wallonie croasse…',
      detail: 'Le Corbeau colle +2 voix de suspicion sur un joueur pour le tribunal du jour.',
      emoji: '🐦‍⬛',
    },
  };

  return (
    <div className="flex-1 flex flex-col gap-6">
      {/* Top Status */}
      <div className="flex flex-wrap items-center justify-between gap-4 bg-slate-900/90 border border-rose-500/35 rounded-2xl px-5 py-3.5">
        <div className="flex flex-wrap items-center gap-3">
          {isNight ? (
            <Moon className="w-5 h-5 text-indigo-300" />
          ) : (
            <Sun className="w-5 h-5 text-amber-400" />
          )}
          <span className="font-display text-lg font-extrabold text-white">
            Barakiville · {isNight ? `Nuit ${lg.nightNumber}` : 'Place du Village'}
          </span>
          {ritualSecLeft !== null && (isNight || lg.stage === 'DAY_VOTE') && (
            <span
              className={`px-2.5 py-1 rounded-lg border font-mono text-xs font-extrabold tabular-nums inline-flex items-center gap-1.5 ${
                ritualSecLeft <= 3
                  ? 'bg-rose-500/20 border-rose-400/60 text-rose-200'
                  : 'bg-indigo-500/15 border-indigo-400/40 text-indigo-200'
              }`}
            >
              <Clock className="w-3.5 h-3.5" />
              <span>{ritualSecLeft} s</span>
            </span>
          )}
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => {
              setLgGuideTab('walkthrough');
              setLgGuideOpen(true);
            }}
            className="min-h-[36px] px-3 py-1.5 rounded-xl bg-rose-500/20 hover:bg-rose-500/30 border border-rose-400/50 text-xs font-extrabold text-rose-100 inline-flex items-center gap-1.5 whitespace-nowrap cursor-pointer"
          >
            <Play className="w-3.5 h-3.5 text-rose-300" />
            <span>Partie explicative</span>
          </button>
          <button
            type="button"
            onClick={() => {
              setLgGuideTab('roles');
              setLgGuideOpen(true);
            }}
            className="min-h-[36px] px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-xs font-bold text-slate-200 inline-flex items-center gap-1.5 whitespace-nowrap cursor-pointer"
          >
            <BookOpen className="w-3.5 h-3.5 text-amber-300" />
            <span>Expliquer les rôles</span>
          </button>
          <span className="font-mono text-sm font-bold text-rose-300 tabular-nums pl-1">
            {alivePlayers.length} / {lg.players.length} en vie
          </span>
        </div>
      </div>

      {/* ROLE_REVEAL */}
      {lg.stage === 'ROLE_REVEAL' && (
        <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 sm:p-10 text-center space-y-6">
          <div>
            <p className="text-xs font-mono font-bold text-rose-400">
              Distribution secrète des cartes · Barakiville-sur-Meuse
            </p>
            <h1 className="font-display text-3xl sm:text-5xl font-extrabold text-white mt-2">
              Regardez votre rôle en cachette sur votre téléphone !
            </h1>
            <p className="text-sm text-slate-300 mt-2 max-w-xl mx-auto">
              Maintenez le bouclier sur votre téléphone pour lire votre rôle Oufti puis
              validez. Personne autour de la table ne doit voir votre écran.
            </p>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3 max-w-4xl mx-auto">
            {lg.players.map((p) => (
              <div
                key={p.id}
                className={`px-3.5 py-3 rounded-2xl border flex items-center gap-2.5 ${
                  p.roleAcked
                    ? 'bg-emerald-950/50 border-emerald-500/60 text-white'
                    : 'bg-slate-950/70 border-slate-800 text-slate-400'
                }`}
              >
                <PlayerAvatar avatar={p.avatar} alt={p.name} size="sm" />
                <span className="text-xs font-bold truncate flex-1 text-left">
                  {p.name}
                </span>
                {p.roleAcked && <Check className="w-4 h-4 text-emerald-400 shrink-0" />}
              </div>
            ))}
          </div>

          {!readOnlyTv && (
            <button
              type="button"
              onClick={() => {
                soundEngine.unlock();
                onSend({ type: 'lg_start_night' });
              }}
              className="min-h-[52px] px-7 py-3 rounded-xl bg-rose-500 hover:bg-rose-400 text-white font-display text-base font-extrabold inline-flex items-center gap-2 cursor-pointer"
            >
              <Moon className="w-5 h-5" />
              <span>
                Faire tomber la nuit ({ackedCount}/{lg.players.length} prêts)
              </span>
            </button>
          )}
        </div>
      )}

      {/* NIGHT STAGES (RITUAL EYES-CLOSED + BIPS OR EYES-OPEN DISCREET MODE) */}
      {isNight && (
        <div
          className={`rounded-3xl p-7 sm:p-12 text-center space-y-6 border ${
            ritual && ritual.beat !== 'ROLE_ACTIVE'
              ? 'bg-slate-950 border-amber-400/50'
              : 'bg-slate-950 border-indigo-500/40'
          }`}
        >
          {ritual ? (
            <>
              <div className="flex flex-wrap items-center justify-center gap-2">
                <span className="px-3 py-1 rounded-xl bg-indigo-500/20 border border-indigo-400/40 text-xs font-mono font-bold text-indigo-200 inline-flex items-center gap-1.5">
                  <Volume2 className="w-3.5 h-3.5" />
                  <span>Rituel sonore Oufti activé · Montez le son !</span>
                </span>
                <button
                  type="button"
                  onClick={() => {
                    soundEngine.unlock();
                    soundEngine.playNightWolfWake();
                  }}
                  className="px-3 py-1 rounded-xl bg-slate-900 hover:bg-slate-800 border border-amber-400/45 text-xs font-bold text-amber-200 inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <Volume2 className="w-3.5 h-3.5" />
                  <span>Tester cri du loup 🐺🦆</span>
                </button>
                {ritualSecLeft !== null && (
                  <span className="px-3 py-1 rounded-xl bg-amber-400/20 border border-amber-400/60 font-mono text-sm font-black text-amber-200 tabular-nums">
                    ⏳ {ritualSecLeft} s
                  </span>
                )}
              </div>

              {ritualSecLeft !== null &&
              (ritual.beat === 'PREP_CLOSE' ||
                ritual.beat === 'EYES_CLOSED' ||
                ritual.beat === 'RECLOSING_WAIT' ||
                ritual.beat === 'INTERMISSION_REOPEN' ||
                ritual.beat === 'DAWN_COUNTDOWN') ? (
                <div className="font-mono text-6xl sm:text-8xl font-black text-amber-300 tabular-nums leading-none">
                  {ritualSecLeft}
                </div>
              ) : (
                <div className="text-6xl" aria-hidden="true">
                  {nightInstructions[lg.stage]?.emoji ?? '🌙'}
                </div>
              )}

              {(ritual.beat === 'PREP_CLOSE' || ritual.beat === 'INTERMISSION_REOPEN') && (
                <div className="max-w-2xl mx-auto px-4 py-2.5 rounded-2xl bg-amber-400/15 border border-amber-400/50 text-amber-100 text-sm sm:text-base font-extrabold">
                  {ritual.beat === 'PREP_CLOSE'
                    ? `👀 Lisez avant le 1er Bip · Rôle appelé au 2e Bip : ${
                        nightInstructions[ritual.pendingTargetStage]?.emoji ?? '🌙'
                      } ${nightInstructions[ritual.pendingTargetStage]?.title ?? ''}`
                    : `👀 3e Bip ! Rouvrez les yeux · Prochain rôle au 2e Bip : ${
                        nightInstructions[ritual.pendingTargetStage]?.emoji ?? '🌙'
                      } ${nightInstructions[ritual.pendingTargetStage]?.title ?? ''}`}
                </div>
              )}

              <div className="space-y-2.5 max-w-2xl mx-auto">
                <h1 className="font-display text-2xl sm:text-4xl font-extrabold text-white">
                  {ritual.announcementTitle}
                </h1>
                <p className="text-base text-slate-200">{ritual.announcementBody}</p>
                <p className="text-sm italic text-amber-200/90 bg-slate-900/90 border border-slate-800 rounded-2xl px-4 py-3">
                  « {ritual.ouftiStoryLine} »
                </p>
              </div>

              <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
                {ritual.beat === 'ROLE_ACTIVE' && (
                  <span className="px-4 py-2 rounded-xl bg-indigo-950/60 border border-indigo-400/40 text-xs sm:text-sm font-bold text-indigo-200">
                    📱 Validation sur le téléphone du rôle appelé…
                  </span>
                )}
                {!readOnlyTv && (
                  <>
                    <button
                      type="button"
                      onClick={() => {
                        soundEngine.unlock();
                        onSend({ type: 'lg_ritual_advance' });
                      }}
                      className="min-h-[44px] px-4 py-2 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 text-xs font-extrabold inline-flex items-center gap-2 cursor-pointer"
                    >
                      <span>Passer / Bip suivant</span>
                      <ArrowRight className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        soundEngine.unlock();
                        onSend({ type: 'lg_force_next_night' });
                      }}
                      className="min-h-[44px] px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-600 text-xs font-bold text-white inline-flex items-center gap-2 cursor-pointer"
                    >
                      <span>Sauter au rôle suivant</span>
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  </>
                )}
              </div>
            </>
          ) : (
            <>
              <div className="text-6xl" aria-hidden="true">
                {nightInstructions[lg.stage]?.emoji ?? '🌙'}
              </div>
              <div className="space-y-2 max-w-2xl mx-auto">
                <p className="text-xs font-mono font-bold text-indigo-300 uppercase">
                  {lg.stage === 'NIGHT_WOLFY'
                    ? '⚡ Nuit simultanée à Barakiville — Mode Wolfy (autour de la table)'
                    : 'Nuit en cours · Mode discret (yeux ouverts)'}
                </p>
                <h1 className="font-display text-3xl sm:text-5xl font-extrabold text-white">
                  {nightInstructions[lg.stage]?.title}
                </h1>
                <p className="text-base text-slate-300">
                  {nightInstructions[lg.stage]?.detail}
                </p>
              </div>
              {ritualSecLeft !== null && (
                <div className="font-mono text-4xl sm:text-5xl font-black text-indigo-300 tabular-nums">
                  {ritualSecLeft} s
                </div>
              )}
              <div className="flex flex-wrap items-center justify-center gap-4 pt-2">
                <span className="px-4 py-2 rounded-xl bg-indigo-950/60 border border-indigo-400/40 font-mono text-sm font-bold text-indigo-200 tabular-nums">
                  {validatedNightCount} / {alivePlayers.length} joueurs prêts
                </span>
                {!readOnlyTv && (
                  <button
                    type="button"
                    onClick={() => onSend({ type: 'lg_force_next_night' })}
                    className="min-h-[44px] px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-600 text-xs font-bold text-white inline-flex items-center gap-2 cursor-pointer"
                  >
                    <span>
                      {lg.stage === 'NIGHT_WOLFY'
                        ? 'Clôturer la nuit maintenant'
                        : 'Passer à la phase suivante'}
                    </span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                )}
              </div>
            </>
          )}
        </div>
      )}

      {/* DAWN STAGE */}
      {lg.stage === 'DAWN' && (
        <div className="bg-slate-900 border border-amber-400/40 rounded-3xl p-6 sm:p-10 text-center space-y-6">
          <p className="text-xs font-mono font-bold text-amber-300">
            {ritual?.announcementTitle ?? 'Le soleil se lève sur Barakiville'}
          </p>
          <h1 className="font-display text-3xl sm:text-4xl font-extrabold text-white">
            Bilan de la nuit {lg.nightNumber}
          </h1>

          {lg.storyBanner && (
            <p className="max-w-2xl mx-auto text-sm italic text-amber-200 bg-slate-950/70 border border-amber-400/30 rounded-2xl px-4 py-3">
              « {lg.storyBanner} »
            </p>
          )}

          <div className="max-w-2xl mx-auto space-y-2.5 text-left">
            {lg.dawnEvents.length === 0 ? (
              <div className="px-5 py-4 rounded-2xl bg-emerald-950/40 border border-emerald-500/50 text-emerald-200 font-semibold text-center">
                Personne n’a péri cette nuit !
              </div>
            ) : (
              lg.dawnEvents.map((ev, i) => (
                <div
                  key={i}
                  className="px-5 py-3.5 rounded-2xl bg-slate-950/80 border border-slate-800 text-slate-100 font-semibold"
                >
                  {ev}
                </div>
              ))
            )}

            {corbeauMarked && (
              <div className="px-5 py-3.5 rounded-2xl bg-indigo-950/45 border border-indigo-400/50 text-indigo-100 text-sm font-bold">
                🐦‍⬛ Le Corbeau de Wallonie vise {corbeauMarked.name} (+2 voix contre lui/elle au vote du village !)
              </div>
            )}
          </div>

          {!readOnlyTv && (
            <button
              type="button"
              onClick={() => onSend({ type: 'lg_advance_dawn' })}
              className="min-h-[52px] px-7 py-3 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-display text-base font-extrabold inline-flex items-center gap-2 cursor-pointer"
            >
              <Sun className="w-5 h-5" />
              <span>Ouvrir le vote du village</span>
            </button>
          )}
        </div>
      )}

      {/* DAY_VOTE STAGE */}
      {lg.stage === 'DAY_VOTE' && (() => {
        const votedCount = alivePlayers.filter(
          (p) => p.hasVotedDay || p.dayVoteTargetId !== null
        ).length;
        const isPublicLive = lg.voteSystem === 'public_live';
        const runoffIds = lg.dayVoteRunoffIds ?? null;
        const isRunoff = (lg.dayVoteRound ?? 1) >= 2 && Boolean(runoffIds?.length);
        const runoffNames = runoffIds
          ? alivePlayers.filter((p) => runoffIds.includes(p.id)).map((p) => p.name)
          : [];

        return (
          <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 sm:p-8 space-y-6">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div className="space-y-1.5">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="px-2.5 py-1 rounded-lg bg-amber-400/15 border border-amber-400/40 text-xs font-mono font-bold text-amber-300 inline-flex items-center gap-1.5">
                    <Vote className="w-3.5 h-3.5" />
                    <span>
                      {isRunoff
                        ? '2e tour — Ballottage'
                        : isPublicLive
                          ? '1er tour — Vote en direct'
                          : '1er tour — Bulletin secret'}
                    </span>
                  </span>
                  <span className="px-2.5 py-1 rounded-lg bg-slate-950 border border-slate-700 text-xs font-mono font-bold text-slate-200 tabular-nums">
                    {votedCount} / {alivePlayers.length} bulletins déposés
                  </span>
                  {corbeauMarked && (
                    <span className="px-2.5 py-1 rounded-lg bg-indigo-500/20 border border-indigo-400/45 text-xs font-bold text-indigo-200">
                      🐦‍⬛ +2 voix sur {corbeauMarked.name}
                    </span>
                  )}
                </div>
                <h2 className="font-display text-2xl sm:text-4xl font-extrabold text-white">
                  {isRunoff
                    ? 'Qui part au bûcher au 2e tour ?'
                    : 'Qui le village envoie-t-il au bûcher ?'}
                </h2>
                <p className="text-xs text-slate-300">
                  {isPublicLive
                    ? 'Mode vote public en direct : les choix sont affichés en temps réel.'
                    : 'Les votes restent secrets jusqu’au dépouillement pour éviter le suivisme.'}
                </p>
                {isRunoff && runoffNames.length > 0 && (
                  <p className="text-xs font-bold text-rose-300">
                    ⚖️ En ballottage uniquement : {runoffNames.join(' · ')}
                  </p>
                )}
              </div>

              {!readOnlyTv && (
                <button
                  type="button"
                  onClick={() => onSend({ type: 'lg_resolve_day_vote' })}
                  className="min-h-[50px] px-6 py-3 rounded-xl bg-rose-500 hover:bg-rose-400 text-white font-display text-base font-extrabold inline-flex items-center gap-2 whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <Scale className="w-4 h-4" />
                  <span>Clôturer &amp; dépouiller ({votedCount}/{alivePlayers.length})</span>
                </button>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {alivePlayers.map((player) => {
                const hasVoted = Boolean(player.hasVotedDay || player.dayVoteTargetId !== null);
                const inRunoff = runoffIds ? runoffIds.includes(player.id) : false;
                const liveTargetName =
                  isPublicLive && player.dayVoteTargetId
                    ? player.dayVoteTargetId === 'skip'
                      ? 'Blanc'
                      : lg.players.find((x) => x.id === player.dayVoteTargetId)?.name ?? '?'
                    : null;
                return (
                  <div
                    key={player.id}
                    className={`rounded-2xl p-4 border flex items-center justify-between gap-3 ${
                      hasVoted
                        ? 'bg-emerald-950/30 border-emerald-500/45'
                        : 'bg-slate-950/75 border-slate-800'
                    }`}
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <PlayerAvatar avatar={player.avatar} alt={player.name} size="sm" />
                      <div className="min-w-0">
                        <p className="font-bold text-white truncate">{player.name}</p>
                        {inRunoff && (
                          <p className="text-[11px] font-bold text-rose-300">
                            ⚖️ Sur la sellette
                          </p>
                        )}
                      </div>
                    </div>
                    <span
                      className={`text-xs font-bold px-2.5 py-1 rounded-lg shrink-0 ${
                        hasVoted
                          ? 'bg-emerald-500/20 text-emerald-300'
                          : 'bg-slate-800 text-slate-400'
                      }`}
                    >
                      {hasVoted
                        ? liveTargetName
                          ? `→ ${liveTargetName}`
                          : '✅ Bulletin déposé'
                        : '⏳ En réflexion'}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        );
      })()}

      {/* DAY_VOTE_REVEAL STAGE (NOMINATIVE BREAKDOWN & RUNOFF) */}
      {lg.stage === 'DAY_VOTE_REVEAL' && (() => {
        const breakdown = lg.dayVoteBreakdown ?? [];
        const summary = lg.dayVoteSummary;
        const tallyMap = new Map<string, { name: string; count: number; targetId: string }>();
        for (const entry of breakdown) {
          const existing = tallyMap.get(entry.targetId);
          if (existing) {
            existing.count += 1;
          } else {
            tallyMap.set(entry.targetId, {
              targetId: entry.targetId,
              name: entry.targetName,
              count: 1,
            });
          }
        }
        const sortedTallies = Array.from(tallyMap.values()).sort((a, b) => b.count - a.count);
        const canRunoff =
          summary?.outcome === 'tie_runoff' && (lg.dayVoteRound ?? 1) < 2;

        return (
          <div className="bg-slate-900 border border-amber-400/45 rounded-3xl p-6 sm:p-8 space-y-6">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div>
                <p className="text-xs font-mono font-bold text-amber-300">
                  Dépouillement officiel · Tour {lg.dayVoteRound ?? 1}
                </p>
                <h2 className="font-display text-2xl sm:text-4xl font-extrabold text-white mt-1">
                  {lg.dayVoteResult ?? 'Résultat du vote'}
                </h2>
              </div>

              {!readOnlyTv && (
                <div className="flex flex-wrap gap-2.5 shrink-0">
                  {canRunoff ? (
                    <>
                      <button
                        type="button"
                        onClick={() =>
                          onSend({ type: 'lg_continue_after_vote', action: 'runoff' })
                        }
                        className="min-h-[48px] px-5 py-2.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-display font-extrabold text-sm inline-flex items-center gap-2 cursor-pointer"
                      >
                        <Scale className="w-4 h-4" />
                        <span>Lancer le 2e tour (ballottage)</span>
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          onSend({ type: 'lg_continue_after_vote', action: 'spare' })
                        }
                        className="min-h-[48px] px-5 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-white font-semibold text-sm inline-flex items-center gap-2 cursor-pointer"
                      >
                        <Moon className="w-4 h-4" />
                        <span>Épargner &amp; passer à la nuit</span>
                      </button>
                    </>
                  ) : (
                    <button
                      type="button"
                      onClick={() =>
                        onSend({
                          type: 'lg_continue_after_vote',
                          action: summary?.outcome === 'eliminated' ? undefined : 'night',
                        })
                      }
                      className="min-h-[50px] px-6 py-3 rounded-xl bg-rose-500 hover:bg-rose-400 text-white font-display text-base font-extrabold inline-flex items-center gap-2 cursor-pointer"
                    >
                      <span>
                        {summary?.outcome === 'eliminated'
                          ? '🔥 Appliquer la sentence & continuer'
                          : '🌙 Passer à la nuit suivante'}
                      </span>
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  )}
                </div>
              )}
            </div>

            {sortedTallies.length > 0 && (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                {sortedTallies.map((t) => (
                  <div
                    key={t.targetId}
                    className={`rounded-2xl p-4 border flex items-center justify-between gap-3 ${
                      t.targetId === 'skip'
                        ? 'bg-slate-950/70 border-slate-800'
                        : 'bg-slate-950 border-rose-500/35'
                    }`}
                  >
                    <span className="font-bold text-white truncate">{t.name}</span>
                    <span className="font-mono text-sm font-extrabold text-amber-300 tabular-nums shrink-0">
                      {t.count} voix
                    </span>
                  </div>
                ))}
              </div>
            )}

            <div className="bg-slate-950/70 border border-slate-800 rounded-2xl p-4 space-y-2.5">
              <p className="text-xs font-mono font-bold text-slate-400">
                Détail nominatif des bulletins
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2 text-xs">
                {breakdown.map((entry) => (
                  <div
                    key={entry.voterId}
                    className="px-3 py-2 rounded-xl bg-slate-900 border border-slate-800 flex items-center gap-2"
                  >
                    <PlayerAvatar avatar={entry.voterAvatar} alt={entry.voterName} size="xs" />
                    <span className="font-bold text-white truncate">{entry.voterName}</span>
                    <span className="text-slate-500">→</span>
                    <span
                      className={`font-bold truncate ${
                        entry.targetId === 'skip' ? 'text-slate-400' : 'text-rose-300'
                      }`}
                    >
                      {entry.targetName}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        );
      })()}

      {/* HUNTER SHOT */}
      {lg.stage === 'HUNTER_SHOT' && (
        <div className="bg-slate-900 border border-amber-400/60 rounded-3xl p-8 sm:p-12 text-center space-y-4">
          <div className="text-6xl" aria-hidden="true">
            🔫
          </div>
          <h1 className="font-display text-3xl sm:text-5xl font-extrabold text-white">
            Dernier souffle du Garde-Chasse !
          </h1>
          <p className="text-base text-amber-200">
            {pendingHunter
              ? `${pendingHunter.name} choisit sa cible sur son téléphone avant de tomber…`
              : 'Le Garde-Chasse choisit sa cible sur son téléphone…'}
          </p>
        </div>
      )}

      {/* PODIUM */}
      {lg.stage === 'PODIUM' && (
        <div className="bg-slate-900 border border-rose-400/50 rounded-3xl p-6 sm:p-10 text-center space-y-6">
          <div className="flex justify-center">
            <div className="w-16 h-16 rounded-2xl bg-rose-500/20 text-rose-300 flex items-center justify-center">
              <Crown className="w-9 h-9" />
            </div>
          </div>
          <div>
            <p className="text-xs font-mono font-bold text-rose-400">
              Fin de partie · Barakiville
            </p>
            <h1 className="font-display text-3xl sm:text-5xl font-extrabold text-white mt-2">
              {lg.winnerSide === 'village'
                ? '🍺 Victoire du Village !'
                : lg.winnerSide === 'loups'
                  ? '🐺 Victoire des Baraki-Garous !'
                  : lg.winnerSide === 'amoureux'
                    ? '💘 Victoire des Amoureux !'
                    : '💀 Match nul à Barakiville'}
            </h1>
            {lg.winReason && (
              <p className="text-base text-slate-300 mt-2">{lg.winReason}</p>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 max-w-4xl mx-auto text-left">
            {lg.players.map((p) => {
              const roleMeta = p.revealedRole ? LOUP_GAROU_ROLES_META[p.revealedRole] : null;
              return (
                <div
                  key={p.id}
                  className={`rounded-2xl p-4 border flex items-center gap-3 ${
                    p.alive
                      ? 'bg-slate-950/80 border-slate-700'
                      : 'bg-slate-950/40 border-slate-800/70 opacity-75'
                  }`}
                >
                  <PlayerAvatar avatar={p.avatar} alt={p.name} size="sm" />
                  <div className="min-w-0 flex-1">
                    <p className="font-bold text-white truncate">
                      {p.name} {!p.alive ? '💀' : ''}
                    </p>
                    <p className="text-xs text-amber-300 font-semibold">
                      {roleMeta ? `${roleMeta.emoji} ${roleMeta.name}` : 'Rôle inconnu'}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>

          {!readOnlyTv && (
            <div className="flex flex-wrap justify-center gap-3 pt-2">
              <button
                type="button"
                onClick={() => onSend({ type: 'start_game' })}
                className="min-h-[48px] px-5 py-3 rounded-xl bg-rose-500 hover:bg-rose-400 text-white font-display font-extrabold inline-flex items-center gap-2 cursor-pointer"
              >
                <RotateCcw className="w-4 h-4" />
                <span>Rejouer Barakiville</span>
              </button>
              <button
                type="button"
                onClick={() => onSend({ type: 'restart_game' })}
                className="min-h-[48px] px-5 py-3 rounded-xl bg-slate-800 hover:bg-slate-700 text-white font-semibold cursor-pointer"
              >
                Changer de jeu au salon
              </button>
            </div>
          )}
        </div>
      )}

      {/* Compact Village Roster Footer during active play */}
      {lg.stage !== 'ROLE_REVEAL' && lg.stage !== 'PODIUM' && (
        <div className="bg-slate-900/70 border border-slate-800 rounded-2xl p-4">
          <div className="flex flex-wrap gap-2.5 justify-center">
            {lg.players.map((p) => (
              <div
                key={p.id}
                className={`px-3 py-1.5 rounded-xl border text-xs flex items-center gap-2 ${
                  p.alive
                    ? 'bg-slate-950 border-slate-700 text-white'
                    : 'bg-slate-950/50 border-rose-900/40 text-slate-500 line-through'
                }`}
              >
                <PlayerAvatar avatar={p.avatar} alt={p.name} size="xs" />
                <span className="font-semibold">{p.name}</span>
                {!p.alive && <Skull className="w-3.5 h-3.5 text-rose-400 shrink-0" />}
              </div>
            ))}
          </div>
        </div>
      )}

      <LoupGarouGuideModal
        open={lgGuideOpen}
        onClose={() => setLgGuideOpen(false)}
        initialTab={lgGuideTab}
        playerCount={lg.players.length}
      />
    </div>
  );
}

function QuiSuisJeHostArena({
  qs,
  serverOffsetMs = 0,
  readOnlyTv = false,
  onSend,
}: {
  qs: QuiSuisJePublicState;
  serverOffsetMs?: number;
  readOnlyTv?: boolean;
  onSend: (msg: ClientMessage) => void;
}) {
  const orderedPlayers = qs.turnOrder
    .map((id) => qs.players.find((p) => p.id === id))
    .filter((p): p is NonNullable<typeof p> => Boolean(p));

  const extraPlayers = qs.players.filter((p) => !qs.turnOrder.includes(p.id));
  const roster = [...orderedPlayers, ...extraPlayers];
  const activePlayer = qs.activePlayerId
    ? qs.players.find((p) => p.id === qs.activePlayerId) ?? null
    : null;
  const turnSecLeft = useLiveCountdownSec(
    qs.stage === 'PLAYING' ? qs.stageEndsAt : null,
    serverOffsetMs
  );
  const categoryLabel = qs.categoryGroup
    ? QS_CATEGORY_GROUPS.find((c) => c.id === qs.categoryGroup)?.label ?? qs.categoryGroup
    : null;

  const sortedByScore = [...qs.players].sort((a, b) => b.score - a.score);
  const winners = qs.winnerIds
    .map((id) => qs.players.find((p) => p.id === id))
    .filter((p): p is NonNullable<typeof p> => Boolean(p));

  return (
    <div className="flex-1 flex flex-col gap-6">
      {/* Top Status */}
      <div className="flex flex-wrap items-center justify-between gap-4 bg-slate-900/90 border border-violet-500/35 rounded-2xl px-5 py-3.5">
        <div className="flex flex-wrap items-center gap-3">
          <span className="text-2xl" aria-hidden="true">
            🎭
          </span>
          <span className="font-display text-lg font-extrabold text-white">
            Qui Suis-Je ? · Tour {qs.roundNumber}
            {qs.maxRounds && qs.maxRounds > 0 ? ` / ${qs.maxRounds}` : ''}
          </span>
          {categoryLabel && (
            <span className="px-2.5 py-0.5 rounded-lg bg-violet-500/15 border border-violet-400/35 text-xs font-semibold text-violet-200">
              {categoryLabel}
            </span>
          )}
          {turnSecLeft !== null && (
            <span
              className={`px-2.5 py-0.5 rounded-lg border font-mono text-xs font-extrabold tabular-nums inline-flex items-center gap-1 ${
                turnSecLeft <= 5
                  ? 'bg-rose-500/20 border-rose-400/60 text-rose-200 animate-pulse'
                  : 'bg-amber-400/15 border-amber-400/40 text-amber-200'
              }`}
            >
              <Clock className="w-3.5 h-3.5" />
              <span>{turnSecLeft} s</span>
            </span>
          )}
        </div>
        <div className="flex items-center gap-3">
          <span className="font-mono text-sm font-bold text-violet-300 tabular-nums">
            Objectif : {qs.targetScore} pts
          </span>
          {!readOnlyTv && qs.stage === 'PLAYING' && (
            <button
              type="button"
              onClick={() => onSend({ type: 'qs_finish_game' })}
              className="min-h-[40px] px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-xs font-bold text-white cursor-pointer"
            >
              Terminer &amp; tout révéler
            </button>
          )}
        </div>
      </div>

      {qs.lastEvent && (
        <div className="px-5 py-3 rounded-2xl bg-violet-950/40 border border-violet-500/35 text-sm font-semibold text-violet-100 text-center">
          {qs.lastEvent}
        </div>
      )}

      {/* PLAYING STAGE */}
      {qs.stage === 'PLAYING' && (
        <>
          <div className="bg-slate-900 border border-violet-500/40 rounded-3xl p-6 sm:p-8 flex flex-col md:flex-row md:items-center justify-between gap-5">
            <div className="flex items-center gap-4">
              {activePlayer ? (
                <PlayerAvatar
                  avatar={activePlayer.avatar}
                  alt={activePlayer.name}
                  size="lg"
                />
              ) : null}
              <div className="space-y-1">
                <p className="text-xs font-mono font-bold text-violet-300">
                  Tour de parole · Aucun perso affiché sur l’écran central !
                </p>
                <h1 className="font-display text-2xl sm:text-4xl font-extrabold text-white">
                  {activePlayer
                    ? `À ${activePlayer.name} de poser une question !`
                    : 'Posez vos questions Oui/Non autour de la table'}
                </h1>
                <p className="text-xs sm:text-sm text-slate-300">
                  Chaque joueur voit le personnage de tous les autres sur son téléphone,
                  sauf le sien. Quand quelqu’un devine juste, validez « A trouvé (+1 pt) ».
                </p>
              </div>
            </div>

            {!readOnlyTv && (
              <button
                type="button"
                onClick={() => onSend({ type: 'qs_next_turn' })}
                className="min-h-[52px] px-6 py-3 rounded-xl bg-violet-500 hover:bg-violet-400 text-white font-display text-base font-extrabold inline-flex items-center justify-center gap-2 whitespace-nowrap shrink-0 cursor-pointer"
              >
                <span>Tour suivant</span>
                <ArrowRight className="w-5 h-5" />
              </button>
            )}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
            {roster.map((p) => {
              const isTurn = p.id === qs.activePlayerId;
              return (
                <div
                  key={p.id}
                  className={`rounded-2xl p-4 border space-y-3.5 transition-colors ${
                    isTurn
                      ? 'bg-violet-950/45 border-violet-400 ring-2 ring-violet-400/40'
                      : 'bg-slate-900 border-slate-800'
                  }`}
                >
                  <div className="flex items-center justify-between gap-3">
                    <div className="flex items-center gap-3 min-w-0">
                      <PlayerAvatar avatar={p.avatar} alt={p.name} size="sm" />
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <p className="font-display font-extrabold text-white truncate">
                            {p.name}
                          </p>
                          {isTurn && (
                            <span className="px-2 py-0.5 rounded-md bg-violet-500/25 border border-violet-400/50 text-[10px] font-bold text-violet-200 shrink-0">
                              Pose sa question
                            </span>
                          )}
                        </div>
                        <p className="text-xs text-slate-400">
                          {p.foundCount} perso{p.foundCount > 1 ? 's' : ''} trouvé
                          {p.foundCount > 1 ? 's' : ''}
                        </p>
                      </div>
                    </div>

                    <div className="text-right shrink-0">
                      <p className="font-mono text-xl font-extrabold text-violet-300 tabular-nums">
                        {p.score} / {qs.targetScore}
                      </p>
                      <p className="text-[10px] text-slate-400 uppercase font-bold">pts</p>
                    </div>
                  </div>

                  {!readOnlyTv && (
                    <div className="grid grid-cols-3 gap-2">
                      <button
                        type="button"
                        onClick={() => onSend({ type: 'qs_set_turn', playerId: p.id })}
                        disabled={isTurn}
                        className="min-h-[40px] px-2.5 py-2 rounded-xl bg-slate-950 hover:bg-slate-800 disabled:opacity-45 border border-slate-700 text-[11px] font-bold text-slate-200 inline-flex items-center justify-center gap-1 cursor-pointer"
                      >
                        <Mic className="w-3.5 h-3.5 text-violet-300 shrink-0" />
                        <span className="truncate">Tour</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => onSend({ type: 'qs_mark_found', playerId: p.id })}
                        className="min-h-[40px] px-2.5 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-[11px] font-extrabold inline-flex items-center justify-center gap-1 cursor-pointer"
                      >
                        <Check className="w-3.5 h-3.5 shrink-0" />
                        <span className="truncate">+1 Trouvé</span>
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          onSend({ type: 'qs_reroll_character', playerId: p.id })
                        }
                        className="min-h-[40px] px-2.5 py-2 rounded-xl bg-slate-950 hover:bg-slate-800 border border-slate-700 text-[11px] font-bold text-slate-300 inline-flex items-center justify-center gap-1 cursor-pointer"
                      >
                        <RefreshCw className="w-3.5 h-3.5 text-amber-300 shrink-0" />
                        <span className="truncate">Changer</span>
                      </button>
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          {qs.foundHistory.length > 0 && (
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 space-y-2.5">
              <p className="text-xs font-mono font-bold text-slate-400">
                Personnages déjà devinés
              </p>
              <div className="flex flex-wrap gap-2">
                {[...qs.foundHistory].reverse().slice(0, 12).map((entry, idx) => (
                  <span
                    key={`${entry.playerId}-${entry.timestamp}-${idx}`}
                    className="px-3 py-1.5 rounded-xl bg-slate-950 border border-slate-800 text-xs text-slate-200"
                  >
                    <strong className="text-emerald-300">{entry.playerName}</strong> a trouvé{' '}
                    <strong className="text-white">« {entry.character} »</strong>{' '}
                    <span className="text-slate-400">({entry.category})</span>
                  </span>
                ))}
              </div>
            </div>
          )}
        </>
      )}

      {/* PODIUM STAGE */}
      {qs.stage === 'PODIUM' && (
        <div className="bg-slate-900 border border-violet-400/50 rounded-3xl p-6 sm:p-10 text-center space-y-6">
          <div className="flex justify-center">
            <div className="w-16 h-16 rounded-2xl bg-violet-500/20 text-violet-300 flex items-center justify-center">
              <Trophy className="w-9 h-9" />
            </div>
          </div>

          <div>
            <p className="text-xs font-mono font-bold text-violet-300">
              Révélation générale · Qui Suis-Je ?
            </p>
            <h1 className="font-display text-3xl sm:text-5xl font-extrabold text-white mt-2">
              {winners.length > 0
                ? `👑 Victoire de ${winners.map((w) => w.name).join(' & ')} !`
                : 'Fin de partie !'}
            </h1>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 text-left max-w-5xl mx-auto">
            {(qs.podiumReveals && qs.podiumReveals.length > 0
              ? [...qs.podiumReveals].sort((a, b) => b.score - a.score)
              : sortedByScore.map((p) => ({
                  playerId: p.id,
                  playerName: p.name,
                  playerAvatar: p.avatar,
                  character: '—',
                  category: '',
                  score: p.score,
                  foundWords: [] as string[],
                }))
            ).map((entry) => {
              const isWinner = qs.winnerIds.includes(entry.playerId);
              return (
                <div
                  key={entry.playerId}
                  className={`rounded-2xl p-4 border space-y-3 ${
                    isWinner
                      ? 'bg-violet-950/50 border-violet-400'
                      : 'bg-slate-950/80 border-slate-800'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <PlayerAvatar
                        avatar={entry.playerAvatar}
                        alt={entry.playerName}
                        size="sm"
                      />
                      <span className="font-bold text-white truncate">
                        {entry.playerName}
                      </span>
                    </div>
                    <span className="font-mono text-base font-extrabold text-violet-300 tabular-nums shrink-0">
                      {entry.score} pts
                    </span>
                  </div>

                  <div className="p-3 rounded-xl bg-slate-900 border border-slate-800">
                    <p className="text-[11px] font-bold text-slate-400">
                      Dernier personnage sur le front :
                    </p>
                    <p className="font-display text-base font-extrabold text-amber-300 mt-0.5">
                      {entry.character}
                    </p>
                    {entry.category && (
                      <p className="text-[11px] text-slate-400 mt-0.5">{entry.category}</p>
                    )}
                  </div>

                  {entry.foundWords.length > 0 && (
                    <div className="flex flex-wrap gap-1.5">
                      {entry.foundWords.map((w, i) => (
                        <span
                          key={`${w}-${i}`}
                          className="px-2 py-0.5 rounded-md bg-emerald-950/60 border border-emerald-500/35 text-[11px] font-semibold text-emerald-200"
                        >
                          ✅ {w}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          {!readOnlyTv && (
            <div className="flex flex-wrap justify-center gap-3 pt-2">
              <button
                type="button"
                onClick={() => onSend({ type: 'start_game' })}
                className="min-h-[48px] px-5 py-3 rounded-xl bg-violet-500 hover:bg-violet-400 text-white font-display font-extrabold inline-flex items-center gap-2 cursor-pointer"
              >
                <RotateCcw className="w-4 h-4" />
                <span>Rejouer Qui Suis-Je ?</span>
              </button>
              <button
                type="button"
                onClick={() => onSend({ type: 'restart_game' })}
                className="min-h-[48px] px-5 py-3 rounded-xl bg-slate-800 hover:bg-slate-700 text-white font-semibold cursor-pointer"
              >
                Changer de jeu au salon
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

function ImposteurHostArena({
  imp,
  serverOffsetMs = 0,
  readOnlyTv = false,
  onSend,
}: {
  imp: ImposteurPublicState;
  serverOffsetMs?: number;
  readOnlyTv?: boolean;
  onSend: (msg: ClientMessage) => void;
}) {
  const [hostGuess, setHostGuess] = useState('');
  const alivePlayers = imp.players.filter((p) => p.alive);
  const ackedCount = alivePlayers.filter((p) => p.roleAcked).length;
  const activeCluePlayer = imp.activePlayerId
    ? imp.players.find((p) => p.id === imp.activePlayerId) ?? null
    : null;
  const pendingMrWhite = imp.pendingMrWhiteId
    ? imp.players.find((p) => p.id === imp.pendingMrWhiteId) ?? null
    : null;
  const voteSecLeft = useLiveCountdownSec(
    imp.stage === 'DISCUSSION_VOTE' ? imp.stageEndsAt : null,
    serverOffsetMs
  );
  const sortedScores = [...imp.players].sort((a, b) => b.score - a.score);

  useEffect(() => {
    setHostGuess('');
  }, [imp.stage, imp.matchRound]);

  return (
    <div className="flex-1 flex flex-col gap-6">
      {/* Top Status */}
      <div className="flex flex-wrap items-center justify-between gap-4 bg-slate-900/90 border border-cyan-500/35 rounded-2xl px-5 py-3.5">
        <div className="flex flex-wrap items-center gap-3">
          <span className="text-2xl" aria-hidden="true">
            🕵️‍♂️
          </span>
          <span className="font-display text-lg font-extrabold text-white">
            L’Imposteur · Manche {imp.matchRound} / {imp.roundsToWin}
          </span>
          <span className="px-2.5 py-0.5 rounded-lg bg-cyan-500/15 border border-cyan-400/35 text-xs font-semibold text-cyan-200">
            {imp.theme}
          </span>
          {voteSecLeft !== null && (
            <span
              className={`px-2.5 py-0.5 rounded-lg border font-mono text-xs font-extrabold tabular-nums inline-flex items-center gap-1 ${
                voteSecLeft <= 10
                  ? 'bg-rose-500/20 border-rose-400/60 text-rose-200 animate-pulse'
                  : 'bg-cyan-500/15 border-cyan-400/40 text-cyan-200'
              }`}
            >
              <Clock className="w-3.5 h-3.5" />
              <span>{voteSecLeft} s</span>
            </span>
          )}
        </div>
        <span className="font-mono text-sm font-bold text-cyan-300 tabular-nums">
          {alivePlayers.length} / {imp.players.length} en jeu · Indices{' '}
          {imp.clueMode === 'oral' ? 'oraux' : 'écrits'}
        </span>
      </div>

      {/* WORD_REVEAL */}
      {imp.stage === 'WORD_REVEAL' && (
        <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 sm:p-10 text-center space-y-6">
          <div>
            <p className="text-xs font-mono font-bold text-cyan-400">
              {imp.clueRoundNumber >= 2
                ? `🔄 Tour n°${imp.clueRoundNumber} · Nouveaux mots secrets · ${imp.theme}`
                : `Distribution secrète des mots · ${imp.theme}`}
            </p>
            <h1 className="font-display text-3xl sm:text-5xl font-extrabold text-white mt-2">
              {imp.clueRoundNumber >= 2
                ? 'Nouveau mot ! Regardez-le en cachette sur votre téléphone'
                : 'Regardez votre mot en cachette sur votre téléphone !'}
            </h1>
            <p className="text-sm text-slate-300 mt-2 max-w-xl mx-auto">
              {imp.clueRoundNumber >= 2
                ? 'Les rôles restent identiques et cachés jusqu’à élimination ou victoire finale. Seuls les mots changent pour ce tour !'
                : 'Maintenez le bouclier sur votre téléphone pour mémoriser votre mot secret (ou découvrir que vous êtes Mr. White sans aucun mot).'}
            </p>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3 max-w-4xl mx-auto">
            {alivePlayers.map((p) => (
              <div
                key={p.id}
                className={`px-3.5 py-3 rounded-2xl border flex items-center gap-2.5 ${
                  p.roleAcked
                    ? 'bg-emerald-950/50 border-emerald-500/60 text-white'
                    : 'bg-slate-950/70 border-slate-800 text-slate-400'
                }`}
              >
                <PlayerAvatar avatar={p.avatar} alt={p.name} size="sm" />
                <span className="text-xs font-bold truncate flex-1 text-left">
                  {p.name}
                </span>
                {p.roleAcked && <Check className="w-4 h-4 text-emerald-400 shrink-0" />}
              </div>
            ))}
          </div>

          {!readOnlyTv && (
            <button
              type="button"
              onClick={() => onSend({ type: 'imp_start_clues' })}
              className="min-h-[52px] px-7 py-3 rounded-xl bg-cyan-400 hover:bg-cyan-300 text-slate-950 font-display text-base font-extrabold inline-flex items-center gap-2 cursor-pointer"
            >
              <ArrowRight className="w-5 h-5" />
              <span>
                Lancer le tour d’indices ({ackedCount}/{alivePlayers.length} prêts)
              </span>
            </button>
          )}
        </div>
      )}

      {/* CLUE_ROUND */}
      {imp.stage === 'CLUE_ROUND' && (
        <div className="space-y-5">
          <div className="bg-slate-900 border border-cyan-500/40 rounded-3xl p-6 sm:p-8 flex flex-col md:flex-row md:items-center justify-between gap-5">
            <div className="flex items-center gap-4">
              {activeCluePlayer && (
                <PlayerAvatar
                  avatar={activeCluePlayer.avatar}
                  alt={activeCluePlayer.name}
                  size="lg"
                />
              )}
              <div className="space-y-1">
                <p className="text-xs font-mono font-bold text-cyan-300">
                  Tour d’indices n°{imp.clueRoundNumber} · Mode{' '}
                  {imp.clueMode === 'oral' ? 'Oral' : 'Écrit sur téléphone'}
                </p>
                <h1 className="font-display text-2xl sm:text-4xl font-extrabold text-white">
                  {activeCluePlayer
                    ? `À ${activeCluePlayer.name} de donner un indice !`
                    : 'Tour d’indices en cours…'}
                </h1>
                <p className="text-xs sm:text-sm text-slate-300">
                  {imp.clueMode === 'oral'
                    ? 'Le joueur annonce 1 mot ou courte expression à voix haute puis valide.'
                    : 'Le joueur tape son indice sur son téléphone : il apparaît ci-dessous en direct.'}
                </p>
              </div>
            </div>

            {!readOnlyTv && (
              <div className="flex flex-wrap gap-2.5 shrink-0">
                {activeCluePlayer && (
                  <button
                    type="button"
                    onClick={() =>
                      onSend({
                        type: 'imp_submit_clue',
                        clue:
                          imp.clueMode === 'oral'
                            ? '🗣️ Indice donné à l’oral'
                            : '🗣️ Indice validé à la table',
                      })
                    }
                    className="min-h-[48px] px-5 py-2.5 rounded-xl bg-cyan-400 hover:bg-cyan-300 text-slate-950 font-display font-extrabold text-sm inline-flex items-center gap-2 cursor-pointer"
                  >
                    <Check className="w-4 h-4" />
                    <span>Valider / Joueur suivant</span>
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => onSend({ type: 'imp_open_vote' })}
                  className="min-h-[48px] px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-xs font-bold text-white cursor-pointer"
                >
                  Ouvrir le vote maintenant
                </button>
              </div>
            )}
          </div>

          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-3">
            <h2 className="font-display text-base font-bold text-white">
              Indices déjà donnés ({imp.clues.length})
            </h2>
            {imp.clues.length === 0 ? (
              <p className="text-sm text-slate-400 py-4 text-center">
                En attente du premier indice…
              </p>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                {imp.clues.map((c, i) => (
                  <div
                    key={`${c.playerId}-${c.round}-${i}`}
                    className="p-3.5 rounded-2xl bg-slate-950 border border-slate-800 flex items-center gap-3"
                  >
                    <PlayerAvatar avatar={c.playerAvatar} alt={c.playerName} size="sm" />
                    <div className="min-w-0 flex-1">
                      <p className="text-xs font-bold text-slate-400 truncate">
                        {c.playerName} · Tour {c.round}
                      </p>
                      <p className="font-display text-base font-extrabold text-cyan-300 truncate">
                        « {c.text} »
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {imp.players.some((p) => !p.alive) && (
            <div className="bg-slate-900 border border-rose-500/35 rounded-2xl p-4 flex flex-wrap items-center gap-2.5">
              <span className="text-xs font-mono font-bold text-rose-300 mr-1">
                Déjà éliminé(s) :
              </span>
              {imp.players
                .filter((p) => !p.alive)
                .map((p) => {
                  const rm = p.revealedRole ? IMPOSTEUR_ROLES_META[p.revealedRole] : null;
                  return (
                    <span
                      key={p.id}
                      className={`px-3 py-1 rounded-xl border text-xs font-bold inline-flex items-center gap-1.5 ${
                        rm ? rm.badgeClass : 'bg-slate-950 border-slate-700 text-slate-300'
                      }`}
                    >
                      <span>{p.name}</span>
                      <span>·</span>
                      <span>{rm ? `${rm.emoji} ${rm.name}` : '💀'}</span>
                    </span>
                  );
                })}
            </div>
          )}
        </div>
      )}

      {/* DISCUSSION_VOTE */}
      {imp.stage === 'DISCUSSION_VOTE' && (() => {
        const votedCount = alivePlayers.filter((p) => p.hasVoted).length;
        const isRunoff = imp.voteRound >= 2 && Boolean(imp.voteRunoffIds?.length);
        const runoffNames = imp.voteRunoffIds
          ? alivePlayers.filter((p) => imp.voteRunoffIds?.includes(p.id)).map((p) => p.name)
          : [];
        return (
          <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 sm:p-8 space-y-6">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div className="space-y-1.5">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="px-2.5 py-1 rounded-lg bg-cyan-500/15 border border-cyan-400/40 text-xs font-mono font-bold text-cyan-300 inline-flex items-center gap-1.5">
                    <Vote className="w-3.5 h-3.5" />
                    <span>
                      {isRunoff ? '2e tour — Ballottage secret' : '1er tour — Bulletin secret'}
                    </span>
                  </span>
                  <span className="px-2.5 py-1 rounded-lg bg-slate-950 border border-slate-700 text-xs font-mono font-bold text-slate-200 tabular-nums">
                    {votedCount} / {alivePlayers.length} votes déposés
                  </span>
                </div>
                <h2 className="font-display text-2xl sm:text-4xl font-extrabold text-white">
                  {isRunoff ? 'Départage : qui est l’Imposteur ?' : 'Débat & Vote secret !'}
                </h2>
                {isRunoff && runoffNames.length > 0 && (
                  <p className="text-xs font-bold text-cyan-300">
                    ⚖️ En ballottage : {runoffNames.join(' · ')}
                  </p>
                )}
              </div>

              {!readOnlyTv && (
                <button
                  type="button"
                  onClick={() => onSend({ type: 'imp_resolve_vote' })}
                  className="min-h-[50px] px-6 py-3 rounded-xl bg-rose-500 hover:bg-rose-400 text-white font-display text-base font-extrabold inline-flex items-center gap-2 whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <Scale className="w-4 h-4" />
                  <span>Clôturer &amp; dépouiller ({votedCount}/{alivePlayers.length})</span>
                </button>
              )}
            </div>

            {imp.clues.length > 0 && (
              <div className="flex flex-wrap gap-2">
                {imp.clues.map((c, i) => (
                  <span
                    key={`${c.playerId}-${i}`}
                    className="px-3 py-1.5 rounded-xl bg-slate-950 border border-slate-800 text-xs text-slate-200"
                  >
                    <strong>{c.playerName}</strong> :{' '}
                    <span className="text-cyan-300 font-bold">« {c.text} »</span>
                  </span>
                ))}
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {alivePlayers.map((player) => (
                <div
                  key={player.id}
                  className={`rounded-2xl p-4 border flex items-center justify-between gap-3 ${
                    player.hasVoted
                      ? 'bg-emerald-950/30 border-emerald-500/45'
                      : 'bg-slate-950/75 border-slate-800'
                  }`}
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <PlayerAvatar avatar={player.avatar} alt={player.name} size="sm" />
                    <span className="font-bold text-white truncate">{player.name}</span>
                  </div>
                  <span
                    className={`text-xs font-bold px-2.5 py-1 rounded-lg shrink-0 ${
                      player.hasVoted
                        ? 'bg-emerald-500/20 text-emerald-300'
                        : 'bg-slate-800 text-slate-400'
                    }`}
                  >
                    {player.hasVoted ? '✅ A voté' : '⏳ Réfléchit'}
                  </span>
                </div>
              ))}
            </div>

            {imp.players.some((p) => !p.alive) && (
              <div className="pt-2 border-t border-slate-800 flex flex-wrap items-center gap-2.5">
                <span className="text-xs font-mono font-bold text-rose-300">
                  Déjà éliminé(s) :
                </span>
                {imp.players
                  .filter((p) => !p.alive)
                  .map((p) => {
                    const rm = p.revealedRole ? IMPOSTEUR_ROLES_META[p.revealedRole] : null;
                    return (
                      <span
                        key={p.id}
                        className={`px-3 py-1 rounded-xl border text-xs font-bold inline-flex items-center gap-1.5 ${
                          rm ? rm.badgeClass : 'bg-slate-950 border-slate-700 text-slate-300'
                        }`}
                      >
                        <span>{p.name}</span>
                        <span>·</span>
                        <span>{rm ? `${rm.emoji} ${rm.name}` : '💀'}</span>
                      </span>
                    );
                  })}
              </div>
            )}
          </div>
        );
      })()}

      {/* VOTE_REVEAL */}
      {imp.stage === 'VOTE_REVEAL' && (() => {
        const breakdown = imp.voteBreakdown ?? [];
        const summary = imp.voteSummary;
        const canRunoff = summary?.outcome === 'tie_runoff' && imp.voteRound < 2;
        const tallyMap = new Map<string, { targetId: string; name: string; count: number }>();
        for (const entry of breakdown) {
          const ex = tallyMap.get(entry.targetId);
          if (ex) ex.count += 1;
          else tallyMap.set(entry.targetId, { targetId: entry.targetId, name: entry.targetName, count: 1 });
        }
        const sortedTallies = Array.from(tallyMap.values()).sort((a, b) => b.count - a.count);

        return (
          <div className="bg-slate-900 border border-amber-400/45 rounded-3xl p-6 sm:p-8 space-y-6">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div>
                <p className="text-xs font-mono font-bold text-amber-300">
                  Dépouillement officiel · Tour {imp.voteRound}
                </p>
                <h2 className="font-display text-2xl sm:text-4xl font-extrabold text-white mt-1">
                  {imp.voteResult ?? 'Résultat du scrutin'}
                </h2>
              </div>

              {!readOnlyTv && (
                <div className="flex flex-wrap gap-2.5 shrink-0">
                  {canRunoff ? (
                    <>
                      <button
                        type="button"
                        onClick={() =>
                          onSend({ type: 'imp_continue_after_vote', action: 'runoff' })
                        }
                        className="min-h-[48px] px-5 py-2.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-display font-extrabold text-sm inline-flex items-center gap-2 cursor-pointer"
                      >
                        <Scale className="w-4 h-4" />
                        <span>2e tour (ballottage)</span>
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          onSend({ type: 'imp_continue_after_vote', action: 'next_clues' })
                        }
                        className="min-h-[48px] px-5 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-white font-semibold text-sm cursor-pointer"
                      >
                        Épargner &amp; tour d’indices suivant
                      </button>
                    </>
                  ) : (
                    <button
                      type="button"
                      onClick={() => onSend({ type: 'imp_continue_after_vote' })}
                      className="min-h-[50px] px-6 py-3 rounded-xl bg-cyan-400 hover:bg-cyan-300 text-slate-950 font-display text-base font-extrabold inline-flex items-center gap-2 cursor-pointer"
                    >
                      <span>
                        {summary?.outcome === 'eliminated'
                          ? '🔥 Appliquer l’élimination & continuer'
                          : 'Tour d’indices suivant'}
                      </span>
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  )}
                </div>
              )}
            </div>

            {summary?.outcome === 'eliminated' && summary.eliminatedRole && (() => {
              const elimMeta = IMPOSTEUR_ROLES_META[summary.eliminatedRole];
              const elimPlayer = summary.eliminatedId
                ? imp.players.find((p) => p.id === summary.eliminatedId) ?? null
                : imp.players.find((p) => p.name === summary.eliminatedName) ?? null;
              return (
                <div
                  className={`rounded-2xl p-4 sm:p-5 border flex flex-wrap items-center justify-between gap-4 ${elimMeta.badgeClass}`}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    {elimPlayer && (
                      <PlayerAvatar avatar={elimPlayer.avatar} alt={elimPlayer.name} size="md" />
                    )}
                    <div className="min-w-0">
                      <p className="text-xs font-mono font-bold opacity-85">
                        Rôle révélé de l’éliminé(e)
                      </p>
                      <p className="font-display text-xl sm:text-2xl font-extrabold text-white truncate">
                        {summary.eliminatedName ?? elimPlayer?.name ?? 'Joueur éliminé'}
                      </p>
                    </div>
                  </div>
                  <div className="px-4 py-2 rounded-xl bg-slate-950/60 border border-current/30 font-display text-lg sm:text-xl font-extrabold inline-flex items-center gap-2 shrink-0">
                    <span>{elimMeta.emoji}</span>
                    <span>{elimMeta.name}</span>
                  </div>
                </div>
              );
            })()}

            {sortedTallies.length > 0 && (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                {sortedTallies.map((t) => (
                  <div
                    key={t.targetId}
                    className="rounded-2xl p-4 border bg-slate-950 border-cyan-500/35 flex items-center justify-between gap-3"
                  >
                    <span className="font-bold text-white truncate">{t.name}</span>
                    <span className="font-mono text-sm font-extrabold text-amber-300 tabular-nums">
                      {t.count} voix
                    </span>
                  </div>
                ))}
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2 text-xs">
              {breakdown.map((entry) => (
                <div
                  key={entry.voterId}
                  className="px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 flex items-center gap-2"
                >
                  <PlayerAvatar avatar={entry.voterAvatar} alt={entry.voterName} size="xs" />
                  <span className="font-bold text-white truncate">{entry.voterName}</span>
                  <span className="text-slate-500">→</span>
                  <span className="font-bold text-cyan-300 truncate">{entry.targetName}</span>
                </div>
              ))}
            </div>
          </div>
        );
      })()}

      {/* MR_WHITE_GUESS */}
      {imp.stage === 'MR_WHITE_GUESS' && (
        <div className="bg-slate-900 border border-rose-500/60 rounded-3xl p-8 sm:p-12 text-center space-y-5">
          <div className="text-6xl" aria-hidden="true">
            ❓
          </div>
          <h1 className="font-display text-3xl sm:text-5xl font-extrabold text-white">
            Dernière chance de Mr. White !
          </h1>
          <p className="text-base text-rose-200 max-w-xl mx-auto">
            {pendingMrWhite
              ? `${pendingMrWhite.name} vient d’être démasqué(e) comme Mr. White ! S’il/elle trouve le mot exact du village sur son téléphone, il/elle vole la victoire (+4 pts) !`
              : 'Mr. White tente de deviner le mot du village…'}
          </p>
          {!readOnlyTv && (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                const g = hostGuess.trim();
                if (!g) return;
                onSend({ type: 'imp_mr_white_guess', guess: g });
                setHostGuess('');
              }}
              className="max-w-md mx-auto flex gap-2 pt-2"
            >
              <input
                type="text"
                maxLength={50}
                value={hostGuess}
                onChange={(e) => setHostGuess(e.target.value)}
                placeholder="Saisie secours animateur (si besoin)…"
                className="flex-1 h-11 px-3 rounded-xl bg-slate-950 border border-slate-700 text-sm text-white placeholder:text-slate-500 focus:border-rose-400 focus:outline-none"
              />
              <button
                type="submit"
                disabled={!hostGuess.trim()}
                className="px-4 h-11 rounded-xl bg-rose-500 hover:bg-rose-400 disabled:bg-slate-800 text-white text-xs font-extrabold cursor-pointer"
              >
                Valider
              </button>
            </form>
          )}
        </div>
      )}

      {/* PODIUM */}
      {imp.stage === 'PODIUM' && (
        <div className="bg-slate-900 border border-cyan-400/50 rounded-3xl p-6 sm:p-10 text-center space-y-6">
          <div className="flex justify-center">
            <div className="w-16 h-16 rounded-2xl bg-cyan-500/20 text-cyan-300 flex items-center justify-center">
              <Crown className="w-9 h-9" />
            </div>
          </div>

          <div>
            <p className="text-xs font-mono font-bold text-cyan-300">
              Révélation · Manche {imp.matchRound} / {imp.roundsToWin}
            </p>
            <h1 className="font-display text-3xl sm:text-5xl font-extrabold text-white mt-2">
              {imp.winnerSide === 'civils'
                ? '🍺 Victoire des Civils !'
                : imp.winnerSide === 'mr_white'
                  ? '❓ Hold-up de Mr. White !'
                  : '🕵️‍♂️ Victoire des Imposteurs !'}
            </h1>
            {imp.winReason && (
              <p className="text-base text-slate-300 mt-2">{imp.winReason}</p>
            )}
            {imp.mrWhiteGuessResult && (
              <p className="text-sm font-bold text-rose-300 mt-1">{imp.mrWhiteGuessResult}</p>
            )}
          </div>

          {(imp.villageWordOnPodium || imp.imposteurWordOnPodium) && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 max-w-2xl mx-auto">
              <div className="p-4 rounded-2xl bg-emerald-950/45 border border-emerald-500/50">
                <p className="text-xs font-bold text-emerald-300">Mot des Civils 🍺</p>
                <p className="font-display text-2xl font-extrabold text-white mt-1">
                  {imp.villageWordOnPodium ?? '—'}
                </p>
              </div>
              <div className="p-4 rounded-2xl bg-cyan-950/45 border border-cyan-500/50">
                <p className="text-xs font-bold text-cyan-300">Mot de l’Imposteur 🕵️‍♂️</p>
                <p className="font-display text-2xl font-extrabold text-white mt-1">
                  {imp.imposteurWordOnPodium ?? '—'}
                </p>
              </div>
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 max-w-4xl mx-auto text-left">
            {sortedScores.map((p) => {
              const roleMeta = p.revealedRole ? IMPOSTEUR_ROLES_META[p.revealedRole] : null;
              return (
                <div
                  key={p.id}
                  className="rounded-2xl p-4 border bg-slate-950/80 border-slate-800 flex items-center justify-between gap-3"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <PlayerAvatar avatar={p.avatar} alt={p.name} size="sm" />
                    <div className="min-w-0">
                      <p className="font-bold text-white truncate">
                        {p.name} {!p.alive ? '💀' : ''}
                      </p>
                      <p className="text-xs text-cyan-300 font-semibold truncate">
                        {roleMeta ? `${roleMeta.emoji} ${roleMeta.name}` : '—'}
                        {p.revealedWord ? ` · « ${p.revealedWord} »` : ' · Aucun mot'}
                      </p>
                    </div>
                  </div>
                  <span className="font-mono text-sm font-extrabold text-amber-300 tabular-nums shrink-0">
                    {p.score} pts
                  </span>
                </div>
              );
            })}
          </div>

          {!readOnlyTv && (
            <div className="flex flex-wrap justify-center gap-3 pt-2">
              {imp.matchRound < imp.roundsToWin && (
                <button
                  type="button"
                  onClick={() => onSend({ type: 'imp_next_match_round' })}
                  className="min-h-[48px] px-6 py-3 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-display font-extrabold inline-flex items-center gap-2 cursor-pointer"
                >
                  <ArrowRight className="w-4 h-4" />
                  <span>
                    Manche suivante ({imp.matchRound + 1}/{imp.roundsToWin})
                  </span>
                </button>
              )}
              <button
                type="button"
                onClick={() => onSend({ type: 'start_game' })}
                className="min-h-[48px] px-5 py-3 rounded-xl bg-cyan-400 hover:bg-cyan-300 text-slate-950 font-display font-extrabold inline-flex items-center gap-2 cursor-pointer"
              >
                <RotateCcw className="w-4 h-4" />
                <span>Rejouer L’Imposteur</span>
              </button>
              <button
                type="button"
                onClick={() => onSend({ type: 'restart_game' })}
                className="min-h-[48px] px-5 py-3 rounded-xl bg-slate-800 hover:bg-slate-700 text-white font-semibold cursor-pointer"
              >
                Changer de jeu au salon
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export function PartyHostStage({
  roomState,
  serverOffsetMs = 0,
  muted = false,
  readOnlyTv = false,
  onSend,
}: PartyHostStageProps) {
  const party = roomState.partyState;
  if (!party) {
    return (
      <div className="flex-1 flex items-center justify-center text-slate-300">
        <Sparkles className="w-5 h-5 text-amber-400 mr-2" />
        <span>Chargement de la partie…</span>
      </div>
    );
  }

  if (party.game === 'mouton') {
    return (
      <MoutonHostArena
        roomState={roomState}
        m={party.mouton}
        serverOffsetMs={serverOffsetMs}
        readOnlyTv={readOnlyTv}
        onSend={onSend}
      />
    );
  }
  if (party.game === 'codenames') {
    return (
      <CodenamesHostArena
        roomState={roomState}
        cn={party.codenames}
        serverOffsetMs={serverOffsetMs}
        readOnlyTv={readOnlyTv}
        onSend={onSend}
      />
    );
  }
  if (party.game === 'qui_suis_je') {
    return (
      <QuiSuisJeHostArena
        qs={party.quiSuisJe}
        serverOffsetMs={serverOffsetMs}
        readOnlyTv={readOnlyTv}
        onSend={onSend}
      />
    );
  }
  if (party.game === 'imposteur') {
    return (
      <ImposteurHostArena
        imp={party.imposteur}
        serverOffsetMs={serverOffsetMs}
        readOnlyTv={readOnlyTv}
        onSend={onSend}
      />
    );
  }
  if (
    party.game === 'time_bomb' ||
    party.game === 'gartic_phone' ||
    party.game === 'fake_artist' ||
    party.game === 'jackbox' ||
    party.game === 'blooket'
  ) {
    return (
      <NewPartyHostStage
        roomState={roomState}
        serverOffsetMs={serverOffsetMs}
        readOnlyTv={readOnlyTv}
        onSend={onSend}
      />
    );
  }
  return (
    <LoupGarouHostArena
      lg={party.loupGarou}
      serverOffsetMs={serverOffsetMs}
      muted={muted}
      readOnlyTv={readOnlyTv}
      onSend={onSend}
    />
  );
}
