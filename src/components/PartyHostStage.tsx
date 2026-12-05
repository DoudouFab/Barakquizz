import { useState } from 'react';
import {
  ArrowRight,
  Check,
  Crown,
  GitMerge,
  Moon,
  RotateCcw,
  Scissors,
  Skull,
  Sparkles,
  Sun,
  Trophy,
  Users,
} from 'lucide-react';
import {
  LOUP_GAROU_ROLES_META,
  findMoutonMergeSuggestions,
} from '../../shared/partyData';
import type {
  ClientMessage,
  CodenamesCardColor,
  CodenamesPublicState,
  LoupGarouPublicState,
  MoutonPublicState,
  RoomPublicState,
} from '../../shared/types';
import { PlayerAvatar } from './PlayerAvatar';

interface PartyHostStageProps {
  roomState: RoomPublicState;
  onSend: (msg: ClientMessage) => void;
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
  onSend,
}: {
  roomState: RoomPublicState;
  m: MoutonPublicState;
  onSend: (msg: ClientMessage) => void;
}) {
  const [selectedSourceId, setSelectedSourceId] = useState<string | null>(null);
  const blackSheepPlayer = m.blackSheepPlayerId
    ? roomState.players.find((p) => p.id === m.blackSheepPlayerId) ?? null
    : null;
  const sortedPlayers = [...roomState.players].sort((a, b) => b.score - a.score);

  const handleGroupClick = (groupId: string) => {
    if (m.stage !== 'GROUPING') return;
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
              {roomState.players.map((p) => {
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
                  {roomState.players.length})
                </span>
              </button>
            </div>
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
                Fusionne les réponses qui veulent dire la même chose
              </h2>
              <p className="text-sm text-slate-300 mt-1">
                {selectedSourceId
                  ? 'Clique sur une deuxième carte pour fusionner les deux réponses ensemble (ou reclique dessus pour annuler).'
                  : 'Les orthographes différentes et mots quasi identiques sont déjà pré-regroupés. Clique deux cartes pour les fusionner ou ✂️ pour séparer.'}
              </p>
            </div>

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
          </div>

          {mergeSuggestions.length > 0 && (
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
                          {grp.entries.length > 1 && (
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

            <button
              type="button"
              onClick={() => onSend({ type: 'mouton_next_round' })}
              className="min-h-[50px] px-6 py-3 rounded-xl bg-emerald-400 hover:bg-emerald-300 text-slate-950 font-display text-base font-extrabold inline-flex items-center gap-2 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <span>
                {m.roundIndex + 1 >= m.totalRounds ? 'Voir le Podium' : 'Manche suivante'}
              </span>
            </button>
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
        </div>
      )}
    </div>
  );
}

function CodenamesHostArena({
  roomState,
  cn,
  onSend,
}: {
  roomState: RoomPublicState;
  cn: CodenamesPublicState;
  onSend: (msg: ClientMessage) => void;
}) {
  const redPlayers = roomState.players.filter((p) => p.partyTeam === 'red');
  const bluePlayers = roomState.players.filter((p) => p.partyTeam === 'blue');

  const isRedTurn = cn.turnTeam === 'red';
  const remainingGuesses = Math.max(0, cn.maxGuessesThisTurn - cn.guessesUsedThisTurn);

  return (
    <div className="flex-1 flex flex-col gap-5">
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
            <>
              <p className="text-xs font-semibold text-slate-300">
                Tour de l’équipe{' '}
                <strong className={isRedTurn ? 'text-rose-300' : 'text-sky-300'}>
                  {isRedTurn ? 'Rouge' : 'Bleue'}
                </strong>
              </p>
              <p className="font-display text-xl font-extrabold text-white">
                Le Maître-Espion prépare son indice sur son téléphone…
              </p>
            </>
          ) : (
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="text-left">
                <p className="text-xs font-semibold text-slate-300">
                  Indice {isRedTurn ? 'Rouge' : 'Bleu'} · Encore{' '}
                  <strong className="font-mono tabular-nums text-white">
                    {remainingGuesses}
                  </strong>{' '}
                  essai(s)
                </p>
                <p className="font-display text-2xl sm:text-3xl font-black text-white tracking-wide">
                  {cn.clueWord} ·{' '}
                  <span className="font-mono text-amber-300">{cn.clueCount}</span>
                </p>
              </div>
              <button
                type="button"
                onClick={() => onSend({ type: 'codenames_end_turn' })}
                className="min-h-[40px] px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-600 text-xs font-bold text-white cursor-pointer whitespace-nowrap"
              >
                Fin du tour
              </button>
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

          {cn.stage === 'PODIUM' && (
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
            <h3 className="font-display text-base font-bold text-white flex items-center gap-2">
              <Users className="w-4 h-4 text-sky-400" />
              <span>Espions &amp; Agents</span>
            </h3>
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
    </div>
  );
}

function LoupGarouHostArena({
  lg,
  onSend,
}: {
  lg: LoupGarouPublicState;
  onSend: (msg: ClientMessage) => void;
}) {
  const alivePlayers = lg.players.filter((p) => p.alive);
  const ackedCount = lg.players.filter((p) => p.roleAcked).length;
  const validatedNightCount = alivePlayers.filter((p) => p.nightActionDone).length;
  const pendingHunter = lg.pendingHunterId
    ? lg.players.find((p) => p.id === lg.pendingHunterId) ?? null
    : null;

  const isNight =
    lg.stage === 'NIGHT_CUPIDON' ||
    lg.stage === 'NIGHT_VOYANTE' ||
    lg.stage === 'NIGHT_LOUPS' ||
    lg.stage === 'NIGHT_SORCIERE';

  const nightInstructions: Record<string, { title: string; detail: string; emoji: string }> = {
    NIGHT_CUPIDON: {
      title: 'Cupidon de Kermesse opère sur téléphone…',
      detail:
        'Tout le monde garde les yeux ouverts : Cupidon unit deux joueurs tandis que les autres valident « Je ne vote pas ».',
      emoji: '💘',
    },
    NIGHT_VOYANTE: {
      title: 'Madame Irma consulte sa boule…',
      detail:
        'Tout le monde garde les yeux ouverts : Madame Irma espionne un rôle tandis que les autres valident « Je ne vote pas ».',
      emoji: '🔮',
    },
    NIGHT_LOUPS: {
      title: 'Les Baraki-Garous votent dans l’ombre…',
      detail:
        'Tout le monde garde les yeux ouverts : les Loups choisissent leur victime tandis que les autres valident « Je ne vote pas ».',
      emoji: '🐺',
    },
    NIGHT_SORCIERE: {
      title: 'Tonton Pharmacien ouvre sa sacoche…',
      detail:
        'Tout le monde garde les yeux ouverts : Tonton Pharmacien gère ses potions tandis que les autres valident « Je ne vote pas ».',
      emoji: '🧪',
    },
  };

  return (
    <div className="flex-1 flex flex-col gap-6">
      {/* Top Status */}
      <div className="flex flex-wrap items-center justify-between gap-4 bg-slate-900/90 border border-rose-500/35 rounded-2xl px-5 py-3.5">
        <div className="flex items-center gap-3">
          {isNight ? (
            <Moon className="w-5 h-5 text-indigo-300" />
          ) : (
            <Sun className="w-5 h-5 text-amber-400" />
          )}
          <span className="font-display text-lg font-extrabold text-white">
            Barakiville · {isNight ? `Nuit ${lg.nightNumber}` : 'Place du Village'}
          </span>
        </div>
        <span className="font-mono text-sm font-bold text-rose-300 tabular-nums">
          {alivePlayers.length} / {lg.players.length} en vie
        </span>
      </div>

      {/* ROLE_REVEAL */}
      {lg.stage === 'ROLE_REVEAL' && (
        <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 sm:p-10 text-center space-y-6">
          <div>
            <p className="text-xs font-mono font-bold text-rose-400">
              Distribution secrète des cartes
            </p>
            <h1 className="font-display text-3xl sm:text-5xl font-extrabold text-white mt-2">
              Regardez votre rôle en cachette sur votre téléphone !
            </h1>
            <p className="text-sm text-slate-300 mt-2 max-w-xl mx-auto">
              Maintenez le bouclier sur votre téléphone pour lire votre rôle secret puis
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

          <button
            type="button"
            onClick={() => onSend({ type: 'lg_start_night' })}
            className="min-h-[52px] px-7 py-3 rounded-xl bg-rose-500 hover:bg-rose-400 text-white font-display text-base font-extrabold inline-flex items-center gap-2 cursor-pointer"
          >
            <Moon className="w-5 h-5" />
            <span>
              Faire tomber la nuit ({ackedCount}/{lg.players.length} prêts)
            </span>
          </button>
        </div>
      )}

      {/* NIGHT STAGES */}
      {isNight && (
        <div className="bg-slate-950 border border-indigo-500/40 rounded-3xl p-8 sm:p-12 text-center space-y-6">
          <div className="text-6xl" aria-hidden="true">
            {nightInstructions[lg.stage]?.emoji ?? '🌙'}
          </div>
          <div className="space-y-2 max-w-2xl mx-auto">
            <p className="text-xs font-mono font-bold text-indigo-300 uppercase">
              Nuit en cours · Tout le monde garde les yeux ouverts
            </p>
            <h1 className="font-display text-3xl sm:text-5xl font-extrabold text-white">
              {nightInstructions[lg.stage]?.title}
            </h1>
            <p className="text-base text-slate-300">
              {nightInstructions[lg.stage]?.detail}
            </p>
          </div>
          <div className="flex flex-wrap items-center justify-center gap-4 pt-2">
            <span className="px-4 py-2 rounded-xl bg-indigo-950/60 border border-indigo-400/40 font-mono text-sm font-bold text-indigo-200 tabular-nums">
              {validatedNightCount} / {alivePlayers.length} validations enregistrées
            </span>
            <button
              type="button"
              onClick={() => onSend({ type: 'lg_force_next_night' })}
              className="min-h-[44px] px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-600 text-xs font-bold text-white inline-flex items-center gap-2 cursor-pointer"
            >
              <span>Passer à la phase suivante</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* DAWN STAGE */}
      {lg.stage === 'DAWN' && (
        <div className="bg-slate-900 border border-amber-400/40 rounded-3xl p-6 sm:p-10 text-center space-y-6">
          <p className="text-xs font-mono font-bold text-amber-300">
            Le soleil se lève sur Barakiville
          </p>
          <h1 className="font-display text-3xl sm:text-4xl font-extrabold text-white">
            Bilan de la nuit {lg.nightNumber}
          </h1>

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
          </div>

          <button
            type="button"
            onClick={() => onSend({ type: 'lg_advance_dawn' })}
            className="min-h-[52px] px-7 py-3 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-display text-base font-extrabold inline-flex items-center gap-2 cursor-pointer"
          >
            <Sun className="w-5 h-5" />
            <span>Ouvrir le vote du village</span>
          </button>
        </div>
      )}

      {/* DAY_VOTE STAGE */}
      {lg.stage === 'DAY_VOTE' && (
        <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 sm:p-8 space-y-6">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <p className="text-xs font-mono font-bold text-amber-400">
                Débat &amp; Tribunal de comptoir
              </p>
              <h2 className="font-display text-2xl sm:text-4xl font-extrabold text-white mt-1">
                Qui le village envoie-t-il au bûcher ?
              </h2>
            </div>

            <button
              type="button"
              onClick={() => onSend({ type: 'lg_resolve_day_vote' })}
              className="min-h-[50px] px-6 py-3 rounded-xl bg-rose-500 hover:bg-rose-400 text-white font-display text-base font-extrabold inline-flex items-center gap-2 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <span>Clôturer le vote</span>
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {alivePlayers.map((target) => {
              const votesAgainst = alivePlayers.filter(
                (v) => v.dayVoteTargetId === target.id
              );
              return (
                <div
                  key={target.id}
                  className="rounded-2xl p-4 bg-slate-950/75 border border-slate-800 space-y-2.5"
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <PlayerAvatar avatar={target.avatar} alt={target.name} size="sm" />
                      <span className="font-bold text-white truncate">{target.name}</span>
                    </div>
                    <span className="font-mono text-sm font-extrabold text-rose-400 tabular-nums shrink-0">
                      {votesAgainst.length} voix
                    </span>
                  </div>
                  {votesAgainst.length > 0 && (
                    <p className="text-xs text-slate-400">
                      Voté par : {votesAgainst.map((v) => v.name).join(', ')}
                    </p>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}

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
    </div>
  );
}

export function PartyHostStage({ roomState, onSend }: PartyHostStageProps) {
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
    return <MoutonHostArena roomState={roomState} m={party.mouton} onSend={onSend} />;
  }
  if (party.game === 'codenames') {
    return (
      <CodenamesHostArena roomState={roomState} cn={party.codenames} onSend={onSend} />
    );
  }
  return <LoupGarouHostArena lg={party.loupGarou} onSend={onSend} />;
}
