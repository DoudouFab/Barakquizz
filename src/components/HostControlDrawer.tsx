import { useEffect, useState } from 'react';
import {
  ChevronRight,
  Clock,
  Eye,
  FastForward,
  Pause,
  Play,
  RotateCcw,
  SlidersHorizontal,
  Trophy,
  UserCheck,
  Users,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { PARTY_GAMES_META } from '../../shared/partyData';
import { sortPlayersBySessionScore } from '../../shared/sessionScoring';
import { TEAMS_META, type ClientMessage, type RoomPublicState } from '../../shared/types';
import { soundEngine } from '../lib/sound';
import { PlayerAvatar } from './PlayerAvatar';

export type HostDrawerTab = 'regie' | 'joueurs' | 'sons' | 'soiree';

interface HostControlDrawerProps {
  open: boolean;
  onClose: () => void;
  roomState: RoomPublicState;
  onSend: (msg: ClientMessage) => void;
  muted: boolean;
  onToggleMute?: () => void;
}

export function HostControlDrawer({
  open,
  onClose,
  roomState,
  onSend,
  muted,
  onToggleMute,
}: HostControlDrawerProps) {
  const [activeTab, setActiveTab] = useState<HostDrawerTab>('regie');
  const [confirmReset, setConfirmReset] = useState(false);

  useEffect(() => {
    if (!open) {
      setConfirmReset(false);
      return;
    }
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [open, onClose]);

  if (!open) return null;

  const activeGame = roomState.activeGame ?? 'quiz';
  const activeGameMeta =
    PARTY_GAMES_META.find((g) => g.id === activeGame) ?? PARTY_GAMES_META[0];
  const sessionRanked = sortPlayersBySessionScore(roomState.players);
  const spectatorCount = roomState.players.filter((p) => p.spectator).length;
  const activeCount = roomState.players.length - spectatorCount;
  const sessionGames = roomState.sessionGamesPlayed ?? 0;

  const isQuizMidGame =
    activeGame === 'quiz' &&
    roomState.phase !== 'LOBBY' &&
    roomState.phase !== 'PODIUM';

  const canForceSkip =
    roomState.phase !== 'LOBBY' && roomState.phase !== 'PODIUM';

  const triggerSound = (fn: () => void) => {
    soundEngine.unlock();
    if (muted && onToggleMute) {
      onToggleMute();
    }
    fn();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-black/70 backdrop-blur-sm"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="host-drawer-title"
    >
      <aside
        className="w-full max-w-md h-full bg-slate-950 border-l border-slate-800 shadow-2xl flex flex-col text-slate-100"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="px-4 sm:px-5 py-4 border-b border-slate-800 flex items-center justify-between gap-3 shrink-0 bg-slate-900/90">
          <div className="min-w-0">
            <h2
              id="host-drawer-title"
              className="font-display text-lg font-extrabold text-white flex items-center gap-2 truncate"
            >
              <SlidersHorizontal className="w-5 h-5 text-amber-400 shrink-0" />
              <span className="truncate">Régie de la table</span>
            </h2>
            <p className="text-xs text-slate-400 font-mono truncate tabular-nums">
              Table {roomState.roomCode} · {activeGameMeta.shortTitle} · {activeCount} actifs
              {spectatorCount > 0 ? ` · ${spectatorCount} spect.` : ''}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Fermer la régie"
            className="min-w-[40px] min-h-[40px] rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-200 flex items-center justify-center shrink-0 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Navigation Tabs */}
        <div
          role="tablist"
          aria-label="Onglets de la régie"
          className="grid grid-cols-4 gap-1 p-2 bg-slate-900/60 border-b border-slate-800 shrink-0"
        >
          {(
            [
              { id: 'regie', label: 'Régie', icon: SlidersHorizontal },
              { id: 'joueurs', label: `Joueurs (${roomState.players.length})`, icon: Users },
              { id: 'sons', label: 'Sons', icon: Volume2 },
              { id: 'soiree', label: 'Soirée', icon: Trophy },
            ] as const
          ).map((tab) => {
            const Icon = tab.icon;
            const selected = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={selected}
                onClick={() => setActiveTab(tab.id)}
                className={`min-h-[42px] px-2 py-1.5 rounded-xl text-xs font-bold flex flex-col items-center justify-center gap-1 transition-colors cursor-pointer ${
                  selected
                    ? 'bg-amber-400 text-slate-950 shadow'
                    : 'bg-slate-900/70 text-slate-300 hover:text-white hover:bg-slate-800'
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span className="truncate max-w-full">{tab.label}</span>
              </button>
            );
          })}
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-4">
          {activeTab === 'regie' && (
            <div className="space-y-4">
              <div className="rounded-2xl bg-slate-900 border border-slate-800 p-4 space-y-3">
                <p className="text-xs font-mono font-bold uppercase tracking-wider text-amber-400">
                  Contrôle de la manche
                </p>

                {roomState.phase === 'LOBBY' ? (
                  <p className="text-sm text-slate-300 leading-relaxed">
                    La table est actuellement au salon. Vous pouvez gérer les joueurs spectateurs,
                    tester vos effets sonores ou consulter le classement de la soirée depuis les
                    autres onglets.
                  </p>
                ) : (
                  <div className="space-y-2.5">
                    {isQuizMidGame && (
                      <div className="grid grid-cols-1 gap-2">
                        <button
                          type="button"
                          onClick={() => onSend({ type: 'next_phase' })}
                          className="w-full min-h-[44px] px-4 py-2.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-display text-sm font-extrabold inline-flex items-center justify-center gap-2 cursor-pointer"
                        >
                          <ChevronRight className="w-4 h-4" />
                          <span>
                            {roomState.phase === 'QUESTION_ACTIVE'
                              ? 'Révéler la réponse maintenant'
                              : roomState.phase === 'QUESTION_INTRO'
                                ? 'Lancer la question maintenant'
                                : 'Question / étape suivante'}
                          </span>
                        </button>

                        {roomState.phase === 'QUESTION_ACTIVE' && (
                          <button
                            type="button"
                            onClick={() => onSend({ type: 'add_question_time', seconds: 60 })}
                            className="w-full min-h-[42px] px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-sm font-semibold text-amber-300 inline-flex items-center justify-center gap-2 cursor-pointer"
                          >
                            <Clock className="w-4 h-4" />
                            <span>Ajouter +1 min au chrono</span>
                          </button>
                        )}

                        {roomState.phase === 'QUESTION_REVEAL' && (
                          <button
                            type="button"
                            onClick={() => onSend({ type: 'toggle_auto_pause' })}
                            className="w-full min-h-[42px] px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-sm font-semibold text-slate-100 inline-flex items-center justify-center gap-2 cursor-pointer"
                          >
                            {roomState.autoAdvancePaused ? (
                              <>
                                <Play className="w-4 h-4 text-emerald-400" />
                                <span>Reprendre l’avance auto</span>
                              </>
                            ) : (
                              <>
                                <Pause className="w-4 h-4 text-amber-400" />
                                <span>Mettre en pause l’avance auto</span>
                              </>
                            )}
                          </button>
                        )}
                      </div>
                    )}

                    {canForceSkip && (
                      <div className="pt-1 border-t border-slate-800 space-y-1.5">
                        <button
                          type="button"
                          onClick={() => onSend({ type: 'force_skip_waiting' })}
                          className="w-full min-h-[44px] px-4 py-2.5 rounded-xl bg-sky-500/15 hover:bg-sky-500/25 border border-sky-400/50 text-sky-200 font-bold text-sm inline-flex items-center justify-center gap-2 cursor-pointer"
                        >
                          <FastForward className="w-4 h-4 text-sky-300" />
                          <span>Débloquer / Passer l’attente</span>
                        </button>
                        <p className="text-[11px] text-slate-400 leading-relaxed">
                          Fait avancer immédiatement l’étape en cours si un joueur est parti aux
                          toilettes ou bloqué (Quiz, Mouton, Undercover, Imposteur, Time Bomb,
                          Gartic, etc.).
                        </p>
                      </div>
                    )}

                    <div className="pt-2 border-t border-slate-800">
                      <button
                        type="button"
                        onClick={() => {
                          if (document.fullscreenElement) {
                            document.exitFullscreen?.().catch(() => {});
                          }
                          onSend({ type: 'restart_game' });
                          onClose();
                        }}
                        className="w-full min-h-[44px] px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-sm font-bold text-slate-100 inline-flex items-center justify-center gap-2 cursor-pointer"
                      >
                        <RotateCcw className="w-4 h-4 text-amber-400" />
                        <span>Retour au salon (garder les joueurs)</span>
                      </button>
                    </div>
                  </div>
                )}
              </div>

              {onToggleMute && (
                <div className="rounded-2xl bg-slate-900 border border-slate-800 p-4 flex items-center justify-between gap-3">
                  <div>
                    <p className="text-sm font-bold text-white">Audio de l’écran hôte</p>
                    <p className="text-xs text-slate-400">
                      {muted ? 'Actuellement coupé' : 'Effets sonores activés'}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={onToggleMute}
                    className={`min-h-[40px] px-3.5 py-2 rounded-xl border text-xs font-bold inline-flex items-center gap-2 cursor-pointer ${
                      muted
                        ? 'bg-rose-500/15 border-rose-500/40 text-rose-200'
                        : 'bg-emerald-500/15 border-emerald-500/40 text-emerald-200'
                    }`}
                  >
                    {muted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
                    <span>{muted ? 'Activer' : 'Couper'}</span>
                  </button>
                </div>
              )}
            </div>
          )}

          {activeTab === 'joueurs' && (
            <div className="space-y-3">
              <div className="rounded-xl bg-slate-900/90 border border-slate-800 px-3.5 py-2.5 text-xs text-slate-300 leading-relaxed">
                Passez un joueur absent en <strong className="text-sky-300">Spectateur</strong> pour
                qu’il ne bloque plus les tours, les votes ni le passage des questions.
              </div>

              {roomState.players.length === 0 ? (
                <p className="text-center text-sm text-slate-400 py-8">
                  Aucun joueur connecté à la table.
                </p>
              ) : (
                <div className="space-y-2">
                  {roomState.players.map((p) => {
                    const team = p.teamId
                      ? TEAMS_META.find((t) => t.id === p.teamId) ?? null
                      : null;
                    const isSpec = Boolean(p.spectator);
                    return (
                      <div
                        key={p.id}
                        className={`rounded-2xl border p-3 flex items-center justify-between gap-2.5 ${
                          isSpec
                            ? 'bg-slate-900/50 border-sky-500/30'
                            : 'bg-slate-900 border-slate-800'
                        }`}
                      >
                        <div className="flex items-center gap-2.5 min-w-0">
                          <PlayerAvatar avatar={p.avatar} alt={p.name} size="sm" />
                          <div className="min-w-0">
                            <div className="flex items-center gap-1.5 min-w-0">
                              <p className="font-bold text-sm text-white truncate">{p.name}</p>
                              {isSpec && (
                                <span className="px-1.5 py-0.5 rounded bg-sky-500/20 border border-sky-400/40 text-[10px] font-bold text-sky-200 shrink-0">
                                  Spectateur
                                </span>
                              )}
                              {!p.connected && (
                                <span className="px-1.5 py-0.5 rounded bg-rose-500/20 border border-rose-400/40 text-[10px] font-bold text-rose-200 shrink-0">
                                  Hors ligne
                                </span>
                              )}
                            </div>
                            <p className="text-[11px] text-slate-400 font-mono tabular-nums truncate">
                              {(p.score ?? 0).toLocaleString('fr-FR')} pts
                              {(p.sessionScore ?? 0) > 0
                                ? ` · Soirée ${(p.sessionScore ?? 0).toLocaleString('fr-FR')}`
                                : ''}
                              {team ? ` · ${team.emoji} ${team.name}` : ''}
                            </p>
                          </div>
                        </div>

                        <div className="flex items-center gap-1.5 shrink-0">
                          <button
                            type="button"
                            onClick={() =>
                              onSend({
                                type: 'set_player_spectator',
                                playerId: p.id,
                                spectator: !isSpec,
                              })
                            }
                            aria-pressed={isSpec}
                            title={
                              isSpec
                                ? 'Réintégrer comme joueur actif'
                                : 'Mettre en mode spectateur (absent)'
                            }
                            className={`min-h-[38px] px-2.5 py-1.5 rounded-xl border text-xs font-bold inline-flex items-center gap-1 cursor-pointer ${
                              isSpec
                                ? 'bg-sky-500/20 border-sky-400/60 text-sky-200 hover:bg-sky-500/30'
                                : 'bg-slate-800 border-slate-700 text-slate-200 hover:bg-slate-700'
                            }`}
                          >
                            {isSpec ? (
                              <>
                                <UserCheck className="w-3.5 h-3.5" />
                                <span>Activer</span>
                              </>
                            ) : (
                              <>
                                <Eye className="w-3.5 h-3.5" />
                                <span>Pause</span>
                              </>
                            )}
                          </button>

                          <button
                            type="button"
                            onClick={() => onSend({ type: 'kick_player', playerId: p.id })}
                            aria-label={`Retirer ${p.name}`}
                            title={`Retirer ${p.name} de la table`}
                            className="min-w-[38px] min-h-[38px] rounded-xl bg-slate-800 hover:bg-rose-950/70 border border-slate-700 hover:border-rose-500/50 text-slate-400 hover:text-rose-300 flex items-center justify-center cursor-pointer"
                          >
                            <X className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {activeTab === 'sons' && (
            <div className="space-y-3">
              {muted && (
                <div className="rounded-xl bg-amber-500/15 border border-amber-400/40 px-3.5 py-2.5 text-xs text-amber-200 flex items-center justify-between gap-2">
                  <span>Le son est actuellement coupé : un clic réactivera l’audio.</span>
                </div>
              )}
              <p className="text-xs text-slate-400">
                Déclenchez des bruitages à tout moment pour animer la table :
              </p>
              <div className="grid grid-cols-2 gap-2.5">
                {[
                  {
                    label: '🏆 Winner',
                    sub: 'Fanfare victoire',
                    accent: 'border-amber-400/40 bg-amber-400/10 text-amber-200 hover:bg-amber-400/20',
                    fn: () => soundEngine.playWinner(),
                  },
                  {
                    label: '🍺 Tournée / Loser',
                    sub: 'Trombone triste',
                    accent: 'border-rose-400/40 bg-rose-500/10 text-rose-200 hover:bg-rose-500/20',
                    fn: () => soundEngine.playLoser(),
                  },
                  {
                    label: '✅ Bonne réponse',
                    sub: 'Carillon positif',
                    accent: 'border-emerald-400/40 bg-emerald-500/10 text-emerald-200 hover:bg-emerald-500/20',
                    fn: () => soundEngine.playCorrect(),
                  },
                  {
                    label: '❌ Mauvaise réponse',
                    sub: 'Buzzer erreur',
                    accent: 'border-red-400/40 bg-red-500/10 text-red-200 hover:bg-red-500/20',
                    fn: () => soundEngine.playWrong(),
                  },
                  {
                    label: '🥁 Roulement',
                    sub: 'Suspense verdict',
                    accent: 'border-sky-400/40 bg-sky-500/10 text-sky-200 hover:bg-sky-500/20',
                    fn: () => soundEngine.playDrumroll(),
                  },
                  {
                    label: '👏 Applaudissements',
                    sub: 'Ovation salle',
                    accent: 'border-teal-400/40 bg-teal-500/10 text-teal-200 hover:bg-teal-500/20',
                    fn: () => soundEngine.playApplause(),
                  },
                  {
                    label: '📣 Corne d’ambiance',
                    sub: 'Coup de boost',
                    accent: 'border-orange-400/40 bg-orange-500/10 text-orange-200 hover:bg-orange-500/20',
                    fn: () => soundEngine.playAirhorn(),
                  },
                  {
                    label: '🐺 Mystère / Loup',
                    sub: 'Nuit qui tombe',
                    accent: 'border-indigo-400/40 bg-indigo-500/10 text-indigo-200 hover:bg-indigo-500/20',
                    fn: () => soundEngine.playNightWolfWake(),
                  },
                ].map((s) => (
                  <button
                    key={s.label}
                    type="button"
                    onClick={() => triggerSound(s.fn)}
                    className={`min-h-[64px] p-3 rounded-2xl border text-left transition-colors cursor-pointer ${s.accent}`}
                  >
                    <p className="font-display text-sm font-extrabold leading-tight">{s.label}</p>
                    <p className="text-[11px] opacity-80 mt-0.5">{s.sub}</p>
                  </button>
                ))}
              </div>
            </div>
          )}

          {activeTab === 'soiree' && (
            <div className="space-y-4">
              <div className="rounded-2xl bg-slate-900 border border-slate-800 p-4 flex items-center justify-between gap-3">
                <div>
                  <p className="text-xs font-mono font-bold uppercase tracking-wider text-amber-400">
                    Classement cumulé de la soirée
                  </p>
                  <p className="text-sm font-semibold text-white mt-0.5 tabular-nums">
                    {sessionGames} {sessionGames <= 1 ? 'manche jouée' : 'manches jouées'} ce soir
                  </p>
                </div>

                {!confirmReset ? (
                  <button
                    type="button"
                    onClick={() => setConfirmReset(true)}
                    disabled={sessionGames === 0 && sessionRanked.every((p) => (p.sessionScore ?? 0) === 0)}
                    className="min-h-[40px] px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-rose-950/70 disabled:opacity-40 border border-slate-700 hover:border-rose-500/50 text-xs font-bold text-rose-200 inline-flex items-center gap-1.5 cursor-pointer shrink-0"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>Reset</span>
                  </button>
                ) : (
                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      onClick={() => {
                        onSend({ type: 'reset_session_scores' });
                        setConfirmReset(false);
                      }}
                      className="min-h-[40px] px-3 py-1.5 rounded-xl bg-rose-500 hover:bg-rose-400 text-slate-950 text-xs font-extrabold cursor-pointer"
                    >
                      Confirmer 0
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfirmReset(false)}
                      className="min-h-[40px] px-2.5 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-semibold text-slate-200 cursor-pointer"
                    >
                      Annuler
                    </button>
                  </div>
                )}
              </div>

              <p className="text-[11px] text-slate-400 px-1 leading-relaxed">
                +3 pts (1er / gagnant), +2 pts (2e), +1 pt (3e / participation) attribués
                automatiquement à la fin de chaque jeu sur les 11 modes.
              </p>

              {sessionRanked.length === 0 ? (
                <p className="text-center text-sm text-slate-400 py-8">
                  Aucun joueur autour de la table.
                </p>
              ) : (
                <div className="space-y-2">
                  {sessionRanked.map((p, idx) => (
                    <div
                      key={p.id}
                      className={`flex items-center justify-between gap-3 px-3.5 py-2.5 rounded-2xl border ${
                        idx === 0 && (p.sessionScore ?? 0) > 0
                          ? 'bg-amber-400/15 border-amber-400/50 text-white'
                          : 'bg-slate-900 border-slate-800 text-slate-200'
                      }`}
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <span
                          className={`font-mono text-sm font-extrabold w-5 tabular-nums shrink-0 ${
                            idx === 0 ? 'text-amber-400' : 'text-slate-400'
                          }`}
                        >
                          {idx + 1}.
                        </span>
                        <PlayerAvatar avatar={p.avatar} alt={p.name} size="sm" />
                        <div className="min-w-0">
                          <p className="font-bold text-sm truncate">{p.name}</p>
                          {p.spectator && (
                            <p className="text-[10px] text-sky-300 font-semibold">Spectateur</p>
                          )}
                        </div>
                      </div>
                      <span className="font-mono text-sm font-extrabold text-amber-300 tabular-nums shrink-0">
                        {(p.sessionScore ?? 0).toLocaleString('fr-FR')} pts
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </aside>
    </div>
  );
}
